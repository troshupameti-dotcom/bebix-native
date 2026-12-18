/** Skeda më e afërt me pozicionin e rrëshqitjes, gjithmonë brenda kufijve. */
export function targetPage(x: number, width: number, count: number): number {
  if (!(width > 0) || count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, Math.round(x / width)));
}
