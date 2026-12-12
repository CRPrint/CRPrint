import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import handler from '../api/price.js';
import { customerPricePayload, priceDetails } from './pricing.js';
import { quoteRef } from './quote-ref.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function cards(overrides = {}) {
  return {
    productId: 'business-cards',
    sizeId: '2x3.5',
    qty: 500,
    coating: 'matte',
    cardSides: '4/0',
    artwork: 'print-ready',
    reformat: false,
    fulfillment: 'ship',
    shipSpeed: 'standard',
    lang: 'en',
    ...overrides,
  };
}

test('500 business cards: in-store 49.53, online 51.02, shipping 10.00 charged as 11.50', () => {
  const priced = priceDetails(cards());
  assert.equal(priced.ok, true);
  assert.equal(priced.inStore, 49.53);
  assert.equal(priced.onlineProduct, 51.02);
  assert.equal(priced.shipTableCents, 1000);
  assert.equal(priced.shipping, 11.5);
  assert.equal(priced.total, 62.52);
  assert.equal(priced.quoteRequired, false);

  const payload = customerPricePayload(cards());
  assert.equal(payload.body.lines[0].amount, 51.02);
  assert.equal(payload.body.shipping.amount, 11.5);
  assert.equal(payload.body.total, 62.52);
  assert.equal(payload.body.payNow, true);
  const json = JSON.stringify(payload.body);
  assert.equal(json.includes('49.53'), false);
  assert.equal(json.includes('inStore'), false);
  assert.equal(json.includes('productJob'), false);
});

test('coating and card sides do not change the 500-card selling price', () => {
  const base = priceDetails(cards()).total;
  assert.equal(priceDetails(cards({ coating: 'uv', cardSides: '4/4' })).total, base);
});

test('online factor applies to the product and not to shipping', () => {
  const priced = priceDetails(cards({ shipSpeed: '3-day' }));
  assert.equal(priced.onlineProduct, 51.02);
  assert.equal(priced.shipping, 21.46);
  assert.notEqual(priced.shipping, 21.85);
});

test('pickup is free and design fees are the advertised amounts', () => {
  const pickup = priceDetails(cards({ fulfillment: 'pickup', artwork: 'simple', reformat: true }));
  assert.equal(pickup.shipping, 0);
  assert.equal(pickup.onlineProduct, 51.02);
  assert.equal(pickup.designCents, 4500);
  assert.equal(pickup.reformatCents, 0);
  assert.equal(pickup.total, 96.02);

  const reformat = priceDetails(cards({ reformat: true }));
  assert.equal(reformat.reformatCents, 2500);
  assert.equal(reformat.total, 87.52);

  const medium = customerPricePayload(cards({ artwork: 'medium', fulfillment: 'pickup' }));
  assert.equal(medium.body.lines[1].amount, 65);
  assert.equal(medium.body.total, 116.02);
});

test('complex design and custom sizes are quotes with no selling price', () => {
  const complex = customerPricePayload(cards({ artwork: 'complex' }));
  assert.equal(complex.body.payNow, false);
  assert.equal(complex.body.quoteRequired, true);
  assert.equal(complex.body.total, null);
  assert.equal(JSON.stringify(complex.body).includes('51.02'), false);

  const custom = customerPricePayload(cards({
    sizeId: 'custom',
    customWidth: 2.5,
    customHeight: 4,
    customUnit: 'in',
  }));
  assert.equal(custom.body.reason, 'custom-size');
  assert.equal(custom.body.total, null);
  assert.equal(custom.body.lines.length, 0);
});

test('10,000-card sides use different prices and the 5,000 shipping row', () => {
  const front = priceDetails(cards({ qty: 10000, cardSides: '4/0' }));
  const both = priceDetails(cards({ qty: 10000, cardSides: '4/4' }));
  assert.equal(front.onlineProduct, 177.86);
  assert.notEqual(front.onlineProduct, both.onlineProduct);
  assert.equal(front.shipping, 11.5);
  assert.equal(front.shipTableCents, 1000);
});

