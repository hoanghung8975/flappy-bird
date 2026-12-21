# Graph Report - flappy-bird  (2026-12-21)

## Corpus Check
- 20 files · ~139,080 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 441 nodes · 1010 edges · 31 communities (23 shown, 8 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 108 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a3293c1b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- game.js
- update
- draw
- divebounce.test.js
- drawHUD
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
- buildBonusFormation
- sw.js
- tapglide.test.js
- pwa.test.js
- ref_node_fs
- bossraid.test.js
- features.test.js
- maps.test.js
- drawRogueDraft
- drawBirdAt
- vfx.test.js
- drawBirdRibbonTrail
- drawParticles
- Thiết Kế: Đại Bác 9 Map Hoạt Hình, Fix Chim Chui Trong Nòng, Nén Phồng 0.12s & Object Bật Nảy
- drawDiveUpgradeModal

## God Nodes (most connected - your core abstractions)
1. `draw()` - 57 edges
2. `update()` - 39 edges
3. `roundedRect()` - 35 edges
4. `handlePointer()` - 32 edges
5. `drawGlowSprite()` - 31 edges
6. `Task 2: Wire `RogueCore` into `index.html` and `game.js`` - 25 edges
7. `getMapLighting()` - 23 edges
8. `makeParticles()` - 18 edges
9. `drawBirdAt()` - 17 edges
10. `startGame()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Task 3: Công bằng hitbox, thưởng Hoàn Hảo Hầm & khử trùng lặp `syncHighScores`` --references--> `syncHighScores()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-tapglide-optimization.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `getRogueLv()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `getUsedRogueSlots()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `getRogueFloorTarget()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `currentPipeSpeed()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js

## Import Cycles
- None detected.

## Communities (31 total, 8 thin omitted)

### Community 0 - "game.js"
Cohesion: 0.02
Nodes (85): activePointers, afterimages, allTimeBest, ambientParticles, bestScore, bird, birdRibbonTrail, BOSS_TYPES (+77 more)

### Community 1 - "update"
Cohesion: 0.10
Nodes (46): addPipe(), applyRogueSurvival(), buyDiveUpgrade(), checkAchievementUnlocks(), clampBirdToPlayArea(), collectCoin(), createMeteor(), devKillCurrentBoss() (+38 more)

### Community 2 - "draw"
Cohesion: 0.07
Nodes (63): Task 3: Isolate Map Mechanics to Classic Mode Only, applySurfaceGrain(), bakeSurfaceGrain(), canAffordAnyDiveUpgrade(), draw(), drawAfterimages(), drawBackground(), drawBird() (+55 more)

### Community 3 - "divebounce.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 4 - "drawHUD"
Cohesion: 0.17
Nodes (18): currentPipeSpeed(), drawBossHUD(), drawDiveBounceHUD(), drawDiveRotateOverlay(), drawGameOver(), drawHUD(), drawHudButton(), drawMenu() (+10 more)

### Community 5 - "dualforms.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, NEW_DUAL_SKINS, path, ROOT_DIR, test, vm

### Community 6 - "loadBestScore"
Cohesion: 0.20
Nodes (10): bestScoreKey(), cycleMap(), loadBestScore(), readNumber(), saveSelectedMap(), saveSelectedMode(), selectLevel(), selectMap() (+2 more)

### Community 7 - "handlePointer"
Cohesion: 0.07
Nodes (46): Task 4: Fix Roguelike HUD Contrast, Input Guards, Pause Layout & Dead Code Cleanup, Global Constraints, Review Focus, Roguelike Fusion Preview, PC Viewport & First-Pipe Pacing Implementation Plan, Task 1: Phóng to khung chơi trên PC vừa màn hình & giữ độ nét, Task 2: Rút ngắn khoảng cách đến ống đầu tiên khi bắt đầu chơi, Global Constraints, Review Focus (+38 more)

### Community 12 - "Task 2: Wire `RogueCore` into `index.html` and `game.js`"
Cohesion: 0.28
Nodes (18): File Structure, Global Constraints, Review Focus, Streamline Roguelike Mode & Fix Map/UI Conflicts Implementation Plan, Task 1: Create `roguelike-core.js` and Unit Test Suite, Task 2: Wire `RogueCore` into `index.html` and `game.js`, applyCardPick(), canFuseImmediately() (+10 more)

### Community 13 - "navigation.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 14 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, description, display, icons, name, orientation, scope, short_name (+2 more)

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
Cohesion: 0.20
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 24 - "drawRogueDraft"
Cohesion: 0.33
Nodes (9): Task 3: Xem mô tả thẻ Combo Thần Thoại khi Draft (Hover PC + Nút bên cạnh Mobile), canFuseImmediately(), drawRogueDraft(), drawRogueFusionModal(), drawRogueFusionTooltip(), getRogueDraftCardBounds(), getRogueRerollButtonBounds(), getUsedRogueSlots() (+1 more)

### Community 25 - "drawBirdAt"
Cohesion: 0.15
Nodes (13): drawAnubisHorus(), drawBirdAt(), drawBladeSovereign(), drawCelestialFallen(), drawCyberPrime(), drawImmortalPhoenix(), drawKitsuneSpirit(), drawPhoenixShowcaseCard() (+5 more)

### Community 26 - "vfx.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, path, ROOT_DIR, SIGNATURE_CASES, test, vm

### Community 28 - "drawParticles"
Cohesion: 0.67
Nodes (3): drawParticles(), drawSmokeSprite(), getSmokeSprite()

### Community 29 - "Thiết Kế: Đại Bác 9 Map Hoạt Hình, Fix Chim Chui Trong Nòng, Nén Phồng 0.12s & Object Bật Nảy"
Cohesion: 0.29
Nodes (6): 1. Mục tiêu & Ràng buộc, 2. Phương án đã cân nhắc, 3. Các thành phần chính, Thiết Kế: Đại Bác 9 Map Hoạt Hình, Fix Chim Chui Trong Nòng, Nén Phồng 0.12s & Object Bật Nảy, startDiveCannonCharge(), triggerDiveSlam()

### Community 30 - "drawDiveUpgradeModal"
Cohesion: 0.67
Nodes (3): drawDiveUpgradeModal(), getDiveUpgradeButtonRects(), getDiveUpgradeModalRects()

## Knowledge Gaps
- **2 isolated node(s):** `Flappy Bird HTML Page`, `Game Canvas (#game)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 181 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Task 2: Wire `RogueCore` into `index.html` and `game.js`` connect `Task 2: Wire `RogueCore` into `index.html` and `game.js`` to `update`, `draw`, `drawHUD`, `handlePointer`, `drawRogueDraft`?**
  _High betweenness centrality (0.283) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `draw()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`draw()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Flappy Bird HTML Page`, `Game Canvas (#game)` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `game.js` be split into smaller, more focused modules?**
  _Cohesion score 0.022727272727272728 - nodes in this community are weakly interconnected._
- **Why does `draw()` connect `draw` to `game.js`, `drawHUD`, `handlePointer`, `Task 2: Wire `RogueCore` into `index.html` and `game.js``, `drawRogueDraft`, `drawBirdAt`, `drawParticles`, `drawDiveUpgradeModal`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `update()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`update()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `update` be split into smaller, more focused modules?**
  _Cohesion score 0.10048309178743961 - nodes in this community are weakly interconnected._