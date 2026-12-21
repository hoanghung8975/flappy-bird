const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

function createDiveSandbox(innerWidth = 844, innerHeight = 390, initialStorage = {}) {
  const store = { ...initialStorage };
  const noop = () => {};
  const drawnTexts = [];
  const orientationCalls = { lock: [], unlock: 0, fullscreen: 0 };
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
    getBoundingClientRect: () => ({ left: 0, top: 0, width: sandbox.innerWidth, height: sandbox.innerHeight }),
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
    screen: {
      orientation: {
        lock: (mode) => {
          orientationCalls.lock.push(mode);
          return Promise.resolve();
        },
        unlock: () => {
          orientationCalls.unlock++;
        }
      }
    },
    navigator: { userAgent: "Mozilla/5.0 (Linux; Android 13; Mobile)", maxTouchPoints: 5 },
    location: { protocol: "https:", hostname: "localhost" },
    addEventListener: noop,
    document: {
      fullscreenElement: null,
      getElementById: () => canvas,
      querySelector: () => null,
      createElement: () => canvas,
      addEventListener: noop,
      hidden: false,
      body: { style: {}, appendChild: noop },
      documentElement: {
        style: {},
        requestFullscreen: () => {
          orientationCalls.fullscreen++;
          return Promise.resolve();
        }
      }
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
      mapOrder,
      setMode: (mode, level = "normal", map = "default") => {
        selectedMode = mode;
        selectedLevel = level;
        selectedMap = map;
        bestScore = loadBestScore();
      },
      resizeCanvas,
      startGame,
      launchFromReady,
      goHome,
      update,
      draw,
      drawHUD,
      handlePointer,
      launchDiveBounce,
      startDiveCannonCharge,
      getDiveCannonMuzzle,
      DIVE_CANNON_THEMES,
      DIVE_CHARGE_FRAMES,
      triggerDiveSlam,
      spawnDiveCluster,
      seedInitialDiveWorld,
      updateDiveBounce,
      drawBird,
      isMobileDevice,
      needsDiveLandscapeRotate,
      tryLockDiveLandscape,
      tryUnlockOrientation,
      getDiveRotateOverlayRects,
      getDiveUpgradeToggleRect,
      getDiveUpgradeModalRects,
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
        if ("diveCamZoom" in opts) diveCamZoom = opts.diveCamZoom;
        if ("diveCamLeadX" in opts) diveCamLeadX = opts.diveCamLeadX;
        if ("divePortraitOverride" in opts) divePortraitOverride = opts.divePortraitOverride;
        if ("diveRocketTimer" in opts) diveRocketTimer = opts.diveRocketTimer;
        if ("diveUpgradeModalOpen" in opts) diveUpgradeModalOpen = opts.diveUpgradeModalOpen;
        if ("diveRunStartBest" in opts) diveRunStartBest = opts.diveRunStartBest;
        if ("diveBestFlagPassed" in opts) diveBestFlagPassed = opts.diveBestFlagPassed;
        if ("diveSlamActive" in opts) diveSlamActive = opts.diveSlamActive;
        if ("diveCooldown" in opts) diveCooldown = opts.diveCooldown;
        if ("bounceCombo" in opts) bounceCombo = opts.bounceCombo;
        if ("score" in opts) score = opts.score;
        if ("bestScore" in opts) bestScore = opts.bestScore;
        if ("wallet" in opts) wallet = opts.wallet;
        if ("devMode" in opts) devMode = opts.devMode;
        if ("state" in opts) state = opts.state;
        if ("hitStopTimer" in opts) hitStopTimer = opts.hitStopTimer;
      },
      getState: () => ({
        W, H, groundY, state, selectedMode, selectedLevel, selectedMap,
        score, bestScore, wallet, bird: { ...bird }, pipes, hitStopTimer,
        divePhase, diveVx, diveDistance, diveCamY, diveCamZoom, diveCamLeadX, divePortraitOverride,
        diveRocketTimer, diveUpgradeModalOpen, diveCannonRecoil, diveCannonAngle, diveCannonWorldX,
        diveChargeTimer, diveLaunchAnimTimer, diveBlastFlashTimer, diveCannonHopY,
        diveBestFlagPassed, diveRunStartBest, diveOpenedChests, diveDebris, diveSmokeRings, diveRingBursts, diveAimPhase,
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
  return { api: sandbox.__diveTest, RogueCore: sandbox.window.RogueCore, store, sandbox, orientationCalls };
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
  assert.ok(brief.bullets.some(b => b.includes("Đại Bác")), "Briefing must explain cannon launch");
});

test("test_divebounce_mobile_landscape_lock_and_rotate_prompt", () => {
  const { api, sandbox, orientationCalls } = createDiveSandbox(390, 900);
  assert.equal(api.isMobileDevice(), true);

  // Classic mode in portrait must NOT show landscape rotate prompt
  api.setMode("classic", "normal", "default");
  api.startGame(true);
  assert.equal(api.needsDiveLandscapeRotate(), false, "Classic portrait must not prompt landscape rotation");

  // Switching to diveBounce in mobile portrait attempts orientation lock + fullscreen & shows Rotate overlay
  api.setMode("diveBounce", "normal", "default");
  api.startGame(true);
  assert.ok(orientationCalls.lock.includes("landscape"), "startGame in diveBounce must request landscape orientation lock");
  assert.ok(orientationCalls.fullscreen >= 1, "startGame in diveBounce must request fullscreen to enable orientation lock");
  assert.equal(api.needsDiveLandscapeRotate(), true, "Portrait mobile playing diveBounce must show rotate prompt");

  // Physics paused while waiting for landscape rotation, animated prompt draws cleanly
  const aim0 = api.getState().diveAimPhase;
  api.update(1);
  assert.equal(api.getState().diveAimPhase, aim0, "Cannon aiming must pause while Rotate prompt is blocking");

  api.clearDrawnTexts();
  api.draw();
  assert.ok(api.getDrawnTexts().some(t => t.includes("XOAY NGANG MÀN HÌNH")), "Rotate overlay must render prompt title");

  // Clicking lockBtn retries landscape lock without launching
  const lockCountBefore = orientationCalls.lock.length;
  const stPort = api.getState();
  const rot = api.getDiveRotateOverlayRects();
  api.handlePointer({
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    clientX: ((rot.lockBtn.x + rot.lockBtn.w / 2) * 390) / stPort.W,
    clientY: ((rot.lockBtn.y + rot.lockBtn.h / 2) * 900) / stPort.H
  });
  assert.equal(orientationCalls.lock.length, lockCountBefore + 1, "Clicking lockBtn must re-request orientation lock");

  // Clicking skipBtn sets divePortraitOverride and unblocks gameplay
  api.handlePointer({
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    clientX: ((rot.skipBtn.x + rot.skipBtn.w / 2) * 390) / stPort.W,
    clientY: ((rot.skipBtn.y + rot.skipBtn.h / 2) * 900) / stPort.H
  });
  assert.equal(api.getState().divePortraitOverride, true);
  assert.equal(api.needsDiveLandscapeRotate(), false, "Skipping rotate prompt must unblock portrait play");

  // Rotating phone to landscape (844x390) switches to compact ultra-wide landscape viewport & clears override
  sandbox.innerWidth = 844;
  sandbox.innerHeight = 390;
  api.resizeCanvas();
  const stLand = api.getState();
  assert.equal(stLand.divePortraitOverride, false, "Rotating to landscape clears divePortraitOverride");
  assert.equal(stLand.H, 560, "Landscape mobile diveBounce must use crisp H=560 viewport");
  assert.ok(stLand.W >= 1000, `Landscape mobile diveBounce must expand wide horizon (W=${stLand.W})`);
  assert.equal(stLand.bird.x, Math.round(stLand.W * 0.17), "Landscape bird.x must sit at ~17% for >80% forward horizon");
  assert.equal(api.needsDiveLandscapeRotate(), false);

  // Returning home unlocks orientation
  const unlockBefore = orientationCalls.unlock;
  api.goHome();
  assert.equal(orientationCalls.unlock, unlockBefore + 1, "goHome must unlock screen orientation");
});

test("test_divebounce_cannon_launch_and_upgrade_drawer", () => {
  const { api } = createDiveSandbox(844, 390);
  api.setMode("diveBounce", "normal", "default");
  api.startGame(true);

  let st = api.getState();
  assert.equal(st.state, "playing");
  assert.equal(st.H, 560);
  assert.ok(st.W >= 1000);
  assert.equal(st.divePhase, "aiming", "diveBounce must start in cannon aiming phase");
  assert.equal(st.diveUpgradeModalOpen, false, "Upgrade drawer must start closed so sky stays clean");
  assert.equal(st.pipes.length, 0, "diveBounce must not spawn Classic pipes");

  // Aiming draw must show cannon prompt & toggle button, NOT open modal
  api.clearDrawnTexts();
  api.draw();
  let texts = api.getDrawnTexts();
  assert.ok(texts.some(t => t.includes("KHAI HỎA")), "Cannon aiming prompt must render");
  assert.ok(texts.some(t => t.includes("NÂNG CẤP")), "Upgrade pill button must render");
  assert.ok(!texts.some(t => t.includes("NÂNG CẤP ĐẠI BÁC")), "Full upgrade modal must remain hidden until opened");

  // Clicking the upgrade toggle opens the modal without firing cannon
  const toggleBtn = api.getDiveUpgradeToggleRect();
  api.setDiveState({ wallet: 5000 });
  api.handlePointer({
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    clientX: ((toggleBtn.x + toggleBtn.w / 2) * 844) / st.W,
    clientY: ((toggleBtn.y + toggleBtn.h / 2) * 390) / st.H
  });
  st = api.getState();
  assert.equal(st.diveUpgradeModalOpen, true, "Clicking toggle must open Upgrade Drawer");
  assert.equal(st.divePhase, "aiming", "Opening Upgrade Drawer must NOT fire cannon");

  // Clicking row 0 button inside modal upgrades launchPower & deducts coins
  const modal = api.getDiveUpgradeModalRects();
  assert.equal(modal.rows.length, 3, "Modal must have 3 upgrade rows");
  const lpBtn = modal.rows[0].btn;
  api.handlePointer({
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    clientX: ((lpBtn.x + lpBtn.w / 2) * 844) / st.W,
    clientY: ((lpBtn.y + lpBtn.h / 2) * 390) / st.H
  });
  st = api.getState();
  assert.equal(st.diveUpgrades.launchPower, 2, "Modal upgrade button must increment launchPower to Lv.2");
  assert.equal(st.wallet, 5000 - api.DIVE_UPGRADE_COSTS[0], "Upgrading must deduct Lv.1 -> Lv.2 cost (100)");

  // Clicking close button closes modal cleanly
  api.handlePointer({
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    clientX: ((modal.closeBtn.x + modal.closeBtn.w / 2) * 844) / st.W,
    clientY: ((modal.closeBtn.y + modal.closeBtn.h / 2) * 390) / st.H
  });
  assert.equal(api.getState().diveUpgradeModalOpen, false, "Close button must close Upgrade Drawer");

  // Max out launchPower at Lv.5 cap
  for (let i = 0; i < 6; i++) api.buyDiveUpgrade("launchPower");
  assert.equal(api.getState().diveUpgrades.launchPower, 5, "Upgrade level must cap at Lv.5");

  // Cannon weak launch vs perfect launch
  api.startGame(true);
  api.launchDiveBounce(0.2);
  const weakVx = api.getState().diveVx;
  assert.equal(api.getState().divePhase, "flying");
  assert.equal(api.getState().diveCannonRecoil, 1, "Firing cannon must trigger recoil animation");

  api.startGame(true);
  api.launchDiveBounce(0.95);
  const perfectVx = api.getState().diveVx;
  assert.ok(perfectVx > weakVx + 4.5, `Perfect cannon launch (${perfectVx.toFixed(1)}) must beat weak (${weakVx.toFixed(1)})`);
});

test("test_divebounce_sparse_pacing_physics_and_record_flag", () => {
  const { api } = createDiveSandbox(844, 390);
  api.setMode("diveBounce", "normal", "default");
  api.startGame(true);

  // 1. Verify Bouncemasters sparse spacing (>= 440px in normal mode)
  let st = api.getState();
  for (let i = 0; i < 6; i++) {
    const last = st.bounceObjects[st.bounceObjects.length - 1];
    api.spawnDiveCluster(last.x + last.w);
    st = api.getState();
  }
  for (let i = 1; i < st.bounceObjects.length; i++) {
    const prev = st.bounceObjects[i - 1];
    const curr = st.bounceObjects[i];
    const gap = curr.x - (prev.x + prev.w);
    assert.ok(gap >= 430, `Sparse Bouncemasters gap (${gap}px) must stay >= 430px in normal mode`);
  }

  api.setDiveState({ divePhase: "flying", devMode: false });

  // 2. Bare ground bounce slows horizontal momentum and rebounds (non-lethal while fast)
  st = api.getState();
  st.bounceObjects.length = 0;
  api.setDiveState({ diveVx: 8.0, bounceCombo: 2 });
  api.setBird({ y: st.groundY - st.bird.radius + 1, velocity: 7.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 8.0);
  st = api.getState();
  assert.equal(st.state, "playing", "Fast bare-ground bounce must NOT kill bird");
  assert.ok(st.diveVx < 8.0 && st.diveVx > 3.0, "Ground bounce must apply friction");
  assert.ok(st.bird.velocity < -2.0, "Ground bounce must rebound bird upward");
  assert.equal(st.bounceCombo, 0, "Bare ground bounce resets combo");

  // 3. Bare ground bounce with <= 0.55 diveVx ends run
  st = api.getState();
  st.bounceObjects.length = 0;
  api.setDiveState({ diveVx: 0.6, state: "playing", devMode: false });
  api.setBird({ y: st.groundY - st.bird.radius + 1, velocity: 3.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 0.6);
  assert.notEqual(api.getState().state, "playing", "Stopping horizontally on ground must end game");

  // 4. Dive Slam on Bouncer + Record Flag passing
  api.startGame(true);
  api.setDiveState({ divePhase: "flying", diveVx: 8.5, diveSlamActive: true, bounceCombo: 0, wallet: 0, diveRunStartBest: 25, diveDistance: 24.5, diveBestFlagPassed: false });
  st = api.getState();
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 34, y: st.groundY - 22, w: 68, h: 22, type: "bouncer", compress: 0, broken: false, scored: false });
  api.setBird({ y: st.groundY - 22 - st.bird.radius + 2, velocity: 12.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 8.5);
  st = api.getState();
  assert.ok(st.diveVx >= 11.5, "Slam on bouncer must boost diveVx");
  assert.ok(st.bird.velocity <= -12.0, "Slam on bouncer must launch skyward strongly");
  assert.equal(st.bounceCombo, 1);
  assert.equal(st.diveBestFlagPassed, true, "Crossing diveRunStartBest must trigger Record Flag celebration");

  // 5. Rocket Barrel grants supersonic invincible speed + timer
  st = api.getState();
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 22, y: st.groundY - 34, w: 44, h: 34, type: "rocket", compress: 0, broken: false, scored: false });
  api.setDiveState({ diveVx: 7.0, diveRocketTimer: 0, wallet: 0 });
  api.setBird({ y: st.groundY - 30, velocity: 5.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 7.0);
  st = api.getState();
  assert.ok(st.diveRocketTimer >= 90);
  assert.ok(st.diveVx >= 16.5);
  assert.ok(st.wallet >= 2);

  // 6. Treasure Chest awards +5 coins AND spawns animated open chest rig
  st = api.getState();
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 24, y: st.groundY - 30, w: 48, h: 30, type: "treasure", compress: 0, broken: false, scored: false });
  api.setDiveState({ diveRocketTimer: 0, wallet: 0 });
  api.setBird({ y: st.groundY - 28, velocity: 4.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 8.0);
  st = api.getState();
  assert.ok(st.wallet >= 5, "Treasure chest must award +5 coins");
  assert.equal(st.diveOpenedChests.length, 1, "Opening treasure chest must spawn hinged-lid open chest animation");

  // 7. Trap slows down when slow, but SHATTERS for +15m +2 xu when supersonic/rocket
  st = api.getState();
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 24, y: st.groundY - 28, w: 48, h: 28, type: "trap", compress: 0, broken: false, scored: false });
  api.setDiveState({ diveRocketTimer: 0, diveVx: 8.0, bounceCombo: 2 });
  api.setBird({ y: st.groundY - 26, velocity: 4.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 8.0);
  st = api.getState();
  assert.ok(st.diveVx < 5.0);
  assert.equal(st.bounceCombo, 0);

  st = api.getState();
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 24, y: st.groundY - 28, w: 48, h: 28, type: "trap", compress: 0, broken: false, scored: false });
  const distBefore = api.getState().diveDistance;
  api.setDiveState({ diveRocketTimer: 40, diveVx: 17.0, wallet: 0 });
  api.setBird({ y: st.groundY - 26, velocity: 2.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 17.0);
  st = api.getState();
  assert.ok(st.diveDistance >= distBefore + 15);
  assert.ok(st.wallet >= 2);
});

