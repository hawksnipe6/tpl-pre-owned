import { useMemo, type ReactNode } from 'react'
import { GRADE_NOTES } from '../data/grades'
import { ALL_BRANDS, ANY_PRICE, DEFAULT_FILTERS, PRICE_BANDS, SORTS, type Filters, type SortId } from '../lib/constants'
import { links } from '../lib/config'
import type { Catalog } from '../lib/usePens'
import type { Pen } from '../lib/types'
import { Icon } from './Icon'
import { PenCard } from './PenCard'

const EMPTY: Pen[] = []

/** A native select, dressed plainly. `prefix` is a visible word before the value, for when the value alone is unclear. */
function Select({ label, value, onChange, prefix, children }: { label: string; value: string; onChange: (v: string) => void; prefix?: string; children: ReactNode }) {
  return (
    <label className="select">
      {prefix && <span className="select-prefix" aria-hidden="true">{prefix}</span>}
      <select value={value} onChange={e => onChange(e.target.value)} aria-label={label}>{children}</select>
      <Icon name="chevron-down" size={14} />
    </label>
  )
}

type Props = { catalog: Catalog; retry: () => void; filters: Filters; setFilters: (f: Filters) => void }

export function Pens({ catalog, retry, filters, setFilters }: Props) {
  const pens = catalog.status === 'ready' ? catalog.pens : EMPTY
  const set = (patch: Partial<Filters>) => setFilters({ ...filters, ...patch })

  const brands = useMemo(() => [...new Set(pens.map(p => p.brand))].sort((a, b) => a.localeCompare(b)), [pens])
  // The price bands are in rupees, so they are only offered when every pen is priced in rupees, and only the bands that hold a pen.
  const bands = useMemo(
    () => (pens.every(p => p.currency === 'INR') ? PRICE_BANDS.filter(b => pens.some(p => b.fits(p.amount))) : []),
    [pens],
  )
  const shown = useMemo(() => {
    const band = PRICE_BANDS.find(b => b.id === filters.price)
    const list = pens.filter(p => (filters.brand === ALL_BRANDS || p.brand === filters.brand) && (!band || band.fits(p.amount)))
    if (filters.sort === 'featured') return list
    const dir = filters.sort === 'price-asc' ? 1 : -1
    return [...list].sort((a, b) => Number(b.available) - Number(a.available) || (a.amount - b.amount) * dir) // sold pens stay last
  }, [pens, filters])

  const filtered = filters.brand !== ALL_BRANDS || filters.price !== ANY_PRICE
  const clear = () => set({ brand: DEFAULT_FILTERS.brand, price: DEFAULT_FILTERS.price })
  const hasControls = brands.length > 1 || bands.length > 1 || pens.length > 1

  return (
    <section className="section" id="pens">
      <div className="wrap">
        <div className="section-head">
          <h2 className="h2">Fountain pens</h2>
          <p className="section-note">Select a pen to buy it at The Pen Lounge.</p>
        </div>

        {catalog.status === 'ready' && catalog.sample && (
          <p className="sample-note"><b>Sample listings.</b> These are illustrative, not real stock. Connect a Shopify store (see the README) to show live inventory.</p>
        )}

        {catalog.status === 'ready' && hasControls && (
          <div className="toolbar" role="group" aria-label="Filter and sort pens">
            <div className="bar">
              {brands.length > 1 && (
                <Select label="Brand" value={filters.brand} onChange={brand => set({ brand })}>
                  <option value={ALL_BRANDS}>{ALL_BRANDS}</option>
                  {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </Select>
              )}
              {bands.length > 1 && (
                <Select label="Price" value={filters.price} onChange={price => set({ price })}>
                  <option value={ANY_PRICE}>Any price</option>
                  {bands.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
                </Select>
              )}
              {pens.length > 1 && (
                <Select label="Sort" prefix="Sort" value={filters.sort} onChange={sort => set({ sort: sort as SortId })}>
                  {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </Select>
              )}
            </div>
            {filtered && <button type="button" className="text-link" onClick={clear}>Clear</button>}
          </div>
        )}

        {catalog.status === 'ready' && pens.length > 0 && (
          <details className="grade-key">
            <summary>How pens are graded</summary>
            <dl>
              {GRADE_NOTES.map(g => <div key={g.grade}><dt>{g.grade}</dt><dd>{g.note}</dd></div>)}
            </dl>
          </details>
        )}

        {catalog.status === 'loading' && (
          <div className="product-grid" aria-busy="true" aria-label="Loading pens">
            {Array.from({ length: 8 }, (_, i) => (
              <div className="product skeleton" key={i}>
                <div className="product-image" />
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            ))}
          </div>
        )}

        {catalog.status === 'error' && (
          <div className="empty" role="alert">
            We couldn’t load the pens just now. <button type="button" className="text-link" onClick={retry}>Try again</button> or{' '}
            <a className="text-link" href={links.collection} target="_blank" rel="noreferrer">browse them on The Pen Lounge</a>.
          </div>
        )}

        {catalog.status === 'ready' && (
          <div className="product-grid">
            {shown.map(p => <PenCard key={p.id} pen={p} />)}
          </div>
        )}

        {catalog.status === 'ready' && shown.length === 0 && (
          <div className="empty">
            {pens.length === 0 ? 'No pens are listed right now. Please check back soon.' : <>No pens match those filters. <button type="button" className="text-link" onClick={clear}>Clear filters</button></>}
          </div>
        )}

        {catalog.status === 'ready' && pens.length > 0 && (
          <p className="assurance">
            Sellers guarantee each pen is authentic, and a pen that is materially not as described can be returned for a full refund.{' '}
            <a href={links.sellerTerms} target="_blank" rel="noreferrer">Read the terms</a>
          </p>
        )}

        <div className="collection-foot">
          <span>{catalog.status === 'ready' ? `${shown.length} of ${pens.length} pens` : ''}</span>
          <a href={links.collection} target="_blank" rel="noreferrer">See all at The Pen Lounge <Icon name="arrow-up-right" size={14} /></a>
        </div>
      </div>
    </section>
  )
}
