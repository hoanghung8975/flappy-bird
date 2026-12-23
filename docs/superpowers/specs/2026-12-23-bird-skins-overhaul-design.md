# Thiết Kế: Đại Tu Toàn Bộ 44 Skin Chim Slappy (56 Diện Mạo), Hoạt Ảnh, Đạn Boss Raid & Hiệu Ứng Chết

**Ngày:** 2026-12-23  
**Dự án:** `flappy-bird`  
**Phương án kỹ thuật:** Phương án A — Điêu khắc hội họa hữu cơ + Bộ đệm chất liệu/dư ảnh trong RAM + Khung xương hoạt ảnh dùng chung (thuần trong `game.js`).

---

## 1. Mục tiêu, Lý do & Phạm vi

- **Mục tiêu:** Đại tu toàn diện **toàn bộ 44 skin (56 diện mạo)** của chim Slappy ngang chuẩn mỹ thuật hội họa của 9 bản đồ và đại bác Bật Nảy gần đây, xóa bỏ hoàn toàn cảm giác hình học 2D thô cứng (thân bầu dục phẳng, mỏ tam giác 3 cạnh, hình vuông/chữ nhật dán lớp nhựa), ưu tiên **hoạt ảnh mượt mà, cá tính rõ rệt, phá cách mạnh ở các skin hiếm**.
- **Phạm vi đầy đủ (4 trụ cột đồng bộ):**
  1. **Tạo hình & hoạt ảnh hữu cơ:** `drawBirdAt`, `drawBird`, trạng thái đứng chờ (lobby/shop), thẻ phóng to 1.45× (`drawShowcaseCard`), phân thân Roguelike, chim trong nòng pháo Bật Nảy (`0.78×`) và chim khi chết (`deathBird`).
  2. **Hiệu ứng bay & biến hình:** Kỹ năng vỗ cánh (`triggerSkinFlapSkill` — bổ sung đầy đủ cho nhóm Tier 0–5), hạt vệt bay (`emitSkinTrailParticle`), dải lụa thư pháp (`drawBirdRibbonTrail`), họa tiết sau lưng (`drawSkinBackMotif` có LOD), và dư ảnh đúng dáng thật (`drawAfterimages`).
  3. **Đạn Boss Raid & hiệu ứng trúng đòn:** Muzzle flash đồng bộ skin, vệt bay riêng theo họ vũ khí, tạo hình điêu khắc Normal & Heavy khác biệt rõ cho cả 56 diện mạo (`spawnPlayerAttack`, `drawPlayerProjectiles`), và xóa sạch toàn bộ 12 khoảng trống rơi về fallback chung trong `spawnHitImpact` (gồm cả `shadowDragon`/`heavyShadowDragon`).
  4. **Hiệu ứng chết & vật phẩm văng:** Giữ đúng vật lý theo `cause` (`impact`, `bossLaser`, `bossBullet`), nâng cấp 6 `prop` cũ + bổ sung 10 `prop` điêu khắc mới, nâng cấp `glitchClone` và chớp `vaporize` theo dáng thật của chim, nâng tầm cái chết của 5 skin Tier-9 mới ngang bằng bộ 3 đời đầu.
- **Không làm (Non-goals):**
  - Không thay đổi vật lý bay, hitbox va chạm tròn (`bird.radius`, `getEffectiveBirdRadius`), giá xu, mốc điểm mở khóa (`unlockScore`), tên hiển thị hay thứ tự `skinOrder`.
  - Không thay đổi công thức sát thương/DPS/tốc độ bắn/soft-homing/overdrive của Boss Raid.
  - Không thay đổi cơ chế ẩn chim ngoài nòng và cắt miệng nòng cong trong chế độ Bật Nảy (`diveBounce`).
  - Không đổi bố cục giao diện Cửa hàng (6 thẻ/trang trên mobile/PC) hay số lượng tài nguyên ảnh tải về.
- **Điều cần tránh tuyệt đối (Anti-goals):**
  - Không dùng `ctx.ellipse(0, 0, 18, 15, ...)` tô 1 dải màu đơn làm thân chim.
  - Không dùng mỏ tam giác 3 cạnh đơn điệu hoặc kính/giáp/tia laser bằng `fillRect` thô (ngoại trừ chủ đích Pixel Art tinh xảo trên `pixelOverlord`).
  - Không dùng bầu dục/ô vuông mờ làm dư ảnh (`afterimages`) hoặc `glitchClone`.
  - Không dùng ký tự font chữ (`"𝄞"`, `"♪"`) làm thân đạn chính trong Boss Raid.
  - Không dùng `ctx.shadowBlur` mỗi khung hình (tránh sụt FPS nghiêm trọng trên mobile).

---

## 2. Ràng buộc Kỹ thuật & Hiệu năng

- **Gói gọn trong `game.js`:** Không tách file JS mới và không thêm thẻ `<script>` vào `index.html` / `sw.js`, vì toàn bộ 10 bộ test hiện tại đều nạp `roguelike-core.js` + `game.js` trực tiếp trong Node VM sandbox.
- **Ngân sách hiệu năng Mobile (60 FPS):**
  - Mục tiêu chạy mượt khi **Cửa hàng hiển thị 6 skin động cùng lúc**, trong Boss Raid dày đặc đạn, và trên máy DPR 2–3.
  - Bộ đệm offscreen (`SKIN_MATERIAL_CACHE`, `SKIN_AFTERIMAGE_CACHE`) tạo lười (lazy), kích thước gọn (`64×64` cho vân chất liệu, `96×96` cho bóng dư ảnh), không cấp phát canvas mới trong vòng lặp vẽ.
  - Giới hạn hạt cho **các hiệu ứng mới thêm** (Tier 0–5 vỗ cánh, 12 hit impact bổ sung, prop/accent mới): `<= 14` hạt/lần vỗ cánh, `<= 18` hạt/trúng đòn nặng, `<= 26` hạt/hiệu ứng chết. **Không** cắt giảm các đợt hạt đặc trưng Tier 9 đã duyệt, vòng `shockwave`, hay 20 vệt `vaporStreak` của `bossLaser` (bảo toàn toàn bộ assertion hiện có trong `tests/dualforms.test.js` & `tests/vfx.test.js`).
