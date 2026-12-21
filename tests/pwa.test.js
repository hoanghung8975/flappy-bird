const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT_DIR = path.join(__dirname, "..");

function readPngHeader(filePath) {
  const buf = fs.readFileSync(filePath);
  const magic = buf.subarray(0, 8);
  assert.deepEqual(
    magic,
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    `${path.basename(filePath)} must have valid PNG magic bytes`
  );
  assert.equal(buf.subarray(12, 16).toString("ascii"), "IHDR", "First PNG chunk must be IHDR");
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    byteLength: buf.length
  };
}

test("test_pwa_manifest_and_icons", () => {
  const manifestPath = path.join(ROOT_DIR, "manifest.json");
  assert.ok(fs.existsSync(manifestPath), "manifest.json must exist");

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.ok(typeof manifest.name === "string" && manifest.name.length > 0, "manifest.name must be non-empty");
  assert.ok(typeof manifest.theme_color === "string" && manifest.theme_color.startsWith("#"), "manifest.theme_color must be hex");
  assert.ok(typeof manifest.background_color === "string" && manifest.background_color.startsWith("#"), "manifest.background_color must be hex");

  assert.ok(Array.isArray(manifest.icons), "manifest.icons must be an array");
  for (const size of [192, 512]) {
    const entry = manifest.icons.find((ic) => ic.sizes === `${size}x${size}`);
    assert.ok(entry, `manifest.icons must declare ${size}x${size}`);
    assert.equal(entry.type, "image/png");
    const iconFile = path.join(ROOT_DIR, entry.src.replace(/^\.\//, ""));
    assert.ok(fs.existsSync(iconFile), `Icon file ${entry.src} must exist`);
    const info = readPngHeader(iconFile);
    assert.equal(info.width, size);
    assert.equal(info.height, size);
    assert.ok(info.byteLength > 200, `Icon ${entry.src} must be non-trivial PNG`);
  }
});

test("test_pwa_service_worker_network_first", () => {
  const swPath = path.join(ROOT_DIR, "sw.js");
  assert.ok(fs.existsSync(swPath), "sw.js must exist");
  const sw = fs.readFileSync(swPath, "utf8");

  for (const asset of [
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
    "./assets/maps/metroStreet.jpg"
  ]) {
    assert.ok(sw.includes(`"${asset}"`), `sw.js CORE_ASSETS must include ${asset}`);
  }

  assert.ok(sw.includes("self.skipWaiting()"), "sw.js install must call self.skipWaiting()");
  assert.ok(sw.includes("self.clients.claim()"), "sw.js activate must call self.clients.claim()");
  assert.ok(sw.includes("caches.delete("), "sw.js activate must clean up old caches");
  assert.ok(sw.includes("fetch(event.request, { cache: \"no-cache\" })"), "sw.js must revalidate network fetch with no-cache");
  assert.ok(sw.includes("cache: \"no-cache\""), "sw.js install must pre-cache with no-cache");
  assert.ok(sw.includes("cache.put("), "sw.js must update cache with fresh network response");
  assert.ok(sw.includes("caches.match("), "sw.js must fall back to cache when offline");
});

test("test_pwa_index_html_meta_and_registration", () => {
  const html = fs.readFileSync(path.join(ROOT_DIR, "index.html"), "utf8");

  assert.ok(html.includes("viewport-fit=cover"), "index.html viewport must include viewport-fit=cover");
  assert.ok(html.includes('rel="manifest" href="manifest.json"'), "index.html must link manifest.json");
  assert.ok(html.includes('name="theme-color"'), "index.html must include theme-color");
  assert.ok(html.includes('name="apple-mobile-web-app-capable" content="yes"'), "index.html must enable iOS standalone mode");
  assert.ok(html.includes('name="apple-mobile-web-app-status-bar-style"'), "index.html must set iOS status bar style");
  assert.ok(html.includes('rel="apple-touch-icon"'), "index.html must include apple-touch-icon");
  assert.ok(html.includes('"serviceWorker" in navigator'), "index.html must check navigator.serviceWorker safely");
  assert.ok(html.includes('location.protocol === "https:"'), "index.html must skip SW registration on file://");
  assert.ok(html.includes('register("./sw.js"'), "index.html must register ./sw.js");
  assert.ok(html.includes('updateViaCache: "none"'), "index.html must register SW with updateViaCache: none");
  assert.ok(html.includes("controllerchange"), "index.html must listen for controllerchange to reload into updated SW");
});
