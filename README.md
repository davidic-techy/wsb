# WSB Supermarket: e-commerce prototype

An interactive front-end prototype of the WSB Supermarket online store, built in plain HTML, CSS and JavaScript. It has no backend. The cart, saved details and the last order are kept in the browser's `localStorage`.

## Run it

Open `index.html` in a browser. A local server also works (for example `npx serve .`) but isn't required. The General Sans typeface loads from Fontshare, so the page needs an internet connection to show the intended type.

## Structure

| Path | What it holds |
| --- | --- |
| `index.html` | All views: home, shop (`#/shop`), checkout (`#/checkout`) and order confirmation (`#/order`), plus the cart drawer and dialogs |
| `css/styles.css` | Design tokens (colour, type scale, spacing, shape) at the top, then the components and the responsive rules |
| `js/data.js` | Sample catalogue, aisles, Ibadan delivery zones and fees, delivery slots and the free-delivery threshold |
| `js/app.js` | Cart, search, filters and sorting, routing, checkout validation, dialogs and entrance motion |
| `js/credits.js` | Photo credits, shown in the footer under "Photo credits" |
| `assets/img/` | Product and market photographs, with `credits.json` recording each one's source and licence |

## Design system in brief

- **Idea:** the WSB till receipt. The hero, the cart, the best-seller price list, the order summary and the confirmation are set as printed paper with torn edges, and offers are cut-out coupons.
- **Colour:** white ground, a deep green (`#14432a`) for fields and ink, one action green (`#17613a`), and red only for savings.
- **Type:** General Sans throughout, in five main steps: small 15, body 19, lead 26, heading 64 and display 84 px at desktop.
- **Shape:** pill buttons, square photographs, and torn paper edges drawn with `clip-path`.

## Before launch

- Replace all photographs with WSB's own product photography. The current ones are openly licensed stand-ins that show the kind of product, not WSB stock.
- Confirm or replace all sample content: products, prices, offers and dates, delivery zones and fees, the address, phone, email and WhatsApp number, and the bank details shown after a transfer order.
- Connect checkout to a real order system and payment provider. The "Card online" option currently only describes the redirect.
- Accounts are local to the device in this prototype.
