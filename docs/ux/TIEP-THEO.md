# SFides — Bàn giao Bước 8 (đã hoàn tất)

Cập nhật: 19/12/2026 · Zip gần nhất: `SFides_ux8_8_1.zip` (8.8.1: ghi đúng điều kiện phím Esc trong hai bản hướng dẫn); trước đó `SFides_ux8_8_0.zip` (8.8: sửa nhãn Lock Sem ở bản English) sau bản chốt `SFides_ux8_7_6.zip` (8.7: ảnh Việt/Anh, hướng dẫn 2 ngôn ngữ, README) — **Bước 8 xong, đổi giao diện hoàn tất**; trước đó `SFides_ux8_6_0.zip` (xong 8.1 co giãn · 8.2 phóng 125–150% · 8.3 bàn phím · 8.4 tương phản · 8.5 chuyển cảnh nhẹ · **8.6 bảng kiểm cuối mới**; `npm test` 118 bộ đạt).
Quy ước làm việc: mỗi bước nhỏ một zip riêng, không gộp; đặt tên `SFides_ux8_X_0.zip`; chạy lại toàn bộ test trước khi đóng zip.

## Bước 8.6 — XONG (`docs/BANG-KIEM-CUOI.md` làm lại ngày 19/12/2026)
- Smoke: bấm 103 nút, 0 lỗi (số cũ là 58). Mục A: 119/119 bước đạt. 102 bài `check-*` đều đạt. Mục D mới: 5 bộ kiểm Bước 8 (co giãn, phóng to, bàn phím, tương phản, chuyển cảnh) đều đạt.
- Lỗi tìm thấy khi chạy lại đều nằm ở BÀI KIỂM, không ở mã app (mã app giữ nguyên, không đổi dòng nào trong `src/`):
  - 3 bài Sự Kiện (`check-su-kien-the`, `-phu-huynh`, `-tien-do`) dựng sự kiện bắt đầu lúc 8:00 hôm nay, nên chỉ đạt khi chạy trước 8 giờ (quá giờ thì app đúng khi tự chuyển "đang diễn ra"). Đổi giờ mẫu thành 23:59 hôm nay.
  - `check-tu-dien-lichhoc`, `check-tu-dien-lop` thiếu bước bấm tab con (Lịch học / Bảng điểm); `check-tu-dien-chot` đếm nút hộp thoại bằng `.fixed` trong khi hộp thoại nay là `.sf-modal.is-open`.
  - 6 bài cũ `check-lop`, `-diem`, `-diemdanh`, `-dethi`, `-lichhoc`, `-chungnhan` (viết trước Bước 5) in dòng LỖI nhưng vẫn thoát mã 0, nên phải xem nội dung `.out` chứ không chỉ mã thoát. Thêm `tools/lib/tab-tu-dong.js`: tự bấm tab con chứa điều khiển trước khi thao tác (như người dùng thật).
- `tools/bang-kiem.js`: số bộ test lấy từ `package.json`, thêm mục D, thêm tên tab con ở mục B, hai việc thử tay mới ở mục C (Windows phóng 125–150%, máy yếu).
- Chạy lại: `NODE_PATH` có playwright/xlsx/acorn → `npm run vendor && npm run build` → `REPORT=test-output/kiem-nut/smoke.json node tools/smoke.js` → `sh tools/chay-kiem-nut-lo.sh` (lặp tới khi hết) → `node tools/bang-kiem.js test-output/kiem-nut`. Sau khi chạy xong hãy tìm cả `grep -l '^LỖI' test-output/kiem-nut/*.out`.

## Bước 8.7 chia nhỏ (mỗi phần một zip)
| Phần | Việc | Trạng thái |
|---|---|---|
| 8.7.1 | Sửa `tools/chup-anh-huong-dan.py` cho menu trái + tab con, thêm dữ liệu mẫu (bài học, lịch, điểm); chụp lại 12 ảnh tiếng Việt `docs/anh/01…12` | **xong** (ux8_7_1) |
| 8.7.2 | Thêm ảnh chế độ tối và ảnh đổi ngôn ngữ: `13-che-do-toi`, `14-nut-sang-toi-ngon-ngu`, `15-doi-ngon-ngu` (đã chèn tạm vào hướng dẫn để `docs.test.js` đạt) | **xong** (ux8_7_2) |
| 8.7.3 | Chụp bộ tiếng Anh 15 ảnh vào `docs/anh/en/` (`python3 tools/chup-anh-huong-dan.py en`); `docs.test.js` bỏ qua thư mục con và kiểm `en/` cùng tên tệp với bộ Việt | **xong** (ux8_7_3) |
| 8.7.4 | Viết lại `HUONG-DAN-SU-DUNG.md` (menu trái, thanh đầu trang, sáng/tối, ngôn ngữ, phím tắt Alt+1…6, Thao tác, 4 ô thống kê, 6 tab con); đã trỏ sang `.en.md` | **xong** (ux8_7_4) |
| 8.7.5 | Viết `HUONG-DAN-SU-DUNG.en.md` (15 ảnh `anh/en/`, nhãn lấy từ giao diện English đang chạy; `docs.test.js` kiểm ảnh, nhãn khớp từ điển, hai bản trỏ nhau) | **xong** (ux8_7_5) |
| 8.7.6 | README (liên kết bản tiếng Anh, phím tắt, cách chụp ảnh vi/en), `docs/giao ly.md` (đánh dấu xong), chạy `npm test`, đóng zip chốt `SFides_ux8_7_6.zip` (đặt số 8_7_6 cho cùng dãy 8_7_x, không dùng 8_7_0) | **xong** (ux8_7_6) |

