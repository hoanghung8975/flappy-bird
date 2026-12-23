const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

function createSkinsSandbox(options = {}) {
  const noop = () => {};
  const store = {};
  const allowOffscreenCanvas = Boolean(options.allowOffscreenCanvas);
  const metrics = {
    pathOps: 0,
    bezierOrQuadOps: 0,
    fillRectOps: 0,
    strokeRectOps: 0,
    rectOps: 0,
    gradientCount: 0,
    saveCount: 0,
    restoreCount: 0,
    beginPathCount: 0,
    strokeCount: 0,
    fillTextCalls: 0,
    drawImageCalls: 0,
    shadowBlurSets: [],
    rectOutsideSave: 0,
    globalAlphaFinal: 1,
    globalCompositeFinal: "source-over",
    fillStyleUndefinedSets: 0
  };

  let saveDepth = 0;
  const PATH_METHODS = new Set(["moveTo", "lineTo", "bezierCurveTo", "quadraticCurveTo", "arc", "ellipse", "fillRect", "strokeRect", "roundRect"]);

  const makeCtxProxy = (trackMetrics) => new Proxy({}, {
    get(_t, p) {
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") {
        return () => {
          if (trackMetrics) metrics.gradientCount++;
          return { addColorStop: noop };
        };
      }
      if (p === "canvas") return { width: 420, height: 844 };
      if (p === "save") {
        return () => {
          if (trackMetrics) { metrics.saveCount++; saveDepth++; }
        };
      }
      if (p === "restore") {
        return () => {
          if (trackMetrics) { metrics.restoreCount++; saveDepth = Math.max(0, saveDepth - 1); }
        };
      }
      if (p === "beginPath") {
        return () => {
          if (trackMetrics) metrics.beginPathCount++;
        };
      }
      if (p === "stroke") {
        return () => {
          if (trackMetrics) metrics.strokeCount++;
        };
      }
      if (p === "fillText" || p === "strokeText") {
        return () => {
          if (trackMetrics) metrics.fillTextCalls++;
        };
      }
      if (p === "drawImage") {
        return () => {
          if (trackMetrics) metrics.drawImageCalls++;
        };
      }
      if (p === "rect") {
        return () => {
          if (trackMetrics) {
            metrics.rectOps++;
            if (saveDepth === 0) metrics.rectOutsideSave++;
          }
        };
      }
      if (PATH_METHODS.has(p)) {
        return () => {
          if (trackMetrics) {
            metrics.pathOps++;
            if (p === "bezierCurveTo" || p === "quadraticCurveTo") metrics.bezierOrQuadOps++;
            if (p === "fillRect") metrics.fillRectOps++;
            if (p === "strokeRect") metrics.strokeRectOps++;
          }
        };
      }
      return noop;
    },
    set(_t, p, v) {
      if (trackMetrics) {
        if (p === "shadowBlur" && v > 0) metrics.shadowBlurSets.push(v);
        if (p === "globalAlpha") metrics.globalAlphaFinal = v;
        if (p === "globalCompositeOperation") metrics.globalCompositeFinal = v;
        if (p === "fillStyle" && v === undefined) metrics.fillStyleUndefinedSets++;
      }
      return true;
    }
  });

  const ctxProxy = makeCtxProxy(true);
  const canvas = {
    width: 420,
    height: 844,
    style: {},
    getContext: () => ctxProxy,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 844 }),
    addEventListener: noop
  };

  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError, parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    innerWidth: 390, innerHeight: 844, devicePixelRatio: 2,
    navigator: { userAgent: "Mozilla/5.0 (Linux; Android 13; Mobile)", maxTouchPoints: 5 },
    location: { protocol: "https:", hostname: "localhost" },
    addEventListener: noop,
    document: {
      getElementById: () => canvas,
      querySelector: () => null,
      createElement: (tag) => {
        if (tag === "canvas" && allowOffscreenCanvas) {
          const offCtx = makeCtxProxy(false);
          return { width: 64, height: 64, getContext: () => offCtx };
        }
        return canvas;
      },
      addEventListener: noop,
      hidden: false,
      body: { style: {}, appendChild: noop },
      documentElement: { style: {} }
    },
    AudioContext: function() {
      return {
        state: "suspended",
        resume: () => Promise.resolve(),
        createOscillator: () => ({ connect: noop, start: noop, stop: noop, frequency: { setValueAtTime: noop, exponentialRampToValueAtTime: noop } }),
        createGain: () => ({ connect: noop, gain: { setValueAtTime: noop, exponentialRampToValueAtTime: noop } }),
        destination: {}
      };
    }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);

  const coreCode = fs.readFileSync(path.join(ROOT_DIR, "roguelike-core.js"), "utf8");
  const gameCode = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const patched = gameCode.replace(
    /\n\s*requestAnimationFrame\(gameLoop\);\s*$/,
    `\nwindow.__skinTest = {
      ctx,
      skins,
      skinOrder,
      specialSkins,
      skinForms,
      PIXEL_ERAS,
      SKIN_MATERIAL_NAMES: typeof SKIN_MATERIAL_NAMES !== "undefined" ? SKIN_MATERIAL_NAMES : undefined,
      SKIN_MATERIAL_CACHE: typeof SKIN_MATERIAL_CACHE !== "undefined" ? SKIN_MATERIAL_CACHE : undefined,
      SKIN_AFTERIMAGE_CACHE: typeof SKIN_AFTERIMAGE_CACHE !== "undefined" ? SKIN_AFTERIMAGE_CACHE : undefined,
      SKIN_VISUAL_META: typeof SKIN_VISUAL_META !== "undefined" ? SKIN_VISUAL_META : undefined,
      computeBirdRigPose: typeof computeBirdRigPose !== "undefined" ? computeBirdRigPose : undefined,
      getSkinMaterialTile: typeof getSkinMaterialTile !== "undefined" ? getSkinMaterialTile : undefined,
      applySkinMaterial: typeof applySkinMaterial !== "undefined" ? applySkinMaterial : undefined,
      drawPainterlyPath: typeof drawPainterlyPath !== "undefined" ? drawPainterlyPath : undefined,
      drawSculptedBody: typeof drawSculptedBody !== "undefined" ? drawSculptedBody : undefined,
      drawArticulatedWing: typeof drawArticulatedWing !== "undefined" ? drawArticulatedWing : undefined,
      drawExpressiveBeakAndEye: typeof drawExpressiveBeakAndEye !== "undefined" ? drawExpressiveBeakAndEye : undefined,
      drawFlowingAppendage: typeof drawFlowingAppendage !== "undefined" ? drawFlowingAppendage : undefined,
      getSkinAfterimageSprite: typeof getSkinAfterimageSprite !== "undefined" ? getSkinAfterimageSprite : undefined,
      getSkinArchetype: typeof getSkinArchetype !== "undefined" ? getSkinArchetype : undefined,
      drawAfterimages,
      drawBirdRibbonTrail,
      drawSkinBackMotif,
      drawBirdAt,
      drawBird,
      drawShowcaseCard,
      triggerSkinFlapSkill,
      emitSkinTrailParticle,
      spawnPlayerAttack,
      drawPlayerProjectiles,
      spawnHitImpact,
      spawnSkinDeathEffect,
      drawParticles,
      setState: (opts = {}) => {
        if (opts.state !== undefined) state = opts.state;
        if (opts.selectedMode !== undefined) selectedMode = opts.selectedMode;
        if (opts.selectedMap !== undefined) selectedMap = opts.selectedMap;
        if (opts.equippedSkin !== undefined) { equippedSkin = opts.equippedSkin; ownedSkins.add(opts.equippedSkin); }
        if (opts.divePhase !== undefined) divePhase = opts.divePhase;
        if (opts.worldTime !== undefined) worldTime = opts.worldTime;
        if (opts.flapPulse !== undefined) flapPulse = opts.flapPulse;
        if (opts.transformFlash !== undefined) transformFlash = opts.transformFlash;
        if (opts.phoenixForm !== undefined) { phoenixForm = opts.phoenixForm; skinForms.immortalPhoenix = opts.phoenixForm; }
        if (opts.form && opts.equippedSkin) skinForms[opts.equippedSkin] = opts.form;
      },
      pushAfterimage: (ai) => afterimages.push(ai),
      clearAfterimages: () => { afterimages.length = 0; },
      pushParticle: (p) => particles.push(p),
      clearLists: () => {
        particles.length = 0;
        playerProjectiles.length = 0;
        floatingTexts.length = 0;
        afterimages.length = 0;
      },
      getState: () => ({
        bird: { ...bird },
        particles,
        playerProjectiles,
        floatingTexts,
        afterimages,
        boss: { x: 320, y: 300, radius: 40 }
      })
    };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });

  sandbox.__skinTest.resetMetrics = () => {
    saveDepth = 0;
    metrics.pathOps = 0;
    metrics.bezierOrQuadOps = 0;
    metrics.fillRectOps = 0;
    metrics.strokeRectOps = 0;
    metrics.rectOps = 0;
    metrics.gradientCount = 0;
    metrics.saveCount = 0;
    metrics.restoreCount = 0;
    metrics.beginPathCount = 0;
    metrics.strokeCount = 0;
    metrics.fillTextCalls = 0;
    metrics.drawImageCalls = 0;
    metrics.shadowBlurSets.length = 0;
    metrics.rectOutsideSave = 0;
    metrics.globalAlphaFinal = 1;
    metrics.globalCompositeFinal = "source-over";
    metrics.fillStyleUndefinedSets = 0;
  };
  sandbox.__skinTest.getMetrics = () => ({ ...metrics, shadowBlurSets: [...metrics.shadowBlurSets] });
  return sandbox.__skinTest;
}

test("test_computeBirdRigPose_lod_breathing_blink_and_flap", () => {
  const api = createSkinsSandbox();
  assert.equal(typeof api.computeBirdRigPose, "function", "computeBirdRigPose must be defined");

  const shopMob = api.computeBirdRigPose({ time: 10, flap: 0, velocity: 0, state: "shop", scale: 0.68, transformFlash: 0, seed: 1, mapId: "default" });
  const shopPc = api.computeBirdRigPose({ time: 10, flap: 0, velocity: 0, state: "shop", scale: 0.72, transformFlash: 0, seed: 1, mapId: "default" });
  const cannon = api.computeBirdRigPose({ time: 10, flap: 0, velocity: 0, state: "playing", scale: 0.78, transformFlash: 0, seed: 1, mapId: "default" });
  const lobby = api.computeBirdRigPose({ time: 10, flap: 0, velocity: 0, state: "ready", scale: 0.82, transformFlash: 0, seed: 1, mapId: "default" });
  const play = api.computeBirdRigPose({ time: 10, flap: 0, velocity: 0, state: "playing", scale: 1.0, transformFlash: 0, seed: 1, mapId: "default" });
  const showcase = api.computeBirdRigPose({ time: 10, flap: 0, velocity: 0, state: "shop", scale: 1.45, transformFlash: 0, seed: 1, mapId: "default" });

  assert.equal(shopMob.detailLevel, "shop");
  assert.equal(shopPc.detailLevel, "shop");
  assert.equal(cannon.detailLevel, "play");
  assert.equal(lobby.detailLevel, "play");
  assert.equal(play.detailLevel, "play");
  assert.equal(showcase.detailLevel, "showcase");

  const flapped = api.computeBirdRigPose({ time: 10, flap: 1.0, velocity: -5.5, state: "playing", scale: 1.0, transformFlash: 0, seed: 0, mapId: "hell" });
  const diving = api.computeBirdRigPose({ time: 10, flap: 0, velocity: 6.5, state: "playing", scale: 1.0, transformFlash: 0, seed: 0, mapId: "hell" });
  assert.notEqual(flapped.squashX, play.squashX, "flapPulse=1 must change squashX");
  assert.notEqual(flapped.squashY, play.squashY, "flapPulse=1 must change squashY");
  assert.ok(flapped.pupilY < diving.pupilY, "pupilY must track upward vs downward velocity");

  let sawOpen = false;
  let sawClosed = false;
  for (let t = 0; t < 260; t += 2) {
    const p = api.computeBirdRigPose({ time: t, flap: 0, velocity: 0, state: "playing", scale: 1.0, transformFlash: 0, seed: 0, mapId: "default" });
    assert.ok(p.eyeBlink >= 0 && p.eyeBlink <= 1, "eyeBlink must stay in [0, 1]");
    if (p.eyeBlink < 0.2) sawOpen = true;
    if (p.eyeBlink > 0.7) sawClosed = true;
  }
  assert.ok(sawOpen && sawClosed, "eyeBlink must cycle smoothly between open and closed");
});

test("test_offscreen_caches_safe_in_vm_mock", () => {
  const apiMock = createSkinsSandbox({ allowOffscreenCanvas: false });
  assert.ok(Array.isArray(apiMock.SKIN_MATERIAL_NAMES), "SKIN_MATERIAL_NAMES must be defined");
  assert.equal(apiMock.SKIN_MATERIAL_NAMES.length, 7);
  for (const m of apiMock.SKIN_MATERIAL_NAMES) {
    assert.equal(apiMock.getSkinMaterialTile(m), null, `VM mock must return null for material '${m}'`);
  }
  assert.equal(apiMock.getSkinAfterimageSprite("classic", "default", "#ffffff"), null);

  apiMock.clearAfterimages();
  apiMock.pushAfterimage({ x: 100, y: 200, rotation: 0.1, life: 12, maxLife: 16, color: "#a855f7", skinId: "shadowDragon" });
  apiMock.pushAfterimage({ x: 80, y: 200, rotation: -0.1, life: 10, maxLife: 16, color: "#00ffcc", skinId: "pixelOverlord" });
  apiMock.resetMetrics();
  assert.doesNotThrow(() => apiMock.drawAfterimages());
  const mm = apiMock.getMetrics();
  assert.equal(mm.saveCount, mm.restoreCount, "drawAfterimages must balance save/restore");
  assert.ok(mm.pathOps >= 2, "drawAfterimages fallback must render archetype silhouette");

  const apiReal = createSkinsSandbox({ allowOffscreenCanvas: true });
  for (const m of apiReal.SKIN_MATERIAL_NAMES) {
    const tile = apiReal.getSkinMaterialTile(m);
    assert.ok(tile && tile.width === 64 && tile.height === 64, `Material tile '${m}' must bake at 64x64`);
  }
  for (let i = 0; i < 60; i++) {
    apiReal.getSkinAfterimageSprite("classic", "default", `#${String(i).padStart(6, "0")}`);
  }
  assert.ok(apiReal.SKIN_AFTERIMAGE_CACHE instanceof Map, "SKIN_AFTERIMAGE_CACHE must be a Map for LRU order");
  assert.ok(apiReal.SKIN_AFTERIMAGE_CACHE.size <= 48, `LRU cache size (${apiReal.SKIN_AFTERIMAGE_CACHE.size}) must stay <= 48`);
});

