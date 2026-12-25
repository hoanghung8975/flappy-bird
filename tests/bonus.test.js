const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

const ALL_MAPS = [
  "default", "hell", "heaven", "abyssalSea", "spaceStation",
  "cyberCity", "mysticForest", "clockworkRealm", "metroStreet"
];
const ALL_TIERS = ["standard", "magnet", "turbo", "jackpot"];
const FORBIDDEN_PARTICLES = new Set(["shockwave", "timeRing", "implosion", "pixelShockwave"]);

function createBonusSandbox({ vw = 390, vh = 844, map = "default", level = "normal" } = {}) {
  const noop = () => {};
  const spy = {
    saveDepth: 0,
    maxSaveDepth: 0,
    saveCalls: 0,
    restoreCalls: 0,
    maxShadowBlur: 0,
    textDraws: [],
    roundedRectCalls: [],
    fillRectCalls: [],
    reset() {
      this.saveDepth = 0;
      this.maxSaveDepth = 0;
      this.saveCalls = 0;
      this.restoreCalls = 0;
      this.maxShadowBlur = 0;
      this.textDraws = [];
      this.roundedRectCalls = [];
      this.fillRectCalls = [];
    }
  };

  let curTransform = [1, 0, 0, 1, 0, 0];
  const ctxState = { shadowBlur: 0, globalAlpha: 1, font: "12px Arial", textAlign: "left", textBaseline: "alphabetic", fillStyle: "#000", strokeStyle: "#000", lineWidth: 1 };
  const ctxProxy = new Proxy(ctxState, {
    get(target, prop) {
      if (prop === "save") {
        return () => {
          spy.saveCalls++;
          spy.saveDepth++;
          if (spy.saveDepth > spy.maxSaveDepth) spy.maxSaveDepth = spy.saveDepth;
        };
      }
      if (prop === "restore") {
        return () => {
          spy.restoreCalls++;
          spy.saveDepth--;
        };
      }
      if (prop === "measureText") return (s) => ({ width: String(s || "").length * 6.5 });
      if (prop === "createLinearGradient" || prop === "createRadialGradient") {
        return () => ({ addColorStop: noop });
      }
      if (prop === "fillText" || prop === "strokeText") {
        return (txt, x, y) => {
          spy.textDraws.push({ txt: String(txt), x, y, align: target.textAlign, font: target.font });
        };
      }
      if (prop === "fillRect" || prop === "strokeRect") {
        return (x, y, w, h) => {
          spy.fillRectCalls.push({ op: prop, x, y, w, h });
        };
      }
      if (prop === "getTransform") return () => ({ a: curTransform[0], b: curTransform[1], c: curTransform[2], d: curTransform[3], e: curTransform[4], f: curTransform[5] });
      if (prop === "canvas") return canvas;
      if (prop in target) return target[prop];
      return noop;
    },
    set(target, prop, value) {
      if (prop === "shadowBlur" && typeof value === "number" && value > spy.maxShadowBlur) {
        spy.maxShadowBlur = value;
      }
      target[prop] = value;
      return true;
    }
  });

  const canvas = {
    width: 420,
    height: 844,
    style: {},
    getContext: () => ctxProxy,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: sandbox.innerWidth, height: sandbox.innerHeight }),
    addEventListener: noop
  };

  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError, parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth: vw, innerHeight: vh, devicePixelRatio: 2,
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
  const exportHook = `
window.__bonusTest = {
  spy: null,
  consts: {
    BONUS_TRIGGER_SCORE: typeof BONUS_TRIGGER_SCORE !== "undefined" ? BONUS_TRIGGER_SCORE : undefined,
    BONUS_DURATION: typeof BONUS_DURATION !== "undefined" ? BONUS_DURATION : undefined,
    MAGNET_DURATION: typeof MAGNET_DURATION !== "undefined" ? MAGNET_DURATION : undefined,
    TURBO_DURATION: typeof TURBO_DURATION !== "undefined" ? TURBO_DURATION : undefined,
    JACKPOT_DURATION: typeof JACKPOT_DURATION !== "undefined" ? JACKPOT_DURATION : undefined,
    PORTAL_SUCTION_FRAMES: typeof PORTAL_SUCTION_FRAMES !== "undefined" ? PORTAL_SUCTION_FRAMES : undefined,
    PORTAL_SWEEP_FRAMES: typeof PORTAL_SWEEP_FRAMES !== "undefined" ? PORTAL_SWEEP_FRAMES : undefined,
    PORTAL_DURATION: typeof PORTAL_DURATION !== "undefined" ? PORTAL_DURATION : undefined,
    RIFT_SUCTION_TIME: typeof RIFT_SUCTION_TIME !== "undefined" ? RIFT_SUCTION_TIME : undefined,
    BONUS_TIMER_HARD_CAP: typeof BONUS_TIMER_HARD_CAP !== "undefined" ? BONUS_TIMER_HARD_CAP : undefined,
    BONUS_DIFFICULTY_MULT: typeof BONUS_DIFFICULTY_MULT !== "undefined" ? BONUS_DIFFICULTY_MULT : undefined
  },
  getBonusMapTheme: typeof getBonusMapTheme === "function" ? getBonusMapTheme : undefined,
  getBonusPlayBand: typeof getBonusPlayBand === "function" ? getBonusPlayBand : undefined,
  getPortalStartX: typeof getPortalStartX === "function" ? getPortalStartX : undefined,
  getPortalX: typeof getPortalX === "function" ? getPortalX : undefined,
  computeBonusWaveDuration: typeof computeBonusWaveDuration === "function" ? computeBonusWaveDuration : undefined,
  pushFormationCoins: typeof pushFormationCoins === "function" ? pushFormationCoins : undefined,
  buildBonusFormation: typeof buildBonusFormation === "function" ? buildBonusFormation : undefined,
  spawnBonusPropsForWave: typeof spawnBonusPropsForWave === "function" ? spawnBonusPropsForWave : undefined,
  triggerBonusProp: typeof triggerBonusProp === "function" ? triggerBonusProp : undefined,
  updateBonusProps: typeof updateBonusProps === "function" ? updateBonusProps : undefined,
  getBonusComboMultiplier: typeof getBonusComboMultiplier === "function" ? getBonusComboMultiplier : undefined,
  computeBonusCoinValue: typeof computeBonusCoinValue === "function" ? computeBonusCoinValue : undefined,
  evaluateBonusRank: typeof evaluateBonusRank === "function" ? evaluateBonusRank : undefined,
  drawBonusBackground: typeof drawBonusBackground === "function" ? drawBonusBackground : undefined,
  drawBonusProps: typeof drawBonusProps === "function" ? drawBonusProps : undefined,
  drawBonusSummaryBanner: typeof drawBonusSummaryBanner === "function" ? drawBonusSummaryBanner : undefined,
  drawPortalWall,
  drawBonusTint,
  drawBonusUI,
  drawCoin,
  drawBird,
  draw,
  update,
  startGame,
  resetBonusState,
  startPortal,
  updatePortalPhase,
  updateActiveBonus,
  collectCoin,
  endBonus,
  currentPipeSpeed,
  currentPhysics,
  resizeCanvas,
  hasActiveBirdBuffOrShield,
  setViewport: (nw, nh) => {
    window.innerWidth = nw;
    window.innerHeight = nh;
    resizeCanvas();
  },
  setConfig: (cfg = {}) => {
    if (cfg.map !== undefined) selectedMap = cfg.map;
    if (cfg.level !== undefined) selectedLevel = cfg.level;
    if (cfg.mode !== undefined) selectedMode = cfg.mode;
    if (cfg.state !== undefined) state = cfg.state;
    if (cfg.score !== undefined) score = cfg.score;
    if (cfg.nextBonusScore !== undefined) nextBonusScore = cfg.nextBonusScore;
    if (cfg.bonusPhase !== undefined) bonusPhase = cfg.bonusPhase;
    if (cfg.activeBonusType !== undefined) activeBonusType = cfg.activeBonusType;
    if (cfg.bonusTimer !== undefined) bonusTimer = cfg.bonusTimer;
    if (cfg.bonusMaxDuration !== undefined) bonusMaxDuration = cfg.bonusMaxDuration;
    if (cfg.portalTimer !== undefined) portalTimer = cfg.portalTimer;
    if (cfg.isJackpotPortal !== undefined) isJackpotPortal = cfg.isJackpotPortal;
    if (cfg.bonusCoinsEarned !== undefined) bonusCoinsEarned = cfg.bonusCoinsEarned;
    if (cfg.bonusCoinsSpawned !== undefined && typeof bonusCoinsSpawned !== "undefined") bonusCoinsSpawned = cfg.bonusCoinsSpawned;
    if (cfg.bonusCoinsCollected !== undefined && typeof bonusCoinsCollected !== "undefined") bonusCoinsCollected = cfg.bonusCoinsCollected;
    if (cfg.bonusRankProgressBoost !== undefined && typeof bonusRankProgressBoost !== "undefined") bonusRankProgressBoost = cfg.bonusRankProgressBoost;
    if (cfg.bonusRoundCount !== undefined && typeof bonusRoundCount !== "undefined") bonusRoundCount = cfg.bonusRoundCount;
    if (cfg.bonusCombo !== undefined && typeof bonusCombo !== "undefined") bonusCombo = cfg.bonusCombo;
    if (cfg.bonusMaxCombo !== undefined && typeof bonusMaxCombo !== "undefined") bonusMaxCombo = cfg.bonusMaxCombo;
    if (cfg.bonusComboTimer !== undefined && typeof bonusComboTimer !== "undefined") bonusComboTimer = cfg.bonusComboTimer;
    if (cfg.bonusFreezeTimer !== undefined && typeof bonusFreezeTimer !== "undefined") bonusFreezeTimer = cfg.bonusFreezeTimer;
    if (cfg.bonusValueMultTimer !== undefined && typeof bonusValueMultTimer !== "undefined") bonusValueMultTimer = cfg.bonusValueMultTimer;
    if (cfg.bonusUpgradeTimer !== undefined && typeof bonusUpgradeTimer !== "undefined") bonusUpgradeTimer = cfg.bonusUpgradeTimer;
    if (cfg.bonusPullBoostTimer !== undefined && typeof bonusPullBoostTimer !== "undefined") bonusPullBoostTimer = cfg.bonusPullBoostTimer;
    if (cfg.bonusGravityBoostTimer !== undefined && typeof bonusGravityBoostTimer !== "undefined") bonusGravityBoostTimer = cfg.bonusGravityBoostTimer;
    if (cfg.bonusFunnelTimer !== undefined && typeof bonusFunnelTimer !== "undefined") bonusFunnelTimer = cfg.bonusFunnelTimer;
    if (cfg.bonusShield !== undefined && typeof bonusShield !== "undefined") bonusShield = cfg.bonusShield;
    if (cfg.heavenShield !== undefined) heavenShield = cfg.heavenShield;
    if (cfg.shieldInvuln !== undefined) shieldInvuln = cfg.shieldInvuln;
    if (cfg.cyberWarpPipesLeft !== undefined) cyberWarpPipesLeft = cfg.cyberWarpPipesLeft;
    if (cfg.hyperTimer !== undefined) hyperTimer = cfg.hyperTimer;
    if (cfg.streetLightPhase !== undefined) streetLightPhase = cfg.streetLightPhase;
    if (cfg.bonusSummaryBanner !== undefined && typeof bonusSummaryBanner !== "undefined") bonusSummaryBanner = cfg.bonusSummaryBanner;
    if (cfg.coins !== undefined) coins = cfg.coins;
    if (cfg.pipes !== undefined) pipes = cfg.pipes;
    if (cfg.particles !== undefined) particles = cfg.particles;
    if (cfg.bonusProps !== undefined && typeof bonusProps !== "undefined") bonusProps = cfg.bonusProps;
    if (cfg.birdY !== undefined) bird.y = cfg.birdY;
    if (cfg.birdVy !== undefined) bird.velocity = cfg.birdVy;
    if (cfg.worldTime !== undefined) worldTime = cfg.worldTime;
    if (cfg.wallet !== undefined) wallet = cfg.wallet;
  },
  dirtyBonusState: () => {
    if (typeof bonusRoundCount !== "undefined") bonusRoundCount = 3;
    if (typeof bonusCombo !== "undefined") bonusCombo = 18;
    if (typeof bonusMaxCombo !== "undefined") bonusMaxCombo = 25;
    if (typeof bonusComboTimer !== "undefined") bonusComboTimer = 40;
    if (typeof bonusCoinsSpawned !== "undefined") bonusCoinsSpawned = 50;
    if (typeof bonusCoinsCollected !== "undefined") bonusCoinsCollected = 42;
    if (typeof bonusRankProgressBoost !== "undefined") bonusRankProgressBoost = 0.05;
    if (typeof bonusProps !== "undefined") bonusProps = [{ id: "woodenChest", x: 300, y: 200 }];
    if (typeof bonusFreezeTimer !== "undefined") bonusFreezeTimer = 50;
    if (typeof bonusValueMultTimer !== "undefined") bonusValueMultTimer = 60;
    if (typeof bonusUpgradeTimer !== "undefined") bonusUpgradeTimer = 70;
    if (typeof bonusPullBoostTimer !== "undefined") bonusPullBoostTimer = 80;
    if (typeof bonusGravityBoostTimer !== "undefined") bonusGravityBoostTimer = 90;
    if (typeof bonusFunnelTimer !== "undefined") bonusFunnelTimer = 100;
    if (typeof bonusShield !== "undefined") bonusShield = true;
    if (typeof bonusSummaryBanner !== "undefined") bonusSummaryBanner = { rank: "S", timer: 100, maxTimer: 160 };
  },
  getState: () => ({
    W, H, groundY, state, selectedMode, selectedMap, selectedLevel,
    bird, coins, pipes, particles, floatingTexts,
    wallet, score, nextBonusScore,
    shieldInvuln, heavenShield, cyberWarpPipesLeft, hyperTimer, streetLightPhase,
    bonusPhase, activeBonusType, bonusTimer, bonusMaxDuration,
    bonusCoinsEarned, portalTimer, isJackpotPortal, portalPassed,
    portalStartX: typeof portalStartX !== "undefined" ? portalStartX : undefined,
    bonusRoundCount: typeof bonusRoundCount !== "undefined" ? bonusRoundCount : undefined,
    bonusCombo: typeof bonusCombo !== "undefined" ? bonusCombo : undefined,
    bonusMaxCombo: typeof bonusMaxCombo !== "undefined" ? bonusMaxCombo : undefined,
    bonusComboTimer: typeof bonusComboTimer !== "undefined" ? bonusComboTimer : undefined,
    bonusCoinsSpawned: typeof bonusCoinsSpawned !== "undefined" ? bonusCoinsSpawned : undefined,
    bonusCoinsCollected: typeof bonusCoinsCollected !== "undefined" ? bonusCoinsCollected : undefined,
    bonusRankProgressBoost: typeof bonusRankProgressBoost !== "undefined" ? bonusRankProgressBoost : undefined,
    bonusProps: typeof bonusProps !== "undefined" ? bonusProps : undefined,
    bonusFreezeTimer: typeof bonusFreezeTimer !== "undefined" ? bonusFreezeTimer : undefined,
    bonusValueMultTimer: typeof bonusValueMultTimer !== "undefined" ? bonusValueMultTimer : undefined,
    bonusUpgradeTimer: typeof bonusUpgradeTimer !== "undefined" ? bonusUpgradeTimer : undefined,
    bonusPullBoostTimer: typeof bonusPullBoostTimer !== "undefined" ? bonusPullBoostTimer : undefined,
    bonusGravityBoostTimer: typeof bonusGravityBoostTimer !== "undefined" ? bonusGravityBoostTimer : undefined,
    bonusFunnelTimer: typeof bonusFunnelTimer !== "undefined" ? bonusFunnelTimer : undefined,
    bonusShield: typeof bonusShield !== "undefined" ? bonusShield : undefined,
    bonusSummaryBanner: typeof bonusSummaryBanner !== "undefined" ? bonusSummaryBanner : undefined
  })
};\n`;

  const patched = gameCode.replace(/\n\s*requestAnimationFrame\(gameLoop\);\s*$/, "\n" + exportHook);
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });
  const api = sandbox.__bonusTest;
  api.spy = spy;
  api.setConfig({ mode: "classic", map, level });
  api.startGame();
  api.setConfig({ state: "playing", map, level, mode: "classic" });
  spy.reset();
  return api;
}

