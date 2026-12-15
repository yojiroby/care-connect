import { useState, type FormEvent } from 'react'
import {
  caregivers,
  contacts,
  expenses,
  familyNames,
  morningReport,
  serviceFilters,
  week,
} from './data.ts'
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

function viewerFor(role: Role) {
  if (role === 'elder') return { author: 'Margaret', role: 'Care recipient' }
  if (role === 'caregiver') return { author: 'Sarah', role: 'Caregiver' }
  return { author: 'James', role: 'Family' }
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
        <RoleSwitch />
        <HelpBanner />
        {store.role === 'family' ? <FamilyBody /> : null}
        {store.role === 'elder' ? <ElderBody /> : null}
        {store.role === 'caregiver' ? <CaregiverBody /> : null}
      </div>
      <Dock />
    </div>
  )
}

function RoleSwitch() {
  const { role, chooseRole, goWelcome } = useCare()
  const options: { id: Role; name: string; detail: string }[] = [
    { id: 'family', name: 'James', detail: 'Family' },
    { id: 'elder', name: 'Margaret', detail: 'Loved one' },
    { id: 'caregiver', name: 'Sarah', detail: 'Caregiver' },
  ]
  return (
    <div className="switcher">
      <div className="top-actions">
        <button type="button" className="pill" onClick={goWelcome}>
          All demos
        </button>
        <span className="pill quiet">Sample day · Dec 14</span>
      </div>
      <p className="kicker">View this day as</p>
      <div className="roles" role="tablist" aria-label="Choose a person">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={role === option.id}
            className={role === option.id ? 'on' : ''}
            onClick={() => chooseRole(option.id)}
          >
            <strong>{option.name}</strong>
            <small>{option.detail}</small>
          </button>
        ))}
      </div>
    </div>
  )
}

