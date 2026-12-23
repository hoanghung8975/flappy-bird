# Full 44-Skin Visual, Animation, Boss Raid Weapon & Death VFX Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Overhaul all 44 Slappy bird skins (56 visual forms) with painterly sculpted visuals, an organic motion rig, cached materials and silhouette afterimages, per-skin flap/trail/ribbon VFX, sculpted Boss Raid weapons with zero missing hit impacts, and choreographed death effects with 16 sculpted props.

**Architecture:** All changes live cleanly inside `game.js` (no new `<script>` tags or external assets), anchored by a shared pure motion rig (`computeBirdRigPose`), 7 lazy `64×64` cached material tiles (`SKIN_MATERIAL_CACHE`), a 4-pass painterly renderer (`drawPainterlyPath`), 8 body archetypes + 10 articulated wing families (Tier 0–8), in-place upgrades of the 9 bespoke Tier-9 functions + `16×12` `pixelOverlord`, and a lazy `96×96` LRU silhouette afterimage cache (`SKIN_AFTERIMAGE_CACHE`). A single new test file `tests/skins.test.js` covers the new rig, caches, LOD, all 44 skins / 56 forms, weapons, hit impacts, and death props without breaking any of the 54 existing tests.

**Tech Stack:** Vanilla JavaScript (ES2022), HTML5 Canvas 2D, Node.js 22 `node:test` + `node:assert/strict` + `vm` sandbox.

**Spec:** `docs/superpowers/specs/2026-12-23-bird-skins-overhaul-design.md`

---

## Global Constraints

- **Single-file runtime:** All production edits stay inside `game.js`; do NOT modify `roguelike-core.js`, `index.html`, or `sw.js` (all 10 existing test files load only `roguelike-core.js` + `game.js`).
- **Complete roster:** 44 skins / 56 visual forms (`11` Tier 0–5, `5` Tier 6, `11` Tier 7, `7` Tier 8, `10` Tier 9 = 9 dual-form skins × 2 + `pixelOverlord` × 4 eras).
- **Zero visual/gameplay regressions:** Preserve `bird.radius`, `getEffectiveBirdRadius()`, skin prices, `unlockScore`, `skinOrder`, Boss Raid damage/DPS/homing/overdrive formulas, Dive Bounce `drawBird()` cannon hide guard (`ready`, `aiming`, `charging`) and muzzle clipping, and `tapGlide` `holdDuration >= GLIDE_HOLD_FRAMES`.
- **Anti-goals:** Zero `ctx.shadowBlur`; zero flat single-gradient `ellipse(0, 0, 18, 15)` bird bodies; zero 3-point triangle beaks; zero boxy `fillRect` armor/beams/tags (except intentional high-craft pixel art on `pixelOverlord`); zero flat ellipse/rect afterimages or `glitchClone`; zero font-glyph projectile bodies (`"𝄞"`, `"♪"`).
- **LOD thresholds (locked):** `scale < 0.78` → `"shop"` (shop cards `0.68`/`0.72` omit wide back motifs/halos), `0.78 <= scale < 1.25` → `"play"` (cannon `0.78`, lobby `0.82`, flight `1.0`), `scale >= 1.25` → `"showcase"` (`1.45×`, includes `drawSkinBackMotif`).
- **Safe offscreen caching:** Every `document.createElement("canvas")` call checks `c && c !== canvas` and degrades gracefully in headless Node VM sandboxes without throwing or corrupting the main canvas path (`7363c2b`). LRU cap `<= 48` entries on `SKIN_AFTERIMAGE_CACHE`.
- **Particle budgets (new bursts only):** `<= 14` particles per newly added flap skill, `<= 18` per newly added heavy hit impact, `<= 26` per newly added death burst. Never trim existing approved Tier-9 signature bursts, `shockwave` rings, or the 20 horizontal `bossLaser` `vaporStreak` lines.
- **Tier-9 contracts:** Preserve exact weapon style IDs (`ionCannon`, `heavyIonCannon`, `fusionCannon`, `heavyFusionCannon`, unique styles for all 5 newer dual skins) and all 12 signature VFX kinds in `tests/vfx.test.js`. Preserve `phantom` no-white-shockwave rule on `impact` death.
- **Mandatory repo gate (`AGENTS.md`):** Before completing any code commit, run `node --check roguelike-core.js && node --check game.js && node --check sw.js` and `node --test tests/roguelike.test.js tests/tapglide.test.js tests/pwa.test.js` (plus `tests/skins.test.js` and affected test files) — exit code `0` required.

## Review Focus

1. **Headless VM mock canvas collision (`createElement("canvas") === canvas`):** Material tile baking and silhouette afterimage caching must detect `c === canvas`, return `null`, and fall back to direct Canvas2D drawing without throwing or drawing onto the live game canvas → pinned in **Task 1** (`test_offscreen_caches_safe_in_vm_mock`).
2. **Active Canvas2D path preservation (`7363c2b`):** `applySkinMaterial` must save/clip/restore strictly around its own `pathFn` so callers invoking `ctx.stroke()` afterward never trace a rectangular tile bounding box → pinned in **Task 1** (`test_applySkinMaterial_preserves_outer_stroke_path`).
3. **Shop 6-card isolation & LOD (`scale < 0.78`):** Drawing all 44 skins at shop scale (`0.68`/`0.72`) must activate `detailLevel === "shop"`, skip wide back motifs, leave `bird` state untouched, and restore `globalAlpha` / `globalCompositeOperation` / line dash symmetrically → pinned in **Task 1** & **Task 2** (`test_shop_lod_and_canvas_state_isolation`).
4. **Silhouette-breaking torso anchor & cannon compatibility:** Tier 6–9 non-round silhouettes must stay centered around torso origin `(0, 0)` (not drift head/tail origin) so hitbox readability and Dive Bounce curved-muzzle clipping remain intact, and `drawBird()` must still hide in `ready`/`aiming`/`charging` → pinned in **Task 3** & **Task 6** (`test_rare_silhouettes_stay_anchored_and_cannon_guard_intact`).
5. **Boss Raid weapon balance & complete hit-impact coverage:** Every one of the 44 skins / 56 forms must emit a non-fallback impact in `spawnHitImpact` (closing all 12 missing skins including `shadowDragon`/`heavyShadowDragon`) while keeping `bossraid.test.js` DPS/damage/homing/overdrive assertions green → pinned in **Task 7** (`test_all_44_skins_have_explicit_hit_impacts_and_sculpted_weapons`).

