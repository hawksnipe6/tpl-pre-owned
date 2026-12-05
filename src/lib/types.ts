/** A pen as the UI needs it, independent of where it came from. */
export type Pen = {
  id: string
  handle: string
  brand: string
  model: string
  /** Short spec line, e.g. "Amber · Fine nib". */
  detail: string
  /** Grade, e.g. "Excellent". */
  condition?: string
  year?: string
  /** Display-ready, e.g. "₹21,500". */
  price: string
  /** Numeric price, for ranges. */
  amount: number
  currency: string
  available: boolean
  url: string
  image?: { url: string; alt: string }
}