test("test_applySkinMaterial_preserves_outer_stroke_path", () => {
  const api = createSkinsSandbox({ allowOffscreenCanvas: true });
  api.resetMetrics();
  api.ctx.beginPath();
  api.ctx.arc(0, 0, 14, 0, Math.PI * 2);
  api.applySkinMaterial(api.ctx, "feather", { x: -20, y: -20, w: 40, h: 40 }, 0.25, () => {
    api.ctx.beginPath();
    api.ctx.arc(0, 0, 14, 0, Math.PI * 2);
  });
  api.ctx.stroke();
  const m = api.getMetrics();
  assert.equal(m.saveCount, m.restoreCount, "applySkinMaterial must balance save/restore");
  assert.equal(m.rectOutsideSave, 0, "applySkinMaterial must never trace rect outside save/restore");
  assert.equal(m.shadowBlurSets.length, 0, "Must never set shadowBlur");
});

test("test_all_8_archetypes_and_10_wing_families_render_cleanly", () => {
  const api = createSkinsSandbox();
  const archetypes = ["songbird", "dragon", "raptor", "mecha", "sovereign", "kitsune", "wraith", "cosmic"];
  const wings = ["featheredFan", "raptorPlume", "dragonMembrane", "seraphMulti", "butterflyGossamer", "crystalPinion", "mechaJetwing", "cloudScroll", "bladeArray", "energyField"];
  const pose = api.computeBirdRigPose({ time: 18, flap: 0.4, velocity: -1.5, state: "playing", scale: 1.0, transformFlash: 0, seed: 0, mapId: "default" });
  const palette = { c1: "#fff36b", c2: "#ff9d27", c3: "#92400e", wing: "#f6a623", wing2: "#fde047", beak: "#ff6b35", eye: "#1e293b", iris: "#38bdf8", accent: "#fde047", material: "feather" };

  for (const arch of archetypes) {
    api.resetMetrics();
    api.drawSculptedBody(api.ctx, arch, pose, palette);
    const m = api.getMetrics();
    assert.equal(m.saveCount, m.restoreCount, `Archetype '${arch}' must balance save/restore`);
    assert.ok(m.pathOps >= 4, `Archetype '${arch}' must draw sculpted geometry`);
    assert.equal(m.shadowBlurSets.length, 0);
  }
  for (const wing of wings) {
    for (const isFar of [true, false]) {
      api.resetMetrics();
      api.drawArticulatedWing(api.ctx, wing, pose, palette, isFar);
      const m = api.getMetrics();
      assert.equal(m.saveCount, m.restoreCount, `Wing '${wing}' (isFar=${isFar}) must balance save/restore`);
      assert.ok(m.pathOps >= 2, `Wing '${wing}' (isFar=${isFar}) must draw geometry`);
      assert.equal(m.shadowBlurSets.length, 0);
    }
  }
});