test("test_bonus_themes_constants_and_reset", () => {
  const api = createBonusSandbox();
  assert.equal(api.consts.PORTAL_SUCTION_FRAMES, 24);
  assert.equal(api.consts.PORTAL_SWEEP_FRAMES, 80);
  assert.equal(api.consts.PORTAL_DURATION, api.consts.PORTAL_SUCTION_FRAMES + api.consts.PORTAL_SWEEP_FRAMES);
  assert.equal(api.consts.BONUS_DURATION, 330);
  assert.equal(api.consts.MAGNET_DURATION, 300);
  assert.equal(api.consts.TURBO_DURATION, 300);
  assert.equal(api.consts.JACKPOT_DURATION, 510);
  assert.equal(api.consts.BONUS_TIMER_HARD_CAP, 720);
  assert.deepEqual({ ...api.consts.BONUS_DIFFICULTY_MULT }, { easy: 1.0, normal: 1.1, hard: 1.25 });
  assert.equal(typeof api.getBonusMapTheme, "function");

  for (const id of ALL_MAPS) {
    const t = api.getBonusMapTheme(id);
    assert.ok(t && t.realmName && t.skyTop && t.skyMid && t.skyBot && t.motif && t.primaryProp && t.primaryProp.primitive, `Missing theme for ${id}`);
    assert.ok(["burst", "gate", "modifier", "field"].includes(t.primaryProp.primitive), `Invalid primitive for ${id}`);
    if (t.secondaryProp) {
      assert.ok(["burst", "gate", "modifier", "field"].includes(t.secondaryProp.primitive), `Invalid secondary primitive for ${id}`);
    }
  }
  assert.equal(api.getBonusMapTheme("hell").defaultFireCoins, true);

  api.dirtyBonusState();
  assert.equal(api.hasActiveBirdBuffOrShield(), true, "bonusShield must light up hasActiveBirdBuffOrShield()");
  api.resetBonusState();
  const s = api.getState();
  assert.equal(s.bonusRoundCount, 0);
  assert.equal(s.bonusCombo, 0);
  assert.equal(s.bonusMaxCombo, 0);
  assert.equal(s.bonusComboTimer, 0);
  assert.equal(s.bonusCoinsSpawned, 0);
  assert.equal(s.bonusCoinsCollected, 0);
  assert.equal(s.bonusRankProgressBoost, 0);
  assert.equal(s.bonusProps.length, 0);
  assert.equal(s.bonusFreezeTimer, 0);
  assert.equal(s.bonusValueMultTimer, 0);
  assert.equal(s.bonusUpgradeTimer, 0);
  assert.equal(s.bonusPullBoostTimer, 0);
  assert.equal(s.bonusGravityBoostTimer, 0);
  assert.equal(s.bonusFunnelTimer, 0);
  assert.equal(s.bonusShield, false);
  assert.equal(s.bonusSummaryBanner, null);
});

