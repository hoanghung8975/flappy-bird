# Streamline Roguelike Mode & Fix Map/UI Conflicts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Streamline Roguelike from 60 overlapping cards to a conflict-free 16 base + 8 mythic card system with a single unified collision-survival resolver, isolate map mechanics to Classic mode only (visuals-only maps in Roguelike), and fix all identified HUD/input/layout bugs.

**Architecture:** Extract pure, deterministic Roguelike catalog, draft/fusion, physics-clamp, map-isolation, and lethal-hit resolution logic into a small zero-dependency UMD module `roguelike-core.js` loaded before `game.js` in `index.html` and directly testable via Node's built-in `node --test`. Wire `game.js` to consume `RogueCore` and remove all dead Roguelike variables, duplicate survival chains, and unused inspector helpers.

**Tech Stack:** Vanilla HTML5 Canvas / JavaScript (ES2020+), Node.js `v24.22.1` built-in `node:test` + `node:assert/strict` (zero external dependencies; workspace is not a git repo, so each task verifies with `node --test` and `node --check` instead of `git commit`).

**Spec:** Approved Option 1 design from conversation (streamline to 16 base + 8 mythic cards, visuals-only maps in Roguelike, unified survival chain, HUD/input/Pause UI fixes).

## Global Constraints

- Zero external runtime or test dependencies; pure browser JS (`file://` compatible, no bundler) + Node built-in `node:test`.
- Roguelike catalog contains exactly **16 base cards** (6 Common, 5 Rare, 5 Legendary) and **8 Mythic fusions** (every base card belongs to exactly 1 mythic pair; 0 orphan cards).
- `MAX_ROGUE_SLOTS = 6`; immediate-fusion exception allows offering a new card at 6/6 slots if it fuses immediately with a currently held card.
- Once pair `(A, B)` fuses into Mythic `M`, neither `A` nor `B` can ever appear in future drafts (`rogueMergedStacks` checked in draft filter).
- Physics & hitbox clamps in Roguelike: speed multiplier clamped to `[0.70, 1.55]`, gravity/fall multiplier clamped to `[0.76, 1.00]`, bird radius multiplier clamped to `[0.70, 1.00]`.
- In Roguelike mode, map-specific gameplay mechanics are disabled (`isMapMechanicActive("roguelike") === false`); maps retain only visuals (background, ground, ambient particles, pipe artwork). Classic, Boss Raid, and Tap-Glide retain 100% of their existing behavior.
- All lethal collisions in Roguelike (pipes and ceiling/ground) route through one shared resolver `RogueCore.resolveLethalHit` in fixed priority order: `invuln/phase/goldRush/midas` -> `regenShield` -> `mirrorClone` (slot 1, then slot 2 for `mythicShadowLegion`) -> `phoenixRevive` -> `die`.
- Preserve `localStorage` keys (`flappyWallet`, `flappyOwnedSkins`, `flappyEquippedSkin`, `flappyBest-*`, etc.) untouched.

## Review Focus

1. **Re-drafting fused components:** After `regenShield + pipeBreaker` fuse into `mythicFortress`, `rollDraftCards` must never offer `regenShield` or `pipeBreaker` again, even when free slots remain — pinned in Task 1 test.
2. **Ceiling/ground death while shield/clone/revive is active:** Hitting ceiling or ground in Roguelike with `regenShield` or `mirrorClone` active must consume that defense and bounce/clamp the bird inside play bounds with invulnerability instead of killing it — pinned in Task 1 & Task 2 tests.
3. **Extreme speed/gravity stacking:** Combining `chronoSlow` Lv2 + `mythicTimeLord` OR `mythicPhantomSpeed` + `mythicGoldstorm` must stay within `[0.70, 1.55]` speed and `[0.76, 1.00]` gravity — pinned in Task 1 test.
4. **Accidental run reset via `KeyR` right after card pick:** Pressing `KeyR` within 30 frames (0.5s) after picking a Roguelike card must NOT restart the game; clicking on the `rogueDraft` screen must never bleed through to HUD Home/Restart — pinned in Task 4 test.
5. **Classic mode regression from map-isolation guard:** Switching from Roguelike back to Classic mode on `heaven`, `cyberCity`, `mysticForest`, `clockworkRealm`, `spaceStation`, `hell`, or `abyssalSea` must still enable map shields, portals, fruits, slow-mo, updrafts, and fish schools — pinned in Task 3 test.

---

## File Structure