const TIER_0_5_IDS = ["classic", "ocean", "emerald", "sunset", "frost", "phantom", "galaxy", "cyberpunk", "magma", "rainbow", "royal"];

test("test_tier_0_to_5_sculpted_no_flat_ellipse_or_triangle_and_flap_skills", () => {
  const api = createSkinsSandbox();
  for (const id of TIER_0_5_IDS) {
    api.setState({ state: "playing", selectedMode: "classic", selectedMap: "default", equippedSkin: id, worldTime: 24, flapPulse: 0.4 });
    api.resetMetrics();
    api.drawBirdAt(150, 260, 1.0, 0, id);
    const m = api.getMetrics();
    assert.ok(m.bezierOrQuadOps >= 8, `Tier 0-5 skin '${id}' must use sculpted curves (bezierOrQuadOps=${m.bezierOrQuadOps})`);
    assert.ok(m.gradientCount >= 1, `Tier 0-5 skin '${id}' must use multi-stop gradients`);
    assert.equal(m.fillRectOps, 0, `Tier 0-5 skin '${id}' must have zero fillRect boxes`);
    assert.equal(m.saveCount, m.restoreCount, `Tier 0-5 skin '${id}' must balance save/restore`);
    assert.equal(m.shadowBlurSets.length, 0, `Tier 0-5 skin '${id}' must never set shadowBlur`);

    api.clearLists();
    api.triggerSkinFlapSkill();
    const count = api.getState().particles.length;
    assert.ok(count >= 4 && count <= 14, `Tier 0-5 skin '${id}' flap skill must emit 4..14 particles (got ${count})`);
  }
});

