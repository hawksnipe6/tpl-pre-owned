/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SHOP_URL?: string
  readonly VITE_SHOPIFY_STORE_DOMAIN?: string
  readonly VITE_SHOPIFY_STOREFRONT_TOKEN?: string
  readonly VITE_SHOPIFY_COLLECTION?: string
  readonly VITE_SHOPIFY_API_VERSION?: string
  readonly VITE_SELLER_SUBMIT_URL?: string
  readonly VITE_NEWSLETTER_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
