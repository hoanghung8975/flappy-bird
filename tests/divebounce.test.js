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
      triggerDiveSlam,
      spawnBouncePad,
      seedInitialBouncePads,
      updateDiveBounce,
      getModeButtonRects,
      getBriefingData,
      bestScoreKey,
      setBird: (opts) => {
        if (opts.x !== undefined) bird.x = opts.x;
        if (opts.y !== undefined) bird.y = opts.y;
        if (opts.velocity !== undefined) bird.velocity = opts.velocity;
      },
      setDiveState: (opts) => {
        if ("diveSlamActive" in opts) diveSlamActive = opts.diveSlamActive;
        if ("diveCooldown" in opts) diveCooldown = opts.diveCooldown;
        if ("diveAirShield" in opts) diveAirShield = opts.diveAirShield;
        if ("bounceCombo" in opts) bounceCombo = opts.bounceCombo;
        if ("score" in opts) score = opts.score;
        if ("wallet" in opts) wallet = opts.wallet;
        if ("devMode" in opts) devMode = opts.devMode;
        if ("state" in opts) state = opts.state;
      },
      getState: () => ({
        W, H, groundY, state, selectedMode, selectedLevel, selectedMap,
        score, bestScore, wallet, bird: { ...bird }, pipes, bouncePads, bounceHazards, bounceCoins,
        bounceCombo, diveBestCombo, diveSlamActive, diveCooldown, diveAirShield, padsCleared, devMode
      })
    };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });
  sandbox.__diveTest.clearDrawnTexts = () => { drawnTexts.length = 0; };
  sandbox.__diveTest.getDrawnTexts = () => [...drawnTexts];
  return { api: sandbox.__diveTest, RogueCore: sandbox.window.RogueCore };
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

  // Click the 5th mode button while in menu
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
  assert.ok(brief.title.includes("BẬT NẢY"), "Briefing title must include BẬT NẢY");
  assert.ok(brief.bullets.some(b => b.includes("1 chạm") || b.includes("Bổ Nhào")), "Briefing must explain 1-tap Dive Slam");
});

