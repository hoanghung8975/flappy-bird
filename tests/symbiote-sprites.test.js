const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const zlib = require("node:zlib");

const ROOT_DIR = path.join(__dirname, "..");
const SPRITE_DIR = path.join(ROOT_DIR, "assets", "sprites", "symbiote");

const EXPECTED_SPRITES = [
  { key: "spiderSheet", file: "spider_sheet.png", width: 576, height: 192 },
  { key: "venomSheet", file: "venom_sheet.png", width: 576, height: 192 },
  { key: "spiderBullet", file: "spider_bullet.png", width: 128, height: 96 },
  { key: "spiderHeavy", file: "spider_heavy.png", width: 160, height: 160 },
  { key: "venomBullet", file: "venom_bullet.png", width: 160, height: 96 },
  { key: "venomHeavy", file: "venom_heavy.png", width: 192, height: 144 },
  { key: "spiderWebBurst", file: "spider_web_burst.png", width: 192, height: 192 },
  { key: "venomLashBurst", file: "venom_lash_burst.png", width: 192, height: 192 },
  { key: "spiderAura", file: "spider_aura.png", width: 192, height: 192 },
  { key: "venomAura", file: "venom_aura.png", width: 192, height: 192 },
  { key: "spiderDeathMask", file: "spider_death_mask.png", width: 160, height: 160 },
  { key: "venomDeathSplat", file: "venom_death_splat.png", width: 160, height: 160 }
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
    } else if (type === "IDAT") {
      idatChunks.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }

  assert.equal(bitDepth, 8, `${path.basename(filePath)} must be 8-bit PNG`);
  assert.equal(colorType, 6, `${path.basename(filePath)} must be RGBA (colorType=6)`);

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

