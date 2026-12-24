# Thiết kế Cải tiến Toàn diện Hệ thống Ống & Hầm 9 Map (`flappy-bird`)

**Ngày:** 2026-12-24  
**Trạng thái:** Chờ người dùng duyệt (Brainstorming Design Spec)  
**Liên quan:** Commit `d8042d3` (cải tiến toàn bộ skin chim, đạn Boss Raid và hiệu ứng chết).

---

## §1 Bối cảnh & Mục tiêu (Intent & Why)

Sau khi toàn bộ 44 skin chim (56 form), đạn Boss Raid và hiệu ứng chết đã được nâng cấp sang phong cách hội họa nhiều lớp ở commit `d8042d3`, các chướng ngại vật ống (`drawPipe`) và hầm Tap & Glide (`drawTunnels`) trong `game.js` đang bị lệch chất lượng rõ rệt:

- 8/9 map trong `drawPipe` (`default`, `heaven`, `abyssalSea`, `spaceStation`, `cyberCity`, `mysticForest`, `clockworkRealm`, `metroStreet`) vẫn dùng thân `fillRect` thẳng đứng và đầu mũ `roundedRect`/đa giác thô; chỉ riêng `hell` có silhouette vát góc nhưng vẫn là đoạn thẳng cứng.
- Các trạng thái đặc biệt (`isArmored`, `isGold`/`isMidasPipe`, `glitchTimer`) đang vẽ bằng `fillRect`/`strokeRect` hộp vuông phẳng, thiếu điêu khắc và ánh sáng kim loại/hologram.
- `drawTunnels()` (`game.js:12926–13089`) hiện dùng chung một bộ khung tường/cột gờ/đầu phát hình hộp cho cả 9 map, chỉ đổi bảng màu qua `MAP_LIGHTING`.
- Chưa có phản ứng thị giác trên ống khi chim vượt khe (`pipe.scored = true` tại `game.js:15406–15407`) và chưa có mảnh vỡ đồng bộ vật liệu từng map khi phá ống (`onRoguePipeDestroyed` tại `game.js:24389–24528`).

**Mục tiêu:** Nâng cấp toàn bộ 9 map trụ ống, tất cả trạng thái đặc biệt, phản ứng vượt khe, VFX phá hủy ống và 9 hầm Tap & Glide (kèm `tunnelRings`) sang phong cách hội họa 3 lớp ánh sáng có hoạt ảnh sống động, mượt 60fps trên mobile, đồng bộ với bộ skin chim và 9 tranh nền `assets/maps/*.jpg`.

---

## §2 Phạm vi, Phi mục tiêu & Các Bất biến

### 2.1 Phạm vi
1. Toàn bộ **9 map trụ ống** (`default`, `hell`, `heaven`, `abyssalSea`, `spaceStation`, `cyberCity`, `mysticForest`, `clockworkRealm`, `metroStreet`).
2. Toàn bộ **trạng thái đặc biệt & động học**: `isArmored`, `isGold`, `isMidasPipe`, `glitchTimer`, `isMoving`, `isBreathing` / `isClosingNearMin`.
3. **Phản ứng vượt khe** (`passPulse` + `spawnPipePassVfx`) và **VFX vỡ ống theo vật liệu map** (`spawnPipeBreakVfx` gọi từ `onRoguePipeDestroyed`).
4. Toàn bộ **9 hầm Tap & Glide** (`drawTunnels` + `tunnelRings`).

### 2.2 Phi mục tiêu (Non-Goals)
- Không thay đổi tranh nền `assets/maps/*.jpg`, mặt đất `drawGround`, gió `drawGusts`, chim, đạn hay UI/HUD.
- Không thêm thư viện ngoài hoặc file ảnh PNG/JPG mới; 100% tự chứa trong `game.js`.
- Không thay đổi logic `addPipe` / `spawnTunnel` về tần suất, vị trí hay độ khó.

### 2.3 Bất biến Gameplay & Hitbox (Tuyệt đối không đổi)
- Giữ nguyên `pipeWidth = 72` (`game.js:8`), `pipe.x`, `pipe.gapY`, `pipe.gap`, `t.x`, `t.length`, `t.gapY`, `t.gap`.
- Giữ nguyên `const laserPad = 2.5;` và `tunnel.x + 2` trong `updateTapGlide` (`game.js:7719–7736`).
- Giữ nguyên toàn bộ công thức sinh ống/hầm, va chạm, tính điểm/xu và tiến trình tầng Roguelike trong `addPipe`, `spawnTunnel`, `update`, `updateTapGlide`, `onRoguePipeDestroyed`.
- Không dùng `ctx.shadowBlur` ở bất kỳ vị trí mới nào (chỉ dùng `drawGlowSprite` tại `game.js:4429` và nét phân lớp).
- Giữ nguyên hook cắm sẵn 9-slice PNG sprite (`MAP_PIPE_SPRITE_URLS`, `MAP_PIPE_SPRITES`, `getPipeSprite`, `drawPipeSprite9Slice` tại `game.js:16782–16865`).

