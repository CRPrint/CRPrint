import { parseContact } from '../_private/contact.js';
import { handlePost } from '../_private/http.js';
import { deliverQuote, quoteEmail, trackerPayload } from '../_private/orders.js';
import { parseSpec } from '../_private/pricing.js';
import { quoteRef } from '../_private/quote-ref.js';

export default function handler(req, res) {
  return handlePost(req, res, { limit: { key: 'quote', limit: 8, windowMs: 10 * 60_000 } }, async (body) => {
    const parsed = parseSpec(body);
    if (!parsed.ok) return { status: parsed.status || 400, body: { error: parsed.error } };
    const contactResult = parseContact(body, { requireFile: false });
    if (!contactResult.ok) return { status: 400, body: { error: contactResult.error } };
    if (!contactResult.contact.specs && !contactResult.contact.notes && !parsed.spec.quoteRequired) {
      return { status: 400, body: { error: 'Add the specs you want quoted.' } };
    }
    const ref = quoteRef();
    const contact = contactResult.contact;
    await deliverQuote(
      quoteEmail({ quoteRef: ref, spec: parsed.spec, contact }),
      trackerPayload({ kind: 'quote-request', quoteRef: ref, spec: parsed.spec, contact, session: null }),
    );
    return { status: 200, body: { ok: true, quoteRef: ref } };
  });
}
