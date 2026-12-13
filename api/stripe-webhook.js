import { readRawBody, sendJson } from '../_private/http.js';
import { fulfillStripeEvent } from '../_private/fulfill.js';
import { stripeClient } from '../_private/stripe-client.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Use POST.' });
    return;
  }
  if (!process.env.STRIPE_WEBHOOK_SECRET || !process.env.STRIPE_SECRET_KEY) {
    sendJson(res, 503, { error: 'Payments are not configured.' });
    return;
  }
  let event;
  try {
    const raw = await readRawBody(req);
    const stripe = stripeClient();
    event = stripe.webhooks.constructEvent(raw, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    console.error('Webhook signature failed');
    sendJson(res, 400, { error: 'Invalid signature.' });
    return;
  }
  try {
    await fulfillStripeEvent(event);
    sendJson(res, 200, { received: true });
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { error: 'Could not record the order.' });
  }
}
