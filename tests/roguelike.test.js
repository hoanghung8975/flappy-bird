const test = require("node:test");
const assert = require("node:assert/strict");

const RogueCore = require("../roguelike-core.js");

test("test_catalog_integrity", () => {
  const baseIds = Object.keys(RogueCore.ROGUE_CARDS);
  const mythicIds = Object.keys(RogueCore.ROGUE_MYTHIC_CARDS);

  assert.equal(baseIds.length, 16);
  assert.equal(mythicIds.length, 8);
  assert.equal(RogueCore.ROGUE_COMBO_HINTS.length, 8);
  assert.equal(RogueCore.MAX_ROGUE_SLOTS, 6);

  const byTier = { common: 0, rare: 0, legendary: 0 };
  for (const id of baseIds) {
    byTier[RogueCore.ROGUE_CARDS[id].tier]++;
  }
  assert.deepEqual(byTier, { common: 6, rare: 5, legendary: 5 });

  const seenInRequires = new Map();
  for (const mid of mythicIds) {
    const reqs = RogueCore.ROGUE_MYTHIC_CARDS[mid].requires;
    assert.equal(reqs.length, 2);
    for (const r of reqs) {
      assert.ok(RogueCore.ROGUE_CARDS[r], `Missing base card ${r}`);
      seenInRequires.set(r, (seenInRequires.get(r) || 0) + 1);
    }
  }
  assert.equal(seenInRequires.size, 16);
  for (const [cid, count] of seenInRequires.entries()) {
    assert.equal(count, 1, `Card ${cid} appears ${count} times in mythic pairs`);
  }
});

test("test_fusion_blocks_redraft", () => {
  const state = {
    stacks: {},
    mergedStacks: {},
    hasRevive: false,
    hasShield: false,
    shieldTimer: 0,
    breakerTimer: 0,
    cloneAlive: true,
    clone2Alive: true,
    cloneRespawnTimer: 0,
    clone2RespawnTimer: 0
  };

  RogueCore.applyCardPick(state, RogueCore.ROGUE_CARDS.regenShield);
  const res = RogueCore.applyCardPick(state, RogueCore.ROGUE_CARDS.pipeBreaker);

  assert.equal(res.fusedMythic.id, "mythicFortress");
  assert.equal(state.stacks.mythicFortress, 1);
  assert.equal(state.stacks.regenShield, undefined);
  assert.equal(state.stacks.pipeBreaker, undefined);
  assert.equal(state.mergedStacks.regenShield, 1);
  assert.equal(state.mergedStacks.pipeBreaker, 1);
  assert.equal(RogueCore.getCardLevel(state.stacks, state.mergedStacks, "regenShield"), 1);

  for (let i = 0; i < 40; i++) {
    const draft = RogueCore.rollDraftCards(state.stacks, state.mergedStacks, 5, [], Math.random);
    assert.equal(draft.length, 3);
    for (const c of draft) {
      assert.notEqual(c.id, "regenShield");
      assert.notEqual(c.id, "pipeBreaker");
    }
  }
});

test("test_slot_cap_allows_immediate_fusion", () => {
  const stacks = {
    regenShield: 2,
    mythicPhantomSpeed: 1,
    mythicBladeStorm: 1,
    mythicGoldstorm: 1,
    mythicMidasKing: 1,
    mythicTimeLord: 1
  };
  const mergedStacks = {
    phaseDash: 1, tinyBird: 1,
    sawbladeOrbit: 1, grazeCharge: 1,
    megaMagnet: 1, riskReward: 1,
    midasTouch: 1, luckyDice: 1,
    chronoSlow: 1, featherGravity: 1
  };
  assert.equal(RogueCore.getUsedSlots(stacks), 6);

  for (let i = 0; i < 20; i++) {
    const draft = RogueCore.rollDraftCards(stacks, mergedStacks, 5, [], Math.random);
    assert.equal(draft.length, 3);
    assert.equal(draft[0].id, "pipeBreaker");
    assert.equal(draft[1].id, "_bonusCoins");
    assert.equal(draft[2].id, "_bonusCoins");
  }
});

