const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

function createVfxSandbox() {
  const noop = () => {};
  const store = {};
  const metrics = {
    pathOps: 0,
    fillRectOps: 0,
    arcOps: 0,
    gradientCount: 0,
    bezierOrQuadOps: 0,
    strokeWidths: []
  };
  const PATH_METHODS = new Set(["moveTo", "lineTo", "bezierCurveTo", "quadraticCurveTo", "arc", "ellipse", "fillRect", "strokeRect"]);
  const ctxProxy = new Proxy({}, {
    get(_t, p) {
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") {
        return () => {
          metrics.gradientCount++;
          return { addColorStop: noop };
        };
      }
      if (p === "canvas") return { width: 420, height: 844 };
      if (PATH_METHODS.has(p)) {
        return () => {
          metrics.pathOps++;
          if (p === "fillRect") metrics.fillRectOps++;
          if (p === "arc") metrics.arcOps++;
          if (p === "bezierCurveTo" || p === "quadraticCurveTo") metrics.bezierOrQuadOps++;
        };
      }
      return noop;
    },
    set(_t, p, v) {
      if (p === "lineWidth") metrics.strokeWidths.push(v);
      return true;
    }
  });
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
      createElement: () => canvas,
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
    `\nwindow.__vfxTest = {
      skins,
      skinForms,
      startGame,
      goHome,
      update,
      draw,
      drawParticles,
      drawPlayerProjectiles,
      drawBird,
      drawSkinBackMotif,
      spawnPlayerAttack,
      toggleDualForm,
      triggerSkinFlapSkill,
      getSmokeSprite,
      drawBirdRibbonTrail,
      triggerPostFxPulse,
      drawPostFxPulse,
      setSkin: (id, form = null) => {
        equippedSkin = id;
        ownedSkins.add(id);
        if (form) skinForms[id] = form;
        state = "playing";
        selectedMode = "classic";
        devMode = true;
      },
      clearParticles: () => { particles.length = 0; },
      pushParticle: (p) => { particles.push(p); },
      getState: () => ({
        state, particles, playerProjectiles,
        birdRibbonTrail: typeof birdRibbonTrail !== "undefined" ? birdRibbonTrail : undefined,
        postFxPulse: typeof postFxPulse !== "undefined" ? postFxPulse : undefined
      })
    };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });
  sandbox.__vfxTest.resetMetrics = () => {
    metrics.pathOps = 0;
    metrics.fillRectOps = 0;
    metrics.arcOps = 0;
    metrics.gradientCount = 0;
    metrics.bezierOrQuadOps = 0;
    metrics.strokeWidths.length = 0;
  };
  sandbox.__vfxTest.getMetrics = () => ({ ...metrics });
  return sandbox.__vfxTest;
}

const SIGNATURE_CASES = [
  { id: "cyberPrime", form: "prime", kind: "cyberMatrixGrid" },
  { id: "cyberPrime", form: "nemesis", kind: "cyberDarkRift" },
  { id: "kitsuneSpirit", form: "celestial", kind: "kitsunePetalSeal" },
  { id: "kitsuneSpirit", form: "crimson", kind: "crimsonMoonSlash" },
  { id: "celestialFallen", form: "angel", kind: "seraphHaloBurst" },
  { id: "celestialFallen", form: "demon", kind: "infernoCrackBurst" },
  { id: "twinDragon", form: "jade", kind: "taijiWaveBurst" },
  { id: "twinDragon", form: "obsidian", kind: "voidFangTear" },
  { id: "shinobiShogun", form: "shinobi", kind: "shinobiWindVortex" },
  { id: "shinobiShogun", form: "oni", kind: "shogunInkCleave" },
  { id: "anubisHorus", form: "horus", kind: "horusSunGlyph" },
  { id: "anubisHorus", form: "anubis", kind: "anubisSoulVortex" }
];

test("test_core_stylized_vfx_primitives_and_smoke_sprite", () => {
  const api = createVfxSandbox();
  const sprite = api.getSmokeSprite("#1e293b");
  assert.ok(sprite, "getSmokeSprite must return cached smoke sprite");

  // Ember must render as velocity-stretched calligraphic teardrop (not 1 plain circle)
  api.clearParticles();
  api.pushParticle({ x: 120, y: 240, vx: -4, vy: 2, life: 15, maxLife: 20, color: "#f97316", kind: "ember", size: 4 });
  api.resetMetrics();
  api.drawParticles();
  const emberMetrics = api.getMetrics();
  assert.ok(emberMetrics.bezierOrQuadOps >= 2, `ember must render curved stretched flame (bezierOrQuadOps=${emberMetrics.bezierOrQuadOps})`);

  // All upgraded core particle kinds must render without error with high-contrast multi-pass styling
  for (const kind of ["ember", "spark", "star", "royal", "slash", "bolt", "shockwave", "feather", "leaf", "inkCloud"]) {
    api.clearParticles();
    api.pushParticle({ x: 150, y: 260, vx: -3, vy: -1.5, life: 18, maxLife: 24, color: "#38bdf8", subColor: "#fde047", kind, size: 12, seed: 3 });
    api.resetMetrics();
    api.drawParticles();
    assert.ok(api.getMetrics().pathOps >= 1, `Particle kind '${kind}' must emit stylized geometry`);
  }
});

test("test_fluid_calligraphic_ribbon_trail_lifecycle", () => {
  const api = createVfxSandbox();
  api.setSkin("cyberPrime", "prime");
  api.startGame(true);

  for (let i = 0; i < 20; i++) {
    api.update(1);
  }
  const stPlay = api.getState();
  assert.ok(Array.isArray(stPlay.birdRibbonTrail), "birdRibbonTrail array must exist");
  assert.ok(stPlay.birdRibbonTrail.length >= 10 && stPlay.birdRibbonTrail.length <= 16, `birdRibbonTrail length (${stPlay.birdRibbonTrail.length}) must stay in [10, 16]`);

  for (const skinId of ["classic", "cyberPrime", "kitsuneSpirit", "celestialFallen", "twinDragon", "shinobiShogun", "anubisHorus"]) {
    api.setSkin(skinId);
    api.resetMetrics();
    api.drawBirdRibbonTrail();
    assert.ok(api.getMetrics().pathOps >= 6, `drawBirdRibbonTrail for ${skinId} must draw multi-layer contrast ribbon`);
  }

  api.goHome();
  assert.equal(api.getState().birdRibbonTrail.length, 0, "goHome must reset birdRibbonTrail");
});

test("test_twelve_exclusive_signature_vfx_for_six_dual_skins", () => {
  const api = createVfxSandbox();
  const seenKinds = new Set();

  for (const spec of SIGNATURE_CASES) {
    assert.ok(!seenKinds.has(spec.kind), `Signature kind ${spec.kind} must be unique across all 12 forms`);
    seenKinds.add(spec.kind);

    api.setSkin(spec.id, spec.form);
    api.clearParticles();
    api.triggerSkinFlapSkill();
    const afterFlap = api.getState().particles;
    assert.ok(
      afterFlap.some(p => p.kind === spec.kind),
      `${spec.id} (${spec.form}) flap must spawn exclusive signature VFX '${spec.kind}'`
    );

    // Toggle back and forth so toggleDualForm spawns signature VFX too
    api.clearParticles();
    api.toggleDualForm(spec.id);
    api.toggleDualForm(spec.id);
    assert.ok(
      api.getState().particles.some(p => p.kind === spec.kind),
      `${spec.id} (${spec.form}) transform must spawn exclusive signature VFX '${spec.kind}'`
    );

    // Ensure update(1) + drawParticles() handle this signature kind cleanly
    api.resetMetrics();
    api.update(1);
    api.drawParticles();
    assert.ok(api.getMetrics().pathOps >= 4, `Signature kind '${spec.kind}' must render multi-stroke art`);
  }
});

test("test_post_fx_impact_pulse_and_boss_projectile_contrast", () => {
  const api = createVfxSandbox();
  api.setSkin("shinobiShogun", "oni");
  api.triggerPostFxPulse("#ef4444", 0.9);
  const pulse0 = api.getState().postFxPulse;
  assert.ok(pulse0 > 0.5, "triggerPostFxPulse must activate postFxPulse");

  api.resetMetrics();
  api.drawPostFxPulse();
  const postM = api.getMetrics();
  assert.ok(postM.gradientCount >= 1, "drawPostFxPulse must render radial edge vignette gradient");
  assert.ok(postM.pathOps >= 8, "drawPostFxPulse must render high-contrast corner speed cuts");

  api.update(1);
  assert.ok(api.getState().postFxPulse < pulse0, "update(1) must smoothly decay postFxPulse");

  // Boss projectile contrast backing
  api.setSkin("cyberPrime", "nemesis");
  api.spawnPlayerAttack(true);
  api.update(1);
  api.resetMetrics();
  api.drawPlayerProjectiles();
  assert.ok(api.getMetrics().pathOps >= 4, "Boss projectiles must render contrast backing + core");
});

test("test_skin_back_motif_replaces_white_ring", () => {
  const api = createVfxSandbox();
  for (const spec of SIGNATURE_CASES) {
    api.setSkin(spec.id, spec.form);
    api.resetMetrics();
    api.drawSkinBackMotif(spec.id, 1);
    const mMotif = api.getMetrics();
    assert.ok(mMotif.pathOps >= 2, `${spec.id} (${spec.form}) drawSkinBackMotif must emit thematic vector strokes (pathOps=${mMotif.pathOps})`);

    api.resetMetrics();
    api.drawBird();
    assert.ok(api.getMetrics().pathOps >= 8, `${spec.id} (${spec.form}) drawBird must render bird + back motif cleanly`);
  }
});
