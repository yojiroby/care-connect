import type { ReactNode } from 'react'

export type IconName =
  | 'home'
  | 'tasks'
  | 'calendar'
  | 'people'
  | 'more'
  | 'back'
  | 'heart'
  | 'chat'
  | 'shield'
  | 'spark'
  | 'building'

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  if (name === 'home') {
    return (
      <svg {...props}>
        <path d="M5 11.2 12 5.5l7 5.7V19a1.2 1.2 0 0 1-1.2 1.2H6.2A1.2 1.2 0 0 1 5 19z" />
        <path d="M10 20.2v-5.2h4v5.2" />
      </svg>
    )
  }
  if (name === 'tasks') {
    return (
      <svg {...props}>
        <circle cx="7" cy="8" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="7" cy="12" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="7" cy="16" r="1.4" fill="currentColor" stroke="none" />
        <path d="M11 8h7M11 12h7M11 16h7" />
      </svg>
    )
  }
  if (name === 'calendar') {
    return (
      <svg {...props}>
        <rect x="4" y="5.5" width="16" height="14" rx="4" />
        <path d="M8 4.5v3M16 4.5v3M4 10h16" />
      </svg>
    )
  }
  if (name === 'people') {
    return (
      <svg {...props}>
        <circle cx="9" cy="9" r="2.2" />
        <circle cx="16" cy="10" r="1.8" />
        <path d="M4.8 18.2c.8-2.4 2.4-3.6 4.2-3.6s3.4 1.2 4.2 3.6" />
        <path d="M13.2 14.8c1.2-.5 2.4-.6 3.5-.2 1.3.6 2.2 1.8 2.6 3.6" />
      </svg>
    )
  }
  if (name === 'more') {
    return (
      <svg {...props}>
        <circle cx="7" cy="12" r="1.3" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
        <circle cx="17" cy="12" r="1.3" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (name === 'back') {
    return (
      <svg {...props}>
        <path d="M14.5 6.5 9 12l5.5 5.5" />
      </svg>
    )
  }
  if (name === 'heart') {
    return (
      <svg {...props}>
        <path d="M12 18.5s-6.2-3.7-6.2-8A3.4 3.4 0 0 1 12 8.2a3.4 3.4 0 0 1 6.2 2.3c0 4.3-6.2 8-6.2 8z" />
      </svg>
    )
  }
  if (name === 'chat') {
    return (
      <svg {...props}>
        <path d="M6 16.5 4.8 19c1.8-.7 3-.9 4-.9h6.4A3.8 3.8 0 0 0 19 14.3V8.8A3.8 3.8 0 0 0 15.2 5H8.8A3.8 3.8 0 0 0 5 8.8v4.2c0 1.3.4 2.3 1 3.5z" />
      </svg>
    )
  }
  if (name === 'shield') {
    return (
      <svg {...props}>
        <path d="M12 4.5 18.5 7v5.2c0 3.4-2.4 5.8-6.5 7.3-4.1-1.5-6.5-3.9-6.5-7.3V7z" />
      </svg>
    )
  }
  if (name === 'spark') {
    return (
      <svg {...props}>
        <path d="M12 4.5c.4 3.2 1.6 5 4.8 6-3.2 1-4.4 2.8-4.8 6-.4-3.2-1.6-5-4.8-6 3.2-1 4.4-2.8 4.8-6z" />
      </svg>
    )
  }
  if (name === 'building') {
    return (
      <svg {...props}>
        <rect x="5" y="4.5" width="14" height="15" rx="3" />
        <path d="M9 8.5h.01M12 8.5h.01M15 8.5h.01M9 12h.01M12 12h.01M15 12h.01M10 19.5v-3h4v3" />
      </svg>
    )
  }
  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="7" />
    </svg>
  )
}

export function money(amount: number) {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

export function Avatar({ name }: { name: string }) {
  const letters = name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
  const tone = name.length % 3 === 0 ? 'clay' : name.length % 3 === 1 ? 'mint' : 'gold'
  return (
    <span className={`avatar ${tone}`} aria-hidden>
      {letters}
    </span>
  )
}

export function PageHeader({
  title,
  subtitle,
  onBack,
  backLabel = 'Back',
}: {
  title: string
  subtitle?: string
  onBack?: () => void
  backLabel?: string
}) {
  return (
    <header className="page-head">
      {onBack ? (
        <button type="button" className="pill" onClick={onBack}>
          <Icon name="back" size={18} />
          {backLabel}
        </button>
      ) : null}
      <h1>{title}</h1>
      {subtitle ? <p className="lede">{subtitle}</p> : null}
    </header>
  )
}

export function Progress({ value, label }: { value: number; label: string }) {
  const width = Math.max(0, Math.min(100, value))
  return (
    <div className="progress-block">
      <div className="track" aria-hidden>
        <div className="fill" style={{ width: `${width}%` }} />
      </div>
      <p className="note" aria-live="polite">
        {label}
      </p>
    </div>
  )
}

export function MenuButton({
  icon,
  title,
  detail,
  onClick,
}: {
  icon: IconName
  title: string
  detail: string
  onClick: () => void
}) {
  return (
    <button type="button" className="row-btn" onClick={onClick}>
      <span className="orb">
        <Icon name={icon} />
      </span>
      <span className="grow">
        <strong>{title}</strong>
        <p>{detail}</p>
      </span>
    </button>
  )
}

export function Expand({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="card expand">
      <summary>
        <span className="grow">{title}</span>
        <span className="pill tiny when-closed">Open</span>
        <span className="pill tiny when-open">Hide</span>
      </summary>
      <div className="expand-body">{children}</div>
    </details>
  )
}
