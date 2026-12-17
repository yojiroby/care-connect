import { useState, type FormEvent } from 'react'
import { useCare, type AccountRole } from './store.tsx'
import { Icon, type IconName } from './ui.tsx'

const roles: { id: AccountRole; title: string; detail: string; icon: IconName }[] = [
  { id: 'family', title: "Patient's family", detail: 'Start a care circle and invite the nurse', icon: 'people' },
  { id: 'nurse', title: 'Nurse', detail: 'Join a circle with the family code', icon: 'heart' },
  { id: 'admin', title: 'Admin', detail: 'Join a circle and manage its shifts', icon: 'building' },
]

export function Welcome() {
  const { login, signup } = useCare()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [role, setRole] = useState<AccountRole>('family')
  const [name, setName] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [city, setCity] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'in') await login(email.trim(), password)
      else {
        await signup({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          recipientName: recipientName.trim(),
          city: city.trim(),
        })
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen screen-in">
      <div className="brand">
        <span className="logo" aria-hidden />
        <div className="grow">
          <p className="kicker">CareConnect</p>
          <h1>{mode === 'in' ? 'Sign in' : 'Create an account'}</h1>
        </div>
      </div>
      <p className="lede">
        {mode === 'in'
          ? 'Use the email and password for your family, nurse, or admin account.'
          : 'Family accounts open a care circle. Nurses and admins join that circle with a code.'}
      </p>

      {mode === 'up' ? (
        <div className="account-list" role="group" aria-label="Account type">
          {roles.map((account) => {
            const on = role === account.id
            return (
              <button
                key={account.id}
                type="button"
                className={on ? 'account on' : 'account'}
                aria-pressed={on}
                onClick={() => {
                  setRole(account.id)
                  setError('')
                }}
              >
                <span className={account.id === 'admin' ? 'orb clay' : 'orb'}>
                  <Icon name={account.icon} />
                </span>
                <span className="grow">
                  <strong>{account.title}</strong>
                  <p>{account.detail}</p>
                </span>
              </button>
            )
          })}
        </div>
      ) : null}

      <form className="card form" onSubmit={submit}>
        {mode === 'up' ? (
          <label className="field">
            <span>Your name</span>
            <input
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Full name"
            />
          </label>
        ) : null}
        {mode === 'up' && role === 'family' ? (
          <>
            <label className="field">
              <span>Person you care for</span>
              <input
                value={recipientName}
                onChange={(event) => setRecipientName(event.target.value)}
                placeholder="Their name"
              />
            </label>
            <label className="field">
              <span>City</span>
              <input value={city} onChange={(event) => setCity(event.target.value)} placeholder="City" />
            </label>
          </>
        ) : null}
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@email.com"
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={mode === 'up' ? 'At least 8 characters' : 'Password'}
          />
        </label>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Please wait' : mode === 'in' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <button
        type="button"
        className="btn soft"
        onClick={() => {
          setMode(mode === 'in' ? 'up' : 'in')
          setError('')
        }}
      >
        {mode === 'in' ? 'Need an account? Create one' : 'Already have an account? Sign in'}
      </button>
    </div>
  )
}

export function JoinCircle() {
  const { joinCircle, goWelcome, accountRole } = useCare()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const who = accountRole === 'admin' ? 'Admin' : 'Nurse'

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await joinCircle(code)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'That code could not be used.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen screen-in">
      <div className="brand">
        <span className="logo" aria-hidden />
        <div className="grow">
          <p className="kicker">{who}</p>
          <h1>Join a care circle</h1>
        </div>
      </div>
      <p className="lede">Ask the family for their care circle code. It is on their home screen.</p>
      <form className="card form" onSubmit={submit}>
        <label className="field">
          <span>Care circle code</span>
          <input
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="ABC234"
            autoCapitalize="characters"
            autoComplete="off"
          />
        </label>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Please wait' : 'Join'}
        </button>
      </form>
      <button type="button" className="btn soft" onClick={goWelcome}>
        Sign out
      </button>
    </div>
  )
}
