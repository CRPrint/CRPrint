import { describeSpec } from './pricing.js';
import { notifyOrderTracker, ordersAddress, sendEmail } from './mail.js';

function contactBlock(contact) {
  return [
    contact.name ? `Name: ${contact.name}` : '',
    contact.email ? `Email: ${contact.email}` : '',
    contact.phone ? `Phone: ${contact.phone}` : '',
    contact.fileLink ? `File link: ${contact.fileLink}` : '',
  ].filter(Boolean).join('\n');
}

export function quoteEmail({ quoteRef, spec, contact }) {
  const text = [
    `Quote request ${quoteRef}`,
    'CopyRight Printing — 5708 Hollister Ave Ste A, Goleta CA 93117',
    '',
    'This is a quote request. It is not paid. Price it and send the customer a payment link.',
    'Do not send this job to the print supplier.',
    '',
    contactBlock(contact),
    '',
    'Specs:',
    describeSpec(spec, { specs: contact.specs, notes: contact.notes, fileLink: '' }),
    '',
    contact.notes ? `Notes:\n${contact.notes}` : '',
    contact.specs ? `Customer write-up:\n${contact.specs}` : '',
  ].filter((line) => line !== '').join('\n');
  return {
    to: ordersAddress(),
    subject: `Quote request ${quoteRef}`,
    text,
    replyTo: contact.email || undefined,
  };
}

function dollars(cents) {
  if (cents == null || Number.isNaN(Number(cents))) return '';
  return (Number(cents) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function paidOrderEmail({ quoteRef, spec, contact, session }) {
  const amount = session?.amount_total != null ? dollars(session.amount_total) : '';
  const address = formatAddress(session);
  const text = [
    `PAID order ${quoteRef}`,
    'CopyRight Printing — 5708 Hollister Ave Ste A, Goleta CA 93117',
    '',
    'The customer paid through Stripe. Review the file and the specs before production.',
    'Do not send this job to the print supplier automatically.',
    '',
    amount ? `Amount paid (includes tax if Stripe added it): ${amount}` : '',
    session?.id ? `Stripe session: ${session.id}` : '',
    session?.payment_status ? `Payment status: ${session.payment_status}` : '',
    '',
    contactBlock(contact),
    address ? `Ship to:\n${address}` : '',
    '',
    'Specs:',
    describeSpec(spec, { fileLink: '' }),
  ].filter((line) => line !== '').join('\n');
  return {
    to: ordersAddress(),
    subject: `Paid order ${quoteRef}`,
    text,
    replyTo: contact.email || session?.customer_details?.email || session?.customer_email || undefined,
  };
}

function formatAddress(session) {
  const shipping = session?.shipping_details || session?.collected_information?.shipping_details;
  const address = shipping?.address;
  if (!address) return '';
  return [
    shipping.name,
    address.line1,
    address.line2,
    [address.city, address.state, address.postal_code].filter(Boolean).join(' '),
    address.country,
  ].filter(Boolean).join('\n');
}

export function trackerPayload({ kind, quoteRef, spec, contact, session }) {
  return {
    source: 'copyrightsb.com',
    kind,
    quoteRef,
    paymentStatus: session?.payment_status || null,
    amountTotal: session?.amount_total ?? null,
    currency: session?.currency || 'usd',
    customerEmail: contact.email || session?.customer_details?.email || session?.customer_email || '',
    stripeSessionId: session?.id || '',
    spec,
    contact: {
      name: contact.name || '',
      phone: contact.phone || '',
      fileLink: contact.fileLink || '',
    },
    note: 'Staff review before production. Do not submit to a print supplier automatically.',
  };
}

export async function deliverQuote(message, payload) {
  await sendEmail(message);
  await notifyOrderTracker(payload);
}

export async function deliverPaidOrder(message, payload, idempotencyKey) {
  await sendEmail({ ...message, idempotencyKey });
  await notifyOrderTracker(payload);
}
