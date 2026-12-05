const env = import.meta.env

const trimSlash = (s: string) => s.replace(/\/+$/, '')
const bareDomain = (s: string) => trimSlash(s.replace(/^https?:\/\//, ''))

const shopUrl = trimSlash(env.VITE_SHOP_URL || 'https://thepenlounge.com')
const collection = env.VITE_SHOPIFY_COLLECTION || 'pre-owned-pens'

export const config = {
  shopUrl,
  /** Where seller submissions are POSTed (multipart). Empty means demo mode: nothing is sent. */
  sellerSubmitUrl: env.VITE_SELLER_SUBMIT_URL ?? '',
  /** Where newsletter sign-ups are POSTed (JSON `{ email }`). Empty means demo mode: nothing is sent. */
  newsletterUrl: env.VITE_NEWSLETTER_URL ?? '',
  shopify: {
    domain: bareDomain(env.VITE_SHOPIFY_STORE_DOMAIN ?? ''),
    token: env.VITE_SHOPIFY_STOREFRONT_TOKEN ?? '',
    apiVersion: env.VITE_SHOPIFY_API_VERSION || '2026-07',
    collection,
  },
}

/** True when a store domain and public Storefront token are set. Otherwise the site runs on sample listings. */
export const shopifyConfigured = Boolean(config.shopify.domain && config.shopify.token)

/** Standard Shopify storefront paths on the customer-facing domain. */
export const links = {
  collection: `${shopUrl}/collections/${collection}`,
  catalog: `${shopUrl}/collections/all`,
  contact: `${shopUrl}/pages/contact`,
  privacy: `${shopUrl}/policies/privacy-policy`,
  terms: `${shopUrl}/policies/terms-of-service`,
  sellerTerms: `${shopUrl}/pages/sell-my-pen`,
  sitemap: `${shopUrl}/sitemap.xml`,
}
