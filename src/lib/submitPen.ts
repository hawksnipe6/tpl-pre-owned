import { config } from './config'

/**
 * Sends a seller submission as multipart form data to `VITE_SELLER_SUBMIT_URL`.
 * With no endpoint configured it does nothing and reports `sent: false`, so the UI can say so honestly.
 */
export async function submitPen(values: Record<string, string>, photos: File[]): Promise<{ sent: boolean }> {
  const url = config.sellerSubmitUrl
  if (!url) {
    await new Promise(resolve => setTimeout(resolve, 700))
    return { sent: false }
  }
  const body = new FormData()
  for (const [key, value] of Object.entries(values)) body.append(key, value)
  for (const photo of photos) body.append('photos', photo, photo.name)
  const res = await fetch(url, { method: 'POST', body })
  if (!res.ok) throw new Error(`The submission could not be sent (${res.status}). Please try again.`)
  return { sent: true }
}
