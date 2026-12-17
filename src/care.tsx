import { useState, type FormEvent } from 'react'
import { firstName } from './initialState.ts'
import {
  useCare,
  type CaregiverScreen,
  type FamilyScreen,
  type Role,
} from './store.tsx'
import {
  Avatar,
  Icon,
  MenuButton,
  PageHeader,
  Progress,
  Expand,
  money,
  type IconName,
} from './ui.tsx'

const familyMore: FamilyScreen[] = [
  'reports',
  'meds',
  'market',
  'profile',
  'assistant',
  'safety',
  'expenses',
  'match',
]

function familyDock(screen: FamilyScreen) {
  return familyMore.includes(screen) ? 'more' : screen
}

function caregiverDock(screen: CaregiverScreen): 'today' | 'visit' | 'tasks' | 'messages' | 'more' {
  if (screen === 'report') return 'visit'
  if (screen === 'earnings' || screen === 'training' || screen === 'meds') return 'more'
  return screen
}

function viewerFor(role: Role, userName: string) {
  const author = firstName(userName) || 'You'
  if (role === 'elder') return { author, role: 'Care recipient' }
  if (role === 'caregiver') return { author, role: 'Nurse' }
  return { author, role: 'Family' }
}

export function CareApp() {
  const store = useCare()
  const panel =
    store.role === 'family'
      ? store.familyScreen
      : store.role === 'elder'
        ? store.elderScreen
        : store.caregiverScreen

  return (
    <div className={store.role === 'elder' ? 'care elder' : 'care'}>
      <div className="screen sink screen-in" key={`${store.role}-${panel}`}>
        <SignedInBar />
        <HelpBanner />
        {store.role === 'family' ? <FamilyBody /> : null}
        {store.role === 'elder' ? <ElderBody /> : null}
        {store.role === 'caregiver' ? <CaregiverBody /> : null}
      </div>
      <Dock />
    </div>
  )
}

function SignedInBar() {
  const { role, goWelcome, userName } = useCare()
  const label =
    role === 'caregiver' ? `${userName} · Nurse` : role === 'family' ? `${userName} · Family` : userName || 'Signed in'
  return (
    <div className="switcher">
      <div className="top-actions">
        <button type="button" className="pill" onClick={goWelcome}>
          Sign out
        </button>
        <span className="pill quiet">{label}</span>
      </div>
    </div>
  )
}

function HelpBanner() {
  const { help, role, elderScreen, acknowledgeHelp, people, userName } = useCare()
  if (help === 'none') return null
  if (role === 'elder' && elderScreen === 'help') return null
  const seen = help === 'seen'
  const who = firstName(people.recipientName)
  const family = firstName(people.familyName || userName)
  return (
    <section className="card banner">
      <h2>{seen ? 'Assistance request seen' : `${who} asked for help`}</h2>
      <p>
        {role === 'elder'
          ? seen
            ? `${family} marked this request as seen. No call was placed.`
            : 'Your care circle can see this request in the app. No call was placed.'
          : seen
            ? `${family} marked this request as seen. No call was placed.`
            : `${who} used the help button. This stays inside the care circle and does not call 911.`}
      </p>
      {role === 'family' && !seen ? (
        <button type="button" className="btn" onClick={acknowledgeHelp}>
          Mark as seen
        </button>
      ) : null}
    </section>
  )
}

function Dock() {
  const store = useCare()
  if (store.role === 'elder') {
    return (
      <nav className="dock" aria-label={firstName(store.people.recipientName)}>
        <DockButton
          label="Today"
          icon="home"
          on={store.elderScreen === 'home'}
          onClick={() => store.setElderScreen('home')}
        />
        <DockButton
          label="Help"
          icon="shield"
          on={store.elderScreen === 'help'}
          onClick={() => store.setElderScreen('help')}
        />
        <DockButton
          label="Messages"
          icon="chat"
          on={store.elderScreen === 'messages'}
          onClick={() => store.setElderScreen('messages')}
        />
      </nav>
    )
  }
  if (store.role === 'caregiver') {
    const current = caregiverDock(store.caregiverScreen)
    return (
      <nav className="dock" aria-label={firstName(store.userName)}>
        <DockButton label="Today" icon="home" on={current === 'today'} onClick={() => store.setCaregiverScreen('today')} />
        <DockButton label="Visit" icon="shield" on={current === 'visit'} onClick={() => store.setCaregiverScreen('visit')} />
        <DockButton label="Tasks" icon="tasks" on={current === 'tasks'} onClick={() => store.setCaregiverScreen('tasks')} />
        <DockButton
          label="Inbox"
          icon="chat"
          on={current === 'messages'}
          onClick={() => store.setCaregiverScreen('messages')}
        />
        <DockButton label="More" icon="more" on={current === 'more'} onClick={() => store.setCaregiverScreen('more')} />
      </nav>
    )
  }
  const current = familyDock(store.familyScreen)
  return (
    <nav className="dock" aria-label={firstName(store.userName)}>
      <DockButton label="Home" icon="home" on={current === 'home'} onClick={() => store.setFamilyScreen('home')} />
      <DockButton label="Tasks" icon="tasks" on={current === 'tasks'} onClick={() => store.setFamilyScreen('tasks')} />
      <DockButton
        label="Schedule"
        icon="calendar"
        on={current === 'schedule'}
        onClick={() => store.setFamilyScreen('schedule')}
      />
      <DockButton label="Team" icon="people" on={current === 'team'} onClick={() => store.setFamilyScreen('team')} />
      <DockButton label="More" icon="more" on={current === 'more'} onClick={() => store.setFamilyScreen('more')} />
    </nav>
  )
}

