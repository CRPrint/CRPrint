/**
 * Shop pricing. This module stays on the server.
 * GitHub Pages (Jekyll) does not publish folders whose names start with _.
 * Do not import this file from browser scripts.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const catalog = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../catalog-public.json'), 'utf8'),
);

const SETUP_CENTS = 1500;
const DIVISOR = 0.6;
const ONLINE_FACTOR = 1.03;
const SHIP_FACTOR = 1.12;
const BANNER_BASE_SQFT = 8;
const SIGN_BASE_SQFT = 1.5;

const CARD_QTYS = [100, 250, 500, 1000, 2500, 5000, 10000];
const SHIP_QTYS = [100, 250, 500, 1000, 2500, 5000];
const SHIP_SPEEDS = ['standard', '3-day', '2-day', 'next-5pm', 'next-noon'];

const SHARED_CARD_COSTS = {
  100: 8.25,
  250: 9.25,
  500: 14.72,
  1000: 18.69,
  2500: 31.27,
  5000: 56.77,
};

const CARD_SHIP = {
  standard: { 100: 10, 250: 10, 500: 10, 1000: 10, 2500: 10, 5000: 10 },
  '3-day': { 100: 18.66, 250: 18.66, 500: 18.66, 1000: 18.65, 2500: 18.66, 5000: 19.43 },
  '2-day': { 100: 19.13, 250: 19.13, 500: 19.13, 1000: 19.13, 2500: 19.13, 5000: 20.55 },
  'next-5pm': { 100: 21.59, 250: 21.59, 500: 21.59, 1000: 21.59, 2500: 21.59, 5000: 25.04 },
  'next-noon': { 100: 22.58, 250: 22.58, 500: 22.58, 1000: 22.58, 2500: 22.58, 5000: 26.68 },
};

const LF_GROUND = { '1-5': 14.29, '6-25': 16.07, '26+': 42.35 };
const LF_EXPRESS_ONE = { '3-day': 18.7, '2-day': 19.2, 'next-5pm': 23.5, 'next-noon': 25.1 };
const LF_TIERS = ['1-5', '6-25', '26+'];

const CORRUGATED_TIERS = ['1-5', '6-25', '26-50', '51-75', '76+'];
const FOAM_TIERS = ['1-5', '6+'];
const PVC_TIERS = ['1-10', '11-20', '21-30', '31-50', '51+'];

const CORRUGATED_UNITS = {
  '12x18': { single: [2.775, 2.025, 1.95, 1.845, 1.77], double: [2.985, 2.43, 2.4, 2.115, 2.115] },
  '18x24': { single: [5.55, 4.05, 3.9, 3.69, 3.54], double: [5.97, 4.86, 4.8, 4.23, 4.23] },
  '24x36': { single: [11.1, 8.1, 7.8, 7.38, 7.08], double: [11.94, 9.72, 9.6, 8.46, 8.46] },
};
const FOAM_UNITS = {
  '12x18': { single: [4.752, 4.32], double: [5.9565, 5.415] },
  '18x24': { single: [9.504, 8.64], double: [11.913, 10.83] },
  '24x36': { single: [19.008, 17.28], double: [23.826, 21.66] },
};
const FOAM_RUSH = {
  '12x18': { single: 0.71, double: 0.89 },
  '18x24': { single: 1.43, double: 1.79 },
  '24x36': { single: 2.85, double: 3.57 },
};
const PVC_UNITS = {
  '12x18': { single: [5.94, 4.725, 4.125, 3.75, 3.375], double: [6.525, 5.625, 4.875, 4.35, 4.125] },
  '18x24': { single: [11.88, 9.45, 8.25, 7.5, 6.75], double: [13.05, 11.25, 9.75, 8.7, 8.25] },
  '24x36': { single: [23.76, 18.9, 16.5, 15, 13.5], double: [26.1, 22.5, 19.5, 17.4, 16.5] },
};
const OUTDOOR_UNITS = { '2x4': 9.68, '3x6': 21.78, '4x8': 38.72 };
const INDOOR_UNITS = { '2x4': 11.92, '3x6': 26.82, '4x8': 47.68 };
const OUTDOOR_OPTS = {
  'hems-4': { '2x4': 1.32, '3x6': 2.98, '4x8': 5.3 },
  'hems-tb': { '2x4': 1.32, '3x6': 2.98, '4x8': 5.3 },
  'every-1ft': { '2x4': 2.4, '3x6': 5.4, '4x8': 9.6 },
  'pole-pockets': { '2x4': 1.16, '3x6': 2.61, '4x8': 4.64 },
  velcro: { '2x4': 9.01, '3x6': 20.26, '4x8': 36.02 },
  'sewn-rope': { '2x4': 16.68, '3x6': 37.54, '4x8': 66.74 },
  rush: { '2x4': 1.94 },
};
const WINDOW_UNITS = {
  white: { '12x12': 2.33, '12x18': 3.495, '24x36': 13.98 },
  clear: { '12x12': 2.65, '12x18': 3.975, '24x36': 15.9 },
  'clear-white-ink': { '12x12': 3.1, '12x18': 4.65, '24x36': 18.6 },
};
const SIGN_ADDONS = {
  'h-stakes': 1.14,
  'grommets-all-4': 0.48,
  'grommets-top': 0.24,
};

export const TAX_CODES = {
  // Stripe tax code list: https://docs.stripe.com/tax/tax-codes
  // Printing — business cards, signage, and similar tangible printed goods.
  print: 'txcd_20090028',
  // Digital finished artwork downloaded with permanent rights (designs used for reproduction).
  graphics: 'txcd_10505001',
};

const PRODUCT_BY_ID = new Map(catalog.products.map((item) => [item.id, item]));

function moneyToCents(amount) {
  if (!Number.isFinite(amount) || amount < 0) return 0;
  return Math.round(Number(amount.toFixed(6)) * 100);
}

function centsToDollars(cents) {
  return cents / 100;
}

export function roundCents(amount) {
  return centsToDollars(moneyToCents(amount));
}

function optionAllowed(group, id) {
  const list = catalog.options[group] || [];
  return list.some((item) => item.id === id);
}

function labelOf(group, id, lang) {
  const list = catalog.options[group] || [];
  const found = list.find((item) => item.id === id);
  if (!found) return id;
  return lang === 'es' ? found.es : found.en;
}

function productName(product, lang) {
  return lang === 'es' ? product.es : product.en;
}

function sizeName(product, sizeId, lang) {
  const size = product.sizes.find((item) => item.id === sizeId);
  if (!size) return sizeId;
  return lang === 'es' ? size.es : size.en;
}

function shipName(speed, lang) {
  const found = catalog.shipSpeeds.find((item) => item.id === speed);
  if (!found) return speed;
  return lang === 'es' ? found.es : found.en;
}

function fail(error) {
  return { ok: false, status: 400, error };
}

function asBool(value) {
  return value === true || value === 'true' || value === 1 || value === '1';
}

function cleanText(value, max) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function parseSpec(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return fail('Check the form and try again.');
  if (input.company) return fail('Check the form and try again.');

  const product = PRODUCT_BY_ID.get(String(input.productId || ''));
  if (!product) return fail('Choose a product.');

  const lang = input.lang === 'es' ? 'es' : 'en';
  const sizeId = String(input.sizeId || '');
  const custom = sizeId === 'custom';
  if (!custom && !product.sizes.some((item) => item.id === sizeId)) return fail('Choose a size.');

  const qty = Number(input.qty);
  if (!product.qty.includes(qty)) return fail('Choose a quantity.');

  let customSize = null;
  if (custom) {
    if (!product.allowCustom) return fail('That product has a fixed size.');
    const width = Number(input.customWidth);
    const height = Number(input.customHeight);
    const unit = input.customUnit === 'ft' ? 'ft' : input.customUnit === 'in' ? 'in' : '';
    if (!unit || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0 || width > 1000 || height > 1000) {
      return fail('Enter a width and height greater than zero.');
    }
    customSize = { width, height, unit };
  }

  const artwork = String(input.artwork || '');
  if (!['print-ready', 'simple', 'medium', 'complex'].includes(artwork)) return fail('Choose an artwork option.');

  const coating = String(input.coating || 'matte');
  const cardSides = String(input.cardSides || '4/0');
  const signSides = String(input.signSides || 'single');
  const outdoorFinish = String(input.outdoorFinish || 'none');
  const outdoorGrommets = String(input.outdoorGrommets || 'none');
  const signGrommets = String(input.signGrommets || 'none');
  const clingType = String(input.clingType || 'white');
  if (!optionAllowed('coating', coating)) return fail('Choose a coating.');
  if (!optionAllowed('cardSides', cardSides)) return fail('Choose how many sides to print.');
  if (!optionAllowed('signSides', signSides)) return fail('Choose how many sides to print.');
  if (!optionAllowed('outdoorFinish', outdoorFinish)) return fail('Choose a banner finish.');
  if (!optionAllowed('outdoorGrommets', outdoorGrommets)) return fail('Choose a grommet option.');
  if (!optionAllowed('signGrommets', signGrommets)) return fail('Choose a grommet option.');
  if (!optionAllowed('clingType', clingType)) return fail('Choose a decal material.');

  const fulfillment = input.fulfillment === 'pickup' ? 'pickup' : 'ship';
  const shipSpeed = String(input.shipSpeed || 'standard');
  if (fulfillment === 'ship' && !SHIP_SPEEDS.includes(shipSpeed)) return fail('Choose a shipping speed.');

  const reformat = artwork === 'print-ready' && asBool(input.reformat);
  const reasons = [];
  if (custom) reasons.push('custom-size');
  if (artwork === 'complex') reasons.push('complex-design');

  return {
    ok: true,
    spec: {
      lang,
      productId: product.id,
      sizeId: custom ? 'custom' : sizeId,
      qty,
      custom: customSize,
      artwork,
      reformat,
      coating,
      cardSides,
      signSides,
      outdoorFinish,
      outdoorGrommets,
      signGrommets,
      hStakes: asBool(input.hStakes),
      rush: asBool(input.rush),
      clingType,
      fulfillment,
      shipSpeed: fulfillment === 'pickup' ? 'pickup' : shipSpeed,
      quoteRequired: reasons.length > 0,
      quoteReasons: reasons,
    },
  };
}

function corrugatedTier(qty) {
  if (qty <= 5) return '1-5';
  if (qty <= 25) return '6-25';
  if (qty <= 50) return '26-50';
  if (qty <= 75) return '51-75';
  return '76+';
}
function foamTier(qty) {
  return qty <= 5 ? '1-5' : '6+';
}
function pvcTier(qty) {
  if (qty <= 10) return '1-10';
  if (qty <= 20) return '11-20';
  if (qty <= 30) return '21-30';
  if (qty <= 50) return '31-50';
  return '51+';
}
function largeShipTier(qty) {
  if (qty <= 5) return '1-5';
  if (qty <= 25) return '6-25';
  return '26+';
}

function areaSqft(widthIn, heightIn) {
  return (widthIn * heightIn) / 144;
}

function scaleFrom(baseAmount, baseSqft, area) {
  if (baseSqft <= 0) return 0;
  return (baseAmount / baseSqft) * area;
}

function customInches(spec) {
  if (!spec.custom) return null;
  const factor = spec.custom.unit === 'ft' ? 12 : 1;
  return { width: spec.custom.width * factor, height: spec.custom.height * factor };
}

function cardJobAmount(spec) {
  const qty = spec.qty;
  if (qty === 10000) return spec.cardSides === '4/0' ? 88.61 : 94.42;
  return SHARED_CARD_COSTS[qty] ?? 0;
}

function unitAndOptions(spec) {
  const customArea = spec.sizeId === 'custom' && spec.custom ? areaSqft(customInches(spec).width, customInches(spec).height) : null;

  if (spec.productId === 'business-cards') {
    return { unit: cardJobAmount(spec), options: 0, perPiece: false };
  }

  if (spec.productId === 'banners-outdoor-scrim') {
    if (customArea !== null) {
      let unit = scaleFrom(OUTDOOR_UNITS['2x4'], BANNER_BASE_SQFT, customArea);
      let options = 0;
      if (spec.outdoorFinish !== 'none') {
        options += scaleFrom(OUTDOOR_OPTS[spec.outdoorFinish]?.['2x4'] ?? 0, BANNER_BASE_SQFT, customArea);
      }
      if (spec.outdoorGrommets === 'every-1ft') {
        options += scaleFrom(OUTDOOR_OPTS['every-1ft']['2x4'], BANNER_BASE_SQFT, customArea);
      }
      if (spec.rush) options += scaleFrom(OUTDOOR_OPTS.rush['2x4'], BANNER_BASE_SQFT, customArea);
      return { unit, options, perPiece: true };
    }
    const unit = OUTDOOR_UNITS[spec.sizeId] ?? 0;
    let options = 0;
    if (spec.outdoorFinish !== 'none') options += OUTDOOR_OPTS[spec.outdoorFinish]?.[spec.sizeId] ?? 0;
    if (spec.outdoorGrommets === 'every-1ft') options += OUTDOOR_OPTS['every-1ft'][spec.sizeId] ?? 0;
    if (spec.rush && spec.sizeId === '2x4') options += OUTDOOR_OPTS.rush['2x4'];
    return { unit, options, perPiece: true };
  }

  if (spec.productId === 'banners-indoor') {
    if (customArea !== null) {
      return { unit: scaleFrom(INDOOR_UNITS['2x4'], BANNER_BASE_SQFT, customArea), options: 0, perPiece: true };
    }
    return { unit: INDOOR_UNITS[spec.sizeId] ?? 0, options: 0, perPiece: true };
  }

  if (spec.productId === 'signs-corrugated') {
    const tier = corrugatedTier(spec.qty);
    const idx = CORRUGATED_TIERS.indexOf(tier);
    const sizeKey = customArea !== null ? '12x18' : spec.sizeId;
    const lookedUp = CORRUGATED_UNITS[sizeKey]?.[spec.signSides]?.[idx] ?? 0;
    const unit = customArea !== null ? scaleFrom(lookedUp, SIGN_BASE_SQFT, customArea) : lookedUp;
    let options = 0;
    if (spec.hStakes) options += SIGN_ADDONS['h-stakes'];
    if (spec.signGrommets === 'all-4') options += SIGN_ADDONS['grommets-all-4'];
    if (spec.signGrommets === 'top') options += SIGN_ADDONS['grommets-top'];
    return { unit, options, perPiece: true };
  }

  if (spec.productId === 'signs-foam-core') {
    const tier = foamTier(spec.qty);
    const idx = FOAM_TIERS.indexOf(tier);
    const sizeKey = customArea !== null ? '12x18' : spec.sizeId;
    const lookedUp = FOAM_UNITS[sizeKey]?.[spec.signSides]?.[idx] ?? 0;
    const unit = customArea !== null ? scaleFrom(lookedUp, SIGN_BASE_SQFT, customArea) : lookedUp;
    let options = 0;
    if (spec.rush) {
      const rushSize = customArea !== null ? '12x18' : spec.sizeId;
      const rushBase = FOAM_RUSH[rushSize]?.[spec.signSides] ?? 0;
      options += customArea !== null ? scaleFrom(rushBase, SIGN_BASE_SQFT, customArea) : rushBase;
    }
    return { unit, options, perPiece: true };
  }

  if (spec.productId === 'signs-pvc') {
    const tier = pvcTier(spec.qty);
    const idx = PVC_TIERS.indexOf(tier);
    const sizeKey = customArea !== null ? '12x18' : spec.sizeId;
    const lookedUp = PVC_UNITS[sizeKey]?.[spec.signSides]?.[idx] ?? 0;
    const unit = customArea !== null ? scaleFrom(lookedUp, SIGN_BASE_SQFT, customArea) : lookedUp;
    let options = 0;
    if (spec.signGrommets === 'all-4') options += SIGN_ADDONS['grommets-all-4'];
    if (spec.signGrommets === 'top') options += SIGN_ADDONS['grommets-top'];
    return { unit, options, perPiece: true };
  }

  if (customArea !== null) {
    const base = WINDOW_UNITS[spec.clingType]?.['12x12'] ?? 0;
    return { unit: scaleFrom(base, 1, customArea), options: 0, perPiece: true };
  }
  return { unit: WINDOW_UNITS[spec.clingType]?.[spec.sizeId] ?? 0, options: 0, perPiece: true };
}

function jobCents(spec) {
  const parts = unitAndOptions(spec);
  const amount = parts.perPiece ? (parts.unit + parts.options) * spec.qty : parts.unit + parts.options;
  return moneyToCents(amount);
}

function cardShipDollars(speed, qty) {
  const tableQty = SHIP_QTYS.includes(qty) ? qty : 5000;
  return CARD_SHIP[speed][tableQty];
}

function lfExpress(speed, tier) {
  return Number((LF_EXPRESS_ONE[speed] * (LF_GROUND[tier] / LF_GROUND['1-5'])).toFixed(4));
}

function largeShipDollars(speed, qty) {
  const tier = largeShipTier(qty);
  if (speed === 'standard') return LF_GROUND[tier];
  return lfExpress(speed, tier);
}

function shippingCents(spec) {
  if (spec.fulfillment === 'pickup' || spec.shipSpeed === 'pickup') return { cents: 0, speed: 'pickup' };
  const dollars = spec.productId === 'business-cards'
    ? cardShipDollars(spec.shipSpeed, spec.qty)
    : largeShipDollars(spec.shipSpeed, spec.qty);
  return { cents: moneyToCents(dollars * SHIP_FACTOR), speed: spec.shipSpeed };
}

function designCents(spec) {
  const fees = catalog.fees;
  let design = 0;
  if (spec.artwork === 'simple') design += fees.simple;
  if (spec.artwork === 'medium') design += fees.medium;
  const reformat = spec.reformat ? fees.reformat : 0;
  return {
    design: moneyToCents(design),
    reformat: moneyToCents(reformat),
  };
}

function lineName(spec) {
  const product = PRODUCT_BY_ID.get(spec.productId);
  const lang = spec.lang;
  const name = productName(product, lang);
  if (spec.sizeId === 'custom' && spec.custom) {
    const unit = spec.custom.unit === 'ft' ? (lang === 'es' ? 'pies' : 'ft') : (lang === 'es' ? 'pulg.' : 'in');
    return `${name}, ${spec.custom.width} × ${spec.custom.height} ${unit}`;
  }
  return `${name}, ${sizeName(product, spec.sizeId, lang)}, ${spec.qty.toLocaleString('en-US')}`;
}

export function describeSpec(spec, extra = {}) {
  const lang = spec.lang === 'es' ? 'es' : 'en';
  const product = PRODUCT_BY_ID.get(spec.productId);
  const lines = [];
  lines.push(lineName(spec));
  if (product.fields.includes('coating')) lines.push(labelOf('coating', spec.coating, lang));
  if (product.fields.includes('cardSides')) lines.push(labelOf('cardSides', spec.cardSides, lang));
  if (product.fields.includes('signSides')) lines.push(labelOf('signSides', spec.signSides, lang));
  if (product.fields.includes('outdoorFinish') && spec.outdoorFinish !== 'none') lines.push(labelOf('outdoorFinish', spec.outdoorFinish, lang));
  if (product.fields.includes('outdoorGrommets') && spec.outdoorGrommets !== 'none') lines.push(labelOf('outdoorGrommets', spec.outdoorGrommets, lang));
  if (product.fields.includes('signGrommets') && spec.signGrommets !== 'none') lines.push(labelOf('signGrommets', spec.signGrommets, lang));
  if (product.fields.includes('hStakes') && spec.hStakes) lines.push(lang === 'es' ? 'Estacas en H' : 'H-stakes');
  if (product.fields.includes('rush') && spec.rush && (spec.productId !== 'banners-outdoor-scrim' || spec.sizeId === '2x4' || spec.sizeId === 'custom')) {
    lines.push(lang === 'es' ? 'Urgente' : 'Rush');
  }
  if (product.fields.includes('clingType')) lines.push(labelOf('clingType', spec.clingType, lang));
  if (spec.artwork === 'print-ready') lines.push(lang === 'es' ? 'Arte listo para imprimir' : 'Print-ready art');
  if (spec.artwork === 'simple') lines.push(lang === 'es' ? 'Diseño sencillo' : 'Simple design');
  if (spec.artwork === 'medium') lines.push(lang === 'es' ? 'Diseño mediano' : 'Medium design');
  if (spec.artwork === 'complex') {
    lines.push(lang === 'es'
      ? `Diseño complejo (cotización, $${catalog.fees.hourly}/hora)`
      : `Complex design (quoted, $${catalog.fees.hourly}/hr)`);
  }
  if (spec.reformat) lines.push(lang === 'es' ? 'Corregir el archivo' : 'Reformat the file');
  if (spec.fulfillment === 'pickup') lines.push(lang === 'es' ? 'Recoger en Goleta' : 'Pickup in Goleta');
  else lines.push(shipName(spec.shipSpeed, lang));
  if (extra.fileLink) lines.push(extra.fileLink);
  if (extra.notes) lines.push(extra.notes);
  if (extra.specs) lines.push(extra.specs);
  return lines.filter(Boolean).join('\n');
}

/**
 * Full arithmetic for tests. Not returned by the public price endpoint.
 */
