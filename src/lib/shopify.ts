import { config } from './config'
import type { Pen } from './types'

// Both operations are validated against Storefront API 2026-07. Keep the field list minimal: this runs in the
// visitor's browser, with the store's PUBLIC Storefront token only (never a private token).
const COLLECTION_PENS = /* GraphQL */ `
  query CollectionPens($handle: String!, $first: Int!, $after: String) {
    collection(handle: $handle) {
      products(first: $first, after: $after, sortKey: COLLECTION_DEFAULT) {
        pageInfo {
          hasNextPage
          endCursor
        }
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
          selectedOrFirstAvailableVariant {
            id
          }
        }
      }
    }
  }
`

// Buying without an Online Store channel: put one pen in a cart, then send the buyer to Shopify's checkout.
const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart {
        checkoutUrl
      }
      userErrors {
        message
      }
    }
  }
`

/** Storefront API maximum page size, and a ceiling on pages so a bad cursor can never loop forever. */
const PAGE_SIZE = 250
const MAX_PAGES = 8

/** The product shape returned by COLLECTION_PENS. */
export type ProductNode = {
  id: string
  handle: string
  title: string
  vendor: string
  productType: string
  tags: string[]
  availableForSale: boolean
  /** Null when the product is not published to the Online Store channel, as on a headless-only store. */
  onlineStoreUrl: string | null
  featuredImage: { url: string; altText: string | null } | null
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } }
  selectedOrFirstAvailableVariant: { id: string } | null
}

type GraphQLResponse<T> = { data?: T | null; errors?: { message: string }[] }

type CollectionData = {
  collection: { products: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: ProductNode[] } } | null
}

/** One Storefront API call. Shopify answers GraphQL errors with HTTP 200, so both the status and `errors` are checked. */
async function storefront<T>(query: string, variables: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  const { domain, token, apiVersion } = config.shopify
  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  })
  if (res.status === 401 || res.status === 403) {
    throw new Error('Shopify refused the Storefront token. Check VITE_SHOPIFY_STOREFRONT_TOKEN and the store domain.')
  }
  if (res.status === 429) throw new Error('Shopify is busy right now. Try again in a moment.')
  if (!res.ok) throw new Error(`Shopify responded with ${res.status}`)
  const json = (await res.json()) as GraphQLResponse<T>
  if (json.errors?.length) throw new Error(json.errors[0].message)
  if (!json.data) throw new Error('Shopify returned no data')
  return json.data
}

/** Every product in the collection, following the cursor past the first page. */
export async function fetchPens(signal?: AbortSignal): Promise<Pen[]> {
  const { collection } = config.shopify
  const nodes: ProductNode[] = []
  let after: string | null = null
  for (let page = 0; page < MAX_PAGES; page++) {
    const data: CollectionData = await storefront<CollectionData>(COLLECTION_PENS, { handle: collection, first: PAGE_SIZE, after }, signal)
    const found = data.collection
    if (!found) throw new Error(`Collection "${collection}" was not found, or is not published to the Headless channel`)
    nodes.push(...found.products.nodes)
    if (!found.products.pageInfo.hasNextPage || !found.products.pageInfo.endCursor) break
    after = found.products.pageInfo.endCursor
  }
  return toPens(nodes)
}

/** A one-pen cart, and the Shopify checkout address to send the buyer to. */
export async function checkoutUrlFor(variantId: string, signal?: AbortSignal): Promise<string> {
  const data = await storefront<{ cartCreate: { cart: { checkoutUrl: string } | null; userErrors: { message: string }[] } | null }>(
    CART_CREATE,
    { lines: [{ merchandiseId: variantId, quantity: 1 }] },
    signal,
  )
  const created = data.cartCreate
  if (created?.userErrors.length) throw new Error(created.userErrors[0].message)
  if (!created?.cart?.checkoutUrl) throw new Error('Shopify did not return a checkout link')
  return created.cart.checkoutUrl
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
    url: n.onlineStoreUrl ?? undefined,
    variantId: n.selectedOrFirstAvailableVariant?.id,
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
