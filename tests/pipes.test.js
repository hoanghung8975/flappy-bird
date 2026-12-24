const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

function createPipesSandbox(options = {}) {
  const noop = () => {};
  const allowOffscreenCanvas = Boolean(options.allowOffscreenCanvas);
  const width = options.width || 1280;
  const height = options.height || 720;

  let activeLabel = "";
  const metrics = {
    drawImageCalls: 0,
    badDrawImageArgs: [],
    shadowBlurSets: [],
    saveCount: 0,
    restoreCount: 0,
    rectOutsideSave: 0,
    fillStyleUndefinedSets: 0,
    strokeRectOps: 0,
    fillRectOps: 0,
    bezierOrQuadOps: 0,
    beginPathCount: 0,
    strokeCount: 0,
    badStrokes: [],
    rotateCalls: [],
    linearGradients: [],
    clipCount: 0,
    fillRectCalls: []
  };

  const resetMetrics = () => {
    metrics.drawImageCalls = 0;
    metrics.badDrawImageArgs = [];
    metrics.shadowBlurSets = [];
    metrics.saveCount = 0;
    metrics.restoreCount = 0;
    metrics.rectOutsideSave = 0;
    metrics.fillStyleUndefinedSets = 0;
    metrics.strokeRectOps = 0;
    metrics.fillRectOps = 0;
    metrics.bezierOrQuadOps = 0;
    metrics.beginPathCount = 0;
    metrics.strokeCount = 0;
    metrics.badStrokes = [];
    metrics.rotateCalls = [];
    metrics.linearGradients = [];
    metrics.clipCount = 0;
    metrics.fillRectCalls = [];
  };

  const PATH_METHODS = new Set([
    "moveTo",
    "lineTo",
    "bezierCurveTo",
    "quadraticCurveTo",
    "arc",
    "ellipse",
    "fillRect",
    "strokeRect",
    "roundRect"
  ]);

  const makeCtxProxy = (isMain) => {
    let saveDepth = 0;
    let clipDepth = 0;
    const clipStack = [];
    let currentPathKind = "none";
    const state = {};
    return new Proxy(state, {
      get(target, p) {
        if (p === "measureText") return () => ({ width: 40 });
        if (p === "createLinearGradient") {
          return (x0, y0, x1, y1) => {
            if (isMain) metrics.linearGradients.push({ x0, y0, x1, y1, clipDepth });
            return { addColorStop: noop };
          };
        }
        if (p === "createRadialGradient") {
          return () => ({ addColorStop: noop });
        }
        if (p === "canvas") return { width, height };
        if (p === "save") {
          return () => {
            saveDepth++;
            clipStack.push(clipDepth);
            if (isMain) metrics.saveCount++;
          };
        }
        if (p === "restore") {
          return () => {
            saveDepth = Math.max(0, saveDepth - 1);
            if (clipStack.length > 0) clipDepth = clipStack.pop();
            if (isMain) metrics.restoreCount++;
          };
        }
        if (p === "clip") {
          return () => {
            clipDepth++;
            if (isMain) metrics.clipCount++;
          };
        }
        if (p === "rotate") {
          return (ang) => {
            if (isMain) metrics.rotateCalls.push(ang);
          };
        }
        if (p === "beginPath") {
          return () => {
            currentPathKind = "empty";
            if (isMain) metrics.beginPathCount++;
          };
        }
        if (p === "rect") {
          return () => {
            if (currentPathKind === "empty") currentPathKind = "rect";
            if (isMain && saveDepth === 0) metrics.rectOutsideSave++;
          };
        }
        if (p === "stroke") {
          return () => {
            if (isMain) {
              metrics.strokeCount++;
              if (currentPathKind === "rect") metrics.badStrokes.push(activeLabel);
            }
          };
        }
        if (p === "drawImage") {
          return (...args) => {
            if (isMain) {
              metrics.drawImageCalls++;
              if (metrics.drawImageCalls > 1000) {
                throw new Error(`Runaway drawImage loop detected at ${activeLabel}`);
              }
            }
            let bad = false;
            if (args.length === 9) {
              const [, sx, sy, sw, sh, dx, dy, dw, dh] = args;
              if (
                [sx, sy, sw, sh, dx, dy, dw, dh].some((n) => typeof n !== "number" || !Number.isFinite(n)) ||
                sx < 0 || sy < 0 || sw <= 0 || sh <= 0 || dw <= 0 || dh <= 0
              ) {
                bad = true;
              }
            } else if (args.length === 5) {
              const [, dx, dy, dw, dh] = args;
              if (
                [dx, dy, dw, dh].some((n) => typeof n !== "number" || !Number.isFinite(n)) ||
                dw <= 0 || dh <= 0
              ) {
                bad = true;
              }
            }
            if (bad) {
              metrics.badDrawImageArgs.push(`${activeLabel}: ${JSON.stringify(args.slice(1))}`);
            }
          };
        }
        if (PATH_METHODS.has(p)) {
          return (...args) => {
            if (p === "moveTo" || p === "quadraticCurveTo" || p === "bezierCurveTo" || p === "arc" || p === "ellipse") {
              currentPathKind = "custom";
            }
            if (isMain) {
              if (p === "bezierCurveTo" || p === "quadraticCurveTo") metrics.bezierOrQuadOps++;
              if (p === "strokeRect") metrics.strokeRectOps++;
              if (p === "fillRect") {
                metrics.fillRectOps++;
                metrics.fillRectCalls.push({ x: args[0], y: args[1], w: args[2], h: args[3], clipDepth });
              }
            }
          };
        }
        if (p in target) return target[p];
        return noop;
      },
      set(target, p, value) {
        if (p === "shadowBlur" && Number(value) > 0) {
          metrics.shadowBlurSets.push(`${activeLabel}:${value}`);
        }
        if (p === "fillStyle" && value === undefined) {
          metrics.fillStyleUndefinedSets++;
        }
        target[p] = value;
        return true;
      }
    });
  };

  const mainCtx = makeCtxProxy(true);
  const mainCanvas = {
    width,
    height,
    style: {},
    getContext: () => mainCtx,
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }),
    addEventListener: noop
  };

  const offscreenCanvases = [];
  const createElement = (tag) => {
    if (tag === "canvas" && allowOffscreenCanvas) {
      const octx = makeCtxProxy(false);
      const oc = {
        width: 0,
        height: 0,
        getContext: () => octx
      };
      offscreenCanvases.push(oc);
      return oc;
    }
    return mainCanvas;
  };

  const sandbox = {
    console, Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, TypeError, ReferenceError,
    parseInt, parseFloat, isNaN, isFinite,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    navigator: { userAgent: "Mozilla/5.0", maxTouchPoints: 0 },
    location: { protocol: "https:", hostname: "localhost" },
    addEventListener: noop,
    document: {
      getElementById: () => mainCanvas,
      querySelector: () => null,
      createElement,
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
    `\nwindow.__pipesTest = {
      mapOrder,
      pipeWidth,
      MAP_LIGHTING,
      MAP_PIPE_SPRITES,
      PIPE_ART_CACHE: typeof PIPE_ART_CACHE !== "undefined" ? PIPE_ART_CACHE : undefined,
      getPipeArtCache: typeof getPipeArtCache === "function" ? getPipeArtCache : undefined,
      getSurfaceGrain,
      setup: (mode, mapId) => { selectedMode = mode; selectedMap = mapId; startGame(); state = "playing"; },
      setGroundY: (v) => { groundY = v; },
      getGroundY: () => groundY,
      setWorldTime: (v) => { worldTime = v; },
      setStreetLightPhase: (p) => { streetLightPhase = p; },
      setRogueFreezeHazardTimer: (v) => { rogueFreezeHazardTimer = v; },
      setSuckedObjects: (arr) => { suckedObjects = arr; },
      setBird: (patch) => Object.assign(bird, patch),
      getBird: () => bird,
      setPipes: (arr) => { pipes = arr; },
      getPipes: () => pipes,
      setParticles: (arr) => { particles = arr; },
      getParticles: () => particles,
      setTunnelState: ({ list, rings, glitchTimer } = {}) => {
        if (list !== undefined) tunnels = list;
        if (rings !== undefined) tunnelRings = rings;
        if (glitchTimer !== undefined) tunnelGlitchTimer = glitchTimer;
      },
      drawPipe,
      drawSuckedObjects,
      drawTunnels,
      addPipe,
      onRoguePipeDestroyed,
      update,
      getSamplePipe: (overrides = {}) => Object.assign({
        x: 180,
        gapY: 180,
        gap: 160,
        seed: 1.5,
        broken: false,
        isArmored: false,
        isGold: false,
        isMidasPipe: false,
        isMoving: false,
        isBreathing: false,
        isClosingNearMin: false,
        glitchTimer: 0,
        passPulse: 0
      }, overrides)
    };\n`
  );

  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(gameCode, sandbox, { filename: "game.js" });

  return {
    api: sandbox.__pipesTest,
    metrics,
    resetMetrics,
    setActiveLabel: (lbl) => { activeLabel = lbl; },
    offscreenCanvases
  };
}

