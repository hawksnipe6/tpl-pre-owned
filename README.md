# TPL Pre-owned

A small, plain React + Vite site with four jobs: **browse** pre-owned fountain pens, **buy** one, **sell** one, and see **which brands** The Pen Lounge carries.
It is a **headless Shopify storefront**: pens come from Shopify's Storefront API, and product pages and checkout stay on Shopify.

**Fountain pens only.** Anything in the collection that is not a fountain pen is left out of the site.

## Run locally

```sh
npm install
npm run dev
```

With no Shopify settings the site runs on **sample listings** (clearly labelled on the page). They are illustrative, not real stock.

## Design

Deliberately minimal, in the spirit of feelreformed.com: white page, one navy, one gold, square buttons, a neutral plate behind each pen, a link-column footer. No background textures, ornaments or stats. Motion is limited to small micro-animations (see below).

- Fonts are only the two The Pen Lounge itself uses: **Urbanist** (titles) and **Work Sans** (text). No serif, no italics.
- Colours: navy `#263244`, gold `#cd9f54`, plate `#f4f2ed`, white. The header's shop link uses a darker gold, `#9a6f1f`, because the brand gold is too pale to read as small text on white.
- Header: "THE PEN LOUNGE" on the left, no sub-label. On the right, **Sell your pen** is a solid navy box and The Pen Lounge link is a gold box with white text. Both invert on hover (navy and gold become white with navy and gold text). On phones "Sell your pen" stays in the header bar next to the menu button instead of hiding in the menu.
- **Page order:** hero, Brands (logo strip), Fountain pens (filters and grid), then "Have a pen to sell?" as the last block before the footer. The header's Contact link jumps to the footer's Visit us.
- **Selling is the main action.** The copy speaks to the visitor ("Find your next pen. Sell your old one.", "Sell your pen"), and the Sell your pen button appears in the header, as the solid navy button in the hero (Browse pens is only an outline), at the end of the selling steps straight after the pens, and in the footer links.
- **Capitals:** section headings, pen names and every button are uppercase (CSS `text-transform`, so the underlying text is unchanged).
- **Micro-animations** (all in the Motion block at the end of `src/styles.css`, transform and opacity only): pens ease back in when filtered and show a small arrow on hover; the current selling step draws a gold rule while its lines arrive in turn; the hero arrow nudges twice after load; footer links step forward and the grade key unfolds; the hero settles in on load; nav links draw a gold underline; button arrows lean forward and buttons give a little when pressed; a pen's photo eases in on hover; the logo seal turns; logos and social icons lift; loading placeholders breathe; the sell dialog eases in; sections and pens rise as they scroll into view and the header gains a shadow once you scroll (scroll-linked, so only in browsers that support `animation-timeline`; others just show the page). Everything that moves is switched off when the visitor's system asks for reduced motion.
- **Filters** are three plain selects: brand, price range and sort (featured, price low to high, price high to low). Only brands and price ranges that have a pen are offered, and a Clear link appears once a filter is set. Sold pens always stay last. Price ranges are in rupees (`PRICE_BANDS` in `src/lib/constants.ts`) and are hidden if any pen is priced in another currency.
- **Sell dialog**: "Read the full seller terms" opens The Pen Lounge's full terms in a panel. On wide screens (960px and up) the dialog grows to the right and the panel scrolls on its own. Below that, the terms open underneath, and the toggle bar stays pinned to the top while you scroll so it can be collapsed at any point. After the terms, the form asks for **the pen first** (step 1), **photos** (step 2, at least one required before moving on) and **contact details last** (step 3, with the confirmation box). It does not ask for a street address: the form says it will ask for that once the pen is accepted.
- **Buyer reassurance:** a "How pens are graded" key sits above the grid (`src/data/grades.ts`), and a one-line buyer note sits under it (authenticity guaranteed by the seller, full refund if a pen is materially not as described) that links to the seller terms. The note paraphrases sections 4.2 and 7 of The Pen Lounge's seller terms.
- **Brands** is a slow, scrolling strip of maker logos (no list of names, and no pause button). It holds still while hovered or focused, and for visitors who ask for reduced motion it becomes a static wrapped row. A logo opens that maker's pens when one is for sale, otherwise it is just a logo. The logos are the ones The Pen Lounge already shows on its homepage (Visconti, Pilot, Pelikan, Lamy, Kaweco, Gravitas, Cross), copied into `public/brands/`. Montblanc, Parker, Sailor and Waterman have no logo file yet, so they appear only in the Brand filter. To add one, drop its logo in `public/brands/` and add a line to `src/data/brandLogos.ts` (`name` should match the Shopify vendor).
- The footer follows The Pen Lounge's, kept plain: logo, about text and **Follow us** icons; **Visit us** (address with a directions link, hours, two phone numbers, email); Links; a **Stay up to date** newsletter form and the accepted-payments badge; and a bottom bar with the copyright and Privacy Policy, Terms & Conditions and Sitemap. The address, hours, phones, email, about text and payment image are copied from thepenlounge.com, so keep them in step with it (`src/components/Footer.tsx`, `public/brand/payments.png`). The social icons link to The Pen Lounge's real profile pages (`src/components/SocialLinks.tsx`); the LinkedIn one is a personal profile page. thepenlounge.com's own "Follow us" icons are share buttons pointing at a template page, and its newsletter form's action is still an unfilled placeholder, so neither was copied as is.
- The hero is plain cream (`#f7f1ed`) with navy text and buttons, and no picture. To add one, put an `<img>` in `src/components/Hero.tsx` and style it under `.hero` in `src/styles.css`.
- **Selling steps** (`src/components/Sell.tsx`): three steps and a "Sell your pen" card. On screens at least 761px wide and 600px tall the section holds still and scrolling slides the cards sideways, with 01 to 04 to jump between them. On phones, short windows and reduced motion it is a plain grid or list. The step wording follows the seller terms (the seller ships; commission and payment fees come out of the payment), so change both together.

