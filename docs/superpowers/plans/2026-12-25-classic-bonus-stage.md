# Classic Mode Bonus Stage Overhaul (Option C) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Classic Mode Bonus Stage into a scale-stable, high-reward, interactive treasure realm with 3 balanced portal tiers, Jackpot milestones, 9 map-themed realms/mechanics (`BONUS_MAP_THEMES`), 3-tier coins, combos, and S-Rank carryover shield.

**Architecture:** Single unified bonus engine inside `game.js` driven by a declarative 9-map `BONUS_MAP_THEMES` registry and 4 reusable prop primitives (`burst`, `gate`, `modifier`, `field`). All geometry uses viewport-relative safe bands and aspect-locked formation widths independent of flight speed. Zero new scripts or static image assets are added.

**Tech Stack:** Vanilla HTML5 Canvas 2D (`game.js`), Node.js `node:test` + `node:vm` (`tests/bonus.test.js`, `tests/features.test.js`).

**Spec:** [docs/superpowers/specs/2026-12-25-classic-bonus-stage-design.md](../specs/2026-12-25-classic-bonus-stage-design.md)

## Global Constraints

- Zero `ctx.shadowBlur` in any new or edited bonus rendering code.
- Zero expanding broken-circle particles (`shockwave`, `timeRing`, `implosion`, `pixelShockwave`) spawned by bonus code.
- Zero new external scripts in `index.html` (stays `roguelike-core.js` + `game.js`) and zero new static assets in `sw.js` (stays `v9`).
- Safe-zone rule (Hướng 1): never call `endGame()` or kill the player during `bonusPhase === "portal"` or `bonusPhase === "active"` (including Crystal Meteor smash-through and floor/ceiling contact).
- Preserve 100% pass rate on all 95 existing tests — especially `tests/features.test.js` `test_bonus_round_optimizations` (`collectCoin({ isJackpot: true })` at `bonusCombo === 0` with no active multiplier returns exactly `+3`, `endBonus()` resets `bonusCoinsEarned` to `0`, grants `shieldInvuln >= 60`, and pushes a floating text containing `"BONUS"`).
- Every `draw*` helper must keep `ctx.save()` / `ctx.restore()` strictly balanced.
- Do not alter gameplay of `roguelike`, `bossRaid`, `tapGlide`, or `diveBounce` modes.

## Review Focus

1. **PC (`W = 1320`) vs Mobile (`W = 420`) scale parity:** Portal sweep must reach `bird.x` in `PORTAL_SWEEP_FRAMES = 80` (~`1.33s`) on both viewports, every formation coin must spawn at `x >= W + 20` (smooth offscreen-right entry), and every coin `y` must stay inside `getBonusPlayBand()` `[topY, botY]` — pinned in Task 2 test `test_bonus_viewport_scale_and_portal_timing`.
2. **High-speed (`hard` + `turbo` / `jackpot`) geometry & Wave 2 completion:** Formation horizontal width must stay aspect-locked to `spanY` (not stretched by `speed`), and `bonusMaxDuration` must let the tail of Wave 2 pass `bird.x` before `bonusTimer` hits `0` — pinned in Task 2 test `test_bonus_aspect_locked_waves_and_no_truncation`.
3. **Timer safety under Clockwork Hourglass + Turbo Boost Rings:** Repeated Hourglass pickups (`bonusFreezeTimer`) must clamp at `150` frames and never freeze forever; repeated Boost Rings must clamp `bonusTimer <= BONUS_TIMER_HARD_CAP` (`720`) with zero `NaN` or runaway loop — pinned in Task 3 test `test_bonus_timer_freeze_and_boost_caps`.
4. **S-Rank `bonusShield` carryover & reset hygiene:** `bonusShield` must only trigger when `clearRate >= 0.85 && bonusCoinsSpawned >= 10`, survive independently of `heavenShield` (priority: `shieldInvuln` → `bonusShield` → `heavenShield` → `rewindCharges`), shatter pipe/meteor/pendulum on consumption with `shieldInvuln = 48`, and fully reset on `resetBonusState()` / `startGame()` — pinned in Task 4 test `test_bonus_s_rank_shield_carryover_and_reset`.
5. **9 maps × 4 bonus tiers end-to-end safety & visual invariants:** Stepping and drawing every map × every bonus tier across portal, active, and summary states must never throw, never kill the player, emit zero `shadowBlur`, emit zero `shockwave`/`timeRing`/`implosion`, and keep `ctx.save()`/`ctx.restore()` balanced — pinned in Task 6 test `test_bonus_all_9_maps_x_4_tiers_e2e_safe`.

