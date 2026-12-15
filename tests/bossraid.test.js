const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.join(__dirname, "..");

function createBossSandbox(innerWidth = 390, innerHeight = 900) {
  const noop = () => {};
  const ctxProxy = new Proxy({}, {
    get(_t, p) {
      if (p === "measureText") return () => ({ width: 40 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => ({ addColorStop: noop });
      if (p === "canvas") return { width: 420, height: 969 };
      return noop;
    },
    set() { return true; }
  });
  const canvas = {
    width: 420, height: 969, style: {},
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
    `\nwindow.__bossTest = {
      startBossMode: () => {
        selectedMode = "bossRaid";
        selectedLevel = "normal";
        startGame();
        state = "playing";
      },
      spawnBoss,
      spawnPlayerAttack,
      updateBossRaid,
      getState: () => ({
        W, H, groundY, bossRound, boss, shockGems, shieldOrbs, playerProjectiles,
        bossShield, overdriveTimer, playerShootTimer, gemSpawnTimer, shieldOrbTimer
      }),
      setTimers: (opts) => {
        if ("overdriveTimer" in opts) overdriveTimer = opts.overdriveTimer;
        if ("gemSpawnTimer" in opts) gemSpawnTimer = opts.gemSpawnTimer;
        if ("shieldOrbTimer" in opts) shieldOrbTimer = opts.shieldOrbTimer;
        if ("bossShield" in opts) bossShield = opts.bossShield;
        if ("playerShootTimer" in opts) playerShootTimer = opts.playerShootTimer;
        if (opts.clearHazards) {
          bossProjectiles = [];
          if (boss) {
            boss.hazards = [];
            boss.rifts = [];
            boss.laserWarnTimer = 0;
            boss.laserActiveTimer = 0;
            boss.skillCooldown = 999;
          }
        }
      }
    };\n`
  );
  vm.runInContext(coreCode, sandbox, { filename: "roguelike-core.js" });
  vm.runInContext(patched, sandbox, { filename: "game.js" });
  return sandbox.__bossTest;
}

test("test_bossraid_hp_and_damage_scaling_keeps_high_rounds_viable", () => {
  const api = createBossSandbox(390, 900);
  api.startBossMode();

  for (const r of [1, 5, 8, 12]) {
    api.setTimers({ overdriveTimer: 0 });
    api.spawnBoss(r);
    api.getState().playerProjectiles.length = 0;
    api.spawnPlayerAttack(false);
    const normalDmg = api.getState().playerProjectiles.pop().dmg;
    api.spawnPlayerAttack(true);
    const heavyDmg = api.getState().playerProjectiles.pop().dmg;

    const { boss } = api.getState();
    assert.ok(boss.maxHp < 1500, `Round ${r} mobile boss HP (${boss.maxHp}) must not bloat exponentially`);

    if (r === 1) {
      assert.equal(normalDmg, 10, "Round 1 normal attack stays 10");
      assert.ok(heavyDmg >= 40, "Round 1 heavy attack >= 40");
    } else if (r === 5) {
      assert.ok(normalDmg >= 18, `Round 5 normal damage (${normalDmg}) must scale up`);
    } else if (r === 12) {
      assert.ok(normalDmg >= 32, `Round 12 normal damage (${normalDmg}) must scale up`);
      assert.ok(heavyDmg >= 140, `Round 12 heavy damage (${heavyDmg}) must scale up`);
    }

    const shootCd = Math.max(46, 72 - (r - 1) * 3);
    const dps = (normalDmg * 60) / shootCd + heavyDmg / 4.0;
    const estTtkSeconds = boss.maxHp / dps;
    assert.ok(estTtkSeconds <= 30, `Round ${r} estimated TTK (${estTtkSeconds.toFixed(1)}s) must be <= 30s on mobile`);
  }

  // Overdrive damage boost (+25%)
  api.spawnBoss(5);
  api.setTimers({ overdriveTimer: 0 });
  api.spawnPlayerAttack(false);
  const baseDmg = api.getState().playerProjectiles.pop().dmg;
  api.setTimers({ overdriveTimer: 120 });
  api.spawnPlayerAttack(false);
  const odDmg = api.getState().playerProjectiles.pop().dmg;
  assert.ok(odDmg >= Math.round(baseDmg * 1.2), `Overdrive dmg (${odDmg}) must boost normal dmg (${baseDmg})`);
});

test("test_bossraid_mobile_layout_homing_and_defeat_shield", () => {
  const api = createBossSandbox(390, 900);
  api.startBossMode();
  api.spawnBoss(2);

  const st0 = api.getState();
  const expectedBaseY = Math.round(st0.groundY * 0.44);
  assert.ok(Math.abs(st0.boss.baseY - expectedBaseY) <= 2, `Tall mobile boss.baseY (${st0.boss.baseY}) must center at ~44% of groundY (${expectedBaseY})`);

  // Spawn gems and shield orbs, ensure they stay near boss combat corridor
  for (let i = 0; i < 10; i++) {
    st0.boss.skillCooldown = 999;
    api.setTimers({ gemSpawnTimer: 0, shieldOrbTimer: 0 });
    api.updateBossRaid(1, { gravity: 0.26, flapStrength: -5.8, maxFallSpeed: 5.6 }, 3.1);
  }
  const st1 = api.getState();
  assert.ok(st1.shockGems.length > 0 && st1.shieldOrbs.length > 0, "Must spawn shockGems and shieldOrbs");
  for (const gem of st1.shockGems) {
    assert.ok(
      gem.y >= st1.boss.baseY - 125 && gem.y <= st1.boss.baseY + 125,
      `Shock gem y (${gem.y}) must stay near boss.baseY (${st1.boss.baseY})`
    );
  }
  for (const orb of st1.shieldOrbs) {
    assert.ok(
      orb.y >= st1.boss.baseY - 125 && orb.y <= st1.boss.baseY + 125,
      `Shield orb y (${orb.y}) must stay near boss.baseY (${st1.boss.baseY})`
    );
  }

  // Mobile soft homing steers off-axis projectile toward boss.y
  st1.playerProjectiles.length = 0;
  st1.boss.entryX = st1.boss.targetX;
  st1.boss.x = st1.boss.targetX;
  const startProjY = st1.boss.y + 60;
  st1.playerProjectiles.push({
    x: st1.boss.x - 120,
    y: startProjY,
    vx: 8.5,
    vy: 0,
    radius: 10,
    dmg: 10,
    isHeavy: false,
    destroyed: false
  });
  st1.boss.skillCooldown = 999;
  api.updateBossRaid(1, { gravity: 0.26, flapStrength: -5.8, maxFallSpeed: 5.6 }, 3.1);
  assert.ok(
    st1.playerProjectiles[0].y < startProjY,
    `Mobile soft homing must steer projectile (${st1.playerProjectiles[0].y}) toward boss.y (${st1.boss.y}) from ${startProjY}`
  );

  // Defeating boss auto-restores bossShield
  api.setTimers({ bossShield: false, clearHazards: true });
  const stKill = api.getState();
  stKill.boss.hp = 1;
  stKill.playerProjectiles.length = 0;
  stKill.playerProjectiles.push({
    x: stKill.boss.x,
    y: stKill.boss.y,
    vx: 0,
    vy: 0,
    radius: 20,
    dmg: 20,
    isHeavy: false,
    destroyed: false
  });
  api.updateBossRaid(1, { gravity: 0.26, flapStrength: -5.8, maxFallSpeed: 5.6 }, 3.1);
  const stAfterKill = api.getState();
  assert.equal(stAfterKill.boss.defeated, true, "Boss must be defeated");
  assert.equal(stAfterKill.bossShield, true, "Defeating boss must auto-restore bossShield");
});
