import { useState } from 'react'
import { AgencyApp } from './agency.tsx'
import { CareApp } from './care.tsx'
import { CareProvider, useCare } from './store.tsx'
import { Welcome } from './welcome.tsx'

function Demo({ onRestart }: { onRestart: () => void }) {
  const { zone } = useCare()
  return (
    <main className={zone === 'agency' ? 'shell wide' : 'shell'}>
      {zone === 'welcome' ? <Welcome onRestart={onRestart} /> : null}
      {zone === 'care' ? <CareApp /> : null}
      {zone === 'agency' ? <AgencyApp /> : null}
    </main>
  )
}

export function Root() {
  const [story, setStory] = useState(0)
  return (
    <CareProvider key={story}>
      <Demo onRestart={() => setStory((count) => count + 1)} />
    </CareProvider>
  )
}
