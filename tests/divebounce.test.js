const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

function createDiveSandbox(innerWidth = 390, innerHeight = 900, initialStorage = {}) {
  const store = { ...initialStorage };
  const noop = () => {};
  const drawnTexts = [];
  const ctxProxy = new Proxy({}, {
    get(_t, p) {
      if (p === "fillText") return (text) => { drawnTexts.push(String(text)); };
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      if (p === "canvas") return { width: innerWidth, height: innerHeight };
      return noop;
    },
    set() { return true; }
  });
  const canvas = {
    width: innerWidth,
    height: innerHeight,
    style: {},
    getContext: () => ctxProxy,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: innerWidth, height: innerHeight }),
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
    innerWidth, innerHeight, devicePixelRatio: 2,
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
    `\nwindow.__diveTest = {
      setMode: (mode, level = "normal", map = "default") => {
        selectedMode = mode;
        selectedLevel = level;
        selectedMap = map;
        bestScore = loadBestScore();
      },
      startGame,
      launchFromReady,
      goHome,
      update,
      draw,
      drawHUD,
      handlePointer,
      launchDiveBounce,
      triggerDiveSlam,
      spawnDiveCluster,
      seedInitialDiveWorld,
      updateDiveBounce,
      getDiveUpgradeButtonRects,
      buyDiveUpgrade,
      DIVE_UPGRADE_COSTS,
      getModeButtonRects,
      getBriefingData,
      bestScoreKey,
      setBird: (opts) => {
        if (opts.x !== undefined) bird.x = opts.x;
        if (opts.y !== undefined) bird.y = opts.y;
        if (opts.velocity !== undefined) bird.velocity = opts.velocity;
      },
      setDiveState: (opts) => {
        if ("divePhase" in opts) divePhase = opts.divePhase;
        if ("diveVx" in opts) diveVx = opts.diveVx;
        if ("diveDistance" in opts) diveDistance = opts.diveDistance;
        if ("diveCamY" in opts) diveCamY = opts.diveCamY;
        if ("diveRocketTimer" in opts) diveRocketTimer = opts.diveRocketTimer;
        if ("diveSlamActive" in opts) diveSlamActive = opts.diveSlamActive;
        if ("diveCooldown" in opts) diveCooldown = opts.diveCooldown;
        if ("bounceCombo" in opts) bounceCombo = opts.bounceCombo;
        if ("score" in opts) score = opts.score;
        if ("wallet" in opts) wallet = opts.wallet;
        if ("devMode" in opts) devMode = opts.devMode;
        if ("state" in opts) state = opts.state;
      },
      getState: () => ({
        W, H, groundY, state, selectedMode, selectedLevel, selectedMap,
        score, bestScore, wallet, bird: { ...bird }, pipes,
        divePhase, diveVx, diveDistance, diveCamY, diveRocketTimer,
        diveUpgrades: { ...diveUpgrades },
        bounceObjects, bounceRings, bounceCoins,
        bounceCombo, diveBestCombo, diveSlamActive, diveCooldown, padsCleared, devMode
      })
    };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });
  sandbox.__diveTest.clearDrawnTexts = () => { drawnTexts.length = 0; };
  sandbox.__diveTest.getDrawnTexts = () => [...drawnTexts];
  return { api: sandbox.__diveTest, RogueCore: sandbox.window.RogueCore, store };
}

test("test_divebounce_mode_isolation_and_menu_rects", () => {
  const { api, RogueCore } = createDiveSandbox(420, 720, { flappySelectedMode: "diveBounce" });
  assert.equal(RogueCore.isMapMechanicActive("diveBounce"), false, "diveBounce must be isolated from Classic map mechanics");

  const stInit = api.getState();
  assert.equal(stInit.selectedMode, "diveBounce", "savedMode 'diveBounce' must restore on boot");
  assert.equal(api.bestScoreKey(), "flappyBest-dive-normal");

  api.setMode("classic", "hard");
  const panelX = Math.round(api.getState().W / 2 - 210);
  const rects = api.getModeButtonRects(panelX);
  assert.equal(rects.length, 5, "Menu must render 5 mode buttons");
  assert.equal(rects[4].key, "diveBounce", "5th mode button must be diveBounce");

  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    assert.ok(r.x >= panelX + 28 && r.x + r.w <= panelX + 392, `Button ${r.key} must fit inside menu panel`);
    if (i > 0) {
      assert.ok(r.x >= rects[i - 1].x + rects[i - 1].w, `Button ${r.key} must not overlap previous button`);
    }
  }

  api.goHome();
  const fifth = rects[4];
  const stMenu = api.getState();
  api.handlePointer({
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    clientX: ((fifth.x + fifth.w / 2) * 420) / stMenu.W,
    clientY: ((fifth.y + fifth.h / 2) * 720) / stMenu.H
  });
  assert.equal(api.getState().selectedMode, "diveBounce", "Clicking 5th mode button must select diveBounce");

  const brief = api.getBriefingData();
  assert.ok(brief.title.includes("BẬT NẢY") && brief.title.includes("BOUNCEMASTERS"), "Briefing title must reference Bouncemasters");
});

test("test_divebounce_power_launch_and_upgrades", () => {
  const { api } = createDiveSandbox(390, 900);
  api.setMode("diveBounce", "normal", "default");
  api.startGame(true);

  let st = api.getState();
  assert.equal(st.state, "playing");
  assert.equal(st.divePhase, "aiming", "diveBounce must start in aiming phase with power meter");
  assert.equal(st.pipes.length, 0, "diveBounce must not spawn Classic pipes");
  assert.ok(st.bounceObjects.length >= 2, "diveBounce must seed initial ground objects");

  // Upgrade rects check + pointer click to buy while aiming without launching
  const uRects = api.getDiveUpgradeButtonRects();
  assert.equal(uRects.length, 3, "Must have 3 coin upgrade cards");
  api.setDiveState({ wallet: 5000 });
  const lpCard = uRects.find(u => u.key === "launchPower");
  api.handlePointer({
    pointerId: 2,
    pointerType: "mouse",
    button: 0,
    clientX: ((lpCard.x + lpCard.w / 2) * 390) / st.W,
    clientY: ((lpCard.y + lpCard.h / 2) * 900) / st.H
  });
  st = api.getState();
  assert.equal(st.divePhase, "aiming", "Clicking an upgrade card while aiming must NOT launch bird");
  assert.equal(st.diveUpgrades.launchPower, 2, "Clicking upgrade card must increment launchPower to Lv.2");
  assert.equal(st.wallet, 5000 - api.DIVE_UPGRADE_COSTS[0], "Upgrading must deduct Lv.1 -> Lv.2 cost (100)");

  // Max out launchPower at Lv.5 and verify cap
  for (let i = 0; i < 6; i++) api.buyDiveUpgrade("launchPower");
  st = api.getState();
  assert.equal(st.diveUpgrades.launchPower, 5, "Upgrade level must cap at Lv.5");

  // Weak launch vs full-power launch comparison
  api.startGame(true);
  api.launchDiveBounce(0.15);
  const weakVx = api.getState().diveVx;
  assert.equal(api.getState().divePhase, "flying", "launchDiveBounce must transition to flying phase");

  api.startGame(true);
  api.launchDiveBounce(0.96);
  const maxVx = api.getState().diveVx;
  assert.ok(maxVx > weakVx + 4.5, `Full power meter (${maxVx.toFixed(1)}) must launch much faster than weak (${weakVx.toFixed(1)})`);
});

test("test_divebounce_momentum_bouncer_rocket_chest_trap_and_rings", () => {
  const { api } = createDiveSandbox(390, 900);
  api.setMode("diveBounce", "normal", "default");
  api.startGame(true);
  api.setDiveState({ divePhase: "flying", devMode: false });

  // 1. Bare ground bounce slows horizontal momentum and bounces back up (non-lethal while fast)
  let st = api.getState();
  st.bounceObjects.length = 0;
  api.setDiveState({ diveVx: 8.0, bounceCombo: 2 });
  api.setBird({ y: st.groundY - st.bird.radius + 1, velocity: 7.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 8.0);
  st = api.getState();
  assert.equal(st.state, "playing", "Fast bare-ground bounce must NOT kill bird");
  assert.ok(st.diveVx < 8.0 && st.diveVx > 3.0, `Ground bounce must apply friction (got diveVx=${st.diveVx})`);
  assert.ok(st.bird.velocity < -2.0, "Ground bounce must rebound bird upward");
  assert.equal(st.bounceCombo, 0, "Bare ground bounce resets combo");

  // 2. Bare ground bounce with very low diveVx (<= 0.55) ends run
  st.bounceObjects.length = 0;
  api.setDiveState({ diveVx: 0.6, state: "playing", devMode: false });
  api.setBird({ y: st.groundY - st.bird.radius + 1, velocity: 3.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 0.6);
  assert.notEqual(api.getState().state, "playing", "Running out of horizontal speed on ground must end game");

  // 3. Dive Slam on Bouncer increases diveVx, launches skyward, increments combo & coins
  api.startGame(true);
  api.setDiveState({ divePhase: "flying", diveVx: 8.5, diveSlamActive: true, bounceCombo: 0, wallet: 0 });
  st = api.getState();
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 34, y: st.groundY - 22, w: 68, h: 22, type: "bouncer", compress: 0, broken: false, scored: false });
  api.setBird({ y: st.groundY - 22 - st.bird.radius + 2, velocity: 12.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 8.5);
  st = api.getState();
  assert.ok(st.diveVx >= 11.5, `Slam on bouncer must boost diveVx (got ${st.diveVx})`);
  assert.ok(st.bird.velocity <= -12.0, "Slam on bouncer must launch skyward strongly");
  assert.equal(st.bounceCombo, 1);
  assert.equal(st.padsCleared, 1);
  assert.ok(st.wallet >= 1);

  // 4. Rocket Barrel grants supersonic invincible speed + timer
  st = api.getState();
  st.bounceObjects.length = 0;
  const rObj = { x: st.bird.x - 22, y: st.groundY - 34, w: 44, h: 34, type: "rocket", compress: 0, broken: false, scored: false };
  st.bounceObjects.push(rObj);
  api.setDiveState({ diveVx: 7.0, diveRocketTimer: 0, wallet: 0 });
  api.setBird({ y: st.groundY - 30, velocity: 5.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 7.0);
  st = api.getState();
  assert.ok(st.diveRocketTimer >= 90, "Rocket barrel must activate diveRocketTimer");
  assert.ok(st.diveVx >= 16.5, "Rocket barrel must boost diveVx >= 16.5");
  assert.ok(st.wallet >= 2, "Rocket barrel must award +2 coins");

  // 5. Treasure Chest awards +5 coins
  st = api.getState();
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 24, y: st.groundY - 30, w: 48, h: 30, type: "treasure", compress: 0, broken: false, scored: false });
  api.setDiveState({ diveRocketTimer: 0, wallet: 0 });
  api.setBird({ y: st.groundY - 28, velocity: 4.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 8.0);
  assert.ok(api.getState().wallet >= 5, "Treasure chest must award +5 coins");

  // 6. Trap slows down when slow, but SHATTERS for +15m +2 xu when supersonic/rocket
  st = api.getState();
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 24, y: st.groundY - 28, w: 48, h: 28, type: "trap", compress: 0, broken: false, scored: false });
  api.setDiveState({ diveRocketTimer: 0, diveVx: 8.0, bounceCombo: 2 });
  api.setBird({ y: st.groundY - 26, velocity: 4.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 8.0);
  st = api.getState();
  assert.ok(st.diveVx < 5.0, "Slow hit on trap must slash diveVx");
  assert.equal(st.bounceCombo, 0, "Slow hit on trap breaks combo");

  st = api.getState();
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 24, y: st.groundY - 28, w: 48, h: 28, type: "trap", compress: 0, broken: false, scored: false });
  const distBefore = api.getState().diveDistance;
  api.setDiveState({ diveRocketTimer: 40, diveVx: 17.0, wallet: 0 });
  api.setBird({ y: st.groundY - 26, velocity: 2.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 17.0);
  st = api.getState();
  assert.ok(st.diveDistance >= distBefore + 15, "Supersonic/rocket hit on trap must award +15m");
  assert.ok(st.wallet >= 2, "Supersonic/rocket trap smash must award +2 coins");

  // 7. Sky Boost Ring increases diveVx + awards +2 coins
  st = api.getState();
  st.bounceRings.length = 0;
  st.bounceRings.push({ x: st.bird.x, y: 200, radius: 26, collected: false, phase: 0 });
  api.setDiveState({ diveRocketTimer: 0, diveVx: 10.0, wallet: 0 });
  api.setBird({ y: 200, velocity: -2.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 10.0);
  st = api.getState();
  assert.ok(st.diveVx >= 13.0, "Sky Boost Ring must accelerate diveVx");
  assert.ok(st.wallet >= 2, "Sky Boost Ring must award +2 coins");
});

test("test_divebounce_altitude_camera_and_render", () => {
  const { api } = createDiveSandbox(390, 900);
  api.setMode("diveBounce", "hard", "metroStreet");
  api.startGame(true);

  // Aiming screen renders upgrade cards cleanly
  api.clearDrawnTexts();
  api.draw();
  let texts = api.getDrawnTexts();
  assert.ok(texts.some(t => t.includes("CHẠM ĐỂ PHÓNG")), "Aiming state must render launch prompt");
  assert.ok(texts.some(t => t.includes("LỰC PHÓNG")), "Aiming state must render upgrade cards");

  // Flying high into sky scrolls diveCamY negative & keeps running without ceiling death
  api.launchDiveBounce(0.95);
  api.setDiveState({ devMode: false });
  api.setBird({ y: -180, velocity: -6.0 });
  for (let f = 0; f < 10; f++) {
    api.update(1);
  }
  const st = api.getState();
  assert.equal(st.state, "playing", "High sky flight above y=0 must NOT kill bird in diveBounce");
  assert.ok(st.diveCamY < -35, `High sky altitude must move diveCamY negative (got ${st.diveCamY})`);

  api.clearDrawnTexts();
  api.draw();
  api.drawHUD();
  texts = api.getDrawnTexts();
  assert.ok(texts.some(t => t.includes("BẬT NẢY")), "drawHUD must render BẬT NẢY label");
  assert.ok(texts.some(t => t.includes("CỰ LY")), "drawHUD must render distance in meters");
  assert.ok(texts.some(t => t.includes("RADAR ĐẤT")), "High sky draw() must render ground radar bar");
});
