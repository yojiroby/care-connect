export type Task = {
  id: string
  title: string
  time: string
  owner: string
  detail: string
  done: boolean
}

export type MedStatus = 'taken' | 'scheduled' | 'refused' | 'missed'

export type Med = {
  id: string
  name: string
  time: string
  status: MedStatus
}

export type Message = {
  id: string
  author: string
  role: string
  time: string
  text: string
}

export type ShiftStatus = 'open' | 'offered' | 'filled'

export type Shift = {
  id: string
  client: string
  when: string
  need: string
  backup: string
  status: ShiftStatus
}

export type Course = {
  id: string
  title: string
  progress: number
}

export type CareNote = {
  mood: string
  appetite: string
  mobility: string
  sleep: string
  concerns: string
  notes: string
  at: string
  author: string
}

export const morningReport: CareNote = {
  mood: 'Positive',
  appetite: 'Normal',
  mobility: 'Assisted walk',
  sleep: 'Reported 7 hours',
  concerns: 'None reported',
  notes:
    'Margaret enjoyed breakfast and participated in her usual morning activities. No new concerns were reported during the visit.',
  at: '2:05 PM',
  author: 'Sarah Williams',
}

export const initialTasks: Task[] = [
  {
    id: 'breakfast',
    title: 'Breakfast assistance',
    time: '8:00 AM',
    owner: 'Sarah',
    detail: 'Oatmeal, fruit, and tea. Sit with Margaret while she eats.',
    done: true,
  },
  {
    id: 'hygiene',
    title: 'Personal hygiene assistance',
    time: '9:00 AM',
    owner: 'Sarah',
    detail: 'Help with washing and dressing, in the order she prefers.',
    done: true,
  },
  {
    id: 'lunch',
    title: 'Lunch preparation',
    time: '12:00 PM',
    owner: 'Sarah',
    detail: 'Warm soup and a sandwich cut into easy bites.',
    done: false,
  },
  {
    id: 'walk',
    title: 'Afternoon walk',
    time: '2:00 PM',
    owner: 'Sarah',
    detail: 'A short walk with the walker, if Margaret feels up to it.',
    done: false,
  },
  {
    id: 'laundry',
    title: 'Laundry and housekeeping',
    time: '3:00 PM',
    owner: 'Lisa',
    detail: 'Light kitchen tidy and one load of laundry.',
    done: false,
  },
  {
    id: 'evening',
    title: 'Evening wellness check',
    time: '6:00 PM',
    owner: 'James',
    detail: 'Check comfort, a glass of water, and how the day felt.',
    done: false,
  },
]

export const initialMeds: Med[] = [
  { id: 'morning', name: 'Morning medication', time: '8:00 AM', status: 'taken' },
  { id: 'midday', name: 'Midday medication', time: '12:00 PM', status: 'scheduled' },
  { id: 'evening', name: 'Evening medication', time: '8:00 PM', status: 'scheduled' },
]

export const initialMessages: Message[] = [
  {
    id: 'm1',
    author: 'Sarah',
    role: 'Caregiver',
    time: '9:15 AM',
    text: 'Good morning! Breakfast is complete, and Margaret is enjoying her morning routine.',
  },
  {
    id: 'm2',
    author: 'James',
    role: 'Family',
    time: '9:18 AM',
    text: 'Thank you. I’ll handle transportation to tomorrow’s appointment.',
  },
  {
    id: 'm3',
    author: 'Lisa',
    role: 'Family',
    time: '9:22 AM',
    text: 'I’ll bring groceries this evening.',
  },
]

export const caregivers = [
  {
    id: 'sarah',
    name: 'Sarah Williams',
    years: 8,
    services: ['Companionship', 'Personal care'],
    rate: 24,
    area: 'Midtown Memphis',
    blurb: 'Calm mornings, meal support, and unhurried conversation.',
  },
  {
    id: 'angela',
    name: 'Angela Morales',
    years: 12,
    services: ['Senior care', 'Mobility assistance'],
    rate: 28,
    area: 'East Memphis',
    blurb: 'Steady mobility support and familiar daily routines.',
  },
  {
    id: 'david',
    name: 'David Reed',
    years: 5,
    services: ['Meal preparation', 'Companionship'],
    rate: 22,
    area: 'Cooper-Young',
    blurb: 'Home cooking and easy afternoon company.',
  },
]

export const serviceFilters = [
  'All',
  'Companionship',
  'Personal care',
  'Senior care',
  'Mobility assistance',
  'Meal preparation',
]