Ghi chú 8.7.1: `docs/anh` còn dùng ảnh theo tên cũ (01…12) nên `docs.test.js` vẫn đạt; hướng dẫn chữ vẫn mô tả giao diện cũ cho tới 8.7.4. Chạy script cần `npm install --ignore-scripts`, `npm run vendor`, `npm run build` và Playwright cho Python.

## Bước 8.7 — XONG (nội dung kế hoạch ban đầu, giữ để tham khảo; đã làm theo bảng chia nhỏ 8.7.1–8.7.6 ở trên)
`docs/HUONG-DAN-SU-DUNG.md` còn mô tả giao diện cũ (thanh nút trên cùng: Tài khoản, Đồng bộ, Đổi mật khẩu, Đăng xuất; ba tab). Cần viết lại cho giao diện mới và có bản tiếng Anh.
1. Sửa `tools/chup-anh-huong-dan.py` cho giao diện mới: menu trái (`[data-nav=lop|sukien|dangky|soho|dongbo|taikhoan|maytest]`), 6 tab con (`[data-gl-subtab=attendance|lesson|student|grade|exam|schedule]`, thẻ `#glAttendanceArea`, `#glLessonCard`, `#glStudentCard`, `#glGradeCard`, `#glExamCard`, `#glScheduleCard`), hộp Đồng bộ / Tài khoản / Kiểm tra máy mở từ menu, đăng xuất qua `[data-shell-user]` → `[data-shell-act=logout]`, nút sáng/tối `[data-shell-act=theme]`, nút ngôn ngữ `[data-shell-lang]`. Script cũ còn chọn thẻ theo `div.rounded-lg.bg-parish-surface` — đã lỗi thời. Cần `npm run vendor` (có CSS/biểu tượng) và Playwright.
2. Chụp ảnh tiếng Việt ghi đè `docs/anh/*.png` (01 lần đầu … 12 đăng ký), thêm ảnh chế độ tối và ảnh đổi ngôn ngữ; chụp bộ tiếng Anh vào `docs/anh/en/` (bấm 🌐 trước khi chụp). Chỉ dùng dữ liệu giả.
3. Viết lại `HUONG-DAN-SU-DUNG.md` (menu trái, Lớp Giáo Lý + 6 tab con, nút "Thao tác", sáng/tối, đổi ngôn ngữ, phím tắt: Tab đầu tiên → "Chuyển tới nội dung chính", Alt+1…Alt+6 mở mục menu, mũi tên đổi tab con, Esc đóng hộp thoại) và thêm `HUONG-DAN-SU-DUNG.en.md` dùng thuật ngữ trong `docs/ux/THUAT-NGU-GIAO-LY.md` (Rước Lễ lần đầu, Thêm Sức…). Bản in A4 và chứng nhận vẫn tiếng Việt.
4. Cập nhật `README.md` (liên kết tới bản tiếng Anh, phím tắt) và `docs/giao ly.md` (đánh dấu Bước 8 xong). Chạy `npm test` (có `docs.test.js` kiểm liên kết/ảnh) → đóng zip `SFides_ux8_7_0.zip`.

## Ghi chú đã biết
- Đã sửa ở 8.8: nút "Khóa Sổ / Mở Khoá HK1/HK2" nay hiện "Lock Sem 1/2", "Unlock Sem 1/2" ở bản English (từ điển `i18n-tu-dien.js`, test `i18n-quet-lop1` cập nhật theo, ảnh `anh/en/06-bang-diem.png` chụp lại).
- Test cũ bị sửa có chủ ý: `co-gian.test.js` (minHeight 480), `paleta.test.js` (màu chữ phụ và `--parish-green` đổi để đạt 4.5:1).
- Cửa sổ Electron nhỏ nhất 900 × 480 (laptop 1366×768 phóng 150% chỉ còn ~911×512 điểm CSS).
- `khung.js` không được chứa `.click(` (test 3.1) — dùng `select(key, true)`.

- Phím Alt+N: menu hiện tối đa 6 mục (mục **Sổ Hộ** bị ẩn, mở bằng nút Sổ hộ trong tab Học Viên), nên hướng dẫn ghi Alt+1…Alt+6 (mã `khung.js` cho tới Alt+9 theo số mục đang hiện).

## Việc còn lại sau khi Bước 8 xong (không thuộc đổi giao diện)
- Thử tay trên máy thật theo `docs/BANG-KIEM-CUOI.md` mục C: camera, Google Drive/thư mục chung, in giấy, Lưu PDF chứng nhận, Windows phóng 125–150%, máy yếu; bản Windows (6.5) và macOS (8.4) của `docs/giao ly.md`.