### 2.4 Hợp đồng Test Hiện có (Bắt buộc bảo toàn, KHÔNG sửa 11 file test cũ)
1. **`tests/maps.test.js` (`L279–292`, `L305–323`, `L326–411`):**
   - Trong thân `function drawPipe(` (cắt tới `function drawSuckedObjects(`):
     - **KHÔNG** được chứa chuỗi `'const ink = "#090d16"'`.
     - **PHẢI** chứa `getMapLighting(`, `applySurfaceGrain(`, `drawPipeSprite9Slice(`.
   - Trong thân `function drawTunnels(` (cắt tới `function drawGusts(`):
     - **PHẢI** chứa `getMapLighting(` và `applySurfaceGrain(`.
   - `getSurfaceGrain(mapId)` và mọi offscreen cache mới (`getPipeArtCache`) **PHẢI** có guard `if (!c || c === canvas) return null;` để rơi về procedural fallback trong Node sandbox.
   - Khi `MAP_PIPE_SPRITES[mapId]` được mock `{ complete: true, naturalWidth: 128, naturalHeight: 320 }`, `drawPipe` **PHẢI** gọi `drawPipeSprite9Slice(...)` trước.
   - **Quy tắc chống vỡ `test_applySurfaceGrain_never_overwrites_active_stroke_path`:** không bao giờ gọi `ctx.stroke()` sau `applySurfaceGrain(..., alreadyClipped=false)` mà không vẽ lại path trước; ưu tiên gọi `applySurfaceGrain(..., true)` bên trong cặp `save/clip/restore` hoặc bake grain trên offscreen context `tctx`.
2. **`tests/tapglide.test.js` (`L90–93`):**
   - Trong thân `function drawTunnels(`:
     - **PHẢI** chứa `L.contactShadow` VÀ literal `fillRect(t.x, t.gapY, t.length, t.gap)`.
     - **PHẢI** chứa `L.tunnelWallMid` VÀ literal `t.x + t.length - 10`.
3. **An toàn với `drawSuckedObjects()` (`game.js:18585–18593`):**
   - Caller này chỉ truyền `{ x: 0, gapY: obj.gapY, gap: obj.gap, seed: obj.seed, broken: false }`, vì vậy mọi trường tùy chọn (`passPulse`, `isMoving`, `moveSpeed`, `movePhase`, `isBreathing`, `isClosingNearMin`, `isArmored`, `isGold`, `isMidasPipe`, `glitchTimer`) đều phải default an toàn (`|| 0`, `!!`, v.v.).

---

## §3 Các phương án đã cân nhắc & Lý do chọn Phương án A

| Phương án | Mô tả | Đánh giá |
| --- | --- | --- |
| **A (Đã chọn)** | **Hybrid Offscreen-Cached Static Architecture + Real-Time Dynamic Animated Overlays** | Bake toàn bộ phần thân điêu khắc, vân bề mặt `applySurfaceGrain`, bóng đổ/ánh sáng 3 lớp và đầu mũ tĩnh vào offscreen canvas cache (9 map cố định); mỗi frame chỉ blit + phủ lớp hoạt ảnh sống nhẹ bằng Bezier/arc/`drawGlowSprite`. Đạt độ chi tiết hội họa dày mà vẫn giữ 60fps trên mobile. |
| **B** | Thuần procedural vẽ lại toàn bộ mỗi frame | Dễ viết nhưng tốn CPU khi trên màn hình có 4–6 ống + 2–3 hầm với hàng chục đường cong và `applySurfaceGrain`. |
| **C** | Chỉ nâng cấp đầu mũ/viền ngoài | Rủi ro giữ lại thân ống phẳng và kiến trúc hầm đơn điệu, không đáp ứng yêu cầu đồng bộ toàn bộ. |

Người dùng đã chốt **Phương án A** kèm phạm vi **toàn bộ 9 map + trạng thái đặc biệt + hầm + hoạt ảnh sống phong phú**.

---

## §4 Kiến trúc Hybrid trong `game.js`

### 4.1 Offscreen Static Art Cache (`PIPE_ART_CACHE`)

Hằng kích thước cố định (tọa độ thân lấy mốc giữa tương ứng `pipeWidth = 72`):
- `PIPE_SHAFT_BLEED = 8` → `PIPE_SHAFT_W = 88` (vùng vẽ từ `x = 0..88`, tương ứng `px - 8 .. px + pipeWidth + 8`, chứa được gờ đá nhám, cánh tản nhiệt, ống đồng phụ hay rễ cây nhô nhẹ mà không phá hitbox).
- `PIPE_SHAFT_H = 128` (tile dọc **liền mạch** không vết nối: mọi họa tiết lặp dùng bước chia hết `128` như `32`/`64`/`128`, đường cong uốn vỏ cây/khe nứt dùng chu kỳ `2π` trên `128px`, và khớp đúng `GRAIN_TILE_SIZE = 128`).
- `PIPE_CAP_BLEED = 12` → `PIPE_CAP_W = 96` (vùng vẽ từ `px - 12 .. px + pipeWidth + 12`).
- `PIPE_CAP_H = 40`, trong đó:
  - `PIPE_CAP_BODY_H = 26`: phần mũ đặc neo khít tuyệt đối mép khe bay (`gapY` với ống trên, `bottomY` với ống dưới).
  - `14px` còn lại là **cổ mũ gối êm lên thân ống** (fade/bo hoặc đai ôm) để xóa sạch vết nối ngang giữa `shaft` và `cap`.