test("test_bonus_viewport_scale_and_portal_timing", () => {
  for (const vp of [{ vw: 390, vh: 844, name: "Mobile" }, { vw: 1360, vh: 720, name: "PC" }]) {
    const api = createBonusSandbox({ vw: vp.vw, vh: vp.vh, map: "default", level: "normal" });
    api.startPortal();
    const st0 = api.getState();
    assert.equal(typeof api.getPortalStartX, "function", `${vp.name}: missing getPortalStartX`);
    assert.equal(typeof api.getBonusPlayBand, "function", `${vp.name}: missing getBonusPlayBand`);
    assert.equal(st0.portalStartX, api.getPortalStartX(), `${vp.name}: startPortal must store portalStartX`);

    // At end of suction phase, portal still stands at portalStartX
    api.setConfig({ portalTimer: api.consts.PORTAL_DURATION - api.consts.PORTAL_SUCTION_FRAMES });
    assert.equal(api.getPortalX(), st0.portalStartX, `${vp.name}: portal must wait at portalStartX during suction`);

    // At end of sweep phase, portal reaches bird.x on both viewports
    api.setConfig({ portalTimer: 0 });
    assert.ok(Math.abs(api.getPortalX() - st0.bird.x) <= 2, `${vp.name}: portal must reach bird.x at PORTAL_DURATION`);

    // Formations spawn smoothly offscreen right and stay strictly inside safe vertical band
    api.setConfig({ bonusPhase: "active", activeBonusType: "standard", coins: [] });
    const band = api.getBonusPlayBand();
    api.buildBonusFormation(api.currentPipeSpeed(), "standard");
    const coins = api.getState().coins;
    assert.ok(coins.length >= 24, `${vp.name}: formation must spawn balanced coin count`);
    for (const c of coins) {
      assert.ok(c.x >= st0.W + 20, `${vp.name}: coin spawned too close (${c.x} < ${st0.W + 20})`);
      assert.ok(c.y >= band.topY && c.y <= band.botY, `${vp.name}: coin y=${c.y} outside safe band [${band.topY}, ${band.botY}]`);
    }
  }
});

test("test_bonus_aspect_locked_waves_and_no_truncation", () => {
  const api = createBonusSandbox({ vw: 1360, vh: 720, map: "default", level: "hard" });
  const st = api.getState();
  const startX = st.W + 40;

  api.setConfig({ coins: [] });
  const resSlow = api.pushFormationCoins(2.35, 330, startX, "standard", { patternIdx: 4 });
  const widthSlow = resSlow.endX - startX;

  api.setConfig({ coins: [] });
  const resFast = api.pushFormationCoins(4.65, 330, startX, "standard", { patternIdx: 4 });
  const widthFast = resFast.endX - startX;

  assert.ok(Math.abs(widthSlow - widthFast) <= 2, `Formation width must be aspect-locked (slow=${widthSlow}, fast=${widthFast})`);

  for (const mode of ["turbo", "jackpot"]) {
    api.setConfig({ coins: [], bonusPhase: "active", activeBonusType: mode });
    const spd = api.currentPipeSpeed();
    const effSpeed = spd * (mode === "turbo" ? 1.3 : 1.25);
    api.buildBonusFormation(spd, mode);
    const s2 = api.getState();
    const maxCoinX = Math.max(...s2.coins.map(c => c.x));
    const maxOffset = maxCoinX - s2.bird.x;
    assert.ok(
      maxOffset <= effSpeed * s2.bonusMaxDuration - 60,
      `${mode}: Wave 2 truncated (maxOffset=${maxOffset.toFixed(1)}, travelBudget=${(effSpeed * s2.bonusMaxDuration).toFixed(1)})`
    );
  }
});