export const week = [
  {
    id: 'mon',
    label: 'Mon',
    date: '14',
    events: [
      {
        id: 'mon-visit',
        time: '8:00 AM – 4:00 PM',
        title: 'Care visit',
        who: 'Sarah Williams',
      },
      {
        id: 'mon-evening',
        time: '6:00 PM',
        title: 'Evening wellness check',
        who: 'James Johnson',
      },
    ],
  },
  {
    id: 'tue',
    label: 'Tue',
    date: '15',
    events: [
      {
        id: 'tue-appt',
        time: '10:30 AM',
        title: 'Primary care appointment',
        who: 'James is driving',
      },
    ],
  },
  {
    id: 'wed',
    label: 'Wed',
    date: '16',
    events: [
      {
        id: 'wed-visit',
        time: '8:00 AM – 12:00 PM',
        title: 'Morning care visit',
        who: 'Sarah Williams',
      },
      {
        id: 'wed-lisa',
        time: '5:00 PM',
        title: 'Family visit',
        who: 'Lisa Johnson',
      },
    ],
  },
  {
    id: 'thu',
    label: 'Thu',
    date: '17',
    events: [
      {
        id: 'thu-shift',
        time: '2:00 PM – 6:00 PM',
        title: 'Afternoon companionship',
        who: 'Coverage still open',
      },
    ],
  },
  {
    id: 'fri',
    label: 'Fri',
    date: '18',
    events: [
      {
        id: 'fri-visit',
        time: '9:00 AM – 1:00 PM',
        title: 'Care visit',
        who: 'Sarah Williams',
      },
    ],
  },
  {
    id: 'sat',
    label: 'Sat',
    date: '19',
    events: [
      {
        id: 'sat-family',
        time: '11:00 AM',
        title: 'Family lunch',
        who: 'Lisa and James',
      },
    ],
  },
  {
    id: 'sun',
    label: 'Sun',
    date: '20',
    events: [
      {
        id: 'sun-rest',
        time: 'Afternoon',
        title: 'Quiet day at home',
        who: 'No caregiver visit scheduled',
      },
    ],
  },
]

export const initialShifts: Shift[] = [
  {
    id: 'thu',
    client: 'Margaret Johnson',
    when: 'Thursday · 2:00 – 6:00 PM',
    need: 'Companionship',
    backup: 'Angela Morales',
    status: 'open',
  },
  {
    id: 'fri-robert',
    client: 'Robert Hale',
    when: 'Friday · 9:00 AM – 1:00 PM',
    need: 'Personal care',
    backup: 'David Reed',
    status: 'open',
  },
  {
    id: 'sat-ellen',
    client: 'Ellen Brooks',
    when: 'Saturday · 10:00 AM – 2:00 PM',
    need: 'Meal preparation',
    backup: 'Priya Shah',
    status: 'open',
  },
  {
    id: 'sun-margaret',
    client: 'Margaret Johnson',
    when: 'Sunday · 4:00 – 7:00 PM',
    need: 'Evening check-in',
    backup: 'Angela Morales',
    status: 'open',
  },
]

export const initialCourses: Course[] = [
  { id: 'fundamentals', title: 'Senior care fundamentals', progress: 100 },
  { id: 'communication', title: 'Communication and companionship', progress: 75 },
  { id: 'infection', title: 'Infection prevention awareness', progress: 50 },
  { id: 'dementia', title: 'Dementia care awareness', progress: 25 },
  { id: 'emergency', title: 'Emergency preparedness', progress: 0 },
]

export const expenses = [
  { id: 'e1', title: 'Groceries', payer: 'Lisa', when: 'Dec 13', amount: 64.2 },
  { id: 'e2', title: 'Care visit contribution', payer: 'James', when: 'Dec 12', amount: 180 },
  { id: 'e3', title: 'Ride to the clinic', payer: 'James', when: 'Dec 11', amount: 22 },
]

export const credentials = [
  { id: 'c1', person: 'David Reed', name: 'First aid', days: 18 },
  { id: 'c2', person: 'Priya Shah', name: 'Dementia care awareness', days: 24 },
  { id: 'c3', person: 'Chris Benton', name: 'CPR', days: 29 },
]

export const roster = [
  { name: 'Sarah Williams', detail: 'On Margaret’s visit today' },
  { name: 'Angela Morales', detail: 'Available for backup coverage' },
  { name: 'David Reed', detail: 'Available Friday morning' },
  { name: 'Priya Shah', detail: 'Available Saturday' },
]

export const clients = [
  { name: 'Robert Hale', detail: 'Friday morning visit needs coverage' },
  { name: 'Ellen Brooks', detail: 'Saturday meal visit needs coverage' },
  { name: 'Naomi Wright', detail: 'Morning visit already completed' },
]

export const familyNames = ['James', 'Lisa', 'Jordan', 'Avery', 'Sam', 'Riley', 'Casey', 'Drew']

export const contacts = [
  { name: 'James Johnson', detail: 'Son · care coordinator' },
  { name: 'Lisa Johnson', detail: 'Daughter · groceries and laundry' },
  { name: 'Ruth Alvarez', detail: 'Neighbor · nearby backup' },
]