function createSymbioteSandbox() {
  const noop = () => {};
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

  const ctx = new Proxy(ctxTarget, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (typeof prop === "string") {
        return (...args) => {
          if (prop === "save") metrics.saveCount++;
          else if (prop === "restore") metrics.restoreCount++;
          else if (["moveTo", "lineTo", "arc", "ellipse", "quadraticCurveTo", "bezierCurveTo"].includes(prop)) {
            metrics.pathOps++;
            if (prop === "quadraticCurveTo" || prop === "bezierCurveTo") metrics.bezierOrQuadOps++;
          } else if (prop === "fillRect") metrics.fillRectOps++;
          else if (prop === "strokeRect") metrics.strokeRectOps++;
          else if (prop === "fillText") metrics.fillTextCalls++;
          else if (prop === "drawImage") {
            const numericArgs = args.slice(1);
            for (const v of numericArgs) {
              assert.ok(typeof v === "number" && Number.isFinite(v), `drawImage arg must be finite number, got ${v}`);
            }
            metrics.drawImageCalls.push({ img: args[0], args: numericArgs });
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
      drawBirdAt,
      drawSkinBackMotif,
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
      pushAfterimage: (ai) => afterimages.push(ai),
      getState: () => ({ particles, playerProjectiles, afterimages, boss }),
      setState: (opts = {}) => {
        if (opts.state !== undefined) state = opts.state;
        if (opts.selectedMode !== undefined) selectedMode = opts.selectedMode;
        if (opts.selectedMap !== undefined) selectedMap = opts.selectedMap;
        if (opts.equippedSkin !== undefined) { equippedSkin = opts.equippedSkin; ownedSkins.add(opts.equippedSkin); }
        if (opts.form !== undefined) skinForms.symbioteWeaver = opts.form;
        if (opts.worldTime !== undefined) worldTime = opts.worldTime;
        if (opts.flapPulse !== undefined) flapPulse = opts.flapPulse;
        if (opts.transformFlash !== undefined) transformFlash = opts.transformFlash;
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

  return { api: sandbox.window.__symTest, metrics, resetMetrics };
}

test("test_symbiote_png_assets_integrity_transparency_and_sizes", () => {
  for (const spec of EXPECTED_SPRITES) {
    const filePath = path.join(SPRITE_DIR, spec.file);
    assert.ok(fs.existsSync(filePath), `Missing sprite PNG: ${spec.file}`);
    const info = decodePngRgba(filePath);
    assert.equal(info.width, spec.width, `${spec.file} width mismatch`);
    assert.equal(info.height, spec.height, `${spec.file} height mismatch`);
    assert.ok(info.byteLength > 2048 && info.byteLength < 350 * 1024, `${spec.file} size (${info.byteLength}B) out of 2KB..350KB range`);

    const px = info.pixels;
    const cornerAlpha = (x, y) => px[(y * info.width + x) * 4 + 3];
    assert.equal(cornerAlpha(0, 0), 0, `${spec.file} top-left corner must be transparent`);
    assert.equal(cornerAlpha(info.width - 1, 0), 0, `${spec.file} top-right corner must be transparent`);
    assert.equal(cornerAlpha(0, info.height - 1), 0, `${spec.file} bottom-left corner must be transparent`);
    assert.equal(cornerAlpha(info.width - 1, info.height - 1), 0, `${spec.file} bottom-right corner must be transparent`);

    let opaquePixels = 0;
    const totalPixels = info.width * info.height;
    for (let i = 3; i < px.length; i += 4) {
      if (px[i] > 20) opaquePixels++;
    }
    const coverage = opaquePixels / totalPixels;
    assert.ok(coverage > 0.02, `${spec.file} visible opaque coverage (${(coverage * 100).toFixed(1)}%) must exceed 2%`);
  }
});

test("test_symbiote_sw_precaches_all_12_sprites_v8", () => {
  const sw = fs.readFileSync(path.join(ROOT_DIR, "sw.js"), "utf8");
  const match = sw.match(/CACHE_NAME\s*=\s*"flappy-bird-pwa-v(\d+)"/);
  assert.ok(match && Number(match[1]) >= 8, "sw.js CACHE_NAME must be v8 or newer");
  for (const spec of EXPECTED_SPRITES) {
    const url = `./assets/sprites/symbiote/${spec.file}`;
    assert.ok(sw.includes(`"${url}"`), `sw.js CORE_ASSETS must include ${url}`);
  }
});

test("test_symbiote_sprite_loader_and_bird_sheets_loaded_and_fallback", () => {
  const { api, metrics, resetMetrics } = createSymbioteSandbox();
  assert.equal(Object.keys(api.SYMBIOTE_SPRITE_URLS).length, 12);
  assert.equal(api.getReadySymbioteSprite("missingKey"), null);
  assert.equal(api.getSymbioteSprite("missingKey"), null);

  // Unloaded fallback path preserves procedural curves and zero fillRect
  api.clearMockSprites();
  for (const form of ["spider", "venom"]) {
    api.setState({ state: "playing", selectedMode: "classic", equippedSkin: "symbioteWeaver", form, worldTime: 24, flapPulse: 0.4 });
    resetMetrics();
    api.drawBirdAt(150, 260, 1.0, 0, "symbioteWeaver");
    assert.ok(metrics.bezierOrQuadOps >= 10, `Unloaded fallback for '${form}' must draw sculpted curves`);
    assert.equal(metrics.fillRectOps, 0);
    assert.equal(metrics.saveCount, metrics.restoreCount);
    assert.equal(metrics.shadowBlurSets.length, 0);
  }

  // Loaded sprite sheet path slices exact 192x192 cells and animates frames
  api.loadMockSprites();
  for (const form of ["spider", "venom"]) {
    const seenFrames = new Set();
    for (const [wt, fp] of [[0, 0.0], [10, 0.0], [14, 0.25], [16, 0.65]]) {
      api.setState({ state: "playing", selectedMode: "classic", equippedSkin: "symbioteWeaver", form, worldTime: wt, flapPulse: fp });
      resetMetrics();
      api.drawBirdAt(150, 260, 1.0, 0, "symbioteWeaver");
      const sheetKey = form === "venom" ? "venomSheet" : "spiderSheet";
      const sheetCalls = metrics.drawImageCalls.filter((c) => c.img && c.img.__key === sheetKey);
      assert.equal(sheetCalls.length, 1, `Loaded '${form}' must blit 1 frame from ${sheetKey}`);
      const [sx, sy, sw, sh] = sheetCalls[0].args;
      assert.ok([0, 192, 384].includes(sx), `Unexpected sheet sx=${sx}`);
      assert.equal(sy, 0);
      assert.equal(sw, 192);
      assert.equal(sh, 192);
      seenFrames.add(sx);
      assert.equal(metrics.fillRectOps, 0);
      assert.equal(metrics.saveCount, metrics.restoreCount);
      assert.equal(metrics.shadowBlurSets.length, 0);
    }
    assert.ok(seenFrames.size >= 2, `Loaded '${form}' sheet must animate across multiple frames (saw ${[...seenFrames]})`);
  }
});

test("test_symbiote_back_motif_lod_and_showcase_card", () => {
  const { api, metrics, resetMetrics } = createSymbioteSandbox();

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
      assert.equal(metrics.shadowBlurSets.length, 0);

      // Showcase card
      resetMetrics();
      assert.doesNotThrow(() => api.drawShowcaseCard("symbioteWeaver", false));
      assert.equal(metrics.saveCount, metrics.restoreCount);
      assert.equal(metrics.shadowBlurSets.length, 0);
    }
  }
});

test("test_symbiote_projectiles_bursts_and_death_props_loaded_and_fallback", () => {
  const { api, metrics, resetMetrics } = createSymbioteSandbox();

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
        resetMetrics();
        api.drawPlayerProjectiles();
        if (loaded) {
          const expectedKey = form === "venom"
            ? (isHeavy ? "venomHeavy" : "venomBullet")
            : (isHeavy ? "spiderHeavy" : "spiderBullet");
          assert.ok(metrics.drawImageCalls.some((c) => c.img.__key === expectedKey), `Expected ${expectedKey} sprite call`);
        }
        assert.equal(metrics.fillRectOps, 0);
        assert.equal(metrics.strokeRectOps, 0);
        assert.equal(metrics.fillTextCalls, 0);
        assert.equal(metrics.saveCount, metrics.restoreCount);
        assert.equal(metrics.shadowBlurSets.length, 0);
      }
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
      assert.equal(metrics.shadowBlurSets.length, 0);
    }
  }
});