function HelpBanner() {
  const { help, role, elderScreen, acknowledgeHelp } = useCare()
  if (help === 'none') return null
  if (role === 'elder' && elderScreen === 'help') return null
  const seen = help === 'seen'
  return (
    <section className="card banner">
      <h2>{seen ? 'Assistance request seen' : 'Margaret asked for help'}</h2>
      <p>
        {role === 'elder'
          ? seen
            ? 'James marked your sample request as seen. No real alert was sent.'
            : 'Your family would be notified. This demo did not send a real alert.'
          : seen
            ? 'James marked the sample request as seen.'
            : 'Margaret used the help button. This demo did not text or call anyone.'}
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
      <nav className="dock" aria-label="Margaret">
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
      <nav className="dock" aria-label="Sarah">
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
    <nav className="dock" aria-label="James">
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
  const { tasks, latest, visit, setFamilyScreen } = useCare()
  const done = tasks.filter((task) => task.done).length
  const next = tasks.find((task) => !task.done)
  const breakfast = tasks.find((task) => task.id === 'breakfast')
  const visitCopy =
    visit === 'in'
      ? 'Checked in at 8:02 AM. With Margaret until 4:00 PM.'
      : visit === 'done'
        ? 'Today’s visit is checked out.'
        : 'Scheduled from 8:00 AM to 4:00 PM. Not checked in yet.'

  return (
    <>
      <PageHeader title="Hello, James" subtitle="Caring for Margaret Johnson · Memphis" />
      <section className="card">
        <p className="kicker">Who is providing care</p>
        <div className="person">
          <Avatar name="Sarah Williams" />
          <div className="grow">
            <h2>Sarah Williams</h2>
            <p className="note">{visitCopy}</p>
          </div>
        </div>
        <span className={visit === 'done' ? 'tag good' : visit === 'in' ? 'tag calm' : 'tag wait'}>
          {visit === 'done' ? 'Visit complete' : visit === 'in' ? 'Visit in progress' : 'Not checked in'}
        </span>
      </section>

      <section className="card">
        <p className="kicker">Daily care report</p>
        <h2>Today · {latest.author}</h2>
        <div className="stats">
          <Stat label="Breakfast" value={breakfast?.done ? 'Completed' : 'Still open'} />
          <Stat label="Mood" value={latest.mood} />
          <Stat label="Mobility" value={latest.mobility} />
          <Stat label="Concerns" value={latest.concerns} />
        </div>
        <button type="button" className="btn soft" onClick={() => setFamilyScreen('reports')}>
          Read the full report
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
  const { tasks, toggleTask } = useCare()
  const done = tasks.filter((task) => task.done).length
  const pct = Math.round((done / tasks.length) * 100)
  return (
    <>
      <PageHeader title="Today’s care plan" subtitle="Shared by the family and Sarah. Marking a task updates it for everyone in this demo." />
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
  const { shifts, visit } = useCare()
  const [dayId, setDayId] = useState('mon')
  const day = week.find((item) => item.id === dayId) ?? week[0]
  const thursday = shifts.find((shift) => shift.id === 'thu')

  return (
    <>
      <PageHeader title="Care schedule" subtitle="Week of December 14. Sample visits, one appointment, and one open shift." />
      <div className="week" role="tablist" aria-label="Days">
        {week.map((item) => (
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
        {day.events.map((event) => {
          let who = event.who
          let status = ''
          if (event.id === 'mon-visit') {
            status = visit === 'in' ? 'In progress' : visit === 'done' ? 'Completed' : 'Scheduled'
          }
          if (event.id === 'thu-shift' && thursday) {
            if (thursday.status === 'filled') {
              who = thursday.backup
              status = 'Coverage approved'
            } else if (thursday.status === 'offered') {
              who = `Offer sent to ${thursday.backup}`
              status = 'Waiting for approval'
            } else {
              who = 'No caregiver assigned yet'
              status = 'Needs coverage'
            }
          }
          return (
            <article className="event" key={event.id}>
              <span className="tag calm">{event.time}</span>
              <h3>{event.title}</h3>
              <p>{who}</p>
              {status ? <span className={status === 'Needs coverage' ? 'tag wait' : 'tag good'}>{status}</span> : null}
            </article>
          )
        })}
      </section>
    </>
  )
}

function Team() {
  return (
    <>
      <PageHeader
        title="Margaret’s care team"
        subtitle="4 people can see this sample thread. Messages stay inside the demo."
      />
      <section className="card people-list">
        <Person name="James Johnson" detail="Son · coordinator" />
        <Person name="Lisa Johnson" detail="Daughter · groceries and laundry" />
        <Person name="Sarah Williams" detail="Caregiver · on duty today" />
        <Person name="Margaret Johnson" detail="Care recipient" />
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
  const { messages, role, sendMessage } = useCare()
  const viewer = viewerFor(role)
  const [text, setText] = useState('')
  const replies =
    role === 'elder'
      ? ['I am doing fine, thank you.', 'Could someone sit with me this afternoon?']
      : role === 'caregiver'
        ? ['The afternoon walk is finished and Margaret is resting.', 'Lunch is prepared.']
        : ['I can take the evening check.', 'Thank you for the update.']

  function submit(event: FormEvent) {
    event.preventDefault()
    sendMessage(text, viewer.author, viewer.role)
    setText('')
  }

  return (
    <section className="card thread">
      <h2>Team messages</h2>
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
  const { setFamilyScreen } = useCare()
  const items: { screen: FamilyScreen; icon: IconName; title: string; detail: string }[] = [
    { screen: 'reports', icon: 'heart', title: 'Daily care report', detail: 'Mood, meals, mobility, and Sarah’s notes' },
    { screen: 'meds', icon: 'tasks', title: 'Medications', detail: 'Record what was already given' },
    { screen: 'profile', icon: 'people', title: 'Margaret’s profile', detail: 'Preferences, mobility, and contacts' },
    { screen: 'market', icon: 'calendar', title: 'Find a caregiver', detail: 'Sample listings and hypothetical rates' },
    { screen: 'match', icon: 'spark', title: 'Compatibility match', detail: 'Move the sliders to change the score' },
    { screen: 'expenses', icon: 'building', title: 'Family expenses', detail: 'Split a sample monthly total' },
    { screen: 'assistant', icon: 'chat', title: 'Care assistant', detail: 'Summaries from this sample record' },
    { screen: 'safety', icon: 'shield', title: 'Safety', detail: 'A practice assistance request' },
  ]
  return (
    <>
      <PageHeader title="More" subtitle="The rest of James’s care tools for this sample day." />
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
  const { setFamilyScreen, update, latest } = useCare()
  return (
    <>
      <PageHeader
        title="Care reports"
        subtitle="Original notes stay visible. A later update is labeled separately."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <ReportCard title="Morning report" note={morningReport} />
      {update ? <ReportCard title="Latest update" note={latest} /> : (
        <section className="card">
          <h2>No afternoon update yet</h2>
          <p>When Sarah files a visit update, it shows up here for James.</p>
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
  note: typeof morningReport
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
  const { booking, requestBooking, clearBooking, setFamilyScreen } = useCare()
  const [query, setQuery] = useState('')
  const [service, setService] = useState('All')
  const [selected, setSelected] = useState<string | null>(null)
  const match = caregivers.find((person) => person.id === selected)
  const visible = caregivers.filter((person) => {
    const needle = query.trim().toLowerCase()
    const textOk =
      needle.length === 0 ||
      person.name.toLowerCase().includes(needle) ||
      person.services.some((item) => item.toLowerCase().includes(needle))
    const serviceOk = service === 'All' || person.services.includes(service)
    return textOk && serviceOk
  })

  if (match) {
    const requested = booking?.id === match.id
    return (
      <>
        <PageHeader title={match.name} subtitle={match.area} onBack={() => setSelected(null)} backLabel="Caregivers" />
        <section className="card">
          <div className="person">
            <Avatar name={match.name} />
            <div className="grow">
              <h2>
                {match.years} years of experience
              </h2>
              <p className="note">{match.blurb}</p>
            </div>
            <div className="price">
              <strong>${match.rate}</strong>
              <span>per hour</span>
            </div>
          </div>
          <div className="choices">
            {match.services.map((item) => (
              <span className="tag calm" key={item}>
                {item}
              </span>
            ))}
            <span className="tag calm">Identity reviewed</span>
          </div>
          <p className="note">
            A badge names a check on file. It is not a promise that a caregiver is safe. Rate is
            hypothetical.
          </p>
          {requested ? (
            <p>Request sent. In the full app, {match.name.split(' ')[0]} would accept or decline. Nobody was contacted.</p>
          ) : (
            <button
              type="button"
              className="btn"
              onClick={() => requestBooking({ id: match.id, name: match.name })}
            >
              Request a visit
            </button>
          )}
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Find a caregiver"
        subtitle="Illustrative listings and hypothetical rates."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      {booking ? (
        <section className="card">
          <h2>Request sent</h2>
          <p>Your sample request is with {booking.name}. This demo does not contact anyone.</p>
          <button type="button" className="btn soft" onClick={clearBooking}>
            Clear request
          </button>
        </section>
      ) : null}
      <label className="field">
        <span>Search by name or service</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Companionship, meals…" />
      </label>
      <div className="choices">
        {serviceFilters.map((item) => (
          <button key={item} type="button" className={service === item ? 'pill on' : 'pill'} onClick={() => setService(item)}>
            {item}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <section className="card">
          <h2>No sample caregiver matches</h2>
          <button
            type="button"
            className="btn soft"
            onClick={() => {
              setQuery('')
              setService('All')
            }}
          >
            Clear filters
          </button>
        </section>
      ) : (
        visible.map((person) => (
          <button key={person.id} type="button" className="row-btn" onClick={() => setSelected(person.id)}>
            <Avatar name={person.name} />
            <span className="grow">
              <strong>{person.name}</strong>
              <p>
                {person.years} years · {person.services.join(' · ')}
              </p>
            </span>
            <span className="price">
              <strong>${person.rate}</strong>
              <span>per hour</span>
            </span>
          </button>
        ))
      )}
    </>
  )
}

function Profile() {
  const { setFamilyScreen } = useCare()
  return (
    <>
      <PageHeader
        title="Margaret Johnson"
        subtitle="76 years old · care recipient · Memphis"
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <Expand title="Home assistance plan">
        <p>Weekday visits with Sarah, family coverage in the evening, and a backup caregiver when a shift opens.</p>
      </Expand>
      <Expand title="Mobility">
        <p>Walking assistance for outings. The walker stays within reach. This is a sample preference, not a clinical order.</p>
      </Expand>
      <Expand title="Meal preferences">
        <p>Warm breakfast, soup at lunch, and a small dinner. Confirm any real diet with a clinician. This demo does not prescribe meals.</p>
      </Expand>
      <Expand title="Daily instructions">
        <p>Offer choices. Keep the pace unhurried. Tea rather than coffee. A rest after lunch.</p>
      </Expand>
      <Expand title="Emergency contacts">
        {contacts.map((contact) => (
          <p key={contact.name}>
            <strong>{contact.name}. </strong>
            {contact.detail}
          </p>
        ))}
      </Expand>
      <section className="card">
        <p className="note">In this sample, James, Lisa, and Sarah can view the profile. Access would be enforced on the server in the real product.</p>
      </section>
    </>
  )
}

function Assistant() {
  const { tasks, meds, visit, setFamilyScreen } = useCare()
  const [chat, setChat] = useState<{ from: 'you' | 'ai'; text: string }[]>([
    {
      from: 'ai',
      text: 'I can organize this sample care record. I do not diagnose, change medications, or call anyone.',
    },
  ])
  const [text, setText] = useState('')

  function answer(question: string) {
    const open = tasks.filter((task) => !task.done)
    const lowered = question.toLowerCase()
    const visitLine =
      visit === 'in'
        ? 'Sarah is currently checked in.'
        : visit === 'done'
          ? 'Sarah has checked out of today’s visit.'
          : 'Sarah has not checked in yet.'
    if (lowered.includes('summar')) {
      return `Five scheduled visits were completed in the sample week. Reports describe regular meal assistance, daily companionship, and several assisted walks. One afternoon activity was rescheduled. No new concerns were documented in the morning report. ${visitLine}`
    }
    if (lowered.includes('task') || lowered.includes('open') || lowered.includes('today') || lowered.includes('still')) {
      if (open.length === 0) return `Every task on today’s plan is marked complete. ${visitLine}`
      return `Still open today: ${open.map((task) => `${task.title} at ${task.time} (${task.owner})`).join('; ')}. ${visitLine}`
    }
    if (lowered.includes('appoint') || lowered.includes('transport') || lowered.includes('who')) {
      return 'James is driving Margaret to a primary care appointment tomorrow at 10:30 AM. Lisa is bringing groceries this evening.'
    }
    if (lowered.includes('med')) {
      const lines = meds.map((med) => `${med.name} at ${med.time} is ${med.status}`).join('; ')
      return `${lines}. I can’t advise on doses or tell anyone to take a missed dose.`
    }
    return 'I can summarize the week, list open tasks, or say who is handling tomorrow’s appointment. I only use this fictional record.'
  }

  function ask(question: string) {
    const clean = question.trim()
    if (!clean) return
    setChat((list) => [...list, { from: 'you', text: clean }, { from: 'ai', text: answer(clean) }])
    setText('')
  }

  const suggestions = [
    "Summarize Mom's care reports this week.",
    'What is still open today?',
    "Who is handling tomorrow's appointment?",
  ]

  return (
    <>
      <PageHeader
        title="Care assistant"
        subtitle="Simulated answers from fictional records."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <section className="card thread">
        {chat.map((item, index) => (
          <div className={item.from === 'you' ? 'msg mine' : 'msg'} key={`${item.from}-${index}`}>
            <div className="msg-meta">
              <strong>{item.from === 'you' ? 'James' : 'Care assistant'}</strong>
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
            <span className="sr">Ask about this sample record</span>
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Ask about this sample record"
              aria-label="Ask about this sample record"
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
        subtitle="Practice only. This screen cannot reach emergency services."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <section className="card soft-note">
        <p>
          The real product could offer a direct 911 call in the U.S. and a separate note to family.
          CareConnect is not a monitoring service and not a replacement for emergency services. This
          demo will not dial, text, or dispatch anyone.
        </p>
      </section>
      {help === 'none' ? (
        <button type="button" className="sos" onClick={requestHelp}>
          <span>Family assistance</span>
          <strong>Notify family</strong>
        </button>
      ) : (
        <section className="card">
          <h2>Sample request recorded</h2>
          <p>James and Lisa would see it on their home screen. No notification left this demo.</p>
        </section>
      )}
    </>
  )
}

function Expenses() {
  const { setFamilyScreen } = useCare()
  const [total, setTotal] = useState('2400')
  const [count, setCount] = useState('3')
  const totalValue = Number(total)
  const countValue = Number(count)
  const safeTotal = Number.isFinite(totalValue) && totalValue >= 0 ? totalValue : 0
  const safeCount = Number.isFinite(countValue) && countValue > 0 ? Math.min(8, Math.round(countValue)) : 0
  const share = safeCount > 0 ? safeTotal / safeCount : 0

  return (
    <>
      <PageHeader
        title="Family expenses"
        subtitle="A sample ledger. The split is a calculator, not a payment."
        onBack={() => setFamilyScreen('more')}
        backLabel="More"
      />
      <section className="card">
        <h2>Recent sample costs</h2>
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
      </section>
      <section className="card">
        <h2>Monthly split</h2>
        <label className="field">
          <span>Total monthly care expenses</span>
          <input
            inputMode="decimal"
            value={total}
            onChange={(event) => setTotal(event.target.value.replace(/[^0-9.]/g, ''))}
          />
        </label>
        <label className="field">
          <span>Contributing family members</span>
          <input
            inputMode="numeric"
            value={count}
            onChange={(event) => setCount(event.target.value.replace(/[^0-9]/g, '').slice(0, 1))}
          />
        </label>
        {safeCount === 0 ? (
          <p>Add at least one family member to calculate a share.</p>
        ) : (
          <>
            <p className="score-num">{money(share)}</p>
            <p className="note">Equal monthly contribution per person. This demo does not collect money.</p>
            <ul className="ledger">
              {familyNames.slice(0, safeCount).map((name) => (
                <li key={name}>
                  <strong>{name}</strong>
                  <strong>{money(share)}</strong>
                </li>
              ))}
            </ul>
          </>
        )}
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
        subtitle="People who miss a required credential, schedule, or safety check are removed before this score."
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
  const { tasks, visit, setElderScreen } = useCare()
  const next = tasks.find((task) => !task.done)
  const withYou =
    visit === 'in' ? 'Sarah is with you until 4:00 PM.' : visit === 'done' ? 'Sarah has finished today’s visit.' : 'Sarah is scheduled from 8:00 AM to 4:00 PM.'
  return (
    <>
      <PageHeader title="Hello, Margaret" subtitle={withYou} />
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
      <PageHeader title="Help" subtitle="Large buttons. This demo stays on this device." />
      <section className="card soft-note">
        <p>Asking for family is separate from calling emergency services. This demo will not call 911.</p>
      </section>
      {help === 'none' ? (
        <button type="button" className="sos" onClick={requestHelp}>
          <span>Family assistance</span>
          <strong>Notify my family</strong>
        </button>
      ) : (
        <section className="card">
          <h2>Your family can see this</h2>
          <p>Switch to James to mark the sample request as seen. Nobody was called.</p>
        </section>
      )}
    </>
  )
}

function ElderMessages() {
  return (
    <>
      <PageHeader title="Family messages" subtitle="The same thread James and Sarah see." />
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
        <PageHeader title="Care team" subtitle="Messages with James, Lisa, and Margaret." />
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
  const { visit, tasks, setCaregiverScreen } = useCare()
  const open = tasks.filter((task) => !task.done).length
  return (
    <>
      <PageHeader title="Hello, Sarah" subtitle="Monday with Margaret Johnson · Midtown Memphis" />
      <section className="card">
        <p className="kicker">Today’s visit</p>
        <h2>Margaret Johnson</h2>
        <p>8:00 AM – 4:00 PM · personal care and companionship</p>
        <span className={visit === 'done' ? 'tag good' : visit === 'in' ? 'tag calm' : 'tag wait'}>
          {visit === 'done' ? 'Checked out' : visit === 'in' ? 'Checked in at 8:02 AM' : 'Ready to check in'}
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
  const { visit, checkIn, checkOut, replayArrival, update, setCaregiverScreen } = useCare()
  return (
    <>
      <PageHeader title="Visit check-in" subtitle="Location is one signal. GPS can be wrong, so a person can review exceptions." />
      {visit === 'due' ? (
        <section className="card">
          <h2>You are about to check in</h2>
          <p>Margaret Johnson · 8:00 AM – 4:00 PM</p>
          <button type="button" className="btn" onClick={checkIn}>
            Check in
          </button>
        </section>
      ) : null}
      {visit !== 'due' ? (
        <section className="card">
          <h2>{visit === 'in' ? 'Within the visit area' : 'Visit checked out'}</h2>
          <div className="pair">
            <div>
              <p className="note">Allowed radius</p>
              <strong>100 m</strong>
            </div>
            <div>
              <p className="note">Sample distance</p>
              <strong>65 m</strong>
            </div>
          </div>
          <Progress value={65} label="65 m is inside the 100 m visit area in this sample." />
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
        Replay arrival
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
          <p>The sample visit needs a check-in before the report is filed.</p>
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
        subtitle="James will see this update beside the morning report."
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
      <PageHeader title="More" subtitle="Sarah’s other tools for this sample day." />
      <MenuButton
        icon="heart"
        title="Care report"
        detail="File what James will read"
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
        title="Earnings example"
        detail="A hypothetical visit payout"
        onClick={() => setCaregiverScreen('earnings')}
      />
      <MenuButton
        icon="spark"
        title="Learning center"
        detail="Sample courses and progress"
        onClick={() => setCaregiverScreen('training')}
      />
    </>
  )
}

function Earnings() {
  const { setCaregiverScreen, visit } = useCare()
  return (
    <>
      <PageHeader
        title="Earnings example"
        subtitle="Hypothetical numbers. Nothing is charged or paid."
        onBack={() => setCaregiverScreen('more')}
        backLabel="More"
      />
      <section className="card">
        <ul className="ledger">
          <li>
            <span>Hourly service rate</span>
            <strong>$25.00</strong>
          </li>
          <li>
            <span>Hours worked</span>
            <strong>8</strong>
          </li>
          <li>
            <span>Family payment</span>
            <strong>$200.00</strong>
          </li>
          <li>
            <span>Caregiver allocation</span>
            <strong>$180.00</strong>
          </li>
          <li>
            <span>Platform commission</span>
            <strong>$20.00</strong>
          </li>
        </ul>
        <p className="note">
          Sample marketplace visit with a 10% commission, before processing fees, taxes, or other costs.
          {visit === 'done' ? ' Today’s checkout would be ready for a timesheet in the full app.' : ''}
        </p>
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
        subtitle="Practice progress only. Completing a bar is not a license or certificate."
        onBack={() => setCaregiverScreen('more')}
        backLabel="More"
      />
      {courses.map((course) => (
        <article className="card" key={course.id}>
          <h2>{course.title}</h2>
          <Progress value={course.progress} label={`${course.progress}% of this sample lesson`} />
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