---

### Task 1: Bonus Constants, `BONUS_MAP_THEMES` Registry, State Variables & Reset Hygiene

**Files:**
- Modify: `game.js` (constants near lines 16–24, `portalTierInfo` near lines 114–147, bonus state near lines 1781–1795, `resetBonusState()` near lines 2796–2816, `hasActiveBirdBuffOrShield()` near lines 1664–1680)
- Test: `tests/bonus.test.js` (create minimal VM sandbox harness modeled on `tests/features.test.js`)

**Interfaces:**
- Consumes: `maps` keys (`default`, `hell`, `heaven`, `abyssalSea`, `spaceStation`, `cyberCity`, `mysticForest`, `clockworkRealm`, `metroStreet`), `selectedMode`, `selectedMap`, `selectedLevel`
- Produces:
  - Constants: `BONUS_TRIGGER_SCORE = 20`, `BONUS_DURATION = 330`, `MAGNET_DURATION = 300`, `TURBO_DURATION = 300`, `JACKPOT_DURATION = 510`, `PORTAL_SUCTION_FRAMES = 24`, `PORTAL_SWEEP_FRAMES = 80`, `PORTAL_DURATION = 104`, `RIFT_SUCTION_TIME = 24`, `BONUS_TIMER_HARD_CAP = 720`, `BONUS_DIFFICULTY_MULT = { easy: 1.0, normal: 1.25, hard: 1.5 }`
  - `BONUS_MAP_THEMES` object keyed by all 9 map IDs, each containing: `{ realmName, skyTop, skyMid, skyBot, accent, accent2, motif, primaryProp: { id, primitive, label, color, color2 }, secondaryProp: { id, primitive, label, color, color2 } | null, defaultFireCoins, gravityMult }`
  - State vars: `bonusRoundCount`, `bonusCombo`, `bonusMaxCombo`, `bonusComboTimer`, `bonusCoinsSpawned`, `bonusCoinsCollected`, `bonusRankProgressBoost`, `bonusProps`, `bonusFreezeTimer`, `bonusValueMultTimer`, `bonusUpgradeTimer`, `bonusPullBoostTimer`, `bonusGravityBoostTimer`, `bonusFunnelTimer`, `bonusShield`, `bonusSummaryBanner`, `portalStartX`
  - `getBonusMapTheme(mapId = selectedMap)` returning `BONUS_MAP_THEMES[mapId] || BONUS_MAP_THEMES.default`
  - `resetBonusState()` resetting every new state variable cleanly

- [ ] **Step 1: Create `tests/bonus.test.js` with VM harness and failing test `test_bonus_themes_constants_and_reset`**

