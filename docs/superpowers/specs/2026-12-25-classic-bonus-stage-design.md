# Thiết Kế Cải Tiến Bonus Stage — Chế Độ Cổ Điển (Phương Án C)

- **Ngày:** 2026-12-25
- **Phạm vi:** Bonus Stage trong chế độ Cổ Điển (`selectedMode === "classic"`) trên toàn bộ 9 bản đồ (`default`, `hell`, `heaven`, `abyssalSea`, `spaceStation`, `cyberCity`, `mysticForest`, `clockworkRealm`, `metroStreet`).
- **Tệp nguồn chính:** [game.js](../../../game.js) (không thêm script ngoài vào `index.html`, không thêm ảnh tĩnh vào `sw.js`).

---

## 1. Mục Tiêu & Lý Do (Intent & Why)

Khắc phục triệt để 3 điểm yếu người chơi đã nêu ở Bonus Stage hiện tại:
1. **Quá thô sơ:** Cổng chỉ là 3 dải màu phẳng, bên trong chỉ phủ một lớp tint mờ lên nền map cũ và thả xu trôi ngang tĩnh, không có chiều sâu, không có vật phẩm tương tác hay chuỗi combo.
2. **Xu ăn được quá ít:** Skin bậc cao có giá `500–10.000` xu, trong khi mỗi vòng bonus cũ chỉ rải ~`30–36` xu mệnh giá `1` (thực tế ăn ~`15–25` xu) và không leo thang theo mốc điểm hay độ khó.
3. **Scale bất ổn giữa PC/Mobile & tốc độ bay:**
   - Xu cũ sinh cố định ở `bird.x + 220`, khiến trên màn rộng PC xu bật đột ngột giữa màn hình.
   - Tường cổng cũ quét toàn chiều rộng `W` trong `48` frame cố định nên trên PC nhanh gấp ~`3×` Mobile, rất khó chọn tầng.
   - Chiều rộng đội hình xu cũ nhân theo `speed`, trong khi chiều cao cố định, làm hình ngôi sao/trái tim/vương miện bị kéo dẹt ở tốc độ cao hoặc cổng Siêu Tốc, đồng thời dễ cắt cụt đợt 2 của Jackpot.

---

## 2. Mục Tiêu, Phi Mục Tiêu & Rào Chắn (Goals / Non-Goals / Anti-Goals)

### Goals
- **Hướng 1 — Tiệc kho báu an toàn + Kỹ năng giữ chuỗi:** Không bao giờ chết hoặc bị phạt thua trong `bonusPhase === "portal"` hoặc `"active"`.
- **Scale & nhịp chuẩn trên mọi viewport:** Thời gian đọc/chọn cổng đồng đều (`~1.33s`) từ `W = 420` (Mobile) đến `W = 1320` (PC); đội hình xu luôn trượt vào mượt từ rìa phải (`W + 40`), khóa tỉ lệ ngang/dọc theo khung bay an toàn, không bao giờ cắt cụt đợt 2.
- **Kinh tế xu thực chất:** Vòng 1 khoảng `80–130` xu, Vòng 2–4 khoảng `130–240` xu, Siêu Cổng Jackpot mốc 100 khoảng `400–650+` xu (nhân theo độ khó Dễ/Vừa/Khó).
- **3 tầng cổng cân bằng + Jackpot:** Mỗi cổng có bản sắc khuếch đại riêng, không để `magnet` đè bẹp `standard`/`turbo`.
- **9 chiều không gian & cơ chế đặc sản cho 9 bản đồ** thông qua 1 engine lõi dùng 4 nhóm prop tái sử dụng (`burst`, `gate`, `modifier`, `field`) + bảng cấu hình `BONUS_MAP_THEMES`.
- **Quà mang về màn Cổ Điển:** Đạt **Hạng S (`>= 85%`)** nhận thêm 1 **Khiên Hộ Mệnh** (`bonusShield`) đỡ 1 lần va ống/chướng ngại vật khi quay lại màn chơi chính.

### Non-Goals
- Không thay đổi luật chơi của `roguelike`, `bossRaid`, `tapGlide`, `diveBounce`.
- Không thêm file JS mới vào `index.html` hoặc ảnh PNG/JPG mới vào `sw.js` (giữ nguyên danh sách precache `v9`).

