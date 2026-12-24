const CACHE_NAME = "flappy-bird-pwa-v9";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./roguelike-core.js",
  "./game.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./assets/maps/default.jpg",
  "./assets/maps/hell.jpg",
  "./assets/maps/heaven.jpg",
  "./assets/maps/abyssalSea.jpg",
  "./assets/maps/spaceStation.jpg",
  "./assets/maps/cyberCity.jpg",
  "./assets/maps/mysticForest.jpg",
  "./assets/maps/clockworkRealm.jpg",
  "./assets/maps/metroStreet.jpg",
  "./assets/sprites/symbiote/spider_sheet.png",
  "./assets/sprites/symbiote/venom_sheet.png",
  "./assets/sprites/symbiote/spider_bullet.png",
  "./assets/sprites/symbiote/spider_heavy.png",
  "./assets/sprites/symbiote/venom_bullet.png",
  "./assets/sprites/symbiote/venom_heavy.png",
  "./assets/sprites/symbiote/spider_web_burst.png",
  "./assets/sprites/symbiote/venom_lash_burst.png",
  "./assets/sprites/symbiote/spider_aura.png",
  "./assets/sprites/symbiote/venom_aura.png",
  "./assets/sprites/symbiote/spider_death_mask.png",
  "./assets/sprites/symbiote/venom_death_splat.png",
  "./assets/sprites/symbiote/spider_flap_sheet.png",
  "./assets/sprites/symbiote/venom_flap_sheet.png",
  "./assets/sprites/symbiote/spider_soft_puff.png",
  "./assets/sprites/symbiote/venom_soft_puff.png",
  "./assets/sprites/symbiote/spider_wisp.png",
  "./assets/sprites/symbiote/venom_wisp.png",
  "./assets/sprites/symbiote/spider_mote.png",
  "./assets/sprites/symbiote/venom_mote.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(CORE_ASSETS.map((url) => new Request(url, { cache: "no-cache" })))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // Network-First + no-cache: luôn xác thực lại với server (tránh max-age 10 phút của GitHub Pages), fallback cache khi mất mạng
  event.respondWith(
    fetch(event.request, { cache: "no-cache" })
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === "navigate") {
            return caches.match("./index.html");
          }
          return Response.error();
        })
      )
  );
});
