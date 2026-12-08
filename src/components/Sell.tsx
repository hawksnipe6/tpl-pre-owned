import { useEffect, useRef, useState, type FocusEvent } from 'react'
import { Icon } from './Icon'

// Kept in step with the seller terms: shipping by the seller (6.2), fees taken from the payment (5.2).
const STEPS = [
  { title: 'Submit your pen', text: 'Add photos, the maker, nib and condition.' },
  { title: 'We review and list', text: 'We look over your details and photos, then list your pen on The Pen Lounge.' },
  { title: 'Get paid', text: 'Ship it when it sells. You are paid the price, less our commission and payment fees.' },
]
const CARD_NAMES = [...STEPS.map(s => s.title), 'Sell your pen']
const pad = (n: number) => String(n).padStart(2, '0')

// The cards slide sideways as the page scrolls, where there is room and motion is welcome. Otherwise they are a plain list.
const PINNED = '(min-width: 761px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)'

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return matches
}

export function Sell({ onSell }: { onSell: () => void }) {
  const section = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLOListElement>(null)
  const pinned = useMediaQuery(PINNED)
  const [active, setActive] = useState(0)

  /** How far the row has to travel so that the last card ends up where the first one started. */
  const travel = () => {
    const cards = track.current?.children
    return cards ? (cards[cards.length - 1] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft : 0
  }
  /** The page position at which the section has just stuck under the header. */
  const start = () => window.scrollY + section.current!.getBoundingClientRect().top - parseFloat(getComputedStyle(pin.current!).top)

  useEffect(() => {
    const el = section.current, box = pin.current, row = track.current
    if (!pinned || !el || !box || !row) return
    let frame = 0
    const move = () => {
      frame = 0
      const distance = travel()
      const progress = distance ? Math.min(1, Math.max(0, (window.scrollY - start()) / distance)) : 0
      row.style.transform = `translate3d(${-progress * distance}px, 0, 0)`
      setActive(Math.round(progress * (CARD_NAMES.length - 1)))
    }
    const queue = () => { frame ||= requestAnimationFrame(move) }
    // One pixel of scrolling moves the row one pixel, so the section is as tall as the screen plus the row's travel.
    const size = () => { el.style.height = `${box.offsetHeight + travel()}px`; queue() }
    const observer = new ResizeObserver(size)
    observer.observe(box)
    window.addEventListener('scroll', queue, { passive: true })
    size()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', queue)
      cancelAnimationFrame(frame)
      el.style.height = ''
      row.style.transform = ''
    }
  }, [pinned])

  const goTo = (i: number) => window.scrollTo({ top: start() + (travel() * i) / (CARD_NAMES.length - 1) })
  // Keyboard users can tab to a card that is off to the side: bring it into view.
  const reveal = (i: number) => (e: FocusEvent) => { if (pinned && e.target.matches(':focus-visible')) goTo(i) }

  return (
    <section className={`sell${pinned ? ' pinned' : ''}`} id="sell" ref={section}>
      <div className="sell-pin" ref={pin}>
        <div className="wrap sell-head">
          <h2 className="h2">Have a pen to sell?</h2>
          {pinned && (
            <div className="sell-dots">
              {CARD_NAMES.map((name, i) => (
                <button key={name} type="button" aria-label={`Step ${i + 1}: ${name}`} aria-current={i === active ? 'step' : undefined} onClick={() => goTo(i)}>{pad(i + 1)}</button>
              ))}
            </div>
          )}
        </div>
        <ol className="sell-track" ref={track}>
          {STEPS.map((step, i) => (
            <li key={step.title} className={`sell-card${i === active ? ' on' : ''}`}>
              <span className="sell-number" aria-hidden="true">{pad(i + 1)}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
          <li className={`sell-card sell-last${active === STEPS.length ? ' on' : ''}`} onFocus={reveal(STEPS.length)}>
            <h3>Sell your fountain pen</h3>
            <p>Tell us about it and send a few photos. We’ll review it and list it on The Pen Lounge for you.</p>
            <button type="button" className="btn btn-navy" onClick={onSell}>Sell your pen <Icon name="arrow-right" size={16} /></button>
          </li>
        </ol>
      </div>
    </section>
  )
}
