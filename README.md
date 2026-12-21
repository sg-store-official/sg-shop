# SG STORE — shop site (second site)

The second SG STORE site: a shop laid out like Carry1st Shop, with SG STORE's own games,
packages and prices. It lives at `/sg-shop/` and is separate from the main site at the domain root -
the root files are not part of it and are not touched by it. Every path inside is relative, and
its manifest and service worker are scoped to `/sg-shop/`, so it installs as its own app.

Live: https://sg-store-official.github.io/sg-shop/

## Pages

- `index.html` — shop home: promo banners, game tiles, best-offer strip, growth packs, sell tile.
- `game.html?g=pubg` — product page: player ID, bundle grid, Vodafone Cash pay step, order button.
  `?g=` is one of `pubg`, `freefire`, `fifa`, `pes`, `growth`. `&p=uc-1` preselects a bundle.
- `sell.html` — sell popularity / jahfala for cash or UC.

## Changing prices

Every price and package lives in `assets/catalog.js`. Edit a number there and it changes on
every page. The bonus event (PUBG purchase gifts) is the `bonusEvent` block in the same file:
set `enabled` to false, or let `endsAt` pass, and the site drops the bonus and its countdown
on its own.

## How an order works

`assets/order.js` sends the order to the Telegram bot: `sendPhoto` with the order as the caption,
and `sendMessage` if the photo upload fails. The player ID and the transfer screenshot are both
required, with inline errors. Payment is Vodafone Cash on 01033511989, with the USSD code built
from the order total. WhatsApp is for inquiries only.

## Files

- `assets/site.css` — all styling (dark theme, RTL, no external CSS or JS).
- `assets/catalog.js` — games, packages, prices, bonus config.
- `assets/order.js` — Telegram order sending, validation, helpers.
- `assets/home.js`, `assets/product.js`, `assets/sell.js` — page logic.
- `fonts/cairo-arabic.woff2` — Cairo, self-hosted so nothing loads from outside.
- `icons/`, `og-image.png` — app icons and the share preview card.