test("test_physics_clamps", () => {
  const slowStacks = { chronoSlow: 2, mythicTimeLord: 1 };
  assert.equal(RogueCore.computeSpeedMult(slowStacks, {}, {}), 0.70);

  const fastStacks = { mythicPhantomSpeed: 1, mythicGoldstorm: 1 };
  assert.equal(
    RogueCore.computeSpeedMult(fastStacks, {}, { phaseActive: true, goldRushActive: true }),
    1.55
  );

  assert.equal(RogueCore.computeGravityMult({ featherGravity: 2 }, {}), 0.76);
  assert.equal(RogueCore.computeRadiusMult({ tinyBird: 3 }, {}), 0.70);
});

test("test_resolve_lethal_hit_priority_and_boundary", () => {
  const baseState = () => ({
    stacks: { mirrorClone: 1, mythicShadowLegion: 1, regenShield: 2, phoenixRevive: 1, mythicPhoenixGod: 1 },
    mergedStacks: { regenShield: 2 },
    shieldInvuln: 0,
    phaseTimer: 0,
    goldRushTimer: 0,
    hasShield: true,
    cloneAlive: true,
    clone2Alive: true,
    hasRevive: true,
    cloneRespawnTimer: 0,
    clone2RespawnTimer: 0
  });

  // 1. Invuln / phase ignore
  const stIgnore = baseState();
  stIgnore.shieldInvuln = 10;
  assert.equal(RogueCore.resolveLethalHit("boundary", stIgnore, null).outcome, "ignore");

  // 2. Pipe crush for Midas / GoldRush
  const stPipe = baseState();
  const midasRes = RogueCore.resolveLethalHit("pipe", stPipe, { isMidasPipe: true });
  assert.equal(midasRes.outcome, "destroyPipe");
  assert.equal(midasRes.midasBurst, true);

  const stGoldRush = baseState();
  stGoldRush.goldRushTimer = 30;
  assert.equal(RogueCore.resolveLethalHit("pipe", stGoldRush, {}).outcome, "destroyPipe");

  // 3. Boundary priority chain: shield -> clone1 -> clone2 -> revive -> die
  const st = baseState();
  const r1 = RogueCore.resolveLethalHit("boundary", st, null);
  assert.equal(r1.outcome, "shield");
  assert.equal(r1.invulnFrames, 72);
  assert.equal(r1.shieldNova, true);
  assert.equal(st.hasShield, false);

  const r2 = RogueCore.resolveLethalHit("boundary", st, null);
  assert.equal(r2.outcome, "clone1");
  assert.equal(r2.invulnFrames, 48);
  assert.equal(st.cloneAlive, false);
  assert.equal(st.cloneRespawnTimer, 840);

  const r3 = RogueCore.resolveLethalHit("boundary", st, null);
  assert.equal(r3.outcome, "clone2");
  assert.equal(r3.invulnFrames, 48);
  assert.equal(st.clone2Alive, false);
  assert.equal(st.clone2RespawnTimer, 840);

  const r4 = RogueCore.resolveLethalHit("boundary", st, null);
  assert.equal(r4.outcome, "revive");
  assert.equal(r4.invulnFrames, 90);
  assert.equal(r4.phoenixCoins, 15);
  assert.equal(st.hasRevive, false);

  const r5 = RogueCore.resolveLethalHit("boundary", st, null);
  assert.equal(r5.outcome, "die");
});

test("test_is_map_mechanic_active", () => {
  assert.equal(RogueCore.isMapMechanicActive("classic"), true);
  assert.equal(RogueCore.isMapMechanicActive("roguelike"), false);
  assert.equal(RogueCore.isMapMechanicActive("bossRaid"), false);
  assert.equal(RogueCore.isMapMechanicActive("tapGlide"), false);
});

test("test_index_loads_roguelike_core", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const coreIdx = html.indexOf('<script src="roguelike-core.js"></script>');
  const gameIdx = html.indexOf('<script src="game.js"></script>');
  assert.ok(coreIdx !== -1, "index.html must load roguelike-core.js");
  assert.ok(gameIdx !== -1, "index.html must load game.js");
  assert.ok(coreIdx < gameIdx, "roguelike-core.js must load before game.js");
});