- **An toàn trong môi trường giả lập & không phá đường vẽ:**
  - Mọi hàm tạo offscreen canvas đều kiểm tra `typeof document !== "undefined" && typeof document.createElement === "function"` và `c && c !== canvas` (VM test trả về chính `canvas`). Nếu không khả dụng, tự hạ cấp sạch sang đường vẽ trực tiếp mà không ném lỗi.
  - `applySkinMaterial` bắt buộc bọc `save() / beginPath() / clip() / restore()` sau khi caller đã `fill()` xong, hoặc tự nhận `pathFn` để **không bao giờ** ghi đè path đang chờ `stroke()` của caller (bảo toàn bản vá `7363c2b`).
  - Không làm rò rỉ `globalAlpha`, `globalCompositeOperation`, `setLineDash` giữa các thẻ skin trong shop hoặc giữa các đối tượng trên màn hình.
- **Tương thích ngược bắt buộc (54 test hiện có):**
  - Bảo toàn chính xác toàn bộ mã `style` vũ khí Tier 9 (`ionCannon`, `heavyIonCannon`, `fusionCannon`, `heavyFusionCannon`, và các style độc nhất của 5 skin 2 dạng mới trong `tests/dualforms.test.js`).
  - Bảo toàn toàn bộ 12 `kind` hiệu ứng đặc trưng trong `tests/vfx.test.js` (`cyberMatrixGrid`, `cyberDarkRift`, `kitsunePetalSeal`, `crimsonMoonSlash`, `seraphHaloBurst`, `infernoCrackBurst`, `taijiWaveBurst`, `voidFangTear`, `shinobiWindVortex`, `shogunInkCleave`, `horusSunGlyph`, `anubisSoulVortex`).
  - Bảo toàn quy tắc `phantom` không bắn vòng `shockwave` trắng khi chết do `impact`, và mọi skin phá dáng vẫn neo tâm thân quanh `(0, 0)` để hitbox tròn và cắt miệng nòng pháo Bật Nảy chính xác.
  - Bảo toàn hàm `drawBird()` ẩn chim độc lập ở các pha `ready`, `aiming`, `charging` trong `diveBounce` và kiểm tra `holdDuration >= GLIDE_HOLD_FRAMES` trong `tapGlide`.

---

## 3. Các Phương án Đã Cân nhắc

| Phương án | Mô tả | Đánh đổi | Trạng thái |
|---|---|---|---|
| **A — Điêu khắc hữu cơ + Bộ đệm lớp** | Đường cong điêu khắc + ánh sáng 3 lớp theo `MAP_LIGHTING` + 7 vân chất liệu cache RAM + khung xương hoạt ảnh dùng chung + bóng dư ảnh cache RAM. Phá dáng từ Tier 6→9. | 60 FPS trên mobile, phản ứng vật lý tức thì (9 đuôi uốn, tách giáp, đổi sắc), 0 MB tải thêm, đồng bộ 100% 9 map. Đổi lại bề mặt theo hướng hoạt hình vẽ sạch cao cấp thay vì nét cọ tranh tay. | **Đã chọn** |
| **B — Ảnh tranh PNG tách lớp** | Vẽ sẵn PNG trong suốt tách từng bộ phận (thân, cánh, đuôi, đầu/mũ) rồi ghép động. | Đẹp như tranh minh họa nhưng ~170+ ảnh PNG (~10–20 MB), nặng cache offline PWA, lộ khớp cứng khi uốn cong/biến hình và khó đồng bộ ánh sáng 9 map. | Loại |
| **C — Lai (A cho Tier 0–8, PNG cho Tier 9)** | Dùng Phương án A cho 34 skin thường→Vĩnh Cửu, PNG tách lớp cho 10 skin Độc Tôn. | Dung lượng trung bình (~3–6 MB) nhưng dễ lệch chất liệu nét vẽ giữa Tier 8 và Tier 9, vẫn gặp bài toán khớp nối động ở Tier 9. | Loại |

---

## 4. Kiến trúc Hệ thống Mỹ thuật & Hoạt ảnh

### 4.1. Khung xương hoạt ảnh hữu cơ dùng chung (`computeBirdRigPose`)
Hàm thuần tính toán tư thế từ `(worldTime, flapPulse, bird.velocity, state, scale, transformFlash, seed = 0)` — không làm đột biến biến toàn cục:
- **Co giãn đàn hồi (Squash & Stretch):** Nén nhẹ & vươn dọc theo `flapPulse` khi vỗ, kéo dài theo hướng vận tốc khi lao nhanh; khi ở sảnh/shop/showcase có nhịp thở nhẹ `±2.8%`.
- **Khớp vỗ cánh & độ trễ 3D:** `wingAngle`, `wingFlex` (đầu lông/màng uốn trễ nhịp so với gốc vai), `farWingAngle` (cánh xa sau thân lệch pha tạo chiều sâu 2.5D).
- **Biểu cảm sống:** `eyeBlink` (chớp mắt chu kỳ tự nhiên ~3–4s bằng hàm xác định theo `worldTime`, riêng trong shop vẫn chớp lệch pha theo `seed`), `pupilX`/`pupilY` liếc nhẹ theo hướng bay lên/rơi xuống, `eyeNarrow` nheo tập trung khi rơi nhanh/lao tốc độ cao/đang `transformFlash`.
- **Mỏ 2 hàm & phụ kiện thứ cấp:** `beakOpen` hé nhẹ khi vỗ mạnh/tấn công; `tailLag` và `capeLag` trễ pha theo `bird.velocity`.
- **Phân tầng chi tiết (`detailLevel`) & hòa màu:**
  - `scale < 0.78` → `"shop"` (tắt quầng/họa tiết sau lưng quá rộng để 6 thẻ gọn mắt và nhẹ máy).
  - `0.78 <= scale < 1.25` → `"play"` (đầy đủ ánh sáng `getMapLighting(selectedMap)`, vệt lụa, motif sau lưng).
  - `scale >= 1.25` → `"showcase"` (toàn bộ chi tiết anh hùng, phát quang phụ).
  - Trả về `rimLight` và `shadowInk` lấy từ `getMapLighting(selectedMap)` khi đang chơi/ready, hoặc ánh sáng studio ấm/lạnh tương phản cao khi hiển thị trong Shop/Showcase để chim luôn nổi bật trên nền thẻ xanh đậm.

