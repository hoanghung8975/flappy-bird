const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const zlib = require("node:zlib");

const ROOT_DIR = path.join(__dirname, "..");
const SPRITE_DIR = path.join(ROOT_DIR, "assets", "sprites", "symbiote");

const EXPECTED_SPRITES = [
  { key: "spiderSheet", file: "spider_sheet.png", width: 1152, height: 192, frames: 6 },
  { key: "venomSheet", file: "venom_sheet.png", width: 1152, height: 192, frames: 6 },
  { key: "spiderBullet", file: "spider_bullet.png", width: 128, height: 96 },
  { key: "spiderHeavy", file: "spider_heavy.png", width: 160, height: 160 },
  { key: "venomBullet", file: "venom_bullet.png", width: 160, height: 96 },
  { key: "venomHeavy", file: "venom_heavy.png", width: 192, height: 144 },
  { key: "spiderWebBurst", file: "spider_web_burst.png", width: 192, height: 192 },
  { key: "venomLashBurst", file: "venom_lash_burst.png", width: 192, height: 192 },
  { key: "spiderAura", file: "spider_aura.png", width: 192, height: 192 },
  { key: "venomAura", file: "venom_aura.png", width: 192, height: 192 },
  { key: "spiderDeathMask", file: "spider_death_mask.png", width: 160, height: 160 },
  { key: "venomDeathSplat", file: "venom_death_splat.png", width: 160, height: 160 },
  { key: "spiderFlapSheet", file: "spider_flap_sheet.png", width: 960, height: 160, frames: 5, minCellCov: 0.01 },
  { key: "venomFlapSheet", file: "venom_flap_sheet.png", width: 960, height: 160, frames: 5, minCellCov: 0.01 },
  { key: "spiderSoftPuff", file: "spider_soft_puff.png", width: 96, height: 96 },
  { key: "venomSoftPuff", file: "venom_soft_puff.png", width: 96, height: 96 },
  { key: "spiderWisp", file: "spider_wisp.png", width: 96, height: 48 },
  { key: "venomWisp", file: "venom_wisp.png", width: 96, height: 48 },
  { key: "spiderMote", file: "spider_mote.png", width: 36, height: 36 },
  { key: "venomMote", file: "venom_mote.png", width: 36, height: 36 }
];

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngRgba(filePath) {
  const buf = fs.readFileSync(filePath);
  const sig = buf.subarray(0, 8);
  assert.deepEqual(
    sig,
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    `${path.basename(filePath)} must have valid PNG magic bytes`
  );

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlaceMethod = -1;
  const idatChunks = [];

  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlaceMethod = data[12];
    } else if (type === "IDAT") {
      idatChunks.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }

  assert.equal(bitDepth, 8, `${path.basename(filePath)} must be 8-bit PNG`);
  assert.equal(colorType, 6, `${path.basename(filePath)} must be RGBA (colorType=6)`);
  assert.equal(interlaceMethod, 0, `${path.basename(filePath)} must be non-interlaced PNG`);

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp = 4;
  const stride = width * bpp;
  const pixels = Buffer.alloc(height * stride);

  let inPos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[inPos++];
    const rowStart = y * stride;
    const prevStart = (y - 1) * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[inPos++];
      const left = x >= bpp ? pixels[rowStart + x - bpp] : 0;
      const up = y > 0 ? pixels[prevStart + x] : 0;
      const upLeft = y > 0 && x >= bpp ? pixels[prevStart + x - bpp] : 0;
      let out = val;
      if (filter === 1) out = (val + left) & 0xff;
      else if (filter === 2) out = (val + up) & 0xff;
      else if (filter === 3) out = (val + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) out = (val + paethPredictor(left, up, upLeft)) & 0xff;
      else assert.equal(filter, 0, `Unsupported PNG filter type ${filter}`);
      pixels[rowStart + x] = out;
    }
  }

  return { width, height, byteLength: buf.length, pixels };
}