function DockButton({
  label,
  icon,
  on,
  onClick,
}: {
  label: string
  icon: IconName
  on: boolean
  onClick: () => void
}) {
  return (
    <button type="button" className={on ? 'on' : ''} aria-current={on ? 'page' : undefined} onClick={onClick}>
      <Icon name={icon} size={20} />
      <span>{label}</span>
    </button>
  )
}

function FamilyBody() {
  const { familyScreen } = useCare()
  if (familyScreen === 'tasks') return <Tasks />
  if (familyScreen === 'schedule') return <Schedule />
  if (familyScreen === 'team') return <Team />
  if (familyScreen === 'more') return <FamilyMore />
  if (familyScreen === 'reports') return <Reports />
  if (familyScreen === 'meds') return <FamilyMeds />
  if (familyScreen === 'market') return <Market />
  if (familyScreen === 'profile') return <Profile />
  if (familyScreen === 'assistant') return <Assistant />
  if (familyScreen === 'safety') return <Safety />
  if (familyScreen === 'expenses') return <Expenses />
  if (familyScreen === 'match') return <Match />
  return <FamilyHome />
}

function FamilyMeds() {
  const { setFamilyScreen } = useCare()
  return <Meds back={() => setFamilyScreen('more')} />
}

function FamilyHome() {
  const { tasks, latest, visit, setFamilyScreen, people, userName, joinCode, checkedInAt, checkedOutAt } = useCare()
  const done = tasks.filter((task) => task.done).length
  const next = tasks.find((task) => !task.done)
  const breakfast = tasks.find((task) => task.id === 'breakfast')
  const nurseName = people.nurseName || 'Waiting for a nurse'
  const visitCopy =
    visit === 'in'
      ? `Checked in at ${checkedInAt || 'the start of the visit'}.`
      : visit === 'done'
        ? `Checked out at ${checkedOutAt || 'the end of the visit'}.`
        : 'Scheduled from 8:00 AM to 4:00 PM. Not checked in yet.'

  return (
    <>
      <PageHeader
        title={`Hello, ${firstName(userName)}`}
        subtitle={`Caring for ${people.recipientName}${people.city ? ` · ${people.city}` : ''}`}
      />
      <section className="card">
        <p className="kicker">Care circle code</p>
        <h2>{joinCode}</h2>
        <p className="note">Share this code so the nurse or admin can join this circle.</p>
      </section>
      <section className="card">
        <p className="kicker">Who is providing care</p>
        <div className="person">
          <Avatar name={people.nurseName || 'Nurse'} />
          <div className="grow">
            <h2>{nurseName}</h2>
            <p className="note">{visitCopy}</p>
          </div>
        </div>
        <span className={visit === 'done' ? 'tag good' : visit === 'in' ? 'tag calm' : 'tag wait'}>
          {visit === 'done' ? 'Visit complete' : visit === 'in' ? 'Visit in progress' : 'Not checked in'}
        </span>
      </section>

      <section className="card">
        <p className="kicker">Daily care report</p>
        {latest ? (
          <>
            <h2>Today · {latest.author}</h2>
            <div className="stats">
              <Stat label="Breakfast" value={breakfast?.done ? 'Completed' : 'Still open'} />
              <Stat label="Mood" value={latest.mood} />
              <Stat label="Mobility" value={latest.mobility} />
              <Stat label="Concerns" value={latest.concerns} />
            </div>
          </>
        ) : (
          <>
            <h2>No report filed yet</h2>
            <p className="note">A report appears here after the nurse submits one.</p>
          </>
        )}
        <button type="button" className="btn soft" onClick={() => setFamilyScreen('reports')}>
          {latest ? 'Read the full report' : 'Open reports'}
        </button>
      </section>

      <section className="card">
        <p className="kicker">What is next</p>
        {next ? (
          <>
            <h2>{next.title}</h2>
            <p>
              {next.time} · {next.owner} is responsible
            </p>
            <p className="note">{next.detail}</p>
          </>
        ) : (
          <h2>Today’s plan is complete</h2>
        )}
        <p className="note">
          {done} of {tasks.length} tasks are marked done.
        </p>
        <button type="button" className="btn" onClick={() => setFamilyScreen('tasks')}>
          Open today’s tasks
        </button>
      </section>

      <button type="button" className="btn danger" onClick={() => setFamilyScreen('safety')}>
        Safety assistance
      </button>
    </>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function Tasks() {
  const { tasks, toggleTask, people } = useCare()
  const done = tasks.filter((task) => task.done).length
  const pct = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100)
  const circle = people.nurseName ? `the family and ${firstName(people.nurseName)}` : 'everyone in this care circle'
  return (
    <>
      <PageHeader title="Today’s care plan" subtitle={`Shared by ${circle}. Marking a task saves it for the circle.`} />
      <section className="card">
        <h2>{pct}% complete</h2>
        <Progress value={pct} label={`${done} of ${tasks.length} tasks marked done`} />
      </section>
      {tasks.map((task) => (
        <article className="card" key={task.id}>
          <h2>{task.title}</h2>
          <p className="note">
            {task.time} · {task.owner}
          </p>
          <p>{task.detail}</p>
          <button type="button" className={task.done ? 'btn soft' : 'btn'} onClick={() => toggleTask(task.id)}>
            {task.done ? 'Completed · undo' : 'Mark complete'}
          </button>
        </article>
      ))}
    </>
  )
}

function Schedule() {
  const { shifts, visit, people, checkedInAt } = useCare()
  const days = currentWeek()
  const today = days.find((item) => item.isToday) ?? days[0]
  const [dayId, setDayId] = useState(today.id)
  const day = days.find((item) => item.id === dayId) ?? today
  const events = eventsFor(day.name, day.isToday, shifts, visit, people.nurseName, firstName(people.familyName), checkedInAt)

  return (
    <>
      <PageHeader title="Care schedule" subtitle={`Week of ${days[0].heading}. Visits saved for this care circle.`} />
      <div className="week" role="tablist" aria-label="Days">
        {days.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === dayId ? 'day on' : 'day'}
            onClick={() => setDayId(item.id)}
          >
            <span className="day-orb">{item.date}</span>
            <span className="day-label">{item.label}</span>
          </button>
        ))}
      </div>
      <section className="card">
        <h2>
          {day.label} {day.date}
        </h2>
        {events.map((event) => (
          <article className="event" key={event.id}>
            <span className="tag calm">{event.time}</span>
            <h3>{event.title}</h3>
            <p>{event.who}</p>
            {event.status ? (
              <span className={event.status === 'Needs coverage' ? 'tag wait' : 'tag good'}>{event.status}</span>
            ) : null}
          </article>
        ))}
      </section>
    </>
  )
}