test("test_game_js_has_no_removed_cards_or_cdmult_bug", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const js = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");

  const removedIds = [
    "frostArmor", "iceBreath", "magicCircle", "lavaRain", "laserDrone",
    "thunderStrike", "miniBlackHole", "repulsorPulse", "orbitalStrike",
    "panicSlow", "floorBounce", "comboStreak", "portalSkip", "timeAnchor",
    "goldGuard", "shortBlink", "phoenixEmber", "speedFury", "slotMachine",
    "coinDrone", "bountyHunter", "zeroGravityGlide", "mythicInferno",
    "mythicMechFleet", "mythicSwordSaint", "mythicCasinoBoss", "mythicAegis",
    "mythicWarpMaster", "mythicChronoGuard", "mythicThunderGod",
    "mythicFrostEmperor", "mythicSingularity", "mythicArchmage", "mythicJudgment"
  ];
  for (const id of removedIds) {
    assert.ok(!js.includes(`"${id}"`), `Removed card ID "${id}" still present in game.js`);
  }

  assert.ok(!js.includes("getRogueCooldownMult"), "getRogueCooldownMult should be removed");
  assert.ok(js.includes('applyRogueSurvival("pipe"'), "pipe collision must use applyRogueSurvival");
  assert.ok(js.includes('applyRogueSurvival("boundary"'), "boundary collision must use applyRogueSurvival");
});

test("test_map_mechanics_gated_by_isMapMechanicActive", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const js = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");

  const getBody = (fnName) => {
    const start = js.indexOf(`function ${fnName}(`);
    assert.ok(start !== -1, `Could not find function ${fnName}`);
    const nextFn = js.indexOf("\n    function ", start + 10);
    return js.slice(start, nextFn === -1 ? js.length : nextFn);
  };

  for (const fnName of [
    "currentPipeSpeed",
    "currentPhysics",
    "syncHighScores",
    "addPipe",
    "update",
    "drawBird",
    "drawHUD",
    "draw"
  ]) {
    const body = getBody(fnName);
    assert.ok(
      body.includes("isMapMechanicActive("),
      `Function ${fnName} must gate map mechanics with RogueCore.isMapMechanicActive`
    );
  }

  for (const visualFn of ["drawBackground", "drawGround", "drawPipe"]) {
    const body = getBody(visualFn);
    assert.ok(
      !body.includes("isMapMechanicActive("),
      `Visual function ${visualFn} must NOT be gated by isMapMechanicActive`
    );
  }
});

test("test_ui_and_input_fixes", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const js = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");

  assert.ok(!js.includes("getRogueHudIconBounds"), "Dead getRogueHudIconBounds must be removed");
  assert.ok(!js.includes("drawRogueCardInspector"), "Dead drawRogueCardInspector must be removed");
  assert.ok(!js.includes("rogueHudIconBounds"), "Dead rogueHudIconBounds must be removed");

  const getBody = (fnName) => {
    const start = js.indexOf(`function ${fnName}(`);
    assert.ok(start !== -1, `Could not find function ${fnName}`);
    const nextFn = js.indexOf("\n    function ", start + 10);
    return js.slice(start, nextFn === -1 ? js.length : nextFn);
  };

  const ptrStart = js.indexOf("function handlePointer(");
  const ptrEnd = js.indexOf('canvas.addEventListener("pointerdown"', ptrStart);
  const handlePtrOnly = js.slice(ptrStart, ptrEnd);
  const draftIdx = handlePtrOnly.indexOf('state === "rogueDraft"');
  const hudPlayIdx = handlePtrOnly.indexOf('state === "playing" || state === "over" || state === "dying"');
  assert.ok(draftIdx !== -1 && hudPlayIdx !== -1 && draftIdx < hudPlayIdx, "rogueDraft must intercept pointers before playing/over/dying HUD buttons");
  assert.ok(!handlePtrOnly.slice(hudPlayIdx).includes('"rogueDraft"'), "HUD home/restart block must not include rogueDraft");

  const drawBody = getBody("draw");
  const drawDraftBranch = drawBody.slice(
    drawBody.indexOf('else if (state === "rogueDraft")'),
    drawBody.indexOf('else if (state === "playing"')
  );
  assert.ok(!drawDraftBranch.includes("drawHUD()"), "draw() should not draw HUD buttons underneath rogueDraft");

  assert.ok(js.includes("rogueRestartLock > 0"), "KeyR must guard against accidental restart with rogueRestartLock");

  const hudBody = getBody("drawHUD");
  const rogueHud = hudBody.slice(hudBody.indexOf('if (selectedMode === "roguelike")'));
  assert.ok(rogueHud.includes("darkBg ?"), "Roguelike HUD floor/slot text must adapt color using darkBg");

  const pauseBody = getBody("drawPauseOverlay");
  assert.ok(pauseBody.includes("descW < 380"), "drawPauseOverlay must stack tier/level badge on mobile W=420 (descW=368)");

  const briefBody = getBody("getBriefingData");
  assert.ok(briefBody.includes("16") && briefBody.includes("8"), "Roguelike briefing must describe 16 cards and 8 Mythics");

  const updateBody = getBody("update");
  assert.match(
    updateBody,
    /updateRogueProjectiles\(dt\);\s+if \(state !== "playing"\) return;/,
    "update() must exit early if updateRogueProjectiles triggers rogueDraft"
  );
  assert.match(
    updateBody,
    /if \(applyRogueSurvival\("pipe", pipe\)\) \{\s+if \(state !== "playing"\) return;/,
    "update() must exit early if pipe crush triggers rogueDraft"
  );
  assert.match(
    updateBody,
    /rogueThrownBlades\.splice\(i, 1\);\s+\}\s+if \(state !== "playing"\) return;/,
    "update() must exit early if rogueThrownBlades triggers rogueDraft"
  );

  const survivalBody = getBody("applyRogueSurvival");
  assert.ok(survivalBody.includes("phase: Math.random()"), "Midas burst coins must include phase for drawCoin");
});

