import { useCare, type AgencyScreen } from './store.tsx'
import { firstName } from './initialState.ts'

export function AgencyApp() {
  const { agencyScreen, setAgencyScreen, goWelcome, userName, people, shifts } = useCare()
  const openCount = shifts.filter((shift) => shift.status !== 'filled').length
  const tabs: { id: AgencyScreen; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'shifts', label: 'Shifts' },
    { id: 'people', label: 'People' },
    { id: 'alerts', label: 'Alerts' },
  ]

  return (
    <div className="screen screen-in" key={agencyScreen}>
      <div className="top-actions">
        <button type="button" className="pill" onClick={goWelcome}>
          Sign out
        </button>
        <span className="pill quiet">{userName} · Admin</span>
      </div>
      <header className="page-head">
        <p className="kicker">{people.recipientName || 'Care circle'}</p>
        <h1>Care desk</h1>
        <p className="lede">
          This desk is for one care circle{people.city ? ` in ${people.city}` : ''}. Approving a shift updates the
          family schedule.
        </p>
      </header>
      <nav className="side" aria-label="Desk sections">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={agencyScreen === tab.id ? 'on' : ''}
            aria-current={agencyScreen === tab.id ? 'page' : undefined}
            onClick={() => setAgencyScreen(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      {agencyScreen === 'overview' ? <Overview openCount={openCount} /> : null}
      {agencyScreen === 'shifts' ? <Shifts /> : null}
      {agencyScreen === 'people' ? <People /> : null}
      {agencyScreen === 'alerts' ? <Alerts openCount={openCount} /> : null}
    </div>
  )
}

function Overview({ openCount }: { openCount: number }) {
  const { members, visit, shifts } = useCare()
  const nurses = members.filter((member) => member.role === 'nurse').length
  const families = members.filter((member) => member.role === 'family').length
  const filled = shifts.filter((shift) => shift.status === 'filled').length
  return (
    <>
      <section className="metrics">
        <article className="card metric">
          <strong>{members.length}</strong>
          <span>People in this circle</span>
        </article>
        <article className="card metric">
          <strong>{nurses}</strong>
          <span>Nurses joined</span>
        </article>
        <article className="card metric">
          <strong>{families}</strong>
          <span>Family accounts</span>
        </article>
        <article className="card metric">
          <strong>{openCount}</strong>
          <span>Unfilled shifts</span>
        </article>
      </section>
      <section className="card">
        <h2>Today’s visit</h2>
        <p>
          {visit === 'in'
            ? 'The nurse is checked in.'
            : visit === 'done'
              ? 'The nurse has checked out.'
              : 'The nurse has not checked in yet.'}
        </p>
        <p className="note">{filled} shift{filled === 1 ? '' : 's'} approved on this circle.</p>
      </section>
      <section className="card">
        <h2>Needs attention</h2>
        <p>{openCount === 0 ? 'Every listed shift is covered.' : `${openCount} shifts still need coverage.`}</p>
      </section>
    </>
  )
}

function Shifts() {
  const { shifts, offerShift, approveShift, people } = useCare()
  return (
    <>
      {shifts.length === 0 ? (
        <section className="card">
          <h2>No shifts listed</h2>
        </section>
      ) : null}
      {shifts.map((shift) => (
        <article className="card" key={shift.id}>
          <p className="kicker">{shift.when}</p>
          <h2>{shift.client}</h2>
          <p>{shift.need}</p>
          {shift.status === 'open' ? <span className="tag wait">Needs coverage</span> : null}
          {shift.status === 'offered' ? <span className="tag calm">Offer sent to {shift.backup}</span> : null}
          {shift.status === 'filled' ? <span className="tag good">Filled by {shift.backup}</span> : null}
          {shift.status === 'open' && people.nurseName ? (
            <button type="button" className="btn" onClick={() => offerShift(shift.id)}>
              Offer to {people.nurseName}
            </button>
          ) : null}
          {shift.status === 'open' && !people.nurseName ? (
            <p className="note">A nurse needs to join this circle before the shift can be offered.</p>
          ) : null}
          {shift.status === 'offered' ? (
            <button type="button" className="btn" onClick={() => approveShift(shift.id)}>
              Approve replacement
            </button>
          ) : null}
          <p className="note">The family schedule shows this visit for {shift.client}.</p>
        </article>
      ))}
    </>
  )
}

function People() {
  const { members, people, visit } = useCare()
  const visitLine =
    visit === 'in' ? 'Visit in progress' : visit === 'done' ? 'Checked out' : 'Not checked in yet'
  return (
    <>
      <section className="card">
        <h2>People in this circle</h2>
        <ul className="plain">
          {members.map((member) => (
            <li key={member.id}>
              <strong>{member.name}</strong>
              <span>{member.role === 'nurse' ? 'Nurse' : member.role === 'admin' ? 'Admin' : 'Family'}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>Care recipient</h2>
        <ul className="plain">
          <li>
            <strong>{people.recipientName}</strong>
            <span>
              {visitLine}
              {people.nurseName ? ` · ${firstName(people.nurseName)}` : ''}
              {people.city ? ` · ${people.city}` : ''}
            </span>
          </li>
        </ul>
      </section>
    </>
  )
}

function Alerts({ openCount }: { openCount: number }) {
  const { courses, people } = useCare()
  const unfinished = courses.filter((course) => course.progress < 100)
  return (
    <>
      <section className="card">
        <h2>Coverage</h2>
        <p>
          {openCount === 0
            ? 'Every listed shift has an approved nurse.'
            : `${openCount} shifts are still open or waiting for approval.`}
        </p>
      </section>
      <section className="card">
        <h2>Training still open</h2>
        {unfinished.length === 0 ? (
          <p>Every lesson on this circle is marked complete.</p>
        ) : (
          <ul className="plain">
            {unfinished.map((course) => (
              <li key={course.id}>
                <strong>{course.title}</strong>
                <span>
                  {course.progress}% complete
                  {people.nurseName ? ` · ${people.nurseName}` : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="note">Lesson progress is a record for this circle. It is not a professional license.</p>
      </section>
    </>
  )
}
