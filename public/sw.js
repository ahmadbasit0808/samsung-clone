// Samsung Pakistan Storefront — Media Cache Service Worker
// Caches major product/hero images & videos for instant repeat visits
// while keeping Supabase DB & Gemini AI API requests 100% live.

const MEDIA_CACHE = "samsung-pk-media-v1";
const MAX_MEDIA_ENTRIES = 180;

const PRECACHE_ASSETS = [
  "/assets/auth/samsung-account-logo.svg",
  "/assets/cart/tradein-product-logo_b_nb.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(MEDIA_CACHE)
      .then((cache) => cache.addAll(PRECACHE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (k) => k.startsWith("samsung-pk-media-") && k !== MEDIA_CACHE,
            )
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function isCacheableMediaRequest(request, url) {
  if (request.method !== "GET") return false;

  // Never cache Supabase, Gemini AI, or Vite dev/HMR endpoints
  if (
    url.hostname.includes("supabase.co") ||
    url.hostname.includes("googleapis.com") ||
    url.pathname.startsWith("/@") ||
    url.pathname.startsWith("/src/") ||
    url.pathname.startsWith("/node_modules/")
  ) {
    return false;
  }

  // Let partial byte-range requests pass through natively so <video> streaming/seeking never breaks
  if (request.headers.has("range")) {
    return false;
  }

  const dest = request.destination;
  if (dest === "image" || dest === "video" || dest === "font") {
    return true;
  }

  if (url.hostname === "images.samsung.com") {
    return true;
  }

  return /\.(png|jpe?g|webp|avif|svg|gif|mp4|webm|woff2?)(\?|$)/i.test(
    url.pathname,
  );
}

async function trimCache(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxItems) {
      await Promise.all(
        keys.slice(0, keys.length - maxItems).map((k) => cache.delete(k)),
      );
    }
  } catch {
    // ignore trim errors
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (!isCacheableMediaRequest(request, url)) {
    return;
  }

  // Cache-First strategy for images, videos & fonts
  event.respondWith(
    caches.open(MEDIA_CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) {
        return cached;
      }

      try {
        const networkResponse = await fetch(request);
        if (
          networkResponse &&
          (networkResponse.status === 200 || networkResponse.type === "opaque")
        ) {
          cache.put(request, networkResponse.clone());
          trimCache(MEDIA_CACHE, MAX_MEDIA_ENTRIES);
        }
        return networkResponse;
      } catch (err) {
        return cached || Promise.reject(err);
      }
    }),
  );
});