- **Create:** `roguelike-core.js` — pure UMD module exporting `RogueCore` (`MAX_ROGUE_SLOTS`, `ROGUE_CARDS`, `ROGUE_MYTHIC_CARDS`, `ROGUE_BONUS_CARD`, `ROGUE_COMBO_HINTS`, `getCardLevel`, `getUsedSlots`, `getFloorTarget`, `canFuseImmediately`, `isMapMechanicActive`, `computeSpeedMult`, `computeGravityMult`, `computeRadiusMult`, `rollDraftCards`, `applyCardPick`, `resolveLethalHit`).
- **Create:** `tests/roguelike.test.js` — `node:test` unit + static integration suite verifying `RogueCore` behavior, Review Focus edge cases, and `game.js`/`index.html` wiring.
- **Modify:** `index.html` — add `<script src="roguelike-core.js"></script>` before `<script src="game.js"></script>`.
- **Modify:** `game.js` — replace inline 60-card Roguelike definitions & duplicated survival chains with `RogueCore`, gate map mechanics behind `RogueCore.isMapMechanicActive(selectedMode)`, fix HUD contrast/draft click-through/`KeyR` guard/Pause layout, and delete dead code (`getRogueHudIconBounds`, `drawRogueCardInspector`, unused Roguelike variables).

---

### Task 1: Create `roguelike-core.js` and Unit Test Suite

**Files:**
- Create: `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\roguelike-core.js`
- Test: `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\tests\roguelike.test.js`

**Interfaces:**
- Consumes: none (standalone zero-dependency UMD module).
- Produces (`globalThis.RogueCore` / `module.exports`):
  - `MAX_ROGUE_SLOTS = 6`
  - `ROGUE_CARDS` (16 base cards: 6 common, 5 rare, 5 legendary), `ROGUE_MYTHIC_CARDS` (8 fusions), `ROGUE_BONUS_CARD`, `ROGUE_COMBO_HINTS` (8 pairs)
  - `getCardLevel(stacks, mergedStacks, cardId) -> number`
  - `getUsedSlots(stacks) -> number`
  - `getFloorTarget(floor) -> number` (`10` for `floor <= 2`, `14` for `<= 4`, `18` for `<= 6`, `22` otherwise)
  - `canFuseImmediately(stacks, cardId) -> object | null`
  - `isMapMechanicActive(selectedMode) -> boolean` (`selectedMode === "classic"`)
  - `computeSpeedMult(stacks, mergedStacks, opts) -> number` (`opts = { phaseActive, goldRushActive }`, clamped `[0.70, 1.55]`)
  - `computeGravityMult(stacks, mergedStacks) -> number` (clamped `[0.76, 1.00]`)
  - `computeRadiusMult(stacks, mergedStacks) -> number` (clamped `[0.70, 1.00]`)
  - `rollDraftCards(stacks, mergedStacks, floor, prevIds, rng) -> Array<Card>`
  - `applyCardPick(state, card) -> { fusedMythic: object | null, bonusAwarded: boolean }`
  - `resolveLethalHit(hitType, state, pipe) -> { outcome, invulnFrames, shieldNova, fortressBurst, phoenixCoins, midasBurst }`

- [ ] **Step 1: Write the failing test suite in `tests/roguelike.test.js`**

