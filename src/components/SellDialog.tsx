import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { GRADES, MAKER_SUGGESTIONS } from '../lib/constants'
import { submitPen } from '../lib/submitPen'
import { Icon } from './Icon'
import { TermsPanel } from './TermsPanel'

const FILLING = ['Cartridge / converter', 'Piston', 'Lever', 'Vacuum', 'Eyedropper', 'Other']
const MAX_PHOTOS = 5
const MAX_BYTES = 5 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

type View = 'terms' | 'form' | 'done'
type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

export function SellDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const finished = useRef(false)
  const values = useRef<Record<string, string>>({})
  const [accepted, setAccepted] = useState(false)
  const [view, setView] = useState<View>('terms')
  const [step, setStep] = useState(1)
  const [photos, setPhotos] = useState<File[]>([])
  const [photoError, setPhotoError] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [showTerms, setShowTerms] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      if (finished.current) { // start a fresh submission after a completed one
        finished.current = false
        values.current = {}
        setPhotos([])
        setStep(1)
      }
      setError('')
      setShowTerms(false)
      setView(accepted ? 'form' : 'terms')
      d.showModal()
    } else if (!open && d.open) d.close()
  }, [open, accepted])

  // Answers live in a ref so they survive moving between steps (each step only renders its own inputs).
  const field = (name: string) => ({
    name,
    defaultValue: values.current[name] ?? '',
    onChange: (e: ChangeEvent<Field>) => { values.current[name] = e.target.value },
  })

  function addPhotos(e: ChangeEvent<HTMLInputElement>) {
    const picked = [...(e.target.files ?? [])]
    e.target.value = ''
    const next = [...photos]
    let message = ''
    for (const file of picked) {
      if (!TYPES.includes(file.type)) { message = `${file.name}: please use JPG, PNG or WebP.`; continue }
      if (file.size > MAX_BYTES) { message = `${file.name} is over 5 MB.`; continue }
      if (next.length >= MAX_PHOTOS) { message = `Up to ${MAX_PHOTOS} photos.`; break }
      next.push(file)
    }
    setPhotos(next)
    setPhotoError(message)
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (step < 3) { setStep(step + 1); return }
    if (photos.length === 0) { setPhotoError('Please add at least one photo of the pen.'); return }
    setSending(true)
    setError('')
    try {
      const result = await submitPen({ ...values.current }, photos)
      setSent(result.sent)
      finished.current = true
      setView('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <dialog
      ref={ref}
      className={`sheet${view === 'terms' && showTerms ? ' wide' : ''}`}
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="sheet-inner">
        <button type="button" className="sheet-close" aria-label="Close dialog" onClick={onClose}><Icon name="close" size={20} /></button>

        {view === 'terms' && (
          <div className={`terms-view${showTerms ? ' open' : ''}`}>
            <div className="terms-head">
              <h2 id="sheet-title">A few things to know first</h2>
              <p className="sheet-lead">The essentials before you begin.</p>
            </div>
            <ul className="terms-list">
              <li><b>Fountain pens only, and genuine.</b> We list fountain pens, not ballpoints, rollerballs or pencils. You must own the pen and be able to confirm it is authentic, accurately described, and shown in your own photos.</li>
              <li><b>A 7% commission.</b> It is deducted from the completed sale price. Payment processing fees may also apply.</li>
              <li><b>You handle safe shipping.</b> Ship within 2 business days of a sale, use trackable packaging, and share the tracking details.</li>
              <li><b>Buyers are protected.</b> If a pen is materially different from its listing, a return and refund may be required.</li>
            </ul>
            {/* Opens the full terms beside the summary on wide screens, and below it on narrow ones, where the bar stays pinned while scrolling. */}
            <button type="button" className="terms-toggle" aria-expanded={showTerms} aria-controls="full-terms" onClick={() => setShowTerms(s => !s)}>
              Read the full seller terms <Icon name="chevron-down" size={16} />
            </button>
            {showTerms && (
              <div className="terms-panel" id="full-terms" role="region" aria-label="Full seller terms" tabIndex={0}>
                <TermsPanel />
              </div>
            )}
            <p className="sheet-small">By continuing, you confirm you are 18 or older and agree to the full Seller Terms, including the 7% commission, authenticity requirements, shipping responsibilities and buyer protection policy.</p>
            <div className="terms-actions">
              <button type="button" className="btn btn-gold wide" onClick={() => { setAccepted(true); setView('form'); setStep(1) }}>I understand, continue</button>
              <button type="button" className="quiet" onClick={onClose}>I’ll come back later</button>
            </div>
          </div>
        )}

        {view === 'form' && (
          <>
            <h2 id="sheet-title">Sell your fountain pen</h2>
            <p className="step-label">Step {step} of 3 · {['Your details', 'The pen', 'Photos'][step - 1]}</p>

            <form onSubmit={onSubmit}>
              {step === 1 && (
                <>
                  <p className="sheet-lead">First, how can we reach you about your submission?</p>
                  <label className="fld"><span>Full name</span><input required autoComplete="name" placeholder="Your name" {...field('name')} /></label>
                  <div className="fld-row">
                    <label className="fld"><span>Phone / WhatsApp</span><input required type="tel" autoComplete="tel" placeholder="+91" {...field('phone')} /></label>
                    <label className="fld"><span>Email</span><input required type="email" autoComplete="email" placeholder="you@example.com" {...field('email')} /></label>
                  </div>
                  <label className="fld"><span>City</span><input required autoComplete="address-level2" placeholder="Where are you based?" {...field('city')} /></label>
                  <label className="fld"><span>Address</span><textarea required rows={2} autoComplete="street-address" placeholder="Your address" {...field('address')} /></label>
                </>
              )}

              {step === 2 && (
                <>
                  <p className="sheet-lead">A little detail helps us review your fountain pen properly.</p>
                  <div className="fld-row">
                    <label className="fld"><span>Maker</span><input required list="maker-list" placeholder="e.g. Pilot" {...field('brand')} /></label>
                    <label className="fld"><span>Model</span><input required placeholder="e.g. Custom 823" {...field('model')} /></label>
                  </div>
                  <datalist id="maker-list">{MAKER_SUGGESTIONS.map(b => <option key={b} value={b} />)}</datalist>
                  <div className="fld-row">
                    <label className="fld"><span>Nib size &amp; material</span><input placeholder="e.g. Fine, 14k gold" {...field('nib')} /></label>
                    <label className="fld"><span>Filling system</span>
                      <select {...field('filling')}><option value="">Select</option>{FILLING.map(x => <option key={x}>{x}</option>)}</select>
                    </label>
                  </div>
                  <div className="fld-row">
                    <label className="fld"><span>Material / colour</span><input placeholder="e.g. Amber resin" {...field('material')} /></label>
                    <label className="fld"><span>Year (if known)</span><input inputMode="numeric" placeholder="e.g. 2021" {...field('year')} /></label>
                  </div>
                  <label className="fld"><span>Condition</span>
                    <select required {...field('condition')}><option value="" disabled>Select a grade</option>{GRADES.map(x => <option key={x}>{x}</option>)}</select>
                  </label>
                  <label className="fld"><span>Condition notes</span><textarea required rows={3} placeholder="Wear, repairs, engraving, or anything else we should know" {...field('notes')} /></label>
                </>
              )}

              {step === 3 && (
                <>
                  <p className="sheet-lead">Add up to five original photos of the actual pen, in good, even light.</p>
                  <label className="upload">
                    <Icon name="upload" size={22} />
                    <b>Choose photos</b>
                    <span>JPG, PNG or WebP · up to 5 MB each</span>
                    <input type="file" accept={TYPES.join(',')} multiple onChange={addPhotos} />
                  </label>
                  {photos.length > 0 && (
                    <ul className="photo-list">
                      {photos.map((f, i) => (
                        <li key={f.name + i}>
                          <span>{f.name}</span>
                          <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setPhotos(photos.filter((_, j) => j !== i))}><Icon name="close" size={14} /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {photoError && <p className="form-error" role="alert">{photoError}</p>}
                  <label className="check">
                    <input required type="checkbox" defaultChecked={values.current.confirm === 'yes'} onChange={e => { values.current.confirm = e.target.checked ? 'yes' : '' }} />
                    <span>I confirm this pen is mine, genuine, and pictured accurately. I have read the Seller Terms.</span>
                  </label>
                  <p className="fee-note">Our team will review your submission and contact you about listing details.</p>
                </>
              )}

              {error && <p className="form-error" role="alert">{error}</p>}
              <div className="sheet-actions">
                {step > 1 && <button type="button" className="btn btn-outline" onClick={() => setStep(step - 1)}>Back</button>}
                <button type="submit" className="btn btn-gold" disabled={sending}>{sending ? 'Sending…' : step < 3 ? 'Continue' : 'Send for review'}</button>
              </div>
            </form>
          </>
        )}

        {view === 'done' && (
          <div className="sheet-done">
            <h2 id="sheet-title">Thank you. Your pen is with our team.</h2>
            <p className="sheet-lead">
              {sent ? 'We’ll review it with care and get back to you with next steps and a suggested listing.' : 'This is a preview, so the submission was not sent anywhere.'}
            </p>
            {!sent && <p className="fee-note">Demo mode: connect a submission endpoint (see the README) before accepting real pens.</p>}
            <button type="button" className="btn btn-gold wide" onClick={onClose}>Close</button>
          </div>
        )}
      </div>
    </dialog>
  )
}