test("test_pipe_art_cache_dimensions_and_fallback_guard", () => {
  const fb = createPipesSandbox({ allowOffscreenCanvas: false });
  assert.equal(typeof fb.api.getPipeArtCache, "function", "getPipeArtCache must be defined");
  assert.equal(fb.api.getPipeArtCache("default"), null, "Must return null when offscreen canvas returns main canvas");

  const cached = createPipesSandbox({ allowOffscreenCanvas: true });
  const c1 = cached.api.getPipeArtCache("default");
  assert.ok(c1 && c1.shaft && c1.capTop && c1.capBot, "Must bake shaft, capTop, capBot offscreen canvases");
  assert.equal(c1.shaft.width, 88);
  assert.equal(c1.shaft.height, 128);
  assert.equal(c1.capTop.width, 96);
  assert.equal(c1.capTop.height, 40);
  assert.equal(c1.capBot.width, 96);
  assert.equal(c1.capBot.height, 40);
  assert.equal(cached.api.getPipeArtCache("default"), c1, "Must reuse cached entry");
  assert.equal(cached.api.getPipeArtCache("unknownMap"), c1, "Unknown mapId must fall back to default entry");
});

test("test_pipe_batch1_cached_fallback_short_and_sucked", () => {
  const batch1 = ["default", "hell", "heaven", "abyssalSea"];
  for (const allowOffscreenCanvas of [false, true]) {
    const env = createPipesSandbox({ allowOffscreenCanvas });
    const t = env.api;
    const gY = t.getGroundY();

    for (const mapId of batch1) {
      env.resetMetrics();
      t.setup("classic", mapId);

      // Standard pipe
      env.setActiveLabel(`batch1:${mapId}:cached=${allowOffscreenCanvas}:std`);
      t.drawPipe(t.getSamplePipe());
      if (allowOffscreenCanvas) {
        assert.ok(env.metrics.drawImageCalls > 0, `${mapId} cached path must blit via drawImage`);
      }

      // Ultra-short and zero-edge pipes (Review Focus #1)
      const shortCases = [
        { gapY: 18, gap: 160, label: "top18" },
        { gapY: 0, gap: 160, label: "top0" },
        { gapY: Math.max(0, gY - 160 - 14), gap: 160, label: "bot14" },
        { gapY: Math.max(0, gY - 160), gap: 160, label: "bot0" }
      ];
      for (const sc of shortCases) {
        env.setActiveLabel(`batch1:${mapId}:cached=${allowOffscreenCanvas}:${sc.label}`);
        t.drawPipe(t.getSamplePipe({ gapY: sc.gapY, gap: sc.gap }));
      }

      // Minimal pipe payload from drawSuckedObjects() (Review Focus #2)
      env.setActiveLabel(`batch1:${mapId}:cached=${allowOffscreenCanvas}:sucked`);
      t.setSuckedObjects([{ type: "pipe", x: 120, y: 200, rot: 0.2, scale: 0.8, gapY: 160, gap: 150, seed: 2.1 }]);
      t.drawSuckedObjects();
      t.setSuckedObjects([]);

      // External 9-slice PNG override hook
      env.setActiveLabel(`batch1:${mapId}:cached=${allowOffscreenCanvas}:9slice`);
      const beforeDraws = env.metrics.drawImageCalls;
      t.MAP_PIPE_SPRITES[mapId] = { complete: true, naturalWidth: 128, naturalHeight: 320 };
      t.drawPipe(t.getSamplePipe());
      delete t.MAP_PIPE_SPRITES[mapId];
      assert.ok(env.metrics.drawImageCalls > beforeDraws, `${mapId} 9-slice override must call drawImage`);

      assert.deepEqual(env.metrics.badDrawImageArgs, [], `${mapId} bad drawImage args`);
      assert.deepEqual(env.metrics.shadowBlurSets, [], `${mapId} must not set shadowBlur`);
      assert.equal(env.metrics.saveCount, env.metrics.restoreCount, `${mapId} save/restore mismatch`);
      assert.equal(env.metrics.fillStyleUndefinedSets, 0, `${mapId} undefined fillStyle`);
      assert.deepEqual(env.metrics.badStrokes, [], `${mapId} accidental rect stroke after applySurfaceGrain`);
    }
  }
});