function createSymbioteSandbox(opts = {}) {
  const noop = () => {};
  const imageInstances = [];
  const stateStack = [];
  const metrics = {
    saveCount: 0,
    restoreCount: 0,
    pathOps: 0,
    bezierOrQuadOps: 0,
    fillRectOps: 0,
    strokeRectOps: 0,
    fillTextCalls: 0,
    shadowBlurSets: [],
    drawImageCalls: []
  };

  const resetMetrics = () => {
    metrics.saveCount = 0;
    metrics.restoreCount = 0;
    metrics.pathOps = 0;
    metrics.bezierOrQuadOps = 0;
    metrics.fillRectOps = 0;
    metrics.strokeRectOps = 0;
    metrics.fillTextCalls = 0;
    metrics.shadowBlurSets = [];
    metrics.drawImageCalls = [];
  };

  const fakeGrad = () => ({ addColorStop: noop });
  const ctxTarget = {
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    font: "12px Arial",
    textAlign: "left",
    textBaseline: "alphabetic",
    lineCap: "butt",
    lineJoin: "miter",
    shadowBlur: 0,
    measureText: (txt) => ({ width: String(txt || "").length * 7 }),
    createLinearGradient: fakeGrad,
    createRadialGradient: fakeGrad,
    createPattern: () => ({})
  };

  const snapshotCtx = () => ({
    globalAlpha: ctxTarget.globalAlpha,
    globalCompositeOperation: ctxTarget.globalCompositeOperation,
    lineCap: ctxTarget.lineCap,
    lineJoin: ctxTarget.lineJoin
  });

  const ctx = new Proxy(ctxTarget, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (typeof prop === "string") {
        return (...args) => {
          if (prop === "save") {
            metrics.saveCount++;
            stateStack.push(snapshotCtx());
          } else if (prop === "restore") {
            metrics.restoreCount++;
            const prev = stateStack.pop();
            if (prev) Object.assign(ctxTarget, prev);
          } else if (["moveTo", "lineTo", "arc", "ellipse", "quadraticCurveTo", "bezierCurveTo"].includes(prop)) {
            metrics.pathOps++;
            if (prop === "quadraticCurveTo" || prop === "bezierCurveTo") metrics.bezierOrQuadOps++;
          } else if (prop === "fillRect") metrics.fillRectOps++;
          else if (prop === "strokeRect") metrics.strokeRectOps++;
          else if (prop === "fillText") metrics.fillTextCalls++;
          else if (prop === "drawImage") {
            const img = args[0];
            const numericArgs = args.slice(1);
            for (const v of numericArgs) {
              assert.ok(typeof v === "number" && Number.isFinite(v), `drawImage arg must be finite number, got ${v}`);
            }
            if (numericArgs.length === 8) {
              const [sx, sy, sw, sh, , , dw, dh] = numericArgs;
              assert.ok(sx >= 0 && sy >= 0, `drawImage source origin must be >= 0 (got ${sx},${sy})`);
              assert.ok(sw > 0 && sh > 0 && dw > 0 && dh > 0, "drawImage dimensions must be positive");
              if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
                assert.ok(sx + sw <= img.naturalWidth, `drawImage sx+sw (${sx + sw}) exceeds naturalWidth (${img.naturalWidth})`);
                assert.ok(sy + sh <= img.naturalHeight, `drawImage sy+sh (${sy + sh}) exceeds naturalHeight (${img.naturalHeight})`);
              }
            } else if (numericArgs.length === 4) {
              const [, , dw, dh] = numericArgs;
              assert.ok(dw > 0 && dh > 0, "drawImage dest dimensions must be positive");
            }
            metrics.drawImageCalls.push({ img, args: numericArgs });
          }
        };
      }
      return noop;
    },
    set(target, prop, value) {
      if (prop === "shadowBlur" && Number(value) > 0) metrics.shadowBlurSets.push(value);
      target[prop] = value;
      return true;
    }
  });

  const canvas = {
    width: 480,
    height: 720,
    style: {},
    getContext: () => ctx,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 480, height: 720 }),
    addEventListener: noop
  };

  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError,
    parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth: 480, innerHeight: 720, devicePixelRatio: 1,
    navigator: { userAgent: "Mozilla/5.0", maxTouchPoints: 0 },
    location: { protocol: "https:", hostname: "localhost" },
    addEventListener: noop,
    document: {
      getElementById: () => canvas,
      querySelector: () => null,
      createElement: () => canvas,
      addEventListener: noop,
      hidden: false,
      body: { style: {}, appendChild: noop },
      documentElement: { style: {} }
    }
  };
  if (opts.mockImage) {
    sandbox.Image = function MockImage() {
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
      this.decoding = "";
      this.src = "";
      imageInstances.push(this);
    };
  }
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  const coreCode = fs.readFileSync(path.join(ROOT_DIR, "roguelike-core.js"), "utf8");
  const gameCode = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8").replace(
    /\n\s*requestAnimationFrame\(gameLoop\);\s*$/,
    `\nwindow.__symTest = {
      SYMBIOTE_SPRITE_URLS,
      SYMBIOTE_SPRITES,
      isSymbioteSpriteReady,
      getSymbioteSprite,
      getReadySymbioteSprite,
      skinForms,
      skins,
      PAINTERLY_VFX_THEMES,
      resolvePainterlyThemeKey,
      resolveProjectileArchetype,
      drawBirdAt,
      drawBird,
      drawSkinBackMotif,
      getBirdBackMotifAlpha,
      drawShowcaseCard,
      spawnPlayerAttack,
      drawPlayerProjectiles,
      spawnHitImpact,
      spawnSkinDeathEffect,
      toggleDualForm,
      triggerSkinFlapSkill,
      drawAfterimages,
      drawParticles,
      clearLists: () => {
        particles.length = 0;
        playerProjectiles.length = 0;
        afterimages.length = 0;
      },
      pushParticle: (p) => particles.push(p),
      pushProjectile: (p) => playerProjectiles.push(p),
      pushAfterimage: (ai) => afterimages.push(ai),
      getState: () => ({ particles, playerProjectiles, afterimages, boss, dualAuraTimer, birdBuffAuraAlpha }),
      setState: (opts = {}) => {
        if (opts.state !== undefined) state = opts.state;
        if (opts.selectedMode !== undefined) selectedMode = opts.selectedMode;
        if (opts.selectedMap !== undefined) selectedMap = opts.selectedMap;
        if (opts.equippedSkin !== undefined) { equippedSkin = opts.equippedSkin; ownedSkins.add(opts.equippedSkin); }
        if (opts.form !== undefined) skinForms.symbioteWeaver = opts.form;
        if (opts.phoenixForm !== undefined) { phoenixForm = opts.phoenixForm; skinForms.immortalPhoenix = opts.phoenixForm; }
        if (opts.worldTime !== undefined) worldTime = opts.worldTime;
        if (opts.flapPulse !== undefined) flapPulse = opts.flapPulse;
        if (opts.transformFlash !== undefined) transformFlash = opts.transformFlash;
        if (opts.dualAuraTimer !== undefined) dualAuraTimer = opts.dualAuraTimer;
        if (opts.birdBuffAuraAlpha !== undefined) birdBuffAuraAlpha = opts.birdBuffAuraAlpha;
        if (opts.bossShield !== undefined) bossShield = opts.bossShield;
        if (opts.heavenShield !== undefined) heavenShield = opts.heavenShield;
      },
      loadMockSprites: () => {
        for (const spec of ${JSON.stringify(EXPECTED_SPRITES)}) {
          SYMBIOTE_SPRITES[spec.key] = {
            __key: spec.key,
            complete: true,
            naturalWidth: spec.width,
            naturalHeight: spec.height
          };
        }
      },
      clearMockSprites: () => {
        for (const k of Object.keys(SYMBIOTE_SPRITES)) delete SYMBIOTE_SPRITES[k];
      }
    };`
  );

  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(gameCode, sandbox, { filename: "game.js" });

  return { api: sandbox.window.__symTest, metrics, resetMetrics, snapshotCtx, imageInstances };
}