```js
test("test_bonus_themes_constants_and_reset", () => {
  const api = createBonusSandbox();
  assert.equal(api.consts.PORTAL_DURATION, api.consts.PORTAL_SUCTION_FRAMES + api.consts.PORTAL_SWEEP_FRAMES);
  assert.equal(api.consts.BONUS_TIMER_HARD_CAP, 720);
  assert.deepEqual(api.consts.BONUS_DIFFICULTY_MULT, { easy: 1.0, normal: 1.25, hard: 1.5 });

  const expectedMaps = [
    "default", "hell", "heaven", "abyssalSea", "spaceStation",
    "cyberCity", "mysticForest", "clockworkRealm", "metroStreet"
  ];
  for (const id of expectedMaps) {
    const t = api.getBonusMapTheme(id);
    assert.ok(t && t.realmName && t.primaryProp && t.primaryProp.primitive, `Missing theme for ${id}`);
    assert.ok(["burst", "gate", "modifier", "field"].includes(t.primaryProp.primitive));
  }
  assert.equal(api.getBonusMapTheme("hell").defaultFireCoins, true);

  api.dirtyBonusState();
  api.resetBonusState();
  const s = api.getState();
  assert.equal(s.bonusRoundCount, 0);
  assert.equal(s.bonusCombo, 0);
  assert.equal(s.bonusMaxCombo, 0);
  assert.equal(s.bonusCoinsSpawned, 0);
  assert.equal(s.bonusCoinsCollected, 0);
  assert.equal(s.bonusProps.length, 0);
  assert.equal(s.bonusFreezeTimer, 0);
  assert.equal(s.bonusValueMultTimer, 0);
  assert.equal(s.bonusShield, false);
  assert.equal(s.bonusSummaryBanner, null);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/bonus.test.js`
Expected: FAIL (`BONUS_MAP_THEMES` / `getBonusMapTheme` / `PORTAL_SUCTION_FRAMES` not defined).

- [ ] **Step 3: Implement constants, `portalTierInfo` labels, `BONUS_MAP_THEMES`, `getBonusMapTheme`, state variables, `resetBonusState()` updates, and `bonusShield` entry in `hasActiveBirdBuffOrShield()` in `game.js`**

Follow exact map table values from Spec Section 4 (Trụ cột 3) and update `portalTierInfo` sub-labels (`5.5s Rương+`, `5.0s Hút rộng`, `5.0s 2 Đợt+`, `8.5s Toàn năng`). Reset `bonusShield = false` inside `startGame()` and `resetBonusState()`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/bonus.test.js tests/features.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/bonus.test.js
git commit -m "feat(bonus): add 9-map themes registry, scale constants, and bonus state hygiene"
```

---

### Task 2: Responsive Portal Sweep Geometry, Aspect-Locked Formations & Exact Wave Duration

**Files:**
- Modify: `game.js` (`getPortalX`, `startPortal`, `updatePortalPhase`, `pushFormationCoins`, `buildBonusFormation`)
- Test: `tests/bonus.test.js`

**Interfaces:**
- Consumes: Task 1 constants & `getBonusMapTheme(mapId)`
- Produces:
  - `getBonusPlayBand()` -> `{ topY: number, botY: number, spanY: number, midY: number }`
  - `getPortalStartX()` -> `number`
  - `getPortalX()` -> `number`
  - `computeBonusWaveDuration(startX, totalTravelSpan, effSpeed, mode)` -> `number`
  - `pushFormationCoins(speed, duration, startOffsetX, mode, opts)` -> `{ spawned: number, endX: number }` (still works if called with old 4-arg signature; `opts = { roundCount, waveIdx, patternIdx }`)
  - `buildBonusFormation(speed, mode)` returning `{ spawned: number, totalTravelSpan: number }` and setting `bonusMaxDuration`, `bonusTimer`, `bonusCoinsSpawned`

- [ ] **Step 1: Write failing tests `test_bonus_viewport_scale_and_portal_timing` and `test_bonus_aspect_locked_waves_and_no_truncation`**

Assertions:
- At both `W = 420, H = 740` (Mobile) and `W = 1320, H = 700` (PC):
  - `startPortal()` stores `portalStartX = getPortalStartX()`.
  - After `PORTAL_SUCTION_FRAMES` (`24`), `getPortalX() === portalStartX`.
  - After `PORTAL_SUCTION_FRAMES + PORTAL_SWEEP_FRAMES` (`104`), `Math.abs(getPortalX() - bird.x) <= 2`.
  - Every coin created by `buildBonusFormation(speed, mode)` has `coin.x >= W + 20` and `band.topY <= coin.y <= band.botY`.
- Aspect-lock check:
  - Calling `pushFormationCoins(2.35, 330, W + 40, "standard", { patternIdx: 4 })` vs `pushFormationCoins(4.65, 330, W + 40, "standard", { patternIdx: 4 })` yields identical `endX - (W + 40)` width (within `2px`), proving speed never stretches formations flat.
- Wave 2 completion check:
  - Under `selectedLevel = "hard"` and `mode = "jackpot"` and `"turbo"`, `(startX - bird.x + maxCoinOffset)` is `<= effSpeed * bonusMaxDuration - 60` so Wave 2 reaches and passes `bird.x` before timeout.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/bonus.test.js`
