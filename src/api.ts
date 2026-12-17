const API = import.meta.env.VITE_API_URL ?? ''

export type SessionUser = {
  id: string
  email: string
  name: string
  role: 'family' | 'nurse' | 'admin'
  householdId: string | null
}

export function getToken() {
  return localStorage.getItem('care_token')
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem('care_token', token)
  else localStorage.removeItem('care_token')
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type') && options.body) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${API}${path}`, { ...options, headers })
  const data = (await response.json().catch(() => ({}))) as T & { error?: string }
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Try again.')
  return data
}
