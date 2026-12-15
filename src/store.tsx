import { createContext, useContext, useState, type ReactNode } from 'react'
import {
  initialCourses,
  initialMeds,
  initialMessages,
  initialShifts,
  initialTasks,
  morningReport,
  type CareNote,
  type Course,
  type Med,
  type MedStatus,
  type Message,
  type Shift,
  type Task,
} from './data.ts'

export type Zone = 'welcome' | 'care' | 'agency'
export type Role = 'family' | 'elder' | 'caregiver'
export type VisitPhase = 'due' | 'in' | 'done'
export type HelpState = 'none' | 'sent' | 'seen'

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

export type Booking = { id: string; name: string }

type Store = {
  zone: Zone
  role: Role
  familyScreen: FamilyScreen
  elderScreen: ElderScreen
  caregiverScreen: CaregiverScreen
  agencyScreen: AgencyScreen
  tasks: Task[]
  meds: Med[]
  messages: Message[]
  shifts: Shift[]
  courses: Course[]
  visit: VisitPhase
  help: HelpState
  booking: Booking | null
  update: CareNote | null
  latest: CareNote
  openCare: () => void
  openAgency: () => void
  goWelcome: () => void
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
}

const CareContext = createContext<Store | null>(null)

export function CareProvider({ children }: { children: ReactNode }) {
  const [zone, setZone] = useState<Zone>('welcome')
  const [role, setRole] = useState<Role>('family')
  const [familyScreen, setFamilyScreen] = useState<FamilyScreen>('home')
  const [elderScreen, setElderScreen] = useState<ElderScreen>('home')
  const [caregiverScreen, setCaregiverScreen] = useState<CaregiverScreen>('today')
  const [agencyScreen, setAgencyScreen] = useState<AgencyScreen>('overview')
  const [tasks, setTasks] = useState(initialTasks)
  const [meds, setMeds] = useState(initialMeds)
  const [messages, setMessages] = useState(initialMessages)
  const [shifts, setShifts] = useState(initialShifts)
  const [courses, setCourses] = useState(initialCourses)
  const [visit, setVisit] = useState<VisitPhase>('in')
  const [help, setHelp] = useState<HelpState>('none')
  const [booking, setBooking] = useState<Booking | null>(null)
  const [update, setUpdate] = useState<CareNote | null>(null)

  const latest = update ?? morningReport

  const value: Store = {
    zone,
    role,
    familyScreen,
    elderScreen,
    caregiverScreen,
    agencyScreen,
    tasks,
    meds,
    messages,
    shifts,
    courses,
    visit,
    help,
    booking,
    update,
    latest,
    openCare: () => setZone('care'),
    openAgency: () => setZone('agency'),
    goWelcome: () => setZone('welcome'),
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
    recordMed: (id, status) =>
      setMeds((list) => list.map((med) => (med.id === id ? { ...med, status } : med))),
    sendMessage: (text, author, authorRole) => {
      const clean = text.trim()
      if (!clean) return
      const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      setMessages((list) => [
        ...list,
        { id: `m${list.length + 1}-${list.length}`, author, role: authorRole, time, text: clean },
      ])
    },
    checkIn: () => setVisit('in'),
    checkOut: () => setVisit('done'),
    replayArrival: () => setVisit('due'),
    requestHelp: () => setHelp('sent'),
    acknowledgeHelp: () => setHelp('seen'),
    requestBooking: (next) => setBooking(next),
    clearBooking: () => setBooking(null),
    fileReport: (note) => {
      const at = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      setUpdate({ ...note, at, author: 'Sarah Williams' })
    },
    offerShift: (id) =>
      setShifts((list) =>
        list.map((shift) => (shift.id === id && shift.status === 'open' ? { ...shift, status: 'offered' } : shift)),
      ),
    approveShift: (id) =>
      setShifts((list) =>
        list.map((shift) =>
          shift.id === id && shift.status === 'offered' ? { ...shift, status: 'filled' } : shift,
        ),
      ),
    advanceCourse: (id) =>
      setCourses((list) =>
        list.map((course) =>
          course.id === id ? { ...course, progress: Math.min(100, course.progress + 25) } : course,
        ),
      ),
  }

  return <CareContext.Provider value={value}>{children}</CareContext.Provider>
}

export function useCare() {
  const value = useContext(CareContext)
  if (!value) throw new Error('useCare must be used within CareProvider')
  return value
}
