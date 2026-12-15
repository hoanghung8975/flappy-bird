# Graph Report - flappy-bird  (2026-12-16)

## Corpus Check
- 13 files · ~97,377 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 295 nodes · 660 edges · 18 communities (11 shown, 7 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 104 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- game.js
- update
- draw
- startGame
- roundedRect
- drawBirdAt
- loadBestScore
- handlePointer
- spawnSkinDeathEffect
- _h
- startPortal
- Flappy Bird HTML Page
- Task 2: Wire `RogueCore` into `index.html` and `game.js`
- tapglide.test.js
- manifest.json
- AGENTS.md
- buildBonusFormation
- sw.js

## God Nodes (most connected - your core abstractions)
1. `draw()` - 45 edges
2. `update()` - 36 edges
3. `Task 2: Wire `RogueCore` into `index.html` and `game.js`` - 25 edges
4. `handlePointer()` - 22 edges
5. `roundedRect()` - 20 edges
6. `File Structure` - 15 edges
7. `Task 3: Isolate Map Mechanics to Classic Mode Only` - 15 edges
8. `makeParticles()` - 14 edges
9. `startGame()` - 13 edges
10. `drawHUD()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `getRogueLv()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `getUsedRogueSlots()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `getRogueFloorTarget()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js
- `Task 2: Wire `RogueCore` into `index.html` and `game.js`` --references--> `currentPipeSpeed()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js
- `Task 3: Isolate Map Mechanics to Classic Mode Only` --references--> `currentPipeSpeed()`  [INFERRED]
  docs/superpowers/plans/2026-12-16-roguelike-streamline.md → game.js

## Import Cycles
- None detected.

## Communities (18 total, 7 thin omitted)

### Community 0 - "game.js"
Cohesion: 0.03
Nodes (61): activePointers, afterimages, allTimeBest, ambientParticles, bestScore, bird, BOSS_TYPES, bossProjectiles (+53 more)

### Community 1 - "update"
Cohesion: 0.11
Nodes (40): Task 3: Công bằng hitbox, thưởng Hoàn Hảo Hầm & khử trùng lặp `syncHighScores`, addPipe(), applyRogueSurvival(), bestScoreKey(), checkAchievementUnlocks(), clampBirdToPlayArea(), collectCoin(), createMeteor() (+32 more)

### Community 2 - "draw"
Cohesion: 0.08
Nodes (31): Task 3: Isolate Map Mechanics to Classic Mode Only, Global Constraints, draw(), drawBackground(), drawBlackoutOverlay(), drawBonusTint(), drawBoss(), drawBossProjectiles() (+23 more)

### Community 3 - "startGame"
Cohesion: 0.17
Nodes (17): Review Focus, Task 1: Phóng to khung chơi trên PC vừa màn hình & giữ độ nét, Task 2: Rút ngắn khoảng cách đến ống đầu tiên khi bắt đầu chơi, Review Focus, Tap-Glide (Vượt Hầm) Optimization Implementation Plan, Task 1: Vật lý lướt, tách tăng tốc theo `tunnelsCleared` & vá lỗi kẹt input, Task 2: Sinh hầm công bằng, `seedInitialTunnels()` & cân bằng luồng gió, Task 4: Đồ họa hành lang hầm, nhãn gió, HUD & Briefing (+9 more)

### Community 4 - "roundedRect"
Cohesion: 0.12
Nodes (30): Task 4: Fix Roguelike HUD Contrast, Input Guards, Pause Layout & Dead Code Cleanup, Task 3: Xem mô tả thẻ Combo Thần Thoại khi Draft (Hover PC + Nút bên cạnh Mobile), canFuseImmediately(), currentPipeSpeed(), drawBonusUI(), drawBossHUD(), drawExitConfirmOverlay(), drawGameOver() (+22 more)

### Community 5 - "drawBirdAt"
Cohesion: 0.25
Nodes (8): drawBirdAt(), drawBladeSovereign(), drawImmortalPhoenix(), drawPhoenixShowcaseCard(), drawPixelOverlord(), drawShopCard(), drawShowcaseCard(), drawSymbioteWeaver()

### Community 6 - "loadBestScore"
Cohesion: 0.25
Nodes (8): cycleMap(), loadBestScore(), readNumber(), saveSelectedMap(), saveSelectedMode(), selectLevel(), selectMap(), selectMode()

### Community 7 - "handlePointer"
Cohesion: 0.15
Nodes (17): Global Constraints, Roguelike Fusion Preview, PC Viewport & First-Pipe Pacing Implementation Plan, armBackTrap(), currentPhysics(), drawShop(), flap(), getRegularShopPages(), getSkinsPerPage() (+9 more)

### Community 12 - "Task 2: Wire `RogueCore` into `index.html` and `game.js`"
Cohesion: 0.28
Nodes (18): File Structure, Global Constraints, Review Focus, Streamline Roguelike Mode & Fix Map/UI Conflicts Implementation Plan, Task 1: Create `roguelike-core.js` and Unit Test Suite, Task 2: Wire `RogueCore` into `index.html` and `game.js`, applyCardPick(), canFuseImmediately() (+10 more)

### Community 13 - "tapglide.test.js"
Cohesion: 0.08
Nodes (18): assert, fs, path, ROOT_DIR, test, vm, assert, fs (+10 more)

### Community 14 - "manifest.json"
Cohesion: 0.18
Nodes (10): background_color, description, display, icons, name, orientation, scope, short_name (+2 more)

## Knowledge Gaps
- **2 isolated node(s):** `Flappy Bird HTML Page`, `Game Canvas (#game)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 109 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Task 2: Wire `RogueCore` into `index.html` and `game.js`` connect `Task 2: Wire `RogueCore` into `index.html` and `game.js`` to `update`, `draw`, `startGame`, `roundedRect`, `handlePointer`?**
  _High betweenness centrality (0.218) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `draw()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`draw()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Flappy Bird HTML Page`, `Game Canvas (#game)` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `game.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03125 - nodes in this community are weakly interconnected._
- **Why does `draw()` connect `draw` to `game.js`, `update`, `startGame`, `roundedRect`, `drawBirdAt`, `handlePointer`, `Task 2: Wire `RogueCore` into `index.html` and `game.js``?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `update()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`update()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `update` be split into smaller, more focused modules?**
  _Cohesion score 0.11153846153846154 - nodes in this community are weakly interconnected._