test("test_symbiote_png_assets_integrity_margins_and_directory_parity", () => {
  const { api } = createSymbioteSandbox();
  const diskFiles = fs.readdirSync(SPRITE_DIR).filter((f) => f.endsWith(".png")).sort();
  const expectedFiles = EXPECTED_SPRITES.map((s) => s.file).sort();
  assert.deepEqual(diskFiles, expectedFiles, "assets/sprites/symbiote must match EXPECTED_SPRITES with no orphan PNGs");

  const urlFiles = Object.values(api.SYMBIOTE_SPRITE_URLS).map((u) => path.basename(u)).sort();
  assert.deepEqual(urlFiles, expectedFiles, "SYMBIOTE_SPRITE_URLS must match EXPECTED_SPRITES exactly");

  for (const spec of EXPECTED_SPRITES) {
    const filePath = path.join(SPRITE_DIR, spec.file);
    const info = decodePngRgba(filePath);
    assert.equal(info.width, spec.width, `${spec.file} width mismatch`);
    assert.equal(info.height, spec.height, `${spec.file} height mismatch`);
    assert.ok(info.byteLength > 2048 && info.byteLength < 350 * 1024, `${spec.file} size (${info.byteLength}B) out of 2KB..350KB range`);

    const px = info.pixels;
    const alphaAt = (x, y) => px[(y * info.width + x) * 4 + 3];

    // Entire 1px outer border must be transparent (no edge clipping / zero-margin touches)
    for (let x = 0; x < info.width; x++) {
      assert.equal(alphaAt(x, 0), 0, `${spec.file} top edge opaque at x=${x}`);
      assert.equal(alphaAt(x, info.height - 1), 0, `${spec.file} bottom edge opaque at x=${x}`);
    }
    for (let y = 0; y < info.height; y++) {
      assert.equal(alphaAt(0, y), 0, `${spec.file} left edge opaque at y=${y}`);
      assert.equal(alphaAt(info.width - 1, y), 0, `${spec.file} right edge opaque at y=${y}`);
    }

    // Per-cell coverage for multi-frame sprite sheets, plus zero chroma-green leak
    if (spec.frames) {
      const fw = Math.floor(info.width / spec.frames);
      const minCov = spec.minCellCov || 0.05;
      for (let f = 0; f < spec.frames; f++) {
        let cellOpaque = 0;
        for (let y = 0; y < info.height; y++) {
          for (let x = f * fw; x < (f + 1) * fw; x++) {
            const idx = (y * info.width + x) * 4;
            if (px[idx + 3] > 20) cellOpaque++;
          }
        }
        const cov = cellOpaque / (fw * info.height);
        assert.ok(cov > minCov, `${spec.file} frame ${f} opaque coverage (${(cov * 100).toFixed(1)}%) must exceed ${(minCov * 100).toFixed(1)}%`);
      }
    }

    let opaquePixels = 0;
    let greenLeaks = 0;
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i], g = px[i + 1], b = px[i + 2], a = px[i + 3];
      if (a > 20) {
        opaquePixels++;
        if (g >= 150 && g - Math.max(r, b) >= 60) greenLeaks++;
      }
    }
    assert.ok(opaquePixels / (info.width * info.height) > 0.02, `${spec.file} opaque coverage must exceed 2%`);
    assert.equal(greenLeaks, 0, `${spec.file} must have zero chroma-green leak pixels (found ${greenLeaks})`);
  }
});