### 4.2. Bộ đệm 7 vân chất liệu (`SKIN_MATERIAL_CACHE`, `64×64`)
Hàm `getSkinMaterialTile(material)` nướng sẵn một lần vào canvas `64×64` (tất định theo hàm hash giống `bakeSurfaceGrain`):
1. `feather`: Lớp sợi lông xếp vảy mềm mịn.
2. `scale`: Mắt vảy rồng/cá đan chéo có bóng rãnh.
3. `metal`: Vệt xước hợp kim chéo + ánh phản quang mảnh.
4. `crystal`: Mảng cắt giác pha lê bắt sáng lăng kính.
5. `magma`: Rãnh đá bazan nứt rực cam ở đáy khe.
6. `silk`: Thớ lụa/linh khí uốn sóng mờ dịu.
7. `nebula`: Bụi tinh vân & đốm sao đa tầng.

Hàm `applySkinMaterial(targetCtx, material, bounds, alpha, pathFn)`: bọc `save() → pathFn() → clip() → drawImage lặp tile → restore()`, giữ tuyệt đối đường viền sạch sẽ và không phá path của caller.

### 4.3. Quy trình tô hội họa 4 lớp (`drawPainterlyPath`)
Mỗi mảng thân/cánh/mũ/đạn điêu khắc đều đi qua 4 lớp chuẩn:
1. **Khối màu chuyển sắc hướng sáng:** `createLinearGradient` 3–4 điểm dừng từ đỉnh sáng (trên–trước) xuống bóng đổ có sắc độ (không pha đen xỉn).
2. **Chất liệu phủ kín vùng clip:** Gọi `applySkinMaterial` với `alpha` dịu (`0.14–0.32`).
3. **Ánh viền & phản quang đáy:** Highlight `rimLight` mỏng dọc cạnh trên–trước + dải hắt sáng dưới bụng để vật thể nổi khối 3D trên cả map sáng lẫn map tối.
4. **Nét mực biến thiên:** Đường viền màu `shadowInk`/tông đậm hài hòa (không dùng đen chết trên skin sáng thánh thiện), độ dày gọn từ `1.1` (chi tiết phụ) đến `2.2` (bao dáng chính).

### 4.4. Thư viện Hình dáng Cơ thể, Cánh, Mặt & Phụ kiện
- **8 dáng thân điêu khắc (`drawSculptedBody`):**
  1. `songbird`: Thân chim bầu ngực ưỡn, gáy bo mượt, bụng phồng mềm (Tier 0–5).
  2. `dragon`: Thân rồng thuôn uốn chữ S, ngực vảy nổi giáp, cổ dài uy lực.
  3. `raptor`: Thân chim săn mồi khí động học, vai rộng, đầu dốc sắc bén.
  4. `mecha`: Khung giáp cơ khí vát cạnh cong công nghiệp (bo góc, không hộp vuông), khe lõi năng lượng.
  5. `sovereign`: Thân thần vương cân đối vai giáp cao, áo choàng liền mạch với cổ.
  6. `kitsune`: Thân linh thú thanh mảnh, bờm cổ bông xù, sống lưng uyển chuyển.
  7. `wraith`: Thân bóng ma/tử thần tan chảy về sau thành dải khói/vạt áo rách.
  8. `cosmic`: Thân thực thể vũ trụ có lõi hố đen/tinh thể nổi giữa các mảnh giáp lơ lửng.
  *(Riêng `pixelOverlord` dùng bộ vẽ chuyên biệt lưới tinh `16×12`, `u = 2.1`, giữ trọn bản sắc Pixel Art cao cấp).*
- **10 họ cánh có khớp (`drawArticulatedWing`):** `featheredFan`, `raptorPlume`, `dragonMembrane`, `seraphMulti`, `butterflyGossamer`, `crystalPinion`, `mechaJetwing`, `cloudScroll`, `bladeArray`, `energyField`. Mỗi cánh có gốc vai, xương chính/gân cánh, độ uốn đầu cánh `wingFlex`, và cặp cánh xa (`farWingAngle`) vẽ sau thân.
- **Mỏ & Mắt biểu cảm (`drawExpressiveBeakAndEye`):** Mỏ 2 hàm tách rời bo cong có sống mỏ bóng (hoặc mõm rồng/mặt nạ/visor điêu khắc cong theo từng archetype); mắt có tròng, đồng tử liếc, đốm sáng kép, mí chớp và nheo tốc độ.
- **Phụ kiện thứ cấp (`drawFlowingAppendage`):** Dải lụa/khăn/đuôi/xúc tu/tóc nhiều đốt Bezier thuôn dần độ rộng theo `tailLag`, thay thế hoàn toàn các đường `stroke` đều nét.

### 4.5. Dư ảnh đúng dáng thật (`SKIN_AFTERIMAGE_CACHE`, `96×96`)
- Lưu đệm bóng dáng đã nhuộm màu (`source-in`) theo khóa `${skinId}:${formKey}:${tintColor}` (riêng `rainbow`/`cosmicSovereign` lấy màu tint hiện hành hoặc dùng tối đa 6 nấc hue để không làm phình RAM).
- Khi vẽ trong `drawAfterimages()`, mỗi dư ảnh chỉ cần 1 lệnh `drawImage` kèm xoay & mờ dần.
- Ở môi trường giả lập không có offscreen canvas (Node VM), fallback sạch về vẽ silhouette rút gọn của archetype tương ứng.
- `deathBird` chế độ `vaporize` và hạt `glitchClone` cũng tái sử dụng bóng dáng thật của skin (tách kênh cyan/magenta + đường cắt scanline cho `glitchClone`) thay vì hình bầu dục cố định.

### 4.6. Quy tắc Hòa quyện Độc nhất cho `pixelOverlord` (4 Kỷ nguyên)
- Nâng từ lưới thô `10×8` (`u = 3`) lên **`16×12` (`u = 2.1`)** với bảng màu dither nhiều sắc độ, điểm sángspecular trên mỏ/mắt/mào, khung cánh 3 trạng thái vỗ mượt (`stepWing` 0–2), bóng lướt pixel:
  - `8bit`: GameBoy 4 sắc độ tinh xảo + sọc dither bụng + vệt quét LCD mờ.
  - `16bit`: Arcade 16-bit SNES có highlight kim loại, băng đô rủ 3 đốt chuyển động, hào quang vàng bậc thang.
  - `neon`: Synthwave tím–hồng–cyan + kính râm phản chiếu lướt + đuôi cột sóng âm equalizer 5 bậc mượt.
  - `glitch`: Voxel tách kênh RGB dịch pha mượt theo sin + 4 mảnh voxel nổi xoay có viền sáng + thanh xé ngang.

