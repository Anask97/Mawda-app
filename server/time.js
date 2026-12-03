// Time helpers. Every couple lives on their own local "day" (their timezone),
// so the evening ritual flips at local midnight, not UTC midnight.

export const clock = { now: () => Date.now() }; // swappable in tests

export function validTz(tz) {
  if (!tz || typeof tz !== 'string' || tz.length > 64) return 'UTC';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return tz;
  } catch {
    return 'UTC';
  }
}

function parts(tz, ms) {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  });
  const o = {};
  for (const p of f.formatToParts(new Date(ms))) o[p.type] = p.value;
  return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour, mi: +o.minute, s: +o.second };
}

export function dayKey(tz, ms = clock.now()) {
  const p = parts(tz, ms);
  return `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
}

export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

export function daysBetween(a, b) {
  const pa = Date.UTC(...a.split('-').map((v, i) => (i === 1 ? v - 1 : +v)));
  const pb = Date.UTC(...b.split('-').map((v, i) => (i === 1 ? v - 1 : +v)));
  return Math.round((pb - pa) / 86400000);
}

export function localHour(tz, ms = clock.now()) {
  return parts(tz, ms).h;
}

// Gifts (appreciation, du'a) arrive "this evening": immediately if it's
// already evening for the couple, otherwise at 18:00 local time.
export const EVENING_HOUR = 18;
export function eveningDeliveryTime(tz, ms = clock.now()) {
  const p = parts(tz, ms);
  if (p.h >= EVENING_HOUR - 1) return ms;
  const asUtc = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s);
  const offset = asUtc - Math.floor(ms / 1000) * 1000; // local - utc
  return Date.UTC(p.y, p.m - 1, p.d, EVENING_HOUR, 0, 0) - offset;
}
