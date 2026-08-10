/**
 * Rounds a number to a fixed number of decimal places.
 *
 * Centralizes the `Math.round(value * factor) / factor` idiom so callers do
 * not each recompute the rounding factor.
 */
export function roundTo(value: number, decimalPlaces: number): number {
  const factor = 10 ** decimalPlaces;

  return Math.round(value * factor) / factor;
}
