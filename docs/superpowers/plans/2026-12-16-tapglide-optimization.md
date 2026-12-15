# Tap-Glide (Vượt Hầm) Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Làm cho chế độ Vượt Hầm mượt, công bằng, dễ đọc trên mọi map/màn hình (PC & Mobile), tách tăng tốc khỏi điểm vòng năng lượng, và bổ sung thưởng Hoàn Hảo Hầm.

**Architecture:** Tối ưu trực tiếp trong `game.js` (không thêm file/thư viện thừa), bổ sung bộ kiểm thử `tests/tapglide.test.js`.

**Tech Stack:** Vanilla JS (HTML5 Canvas 2D), Node.js `node:test`.

## Global Constraints
- Không ảnh hưởng hành vi của `classic`, `roguelike`, `bossRaid`, hoặc khóa `localStorage`.
- Không dùng `shadowBlur` trong `drawTunnels`/`drawGusts` để giữ 60fps.
- Tôn trọng Ponytail `full`: sửa gọn, đúng trọng tâm, xóa dead code `tunnelSpawnDist`.

## Review Focus
1. **Tách tốc độ khỏi điểm Vòng Năng Lượng:** `tunnelsCleared` reset ở `startGame()` & `goHome()`, chỉ tăng khi vượt hầm.
2. **Gió xoáy không tạo thế chết chắc:** Hướng gió căn theo chênh lệch độ cao giữa 2 hầm, vận tốc chim trong gió được clamp.
3. **Không kẹt trạng thái giữ phím:** Reset `isHoldingInput = false; holdDuration = 0;` ở `KeyP`, `pauseButton`, `visibilitychange`, `blur`, `goHome`, `endGame`.
4. **Chuỗi hầm đầu tiên trên PC widescreen (`W = 1244`):** `seedInitialTunnels()` đặt hầm đầu quanh `bird.y` và rải tiếp đến `W + 50`, không sinh gió trước hầm đầu.
5. **Đồng nhất hằng `GLIDE_HOLD_FRAMES = 6`:** Dùng chung cho vật lý lướt (`update`), vệt gió (`drawBird`), và briefing (`getBriefingData`).

---

### Task 1: Vật lý lướt, tách tăng tốc theo `tunnelsCleared` & vá lỗi kẹt input
- [ ] RED -> GREEN `tests/tapglide.test.js` & `game.js`

### Task 2: Sinh hầm công bằng, `seedInitialTunnels()` & cân bằng luồng gió
- [ ] RED -> GREEN `tests/tapglide.test.js` & `game.js`

### Task 3: Công bằng hitbox, thưởng Hoàn Hảo Hầm & khử trùng lặp `syncHighScores`
- [ ] RED -> GREEN `tests/tapglide.test.js` & `game.js`

### Task 4: Đồ họa hành lang hầm, nhãn gió, HUD & Briefing
- [ ] RED -> GREEN `tests/tapglide.test.js` & `game.js`
