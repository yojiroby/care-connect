import { AgencyApp } from './agency.tsx'
import { CareApp } from './care.tsx'
import { CareProvider, useCare } from './store.tsx'
import { JoinCircle, Welcome } from './welcome.tsx'

function Shell() {
  const { status, zone } = useCare()
  if (status === 'loading') {
    return (
      <main className="shell">
        <p className="lede">Opening your care circle…</p>
      </main>
    )
  }
  if (status === 'needsJoin') {
    return (
      <main className="shell">
        <JoinCircle />
      </main>
    )
  }
  const wide = status === 'ready' && zone === 'agency'
  return (
    <main className={wide ? 'shell wide' : 'shell'}>
      {status !== 'ready' ? <Welcome /> : null}
      {status === 'ready' && zone === 'care' ? <CareApp /> : null}
      {status === 'ready' && zone === 'agency' ? <AgencyApp /> : null}
    </main>
  )
}

export function Root() {
  return (
    <CareProvider>
      <Shell />
    </CareProvider>
  )
}
