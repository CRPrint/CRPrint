const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+().\-\s]{7,30}$/;
const LINK = /^https?:\/\/\S+$/i;

function clean(value, max) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function parseContact(input, { requireFile = false } = {}) {
  const name = clean(input.name, 80);
  const email = clean(input.email, 120);
  const phone = clean(input.phone, 30);
  const fileLink = String(input.fileLink ?? '').trim().slice(0, 450);
  const notes = String(input.notes ?? '').trim().slice(0, 2000);
  const specs = String(input.specs ?? '').trim().slice(0, 2000);
  if (!name) return { ok: false, status: 400, error: 'Enter your name.' };
  if (!EMAIL.test(email)) return { ok: false, status: 400, error: 'Enter a valid email.' };
  if (!PHONE.test(phone)) return { ok: false, status: 400, error: 'Enter a phone number.' };
  if (fileLink && !LINK.test(fileLink)) {
    return { ok: false, status: 400, error: 'The file link must start with http:// or https://.' };
  }
  if (requireFile && !fileLink) {
    return { ok: false, status: 400, error: 'Add a link to your print-ready file.' };
  }
  return { ok: true, contact: { name, email, phone, fileLink, notes, specs } };
}