test("test_bonus_9_map_signature_props", () => {
  const assertNoBadParticles = (particles, ctxLabel) => {
    for (const p of particles) {
      assert.ok(!FORBIDDEN_PARTICLES.has(p.kind), `${ctxLabel}: forbidden particle kind ${p.kind}`);
    }
  };

  // default: woodenChest + rainbowStar
  {
    const api = createBonusSandbox({ map: "default" });
    const b = api.getState().bird;
    api.setConfig({
      bonusPhase: "active", activeBonusType: "standard", bonusTimer: 250, bonusMaxDuration: 330,
      coins: [{ x: b.x + 120, y: b.y, radius: 13, phase: 0, isBonus: true, coinTier: 1, isExtra: false }],
      particles: []
    });
    api.triggerBonusProp({ id: "woodenChest", primitive: "burst", x: b.x, y: b.y, radius: 22, used: false });
    assert.ok(api.getState().coins.filter(c => c.isExtra).length >= 8, "woodenChest must burst >= 8 coins");
    api.triggerBonusProp({ id: "rainbowStar", primitive: "modifier", x: b.x, y: b.y, radius: 20, used: false });
    assert.equal(api.getState().bonusUpgradeTimer, 90);
    assert.equal(api.getState().coins[0].coinTier, 2, "rainbowStar must upgrade upcoming coinTier +1");
    assertNoBadParticles(api.getState().particles, "default");
  }

  // hell: fireCore + thermalUpdraft
  {
    const api = createBonusSandbox({ map: "hell" });
    const b = api.getState().bird;
    api.setConfig({
      bonusPhase: "active", activeBonusType: "standard", bonusTimer: 250, bonusMaxDuration: 330,
      coins: [], particles: [], birdVy: 3.5,
      bonusProps: [{ id: "thermalUpdraft", primitive: "field", x: b.x, y: b.y, w: 120, radius: 60, used: false }]
    });
    api.triggerBonusProp({ id: "fireCore", primitive: "burst", x: b.x, y: b.y, radius: 22, used: false });
    const fireCoins = api.getState().coins.filter(c => c.isFire);
    assert.ok(fireCoins.length >= 9, "fireCore must burst >= 9 Fire coins");
    api.updateBonusProps(1, 3.0);
    assert.ok(api.getState().bird.velocity < 3.5, "thermalUpdraft must lift bird.velocity gently");
    assertNoBadParticles(api.getState().particles, "hell");
  }

  // heaven: angelRing + marbleChalice
  {
    const api = createBonusSandbox({ map: "heaven" });
    const b = api.getState().bird;
    api.setConfig({ bonusPhase: "active", activeBonusType: "standard", bonusTimer: 250, bonusMaxDuration: 330, coins: [], particles: [] });
    api.triggerBonusProp({ id: "angelRing", primitive: "gate", x: b.x, y: b.y, radius: 28, used: false });
    assert.equal(api.getState().bonusGravityBoostTimer, 120);
    assert.equal(api.getState().bonusPullBoostTimer, 120);
    api.triggerBonusProp({ id: "marbleChalice", primitive: "burst", x: b.x, y: b.y, radius: 22, used: false });
    assert.ok(api.getState().bonusRankProgressBoost >= 0.05, "marbleChalice must add >= 0.05 rank progress");
    assert.ok(api.getState().coins.filter(c => c.isExtra).length >= 7, "marbleChalice must burst gems");
    assertNoBadParticles(api.getState().particles, "heaven");
  }

  // abyssalSea: pearlClam
  {
    const api = createBonusSandbox({ map: "abyssalSea" });
    const b = api.getState().bird;
    api.setConfig({ bonusPhase: "active", activeBonusType: "standard", bonusTimer: 250, bonusMaxDuration: 330, coins: [], particles: [] });
    api.triggerBonusProp({ id: "pearlClam", primitive: "burst", x: b.x, y: b.y, radius: 22, used: false });
    assert.ok(api.getState().coins.some(c => c.buoyant === true), "pearlClam must release buoyant Pearl coins");
    assertNoBadParticles(api.getState().particles, "abyssalSea");
  }

  // spaceStation: crystalMeteor + plasmaRing
  {
    const api = createBonusSandbox({ map: "spaceStation" });
    const b = api.getState().bird;
    api.setConfig({ bonusPhase: "active", activeBonusType: "standard", bonusTimer: 250, bonusMaxDuration: 330, coins: [], particles: [], bonusCombo: 0 });
    api.triggerBonusProp({ id: "crystalMeteor", primitive: "burst", x: b.x, y: b.y, radius: 24, used: false });
    assert.equal(api.getState().state, "playing", "crystalMeteor must never kill player");
    assert.ok(api.getState().coins.filter(c => c.homing === true).length >= 7, "crystalMeteor must burst >= 7 homing crystals");
    assert.ok(api.getState().bonusCombo >= 3, "crystalMeteor must add +3 combo");
    assertNoBadParticles(api.getState().particles, "spaceStation");
  }

  // cyberCity: glitchCube
  {
    const api = createBonusSandbox({ map: "cyberCity" });
    const b = api.getState().bird;
    api.setConfig({
      bonusPhase: "active", activeBonusType: "standard", bonusTimer: 250, bonusMaxDuration: 330, particles: [],
      coins: Array.from({ length: 8 }, (_, i) => ({ x: b.x + 80 + i * 25, y: b.y, radius: 13, phase: 0, isBonus: true, coinTier: 1, isExtra: false }))
    });
    api.triggerBonusProp({ id: "glitchCube", primitive: "modifier", x: b.x, y: b.y, radius: 22, used: false });
    assert.equal(api.getState().bonusValueMultTimer, 90);
    assert.ok(api.getState().coins.filter(c => c.isExtra).length === 8, "glitchCube must clone up to 8 parallel coins");
    assertNoBadParticles(api.getState().particles, "cyberCity");
  }

  // mysticForest: magicFruit
  {
    const api = createBonusSandbox({ map: "mysticForest" });
    const b = api.getState().bird;
    api.setConfig({ bonusPhase: "active", activeBonusType: "standard", bonusTimer: 250, bonusMaxDuration: 330, coins: [], particles: [] });
    api.triggerBonusProp({ id: "magicFruit", primitive: "burst", x: b.x, y: b.y, radius: 22, used: false });
    assert.equal(api.getState().bonusPullBoostTimer, 120);
    assert.ok(api.getState().coins.filter(c => c.homing === true).length >= 8, "magicFruit must burst homing Firefly coins");
    assertNoBadParticles(api.getState().particles, "mysticForest");
  }

  // clockworkRealm: chronoHourglass + brassGear
  {
    const api = createBonusSandbox({ map: "clockworkRealm" });
    const b = api.getState().bird;
    api.setConfig({ bonusPhase: "active", activeBonusType: "standard", bonusTimer: 250, bonusMaxDuration: 330, coins: [], particles: [] });
    api.triggerBonusProp({ id: "chronoHourglass", primitive: "modifier", x: b.x, y: b.y, radius: 22, used: false });
    assert.equal(api.getState().bonusFreezeTimer, 90);
    api.triggerBonusProp({ id: "brassGear", primitive: "burst", x: b.x, y: b.y, radius: 24, used: false });
    assert.ok(api.getState().coins.filter(c => c.isExtra).length >= 7, "brassGear must spray radial coins");
    assertNoBadParticles(api.getState().particles, "clockworkRealm");
  }

  // metroStreet: greenLightGate
  {
    const api = createBonusSandbox({ map: "metroStreet" });
    const b = api.getState().bird;
    api.setConfig({ bonusPhase: "active", activeBonusType: "standard", bonusTimer: 250, bonusMaxDuration: 330, coins: [], particles: [] });
    api.triggerBonusProp({ id: "greenLightGate", primitive: "gate", x: b.x, y: b.y, radius: 28, used: false });
    assert.equal(api.getState().bonusValueMultTimer, 90);
    assert.equal(api.getState().bonusFunnelTimer, 120);
    assertNoBadParticles(api.getState().particles, "metroStreet");
  }
});

