import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { api, getToken, setToken, type SessionUser } from './api.ts'
import type { CareNote, Course, Med, MedStatus, Message, Shift, Task } from './data.ts'
import {
  type Booking,
  type Expense,
  type Member,
  type People,
  type WorkspaceState,
} from './initialState.ts'

export type Zone = 'welcome' | 'care' | 'agency'
export type AccountRole = 'family' | 'nurse' | 'admin'
export type Role = 'family' | 'elder' | 'caregiver'
export type VisitPhase = 'due' | 'in' | 'done'
export type HelpState = 'none' | 'sent' | 'seen'
export type SessionStatus = 'loading' | 'signedOut' | 'needsJoin' | 'ready'

export type FamilyScreen =
  | 'home'
  | 'tasks'
  | 'schedule'
  | 'team'
  | 'more'
  | 'reports'
  | 'meds'
  | 'market'
  | 'profile'
  | 'assistant'
  | 'safety'
  | 'expenses'
  | 'match'

export type ElderScreen = 'home' | 'help' | 'messages'
export type CaregiverScreen =
  | 'today'
  | 'visit'
  | 'tasks'
  | 'messages'
  | 'more'
  | 'report'
  | 'earnings'
  | 'training'
  | 'meds'
export type AgencyScreen = 'overview' | 'shifts' | 'people' | 'alerts'

type SignupInput = {
  name: string
  email: string
  password: string
  role: AccountRole
  recipientName?: string
  city?: string
}

type WorkspaceResponse = {
  token?: string
  user: SessionUser
  household: null | {
    id: string
    joinCode: string
    members: Member[]
    state: WorkspaceState
  }
}

const emptyPeople: People = { familyName: '', nurseName: null, recipientName: '', city: '' }

