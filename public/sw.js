// Keeps opened pages readable without a connection. Everything goes to the
// network first, and the saved copy answers only when the network can't.
// Saves, RSC requests, and API calls are never handled here.

const CACHE = "recipe-box";
const HOME_PATH = "/";
const OFFLINE_PATH = "/offline";
// Routes stream, so a not-found or error page can arrive with status 200.
// Only a page carrying this attribute is worth keeping.
const KEEP_MARKER = 'data-offline-copy="';

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all(
      [HOME_PATH, OFFLINE_PATH].map((path) => savePage(pageUrl(path))),
    ).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(openPage(request, url.pathname));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(loadAsset(event));
  }
});

// The page reports itself after every visit. A client-side navigation never
// requests the page's HTML, and the first visit loads before this worker runs.
self.addEventListener("message", (event) => {
  const { type, path, assets } = event.data ?? {};
  if (type !== "save-page") return;
  event.waitUntil(savePage(pageUrl(path), assets));
});

/** The cache key for a page. Query strings only filter the list in the browser. */
function pageUrl(path) {
  // Concatenated so a path such as "//host" can't point at another origin.
  return self.location.origin + path;
}

function savedPage(path) {
  return caches.match(pageUrl(path), { ignoreVary: true });
}

async function openPage(request, path) {
  try {
    const response = await fetch(request);
    if (response.status < 500) return response;
    return (await savedPage(path)) ?? response;
  } catch (error) {
    const copy = (await savedPage(path)) ?? (await savedPage(OFFLINE_PATH));
    if (copy) return copy;
    throw error;
  }
}

async function loadAsset(event) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.status === 200) {
      event.waitUntil(cache.put(request, response.clone()));
    }
    return response;
  } catch (error) {
    const copy = await cache.match(request, { ignoreVary: true });
    if (copy) return copy;
    throw error;
  }
}

/** Stores a page after the scripts, styles, and fonts it needs. */
async function savePage(url, assets = []) {
  const response = await fetch(url, { cache: "no-cache" });
  if (response.status !== 200 || response.redirected) return;
  const html = await response.clone().text();
  if (!html.includes(KEEP_MARKER)) return;

  const cache = await caches.open(CACHE);
  const linked = html.match(/\/_next\/static\/[^"'\\\s<>]+/g) ?? [];
  const needed = new Set(
    [...linked, ...assets].map(
      (asset) => new URL(asset, self.location.origin).href,
    ),
  );
  await Promise.all(
    [...needed].map(async (asset) => {
      const file = await fetch(asset);
      if (file.status === 200) await cache.put(asset, file);
    }),
  );
  await cache.put(url, response);
}
