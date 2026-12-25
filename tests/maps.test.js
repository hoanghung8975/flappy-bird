const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

function createMapsSandbox(innerWidth = 390, innerHeight = 844) {
  const noop = () => {};
  const ctxProxy = new Proxy({}, {
    get(_t, p) {
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      if (p === "canvas") return { width: 420, height: innerHeight };
      return noop;
    },
    set() { return true; }
  });
  const canvas = {
    width: 420, height: innerHeight, style: {},
    getContext: () => ctxProxy,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: innerWidth, height: innerHeight }),
    addEventListener: noop
  };
  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError, parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth, innerHeight, devicePixelRatio: 3,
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
    `\nwindow.__mapsTest = {
      mapOrder,
      maps,
      TAP_GLIDE_MAP_TWISTS,
      getBriefingData,
      currentPipeSpeed,
      startGame,
      update,
      draw,
      setupScenario: (mode, mapId) => {
        selectedMode = mode;
        selectedMap = mapId;
        selectedLevel = "normal";
        startGame();
        state = "playing";
      },
      setLight: (phase, timer = 10) => {
        streetLightPhase = phase;
        streetLightTimer = timer;
      },
      getLight: () => ({ phase: streetLightPhase, timer: streetLightTimer }),
      getStats: () => ({ score, wallet, pipeCount: pipes.length, ticketCount: metroTickets.length }),
      spawnTicketOnBird: () => {
        metroTickets.push({ x: bird.x, y: bird.y, radius: 14, rot: 0, collected: false });
      },
      spawnPipeBehindBird: () => {
        pipes.push({
          x: bird.x - pipeWidth - 30,
          gapY: 50,
          baseGapY: 50,
          gap: 700,
          scored: false,
          broken: false,
          isMoving: false,
          moveAmp: 0,
          moveSpeed: 0,
          movePhase: 0,
          seed: 1,
          isArmored: false,
          isGold: false,
          isMidasPipe: false,
          goldAwarded: false,
          shaved: false,
          rogueGrazed: false
        });
      },
      spawnRingOnBird: () => {
        const t = tunnels[0] || { x: 200, length: 200, gapY: 200, gap: 150, collectedRings: 0, totalRings: 2 };
        tunnelRings.push({ x: bird.x, y: bird.y, radius: 14, collected: false, isBoost: false, tunnel: t });
      },
      MAP_LIGHTING,
      getMapLighting,
      MAP_PIPE_SPRITE_URLS,
      MAP_PIPE_SPRITES,
      MAP_GROUND_SPRITE_URLS,
      MAP_GROUND_SPRITES,
      drawPipeSprite9Slice,
      getSurfaceGrain,
      drawPipe,
      drawGround,
      drawTunnels,
      drawDiveCannon,
      drawDiveMapBouncer,
      drawDiveMapTrap,
      drawDiveRocketRig,
      drawDiveTreasureRig,
      drawCoin,
      getSamplePipe: () => ({ x: 180, gapY: 180, gap: 160, seed: 1.5, broken: false, isArmored: true, isGold: true, isMidasPipe: false })
    };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });
  return sandbox.__mapsTest;
}

test("test_heaven_map_redrawn_calm_twilight_palette", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const drawBgStart = gameJs.indexOf("function drawBackground()");
  const bgStart = gameJs.indexOf('else if (selectedMap === "heaven")', drawBgStart);
  const bgEnd = gameJs.indexOf('else if (selectedMap === "abyssalSea")', bgStart);
  const heavenBg = gameJs.slice(bgStart, bgEnd);

  assert.ok(!heavenBg.includes("#72efdd"), "Heaven sky must replace overly bright #72efdd top stop");
  assert.ok(!heavenBg.includes("#fff6cc"), "Heaven sky must replace glaring #fff6cc horizon");
  assert.ok(heavenBg.includes("#1e3a8a"), "Heaven sky must use deeper twilight azure #1e3a8a");

  const hudStart = gameJs.indexOf("function drawHUD()");
  const hudHead = gameJs.slice(hudStart, hudStart + 2600);
  assert.ok(
    hudHead.includes('selectedMap === "heaven"'),
    "drawHUD darkBg must include heaven for readable light HUD text"
  );

  const api = createMapsSandbox();
  api.setupScenario("classic", "heaven");
  api.draw();
});

test("test_metroStreet_map_registration_mechanics_and_isolation", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const drawBgStart = gameJs.indexOf("function drawBackground()");
  const mBgStart = gameJs.indexOf('else if (selectedMap === "metroStreet")', drawBgStart);
  const mBgEnd = gameJs.indexOf("      } else {", mBgStart);
  const metroBg = gameJs.slice(mBgStart, mBgEnd);
  assert.ok(!metroBg.includes("#5b21b6"), "metroStreet must not use Cyberpunk dark purple #5b21b6 sky");
  assert.ok(metroBg.includes("#38bdf8") && metroBg.includes("#fde68a"), "metroStreet must use bright autumn daylight palette (#38bdf8 -> #fde68a)");

  const api = createMapsSandbox();

  assert.ok(api.mapOrder.includes("metroStreet"), "mapOrder must register metroStreet");
  assert.ok(api.maps.metroStreet, "maps must configure metroStreet");
  assert.ok(api.TAP_GLIDE_MAP_TWISTS.metroStreet, "TAP_GLIDE_MAP_TWISTS must describe metroStreet");

  // 1. Classic mode: green (+18% speed, +2 score), red (-18% speed), yellow warning transition, Metro Ticket (+3 wallet + green)
  api.setupScenario("classic", "metroStreet");
  api.setLight("green", 30);
  const greenSpeed = api.currentPipeSpeed();
  api.setLight("red", 30);
  const redSpeed = api.currentPipeSpeed();
  assert.ok(greenSpeed > redSpeed * 1.3, `Classic green speed (${greenSpeed.toFixed(2)}) must clearly exceed red speed (${redSpeed.toFixed(2)})`);

  api.setLight("green", 2);
  api.update(3);
  assert.equal(api.getLight().phase, "yellow", "Green light timer expiring must enter yellow transition");
  api.setLight("yellow", 2);
  api.update(3);
  assert.equal(api.getLight().phase, "red", "Yellow after green must transition to red");

  api.setLight("green", 300);
  const beforeScore = api.getStats().score;
  api.spawnPipeBehindBird();
  api.update(1);
  assert.equal(api.getStats().score - beforeScore, 2, "Passing a pipe on metroStreet during Green light must award +2 score");

  api.setLight("red", 300);
  const beforeCoins = api.getStats().wallet;
  api.spawnTicketOnBird();
  api.update(1);
  assert.equal(api.getStats().wallet - beforeCoins, 3, "Collecting a Metro Ticket must grant +3 coins");
  assert.equal(api.getLight().phase, "green", "Collecting a Metro Ticket must switch traffic light to green");
  api.draw();

  // 2. Tap-Glide mode: green gives +15% speed and x2 coins (2 coins/ring), red slows -18%
  api.setupScenario("tapGlide", "metroStreet");
  assert.ok(api.getBriefingData().title.includes(api.maps.metroStreet.name));
  api.setLight("green", 200);
  const tapGreenSpeed = api.currentPipeSpeed();
  api.setLight("red", 200);
  const tapRedSpeed = api.currentPipeSpeed();
  assert.ok(tapGreenSpeed > tapRedSpeed * 1.25, "Tap-Glide green speed must exceed red speed");

  api.setLight("green", 200);
  const coinsBeforeRing = api.getStats().wallet;
  api.spawnRingOnBird();
  api.update(1);
  assert.equal(api.getStats().wallet - coinsBeforeRing, 2, "Collecting a Tap-Glide ring during Green light on metroStreet must award 2 coins");
  api.draw();

  // 3. Roguelike isolation: metroStreet mechanics must NOT change Roguelike speed
  api.setupScenario("roguelike", "metroStreet");
  api.setLight("green", 200);
  const rogueGreen = api.currentPipeSpeed();
  api.setLight("red", 200);
  const rogueRed = api.currentPipeSpeed();
  assert.equal(rogueGreen, rogueRed, "Roguelike mode must remain completely isolated from metroStreet traffic speed modifiers");
});

test("test_all_9_maps_render_cleanly_pc_and_tall_mobile", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const drawBgStart = gameJs.indexOf("function drawBackground()");
  const drawBgEnd = gameJs.indexOf("function drawFish(", drawBgStart);
  const drawBg = gameJs.slice(drawBgStart, drawBgEnd);

  assert.ok(!drawBg.includes("quadraticCurveTo(bx + 100, 500"), "Default map must not hardcode hills to y=500");
  assert.ok(!drawBg.includes("fx += 90"), "mysticForest must not repeat geometric 90px triangle trees");

  for (const [vw, vh] of [[1280, 720], [390, 900], [844, 390]]) {
    const api = createMapsSandbox(vw, vh);
    assert.equal(api.mapOrder.length, 9, "All 9 maps must be registered in mapOrder");
    for (const mapId of api.mapOrder) {
      api.setupScenario("classic", mapId);
      api.update(1);
      api.draw();
    }
  }
});

test("test_hybrid_backdrops_organic_ground_and_sculpted_pipes", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const swJs = fs.readFileSync(path.join(ROOT_DIR, "sw.js"), "utf8");

  assert.ok(!gameJs.includes("function drawCloud("), "Primitive 3-circle drawCloud helper must be removed");
  assert.ok(!gameJs.includes("x += 48"), "Ground must not repeat rigid 48px geometric loops");
  assert.ok(gameJs.includes("GROUND_TILE_W = 512"), "Organic ground must use 512px wide tile cache");
  assert.ok(gameJs.includes("function drawMapBackdropImage("), "Hybrid backdrop parallax loader must exist");

  const api = createMapsSandbox(1280, 720);
  assert.equal(api.mapOrder.length, 9);
  for (const mapId of api.mapOrder) {
    const imgPath = path.join(ROOT_DIR, "assets", "maps", `${mapId}.jpg`);
    assert.ok(fs.existsSync(imgPath), `Missing backdrop asset: assets/maps/${mapId}.jpg`);
    const buf = fs.readFileSync(imgPath);
    assert.equal(buf[0], 0xff, `${mapId}.jpg must start with JPEG byte 0xFF`);
    assert.equal(buf[1], 0xd8, `${mapId}.jpg must start with JPEG byte 0xD8`);
    assert.equal(buf[2], 0xff, `${mapId}.jpg must start with JPEG byte 0xFF`);
    assert.ok(buf.length > 20000 && buf.length < 500000, `${mapId}.jpg size (${buf.length}B) must be compressed within 20KB..500KB`);
    assert.ok(swJs.includes(`./assets/maps/${mapId}.jpg`), `sw.js must precache ./assets/maps/${mapId}.jpg`);
  }
});

test("test_painterly_lighting_grain_and_9slice_sprite_architecture", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const swJs = fs.readFileSync(path.join(ROOT_DIR, "sw.js"), "utf8");
  const swCacheMatch = swJs.match(/CACHE_NAME\s*=\s*"flappy-bird-pwa-v(\d+)"/);
  assert.ok(swCacheMatch && Number(swCacheMatch[1]) >= 4, "sw.js CACHE_NAME must be v4 or newer");

  const pipeFnStart = gameJs.indexOf("function drawPipe(");
  const pipeFnEnd = gameJs.indexOf("function drawSuckedObjects(", pipeFnStart);
  const pipeFn = gameJs.slice(pipeFnStart, pipeFnEnd);
  assert.ok(!pipeFn.includes('const ink = "#090d16"'), "drawPipe must not use flat black #090d16 ink");
  assert.ok(pipeFn.includes("getMapLighting("), "drawPipe must use getMapLighting");
  assert.ok(pipeFn.includes("applySurfaceGrain("), "drawPipe must apply procedural surface grain");
  assert.ok(pipeFn.includes("drawPipeSprite9Slice("), "drawPipe must hook into 9-slice sprite renderer");

  const tunnelStart = gameJs.indexOf("function drawTunnels(");
  const tunnelEnd = gameJs.indexOf("function drawGusts(", tunnelStart);
  const tunnelFn = gameJs.slice(tunnelStart, tunnelEnd);
  assert.ok(tunnelFn.includes("getMapLighting("), "drawTunnels must use getMapLighting");
  assert.ok(tunnelFn.includes("applySurfaceGrain("), "drawTunnels must apply procedural surface grain");

  const forbiddenInks = new Set(["#000000", "#090d16", "#0f172a", "#020617"]);
  const api = createMapsSandbox(1280, 720);
  const samplePipe = api.getSamplePipe();

  for (const mapId of api.mapOrder) {
    const L = api.MAP_LIGHTING[mapId];
    assert.ok(L, `MAP_LIGHTING missing entry for ${mapId}`);
    assert.ok(!forbiddenInks.has(String(L.shadowInk).toLowerCase()), `${mapId} shadowInk must not be harsh black (${L.shadowInk})`);
    assert.ok(L.rimLight && L.ambientTint && L.contactShadow && L.tunnelWallTop && L.grainStyle, `${mapId} MAP_LIGHTING must define full atmospheric palette`);

    api.setupScenario("classic", mapId);
    // Procedural painterly path
    assert.equal(api.getSurfaceGrain(mapId), null, "Node sandbox must guard offscreen canvas returning main canvas");
    api.drawPipe(samplePipe);
    api.drawGround();
    api.drawTunnels();
    api.drawDiveCannon();
    api.drawDiveMapBouncer({ x: 240, y: 500, w: 64, h: 24, compress: 0.2 });
    api.drawDiveMapTrap({ x: 360, y: 500, w: 48, h: 28 });
    api.drawDiveRocketRig(200, 300, -0.2, 1, true);
    api.drawDiveTreasureRig(420, 490, 44, 34, 0.4);
    api.drawCoin({ x: 300, y: 260, radius: 14, phase: 0.5, isFire: false, isJackpot: false });

    // Ready-to-drop 9-slice sprite path (mock loaded Image)
    api.MAP_PIPE_SPRITES[mapId] = { complete: true, naturalWidth: 128, naturalHeight: 320 };
    api.MAP_GROUND_SPRITES[mapId] = { complete: true, naturalWidth: 512, naturalHeight: 96 };
    api.drawPipe(samplePipe);
    api.drawGround();
    delete api.MAP_PIPE_SPRITES[mapId];
    delete api.MAP_GROUND_SPRITES[mapId];
  }
});

test("test_applySurfaceGrain_never_overwrites_active_stroke_path", () => {
  const noop = () => {};
  let currentPathKind = "none";
  let badStrokes = [];
  let activeLabel = "";

  const ctxMock = new Proxy({}, {
    get(_t, p) {
      if (p === "beginPath") return () => { currentPathKind = "empty"; };
      if (p === "moveTo" || p === "quadraticCurveTo" || p === "bezierCurveTo" || p === "arc" || p === "ellipse") {
        return () => { currentPathKind = "custom"; };
      }
      if (p === "rect") {
        return () => { if (currentPathKind === "empty") currentPathKind = "rect"; };
      }
      if (p === "stroke") {
        return () => {
          if (currentPathKind === "rect") badStrokes.push(activeLabel);
        };
      }
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      if (p === "canvas") return { width: 1280, height: 720 };
      return noop;
    },
    set() { return true; }
  });

  const mainCanvas = {
    width: 1280, height: 720, style: {},
    getContext: () => ctxMock,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
    addEventListener: noop
  };
  const offscreenCtx = new Proxy({}, {
    get(_t, p) {
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      return noop;
    },
    set() { return true; }
  });
  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError, parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    navigator: { userAgent: "Mozilla/5.0", maxTouchPoints: 0 },
    location: { protocol: "https:", hostname: "localhost" },
    addEventListener: noop,
    document: {
      getElementById: () => mainCanvas,
      querySelector: () => null,
      createElement: () => ({ width: 0, height: 0, getContext: () => offscreenCtx }),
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
    `\nwindow.__grainTest = { mapOrder, setup: (m, mapId) => { selectedMode = m; selectedMap = mapId; startGame(); state = "playing"; }, drawPipe, drawDiveCannon, getSamplePipe: () => ({ x: 180, gapY: 180, gap: 160, seed: 1.5, broken: false, isArmored: false, isGold: false, isMidasPipe: false }), getSurfaceGrain };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(gameCode, sandbox, { filename: "game.js" });

  const t = sandbox.__grainTest;
  const pipe = t.getSamplePipe();
  for (const mapId of t.mapOrder) {
    assert.ok(t.getSurfaceGrain(mapId), `Offscreen grain tile must be created for ${mapId}`);
    activeLabel = `drawPipe:${mapId}`;
    t.setup("classic", mapId);
    t.drawPipe(pipe);
    activeLabel = `drawDiveCannon:${mapId}`;
    t.setup("diveBounce", mapId);
    t.drawDiveCannon();
  }
  assert.deepEqual(badStrokes, [], `stroke() must never draw an accidental rect() bounding box from applySurfaceGrain: ${badStrokes.join(", ")}`);
});

test("transformFlash stays normalized [0, 1] across warp/boss events so bird never inflates or distorts", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");
  const badAssigns = [];
  for (const m of src.matchAll(/\btransformFlash\s*=\s*([0-9]+(?:\.[0-9]+)?)/g)) {
    const val = Number(m[1]);
    if (!Number.isFinite(val) || val < 0 || val > 1) {
      badAssigns.push(m[0]);
    }
  }
  assert.deepEqual(
    badAssigns,
    [],
    `transformFlash must be normalized in [0, 1] (decays at 1/15 per frame), found: ${badAssigns.join(", ")}`
  );
  assert.match(
    src,
    /const tFlash = Math\.max\(0,\s*Math\.min\(1,/,
    "computeBirdRigPose must clamp tFlash to [0, 1] to prevent squash/beak distortion"
  );
  assert.match(
    src,
    /const strength = Math\.max\(0,\s*Math\.min\(1,\s*Math\.max\(postFxPulse,\s*transformFlash\)\)\);/,
    "drawPostFxPulse must clamp strength to [0, 1]"
  );
});