---

## 5. Bản Đồ Thiết Kế Toàn Bộ 44 Skin (56 Diện Mạo)

### 5.1. Nhóm Tier 0–5 (11 Skin — Dáng Chim Slappy Điêu Khắc Hữu Cơ, `songbird`)

| Skin ID | Chất liệu | Tạo hình & Hoạt ảnh nâng cấp | Vỗ cánh (`flapSkill`) mới | Đạn Boss Raid (N / H) & Hit Impact | Hiệu ứng Chết |
|---|---|---|---|---|---|
| `classic` | `feather` | Lông mào chỏm 3 sợi, bụng kem sáng mềm, cánh quạt 4 lớp lông, mỏ cong 2 hàm | Vòng gió ấm + 6 lông vàng xoay | Lông vũ điêu khắc có gân / Đại Vũ Kim Quang → bung lông & tia sáng vàng | Lông vàng rơi chậm + `featherPlume` bay xoáy |
| `ocean` | `scale` | Vảy lưng ánh nước, vây mang bên má, đuôi cá thần xòe lụa mềm, giọt bóng đỉnh đầu | Sóng bọt nước vòng + 7 bong bóng óng ánh | Mũi tên thủy lưu xoáy / Mũi lao sóng cuộn → vỡ bọt caustic xanh | Vỡ bọt ánh nước + `trident` mini hoặc vỏ sóng tan |
| `emerald` | `crystal` | Ngọc ngực đa giác cắt mặt, vương miện lá kép có gân, cánh lá ngọc phân tầng | Cơn lốc lá non + 6 tia ngọc sáng | Phi tiêu lá ngọc 4 cánh uốn / Bão ngọc cắt gió → lá & mảnh pha lê xanh | Lá bay & mảnh pha lê ngọc lấp lánh |
| `sunset` | `feather` | Lông đuôi phượng 5 dải chuyển vàng→đỏ cam uốn sóng, mào lửa nhẹ | Quầng hoàng hôn ấm + 7 tàn lửa thư pháp | Cầu lửa kéo đuôi lửa xoắn / Sao băng ráng chiều → nổ tro vàng cam | Tro lửa thư pháp & `featherPlume` cháy rực |
| `frost` | `crystal` | Mào pha lê 5 giác cắt sáng, tinh thể vai phát sáng, cánh băng bán trong suốt | Làn sương tuyết + 7 bông tuyết lục giác | Mũi tên băng nhiều mặt cắt / Mũi thương băng giá → vỡ tinh thể tuyết | Mảnh băng khúc xạ + bông tuyết rơi xoáy |
| `phantom` | `silk` | Thân khói mờ 2 lớp uốn lượn, mũ trùm tơ tím, đuôi ma trơi tan thành lụa | Sóng linh hồn tím + 6 đốm ma trơi xanh ngọc | Hỏa hồn kéo đuôi khói / Quả cầu u linh gầm sáng → tan thành khói mực tím | Bay hơi ma trơi tím-lam *(giữ luật không shockwave trắng)* |
| `galaxy` | `nebula` | Vành đai sao Thổ chia lớp sau–trước thân 3D, đốm tinh vân lấp lánh trên cánh | Xoáy thiên hà nhỏ + 7 ngôi sao băng | Sao tinh vân 4 cánh / Tiểu hành tinh vành đai → bụi sao & vòng tinh tú | Sao băng tỏa vòng + bụi tinh vân |
| `cyberpunk` | `metal` | Khung kính visor cong phản quang neon, mạch điện bo góc trên thân, cánh tấm synth vát | Xung glitch neon + 6 vạch điện cyan/hồng | Tia laser năng lượng vát nhọn / Chùm railgun kép → tia lửa điện tử & quét ngang | `glitchClone` đúng dáng chim + mảnh neon rơi |
| `magma` | `magma` | Vỏ đá bazan nứt rực sáng theo nhịp thở, mào than hồng, khói tro bốc nhẹ | Vụ phun tro nhỏ + 7 giọt dung nham cong | Tảng đá nứt rực lửa / Thiên thạch magma vỡ vỏ → mảnh bazan & văng nham thạch | Vỡ đá bazan nóng đỏ + hồ lửa bắn tung |
| `rainbow` | `silk` | Hào quang lăng kính dịu trên đầu, cánh thiên thần chuyển sắc HSL theo nhịp vỗ | Vòng cầu vồng tán sắc + 8 tinh tú đa sắc | Quả cầu lăng kính kéo dải 3 màu / Tia phổ quang → nổ cầu vồng 7 sắc | Bùng 7 sắc lăng kính + vòng tán sắc trắng |
| `royal` | `metal` | Vương miện vàng ròng chạm ngọc nổi khối 3D, áo choàng vai đỏ hoàng gia, hào quang tia cọ | Ánh kim tỏa quạt + 7 ấn sáng hoàng kim | Ngọn giáo hoàng gia chạm vàng / Đại thương báu quang → lóe ánh kim vương giả | Tung tia hoàng kim + `crown` điêu khắc nảy |

### 5.2. Nhóm Tier 6 Mythic (5 Skin — Bắt đầu phá dáng khỏi chim tròn!)