---

## File Structure

- **Modify:** `game.js`
  - New cohesive helpers placed directly above `drawBirdAt` (~line 20498): `SKIN_MATERIAL_CACHE`, `SKIN_AFTERIMAGE_CACHE`, `SKIN_VISUAL_META`, `computeBirdRigPose`, `getSkinMaterialTile`, `applySkinMaterial`, `drawPainterlyPath`, `drawSculptedBody`, `drawArticulatedWing`, `drawExpressiveBeakAndEye`, `drawFlowingAppendage`, `getSkinAfterimageSprite`.
  - Updated in place: `drawAfterimages`, `drawBirdRibbonTrail`/`getBirdRibbonStyle`, `drawSkinBackMotif`, `drawBirdAt`, `drawShowcaseCard`, 9 bespoke Tier-9 `draw*` functions + `drawPixelOverlord`, `triggerSkinFlapSkill`, `emitSkinTrailParticle`, `spawnPlayerAttack`, `drawPlayerProjectiles`, `spawnHitImpact`, `spawnSkinDeathEffect`, `drawParticles` (`prop`, `glitchClone`), and `deathBird` vaporize flash.
- **Create:** `tests/skins.test.js` — Focused Node VM regression suite verifying Tasks 1–8.
- **Untouched:** `roguelike-core.js`, `index.html`, `sw.js`, and all 10 existing test files.

---

### Task 1: Core Organic Rig, Material Cache, Painterly Primitives & Silhouette Afterimages

**Files:**
- Modify: `game.js` (helpers directly before `drawBirdAt`, plus `drawAfterimages` at line ~18540)
- Test: `tests/skins.test.js` (create)

**Interfaces:**
- Consumes: `getMapLighting(selectedMap)`, `canvas`, `ctx`, `worldTime`, `flapPulse`, `bird`, `state`, `selectedMap`, `transformFlash`, `skins`, `skinForms`, `phoenixForm`, `afterimages`.
- Produces:
  - `SKIN_MATERIAL_NAMES`: `["feather", "scale", "metal", "crystal", "magma", "silk", "nebula"]`
  - `SKIN_MATERIAL_CACHE`, `SKIN_AFTERIMAGE_CACHE` (max 48 LRU entries)
  - `computeBirdRigPose(opts)` → `{ squashX, squashY, wingAngle, wingFlex, farWingAngle, tailLag, beakOpen, eyeBlink, pupilX, pupilY, eyeNarrow, detailLevel, rimLight, shadowInk }`
  - `getSkinMaterialTile(material)` → offscreen `64×64` canvas or `null`
  - `applySkinMaterial(targetCtx, material, bounds, alpha, pathFn)` → `boolean`
  - `drawPainterlyPath(targetCtx, pathFn, opts)` → draws gradient fill + clipped material + rim/bounce highlight + ink stroke
  - `drawSculptedBody(targetCtx, archetype, pose, palette)` → draws sculpted path for 8 archetypes (`songbird`, `dragon`, `raptor`, `mecha`, `sovereign`, `kitsune`, `wraith`, `cosmic`)
  - `drawArticulatedWing(targetCtx, family, pose, palette, isFar)` → draws articulated wing for 10 families (`featheredFan`, `raptorPlume`, `dragonMembrane`, `seraphMulti`, `butterflyGossamer`, `crystalPinion`, `mechaJetwing`, `cloudScroll`, `bladeArray`, `energyField`)
  - `drawExpressiveBeakAndEye(targetCtx, archetype, pose, palette)`
  - `drawFlowingAppendage(targetCtx, pts, baseWidth, tipWidth, fillStyle, strokeStyle)`
  - `getSkinAfterimageSprite(skinId, formKey, tintColor)` → offscreen `96×96` canvas or `null` (LRU cap 48)
  - `getSkinArchetype(skinId, formKey)` → archetype name string (used for fallback silhouettes & `glitchClone`)
  - Upgraded `drawAfterimages()` using `getSkinAfterimageSprite` with archetype-silhouette fallback

- [ ] **Step 1: Create `tests/skins.test.js` with failing Task 1 tests**