test("test_symbiote_sw_precaches_all_20_sprites_v9", () => {
  const sw = fs.readFileSync(path.join(ROOT_DIR, "sw.js"), "utf8");
  const match = sw.match(/CACHE_NAME\s*=\s*"flappy-bird-pwa-v(\d+)"/);
  assert.ok(match && Number(match[1]) >= 9, "sw.js CACHE_NAME must be v9 or newer");
  for (const spec of EXPECTED_SPRITES) {
    const url = `./assets/sprites/symbiote/${spec.file}`;
    assert.ok(sw.includes(`"${url}"`), `sw.js CORE_ASSETS must include ${url}`);
  }
});

test("test_symbiote_lazy_image_loader_and_invalid_dimensions_fallback", () => {
  const { api, metrics, resetMetrics, imageInstances } = createSymbioteSandbox({ mockImage: true });
  assert.equal(Object.keys(api.SYMBIOTE_SPRITE_URLS).length, 20);
  assert.equal(api.getSymbioteSprite("missingKey"), null);
  assert.equal(api.getReadySymbioteSprite("missingKey"), null);

  // Lazy Image creation + cache reuse
  const img1 = api.getSymbioteSprite("spiderSheet");
  const img2 = api.getSymbioteSprite("spiderSheet");
  assert.equal(img1, img2, "getSymbioteSprite must cache and reuse Image instance");
  assert.equal(imageInstances.length, 1);
  assert.equal(img1.decoding, "async");
  assert.equal(img1.src, api.SYMBIOTE_SPRITE_URLS.spiderSheet);
  assert.equal(api.getReadySymbioteSprite("spiderSheet"), null, "incomplete Image must not be ready");

  // complete=true with naturalWidth=0 must fall back cleanly
  img1.complete = true;
  img1.naturalWidth = 0;
  img1.naturalHeight = 192;
  assert.equal(api.getReadySymbioteSprite("spiderSheet"), null);

  // naturalWidth=2 (< 3) must fall back to procedural curves instead of slicing out of bounds
  img1.naturalWidth = 2;
  api.setState({ state: "playing", selectedMode: "classic", equippedSkin: "symbioteWeaver", form: "spider", worldTime: 18, flapPulse: 0.4 });
  resetMetrics();
  api.drawBirdAt(150, 260, 1.0, 0, "symbioteWeaver");
  assert.equal(metrics.drawImageCalls.filter((c) => c.img === img1).length, 0, "naturalWidth < 3 must not drawImage slice");
  assert.ok(metrics.bezierOrQuadOps >= 10, "naturalWidth < 3 must fall back to procedural curves");
  assert.equal(metrics.saveCount, metrics.restoreCount);
});

test("test_symbiote_bird_sheets_loaded_and_fallback_with_state_isolation", () => {
  const { api, metrics, resetMetrics, snapshotCtx } = createSymbioteSandbox();

  // Unloaded fallback path preserves procedural curves and zero fillRect
  api.clearMockSprites();
  for (const form of ["spider", "venom"]) {
    api.setState({ state: "playing", selectedMode: "classic", equippedSkin: "symbioteWeaver", form, worldTime: 24, flapPulse: 0.4 });
    const before = snapshotCtx();
    resetMetrics();
    api.drawBirdAt(150, 260, 1.0, 0, "symbioteWeaver");
    assert.ok(metrics.bezierOrQuadOps >= 10, `Unloaded fallback for '${form}' must draw sculpted curves`);
    assert.equal(metrics.fillRectOps, 0);
    assert.equal(metrics.saveCount, metrics.restoreCount);
    assert.deepEqual(snapshotCtx(), before, `drawBirdAt('${form}') fallback must not leak canvas state`);
    assert.equal(metrics.shadowBlurSets.length, 0);
  }

  // Loaded sprite sheet path slices exact 192x192 cells across 6-frame sheet
  api.loadMockSprites();
  for (const form of ["spider", "venom"]) {
    const seenFrames = new Set();
    for (const [wt, fp] of [[0, 0.0], [10, 0.0], [14, 0.25], [16, 0.65], [18, 0.90]]) {
      api.setState({ state: "playing", selectedMode: "classic", equippedSkin: "symbioteWeaver", form, worldTime: wt, flapPulse: fp });
      const before = snapshotCtx();
      resetMetrics();
      api.drawBirdAt(150, 260, 1.0, 0, "symbioteWeaver");
      const sheetKey = form === "venom" ? "venomSheet" : "spiderSheet";
      const sheetCalls = metrics.drawImageCalls.filter((c) => c.img && c.img.__key === sheetKey);
      assert.equal(sheetCalls.length, 1, `Loaded '${form}' must blit 1 frame from ${sheetKey}`);
      const [sx, sy, sw, sh] = sheetCalls[0].args;
      assert.ok([0, 192, 384, 576, 768, 960].includes(sx), `Unexpected sheet sx=${sx}`);
      assert.equal(sy, 0);
      assert.equal(sw, 192);
      assert.equal(sh, 192);
      seenFrames.add(sx);
      assert.equal(metrics.fillRectOps, 0);
      assert.equal(metrics.saveCount, metrics.restoreCount);
      assert.deepEqual(snapshotCtx(), before, `drawBirdAt('${form}') sprite must not leak canvas state`);
      assert.equal(metrics.shadowBlurSets.length, 0);
    }
    assert.ok(seenFrames.size >= 2, `Loaded '${form}' sheet must animate across multiple frames (saw ${[...seenFrames]})`);
  }
});