Expected: FAIL (`getBonusPlayBand` / `getPortalStartX` / `computeBonusWaveDuration` not defined).

- [ ] **Step 3: Implement `getBonusPlayBand()`, `getPortalStartX()`, updated `getPortalX()`, `startPortal()`, `updatePortalPhase()`, aspect-locked `pushFormationCoins()`, and `computeBonusWaveDuration()` / `buildBonusFormation()` in `game.js`**

Key details:
- `startPortal()` increments `bonusRoundCount++` and clears `bonusProps = []`, bonus buff timers, `bonusCombo = 0`, `bonusMaxCombo = 0`, `bonusCoinsSpawned = 0`, `bonusCoinsCollected = 0`, `bonusRankProgressBoost = 0`.
- `pushFormationCoins` uses `patternWidth = Math.round(band.spanY * 2.25)`, clamps normalized `ny` to `[0.06, 0.94]`, and assigns initial `coinTier` (`1`, `2`, `3`) scaling with `bonusRoundCount`, `mode`, `BONUS_DIFFICULTY_MULT[selectedLevel]`, and `theme.defaultFireCoins`.
- `buildBonusFormation(speed, mode)` starts at `startX = W + 40`; `turbo` and `jackpot` emit 2 compact waves with `gapPx = Math.round(band.spanY * 0.48)` and queue map props from Task 3 via a clean helper call (`spawnBonusPropsForWave` if defined or direct Task 3 wiring).
- `updatePortalPhase` keeps player safe (`clampBirdToPlayArea()`), sets `portalPassed = true` once `portalX <= bird.x` or when `portalTimer <= 0`, and transitions cleanly to `"active"` calling `buildBonusFormation(speed, activeBonusType)`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/bonus.test.js tests/features.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/bonus.test.js
git commit -m "feat(bonus): fix PC/Mobile portal sweep timing, offscreen spawn, and aspect-locked waves"
```

---

### Task 3: Interactive Bonus Props Engine (`burst`, `gate`, `modifier`, `field`) & 9 Map Signature Mechanics

**Files:**
- Modify: `game.js` (new helpers `spawnBonusPropsForWave`, `triggerBonusProp`, `updateBonusProps`, wired into `buildBonusFormation` & `updateActiveBonus`)
- Test: `tests/bonus.test.js`

**Interfaces:**
- Consumes: `BONUS_MAP_THEMES`, `getBonusMapTheme`, `getBonusPlayBand`, `BONUS_TIMER_HARD_CAP`, Task 1 state variables
- Produces:
  - `spawnBonusPropsForWave(mode, startX, waveWidth, waveIdx, effSpeed)` -> populates `bonusProps` (`standard` doubles prop count; `turbo`/`jackpot` include Boost Rings; `jackpot` Wave 2 finale appends `superChest`)
  - `triggerBonusProp(prop)` -> applies exact primitive effect (`burst`, `gate`, `modifier`, `field`), emits soft painterly particles (zero `shockwave`/`timeRing`/`implosion`), updates floating feedback text
  - `updateBonusProps(dt, effSpeed)` -> moves props left, applies `field` lift/funnel forces safely, handles collisions (never kills bird), removes used/offscreen props

- [ ] **Step 1: Write failing tests `test_bonus_9_map_signature_props` and `test_bonus_timer_freeze_and_boost_caps`**

Assertions:
- For each of the 9 maps, triggering `theme.primaryProp` (and `secondaryProp` if non-null) executes cleanly with expected observable effect:
  - `default`: Wooden Chest spawns `>= 14` burst coins; Rainbow Star sets `bonusUpgradeTimer === 150` and upgrades upcoming coin tiers by `+1` (capped at `3`).
  - `hell`: Fire Core spawns `>= 16` Fire coins (`isFire === true`); Thermal Updraft gently lifts `bird.velocity`.
  - `heaven`: Angel Wind Ring sets `bonusGravityBoostTimer === 120` & `bonusPullBoostTimer === 120`; Marble Chalice bursts gems and raises `bonusRankProgressBoost` by `>= 0.05`.
  - `abyssalSea`: Giant Pearl Clam bursts Pearl coins with `buoyant: true`.
  - `spaceStation`: Crystal Meteor smashes safely (`state === "playing"`), bursts `>= 10` `homing: true` crystals, adds `+3` to `bonusCombo`.
  - `cyberCity`: Glitch Data Cube sets `bonusValueMultTimer === 120` and clones parallel coins into `coins`.
  - `mysticForest`: Blooming Magic Fruit bursts `homing: true` Firefly coins and sets `bonusPullBoostTimer === 150`.
  - `clockworkRealm`: Chrono Hourglass sets `bonusFreezeTimer === 90`; Brass Gear bursts radial coins.
  - `metroStreet`: Green-Light Gate sets `bonusValueMultTimer === 120` and `bonusFunnelTimer === 120`.
- `test_bonus_timer_freeze_and_boost_caps`:
  - Triggering Chrono Hourglass 5× caps `bonusFreezeTimer <= 150`; while `bonusFreezeTimer > 0`, `updateActiveBonus(1, ...)` decrements `bonusFreezeTimer` without decrementing `bonusTimer`.
  - Triggering 15 Boost Rings caps `bonusTimer <= BONUS_TIMER_HARD_CAP` (`720`).
  - None of `bonusProps` triggers emit `kind: "shockwave"`, `"timeRing"`, `"implosion"`, or `"pixelShockwave"`.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/bonus.test.js`
