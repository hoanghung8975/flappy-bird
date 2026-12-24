# Cải tiến Hệ thống Ống & Hầm 9 Map — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nâng cấp toàn bộ 9 map trụ ống (`drawPipe`), các trạng thái đặc biệt, phản ứng vượt khe (`passPulse` + `spawnPipePassVfx`), VFX phá ống (`spawnPipeBreakVfx`), và 9 hầm Tap & Glide (`drawTunnels` + `tunnelRings`) theo kiến trúc Hybrid Phương án A đạt 60fps trên mobile.

**Architecture:** Bake tĩnh thân ống liền mạch dọc (`88×128`) và đầu mũ có cổ gối thân (`96×40`) cho 9 map vào `PIPE_ART_CACHE` kèm fallback procedural dùng chung hàm vẽ (`paintPipeShaftTile`, `paintPipeCapArt`); phủ lớp hoạt ảnh sống `drawPipeDynamicLayer` và trạng thái đặc biệt điêu khắc `drawPipeSpecialStates` theo frame; bổ sung kiến trúc hầm riêng theo map `drawTunnelMapArchitecture` và nâng cấp `drawTunnels`/`tunnelRings`.

**Tech Stack:** Vanilla JavaScript (HTML5 Canvas 2D trong `game.js`), Node.js 22 built-in test runner (`node:test`, `node:assert/strict`, `node:vm`).

**Spec:** `docs/superpowers/specs/2026-12-24-pipes-and-tunnels-overhaul-design.md`

---

## Global Constraints

- Hitbox & gameplay bất biến: giữ nguyên `pipeWidth = 72`, `pipe.x`, `pipe.gapY`, `pipe.gap`, `t.x`, `t.length`, `t.gapY`, `t.gap`, `const laserPad = 2.5;`, `tunnel.x + 2`; không sửa công thức sinh ống/hầm, va chạm hay tính điểm/xu trong `addPipe`, `spawnTunnel`, `update`, `updateTapGlide`, `onRoguePipeDestroyed`.
- Zero `ctx.shadowBlur` trong mọi code mới (chỉ dùng `drawGlowSprite` và nét phân lớp).
- 100% tự chứa trong `game.js`; không thêm dependency hay file ảnh mới; không sửa 11 file test hiện có trong `tests/`.
- Giữ nguyên hook PNG 9-slice (`MAP_PIPE_SPRITE_URLS`, `MAP_PIPE_SPRITES`, `getPipeSprite`, `drawPipeSprite9Slice`); khi `usingExternalSprite === true`, `drawPipeDynamicLayer` tắt toàn bộ hoạt ảnh gắn tọa độ procedural trên 8 map non-`metroStreet`, chỉ giữ `drawMetroSignalBox` ở `metroStreet`, chớp `passPulse` nhẹ ở mép khe bay và viền cảnh báo cam `isClosingNearMin` ở `mysticForest`.
- Hợp đồng `tests/maps.test.js`: trong thân `function drawPipe(` (cắt tới `function drawSuckedObjects(`) không được chứa `'const ink = "#090d16"'`, phải chứa `getMapLighting(`, `applySurfaceGrain(`, `drawPipeSprite9Slice(`; trong thân `function drawTunnels(` (cắt tới `function drawGusts(`) phải chứa `getMapLighting(` và `applySurfaceGrain(`; mọi offscreen cache mới (`getPipeArtCache`) phải có guard `if (!c || c === canvas) return null;`; không bao giờ gọi `ctx.stroke()` khi path hiện tại là `rect` từ `applySurfaceGrain` (ưu tiên `alreadyClipped = true` trong `save/clip/restore`).
- Hợp đồng `tests/tapglide.test.js`: trong thân `function drawTunnels(` phải giữ `L.contactShadow` + literal `fillRect(t.x, t.gapY, t.length, t.gap)` và `L.tunnelWallMid` + literal `t.x + t.length - 10`.
- Hiệu năng & bộ nhớ: `PIPE_ART_CACHE` cố định tối đa 9 map (27 canvas nhỏ ≈ 0.68 MB, O(1)), `spawnPipePassVfx` sinh `5–7` hạt, `spawnPipeBreakVfx` sinh `12–16` hạt, chịu trần `maxParticles = 160`; mọi `ctx.save()` đi cặp `ctx.restore()`.
- Tuân thủ `AGENTS.md`: trước khi hoàn tất nhánh phải chạy `node --check roguelike-core.js`, `node --check game.js`, `node --check sw.js` và toàn bộ 12 bộ test (`tests/*.test.js`) đạt exit code `0`.

## Review Focus