function currentWeek() {
  const now = new Date()
  const monday = new Date(now)
  const weekday = monday.getDay()
  monday.setDate(monday.getDate() + (weekday === 0 ? -6 : 1 - weekday))
  monday.setHours(0, 0, 0, 0)
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  return labels.map((label, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    return {
      id: label.toLowerCase(),
      label,
      name: names[index],
      date: String(date.getDate()),
      isToday: date.toDateString() === now.toDateString(),
      heading: monday.toLocaleDateString([], { month: 'long', day: 'numeric' }),
    }
  })
}

function eventsFor(
  dayName: string,
  isToday: boolean,
  shifts: { id: string; when: string; need: string; backup: string; status: string }[],
  visit: string,
  nurseName: string | null,
  familyFirst: string,
  checkedInAt: string | null,
) {
  const listed = shifts
    .filter((shift) => shift.when.startsWith(dayName))
    .map((shift) => {
      if (shift.status === 'filled') return { id: shift.id, time: shift.when, title: shift.need, who: shift.backup, status: 'Coverage approved' }
      if (shift.status === 'offered') {
        return { id: shift.id, time: shift.when, title: shift.need, who: `Offer sent to ${shift.backup}`, status: 'Waiting for approval' }
      }
      return { id: shift.id, time: shift.when, title: shift.need, who: 'No nurse assigned yet', status: 'Needs coverage' }
    })
  if (!isToday) {
    return listed.length > 0
      ? listed
      : [{ id: `${dayName}-empty`, time: 'All day', title: 'Nothing scheduled', who: 'No visit on this day', status: '' }]
  }
  const status = visit === 'in' ? `Checked in${checkedInAt ? ` at ${checkedInAt}` : ''}` : visit === 'done' ? 'Completed' : 'Scheduled'
  return [
    {
      id: 'today-visit',
      time: '8:00 AM – 4:00 PM',
      title: 'Care visit',
      who: nurseName || 'No nurse assigned yet',
      status,
    },
    {
      id: 'today-evening',
      time: '6:00 PM',
      title: 'Evening wellness check',
      who: familyFirst || 'Family',
      status: '',
    },
    ...listed,
  ]
}

function Team() {
  const { members, people } = useCare()
  const roleLabel = { family: 'Family', nurse: 'Nurse', admin: 'Admin' }
  return (
    <>
      <PageHeader
        title={`${firstName(people.recipientName)}’s care team`}
        subtitle="Messages stay in this care circle."
      />
      <section className="card people-list">
        <Person name={people.recipientName} detail={people.city ? `Care recipient · ${people.city}` : 'Care recipient'} />
        {members.map((member) => (
          <Person key={member.id} name={member.name} detail={roleLabel[member.role]} />
        ))}
        {members.length === 0 ? <p className="note">No accounts have joined yet.</p> : null}
      </section>
      <Thread />
    </>
  )
}

function Person({ name, detail }: { name: string; detail: string }) {
  return (
    <div className="person">
      <Avatar name={name} />
      <div className="grow">
        <strong>{name}</strong>
        <p className="note">{detail}</p>
      </div>
    </div>
  )
}

