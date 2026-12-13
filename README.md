# Shop EveryTown Digital Ecosystem

Layout Locked 2026-01-22. Primary template for CopyRight Digital Ecosystem.

## Pricing Rules (Strict Enforcement)
- **Minimum Order**: $2.00 (Emailed/Digital Files)
- **B&W Printing**: $0.25 / side
- **Color Printing**: $0.68 / side
- **Shredding**: $15.00 / box (1-15 boxes)

## Architecture
- Root: Production files
- /assets: Centralized media storage
- /archive: Legacy files and documentation

## Online estimator and Stripe Checkout

The customer page is `estimate.html` (also linked from Copy & Print and the nav). It asks the server for a selling price. Wholesale tables stay in `_private/pricing.js`, which is not part of the browser bundle.

Selling rules the server applies:

- In-store price = (product amount + $15) / 0.6, rounded to the cent.
- Online price = in-store price × 1.03, included in the price shown. There is no separate card fee.
- Shipping charge = table shipping amount × 1.12. That charge is not also multiplied by 1.03. Local pickup in Goleta is $0.
- Simple design is $45, medium design is $65, and file reformat is $25. Those amounts are added as shown. Complex design is $85/hour and is a quote, not an online payment.
- Custom sizes are a quote. Staff price them and send a payment link later.
- Sales tax is not hardcoded. Checkout turns on Stripe Tax (`automatic_tax`). The price on the page is before sales tax.

Worked example checked by `npm test`: 500 business cards are $49.53 in store and $51.02 online. A $10.00 shipping amount is charged as $11.20, so the total before tax is $62.22.

### Deploy the functions on Vercel

The HTML can stay on GitHub Pages. The `/api` routes have to run on Vercel (or any Node host). Do not add a `.nojekyll` file: Jekyll skips the `_private` folder, which is what keeps the wholesale file off the public site. `vercel.json` also redirects `/_private` so a Vercel static deploy does not serve it.

1. Import this repo as a Vercel project, or deploy from the command line with the Vercel CLI. Use Node 20 or newer.
2. In the Vercel project settings, add these environment variables. Use Vercel sensitive variables for the keys. Use a Stripe **sandbox** until you are ready for live payments. Create a restricted key (`rk_test_...`, or `rk_live_...` later) with Checkout Sessions write and Products/Prices read. Do not use a full-access key if you can avoid it. An `sk_test_...` key also works for sandbox testing. Never put a key in git.

   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `RESEND_API_KEY`
   - `ORDERS_EMAIL` (defaults to orders@copyrightsb.com if you leave the code fallback)
   - `SITE_URL` (for example `https://copyrightsb.com`, no trailing slash)
   - `ORDERS_WEBHOOK_URL` (optional)

3. In the [Stripe Dashboard](https://dashboard.stripe.com/test/workbench/webhooks) for the same sandbox, add an endpoint:
   `https://<your-vercel-host>/api/stripe-webhook`
   Subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, and `checkout.session.async_payment_failed`.
   Paste that endpoint's signing secret into `STRIPE_WEBHOOK_SECRET`.
4. In Resend, verify the `copyrightsb.com` domain so mail can be sent from `orders@copyrightsb.com`. Paid orders and quote requests go to `ORDERS_EMAIL`. The webhook tells the shop. It does not send the job to a print supplier.
5. Point the pages at the functions. In `config.js`, set `API_BASE` to the Vercel origin with no trailing slash, for example `https://your-project.vercel.app`. Leave `API_BASE` empty only if the HTML and `/api` are served from the same origin. `estimate.js` calls `${API_BASE}/api/price`, `/api/checkout`, and `/api/quote-request`.
6. `STRIPE_PAY_LINK` in `config.js` is the live Payment Link for an existing invoice or the copy-desk total. The customer types the amount on Stripe. Copy & Print shows that total in a confirmation step, with a button that copies the number, before the link opens in the same tab. A Payment Link cannot receive the copy calculator's changing total. The copy desk had no sales tax (the 4% line is a courtesy fee). The page adds California sales tax of 8.75% once, on the job amount after the $2 minimum, rounded to the cent. The 4% fee is then 4% of the job plus that tax, also rounded to the cent. Total = job + tax + fee. A $100 job is $8.75 tax and a $4.35 fee, so the customer types $113.10. If the customer checks that the job is a mailing, tax is $0, the fee is 4% of the job ($4.00), and the total is $104.00. Product orders from `estimate.html` do not use this link or this tax line. They create a Checkout Session from `/api/checkout`, and Stripe Tax adds sales tax there.
7. Stripe Tax collects tax only where the account has an active registration, and only after the head office address is set under Dashboard → Tax → Settings. Add the registrations you already have (the shop is in Goleta). Until a registration is active, Checkout can succeed and add $0 tax, with no error. Confirm the product tax codes with your tax advisor before going live. This repo uses [Stripe's tax code list](https://docs.stripe.com/tax/tax-codes):
   - Printed products (cards, banners, signs, decals): `txcd_20090028` Printing. Stripe describes this as printing that transfers tangible goods, including business cards and signage.
   - Design and file reformat: `txcd_10505001` Digital Finished Artwork, downloaded, non-subscription, permanent rights. The closest service alternative on the same list is `txcd_20060002` Advertising Services.
   Prices use tax behavior `exclusive`: the advertised price does not include sales tax, and Stripe adds tax at checkout. Shipping uses Stripe's default shipping tax treatment (no separate shipping tax code). The 3% online amount is already inside the item price, which is what California's all-in advertised price rule is aimed at. It is not a line at checkout.

Card numbers are entered on Stripe's hosted page. This site never receives them.

`npm test` runs the pricing checks. There is no live Stripe key in this repo.

To click through the page on your own computer, run `node scripts/dev-server.mjs` and open `http://127.0.0.1:4173/estimate.html`. The price endpoint works without Stripe. Pay now and quote email need the environment variables above.