| Skin ID | Archetype / Cánh | Chất liệu | Tạo hình & Hoạt ảnh mới | Đạn Boss Raid (N / H) & Hit Impact | Hiệu ứng Chết |
|---|---|---|---|---|---|
| `shadowDragon` | `dragon` / `dragonMembrane` | `scale` | Đầu rồng mõm dài hàm sắc, sừng đôi cong có khấc, cánh dơi gân xương tím đen, đuôi 3 đốt vẫy | Cầu hắc hỏa xoáy khói / Đầu hắc long há hàm cắn sáng → nổ khói tím & vết cào | Khói tím xoáy + `horn` rồng gãy văng |
| `thunderGod` | `raptor` / `raptorPlume` | `metal` | Đại bàng lôi điện đầu mào sét, trống lôi công 6 hạt lơ lửng sau lưng, giáp vai đồng sáng | Tia sét phân nhánh vẽ mượt / Ngọn lao thiên lôi 3 lớp → giật sét & vòng hồ quang | Sét giáng tung mảnh + trống lôi vỡ sáng |
| `nebulaPhoenix` | `raptor` / `seraphMulti` | `nebula` | Phượng hoàng tinh vân cổ thon quý phái, 3 dải lụa sao Bezier nhiều sắc uốn trễ vận tốc | Sao chổi kéo 2 dải lụa tinh vân / Siêu tân tinh cánh phượng → nổ sao 4 màu | Dải lụa tan + chùm sao tinh tú đa sắc |
| `bloodMoon` | `wraith` / `butterflyGossamer` | `silk` | Huyết điểu mặt nạ trăng khuyết, áo choàng cánh hoa đỏ thẫm, lưỡi trăng xoay sau lưng | Nguyệt đao máu kéo vệt mực / Đại trảm huyết nguyệt → chém chéo & mưa cánh hoa | Vệt trảm đỏ mực + cơn mưa cánh hoa đào huyết |
| `mechaTitan` | `mecha` / `mechaJetwing` | `metal` | Chiến cơ đầu vát công nghiệp, tua-bin phản lực đôi phun plasma có lõi, tia quét đỏ mảnh | Tên lửa hợp kim cong bo khí động / Đại pháo plasma kép → khói mực + tia lửa cơ khí | Mảnh giáp titan bay + tia điện chập (`visorShard`) |

### 5.3. Nhóm Tier 7 Supreme (11 Skin — Tạo hình sinh vật/chiến thần riêng)

| Skin ID | Archetype / Cánh | Chất liệu | Tạo hình & Hoạt ảnh nổi bật | Đạn Boss Raid (N / H) & Hit Impact | Hiệu ứng Chết |
|---|---|---|---|---|---|
| `cosmicSovereign` | `sovereign` / `energyField` | `nebula` | Hoàng đế vũ trụ giáp ngà-vàng, 4 hành tinh có vành đai quay quỹ đạo 3D (2 sau, 2 trước thân), vương miện nổi | Hành tinh mini có vành đai 3D / Siêu tinh hệ xoay → sóng hấp dẫn vàng-xanh | 4 hành tinh vỡ văng + `crown` + `haloRing` |
| `voidSingularity` | `cosmic` / `energyField` | `nebula` | Giáp hắc thạch tách mảnh quanh lõi hố đen xoay, vành đĩa bồi tụ cam–tím chia lớp sau–trước | Hố đen nhỏ kéo tia hút / Siêu dị điểm uốn sáng → hiệu ứng hút vào `implosion` | Hố đen nuốt vào tâm rồi nổ bụi cam-tím |
| `celestialDragon` | `dragon` / `cloudScroll` | `scale` | Bạch kim long thần thân rồng uốn 4 đốt mềm, râu rồng uốn sóng, Long Châu xanh ngọc lơ lửng trước mõm | Long Châu tỏa 2 dải khí vàng / Đại long ấn ngọc bích → sóng khí xanh-vàng | Xoáy sóng đôi + `dragonPearl` văng sáng |
| `archangelSeraph` | `sovereign` / `seraphMulti` | `feather` | 6 cánh thần tách 3 cặp vỗ lệch pha, mũ giáp thiên sứ viền vàng, vòng halo kép trên đầu | Thương thánh có đôi cánh ở chuôi / Cơn mưa thánh quang → quầng lông trắng vàng | Mưa 20 lông vũ thánh + `haloRing` rơi xoay |
| `abyssalOverlord` | `dragon` / `dragonMembrane` | `magma` | Quỷ vương sừng đại ma, con mắt thứ 3 trên trán chớp đồng bộ, 4 cánh quỷ màng dung nham | Cầu hắc thạch kèm 3 sừng quỷ xoay / Đại cầu địa ngục rực nứt → vết nứt magma | Đá dung nham vỡ + `horn` quỷ & 2 vòng nổ |
| `quantumGlitch` | `cosmic` / `bladeArray` | `crystal` | Lõi lượng tử tách mảnh, cánh lá năng lượng cyan–magenta rời nhịp pha, bóng RGB dịch theo sin | Khối lập phương nghiêng 3D tách sắc / Rạn nứt lượng tử → nổ pixel tinh xảo | `glitchClone` đúng dáng chim + vỡ mảnh lượng tử |
| `oceanEmperor` | `sovereign` / `raptorPlume` | `scale` | Giáp vảy sóng bạc–lam, vương miện đinh ba vàng cong 3 chóp, đuôi cá rẽ quạt gân trắng, sóng cuộn sau lưng | Đinh ba thủy triều sắc nét / Đại đinh ba vòng sóng → sóng thần & bọt sáng | Vỡ bọt biển sâu + `trident` điêu khắc nảy |
| `frostMonarch` | `sovereign` / `crystalPinion` | `crystal` | Áo choàng băng bán trong suốt, 4 cánh pha lê xòe quạt góc mở theo lực vỗ, vương miện 5 chóp kim cương | Mũi thương băng pha lê cắt mặt / Đại thương bão tuyết → mảnh kính băng | Mảnh băng khúc xạ + bông tuyết tỏa rộng |
| `cyberSamurai` | `raptor` / `bladeArray` | `metal` | Mũ Kabuto xếp tầng Shikoro, sừng trăng khuyết vàng Maedate, mặt nạ Oni + khăn đỏ 2 dải bay sóng | Nhát trảm anh đào cong mực / Trảm chữ thập đỏ–hồng → cánh hoa & nhát chém | Vệt trảm lớn + `oniMask` vỡ + mưa anh đào |
| `pharaohRa` | `raptor` / `raptorPlume` | `metal` | Mũ Nemes sọc vàng–lapis ôm đầu, rắn Uraeus trên trán, cánh ưng 5 lông vàng–lam, 3 tia nhật quang sau đuôi | Mũi giáo Ankh vàng chạm ngọc / Thái Dương Ankh tỏa 6 tia → bùng nắng vàng | Hào quang sa mạc + `ankhCharm` xoay sáng |
| `sylvanQueen` | `sovereign` / `butterflyGossamer` | `silk` | Cánh bướm ngọc 2 tầng có gân lá & đốm sáng trong mờ, vòng hoa 3 bông nở khẽ, 2 dây leo đốm phấn | Hoa tinh linh 4 cánh xoay mượt / Bướm ngọc vỗ cánh bay → phấn tiên & cánh hoa | 4 bướm nâng cánh + hạt phấn xanh–hồng |