function Thread() {
  const { messages, role, sendMessage, userName } = useCare()
  const viewer = viewerFor(role, userName)
  const [text, setText] = useState('')
  const replies =
    role === 'caregiver'
      ? ['The visit is going well.', 'I will send a note after checkout.']
      : ['Thank you for the update.', 'I can help with the evening check.']

  function submit(event: FormEvent) {
    event.preventDefault()
    sendMessage(text, viewer.author, viewer.role)
    setText('')
  }

  return (
    <section className="card thread">
      <h2>Team messages</h2>
      {messages.length === 0 ? <p className="note">No messages yet.</p> : null}
      {messages.map((message) => {
        const mine = message.author === viewer.author
        return (
          <div className={mine ? 'msg mine' : 'msg'} key={message.id}>
            <div className="msg-meta">
              <strong>{message.author}</strong>
              <span>{message.time}</span>
            </div>
            <p className="bubble">{message.text}</p>
          </div>
        )
      })}
      <div className="choices">
        {replies.map((reply) => (
          <button
            key={reply}
            type="button"
            className="pill"
            onClick={() => sendMessage(reply, viewer.author, viewer.role)}
          >
            {reply}
          </button>
        ))}
      </div>
      <form className="composer" onSubmit={submit}>
        <label className="grow">
          <span className="sr">Message</span>
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a message"
            aria-label="Write a message"
          />
        </label>
        <button className="btn" type="submit">
          Send
        </button>
      </form>
    </section>
  )
}

function FamilyMore() {
  const { setFamilyScreen, people, userName } = useCare()
  const items: { screen: FamilyScreen; icon: IconName; title: string; detail: string }[] = [
    { screen: 'reports', icon: 'heart', title: 'Daily care report', detail: 'Notes the nurse files after a visit' },
    { screen: 'meds', icon: 'tasks', title: 'Medications', detail: 'Record what was already given' },
    { screen: 'profile', icon: 'people', title: `${firstName(people.recipientName)}’s profile`, detail: 'Who is in this circle' },
    { screen: 'market', icon: 'calendar', title: 'Caregiver', detail: 'The nurse who joined this circle' },
    { screen: 'match', icon: 'spark', title: 'Planning score', detail: 'A private calculator for this circle' },
    { screen: 'expenses', icon: 'building', title: 'Family expenses', detail: 'A ledger you keep for this circle' },
    { screen: 'assistant', icon: 'chat', title: 'Care assistant', detail: 'Answers from the records in this circle' },
    { screen: 'safety', icon: 'shield', title: 'Safety', detail: 'Notify this circle inside the app' },
  ]
  return (
    <>
      <PageHeader title="More" subtitle={`Tools for ${firstName(userName)} in this care circle.`} />
      {items.map((item) => (
        <MenuButton
          key={item.screen}
          icon={item.icon}
          title={item.title}
          detail={item.detail}
          onClick={() => setFamilyScreen(item.screen)}
        />
      ))}
    </>
  )
}

function Reports() {
  const { setFamilyScreen, latest, people } = useCare()
  return (
    <>
      <PageHeader
        title="Care reports"
        subtitle="A report appears after the nurse files one."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      {latest ? (
        <ReportCard title="Latest report" note={latest} />
      ) : (
        <section className="card">
          <h2>No report yet</h2>
          <p>
            When {people.nurseName ? firstName(people.nurseName) : 'the nurse'} files a visit note, it shows up here
            for {firstName(people.familyName)}.
          </p>
        </section>
      )}
    </>
  )
}

function ReportCard({
  title,
  note,
}: {
  title: string
  note: {
    author: string
    mood: string
    appetite: string
    mobility: string
    sleep: string
    concerns: string
    notes: string
    at: string
  }
}) {
  return (
    <section className="card">
      <p className="kicker">{title}</p>
      <h2>{note.author}</h2>
      <div className="stats">
        <Stat label="Mood" value={note.mood} />
        <Stat label="Appetite" value={note.appetite} />
        <Stat label="Mobility" value={note.mobility} />
        <Stat label="Sleep" value={note.sleep} />
      </div>
      <p>
        <strong>Concerns. </strong>
        {note.concerns}
      </p>
      <p>{note.notes}</p>
      <p className="note">Submitted at {note.at}</p>
    </section>
  )
}

function Meds({ back }: { back: () => void }) {
  const { meds, recordMed } = useCare()
  return (
    <>
      <PageHeader
        title="Medication schedule"
        subtitle="Illustrative schedule. No drug names and no dose instructions."
        onBack={back}
        backLabel="Back"
      />
      <section className="card soft-note">
        <p>
          This only records what an authorized person says already happened. It never suggests a dose,
          a change, or an extra dose after a missed one.
        </p>
      </section>
      {meds.map((med) => (
        <article className="card" key={med.id}>
          <h2>{med.name}</h2>
          <p className="note">{med.time}</p>
          <span className={`tag ${med.status === 'taken' ? 'good' : med.status === 'scheduled' ? 'wait' : 'alert'}`}>
            {med.status === 'taken'
              ? 'Recorded as taken'
              : med.status === 'scheduled'
                ? 'Scheduled'
                : med.status === 'refused'
                  ? 'Recorded as refused'
                  : 'Recorded as missed'}
          </span>
          <div className="choices">
            <button type="button" className="pill" onClick={() => recordMed(med.id, 'taken')}>
              Record as taken
            </button>
            <button type="button" className="pill" onClick={() => recordMed(med.id, 'refused')}>
              Record as refused
            </button>
            <button type="button" className="pill" onClick={() => recordMed(med.id, 'missed')}>
              Record as missed
            </button>
          </div>
        </article>
      ))}
    </>
  )
}