`PIPE_ART_CACHE = {}` lưu `{ shaft, capTop, capBot }` theo `key = MAP_LIGHTING[mapId] ? mapId : "default"`.

**Cơ chế `getPipeArtCache(mapId)`:**
1. Nếu `PIPE_ART_CACHE[key]` đã có, trả về ngay.
2. Guard môi trường không có DOM/canvas: `if (typeof document === "undefined" || typeof document.createElement !== "function") return null;`.
3. Tạo 3 offscreen canvas (`shaft` kích thước `88×128`, `capTop` và `capBot` kích thước `96×40`). Với từng canvas kiểm tra `if (!c || c === canvas) return null;` và `const cctx = c.getContext && c.getContext("2d"); if (!cctx) return null;`. Nếu lỗi ở bất kỳ bước nào thì bọc `try/catch` và trả `null` (không lưu cache nửa vời).
4. Gọi 2 hàm dựng dùng chung:
   - `paintPipeShaftTile(tctx, key, L)`: vẽ tile `88×128` trong hệ tọa độ cục bộ `(0, 0) → (PIPE_SHAFT_W, PIPE_SHAFT_H)`, bên trong dùng `save/clip/restore` + `applySurfaceGrain(tctx, key, ..., true)`.
   - `paintPipeCapArt(tctx, key, isTop, L)`: vẽ đầu mũ `96×40` trong hệ tọa độ cục bộ `(0, 0) → (PIPE_CAP_W, PIPE_CAP_H)` sao cho:
     - Với `isTop === true`: mép tiếp giáp khe bay nằm ở `y = PIPE_CAP_H` (đáy canvas mũ trên), phần cổ gối lên thân ở `y = 0..14`.
     - Với `isTop === false`: mép tiếp giáp khe bay nằm ở `y = 0` (đỉnh canvas mũ dưới), phần cổ gối lên thân ở `y = 26..40`.
5. Lưu `PIPE_ART_CACHE[key] = { shaft, capTop, capBot }` và trả về. Tổng bộ nhớ toàn bộ 9 map cố định: `9 × (88×128 + 2×96×40) × 4 byte ≈ 0.68 MB` (O(1), không bao giờ cấp phát canvas trong vòng lặp frame).

### 4.2 Blit & Crop biên ngắn (`drawPipeCachedArt`)
- Tính biên an toàn:
  - `topAvail = Math.max(0, pipe.gapY)`
  - `shaftEnd = Math.max(0, pipe.gapY - PIPE_CAP_BODY_H)`
  - `botAvail = Math.max(0, groundY - bottomY)`
  - `shaftStart = Math.min(groundY, bottomY + PIPE_CAP_BODY_H)`
- **Tile thân ống liền mạch theo pha `pSeed`:**
  - `yPhase = Math.floor(Math.abs(pSeed) * 19) % PIPE_SHAFT_H`
  - Với ống trên (`shaftEnd > 0`): lặp `dy` từ `0` đến `shaftEnd`, dùng lát nguồn `sy = (dy + yPhase) % PIPE_SHAFT_H`, `sh = Math.min(PIPE_SHAFT_H - sy, shaftEnd - dy)` để vẽ `ctx.drawImage(art.shaft, 0, sy, PIPE_SHAFT_W, sh, px - PIPE_SHAFT_BLEED, dy, PIPE_SHAFT_W, sh)`.
  - Với ống dưới (`groundY > shaftStart`): lặp `dy` từ `shaftStart` đến `groundY` tương tự (tính `sy = ((dy - shaftStart) + yPhase) % PIPE_SHAFT_H`).
- **Crop mũ khi ống rất ngắn (ví dụ `gapY = 18` hoặc `groundY - bottomY = 14`):**
  - Ống trên (`topAvail > 0`): `capDrawH = Math.min(PIPE_CAP_H, topAvail)`, vẽ phần đáy nguồn `sy = PIPE_CAP_H - capDrawH`, `sh = capDrawH` tại `dy = pipe.gapY - capDrawH` (neo khít `gapY`, không tràn lên `y < 0`).
  - Ống dưới (`botAvail > 0`): `capDrawH = Math.min(PIPE_CAP_H, botAvail)`, vẽ phần đỉnh nguồn `sy = 0`, `sh = capDrawH` tại `dy = bottomY` (neo khít `bottomY`, không tràn xuống `y > groundY`).