Expected: FAIL (`spawnBonusPropsForWave` / `triggerBonusProp` not defined).

- [ ] **Step 3: Implement `spawnBonusPropsForWave`, `triggerBonusProp`, `updateBonusProps`, and wire them into `buildBonusFormation` & `updateActiveBonus` in `game.js`**

- In `updateActiveBonus`: apply `theme.gravityMult` (and `0.85×` when `bonusGravityBoostTimer > 0`), gentle buoyancy for `buoyant` coins, smooth homing steering for `homing` coins, `bonusFunnelTimer` vertical pull toward `bird.y`, decrement `bonusFreezeTimer` first (skipping `bonusTimer -= dt` while frozen), decrement active buff timers.
- Note: Coins spawned by `burst` props or `cyberCity` clone MUST increment `bonusCoinsSpawned` only for scripted bonus wave coins or cap/track clearly so `clearRate` stays meaningful (decision: prop burst/homing coins are bonus extras and do NOT dilute `bonusCoinsSpawned` denominator; only wave coins increment `bonusCoinsSpawned`).

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/bonus.test.js tests/features.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/bonus.test.js
git commit -m "feat(bonus): add 4 reusable prop primitives and 9 map signature bonus mechanics"
```

---

### Task 4: 3-Tier Coin Economy, Combo Decay, S-Rank `bonusShield` Carryover & Classic Hazard Guards

**Files:**
- Modify: `game.js` (`collectCoin`, `updateActiveBonus`, `endBonus`, hazard guards near lines 15258–15289, 15593–15618, 15854–15891)
- Test: `tests/bonus.test.js`

**Interfaces:**
- Consumes: Task 1–3 state variables and `BONUS_DIFFICULTY_MULT`
- Produces:
  - `getBonusComboMultiplier(combo = bonusCombo)` -> `1.0 | 1.25 | 1.5 | 2.0`
  - `computeBonusCoinValue(coin)` -> integer value (`1/3/5` normal, `2/4/6` Hell, `3` for `isJackpot` when `coinTier` is unset)
  - `evaluateBonusRank(collected, spawned, rankBoost = 0)` -> `{ rank: "S" | "A" | "B", clearRate: number, clearBonusPct: 0.35 | 0.20 | 0.10, grantShield: boolean }`
  - `bonusShield` consumption in pipe, meteor, and pendulum guards (order: `shieldInvuln` → `bonusShield` → `heavenShield` → `rewindCharges`), setting `bonusShield = false`, `shieldInvuln = 48`, shattering hazard, emitting soft gold-cyan particles.

- [ ] **Step 1: Write failing tests `test_bonus_coin_tiers_combo_decay_and_compat` and `test_bonus_s_rank_shield_carryover_and_reset`**

Assertions:
- `computeBonusCoinValue`:
  - Default map: tier 1 -> `1`, tier 2 -> `3`, tier 3 -> `5`, `{ isJackpot: true }` (no tier) -> `3`.
  - Hell map: tier 1 -> `2`, tier 2 -> `4`, tier 3 -> `6`.
- `getBonusComboMultiplier`: `0 -> 1.0`, `9 -> 1.0`, `10 -> 1.25`, `19 -> 1.25`, `20 -> 1.5`, `29 -> 1.5`, `30 -> 2.0`, `55 -> 2.0`.
- Gentle decay: starting at `bonusCombo = 24`, running `91` frames in `updateActiveBonus` with no coins drops `bonusCombo` to `14` (one tier step down, NOT `0`).
- Compat check: with `bonusCombo = 0` and `bonusValueMultTimer = 0` on `selectedLevel = "hard"`, `collectCoin({ isJackpot: true })` adds **exactly `3`** to `bonusCoinsEarned` (so `features.test.js` passes even on Hard).
- Rank & Shield:
  - `evaluateBonusRank(9, 10, 0)` -> `{ rank: "S", grantShield: true, clearBonusPct: 0.35 }`.
  - `evaluateBonusRank(9, 9, 0)` -> `spawned < 10`, so `grantShield: false`.
  - `evaluateBonusRank(7, 10, 0)` -> `{ rank: "A", grantShield: false, clearBonusPct: 0.20 }`.
  - `evaluateBonusRank(5, 10, 0)` -> `{ rank: "B", grantShield: false, clearBonusPct: 0.10 }`.
  - Triggering `endBonus()` on S-Rank sets `bonusShield = true`, `shieldInvuln >= 72`, resets `bonusCoinsEarned = 0`, adds payout to `wallet`, sets `bonusSummaryBanner`, pushes `"BONUS"` floating text.
  - When both `bonusShield` and `heavenShield` are `true`, hitting a Classic pipe consumes `bonusShield` first, leaves `heavenShield === true`, marks `pipe.broken = true`, sets `shieldInvuln = 48`, and keeps `state === "playing"`.
  - Calling `startGame()` resets `bonusShield` to `false`.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/bonus.test.js`