test("test_symbiote_back_motif_lod_and_showcase_card", () => {
  const { api, metrics, resetMetrics, snapshotCtx } = createSymbioteSandbox();

  for (const loaded of [false, true]) {
    if (loaded) api.loadMockSprites();
    else api.clearMockSprites();

    for (const form of ["spider", "venom"]) {
      api.setState({ state: "shop", equippedSkin: "symbioteWeaver", form, worldTime: 18 });

      // Shop thumbnail LOD cull
      resetMetrics();
      api.drawSkinBackMotif("symbioteWeaver", 0.68);
      assert.equal(metrics.pathOps, 0, "Back motif must cull at bScale=0.68");
      assert.equal(metrics.drawImageCalls.length, 0, "Back motif sprite must cull at bScale=0.68");

      // Normal scale render
      const before = snapshotCtx();
      resetMetrics();
      api.drawSkinBackMotif("symbioteWeaver", 1.0);
      if (loaded) {
        const expected = form === "venom" ? "venomAura" : "spiderAura";
        assert.ok(metrics.drawImageCalls.some((c) => c.img.__key === expected), `Expected ${expected} drawImage`);
      } else {
        assert.ok(metrics.pathOps >= 8, `Fallback motif '${form}' must emit >= 8 pathOps (got ${metrics.pathOps})`);
      }
      assert.equal(metrics.fillRectOps, 0);
      assert.equal(metrics.saveCount, metrics.restoreCount);
      assert.deepEqual(snapshotCtx(), before, "drawSkinBackMotif must not leak canvas state");
      assert.equal(metrics.shadowBlurSets.length, 0);

      // Showcase card emits both aura and sheet sprites when loaded
      resetMetrics();
      assert.doesNotThrow(() => api.drawShowcaseCard("symbioteWeaver", false));
      if (loaded) {
        const expectedAura = form === "venom" ? "venomAura" : "spiderAura";
        const expectedSheet = form === "venom" ? "venomSheet" : "spiderSheet";
        assert.ok(metrics.drawImageCalls.some((c) => c.img.__key === expectedAura), `Showcase card must draw ${expectedAura}`);
        assert.ok(metrics.drawImageCalls.some((c) => c.img.__key === expectedSheet), `Showcase card must draw ${expectedSheet}`);
      }
      assert.equal(metrics.saveCount, metrics.restoreCount);
      assert.equal(metrics.shadowBlurSets.length, 0);
    }
  }
});

test("test_symbiote_projectiles_bursts_and_death_props_loaded_and_fallback", () => {
  const { api, metrics, resetMetrics, snapshotCtx } = createSymbioteSandbox();

  for (const loaded of [false, true]) {
    if (loaded) api.loadMockSprites();
    else api.clearMockSprites();

    // Boss Raid projectiles (light, companion, heavy) for both forms
    for (const form of ["spider", "venom"]) {
      for (const isHeavy of [false, true]) {
        api.setState({ state: "playing", selectedMode: "bossRaid", equippedSkin: "symbioteWeaver", form, worldTime: 22 });
        api.clearLists();
        api.spawnPlayerAttack(isHeavy);
        const projs = api.getState().playerProjectiles;
        assert.ok(projs.length >= 1);
        const before = snapshotCtx();
        resetMetrics();
        api.drawPlayerProjectiles();
        if (loaded) {
          const expectedKey = form === "venom"
            ? (isHeavy ? "venomHeavy" : "venomBullet")
            : (isHeavy ? "spiderHeavy" : "spiderBullet");
          const matchingCalls = metrics.drawImageCalls.filter((c) => c.img.__key === expectedKey);
          assert.ok(matchingCalls.length >= 1, `Expected ${expectedKey} sprite call`);
          if (form === "venom" && !isHeavy) {
            assert.equal(
              matchingCalls.length,
              projs.length,
              `Every Venom light/companion projectile (${projs.length}) must render venomBullet sprite`
            );
          }
        }
        assert.equal(metrics.fillRectOps, 0);
        assert.equal(metrics.strokeRectOps, 0);
        assert.equal(metrics.fillTextCalls, 0);
        assert.equal(metrics.saveCount, metrics.restoreCount);
        assert.deepEqual(snapshotCtx(), before, "drawPlayerProjectiles must not leak canvas state");
        assert.equal(metrics.shadowBlurSets.length, 0);
      }
    }

    // Diagonal / vertical projectile rotation safety (vy !== 0 and vx === 0)
    if (loaded) {
      api.clearLists();
      api.pushProjectile({ x: 200, y: 200, vx: 0, vy: -8, size: 12, style: "spiderWeb", isHeavy: false, age: 3 });
      api.pushProjectile({ x: 240, y: 200, vx: 6, vy: 5, size: 24, style: "heavyVenomTendril", isHeavy: true, age: 4 });
      resetMetrics();
      assert.doesNotThrow(() => api.drawPlayerProjectiles());
      assert.ok(metrics.drawImageCalls.some((c) => c.img.__key === "spiderBullet"));
      assert.ok(metrics.drawImageCalls.some((c) => c.img.__key === "venomHeavy"));
      assert.equal(metrics.saveCount, metrics.restoreCount);
    }

    // Burst particles & death props
    const particleCases = [
      { p: { x: 140, y: 240, life: 16, maxLife: 28, size: 1.2, kind: "webBurst", color: "#fff" }, key: "spiderWebBurst" },
      { p: { x: 140, y: 240, life: 16, maxLife: 28, size: 1.2, kind: "symbioteLash", color: "#7e22ce" }, key: "venomLashBurst" },
      { p: { x: 140, y: 240, life: 24, maxLife: 36, size: 1.0, rot: 0.2, kind: "prop", subKind: "spiderMaskShard", color: "#ef4444" }, key: "spiderDeathMask" },
      { p: { x: 140, y: 240, life: 24, maxLife: 36, size: 1.0, rot: -0.2, kind: "prop", subKind: "venomSplatter", color: "#a855f7" }, key: "venomDeathSplat" }
    ];
    for (const tc of particleCases) {
      api.clearLists();
      api.pushParticle(tc.p);
      const before = snapshotCtx();
      resetMetrics();
      api.drawParticles();
      if (loaded) {
        assert.ok(metrics.drawImageCalls.some((c) => c.img.__key === tc.key), `Expected ${tc.key} sprite drawImage`);
      } else {
        assert.ok(metrics.pathOps >= 5, `Fallback for ${tc.key} must draw >= 5 pathOps (got ${metrics.pathOps})`);
      }
      assert.equal(metrics.fillRectOps, 0);
      assert.equal(metrics.strokeRectOps, 0);
      assert.equal(metrics.saveCount, metrics.restoreCount);
      assert.deepEqual(snapshotCtx(), before, `drawParticles(${tc.key}) must not leak canvas state`);
      assert.equal(metrics.shadowBlurSets.length, 0);
    }
  }
});