### 4.3 Đường Fallback Procedural (Khi `getPipeArtCache` trả `null`)
Không nhân đôi code tạo hình: khi `!art`, `drawPipe` dịch chuyển + `ctx.clip()` trực tiếp trên `ctx` và gọi lại **chính hai hàm** `paintPipeShaftTile(ctx, mapKey, L)` (theo các lát `128px` đã `clip` trong `[0..shaftEnd]` và `[shaftStart..groundY]`) và `paintPipeCapArt(ctx, mapKey, isTop, L)` (đã `clip` trong `[0..pipe.gapY]` và `[bottomY..groundY]`). Đồng thời gọi `applySurfaceGrain(ctx, selectedMap, px, ..., true)` nằm trong `save/clip/restore` riêng biệt (không bao giờ theo sau bởi `ctx.stroke()` trên path `rect` cũ), vừa giữ hình ảnh đồng nhất 100% giữa cached và fallback, vừa đáp ứng đầy đủ các assertion chuỗi và path của `tests/maps.test.js`.

### 4.4 Thứ tự Render trong `drawPipe(pipe)`
1. `if (pipe.broken) return;`
2. Lấy `const L = getMapLighting(selectedMap); const ink = L.shadowInk; const pSeed = Number(pipe.seed || 1.3);`
3. Lấy `const pipeSprite = getPipeSprite(selectedMap); const usingExternalSprite = !!(pipeSprite && pipeSprite.complete && pipeSprite.naturalWidth > 0 && pipeSprite.naturalHeight > 0);`
4. Nếu `usingExternalSprite`: gọi `drawPipeSprite9Slice(pipeSprite, px, pw, pipe.gapY, bottomY, groundY, selectedMap);`
5. Ngược lại: gọi `drawPipeCachedArt(...)` (hoặc fallback procedural dùng chung `paintPipeShaftTile` / `paintPipeCapArt`).
6. Gọi `drawPipeDynamicLayer(pipe, selectedMap, L, px, pw, bottomY, pSeed, usingExternalSprite)` để vẽ toàn bộ hoạt ảnh sống theo `worldTime`, `pSeed`, `isBreathing`, `isClosingNearMin`, `passPulse`, `streetLightPhase`:
   - Khi `usingExternalSprite === true`: **tắt** toàn bộ họa tiết động gắn chặt tọa độ procedural (hồ quang giữa 2 ngàm plasma, bánh răng trong hốc mũ, khe dung nham, gói dữ liệu kênh neon, nhánh san hô/cánh hoa đè lên ảnh PNG) để tránh lệch khung; chỉ giữ `drawMetroSignalBox` ở `metroStreet` (như hành vi cũ `game.js:17845–17848`), chớp sáng `passPulse` nhẹ ở mép khe bay và viền cảnh báo cam `isClosingNearMin` ở `mysticForest` để đảm bảo đọc rõ gameplay.
   - Khi `usingExternalSprite === false`: chạy đầy đủ lớp hoạt ảnh sống của map (với `metroStreet`, hộp đèn đã nằm trong `cap` tĩnh nên lớp động chỉ thắp sáng 3 thấu kính + visor/lá phong để tránh vẽ trùng).
7. Gọi `drawPipeSpecialStates(pipe, selectedMap, L, px, pw, bottomY, pSeed)` để vẽ `isArmored`, `isGold`/`isMidasPipe`, `glitchTimer` (tự giảm `pipe.glitchTimer -= 1` giống hành vi cũ), và tín hiệu hướng `isMoving`.

### 4.5 Tương tác Vượt Khe (`passPulse`) & Phá Hủy Ống
- Trong `addPipe()` (`game.js:4241–4259`): bổ sung field `passPulse: 0`.
- Trong vòng lặp `update()` (`game.js:15310–15331`): mỗi frame giảm:
  ```js
  if (pipe.passPulse > 0) {
    pipe.passPulse = Math.max(0, pipe.passPulse - simDt / 24);
  }
  ```
- Ngay sau `pipe.scored = true;` (`game.js:15407`): gán `pipe.passPulse = 1;` và gọi `spawnPipePassVfx(pipe, selectedMap)` sinh **5–7 hạt** tại mép khe bay `(pipe.x + pipeWidth * 0.5, gapY .. bottomY)` tái sử dụng các `kind` sẵn có trong `drawParticles` (`"leaf"`, `"windStreak"`, `"ember"`, `"feather"`, `"wisp"`, `"bubble"`, `"bolt"`, `"spark"`, `"pixel"`, `"smoke"`).
- Trong `onRoguePipeDestroyed(pipe, forceArmored)` (`game.js:24389–24528`):
  - Nhánh bị chặn bởi giáp (`pipe.isArmored && !forceArmored`): giữ nguyên 14 hạt `"spark"` + chữ `"🛡 BỌC THÉP!"`, thêm 1 `"shockwave"` nhỏ màu `#cbd5e1` (`size: 16`).
  - Nhánh phá hủy thành công (ngay sau `pipe.broken = true;`): gọi `spawnPipeBreakVfx(pipe, selectedMap, !!pipe.isArmored)` sinh **12–16 hạt** quanh thân ống trên & dưới: 6–8 mảnh `"debris"` (có `gravity: 0.16`, `rot`, `rotSpeed` theo bảng màu vật liệu map) + 5–7 hạt đặc trưng map + 1 `"shockwave"` màu chủ đạo map (`size: 20`). Khi `isArmored` bị phá, thay 3 mảnh debris sang sắc titan `#94a3b8` kèm thêm tia `"spark"`. Tất cả đi qua mảng `particles` chung (tuân thủ giới hạn `maxParticles = 160` ở `game.js:14791`).