1. **Ống siêu ngắn hoặc biên bằng 0 (`gapY = 18`, `gapY = 0`, `groundY - bottomY = 14`, `bottomY = groundY`)** — khi `isMoving`/`isBreathing` đẩy khe sát trần/đất trên màn hình ngang thấp, truyền `sh <= 0` hoặc `sy < 0` vào `drawImage` sẽ ném `IndexSizeError` trên Safari/Firefox hoặc vẽ tràn ngoài `[0, groundY]`. *(Khóa bằng test ở Task 1 & Task 2)*
2. **Payload ống tối giản từ `drawSuckedObjects()`** (chỉ có `{ x: 0, gapY, gap, seed, broken: false }`, thiếu `passPulse`, `isMoving`, `moveSpeed`, `movePhase`, `isBreathing`, `isClosingNearMin`, `isArmored`, `isGold`, `isMidasPipe`, `glitchTimer`) — đọc trực tiếp có thể sinh `NaN` ở hàm lượng giác hoặc ném lỗi khi hố đen hút ống. *(Khóa bằng test ở Task 1 & Task 3)*
3. **Chồng nhiều trạng thái đặc biệt cùng lúc (`isArmored + isGold + isMidasPipe + isMoving + glitchTimer + passPulse`) trên ống ngắn hoặc khi bật 9-slice PNG sprite ngoài (`usingExternalSprite === true`)** — dễ che mũ điêu khắc, rò `strokeRect`, lệch tọa độ trên PNG, hoặc quên giảm `pipe.glitchTimer`. *(Khóa bằng test ở Task 3)*
4. **Rò trạng thái Canvas 2D & đường dẫn `rect` của `applySurfaceGrain`** (`save`/`restore` lệch cặp, `globalAlpha`/`globalCompositeOperation` không khôi phục, hoặc `ctx.stroke()` vẽ khung `rect` vô ý trên cả hai nhánh cached và fallback). *(Khóa bằng test ở Task 1, Task 2, Task 3 & Task 5)*
5. **Tường hầm Tap & Glide siêu mỏng (`t.gapY <= 10` hoặc `groundY - bottomY <= 10`) và vỡ/vượt nhiều ống liên tiếp trong Roguelike** — tường mỏng dễ tràn họa tiết vào khe laser (`laserPad = 2.5`) hoặc lặp vô hạn/kích thước âm; phá ống bọc thép/ống vàng phải bảo toàn toàn bộ logic thưởng xu/điểm, chặn giáp và giới hạn hạt. *(Khóa bằng test ở Task 4 & Task 5)*

## File Map

- **`game.js`**:
  - Sau `drawPipeSprite9Slice` (`~L16865`): thêm hằng kích thước, `PIPE_ART_CACHE`, `getPipeArtCache`, `paintPipeShaftTile`, `paintPipeCapArt`, `drawPipeCachedArt`, `drawPipeProceduralFallback`, `drawMetroSignalBox`, `drawPipeDynamicLayer`, `drawPipeSpecialStates`, `spawnPipePassVfx`, `spawnPipeBreakVfx`.
  - `drawPipe` (`~L17768–18575`): thay bằng bộ điều phối mới (sprite 9-slice ngoài → cached art → procedural fallback → dynamic layer → special states).
  - `addPipe` (`~L4241–4259`): thêm `passPulse: 0`.
  - `update` (`~L15310–15410`): giảm `pipe.passPulse` mỗi frame và kích hoạt `pipe.passPulse = 1` + `spawnPipePassVfx` khi `pipe.scored = true`.
  - `onRoguePipeDestroyed` (`~L24389–24410`): bổ sung `shockwave` `#cbd5e1` ở nhánh bật giáp và gọi `spawnPipeBreakVfx` sau `pipe.broken = true`.
  - Trước `drawTunnels` (`~L12926–13089`): thêm `drawTunnelMapArchitecture` và nâng cấp `drawTunnels` + `tunnelRings`.
- **`tests/pipes.test.js`** (tạo mới): harness `vm` sandbox theo mẫu `tests/skins.test.js` hỗ trợ cả `allowOffscreenCanvas: true` và `false`, theo dõi `drawImageCalls`, `badDrawImageArgs`, `shadowBlurSets`, `saveCount`, `restoreCount`, `fillStyleUndefinedSets`, `strokeRectOps`, `badStrokes` (cùng rule dò `rect` → `stroke()` giống `tests/maps.test.js:326–411`).
- **11 file test hiện có** trong `tests/`: giữ nguyên không chỉnh sửa.

---

### Task 1: Hạ tầng Offscreen Cache Hybrid (`PIPE_ART_CACHE`) + 4 map đầu (`default`, `hell`, `heaven`, `abyssalSea`)

**Files:**
- Modify: `game.js` (`~L16865` sau `drawPipeSprite9Slice`, `~L17768–18575` hàm `drawPipe`)
- Test: `tests/pipes.test.js` (tạo mới)

**Interfaces:**
- Consumes: `pipeWidth`, `groundY`, `selectedMap`, `worldTime`, `ctx`, `canvas`, `getMapLighting(mapId)`, `applySurfaceGrain(targetCtx, mapId, x, y, w, h, alpha, alreadyClipped)`, `getPipeSprite(mapId)`, `drawPipeSprite9Slice(...)`, `drawGlowSprite(...)`, `roundedRect(...)`, `drawSuckedObjects()`.
- Produces:
  - Hằng: `PIPE_SHAFT_BLEED = 8`, `PIPE_SHAFT_W = 88`, `PIPE_SHAFT_H = 128`, `PIPE_CAP_BLEED = 12`, `PIPE_CAP_W = 96`, `PIPE_CAP_H = 40`, `PIPE_CAP_BODY_H = 26`.
  - Cache & hàm:
    - `const PIPE_ART_CACHE = {};`
    - `function getPipeArtCache(mapId)` → `{ shaft, capTop, capBot } | null`
    - `function paintPipeShaftTile(tctx, mapKey, L)` → `void` (vẽ tile liền mạch dọc `(0,0)→(88,128)`)
    - `function paintPipeCapArt(tctx, mapKey, isTop, L)` → `void` (vẽ mũ `(0,0)→(96,40)`, `isTop === true` neo khe ở `y = 40` / cổ ở `0..14`, `isTop === false` neo khe ở `y = 0` / cổ ở `26..40`)
    - `function drawPipeCachedArt(art, px, gapY, bottomY, pSeed)` → `void`
    - `function drawPipeProceduralFallback(mapKey, L, px, gapY, bottomY, pSeed)` → `void`
    - `function drawPipe(pipe)` (giữ nguyên tên & vị trí trước `drawSuckedObjects`)

