// PRISM-ACCESS 1.10.0. Newest page first; the saved copy opens when there is no Wi-Fi.
const CACHE_NAME = "prism-access-v1.10.0-handbook";
const PAGE = "./index.html";
const FILES = [
  "./",
  PAGE,
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./PRISM_ACCESS_Laminated_Kit_5x7.html",
  "./PRISM_ACCESS_Large_Print_App_Screens.html",
  "./PRISM_ACCESS_Reviewer_Handbook.html"
];

self.addEventListener("install", event => {
  // All files must be saved, or the old copy stays in charge.
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES.map(url => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("prism-access-") && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fromNetwork(request, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("slow network")), ms);
    fetch(request).then(response => {
      clearTimeout(timer);
      if (!response.ok) { reject(new Error("bad answer")); return; }
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(() => {});
      resolve(response);
    }, error => { clearTimeout(timer); reject(error); });
  });
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fromNetwork(request, 4000).catch(() =>
      caches.match(request, { ignoreSearch: true }).then(saved =>
        saved || (request.mode === "navigate" ? caches.match(PAGE) : Response.error())))
  );
});
