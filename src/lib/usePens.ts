import { useEffect, useState } from 'react'
import { sampleNodes } from '../data/samplePens'
import { links, shopifyConfigured } from './config'
import { fetchPens, toPens } from './shopify'
import type { Pen } from './types'

export type Catalog =
  | { status: 'loading' }
  | { status: 'ready'; pens: Pen[]; sample: boolean }
  | { status: 'error'; message: string }

// Sample listings have no real product page, so every card points at the collection.
const samplePens = toPens(sampleNodes).map(p => ({ ...p, url: links.collection }))

export function usePens() {
  const [attempt, setAttempt] = useState(0)
  const [catalog, setCatalog] = useState<Catalog>(() =>
    shopifyConfigured ? { status: 'loading' } : { status: 'ready', pens: samplePens, sample: true },
  )

  useEffect(() => {
    if (!shopifyConfigured) return
    const ctrl = new AbortController()
    setCatalog({ status: 'loading' })
    fetchPens(ctrl.signal).then(
      pens => setCatalog({ status: 'ready', pens, sample: false }),
      err => {
        if (ctrl.signal.aborted) return
        console.error(err)
        setCatalog({ status: 'error', message: err instanceof Error ? err.message : 'Could not load the collection' })
      },
    )
    return () => ctrl.abort()
  }, [attempt])

  return { catalog, retry: () => setAttempt(a => a + 1) }
}
