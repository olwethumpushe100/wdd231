export const STORAGE_KEYS = {
  wishlist: "pixelvault:wishlist",
  genre: "pixelvault:genre",
  wishlistOnly: "pixelvault:wishlist-only"
};

/**
 * Reads a JSON value from localStorage, falling back when it is missing,
 * malformed, or storage is unavailable (for example in private browsing).
 */
export function getStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Writes a JSON value to localStorage. Failures are ignored on purpose so the
 * site keeps working when storage is full or blocked.
 */
export function setStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is optional; the interface still works for this visit.
  }
}