test("test_shop_lod_and_canvas_state_isolation", () => {
  const api = createSkinsSandbox();
  const before = api.getState().bird;
  for (const id of [...TIER_0_5_IDS, "cyberPrime"]) {
    for (const sc of [0.68, 0.72]) {
      api.setState({ state: "shop", equippedSkin: id, worldTime: 15, flapPulse: 0 });
      api.resetMetrics();
      api.drawBirdAt(80, 120, sc, 0, id);
      const m = api.getMetrics();
      assert.equal(m.saveCount, m.restoreCount, `Shop card '${id}'@${sc} must balance save/restore`);
      assert.equal(m.shadowBlurSets.length, 0, `Shop card '${id}'@${sc} must not set shadowBlur`);
    }
  }
  const after = api.getState().bird;
  assert.equal(after.x, before.x);
  assert.equal(after.y, before.y);
  assert.equal(after.rotation, before.rotation);
});

const TIER_6_IDS = ["shadowDragon", "thunderGod", "nebulaPhoenix", "bloodMoon", "mechaTitan"];

test("test_tier_6_mythic_silhouette_break_and_shop_lod", () => {
  const api = createSkinsSandbox();
  for (const id of TIER_6_IDS) {
    api.setState({ state: "playing", selectedMode: "classic", selectedMap: "hell", equippedSkin: id, worldTime: 22, flapPulse: 0.5 });
    api.resetMetrics();
    api.drawBirdAt(150, 260, 1.0, 0, id);
    const playM = api.getMetrics();
    assert.ok(playM.bezierOrQuadOps >= 14, `Tier 6 skin '${id}' must render sculpted silhouette (bezierOrQuadOps=${playM.bezierOrQuadOps})`);
    assert.ok(playM.gradientCount >= 2, `Tier 6 skin '${id}' must use >= 2 gradients (got ${playM.gradientCount})`);
    assert.equal(playM.fillRectOps, 0, `Tier 6 skin '${id}' must have zero fillRect boxes (got ${playM.fillRectOps})`);
    assert.equal(playM.saveCount, playM.restoreCount, `Tier 6 skin '${id}' must balance save/restore`);
    assert.equal(playM.shadowBlurSets.length, 0);

    api.setState({ state: "shop", equippedSkin: id, worldTime: 22, flapPulse: 0 });
    api.resetMetrics();
    api.drawBirdAt(80, 120, 0.68, 0, id);
    const shopM = api.getMetrics();
    assert.equal(shopM.fillRectOps, 0);
    assert.equal(shopM.saveCount, shopM.restoreCount);
    assert.ok(playM.pathOps >= shopM.pathOps, `Tier 6 skin '${id}' play LOD must be >= shop LOD`);
  }
});