---

## §5 Đặc tả Hình ảnh & Hoạt ảnh Sống cho Cả 9 Map Pipes

Tất cả thân & mũ đều dùng ánh sáng 3 lớp (vùng tối theo `L.shadowInk` / `L.contactShadow` → màu khối trung gian → vùng highlight/phản sáng `L.rimLight`), không dùng viền đen `#000000`/`#090d16`.

| Map | Thân tĩnh (`shaft` 88×128, seamless) | Mũ tĩnh (`cap` 96×40, cổ 14px) | Hoạt ảnh sống (`drawPipeDynamicLayer`) | Vượt khe (`passPulse` + `PassVfx`) / Phá vỡ (`BreakVfx`) |
| --- | --- | --- | --- | --- |
| **`default`** | Gốm men xanh ngọc Ghibli 5 nấc ánh sáng nắng ấm, vòng gân gốm ngang, mảng rêu xanh đậm lệch phải, hạt `mossStone`. | Mũ loe 2 tầng bo mềm có gờ hứng nắng, đốm rêu bám góc, mầm lá non nhỏ nhú khỏi mép. | Dây rêu rủ đung đưa nhẹ theo `sin(worldTime)`, giọt sương trượt chậm dọc mép bóng, dải nắng phản quang dịch nhẹ. | Pass: bung `"leaf"` xanh & `"windStreak"` dịu, lóe nắng trên mũ. Break: mảnh gốm xanh/đất nung + `"leaf"`. |
| **`hell`** | Cột đá Obsidian vát cạnh nhám bất đối xứng (nằm gọn trong bleed ±8px), mặt đá cắt khối bazan, khe dung nham 2 lớp cam-vàng phân nhánh liền mạch 128px, hạt `obsidianCrag`. | Vương miện đá răng cưa bất đối xứng viền nóng chảy cam-vàng rực ở mặt khe bay, nứt lửa ở cổ đá. | Nhịp thở ánh sáng khe dung nham, `drawGlowSprite` cam ở miệng khe, 1–2 giọt dung nham kéo sợi rơi từ ống trên, tàn lửa mảnh bay xoắn lên. | Pass: bừng khe lửa + `"ember"`. Break: mảnh đá bazan sẫm + `"ember"` + `"smoke"`. |
| **`heaven`** | Cột đá cẩm thạch ngà xanh 5 rãnh sáo sâu (bóng hõm + mép bắt sáng), đai vàng vòng nguyệt quế mảnh giữa chu kỳ 128px, hạt `veinedMarble`. | Đầu cột Ionic 2 tầng chạm vàng, 2 cuộn xoắn ốc (volute) 3 vòng mỗi bên có bóng sâu, phù điêu cánh nhỏ chính giữa. | Dải ánh nắng vàng quét chéo nhẹ qua thân, 2 dải lụa gió trắng mảnh lượn gần miệng khe, hạt sáng thánh lơ lửng chậm. | Pass: hào quang vàng ấm + `"feather"` & `"wisp"`. Break: mảnh cẩm thạch trắng/vàng + `"feather"`. |
| **`abyssalSea`** | Cọc gỗ tàu đắm ghép ván ẩm dọc, đai đồng rỉ có đinh tán 3D, 1–2 cụm hà/sò nhỏ nhô ở mép bleed, hạt `weatheredWood`. | Đế rêu ngọc phát quang bọc gỗ + bóng san hô quạt tối phía sau làm nền chiều sâu (không bake nhánh san hô tiền cảnh). | Nhánh san hô tiền cảnh đa nhánh (hồng/tím/ngọc) & sợi rong biển đung đưa mượt theo dòng hải lưu, nhịp sáng bioluminescent, 2–3 bọt khí nổi dọc thân, vệt caustic lượn sóng. | Pass: nghiêng nhánh san hô tiền cảnh theo hướng bay + `"bubble"` & `"wisp"`. Break: mảnh gỗ sẫm/san hô + `"bubble"`. |
| **`spaceStation`** | Trụ hợp kim Titan vát mặt 3D đa diện, khe tản nhiệt tối sâu, ống dẫn thủy tinh lõi cyan chính giữa thân, hạt `brushedAlloy`. | Khối phát Plasma bát giác 2 lớp giáp có 2 ngàm kẹp điện cực hai bên và lõi phát sáng ở mặt trong. | 2 hồ quang plasma Bezier dao động nhanh giữa 2 ngàm điện cực, xung sáng cyan chạy dọc ống thủy tinh lõi, `drawGlowSprite` dịu. | Pass: kích hoạt hồ quang mạnh + `"bolt"` & `"spark"`. Break: mảnh hợp kim xám xanh + `"bolt"`. |
| **`cyberCity`** | Trụ giáp Dark-Violet Chrome vát cánh tản nhiệt nhô hai bên, vi mạch khắc chìm, 2 kênh dẫn neon cyan (trái) & magenta (phải), hạt `carbonHex`. | Đầu phát holo-emitter vát cạnh sắc nét có 2 anten góc, gờ phản quang mưa. | Gói dữ liệu sáng chạy ngược chiều trên 2 kênh neon, tia scanline holo mềm quét dọc đầu mũ, micro-flicker tất định theo `pSeed`. | Pass: xung sáng neon kép + `"pixel"` cyan/magenta. Break: mảnh carbon tím đen + `"pixel"`. |
| **`mysticForest`** | Thân cây cổ thụ uốn sóng mềm chu kỳ `2π/128px`, rãnh vỏ sâu tối sáng rõ khối, cụm nấm phát quang mọc ngang mép bleed, dây leo lá tĩnh, hạt `gnarledBark`. | **Chỉ bake đài hoa xanh sẫm & cổ gỗ gối thân** (tách riêng cánh hoa đỏ và nanh ra khỏi cache để tránh vẽ đúp bóng ma). | **Vẽ sống** đài cánh hoa ăn thịt nhiều lớp đỏ thẫm vân tím co giãn mượt theo nhịp `isBreathing` + gai nanh cong màu ngà kem (rung độc lập & bật họng sáng cam-vàng khi `isClosingNearMin`) + hạt phấn phát sáng trôi quanh miệng hoa. | Pass: rung cánh hoa sống + `"wisp"` & `"leaf"`. Break: mảnh vỏ cây/cánh hoa đỏ + `"leaf"` & `"wisp"`. |
| **`clockworkRealm`** | Tháp nồi hơi đồng thau rèn búa, đai bích đinh tán 3D, ống dẫn hơi đồng phụ dọc sườn trong vùng bleed, đồng hồ áp suất mặt kính mini, hạt `rivetedBrass`. | Cổ máy bậc thang đồng tối/sáng có hốc âm chứa trục bánh răng và 2 van xả hơi nhỏ ở góc mũ. | 2 bánh răng ăn khớp có nan hoa xoay ngược chiều quanh trục hốc mũ (tốc độ ăn theo `passPulse`), làn hơi nước phì theo chu kỳ từ van xả. | Pass: quay nhanh bánh răng + `"smoke"` & `"spark"`. Break: mảnh đồng thau + `"smoke"`. |
| **`metroStreet`** | Dầm cầu thép Nhật Ghibli sơn kem ấm, giàn chéo chữ X đỏ thẫm có bản mã bu-lông góc, hạt `paintedSteel` (biển chỉ dẫn ga xanh vẽ khi `pipe.gapY > 78`). | Vỏ hộp đèn tín hiệu bo vát kim loại tối có 3 hốc tròn và mái che nắng visor cong cho từng mắt đèn (không tô đèn tĩnh để lớp động điều khiển). | Thắp sáng 3 thấu kính đèn tín hiệu có specular kính + `drawGlowSprite` nhịp thở theo `streetLightPhase`; 1–2 lá phong đỏ/cam rung gió thu bên hông trụ. | Pass: cuốn `"leaf"` lá phong đỏ/cam. Break: mảnh thép kem/giàn đỏ + `"leaf"`. |

