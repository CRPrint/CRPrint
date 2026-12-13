// Public settings only. Secret keys stay in the host's environment, never in this file.
window.COPYRIGHT_CONFIG = {
  // Live Payment Link for an existing invoice or a copy-desk total.
  // The customer types the amount on Stripe. Copy & Print shows that total first.
  // Same tab, no amount parameter: a Payment Link cannot take the calculator total.
  STRIPE_PAY_LINK: 'https://buy.stripe.com/aFa7sM2PtgjF7Vn9bucwg00',
  // Leave empty when the pages and /api run on the same origin.
  // On GitHub Pages, set this to the Vercel origin with no trailing slash,
  // for example https://crprint.vercel.app
  API_BASE: '',
};