test("test_pipe_batch2_all_9_maps_cached_fallback_and_grain_safety", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  const shaftStart = gameJs.indexOf("function paintPipeShaftTile(");
  const shaftEnd = gameJs.indexOf("function paintPipeCapArt(", shaftStart);
  const shaftBody = gameJs.slice(shaftStart, shaftEnd);
  for (const mapId of ["spaceStation", "cyberCity", "mysticForest", "clockworkRealm", "metroStreet"]) {
    assert.ok(shaftBody.includes(`"${mapId}"`), `paintPipeShaftTile must implement ${mapId}`);
  }
  assert.ok(gameJs.includes("function drawMetroSignalBox("), "Must extract shared drawMetroSignalBox helper");

  for (const allowOffscreenCanvas of [false, true]) {
    const env = createPipesSandbox({ allowOffscreenCanvas });
    const t = env.api;
    const gY = t.getGroundY();

    for (const mapId of t.mapOrder) {
      env.resetMetrics();
      t.setup("classic", mapId);
      if (allowOffscreenCanvas) {
        const entry = t.getPipeArtCache(mapId);
        assert.ok(entry && entry.shaft && entry.capTop && entry.capBot, `Cache missing for ${mapId}`);
        assert.equal(entry.shaft.width, 88);
        assert.equal(entry.shaft.height, 128);
        assert.equal(entry.capTop.width, 96);
        assert.equal(entry.capTop.height, 40);
      }

      env.setActiveLabel(`batch2:${mapId}:cached=${allowOffscreenCanvas}:std`);
      t.drawPipe(t.getSamplePipe());
      env.setActiveLabel(`batch2:${mapId}:cached=${allowOffscreenCanvas}:top18`);
      t.drawPipe(t.getSamplePipe({ gapY: 18, gap: 160 }));
      env.setActiveLabel(`batch2:${mapId}:cached=${allowOffscreenCanvas}:bot14`);
      t.drawPipe(t.getSamplePipe({ gapY: Math.max(0, gY - 160 - 14), gap: 160 }));

      if (mapId === "metroStreet") {
        env.setActiveLabel(`batch2:metroStreet:cached=${allowOffscreenCanvas}:sign90`);
        t.drawPipe(t.getSamplePipe({ gapY: 90, gap: 160 }));
        env.setActiveLabel(`batch2:metroStreet:cached=${allowOffscreenCanvas}:sign50`);
        t.drawPipe(t.getSamplePipe({ gapY: 50, gap: 160 }));
      }

      assert.deepEqual(env.metrics.badDrawImageArgs, [], `${mapId} bad drawImage args`);
      assert.deepEqual(env.metrics.shadowBlurSets, [], `${mapId} must not set shadowBlur`);
      assert.equal(env.metrics.saveCount, env.metrics.restoreCount, `${mapId} save/restore mismatch`);
      assert.equal(env.metrics.fillStyleUndefinedSets, 0, `${mapId} undefined fillStyle`);
      assert.deepEqual(env.metrics.badStrokes, [], `${mapId} accidental rect stroke after applySurfaceGrain`);
    }
  }
});

