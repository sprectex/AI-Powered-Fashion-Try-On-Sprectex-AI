/** Treat numeric stock as finite caps; boolean legacy; missing = unlimited. */
export const LOW_STOCK_THRESHOLD = 5;

export type StockSource = {
  stock?: number | boolean;
  is_active?: boolean;
};

export function getAvailableStock(product: StockSource): number | null {
  if (product.is_active === false) return 0;
  if (typeof product.stock === "number" && Number.isFinite(product.stock)) {
    return Math.max(0, Math.floor(product.stock));
  }
  if (product.stock === false) return 0;
  return null;
}

export function isLowStock(available: number | null): boolean {
  if (available === null) return false;
  return available > 0 && available <= LOW_STOCK_THRESHOLD;
}

export function productToCartStockFields(product: StockSource): { stock: boolean; stockQty?: number } {
  const avail = getAvailableStock(product);
  if (avail === null) return { stock: true };
  return { stock: avail > 0, stockQty: avail };
}
