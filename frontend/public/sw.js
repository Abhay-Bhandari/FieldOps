const CACHE_NAME = "fieldops-cache-v4";

const APP_SHELL = ["/", "/index.html", "/manifest.json"];

// Install: cache the application shell and production assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await cache.addAll(APP_SHELL);

      const response = await fetch("/vite-manifest.json");

      if (response.ok) {
        const manifest = await response.json();
        const assets = new Set();

        for (const entry of Object.values(manifest)) {
          if (entry.file) {
            assets.add(`/${entry.file}`);
          }

          if (entry.css) {
            entry.css.forEach((file) => assets.add(`/${file}`));
          }
        }

        if (assets.size > 0) {
          await cache.addAll([...assets]);
        }
      }

      await self.skipWaiting();
    })(),
  );
});

// Activate: remove old FieldOps caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();

      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith("fieldops-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );

      await self.clients.claim();
    })(),
  );
});

// Fetch: serve cached assets and support offline navigation
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  // Ignore backend API and external requests
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // Navigation: network first, cached app shell as fallback
      if (request.mode === "navigate") {
        try {
          return await fetch(request);
        } catch {
          return (await cache.match("/index.html")) || (await cache.match("/"));
        }
      }

      // Static assets: cache first
      const cachedResponse =
        (await cache.match(request)) ||
        (await cache.match(url.pathname, { ignoreSearch: true }));

      if (cachedResponse) {
        return cachedResponse;
      }

      try {
        return await fetch(request);
      } catch {
        return new Response("", {
          status: 404,
          statusText: "Resource unavailable offline",
        });
      }
    })(),
  );
});
