const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const GAME_JS_PATH = path.join(__dirname, "..", "game.js");

function getFnBody(js, fnName) {
  const start = js.indexOf(`function ${fnName}(`);
  assert.ok(start !== -1, `Could not find function ${fnName}`);
  const nextFn = js.indexOf("\n    function ", start + 10);
  return js.slice(start, nextFn === -1 ? js.length : nextFn);
}

test("test_tapglide_physics_and_speed_scaling", () => {
  const js = fs.readFileSync(GAME_JS_PATH, "utf8");

  assert.ok(!js.includes("tunnelSpawnDist"), "Dead variable tunnelSpawnDist must be removed");
  assert.ok(js.includes("const GLIDE_HOLD_FRAMES = 6;"), "GLIDE_HOLD_FRAMES must be 6 frames (~0.1s)");
  assert.ok(js.includes("let tunnelsCleared = 0;"), "tunnelsCleared counter must be declared");
  assert.ok(js.includes("maxDeltaY:") && js.includes("gustForce:"), "TUNNEL_SETTINGS must define maxDeltaY and gustForce");

  for (const fnName of ["startGame", "goHome"]) {
    const body = getFnBody(js, fnName);
    assert.ok(body.includes("tunnelsCleared = 0;"), `${fnName} must reset tunnelsCleared`);
  }

  for (const fnName of ["currentPipeSpeed", "currentPhysics"]) {
    const body = getFnBody(js, fnName);
    assert.ok(
      body.includes('selectedMode === "tapGlide" ? tunnelsCleared : score'),
      `${fnName} must scale Tap-Glide speed/physics using tunnelsCleared instead of score`
    );
  }

  const updateBody = getFnBody(js, "update");
  assert.ok(updateBody.includes("holdDuration >= GLIDE_HOLD_FRAMES"), "update() must use GLIDE_HOLD_FRAMES");
  assert.ok(updateBody.includes("physics.gravity * glideGravScale"), "update() must multiply gravity by glideGravScale (0.10 / 0.085 on heaven)");
  assert.ok(updateBody.includes("Math.min(bird.velocity, 0.38)"), "Glide max fall speed must be capped at 0.38");

  const drawBirdBody = getFnBody(js, "drawBird");
  assert.ok(drawBirdBody.includes("holdDuration >= GLIDE_HOLD_FRAMES"), "drawBird() wind trail must match GLIDE_HOLD_FRAMES");

  assert.ok(js.includes('document.addEventListener("visibilitychange"'), "Must reset hold state on visibilitychange");
  const pauseIdx = js.indexOf("if (hitTest(x, y, pauseButton))");
  assert.ok(js.slice(pauseIdx, pauseIdx + 220).includes("isHoldingInput = false;"), "pauseButton click must clear isHoldingInput");
  const keyPIdx = js.indexOf('if (event.code === "KeyP")');
  assert.ok(js.slice(keyPIdx, keyPIdx + 220).includes("isHoldingInput = false;"), "KeyP pause must clear isHoldingInput");
});

test("test_tapglide_fair_tunnels_and_gusts", () => {
  const js = fs.readFileSync(GAME_JS_PATH, "utf8");

  const spawnBody = getFnBody(js, "spawnTunnel");
  assert.ok(spawnBody.startsWith("function spawnTunnel(customX, isFirst = false)"), "spawnTunnel must accept isFirst flag");
  assert.ok(spawnBody.includes("bird.y - cfg.gap / 2"), "First tunnel must center near bird.y");
  assert.ok(spawnBody.includes("cfg.maxDeltaY"), "Subsequent tunnels must clamp deltaY by cfg.maxDeltaY");
  assert.ok(spawnBody.includes("if (lastTunnel && !isFirst)"), "Gust must only spawn between lastTunnel and new tunnel");
  assert.ok(spawnBody.includes("dy < -50") && spawnBody.includes("dy > 50"), "Gust direction must align with large height transitions");

  const seedBody = getFnBody(js, "seedInitialTunnels");
  assert.ok(seedBody.includes('selectedMode !== "tapGlide"'), "seedInitialTunnels must run only for tapGlide");
  assert.ok(seedBody.includes("W >= 720 ? 340 : 260"), "seedInitialTunnels must start first tunnel near bird.x");
  assert.ok(seedBody.includes("spawnTunnel(firstX, true)"), "seedInitialTunnels must mark first tunnel isFirst=true");

  const startBody = getFnBody(js, "startGame");
  assert.ok(startBody.includes("seedInitialTunnels()"), "startGame must call seedInitialTunnels()");

  const tapBody = getFnBody(js, "updateTapGlide");
  assert.ok(tapBody.includes("cfg.gustForce"), "updateTapGlide must apply difficulty-scaled cfg.gustForce");
  assert.ok(tapBody.includes("physics.maxFallSpeed * 0.85"), "updateTapGlide must clamp velocity inside gusts");
});

