// Public settings only. Secret keys stay in the host's environment, never in this file.
window.COPYRIGHT_CONFIG = {
  // Paste the Stripe Payment Link for paying an existing invoice or a copy-desk total.
  // Create it in the Stripe Dashboard (sandbox first). Same tab, no amount parameter:
  // a Payment Link cannot take the copy calculator's total the way the old link did.
  STRIPE_PAY_LINK: 'https://buy.stripe.com/test_XXXX',
  // Leave empty when the pages and /api run on the same origin.
  // On GitHub Pages, set this to the Vercel origin with no trailing slash,
  // for example https://crprint.vercel.app
  API_BASE: '',
};
