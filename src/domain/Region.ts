export const REGIONS = ["ENGLAND", "SCOTLAND", "WALES", "N.IRELAND"] as const;

export type Region = (typeof REGIONS)[number];

export function normalizeRegion(input: string): Region {
  const normalized = input.trim().toUpperCase();
  const match = REGIONS.find((r) => r === normalized);
  if (!match) {
    throw new Error(`Unknown region: ${input}`);
  }
  return match;
}