- [ ] **Step 1: Tạo `tests/pipes.test.js` với harness `createPipesSandbox(options)` và 2 test đầu đang fail**

  Harness cần hỗ trợ `allowOffscreenCanvas` (`false` trả `mainCanvas`, `true` tạo offscreen canvas với `width`, `height`, `getContext("2d")`), ghi nhận:
  - `badDrawImageArgs`: mọi lời gọi `drawImage` có `sw <= 0 || sh <= 0 || dw <= 0 || dh <= 0 || sx < 0 || sy < 0 || Number.isNaN(sx+sy+sw+sh+dx+dy+dw+dh)`.
  - `badStrokes`: `ctx.stroke()` được gọi khi path hiện tại là `rect` (theo dõi giống `tests/maps.test.js:328–345`).
  - `shadowBlurSets`, `saveCount`, `restoreCount`, `fillStyleUndefinedSets`, `strokeRectOps`, `drawImageCalls`, `rectOutsideSave`.
  - Export hook trên sandbox (`window.__pipesTest`) gồm `mapOrder`, `setup(mode, mapId)`, `drawPipe`, `drawSuckedObjects`, `getPipeArtCache`, `PIPE_ART_CACHE`, `MAP_PIPE_SPRITES`, `setGroundY`, `setSuckedObjects`, `setWorldTime`, `getMetrics`, `resetMetrics`, `pipes`, `particles`, `update`, `addPipe`, `onRoguePipeDestroyed`, `drawTunnels`, `tunnels`, `tunnelRings`, `setTunnelState`.

  2 test trong Step 1:
  - `test_pipe_art_cache_dimensions_and_fallback_guard`:
    - Với `allowOffscreenCanvas: false`: `getPipeArtCache("default") === null`.
    - Với `allowOffscreenCanvas: true`: `c1 = getPipeArtCache("default")`, kiểm chứng `c1.shaft.width === 88`, `c1.shaft.height === 128`, `c1.capTop.width === 96`, `c1.capTop.height === 40`, `c1.capBot.width === 96`, `c1.capBot.height === 40`, và `getPipeArtCache("default") === c1` (tái sử dụng cache); `getPipeArtCache("unknownMap")` trả cùng entry `"default"`.
  - `test_pipe_batch1_cached_fallback_short_and_sucked`:
    - Duyệt `["default", "hell", "heaven", "abyssalSea"]` × `[false, true]` (`allowOffscreenCanvas`): vẽ ống chuẩn (`gapY: 180, gap: 160`), 4 ống biên ngắn (`gapY: 18`, `gapY: 0`, `bottomY = groundY - 14`, `bottomY = groundY`), `drawSuckedObjects()` với `{ type: "pipe", x: 120, y: 200, rot: 0.2, scale: 0.8, gapY: 160, gap: 150, seed: 2.1 }`, và mock `MAP_PIPE_SPRITES[mapId] = { complete: true, naturalWidth: 128, naturalHeight: 320 }` (phải tăng `drawImageCalls`).
    - Assert: `badDrawImageArgs.length === 0`, `shadowBlurSets.length === 0`, `saveCount === restoreCount`, `fillStyleUndefinedSets === 0`, `badStrokes.length === 0`.

- [ ] **Step 2: Chạy test mới để xác nhận FAIL**

  Run: `node --test tests/pipes.test.js`
  Expected: FAIL (`getPipeArtCache` chưa được định nghĩa trong `game.js`).