Create a Node VM sandbox helper `createSkinsSandbox()` matching `tests/dualforms.test.js` (also tracking `saveCount`, `restoreCount`, `beginPathCount`, `strokeCount`, `shadowBlurSets`, `drawImageCalls`, and exposing an optional `allowOffscreenCanvas` toggle that returns a real stub canvas when `true` or returns the main `canvas` when `false`). Add:
- `test_computeBirdRigPose_lod_breathing_blink_and_flap`: asserts `detailLevel` is `"shop"` at `scale=0.68`/`0.72`, `"play"` at `scale=0.78`/`0.82`/`1.0`, `"showcase"` at `scale=1.45`; asserts `squashX`/`squashY` react to `flapPulse=1`; asserts `eyeBlink` stays in `[0, 1]` and toggles closed during blink window; asserts `pupilY` tracks upward vs downward `velocity`.
- `test_offscreen_caches_safe_in_vm_mock`: with `allowOffscreenCanvas=false`, asserts `getSkinMaterialTile(m)` returns `null` for all 7 materials, `getSkinAfterimageSprite("classic", "default", "#fff")` returns `null`, and `drawAfterimages()` renders without throwing; with `allowOffscreenCanvas=true`, asserts LRU eviction caps `SKIN_AFTERIMAGE_CACHE` at `<= 48` keys after inserting 60 unique keys.
- `test_applySkinMaterial_preserves_outer_stroke_path`: calls `beginPath`, traces a custom arc, calls `applySkinMaterial(ctx, "feather", { x: -20, y: -20, w: 40, h: 40 }, 0.25, () => {})`, and verifies `saveCount === restoreCount` and that `ctx.rect` is NOT invoked directly without `save()`/`restore()` wrapping. Also verifies `shadowBlurSets.length === 0`.
- `test_all_8_archetypes_and_10_wing_families_render_cleanly`: invokes `drawSculptedBody` for all 8 archetypes and `drawArticulatedWing` for all 10 families in both `isFar=true/false`, asserting balanced `save/restore` and non-zero path ops.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/skins.test.js`
Expected: FAIL (`computeBirdRigPose is not defined` / missing exports).

- [ ] **Step 3: Implement Task 1 helpers & upgraded `drawAfterimages` in `game.js`**

- Add `SKIN_MATERIAL_NAMES`, `SKIN_MATERIAL_CACHE`, `SKIN_AFTERIMAGE_CACHE` (Map-backed LRU with `MAX_AFTERIMAGE_CACHE = 48`), and `SKIN_VISUAL_META` mapping all 44 skins (with form overrides where Tier-9 forms differ) to `{ archetype, wing, material }`.
- Implement `computeBirdRigPose({ time, flap, velocity, state, scale, transformFlash, seed, mapId })`: use studio rim/shadow when `scale < 0.78 || scale >= 1.25`, else `getMapLighting(mapId)`. Idle breathing `±2.8%` when `state !== "playing"` or in shop/showcase.
- Implement deterministic `bakeSkinMaterialTile(gctx, material, size = 64)` using a hash function matching `bakeSurfaceGrain` for all 7 materials (`feather`, `scale`, `metal`, `crystal`, `magma`, `silk`, `nebula`).
- Implement `applySkinMaterial(targetCtx, material, bounds, alpha, pathFn)` using `save() → pathFn() → clip() → tile drawImage → restore()` (never draws on the caller's path if `pathFn` is provided, and skips cleanly if tile is `null`).
- Implement `drawPainterlyPath`, `drawSculptedBody` (8 organic Bezier silhouettes anchored on torso `(0,0)`), `drawArticulatedWing` (10 families with shoulder pivot + `wingFlex`), `drawExpressiveBeakAndEye` (2-part curved beak, blinking eyelid, velocity-tracking pupil, twin specular dots, narrowing), and `drawFlowingAppendage` (tapered multi-segment Bezier ribbon).
- Implement `getSkinAfterimageSprite(skinId, formKey, tintColor)` (`96×96` offscreen snapshot tinted via `source-in`, LRU cap 48, quantized hue for `rainbow`/`cosmicSovereign` to avoid thrashing) and upgrade `drawAfterimages()` to draw cached sprite or archetype silhouette fallback (no flat `ellipse(0, 0, 17, 14)`).
- Patch `tests/skins.test.js` `window.__skinTest` to expose all Task 1 functions.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/skins.test.js tests/dualforms.test.js tests/vfx.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/skins.test.js
git commit -m "feat(skins): add organic motion rig, 7 cached materials, painterly primitives, and silhouette afterimages"
```

---

### Task 2: Tier 0–5 Overhaul (11 Skins) + New Flap Skills, Trails, Ribbons & Shop LOD

**Files:**
- Modify: `game.js` (`drawBirdAt` Tier 0–5 section, `triggerSkinFlapSkill`, `emitSkinTrailParticle`, `getBirdRibbonStyle`)
- Test: `tests/skins.test.js`

**Interfaces:**
- Consumes: `computeBirdRigPose`, `drawPainterlyPath`, `drawSculptedBody("songbird")`, `drawArticulatedWing`, `drawExpressiveBeakAndEye`, `drawFlowingAppendage`, `applySkinMaterial` from Task 1.
- Produces: Complete sculpted `songbird` rendering for `classic`, `ocean`, `emerald`, `sunset`, `frost`, `phantom`, `galaxy`, `cyberpunk`, `magma`, `rainbow`, `royal`; dedicated `triggerSkinFlapSkill()` branch for all 11 skins (`<= 14` particles each); upgraded per-skin trail & ribbon palettes/modes.

- [ ] **Step 1: Add failing Task 2 tests to `tests/skins.test.js`**