test("test_pc_viewport_scaling", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  const js = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");

  assert.ok(css.includes("100dvh"), "styles.css must use 100dvh for Android edge-to-edge full screen");
  assert.ok(css.includes("border: none;") && css.includes("border-radius: 0;"), "styles.css must remove frame border and radius");
  assert.ok(!css.includes("width: auto;"), "styles.css must not lock canvas width to auto");

  assert.ok(js.includes("let H = 700;"), "H must be mutable so portrait Android screens can fill full height");

  const resizeStart = js.indexOf("function resizeCanvas(");
  const resizeEnd = js.indexOf("\n    window.addEventListener(\"resize\"", resizeStart);
  const resizeBody = js.slice(resizeStart, resizeEnd);
  assert.ok(resizeBody.includes("groundY = H - groundHeight;"), "resizeCanvas must update groundY dynamically");
  assert.ok(resizeBody.includes("cssScale"), "resizeCanvas must compute cssScale");
  assert.ok(resizeBody.includes("cssScale * (window.devicePixelRatio || 1)"), "canvasRenderScale must multiply cssScale by devicePixelRatio");
  assert.ok(resizeBody.includes("canvas.style.width"), "resizeCanvas must set explicit canvas.style.width");
  assert.ok(resizeBody.includes("canvasRenderScale"), "resizeCanvas must update canvasRenderScale");

  const drawStart = js.indexOf("function draw(");
  const drawBody = js.slice(drawStart, drawStart + 300);
  assert.ok(drawBody.includes("ctx.setTransform(canvasRenderScale, 0, 0, canvasRenderScale, 0, 0)"), "draw() must apply canvasRenderScale transform");
});

test("test_first_pipe_pacing", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const js = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");

  const getBody = (fnName) => {
    const start = js.indexOf(`function ${fnName}(`);
    assert.ok(start !== -1, `Could not find function ${fnName}`);
    const nextFn = js.indexOf("\n    function ", start + 10);
    return js.slice(start, nextFn === -1 ? js.length : nextFn);
  };

  const addBody = getBody("addPipe");
  assert.ok(addBody.startsWith("function addPipe(initialX)"), "addPipe must accept initialX parameter");
  assert.ok(addBody.includes("initialX !== undefined ? initialX : W + 25"), "addPipe must default pipeX to W + 25");

  const seedBody = getBody("seedInitialPipes");
  assert.ok(seedBody.includes('selectedMode !== "classic" && selectedMode !== "roguelike"'), "seedInitialPipes must run only for classic and roguelike");
  assert.ok(seedBody.includes("W >= 720 ? 360 : 280"), "seedInitialPipes must place first pipe closer to bird on PC and mobile");
  assert.ok(seedBody.includes("spawnDistance ="), "seedInitialPipes must sync spawnDistance after seeded chain");

  const startBody = getBody("startGame");
  assert.ok(startBody.includes("seedInitialPipes()"), "startGame must call seedInitialPipes()");
});