- [ ] **Step 3: Triển khai hạ tầng `PIPE_ART_CACHE` + 4 map đầu (`default`, `hell`, `heaven`, `abyssalSea`) và nối vào `drawPipe`**

  Chèn ngay sau `drawPipeSprite9Slice` (`~L16865`) trong `game.js`:
  - Hằng kích thước đúng spec §4.1 (`8`, `88`, `128`, `12`, `96`, `40`, `26`).
  - `getPipeArtCache(mapId)`: guard `typeof document`, `if (!c || c === canvas) return null;`, kiểm tra `c.getContext("2d")`, bọc `try/catch` (chỉ gán vào `PIPE_ART_CACHE[key]` khi cả 3 canvas đều bake xong).
  - `paintPipeShaftTile(tctx, mapKey, L)` và `paintPipeCapArt(tctx, mapKey, isTop, L)`: triển khai tạo hình 3 lớp ánh sáng + `applySurfaceGrain(tctx, mapKey, ..., true)` trong `save/clip/restore` cho 4 map `default`, `hell`, `heaven`, `abyssalSea` đúng bảng §5 (riêng `abyssalSea` chỉ bake đế rêu + bóng san hô quạt tối nền, không bake nhánh tiền cảnh; 5 map còn lại tạm dùng tạo hình `default` cho tới Task 2).
  - `drawPipeCachedArt(art, px, gapY, bottomY, pSeed)`: tính `topAvail`, `shaftEnd`, `botAvail`, `shaftStart`, `yPhase = Math.floor(Math.abs(pSeed) * 19) % PIPE_SHAFT_H`; chỉ gọi `ctx.drawImage` khi `sh > 0` và `capDrawH > 0`, crop mũ trên từ `sy = PIPE_CAP_H - capDrawH` tại `dy = gapY - capDrawH`, mũ dưới từ `sy = 0` tại `dy = bottomY`.
  - `drawPipeProceduralFallback(mapKey, L, px, gapY, bottomY, pSeed)`: clip trong `[0..shaftEnd]`/`[shaftStart..groundY]` và `[0..gapY]`/`[bottomY..groundY]` rồi gọi trực tiếp `paintPipeShaftTile`/`paintPipeCapArt` (không nhân đôi code tạo hình); trong `drawPipe` giữ lời gọi `applySurfaceGrain(ctx, selectedMap, ..., true)` nằm trong `save/clip/restore` và không theo sau bởi `ctx.stroke()` để giữ nguyên hợp đồng `tests/maps.test.js:284` và `test_applySurfaceGrain_never_overwrites_active_stroke_path`.
  - Cập nhật `drawPipe(pipe)` theo thứ tự §4.4 (bước 1–5; giữ tạm nhánh `isArmored`, `isGold`/`isMidasPipe`, `glitchTimer`, `metroStreet` signal box cũ cho tới khi Task 2–3 thay thế để không tụt chức năng giữa chừng; không dùng `'const ink = "#090d16"'`).

- [ ] **Step 4: Chạy test Task 1 và kiểm tra hồi quy**

  Run: `node --check game.js && node --test tests/pipes.test.js tests/maps.test.js`
  Expected: PASS (exit 0, mọi assertion đều xanh).

- [ ] **Step 5: Commit Task 1**

  ```bash
  git add -- game.js tests/pipes.test.js
  git commit -m "feat(pipes): add hybrid offscreen cache and first 4 painterly map pipes"
  ```

---

### Task 2: Hoàn thiện tạo hình tĩnh cho 5 map còn lại (`spaceStation`, `cyberCity`, `mysticForest`, `clockworkRealm`, `metroStreet`)

**Files:**
- Modify: `game.js` (`paintPipeShaftTile`, `paintPipeCapArt`, thêm `drawMetroSignalBox`, bổ sung biển chỉ dẫn `metroStreet` khi `gapY > 78` trong `drawPipe`)
- Test: `tests/pipes.test.js`

**Interfaces:**
- Consumes: `PIPE_SHAFT_W`, `PIPE_SHAFT_H`, `PIPE_CAP_W`, `PIPE_CAP_H`, `PIPE_CAP_BODY_H`, `getPipeArtCache`, `paintPipeShaftTile`, `paintPipeCapArt`, `drawPipe` từ Task 1.
- Produces:
  - Nhánh đầy đủ cho cả 9 map trong `paintPipeShaftTile` và `paintPipeCapArt`.
  - `function drawMetroSignalBox(px, pw, topY, L, ink)` (dùng chung cho cả `usingExternalSprite === true` và chế độ hội họa).

- [ ] **Step 1: Thêm test `test_pipe_batch2_all_9_maps_cached_fallback_and_grain_safety` vào `tests/pipes.test.js`**

  Kiểm chứng:
  - Với cả 9 map trong `mapOrder` trên cả 2 chế độ (`allowOffscreenCanvas: false` & `true`): `getPipeArtCache(mapId)` trả entry hợp lệ đúng kích thước (khi cached), vẽ ống chuẩn (`gapY: 180, gap: 160`) + ống ngắn (`gapY: 18`, `bottomY = groundY - 14`) + `metroStreet` tại `gapY: 90` (có biển chỉ dẫn xanh) và `gapY: 50` (không vẽ biển tràn âm).
  - Assert: `badDrawImageArgs.length === 0`, `shadowBlurSets.length === 0`, `saveCount === restoreCount`, `fillStyleUndefinedSets === 0`, `badStrokes.length === 0`.
  - Kiểm chứng hàm `paintPipeShaftTile` trong mã nguồn `game.js` không còn bỏ sót nhánh nào trong 9 map (`case` hoặc `if/else` cho đủ `spaceStation`, `cyberCity`, `mysticForest`, `clockworkRealm`, `metroStreet`).

- [ ] **Step 2: Chạy test mới để xác nhận FAIL**

  Run: `node --test tests/pipes.test.js`
  Expected: FAIL (5 map mới chưa có nhánh riêng trong `paintPipeShaftTile`).