- `test_tier_0_to_5_sculpted_no_flat_ellipse_or_triangle_and_flap_skills`: for each of the 11 IDs (`classic`..`royal`), calls `drawBirdAt(150, 260, 1, 0, id)` and asserts `bezierOrQuadOps >= 8` (sculpted curves, not flat ellipse + triangle), `gradientCount >= 1`, `shadowBlurSets.length === 0`; calls `triggerSkinFlapSkill()` and asserts `particles.length >= 4 && particles.length <= 14`.
- `test_shop_lod_and_canvas_state_isolation`: invokes `drawBirdAt(80, 120, 0.68, 0, id)` and `0.72` across all 11 skins (plus a Tier-9 skin), asserts `bird.x`/`bird.y`/`bird.rotation` are unchanged, `saveCount === restoreCount`, and `shadowBlurSets.length === 0`.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/skins.test.js`
Expected: FAIL (`classic` flap spawns 0 particles; flat ellipse/triangle fails `bezierOrQuadOps >= 8`).

- [ ] **Step 3: Implement Tier 0–5 visuals, flap skills, trails & ribbons in `game.js`**

- In `drawBirdAt`: compute `pose = computeBirdRigPose({ time: worldTime, flap: flapPulse, velocity: bird.velocity, state, scale, transformFlash, seed: skinId.length * 1.7, mapId: selectedMap })` and apply `ctx.scale(pose.squashX, pose.squashY)` around torso `(0,0)`.
- For all 11 Tier 0–5 skins, replace the shared flat `ellipse(0, 0, 18, 15)` / triangle beak / plain oval wing with `drawSculptedBody(ctx, "songbird", ...)`, `drawArticulatedWing(...)` (far + near), `drawExpressiveBeakAndEye(...)`, and each skin's signature sculpted details from Spec §5.1 (3-tuft crest on `classic`, gill fins/fan tail on `ocean`, faceted gem/leaf crown on `emerald`, 5-strand flowing tail on `sunset`, 5-facet ice crown on `frost`, ethereal dual-layer wisps on `phantom`, back+front split Saturn ring on `galaxy`, curved neon visor & circuit curves on `cyberpunk`, breathing basalt fissures on `magma`, HSL-shifting angel wings on `rainbow`, 3D jeweled crown & mantle on `royal`). Keep `phantom` translucent breathing alpha.
- In `triggerSkinFlapSkill()`: add explicit branches for all 11 skins matching Spec §5.1 (`<= 14` particles each, using existing particle kinds `feather`, `bubble`, `leaf`, `ember`, `snowflake`, `wisp`, `star`, `pixel`, `lava`, `royal`, `shockwave`).
- Polish `getBirdRibbonStyle()` modes/colors for Tier 0–5 (`wave`, `flame`, `cyber`, `radiant`) so trails match each skin.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/skins.test.js tests/tapglide.test.js tests/vfx.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/skins.test.js
git commit -m "feat(skins): overhaul Tier 0-5 skins with sculpted songbird rig and flap VFX"
```

---

### Task 3: Tier 6 Mythic (5 Skins — First Silhouette Break) + LOD-Gated Back Accessories

**Files:**
- Modify: `game.js` (`drawBirdAt` Tier 6 section + LOD guards on Tier 6–8 back accessories, `triggerSkinFlapSkill`, `emitSkinTrailParticle`, `getBirdRibbonStyle`)
- Test: `tests/skins.test.js`

**Interfaces:**
- Consumes: Task 1 primitives + `SKIN_VISUAL_META`.
- Produces: Bespoke non-round silhouettes for `shadowDragon` (`dragon`), `thunderGod` (`raptor`), `nebulaPhoenix` (`raptor`), `bloodMoon` (`wraith`), `mechaTitan` (`mecha`); LOD gate `pose.detailLevel !== "shop"` on back accessories in `drawBirdAt`.

- [ ] **Step 1: Add failing Task 3 tests to `tests/skins.test.js`**

