# Project Rules (`flappy-bird`)

Các quy tắc sau **luôn áp dụng** cho mọi tác vụ có chỉnh sửa code hoặc cấu hình trong dự án này (không áp dụng cho câu hỏi thuần túy chỉ đọc):

1. **Kiểm tra bắt buộc trước khi hoàn thành:**
   - Chạy kiểm tra cú pháp (`node --check roguelike-core.js`, `node --check game.js`, `node --check sw.js`) và toàn bộ bộ test (`node --test tests/roguelike.test.js tests/tapglide.test.js tests/pwa.test.js`).
   - Chỉ được phép tiếp tục sang bước Git khi **tất cả** kiểm tra cú pháp và test đều **pass** (exit code `0`).

2. **Tự động Commit & Push lên GitHub (`origin/main`):**
   - Nếu thư mục dự án là một Git repository, có thay đổi trong `git status`, và đã cấu hình remote `origin` (`git remote get-url origin` thành công): tự động chạy `git add`, `git commit -m "<mô tả ngắn gọn bằng tiếng Việt/Anh>"` và `git push origin main` mà không cần hỏi xác nhận lại.

3. **Rào chắn an toàn:**
   - **Không** commit/push khi bất kỳ kiểm tra cú pháp hoặc test nào fail, hoặc khi có xung đột git (`merge`/`rebase` conflict).
   - Luôn báo rõ trong tóm tắt cuối cùng mã commit đã push (kèm nhánh/remote), hoặc nêu rõ lý do chưa push (ví dụ: chưa `git init`, chưa cấu hình remote `origin`, test fail, hoặc thiếu quyền mạng/xác thực).
