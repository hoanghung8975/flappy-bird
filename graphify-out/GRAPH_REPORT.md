# Graph Report - flappy-bird  (2026-12-16)

## Corpus Check
- 19 files · ~127,676 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 386 nodes · 843 edges · 29 communities (23 shown, 6 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 104 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `456c1b30`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- game.js
- update
- draw
- divebounce.test.js
- roundedRect
- dualforms.test.js
- loadBestScore
- handlePointer
- spawnSkinDeathEffect
- _h
- startPortal
- Flappy Bird HTML Page
- Task 2: Wire `RogueCore` into `index.html` and `game.js`
- navigation.test.js
- manifest.json
- AGENTS.md
- updatePortalPhase
- sw.js
- tapglide.test.js
- pwa.test.js
- ref_node_fs
- bossraid.test.js
- features.test.js
- maps.test.js
- handlePointer
- drawGlowSprite
- vfx.test.js
- drawBird
- drawParticles

## God Nodes (most connected - your core abstractions)
1. `draw()` - 52 edges
2. `update()` - 38 edges
3. `handlePointer()` - 26 edges
4. `roundedRect()` - 26 edges
5. `Task 2: Wire `RogueCore` into `index.html` and `game.js`` - 25 edges
6. `makeParticles()` - 17 edges
7. `drawGlowSprite()` - 16 edges
8. `drawBirdAt()` - 16 edges
9. `drawHUD()` - 15 edges
10. `File Structure` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Task 3: Công bằng hitbox, thưởng Hoàn Hảo Hầm & khử trùng lặp `syncHighScores`` --references--> `syncHighScores()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-tapglide-optimization.md → game.js
- `Global Constraints` --references--> `handlePointer()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-ux-viewport-pacing.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `getRogueLv()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `getUsedRogueSlots()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `getRogueFloorTarget()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js

## Import Cycles
- None detected.

## Communities (29 total, 6 thin omitted)

### Community 0 - "game.js"
Cohesion: 0.03
Nodes (71): activePointers, afterimages, allTimeBest, ambientParticles, bestScore, bird, birdRibbonTrail, BOSS_TYPES (+63 more)

### Community 1 - "update"
Cohesion: 0.11
Nodes (42): applyRogueSurvival(), buyDiveUpgrade(), checkAchievementUnlocks(), clampBirdToPlayArea(), collectCoin(), createMeteor(), currentPipeSpeed(), devKillCurrentBoss() (+34 more)

### Community 2 - "draw"
Cohesion: 0.07
Nodes (35): Task 3: Isolate Map Mechanics to Classic Mode Only, Global Constraints, Tap-Glide (Vượt Hầm) Optimization Implementation Plan, addPipe(), draw(), drawBackground(), drawBlackoutOverlay(), drawBonusTint() (+27 more)

### Community 3 - "divebounce.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 4 - "roundedRect"
Cohesion: 0.17
Nodes (25): Task 4: Fix Roguelike HUD Contrast, Input Guards, Pause Layout & Dead Code Cleanup, Task 3: Xem mô tả thẻ Combo Thần Thoại khi Draft (Hover PC + Nút bên cạnh Mobile), canFuseImmediately(), drawBossHUD(), drawExitConfirmOverlay(), drawGameOver(), drawHUD(), drawHudButton() (+17 more)

### Community 5 - "dualforms.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, NEW_DUAL_SKINS, path, ROOT_DIR, test, vm

### Community 6 - "loadBestScore"
Cohesion: 0.22
Nodes (9): bestScoreKey(), cycleMap(), loadBestScore(), readNumber(), saveSelectedMap(), saveSelectedMode(), selectLevel(), selectMap() (+1 more)

### Community 7 - "handlePointer"
Cohesion: 0.12
Nodes (22): Global Constraints, Review Focus, Roguelike Fusion Preview, PC Viewport & First-Pipe Pacing Implementation Plan, Task 1: Phóng to khung chơi trên PC vừa màn hình & giữ độ nét, Task 2: Rút ngắn khoảng cách đến ống đầu tiên khi bắt đầu chơi, Review Focus, Task 1: Vật lý lướt, tách tăng tốc theo `tunnelsCleared` & vá lỗi kẹt input, Task 2: Sinh hầm công bằng, `seedInitialTunnels()` & cân bằng luồng gió (+14 more)

### Community 12 - "Task 2: Wire `RogueCore` into `index.html` and `game.js`"
Cohesion: 0.28
Nodes (18): File Structure, Global Constraints, Review Focus, Streamline Roguelike Mode & Fix Map/UI Conflicts Implementation Plan, Task 1: Create `roguelike-core.js` and Unit Test Suite, Task 2: Wire `RogueCore` into `index.html` and `game.js`, applyCardPick(), canFuseImmediately() (+10 more)

### Community 13 - "navigation.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 14 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, description, display, icons, name, orientation, scope, short_name (+2 more)

### Community 16 - "updatePortalPhase"
Cohesion: 0.40
Nodes (5): buildBonusFormation(), drawPortalWall(), getPortalX(), pushFormationCoins(), updatePortalPhase()

### Community 18 - "tapglide.test.js"
Cohesion: 0.22
Nodes (5): assert, fs, GAME_JS_PATH, path, test

### Community 19 - "pwa.test.js"
Cohesion: 0.25
Nodes (5): assert, fs, path, ROOT_DIR, test

### Community 20 - "ref_node_fs"
Cohesion: 0.47
Nodes (3): assert, createGameSandbox(), test

### Community 21 - "bossraid.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 22 - "features.test.js"
Cohesion: 0.25
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 23 - "maps.test.js"
Cohesion: 0.25
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 24 - "handlePointer"
Cohesion: 0.15
Nodes (18): armBackTrap(), currentPhysics(), drawDiveBounce(), drawShop(), flap(), getDiveUpgradeButtonRects(), getModeButtonRects(), getRegularShopPages() (+10 more)

### Community 25 - "drawGlowSprite"
Cohesion: 0.13
Nodes (18): drawAnubisHorus(), drawBirdAt(), drawBladeSovereign(), drawCelestialFallen(), drawCyberPrime(), drawGlowSprite(), drawImmortalPhoenix(), drawKitsuneSpirit() (+10 more)

### Community 26 - "vfx.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, path, ROOT_DIR, SIGNATURE_CASES, test, vm

### Community 27 - "drawBird"
Cohesion: 0.33
Nodes (6): drawAfterimages(), drawBird(), drawBirdRibbonTrail(), drawEnergyShuriken(), drawSkinBackMotif(), getBirdRibbonStyle()

### Community 28 - "drawParticles"
Cohesion: 0.67
Nodes (3): drawParticles(), drawSmokeSprite(), getSmokeSprite()

## Knowledge Gaps
- **2 isolated node(s):** `Flappy Bird HTML Page`, `Game Canvas (#game)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 163 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Task 2: Wire `RogueCore` into `index.html` and `game.js`` connect `Task 2: Wire `RogueCore` into `index.html` and `game.js`` to `update`, `draw`, `roundedRect`, `handlePointer`, `handlePointer`, `drawBird`?**
  _High betweenness centrality (0.305) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `draw()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`draw()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Flappy Bird HTML Page`, `Game Canvas (#game)` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `game.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02702702702702703 - nodes in this community are weakly interconnected._
- **Why does `draw()` connect `draw` to `game.js`, `roundedRect`, `handlePointer`, `Task 2: Wire `RogueCore` into `index.html` and `game.js``, `updatePortalPhase`, `handlePointer`, `drawGlowSprite`, `drawBird`, `drawParticles`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `update()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`update()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `update` be split into smaller, more focused modules?**
  _Cohesion score 0.1091753774680604 - nodes in this community are weakly interconnected._