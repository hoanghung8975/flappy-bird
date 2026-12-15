# Roguelike Fusion Preview, PC Viewport & First-Pipe Pacing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** (1) Hiển thị mô tả đầy đủ của thẻ Combo Thần Thoại khi hover trên PC hoặc bấm nút cạnh thẻ trên Mobile trong bảng chọn thẻ Roguelike; (2) Phóng to khung chơi trên PC cho vừa vặn màn hình mà vẫn sắc nét; (3) Rút ngắn khoảng cách từ lúc bấm Chơi đến ống đầu tiên trên cả PC và Mobile.

**Architecture:** Mở rộng trực tiếp trên `styles.css` và `game.js` mà không thay đổi hệ tọa độ logic `W × H` để hitbox/vật lý giữ nguyên; kiểm chứng bằng `tests/roguelike.test.js` và `node --check`.

**Tech Stack:** Vanilla JS (HTML5 Canvas 2D), CSS3, Node.js `node:test`.

## Global Constraints
- Không làm lệch hitbox, vận tốc, hoặc tọa độ bấm chuột (`handlePointer` vẫn ánh xạ `getBoundingClientRect()` về hệ tọa độ logic `W × H`).
- Giữ nguyên cơ chế Classic, Boss Raid, Tap-Glide, `roguelike-core.js` và toàn bộ khóa `localStorage`.
- Tôn trọng Ponytail `full`: sửa tối giản, không thêm lớp trừu tượng thừa.

## Review Focus
1. **DPR vs CSS scale trên màn hình PC 100% scaling:** Dùng chung biến `canvasRenderScale` ở cả `resizeCanvas()` và `draw()` (`ctx.setTransform`).
2. **Khoảng trống lớn sau ống đầu tiên trên PC widescreen (`W = 1244`):** `seedInitialPipes()` rải chuỗi ống cách đều `getLevel().spacing` từ `firstX` đến `W + 25` và cập nhật `spawnDistance`.
3. **Bấm nhầm chọn thẻ khi mở xem Combo trên Mobile:** Nút info nằm bên cạnh phải thẻ (ngoài hitbox thẻ), được hit-test trước vòng lặp chọn thẻ; khi modal mở thì chạm/Space/Escape chỉ đóng modal.
4. **Tooltip PC bị tràn mép màn hình hoặc che nút Đổi thẻ:** Tooltip hover clamp trong `[12, W - 12]` và `[12, H - 12]`, vẽ sau nút Reroll.
5. **Trạng thái hover/modal bị kẹt:** Reset `rogueHoverCardIndex`, `roguePreviewMythicId`, `rogueDraftInfoBounds` ở `startGame()`, `goHome()`, `openRogueDraft()`, `pickRogueCard()` và `pointerleave`.

---

### Task 1: Phóng to khung chơi trên PC vừa màn hình & giữ độ nét
- [x] RED: `test_pc_viewport_scaling` trong `tests/roguelike.test.js`
- [ ] GREEN: Cập nhật `styles.css` và `resizeCanvas()`/`draw()` dùng `canvasRenderScale` và `cssScale`
- [ ] Verify: `node --check game.js; node --test tests/roguelike.test.js`

### Task 2: Rút ngắn khoảng cách đến ống đầu tiên khi bắt đầu chơi
- [ ] RED: `test_first_pipe_pacing` trong `tests/roguelike.test.js`
- [ ] GREEN: Cập nhật `addPipe(initialX)`, thêm `seedInitialPipes()`, gọi trong `startGame()`
- [ ] Verify: `node --check game.js; node --test tests/roguelike.test.js`

### Task 3: Xem mô tả thẻ Combo Thần Thoại khi Draft (Hover PC + Nút bên cạnh Mobile)
- [ ] RED: `test_rogue_fusion_preview_pc_and_mobile` trong `tests/roguelike.test.js`
- [ ] GREEN: Hover tracking + `drawRogueFusionTooltip` + mobile `rogueDraftInfoBounds` & `drawRogueFusionModal` + input/reset guards
- [ ] Verify: `node --check roguelike-core.js; node --check game.js; node --test tests/roguelike.test.js`