test("test_tapglide_hitbox_and_perfect_tunnel", () => {
  const js = fs.readFileSync(GAME_JS_PATH, "utf8");
  const tapBody = getFnBody(js, "updateTapGlide");

  assert.ok(tapBody.includes("const laserPad = 2.5;"), "updateTapGlide must apply 2.5px laser hitbox forgiveness");
  assert.ok(tapBody.includes("tunnel.x + 2"), "updateTapGlide must bevel tunnel entrance X by 2px");
  assert.ok(tapBody.includes("tunnelsCleared++;"), "updateTapGlide must increment tunnelsCleared on tunnel pass");
  assert.ok(tapBody.includes("syncHighScores(prevScore);"), "updateTapGlide must use syncHighScores helper");
  assert.ok(!tapBody.includes("saveAllTimeBest()"), "updateTapGlide must not duplicate saveAllTimeBest logic");
  assert.ok(tapBody.includes('"+2Đ +" + coinGain + " XU"'), "Collecting a tunnel ring must show floating score text");
  assert.ok(tapBody.includes("ring.tunnel.collectedRings") && tapBody.includes("HOÀN HẢO"), "Collecting all rings in a tunnel must trigger Perfect Tunnel bonus");
});

test("test_tapglide_visuals_hud_and_briefing", () => {
  const js = fs.readFileSync(GAME_JS_PATH, "utf8");

  const tunnelsBody = getFnBody(js, "drawTunnels");
  assert.ok(tunnelsBody.includes("L.contactShadow") && tunnelsBody.includes("fillRect(t.x, t.gapY, t.length, t.gap)"), "drawTunnels must shade interior corridor for contrast on light maps");
  assert.ok(tunnelsBody.includes("L.tunnelWallMid") && tunnelsBody.includes("t.x + t.length - 10"), "drawTunnels must draw emitter posts at tunnel ends");

  const gustsBody = getFnBody(js, "drawGusts");
  assert.ok(gustsBody.includes("▲ LÊN") && gustsBody.includes("▼ XUỐNG"), "drawGusts must draw direction labels");
  assert.ok(gustsBody.includes("groundY - 35"), "Gust direction badge must sit above groundY to avoid top HUD overlap");

  const hudBody = getFnBody(js, "drawHUD");
  assert.ok(hudBody.includes('"HẦM " + tunnelsCleared'), "drawHUD must show cleared tunnel counter in tapGlide");

  const menuBody = getFnBody(js, "drawMenu");
  assert.ok(menuBody.includes('selectedMode === "tapGlide" ? "Điểm cao"'), "drawMenu must label Tap-Glide bestScore as Điểm cao");

  const updateBody = getFnBody(js, "update");
  assert.ok(updateBody.includes("inActiveGust"), "update() glide clamp must yield inside active gusts so up/down gusts push smoothly");

  const briefBody = getFnBody(js, "getBriefingData");
  assert.ok(briefBody.includes(">0.1s") && briefBody.includes("Hoàn Hảo"), "getBriefingData tapGlide must mention >0.1s glide and Perfect Tunnel");
});

