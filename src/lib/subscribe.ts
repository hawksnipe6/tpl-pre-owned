import { config } from './config'

/**
 * Sends a newsletter sign-up to `VITE_NEWSLETTER_URL` as JSON: `{ "email": "…" }`.
 * With no endpoint configured it does nothing and reports `sent: false`, so the UI can say so honestly.
 */
export async function subscribe(email: string): Promise<{ sent: boolean }> {
  const url = config.newsletterUrl
  if (!url) {
    await new Promise(resolve => setTimeout(resolve, 500))
    return { sent: false }
  }
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email }) })
  if (!res.ok) throw new Error(`The sign-up could not be sent (${res.status}). Please try again.`)
  return { sent: true }
}
