// Small formatting helpers shared by the views: money, percentages, check times and safe HTML.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function money(amount) {
  const whole = Number.isInteger(amount);
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function percentOff(price, was) {
  return Math.round((1 - price / was) * 100);
}

// "28 Nov, 14:29 UTC": the moment a price was read, always in UTC so it means the same everywhere.
export function checkedLabel(iso) {
  const at = new Date(iso);
  const hh = String(at.getUTCHours()).padStart(2, '0');
  const mm = String(at.getUTCMinutes()).padStart(2, '0');
  return `${at.getUTCDate()} ${MONTHS[at.getUTCMonth()]}, ${hh}:${mm} UTC`;
}

// "ends 29 Nov" from a plain date such as 2026-11-29.
export function endsLabel(day) {
  const [, month, date] = day.split('-').map(Number);
  return `ends ${date} ${MONTHS[month - 1]}`;
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

export function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
