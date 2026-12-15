import { useCare } from './store.tsx'
import { Icon } from './ui.tsx'

export function Welcome({ onRestart }: { onRestart: () => void }) {
  const { openCare, openAgency } = useCare()

  return (
    <div className="screen screen-in">
      <div className="brand">
        <span className="logo" aria-hidden />
        <div className="grow">
          <p className="kicker">Family care demo</p>
          <h1>CareConnect</h1>
        </div>
      </div>
      <p className="lede">Your family care companion. Tap through it the way the real app would move.</p>

      <button type="button" className="entry" onClick={openCare}>
        <span className="orb">
          <Icon name="heart" />
        </span>
        <span className="grow">
          <strong>Care app</strong>
          <p>James, Margaret, and Sarah share one sample day.</p>
        </span>
      </button>

      <button type="button" className="entry" onClick={openAgency}>
        <span className="orb clay">
          <Icon name="building" />
        </span>
        <span className="grow">
          <strong>Agency desk</strong>
          <p>Magnolia Home Care covers open shifts in Memphis.</p>
        </span>
      </button>

      <section className="card">
        <h2>A good path to try</h2>
        <ol className="steps">
          <li>
            <span className="num">1</span>
            <span>Open the care app and read Sarah’s visit with Margaret.</span>
          </li>
          <li>
            <span className="num">2</span>
            <span>Mark a task complete, then send a note to the care team.</span>
          </li>
          <li>
            <span className="num">3</span>
            <span>Switch to Margaret and ask the family for help.</span>
          </li>
          <li>
            <span className="num">4</span>
            <span>Switch to Sarah, review check-in, and check out.</span>
          </li>
          <li>
            <span className="num">5</span>
            <span>Open the agency desk and fill Thursday’s open shift.</span>
          </li>
        </ol>
      </section>

      <section className="card soft-note">
        <h2>This is a demo</h2>
        <p>
          Margaret Johnson, her family, and the caregivers are fictional. Nothing here gives medical
          advice, monitors anyone, or contacts emergency services. Refresh, or start the sample day
          over, to reset it.
        </p>
        <button type="button" className="btn soft" onClick={onRestart}>
          Start the sample day over
        </button>
      </section>
    </div>
  )
}