### 5.4. Nhóm Tier 8 Eternal (7 Skin — Đại tác phẩm đa tầng động)

| Skin ID | Archetype / Cánh | Chất liệu | Tạo hình & Hoạt ảnh đỉnh cao | Đạn Boss Raid (N / H) & Hit Impact | Hiệu ứng Chết |
|---|---|---|---|---|---|
| `chronosEternal` | `sovereign` / `bladeArray` | `metal` | Mũ trụ có cánh thần, ngực đồng hồ thiên văn kim quay thực, vòng bánh răng 2 tầng ngược chiều, đuôi công 3 lông đồng hồ cát | Mũi kim đồng hồ gắn bánh răng / Đồng hồ tinh tú đa vòng → `timeRing` + chữ số La Mã bay | `timeRing` vỡ + 2 `clockHand` & chữ số La Mã |
| `genesisPrimordial` | `cosmic` / `seraphMulti` | `nebula` | Thân Âm–Dương uốn cong có Ngọc Khởi Nguyên ở tâm, song cánh bất đối xứng (Thiên trắng vàng / Ma tím đen), sừng đôi Rồng–Phượng | Dải xoắn kép DNA 2 màu vàng–tím / Lõi khởi nguyên 4 nguyên tố → bùng 6 sắc tố | Vòng sáng khởi nguyên + mảnh nguyên tố 6 màu |
| `stormLeviathan` | `dragon` / `dragonMembrane` | `scale` | Thân rồng bão tố uốn sóng có gai vây vàng, sừng nhánh lôi điện, 2 cầu bão phóng tia sét xoay quỹ đạo | Nanh sét bão tố cắt cạnh / Đầu rồng bão tố há hàm phóng sét → hồ quang & sóng ngọc | Sét đôi + 2 vòng xung xanh–vàng + `horn` |
| `eclipseReaper` | `wraith` / `butterflyGossamer` | `silk` | Mũ trùm sâu che nửa mặt, mắt lưỡi liềm lam lạnh, áo choàng rách 2 lớp, lưỡi hái linh hồn đung đưa theo lực vỗ | Lưỡi hái đoạt hồn có vệt lam / Song hái cắt chéo → `implosion` hắc ám + chém lam | `implosion` đen–lam + `scythe` điêu khắc quay |
| `astralMecha` | `mecha` / `mechaJetwing` | `metal` | Mũ giáp Gundam bo vát + sừng V-Fin vàng sắc, ngực khiên đa giác lõi sáng, 4 cánh phản lực chữ V bung rộng khi vỗ | Tia photon bo tròn 3 lớp năng lượng / Chùm pháo laser phễu hội tụ *(bỏ `fillRect`)* → tia lửa + sóng cyan | `bladeCross` xanh–trắng + `visorShard` + giáp vỡ |
| `sacredQilin` | `kitsune` / `cloudScroll` | `scale` | Sừng pha lê cong có vòng hào quang, bờm lửa ngũ sắc 4 lớp trễ pha, vảy ngọc bích viền vàng, mây lành nâng dưới thân | Ngọc Tứ Linh lục bảo ánh vàng / Ấn Kỳ Lân 5 nguyên tố xoay → bùng 5 sắc linh khí | Khói mây lành + `dragonPearl` & tia ngũ sắc |
| `celestialMaestro` | `sovereign` / `raptorPlume` | `silk` | Mũ chóp xanh đêm dải ruy-băng vàng sao, thân áo đuôi tôm điểm tinh tú, cánh phím đàn điêu khắc cong, 3 dòng khuông nhạc uốn sin | Vòng cung sóng âm vàng–tím kèm nốt vẽ path / Ấn khóa Sol điêu khắc *(bỏ font text)* tỏa 3 sóng âm | Sóng âm kép + `musicNote` điêu khắc bay lượn |

### 5.5. Nhóm Tier 9 Độc Tôn & Thành Tựu (10 Skin — 22 Diện Mạo)

Mỗi skin giữ nguyên cơ chế chuyển dạng (`E` / chạm 2 ngón, `transformFlash` tách lớp/tụ sáng), giữ nguyên `style` vũ khí và 12 `kind` hiệu ứng chữ ký bắt buộc trong test. **Quyết định kiến trúc:** 9 hàm vẽ riêng hiện có (`drawImmortalPhoenix`, `drawSymbioteWeaver`, `drawBladeSovereign`, `drawCyberPrime`, `drawKitsuneSpirit`, `drawCelestialFallen`, `drawTwinDragon`, `drawShinobiShogun`, `drawAnubisHorus`) được **giữ cấu trúc dáng riêng và nâng cấp tại chỗ** (gắn `computeBirdRigPose`, `applySkinMaterial`, `drawPainterlyPath` rim/shading, xóa khối `fillRect` thô, thêm chớp mắt/hàm cong, sửa 2 elip phẳng của `spider`) thay vì viết lại hoàn toàn trên khung chung; cột *Archetype / Cánh* bên dưới dùng làm khóa phân loại & dáng dự phòng cho `SKIN_AFTERIMAGE_CACHE` / môi trường VM.