---

## §6 Trạng thái Ống Đặc biệt (`drawPipeSpecialStates`)

Tất cả được vẽ điêu khắc theo biên dạng mũ/thân, loại bỏ hoàn toàn `fillRect`/`strokeRect` hộp vuông thô:

1. **`pipe.isArmored` (Roguelike Tầng 6+):**
   - 2 vòng kẹp giáp titan vát 8 góc (beveled octagon clamp, rộng `pw + 20` từ `px - 10` tới `px + pw + 10` để ôm trọn biên `PIPE_SHAFT_W = 88` mà không cắt vào mũ `PIPE_CAP_W = 96`) đặt đúng **cổ ống** (`gapY - 38 .. gapY - 24` ở ống trên và `bottomY + 24 .. bottomY + 38` ở ống dưới, clip gọn trong `[0..pipe.gapY]` / `[bottomY..groundY]` nếu ống quá ngắn) để không che mất đầu mũ điêu khắc (volute, ngàm plasma, scanline, nanh hoa, bánh răng, hộp đèn).
   - Gradient thép xước 3 lớp (`#334155 → #cbd5e1 → #475569`), 4 đinh tán nổi có bóng sáng, dải cảnh báo chéo vàng-tối mảnh ở mép, và một vệt sáng kim loại trượt chậm theo `worldTime`.