test("test_pipe_dynamic_layer_9_maps_and_external_sprite_gating", () => {
  const env = createPipesSandbox({ allowOffscreenCanvas: true });
  const t = env.api;

  for (const mapId of t.mapOrder) {
    t.setup("classic", mapId);
    for (const wt of [0, 17, 45]) {
      t.setWorldTime(wt);
      if (mapId === "metroStreet") {
        for (const phase of ["red", "yellow", "green"]) {
          t.setStreetLightPhase(phase);
          env.resetMetrics();
          env.setActiveLabel(`dyn:${mapId}:wt=${wt}:${phase}`);
          t.drawPipe(t.getSamplePipe({ passPulse: 0.7 }));
          assert.deepEqual(env.metrics.badDrawImageArgs, []);
          assert.deepEqual(env.metrics.shadowBlurSets, []);
          assert.equal(env.metrics.saveCount, env.metrics.restoreCount);
          assert.equal(env.metrics.fillStyleUndefinedSets, 0);
          assert.deepEqual(env.metrics.badStrokes, []);
        }
      } else {
        env.resetMetrics();
        env.setActiveLabel(`dyn:${mapId}:wt=${wt}`);
        t.drawPipe(t.getSamplePipe({
          passPulse: 0.7,
          isBreathing: mapId === "mysticForest",
          isClosingNearMin: mapId === "mysticForest" && wt === 17
        }));
        assert.deepEqual(env.metrics.badDrawImageArgs, []);
        assert.deepEqual(env.metrics.shadowBlurSets, []);
        assert.equal(env.metrics.saveCount, env.metrics.restoreCount);
        assert.equal(env.metrics.fillStyleUndefinedSets, 0);
        assert.deepEqual(env.metrics.badStrokes, []);
      }
    }

    // External 9-slice sprite gating: suppress procedural geometry-coupled overlays on 8 non-metro maps
    t.MAP_PIPE_SPRITES[mapId] = { complete: true, naturalWidth: 128, naturalHeight: 320 };
    env.resetMetrics();
    env.setActiveLabel(`dyn:${mapId}:extSprite:idle`);
    t.drawPipe(t.getSamplePipe({ passPulse: 0, isClosingNearMin: false }));
    if (mapId === "metroStreet") {
      assert.ok(env.metrics.strokeCount > 1, "metroStreet must still draw signal box over external sprite");
    } else {
      assert.equal(env.metrics.bezierOrQuadOps, 0, `${mapId} must suppress procedural bezier/quad overlays on external sprite`);
      assert.equal(env.metrics.strokeCount, 1, `${mapId} external sprite must only stroke rim-light from drawPipeSprite9Slice`);
    }

    if (mapId === "mysticForest") {
      const idleDraws = env.metrics.drawImageCalls;
      env.resetMetrics();
      env.setActiveLabel("dyn:mysticForest:extSprite:warn");
      t.drawPipe(t.getSamplePipe({ passPulse: 0, isClosingNearMin: true }));
      assert.ok(env.metrics.drawImageCalls > idleDraws || env.metrics.strokeCount > 1, "mysticForest warning glow must remain visible on external sprite");
    }
    delete t.MAP_PIPE_SPRITES[mapId];
  }
});

