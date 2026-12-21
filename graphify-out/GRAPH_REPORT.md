# Graph Report - flappy-bird  (2026-12-21)

## Corpus Check
- 19 files · ~130,606 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 413 nodes · 928 edges · 30 communities (21 shown, 9 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 104 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `70988a31`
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
- drawPortalWall
- roundedRect
- vfx.test.js
- drawBirdRibbonTrail
- drawParticles
- drawDiveUpgradeModal

## God Nodes (most connected - your core abstractions)
1. `draw()` - 57 edges
2. `update()` - 39 edges
3. `roundedRect()` - 34 edges
4. `handlePointer()` - 32 edges
5. `Task 2: Wire `RogueCore` into `index.html` and `game.js`` - 25 edges
6. `drawGlowSprite()` - 21 edges
7. `makeParticles()` - 17 edges
8. `drawBirdAt()` - 17 edges
9. `startGame()` - 16 edges
10. `drawHUD()` - 16 edges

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

## Communities (30 total, 9 thin omitted)

### Community 0 - "game.js"
Cohesion: 0.03
Nodes (75): activePointers, afterimages, allTimeBest, ambientParticles, bestScore, bird, birdRibbonTrail, BOSS_TYPES (+67 more)

### Community 1 - "update"
Cohesion: 0.12
Nodes (41): addPipe(), applyRogueSurvival(), buyDiveUpgrade(), checkAchievementUnlocks(), clampBirdToPlayArea(), collectCoin(), createMeteor(), devKillCurrentBoss() (+33 more)

### Community 2 - "draw"
Cohesion: 0.06
Nodes (41): Task 3: Isolate Map Mechanics to Classic Mode Only, Global Constraints, Tap-Glide (Vượt Hầm) Optimization Implementation Plan, draw(), drawBackground(), drawBlackoutOverlay(), drawBonusTint(), drawBonusUI() (+33 more)

### Community 3 - "divebounce.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 4 - "drawHUD"
Cohesion: 0.14
Nodes (24): Task 4: Fix Roguelike HUD Contrast, Input Guards, Pause Layout & Dead Code Cleanup, Task 3: Xem mô tả thẻ Combo Thần Thoại khi Draft (Hover PC + Nút bên cạnh Mobile), canFuseImmediately(), currentPipeSpeed(), drawBossHUD(), drawDiveBounceHUD(), drawGameOver(), drawHUD() (+16 more)

### Community 5 - "dualforms.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, NEW_DUAL_SKINS, path, ROOT_DIR, test, vm

### Community 6 - "loadBestScore"
Cohesion: 0.20
Nodes (10): bestScoreKey(), cycleMap(), loadBestScore(), readNumber(), saveSelectedMap(), saveSelectedMode(), selectLevel(), selectMap() (+2 more)

### Community 7 - "handlePointer"
Cohesion: 0.07
Nodes (43): Global Constraints, Review Focus, Roguelike Fusion Preview, PC Viewport & First-Pipe Pacing Implementation Plan, Task 1: Phóng to khung chơi trên PC vừa màn hình & giữ độ nét, Task 2: Rút ngắn khoảng cách đến ống đầu tiên khi bắt đầu chơi, Review Focus, Task 1: Vật lý lướt, tách tăng tốc theo `tunnelsCleared` & vá lỗi kẹt input, Task 2: Sinh hầm công bằng, `seedInitialTunnels()` & cân bằng luồng gió (+35 more)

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
Cohesion: 0.25
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 25 - "roundedRect"
Cohesion: 0.10
Nodes (35): drawAfterimages(), drawAnubisHorus(), drawBird(), drawBirdAt(), drawBladeSovereign(), drawCelestialFallen(), drawCyberPrime(), drawDiveBounce() (+27 more)

### Community 26 - "vfx.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, path, ROOT_DIR, SIGNATURE_CASES, test, vm

### Community 28 - "drawParticles"
Cohesion: 0.67
Nodes (3): drawParticles(), drawSmokeSprite(), getSmokeSprite()

### Community 30 - "drawDiveUpgradeModal"
Cohesion: 0.67
Nodes (3): drawDiveUpgradeModal(), getDiveUpgradeButtonRects(), getDiveUpgradeModalRects()

## Knowledge Gaps
- **2 isolated node(s):** `Flappy Bird HTML Page`, `Game Canvas (#game)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 167 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Task 2: Wire `RogueCore` into `index.html` and `game.js`` connect `Task 2: Wire `RogueCore` into `index.html` and `game.js`` to `update`, `draw`, `drawHUD`, `handlePointer`, `roundedRect`?**
  _High betweenness centrality (0.293) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `draw()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`draw()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Flappy Bird HTML Page`, `Game Canvas (#game)` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `game.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02564102564102564 - nodes in this community are weakly interconnected._
- **Why does `draw()` connect `draw` to `game.js`, `drawHUD`, `handlePointer`, `Task 2: Wire `RogueCore` into `index.html` and `game.js``, `drawPortalWall`, `roundedRect`, `drawParticles`, `drawDiveUpgradeModal`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `update()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`update()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `update` be split into smaller, more focused modules?**
  _Cohesion score 0.11585365853658537 - nodes in this community are weakly interconnected._