2. **`pipe.isGold` / `pipe.isMidasPipe` (Bounty Hunter / Midas):**
   - Viền phù điêu vàng chạm nổi (đường cong loe nhẹ rộng `pw + 20` ôm khớp 2 vùng cổ ống `gapY - 38 .. gapY - 24` và `bottomY + 24 .. bottomY + 38`, clip gọn trên ống ngắn) kèm gradient vàng ròng (`#92400e → #fde047 → #f59e0b`).
   - Vệt specular chéo chạy dọc thân (clip gọn trong thân `px + 2 .. px + pw - 2`) + 2–3 hạt thoi vàng bay nhẹ quanh miệng khe.
   - Riêng `pipe.isMidasPipe`: phủ thêm lớp nhuộm ánh vàng dịu bán trong suốt (`rgba(253, 224, 71, 0.18)`) và `drawGlowSprite` tại hai mép khe bay (xóa bỏ khung `strokeRect` trắng phẳng cũ).
3. **`pipe.glitchTimer > 0` (Cyberpunk Data Warp):**
   - Giảm `pipe.glitchTimer -= 1` như cũ (đặt bên trong `drawPipeSpecialStates`).
   - Vẽ 3 lát cắt hologram ngang lệch X bất đối xứng bằng màu cyan `#06b6d4` / magenta `#ec4899` (bán trong suốt) kèm tia nhiễu mảnh co giãn theo `glitchTimer` thay cho khung `strokeRect`.
4. **Tín hiệu động học `pipe.isMoving`:**
   - Khi `pipe.isMoving && rogueFreezeHazardTimer <= 0`, tính hướng `dir = Math.cos(worldTime * (pipe.moveSpeed || 0.03) + (pipe.movePhase || 0)) >= 0 ? 1 : -1` (di chuyển xuống/lên). Vẽ cặp mũi tên chevron năng lượng mềm phát sáng dịu cạnh gờ cổ mũ theo `L.rimLight` giúp người chơi đọc trước chiều trôi của trụ.

---

## §7 Nâng cấp 9 Hầm Tap & Glide (`drawTunnels` & `tunnelRings`)

### 7.1 Giữ nguyên Khung Test & Hitbox
Bên trong `function drawTunnels()` (kết thúc trước `function drawGusts()`):
- Giữ nguyên `const L = getMapLighting(selectedMap);`.
- Giữ nguyên literal `ctx.fillStyle = L.contactShadow; ctx.fillRect(t.x, t.gapY, t.length, t.gap);` (hợp đồng `tests/tapglide.test.js:91`).
- Giữ nguyên `applySurfaceGrain(ctx, selectedMap, ...)` (nằm trong `save/clip/restore` với `alreadyClipped = true` để an toàn tuyệt đối với `stroke()`).
- Giữ nguyên việc sử dụng `L.tunnelWallMid` và vị trí đầu phát `t.x + t.length - 10` (hợp đồng `tests/tapglide.test.js:92`).
- Không vẽ chi tiết kiến trúc tràn vào trong hành lang quá mép laser `t.gapY` / `bottomY` để giữ độ đọc chuẩn xác của tia laser (`laserPad = 2.5`).

### 7.2 Hàm `drawTunnelMapArchitecture(t, mapId, L, bottomY, botH)`
Được gọi trên vùng tường trên (`0..t.gapY`) và tường dưới (`bottomY..groundY`) đã `ctx.clip()` riêng biệt, lặp họa tiết đều mỗi `64–72px` để giữ chi phí thấp (2–3 hầm trên màn hình):

- **`default`:** Các vòm gạch đá rêu bo cung, mạch vữa nhẹ, và chùm rêu ngắn bám gờ tường sát tia laser.
- **`hell`:** Trụ đá bazan vát chéo đan xen, mạch dung nham chạy ngang phát sáng dịu, gai đá nhỏ dọc viền ngoài.
- **`heaven`:** Dãy vòm cung cẩm thạch liên tiếp có đường chỉ vàng mỏng và điểm sáng ấm giữa vòm.
- **`abyssalSea`:** Sườn ván gỗ tàu đắm đóng đinh tán, xen kẽ ô cửa tròn (porthole) phát ánh cyan sâu mờ.
- **`spaceStation`:** Khung sườn khoang tàu vát góc 45°, khe tản nhiệt cyan chạy sóng sáng tuần tự từ trái sang phải.
- **`cyberCity`:** Ray neon kép chạy dọc trần/sàn, mạch vi xử lý nhấp nháy gói dữ liệu chạy ngang.
- **`mysticForest`:** Rễ cây cổ thụ đan vòm hữu cơ + chấm nấm/hoa phát sáng nhỏ bám gần mép tường (chuyển cam cảnh báo khi `t.isBreathing && t.isClosingNearMin`).
- **`clockworkRealm`:** Tấm đồng ghép bích tán đinh + nửa bánh răng lộ ra từ rãnh tường xoay chậm ngược chiều.
- **`metroStreet`:** Giàn giằng thép chữ X đỏ trầm + đèn tường nhà ga Nhật ánh vàng ấm nhịp nhẹ.