test("test_divebounce_slam_and_pad_bounces_runtime", () => {
  const { api } = createDiveSandbox(390, 900);
  api.setMode("diveBounce", "normal", "default");
  api.startGame(true);

  let st = api.getState();
  assert.equal(st.state, "playing");
  assert.equal(st.pipes.length, 0, "diveBounce must not spawn Classic pipes");
  assert.ok(st.bouncePads.length >= 2, "diveBounce must seed initial bounce pads");
  const firstPad = st.bouncePads[0];
  assert.ok(st.bird.x >= firstPad.x && st.bird.x <= firstPad.x + firstPad.w, "First pad must sit beneath bird.x");

  // Trigger 1-tap Dive Slam
  api.setDiveState({ diveCooldown: 0, diveSlamActive: false });
  api.setBird({ velocity: -2 });
  api.triggerDiveSlam();
  st = api.getState();
  assert.equal(st.diveSlamActive, true, "1-tap must activate diveSlamActive");
  assert.ok(st.bird.velocity >= 11.2, "Dive Slam must plunge velocity >= 11.2");
  const slamVel = st.bird.velocity;

  // Tapping again while already diving must be a safe no-op
  api.triggerDiveSlam();
  assert.equal(api.getState().bird.velocity, slamVel, "Repeated tap while diving must be a no-op");

  // Test 1: Normal bounce on a normal pad (not diving)
  st.bouncePads.length = 0;
  st.bouncePads.push({ x: st.bird.x - 45, y: 400, baseY: 400, w: 94, h: 16, type: "normal", compress: 0, scored: false, shattered: false, phase: 0 });
  api.setDiveState({ diveSlamActive: false, bounceCombo: 2, score: 0, wallet: 0 });
  api.setBird({ y: 400 - st.bird.radius + 2, velocity: 5 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 0);
  st = api.getState();
  assert.equal(st.bird.velocity, -7.6, "Normal bounce velocity must be -7.6");
  assert.equal(st.score, 1, "Normal pad bounce awards +1 score");
  assert.equal(st.bounceCombo, 0, "Normal bounce without sweet-spot slam resets combo");

  // Test 2: Dive Slam hitting glowing center Sweet-Spot => SUPER BOUNCE
  st.bouncePads.length = 0;
  st.bouncePads.push({ x: st.bird.x - 47, y: 420, baseY: 420, w: 94, h: 16, type: "normal", compress: 0, scored: false, shattered: false, phase: 0 });
  api.setDiveState({ diveSlamActive: true, bounceCombo: 0, score: 0, wallet: 0, diveAirShield: 0 });
  api.setBird({ y: 420 - st.bird.radius + 4, velocity: 11.8 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 0);
  st = api.getState();
  assert.equal(st.bird.velocity, -11.0, "Sweet-spot Dive Slam triggers Super Bounce (-11.0)");
  assert.equal(st.bounceCombo, 1, "Super Bounce increments bounceCombo");
  assert.equal(st.diveAirShield, 45, "Super Bounce grants diveAirShield = 45");
  assert.ok(st.score >= 2, "Super Bounce awards bonus score >= 2");
  assert.ok(st.wallet >= 1, "Super Bounce awards bonus coin");

  // Test 3: Dive Slam shattering a Treasure Pad
  st.bouncePads.length = 0;
  const tPad = { x: st.bird.x - 47, y: 420, baseY: 420, w: 94, h: 16, type: "treasure", compress: 0, scored: false, shattered: false, phase: 0 };
  st.bouncePads.push(tPad);
  api.setDiveState({ diveSlamActive: true, bounceCombo: 0, score: 0, wallet: 0 });
  api.setBird({ y: 420 - st.bird.radius + 4, velocity: 11.8 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 0);
  st = api.getState();
  assert.equal(tPad.shattered, true, "Dive Slam on treasure pad shatters it");
  assert.ok(st.wallet >= 3, "Shattering treasure pad awards +3 coins");
  assert.ok(st.score >= 2, "Shattering treasure pad awards >= +2 score");
  assert.ok(st.bird.velocity <= -10.5, "Treasure pad gives high upward launch");
});

test("test_divebounce_ceiling_clamp_pit_death_and_air_shield", () => {
  const { api } = createDiveSandbox(390, 900);
  api.setMode("diveBounce", "normal", "default");
  api.startGame(true);
  api.setDiveState({ devMode: false });

  // Ceiling clamp must NOT kill bird
  api.setBird({ y: 8, velocity: -11 });
  api.update(1);
  let st = api.getState();
  assert.equal(st.state, "playing", "Hitting top ceiling in diveBounce must not kill bird");
  assert.ok(st.bird.y >= 24, "Bird Y must be clamped to >= 24");

  // Air shield smashes crystal hazard safely
  st.bounceHazards.length = 0;
  const haz = { x: st.bird.x, y: 260, radius: 14, broken: false, phase: 0 };
  st.bounceHazards.push(haz);
  api.setBird({ y: 260, velocity: -8 });
  api.setDiveState({ diveAirShield: 15, score: 0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 0);
  st = api.getState();
  assert.equal(st.state, "playing", "diveAirShield must protect from air hazard");
  assert.equal(haz.broken, true, "diveAirShield must smash hazard");
  assert.ok(st.score >= 2, "Smashing hazard awards +2 score");

  // Unshielded hazard collision triggers endGame
  st.bounceHazards.length = 0;
  st.bounceHazards.push({ x: st.bird.x, y: 280, radius: 14, broken: false, phase: 0 });
  api.setBird({ y: 280, velocity: 2 });
  api.setDiveState({ diveAirShield: 0, state: "playing" });
  api.updateDiveBounce(1, { gravity: 0.28 }, 0);
  st = api.getState();
  assert.notEqual(st.state, "playing", "Unshielded hazard collision must trigger endGame");

  // Pit fall below groundY triggers endGame
  api.startGame(true);
  api.setDiveState({ devMode: false, diveAirShield: 0 });
  st = api.getState();
  api.setBird({ y: st.groundY - st.bird.radius + 1, velocity: 5 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 0);
  assert.notEqual(api.getState().state, "playing", "Falling into pit below groundY must trigger endGame");
});

test("test_divebounce_tall_mobile_fairness_and_render", () => {
  const { api } = createDiveSandbox(390, 900);
  api.setMode("diveBounce", "hard", "metroStreet");
  api.startGame(true);

  for (let i = 0; i < 20; i++) {
    api.spawnBouncePad();
  }
  const st = api.getState();
  const minAllowedY = Math.max(185, st.groundY - 255);
  const maxAllowedY = st.groundY - 72;

  for (let i = 0; i < st.bouncePads.length; i++) {
    const pad = st.bouncePads[i];
    assert.ok(pad.baseY >= minAllowedY && pad.baseY <= maxAllowedY, `Pad ${i} Y=${pad.baseY} must stay in fair band [${minAllowedY}, ${maxAllowedY}]`);
    if (i > 0) {
      const prev = st.bouncePads[i - 1];
      const hGap = pad.x - (prev.x + prev.w);
      assert.ok(hGap <= 122, `Horizontal gap ${hGap} between pads must be <= 122px`);
    }
  }

  // Render + simulate 60 frames with Dive Slam & combo active without errors
  api.startGame(true);
  api.setDiveState({ devMode: true, diveSlamActive: true, bounceCombo: 2, diveAirShield: 18 });
  api.clearDrawnTexts();
  for (let f = 0; f < 60; f++) {
    api.update(1);
    api.draw();
  }
  api.setDiveState({ bounceCombo: 2, diveAirShield: 18 });
  api.clearDrawnTexts();
  api.drawHUD();
  const texts = api.getDrawnTexts();
  assert.ok(texts.some(t => t.includes("BẬT NẢY")), "drawHUD must dynamically render BẬT NẢY mode label");
  assert.ok(texts.some(t => t.includes("COMBO x2")), "drawHUD must dynamically render active COMBO x2");
});

test("test_divebounce_opening_freefall_and_pad_spacing_invariant", () => {
  // 1. Opening free-fall without any tap must safely land on pad #1 on both tall mobile & desktop Hard mode
  for (const [vw, vh] of [[390, 900], [1280, 720]]) {
    const { api } = createDiveSandbox(vw, vh);
    api.setMode("diveBounce", "hard", "default");
    api.startGame(true);
    api.setDiveState({ devMode: false });

    let landedOnFirstPad = false;
    for (let f = 0; f < 75; f++) {
      api.update(1);
      const st = api.getState();
      assert.equal(st.state, "playing", `${vw}x${vh} Hard opening free-fall died at frame ${f}`);
      if (st.padsCleared >= 1) {
        landedOnFirstPad = true;
        break;
      }
    }
    assert.ok(landedOnFirstPad, `${vw}x${vh} Hard opening free-fall must land on pad #1 cleanly`);
  }

  // 2. Bouncing on pad #0 must NOT freeze horizontal scroll of subsequent pads
  const { api } = createDiveSandbox(420, 720);
  api.setMode("diveBounce", "normal", "default");
  api.startGame(true);
  const st0 = api.getState();
  const initialGap = st0.bouncePads[1].x - st0.bouncePads[0].x;
  api.setDiveState({ diveSlamActive: false });
  api.setBird({ y: st0.bouncePads[0].y - st0.bird.radius + 2, velocity: 5 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 2.65);
  const st1 = api.getState();
  assert.equal(Math.round((st1.bouncePads[1].x - st1.bouncePads[0].x) * 100), Math.round(initialGap * 100), "Pad #1 must scroll at the exact same speed as Pad #0 on a bounce frame");
});
