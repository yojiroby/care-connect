import type { CareNote, Course, Med, Message, Shift, Task } from './data.ts'

export type Booking = { id: string; name: string }

export type People = {
  familyName: string
  nurseName: string | null
  recipientName: string
  city: string
}

export type Expense = {
  id: string
  title: string
  payer: string
  when: string
  amount: number
}

export type WorkspaceState = {
  people: People
  tasks: Task[]
  meds: Med[]
  messages: Message[]
  shifts: Shift[]
  courses: Course[]
  visit: 'due' | 'in' | 'done'
  checkedInAt: string | null
  checkedOutAt: string | null
  help: 'none' | 'sent' | 'seen'
  booking: Booking | null
  update: CareNote | null
  expenses: Expense[]
}

export type Member = {
  id: string
  name: string
  role: 'family' | 'nurse' | 'admin'
}

export function firstName(name: string) {
  const part = name.trim().split(/\s+/)[0]
  return part || 'There'
}

export function createInitialState(input: {
  familyName: string
  recipientName: string
  city: string
}): WorkspaceState {
  const family = firstName(input.familyName)
  const recipient = firstName(input.recipientName)
  const tasks: Task[] = [
    {
      id: 'breakfast',
      title: 'Breakfast assistance',
      time: '8:00 AM',
      owner: 'Nurse',
      detail: `Sit with ${recipient} while breakfast is eaten.`,
      done: false,
    },
    {
      id: 'hygiene',
      title: 'Personal hygiene assistance',
      time: '9:00 AM',
      owner: 'Nurse',
      detail: `Help ${recipient} wash and dress, in the order they prefer.`,
      done: false,
    },
    {
      id: 'lunch',
      title: 'Lunch preparation',
      time: '12:00 PM',
      owner: 'Nurse',
      detail: `Prepare lunch for ${recipient}.`,
      done: false,
    },
    {
      id: 'walk',
      title: 'Afternoon walk',
      time: '2:00 PM',
      owner: 'Nurse',
      detail: `A short walk with ${recipient}, if they feel up to it.`,
      done: false,
    },
    {
      id: 'house',
      title: 'Light housekeeping',
      time: '3:00 PM',
      owner: family,
      detail: 'A light tidy of the kitchen and one household chore.',
      done: false,
    },
    {
      id: 'evening',
      title: 'Evening wellness check',
      time: '6:00 PM',
      owner: family,
      detail: `Check comfort, offer water, and ask ${recipient} how the day felt.`,
      done: false,
    },
  ]
  const meds: Med[] = [
    { id: 'morning', name: 'Morning medication', time: '8:00 AM', status: 'scheduled' },
    { id: 'midday', name: 'Midday medication', time: '12:00 PM', status: 'scheduled' },
    { id: 'evening', name: 'Evening medication', time: '8:00 PM', status: 'scheduled' },
  ]
  const shifts: Shift[] = [
    {
      id: 'thu',
      client: input.recipientName,
      when: 'Thursday · 2:00 – 6:00 PM',
      need: 'Companionship',
      backup: 'Open',
      status: 'open',
    },
    {
      id: 'sat',
      client: input.recipientName,
      when: 'Saturday · 10:00 AM – 2:00 PM',
      need: 'Personal care',
      backup: 'Open',
      status: 'open',
    },
  ]
  const courses: Course[] = [
    { id: 'fundamentals', title: 'Senior care fundamentals', progress: 0 },
    { id: 'communication', title: 'Communication and companionship', progress: 0 },
    { id: 'infection', title: 'Infection prevention awareness', progress: 0 },
    { id: 'dementia', title: 'Dementia care awareness', progress: 0 },
    { id: 'emergency', title: 'Emergency preparedness', progress: 0 },
  ]
  return {
    people: {
      familyName: input.familyName,
      nurseName: null,
      recipientName: input.recipientName,
      city: input.city.trim(),
    },
    tasks,
    meds,
    messages: [],
    shifts,
    courses,
    visit: 'due',
    checkedInAt: null,
    checkedOutAt: null,
    help: 'none',
    booking: null,
    update: null,
    expenses: [],
  }
}