test("test_rogue_fusion_preview_pc_and_mobile", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const js = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");

  const getBody = (fnName) => {
    const start = js.indexOf(`function ${fnName}(`);
    assert.ok(start !== -1, `Could not find function ${fnName}`);
    const nextFn = js.indexOf("\n    function ", start + 10);
    return js.slice(start, nextFn === -1 ? js.length : nextFn);
  };

  for (const sym of [
    "rogueHoverCardIndex",
    "roguePreviewMythicId",
    "rogueDraftInfoBounds",
    "drawRogueFusionTooltip",
    "drawRogueFusionModal"
  ]) {
    assert.ok(js.includes(sym), `Missing symbol ${sym} in game.js`);
  }

  for (const fnName of ["startGame", "goHome", "openRogueDraft", "pickRogueCard"]) {
    const body = getBody(fnName);
    assert.ok(body.includes("rogueHoverCardIndex = -1"), `${fnName} must reset rogueHoverCardIndex`);
    assert.ok(body.includes("roguePreviewMythicId = null"), `${fnName} must reset roguePreviewMythicId`);
  }

  assert.ok(js.includes('canvas.addEventListener("pointermove"'), "Canvas must register pointermove listener for PC hover");

  const draftBody = getBody("drawRogueDraft");
  assert.ok(draftBody.includes("rogueDraftInfoBounds"), "drawRogueDraft must populate mobile info button bounds");
  assert.ok(draftBody.includes("drawRogueFusionTooltip("), "drawRogueDraft must draw PC fusion tooltip");
  assert.ok(draftBody.includes("drawRogueFusionModal("), "drawRogueDraft must draw mobile fusion modal");

  const tipBody = getBody("drawRogueFusionTooltip");
  assert.ok(tipBody.includes('wrapTextLines("🔗 Ghép từ:'), "drawRogueFusionTooltip must wrap long formula lines");

  const boundsBody = getBody("getRogueDraftCardBounds");
  assert.ok(boundsBody.includes("hasFusionCard ? 128 : 122"), "getRogueDraftCardBounds must increase mobile cardH when fusion card narrows width");

  const ptrStart = js.indexOf("function handlePointer(");
  const ptrEnd = js.indexOf('canvas.addEventListener("pointerdown"', ptrStart);
  const ptrBody = js.slice(ptrStart, ptrEnd);
  const draftBlock = ptrBody.slice(ptrBody.indexOf('if (state === "rogueDraft")'));
  const modalIdx = draftBlock.indexOf("roguePreviewMythicId");
  const infoIdx = draftBlock.indexOf("rogueDraftInfoBounds");
  const pickIdx = draftBlock.indexOf("pickRogueCard(");
  assert.ok(modalIdx !== -1 && infoIdx !== -1 && pickIdx !== -1, "handlePointer rogueDraft must check modal, info buttons, and card picks");
  assert.ok(modalIdx < infoIdx && infoIdx < pickIdx, "handlePointer must handle modal close and info button BEFORE pickRogueCard");

  const escIdx = js.indexOf('if (event.code === "Escape")');
  const escBlock = js.slice(escIdx, escIdx + 320);
  assert.ok(escBlock.includes("roguePreviewMythicId"), "Escape must close fusion preview modal before goHome");
});

test("test_roguelike_balanced_draft_rates", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const coreSrc = fs.readFileSync(path.join(__dirname, "..", "roguelike-core.js"), "utf8");

  assert.ok(coreSrc.includes("baseW *= 1.12;"), "Combo partner weight boost must be toned down to 1.12x");
  assert.ok(coreSrc.includes("0.10 * diceStacks"), "luckyDice bonus must be toned down to 10% per stack");

  let seed = 42;
  const seededRng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  let f1Leg = 0;
  let f5Leg = 0;
  const N = 500;
  for (let i = 0; i < N; i++) {
    const d1 = RogueCore.rollDraftCards({}, {}, 1, [], seededRng);
    const leg1 = d1.filter(c => c.tier === "legendary").length;
    assert.ok(leg1 <= 1, "Floor 1 draft must offer at most 1 Legendary card");
    f1Leg += leg1;

    const d5 = RogueCore.rollDraftCards({}, {}, 5, [], seededRng);
    const leg5 = d5.filter(c => c.tier === "legendary").length;
    assert.ok(leg5 <= 1, "Floor 5 draft must offer at most 1 Legendary card");
    f5Leg += leg5;
  }

  const f1Share = f1Leg / (N * 3);
  const f5Share = f5Leg / (N * 3);
  assert.ok(f1Share < 0.08, `Floor 1 Legendary share (${(f1Share * 100).toFixed(1)}%) should be < 8%`);
  assert.ok(f5Share < 0.22, `Floor 5 Legendary share (${(f5Share * 100).toFixed(1)}%) should be < 22%`);
});