### Anti-Goals
- **Cấm tuyệt đối `ctx.shadowBlur`** trong mọi hàm vẽ bonus mới (giữ 60fps mobile).
- **Cấm dùng vòng tròn khuyết nở bung** (`shockwave`, `timeRing`, `implosion`, `pixelShockwave`).
- **Cấm giết người chơi** khi chạm Thiên Thạch Pha Lê, rìa trên/dưới hoặc bất kỳ prop nào trong Bonus Stage.
- **Cấm phá vỡ 95 test hiện có**, đặc biệt là `test_bonus_round_optimizations` trong `tests/features.test.js`.

---

## 3. Các Phương Án Đã Cân Nhắc (Approaches)

| Phương án | Mô tả | Đánh đổi | Quyết định |
|---|---|---|---|
| **A — Tân trang chuẩn mực & sửa scale** | Giữ khung 3 cổng cũ, sửa 3 lỗi scale, thêm 3 bậc xu, combo, nền sáng | Gọn nhất nhưng lối chơi bên trong vẫn chỉ ăn xu thuần | Loại |
| **B — Chiều không gian kho báu tương tác** | Toàn bộ A + 3 cổng khác hẳn nhau (Rương / Từ trường / Vòng gia tốc) + Hạng S tặng khiên | Sâu sắc, dễ bảo trì nhưng các bản đồ dùng chung 1 bộ vật phẩm | Loại |
| **C — 9 biến thể theo 9 bản đồ trên 1 engine lõi** | Toàn bộ B + bảng `BONUS_MAP_THEMES` cho 9 không gian nền & 9 cơ chế đặc sản dùng 4 primitive prop | Cần thiết kế kỹ để cân bằng cả 9 map, bù lại bản sắc tối đa và không nhân bản logic | **Đã chọn & duyệt** |

---

## 4. Kiến Trúc Chi Tiết (4 Trụ Cột)

### Trụ cột 1: Engine Scale & Thời Gian Đồng Nhất (PC / Mobile / High Speed)
- **Hằng số cổng:**
  - `PORTAL_SUCTION_FRAMES = 24` (`0.4s` khe nứt hút toàn bộ ống & xu cũ).
  - `PORTAL_SWEEP_FRAMES = 80` (`~1.33s` quét từ `portalStartX` đến đúng `bird.x` trên mọi chiều rộng `W`).
  - `PORTAL_DURATION = 104` (`24 + 80`).
  - `RIFT_SUCTION_TIME = 24` (giữ đồng bộ với logic cũ).
- **Quỹ đạo cổng (`getPortalStartX()` & `getPortalX()`):**
  - `getPortalStartX() = Math.min(W - 55, Math.max(bird.x + 260, bird.x + Math.min(560, W * 0.62)))`.
  - Khi `elapsed <= PORTAL_SUCTION_FRAMES`: đứng ở `portalStartX`.
  - Khi `elapsed > PORTAL_SUCTION_FRAMES`: nội suy tuyến tính `t = Math.min(1, (elapsed - PORTAL_SUCTION_FRAMES) / PORTAL_SWEEP_FRAMES)` từ `portalStartX` tới `bird.x`.
  - Hết `portalTimer <= 0`, nếu chưa `portalPassed`, lấy tầng theo độ cao `bird.y` hiện tại (hoặc `jackpot` nếu `isJackpotPortal`) rồi vào `"active"`.
- **Khung bay an toàn (`getBonusPlayBand()`):**
  - `spanY = Math.max(260, Math.min(390, Math.round(groundY * 0.64)))`.
  - Căn giữa trong khoảng an toàn `[78, groundY - 48]` (kẹp chặt nếu `groundY` thấp). Trả về `{ topY, botY, spanY, midY }`.
- **Đội hình xu không nảy giữa màn & không kéo dẹt:**
  - Điểm vào chuẩn: `startX = W + 40` (luôn trượt mượt từ rìa phải ở cả `W = 420` và `W = 1320`).
  - Chiều ngang mỗi đợt `patternWidth = Math.round(spanY * 2.25)` (~`680–860px`), **khóa theo `spanY`, tuyệt đối không nhân theo `speed`**.
  - `computeBonusWaveDuration(startX, totalTravelSpan, effSpeed, mode)` tính:
    `Math.max(minDur, Math.ceil((startX - bird.x + totalTravelSpan + 90) / Math.max(0.5, effSpeed)))`
    với ngưỡng tối thiểu `standard: 330`, `magnet: 300`, `turbo: 300`, `jackpot: 510`.
  - Mọi đợt xu được nắn mượt trong `[0.06, 0.94]` của `spanY` theo dạng cung/sóng/dải dễ bay để đạt `80–100%` ngay cả khi không chọn Nam Châm.

