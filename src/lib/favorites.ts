import { isRecipeSlug } from "@/lib/slug";

const KEY = "recipe-box:favorites";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();

let snapshot: string[] = EMPTY;
let loaded = false;

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const slugs = parsed.filter(
      (value): value is string => typeof value === "string" && isRecipeSlug(value),
    );
    return slugs.length === 0 ? EMPTY : [...new Set(slugs)];
  } catch {
    return EMPTY;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function refresh() {
  snapshot = read();
  loaded = true;
}

export function subscribeFavorites(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    refresh();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getFavoriteSlugs() {
  if (typeof window === "undefined") return EMPTY;
  if (!loaded) refresh();
  return snapshot;
}

export function getServerFavoriteSlugs() {
  return EMPTY;
}

export function toggleFavorite(slug: string) {
  if (!isRecipeSlug(slug)) return;
  const next = new Set(getFavoriteSlugs());
  if (next.has(slug)) next.delete(slug);
  else next.add(slug);
  snapshot = next.size === 0 ? EMPTY : [...next];
  loaded = true;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch {
    // Private mode can block writes; the in-memory toggle still updates this visit.
  }
  emit();
}