- `test_tier_6_mythic_silhouette_break_and_shop_lod`: for `shadowDragon`, `thunderGod`, `nebulaPhoenix`, `bloodMoon`, `mechaTitan`, asserts `play` (`scale=1`) renders higher detail (`pathOps` strictly greater than `shop` `scale=0.68` when back accessories exist), `bezierOrQuadOps >= 14`, `gradientCount >= 2`, `fillRectOps === 0` (eliminating `mechaTitan`'s old boxy thrusters), and `saveCount === restoreCount`.
- `test_rare_silhouettes_stay_anchored_and_cannon_guard_intact`: verifies `drawBird()` still exits early in `diveBounce` during `ready`, `aiming`, and `charging`, and drawing Tier 6 skins keeps origin transform centered without NaN.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/skins.test.js`
Expected: FAIL (`mechaTitan` uses `fillRect` thrusters; Tier 6 lacks LOD gating and sculpted silhouettes).

- [ ] **Step 3: Implement Tier 6 Mythic sculpted silhouettes & LOD guards in `game.js`**

- Gate large back accessories in `drawBirdAt` with `pose.detailLevel !== "shop"` (covering `royal` rays, `thunderGod` drum, `archangelSeraph`, `abyssalOverlord`, `chronosEternal`, `oceanEmperor`, `frostMonarch`, `cyberSamurai`, `sylvanQueen`, `stormLeviathan`, `eclipseReaper`, `astralMecha`, `genesisPrimordial`).
- Rebuild `shadowDragon` (long snouted dragon head, notched horns, `dragonMembrane` veined wings, 3-segment lagging tail), `thunderGod` (aerodynamic storm raptor, 6-orb thunder drum with lightning arcs), `nebulaPhoenix` (slender celestial phoenix, 3 tapered Bezier starlight ribbons), `bloodMoon` (crescent-masked wraith bird, layered petal cloak, rotating crimson crescent), and `mechaTitan` (beveled industrial fuselage, dual conical plasma turbines — zero `fillRect`, sleek scanning laser eye).
- Update `triggerSkinFlapSkill`, `emitSkinTrailParticle`, and `getBirdRibbonStyle` for crisp Mythic contrast without bloating particle counts.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/skins.test.js tests/divebounce.test.js tests/vfx.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/skins.test.js
git commit -m "feat(skins): overhaul Tier 6 Mythic skins with bespoke silhouettes and shop LOD"
```

---

### Task 4: Tier 7 Supreme (11 Skins) Bespoke Silhouettes & 3D Orbital Layers

**Files:**
- Modify: `game.js` (`drawBirdAt` Tier 7 section, `triggerSkinFlapSkill`, `emitSkinTrailParticle`, `getBirdRibbonStyle`)
- Test: `tests/skins.test.js`

**Interfaces:**
- Consumes: Task 1 primitives (`drawPainterlyPath`, `drawSculptedBody`, `drawArticulatedWing`, `drawExpressiveBeakAndEye`, `drawFlowingAppendage`).
- Produces: Bespoke sculpted silhouettes for all 11 Tier-7 skins (`cosmicSovereign`, `voidSingularity`, `celestialDragon`, `archangelSeraph`, `abyssalOverlord`, `quantumGlitch`, `oceanEmperor`, `frostMonarch`, `cyberSamurai`, `pharaohRa`, `sylvanQueen`), including split back/front 3D orbital passes (`cosmicSovereign` planets, `voidSingularity` accretion disk).

- [ ] **Step 1: Add failing Task 4 test to `tests/skins.test.js`**

- `test_tier_7_supreme_all_11_sculpted_without_flat_rects`: loops all 11 Tier-7 IDs at `scale=1` and `scale=1.45`; asserts `bezierOrQuadOps >= 16`, `gradientCount >= 2`, `fillRectOps === 0` (eliminating `quantumGlitch`'s 3 `fillRect` wing bars), `saveCount === restoreCount`, and `shadowBlurSets.length === 0`.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/skins.test.js`
Expected: FAIL (`quantumGlitch` has `fillRectOps > 0`; flat ellipse torso fails `bezierOrQuadOps >= 16`).

- [ ] **Step 3: Implement all 11 Tier-7 Supreme sculpted skins in `game.js`**

- Build bespoke silhouette rendering per Spec §5.3:
  - `cosmicSovereign`: ivory-gold `sovereign` armor, 4 ringed planets split back (`sin < 0`) and front (`sin >= 0`), floating jewel crown.
  - `voidSingularity`: floating obsidian shard armor around spinning event-horizon core, split back/front tilted orange-violet accretion disk.
  - `celestialDragon`: sinuous 4-segment platinum dragon body, flowing whiskers, `cloudScroll` wings, orbiting emerald Dragon Pearl.
  - `archangelSeraph`: 3 phase-offset pairs of `seraphMulti` feathered wings, golden helm, dual radiant halo.
  - `abyssalOverlord`: cracked `magma` demon king, curved horns, blinking 3rd forehead eye, 4 lava-veined `dragonMembrane` wings.
  - `quantumGlitch`: fractured crystal core, phase-detached curved cyan/magenta `bladeArray` energy shards (zero `fillRect`), subtle RGB chromatic echo.
  - `oceanEmperor`: silver-blue scaled armor, curved 3-prong trident crown, veined twin fan fish tail, rolling back wave crests.
  - `frostMonarch`: translucent crystalline cloak, 4 angle-opening `crystalPinion` blades, 5-point diamond crown.
  - `cyberSamurai`: tiered Kabuto + Shikoro neck plates, crescent Maedate, contoured Oni chin mask, twin waving silk scarves.
  - `pharaohRa`: contoured Nemes gold/lapis headdress, Uraeus cobra crest, 5-feather falcon wing, 3 sun-ray tail plumes.
  - `sylvanQueen`: 2-tier veined translucent `butterflyGossamer` wings, blooming 3-flower crown, 2 fairy-dust vine ribbons.
- Align `getBirdRibbonStyle` and `triggerSkinFlapSkill` tints/modes with each Tier-7 palette.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/skins.test.js tests/maps.test.js tests/vfx.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/skins.test.js
git commit -m "feat(skins): overhaul all 11 Tier 7 Supreme skins with sculpted silhouettes and 3D orbitals"
```

---

### Task 5: Tier 8 Eternal (7 Skins) Multi-Layer Animated Masterpieces

**Files:**
- Modify: `game.js` (`drawBirdAt` Tier 8 section, `triggerSkinFlapSkill`, `emitSkinTrailParticle`, `getBirdRibbonStyle`)
- Test: `tests/skins.test.js`

**Interfaces:**
- Consumes: Task 1 primitives.
- Produces: Multi-layer animated silhouettes for `chronosEternal`, `genesisPrimordial`, `stormLeviathan`, `eclipseReaper`, `astralMecha`, `sacredQilin`, `celestialMaestro`.

- [ ] **Step 1: Add failing Task 5 test to `tests/skins.test.js`**

- `test_tier_8_eternal_all_7_multi_layer_no_flat_boxes`: loops all 7 Tier-8 IDs at `scale=1` and `scale=1.45`; asserts `bezierOrQuadOps >= 18`, `gradientCount >= 2`, `fillRectOps === 0`, `saveCount === restoreCount`, and `shadowBlurSets.length === 0`.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/skins.test.js`
Expected: FAIL (flat ellipses/polygons fail curve & gradient depth thresholds).

- [ ] **Step 3: Implement all 7 Tier-8 Eternal skins in `game.js`**

- Follow Spec §5.4 cleanly:
  - `chronosEternal`: winged chronos helm, live rotating clockwork chest dial, counter-rotating dual astrolabe rings, 3 peacock hourglass plumes.
  - `genesisPrimordial`: sculpted Yin–Yang cosmic torso with pulsing Genesis Gem, asymmetric Heaven-angel / Demon-dragon wings, twin Dragon–Phoenix horns.
  - `stormLeviathan`: sinuous thunder-dragon torso with dorsal gold spines, branching lightning antlers, 2 orbiting crackling storm orbs.
  - `eclipseReaper`: deep hooded `wraith`, ice-cyan crescent eye, tattered dual-layer cloak, swinging Soul Scythe synced to `flapPulse`.
  - `astralMecha`: beveled Gundam-inspired helm + sharp V-Fin, sculpted polygon shield chest core, 4 V-formation `mechaJetwing` plasma wings flaring on flap (zero `fillRect`).
  - `sacredQilin`: curved crystal horn with halo ring, 4-layer phase-lagged rainbow flame mane, jade-gold scales, floating auspicious clouds.
  - `celestialMaestro`: star-studded midnight tailcoat, top hat with golden star ribbon, curved sculpted piano-key wing plumes, 3 sine-wave staff ribbons + path-drawn notes.
- Sync `getBirdRibbonStyle` and `triggerSkinFlapSkill` for Tier 8.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/skins.test.js tests/vfx.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/skins.test.js
git commit -m "feat(skins): overhaul all 7 Tier 8 Eternal skins with multi-layer sculpted animations"
```

---

### Task 6: Tier 9 Dual-Form & Achievement (10 Skins / 22 Forms) + Upgraded Back Motifs & Showcase

**Files:**
- Modify: `game.js` (`drawImmortalPhoenix`, `drawSymbioteWeaver`, `drawBladeSovereign`, `drawPixelOverlord`, `drawCyberPrime`, `drawKitsuneSpirit`, `drawCelestialFallen`, `drawTwinDragon`, `drawShinobiShogun`, `drawAnubisHorus`, `drawSkinBackMotif`, `drawShowcaseCard`, `drawBird`)
- Test: `tests/skins.test.js`

**Interfaces:**
- Consumes: Task 1 primitives (`computeBirdRigPose`, `applySkinMaterial`, `drawPainterlyPath`, `drawExpressiveBeakAndEye`, `drawFlowingAppendage`).
- Produces:
  - In-place painterly & rig upgrades to all 9 bespoke Tier-9 functions (preserving custom multi-segment silhouettes & transform mechanics).
  - Upgraded `drawPixelOverlord`: fine `16×12` grid (`u = 2.1`), 3-frame articulated flap, specular shading, dithered palettes, 5-bar equalizer (`neon`), smooth RGB voxel drift (`glitch`), colored outlines (no dead black on `8bit`).
  - `drawSkinBackMotif(skinId = equippedSkin, bScale = 1, centerX = bird.x - 4, centerY = bird.y)` with `if (bScale < 0.78) return;` LOD guard, painterly polish (no `fillRect` on Ofuda talismans), and called inside `drawShowcaseCard` at `(W / 2 + 8, 285)` with scale `1.45`.

- [ ] **Step 1: Add failing Task 6 tests to `tests/skins.test.js`**

- `test_tier_9_nine_bespoke_forms_upgraded_no_boxy_rects`: loops all 9 non-pixel Tier-9 skins across all 18 forms, calls `drawBirdAt(150, 260, 1, 0, id)`, asserts `bezierOrQuadOps >= 10`, `gradientCount >= 2`, `fillRectOps === 0` (confirming boxy `fillRect` removal in `cyberPrime`, `bladeSovereign`, `shinobiShogun`), `saveCount === restoreCount`, and `shadowBlurSets.length === 0`.
- `test_pixelOverlord_fine_16x12_grid_all_4_eras`: loops `["8bit", "16bit", "neon", "glitch"]`, asserts `fillRectOps >= 24` (rich multi-shaded `16×12` grid, not sparse `10×8` blocks) and clean `save/restore`.
- `test_back_motif_lod_and_showcase_wiring`: asserts `drawSkinBackMotif("kitsuneSpirit", 0.68, 100, 100)` draws `0` path ops (shop LOD skip), `drawSkinBackMotif("kitsuneSpirit", 1.0, 100, 100)` draws `>= 8` path ops with `fillRectOps === 0`, and `drawShowcaseCard("cyberPrime", false)` invokes the back motif cleanly.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/skins.test.js`
Expected: FAIL (`cyberPrime`, `bladeSovereign`, `shinobiShogun` emit `fillRect`; `kitsuneSpirit` Ofuda uses `fillRect`; `drawSkinBackMotif` lacks LOD guard).

- [ ] **Step 3: Upgrade all 10 Tier-9 skins, `drawSkinBackMotif`, and `drawShowcaseCard` in `game.js`**

- Wire `computeBirdRigPose` (breathing, squash/stretch, blink/pupil, velocity lag) + `applySkinMaterial` + painterly rim/ink outlines into all 9 bespoke functions **in place** without deleting existing custom tails/tentacles/swords/wings.
- Remove every `fillRect` in `drawCyberPrime` (exhausts, windshield, grille, shoulder slits, visor, face mask, fusion cannon, energon blade core), `drawBladeSovereign` (sword hilt & runes), and `drawShinobiShogun` (twin katanas, headband, mask). Replace `drawSymbioteWeaver` Spider's flat overlapping ellipses with a sculpted contoured torso + wrapped web lines.
- Upgrade `drawPixelOverlord` to `16×12` (`u = 2.1`), 3-frame flap (`Math.floor(worldTime * 0.22) % 3`), dither highlights, LCD scanline hint (`8bit`), 3-segment waving headband (`16bit`), 5-bar equalizer (`neon`), smooth sinusoidal RGB split + floating voxel shards (`glitch`).
- Upgrade `drawSkinBackMotif(skinId = equippedSkin, bScale = 1, centerX = bird.x - 4, centerY = bird.y)` with `if (bScale < 0.78) return;`, replace `kitsuneSpirit` `fillRect` Ofuda charms with tapered Bezier talisman paths, and call `drawSkinBackMotif(id, 1.45, W / 2 + 8, 285)` inside `drawShowcaseCard` right before `drawBirdAt(...)`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/skins.test.js tests/dualforms.test.js tests/vfx.test.js tests/features.test.js tests/divebounce.test.js`
Expected: PASS (all 12 signature VFX + unique weapon style contracts + cannon guard intact).

- [ ] **Step 5: Commit**

```bash
git add game.js tests/skins.test.js
git commit -m "feat(skins): upgrade all 10 Tier 9 dual-form skins, 16x12 pixelOverlord, and LOD back motifs"
```

---

### Task 7: Boss Raid Projectiles, Styled Trails, Muzzle Flashes & All 12 Missing Hit Impacts

**Files:**
- Modify: `game.js` (`spawnPlayerAttack`, `drawPlayerProjectiles`, `spawnHitImpact`)
- Test: `tests/skins.test.js`

**Interfaces:**
- Consumes: `skins`, `skinForms`, `drawPainterlyPath`, `drawGlowSprite`, `drawSmokeSprite`, `triggerPostFxPulse`, `makeParticles`.
- Produces:
  - Skin-matched muzzle flashes (`spark`/`feather`/`bubble`/`snowflake`/`leaf`/`bolt`/`pixel` by skin effect) inside `spawnPlayerAttack`.
  - Family-styled Pass-1 trails (`silk`/`ink`/`beam`/`pixel`) inside `drawPlayerProjectiles`.
  - Sculpted non-`fillRect`, non-font-glyph projectile bodies (fixing `photonBeam`, `divineSword`, `mechaMissile`, `quantumCube`, `soundWave` glyph `"𝄞"`/`"♪"`).
  - Explicit `spawnHitImpact` branches for all 12 previously missing skins (`ghostFlame`, `neonLaser`, `galaxyStar`, `rainbowOrb`, `royalSpear`, `shadowDragon`/`heavyShadowDragon`, `nebulaComet`, `mechaMissile`, `cosmicPlanet`, `celestialPearl`, `seraphSpear`, `abyssalOrb`), with zero unintended fallthroughs.

- [ ] **Step 1: Add failing Task 7 test to `tests/skins.test.js`**

- `test_all_44_skins_have_explicit_hit_impacts_and_sculpted_weapons`: iterates all 44 skins (56 forms) in `bossRaid` mode, spawns both normal and heavy projectiles, calls `drawPlayerProjectiles()` and `spawnHitImpact(proj, boss)`. Asserts:
  - For every non-`pixelOverlord` projectile body (`photonBeam`, `divineSword`, `mechaMissile`, `quantumCube`, `soundWave` specifically asserted), `fillRectOps === 0` and `fillTextCalls === 0` (no font glyphs as bullet bodies).
  - For all 12 formerly missing skins (`phantom`, `cyberpunk`, `galaxy`, `rainbow`, `royal`, `shadowDragon`, `nebulaPhoenix`, `mechaTitan`, `cosmicSovereign`, `celestialDragon`, `archangelSeraph`, `abyssalOverlord`), `spawnHitImpact` emits skin-specific particle kinds (e.g., `wisp` for `phantom`, `bolt`/pixel for `cyberpunk`, `feather` for `archangelSeraph`, `lava`/`ember` for `abyssalOverlord`, `bubble`/ring or distinct colors — NOT just generic `10 star + 8 spark`).
  - Existing balance contracts unchanged (`round 1 normal dmg === 10`).

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/skins.test.js`
Expected: FAIL (`photonBeam`/`mechaMissile`/`quantumCube` use `fillRect`; `soundWave` calls `fillText("𝄞")`; 12 skins hit generic `else` in `spawnHitImpact`).

- [ ] **Step 3: Implement sculpted projectiles, styled trails, muzzle flashes & 12 hit impacts in `game.js`**

- In `spawnPlayerAttack`: keep all damage, speed, size, companion salvo, and `style` strings **100% identical**; upgrade muzzle flash particle `kind` to match skin theme (keep total muzzle burst concise).
- In `drawPlayerProjectiles`:
  - Pass 1 trail: keep 3-layer ink/color/core contrast, adding `pixel` stepped trail for `pixel*`, wavy offset for `silk`/`wave` styles, and tapered beam feel for laser/cannon styles.
  - Pass 2 bodies: replace `fillRect` in `photonbeam`, `divineSword` (hilt & rune inlays), `mechaMissile` (tapered aerodynamic fuselage + curved fins + multi-stop flame), and `quantumCube` (tilted 3D isometric facet cube with RGB offset). Replace `fillText("𝄞")`/`fillText("♪")` in `soundWave` with crisp path-drawn Bezier treble clef and musical note shapes. Polish remaining Tier 0–8 projectile shading with highlight rims and crisp dark ink backing where helpful on light maps.
- In `spawnHitImpact`: add explicit tailored handlers for all 12 missing skins (13 style strings): `ghostflame`, `neonlaser`, `galaxystar`, `rainboworb`, `royalspear`, `shadowdragon` (incl. `heavyshadowdragon`), `nebulacomet`, `mechamissile`, `cosmicplanet`, `celestialpearl`, `seraphspear`, `abyssalorb`, keeping each newly added burst `<= 18` particles (excluding `shockwave`).

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/skins.test.js tests/bossraid.test.js tests/dualforms.test.js tests/vfx.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/skins.test.js
git commit -m "feat(bossRaid): sculpt all skin projectiles, sync muzzle flashes, and add 12 missing hit impacts"
```

---

### Task 8: Skin-Synced Death Effects, 16 Sculpted Death Props & Silhouette Vaporize/GlitchClone

**Files:**
- Modify: `game.js` (`drawParticles` `prop` & `glitchClone` branches, `spawnSkinDeathEffect`, `deathBird` vaporize draw block near line 26464)
- Test: `tests/skins.test.js`

**Interfaces:**
- Consumes: `getSkinAfterimageSprite`, `getSkinArchetype`, `emitDeathBurst`, `drawGlowSprite`, `drawSmokeSprite`.
- Produces:
  - 16 sculpted painterly `prop` renderers inside `drawParticles`: upgraded 6 (`crown`, `scythe`, `sword`, `clockHand`, `trident`, `butterfly`) + 10 new (`horn`, `featherPlume`, `visorShard`, `dragonPearl`, `haloRing`, `oniMask`, `kitsuneBell`, `ankhCharm`, `shuriken`, `musicNote`).
  - Silhouette-accurate `glitchClone` (cached sprite RGB split + scanline tear, zero `ellipse(18, 14)` / plain white box) and silhouette-accurate `deathBird` `vaporize` flash.
  - Upgraded `spawnSkinDeathEffect` across all 44 skins (56 forms) wiring the 10 new props into matching skins — notably upgrading the 5 newer Tier-9 dual skins (`kitsuneSpirit`, `celestialFallen`, `twinDragon`, `shinobiShogun`, `anubisHorus`) + `cyberPrime` with form-synced props and signature bursts while preserving `cause` physics and `phantom`'s no-white-shockwave rule.

- [ ] **Step 1: Add failing Task 8 tests to `tests/skins.test.js`**

- `test_all_16_death_props_render_sculpted_no_rect_boxes`: renders all 16 `prop` `subKind` values through `drawParticles()`, asserting `pathOps >= 3`, `fillRectOps === 0`, and `saveCount === restoreCount` for each.
- `test_death_effects_all_44_skins_and_phantom_rule`: triggers `spawnSkinDeathEffect(id, cause)` for all 44 skins (56 forms) across `"impact"`, `"bossLaser"`, `"bossBullet"`; asserts `particles.length >= 6`, `phantom` + `"impact"` produces zero `#ffffff` `shockwave`, `bossLaser` always includes `vaporStreak`, and the 5 newer Tier-9 dual skins + `cyberPrime` each spawn at least one sculpted `prop` matching their active form.
- `test_glitchClone_uses_skin_silhouette_not_plain_ellipse`: renders a `glitchClone` particle with `skinId: "cyberpunk"` and `skinId: "quantumGlitch"`, asserting `saveCount === restoreCount` and non-zero path/sprite ops without throwing in VM mock.

- [ ] **Step 2: Run test to verify failure**

Run: `node --test tests/skins.test.js`
Expected: FAIL (10 new props fall through silently; `crown`/`sword`/`butterfly` use `fillRect`; newer Tier-9 dual skins spawn no props on death).

- [ ] **Step 3: Implement 16 sculpted props, silhouette `glitchClone`/`vaporize` & upgraded `spawnSkinDeathEffect` in `game.js`**

- Upgrade the 6 existing `prop` renderers (`crown`, `scythe`, `sword`, `clockHand`, `trident`, `butterfly`) with curved Bezier painterly contours, rim highlights, and zero `fillRect`.
- Add the 10 new sculpted `prop` renderers (`horn`, `featherPlume`, `visorShard`, `dragonPearl`, `haloRing`, `oniMask`, `kitsuneBell`, `ankhCharm`, `shuriken`, `musicNote`).
- Upgrade `glitchClone` to accept `particle.skinId` / `particle.formKey` and draw via `getSkinAfterimageSprite` (with archetype silhouette fallback) offset in cyan & magenta plus crisp tapered tear streaks. Update `deathBird` `vaporize` overlay (~line 26464) to flash using the active skin's silhouette sprite/fallback rather than a hardcoded white `ellipse(22, 16)`.
- Update `spawnSkinDeathEffect` to pass `skinId` + `formKey` to `glitchClone`, attach matching sculpted props across Tier 0–9 (keeping `phantom` free of white `impact` shockwaves, preserving `bossLaser` `vaporStreak` & `bossBullet` directional cone, and never trimming existing Tier-9 signature bursts).

- [ ] **Step 4: Run full syntax & all 11 test suites**

Run:
```bash
node --check roguelike-core.js && node --check game.js && node --check sw.js
node --test tests/roguelike.test.js tests/tapglide.test.js tests/pwa.test.js tests/dualforms.test.js tests/vfx.test.js tests/bossraid.test.js tests/divebounce.test.js tests/features.test.js tests/maps.test.js tests/navigation.test.js tests/skins.test.js
```
Expected: exit code `0`, all tests PASS.

- [ ] **Step 5: Commit & Push**

```bash
git add game.js tests/skins.test.js
git commit -m "feat(skins): add 16 sculpted death props, silhouette vaporize/glitchClone, and synced death VFX"
git push origin main
```

---

## Self-Review Checklist

1. **Spec coverage:** Every spec section maps to a task — §4.1 rig (`Task 1`), §4.2 7 materials (`Task 1`), §4.3 4-pass painterly (`Task 1`), §4.4 8 archetypes + 10 wings + beak/eye + appendage (`Task 1`), §4.5 silhouette afterimages (`Task 1`), §4.6 `16×12` `pixelOverlord` (`Task 6`), §5.1 Tier 0–5 (`Task 2`), §5.2 Tier 6 (`Task 3`), §5.3 Tier 7 (`Task 4`), §5.4 Tier 8 (`Task 5`), §5.5 Tier 9 (`Task 6`), §6 Boss Raid weapons/trails/muzzle/12 missing impacts (`Task 7`), §7 death VFX/16 props/glitchClone/vaporize (`Task 8`), §8 `drawSkinBackMotif` + showcase (`Task 6`).
2. **Step granularity:** Every task has 5 explicit TDD steps (`Write failing test` → `Run fail` → `Implement` → `Run pass` → `Commit`) with exact function names, signatures, pinned values, and commands. No vague TBDs and no full-file code transcripts.
3. **Type & signature consistency:** `computeBirdRigPose`, `applySkinMaterial`, `getSkinMaterialTile`, `getSkinAfterimageSprite`, `getSkinArchetype`, `SKIN_AFTERIMAGE_CACHE`, `SKIN_MATERIAL_CACHE`, `SKIN_VISUAL_META`, and `drawSkinBackMotif(skinId, bScale, centerX, centerY)` match identically across Tasks 1–8.
4. **Review Focus pinned:** All 5 Review Focus items have explicit test names in Tasks 1, 2, 3, 6, and 7.
5. **Proportion:** Concise actionable blueprint focused strictly on interfaces, contracts, pinned thresholds, and test assertions rather than copying implementation code.