test("test_bonus_timer_freeze_and_boost_caps", () => {
  const api = createBonusSandbox({ map: "clockworkRealm" });
  const b = api.getState().bird;
  api.setConfig({ bonusPhase: "active", activeBonusType: "turbo", bonusTimer: 250, bonusMaxDuration: 330, coins: [], bonusProps: [], particles: [] });

  for (let i = 0; i < 5; i++) {
    api.triggerBonusProp({ id: "chronoHourglass", primitive: "modifier", x: b.x, y: b.y, radius: 22, used: false });
  }
  assert.ok(api.getState().bonusFreezeTimer <= 150, "Chrono Hourglass freeze must clamp <= 150");

  const frozenTimerBefore = api.getState().bonusTimer;
  const freezeBefore = api.getState().bonusFreezeTimer;
  api.updateActiveBonus(1, api.currentPhysics(), 3.0);
  assert.equal(api.getState().bonusTimer, frozenTimerBefore, "bonusTimer must not decrement while frozen");
  assert.equal(api.getState().bonusFreezeTimer, freezeBefore - 1, "bonusFreezeTimer must decrement while frozen");

  for (let i = 0; i < 15; i++) {
    api.triggerBonusProp({ id: "boostRing", primitive: "gate", x: b.x, y: b.y, radius: 28, used: false });
  }
  assert.ok(api.getState().bonusTimer <= api.consts.BONUS_TIMER_HARD_CAP, "boostRing must clamp bonusTimer <= BONUS_TIMER_HARD_CAP");
  for (const p of api.getState().particles) {
    assert.ok(!FORBIDDEN_PARTICLES.has(p.kind), `Forbidden particle kind ${p.kind}`);
  }
});

test("test_bonus_coin_tiers_combo_decay_and_compat", () => {
  const api = createBonusSandbox({ map: "default", level: "hard" });
  assert.equal(api.computeBonusCoinValue({ coinTier: 1 }), 1);
  assert.equal(api.computeBonusCoinValue({ coinTier: 2 }), 2);
  assert.equal(api.computeBonusCoinValue({ coinTier: 3 }), 3);
  assert.equal(api.computeBonusCoinValue({ isJackpot: true }), 3);

  api.setConfig({ map: "hell" });
  assert.equal(api.computeBonusCoinValue({ coinTier: 1 }), 2);
  assert.equal(api.computeBonusCoinValue({ coinTier: 2 }), 3);
  assert.equal(api.computeBonusCoinValue({ coinTier: 3 }), 4);

  assert.equal(api.getBonusComboMultiplier(0), 1.0);
  assert.equal(api.getBonusComboMultiplier(14), 1.0);
  assert.equal(api.getBonusComboMultiplier(15), 1.15);
  assert.equal(api.getBonusComboMultiplier(29), 1.15);
  assert.equal(api.getBonusComboMultiplier(30), 1.3);
  assert.equal(api.getBonusComboMultiplier(49), 1.3);
  assert.equal(api.getBonusComboMultiplier(50), 1.5);
  assert.equal(api.getBonusComboMultiplier(75), 1.5);

  // Compatibility with tests/features.test.js even on hard difficulty
  api.setConfig({ map: "default", level: "hard", bonusPhase: "active", bonusCoinsEarned: 0, bonusCombo: 0, bonusValueMultTimer: 0, bonusTimer: 200, bonusMaxDuration: 330 });
  api.collectCoin({ x: 100, y: 200, radius: 13, phase: 0, collected: false, isFire: false, isJackpot: true });
  assert.equal(api.getState().bonusCoinsEarned, 3, "collectCoin({isJackpot:true}) at combo 0 must remain exactly +3");

  // Fractional accumulator prevents Math.round inflation: 10 coins * 1.15x = 11 (not 10 or 20)
  api.setConfig({ map: "default", level: "normal", bonusPhase: "active", bonusCoinsEarned: 0, bonusCombo: 15, bonusValueMultTimer: 0, bonusTimer: 200, bonusMaxDuration: 330 });
  for (let i = 0; i < 10; i++) {
    api.collectCoin({ x: 100, y: 200, radius: 13, phase: 0, collected: false, isFire: false, coinTier: 1 });
  }
  assert.equal(api.getState().bonusCoinsEarned, 11, "10 x 1.15x must accumulate to 11 without Math.round inflation");

  // Additive multiplier cap: combo 1.5 + valueMult 0.5 = 2.0 (never 3.0)
  api.setConfig({ map: "default", level: "normal", bonusPhase: "active", bonusCoinsEarned: 0, bonusCombo: 60, bonusValueMultTimer: 60, bonusTimer: 200, bonusMaxDuration: 330 });
  api.collectCoin({ x: 100, y: 200, radius: 13, phase: 0, collected: false, isFire: false, coinTier: 2 });
  assert.equal(api.getState().bonusCoinsEarned, 4, "tier-2 (2) * min(2.0, 1.5 + 0.5) must equal 4");

  // Gentle combo decay: step down 1 tier (10), never wipe to 0
  api.setConfig({ bonusCombo: 24, bonusComboTimer: 90, coins: [], bonusProps: [], bonusTimer: 200 });
  for (let i = 0; i < 91; i++) {
    api.updateActiveBonus(1, api.currentPhysics(), 3.0);
  }
  assert.equal(api.getState().bonusCombo, 14, "Combo decay must step down by 10 (1 tier), not wipe to 0");
});

