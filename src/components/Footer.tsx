import { config, links } from '../lib/config'
import { Icon } from './Icon'
import { Newsletter } from './Newsletter'
import { SocialLinks } from './SocialLinks'

// Contact details as shown in The Pen Lounge's own footer. Keep them in step with the main site.
const address = '402, Mint IndiaBulls, Near Hyde Park, Thane (W), Maharashtra 400610'
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`The Pen Lounge, ${address}`)}`
const phones = [
  { label: '+91 89888 45050', tel: '+918988845050' },
  { label: '+91 89888 55050', tel: '+918988855050' },
]

export function Footer({ onSell }: { onSell: () => void }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <img src="/brand/logo.webp" width={64} height={64} alt="The Pen Lounge" />
          <p className="footer-about">The Pen Lounge is a Thane store and online shop for fountain pens, inks and gifts from Lamy, Parker, Kaweco, Waterman, Diamine and more.</p>
          <h4>Follow us</h4>
          <SocialLinks />
        </div>

        <div id="visit">
          <h4>Visit us</h4>
          <dl className="visit">
            <div>
              <dt>Address</dt>
              <dd>
                {address}
                <a className="inline-link" href={directions} target="_blank" rel="noreferrer">Get directions <Icon name="arrow-up-right" size={13} /></a>
              </dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>Mon–Sat, 10:00 AM–6:00 PM</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{phones.map(p => <a key={p.tel} href={`tel:${p.tel}`}>{p.label}</a>)}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd><a href="mailto:support@thepenlounge.com">support@thepenlounge.com</a></dd>
            </div>
          </dl>
        </div>

        <div>
          <h4>Links</h4>
          <ul className="footer-links">
            <li><button type="button" onClick={onSell}>Sell your pen</button></li>
            <li><a href={config.shopUrl} target="_blank" rel="noreferrer">The Pen Lounge</a></li>
            <li><a href={links.contact} target="_blank" rel="noreferrer">Contact us</a></li>
            <li><a href={links.sellerTerms} target="_blank" rel="noreferrer">Seller terms</a></li>
          </ul>
        </div>
      </div>

      <div className="wrap footer-sub">
        <Newsletter />
        <div className="payments">
          <h4>We accept</h4>
          <div className="pay-plate">
            <img src="/brand/payments.png" width={255} height={22} alt="Visa, Mastercard, PayPal, American Express, Visa Electron and Maestro" />
          </div>
        </div>
      </div>

      <div className="wrap legal">
        <span>© {new Date().getFullYear()} The Pen Lounge. All rights reserved.</span>
        <nav aria-label="Legal">
          <a href={links.privacy} target="_blank" rel="noreferrer">Privacy Policy</a>
          <a href={links.terms} target="_blank" rel="noreferrer">Terms &amp; Conditions</a>
          <a href={links.sitemap} target="_blank" rel="noreferrer">Sitemap</a>
        </nav>
      </div>
    </footer>
  )
}
