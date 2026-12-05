import { Icon } from './Icon'

export function Sell({ onSell }: { onSell: () => void }) {
  return (
    <section className="sell" id="sell">
      <div className="wrap">
        <div>
          <h2 className="h2">Sell your fountain pen</h2>
          <p>Tell us about it and send a few photos. We’ll review it and list it on The Pen Lounge for you.</p>
        </div>
        <button type="button" className="btn btn-navy" onClick={onSell}>Sell your pen <Icon name="arrow-right" size={16} /></button>
      </div>
    </section>
  )
}