function Market() {
  const { booking, requestBooking, clearBooking, setFamilyScreen, people } = useCare()
  const nurse = people.nurseName

  return (
    <>
      <PageHeader
        title="Caregiver"
        subtitle="The nurse who has joined this care circle."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      {nurse ? (
        <section className="card">
          <div className="person">
            <Avatar name={nurse} />
            <div className="grow">
              <h2>{nurse}</h2>
              <p className="note">Nurse on this circle{people.city ? ` · ${people.city}` : ''}</p>
            </div>
          </div>
          {booking?.name === nurse ? (
            <>
              <p>A visit request is saved for {firstName(nurse)}. It stays in this app until you clear it.</p>
              <button type="button" className="btn soft" onClick={clearBooking}>
                Clear request
              </button>
            </>
          ) : (
            <button type="button" className="btn" onClick={() => requestBooking({ id: 'nurse', name: nurse })}>
              Request a visit
            </button>
          )}
        </section>
      ) : (
        <section className="card">
          <h2>No nurse has joined yet</h2>
          <p>Share the care circle code from the home screen. When a nurse joins, they appear here.</p>
        </section>
      )}
    </>
  )
}

function Profile() {
  const { setFamilyScreen, people, members } = useCare()
  const roleLabel = { family: 'Family', nurse: 'Nurse', admin: 'Admin' }
  return (
    <>
      <PageHeader
        title={people.recipientName}
        subtitle={people.city ? `Care recipient · ${people.city}` : 'Care recipient'}
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <Expand title="Who can see this circle">
        {members.map((member) => (
          <p key={member.id}>
            <strong>{member.name}. </strong>
            {roleLabel[member.role]}
          </p>
        ))}
      </Expand>
      <section className="card">
        <p className="note">
          Medication records and visit notes in this circle are what the family and nurse enter. They are not medical
          advice.
        </p>
      </section>
    </>
  )
}

function Assistant() {
  const { tasks, meds, visit, setFamilyScreen, people, latest, shifts, userName } = useCare()
  const nurse = people.nurseName ? firstName(people.nurseName) : 'The nurse'
  const [chat, setChat] = useState<{ from: 'you' | 'ai'; text: string }[]>([
    {
      from: 'ai',
      text: 'I can read the records saved in this care circle. I do not diagnose, change medications, or call anyone.',
    },
  ])
  const [text, setText] = useState('')

  function answer(question: string) {
    const open = tasks.filter((task) => !task.done)
    const lowered = question.toLowerCase()
    const visitLine =
      visit === 'in'
        ? `${nurse} is currently checked in.`
        : visit === 'done'
          ? `${nurse} has checked out of today’s visit.`
          : `${nurse} has not checked in yet.`
    if (lowered.includes('summar') || lowered.includes('report')) {
      if (!latest) return `No visit report has been filed yet. ${visitLine}`
      return `${latest.author} reported mood ${latest.mood}, appetite ${latest.appetite}, mobility ${latest.mobility}. Concerns: ${latest.concerns}. ${latest.notes} ${visitLine}`
    }
    if (lowered.includes('task') || lowered.includes('open') || lowered.includes('today') || lowered.includes('still')) {
      if (open.length === 0) return `Every task on today’s plan is marked complete. ${visitLine}`
      return `Still open today: ${open.map((task) => `${task.title} at ${task.time} (${task.owner})`).join('; ')}. ${visitLine}`
    }
    if (lowered.includes('shift') || lowered.includes('schedule') || lowered.includes('who')) {
      if (shifts.length === 0) return `No extra shifts are listed. ${visitLine}`
      return shifts.map((shift) => `${shift.when}: ${shift.need}, ${shift.status}`).join('; ') + `. ${visitLine}`
    }
    if (lowered.includes('med')) {
      const lines = meds.map((med) => `${med.name} at ${med.time} is ${med.status}`).join('; ')
      return `${lines}. I can’t advise on doses or tell anyone to take a missed dose.`
    }
    return 'I can list open tasks, read the latest report, or list shifts saved in this circle.'
  }

  function ask(question: string) {
    const clean = question.trim()
    if (!clean) return
    setChat((list) => [...list, { from: 'you', text: clean }, { from: 'ai', text: answer(clean) }])
    setText('')
  }

  const suggestions = ['What is still open today?', 'Read the latest report.', 'Which shifts need coverage?']

  return (
    <>
      <PageHeader
        title="Care assistant"
        subtitle="Answers use only the records saved in this circle."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <section className="card thread">
        {chat.map((item, index) => (
          <div className={item.from === 'you' ? 'msg mine' : 'msg'} key={`${item.from}-${index}`}>
            <div className="msg-meta">
              <strong>{item.from === 'you' ? firstName(userName) : 'Care assistant'}</strong>
            </div>
            <p className="bubble">{item.text}</p>
          </div>
        ))}
        <div className="choices">
          {suggestions.map((suggestion) => (
            <button key={suggestion} type="button" className="pill" onClick={() => ask(suggestion)}>
              {suggestion}
            </button>
          ))}
        </div>
        <form
          className="composer"
          onSubmit={(event) => {
            event.preventDefault()
            ask(text)
          }}
        >
          <label className="grow">
            <span className="sr">Ask about this care circle</span>
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Ask about this care circle"
              aria-label="Ask about this care circle"
            />
          </label>
          <button className="btn" type="submit">
            Ask
          </button>
        </form>
      </section>
    </>
  )
}

