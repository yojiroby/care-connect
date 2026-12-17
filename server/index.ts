import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { serve } from '@hono/node-server'
import { neon } from '@neondatabase/serverless'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { createInitialState, firstName, type Member, type WorkspaceState } from '../src/initialState.ts'

const scryptAsync = promisify(scrypt)

function databaseUrl() {
  const raw = process.env.DATABASE_URL ?? ''
  if (!raw) return ''
  try {
    const url = new URL(raw)
    url.searchParams.delete('channel_binding')
    return url.toString()
  } catch {
    return raw.replace(/[?&]channel_binding=[^&]*/g, '').replace(/\?$/, '')
  }
}

const connectionString = databaseUrl()
const jwtSecret = process.env.JWT_SECRET ?? ''

if (!connectionString || !jwtSecret) {
  throw new Error('DATABASE_URL and JWT_SECRET are required')
}

const sql = neon(connectionString)
const app = new Hono()

app.use(
  '*',
  cors({
    origin: (origin) => origin ?? '*',
    allowHeaders: ['Content-Type', 'Authorization'],
  }),
)

type Role = 'family' | 'nurse' | 'admin'
type AuthUser = {
  id: string
  email: string
  name: string
  role: Role
  householdId: string | null
}

function first(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex')
  const derived = (await scryptAsync(password, salt, 64)) as Buffer
  return `${salt}:${derived.toString('hex')}`
}

async function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const derived = (await scryptAsync(password, salt, 64)) as Buffer
  const expected = Buffer.from(hash, 'hex')
  if (expected.length !== derived.length) return false
  return timingSafeEqual(expected, derived)
}

function signToken(user: AuthUser) {
  const body = Buffer.from(
    JSON.stringify({
      sub: user.id,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
    }),
  ).toString('base64url')
  const signature = createHmac('sha256', jwtSecret).update(body).digest('base64url')
  return `${body}.${signature}`
}

function readToken(header: string | undefined) {
  if (!header?.startsWith('Bearer ')) return null
  const token = header.slice(7)
  const [body, signature] = token.split('.')
  if (!body || !signature) return null
  const expected = createHmac('sha256', jwtSecret).update(body).digest('base64url')
  const actual = Buffer.from(signature)
  const wanted = Buffer.from(expected)
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return null
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as { sub?: string; exp?: number }
  if (!payload.sub || !payload.exp || payload.exp < Date.now()) return null
  return payload.sub
}

async function currentUser(header: string | undefined) {
  const id = readToken(header)
  if (!id) return null
  const rows = await sql`
    SELECT id, email, name, role, household_id
    FROM users
    WHERE id = ${id}
  `
  const row = rows[0] as
    | { id: string; email: string; name: string; role: Role; household_id: string | null }
    | undefined
  if (!row) return null
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    householdId: row.household_id,
  } satisfies AuthUser
}

function publicUser(user: AuthUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    householdId: user.householdId,
  }
}

function joinCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = randomBytes(6)
  return [...bytes].map((byte) => alphabet[byte % alphabet.length]).join('')
}

function isState(value: unknown): value is WorkspaceState {
  if (!value || typeof value !== 'object') return false
  const state = value as WorkspaceState
  return Array.isArray(state.tasks) && Array.isArray(state.meds) && Array.isArray(state.messages) && !!state.people
}

async function membersOf(householdId: string): Promise<Member[]> {
  const rows = await sql`
    SELECT id, name, role
    FROM users
    WHERE household_id = ${householdId}
    ORDER BY created_at
  `
  return rows as Member[]
}

async function workspaceFor(user: AuthUser) {
  if (!user.householdId) return { user: publicUser(user), household: null }
  const rows = await sql`
    SELECT id, join_code, state
    FROM households
    WHERE id = ${user.householdId}
  `
  const household = rows[0] as { id: string; join_code: string; state: WorkspaceState } | undefined
  if (!household) return { user: publicUser(user), household: null }
  const members = await membersOf(household.id)
  return {
    user: publicUser(user),
    household: {
      id: household.id,
      joinCode: household.join_code,
      members,
      state: household.state,
    },
  }
}

app.get('/api/health', (c) => c.json({ ok: true }))

