import Stripe from 'stripe';

let stripe = null;
let stripeKey = '';

export function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY || '';
  if (!key) {
    throw Object.assign(new Error('Payments are not configured'), { status: 503 });
  }
  if (!stripe || stripeKey !== key) {
    stripe = new Stripe(key, { apiVersion: '2026-11-18.endive' });
    stripeKey = key;
  }
  return stripe;
}