Expected: FAIL (`getBonusComboMultiplier` / `computeBonusCoinValue` / `evaluateBonusRank` not defined).

- [ ] **Step 3: Implement economy helpers, combo decay in `updateActiveBonus`, payout/banner/shield logic in `endBonus()`, and `bonusShield` hazard guards in `game.js`**

- In `collectCoin(coin)`: when `bonusPhase === "active"`, compute base value via `computeBonusCoinValue(coin)`, multiply by `getBonusComboMultiplier(bonusCombo)` and `(bonusValueMultTimer > 0 ? 2 : 1)` using `Math.round(...)` ONLY when combo/valueMult active (so `bonusCombo === 0 && bonusValueMultTimer <= 0` gives exact base `3` for `{ isJackpot: true }`). Increment `bonusCombo++`, `bonusMaxCombo = Math.max(...)`, `bonusComboTimer = 90`, and if `!coin.isExtra` increment `bonusCoinsCollected++`.
- In `endBonus()`: calculate `evaluateBonusRank`, extra clear+difficulty payout `Math.round(bonusCoinsEarned * (res.clearBonusPct + (diffMult - 1) * 0.5))`, add extra payout to `wallet` & `saveCollection()`, set `bonusSummaryBanner`, push `"🎉 BONUS +" + totalEarned + " XU!"`, grant `shieldInvuln = Math.max(shieldInvuln, 72)`, clear `bonusProps = []` and all bonus buff timers, reset `bonusCoinsEarned = 0`.
- Also add soft gold-cyan shield ring render inside `drawBird()` when `state === "playing" && mapMech && bonusShield`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/bonus.test.js tests/features.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/bonus.test.js
git commit -m "feat(bonus): add 3-tier coins, gentle combo decay, difficulty scaling, and S-rank carryover shield"
```

---

### Task 5: 9-Map Bonus Realm Backgrounds, Painterly Portal Wall, 3-Tier Coin Art & Prop Renderers

**Files:**
- Modify: `game.js` (`drawBonusBackground`, `drawBonusProps`, `drawPortalWall`, `drawCoin`, `drawBonusTint`, `draw()` order near lines 29755–29940)
- Test: `tests/bonus.test.js`

**Interfaces:**
- Consumes: `BONUS_MAP_THEMES`, `getBonusMapTheme`, `portalTierInfo`, `bonusProps`, `bonusShield`
- Produces:
  - `drawBonusBackground()` (renders map-specific gradient sky + animated parallax realm motifs: rainbow, embers, god-rays/clouds, caustics/bubbles, nebula/warp stars, synthwave grid/glyphs, fireflies, rotating brass gears, drifting maple leaves)
  - `drawBonusProps()` (distinct silhouette rendering for all 9 map prop pairs + `boostRing` + `superChest`)
  - Enhanced `drawPortalWall()` (swirling rift + responsive 3-tier cards with active alignment guide beam)
  - Enhanced `drawCoin(coin)` (distinct Gold `★`, faceted Ruby `♦`, 4-point sparkle Diamond `✦`, soft `drawGlowSprite` — zero `shadowBlur`)
  - Soft edge vignette `drawBonusTint()` (no muddy full-screen opaque wash over the new realm sky)

- [ ] **Step 1: Write failing render-safety test `test_bonus_renderers_zero_shadowblur_and_balanced_ctx`**

Checks using spy 2D context across all 9 maps:
- Calling `drawBonusBackground()`, `drawBonusProps()` (with all prop IDs), `drawPortalWall()` (suction & sweep & jackpot), `drawCoin()` (tiers 1/2/3/jackpot/fire), and `drawBonusTint()` throws zero errors, keeps `ctx.save()` count === `ctx.restore()` count, and never sets `ctx.shadowBlur > 0`.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/bonus.test.js`
Expected: FAIL (`drawBonusBackground` / `drawBonusProps` not defined).

