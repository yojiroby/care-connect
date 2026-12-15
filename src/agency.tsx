import { credentials, roster } from './data.ts'
import { useCare, type AgencyScreen } from './store.tsx'

const bars = [
  { day: 'Mon', count: 18 },
  { day: 'Tue', count: 16 },
  { day: 'Wed', count: 21 },
  { day: 'Thu', count: 15 },
  { day: 'Fri', count: 19 },
  { day: 'Sat', count: 9 },
  { day: 'Sun', count: 7 },
]

export function AgencyApp() {
  const { agencyScreen, setAgencyScreen, goWelcome, openCare, shifts } = useCare()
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
          All demos
        </button>
        <button type="button" className="pill" onClick={openCare}>
          Care app
        </button>
        <span className="pill quiet">Sample office · Memphis</span>
      </div>
      <header className="page-head">
        <p className="kicker">Magnolia Home Care</p>
        <h1>Agency desk</h1>
        <p className="lede">A sample operating view. Filling a shift updates the family schedule in this demo.</p>
      </header>
      <nav className="side" aria-label="Agency sections">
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
  return (
    <>
      <section className="metrics">
        <article className="card metric">
          <strong>48</strong>
          <span>Active caregivers</span>
        </article>
        <article className="card metric">
          <strong>112</strong>
          <span>Active clients</span>
        </article>
        <article className="card metric">
          <strong>86</strong>
          <span>Today’s visits</span>
        </article>
        <article className="card metric">
          <strong>{openCount}</strong>
          <span>Unfilled shifts</span>
        </article>
      </section>
      <section className="card">
        <h2>Weekly completed visits</h2>
        <p className="note">Example week, not live operations data.</p>
        <div className="bars" aria-hidden>
          {bars.map((bar) => (
            <div className="bar-col" key={bar.day}>
              <span>{bar.count}</span>
              <div className="bar" style={{ height: `${bar.count * 4}px` }} />
              <span>{bar.day}</span>
            </div>
          ))}
        </div>
        <p className="sr">
          Example completed visits: Monday 18, Tuesday 16, Wednesday 21, Thursday 15, Friday 19, Saturday 9, Sunday 7.
        </p>
      </section>
      <section className="card">
        <h2>Needs attention</h2>
        <p>{openCount === 0 ? 'All sample shifts are covered.' : `${openCount} shifts still need coverage.`}</p>
        <p>3 credentials expire within 30 days.</p>
      </section>
    </>
  )
}

function Shifts() {
  const { shifts, offerShift, approveShift } = useCare()
  return (
    <>
      {shifts.map((shift) => (
        <article className="card" key={shift.id}>
          <p className="kicker">{shift.when}</p>
          <h2>{shift.client}</h2>
          <p>{shift.need}</p>
          {shift.status === 'open' ? <span className="tag wait">Needs coverage</span> : null}
          {shift.status === 'offered' ? <span className="tag calm">Offer sent to {shift.backup}</span> : null}
          {shift.status === 'filled' ? <span className="tag good">Filled by {shift.backup}</span> : null}
          {shift.status === 'open' ? (
            <button type="button" className="btn" onClick={() => offerShift(shift.id)}>
              Offer to {shift.backup}
            </button>
          ) : null}
          {shift.status === 'offered' ? (
            <button type="button" className="btn" onClick={() => approveShift(shift.id)}>
              Approve replacement
            </button>
          ) : null}
          {shift.id === 'thu' ? (
            <p className="note">Margaret’s family schedule shows this Thursday visit.</p>
          ) : (
            <p className="note">Sample shift for the agency desk only.</p>
          )}
        </article>
      ))}
    </>
  )
}

function People() {
  const { visit } = useCare()
  const margaret =
    visit === 'in'
      ? 'Visit in progress with Sarah'
      : visit === 'done'
        ? 'Sarah has checked out'
        : 'Waiting for Sarah to check in'
  return (
    <>
      <section className="card">
        <h2>Caregivers on this desk</h2>
        <p className="note">A short sample of the 48 active caregivers.</p>
        <ul className="plain">
          {roster.map((person) => (
            <li key={person.name}>
              <strong>{person.name}</strong>
              <span>{person.detail}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>Clients</h2>
        <ul className="plain">
          <li>
            <strong>Margaret Johnson</strong>
            <span>{margaret}</span>
          </li>
          <li>
            <strong>Robert Hale</strong>
            <span>Friday morning visit needs coverage</span>
          </li>
          <li>
            <strong>Ellen Brooks</strong>
            <span>Saturday meal visit needs coverage</span>
          </li>
          <li>
            <strong>Naomi Wright</strong>
            <span>Morning visit already completed</span>
          </li>
        </ul>
      </section>
    </>
  )
}

function Alerts({ openCount }: { openCount: number }) {
  return (
    <>
      <section className="card">
        <h2>Coverage</h2>
        <p>
          {openCount === 0
            ? 'Every sample shift has an approved caregiver.'
            : `${openCount} shifts are still open or waiting for approval.`}
        </p>
      </section>
      <section className="card">
        <h2>Credentials expiring</h2>
        <ul className="plain">
          {credentials.map((item) => (
            <li key={item.id}>
              <strong>
                {item.person} · {item.name}
              </strong>
              <span>Expires in {item.days} days in this sample</span>
            </li>
          ))}
        </ul>
        <p className="note">An internal course bar is not a professional license. Real credentials would be reviewed by a person.</p>
      </section>
    </>
  )
}
