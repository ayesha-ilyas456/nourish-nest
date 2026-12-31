# Nourish Nest by Bano: online shop

Next.js 14 + Tailwind + Zustand. Same structure as the Ayesha Jeweller project, rebuilt for
**Homemade Breakfast Blends** and **Nuts, Seeds & Dried Fruits**, in a white page with your palette.

## Run it

```bash
npm install
cp .env.example .env.local     # then edit the values
npm run dev                    # http://localhost:3000
```

Admin: `/admin/login`. Demo credentials come from `.env.local` (`NEXT_PUBLIC_ADMIN_EMAIL` / `NEXT_PUBLIC_ADMIN_PASSWORD`).

## Colours (tailwind.config.js)

| Name | Hex | Used for |
|---|---|---|
| rust | `#ba511f` | buttons, prices, links |
| bark | `#5a2c12` | text, headings, announcement bar |
| olive | `#7e703f` | secondary text, "bestseller" badge |
| sand | `#d9ab78` | borders, illustrations |
| honey | `#e7b06e` | highlights, "new" badge |

Page background is white; `cream` / `parchment` are very light tints of the palette.

## Structure

```
app/            page.tsx (home), shop, category/[slug], product/[id], cart, checkout,
                wishlist, about, admin/login, admin/dashboard, api/chat
components/     Header, Footer, Hero, NestCanvas (hero animation), Categories, ProductCard,
                ProductVisual (jar illustrations), FeaturedProducts, PromoBanner, AiAssistant, admin/*
lib/            config.ts (menus, categories, shipping), data.ts (SAMPLE products/orders),
                store.ts (cart, wishlist), catalog.ts (products, orders), analytics.ts, assistant.ts
```

The two menus and their categories live in `lib/config.ts`. Change them there and the header, footer,
shop filters, home page and dashboard all follow.

## What is real and what is sample

* **Products, prices, weights, stock and orders are SAMPLE data** (`lib/data.ts`). I could not read the
  Instagram page (it blocks automated access), so none of Bano's real products or prices are in here.
  Replace them in the dashboard: Products > Add / edit. Clear sample orders with one click on the Overview.
* WhatsApp number, contact email and the "Our story" text are placeholders. Set them in `.env.local` and `app/about/page.tsx`.
* Products show a drawn jar until you paste a photo URL in the product form.

## The "AI" parts

* **Hero animation**: canvas particles orbiting a glowing core, linked like a graph (pauses off-screen, respects reduced motion).
* **Nest AI chat**: works out of the box with a built-in keyword recommender. Add `ANTHROPIC_API_KEY` to `.env.local`
  and `/api/chat` switches the replies to Claude (it only sees your catalogue). Product cards still come from your catalogue.
* **Dashboard "AI insights", forecast and "Ask your data"**: plain calculations on your own orders (trend line, days of stock cover,
  simple rules). Nothing is sent anywhere. The "Smart draft" button in the product form writes a starting description from a template.

## Firebase: shared products and orders

When all six `NEXT_PUBLIC_FIREBASE_*` settings are present, products and orders use Cloud Firestore:

* The storefront listens for product changes, and admin product edits appear on the website in real time.
* New checkout orders are saved in Firestore and appear in the signed-in admin dashboard in real time.
* Firebase Email/Password Authentication replaces the demo admin login.
* Shopping carts and wishlists remain in each visitor's browser.

To connect your Firebase project:

1. In Firebase Console, create a **Web app** and copy its config values into a local `.env.local` using the variable names in `.env.example`. Never commit `.env.local`.
2. Enable **Cloud Firestore** and **Authentication → Email/Password**, then create your admin account.
3. In Firebase Authentication, open your admin user and copy the user's **UID**.
4. Replace `REPLACE_WITH_ADMIN_FIREBASE_UID` in `firestore.rules` with that UID and publish the rules in Firestore's Rules tab. These rules allow public product reads and order submissions, but restrict product management and customer-order access to that admin.
5. Start with `npm run dev`, sign in at `/admin/login`, and review the products. If the Firestore products collection is empty, the dashboard uploads the current browser catalogue as its initial catalogue.
6. For Vercel, add all six Firebase web config variables in the project's Environment Variables settings and deploy. Publish the same Firestore rules to your Firebase project.

The browser's existing local orders are not migrated to Firestore. Once connected, orders are shared from that point onward. Cloud checkout orders do not adjust inventory automatically; stock changes can be made from the admin Products section.

Before sharing the site, replace the sample product data/prices, configure your real WhatsApp number, and add your production domain in `app/layout.tsx`. Keep the admin UID in the deployed Firestore rules restricted to your own account.
