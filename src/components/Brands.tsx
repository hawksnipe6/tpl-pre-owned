import { useMemo } from 'react'
import { brandLogos } from '../data/brandLogos'
import type { Pen } from '../lib/types'

/**
 * The makers The Pen Lounge carries, as a slow strip of logos.
 * A logo opens that maker's pens when there is one for sale; otherwise it is just a logo.
 */
export function Brands({ pens, onPick }: { pens: Pen[]; onPick: (brand: string) => void }) {
  const onShelf = useMemo(() => new Map(pens.map(p => [p.brand.toLowerCase(), p.brand])), [pens])
  const anyOpens = brandLogos.some(b => onShelf.has(b.name.toLowerCase()))

  // The strip is three copies of the same row so it can loop without a gap. Only the first copy is read out or tabbable.
  const row = (copy: number) => (
    <ul className="ticker-set" aria-hidden={copy > 0 || undefined}>
      {brandLogos.map(({ name, file }) => {
        const maker = onShelf.get(name.toLowerCase())
        const img = <img src={`/brands/${file}`} width={144} height={80} alt={copy === 0 ? name : ''} draggable={false} />
        return (
          <li key={name}>
            {maker
              ? <button type="button" onClick={() => onPick(maker)} tabIndex={copy === 0 ? undefined : -1} aria-label={copy === 0 ? `${name}: see its pens` : undefined}>{img}</button>
              : img}
          </li>
        )
      })}
    </ul>
  )

  return (
    <section className="section brands" id="brands">
      <div className="wrap">
        <div className="section-head">
          <h2 className="h2">Brands</h2>
          {anyOpens && <p className="section-note">Select a maker to see its pens.</p>}
        </div>

        <div className="ticker">
          <div className="ticker-track" style={{ ['--n' as string]: brandLogos.length }}>
            {row(0)}
            {row(1)}
            {row(2)}
          </div>
        </div>
      </div>
    </section>
  )
}