test("test_pipe_special_states_sculpted_no_strokeRect_and_stacked", () => {
  const env = createPipesSandbox({ allowOffscreenCanvas: true });
  const t = env.api;
  const gY = t.getGroundY();

  t.setup("roguelike", "default");
  t.setWorldTime(22);

  // Individual states
  for (const stateOverride of [
    { isArmored: true },
    { isGold: true },
    { isMidasPipe: true },
    { glitchTimer: 6 },
    { isMoving: true, moveSpeed: 0.03, movePhase: 0 }
  ]) {
    env.resetMetrics();
    env.setActiveLabel(`special:${Object.keys(stateOverride)[0]}`);
    const p = t.getSamplePipe(stateOverride);
    t.drawPipe(p);
    if (stateOverride.glitchTimer) {
      assert.equal(p.glitchTimer, 5, "glitchTimer must decrement by 1");
    }
    assert.equal(env.metrics.strokeRectOps, 0, `drawPipe must not use raw strokeRect for ${Object.keys(stateOverride)[0]}`);
    assert.deepEqual(env.metrics.shadowBlurSets, []);
    assert.equal(env.metrics.saveCount, env.metrics.restoreCount);
    assert.equal(env.metrics.fillStyleUndefinedSets, 0);
  }

  // Stacked states on normal & ultra-short pipe + frozen moving check (Review Focus #3)
  t.setRogueFreezeHazardTimer(0);
  env.resetMetrics();
  env.setActiveLabel("special:stacked:normal");
  const stackedMoving = t.getSamplePipe({
    isArmored: true, isGold: true, isMidasPipe: true, isMoving: true, moveSpeed: 0.04, movePhase: 0, glitchTimer: 6, passPulse: 0.9
  });
  t.drawPipe(stackedMoving);
  assert.equal(stackedMoving.glitchTimer, 5);
  assert.equal(env.metrics.strokeRectOps, 0);
  const movingStrokes = env.metrics.strokeCount;

  t.setRogueFreezeHazardTimer(30);
  env.resetMetrics();
  env.setActiveLabel("special:stacked:frozen");
  t.drawPipe(t.getSamplePipe({
    isArmored: true, isGold: true, isMidasPipe: true, isMoving: true, moveSpeed: 0.04, movePhase: 0, glitchTimer: 6, passPulse: 0.9
  }));
  assert.ok(env.metrics.strokeCount < movingStrokes, "Frozen moving pipe must suppress directional chevron arrows");
  t.setRogueFreezeHazardTimer(0);

  env.resetMetrics();
  env.setActiveLabel("special:stacked:short");
  t.drawPipe(t.getSamplePipe({
    gapY: 20, gap: Math.max(120, gY - 34), isArmored: true, isGold: true, isMidasPipe: true, isMoving: true, glitchTimer: 4, passPulse: 0.8
  }));
  assert.equal(env.metrics.strokeRectOps, 0);
  assert.equal(env.metrics.saveCount, env.metrics.restoreCount);
  assert.deepEqual(env.metrics.badStrokes, []);

  // Minimal sucked pipe safety with special state renderer
  env.resetMetrics();
  env.setActiveLabel("special:sucked");
  t.setSuckedObjects([{ type: "pipe", x: 120, y: 200, rot: 0.1, scale: 0.7, gapY: 160, gap: 150, seed: 3.1 }]);
  t.drawSuckedObjects();
  t.setSuckedObjects([]);
  assert.equal(env.metrics.fillStyleUndefinedSets, 0);
  assert.equal(env.metrics.saveCount, env.metrics.restoreCount);
});

