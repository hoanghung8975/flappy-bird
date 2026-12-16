# Graph Report - flappy-bird  (2026-12-16)

## Corpus Check
- 19 files · ~131,471 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 399 nodes · 883 edges · 31 communities (23 shown, 8 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 104 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f566e4f0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- game.js
- update
- draw
- divebounce.test.js
- drawRogueDraft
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
- handlePointer
- roundedRect
- vfx.test.js
- drawBirdRibbonTrail
- drawParticles
- drawDiveUpgradeControls
- drawDiveUpgradeModal

## God Nodes (most connected - your core abstractions)
1. `draw()` - 54 edges
2. `update()` - 38 edges
3. `roundedRect()` - 32 edges
4. `handlePointer()` - 27 edges
5. `Task 2: Wire `RogueCore` into `index.html` and `game.js`` - 25 edges
6. `drawGlowSprite()` - 21 edges
7. `makeParticles()` - 17 edges
8. `drawBirdAt()` - 17 edges
9. `drawHUD()` - 16 edges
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

## Communities (31 total, 8 thin omitted)

### Community 0 - "game.js"
Cohesion: 0.03
Nodes (72): activePointers, afterimages, allTimeBest, ambientParticles, bestScore, bird, birdRibbonTrail, BOSS_TYPES (+64 more)

### Community 1 - "update"
Cohesion: 0.12
Nodes (41): addPipe(), applyRogueSurvival(), buyDiveUpgrade(), checkAchievementUnlocks(), clampBirdToPlayArea(), collectCoin(), createMeteor(), devKillCurrentBoss() (+33 more)

### Community 2 - "draw"
Cohesion: 0.07
Nodes (37): Task 3: Isolate Map Mechanics to Classic Mode Only, Global Constraints, Tap-Glide (Vượt Hầm) Optimization Implementation Plan, draw(), drawBackground(), drawBlackoutOverlay(), drawBonusTint(), drawBonusUI() (+29 more)

### Community 3 - "divebounce.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, path, ROOT_DIR, test, vm

### Community 4 - "drawRogueDraft"
Cohesion: 0.33
Nodes (9): Task 3: Xem mô tả thẻ Combo Thần Thoại khi Draft (Hover PC + Nút bên cạnh Mobile), canFuseImmediately(), drawRogueDraft(), drawRogueFusionModal(), drawRogueFusionTooltip(), getRogueDraftCardBounds(), getRogueRerollButtonBounds(), getUsedRogueSlots() (+1 more)

### Community 5 - "dualforms.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, NEW_DUAL_SKINS, path, ROOT_DIR, test, vm

### Community 6 - "loadBestScore"
Cohesion: 0.22
Nodes (9): bestScoreKey(), cycleMap(), loadBestScore(), readNumber(), saveSelectedMap(), saveSelectedMode(), selectLevel(), selectMap() (+1 more)

### Community 7 - "handlePointer"
Cohesion: 0.10
Nodes (26): Task 4: Fix Roguelike HUD Contrast, Input Guards, Pause Layout & Dead Code Cleanup, Global Constraints, Review Focus, Roguelike Fusion Preview, PC Viewport & First-Pipe Pacing Implementation Plan, Task 1: Phóng to khung chơi trên PC vừa màn hình & giữ độ nét, Task 2: Rút ngắn khoảng cách đến ống đầu tiên khi bắt đầu chơi, Review Focus, Task 1: Vật lý lướt, tách tăng tốc theo `tunnelsCleared` & vá lỗi kẹt input (+18 more)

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

### Community 24 - "handlePointer"
Cohesion: 0.17
Nodes (16): armBackTrap(), currentPhysics(), drawShop(), flap(), getRegularShopPages(), getSkinsPerPage(), getTotalShopPages(), handlePointer() (+8 more)

### Community 25 - "roundedRect"
Cohesion: 0.09
Nodes (44): currentPipeSpeed(), drawAfterimages(), drawAnubisHorus(), drawBird(), drawBirdAt(), drawBladeSovereign(), drawBossHUD(), drawCelestialFallen() (+36 more)

### Community 26 - "vfx.test.js"
Cohesion: 0.22
Nodes (7): assert, fs, path, ROOT_DIR, SIGNATURE_CASES, test, vm

### Community 28 - "drawParticles"
Cohesion: 0.67
Nodes (3): drawParticles(), drawSmokeSprite(), getSmokeSprite()

### Community 29 - "drawDiveUpgradeControls"
Cohesion: 0.67
Nodes (3): canAffordAnyDiveUpgrade(), drawDiveUpgradeControls(), getDiveUpgradeToggleRect()

### Community 30 - "drawDiveUpgradeModal"
Cohesion: 0.67
Nodes (3): drawDiveUpgradeModal(), getDiveUpgradeButtonRects(), getDiveUpgradeModalRects()

## Knowledge Gaps
- **2 isolated node(s):** `Flappy Bird HTML Page`, `Game Canvas (#game)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 164 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Task 2: Wire `RogueCore` into `index.html` and `game.js`` connect `Task 2: Wire `RogueCore` into `index.html` and `game.js`` to `update`, `draw`, `drawRogueDraft`, `handlePointer`, `handlePointer`, `roundedRect`?**
  _High betweenness centrality (0.299) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `draw()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`draw()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Flappy Bird HTML Page`, `Game Canvas (#game)` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `game.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02666666666666667 - nodes in this community are weakly interconnected._
- **Why does `draw()` connect `draw` to `game.js`, `drawRogueDraft`, `handlePointer`, `Task 2: Wire `RogueCore` into `index.html` and `game.js``, `handlePointer`, `roundedRect`, `drawParticles`, `drawDiveUpgradeControls`, `drawDiveUpgradeModal`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `update()` (e.g. with `Task 2: Wire `RogueCore` into `index.html` and `game.js`` and `Task 3: Isolate Map Mechanics to Classic Mode Only`) actually correct?**
  _`update()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `update` be split into smaller, more focused modules?**
  _Cohesion score 0.11585365853658537 - nodes in this community are weakly interconnected._