test("test_rare_silhouettes_stay_anchored_and_cannon_guard_intact", () => {
  const api = createSkinsSandbox();
  for (const phase of ["aiming", "charging"]) {
    api.setState({ state: "playing", selectedMode: "diveBounce", divePhase: phase, equippedSkin: "shadowDragon" });
    api.resetMetrics();
    api.drawBird();
    assert.equal(api.getMetrics().pathOps, 0, `drawBird must stay hidden in diveBounce phase '${phase}'`);
  }
  api.setState({ state: "ready", selectedMode: "diveBounce", divePhase: "aiming", equippedSkin: "mechaTitan" });
  api.resetMetrics();
  api.drawBird();
  assert.equal(api.getMetrics().pathOps, 0, "drawBird must stay hidden in diveBounce ready aiming");
});

const TIER_7_IDS = [
  "cosmicSovereign", "voidSingularity", "celestialDragon", "archangelSeraph",
  "abyssalOverlord", "quantumGlitch", "oceanEmperor", "frostMonarch",
  "cyberSamurai", "pharaohRa", "sylvanQueen"
];

test("test_tier_7_supreme_all_11_sculpted_without_flat_rects", () => {
  const api = createSkinsSandbox();
  for (const id of TIER_7_IDS) {
    for (const sc of [1.0, 1.45]) {
      api.setState({ state: sc >= 1.25 ? "shop" : "playing", selectedMode: "classic", selectedMap: "spaceStation", equippedSkin: id, worldTime: 26, flapPulse: 0.45 });
      api.resetMetrics();
      api.drawBirdAt(150, 260, sc, 0, id);
      const m = api.getMetrics();
      assert.ok(m.bezierOrQuadOps >= 16, `Tier 7 skin '${id}'@${sc} must render rich sculpted curves (bezierOrQuadOps=${m.bezierOrQuadOps})`);
      assert.ok(m.gradientCount >= 2, `Tier 7 skin '${id}'@${sc} must use >= 2 gradients (got ${m.gradientCount})`);
      assert.equal(m.fillRectOps, 0, `Tier 7 skin '${id}'@${sc} must have zero fillRect boxes (got ${m.fillRectOps})`);
      assert.equal(m.saveCount, m.restoreCount, `Tier 7 skin '${id}'@${sc} must balance save/restore`);
      assert.equal(m.shadowBlurSets.length, 0);
    }
  }
});

const TIER_8_IDS = [
  "chronosEternal", "genesisPrimordial", "stormLeviathan",
  "eclipseReaper", "astralMecha", "sacredQilin", "celestialMaestro"
];