function Safety() {
  const { help, requestHelp, setFamilyScreen } = useCare()
  return (
    <>
      <PageHeader
        title="Safety assistance"
        subtitle="This button notifies the care circle inside the app. It does not call 911."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <section className="card soft-note">
        <p>
          CareConnect is not a monitoring service and not a replacement for emergency services. In an emergency,
          call 911 yourself.
        </p>
      </section>
      {help === 'none' ? (
        <button type="button" className="sos" onClick={requestHelp}>
          <span>Family assistance</span>
          <strong>Notify family</strong>
        </button>
      ) : (
        <section className="card">
          <h2>Request saved</h2>
          <p>Everyone in this care circle can see it on their home screen. No call was placed.</p>
        </section>
      )}
    </>
  )
}

function Expenses() {
  const { setFamilyScreen, expenses, addExpense, members, userName } = useCare()
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const family = members.filter((member) => member.role === 'family')
  const [total, setTotal] = useState('')
  const count = Math.max(family.length, 1)
  const totalValue = Number(total)
  const safeTotal = Number.isFinite(totalValue) && totalValue >= 0 ? totalValue : 0
  const share = count > 0 ? safeTotal / count : 0
  const recorded = expenses.reduce((sum, item) => sum + item.amount, 0)

  function add(event: FormEvent) {
    event.preventDefault()
    const value = Number(amount)
    if (!title.trim() || !Number.isFinite(value) || value <= 0) return
    addExpense({
      title: title.trim(),
      payer: firstName(userName),
      when: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
      amount: value,
    })
    setTitle('')
    setAmount('')
  }

  return (
    <>
      <PageHeader
        title="Family expenses"
        subtitle="A ledger for this circle. Nothing here collects a payment."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <section className="card">
        <h2>{expenses.length === 0 ? 'No costs recorded' : `Recorded · ${money(recorded)}`}</h2>
        {expenses.length === 0 ? <p className="note">Add a cost when someone in the family pays for care.</p> : null}
        <ul className="ledger">
          {expenses.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <p className="note">
                  {item.payer} · {item.when}
                </p>
              </div>
              <strong>{money(item.amount)}</strong>
            </li>
          ))}
        </ul>
        <form className="form" onSubmit={add}>
          <label className="field">
            <span>What was paid</span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Groceries" />
          </label>
          <label className="field">
            <span>Amount</span>
            <input
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/[^0-9.]/g, ''))}
              placeholder="0.00"
            />
          </label>
          <button className="btn" type="submit">
            Add to the ledger
          </button>
        </form>
      </section>
      <section className="card">
        <h2>Monthly split</h2>
        <label className="field">
          <span>Total to split</span>
          <input
            inputMode="decimal"
            value={total}
            onChange={(event) => setTotal(event.target.value.replace(/[^0-9.]/g, ''))}
            placeholder="0.00"
          />
        </label>
        <p className="score-num">{money(share)}</p>
        <p className="note">Equal share for each family account in this circle. This does not collect money.</p>
        <ul className="ledger">
          {(family.length > 0 ? family : [{ id: 'you', name: userName }]).map((member) => (
            <li key={member.id}>
              <strong>{member.name}</strong>
              <strong>{money(share)}</strong>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

function Match() {
  const { setFamilyScreen } = useCare()
  const [skills, setSkills] = useState(100)
  const [availability, setAvailability] = useState(90)
  const [proximity, setProximity] = useState(80)
  const [budget, setBudget] = useState(85)
  const [experience, setExperience] = useState(90)
  const [communication, setCommunication] = useState(100)
  const score =
    skills * 0.3 +
    availability * 0.25 +
    proximity * 0.15 +
    budget * 0.15 +
    experience * 0.1 +
    communication * 0.05
  const rounded = Math.round(score)
  const tone = rounded >= 85 ? 'good' : rounded >= 70 ? 'calm' : rounded >= 55 ? 'wait' : 'alert'
  const label = rounded >= 85 ? 'Strong match' : rounded >= 70 ? 'Good match' : rounded >= 55 ? 'Fair match' : 'Weak match'
  const factors = [
    { name: 'Skills', weight: '30%', value: skills, set: setSkills },
    { name: 'Availability', weight: '25%', value: availability, set: setAvailability },
    { name: 'Proximity', weight: '15%', value: proximity, set: setProximity },
    { name: 'Budget', weight: '15%', value: budget, set: setBudget },
    { name: 'Experience', weight: '10%', value: experience, set: setExperience },
    { name: 'Communication', weight: '5%', value: communication, set: setCommunication },
  ]

  return (
    <>
      <PageHeader
        title="Compatibility score"
        subtitle="A planning calculator for this circle. It does not search other caregivers."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <section className="card score-card">
        <p className="score-num" aria-live="polite">
          {rounded}
        </p>
        <span className={`tag ${tone}`}>{label}</span>
        <p className="note">A compatibility score is not a clinical suitability or safety guarantee.</p>
      </section>
      {factors.map((factor) => (
        <label className="card factor" key={factor.name}>
          <span className="factor-top">
            <strong>
              {factor.name} · {factor.weight}
            </strong>
            <span>{factor.value}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={factor.value}
            onChange={(event) => factor.set(Number(event.target.value))}
            aria-label={factor.name}
          />
        </label>
      ))}
    </>
  )
}

function ElderBody() {
  const { elderScreen } = useCare()
  if (elderScreen === 'help') return <ElderHelp />
  if (elderScreen === 'messages') return <ElderMessages />
  return <ElderHome />
}

function ElderHome() {
  const { tasks, visit, setElderScreen, people, userName } = useCare()
  const next = tasks.find((task) => !task.done)
  const nurse = people.nurseName ? firstName(people.nurseName) : 'Your nurse'
  const withYou =
    visit === 'in'
      ? `${nurse} is checked in.`
      : visit === 'done'
        ? `${nurse} has finished today’s visit.`
        : `${nurse} is scheduled from 8:00 AM to 4:00 PM.`
  return (
    <>
      <PageHeader title={`Hello, ${firstName(userName || people.recipientName)}`} subtitle={withYou} />
      <button type="button" className="sos" onClick={() => setElderScreen('help')}>
        <span>If you want family</span>
        <strong>I need help</strong>
      </button>
      <section className="card">
        <h2>Today</h2>
        {next ? (
          <p>
            Next: {next.title} at {next.time}. {next.owner} is helping with that.
          </p>
        ) : (
          <p>Everything on today’s list is marked done.</p>
        )}
        <ul className="plain">
          {tasks.map((task) => (
            <li key={task.id}>
              <strong>{task.time}</strong>
              <span>
                {task.title}
                {task.done ? ' · Finished' : ''}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <button type="button" className="btn" onClick={() => setElderScreen('messages')}>
        Message my family
      </button>
    </>
  )
}

function ElderHelp() {
  const { help, requestHelp } = useCare()
  return (
    <>
      <PageHeader title="Help" subtitle="This stays in the app. It does not call 911." />
      <section className="card soft-note">
        <p>Asking for family is separate from calling emergency services. In an emergency, call 911 yourself.</p>
      </section>
      {help === 'none' ? (
        <button type="button" className="sos" onClick={requestHelp}>
          <span>Family assistance</span>
          <strong>Notify my family</strong>
        </button>
      ) : (
        <section className="card">
          <h2>Your family can see this</h2>
          <p>It shows on the family home screen. Nobody was called.</p>
        </section>
      )}
    </>
  )
}

function ElderMessages() {
  return (
    <>
      <PageHeader title="Family messages" subtitle="The same thread the rest of this care circle sees." />
      <Thread />
    </>
  )
}

function CaregiverBody() {
  const { caregiverScreen, setCaregiverScreen } = useCare()
  if (caregiverScreen === 'visit') return <Visit />
  if (caregiverScreen === 'tasks') return <Tasks />
  if (caregiverScreen === 'messages') {
    return (
      <>
        <PageHeader title="Care team" subtitle="Messages saved for this care circle." />
        <Thread />
      </>
    )
  }
  if (caregiverScreen === 'more') return <CaregiverMore />
  if (caregiverScreen === 'report') return <ReportForm />
  if (caregiverScreen === 'earnings') return <Earnings />
  if (caregiverScreen === 'training') return <Training />
  if (caregiverScreen === 'meds') return <Meds back={() => setCaregiverScreen('more')} />
  return <CaregiverToday />
}

function CaregiverToday() {
  const { visit, tasks, setCaregiverScreen, people, userName, checkedInAt, checkedOutAt } = useCare()
  const open = tasks.filter((task) => !task.done).length
  const place = people.city ? ` · ${people.city}` : ''
  return (
    <>
      <PageHeader title={`Hello, ${firstName(userName)}`} subtitle={`Today with ${people.recipientName}${place}`} />
      <section className="card">
        <p className="kicker">Today’s visit</p>
        <h2>{people.recipientName}</h2>
        <p>8:00 AM – 4:00 PM · personal care and companionship</p>
        <span className={visit === 'done' ? 'tag good' : visit === 'in' ? 'tag calm' : 'tag wait'}>
          {visit === 'done'
            ? `Checked out${checkedOutAt ? ` at ${checkedOutAt}` : ''}`
            : visit === 'in'
              ? `Checked in${checkedInAt ? ` at ${checkedInAt}` : ''}`
              : 'Ready to check in'}
        </span>
        <button type="button" className="btn" onClick={() => setCaregiverScreen('visit')}>
          {visit === 'done' ? 'Review the visit' : visit === 'in' ? 'Check out' : 'Check in'}
        </button>
      </section>
      <section className="card">
        <h2>{open === 0 ? 'Tasks are complete' : `${open} tasks still open`}</h2>
        <button type="button" className="btn soft" onClick={() => setCaregiverScreen('tasks')}>
          Update the care plan
        </button>
      </section>
    </>
  )
}

function Visit() {
  const { visit, checkIn, checkOut, replayArrival, update, setCaregiverScreen, people, checkedInAt, checkedOutAt } =
    useCare()
  return (
    <>
      <PageHeader title="Visit check-in" subtitle="The time is saved for this care circle." />
      {visit === 'due' ? (
        <section className="card">
          <h2>You are about to check in</h2>
          <p>{people.recipientName} · 8:00 AM – 4:00 PM</p>
          <button type="button" className="btn" onClick={checkIn}>
            Check in
          </button>
        </section>
      ) : null}
      {visit !== 'due' ? (
        <section className="card">
          <h2>{visit === 'in' ? 'Checked in' : 'Visit checked out'}</h2>
          <div className="pair">
            <div>
              <p className="note">Checked in</p>
              <strong>{checkedInAt || '—'}</strong>
            </div>
            <div>
              <p className="note">Checked out</p>
              <strong>{checkedOutAt || '—'}</strong>
            </div>
          </div>
          {visit === 'in' ? (
            <button type="button" className="btn" onClick={checkOut}>
              Check out
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => setCaregiverScreen('report')}>
              {update ? 'Update the care report' : 'Submit the care report'}
            </button>
          )}
        </section>
      ) : null}
      <button type="button" className="btn soft" onClick={replayArrival}>
        Reset check-in
      </button>
    </>
  )
}

function ReportForm() {
  const { visit, fileReport, update, setCaregiverScreen } = useCare()
  const [mood, setMood] = useState('Positive')
  const [appetite, setAppetite] = useState('Normal')
  const [mobility, setMobility] = useState('Assisted walk')
  const [sleep, setSleep] = useState('Reported 7 hours')
  const [concerns, setConcerns] = useState('None reported')
  const [notes, setNotes] = useState('')

  if (visit === 'due') {
    return (
      <>
        <PageHeader title="Care report" onBack={() => setCaregiverScreen('visit')} backLabel="Visit" />
        <section className="card">
          <h2>Check in first</h2>
          <p>Check in before filing the report so the family sees the visit time.</p>
          <button type="button" className="btn" onClick={() => setCaregiverScreen('visit')}>
            Go to check-in
          </button>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Care report"
        subtitle="The family sees this on their home screen."
        onBack={() => setCaregiverScreen('visit')}
        backLabel="Visit"
      />
      {update ? (
        <section className="card">
          <h2>Update on file</h2>
          <p>{update.notes}</p>
          <p className="note">Submitted at {update.at}</p>
        </section>
      ) : null}
      <form
        className="card form"
        onSubmit={(event) => {
          event.preventDefault()
          fileReport({
            mood,
            appetite,
            mobility,
            sleep,
            concerns,
            notes: notes.trim() || 'No extra note was added.',
          })
        }}
      >
        <Choice label="Mood" value={mood} options={['Positive', 'Calm', 'Low']} onPick={setMood} />
        <Choice label="Appetite" value={appetite} options={['Normal', 'Light', 'Refused']} onPick={setAppetite} />
        <Choice label="Mobility" value={mobility} options={['Assisted walk', 'Independent', 'Resting']} onPick={setMobility} />
        <Choice label="Sleep" value={sleep} options={['Reported 7 hours', 'Restless', 'Not recorded']} onPick={setSleep} />
        <Choice
          label="Concerns"
          value={concerns}
          options={['None reported', 'Family should follow up']}
          onPick={setConcerns}
        />
        <label className="field">
          <span>Notes</span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="What happened during the visit"
          />
        </label>
        <button className="btn" type="submit">
          Submit update
        </button>
      </form>
    </>
  )
}

function Choice({
  label,
  value,
  options,
  onPick,
}: {
  label: string
  value: string
  options: string[]
  onPick: (value: string) => void
}) {
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="choices">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={value === option ? 'pill on' : 'pill'}
            onClick={() => onPick(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function CaregiverMore() {
  const { setCaregiverScreen } = useCare()
  return (
    <>
      <PageHeader title="More" subtitle="Reports, medications, and lessons for this circle." />
      <MenuButton
        icon="heart"
        title="Care report"
        detail="File what the family will read"
        onClick={() => setCaregiverScreen('report')}
      />
      <MenuButton
        icon="tasks"
        title="Medications"
        detail="Record a dose that was already handled"
        onClick={() => setCaregiverScreen('meds')}
      />
      <MenuButton
        icon="building"
        title="Visit record"
        detail="Times saved for this circle"
        onClick={() => setCaregiverScreen('earnings')}
      />
      <MenuButton
        icon="spark"
        title="Learning center"
        detail="Lesson progress saved for this circle"
        onClick={() => setCaregiverScreen('training')}
      />
    </>
  )
}

function Earnings() {
  const { setCaregiverScreen, visit, checkedInAt, checkedOutAt } = useCare()
  return (
    <>
      <PageHeader
        title="Visit record"
        subtitle="Check-in times for this circle. Nothing is charged or paid here."
        onBack={() => setCaregiverScreen('more')}
        backLabel="More"
      />
      <section className="card">
        <ul className="ledger">
          <li>
            <span>Checked in</span>
            <strong>{checkedInAt || 'Not yet'}</strong>
          </li>
          <li>
            <span>Checked out</span>
            <strong>{checkedOutAt || 'Not yet'}</strong>
          </li>
          <li>
            <span>Visit</span>
            <strong>{visit === 'done' ? 'Complete' : visit === 'in' ? 'In progress' : 'Not started'}</strong>
          </li>
        </ul>
        <p className="note">Payouts are not connected. The times above are the record for this visit.</p>
      </section>
    </>
  )
}

function Training() {
  const { courses, advanceCourse, setCaregiverScreen } = useCare()
  return (
    <>
      <PageHeader
        title="Learning center"
        subtitle="Progress is saved for this circle. Completing a bar is not a license."
        onBack={() => setCaregiverScreen('more')}
        backLabel="More"
      />
      {courses.map((course) => (
        <article className="card" key={course.id}>
          <h2>{course.title}</h2>
          <Progress value={course.progress} label={`${course.progress}% of this lesson`} />
          <button
            type="button"
            className="btn soft"
            disabled={course.progress >= 100}
            onClick={() => advanceCourse(course.id)}
          >
            {course.progress >= 100 ? 'Completed' : 'Continue lesson'}
          </button>
        </article>
      ))}
    </>
  )
}
