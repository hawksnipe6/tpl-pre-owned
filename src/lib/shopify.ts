import { config } from './config'
import type { Pen } from './types'

// Validated against Storefront API 2026-07. Keep the field list minimal: this runs in the visitor's browser.
const COLLECTION_PENS = /* GraphQL */ `
  query CollectionPens($handle: String!, $first: Int!) {
    collection(handle: $handle) {
      products(first: $first, sortKey: COLLECTION_DEFAULT) {
        nodes {
          id
          handle
          title
          vendor
          productType
          tags
          availableForSale
          onlineStoreUrl
          featuredImage {
            url
            altText
          }
          priceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`

/** The product shape returned by COLLECTION_PENS. */
export type ProductNode = {
  id: string
  handle: string
  title: string
  vendor: string
  productType: string
  tags: string[]
  availableForSale: boolean
  onlineStoreUrl: string | null
  featuredImage: { url: string; altText: string | null } | null
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } }
}

type CollectionResponse = {
  data?: { collection: { products: { nodes: ProductNode[] } } | null }
  errors?: { message: string }[]
}

export async function fetchPens(signal?: AbortSignal): Promise<Pen[]> {
  const { domain, token, apiVersion, collection } = config.shopify
  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ query: COLLECTION_PENS, variables: { handle: collection, first: 100 } }),
  })
  if (!res.ok) throw new Error(`Shopify responded with ${res.status}`)
  const json = (await res.json()) as CollectionResponse
  if (json.errors?.length) throw new Error(json.errors[0].message)
  const found = json.data?.collection
  if (!found) throw new Error(`Collection "${collection}" was not found, or is not published to the Headless channel`)
  return toPens(found.products.nodes)
}

/**
 * This site is for fountain pens only. A product counts when its product type says "fountain"; if the type is
 * left blank, a title or tag that says "fountain" is enough. Ballpoints, rollerballs and the rest are left out.
 */
export function isFountainPen(n: ProductNode): boolean {
  const fountain = /fountain/i
  return n.productType.trim() ? fountain.test(n.productType) : fountain.test(n.title) || n.tags.some(t => fountain.test(t))
}

/** Fountain pens only, available ones first, otherwise in the collection's own order. */
export function toPens(nodes: ProductNode[]): Pen[] {
  return nodes.filter(isFountainPen).map(toPen).sort((a, b) => Number(b.available) - Number(a.available))
}

function toPen(n: ProductNode): Pen {
  const meta = parseTags(n.tags)
  const { amount, currencyCode } = n.priceRange.minVariantPrice
  return {
    id: n.id,
    handle: n.handle,
    brand: n.vendor,
    model: stripVendor(n.title, n.vendor),
    detail: [meta.material, meta.nib && `${meta.nib} nib`, meta.filling].filter(Boolean).join(' · '),
    condition: meta.condition,
    year: meta.year,
    price: formatMoney(Number(amount), currencyCode),
    amount: Number(amount),
    currency: currencyCode,
    available: n.availableForSale,
    url: n.onlineStoreUrl ?? `${config.shopUrl}/products/${n.handle}`,
    image: n.featuredImage
      ? { url: sized(n.featuredImage.url, 900), alt: n.featuredImage.altText || `${n.vendor} ${n.title}` }
      : undefined,
  }
}

/**
 * Pen details live in product tags written as `key:value`, e.g. `condition:Very good`, `year:2021`,
 * `nib:Fine 14k gold`, `material:Amber resin`, `filling:Piston`. Brand is the vendor; category is the product type.
 */
function parseTags(tags: string[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const tag of tags) {
    const i = tag.indexOf(':')
    if (i > 0) out[tag.slice(0, i).trim().toLowerCase()] = tag.slice(i + 1).trim()
  }
  return out
}

/** "Montblanc Meisterstück 146" under vendor "Montblanc" reads better as "Meisterstück 146". */
function stripVendor(title: string, vendor: string): string {
  return title.toLowerCase().startsWith(vendor.toLowerCase() + ' ') ? title.slice(vendor.length + 1) : title
}

export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : undefined, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

/** Shopify's CDN resizes on request via `?width=`. */
function sized(url: string, width: number): string {
  return `${url}${url.includes('?') ? '&' : '?'}width=${width}`
}
