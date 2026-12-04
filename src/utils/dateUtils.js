/**
 * Local & Riyadh-aware date helpers for SAIR.
 * Avoids the UTC off-by-one bug caused by `new Date().toISOString().slice(0, 10)`
 * for users in Asia/Riyadh (UTC+3) between 00:00 and 03:00 local time.
 */

export const DEFAULT_TIMEZONE = 'Asia/Riyadh';

/**
 * Return YYYY-MM-DD in the user's local calendar (or optional IANA timezone).
 */
export function getLocalDateKey(dateInput = new Date(), timeZone = null) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(date.getTime())) return '';

  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(date);
      const y = parts.find((p) => p.type === 'year')?.value;
      const m = parts.find((p) => p.type === 'month')?.value;
      const d = parts.find((p) => p.type === 'day')?.value;
      if (y && m && d) return `${y}-${m}-${d}`;
    } catch {
      // Fallback to browser local date
    }
  }

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Return YYYY-MM-DD offset by `daysOffset` from today in local calendar.
 */
export function getOffsetLocalDateKey(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getLocalDateKey(d);
}

/**
 * Extract YYYY-MM-DD from a stored date string.
 * - If it has an explicit UTC/offset suffix (Z or +HH:MM), convert to local date key.
 * - If it is already a local date/datetime string (e.g. "2026-12-04T18:00:00"), keep its date prefix.
 */
export function extractDateKey(raw) {
  if (!raw) return null;
  const str = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  if (/[zZ]$|[+-]\d{2}:\d{2}$/.test(str)) {
    return getLocalDateKey(new Date(str)) || str.slice(0, 10);
  }
  return str.slice(0, 10);
}