### Trụ cột 2: 3 Tầng Cổng Cân Bằng + Siêu Cổng Jackpot (Mốc 100, 200...)
| Cổng | Tốc độ | Thời lượng tối thiểu | Tầm hút nền | Đặc điểm khuếch đại |
|---|---:|---:|---:|---|
| `standard` (**KHO BÁU**) | `1.0×` | `330f` (`5.5s`) | `84px` | `2×` số vật phẩm/rương đặc sản của map + tăng tỷ lệ Ngọc Kim Cương |
| `magnet` (**NAM CHÂM**) | `1.0×` | `300f` (`5.0s`) | `255px` | Từ trường xoáy rộng + nhiều dải xu xếp lớp, tối ưu giữ Combo & ăn trọn Hạng S |
| `turbo` (**SIÊU TỐC**) | `1.3×` | `300f` (`5.0s`) | `96px` | 2 đợt xu liền mạch + **Vòng Gia Tốc** (`+36f` / `0.6s`, `+5` Combo, bắn Ngọc Ruby) |
| `jackpot` (**JACKPOT x3**) | `1.25×` | `510f` (`8.5s`) | `265px` | Hội tụ cả 3: hút rộng + Vòng Gia Tốc + 2 đợt xu bậc cao + **Siêu Rương Hoàng Kim** cuối chặng |

### Trụ cột 3: 9 Chiều Không Gian & Cơ Chế Đặc Sản (`BONUS_MAP_THEMES`)
Xây dựng trên 4 primitive prop tái sử dụng trong mảng `bonusProps`:
- `burst`: Chạm vào đập mở/phá hủy an toàn, nổ mưa xu (hoặc xu tự tìm về chim `homing: true`) + tùy chọn cộng Combo / cộng tiến độ Hạng S.
- `gate`: Bay xuyên qua kích hoạt gia tốc/thời gian/trọng lực nhẹ/hệ số `x2` hoặc cộng Combo.
- `modifier`: Kích hoạt biến đổi toàn cục có thời hạn (nâng bậc xu phía trước, nhân bản dải xu song song + `x2`, đóng băng đồng hồ đếm ngược).
- `field`: Vùng khí/gió kéo ngang nâng nhẹ độ cao hoặc gom xu trên/dưới về trục bay của chim.

| Map ID | Tên chiều Bonus | Bảng màu bầu trời (trên → dưới / accent) | Prop đặc sản & Cơ chế |
|---|---|---|---|
| `default` | Kho Báu Cầu Vồng | `#1d4ed8 → #f59e0b` / `#fde047` (cầu vồng trôi) | **Rương Gỗ Cổ Điển** (`burst`, 14–18 xu) + **Sao Cầu Vồng** (`modifier`, nâng `+1` bậc xu phía trước trong `150f`) |
| `hell` | Lò Luyện Hoàng Kim | `#450a0a → #d97706` / `#fb923c` (tàn lửa bay) | Xu Lửa mặc định (`2/4/6`) + **Cột Khí Nóng** (`field`, nâng nhẹ) + **Lõi Hỏa Diệm** (`burst`, 16–22 Xu Lửa) |
| `heaven` | Vườn Mây Thánh Điện | `#1e3a8a → #fef08a` / `#fde68a` (luồng sáng chéo & lông vũ) | **Vòng Gió Thiên Thần** (`gate`, trọng lực `0.85×` & `+60px` tầm hút trong `120f`) + **Chén Thánh** (`burst`, mưa Ngọc + `+0.05` tiến độ Hạng S) |
| `abyssalSea` | Rặng Ngọc Trai Biển Sâu | `#083344 → #0d9488` / `#67e8f9` (caustics & bong bóng) | **Vỏ Sò Ngọc Trai** (`burst`, nở chuỗi Ngọc Trai nổi bọt khí `buoyant: true`) + lực nổi `0.82×` êm |
| `spaceStation` | Vành Đai Thiên Thạch | `#0f172a → #4c1d95` / `#38bdf8` (tinh vân & sao warp) | **Thiên Thạch Pha Lê** (`burst`, tông phá an toàn nổ 10–14 Pha Lê `homing` + `+3` Combo) + **Vòng Plasma** (`gate`) |
| `cyberCity` | Kho Dữ Liệu Neon | `#0b0724 → #6d28d9` / `#22d3ee` & `#ec4899` (lưới synthwave & mã số) | **Khối Dữ Liệu Glitch** (`modifier`, nhân bản 1 dải xu song song phía trước + bật `2×` xu trong `120f`) |
| `mysticForest` | Vườn Nấm Đom Đóm | `#064e3b → #3b0764` / `#5eead4` (đom đóm lập lòe) | **Trái Phép Nở Rộ** (`burst`, giải phóng Đom Đóm Xu `homing` + tăng `+40%` tầm hút trong `150f`) |
| `clockworkRealm` | Xưởng Bánh Răng | `#291506 → #b45309` / `#fbbf24` (bánh răng đồng & bụi vàng) | **Đồng Hồ Cát** (`modifier`, đóng băng bộ đếm ngược `bonusTimer` trong `90f`) + **Bánh Răng Đồng** (`burst`, tỏa vòng cung xu) |
| `metroStreet` | Lễ Hội Lá Đỏ | `#7c2d12 → #f59e0b` / `#ef4444` (lá phong xoay gió) | **Cổng Đèn Xanh** (`gate`, bật `2×` xu trong `120f` + **Gió Lá Phong** `field` gom xu về độ cao chim) |