- [ ] **Step 3: Implement `drawBonusBackground()`, `drawBonusProps()`, upgraded `drawPortalWall()`, upgraded `drawCoin()`, lighter edge-vignette `drawBonusTint()`, and wire `drawBonusBackground()` + `drawBonusProps()` into `draw()` in `game.js`**

- In `draw()`: when `bonusPhase === "active"`, call `drawBonusBackground()` right after `drawBackground()`, and call `drawBonusProps()` right before drawing `coins`.
- Zero `ctx.shadowBlur`; zero `shockwave`/`timeRing`/`implosion` rendering.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/bonus.test.js tests/features.test.js tests/maps.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/bonus.test.js
git commit -m "feat(bonus): add 9-map bonus realm backgrounds, 3-tier coin art, portal guide, and prop renderers"
```

---

### Task 6: Responsive Bonus HUD, Post-Bonus Rank Summary Banner & Full 9×4 E2E Integration Verification

**Files:**
- Modify: `game.js` (`drawBonusUI`, `drawBonusSummaryBanner`, `draw()` HUD section near lines 29955–29968, `update()` countdown for `bonusSummaryBanner`)
- Test: `tests/bonus.test.js`

**Interfaces:**
- Consumes: Task 1–5 state, `getBonusComboMultiplier`, `getBonusMapTheme`, `bonusSummaryBanner`
- Produces:
  - Responsive `drawBonusUI()` (`pillW = Math.min(290, W - 36)` centered at `y = 122`, showing portal title + map realm tag, timer with `❄` freeze indicator, coins earned, combo multiplier pill `x1.25 / x1.5 / x2.0`, time bar, mini S-rank `85%` progress bar, and compact active buff badges)
  - `drawBonusSummaryBanner()` (compact non-blocking banner at `y = 124`, fading out over `160` frames, showing Rank `S / A / B`, Total Xu, Max Combo, and `🛡 +1 KHIÊN` when shield granted)

- [ ] **Step 1: Write failing integration tests `test_bonus_hud_and_summary_responsive` and `test_bonus_all_9_maps_x_4_tiers_e2e_safe`**

Assertions:
- `test_bonus_hud_and_summary_responsive`:
  - At both `W = 420` (Mobile) and `W = 1320` (PC), `drawBonusUI()` (including active freeze/combo/buffs) and `drawBonusSummaryBanner()` stay strictly inside `[0, W]`, balance `ctx.save/restore`, and never use `shadowBlur`.
- `test_bonus_all_9_maps_x_4_tiers_e2e_safe`:
  - For every map in all 9 maps × every tier in `["standard", "magnet", "turbo", "jackpot"]`:
    - Start Classic game, trigger `startPortal()`, step through portal phase until `bonusPhase === "active"`, step through active phase while collecting reachable coins and triggering props until `endBonus()` completes.
    - Assert `state === "playing"` throughout (never dies), `wallet` strictly increases, `bonusPhase === "none"` after completion, `shieldInvuln >= 72`, `ctx.save === ctx.restore` on `draw()`, zero `shadowBlur`, zero `shockwave`/`timeRing`/`implosion` particles.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/bonus.test.js`
