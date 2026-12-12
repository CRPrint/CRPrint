import { createHash } from 'node:crypto';
import { parseContact } from '../_private/contact.js';
import { handlePost } from '../_private/http.js';
import { describeSpec, priceDetails, TAX_CODES } from '../_private/pricing.js';
import { quoteRef } from '../_private/quote-ref.js';
import { stripeClient } from '../_private/stripe-client.js';

const SPEED_ESTIMATE = {
  standard: [5, 8],
  '3-day': [3, 3],
  '2-day': [2, 2],
  'next-5pm': [1, 1],
  'next-noon': [1, 1],
};

function integrationIdentifier(seed) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  let suffix = '';
  for (let index = 0; index < 8; index += 1) {
    suffix += alphabet[seed.charCodeAt(index) % 26];
  }
  return `copyright-estimator-${suffix}`;
}

function siteBase() {
  const raw = (process.env.SITE_URL || '').trim().replace(/\/$/, '');
  if (!raw) throw Object.assign(new Error('SITE_URL is not set'), { status: 503 });
  return raw;
}

function rateData(displayName, amountCents, speed) {
  const data = {
    display_name: displayName,
    type: 'fixed_amount',
    fixed_amount: { amount: amountCents, currency: 'usd' },
    tax_behavior: 'exclusive',
  };
  if (speed && SPEED_ESTIMATE[speed]) {
    const [min, max] = SPEED_ESTIMATE[speed];
    data.delivery_estimate = {
      minimum: { unit: 'business_day', value: min },
      maximum: { unit: 'business_day', value: max },
    };
  }
  return { shipping_rate_data: data };
}

function packMetadata(ref, spec, contact, summary) {
  const packed = JSON.stringify({
    spec,
    contact: {
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      fileLink: contact.fileLink,
    },
  });
  const metadata = {
    quote_ref: ref,
    summary: summary.slice(0, 450),
  };
  const slice = 450;
  for (let index = 0, part = 0; index < packed.length && part < 6; index += slice, part += 1) {
    metadata[`pack_${part}`] = packed.slice(index, index + slice);
  }
  return metadata;
}

export default function handler(req, res) {
  return handlePost(req, res, { limit: { key: 'checkout', limit: 10, windowMs: 10 * 60_000 } }, async (body) => {
    const details = priceDetails(body);
    if (!details.ok) return { status: details.status || 400, body: { error: details.error } };
    if (details.quoteRequired) {
      return { status: 400, body: { error: 'This order needs a quote instead of online payment.' } };
    }
    const requireFile = details.spec.artwork === 'print-ready';
    const contactResult = parseContact(body, { requireFile });
    if (!contactResult.ok) return { status: 400, body: { error: contactResult.error } };
    const contact = contactResult.contact;
    const ref = quoteRef();
    const summary = describeSpec(details.spec, { fileLink: contact.fileLink });
    const rest = { ...body };
    delete rest.company;
    const standard = priceDetails({ ...rest, fulfillment: 'ship', shipSpeed: 'standard' });
    const shippingOptions = [];
    const pickupName = details.spec.lang === 'es' ? 'Recoger en Goleta' : 'Local pickup in Goleta';
    if (details.spec.fulfillment === 'pickup') {
      shippingOptions.push(rateData(pickupName, 0));
      if (standard.ok) {
        shippingOptions.push(rateData(
          details.spec.lang === 'es' ? 'Envío estándar (EE. UU.)' : 'Standard shipping (USA)',
          standard.shippingCents,
          'standard',
        ));
      }
    } else {
      shippingOptions.push(rateData(describeShip(details.spec), details.shippingCents, details.spec.shipSpeed));
      shippingOptions.push(rateData(pickupName, 0));
    }

    const lineItems = [];
    const printCents = details.onlineProductCents;
    const designCents = details.designCents;
    const reformatCents = details.reformatCents;
    lineItems.push(lineItem(summary.split('\n')[0], summary, printCents, TAX_CODES.print));
    const spanish = details.spec.lang === 'es';
    if (designCents > 0) {
      const designName = details.spec.artwork === 'medium'
        ? (spanish ? 'Diseño mediano' : 'Medium design')
        : (spanish ? 'Diseño sencillo' : 'Simple design');
      lineItems.push(lineItem(designName, summary, designCents, TAX_CODES.graphics));
    }
    if (reformatCents > 0) {
      lineItems.push(lineItem(spanish ? 'Corregir archivo' : 'File reformat', summary, reformatCents, TAX_CODES.graphics));
    }

    const stripe = stripeClient();
    const base = siteBase();
    const idempotencyKey = createHash('sha256')
      .update(JSON.stringify({ ref, spec: details.spec, email: contact.email, file: contact.fileLink, name: contact.name }))
      .digest('hex');

    let session;
    try {
      session = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: contact.email,
        client_reference_id: ref,
        integration_identifier: integrationIdentifier(idempotencyKey),
        success_url: `${base}/order-success.html?ref=${encodeURIComponent(ref)}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${base}/order-canceled.html`,
        automatic_tax: { enabled: true },
        shipping_address_collection: { allowed_countries: ['US'] },
        shipping_options: shippingOptions,
        line_items: lineItems,
        metadata: packMetadata(ref, details.spec, contact, summary),
        locale: details.spec.lang === 'es' ? 'es' : 'en',
      }, { idempotencyKey });
    } catch (error) {
      console.error('Stripe checkout failed', error?.type || '', error?.message || error);
      throw Object.assign(new Error('stripe'), { status: 502, code: 'STRIPE' });
    }
    if (!session?.url) {
      throw Object.assign(new Error('stripe'), { status: 502, code: 'STRIPE' });
    }
    return { status: 200, body: { url: session.url, quoteRef: ref } };
  });
}

function describeShip(spec) {
  if (spec.shipSpeed === '3-day') return spec.lang === 'es' ? 'Envío en 3 días (EE. UU.)' : '3-day shipping (USA)';
  if (spec.shipSpeed === '2-day') return spec.lang === 'es' ? 'Envío en 2 días (EE. UU.)' : '2-day shipping (USA)';
  if (spec.shipSpeed === 'next-5pm') return spec.lang === 'es' ? 'Día siguiente antes de las 5 p.m. (EE. UU.)' : 'Next day by 5pm (USA)';
  if (spec.shipSpeed === 'next-noon') return spec.lang === 'es' ? 'Día siguiente antes del mediodía (EE. UU.)' : 'Next day by noon (USA)';
  return spec.lang === 'es' ? 'Envío estándar (EE. UU.)' : 'Standard shipping (USA)';
}

function lineItem(name, description, unitAmount, taxCode) {
  return {
    quantity: 1,
    price_data: {
      currency: 'usd',
      unit_amount: unitAmount,
      tax_behavior: 'exclusive',
      product_data: {
        name: name.slice(0, 250),
        description: description.slice(0, 500),
        tax_code: taxCode,
      },
    },
  };
}
