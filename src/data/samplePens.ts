import type { ProductNode } from '../lib/shopify'

// Illustrative only. These are NOT real listings. They use the same shape the Storefront API returns, so the
// sample path exercises the exact code the live store does. Shown only while no Shopify store is configured.
// Grades follow The Pen Lounge's seller terms: New Old Stock, Excellent, Very Good, Fair / User, For Parts Only.
const inr = (amount: string) => ({ minVariantPrice: { amount, currencyCode: 'INR' } })

const base = { onlineStoreUrl: null, selectedOrFirstAvailableVariant: null, featuredImage: null, availableForSale: true, productType: 'Fountain pen' } as const

export const sampleNodes: ProductNode[] = [
  { ...base, id: 'sample-1', handle: 'pilot-custom-823', title: 'Pilot Custom 823', vendor: 'Pilot', tags: ['condition:Very Good', 'year:2021', 'material:Amber', 'nib:Fine 14k gold', 'filling:Vacuum'], priceRange: inr('21500.0') },
  { ...base, id: 'sample-2', handle: 'montblanc-meisterstuck-146', title: 'Montblanc Meisterstück 146', vendor: 'Montblanc', tags: ['condition:Excellent', 'year:2018', 'material:Black resin', 'nib:Medium 14k gold', 'filling:Piston'], priceRange: inr('38000.0') },
  { ...base, id: 'sample-3', handle: 'pelikan-souveran-m400', title: 'Pelikan Souverän M400', vendor: 'Pelikan', tags: ['condition:Very Good', 'year:2019', 'material:Tortoiseshell', 'nib:Fine 14k gold', 'filling:Piston'], priceRange: inr('25000.0'), availableForSale: false },
  { ...base, id: 'sample-4', handle: 'kaweco-al-sport', title: 'Kaweco AL Sport', vendor: 'Kaweco', tags: ['condition:New Old Stock', 'year:2023', 'material:Raw aluminium', 'nib:Medium steel'], priceRange: inr('5800.0') },
  { ...base, id: 'sample-5', handle: 'parker-sonnet', title: 'Parker Sonnet', vendor: 'Parker', tags: ['condition:Fair / User', 'year:2017', 'material:Lacquer and gold trim', 'nib:Fine 18k gold'], priceRange: inr('9500.0') },
  { ...base, id: 'sample-6', handle: 'lamy-2000', title: 'Lamy 2000', vendor: 'Lamy', tags: ['condition:Excellent', 'year:2020', 'material:Makrolon and steel', 'nib:Extra fine 14k gold', 'filling:Piston'], priceRange: inr('16200.0') },
]
