/** Empty or invalid URL parameters leave numeric filters unset. Zero remains valid. */
export function parseLimit(value: string) {
  if (!/^\d+(?:\.\d+)?$/.test(value.trim())) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}