test("test_symbiote_vfx_triggers_and_afterimages_all_causes", () => {
  const { api, metrics, resetMetrics, snapshotCtx } = createSymbioteSandbox();
  api.loadMockSprites();

  for (const form of ["spider", "venom"]) {
    // Death effects emit custom prop across all 3 causes
    for (const cause of ["impact", "bossLaser", "bossBullet"]) {
      api.setState({ state: "playing", selectedMode: cause === "impact" ? "classic" : "bossRaid", equippedSkin: "symbioteWeaver", form });
      api.clearLists();
      api.spawnSkinDeathEffect("symbioteWeaver", cause);
      const pts = api.getState().particles;
      const expectedProp = form === "venom" ? "venomSplatter" : "spiderMaskShard";
      assert.ok(pts.some((p) => p.kind === "prop" && p.subKind === expectedProp), `Expected ${expectedProp} on ${cause}`);
      if (cause === "bossLaser") {
        assert.ok(pts.some((p) => p.kind === "vaporStreak"));
      }
      resetMetrics();
      assert.doesNotThrow(() => api.drawParticles());
      assert.equal(metrics.saveCount, metrics.restoreCount);
      assert.equal(metrics.shadowBlurSets.length, 0);
    }

    // Flap skill VFX (5-frame painterly cross-fade flipbook + soft micro-particles, ZERO shockwave circles)
    api.setState({ state: "playing", selectedMode: "bossRaid", equippedSkin: "symbioteWeaver", form });
    api.clearLists();
    api.triggerSkinFlapSkill();
    const flapPts = api.getState().particles;
    assert.ok(flapPts.some((p) => p.kind === "symbioteFlapFlipbook" && p.form === form), `${form} flap must emit symbioteFlapFlipbook`);
    assert.ok(!flapPts.some((p) => p.kind === "shockwave"), `${form} flap must NOT emit generic shockwave circles`);
    resetMetrics();
    assert.doesNotThrow(() => api.drawParticles());
    assert.ok(
      metrics.drawImageCalls.some((c) => c.img.__key === (form === "venom" ? "venomFlapSheet" : "spiderFlapSheet")),
      `drawParticles must render ${form} 5-frame flap flipbook sprite`
    );
    assert.equal(metrics.saveCount, metrics.restoreCount);
    assert.equal(metrics.shadowBlurSets.length, 0);

    // Transform toggle flips form, triggers 1.2s dualAuraTimer, and emits painterly flipbook burst (zero shockwaves)
    api.clearLists();
    api.toggleDualForm("symbioteWeaver");
    const flipped = api.skinForms.symbioteWeaver;
    assert.equal(flipped, form === "venom" ? "spider" : "venom");
    assert.equal(api.getState().dualAuraTimer, 72, "toggleDualForm must activate ~1.2s (72 frame) aura timer");
    const tfPts = api.getState().particles;
    assert.ok(
      tfPts.some((p) => p.kind === "symbioteFlapFlipbook" && p.form === flipped),
      `toggleDualForm to '${flipped}' must emit matching painterly flipbook burst`
    );
    assert.ok(!tfPts.some((p) => p.kind === "shockwave"), "symbioteWeaver transform must NOT emit generic shockwave circles");

    // Explicitly restore form before verifying spawnPlayerAttack + spawnHitImpact for `form`
    api.setState({ form });
    api.clearLists();
    api.spawnPlayerAttack(true);
    const heavy = api.getState().playerProjectiles.find((p) => p.isHeavy);
    const targetBoss = api.getState().boss || { x: 360, y: 260, radius: 40 };
    api.spawnHitImpact(heavy, targetBoss);
    const hitPts = api.getState().particles;
    assert.ok(
      hitPts.some((p) => p.kind === (form === "venom" ? "symbioteLash" : "webBurst")),
      `Heavy hit impact for '${form}' must emit matching burst`
    );
    resetMetrics();
    assert.doesNotThrow(() => api.drawParticles());
    assert.equal(metrics.saveCount, metrics.restoreCount);
    assert.equal(metrics.shadowBlurSets.length, 0);

    // 2-tone Spider-Verse comic afterimages (zero fillRect, balanced state)
    api.clearLists();
    api.pushAfterimage({ x: 140, y: 240, rotation: 0.1, life: 12, maxLife: 16, color: "#ef4444", skinId: "symbioteWeaver", formKey: form });
    const before = snapshotCtx();
    resetMetrics();
    assert.doesNotThrow(() => api.drawAfterimages());
    assert.equal(metrics.fillRectOps, 0, "drawAfterimages must emit zero fillRectOps");
    assert.equal(metrics.saveCount, metrics.restoreCount);
    assert.deepEqual(snapshotCtx(), before, "drawAfterimages must not leak canvas state");
    assert.ok(metrics.pathOps + metrics.drawImageCalls.length >= 2);
    assert.equal(metrics.shadowBlurSets.length, 0);
  }
});