test("test_bonus_s_rank_shield_carryover_and_reset", () => {
  const api = createBonusSandbox({ map: "heaven", level: "normal" });
  const rS = api.evaluateBonusRank(9, 10, 0);
  assert.equal(rS.rank, "S");
  assert.equal(rS.grantShield, true);
  assert.equal(rS.clearBonusPct, 0.20);

  const rSmall = api.evaluateBonusRank(9, 9, 0);
  assert.equal(rSmall.grantShield, false, "S-rank shield requires spawned >= 10");

  const rA = api.evaluateBonusRank(7, 10, 0);
  assert.equal(rA.rank, "A");
  assert.equal(rA.grantShield, false);
  assert.equal(rA.clearBonusPct, 0.10);

  const rB = api.evaluateBonusRank(5, 10, 0);
  assert.equal(rB.rank, "B");
  assert.equal(rB.grantShield, false);
  assert.equal(rB.clearBonusPct, 0.05);

  // S-rank endBonus grants bonusShield, extra payout, summary banner, floating BONUS text
  const w0 = api.getState().wallet;
  api.setConfig({
    bonusPhase: "active", activeBonusType: "standard",
    bonusCoinsEarned: 100, bonusCoinsCollected: 18, bonusCoinsSpawned: 20,
    bonusRankProgressBoost: 0, bonusMaxCombo: 22, shieldInvuln: 0, bonusShield: false
  });
  api.endBonus();
  const sEnd = api.getState();
  assert.equal(sEnd.bonusShield, true, "S-rank endBonus must grant bonusShield");
  assert.ok(sEnd.shieldInvuln >= 72, "endBonus must grant >= 72 frames invuln");
  assert.equal(sEnd.bonusCoinsEarned, 0);
  assert.ok(sEnd.wallet > w0, "endBonus must credit clear+difficulty extra payout to wallet");
  assert.ok(sEnd.bonusSummaryBanner && sEnd.bonusSummaryBanner.rank === "S" && sEnd.bonusSummaryBanner.grantedShield === true);
  assert.ok(sEnd.floatingTexts.some(ft => ft.text.includes("BONUS")));

  // Priority check: hitting Classic pipe with BOTH bonusShield and heavenShield consumes bonusShield first
  const b = sEnd.bird;
  api.setConfig({
    state: "playing", bonusPhase: "none", shieldInvuln: 0,
    bonusShield: true, heavenShield: true,
    birdY: 80, birdVy: 0,
    pipes: [{ x: b.x - 10, gapY: 420, gap: 150, passed: false, broken: false, seed: 1 }],
    particles: []
  });
  api.update(1);
  const sHit = api.getState();
  assert.equal(sHit.state, "playing", "bonusShield must absorb pipe hit");
  assert.equal(sHit.bonusShield, false, "bonusShield must be consumed before heavenShield");
  assert.equal(sHit.heavenShield, true, "heavenShield must stay intact when bonusShield absorbs hit");
  assert.ok(sHit.pipes.length === 0 || sHit.pipes[0].broken === true, "pipe must shatter on bonusShield absorption");
  assert.ok(sHit.floatingTexts.some(ft => ft.text.includes("KHIÊN HẠNG S")), "bonusShield absorption must show feedback");
  assert.ok(sHit.shieldInvuln >= 40, "bonusShield absorption must grant invuln frames");
  for (const p of sHit.particles) {
    assert.ok(!FORBIDDEN_PARTICLES.has(p.kind), `Forbidden particle kind ${p.kind} on bonusShield break`);
  }

  // startGame resets bonusShield cleanly
  api.setConfig({ bonusShield: true });
  api.startGame();
  assert.equal(api.getState().bonusShield, false, "startGame() must reset bonusShield");
});

test("test_bonus_renderers_zero_shadowblur_and_balanced_ctx", () => {
  const allPropIds = [
    ["woodenChest", "burst"], ["superChest", "burst"], ["rainbowStar", "modifier"],
    ["fireCore", "burst"], ["thermalUpdraft", "field"], ["angelRing", "gate"],
    ["marbleChalice", "burst"], ["pearlClam", "burst"], ["crystalMeteor", "burst"],
    ["plasmaRing", "gate"], ["boostRing", "gate"], ["glitchCube", "modifier"],
    ["magicFruit", "burst"], ["chronoHourglass", "modifier"], ["brassGear", "burst"],
    ["greenLightGate", "gate"]
  ];

  for (const mapId of ALL_MAPS) {
    const api = createBonusSandbox({ vw: 1360, vh: 720, map: mapId });
    assert.equal(typeof api.drawBonusBackground, "function", "drawBonusBackground must be defined");
    assert.equal(typeof api.drawBonusProps, "function", "drawBonusProps must be defined");

    api.setConfig({
      bonusPhase: "active", activeBonusType: "standard", bonusTimer: 260, bonusMaxDuration: 330, worldTime: 45,
      bonusProps: allPropIds.map(([id, primitive], i) => ({
        id, primitive, x: 200 + i * 65, y: 220 + (i % 3) * 60, radius: 24, w: 110, phase: i * 0.5, color: "#fde047", color2: "#38bdf8", used: false
      }))
    });

    api.spy.reset();
    api.drawBonusBackground();
    api.drawBonusProps();
    for (const c of [
      { x: 200, y: 200, radius: 13, phase: 0, coinTier: 1, isFire: false, isJackpot: false },
      { x: 240, y: 200, radius: 14, phase: 1, coinTier: 2, isFire: false, isJackpot: false },
      { x: 280, y: 200, radius: 15, phase: 2, coinTier: 3, isFire: false, isJackpot: false },
      { x: 320, y: 200, radius: 14, phase: 3, coinTier: 2, isFire: true, isJackpot: false },
      { x: 360, y: 200, radius: 14, phase: 4, coinTier: 3, isFire: false, isJackpot: true }
    ]) {
      api.drawCoin(c);
    }
    api.drawBonusTint();

    // Portal wall in suction, 3-tier sweep, and jackpot
    api.setConfig({ bonusPhase: "portal", isJackpotPortal: false, portalTimer: api.consts.PORTAL_DURATION - 10 });
    api.drawPortalWall();
    api.setConfig({ portalTimer: 40 });
    api.drawPortalWall();
    api.setConfig({ isJackpotPortal: true, portalTimer: 30 });
    api.drawPortalWall();

    assert.equal(api.spy.saveDepth, 0, `${mapId}: unbalanced ctx.save()/restore() (depth=${api.spy.saveDepth})`);
    assert.equal(api.spy.maxShadowBlur, 0, `${mapId}: shadowBlur must remain 0 in bonus renderers`);
  }
});

test("test_bonus_hud_and_summary_responsive", () => {
  for (const vp of [{ vw: 390, vh: 844, name: "Mobile" }, { vw: 1360, vh: 720, name: "PC" }]) {
    const api = createBonusSandbox({ vw: vp.vw, vh: vp.vh, map: "clockworkRealm" });
    assert.equal(typeof api.drawBonusSummaryBanner, "function", "drawBonusSummaryBanner must be defined");
    const st = api.getState();

    // Active HUD with freeze, combo x1.3, and active buff chips
    api.setConfig({
      bonusPhase: "active", activeBonusType: "turbo", bonusMaxDuration: 360, bonusTimer: 220,
      bonusCoinsEarned: 145, bonusCoinsCollected: 28, bonusCoinsSpawned: 36,
      bonusCombo: 35, bonusFreezeTimer: 60, bonusValueMultTimer: 80, bonusUpgradeTimer: 90,
      bonusPullBoostTimer: 90, bonusGravityBoostTimer: 90, bonusFunnelTimer: 90
    });
    api.spy.reset();
    api.drawBonusUI();
    assert.equal(api.spy.saveDepth, 0, `${vp.name}: drawBonusUI save/restore imbalance`);
    assert.equal(api.spy.maxShadowBlur, 0, `${vp.name}: drawBonusUI shadowBlur > 0`);
    for (const r of api.spy.fillRectCalls) {
      assert.ok(r.x >= -2 && r.x + r.w <= st.W + 2, `${vp.name}: drawBonusUI rect out of bounds`);
    }
    assert.ok(api.spy.textDraws.some(t => t.txt.includes("x1.3")), `${vp.name}: HUD must display combo multiplier`);
    assert.ok(api.spy.textDraws.some(t => t.txt.includes("+50%")), `${vp.name}: HUD must display +50% buff chip`);
    assert.ok(api.spy.textDraws.some(t => t.txt.includes("❄")), `${vp.name}: HUD must display freeze badge`);

    // Summary banner (S rank with shield)
    api.setConfig({
      bonusPhase: "none",
      bonusSummaryBanner: { rank: "S", totalCoins: 240, maxCombo: 31, clearPct: 92, grantedShield: true, mapName: "Xưởng Bánh Răng", timer: 120, maxTimer: 160 }
    });
    api.spy.reset();
    api.drawBonusSummaryBanner();
    assert.equal(api.spy.saveDepth, 0, `${vp.name}: drawBonusSummaryBanner save/restore imbalance`);
    assert.equal(api.spy.maxShadowBlur, 0, `${vp.name}: drawBonusSummaryBanner shadowBlur > 0`);
    assert.ok(api.spy.textDraws.some(t => t.txt.includes("KHIÊN")), `${vp.name}: summary banner must mention shield on S rank`);
    assert.ok(api.spy.textDraws.some(t => t.txt.includes("240")), `${vp.name}: summary banner must show total coins`);

    // Countdown expires cleanly inside update(dt)
    api.update(130);
    assert.equal(api.getState().bonusSummaryBanner, null, `${vp.name}: summary banner must auto-clear after timer expires`);
  }
});