test("test_pipe_pass_pulse_decay_and_9_map_pass_vfx", () => {
  const validKinds = new Set(["leaf", "windStreak", "ember", "feather", "wisp", "bubble", "bolt", "spark", "pixel", "smoke", "debris", "shockwave"]);
  const env = createPipesSandbox({ allowOffscreenCanvas: false });
  const t = env.api;

  t.setup("classic", "default");
  t.addPipe(500);
  const spawned = t.getPipes()[t.getPipes().length - 1];
  assert.equal(spawned.passPulse, 0, "addPipe must initialize passPulse to 0");

  for (const mapId of t.mapOrder) {
    t.setup("classic", mapId);
    const bird = t.getBird();
    const pipe = t.getSamplePipe({
      x: bird.x - t.pipeWidth - 2,
      gapY: 160,
      gap: 240,
      scored: false,
      passPulse: 0
    });
    t.setPipes([pipe]);
    t.setParticles([]);
    t.setBird({ y: 280, velocity: 0 });
    t.update(1);

    assert.equal(pipe.scored, true, `${mapId} pipe must be marked scored`);
    assert.ok(pipe.passPulse > 0.9, `${mapId} passPulse must trigger near 1.0 (got ${pipe.passPulse})`);
    const emitted = t.getParticles();
    assert.ok(emitted.length >= 5 && emitted.length <= 7, `${mapId} spawnPipePassVfx must emit 5..7 particles (got ${emitted.length})`);
    for (const p of emitted) {
      assert.ok(validKinds.has(p.kind), `${mapId} unexpected pass particle kind: ${p.kind}`);
    }

    for (let f = 0; f < 26; f++) {
      t.setBird({ y: 280, velocity: 0 });
      t.update(1);
    }
    assert.equal(pipe.passPulse, 0, `${mapId} passPulse must decay to 0 after ~26 frames`);
  }
});

test("test_pipe_break_vfx_9_maps_and_armored_deflection", () => {
  const env = createPipesSandbox({ allowOffscreenCanvas: false });
  const t = env.api;

  // Armored deflection branch
  t.setup("roguelike", "default");
  t.setParticles([]);
  const armoredPipe = t.getSamplePipe({ isArmored: true, gapY: 180, gap: 160 });
  const deflected = t.onRoguePipeDestroyed(armoredPipe, false);
  assert.equal(deflected, false);
  assert.equal(armoredPipe.broken, false);
  const defParticles = t.getParticles();
  assert.ok(defParticles.some((p) => p.kind === "shockwave" && p.color === "#cbd5e1" && p.size >= 16), "Armored deflection must emit #cbd5e1 shockwave");

  // Full destruction across all 9 maps
  for (const mapId of t.mapOrder) {
    t.setup("roguelike", mapId);
    t.setParticles([]);
    const p = t.getSamplePipe({ isArmored: mapId === "spaceStation", gapY: 180, gap: 160, scored: true });
    const ok = t.onRoguePipeDestroyed(p, true);
    assert.equal(ok, true);
    assert.equal(p.broken, true);
    const emitted = t.getParticles();
    assert.ok(emitted.length >= 12 && emitted.length <= 16, `${mapId} spawnPipeBreakVfx must emit 12..16 particles (got ${emitted.length})`);
    const debris = emitted.filter((pt) => pt.kind === "debris");
    assert.ok(debris.length >= 6, `${mapId} must emit >= 6 debris particles (got ${debris.length})`);
    for (const d of debris) {
      assert.equal(d.gravity, 0.16, `${mapId} debris must have gravity 0.16`);
      assert.ok(d.rotSpeed !== undefined, `${mapId} debris must define rotSpeed`);
    }
    const shockwaves = emitted.filter((pt) => pt.kind === "shockwave");
    assert.equal(shockwaves.length, 1, `${mapId} break VFX must emit 1 shockwave`);
    if (mapId === "spaceStation") {
      assert.ok(debris.some((d) => d.color === "#94a3b8"), "Broken armored pipe must mix titan #94a3b8 debris");
    }
  }

  // Particle cap verification after breaking 15 pipes in a row (Review Focus #5)
  t.setup("roguelike", "hell");
  t.setParticles([]);
  for (let i = 0; i < 15; i++) {
    t.onRoguePipeDestroyed(t.getSamplePipe({ x: 200 + i * 20, gapY: 180, gap: 160, scored: true }), true);
  }
  t.setBird({ y: 260, velocity: 0 });
  t.update(1);
  assert.ok(t.getParticles().length <= 160, `Particles must remain capped <= 160 (got ${t.getParticles().length})`);
});