## Connect a Shopify store

1. Copy `.env.example` to `.env.local` and fill in:

   | Variable | What it is |
   | --- | --- |
   | `VITE_SHOPIFY_STORE_DOMAIN` | The store's `*.myshopify.com` domain |
   | `VITE_SHOPIFY_STOREFRONT_TOKEN` | The **public** Storefront API access token |
   | `VITE_SHOPIFY_COLLECTION` | Collection handle holding the pre-owned pens (default `pre-owned-pens`) |
   | `VITE_SHOPIFY_API_VERSION` | Storefront API version (default `2026-07`) |
   | `VITE_SHOP_URL` | Customer-facing store URL, used for product, policy and seller-terms links |
   | `VITE_SELLER_SUBMIT_URL` | Where the sell form POSTs. Empty means demo mode (nothing is sent, and the form says so) |
   | `VITE_NEWSLETTER_URL` | Where the footer newsletter form POSTs JSON (`{ "email": "…" }`). Empty means demo mode: the form says "This is a preview, so nothing was sent." |

   Everything prefixed `VITE_` is shipped to visitors' browsers. Use only the public Storefront token. Never put an Admin API token here.
   The values are inlined at build time, so set them in your host's build environment and rebuild after changing them.

2. In Shopify, add the **Headless** sales channel, create a storefront and copy its **public** access token (see Shopify's
   [Storefront API getting started guide](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/getting-started)).
   Then, for the collection and for every pen in it, make sure **Headless** is ticked under *Sales channels and apps* (publishing to Online Store alone is not enough).
   A missing collection, or one that isn't published to Headless, shows the site's error state ("…not published to the Headless channel").
   The token needs these Storefront API access scopes: `unauthenticated_read_product_listings` (collection and products),
   `unauthenticated_read_product_tags` (the `condition:`, `nib:` … tags; without it the Storefront API refuses the query with `ACCESS_DENIED`)
   and `unauthenticated_write_checkouts` (the cart a headless-only store buys through, see below). The Headless channel's default token normally has all three;
   if the page shows Shopify's `ACCESS_DENIED` message, a scope is missing.

3. Enter pen details on each Shopify product using this convention:

   | Shopify field | Becomes |
   | --- | --- |
   | Product type | **Must say "fountain"** (e.g. `Fountain pen`) or the product is left out. If the type is blank, "fountain" in the title or a tag is enough |
   | Vendor | Maker. Drives the "All makers" filter and the Brands list |
   | Tag `condition:Very Good` | Grade shown on the card (New Old Stock, Excellent, Very Good, Fair / User or For Parts Only). It is not a filter |
   | Tag `year:2021` | Year (carried in the data, not shown on the card) |
   | Tags `material:Amber`, `nib:Fine 14k gold`, `filling:Piston` | The spec line under the title |
   | Title | Model (a leading vendor name is dropped, so `Montblanc Meisterstück 146` shows as `Meisterstück 146`) |
   | Featured image | Card photo (a drawn pen is shown if there is none, or it fails to load) |

   Pens that are no longer available for sale stay visible, show **Sold** instead of a price, and are listed last.
   The collection is read in pages of 250 by following Shopify's cursor (`pageInfo.endCursor`), up to 8 pages, so it is not capped at the first page.

   **How a pen is bought** depends on the store, and the site works out which on its own:

   | The product has… | Selecting the pen… |
   | --- | --- |
   | an `onlineStoreUrl` (it is published to the Online Store channel) | opens its page on the store in a new tab |
   | no `onlineStoreUrl` (a headless-only store) | creates a one-pen cart with `cartCreate`, then sends the buyer to Shopify's `checkoutUrl`. The pen's first available variant is used, so keep each pre-owned pen a single-variant product with stock 1 |
   | no page and sold | nothing (the card is only shown) |

   The site never builds a `/products/<handle>` address itself: on a store without the Online Store channel that address is a 404.
   If the cart can't be made, the card says so and the buyer can tap it again.

