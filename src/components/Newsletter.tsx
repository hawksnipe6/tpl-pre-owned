import { useState, type FormEvent } from 'react'
import { subscribe } from '../lib/subscribe'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done'; sent: boolean } | { kind: 'error'; message: string }

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<State>({ kind: 'idle' })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const value = email.trim()
    if (!EMAIL.test(value)) return setState({ kind: 'error', message: 'Please enter a valid email address.' })
    setState({ kind: 'sending' })
    try {
      const { sent } = await subscribe(value)
      setState({ kind: 'done', sent })
      if (sent) setEmail('')
    } catch (err) {
      setState({ kind: 'error', message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' })
    }
  }

  const invalid = state.kind === 'error'
  return (
    <form className="newsletter" onSubmit={onSubmit} noValidate>
      <h4>Stay up to date</h4>
      <p>New arrivals and offers from The Pen Lounge, by email.</p>
      <div className="news-row">
        <input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Your email address"
          aria-label="Email address"
          aria-invalid={invalid || undefined}
          aria-describedby="news-msg news-error"
          value={email}
          onChange={e => { setEmail(e.target.value); if (state.kind !== 'idle' && state.kind !== 'sending') setState({ kind: 'idle' }) }}
        />
        <button type="submit" className="btn btn-gold" disabled={state.kind === 'sending'}>{state.kind === 'sending' ? 'Subscribing…' : 'Subscribe'}</button>
      </div>
      <p className="news-msg" id="news-msg" role="status">
        {state.kind === 'done' && (state.sent ? 'Thank you. You are subscribed.' : 'This is a preview, so nothing was sent.')}
      </p>
      <p className="news-msg news-error" id="news-error" role="alert">{state.kind === 'error' ? state.message : ''}</p>
    </form>
  )
}
