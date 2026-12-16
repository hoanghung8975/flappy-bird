# Graph Report - flappy-bird  (2026-12-16)

## Corpus Check
- 16 files · ~107,628 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 329 nodes · 731 edges · 24 communities (18 shown, 6 thin omitted)
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 104 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3eb44992`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- game.js
- update
- draw
- Review Focus
- roundedRect
- drawBirdAt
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

## God Nodes (most connected - your core abstractions)
1. `draw()` - 48 edges
2. `update()` - 37 edges
3. `Task 2: Wire `RogueCore` into `index.html` and `game.js`` - 25 edges
4. `roundedRect()` - 23 edges
5. `handlePointer()` - 22 edges
6. `drawHUD()` - 15 edges
7. `File Structure` - 15 edges
8. `Task 3: Isolate Map Mechanics to Classic Mode Only` - 15 edges
9. `makeParticles()` - 14 edges
10. `startGame()` - 13 edges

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

## Communities (24 total, 6 thin omitted)

### Community 0 - "game.js"
Cohesion: 0.03
Nodes (63): activePointers, afterimages, allTimeBest, ambientParticles, bestScore, bird, BOSS_TYPES, bossProjectiles (+55 more)

### Community 1 - "update"
Cohesion: 0.12
Nodes (37): addPipe(), applyRogueSurvival(), checkAchievementUnlocks(), clampBirdToPlayArea(), collectCoin(), createMeteor(), currentPipeSpeed(), devKillCurrentBoss() (+29 more)

### Community 2 - "draw"
Cohesion: 0.09
Nodes (34): Task 3: Isolate Map Mechanics to Classic Mode Only, draw(), drawAfterimages(), drawBackground(), drawBird(), drawBlackoutOverlay(), drawBonusTint(), drawBoss() (+26 more)

### Community 3 - "Review Focus"
Cohesion: 0.18
Nodes (11): Global Constraints, Review Focus, Tap-Glide (Vượt Hầm) Optimization Implementation Plan, Task 1: Vật lý lướt, tách tăng tốc theo `tunnelsCleared` & vá lỗi kẹt input, Task 2: Sinh hầm công bằng, `seedInitialTunnels()` & cân bằng luồng gió, Task 3: Công bằng hitbox, thưởng Hoàn Hảo Hầm & khử trùng lặp `syncHighScores`, Task 4: Đồ họa hành lang hầm, nhãn gió, HUD & Briefing, drawGusts() (+3 more)

### Community 4 - "roundedRect"
Cohesion: 0.15
Nodes (27): Task 4: Fix Roguelike HUD Contrast, Input Guards, Pause Layout & Dead Code Cleanup, Task 3: Xem mô tả thẻ Combo Thần Thoại khi Draft (Hover PC + Nút bên cạnh Mobile), canFuseImmediately(), drawBonusUI(), drawBossHUD(), drawExitConfirmOverlay(), drawGameOver(), drawHUD() (+19 more)

### Community 5 - "drawBirdAt"
Cohesion: 0.22
Nodes (9): drawBirdAt(), drawBladeSovereign(), drawCyberPrime(), drawImmortalPhoenix(), drawPhoenixShowcaseCard(), drawPixelOverlord(), drawShopCard(), drawShowcaseCard() (+1 more)

### Community 6 - "loadBestScore"
Cohesion: 0.22
Nodes (9): bestScoreKey(), cycleMap(), loadBestScore(), readNumber(), saveSelectedMap(), saveSelectedMode(), selectLevel(), selectMap() (+1 more)

### Community 7 - "handlePointer"
Cohesion: 0.11
Nodes (28): Global Constraints, Review Focus, Roguelike Fusion Preview, PC Viewport & First-Pipe Pacing Implementation Plan, Task 1: Phóng to khung chơi trên PC vừa màn hình & giữ độ nét, Task 2: Rút ngắn khoảng cách đến ống đầu tiên khi bắt đầu chơi, armBackTrap(), currentPhysics(), drawShop() (+20 more)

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
Cohesion: 0.32
Nodes (3): assert, createGameSandbox(), test

### Community 21 - "bossraid.test.js"
Cohesion: 0.25
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 22 - "features.test.js"
Cohesion: 0.25
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 23 - "maps.test.js"
Cohesion: 0.25
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

## Knowledge Gaps
- **2 isolated node(s):** `Flappy Bird HTML Page`, `Game Canvas (#game)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 132 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Task 2: Wire `RogueCore` into `index.html` and `game.js`` connect `Task 2: Wire `RogueCore` into `index.html` and `game.js`` to `update`, `draw`, `roundedRect`, `handlePointer`?**
  _High betweenness centrality (0.273) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `draw()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`draw()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Flappy Bird HTML Page`, `Game Canvas (#game)` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `game.js` be split into smaller, more focused modules?**
  _Cohesion score 0.030303030303030304 - nodes in this community are weakly interconnected._
- **Why does `draw()` connect `draw` to `game.js`, `Review Focus`, `roundedRect`, `drawBirdAt`, `handlePointer`, `Task 2: Wire `RogueCore` into `index.html` and `game.js``, `updatePortalPhase`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `update()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`update()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `update` be split into smaller, more focused modules?**
  _Cohesion score 0.12312312312312312 - nodes in this community are weakly interconnected._