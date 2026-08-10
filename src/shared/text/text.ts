/**
 * Trims a possibly-missing string and treats a blank result as absent.
 *
 * Returns the trimmed value, or `undefined` when the input is missing or
 * contains only whitespace. This is the single place that decides what
 * "meaningful text" means across the application.
 */
export function trimToUndefined(value: string | undefined | null): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  const trimmed = value.trim();

  return trimmed.length === 0 ? undefined : trimmed;
}