test("test_bonus_all_9_maps_x_4_tiers_e2e_safe", () => {
  for (const mapId of ALL_MAPS) {
    for (const tier of ALL_TIERS) {
      const api = createBonusSandbox({ vw: 1280, vh: 720, map: mapId, level: "normal" });
      const w0 = api.getState().wallet;
      api.setConfig({ score: 20, nextBonusScore: tier === "jackpot" ? 100 : 20, pipes: [{ x: 400, gapY: 300, gap: 180, passed: false, broken: false, seed: 1 }] });
      api.startPortal();
      api.setConfig({ isJackpotPortal: tier === "jackpot" });

      api.spy.reset();
      // Step portal phase until active
      let guard = 0;
      while (api.getState().bonusPhase === "portal" && guard < 160) {
        api.update(1);
        if (guard % 20 === 0) api.draw();
        guard++;
      }
      assert.equal(api.getState().bonusPhase, "active", `${mapId}/${tier}: failed to enter active bonus`);
      assert.equal(api.getState().state, "playing", `${mapId}/${tier}: died during portal`);

      // Force tier under test and rebuild if non-jackpot shuffled to another tier
      if (api.getState().activeBonusType !== tier) {
        api.setConfig({ activeBonusType: tier, coins: [], bonusProps: [] });
        api.buildBonusFormation(api.currentPipeSpeed(), tier);
      }

      // Steer bird toward nearest approaching coin/prop and run until endBonus() completes
      let activeGuard = 0;
      while (api.getState().bonusPhase === "active" && activeGuard < 950) {
        const s = api.getState();
        const target = s.coins.find(c => c.x >= s.bird.x - 10) || s.bonusProps.find(p => p.x >= s.bird.x - 10);
        if (target) {
          api.setConfig({ birdY: Math.max(80, Math.min(s.groundY - 60, target.y)), birdVy: 0 });
        }
        api.update(1);
        if (activeGuard % 30 === 0) api.draw();
        assert.equal(api.getState().state, "playing", `${mapId}/${tier}: died during active bonus at frame ${activeGuard}`);
        activeGuard++;
      }
      api.draw();

      const sEnd = api.getState();
      assert.equal(sEnd.bonusPhase, "none", `${mapId}/${tier}: bonus did not terminate cleanly`);
      assert.ok(sEnd.wallet > w0, `${mapId}/${tier}: wallet did not increase after bonus`);
      assert.ok(sEnd.shieldInvuln >= 72, `${mapId}/${tier}: endBonus must grant >= 72 frames grace invuln`);
      assert.equal(api.spy.saveDepth, 0, `${mapId}/${tier}: unbalanced save/restore across e2e`);
      assert.equal(api.spy.maxShadowBlur, 0, `${mapId}/${tier}: shadowBlur used during bonus e2e`);
      for (const p of sEnd.particles) {
        assert.ok(!FORBIDDEN_PARTICLES.has(p.kind), `${mapId}/${tier}: forbidden particle ${p.kind}`);
      }
    }
  }
});

