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
  assert.ok(updateBody.includes("physics.gravity * 0.10"), "Glide gravity must be reduced to 0.10x");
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
  assert.ok(tapBody.includes("+2Đ +1 XU"), "Collecting a tunnel ring must show floating score text");
  assert.ok(tapBody.includes("ring.tunnel.collectedRings") && tapBody.includes("HOÀN HẢO"), "Collecting all rings in a tunnel must trigger Perfect Tunnel bonus");
});

test("test_tapglide_visuals_hud_and_briefing", () => {
  const js = fs.readFileSync(GAME_JS_PATH, "utf8");

  const tunnelsBody = getFnBody(js, "drawTunnels");
  assert.ok(tunnelsBody.includes("rgba(15, 23, 42, 0.22)"), "drawTunnels must shade interior corridor for contrast on light maps");
  assert.ok(tunnelsBody.includes("#475569") && tunnelsBody.includes("t.x + t.length - 8"), "drawTunnels must draw emitter posts at tunnel ends");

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