test("test_divebounce_all_9_maps_rigs_hud_and_radar", () => {
  const { api } = createDiveSandbox(844, 390);

  for (const mapId of api.mapOrder) {
    api.setMode("diveBounce", "normal", mapId);
    api.startGame(true);
    let st = api.getState();

    // Render cannon aiming + upgrade modal open on each map
    api.setDiveState({ diveUpgradeModalOpen: true });
    api.draw();
    api.setDiveState({ diveUpgradeModalOpen: false, diveRunStartBest: 50, diveDistance: 45 });

    // Fly high at supersonic speed -> verify Bouncemasters dynamic zoom-out & lead camera across 25 frames
    api.launchDiveBounce(0.92);
    st = api.getState();
    st.bounceObjects.length = 0;
    st.bounceObjects.push(
      { x: 190, y: st.groundY - 24, w: 68, h: 24, type: "bouncer",  compress: 0.5, broken: false, scored: false },
      { x: 370, y: st.groundY - 34, w: 44, h: 34, type: "rocket",   compress: 0,   broken: false, scored: false },
      { x: 530, y: st.groundY - 30, w: 48, h: 30, type: "treasure", compress: 0,   broken: false, scored: false },
      { x: 700, y: st.groundY - 28, w: 48, h: 28, type: "trap",     compress: 0,   broken: false, scored: false }
    );
    st.diveOpenedChests.push({ x: 820, y: st.groundY - 30, w: 48, h: 30, timer: 18, maxTimer: 34 });
    api.setDiveState({ diveRocketTimer: 40, devMode: false, bestScore: 120, diveRunStartBest: 120, diveDistance: 135 });
    api.setBird({ y: -320, velocity: -5.0 });
    for (let f = 0; f < 25; f++) {
      api.update(1);
    }

    st = api.getState();
    assert.ok(st.diveCamZoom < 0.80, `${mapId}: High-speed sky flight must dynamically zoom out camera (zoom=${st.diveCamZoom})`);
    assert.ok(st.diveCamLeadX > 0, `${mapId}: Landscape fast flight must shift camera horizon lead forward`);
    assert.ok(st.diveCamY < -24, `${mapId}: High sky flight must pan camera upward (camY=${st.diveCamY})`);

    api.clearDrawnTexts();
    api.draw();
    const texts = api.getDrawnTexts();
    assert.ok(texts.some(t => t.endsWith("m")), `${mapId}: Minimalist HUD must render distance in meters`);
    assert.ok(texts.some(t => t.includes("KỶ LỤC MỚI")), `${mapId}: Crossing bestScore must show KỶ LỤC MỚI`);
    assert.ok(!texts.some(t => t.includes("RADAR ĐẤT:")), `${mapId}: Bulky RADAR ĐẤT text bar must be gone`);
  }
});

