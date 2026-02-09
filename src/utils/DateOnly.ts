/**
 * Date-only helpers (YYYY-MM-DD) to avoid timezone edge cases.
 */

export type IsoDate = `${number}-${number}-${number}`;

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function assertIsoDate(value: string): asserts value is IsoDate {
  if (!ISO_DATE_RE.test(value)) {
    throw new Error(`Invalid ISO date (expected YYYY-MM-DD): ${value}`);
  }
}

function parseIsoDateParts(value: string): { y: number; m: number; d: number } {
  const match = ISO_DATE_RE.exec(value);
  if (!match) {
    throw new Error(`Invalid ISO date (expected YYYY-MM-DD): ${value}`);
  }
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);

  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    throw new Error(`Invalid ISO date parts: ${value}`);
  }

  return { y, m, d };
}

/**
 * Returns true if `now` (date-only) is strictly after `isoEndDate`.
 */
export function isPastIsoDate(isoEndDate: string, now: Date): boolean {
  assertIsoDate(isoEndDate);
  const { y, m, d } = parseIsoDateParts(isoEndDate);

  const nowY = now.getFullYear();
  const nowM = now.getMonth() + 1;
  const nowD = now.getDate();

  if (nowY !== y) return nowY > y;
  if (nowM !== m) return nowM > m;
  return nowD > d;
}
