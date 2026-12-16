const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

function createDualFormsSandbox() {
  const noop = () => {};
  const store = {};
  const metrics = { pathOps: 0, gradientCount: 0 };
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
        return () => { metrics.pathOps++; };
      }
      return noop;
    },
    set() { return true; }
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
    `\nwindow.__dualTest = {
      skins,
      specialSkins,
      skinOrder,
      skinForms,
      startGame,
      toggleDualForm,
      drawBirdAt,
      drawBird,
      drawShowcaseCard,
      emitSkinTrailParticle,
      triggerSkinFlapSkill,
      spawnPlayerAttack,
      drawPlayerProjectiles,
      spawnHitImpact,
      spawnSkinDeathEffect,
      setTransformFlash: (val) => { transformFlash = val; },
      setSkin: (id) => {
        equippedSkin = id;
        ownedSkins.add(id);
        state = "playing";
        selectedMode = "bossRaid";
      },
      clearLists: () => {
        particles.length = 0;
        playerProjectiles.length = 0;
        floatingTexts.length = 0;
      },
      getState: () => ({
        bird: { ...bird }, particles, playerProjectiles, floatingTexts, boss: { x: 320, y: 300, radius: 40 }
      })
    };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });
  sandbox.__dualTest.resetMetrics = () => {
    metrics.pathOps = 0;
    metrics.gradientCount = 0;
  };
  sandbox.__dualTest.getMetrics = () => ({ ...metrics });
  return sandbox.__dualTest;
}

const NEW_DUAL_SKINS = [
  { id: "kitsuneSpirit", forms: ["celestial", "crimson"] },
  { id: "celestialFallen", forms: ["angel", "demon"] },
  { id: "twinDragon", forms: ["jade", "obsidian"] },
  { id: "shinobiShogun", forms: ["shinobi", "oni"] },
  { id: "anubisHorus", forms: ["horus", "anubis"] }
];

test("test_cyberPrime_upgraded_vfx_and_distinct_boss_weapons", () => {
  const api = createDualFormsSandbox();
  api.setSkin("cyberPrime");

  for (const form of ["prime", "nemesis"]) {
    api.skinForms.cyberPrime = form;
    api.clearLists();
    api.emitSkinTrailParticle(api.skins.cyberPrime);
    api.triggerSkinFlapSkill();
    assert.ok(api.getState().particles.length >= 14, `cyberPrime (${form}) upgraded flap + trail must emit >= 14 particles`);

    api.clearLists();
    api.spawnPlayerAttack(false);
    api.spawnPlayerAttack(true);
    const projs = api.getState().playerProjectiles;
    assert.ok(projs.length >= 3, `cyberPrime (${form}) heavy attack must include Matrix/Chaos companion salvo`);

    const primaryHeavy = projs.find(p => p.isHeavy);
    assert.ok(primaryHeavy, `cyberPrime (${form}) must spawn heavy projectile`);
    api.drawPlayerProjectiles();
    api.spawnHitImpact(primaryHeavy, api.getState().boss);
    api.drawBird();
  }

  // Ensure heavyIonCannon & heavyFusionCannon have dedicated branches in drawPlayerProjectiles and spawnHitImpact
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  assert.ok(gameJs.includes('style.includes("ioncannon")') && gameJs.includes('style.includes("fusioncannon")'));
  const hitBody = gameJs.slice(gameJs.indexOf("function spawnHitImpact("), gameJs.indexOf("function handleBossPlayerHit("));
  assert.ok(hitBody.includes("ioncannon") && hitBody.includes("fusioncannon"), "spawnHitImpact must handle cyberPrime ioncannon & fusioncannon distinctly");
});

test("test_five_new_dual_form_skins_complete_lifecycle", () => {
  const api = createDualFormsSandbox();
  const seenWeaponStyles = new Set(["ionCannon", "heavyIonCannon", "fusionCannon", "heavyFusionCannon"]);

  for (const spec of NEW_DUAL_SKINS) {
    const sk = api.skins[spec.id];
    assert.ok(sk, `Skin ${spec.id} must be registered in skins`);
    assert.equal(sk.price, 10000, `${spec.id} must cost 10,000 coins like dual-form peers`);
    assert.equal(sk.unlockScore, 0, `${spec.id} must be coin-unlocked`);
    assert.equal(sk.dualForm, true, `${spec.id} must have dualForm: true`);
    assert.equal(sk.tier, 9, `${spec.id} must be tier 9`);
    assert.ok(api.specialSkins.includes(spec.id), `specialSkins must include ${spec.id}`);
    assert.ok(api.skinOrder.includes(spec.id), `skinOrder must include ${spec.id}`);
    assert.equal(api.skinForms[spec.id], spec.forms[0], `${spec.id} must default to ${spec.forms[0]}`);

    api.setSkin(spec.id);
    api.toggleDualForm(spec.id);
    assert.equal(api.skinForms[spec.id], spec.forms[1], `${spec.id} must toggle to ${spec.forms[1]}`);
    api.toggleDualForm(spec.id);
    assert.equal(api.skinForms[spec.id], spec.forms[0], `${spec.id} must toggle back to ${spec.forms[0]}`);

    for (const form of spec.forms) {
      api.skinForms[spec.id] = form;
      api.clearLists();
      api.setTransformFlash(0.7);
      api.resetMetrics();
      api.drawBirdAt(150, 260, 1, 0, spec.id);
      const drawMetrics = api.getMetrics();
      assert.ok(drawMetrics.pathOps >= 20, `${spec.id} (${form}) must render AAA multi-layer geometry (pathOps=${drawMetrics.pathOps} >= 20)`);
      assert.ok(drawMetrics.gradientCount >= 1, `${spec.id} (${form}) must use multi-stop gradients (gradientCount=${drawMetrics.gradientCount} >= 1)`);
      api.setTransformFlash(0);
      api.drawBird();
      api.drawShowcaseCard(spec.id, false);
      api.emitSkinTrailParticle(sk);
      api.triggerSkinFlapSkill();
      assert.ok(api.getState().particles.length >= 8, `${spec.id} (${form}) must emit distinct flap/trail particles`);

      api.clearLists();
      api.spawnPlayerAttack(false);
      const normProj = api.getState().playerProjectiles[0];
      assert.ok(normProj, `${spec.id} (${form}) must fire Boss normal projectile`);
      assert.notEqual(normProj.style, "feather", `${spec.id} (${form}) must NOT share generic feather bullet`);
      assert.ok(!seenWeaponStyles.has(normProj.style), `Normal weapon style ${normProj.style} for ${spec.id} (${form}) must be unique`);
      seenWeaponStyles.add(normProj.style);

      api.spawnPlayerAttack(true);
      const heavyProj = api.getState().playerProjectiles.find(p => p.isHeavy);
      assert.ok(heavyProj, `${spec.id} (${form}) must fire Boss heavy projectile`);
      assert.notEqual(heavyProj.style, normProj.style, `${spec.id} (${form}) heavy style must differ from normal`);
      assert.ok(!seenWeaponStyles.has(heavyProj.style), `Heavy weapon style ${heavyProj.style} for ${spec.id} (${form}) must be unique`);
      seenWeaponStyles.add(heavyProj.style);

      api.drawPlayerProjectiles();
      api.spawnHitImpact(heavyProj, api.getState().boss);
      api.spawnSkinDeathEffect(spec.id, "impact");
    }
  }
});
