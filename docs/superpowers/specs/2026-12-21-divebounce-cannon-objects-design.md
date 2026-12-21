# Thiết Kế: Đại Bác 9 Map Hoạt Hình, Fix Chim Chui Trong Nòng, Nén Phồng 0.12s & Object Bật Nảy

## 1. Mục tiêu & Ràng buộc
- **Mục tiêu:** Sửa triệt để lỗi chim hiển thị ngoài nòng pháo; nâng cấp toàn bộ đại bác, cú khai hỏa 3 nhịp (0.12s nén → bùng nổ → phóng vút) và các object trong chế độ **Bật Nảy (Bouncemasters)** theo phong cách **vui nhộn, đàn hồi mạnh** đồng bộ bảng màu hội họa 9 map.
- **Không đổi:** Hitbox va chạm, khoảng cách rải vật thể thưa, cân bằng nâng cấp và camera zoom-out màn hình ngang hiện tại.
- **Tương thích:** Giữ `launchDiveBounce()` gọi trực tiếp được từ cả `aiming` và `charging` để bảo toàn test cũ; thao tác chạm của người chơi (`triggerDiveSlam`) đi qua pha nén 0.12s (`DIVE_CHARGE_FRAMES = 7.2`).

## 2. Phương án đã cân nhắc
- **Phương án 1:** 1 đại bác hoạt hình dùng chung cho cả 9 map + đầy đủ fix chim chui nòng, nén 0.12s và nâng cấp object. Nhanh gọn nhưng kém đồng bộ với 9 bức nền hội họa đã nâng cấp.
- **Phương án 2 (Đã chọn):** Toàn bộ Phương án 1 **cộng thêm đại bác biến hóa theo 9 map (`DIVE_CANNON_THEMES`) và đường ngắm parabol chấm bi** uốn cong theo quỹ đạo thực. Chấp nhận thêm phần thiết kế 9 vỏ pháo để chế độ Bật Nảy trọn vẹn và ăn khớp với từng bản đồ.

## 3. Các thành phần chính
1. **Fix chim chui trong nòng 3 lớp:**
   - Ẩn chim bay độc lập trong `drawBird()` khi ở `state === "ready" || state === "playing"` và `divePhase === "aiming" || divePhase === "charging"`.
   - Trong hệ tọa độ xoay của nòng pháo: *Lớp 1* lòng nòng tối sâu → *Lớp 2* chim đặt đúng trục nòng (`birdLocalX` thụt sâu vào khi nén 0.12s) → *Lớp 3* vành miệng nòng trước đè lên thân dưới chim.
2. **Đại bác 9 map & Đường ngắm parabol:**
   - 9 bộ màu/hoa văn `DIVE_CANNON_THEMES` (`default`, `hell`, `heaven`, `abyssalSea`, `spaceStation`, `cyberCity`, `mysticForest`, `clockworkRealm`, `metroStreet`).
   - Đường ngắm 8 chấm bi cong parabol xuất phát từ đúng miệng nòng, chuyển vàng rực & phình nhẹ khi đi qua vùng góc hoàn hảo 45°.
3. **Hoạt ảnh khai hỏa 3 nhịp (0.12s):**
   - `charging` (`7.2` frame): khóa ngay góc & lực tại lúc chạm; nòng rụt ngắn -22%, phình ngang +26%, dây mồi rút ngắn cháy rẹt, chim thụt sâu vào trong.
   - `blast`: chớp lửa răng cưa 2 lớp + vòng khói tròn (`diveSmokeRings`) ngay miệng nòng, giá pháo & bánh xe bật nảy (`diveCannonHopY`).
   - `launch tumble`: trong 28 frame đầu chim kéo giãn theo vận tốc & xoay lộn vui nhộn kèm lông vũ/sao bung theo màu skin.
4. **Object Bật Nảy sống động:**
   - **Bạt nhảy 9 map:** lò xo dao động tắt dần (`springPhase`) tạo độ nảy quá đà (squash → bật cao → rung nhẹ) + hạt văng đúng từng map.
   - **Vòng tăng tốc trên không:** bỏ chữ `"⚡+VX"`, thay bằng cổng vòng gió/năng lượng kép + 2 mũi tên chevron trượt xuyên tâm + hiệu ứng bung nở (`diveRingBursts`).
   - **Tên lửa & Rương báu:** tên lửa đặt trên giá phóng nghiêng có tia mồi, khi cưỡi có vòng khói mây xoáy & vệt nén gió mũi; rương báu rung lắc lấp lánh, mở nắp tung 6 đồng xu bay vòng cung (`diveDebris`).
   - **Bẫy 9 map:** khi húc vỡ sẽ khựng 2 frame (`hitStopTimer = 2`) và tung 6 mảnh vỡ xoay tròn đúng màu chất liệu bẫy từng map.
   - **Xu & Cột mốc:** xu dùng `drawCoin()` xoay 3D đồng bộ; cột mốc `100m` & cờ `BEST` dùng viền `shadowInk` và `rimLight` theo từng map.