app.post('/api/auth/signup', async (c) => {
  const body = await c.req.json().catch(() => null)
  const name = first(body?.name)
  const email = first(body?.email).toLowerCase()
  const password = first(body?.password)
  const role = first(body?.role) as Role
  const recipientName = first(body?.recipientName)
  const city = first(body?.city)
  if (!name || !email || !email.includes('@') || password.length < 8) {
    return c.json({ error: 'Enter your name, a valid email, and a password of at least 8 characters.' }, 400)
  }
  if (role !== 'family' && role !== 'nurse' && role !== 'admin') {
    return c.json({ error: 'Choose family, nurse, or admin.' }, 400)
  }
  if (role === 'family' && !recipientName) {
    return c.json({ error: 'Enter the name of the person you care for.' }, 400)
  }
  const existing = await sql`SELECT id FROM users WHERE email = ${email}`
  if (existing.length > 0) return c.json({ error: 'An account with that email already exists. Sign in instead.' }, 409)
  const passwordHash = await hashPassword(password)
  let householdId: string | null = null
  if (role === 'family') {
    const state = createInitialState({ familyName: name, recipientName, city })
    const created = await sql`
      INSERT INTO households (join_code, state)
      VALUES (${joinCode()}, ${JSON.stringify(state)}::jsonb)
      RETURNING id
    `
    householdId = (created[0] as { id: string }).id
  }
  const inserted = await sql`
    INSERT INTO users (email, password_hash, name, role, household_id)
    VALUES (${email}, ${passwordHash}, ${name}, ${role}, ${householdId})
    RETURNING id, email, name, role, household_id
  `
  const row = inserted[0] as { id: string; email: string; name: string; role: Role; household_id: string | null }
  const user: AuthUser = {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    householdId: row.household_id,
  }
  const token = signToken(user)
  const workspace = await workspaceFor(user)
  return c.json({ token, ...workspace })
})

app.post('/api/auth/login', async (c) => {
  const body = await c.req.json().catch(() => null)
  const email = first(body?.email).toLowerCase()
  const password = first(body?.password)
  if (!email || !password) return c.json({ error: 'Enter your email and password.' }, 400)
  const rows = await sql`
    SELECT id, email, name, role, household_id, password_hash
    FROM users
    WHERE email = ${email}
  `
  const row = rows[0] as
    | { id: string; email: string; name: string; role: Role; household_id: string | null; password_hash: string }
    | undefined
  if (!row || !(await checkPassword(password, row.password_hash))) {
    return c.json({ error: 'That email and password do not match an account.' }, 401)
  }
  const user: AuthUser = {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    householdId: row.household_id,
  }
  return c.json({ token: signToken(user), ...(await workspaceFor(user)) })
})

app.get('/api/workspace', async (c) => {
  const user = await currentUser(c.req.header('authorization'))
  if (!user) return c.json({ error: 'Sign in again.' }, 401)
  return c.json(await workspaceFor(user))
})

app.put('/api/workspace', async (c) => {
  const user = await currentUser(c.req.header('authorization'))
  if (!user?.householdId) return c.json({ error: 'Join a care circle first.' }, 403)
  const body = await c.req.json().catch(() => null)
  if (!isState(body)) return c.json({ error: 'That care record could not be saved.' }, 400)
  const current = await sql`
    SELECT state
    FROM households
    WHERE id = ${user.householdId}
  `
  const previous = (current[0] as { state: WorkspaceState } | undefined)?.state
  if (previous?.people?.nurseName && !body.people.nurseName) {
    body.people.nurseName = previous.people.nurseName
    const nurse = firstName(previous.people.nurseName)
    body.tasks = body.tasks.map((task) => (task.owner === 'Nurse' ? { ...task, owner: nurse } : task))
  }
  await sql`
    UPDATE households
    SET state = ${JSON.stringify(body)}::jsonb
    WHERE id = ${user.householdId}
  `
  return c.json({ ok: true })
})

app.post('/api/households/join', async (c) => {
  const user = await currentUser(c.req.header('authorization'))
  if (!user) return c.json({ error: 'Sign in again.' }, 401)
  if (user.role === 'family') return c.json({ error: 'Family accounts already have their own care circle.' }, 400)
  const body = await c.req.json().catch(() => null)
  const code = first(body?.code).toUpperCase().replace(/\s+/g, '')
  if (code.length < 6) return c.json({ error: 'Enter the care circle code from the family.' }, 400)
  const rows = await sql`
    SELECT id, state
    FROM households
    WHERE join_code = ${code}
  `
  const household = rows[0] as { id: string; state: WorkspaceState } | undefined
  if (!household) return c.json({ error: 'No care circle uses that code.' }, 404)
  const state = household.state
  if (user.role === 'nurse' && !state.people.nurseName) {
    state.people.nurseName = user.name
    const nurse = firstName(user.name)
    state.tasks = state.tasks.map((task) => (task.owner === 'Nurse' ? { ...task, owner: nurse } : task))
    state.shifts = state.shifts.map((shift) => (shift.backup === 'Open' ? { ...shift, backup: user.name } : shift))
  }
  await sql`
    UPDATE households
    SET state = ${JSON.stringify(state)}::jsonb
    WHERE id = ${household.id}
  `
  await sql`
    UPDATE users
    SET household_id = ${household.id}
    WHERE id = ${user.id}
  `
  user.householdId = household.id
  return c.json(await workspaceFor(user))
})

const entry = process.argv[1] ?? ''
if (entry.endsWith('server/index.ts') || entry.endsWith('server/index.js')) {
  serve({ fetch: app.fetch, port: 8787 }, () => {
    console.log('CareConnect API listening on http://127.0.0.1:8787')
  })
}

export default app
