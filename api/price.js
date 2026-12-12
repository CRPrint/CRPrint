import { handlePost } from '../_private/http.js';
import { customerPricePayload } from '../_private/pricing.js';

export default function handler(req, res) {
  return handlePost(req, res, { limit: { key: 'price', limit: 60, windowMs: 60_000 } }, async (body) => {
    const result = customerPricePayload(body);
    if (!result.ok) return { status: result.status || 400, body: { error: result.error } };
    return { status: 200, body: result.body };
  });
}