4. The site links to standard Shopify paths on `VITE_SHOP_URL`: `/collections/<handle>`, `/pages/contact`, `/pages/sell-my-pen`,
   `/policies/privacy-policy`, `/policies/terms-of-service` and `/sitemap.xml`. Create the `contact` and `sell-my-pen` pages in Shopify, or change the paths
   in `src/lib/config.ts`. Until the store moves off WooCommerce, these links will not resolve on thepenlounge.com.

## Code map

- `src/lib/shopify.ts`: Storefront API client (paged collection query, `cartCreate` checkout hand-off, error messages for a bad token or missing scope), the fountain-pen filter and the product-to-`Pen` mapping. Both GraphQL documents are validated against API 2026-07
- `src/lib/usePens.ts`: loading, error and retry state; falls back to sample data when no store is configured
- `src/lib/config.ts`: env settings and store links
- `src/lib/submitPen.ts`: posts a seller submission to `VITE_SELLER_SUBMIT_URL`
- `src/lib/subscribe.ts`: posts a newsletter sign-up to `VITE_NEWSLETTER_URL`
- `src/data/brandLogos.ts`: the maker logos in the Brands strip
- `src/data/samplePens.ts`: sample listings, in the same shape the Storefront API returns
- `src/data/sellerTerms.ts`: The Pen Lounge's seller terms, copied word for word from thepenlounge.com/sell-my-pen/ (see below)
- `src/components/`: `Header`, `Hero`, `Pens` (filters and grid), `PenCard`, `Brands` (logo strip), `Sell` (the scrolling selling steps), `SellDialog`, `TermsPanel`, `Footer`, `Newsletter`, `SocialLinks`

## Still a prototype

- **Headless checks still to do against a real store.** The queries are validated against the 2026-07 schema and the client is tested against stubbed responses, but no TPL Shopify store exists yet, so nothing has run against real Shopify. When one does: confirm the token's scopes, that a pen opens checkout with the right price, and that a sold pen stops showing as available. Prices come back in the store's default market currency (no `@inContext` country is sent), which is fine for an India-only store.
- **Seller endpoint** does not exist yet. The form validates and, once `VITE_SELLER_SUBMIT_URL` points at something, POSTs the answers and photos there. That endpoint needs to store the submission and photos and, if wanted, create a draft product through the Admin API. That needs a server-side Admin token, so it can't live in this front end.
- **Grade descriptions** in `src/data/grades.ts` are provisional. The seller terms list the five grades but do not define them, so those one-line descriptions are generic. Replace them with The Pen Lounge's own grading standard. The buyer note under the grid should also be checked against the promise The Pen Lounge wants to make to buyers.
- **Seller terms** in the panel are a copy (taken 2026-12-04), so they can go stale. If The Pen Lounge edits its terms, update `src/data/sellerTerms.ts` to match. The four-point summary above the panel (including the 7% commission) is a short paraphrase of them. The source has a few leftovers that are reproduced as published: the bracketed `[www.thepenlounge.com]` and `[Razor Pay, Stripe, PayPal etc` placeholders, an unbalanced quote in the opening definition, and clause 3.3's missing full stop. Worth fixing at the source.
- **Newsletter endpoint** does not exist yet. Until `VITE_NEWSLETTER_URL` points at something that accepts `{ "email": "…" }` (a mailing-list form endpoint, or a small function in front of one), the form only validates the address and says nothing was sent.
- **Brand logos** cover only the makers The Pen Lounge shows on its homepage. The strip shows them whether or not that maker has a pen in the collection right now.
- **Shopify-style links** (`/pages/...`, `/policies/...`, `/sitemap.xml`) do not resolve on the current WooCommerce thepenlounge.com.
