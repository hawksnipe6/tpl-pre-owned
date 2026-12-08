import { Icon } from './Icon'

export function Hero({ onSell }: { onSell: () => void }) {
  return (
    <section className="hero" id="top">
      <div className="wrap">
        <h1><span>Find your next pen.</span> <span>Sell your old one.</span></h1>
        <p>Pre-owned fountain pens from The Pen Lounge, Thane.</p>
        <div className="hero-cta">
          <button type="button" className="btn btn-navy" onClick={onSell}>Sell your pen <Icon name="arrow-right" size={15} /></button>
          <a className="btn btn-outline" href="#pens">Browse pens</a>
        </div>
      </div>
    </section>
  )
}