test("test_symbiote_vfx_triggers_and_afterimages_all_causes", () => {
  const { api, metrics, resetMetrics } = createSymbioteSandbox();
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

    // Flap skill & transform toggle & hit impact
    api.setState({ state: "playing", selectedMode: "bossRaid", equippedSkin: "symbioteWeaver", form });
    api.clearLists();
    api.triggerSkinFlapSkill();
    api.toggleDualForm("symbioteWeaver");
    api.spawnPlayerAttack(true);
    const heavy = api.getState().playerProjectiles.find((p) => p.isHeavy);
    const targetBoss = api.getState().boss || { x: 360, y: 260, radius: 40 };
    api.spawnHitImpact(heavy, targetBoss);
    resetMetrics();
    assert.doesNotThrow(() => api.drawParticles());
    assert.equal(metrics.saveCount, metrics.restoreCount);
    assert.equal(metrics.shadowBlurSets.length, 0);

    // 2-tone Spider-Verse comic afterimages
    api.clearLists();
    api.pushAfterimage({ x: 140, y: 240, rotation: 0.1, life: 12, maxLife: 16, color: "#ef4444", skinId: "symbioteWeaver", formKey: form });
    resetMetrics();
    assert.doesNotThrow(() => api.drawAfterimages());
    assert.equal(metrics.saveCount, metrics.restoreCount);
    assert.ok(metrics.pathOps + metrics.drawImageCalls.length >= 2);
    assert.equal(metrics.shadowBlurSets.length, 0);
  }
});
