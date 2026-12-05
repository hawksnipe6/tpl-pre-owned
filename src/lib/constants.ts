export const ALL_BRANDS = 'All brands'
export const ANY_PRICE = 'any'

/** Price ranges for the filter, in rupees. Only ranges that have a pen in them are offered. */
export const PRICE_BANDS = [
  { id: 'under-10k', label: 'Under ₹10,000', fits: (n: number) => n < 10000 },
  { id: '10k-25k', label: '₹10,000 – ₹25,000', fits: (n: number) => n >= 10000 && n < 25000 },
  { id: '25k-50k', label: '₹25,000 – ₹50,000', fits: (n: number) => n >= 25000 && n < 50000 },
  { id: 'over-50k', label: 'Over ₹50,000', fits: (n: number) => n >= 50000 },
]

export const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
] as const

export type SortId = (typeof SORTS)[number]['id']
export type Filters = { brand: string; price: string; sort: SortId }
export const DEFAULT_FILTERS: Filters = { brand: ALL_BRANDS, price: ANY_PRICE, sort: 'featured' }

/** Condition grades as named in The Pen Lounge's seller terms. Used by the seller form. */
export const GRADES = ['New Old Stock', 'Excellent', 'Very Good', 'Fair / User', 'For Parts Only']

/** Familiar names offered as suggestions in the seller form. */
export const MAKER_SUGGESTIONS = ['Montblanc', 'Pilot', 'Pelikan', 'Parker', 'Sailor', 'Lamy', 'Kaweco', 'Waterman', 'Visconti', 'Waldmann']
