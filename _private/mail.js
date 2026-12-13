/**
 * Email sender. Resend is the included provider.
 * Add another function to `providers` to switch services without changing the routes.
 */

function ordersAddress() {
  return (process.env.ORDERS_EMAIL || 'orders@copyrightsb.com').trim();
}

async function sendViaResend({ to, subject, text, replyTo, idempotencyKey }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw Object.assign(new Error('Email is not configured'), { status: 503, code: 'EMAIL_NOT_CONFIGURED' });
  }
  const from = `CopyRight Printing <${ordersAddress()}>`;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error('Email provider error', response.status, detail.slice(0, 500));
    throw Object.assign(new Error('Email failed'), { status: 502 });
  }
}

const providers = {
  resend: sendViaResend,
};

export async function sendEmail(message) {
  const to = message.to || ordersAddress();
  return providers.resend({ ...message, to });
}

export async function notifyOrderTracker(payload) {
  const url = (process.env.ORDERS_WEBHOOK_URL || '').trim();
  if (!url) return;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw Object.assign(new Error('Order tracker rejected the notice'), { status: 502 });
  }
}

export { ordersAddress };