| Skin ID (Dạng) | Archetype / Cánh | Chất liệu | Nâng cấp tạo hình, chuyển dạng & hoạt ảnh | Đạn Boss Raid (N / H) & Hit Impact | Hiệu ứng Chết (đồng bộ props) |
|---|---|---|---|---|---|
| `immortalPhoenix` (`solar` / `azure`) | `raptor` / `seraphMulti` | `feather` / `crystal` | 5 dải đuôi uốn Bezier có mắt phượng phát quang, 7 lông cánh xếp ngói xòe khớp vai, mào 3 lông cong mượt, ánh viền lửa/băng | Lông phượng lửa / Chim phượng lao rẽ gió *(hoặc Băng phượng + 4 mảnh tinh thể xoay)* | `phoenixWingBurst` + `featherPlume` lửa/băng + vòng nổ |
| `symbioteWeaver` (`spider` / `venom`) | `raptor` / `butterflyGossamer` (spider) · `wraith` / `dragonMembrane` (venom) | `silk` / `scale` | Spider: bỏ chồng 2 elip phẳng, điêu khắc thân khí động học dệt lưới tơ cong theo khối, cánh tơ trong mờ. Venom: thân cơ bắp uốn cong, 4 xúc tu Bezier biến thiên độ rộng, hàm nanh cong điêu khắc | Tơ nén kéo sợi / Lưới tơ 8 nan sương · Mũi dịch đen / Hàm Venom có xúc tu quất | `webBurst` / `symbioteLash` + bọt mực hoặc tia sáng 3 màu |
| `bladeSovereign` (`divine` / `abyssal`) | `sovereign` / `bladeArray` | `metal` / `magma` | Divine: giáp bạch kim viền vàng có vát khối ngực, 5 thánh kiếm điêu khắc rãnh sáng & 2 hộ thể kiếm xoay 3D. Abyssal: giáp hắc thiết nứt đỏ, 5 ma kiếm răng cưa & mắt quỷ sắc | Thánh kiếm bạch kim bo rãnh *(bỏ `fillRect` chuôi)* · Lưỡi ma kiếm răng cưa xoáy đỏ–tím | `bladeCross` + 5 `sword` rơi xoay · 3 nhát trảm + `implosion` |
| `pixelOverlord` (`8bit` / `16bit` / `neon` / `glitch`) | **Grid `16×12` (`u = 2.1`)** | Dither pixel | Nâng cấp lưới tinh đa sắc độ, 3 frame vỗ cánh, băng đô/equalizer/voxel xoay mượt, viền màu từng kỷ nguyên (không dùng đen chết trên `8bit`) | Nâng cấp 4 cặp vũ khí pixel sắc nét đúng bảng màu từng kỷ nguyên + nổ `pixelShockwave` kép | `pixelShockwave` + hạt pixel rơi + chữ `"GAME OVER"` / `"SYSTEM CRASH!"` đúng bản sắc |
| `cyberPrime` (`prime` / `nemesis`) | `mecha` / `mechaJetwing` | `metal` | Bỏ hoàn toàn các khối `fillRect` ngực/mặt/đại bác cũ; điêu khắc giáp bo vát công nghiệp, kính buồng lái vát nghiêng phản quang, lưới tản nhiệt cong, pháo Fusion & kiếm Energon điêu khắc sắc sảo | `ionCannon`/`heavyIonCannon` · `fusionCannon`/`heavyFusionCannon` *(giữ nguyên tên style & companion salvo)* → `cyberMatrixGrid` / `cyberDarkRift` | 2 vòng nổ + `visorShard` + giáp vỡ + tia sét |
| `kitsuneSpirit` (`celestial` / `crimson`) | `kitsune` / `cloudScroll` | `silk` / `magma` | 7 đuôi Bạch Hồ / 9 đuôi Xích Hồ uốn đa đốt Bezier có vân lông, mặt nạ cáo tinh xảo bên thái dương, bùa Ofuda hoặc trăng khuyết sau lưng | `celestialFoxfire` / `heavyCelestialFoxfire` · `crimsonFoxfire` / `heavyCrimsonFoxfire` → `kitsunePetalSeal` / `crimsonMoonSlash` | Vòng nổ + `kitsuneBell` nảy xoay + cánh hoa / tàn lửa |
| `celestialFallen` (`angel` / `demon`) | `sovereign` / `seraphMulti` (angel) · `dragon` / `dragonMembrane` (demon) | `feather` / `magma` | Angel: giáp trắng vàng thanh tao, vòng halo kép, thánh thương lơ lửng rung nhẹ. Demon: sừng đại quỷ cong nứt lửa, cánh rách gân đỏ cam, vương miện vỡ | `angelLance` / `heavyAngelLance` · `demonCrescent` / `heavyDemonCrescent` → `seraphHaloBurst` / `infernoCrackBurst` | Angel: `haloRing` + `featherPlume` · Demon: `horn` + đá magma & tro |
| `twinDragon` (`jade` / `obsidian`) | `dragon` / `cloudScroll` (jade) · `dragon` / `dragonMembrane` (obsidian) | `scale` / `crystal` | Sừng hươu phân nhánh điêu khắc, vảy nổi theo đường cong sườn, râu rồng uốn sóng, Long Châu/Hắc Châu xoay 3D quanh ngực | `jadeDragonOrb` / `heavyJadeDragonOrb` · `obsidianDragonFang` / `heavyObsidianDragonFang` → `taijiWaveBurst` / `voidFangTear` | `dragonPearl` văng + sét đôi / mảnh hắc thạch + vòng xung |
| `shinobiShogun` (`shinobi` / `oni`) | `raptor` / `silk` (shinobi) · `sovereign` / `bladeArray` (oni) | `silk` / `metal` | Bỏ `fillRect` ở băng trán/khẩu trang/song kiếm; điêu khắc băng trán cong ôm đầu, khăn đôi lụa bay sóng, giáp O-yoroi nhiều lá bo cong, mặt nạ Oni có sừng & song katana cong lưỡi sắc | `rasenShuriken` / `heavyRasenShuriken` · `oniBloodSlash` / `heavyOniBloodSlash` → `shinobiWindVortex` / `shogunInkCleave` | Shinobi: `shuriken` xoay + lốc gió · Oni: `oniMask` vỡ + nhát trảm mực |
| `anubisHorus` (`horus` / `anubis`) | `raptor` / `raptorPlume` (horus) · `sovereign` / `silk` (anubis) | `metal` / `crystal` | Horus: cánh 4 tầng lông vàng–lapis xòe chuẩn, sừng bò ôm Đĩa Mặt Trời 3D, mắt Horus sắc nét. Anubis: tai chó rừng thon điêu khắc rãnh sáng, băng xác ướp bán trong suốt, quyền trượng Ankh phát sáng | `horusSolarEye` / `heavyHorusSolarEye` · `anubisSoulFang` / `heavyAnubisSoulFang` → `horusSunGlyph` / `anubisSoulVortex` | Horus: `haloRing` + nắng vàng · Anubis: `ankhCharm` + linh hồn tím–ngọc |

---

## 6. Hệ thống Đạn Boss Raid & Hiệu ứng Trúng Đòn Đồng bộ