- [ ] **Step 3: Triển khai 5 map tĩnh trong `paintPipeShaftTile` / `paintPipeCapArt` và tách `drawMetroSignalBox`**

  Theo đúng bảng spec §5:
  - `spaceStation`: thân titan vát mặt 3D + khe tản nhiệt tối + ống thủy tinh lõi cyan (`brushedAlloy`); mũ bát giác 2 lớp giáp có 2 ngàm kẹp điện cực.
  - `cyberCity`: thân Dark-Violet Chrome vát cánh tản nhiệt + vi mạch khắc chìm + 2 kênh neon cyan/magenta (`carbonHex`); mũ holo-emitter vát cạnh + 2 anten góc + gờ bóng mưa.
  - `mysticForest`: thân cổ thụ uốn sóng chu kỳ `2π/128px` + rãnh vỏ sâu + nấm phát quang mép bleed + dây leo lá tĩnh (`gnarledBark`); mũ **chỉ bake đài hoa xanh sẫm & cổ gỗ gối thân** (không bake cánh đỏ & nanh).
  - `clockworkRealm`: thân nồi hơi đồng thau rèn búa + đai bích đinh tán 3D + ống dẫn hơi phụ + đồng hồ áp suất mini (`rivetedBrass`); mũ cổ máy bậc thang có hốc âm lộ trục bánh răng + 2 van xả hơi góc.
  - `metroStreet`: thân dầm chữ I kem ấm + giàn chéo X đỏ thẫm có bản mã bu-lông (`paintedSteel`); mũ vỏ hộp đèn tín hiệu bo vát kim loại tối có 3 hốc tròn và mái che visor (chưa tô đèn sáng tĩnh). Biển chỉ dẫn ga xanh vẽ ở `drawPipe` (khi `!usingExternalSprite && pipe.gapY > 78`).
  - Mọi họa tiết lặp dọc trong `paintPipeShaftTile` dùng bước chia hết `128` (`32`/`64`/`128`) hoặc chu kỳ `2π` trên `128px` để nối liền không vết.

- [ ] **Step 4: Chạy test Task 2 và hồi quy**

  Run: `node --check game.js && node --test tests/pipes.test.js tests/maps.test.js`
  Expected: PASS (exit 0).

- [ ] **Step 5: Commit Task 2**

  ```bash
  git add -- game.js tests/pipes.test.js
  git commit -m "feat(pipes): add painterly shaft and cap art for remaining 5 maps"
  ```

---

### Task 3: Lớp hoạt ảnh sống (`drawPipeDynamicLayer`) & Trạng thái đặc biệt điêu khắc (`drawPipeSpecialStates`)

**Files:**
- Modify: `game.js` (thêm `drawPipeDynamicLayer`, `drawPipeSpecialStates` và gọi chúng ở cuối `drawPipe`, xóa code `isArmored`/`isGold`/`isMidasPipe`/`glitchTimer` kiểu `fillRect`/`strokeRect` cũ)
- Test: `tests/pipes.test.js`

**Interfaces:**
- Consumes: `PIPE_CAP_BODY_H`, `drawMetroSignalBox`, `drawGlowSprite`, `roundedRect`, `getMapLighting`, `worldTime`, `streetLightPhase`, `rogueFreezeHazardTimer`, `groundY` từ Task 1–2 và `game.js`.
- Produces:
  - `function drawPipeDynamicLayer(pipe, mapId, L, px, pw, bottomY, pSeed, usingExternalSprite)` → `void`
  - `function drawPipeSpecialStates(pipe, mapId, L, px, pw, bottomY, pSeed)` → `void`

- [ ] **Step 1: Thêm 2 test mới vào `tests/pipes.test.js`**

  - `test_pipe_dynamic_layer_9_maps_and_external_sprite_gating`:
    - Chạy `drawPipe` cho cả 9 map tại `worldTime = 0, 17, 45` với `passPulse: 0.7`, `isBreathing: true`, `isClosingNearMin: true` (`mysticForest`), và cả 3 pha `streetLightPhase` (`"red"`, `"yellow"`, `"green"` ở `metroStreet`).
    - Assert khi `MAP_PIPE_SPRITES[mapId]` được mock loaded (`usingExternalSprite === true`):
      - Với 8 map non-`metroStreet` (không có `passPulse` và không `isClosingNearMin`): `bezierOrQuadOps === 0` và `strokeCount` chỉ từ `drawPipeSprite9Slice` (chứng minh không vẽ đè hoạt ảnh tọa độ procedural).
      - Với `mysticForest` + `isClosingNearMin: true`: vẫn tăng `drawImageCalls` / glow cảnh báo cam.
      - Với `metroStreet`: vẫn vẽ hộp đèn tín hiệu `drawMetroSignalBox`.
    - Assert toàn bộ: `shadowBlurSets.length === 0`, `saveCount === restoreCount`, `fillStyleUndefinedSets === 0`, `badStrokes.length === 0`.
  - `test_pipe_special_states_sculpted_no_strokeRect_and_stacked`:
    - Chạy `drawPipe` với từng trạng thái riêng lẻ (`isArmored`, `isGold`, `isMidasPipe`, `glitchTimer: 6`, `isMoving: true`) và chồng toàn bộ cùng lúc trên ống thường (`gapY: 180`), ống ngắn (`gapY: 20, bottomY: groundY - 14`), khi `rogueFreezeHazardTimer = 30` (đứng yên → không vẽ chevron), và trên `drawSuckedObjects()` thiếu optional fields.
    - Assert: `glitchTimer` giảm đúng `6 → 5`, `strokeRectOps === 0` trên toàn bộ nhánh `drawPipe` (không còn `strokeRect` thô ở giáp/vàng/glitch), `shadowBlurSets.length === 0`, `saveCount === restoreCount`, `fillStyleUndefinedSets === 0`.