test("test_tier_8_eternal_all_7_multi_layer_no_flat_boxes", () => {
  const api = createSkinsSandbox();
  for (const id of TIER_8_IDS) {
    for (const sc of [1.0, 1.45]) {
      api.setState({ state: sc >= 1.25 ? "shop" : "playing", selectedMode: "classic", selectedMap: "clockworkRealm", equippedSkin: id, worldTime: 30, flapPulse: 0.45 });
      api.resetMetrics();
      api.drawBirdAt(150, 260, sc, 0, id);
      const m = api.getMetrics();
      assert.ok(m.bezierOrQuadOps >= 18, `Tier 8 skin '${id}'@${sc} must render multi-layer curves (bezierOrQuadOps=${m.bezierOrQuadOps})`);
      assert.ok(m.gradientCount >= 2, `Tier 8 skin '${id}'@${sc} must use >= 2 gradients (got ${m.gradientCount})`);
      assert.equal(m.fillRectOps, 0, `Tier 8 skin '${id}'@${sc} must have zero fillRect boxes (got ${m.fillRectOps})`);
      assert.equal(m.fillTextCalls, 0, `Tier 8 skin '${id}'@${sc} must use path art instead of fillText`);
      assert.equal(m.saveCount, m.restoreCount, `Tier 8 skin '${id}'@${sc} must balance save/restore`);
      assert.equal(m.shadowBlurSets.length, 0);
    }
  }
});

const TIER_9_NON_PIXEL_FORMS = {
  immortalPhoenix: ["solar", "azure"],
  symbioteWeaver: ["spider", "venom"],
  bladeSovereign: ["divine", "abyssal"],
  cyberPrime: ["prime", "nemesis"],
  kitsuneSpirit: ["celestial", "crimson"],
  celestialFallen: ["angel", "demon"],
  twinDragon: ["jade", "obsidian"],
  shinobiShogun: ["shinobi", "oni"],
  anubisHorus: ["horus", "anubis"]
};

test("test_tier_9_nine_bespoke_forms_upgraded_no_boxy_rects", () => {
  const api = createSkinsSandbox();
  for (const [id, forms] of Object.entries(TIER_9_NON_PIXEL_FORMS)) {
    for (const form of forms) {
      api.setState({
        state: "playing", selectedMode: "classic", selectedMap: "hell",
        equippedSkin: id, form,
        phoenixForm: id === "immortalPhoenix" ? form : "solar",
        worldTime: 34, flapPulse: 0.45
      });
      api.resetMetrics();
      api.drawBirdAt(150, 260, 1.0, 0, id);
      const m = api.getMetrics();
      assert.ok(m.bezierOrQuadOps >= 10, `Tier 9 '${id}:${form}' must use sculpted curves (got ${m.bezierOrQuadOps})`);
      assert.ok(m.gradientCount >= 2, `Tier 9 '${id}:${form}' must use >= 2 gradients (got ${m.gradientCount})`);
      assert.equal(m.fillRectOps, 0, `Tier 9 '${id}:${form}' must have zero fillRect boxes (got ${m.fillRectOps})`);
      assert.equal(m.saveCount, m.restoreCount, `Tier 9 '${id}:${form}' must balance save/restore`);
      assert.equal(m.shadowBlurSets.length, 0);
    }
  }
});

test("test_pixelOverlord_fine_16x12_grid_all_4_eras", () => {
  const api = createSkinsSandbox();
  for (const era of ["8bit", "16bit", "neon", "glitch"]) {
    api.setState({ state: "playing", selectedMode: "classic", selectedMap: "cyberCity", equippedSkin: "pixelOverlord", form: era, worldTime: 20, flapPulse: 0.5 });
    api.resetMetrics();
    api.drawBirdAt(150, 260, 1.0, 0, "pixelOverlord");
    const m = api.getMetrics();
    assert.ok(m.fillRectOps >= 24, `pixelOverlord '${era}' must render fine 16x12 grid (>=24 fillRects, got ${m.fillRectOps})`);
    assert.equal(m.saveCount, m.restoreCount, `pixelOverlord '${era}' must balance save/restore`);
    assert.equal(m.shadowBlurSets.length, 0);
  }
});

test("test_back_motif_lod_and_showcase_wiring", () => {
  const api = createSkinsSandbox();
  const motifSkins = ["cyberPrime", "kitsuneSpirit", "celestialFallen", "twinDragon", "shinobiShogun", "anubisHorus"];
  for (const id of motifSkins) {
    api.setState({ state: "shop", equippedSkin: id, form: id === "kitsuneSpirit" ? "celestial" : undefined, worldTime: 18 });
    api.resetMetrics();
    api.drawSkinBackMotif(id, 0.68);
    assert.equal(api.getMetrics().pathOps, 0, `drawSkinBackMotif('${id}', 0.68) must be culled in shop LOD`);

    api.resetMetrics();
    api.drawSkinBackMotif(id, 1.0);
    const m = api.getMetrics();
    assert.ok(m.pathOps >= 8, `drawSkinBackMotif('${id}', 1.0) must render sculpted motif (got ${m.pathOps})`);
    assert.equal(m.fillRectOps, 0, `drawSkinBackMotif('${id}', 1.0) must have zero fillRect boxes (got ${m.fillRectOps})`);
    assert.equal(m.saveCount, m.restoreCount);
  }
  // Showcase card must wire drawSkinBackMotif cleanly
  api.setState({ state: "shop", equippedSkin: "cyberPrime", form: "prime", worldTime: 18 });
  api.resetMetrics();
  assert.doesNotThrow(() => api.drawShowcaseCard("cyberPrime", false));
  const sc = api.getMetrics();
  assert.equal(sc.saveCount, sc.restoreCount);
  assert.ok(sc.pathOps >= 35, `drawShowcaseCard('cyberPrime') must include motif + sculpted bird (got ${sc.pathOps})`);
});