- **Muzzle flash & vệt bay đồng bộ (`spawnPlayerAttack`, `drawPlayerProjectiles`):**
  - Muzzle flash lấy đúng bộ màu `(color1, color2)` và `kind` đặc trưng của từng skin (lông, bọt, băng, sét, tia mực, pixel cho `pixelOverlord`).
  - Vệt bay đạn (Pass 1) giữ 3 lớp độ tương phản cao trên mọi nền map, nhưng phân hóa kiểu nét: `silk/wave` (uốn mượt), `ember/ink` (thuôn sắc), `energy/beam` (gọn sáng), `pixel` (bậc thang vuông cho `pixelOverlord`).
- **Tạo hình đạn Normal vs Heavy điêu khắc:**
  - Mọi nhánh `drawPlayerProjectiles` thay bỏ khối `fillRect` thô (đạn `photonBeam`, `divineSword` chuôi kiếm, `mechaMissile` thân tên lửa, `quantumCube` vuông phẳng) bằng đường cong điêu khắc + `drawPainterlyPath` / highlight 2 lớp, và thay ký tự font `"𝄞"`, `"♪"` trên `soundWave` bằng khóa Sol & nốt nhạc vẽ đường cong Bezier sắc nét.
- **Xóa sạch 12 khoảng trống `spawnHitImpact`:**
  - Hiện tại 12 skin (13 mã đạn) rơi về nhánh `else` chung chung (`ghostFlame`, `neonLaser`, `galaxyStar`, `rainbowOrb`, `royalSpear`, `shadowDragon`/`heavyShadowDragon`, `nebulaComet`, `mechaMissile`, `cosmicPlanet`, `celestialPearl`, `seraphSpear`, `abyssalOrb`). Thiết kế mới thêm nhánh riêng cho cả 12 skin và nâng chuẩn tương phản + heavy shockwave/motif cho toàn bộ 56 diện mạo.

---

## 7. Hệ thống Hiệu ứng Chết & Vật phẩm Văng

- **Giữ nguyên 3 cơ chế chết (`cause`):** `impact` (`deathBird` nảy lăn), `bossLaser` (`vaporStreak` bay ngang sang trái), `bossBullet` (vỡ bung tại chỗ theo hình nón hướng đạn). Riêng `phantom` giữ luật không có vòng `shockwave` trắng khi va chạm `impact`.
- **16 vật phẩm văng điêu khắc (`particle.kind === "prop"`):**
  - *6 prop cũ được nâng cấp hội họa:* `crown`, `scythe`, `sword`, `clockHand`, `trident`, `butterfly`.
  - *10 prop mới đồng bộ các họ skin:* `horn`, `featherPlume`, `visorShard`, `dragonPearl`, `haloRing`, `oniMask`, `kitsuneBell`, `ankhCharm`, `shuriken`, `musicNote`.
- **Dáng thật khi tan biến & nhân bản lỗi:**
  - `glitchClone` vẽ bằng bóng dáng cache thật của skin (tách kênh cyan/magenta + vạch xé ngang) thay vì `ellipse(18, 14)`.
  - Chế độ `vaporize` trên `deathBird` phủ chớp theo dáng thật của skin thay vì hình bầu dục trắng cố định.
- **Nâng cấp cái chết 5 skin Tier-9 mới:** `kitsuneSpirit`, `celestialFallen`, `twinDragon`, `shinobiShogun`, `anubisHorus` (cùng `cyberPrime`) bổ sung vật phẩm điêu khắc văng & hiệu ứng chữ ký đồng bộ dạng hiện hành (ví dụ: `kitsuneBell`, `haloRing`/`horn`, `dragonPearl`, `shuriken`/`oniMask`, `ankhCharm`, `visorShard`).

---

## 8. Chi tiết Giao lại cho Bước Triển khai (Left to Builder) & Các Quyết định Mặc định

- **Quyết định mặc định của kiến trúc:**
  1. Giá trị ngưỡng LOD được khóa ở `< 0.78` (`"shop"`), `0.78..1.24` (`"play"`), `>= 1.25` (`"showcase"`). Khớp trực tiếp với kích thước gọi hiện tại trong `game.js`: shop mobile `0.68`, shop PC `0.72`, nòng đại bác `0.78`, sảnh `0.82`, bay `1.0`, showcase `1.45`.
  2. **Phạm vi `drawSkinBackMotif`:** Mở rộng chữ ký thành `drawSkinBackMotif(skinId = equippedSkin, bScale = 1, centerX = bird.x - 4, centerY = bird.y)` kèm chốt LOD (`if (bScale < 0.78) return;`), tiếp tục phụ trách 6 skin 2 dạng có motif (`cyberPrime`, `kitsuneSpirit`, `celestialFallen`, `twinDragon`, `shinobiShogun`, `anubisHorus` — nâng cấp hội họa, bỏ `fillRect` trên bùa Ofuda) và gọi thêm trong `drawShowcaseCard` (`1.45×`). Các phụ kiện sau lưng của Tier 6–8 được vẽ trực tiếp trong `drawBirdAt` và ẩn gọn khi `pose.detailLevel === "shop"` để tránh trùng lặp.
  3. Cache vật liệu `64×64` (7 tile) và cache bóng dư ảnh `96×96` (nướng lười theo skin/dạng/màu đang dùng; giới hạn tối đa 48 mục LRU đơn giản để không bao giờ phình RAM).
  4. Toàn bộ hàm mới đặt gọn trong `game.js` ngay trước `drawBirdAt` và nhóm helper VFX hiện tại, dùng lại `drawGlowSprite`, `drawSmokeSprite`, `getMapLighting`, `emitDeathBurst`, `triggerPostFxPulse`.
- **Để mở cho người triển khai:**
  - Tọa độ điểm điều khiển Bezier cụ thể, số lượng răng cưa/đốt cánh, điểm dừng màu HSL vi chỉnh và lượng hạt chi tiết cho các hiệu ứng mới thêm trong ngân sách mobile (`<= 14` vỗ cánh mới, `<= 18` trúng đòn nặng mới, `<= 26` hiệu ứng chết mới — không tính `shockwave`, hiệu ứng chữ ký Tier 9 đã có hay 20 vệt `bossLaser` `vaporStreak`).
