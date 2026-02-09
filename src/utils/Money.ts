export type CurrencyUnit = "pence" | "pounds";

export function penceToPounds(pence: number): number {
  return pence / 100;
}

export function poundsToPence(pounds: number): number {
  // Best-effort conversion. Callers should prefer storing values in pence for precision.
  return Math.round(pounds * 100);
}