### 7.3 Đầu phát Laser, Đèn dẫn hướng & `tunnelRings`
- **Đèn dẫn hướng dọc mép tường:** Nâng cấp thành sóng sáng chạy tuần tự từ trái sang phải theo `worldTime`, dùng màu `L.tunnelBeacon` (chuyển theo `streetLightPhase` ở `metroStreet`, cyan khi `cyberCity` glitch, cam khi `isWarnBreath`).
- **Đầu phát Laser tại `[t.x, t.x + t.length - 10]`:** Tạo dáng ngàm kẹp vát góc 3 lớp dùng `L.tunnelWallMid` và `ink`, có khe phát tia và thấu kính sáng `drawGlowSprite` nhỏ đồng màu tia laser.
- **`tunnelRings`:** Giữ nguyên kích thước va chạm `ring.radius` và độ phân biệt rõ ràng giữa vòng thường (cyan `#22d3ee`) và vòng Boost (vàng `#fde047`), bổ sung thêm 2 cung quỹ đạo mảnh xoay ngược chiều quanh vòng (`L.tunnelTrim` / trắng sáng) để tăng cảm giác sống động.

---

## §8 Hiệu năng, Fallback & Kế hoạch Kiểm thử

- **Hiệu năng:**
  - `ctx.shadowBlur`: **0** lần.
  - Offscreen cache: tối đa 9 map cố định (27 canvas nhỏ ≈ 0.68 MB, O(1)).
  - Số hạt tối đa mỗi sự kiện: `<= 7` (vượt khe), `<= 16` (phá ống), luôn chịu trần `maxParticles = 160` sẵn có tại `game.js:14791`.
  - Mọi `ctx.save()` đi cặp `ctx.restore()` chặt chẽ; mọi `applySurfaceGrain(..., true)` nằm trong vùng `clip` riêng, không rò path `rect` sang `ctx.stroke()`.
- **Kế hoạch Kiểm thử (Giai đoạn Triển khai):**
  - Tạo file test mới **`tests/pipes.test.js`** kiểm chứng:
    1. Đủ 9 map × 2 đường render (offscreen cached thật & procedural fallback khi `createElement` trả `canvas` chính).
    2. Guard an toàn với ống rất ngắn (`gapY = 18`, `groundY - bottomY = 14`) không gây lỗi hay truyền kích thước âm vào `drawImage`.
    3. Guard an toàn với `drawSuckedObjects()` (thiếu các trường optional).
    4. Toàn bộ trạng thái đặc biệt (`isArmored`, `isGold`, `isMidasPipe`, `glitchTimer`, `isMoving`, `isBreathing` + `isClosingNearMin`).
    5. `passPulse` khởi tạo/giảm đúng và `spawnPipePassVfx` sinh `<= 7` hạt trên đủ 9 map.
    6. `onRoguePipeDestroyed` nhánh giáp và nhánh vỡ thường đều gọi `spawnPipeBreakVfx` sinh `<= 16` hạt (kèm `debris`) trên đủ 9 map.
    7. Đủ 9 map cho `drawTunnels()` + `tunnelRings` (cả thường & Boost) và kiểm chứng không có `shadowBlur` mới trong `drawPipe`/`drawTunnels`.
    8. Kiểm chứng `test_applySurfaceGrain_never_overwrites_active_stroke_path` vẫn đạt 0 lỗi với cả cached lẫn fallback.
  - Chạy toàn bộ `node --check roguelike-core.js game.js sw.js` và toàn bộ 12 file test (11 file hiện có giữ nguyên + `tests/pipes.test.js`).

---

## §9 Các chi tiết giao cho Builder tự quyết

- Tọa độ control point Bezier, bán kính bo góc nhỏ và điểm dừng màu (color stop) chi tiết cho từng map miễn giữ đúng bảng màu/chất liệu mô tả ở §5–§7.
- Tốc độ pha `worldTime` cụ thể cho chuyển động rêu, bọt khí, hồ quang plasma, gói dữ liệu, bánh răng và sóng beacon hầm miễn mượt mắt, không giật.
- Số lượng hạt chính xác cho từng map trong khoảng đã chốt (`5–7` cho `spawnPipePassVfx`, `12–16` cho `spawnPipeBreakVfx`).
- Cách chia hàm nội bộ trong `game.js` (`paintPipeShaftTile`, `paintPipeCapArt`, `drawPipeDynamicLayer`, `drawPipeSpecialStates`, `drawTunnelMapArchitecture`) miễn giữ gọn, sạch, không nhân đôi code giữa cached và fallback.
