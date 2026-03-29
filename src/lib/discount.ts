/** Процент скидки от full_price к price. */
export function discountPercent(price: number, fullPrice: number): number {
  if (!fullPrice || fullPrice <= 0 || price >= fullPrice) return 0;
  return Math.round((1 - price / fullPrice) * 100);
}
