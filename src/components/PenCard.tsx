import { useState } from 'react'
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

/** One pen. The whole card opens it on The Pen Lounge, where it can be bought. */
export function PenCard({ pen }: { pen: Pen }) {
  return (
    <a className={`product${pen.available ? '' : ' sold'}`} href={pen.url} target="_blank" rel="noreferrer">
      <div className="product-image"><PenImage pen={pen} /></div>
      <div className="product-meta">
        <span className="product-brand">{pen.brand}</span>
        <h3>{pen.model}</h3>
        {pen.detail && <p>{pen.detail}</p>}
        <div className="product-foot">
          <strong>{pen.available ? pen.price : 'Sold'}</strong>
          {pen.condition && <span className="grade">{pen.condition}</span>}
        </div>
      </div>
    </a>
  )
}