test("test_bonus_review_fixes_regressions", () => {
  // #1: Map speed modifiers cleared & suppressed during Bonus Stage
  {
    const api = createBonusSandbox({ map: "cyberCity", level: "normal" });
    const baseSpd = api.currentPipeSpeed();
    api.setConfig({ state: "playing", pipes: [], cyberWarpPipesLeft: 3, hyperTimer: 120 });
    assert.ok(api.currentPipeSpeed() > baseSpd * 3, "Precondition: cyberWarp 3.4x active before portal");
    api.startPortal();
    assert.equal(api.getState().cyberWarpPipesLeft, 0, "startPortal must clear cyberWarpPipesLeft");
    assert.equal(api.getState().hyperTimer, 0, "startPortal must clear hyperTimer");
    assert.ok(api.currentPipeSpeed() < baseSpd * 1.1, "Bonus speed must not apply cyberWarp 3.4x");

    const api2 = createBonusSandbox({ map: "metroStreet", level: "hard" });
    api2.setConfig({ bonusPhase: "active", activeBonusType: "standard", bonusTimer: 200, bonusMaxDuration: 330, streetLightPhase: "green" });
    const spdGreen = api2.currentPipeSpeed();
    api2.setConfig({ streetLightPhase: "red" });
    const spdRed = api2.currentPipeSpeed();
    assert.equal(spdGreen, spdRed, "metroStreet traffic light must not fluctuate bonus speed");
  }

  // #2: Jackpot coins keep tier value & Hell Jackpot pays >= Default Jackpot
  {
    const apiDef = createBonusSandbox({ map: "default", level: "normal" });
    assert.equal(apiDef.computeBonusCoinValue({ isJackpot: true, coinTier: 1 }), 2);
    assert.equal(apiDef.computeBonusCoinValue({ isJackpot: true, coinTier: 2 }), 2);
    assert.equal(apiDef.computeBonusCoinValue({ isJackpot: true, coinTier: 3 }), 3);
    const apiHell = createBonusSandbox({ map: "hell", level: "normal" });
    assert.equal(apiHell.computeBonusCoinValue({ isJackpot: true, coinTier: 1 }), 3);
    assert.equal(apiHell.computeBonusCoinValue({ isJackpot: true, coinTier: 2 }), 3);
    assert.equal(apiHell.computeBonusCoinValue({ isJackpot: true, coinTier: 3 }), 4);
    apiDef.spy.reset();
    apiDef.drawCoin({ x: 100, y: 200, radius: 14, phase: 0, isJackpot: true, coinTier: 3 });
    assert.ok(apiDef.spy.textDraws.some(t => t.txt === "✦"), "Tier-3 Jackpot coin must draw Diamond glyph ✦");
    apiDef.spy.reset();
    apiDef.drawCoin({ x: 100, y: 200, radius: 14, phase: 0, isJackpot: true, coinTier: 2 });
    assert.ok(apiDef.spy.textDraws.some(t => t.txt === "♦"), "Tier-2 Jackpot coin must draw Ruby glyph ♦");
  }

  // #3: High-speed Jackpot leaves >= 40 frames margin past lastEndX & superChest positioned <= 0.91
  {
    const api = createBonusSandbox({ vw: 1360, vh: 720, map: "default", level: "hard" });
    api.setConfig({ bonusPhase: "active", activeBonusType: "jackpot", bonusProps: [], coins: [] });
    const spd = api.currentPipeSpeed();
    const eff = spd * 1.25;
    const res = api.buildBonusFormation(spd, "jackpot");
    const st = api.getState();
    const arrivalFrames = (st.W + 40 - st.bird.x + res.totalTravelSpan) / eff;
    assert.ok(st.bonusMaxDuration - arrivalFrames >= 40, `Insufficient trailing margin: ${(st.bonusMaxDuration - arrivalFrames).toFixed(1)}f`);
  }

  // #4: resizeCanvas() recomputes portalStartX during portal & clamps bonusProps during active
  {
    const api = createBonusSandbox({ vw: 1360, vh: 720, map: "default" });
    api.startPortal();
    api.setViewport(390, 844);
    assert.equal(api.getState().portalStartX, api.getPortalStartX(), "resizeCanvas must refresh portalStartX during portal");
    api.setConfig({
      bonusPhase: "active",
      bonusProps: [{ id: "woodenChest", primitive: "burst", x: 300, y: 999, radius: 24, used: false }]
    });
    api.setViewport(390, 700);
    const band = api.getBonusPlayBand();
    assert.ok(api.getState().bonusProps[0].y <= band.botY, "resizeCanvas must clamp bonusProps inside safe vertical band");
  }

  // #5 & #6: bonusUpgradeTimer upgrades newly spawned burst/clone coins & glitchCube picks closest 8 sorted by x
  {
    const api = createBonusSandbox({ map: "cyberCity" });
    const b = api.getState().bird;
    const unsorted = [
      ...Array.from({ length: 10 }, (_, i) => ({ x: b.x + 500 + i * 20, y: b.y, radius: 13, phase: 0, isBonus: true, coinTier: 1, isExtra: false })),
      ...Array.from({ length: 6 }, (_, i) => ({ x: b.x + 60 + i * 15, y: b.y, radius: 13, phase: 0, isBonus: true, coinTier: 1, isExtra: false }))
    ];
    api.setConfig({ bonusPhase: "active", bonusUpgradeTimer: 90, coins: unsorted });
    api.triggerBonusProp({ id: "glitchCube", primitive: "modifier", x: b.x, y: b.y, radius: 22, used: false });
    const clones = api.getState().coins.filter(c => c.isExtra);
    assert.equal(clones.length, 8);
    assert.ok(clones.some(c => c.x < b.x + 120), "glitchCube must clone closest upcoming coins first");
    assert.ok(clones.every(c => c.coinTier >= 2), "bonusUpgradeTimer must upgrade cloned coins +1 tier");
  }

  // #7: drawBonusUI Row 2 separates COMBO x1.15 from S 100% cleanly on Mobile & PC
  for (const vp of [{ vw: 390, vh: 844 }, { vw: 1360, vh: 720 }]) {
    const api = createBonusSandbox({ vw: vp.vw, vh: vp.vh, map: "metroStreet" });
    api.setConfig({
      bonusPhase: "active", activeBonusType: "magnet", bonusMaxDuration: 300, bonusTimer: 200,
      bonusCoinsEarned: 1234, bonusCoinsCollected: 40, bonusCoinsSpawned: 40,
      bonusCombo: 18, bonusFreezeTimer: 60
    });
    api.spy.reset();
    api.drawBonusUI();
    const comboDraw = api.spy.textDraws.find(t => t.txt.includes("COMBO"));
    const rankDraw = api.spy.textDraws.find(t => t.txt.includes("100%"));
    assert.ok(comboDraw && rankDraw);
    const comboRight = comboDraw.x + (comboDraw.txt.length * 6.5) / 2;
    const rankLeft = rankDraw.x - rankDraw.txt.length * 6.5;
    assert.ok(comboRight <= rankLeft + 4, `${vp.vw}: COMBO overlaps S 100% (${comboRight} vs ${rankLeft})`);
  }

  // #8 & #9: Mobile portal cards wide enough for realmName & summary banner hidden during dying
  {
    const api = createBonusSandbox({ vw: 390, vh: 844, map: "abyssalSea" });
    api.setConfig({ bonusPhase: "portal", isJackpotPortal: false, portalTimer: 40 });
    api.spy.reset();
    api.drawPortalWall();
    assert.ok(api.spy.textDraws.some(t => t.txt.includes("Rặng Ngọc Trai")), "Portal card must show realmName");
    assert.equal(api.spy.saveDepth, 0);

    // #9: metroStreet traffic light widget hidden while bonus UI is active
    const apiMetro = createBonusSandbox({ vw: 390, vh: 844, map: "metroStreet" });
    apiMetro.setConfig({ bonusPhase: "active", activeBonusType: "standard", bonusTimer: 200, bonusMaxDuration: 330 });
    apiMetro.spy.reset();
    apiMetro.draw();
    assert.ok(!apiMetro.spy.textDraws.some(t => t.txt === "ĐỔI ĐÈN" || t.txt === "+2 ĐIỂM" || t.txt === "CHẬM NHỊP"), "Traffic light widget must hide during bonus HUD");

    api.setConfig({
      state: "dying", bonusPhase: "none",
      bonusSummaryBanner: { rank: "S", totalCoins: 200, maxCombo: 20, clearPct: 90, grantedShield: true, mapName: "Test", timer: 100, maxTimer: 160 }
    });
    api.spy.reset();
    api.draw();
    assert.ok(!api.spy.textDraws.some(t => t.txt.includes("BONUS +200 XU")), "Summary banner must not render during dying state");
  }
});

test("test_bonus_anti_inflation_payout_ceilings", () => {
  const cases = [
    ["default", "standard", "normal", 1, 30, 125],
    ["default", "magnet", "normal", 1, 40, 105],
    ["default", "turbo", "normal", 1, 35, 130],
    ["metroStreet", "standard", "normal", 1, 30, 120],
    ["cyberCity", "standard", "normal", 1, 25, 120],
    ["default", "standard", "normal", 3, 45, 150],
    ["default", "jackpot", "normal", 5, 130, 260],
    ["hell", "jackpot", "hard", 5, 220, 390]
  ];
  for (const [map, tier, level, roundNum, minXu, maxXu] of cases) {
    const api = createBonusSandbox({ vw: 1280, vh: 720, map, level });
    const samples = [];
    for (let k = 0; k < 5; k++) {
      api.setConfig({
        state: "playing", wallet: 0, bonusRoundCount: roundNum - 1,
        nextBonusScore: tier === "jackpot" ? 100 : 20, pipes: []
      });
      api.startPortal();
      api.setConfig({ isJackpotPortal: tier === "jackpot" });
      while (api.getState().bonusPhase === "portal") api.update(1);
      if (api.getState().activeBonusType !== tier) {
        api.setConfig({ activeBonusType: tier, coins: [], bonusProps: [] });
        api.buildBonusFormation(api.currentPipeSpeed(), tier);
      }
      let g = 0;
      while (api.getState().bonusPhase === "active" && g < 1200) {
        const s = api.getState();
        const t = s.coins.find(c => c.x >= s.bird.x - 10) || s.bonusProps.find(p => p.x >= s.bird.x - 10);
        if (t) api.setConfig({ birdY: Math.max(80, Math.min(s.groundY - 60, t.y)), birdVy: 0 });
        api.update(1);
        g++;
      }
      samples.push(api.getState().wallet);
    }
    const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
    assert.ok(
      avg >= minXu && avg <= maxXu,
      `${map}/${tier}/${level}/R${roundNum}: avg payout ${avg.toFixed(1)} out of anti-inflation range [${minXu}, ${maxXu}] (samples=${samples.join(",")})`
    );
  }
});






