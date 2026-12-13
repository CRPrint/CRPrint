import { sendEmail } from './mail.js';
import { deliverPaidOrder, paidOrderEmail, trackerPayload } from './orders.js';

function unpack(session) {
  const metadata = session.metadata || {};
  let raw = '';
  for (let part = 0; part < 6; part += 1) raw += metadata[`pack_${part}`] || '';
  if (!raw) return { spec: null, contact: {} };
  try {
    const parsed = JSON.parse(raw);
    return {
      spec: parsed.spec || null,
      contact: parsed.contact || {},
    };
  } catch {
    return { spec: null, contact: {} };
  }
}

export async function fulfillStripeEvent(event) {
  const type = event?.type;
  const session = event?.data?.object;
  if (!session) return { ignored: true };

  if (type === 'checkout.session.async_payment_failed') {
    const ref = session.metadata?.quote_ref || session.client_reference_id || session.id;
    await sendEmail({
      subject: `Payment failed ${ref}`,
      text: [
        `Payment failed for ${ref}.`,
        'Do not produce this order.',
        `Stripe session: ${session.id}`,
      ].join('\n'),
      idempotencyKey: event.id,
    });
    return { handled: true };
  }

  if (type !== 'checkout.session.completed' && type !== 'checkout.session.async_payment_succeeded') {
    return { ignored: true };
  }
  if (session.payment_status === 'unpaid') return { ignored: true };

  const unpacked = unpack(session);
  const contact = { ...(unpacked.contact || {}) };
  contact.email = contact.email || session.customer_details?.email || session.customer_email || '';
  const ref = session.metadata?.quote_ref || session.client_reference_id || session.id;
  const message = unpacked.spec?.productId
    ? paidOrderEmail({ quoteRef: ref, spec: unpacked.spec, contact, session })
    : {
      subject: `Paid order ${ref}`,
      text: [
        `PAID order ${ref}`,
        'Review this order before production.',
        'Do not send this job to the print supplier automatically.',
        '',
        session.metadata?.summary || '',
        `Stripe session: ${session.id}`,
        contact.email ? `Email: ${contact.email}` : '',
      ].filter(Boolean).join('\n'),
      replyTo: contact.email || undefined,
    };

  await deliverPaidOrder(
    message,
    trackerPayload({
      kind: 'paid-order',
      quoteRef: ref,
      spec: unpacked.spec || {},
      contact,
      session,
    }),
    event.id,
  );
  return { handled: true };
}