### Trụ cột 4: Kinh Tế Xu 3 Bậc, Combo, Đánh Giá Hạng & Khiên Hạng S *(đã cân bằng chống lạm phát)*
- **3 bậc xu (`coinTier`):**
  - `1` (**Xu Vàng `★`**): base `1` (Địa Ngục `2`).
  - `2` (**Ngọc Ruby `♦`**): base `2` (Địa Ngục `3`).
  - `3` (**Kim Cương `✦`**): base `3` (Địa Ngục `4`).
  - `isJackpot === true` có `coinTier`: `1/2 → 2` (Địa Ngục `3`), `3 → 3` (Địa Ngục `4`); không có `coinTier` giữ base `3` (tương thích ngược `tests/features.test.js`).
- **Combo (`bonusCombo`, `bonusMaxCombo`, `bonusComboTimer`, `bonusCoinFrac`):**
  - Hệ số theo bậc: `0–14 → 1.0×`, `15–29 → 1.15×`, `30–49 → 1.3×`, `50+ → 1.5×`.
  - Cộng gộp với buff giá trị (`glitchCube` / `greenLightGate`: `+0.5×` trong `90f`), trần cứng `2.0×`, dùng bộ tích lũy phần dư `bonusCoinFrac` thay vì `Math.round()`.
  - Sau `90` frame không ăn xu: giảm nhẹ `10` điểm (lùi 1 bậc), **không bao giờ xóa trắng về 0** đột ngột.
- **Quy tắc tương thích bắt buộc với `tests/features.test.js`:**
  - `BONUS_DIFFICULTY_MULT` (`easy: 1.0`, `normal: 1.1`, `hard: 1.25`) nhân vào mật độ/cơ hội bậc cao khi sinh đợt và **tổng thưởng cuối màn trong `endBonus()`**, **KHÔNG** nhân trực tiếp vào từng lần gọi `collectCoin()` đơn lẻ khi `bonusCombo === 0` và `bonusValueMultTimer <= 0`.
  - Do đó `collectCoin({ isJackpot: true })` mặc định luôn cộng đúng `+3` xu.
- **Giới hạn mật độ đợt & leo thang vừa phải (`bonusRoundCount = 1, 2, 3...`):**
  - Số xu/đợt kẹp gọn: `standard`/`magnet` `26–32` xu, `turbo` & `jackpot` `18–22` xu/đợt (`2` đợt); `roundExtra = Math.min(4, bonusRoundCount - 1)`.
  - Mức xu thực tế mục tiêu: Vòng 1 `~50–90` xu, Vòng 3 `~60–110` xu, Jackpot mốc 100 `~170–230` xu (Địa Ngục Khó `~280–360` xu).
- **Trần an toàn bộ đếm ngược:**
  - `BONUS_TIMER_HARD_CAP = 720` (`12s`), mọi lần cộng giờ từ Vòng Gia Tốc (`+30f`) phải kẹp `<= BONUS_TIMER_HARD_CAP`.
  - `bonusFreezeTimer` (Đồng Hồ Cát) chỉ đóng băng trừ `bonusTimer`, bản thân nó vẫn giảm theo `dt` và không bao giờ cộng dồn vô hạn (kẹp tối đa `150f`).