- [ ] **Step 2: Chạy test mới để xác nhận FAIL**

  Run: `node --test tests/pipes.test.js`
  Expected: FAIL (`strokeRectOps > 0` từ code cũ và/hoặc thiếu gating `usingExternalSprite`).

- [ ] **Step 3: Triển khai `drawPipeDynamicLayer` và `drawPipeSpecialStates` trong `game.js`**

  Theo đúng spec §4.4, §5, §6:
  - `drawPipeDynamicLayer(pipe, mapId, L, px, pw, bottomY, pSeed, usingExternalSprite)`:
    - Default an toàn mọi field optional (`const passPulse = Number(pipe.passPulse || 0); const isWarn = !!pipe.isClosingNearMin; const isBreathing = !!pipe.isBreathing;`).
    - Nếu `usingExternalSprite`: chỉ gọi `drawMetroSignalBox` ở `metroStreet`, chớp `drawGlowSprite` nhẹ theo `passPulse` ở khe bay và viền cảnh báo cam `isClosingNearMin` ở `mysticForest`, rồi `return`.
    - Với `usingExternalSprite === false`: triển khai hoạt ảnh sống đặc trưng của từng map đúng §5 (riêng `mysticForest` vẽ sống cánh hoa ăn thịt nhiều lớp + gai nanh cong rung độc lập khi `isWarn` + họng sáng cam-vàng; `abyssalSea` vẽ sống nhánh san hô tiền cảnh nghiêng theo `passPulse` + bọt khí + caustic; `clockworkRealm` vẽ 2 bánh răng ăn khớp xoay ngược chiều + hơi nước; `metroStreet` thắp 3 thấu kính trong hộp đèn tĩnh + lá phong rung gió thu; `default`/`hell`/`heaven`/`spaceStation`/`cyberCity` đầy đủ rêu/sương, dung nham rơi/tàn lửa, tia nắng/lụa gió, 2 hồ quang plasma/xung lõi, gói dữ liệu neon/scanline).
  - `drawPipeSpecialStates(pipe, mapId, L, px, pw, bottomY, pSeed)`:
    - `isArmored`: kẹp titan bát giác rộng `pw + 20` (`px - 10`) đặt tại cổ ống `gapY - 38 .. gapY - 24` và `bottomY + 24 .. bottomY + 38`, clip gọn trong `[0..pipe.gapY]` / `[bottomY..groundY]`, gradient thép xước 3 lớp (`#334155 → #cbd5e1 → #475569`), 4 đinh tán, vạch cảnh báo chéo mảnh, vệt sáng kim loại trượt chậm.
    - `isGold` / `isMidasPipe`: viền phù điêu vàng rộng `pw + 20` tại cùng vùng cổ ống + specular chéo clip trong `[px + 2 .. px + pw - 2]` + 2–3 hạt thoi vàng; riêng `isMidasPipe` thêm lớp ánh vàng `rgba(253, 224, 71, 0.18)` và `drawGlowSprite` hai mép khe bay.
    - `glitchTimer > 0`: giảm `pipe.glitchTimer -= 1` rồi vẽ 3 lát cắt hologram lệch X cyan `#06b6d4` / magenta `#ec4899` + tia nhiễu mảnh.
    - `isMoving && rogueFreezeHazardTimer <= 0`: `dir = Math.cos(worldTime * (pipe.moveSpeed || 0.03) + (pipe.movePhase || 0)) >= 0 ? 1 : -1`, vẽ cặp chevron mềm màu `L.rimLight` cạnh gờ cổ mũ.
  - Gọi cuối `drawPipe(pipe)` sau khi vẽ nền/sprite; bỏ toàn bộ đoạn `isArmored`/`isGold`/`isMidasPipe`/`glitchTimer` kiểu cũ trong `drawPipe`.

- [ ] **Step 4: Chạy test Task 3 và hồi quy**

  Run: `node --check game.js && node --test tests/pipes.test.js tests/maps.test.js tests/roguelike.test.js`
  Expected: PASS (exit 0).

- [ ] **Step 5: Commit Task 3**

  ```bash
  git add -- game.js tests/pipes.test.js
  git commit -m "feat(pipes): add live dynamic overlays and sculpted special pipe states"
  ```

---

### Task 4: Phản ứng vượt khe (`passPulse` + `spawnPipePassVfx`) & VFX vỡ ống đồng bộ 9 map (`spawnPipeBreakVfx`)

**Files:**
- Modify: `game.js` (`addPipe` `~L4241–4259`, `update` `~L15310–15410`, thêm `spawnPipePassVfx` & `spawnPipeBreakVfx` cạnh `drawPipeSpecialStates`, nối vào `onRoguePipeDestroyed` `~L24389–24410`)
- Test: `tests/pipes.test.js`

