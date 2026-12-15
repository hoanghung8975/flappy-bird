const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

function createFeaturesSandbox() {
  const noop = () => {};
  const ctxProxy = new Proxy({}, {
    get(_t, p) {
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      if (p === "canvas") return { width: 420, height: 844 };
      return noop;
    },
    set() { return true; }
  });
  const canvas = {
    width: 420, height: 844, style: {},
    getContext: () => ctxProxy,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 844 }),
    addEventListener: noop
  };
  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError, parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth: 390, innerHeight: 844, devicePixelRatio: 3,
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
    `\nwindow.__featTest = {
      skins,
      specialSkins,
      skinOrder,
      skinForms,
      startGame,
      update,
      draw,
      toggleDualForm,
      drawBirdAt,
      drawShowcaseCard,
      drawBonusUI,
      emitSkinTrailParticle,
      triggerSkinFlapSkill,
      drawPlayerProjectiles,
      spawnPlayerAttack,
      updateActiveBonus,
      endBonus,
      collectCoin,
      setTransformFlash: (val) => { transformFlash = val; },
      getState: () => ({
        state, selectedMode, selectedMap, bird, coins, floatingTexts,
        shieldInvuln, wallet, bonusPhase, activeBonusType,
        bonusCoinsEarned: typeof bonusCoinsEarned !== "undefined" ? bonusCoinsEarned : undefined,
        equippedSkin, playerProjectiles, particles
      }),
      setupActiveBonus: (type = "standard") => {
        selectedMode = "classic";
        selectedMap = "default";
        startGame();
        state = "playing";
        bonusPhase = "active";
        activeBonusType = type;
        bonusMaxDuration = 300;
        bonusTimer = 200;
        if (typeof bonusCoinsEarned !== "undefined") bonusCoinsEarned = 0;
        coins = [];
      },
      setupMetro: (mode, phase) => {
        selectedMode = mode;
        selectedMap = "metroStreet";
        startGame();
        state = "playing";
        streetLightPhase = phase;
        streetLightTimer = 180;
      },
      setSkin: (id) => {
        equippedSkin = id;
        ownedSkins.add(id);
        state = "playing";
        selectedMode = "bossRaid";
      }
    };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });
  return sandbox.__featTest;
}

test("test_bonus_round_optimizations", () => {
  const api = createFeaturesSandbox();
  api.setupActiveBonus("standard");

  const st0 = api.getState();
  assert.equal(st0.bonusCoinsEarned, 0, "bonusCoinsEarned must initialize to 0");

  // Coin 50px away from bird in standard bonus must be gently pulled closer
  const coinStartX = st0.bird.x + 50;
  st0.coins.push({ x: coinStartX, y: st0.bird.y, radius: 13, phase: 0, collected: false, isFire: false, isJackpot: false });
  api.updateActiveBonus(1, { gravity: 0.26, flapStrength: -5.8, maxFallSpeed: 5.6 }, 3.0);
  const movedCoin = api.getState().coins[0];
  assert.ok(movedCoin, "Nearby coin should still exist or be collected");
  if (!movedCoin.collected) {
    assert.ok(movedCoin.x < coinStartX - 3.0, "Standard bonus must gently pull nearby coins (<68px) faster than base scroll speed");
  }

  // Collecting a coin increments bonusCoinsEarned
  const c = { x: st0.bird.x, y: st0.bird.y, radius: 13, phase: 0, collected: false, isFire: false, isJackpot: true };
  api.collectCoin(c);
  assert.equal(api.getState().bonusCoinsEarned, 3, "Collecting x3 coin in bonus round must increment bonusCoinsEarned by 3");

  api.drawBonusUI();

  // endBonus grants post-bonus grace invulnerability and floating summary
  api.endBonus();
  const stEnd = api.getState();
  assert.ok(stEnd.shieldInvuln >= 60, "endBonus must grant at least 60 frames (1s) of grace invulnerability");
  assert.equal(stEnd.bonusCoinsEarned, 0, "endBonus must reset bonusCoinsEarned");
  assert.ok(
    stEnd.floatingTexts.some(ft => ft.text.includes("BONUS")),
    "endBonus must show BONUS earned summary floating text"
  );
});

test("test_metroStreet_visual_traffic_light_widget", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  assert.ok(gameJs.includes("function drawStreetLightWidget("), "game.js must define visual drawStreetLightWidget()");

  const api = createFeaturesSandbox();
  for (const mode of ["classic", "tapGlide"]) {
    for (const phase of ["green", "yellow", "red"]) {
      api.setupMetro(mode, phase);
      api.draw();
    }
  }
});

test("test_transformers_dual_form_skin_cyberPrime", () => {
  const api = createFeaturesSandbox();
  const cp = api.skins.cyberPrime;
  assert.ok(cp, "skins.cyberPrime must be defined");
  assert.equal(cp.price, 10000, "cyberPrime must unlock with 10,000 coins matching dual-form peers");
  assert.equal(cp.unlockScore, 0, "cyberPrime must be coin-unlocked (unlockScore: 0)");
  assert.equal(cp.dualForm, true, "cyberPrime must have dualForm: true");
  assert.equal(cp.tier, 9, "cyberPrime must be tier 9");
  assert.ok(api.specialSkins.includes("cyberPrime"), "specialSkins must include cyberPrime");
  assert.ok(api.skinOrder.includes("cyberPrime"), "skinOrder must include cyberPrime");
  assert.equal(api.skinForms.cyberPrime, "prime", "cyberPrime must default to 'prime' form");

  api.setSkin("cyberPrime");
  api.toggleDualForm("cyberPrime");
  assert.equal(api.skinForms.cyberPrime, "nemesis", "First toggleDualForm must switch cyberPrime to 'nemesis'");
  api.toggleDualForm("cyberPrime");
  assert.equal(api.skinForms.cyberPrime, "prime", "Second toggleDualForm must switch cyberPrime back to 'prime'");

  for (const form of ["prime", "nemesis"]) {
    api.skinForms.cyberPrime = form;
    api.setTransformFlash(0.8);
    api.drawBirdAt(150, 250, 1, 0, "cyberPrime");
    api.setTransformFlash(0);
    api.drawShowcaseCard("cyberPrime", false);
    api.emitSkinTrailParticle(cp);
    api.triggerSkinFlapSkill();
    api.spawnPlayerAttack(false);
    api.spawnPlayerAttack(true);
    api.drawPlayerProjectiles();
    const projs = api.getState().playerProjectiles;
    const latest = projs[projs.length - 1];
    assert.ok(latest, `cyberPrime (${form}) must fire Boss Raid projectile`);
    if (form === "nemesis") {
      assert.equal(latest.style, "heavyFusionCannon", "Nemesis heavy attack must use heavyFusionCannon");
      assert.equal(latest.color1, "#a855f7", "Nemesis form must fire violet Dark Fusion projectile");
    } else {
      assert.equal(latest.style, "heavyIonCannon", "Prime heavy attack must use heavyIonCannon");
      assert.equal(latest.color1, "#38bdf8", "Prime form must fire cyan Ion Cannon projectile");
    }
  }
});