function createGameSandbox() {
  const fs = require("node:fs");
  const path = require("node:path");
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

  const rootDir = path.join(__dirname, "..");
  const coreCode = fs.readFileSync(path.join(rootDir, "roguelike-core.js"), "utf8");
  const gameCode = fs.readFileSync(path.join(rootDir, "game.js"), "utf8");
  const patchedGame = gameCode.replace(
    /\n\s*requestAnimationFrame\(gameLoop\);\s*$/,
    `\nwindow.__rogueTest = {
      startGame,
      update,
      draw,
      pickRogueCard,
      launchFromReady,
      getState: () => ({
        state,
        selectedMode,
        rogueWaitingResume: typeof rogueWaitingResume !== "undefined" ? rogueWaitingResume : undefined,
        velocity: bird.velocity,
        shieldInvuln
      }),
      setupDraft: () => {
        selectedMode = "roguelike";
        startGame();
        state = "rogueDraft";
        rogueDraftCards = [RogueCore.ROGUE_CARDS.midasTouch];
      },
      setupVfxScene: () => {
        selectedMode = "roguelike";
        startGame();
        state = "playing";
        rogueHasShield = true;
        roguePhaseTimer = 60;
        rogueGoldRushTimer = 60;
        rogueStacks = { sawbladeOrbit: 2, mirrorClone: 1 };
        rogueGhostOrbs.push({ x: 110, y: 260, vx: -1, life: 20, maxLife: 40, radius: 7 });
        rogueThrownBlades.push({ x: 160, y: 260, vx: 12, radius: 10, rot: 0.4 });
        particles.push({ x: 120, y: 250, vx: 1, vy: -1, life: 15, maxLife: 20, color: "#fde047", kind: "star", size: 4 });
        particles.push({ x: 120, y: 250, vx: 0, vy: 0, life: 12, maxLife: 24, color: "#38bdf8", kind: "shockwave", size: 22 });
      }
    };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patchedGame, sandbox, { filename: "game.js" });
  return sandbox;
}

test("test_roguelike_post_draft_waits_for_tap_to_resume", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const js = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");

  assert.ok(js.includes("let rogueWaitingResume = false;"), "game.js must declare rogueWaitingResume");

  const sandbox = createGameSandbox();
  sandbox.__rogueTest.setupDraft();
  sandbox.__rogueTest.pickRogueCard(0);

  const afterPick = sandbox.__rogueTest.getState();
  assert.equal(afterPick.state, "ready", "pickRogueCard must enter ready state so mobile players can tap again before falling");
  assert.equal(afterPick.rogueWaitingResume, true, "pickRogueCard must set rogueWaitingResume = true");
  assert.equal(afterPick.velocity, 0, "Bird velocity must be reset to 0 while waiting to resume");

  sandbox.__rogueTest.update(1);
  sandbox.__rogueTest.draw();
  assert.equal(sandbox.__rogueTest.getState().velocity, 0, "Bird must stay hovering without falling before tap");

  sandbox.__rogueTest.launchFromReady(true);
  const afterTap = sandbox.__rogueTest.getState();
  assert.equal(afterTap.state, "playing", "Next tap must resume playing state");
  assert.equal(afterTap.rogueWaitingResume, false, "launchFromReady must clear rogueWaitingResume");
  assert.ok(afterTap.velocity < 0, "Resuming tap must flap upwards");
});

test("test_roguelike_steam_vfx_glow_sprites_and_additive_blending", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const js = fs.readFileSync(path.join(__dirname, "..", "game.js"), "utf8");

  assert.ok(js.includes("function getGlowSprite("), "game.js must define pre-baked offscreen glow sprite helper getGlowSprite");
  assert.ok(js.includes("function drawGlowSprite("), "game.js must define drawGlowSprite helper");
  assert.ok(js.includes('globalCompositeOperation = "lighter"'), "Roguelike VFX must use additive blending ('lighter') for Steam-grade bloom");

  const sandbox = createGameSandbox();
  sandbox.__rogueTest.setupVfxScene();
  sandbox.__rogueTest.draw();
});