test("test_tunnels_all_9_maps_edge_walls_and_rings", () => {
  const gameJs = fs.readFileSync(path.join(ROOT_DIR, "game.js"), "utf8");
  assert.ok(gameJs.includes("function drawTunnelMapArchitecture("), "Must define drawTunnelMapArchitecture helper");

  for (const allowOffscreenCanvas of [false, true]) {
    const env = createPipesSandbox({ allowOffscreenCanvas });
    const t = env.api;
    const gY = t.getGroundY();

    for (const mapId of t.mapOrder) {
      t.setup("tapGlide", mapId);
      const phases = mapId === "metroStreet" ? ["red", "yellow", "green"] : ["red"];
      for (const phase of phases) {
        t.setStreetLightPhase(phase);
        t.setWorldTime(24);
        t.setTunnelState({
          list: [
            { x: 80, length: 300, gapY: 160, gap: 150, isMoving: mapId === "hell", isBreathing: mapId === "mysticForest", isClosingNearMin: mapId === "mysticForest" },
            { x: 420, length: 240, gapY: 8, gap: Math.max(80, gY - 16), isMoving: false, isBreathing: false, isClosingNearMin: false }
          ],
          rings: [
            { x: 180, y: 235, radius: 12, isBoost: false, collected: false },
            { x: 260, y: 235, radius: 12, isBoost: true, collected: false }
          ],
          glitchTimer: mapId === "cyberCity" ? 20 : 0
        });
        env.resetMetrics();
        env.setActiveLabel(`tunnels:${mapId}:cached=${allowOffscreenCanvas}:${phase}`);
        t.drawTunnels();

        assert.deepEqual(env.metrics.badDrawImageArgs, [], `${mapId} tunnel bad drawImage args`);
        assert.deepEqual(env.metrics.shadowBlurSets, [], `${mapId} tunnel must not set shadowBlur`);
        assert.equal(env.metrics.saveCount, env.metrics.restoreCount, `${mapId} tunnel save/restore mismatch`);
        assert.equal(env.metrics.fillStyleUndefinedSets, 0, `${mapId} tunnel undefined fillStyle`);
        assert.deepEqual(env.metrics.badStrokes, [], `${mapId} tunnel accidental rect stroke`);
        assert.equal(env.metrics.rectOutsideSave, 0, `${mapId} tunnel rect() outside save/restore`);
      }
    }
  }
});

test("test_regression_fractional_pipe_cached_blit_no_infinite_loop", () => {
  const env = createPipesSandbox({ allowOffscreenCanvas: true });
  const t = env.api;
  t.setup("classic", "hell");

  // Exact fractional gapY/seed combinations reported by reviewer
  const cases = [
    { gapY: 257.9284784039933, gap: 150, seed: 0.05 },
    { gapY: 262.80202185482773, gap: 150, seed: 1.5 }
  ];
  for (const c of cases) {
    env.resetMetrics();
    env.setActiveLabel(`frac:${c.gapY}:${c.seed}`);
    t.drawPipe(t.getSamplePipe(c));
    assert.deepEqual(env.metrics.badDrawImageArgs, []);
  }

  // Sweep 30 frames of update() -> drawPipe() on moving & breathing pipes
  for (const [mapId, override] of [
    ["hell", { isMoving: true, baseGapY: 220, moveAmp: 28, moveSpeed: 0.041, movePhase: 0.3, gap: 150, seed: 1.5 }],
    ["mysticForest", { isBreathing: true, baseGap: 160, centerY: 295, breathPhase: 0.7, gap: 160, seed: 0.05 }]
  ]) {
    t.setup("classic", mapId);
    const p = t.getSamplePipe(override);
    t.setPipes([p]);
    for (let f = 0; f < 30; f++) {
      env.resetMetrics();
      env.setActiveLabel(`fracLoop:${mapId}:f=${f}`);
      t.setBird({ y: 295, velocity: 0 });
      t.update(1);
      t.drawPipe(p);
      assert.deepEqual(env.metrics.badDrawImageArgs, []);
    }
  }
});

