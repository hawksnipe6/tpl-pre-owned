import { useState } from 'react'
import { Icon } from './Icon'
import { checkoutUrlFor } from '../lib/shopify'
import type { Pen } from '../lib/types'

/** Drawn stand-in for listings with no photo (or a photo that failed to load). */
function PenGlyph() {
  return (
    <svg className="pen-glyph" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g transform="rotate(35 60 60)">
        <rect x="46" y="8" width="28" height="68" rx="12" />
        <path d="M46 26h28M46 31h28" />
        <path d="M74 18v34" />
        <path d="M48 76h24l-5 14H53z" />
        <path d="M53 90h14l-7 26z" />
        <path d="M60 100v16" />
        <circle cx="60" cy="98" r="1.6" />
      </g>
    </svg>
  )
}

/** The photo, or the drawn pen if there's none or it fails to load. The card's text already names the pen, so the photo is decorative. */
function PenImage({ pen }: { pen: Pen }) {
  const [broken, setBroken] = useState(false)
  return pen.image && !broken ? <img src={pen.image.url} alt="" loading="lazy" onError={() => setBroken(true)} /> : <PenGlyph />
}

/**
 * One pen. If the store has a page for it, the whole card opens that page, where it can be bought. A headless-only
 * store has no such page, so the card becomes a button that puts the pen in a Shopify cart and goes to checkout.
 * A sold pen with no page just sits there.
 */
export function PenCard({ pen }: { pen: Pen }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  const cls = `product${pen.available ? '' : ' sold'}`
  const body = (
    <>
      <div className="product-image">
        <PenImage pen={pen} />
        {pen.available && (pen.url || pen.variantId) && <span className="product-go" aria-hidden="true"><Icon name="arrow-up-right" size={16} /></span>}
      </div>
      <div className="product-meta">
        <span className="product-brand">{pen.brand}</span>
        <h3>{pen.model}</h3>
        {pen.detail && <p>{pen.detail}</p>}
        <div className="product-foot">
          <strong>{pen.available ? pen.price : 'Sold'}</strong>
          {pen.condition && <span className="grade">{pen.condition}</span>}
        </div>
      </div>
    </>
  )

  if (pen.url) return <a className={cls} href={pen.url} target="_blank" rel="noreferrer">{body}</a>
  if (!pen.available || !pen.variantId) return <div className={cls}>{body}</div>

  const buy = async () => {
    if (state === 'busy' || !pen.variantId) return
    setState('busy')
    try {
      window.location.assign(await checkoutUrlFor(pen.variantId))
    } catch (err) {
      console.error(err)
      setState('failed')
    }
  }
  // The button is laid over the whole card, so the pen's heading and text stay ordinary page content.
  return (
    <div className={`${cls} buyable`}>
      {body}
      <button type="button" className="product-buy" onClick={buy} aria-busy={state === 'busy'} aria-label={`Buy ${pen.brand} ${pen.model}, ${pen.price}`} />
      <span className="product-note" role="status">
        {state === 'busy' ? 'Opening checkout…' : state === 'failed' ? 'Checkout is not available right now. Tap to try again.' : ''}
      </span>
    </div>
  )
}
