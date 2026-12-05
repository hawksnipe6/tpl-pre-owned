import { links } from '../lib/config'
import { sellerTerms, sellerTermsPreamble, sellerTermsTitle } from '../data/sellerTerms'

/** Renders `**bold**` markers from the terms data. */
function Rich({ text }: { text: string }) {
  return <>{text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</>
}

/** The full seller terms, as published by The Pen Lounge (see src/data/sellerTerms.ts). */
export function TermsPanel() {
  return (
    <div className="terms-text">
      <h3>{sellerTermsTitle}</h3>
      {sellerTermsPreamble.map(p => <p key={p}><Rich text={p} /></p>)}
      {sellerTerms.map((section, i) => (
        <section key={section.title}>
          <h4>{i + 1}. {section.title}</h4>
          {section.blocks.map(block => (
            <div key={block.text}>
              <p><Rich text={block.text} /></p>
              {block.bullets && <ul>{block.bullets.map(b => <li key={b}><Rich text={b} /></li>)}</ul>}
            </div>
          ))}
        </section>
      ))}
      <p className="terms-source">
        As published on <a className="text-link" href={links.sellerTerms} target="_blank" rel="noreferrer">The Pen Lounge</a>.
      </p>
    </div>
  )
}