export function priceDetails(input) {
  const parsed = parseSpec(input);
  if (!parsed.ok) return parsed;
  const spec = parsed.spec;
  const productJob = jobCents(spec);
  const inStore = Math.round((productJob + SETUP_CENTS) / DIVISOR);
  const onlineProduct = Math.round(inStore * ONLINE_FACTOR);
  const extras = designCents(spec);
  const goods = onlineProduct + extras.design + extras.reformat;
  const ship = shippingCents(spec);
  return {
    ok: true,
    spec,
    quoteRequired: spec.quoteRequired,
    quoteReasons: spec.quoteReasons,
    productJobCents: productJob,
    inStoreCents: inStore,
    onlineProductCents: onlineProduct,
    designCents: extras.design,
    reformatCents: extras.reformat,
    goodsCents: goods,
    shipTableCents: spec.productId === 'business-cards' && spec.fulfillment !== 'pickup'
      ? moneyToCents(cardShipDollars(spec.shipSpeed, spec.qty))
      : null,
    shippingCents: ship.cents,
    totalCents: goods + ship.cents,
    inStore: centsToDollars(inStore),
    onlineProduct: centsToDollars(onlineProduct),
    shipping: centsToDollars(ship.cents),
    total: centsToDollars(goods + ship.cents),
  };
}