test("test_divebounce_playful_cannon_charge_bird_in_barrel_and_object_juice", () => {
  const { api } = createDiveSandbox(844, 390);
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const swJs = fs.readFileSync(path.join(ROOT_DIR, "sw.js"), "utf8");
  const swCacheMatch = swJs.match(/CACHE_NAME\s*=\s*"flappy-bird-pwa-v(\d+)"/);
  assert.ok(swCacheMatch && Number(swCacheMatch[1]) >= 5, "sw.js CACHE_NAME must be v5 or newer");
  assert.ok(!gameJs.includes('fillText("⚡+VX"'), "Sky boost ring must replace debug text ⚡+VX with vector chevrons");

  // 1. All 9 maps have distinct playful cannon themes
  for (const mapId of api.mapOrder) {
    assert.ok(api.DIVE_CANNON_THEMES[mapId], `DIVE_CANNON_THEMES missing ${mapId}`);
  }

  // 2. Standalone drawBird() is hidden in ready, aiming, AND charging so bird never floats outside cannon
  api.setMode("diveBounce", "normal", "default");
  api.startGame(false);
  const drawBirdStart = gameJs.indexOf("function drawBird()");
  const drawBirdHead = gameJs.slice(drawBirdStart, drawBirdStart + 260);
  assert.ok(
    drawBirdHead.includes('state === "ready"') && drawBirdHead.includes('divePhase === "charging"'),
    "drawBird must hide standalone bird in ready, aiming, and charging phases"
  );
  const cannonStart = gameJs.indexOf("function drawDiveCannon()");
  const cannonEnd = gameJs.indexOf("function drawDiveMilestones()", cannonStart);
  const cannonFn = gameJs.slice(cannonStart, cannonEnd);
  assert.ok(!cannonFn.includes("ctx.rect(-2, -28, 66, 56)"), "drawDiveCannon must not let tail/wings poke through barrel");
  assert.ok(
    cannonFn.includes("ctx.moveTo(28, -14.5)") && cannonFn.includes("ctx.quadraticCurveTo(22.5, 0, 28, 14.5)"),
    "drawDiveCannon must clip bird strictly along curved muzzle opening"
  );

  // 3. Tapping cannon triggers 0.12s charging phase, ignores double-tap, then blasts automatically into flying
  api.startGame(true);
  assert.equal(api.getState().divePhase, "aiming");
  api.triggerDiveSlam();
  let st = api.getState();
  assert.equal(st.divePhase, "charging", "First tap must enter 0.12s charging anticipation phase");
  assert.equal(st.diveChargeTimer, api.DIVE_CHARGE_FRAMES, "diveChargeTimer must start at DIVE_CHARGE_FRAMES (~7.2)");
  api.triggerDiveSlam();
  assert.equal(api.getState().divePhase, "charging", "Duplicate tap during charging must stay locked");

  for (let i = 0; i < 8; i++) api.update(1);
  st = api.getState();
  assert.equal(st.divePhase, "flying", "Cannon must blast into flying after 0.12s charging completes");
  assert.ok(st.diveLaunchAnimTimer > 0, "Launch must trigger bird stretch/tumble animation");
  assert.ok(st.diveBlastFlashTimer > 0, "Launch must trigger jagged cartoon muzzle blast cone");
  assert.ok(st.diveSmokeRings.length >= 1, "Launch must puff a cartoon smoke ring from muzzle");

  // 4. Treasure chest spawns bouncing arc coins; supersonic trap shatter triggers hit-stop & spinning shards
  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 24, y: st.groundY - 30, w: 48, h: 30, type: "treasure", compress: 0, broken: false, scored: false });
  api.setDiveState({ diveRocketTimer: 0, diveDebris: undefined, hitStopTimer: 0 });
  api.setBird({ y: st.groundY - 28, velocity: 4.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 8.0);
  st = api.getState();
  assert.ok(st.diveDebris.some(d => d.kind === "arcCoin"), "Treasure chest must spawn arcCoin debris fountain");

  st.bounceObjects.length = 0;
  st.bounceObjects.push({ x: st.bird.x - 24, y: st.groundY - 28, w: 48, h: 28, type: "trap", compress: 0, broken: false, scored: false });
  api.setDiveState({ diveRocketTimer: 30, diveVx: 17.0, hitStopTimer: 0 });
  api.setBird({ y: st.groundY - 26, velocity: 2.0 });
  api.updateDiveBounce(1, { gravity: 0.28 }, 17.0);
  st = api.getState();
  assert.equal(st.hitStopTimer, 2, "Shattering a trap must trigger 2-frame hit-stop");
  assert.ok(st.diveDebris.some(d => d.kind === "trapShard"), "Shattering a trap must spawn spinning trapShard debris");

  // 5. Render ready, aiming, charging, and flying across all 9 maps cleanly without ⚡+VX
  for (const mapId of api.mapOrder) {
    api.setMode("diveBounce", "normal", mapId);
    api.startGame(false);
    api.draw();
    api.startGame(true);
    api.draw();
    api.triggerDiveSlam();
    api.draw();
    api.clearDrawnTexts();
    api.launchDiveBounce(0.85);
    st = api.getState();
    st.bounceRings.push({ x: st.bird.x + 160, y: st.groundY - 180, radius: 26, collected: false, phase: 0 });
    api.draw();
    assert.ok(!api.getDrawnTexts().some(t => t.includes("⚡+VX")), `${mapId}: Must not draw debug text ⚡+VX`);
  }
});
