const buckets = globalThis.__copyrightRateBuckets || (globalThis.__copyrightRateBuckets = new Map());

const ORIGIN_RULES = [
  /^https:\/\/copyrightsb\.com$/,
  /^https:\/\/www\.copyrightsb\.com$/,
  /^http:\/\/localhost(?::\d+)?$/,
  /^http:\/\/127\.0\.0\.1(?::\d+)?$/,
];

const MAX_JSON = 16_000;

function siteOrigin() {
  const raw = process.env.SITE_URL || '';
  try {
    return raw ? new URL(raw).origin : '';
  } catch {
    return '';
  }
}

export function applyCors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  const allowed = ORIGIN_RULES.some((rule) => rule.test(origin)) || origin === siteOrigin();
  if (!allowed) {
    sendJson(res, 403, { error: 'This site cannot use the order service.' });
    return false;
  }
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
  return true;
}

export function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim().slice(0, 80);
  return req.socket?.remoteAddress || 'unknown';
}

export function rateLimit(req, { key, limit, windowMs }) {
  const now = Date.now();
  const id = `${key}:${clientIp(req)}`;
  const recent = (buckets.get(id) || []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= limit) return false;
  recent.push(now);
  buckets.set(id, recent);
  return true;
}

export function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export function readRawBody(req, max = 100_000) {
  return readStream(req, max);
}

function readStream(req, max) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > max) {
        reject(Object.assign(new Error('too-large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export async function readJson(req) {
  const declared = Number(req.headers['content-length'] || 0);
  if (declared > MAX_JSON) {
    throw Object.assign(new Error('too-large'), { status: 413 });
  }
  let raw = req.body;
  if (raw == null || raw === '') {
    raw = await readStream(req, MAX_JSON);
  }
  if (Buffer.isBuffer(raw)) raw = raw.toString('utf8');
  if (typeof raw === 'object') return raw;
  if (typeof raw !== 'string' || raw.length > MAX_JSON) {
    throw Object.assign(new Error('too-large'), { status: 413 });
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error('invalid-json'), { status: 400 });
  }
}

export async function handlePost(req, res, options, work) {
  if (!applyCors(req, res)) return;
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Use POST.' });
    return;
  }
  if (!rateLimit(req, options.limit)) {
    sendJson(res, 429, { error: 'Too many requests. Wait a minute and try again.' });
    return;
  }
  try {
    const body = await readJson(req);
    const result = await work(body);
    sendJson(res, result.status || 200, result.body);
  } catch (error) {
    if (error.code === 'EMAIL_NOT_CONFIGURED') {
      sendJson(res, 503, { error: 'Email is not configured yet. Please email orders@copyrightsb.com.' });
      return;
    }
    if (error.code === 'STRIPE') {
      sendJson(res, 502, { error: 'Payment could not be started. Please try again.' });
      return;
    }
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    const message = status === 413
      ? 'That request is too large.'
      : status === 400
        ? 'Check the form and try again.'
        : status === 503
          ? 'Online payment is not configured yet.'
          : 'Something went wrong. Please try again.';
    sendJson(res, status, { error: message });
  }
}