function stableString(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((item) => stableString(item)).join(',')}]`
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return `{${Object.keys(record)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableString(record[key])}`)
      .join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

type Store = {
  status: SessionStatus
  zone: Zone
  role: Role
  accountRole: AccountRole
  userName: string
  people: People
  members: Member[]
  joinCode: string
  familyScreen: FamilyScreen
  elderScreen: ElderScreen
  caregiverScreen: CaregiverScreen
  agencyScreen: AgencyScreen
  tasks: Task[]
  meds: Med[]
  messages: Message[]
  shifts: Shift[]
  courses: Course[]
  expenses: Expense[]
  visit: VisitPhase
  checkedInAt: string | null
  checkedOutAt: string | null
  help: HelpState
  booking: Booking | null
  update: CareNote | null
  latest: CareNote | null
  goWelcome: () => void
  login: (email: string, password: string) => Promise<void>
  signup: (input: SignupInput) => Promise<void>
  joinCircle: (code: string) => Promise<void>
  chooseRole: (role: Role) => void
  setFamilyScreen: (screen: FamilyScreen) => void
  setElderScreen: (screen: ElderScreen) => void
  setCaregiverScreen: (screen: CaregiverScreen) => void
  setAgencyScreen: (screen: AgencyScreen) => void
  toggleTask: (id: string) => void
  recordMed: (id: string, status: MedStatus) => void
  sendMessage: (text: string, author: string, role: string) => void
  checkIn: () => void
  checkOut: () => void
  replayArrival: () => void
  requestHelp: () => void
  acknowledgeHelp: () => void
  requestBooking: (booking: Booking) => void
  clearBooking: () => void
  fileReport: (note: Omit<CareNote, 'at' | 'author'>) => void
  offerShift: (id: string) => void
  approveShift: (id: string) => void
  advanceCourse: (id: string) => void
  addExpense: (expense: Omit<Expense, 'id'>) => void
}

const CareContext = createContext<Store | null>(null)

function clock() {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

export function CareProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading')
  const [zone, setZone] = useState<Zone>('welcome')
  const [role, setRole] = useState<Role>('family')
  const [accountRole, setAccountRole] = useState<AccountRole>('family')
  const [userName, setUserName] = useState('')
  const [people, setPeople] = useState<People>(emptyPeople)
  const [members, setMembers] = useState<Member[]>([])
  const [joinCode, setJoinCode] = useState('')
  const [familyScreen, setFamilyScreen] = useState<FamilyScreen>('home')
  const [elderScreen, setElderScreen] = useState<ElderScreen>('home')
  const [caregiverScreen, setCaregiverScreen] = useState<CaregiverScreen>('today')
  const [agencyScreen, setAgencyScreen] = useState<AgencyScreen>('overview')
  const [tasks, setTasks] = useState<Task[]>([])
  const [meds, setMeds] = useState<Med[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [visit, setVisit] = useState<VisitPhase>('due')
  const [checkedInAt, setCheckedInAt] = useState<string | null>(null)
  const [checkedOutAt, setCheckedOutAt] = useState<string | null>(null)
  const [help, setHelp] = useState<HelpState>('none')
  const [booking, setBooking] = useState<Booking | null>(null)
  const [update, setUpdate] = useState<CareNote | null>(null)
  const hydrated = useRef(false)
  const saving = useRef(false)
  const seen = useRef('')

  function applyState(household: NonNullable<WorkspaceResponse['household']>, user?: SessionUser) {
    const state = household.state
    seen.current = stableString(state)
    setPeople(state.people)
    setTasks(state.tasks)
    setMeds(state.meds)
    setMessages(state.messages)
    setShifts(state.shifts)
    setCourses(state.courses)
    setExpenses(state.expenses ?? [])
    setVisit(state.visit)
    setCheckedInAt(state.checkedInAt)
    setCheckedOutAt(state.checkedOutAt)
    setHelp(state.help)
    setBooking(state.booking)
    setUpdate(state.update)
    setMembers(household.members)
    setJoinCode(household.joinCode)
    if (!user) return
    setUserName(user.name)
    setAccountRole(user.role)
    if (user.role === 'admin') setZone('agency')
    else {
      setZone('care')
      setRole(user.role === 'nurse' ? 'caregiver' : 'family')
      setFamilyScreen('home')
      setCaregiverScreen('today')
    }
  }

  function applyHousehold(user: SessionUser, household: WorkspaceResponse['household']) {
    setUserName(user.name)
    setAccountRole(user.role)
    if (!household) {
      hydrated.current = false
      setStatus('needsJoin')
      setZone('welcome')
      return
    }
    applyState(household, user)
    hydrated.current = true
    setStatus('ready')
  }

  function signOut() {
    hydrated.current = false
    setToken(null)
    setStatus('signedOut')
    setZone('welcome')
    setMembers([])
    setJoinCode('')
  }

  useEffect(() => {
    if (!getToken()) {
      setStatus('signedOut')
      return
    }
    api<WorkspaceResponse>('/api/workspace')
      .then((data) => applyHousehold(data.user, data.household))
      .catch(() => signOut())
  }, [])

  useEffect(() => {
    if (status !== 'ready' || !hydrated.current) return
    const snapshot: WorkspaceState = {
      people,
      tasks,
      meds,
      messages,
      shifts,
      courses,
      expenses,
      visit,
      checkedInAt,
      checkedOutAt,
      help,
      booking,
      update,
    }
    saving.current = true
    let sent = false
    const timer = setTimeout(() => {
      sent = true
      void api('/api/workspace', { method: 'PUT', body: JSON.stringify(snapshot) })
        .then(() => {
          seen.current = stableString(snapshot)
        })
        .catch(() => undefined)
        .finally(() => {
          saving.current = false
        })
    }, 300)
    return () => {
      clearTimeout(timer)
      if (!sent) saving.current = false
    }
  }, [
    status,
    people,
    tasks,
    meds,
    messages,
    shifts,
    courses,
    expenses,
    visit,
    checkedInAt,
    checkedOutAt,
    help,
    booking,
    update,
  ])

  const applyRemote = useRef(applyState)
  applyRemote.current = applyState

  useEffect(() => {
    if (status !== 'ready') return
    const timer = setInterval(() => {
      if (saving.current) return
      void api<WorkspaceResponse>('/api/workspace')
        .then((data) => {
          if (!data.household || saving.current) return
          const next = stableString(data.household.state)
          if (next === seen.current) return
          hydrated.current = false
          applyRemote.current(data.household)
          hydrated.current = true
        })
        .catch(() => undefined)
    }, 8000)
    return () => clearInterval(timer)
  }, [status])

  const value: Store = {
    status,
    zone,
    role,
    accountRole,
    userName,
    people,
    members,
    joinCode,
    familyScreen,
    elderScreen,
    caregiverScreen,
    agencyScreen,
    tasks,
    meds,
    messages,
    shifts,
    courses,
    expenses,
    visit,
    checkedInAt,
    checkedOutAt,
    help,
    booking,
    update,
    latest: update,
    goWelcome: signOut,
    login: async (email, password) => {
      const data = await api<WorkspaceResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      if (data.token) setToken(data.token)
      applyHousehold(data.user, data.household)
    },
    signup: async (input) => {
      const data = await api<WorkspaceResponse>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(input),
      })
      if (data.token) setToken(data.token)
      applyHousehold(data.user, data.household)
    },
    joinCircle: async (code) => {
      const data = await api<WorkspaceResponse>('/api/households/join', {
        method: 'POST',
        body: JSON.stringify({ code }),
      })
      applyHousehold(data.user, data.household)
    },
    chooseRole: (next) => {
      setRole(next)
      if (next === 'family') setFamilyScreen('home')
      if (next === 'elder') setElderScreen('home')
      if (next === 'caregiver') setCaregiverScreen('today')
    },
    setFamilyScreen,
    setElderScreen,
    setCaregiverScreen,
    setAgencyScreen,
    toggleTask: (id) =>
      setTasks((list) => list.map((task) => (task.id === id ? { ...task, done: !task.done } : task))),
    recordMed: (id, medStatus) =>
      setMeds((list) => list.map((med) => (med.id === id ? { ...med, status: medStatus } : med))),
    sendMessage: (text, author, authorRole) => {
      const clean = text.trim()
      if (!clean) return
      setMessages((list) => [
        ...list,
        { id: `m${list.length + 1}-${Date.now()}`, author, role: authorRole, time: clock(), text: clean },
      ])
    },
    checkIn: () => {
      setVisit('in')
      setCheckedInAt(clock())
    },
    checkOut: () => {
      setVisit('done')
      setCheckedOutAt(clock())
    },
    replayArrival: () => {
      setVisit('due')
      setCheckedInAt(null)
      setCheckedOutAt(null)
    },
    requestHelp: () => setHelp('sent'),
    acknowledgeHelp: () => setHelp('seen'),
    requestBooking: (next) => setBooking(next),
    clearBooking: () => setBooking(null),
    fileReport: (note) => {
      setUpdate({ ...note, at: clock(), author: userName || 'Care team' })
    },
    offerShift: (id) =>
      setShifts((list) =>
        list.map((shift) =>
          shift.id === id && shift.status === 'open'
            ? { ...shift, status: 'offered', backup: people.nurseName || 'Care team' }
            : shift,
        ),
      ),
    approveShift: (id) =>
      setShifts((list) =>
        list.map((shift) => (shift.id === id && shift.status === 'offered' ? { ...shift, status: 'filled' } : shift)),
      ),
    advanceCourse: (id) =>
      setCourses((list) =>
        list.map((course) =>
          course.id === id ? { ...course, progress: Math.min(100, course.progress + 25) } : course,
        ),
      ),
    addExpense: (expense) =>
      setExpenses((list) => [...list, { ...expense, id: `e${Date.now()}` }]),
  }

  return <CareContext.Provider value={value}>{children}</CareContext.Provider>
}

export function useCare() {
  const value = useContext(CareContext)
  if (!value) throw new Error('useCare must be used within CareProvider')
  return value
}