test('large-format selling prices follow per-piece totals plus one setup', () => {
  const banner = priceDetails({
    productId: 'banners-outdoor-scrim',
    sizeId: '3x6',
    qty: 10,
    outdoorFinish: 'none',
    outdoorGrommets: 'none',
    rush: false,
    artwork: 'print-ready',
    fulfillment: 'ship',
    shipSpeed: 'standard',
  });
  assert.equal(banner.inStore, 388);
  assert.equal(banner.onlineProduct, 399.64);
  assert.equal(banner.shipping, 18.48);

  const sign = priceDetails({
    productId: 'signs-corrugated',
    sizeId: '18x24',
    qty: 10,
    signSides: 'double',
    signGrommets: 'none',
    hStakes: false,
    artwork: 'print-ready',
    fulfillment: 'pickup',
  });
  assert.equal(sign.inStore, 106);
  assert.equal(sign.onlineProduct, 109.18);
  assert.equal(sign.shipping, 0);

  const rushedSmall = priceDetails({
    productId: 'banners-outdoor-scrim',
    sizeId: '2x4',
    qty: 1,
    outdoorFinish: 'none',
    outdoorGrommets: 'none',
    rush: true,
    artwork: 'print-ready',
    fulfillment: 'pickup',
  });
  const plainSmall = priceDetails({
    productId: 'banners-outdoor-scrim',
    sizeId: '2x4',
    qty: 1,
    outdoorFinish: 'none',
    outdoorGrommets: 'none',
    rush: false,
    artwork: 'print-ready',
    fulfillment: 'pickup',
  });
  assert.ok(rushedSmall.onlineProduct > plainSmall.onlineProduct);

  const rushedLarge = priceDetails({
    productId: 'banners-outdoor-scrim',
    sizeId: '3x6',
    qty: 1,
    outdoorFinish: 'none',
    outdoorGrommets: 'none',
    rush: true,
    artwork: 'print-ready',
    fulfillment: 'pickup',
  });
  const plainLarge = priceDetails({
    productId: 'banners-outdoor-scrim',
    sizeId: '3x6',
    qty: 1,
    outdoorFinish: 'none',
    outdoorGrommets: 'none',
    rush: false,
    artwork: 'print-ready',
    fulfillment: 'pickup',
  });
  assert.equal(rushedLarge.onlineProduct, plainLarge.onlineProduct);
});

test('invalid orders are rejected', () => {
  const bad = customerPricePayload(cards({ qty: 17 }));
  assert.equal(bad.ok, false);
  assert.equal(bad.status, 400);
});

test('quote refs use Pacific time', () => {
  assert.equal(quoteRef(new Date('2026-12-12T20:05:06Z')), 'CR-20261212-120506');
  assert.equal(quoteRef(new Date('2026-07-04T19:05:06Z')), 'CR-20260704-120506');
});

test('POST /api/price returns the selling total only', async () => {
  const req = {
    method: 'POST',
    headers: { origin: 'http://localhost:4173' },
    body: cards(),
  };
  let payload = '';
  const res = {
    statusCode: 0,
    setHeader() {},
    end(body) { payload = body; },
  };
  await handler(req, res);
  const body = JSON.parse(payload);
  assert.equal(res.statusCode, 200);
  assert.equal(body.total, 62.52);
  assert.equal(body.lines[0].amount, 51.02);
  assert.equal(body.shipping.amount, 11.5);
  assert.equal(JSON.stringify(body).includes('49.53'), false);
  assert.equal(Object.hasOwn(body, 'inStore'), false);
});

test('customer files do not contain wholesale tables or supplier names', () => {
  const files = [
    'catalog-public.json',
    'config.js',
    'estimate.html',
    'estimate.js',
    'order-success.html',
    'order-canceled.html',
    'api/price.js',
    'api/quote-request.js',
    'api/stripe-webhook.js',
  ];
  const banned = [/4over/i, /wholesale/i, /\bmarkup\b/i, /\bsetup\b/i, /14\.72/, /8\.25/, /21\.78/, /9\.68/, /88\.61/];
  for (const file of files) {
    const text = readFileSync(join(root, file), 'utf8');
    for (const pattern of banned) {
      assert.equal(pattern.test(text), false, `${file} matched ${pattern}`);
    }
  }
  const checkout = readFileSync(join(root, 'api/checkout.js'), 'utf8');
  assert.equal(/4over|14\.72|wholesale/.test(checkout), false);
  assert.equal(checkout.includes('payment_method_types'), false);
});