**Interfaces:**
- Consumes: `pipes`, `particles`, `pipeWidth`, `groundY`, `selectedMap`, `bird`, `update()`, `addPipe()`, `onRoguePipeDestroyed(pipe, forceArmored)`, `drawParticles()` (`kind` có sẵn: `"leaf"`, `"windStreak"`, `"ember"`, `"feather"`, `"wisp"`, `"bubble"`, `"bolt"`, `"spark"`, `"pixel"`, `"smoke"`, `"debris"`, `"shockwave"`).
- Produces:
  - Field `passPulse: 0` trong pipe do `addPipe()` tạo ra.
  - `function spawnPipePassVfx(pipe, mapId)` → sinh `5–7` hạt đặc trưng map.
  - `function spawnPipeBreakVfx(pipe, mapId, isArmored)` → sinh `12–16` hạt (gồm `6–8` `"debris"` có `gravity: 0.16`, `rot`, `rotSpeed` + `5–7` hạt đặc trưng map + `1` `"shockwave"` `size: 20`; khi `isArmored` trộn 3 mảnh titan `#94a3b8` + `"spark"`).

- [ ] **Step 1: Thêm 2 test mới vào `tests/pipes.test.js`**

  - `test_pipe_pass_pulse_decay_and_9_map_pass_vfx`:
    - Kiểm chứng `addPipe()` khởi tạo `pipe.passPulse === 0`.
    - Với từng map trong 9 map: đặt 1 ống ngay sau `bird.x` (`scored: false`, `passPulse: 0`), xóa `particles`, gọi `update()` 1 lần → assert `pipe.scored === true`, `pipe.passPulse > 0.9`, và số hạt mới sinh nằm trong `[5, 7]` với mọi `kind` thuộc tập hợp lệ của `drawParticles`. Chạy thêm 26 frame `update()` → assert `pipe.passPulse === 0`.
  - `test_pipe_break_vfx_9_maps_and_armored_deflection`:
    - Nhánh giáp (`isArmored: true`, `forceArmored: false`): gọi `onRoguePipeDestroyed` → trả `false`, `pipe.broken === false`, có ít nhất 1 hạt `"shockwave"` màu `#cbd5e1` (`size >= 16`).
    - Nhánh vỡ (`forceArmored: true`) cho cả 9 map: xóa `particles`, gọi `onRoguePipeDestroyed` → trả `true`, `pipe.broken === true`, sinh `[12, 16]` hạt chứa `>= 6` `"debris"` (có `gravity: 0.16` và `rotSpeed !== undefined`) và `1` `"shockwave"`; với `isArmored: true` có mảnh `#94a3b8`.
    - Gọi vỡ liên tiếp 15 ống rồi chạy `update()` 1 lần → assert `particles.length <= 160`.

- [ ] **Step 2: Chạy test mới để xác nhận FAIL**

  Run: `node --test tests/pipes.test.js`
  Expected: FAIL (`pipe.passPulse` là `undefined` và chưa có `spawnPipePassVfx`/`spawnPipeBreakVfx`).

- [ ] **Step 3: Triển khai `passPulse`, `spawnPipePassVfx`, `spawnPipeBreakVfx` và nối vào `addPipe` / `update` / `onRoguePipeDestroyed`**

  - `addPipe()`: thêm `passPulse: 0`.
  - `update()`: giảm `if (pipe.passPulse > 0) pipe.passPulse = Math.max(0, pipe.passPulse - simDt / 24);`; ngay sau `pipe.scored = true;`, gán `pipe.passPulse = 1;` và gọi `spawnPipePassVfx(pipe, selectedMap);`.
  - `spawnPipePassVfx(pipe, mapId)` và `spawnPipeBreakVfx(pipe, mapId, isArmored)`: dùng bảng cấu hình palette/kind gọn theo 9 map đúng cột cuối bảng spec §5 (không nhân đôi `if/else` dài dòng).
  - `onRoguePipeDestroyed(pipe, forceArmored)`:
    - Trong `if (pipe.isArmored && !forceArmored)`: giữ nguyên 14 hạt `"spark"` + chữ `"🛡 BỌC THÉP!"`, thêm 1 `"shockwave"` (`color: "#cbd5e1"`, `size: 16`, `life: 18`, `maxLife: 18`).
    - Ngay sau `pipe.broken = true;`: gọi `spawnPipeBreakVfx(pipe, selectedMap, !!pipe.isArmored);`.

- [ ] **Step 4: Chạy test Task 4 và hồi quy**

  Run: `node --check game.js && node --test tests/pipes.test.js tests/roguelike.test.js tests/vfx.test.js`
  Expected: PASS (exit 0).

- [ ] **Step 5: Commit Task 4**

  ```bash
  git add -- game.js tests/pipes.test.js
  git commit -m "feat(pipes): add passPulse gap reactions and map-themed break VFX"
  ```

---

### Task 5: Kiến trúc 9 Hầm Tap & Glide (`drawTunnelMapArchitecture`, `drawTunnels`, `tunnelRings`)

**Files:**
- Modify: `game.js` (`~L12926–13089` hàm `drawTunnels` + thêm `drawTunnelMapArchitecture` ngay phía trên)
- Test: `tests/pipes.test.js`

