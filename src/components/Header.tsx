import { useState, type MouseEvent } from 'react'
import { config } from '../lib/config'
import { Icon } from './Icon'

export function Header({ onSell }: { onSell: () => void }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  // The logo and name go home. Already on the home page, they scroll back up without a reload (filters stay as they are).
  const goHome = (e: MouseEvent) => {
    close()
    if (e.metaKey || e.ctrlKey || e.shiftKey || window.location.pathname !== '/') return // new tab, or another page: a normal link
    e.preventDefault()
    window.history.replaceState(null, '', '/' + window.location.search)
    window.scrollTo({ top: 0 }) // smooth or instant follows the page's scroll-behavior, so reduced motion is respected
  }
  return (
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href="/" onClick={goHome}>
          <img src="/brand/logo.webp" width={44} height={44} alt="" />
          <span className="brand-name">The Pen Lounge</span>
        </a>
        <nav className={`nav${open ? ' open' : ''}`} aria-label="Primary">
          <a href="#pens" onClick={close}>Pens</a>
          <a href="#brands" onClick={close}>Brands</a>
          <a href="#visit" onClick={close}>Contact</a>
          <button type="button" className="nav-sell" onClick={() => { close(); onSell() }}>Sell your pen</button>
          <a className="nav-shop" href={config.shopUrl} target="_blank" rel="noreferrer" onClick={close}>The Pen Lounge <Icon name="arrow-up-right" size={13} /></a>
        </nav>
        <button type="button" className="header-sell" onClick={() => { close(); onSell() }}>Sell your pen</button>
        <button type="button" className="menu-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
      </div>
    </header>
  )
}