Expected: FAIL (`drawBonusSummaryBanner` not defined).

- [ ] **Step 3: Implement responsive `drawBonusUI()`, `drawBonusSummaryBanner()`, decrement `bonusSummaryBanner.timer` in `update(dt)`, and call `drawBonusSummaryBanner()` in `draw()` when `bonusSummaryBanner && bonusPhase === "none"`**

- [ ] **Step 4: Run full mandatory checks (`AGENTS.md`)**

Run:
```bash
node --check roguelike-core.js && node --check game.js && node --check sw.js
node --test tests/roguelike.test.js tests/tapglide.test.js tests/pwa.test.js
node --test tests/*.test.js
```
Expected: exit code `0`, all tests pass (95 existing + all new tests in `tests/bonus.test.js`).

- [ ] **Step 5: Commit & Push**

```bash
git add game.js tests/bonus.test.js
git commit -m "feat(bonus): add responsive combo/rank HUD, summary banner, and 9x4 e2e test suite"
git push origin main
```

---

## Self-Review Checklist
- **Spec coverage:** Scale fixes (Task 2), 3 portal tiers + Jackpot (Tasks 1–3), 9 map realms & mechanics (Tasks 1, 3, 5), 3-tier coins + combo decay + difficulty/round escalation + S-rank shield (Task 4), responsive HUD & summary banner (Task 6).
- **Review Focus coverage:** All 5 failure modes pinned to explicit named tests across Tasks 2, 3, 4, and 6.
- **Compatibility:** `tests/features.test.js` contract (`collectCoin({ isJackpot: true }) === 3`, `endBonus()` resetting `bonusCoinsEarned`, `shieldInvuln >= 60`, `"BONUS"` floating text) explicitly enforced in Task 4.
- **Symbol consistency:** `BONUS_MAP_THEMES`, `getBonusMapTheme`, `getBonusPlayBand`, `getPortalStartX`, `computeBonusWaveDuration`, `spawnBonusPropsForWave`, `triggerBonusProp`, `updateBonusProps`, `getBonusComboMultiplier`, `computeBonusCoinValue`, `evaluateBonusRank`, `bonusShield`, `bonusSummaryBanner`, `drawBonusBackground`, `drawBonusProps`, `drawBonusSummaryBanner` match across every task.