test("test_regression_clockwork_gears_do_not_reverse_during_passPulse", () => {
  const env = createPipesSandbox({ allowOffscreenCanvas: true });
  const t = env.api;
  t.setup("classic", "clockworkRealm");

  const angles = [];
  for (const [wt, pulse] of [[3000, 1.0], [3012, 0.5], [3024, 0.0]]) {
    t.setWorldTime(wt);
    env.resetMetrics();
    env.setActiveLabel(`gear:wt=${wt}:p=${pulse}`);
    t.drawPipe(t.getSamplePipe({ scored: true, passPulse: pulse }));
    assert.ok(env.metrics.rotateCalls.length >= 1, "clockworkRealm must rotate gears");
    angles.push(env.metrics.rotateCalls[0]);
  }
  assert.ok(angles[1] > angles[0], `Gear reversed between pulse 1.0 and 0.5: ${angles[0]} -> ${angles[1]}`);
  assert.ok(angles[2] > angles[1], `Gear reversed between pulse 0.5 and 0.0: ${angles[1]} -> ${angles[2]}`);
});

test("test_regression_stacked_armored_gold_collars_do_not_overlap", () => {
  const env = createPipesSandbox({ allowOffscreenCanvas: true });
  const t = env.api;
  t.setup("roguelike", "default");
  env.resetMetrics();
  env.setActiveLabel("stacked:armor+gold");
  t.drawPipe(t.getSamplePipe({ gapY: 180, gap: 160, isArmored: true, isGold: true }));

  // Vertical gradient for armor top band (gapY - 38 .. gapY - 24 => 142..156)
  // Stacked gold top band must shift to a distinct non-overlapping Y interval (e.g. 128..142)
  const collarGrads = env.metrics.linearGradients.filter((g) => g.y1 - g.y0 === 14 && g.y0 < 180);
  assert.equal(collarGrads.length, 2, `Expected 2 distinct top collar bands, got ${JSON.stringify(collarGrads)}`);
  assert.notEqual(collarGrads[0].y0, collarGrads[1].y0, "Stacked gold collar must not completely cover armor clamp");
});

test("test_regression_short_pipe_glitch_and_dynamic_caps_clipped", () => {
  const env = createPipesSandbox({ allowOffscreenCanvas: true });
  const t = env.api;
  const gY = t.getGroundY();

  // glitchTimer at bottomY === groundY must not emit unclipped fillRects below groundY
  t.setup("classic", "cyberCity");
  env.resetMetrics();
  env.setActiveLabel("clip:glitch:bot0");
  t.drawPipe(t.getSamplePipe({ gapY: gY - 160, gap: 160, glitchTimer: 6 }));
  for (const fr of env.metrics.fillRectCalls) {
    if (fr.clipDepth === 0) {
      assert.ok(fr.y >= 0 && fr.y + fr.h <= gY, `Unclipped fillRect leaked outside [0, ${gY}]: ${JSON.stringify(fr)}`);
    }
  }

  // Short pipes with gapY = 18 / groundY - bottomY = 14 on mysticForest, abyssalSea, cyberCity
  for (const mapId of ["mysticForest", "abyssalSea", "cyberCity"]) {
    t.setup("classic", mapId);
    env.resetMetrics();
    env.setActiveLabel(`clip:${mapId}:short18`);
    t.drawPipe(t.getSamplePipe({ gapY: 18, gap: gY - 32, glitchTimer: 6, isBreathing: true, isClosingNearMin: true }));
    assert.ok(env.metrics.clipCount >= 2, `${mapId} short pipe dynamic cap/glitch must clip cleanly`);
    for (const fr of env.metrics.fillRectCalls) {
      if (fr.clipDepth === 0) {
        assert.ok(fr.y >= 0 && fr.y + fr.h <= gY, `${mapId} unclipped fillRect leaked outside [0, ${gY}]: ${JSON.stringify(fr)}`);
      }
    }
  }
});