**Interfaces:**
- Consumes: `tunnels`, `tunnelRings`, `selectedMap`, `groundY`, `worldTime`, `tunnelGlitchTimer`, `streetLightPhase`, `getMapLighting`, `applySurfaceGrain`, `drawGlowSprite`, `roundedRect`.
- Produces:
  - `function drawTunnelMapArchitecture(t, mapId, L, bottomY, botH)` → `void` (được `clip` chặt trong tường trên `[0..t.gapY]` và tường dưới `[bottomY..groundY]`, lặp mỗi `64–72px`).
  - `function drawTunnels()` (nâng cấp giữ nguyên toàn bộ literal test của `tests/maps.test.js` & `tests/tapglide.test.js`).

- [ ] **Step 1: Thêm test `test_tunnels_all_9_maps_edge_walls_and_rings` vào `tests/pipes.test.js`**

  Với cả 9 map trong `mapOrder` (trên cả `allowOffscreenCanvas: false` và `true`):
  - Vẽ hầm chuẩn (`x: 80, length: 300, gapY: 160, gap: 150`), hầm tường siêu mỏng (`x: 420, length: 240, gapY: 8, gap: groundY - 16` → `botH = 8`), trạng thái `isMoving: true`, `isBreathing: true, isClosingNearMin: true`, `tunnelGlitchTimer = 20`, 3 pha `streetLightPhase`, cùng 2 `tunnelRings` (1 thường, 1 `isBoost: true`).
  - Assert: 0 lỗi, `shadowBlurSets.length === 0`, `saveCount === restoreCount`, `fillStyleUndefinedSets === 0`, `badStrokes.length === 0`, `rectOutsideSave === 0`.

- [ ] **Step 2: Chạy test mới để xác nhận FAIL hoặc xác minh phủ đúng yêu cầu**

  Lưu ý kiểm tra `test_tunnels_all_9_maps_edge_walls_and_rings` trước khi sửa: thêm assertion kiểm tra `game.js` có `function drawTunnelMapArchitecture(` để chắc chắn TDD RED rõ ràng trước Step 3.
  Run: `node --test tests/pipes.test.js`
  Expected: FAIL (`drawTunnelMapArchitecture` chưa tồn tại trong `game.js`).

- [ ] **Step 3: Triển khai `drawTunnelMapArchitecture` và nâng cấp `drawTunnels` + `tunnelRings`**

  Theo đúng spec §7:
  - Giữ nguyên trong `drawTunnels()`: `const L = getMapLighting(selectedMap);`, literal `ctx.fillStyle = L.contactShadow; ctx.fillRect(t.x, t.gapY, t.length, t.gap);`, `applySurfaceGrain(ctx, selectedMap, ..., true)` nằm trong `save/clip/restore`, `L.tunnelWallMid` và literal `t.x + t.length - 10`.
  - `drawTunnelMapArchitecture(t, mapId, L, bottomY, botH)`: vẽ kiến trúc lặp sạch `64–72px` trong vùng `clip` riêng cho tường trên (`t.gapY > 0`) và tường dưới (`botH > 0`) cho cả 9 map (`default`, `hell`, `heaven`, `abyssalSea`, `spaceStation`, `cyberCity`, `mysticForest` chuyển cam cảnh báo khi `t.isBreathing && t.isClosingNearMin`, `clockworkRealm`, `metroStreet`), không tràn vào khe bay laser.
  - Sóng đèn beacon chạy dọc mép tường theo `worldTime` (giữ logic màu `isWarnBreath`, `isGlitchNeon`, `isMetroSignal`).
  - Đầu phát laser vát góc 3 lớp tại `[t.x, t.x + t.length - 10]` dùng `L.tunnelWallMid`, `ink` và `drawGlowSprite` nhỏ đồng màu tia laser.
  - `tunnelRings`: giữ nguyên `ring.radius` và phân biệt cyan/vàng, bổ sung 2 cung quỹ đạo mảnh xoay ngược chiều quanh vòng dùng `L.tunnelTrim` và `#ffffff`.

- [ ] **Step 4: Chạy test Task 5 và hồi quy**

  Run: `node --check game.js && node --test tests/pipes.test.js tests/tapglide.test.js tests/maps.test.js`
  Expected: PASS (exit 0).

- [ ] **Step 5: Commit Task 5**

  ```bash
  git add -- game.js tests/pipes.test.js
  git commit -m "feat(tunnels): add bespoke 9-map tunnel architecture and animated rings"
  ```

---

## Final Verification

Trước khi kết thúc nhánh và gửi review tổng thể:

- [ ] Kiểm tra cú pháp toàn bộ 3 file chính theo `AGENTS.md`:
  `node --check roguelike-core.js && node --check game.js && node --check sw.js`
  Expected: exit 0, không in lỗi.
- [ ] Chạy toàn bộ 12 bộ test (11 bộ cũ + `tests/pipes.test.js`):
  `node --test tests/*.test.js`
  Expected: exit 0, 0 fail.
- [ ] Kiểm tra tĩnh không còn `shadowBlur` trong các hàm ống/hầm mới thêm:
  `rg -n "shadowBlur" game.js` (xác nhận không xuất hiện trong `paintPipeShaftTile`, `paintPipeCapArt`, `drawPipeCachedArt`, `drawPipeProceduralFallback`, `drawPipeDynamicLayer`, `drawPipeSpecialStates`, `drawPipe`, `drawTunnelMapArchitecture`, `drawTunnels`, `spawnPipePassVfx`, `spawnPipeBreakVfx`).