test("test_tapglide_per_map_mechanics", () => {
  const js = fs.readFileSync(GAME_JS_PATH, "utf8");

  assert.ok(js.includes("TAP_GLIDE_MAP_TWISTS"), "Must define TAP_GLIDE_MAP_TWISTS for all maps");
  for (const mapId of [
    "default", "hell", "heaven", "abyssalSea",
    "spaceStation", "cyberCity", "mysticForest", "clockworkRealm", "metroStreet"
  ]) {
    assert.ok(
      js.slice(js.indexOf("TAP_GLIDE_MAP_TWISTS"), js.indexOf("TAP_GLIDE_MAP_TWISTS") + 1200).includes(`${mapId}:`),
      `TAP_GLIDE_MAP_TWISTS must configure ${mapId}`
    );
  }

  for (const stateVar of ["tunnelShield", "tunnelBoostTimer", "tunnelGlitchTimer", "tunnelSlowTimer"]) {
    assert.ok(js.includes(`let ${stateVar}`), `Must declare ${stateVar}`);
    assert.ok(getFnBody(js, "startGame").includes(stateVar), `startGame must initialize/reset ${stateVar}`);
    assert.ok(getFnBody(js, "goHome").includes(stateVar), `goHome must reset ${stateVar}`);
  }

  const spawnBody = getFnBody(js, "spawnTunnel");
  assert.ok(spawnBody.includes('selectedMap === "hell"'), "spawnTunnel must support hell moving tunnels");
  assert.ok(spawnBody.includes('selectedMap === "mysticForest"'), "spawnTunnel must support mysticForest breathing tunnels");
  assert.ok(spawnBody.includes('selectedMap === "spaceStation"') && spawnBody.includes("isBoost"), "spawnTunnel must spawn spaceStation boost rings");

  const speedBody = getFnBody(js, "currentPipeSpeed");
  assert.ok(speedBody.includes("tunnelBoostTimer > 0"), "currentPipeSpeed must boost speed when tunnelBoostTimer > 0");
  assert.ok(speedBody.includes('if (selectedMode === "tapGlide")') && speedBody.includes('if (selectedMap === "abyssalSea")'), "currentPipeSpeed must apply abyssalSea wave speed in tapGlide");

  const tapBody = getFnBody(js, "updateTapGlide");
  assert.ok(tapBody.includes("tunnel.isMoving"), "updateTapGlide must animate hell moving tunnels");
  assert.ok(tapBody.includes("tunnel.isBreathing"), "updateTapGlide must animate mysticForest breathing tunnels");
  assert.ok(tapBody.includes("if (tunnelShield)"), "updateTapGlide must protect once with heaven tunnelShield");
  assert.ok(tapBody.includes('selectedMap === "abyssalSea"'), "updateTapGlide must magnet-pull rings in abyssalSea");
  assert.ok(tapBody.includes("ring.isBoost"), "updateTapGlide must trigger boost on spaceStation boost rings");
  assert.ok(tapBody.includes("tunnelGlitchTimer"), "updateTapGlide must manage cyberCity glitch timer");
  assert.ok(tapBody.includes("tunnelSlowTimer = 132"), "updateTapGlide must trigger clockworkRealm slow-mo on Perfect Tunnel");

  const updateBody = getFnBody(js, "update");
  assert.ok(updateBody.includes("tunnelSlowTimer > 0"), "update() must slow time during clockworkRealm tunnelSlowTimer");
  assert.ok(updateBody.includes('selectedMap === "heaven" ? 0.085 : 0.10'), "update() must reduce glide gravity on heaven");

  assert.ok(getFnBody(js, "getBriefingData").includes("TAP_GLIDE_MAP_TWISTS"), "Briefing must include map-specific Tap-Glide twist");
  assert.ok(getFnBody(js, "drawMenu").includes("TAP_GLIDE_MAP_TWISTS"), "Menu footer must show map-specific Tap-Glide twist");
});