test("test_conditional_back_aura_all_dual_form_skins", () => {
  const { api, metrics, resetMetrics } = createSymbioteSandbox();
  api.loadMockSprites();

  const dualSkins = [
    "symbioteWeaver", "cyberPrime", "kitsuneSpirit", "celestialFallen",
    "twinDragon", "shinobiShogun", "anubisHorus"
  ];

  for (const skinId of dualSkins) {
    // 1. Normal flight: back aura MUST be OFF (0)
    api.setState({
      state: "playing",
      selectedMode: "classic",
      selectedMap: "default",
      equippedSkin: skinId,
      dualAuraTimer: 0,
      birdBuffAuraAlpha: 0,
      bossShield: false,
      heavenShield: false
    });
    assert.equal(api.getBirdBackMotifAlpha(skinId), 0, `${skinId} aura must be OFF during normal flight`);
    if (skinId === "symbioteWeaver") {
      resetMetrics();
      api.drawBird();
      assert.ok(
        !metrics.drawImageCalls.some((c) => c.img.__key === "spiderAura" || c.img.__key === "venomAura"),
        "symbioteWeaver must NOT draw aura sprite during normal flight"
      );
    }

    // 2. After dual-form switch: aura turns ON for ~1.2s
    api.toggleDualForm(skinId);
    assert.ok(api.getBirdBackMotifAlpha(skinId) > 0.7, `${skinId} aura must flare ON after toggleDualForm`);
    if (skinId === "symbioteWeaver") {
      resetMetrics();
      api.drawBird();
      assert.ok(
        metrics.drawImageCalls.some((c) => c.img.__key === "spiderAura" || c.img.__key === "venomAura"),
        "symbioteWeaver must draw aura sprite during 1.2s transform window"
      );
    }

    // 3. Shield/buff active (after transform timer ends): soft translucent aura
    api.setState({ dualAuraTimer: 0, birdBuffAuraAlpha: 0, bossShield: true });
    const buffAlpha = api.getBirdBackMotifAlpha(skinId);
    assert.ok(buffAlpha >= 0.35 && buffAlpha <= 0.50, `${skinId} shield/buff aura must be soft translucent (got ${buffAlpha})`);
  }
});