test("test_all_44_skins_have_explicit_hit_impacts_and_sculpted_weapons", () => {
  const api = createSkinsSandbox();
  const dualForms = {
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
  const missing12 = new Set([
    "phantom", "cyberpunk", "galaxy", "rainbow", "royal",
    "shadowDragon", "nebulaPhoenix", "mechaTitan",
    "cosmicSovereign", "celestialDragon", "archangelSeraph", "abyssalOverlord"
  ]);
  const allIds = Object.keys(api.skins);
  assert.equal(allIds.length, 44, "Expected 44 skins");

  // Verify Round 1 normal damage balance unchanged
  api.setState({ state: "playing", selectedMode: "bossRaid", equippedSkin: "classic", worldTime: 10 });
  api.clearLists();
  api.spawnPlayerAttack(false);
  const classicMain = api.getState().playerProjectiles.find(p => !p.isCompanion);
  assert.equal(classicMain.dmg, 10, "Round 1 normal damage must stay 10");

  for (const id of allIds) {
    const forms = dualForms[id] || [undefined];
    for (const form of forms) {
      for (const isHeavy of [false, true]) {
        api.setState({
          state: "playing", selectedMode: "bossRaid", equippedSkin: id,
          form, phoenixForm: id === "immortalPhoenix" ? form : "solar",
          worldTime: 24, flapPulse: 0.4
        });
        api.clearLists();
        api.spawnPlayerAttack(isHeavy);
        const projs = api.getState().playerProjectiles;
        assert.ok(projs.length >= 1, `spawnPlayerAttack(${isHeavy}) for '${id}:${form}' must spawn projectile`);
        const mainProj = projs.find(p => !p.isCompanion) || projs[0];

        if (id !== "pixelOverlord") {
          api.resetMetrics();
          assert.doesNotThrow(() => api.drawPlayerProjectiles());
          const m = api.getMetrics();
          assert.equal(m.fillRectOps, 0, `Projectile '${id}:${form}' (heavy=${isHeavy}, style=${mainProj.style}) must have zero fillRectOps (got ${m.fillRectOps})`);
          assert.equal(m.strokeRectOps, 0, `Projectile '${id}:${form}' (heavy=${isHeavy}, style=${mainProj.style}) must have zero strokeRectOps (got ${m.strokeRectOps})`);
          assert.equal(m.fillTextCalls, 0, `Projectile '${id}:${form}' (heavy=${isHeavy}, style=${mainProj.style}) must have zero fillTextCalls (got ${m.fillTextCalls})`);
          assert.equal(m.saveCount, m.restoreCount);
        }

        if (missing12.has(id)) {
          api.clearLists();
          api.spawnHitImpact(mainProj, api.getState().boss);
          const pts = api.getState().particles;
          const kinds = new Set(pts.map(p => p.kind));
          const isGenericFallback = pts.length === 18 && kinds.size === 2 && kinds.has("star") && kinds.has("spark")
            && pts.filter(p => p.kind === "star").length === 10 && pts.filter(p => p.kind === "spark").length === 8;
          assert.equal(isGenericFallback, false, `Skin '${id}' (style=${mainProj.style}, heavy=${isHeavy}) hit impact must not fall through to generic 10 star + 8 spark`);
          const nonShock = pts.filter(p => p.kind !== "shockwave");
          assert.ok(nonShock.length <= 18, `New hit impact for '${id}' (heavy=${isHeavy}) must stay <= 18 non-shockwave particles (got ${nonShock.length})`);
        }
      }
    }
  }
});

const ALL_16_PROPS = [
  "crown", "scythe", "sword", "clockHand", "trident", "butterfly",
  "horn", "featherPlume", "visorShard", "dragonPearl", "haloRing",
  "oniMask", "kitsuneBell", "ankhCharm", "shuriken", "musicNote"
];

test("test_all_16_death_props_render_sculpted_no_rect_boxes", () => {
  const api = createSkinsSandbox();
  for (const subKind of ALL_16_PROPS) {
    api.clearLists();
    api.pushParticle({ x: 160, y: 240, vx: 0, vy: 0, life: 30, maxLife: 40, color: "#fde047", kind: "prop", subKind, rot: 0.25, size: 1 });
    api.resetMetrics();
    assert.doesNotThrow(() => api.drawParticles());
    const m = api.getMetrics();
    assert.ok(m.pathOps >= 3, `Death prop '${subKind}' must draw sculpted geometry (pathOps=${m.pathOps})`);
    assert.equal(m.fillRectOps, 0, `Death prop '${subKind}' must have zero fillRectOps (got ${m.fillRectOps})`);
    assert.equal(m.strokeRectOps, 0, `Death prop '${subKind}' must have zero strokeRectOps (got ${m.strokeRectOps})`);
    assert.equal(m.saveCount, m.restoreCount, `Death prop '${subKind}' must balance save/restore`);
    assert.equal(m.shadowBlurSets.length, 0);
  }
});

test("test_death_effects_all_44_skins_and_phantom_rule", () => {
  const api = createSkinsSandbox();
  const dualForms = {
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
  const mustHaveProp = new Set(["cyberPrime", "kitsuneSpirit", "celestialFallen", "twinDragon", "shinobiShogun", "anubisHorus"]);

  for (const id of Object.keys(api.skins)) {
    const forms = dualForms[id] || [undefined];
    for (const form of forms) {
      for (const cause of ["impact", "bossLaser", "bossBullet"]) {
        api.setState({
          state: "playing", selectedMode: cause === "impact" ? "classic" : "bossRaid",
          equippedSkin: id, form, phoenixForm: id === "immortalPhoenix" ? form : "solar"
        });
        api.clearLists();
        api.spawnSkinDeathEffect(id, cause);
        const pts = api.getState().particles;
        assert.ok(pts.length >= 6, `spawnSkinDeathEffect('${id}:${form}', '${cause}') must emit >= 6 particles (got ${pts.length})`);
        if (id === "phantom" && cause === "impact") {
          const whiteShock = pts.some(p => p.kind === "shockwave" && (p.color || "").toLowerCase() === "#ffffff");
          assert.equal(whiteShock, false, "phantom impact death must never emit a #ffffff shockwave");
        }
        if (cause === "bossLaser") {
          assert.ok(pts.some(p => p.kind === "vaporStreak"), `bossLaser death for '${id}:${form}' must include vaporStreak`);
        }
        if (mustHaveProp.has(id)) {
          assert.ok(pts.some(p => p.kind === "prop" && ALL_16_PROPS.includes(p.subKind)),
            `Dual-form skin '${id}:${form}' death ('${cause}') must spawn a sculpted prop from ALL_16_PROPS`);
        }
      }
    }
  }
});

test("test_glitchClone_uses_skin_silhouette_not_plain_ellipse", () => {
  for (const allowOffscreenCanvas of [false, true]) {
    const api = createSkinsSandbox({ allowOffscreenCanvas });
    for (const skinId of ["cyberpunk", "quantumGlitch"]) {
      api.clearLists();
      api.pushParticle({ x: 140, y: 220, vx: 0, vy: 0, life: 15, maxLife: 20, color: "#06b6d4", kind: "glitchClone", skinId, formKey: "default" });
      api.resetMetrics();
      assert.doesNotThrow(() => api.drawParticles());
      const m = api.getMetrics();
      assert.equal(m.fillRectOps, 0, `glitchClone('${skinId}', offscreen=${allowOffscreenCanvas}) must have zero fillRectOps`);
      assert.equal(m.saveCount, m.restoreCount, `glitchClone('${skinId}') must balance save/restore`);
      assert.ok(m.pathOps + m.drawImageCalls >= 2, `glitchClone('${skinId}', offscreen=${allowOffscreenCanvas}) must draw silhouette or sprite`);
    }
  }
});

test("test_reviewer_valid_materials_and_silhouette_color_args", () => {
  const api = createSkinsSandbox({ allowOffscreenCanvas: false });
  const gameSrc = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");

  // 1. Every applySkinMaterial call must use a valid material name (never "ink")
  assert.equal(/applySkinMaterial\([^;\n]*"ink"/.test(gameSrc), false, "applySkinMaterial must never pass invalid material 'ink'");
  const validMats = new Set(api.SKIN_MATERIAL_NAMES);
  for (const m of gameSrc.matchAll(/applySkinMaterial\([^,]+,\s*"([^"]+)"/g)) {
    assert.ok(validMats.has(m[1]), `Invalid material '${m[1]}' passed to applySkinMaterial`);
  }

  // 2. drawSkinSilhouetteShape fallback calls must always pass the 4th color argument
  const badSilCalls = [...gameSrc.matchAll(/drawSkinSilhouetteShape\(([^)]*)\)/g)]
    .filter(m => !m[1].includes("targetCtx"))
    .filter(m => m[1].split(",").length < 4);
  assert.equal(badSilCalls.length, 0, `All drawSkinSilhouetteShape calls must pass 4 args (found: ${badSilCalls.map(b => b[0]).join(", ")})`);

  // 3. glitchClone fallback must never assign ctx.fillStyle = undefined
  api.clearLists();
  api.pushParticle({ x: 140, y: 220, vx: 0, vy: 0, life: 15, maxLife: 20, color: "#06b6d4", kind: "glitchClone", skinId: "cyberpunk", formKey: "default" });
  api.resetMetrics();
  api.drawParticles();
  assert.equal(api.getMetrics().fillStyleUndefinedSets, 0, "glitchClone fallback must never set fillStyle to undefined");
});