test("test_currentPhysics_no_undeclared_speed_in_tapglide", () => {
  const js = fs.readFileSync(GAME_JS_PATH, "utf8");
  const physBody = getFnBody(js, "currentPhysics");

  const makeCurrentPhysics = new Function(
    "deps",
    `"use strict";
    const {
      getLevel, selectedMode, selectedMap, tunnelsCleared, score,
      referenceSpeed, worldTime, tunnelBoostTimer, hyperTimer,
      HYPER_SETTINGS, selectedLevel, baseGravity, baseFlapStrength,
      baseMaxFallSpeed, rogueStacks, rogueMergedStacks, window
    } = deps;
    ${physBody}
    return currentPhysics;`
  );

  for (const scenario of [
    { selectedMap: "spaceStation", tunnelBoostTimer: 60 },
    { selectedMap: "abyssalSea", tunnelBoostTimer: 0 }
  ]) {
    const fn = makeCurrentPhysics({
      getLevel: () => ({ baseSpeed: 3.1, speedGain: 0.04, maxSpeedBonus: 1.5 }),
      selectedMode: "tapGlide",
      selectedMap: scenario.selectedMap,
      tunnelsCleared: 3,
      score: 12,
      referenceSpeed: 3.1,
      worldTime: 100,
      tunnelBoostTimer: scenario.tunnelBoostTimer,
      hyperTimer: 0,
      HYPER_SETTINGS: { normal: { gravityMult: 1, flapMult: 1, fallMult: 1 } },
      selectedLevel: "normal",
      baseGravity: 0.42,
      baseFlapStrength: -7.5,
      baseMaxFallSpeed: 9,
      rogueStacks: {},
      rogueMergedStacks: {},
      window: { RogueCore: { isMapMechanicActive: () => false, computeGravityMult: () => 1 } }
    });

    const out = fn();
    assert.ok(Number.isFinite(out.gravity) && out.gravity > 0, `${scenario.selectedMap} gravity must be finite > 0`);
    assert.ok(Number.isFinite(out.flapStrength) && out.flapStrength < 0, `${scenario.selectedMap} flapStrength must be finite < 0`);
    assert.ok(Number.isFinite(out.maxFallSpeed) && out.maxFallSpeed > 0, `${scenario.selectedMap} maxFallSpeed must be finite > 0`);
  }

  assert.ok(!physBody.includes("speed *="), "currentPhysics must never mutate undeclared speed");
});

test("test_tapglide_spaceStation_boost_ring_runtime_no_crash", () => {
  const vm = require("node:vm");
  const noop = () => {};
  const ctxProxy = new Proxy({}, {
    get(_t, p) {
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      if (p === "canvas") return { width: 420, height: 700 };
      return noop;
    },
    set() { return true; }
  });
  const canvas = {
    width: 420, height: 700, style: {},
    getContext: () => ctxProxy,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 420, height: 700 }),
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

  const rogueCoreCode = fs.readFileSync(path.join(__dirname, "..", "roguelike-core.js"), "utf8");
  const gameCode = fs.readFileSync(GAME_JS_PATH, "utf8");
  const patchedGame = gameCode.replace(
    /\n\s*requestAnimationFrame\(gameLoop\);\s*$/,
    "\nwindow.__test = { startGame, update, draw, flap, setPlaying: () => { state = \"playing\"; }, setModeMap: (m, mp) => { selectedMode = m; selectedMap = mp; }, spawnBoostRing: () => { const t = tunnels[0] || { x: 200, length: 200, gapY: 200, gap: 150, collectedRings: 0, totalRings: 1 }; tunnelRings.push({ x: bird.x, y: bird.y, radius: 14, collected: false, isBoost: true, tunnel: t }); }, getState: () => ({ score, wallet, tunnelBoostTimer }) };\n"
  );

  vm.runInContext(rogueCoreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patchedGame, sandbox, { filename: "game.js" });

  sandbox.__test.setModeMap("tapGlide", "spaceStation");
  sandbox.__test.startGame();
  sandbox.__test.setPlaying();
  sandbox.__test.spawnBoostRing();

  for (let i = 0; i < 60; i++) {
    if (i % 15 === 0) sandbox.__test.flap();
    sandbox.__test.update(1);
    sandbox.__test.draw();
  }

  const st = sandbox.__test.getState();
  assert.ok(st.score >= 4, `Collecting Space Station boost ring must grant >= 4 score (got ${st.score})`);
  assert.ok(st.wallet >= 1, `Collecting Space Station boost ring must grant >= 1 coin (got ${st.wallet})`);
});