function publicFrom(details) {
  if (details.quoteRequired) {
    return {
      payNow: false,
      quoteRequired: true,
      reason: details.quoteReasons[0] || 'quote',
      reasons: details.quoteReasons,
      currency: 'usd',
      lines: [],
      shipping: null,
      total: null,
      taxNote: null,
    };
  }
  const spec = details.spec;
  const lang = spec.lang;
  const lines = [
    { id: 'print', name: lineName(spec), amount: centsToDollars(details.onlineProductCents) },
  ];
  if (details.designCents > 0) {
    lines.push({
      id: 'design',
      name: spec.artwork === 'medium'
        ? (lang === 'es' ? 'Diseño mediano' : 'Medium design')
        : (lang === 'es' ? 'Diseño sencillo' : 'Simple design'),
      amount: centsToDollars(details.designCents),
    });
  }
  if (details.reformatCents > 0) {
    lines.push({
      id: 'reformat',
      name: lang === 'es' ? 'Corregir archivo' : 'File reformat',
      amount: centsToDollars(details.reformatCents),
    });
  }
  const shipping = {
    id: spec.fulfillment === 'pickup' ? 'pickup' : spec.shipSpeed,
    name: spec.fulfillment === 'pickup'
      ? (lang === 'es' ? 'Recoger en Goleta' : 'Pickup in Goleta')
      : shipName(spec.shipSpeed, lang),
    amount: centsToDollars(details.shippingCents),
  };
  return {
    payNow: true,
    quoteRequired: false,
    reason: null,
    reasons: [],
    currency: 'usd',
    lines,
    shipping,
    total: centsToDollars(details.totalCents),
    taxNote: lang === 'es'
      ? 'El impuesto se calcula al pagar.'
      : 'Sales tax is calculated at checkout.',
  };
}

export function customerPrice(input) {
  const details = priceDetails(input);
  if (!details.ok) return details;
  return { ok: true, status: 200, public: publicFrom(details), spec: details.spec, details };
}

export function customerPricePayload(input) {
  const result = customerPrice(input);
  if (!result.ok) return result;
  return { ok: true, status: 200, body: result.public, spec: result.spec };
}

export function cents(amountDollars) {
  return moneyToCents(amountDollars);
}

export { catalog, CARD_QTYS, SHIP_SPEEDS };