Write tests covering:
- `test_catalog_integrity`: verifies `Object.keys(ROGUE_CARDS).length === 16` (6 common, 5 rare, 5 legendary), `Object.keys(ROGUE_MYTHIC_CARDS).length === 8`, `ROGUE_COMBO_HINTS.length === 8`, every base card appears in exactly 1 mythic `requires` pair, and zero orphan cards exist.
- `test_fusion_blocks_redraft` (Review Focus #1): calls `applyCardPick` with `regenShield` then `pipeBreaker`, asserts `stacks.mythicFortress === 1`, `stacks.regenShield === undefined`, `stacks.pipeBreaker === undefined`, `mergedStacks.regenShield === 1`, `mergedStacks.pipeBreaker === 1`, and across 40 calls to `rollDraftCards(stacks, mergedStacks, 5, [], Math.random)` neither `regenShield` nor `pipeBreaker` ever appears.
- `test_slot_cap_allows_immediate_fusion`: fills 6 slots including `regenShield`, verifies `rollDraftCards` at 6/6 slots still permits `pipeBreaker` (immediate fusion) while excluding unrelated unowned cards, and fills remaining slots with `ROGUE_BONUS_CARD` when fewer than 3 eligible cards remain.
- `test_physics_clamps` (Review Focus #3): verifies `computeSpeedMult` with `chronoSlow` Lv2 + `mythicTimeLord` returns `>= 0.70` (clamped to `0.70`), with `phaseActive: true` + `goldRushActive: true` + `mythicPhantomSpeed` returns `<= 1.55`, `computeGravityMult` with `featherGravity` Lv2 returns `0.76`, and `computeRadiusMult` with `tinyBird` Lv3 returns `0.70`.
- `test_resolve_lethal_hit_priority_and_boundary` (Review Focus #2): verifies `resolveLethalHit("boundary", state, null)` consumes `regenShield` -> returns `outcome: "shield"`, then `mirrorClone` slot 1 (`"clone1"`), slot 2 (`"clone2"` when `mythicShadowLegion` active), then `phoenixRevive` (`"revive"`, `phoenixCoins: 15` when `mythicPhoenixGod`), then `"die"`; verifies `resolveLethalHit("pipe", state, { isMidasPipe: true })` returns `outcome: "destroyPipe"` with `midasBurst: true`; verifies `shieldInvuln > 0` or `phaseTimer > 0` returns `outcome: "ignore"`.
- `test_is_map_mechanic_active` (Review Focus #5): verifies `isMapMechanicActive("classic") === true` and `isMapMechanicActive("roguelike") === false`.

- [ ] **Step 2: Run test to verify it fails**

Run: `Set-Location "C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird"; node --test tests/roguelike.test.js`
Expected: FAIL with `Cannot find module '../roguelike-core.js'`.

- [ ] **Step 3: Implement `roguelike-core.js`**

Create `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\roguelike-core.js` wrapped in a browser/Node UMD (`(function (root, factory) { ... })(typeof globalThis !== "undefined" ? globalThis : this, function () { ... })`) containing the 16 base cards + 8 mythic fusions:
1. `regenShield` (rare, max 2) + `pipeBreaker` (rare, max 2) -> `mythicFortress`
2. `phaseDash` (legendary, max 2) + `tinyBird` (common, max 3) -> `mythicPhantomSpeed`
3. `sawbladeOrbit` (rare, max 2) + `grazeCharge` (common, max 2) -> `mythicBladeStorm`
4. `megaMagnet` (common, max 2) + `riskReward` (rare, max 1) -> `mythicGoldstorm`
5. `midasTouch` (legendary, max 1) + `luckyDice` (common, max 2) -> `mythicMidasKing`
6. `chronoSlow` (rare, max 2) + `featherGravity` (common, max 2) -> `mythicTimeLord`
7. `mirrorClone` (legendary, max 1) + `ghostTrail` (common, max 2) -> `mythicShadowLegion`
8. `phoenixRevive` (legendary, max 1) + `doubleScore` (legendary, max 1) -> `mythicPhoenixGod`

In `rollDraftCards`, exclude any card `c` where `(stacks[c.id] || 0) >= c.maxStack` OR `(mergedStacks[c.id] || 0) > 0` OR (`getUsedSlots(stacks) >= MAX_ROGUE_SLOTS && (stacks[c.id] || 0) === 0 && !canFuseImmediately(stacks, c.id)`). Preserve tier weights (`0.65/0.30/0.05`, `0.45/0.40/0.15` at floor 3+, `0.30/0.45/0.25` at floor 5+), `luckyDice` scaling, and `1.35x` partner boost.

In `resolveLethalHit(hitType, state, pipe)`, handle priority order:
1. Ignore (`"ignore"`) if `state.shieldInvuln > 0 || state.phaseTimer > 0`.
2. Pipe-only crush (`"destroyPipe"`) if `hitType === "pipe"` and (`state.goldRushTimer > 0` or `pipe && (pipe.isMidasPipe || (pipe.isGold && getCardLevel(state.stacks, state.mergedStacks, "mythicMidasKing") > 0))`).
3. `state.hasShield` -> consume shield, set `invulnFrames: regenLv >= 2 ? 72 : 45`, `shieldNova: regenLv >= 2`, `fortressBurst: getCardLevel(..., "mythicFortress") > 0`, return `"shield"`.
4. `cloneLv > 0` (`mirrorClone` or `mythicShadowLegion`): if `state.cloneAlive`, consume slot 1 (`"clone1"`, `invulnFrames: 48`); else if `mythicShadowLegion` active and `state.clone2Alive`, consume slot 2 (`"clone2"`, `invulnFrames: 48`).
5. `state.hasRevive` -> consume revive, `invulnFrames: 90`, `phoenixCoins: mythicPhoenixGod > 0 ? 15 : 0`, return `"revive"`.
6. Otherwise return `"die"`.

- [ ] **Step 4: Run test to verify it passes**

Run: `Set-Location "C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird"; node --test tests/roguelike.test.js`
Expected: PASS (all Task 1 tests pass).

---

### Task 2: Wire `RogueCore` into `index.html` and `game.js`

**Files:**
- Modify: `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\index.html`
- Modify: `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\game.js`
- Test: `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\tests\roguelike.test.js`

**Interfaces:**
- Consumes: `window.RogueCore` from Task 1 (`ROGUE_CARDS`, `ROGUE_MYTHIC_CARDS`, `ROGUE_BONUS_CARD`, `ROGUE_COMBO_HINTS`, `MAX_ROGUE_SLOTS`, `getCardLevel`, `getUsedSlots`, `getFloorTarget`, `canFuseImmediately`, `computeSpeedMult`, `computeGravityMult`, `computeRadiusMult`, `rollDraftCards`, `applyCardPick`, `resolveLethalHit`).
- Produces in `game.js`:
  - `applyRogueSurvival(hitType, pipe) -> boolean` (returns `true` if the player survived and caller should continue/return safely, `false` if `endGame()` must run).
  - Clean `game.js` with zero references to the 24 removed base cards and 12 removed mythic cards.

- [ ] **Step 1: Add failing static/integration assertions to `tests/roguelike.test.js`**

Add tests reading `index.html` and `game.js`:
- `test_index_loads_roguelike_core`: asserts `index.html` contains `<script src="roguelike-core.js"></script>` before `<script src="game.js"></script>`.
- `test_game_js_has_no_removed_cards_or_cdmult_bug`: asserts `game.js` does NOT reference removed card IDs (`frostArmor`, `iceBreath`, `magicCircle`, `lavaRain`, `laserDrone`, `thunderStrike`, `miniBlackHole`, `repulsorPulse`, `orbitalStrike`, `panicSlow`, `floorBounce`, `comboStreak`, `portalSkip`, `timeAnchor`, `goldGuard`, `shortBlink`, `phoenixEmber`, `speedFury`, `slotMachine`, `coinDrone`, `bountyHunter`, `zeroGravityGlide`, `mythicInferno`, `mythicMechFleet`, `mythicSwordSaint`, `mythicCasinoBoss`, `mythicAegis`, `mythicWarpMaster`, `mythicChronoGuard`, `mythicThunderGod`, `mythicFrostEmperor`, `mythicSingularity`, `mythicArchmage`, `mythicJudgment`) and contains `applyRogueSurvival("pipe"` and `applyRogueSurvival("boundary"`.

- [ ] **Step 2: Run test to verify it fails**

Run: `Set-Location "C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird"; node --test tests/roguelike.test.js`
Expected: FAIL on `test_index_loads_roguelike_core` and `test_game_js_has_no_removed_cards_or_cdmult_bug`.

- [ ] **Step 3: Load `roguelike-core.js` in `index.html` and wire `RogueCore` in `game.js`**

1. In `index.html`, insert `<script src="roguelike-core.js"></script>` immediately above `<script src="game.js"></script>`.
2. In `game.js`:
   - Bind `const { MAX_ROGUE_SLOTS, ROGUE_CARDS, ROGUE_MYTHIC_CARDS, ROGUE_BONUS_CARD, ROGUE_COMBO_HINTS } = window.RogueCore;` and route `canFuseImmediately`, `getRogueLv`, `getUsedRogueSlots`, `getRogueFloorTarget` to `RogueCore`.
   - Remove state variables for the 24 deleted cards (keep only: `rogueFloor`, `roguePipesCleared`, `rogueDraftCards`, `rogueInputLock`, `rogueRestartLock`, `inspectedRogueCardId`, `roguePauseCardBounds`, `rogueStacks`, `rogueMergedStacks`, `rogueShieldTimer`, `rogueBreakerTimer`, `roguePhaseCount`, `roguePhaseTimer`, `roguePhaseMaxTimer`, `rogueHasRevive`, `rogueHasShield`, `rogueRerollLeft`, `rogueMidasCount`, `rogueGhostOrbs`, `rogueCloneY`, `rogueGoldRushCount`, `rogueGoldRushTimer`, `rogueFreezeHazardTimer`, `rogueThrownBlades`, `rogueCloneAlive`, `rogueCloneRespawnTimer`, `rogueClone2Alive`, `rogueClone2RespawnTimer`, `rogueClone2Y`, `roguePhoenixReviveFloors`), and reset them cleanly in `startGame` and `goHome`.
   - Update `currentPipeSpeed()`, `currentPhysics()`, and `effRadius`/`bRadius` in `update()`/`drawBird()` to use `RogueCore.computeSpeedMult`, `RogueCore.computeGravityMult`, and `RogueCore.computeRadiusMult`.
   - Update `flap()`, `addPipe()`, `collectCoin()`, `update()`, `onRoguePipeDestroyed()`, `drawBird()`, and `draw()` to strip all removed-card branches (including the broken `cdMult` line inside `hitsPipe`) and add `applyRogueSurvival(hitType, pipe)` called by both `hitsPipe` (`"pipe"`) and ceiling/ground check (`"boundary"`). On `"boundary"` survival, clamp bird inside `[bRadius + 2, groundY - bRadius - 2]` and set bounce velocity when hitting ground (`-Math.abs(currentPhysics().flapStrength)`) or ceiling (`2.0`).
   - Update `openRogueDraft(isReroll)` and `pickRogueCard(index)` to call `RogueCore.rollDraftCards` and `RogueCore.applyCardPick`.

- [ ] **Step 4: Run syntax check and tests**

Run: `Set-Location "C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird"; node --check game.js; node --check roguelike-core.js; node --test tests/roguelike.test.js`
Expected: syntax checks exit 0 and all tests PASS.

---

### Task 3: Isolate Map Mechanics to Classic Mode Only

**Files:**
- Modify: `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\game.js`
- Test: `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\tests\roguelike.test.js`

**Interfaces:**
- Consumes: `RogueCore.isMapMechanicActive(selectedMode)`.
- Produces: Clean separation in `game.js` where all map gameplay mechanics (moving pipes, fire coins, `windRings`, `hyperGates`, `warpGates`, `blackoutTimer`, `magicFruits`, `shrinkTimer`, `bounceCaps`, `timeBubbles`, `slowMoTimer`, `pendulums`, `rewindCharges`, `updrafts`, `meteors`, `fishList`, map gravity/buoyancy/speed modifiers) run ONLY when `RogueCore.isMapMechanicActive(selectedMode)` is `true`, while `drawBackground()`, `drawGround()`, `drawPipe()`, and `ambientParticles` continue rendering all 8 map themes in Roguelike.

- [ ] **Step 1: Add failing static check in `tests/roguelike.test.js` (Review Focus #5)**

Add `test_map_mechanics_gated_by_isMapMechanicActive`:
- Asserts `game.js` calls `RogueCore.isMapMechanicActive(selectedMode)` in `currentPipeSpeed`, `currentPhysics`, `syncHighScores`, `addPipe`, `update`, and `draw`.
- Asserts `drawBackground`, `drawGround`, and `drawPipe` still switch on `selectedMap` unconditionally (not gated by `isMapMechanicActive`).

- [ ] **Step 2: Run test to verify it fails**

Run: `Set-Location "C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird"; node --test tests/roguelike.test.js`
Expected: FAIL on `test_map_mechanics_gated_by_isMapMechanicActive`.

- [ ] **Step 3: Gate map gameplay mechanics in `game.js`**

In `game.js`, evaluate `const mapMech = RogueCore.isMapMechanicActive(selectedMode);`:
- `currentPipeSpeed()`: apply `abyssalSea`, `spaceStation && hyperTimer > 0`, and `cyberCity && cyberWarpPipesLeft > 0` speed modifiers only when `mapMech` is `true`.
- `currentPhysics()`: apply `heaven`, `abyssalSea`, and `spaceStation && hyperTimer > 0` physics modifiers only when `mapMech` is `true`.
- `syncHighScores()`: grant `clockworkRealm` `rewindCharges = 1` only when `mapMech` is `true`.
- `addPipe()`: set `isMoving` for `hell` and spawn `isFire` coins, `windRings`, `hyperGates`, `warpGates`, `isBreathing` / `magicFruits` / `bounceCaps`, and `timeBubbles` / `pendulums` only when `mapMech` is `true`.
- `update()`: gate `cyberCity` warp/blackout, `hell` `updrafts`, `spaceStation` `meteors`, `abyssalSea` `fishList`/`fishWarnTimer`, `clockworkRealm` `rewindHistory`/`slowMoTimer`/`pendulums`, `mysticForest` `shrinkTimer`/`magicFruits`/`bounceCaps`, and `heaven` `windRings` behind `mapMech` (`rewindHistory` is only sampled when `mapMech && selectedMap === "clockworkRealm"`).
- `draw()` and `drawHUD()`: guard map buff banners (`hyperTimer`, `shrinkTimer`, `slowMoTimer`), `drawBlackoutOverlay()`, `drawSlowMoVignette()`, `drawFish()`, and map object drawers behind `mapMech`.

- [ ] **Step 4: Run syntax check and tests**

Run: `Set-Location "C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird"; node --check game.js; node --test tests/roguelike.test.js`
Expected: exits 0 and all tests PASS.

---

### Task 4: Fix Roguelike HUD Contrast, Input Guards, Pause Layout & Dead Code Cleanup

**Files:**
- Modify: `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\game.js`
- Test: `C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird\tests\roguelike.test.js`

**Interfaces:**
- Consumes: `rogueRestartLock` state variable in `game.js` (`0` default, set to `30` in `pickRogueCard`, decremented in `update`, reset to `0` in `startGame`/`goHome`).
- Produces: Accessible HUD contrast on light maps, click-proof `rogueDraft` input routing, `KeyR` restart lock after card pick, non-overlapping Pause card details on mobile, updated Roguelike briefing text, and refreshed `graphify-out/`.

- [ ] **Step 1: Add failing static assertions in `tests/roguelike.test.js` (Review Focus #4)**

Add `test_ui_and_input_fixes`:
- Asserts dead functions `drawRogueCardInspector` and `getRogueHudIconBounds` are no longer present in `game.js`.
- Asserts `rogueRestartLock` is checked before `startGame(true)` in the `KeyR` handler and set in `pickRogueCard`.
- Asserts in `handlePointer`, the `if (state === "rogueDraft")` block appears BEFORE the `homeButton` / `restartButton` check for `state === "playing"`.
- Asserts in `drawHUD`, the Roguelike floor text uses `darkBg` contrast rather than hardcoded `"#e2e8f0"` / `"#fde047"`.

- [ ] **Step 2: Run test to verify it fails**

Run: `Set-Location "C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird"; node --test tests/roguelike.test.js`
Expected: FAIL on `test_ui_and_input_fixes`.

- [ ] **Step 3: Apply UI, input, Pause layout, and cleanup fixes in `game.js`**

1. **HUD contrast (`drawHUD`)**: Use `darkBg ? "#e2e8f0" : "#14354a"` for `TẦNG X • Y/Z` and `darkBg ? "#fde047" : "#9a3412"` for `Ô THẺ: N/6`.
2. **Prevent Draft Click-Through (`handlePointer` & `draw`)**: Move `if (state === "rogueDraft") { ... return; }` above the `homeButton`/`restartButton` block in `handlePointer` (players still have `Escape` to exit to menu if desired), and in `draw()` for `state === "rogueDraft"` draw `drawRogueDraft()` without drawing interactive HUD buttons behind it.
3. **Prevent `KeyR` Accidental Reset**: Add `let rogueRestartLock = 0;`, set `rogueRestartLock = 30;` in `pickRogueCard()`, decrement `if (rogueRestartLock > 0) rogueRestartLock = Math.max(0, rogueRestartLock - dt);` in `update()`, reset to `0` in `startGame()`/`goHome()`, and in `keydown` ignore `KeyR` when `rogueRestartLock > 0`.
4. **Pause Overlay Mobile Layout (`drawPauseOverlay`)**: Render `[tierName] • Lv.X/Y` on a dedicated sub-line (`descY + 28`, `textAlign = "left"`) below the card name (`descY + 8`) and start wrapped description text at `descY + 46` so Mythic titles never collide on `W = 420`.
5. **Remove Dead Code & Update Briefing**: Delete `getRogueHudIconBounds()`, `drawRogueCardInspector()`, and `rogueHudIconBounds`; update `getBriefingData()` for `roguelike` to explain the 16-card + 8-fusion streamlined pool and visuals-only maps.

- [ ] **Step 4: Run full verification and refresh `graphify-out/`**

Run:
```powershell
Set-Location "C:\Users\hoang\.gemini\antigravity\scratch\flappy-bird"
node --check roguelike-core.js
node --check game.js
node --test tests/roguelike.test.js
& "C:\Users\hoang\.local\bin\graphify.exe" update .
```
Expected: All syntax checks pass, `node --test` reports 100% PASS with 0 failures, and `graphify update .` updates the knowledge graph to include `roguelike-core.js` and the cleaned `game.js`.
