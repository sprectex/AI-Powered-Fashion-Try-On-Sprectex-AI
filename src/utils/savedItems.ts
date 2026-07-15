/** Browser wishlist — localStorage key shared across shop, try-on, and Saved Items page. */

export type SavedItem = {
  id: string;
  title: string;
  image: string;
  price: string;
  category?: string;
};

export const SAVED_ITEMS_KEY = "lamsah_saved_items";

export function normalizeSavedImage(image: string): string {
  if (!image) return "";
  if (/^https?:\/\//i.test(image) || image.startsWith("data:") || image.startsWith("blob:")) {
    return image;
  }
  if (image.startsWith("/assets/")) return image;
  return `/assets/${image.replace(/^\/+/, "").replace(/^assets\//, "")}`;
}

export function readSavedItems(): SavedItem[] {
  try {
    const raw = localStorage.getItem(SAVED_ITEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item: SavedItem) => ({
      ...item,
      id: String(item.id),
      image: normalizeSavedImage(String(item.image ?? "")),
      price: String(item.price ?? ""),
      title: String(item.title ?? "Saved item"),
    }));
  } catch {
    return [];
  }
}

export function writeSavedItems(items: SavedItem[]): void {
  localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(items));
}

export function isItemSaved(id: string | number): boolean {
  const key = String(id);
  return readSavedItems().some((item) => item.id === key);
}

export type ToggleSavedInput = {
  id: string | number;
  title: string;
  image: string;
  price: string | number;
  category?: string;
};

/** Toggle save. Returns whether the item is saved after the toggle. */
export function toggleSavedItem(input: ToggleSavedInput): boolean {
  const id = String(input.id);
  const current = readSavedItems();
  const exists = current.some((item) => item.id === id);

  if (exists) {
    writeSavedItems(current.filter((item) => item.id !== id));
    return false;
  }

  const next: SavedItem = {
    id,
    title: input.title,
    image: normalizeSavedImage(String(input.image)),
    price: String(input.price).startsWith("$")
      ? String(input.price)
      : `$${String(input.price).replace(/^\$/, "")}`,
    category: input.category,
  };
  writeSavedItems([next, ...current.filter((item) => item.id !== id)]);
  return true;
}