- **Đánh giá Hạng & Khiên Mang Về (`endBonus()`):**
  - `clearRate = Math.min(1, bonusCoinsCollected / Math.max(1, bonusCoinsSpawned) + bonusRankProgressBoost)`.
  - **Hạng B (`< 0.60`):** `+5%` thưởng ăn sạch.
  - **Hạng A (`0.60–0.84`):** `+10%` thưởng ăn sạch.
  - **Hạng S (`>= 0.85` và `bonusCoinsSpawned >= 10`):** `+20%` thưởng ăn sạch + gán **`bonusShield = true`**.
  - Khoản thưởng thêm cuối màn = `Math.round(bonusCoinsEarned * (clearBonusPct + (diffMult - 1) * 0.5))` (cộng vào `wallet`, `saveCollection()`, cộng vào `totalEarned` hiển thị).
  - Bất tử đệm thoát màn: `shieldInvuln = Math.max(shieldInvuln, 72)` (`1.2s`).
  - Hiện `bonusSummaryBanner` gọn ở phía trên (`~160f`, không chặn điều khiển) VÀ vẫn đẩy floatingText `"🎉 BONUS +" + totalEarned + " XU!"` để bảo toàn test cũ.
- **Cơ chế `bonusShield` trong màn Cổ Điển:**
  - Độc lập với `heavenShield` (nếu có cả 2 thì tiêu thụ `bonusShield` trước hoặc sau `shieldInvuln`, cụ thể thứ tự: `shieldInvuln` → `bonusShield` → `heavenShield` → `rewindCharges`).
  - Chặn 1 lần va ống, thiên thạch (`spaceStation`) hoặc quả lắc (`clockworkRealm`), phá vỡ chướng ngại vật đó và bật `shieldInvuln = 48` kèm hiệu ứng hạt vàng-ngọc (không dùng `shockwave`/`timeRing`).
  - Hiển thị vòng bảo vệ màu vàng-ngọc dịu quanh chim và được tính trong `hasActiveBirdBuffOrShield()`.
  - Reset `bonusShield = false` trong `startGame()` và `resetBonusState()`.

---

## 5. Giao Diện (HUD) & Trải Nghiệm Hình Ảnh

- **Nền Bonus (`drawBonusBackground()`):** Vẽ riêng theo `BONUS_MAP_THEMES[selectedMap]`, thay cho lớp `drawBonusTint()` đục cũ; `drawBonusTint()` chỉ còn vignette biên mềm mỏng để tăng độ nổi của xu/chim và chuyển cảnh khi mới vào màn.
- **Tường Cổng (`drawPortalWall()`):** Vẽ khe nứt năng lượng xoáy đa lớp + tường cổng 3 tầng có vệt dẫn sáng khóa đúng tầng chim đang ở, khung/font tự scale theo `tierH` và `W`.
- **3 bậc xu (`drawCoin()`):**
  - Vàng `★` (`#ffd43b`), Ruby `♦` (`#f43f5e`, cắt giác kim cương), Kim Cương `✦` (`#38bdf8 → #e0f2fe`, lấp lánh 4 cánh); dùng `drawGlowSprite` mềm thay `shadowBlur`.
- **HUD Bonus (`drawBonusUI()`):**
  - Responsive `pillW = Math.min(290, W - 36)` căn giữa tại `y = 122` (không đè điểm/nút trên Mobile `W = 420`).
  - Hiển thị: Tên cổng + tag map, bộ đếm ngược (đổi màu xanh băng `❄` khi Đồng Hồ Cát đóng băng), tổng xu hiện có, huy hiệu **Combo `x1.25 / x1.5 / x2.0`**, thanh tiến độ thời gian + mini-bar `%` Hạng S (`85%` đánh dấu).
  - Các badge nhỏ góc dưới pill khi đang có buff tạm: `OVERCLOCK x2`, `NÂNG BẬC`, `GÓI GIÓ`, `LỰC HÚT+`.
- **Banner tổng kết (`drawBonusSummaryBanner()`):** Gọn phía trên (`y = 124`, fade mượt `160f`), không che chim, hiển thị Hạng (`S / A / B`), Tổng Xu, Max Combo, và tag `🛡 +1 KHIÊN` nếu đạt S.

---

## 6. Những Điểm Để Kỹ Sư Triển Khai Tự Quyết

- Chi tiết đường cong tọa độ cụ thể của 20 mẫu đội hình xu (`0..19`) miễn sao nằm gọn trong `[0.06, 0.94]` của `spanY`, liền mạch dễ bay và đa dạng hình thái.
- Tốc độ trôi parallax của các chi tiết nền phụ (đám mây, lưới synthwave, lá phong, bong bóng, bánh răng).
- Vị trí chính xác của badge phụ bên dưới pill HUD miễn sao không chạm vào `bird.y` phổ biến hoặc vượt khỏi `W`.