test("test_all_supreme_plus_skins_use_painterly_flipbook_flap_vfx", () => {
  const { api, metrics, resetMetrics, snapshotCtx } = createSymbioteSandbox();
  api.loadMockSprites();

  const supremePlusIds = Object.keys(api.skins).filter((id) => (api.skins[id]?.tier || 0) >= 7);
  assert.ok(supremePlusIds.length >= 28, `Expected >= 28 Tier 7-9 skins, got ${supremePlusIds.length}`);

  const distinctStyles = new Set(Object.values(api.PAINTERLY_VFX_THEMES).map((t) => t.style));
  for (const expectedStyle of ["wingPlume", "voidTendril", "solarFlare", "katanaCross", "tidalSpiral", "frostBloom", "stormArc", "cosmicRibbon"]) {
    assert.ok(distinctStyles.has(expectedStyle), `PAINTERLY_VFX_THEMES must include distinct silhouette style '${expectedStyle}'`);
  }

  const bannedGeometricFlapKinds = new Set(["shockwave", "pixelShockwave", "timeRing", "implosion"]);
  const multiFormMap = {
    immortalPhoenix: ["solar", "azure"],
    symbioteWeaver: ["spider", "venom"],
    bladeSovereign: ["divine", "abyssal"],
    pixelOverlord: ["8bit", "16bit", "neon", "glitch"],
    cyberPrime: ["prime", "nemesis"],
    kitsuneSpirit: ["celestial", "crimson"],
    celestialFallen: ["angel", "demon"],
    twinDragon: ["jade", "obsidian"],
    shinobiShogun: ["shinobi", "oni"],
    anubisHorus: ["horus", "anubis"]
  };

  for (const id of supremePlusIds) {
    const forms = multiFormMap[id] || [null];
    for (const form of forms) {
      api.setState({ state: "playing", selectedMode: "classic", equippedSkin: id });
      if (form) {
        if (id === "immortalPhoenix") api.setState({ phoenixForm: form });
        else api.skinForms[id] = form;
      }
      if (id !== "symbioteWeaver") {
        const themeKey = api.resolvePainterlyThemeKey(id);
        assert.ok(api.PAINTERLY_VFX_THEMES[themeKey], `${id} (${form || "base"}) must resolve to an explicit PAINTERLY_VFX_THEMES entry`);
      }

      // Trigger 3 consecutive flaps to exercise all 3 organic painterly styles
      for (let tap = 0; tap < 3; tap++) {
        api.clearLists();
        api.triggerSkinFlapSkill();
        const pts = api.getState().particles;
        const expectedFlipKind = id === "symbioteWeaver" ? "symbioteFlapFlipbook" : "painterlyFlipbook";
        assert.ok(
          pts.some((p) => p.kind === expectedFlipKind),
          `${id} (${form || "base"}) tap #${tap} must emit ${expectedFlipKind}`
        );
        for (const p of pts) {
          assert.ok(
            !bannedGeometricFlapKinds.has(p.kind),
            `${id} (${form || "base"}) flap must NOT emit plastic geometric kind '${p.kind}'`
          );
        }

        const before = snapshotCtx();
        resetMetrics();
        assert.doesNotThrow(() => api.drawParticles());
        if (id !== "kitsuneSpirit") {
          assert.equal(metrics.fillRectOps, 0, `${id} painterly flap must emit 0 fillRectOps`);
          assert.equal(metrics.strokeRectOps, 0, `${id} painterly flap must emit 0 strokeRectOps`);
        }
        assert.equal(metrics.saveCount, metrics.restoreCount, `${id} painterly flap save/restore mismatch`);
        assert.deepEqual(snapshotCtx(), before, `${id} painterly flap must not leak canvas state`);
        assert.equal(metrics.shadowBlurSets.length, 0, `${id} painterly flap must not set shadowBlur`);
      }
    }
  }
});

test("test_all_44_skins_have_distinct_painterly_light_and_heavy_bullets", () => {
  const { api, metrics, resetMetrics, snapshotCtx } = createSymbioteSandbox();
  api.loadMockSprites();

  const allIds = Object.keys(api.skins);
  assert.equal(allIds.length, 44, "Expected all 44 skins");

  const multiFormMap = {
    immortalPhoenix: ["solar", "azure"],
    symbioteWeaver: ["spider", "venom"],
    bladeSovereign: ["divine", "abyssal"],
    pixelOverlord: ["8bit", "16bit", "neon", "glitch"],
    cyberPrime: ["prime", "nemesis"],
    kitsuneSpirit: ["celestial", "crimson"],
    celestialFallen: ["angel", "demon"],
    twinDragon: ["jade", "obsidian"],
    shinobiShogun: ["shinobi", "oni"],
    anubisHorus: ["horus", "anubis"]
  };

  const seenArchetypes = new Set();
  for (const id of allIds) {
    const forms = multiFormMap[id] || [null];
    for (const form of forms) {
      for (const isHeavy of [false, true]) {
        api.setState({ state: "playing", selectedMode: "bossRaid", equippedSkin: id });
        if (form) {
          if (id === "immortalPhoenix") api.setState({ phoenixForm: form });
          else api.skinForms[id] = form;
        }
        api.clearLists();
        api.spawnPlayerAttack(isHeavy);
        const projs = api.getState().playerProjectiles;
        assert.ok(projs.length >= 1, `${id} (${form || "base"}) heavy=${isHeavy} must spawn projectile`);
        const mainProj = projs.find((p) => !p.isCompanion) || projs[0];
        const arch = api.resolveProjectileArchetype(mainProj.style);
        if (id === "symbioteWeaver") {
          assert.equal(arch, null, "symbioteWeaver must keep using its 4 dedicated PNG weapon sprites");
        } else {
          assert.ok(typeof arch === "string" && arch.length > 0, `${id} (${form || "base"}) must map to a painterly weapon archetype`);
          seenArchetypes.add(arch);
        }

        const before = snapshotCtx();
        resetMetrics();
        assert.doesNotThrow(() => api.drawPlayerProjectiles());
        assert.equal(metrics.saveCount, metrics.restoreCount, `${id} projectile save/restore mismatch`);
        assert.deepEqual(snapshotCtx(), before, `${id} projectile must not leak canvas state`);
        assert.equal(metrics.shadowBlurSets.length, 0, `${id} projectile must not set shadowBlur`);
      }
    }
  }

  const expectedArchetypes = [
    "featherPlume", "aquaTrident", "leafShuriken", "flameMeteor",
    "frostLance", "spiritWisp", "plasmaCannon", "cosmicComet",
    "prismOrb", "royalSpear", "dragonFang", "stormBolt",
    "reaperCrescent", "katanaSlash", "voidVortex", "pixelPrism"
  ];
  for (const arch of expectedArchetypes) {
    assert.ok(seenArchetypes.has(arch), `Expected painterly bullet archetype '${arch}' to be exercised by at least one skin`);
  }
});
