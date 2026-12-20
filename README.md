# SFides
App quản lý lớp giáo lý chạy offline (Windows trước, sau đó macOS). Kế hoạch: `docs/giao ly.md`.

## Hướng dẫn cho người dùng
- `docs/HUONG-DAN-SU-DUNG.md` — hướng dẫn sử dụng nhanh (có ảnh minh họa)
- `docs/HUONG-DAN-SU-DUNG.en.md` — bản tiếng Anh của hướng dẫn sử dụng (ảnh trong `docs/anh/en/`)
- `docs/HUONG-DAN-SAO-LUU-KHOI-PHUC.md` — sao lưu và khôi phục dữ liệu
- `docs/BANG-KIEM-CUOI.md` — bảng kiểm cuối: nút đã thử, kết quả, việc còn phải thử tay (tạo lại: `sh tools/chay-kiem-nut.sh`)
- `docs/HUONG-DAN-CAP-NHAT.md` — cập nhật phiên bản mà không mất dữ liệu
- `docs/HUONG-DAN-MO-APP-LAN-DAU.md` — cảnh báo khi mở app lần đầu (Windows/Mac)
- `docs/HUONG-DAN-CAI-MAC.md` — cài đặt và chạy trên máy Mac từng bước (chọn chip, tải `.dmg`, mở lần đầu, camera, dữ liệu, đồng bộ, cập nhật, gỡ, sự cố)

**Giao diện mới (menu trái, sáng/tối, Việt/Anh):** Bước 0–8 của kế hoạch đổi giao diện đã xong; tiến độ từng bước ở `docs/ux/KE-HOACH-CHIA-BUOC.md`, ghi chú bàn giao ở `docs/ux/TIEP-THEO.md`.

**Phím tắt:** Tab (lần đầu) → "Chuyển tới nội dung chính" · Alt+1…Alt+6 mở các mục menu theo thứ tự đang hiện · ← → đổi tab con (Home/End về đầu/cuối) · Esc đóng hộp thoại. Nút sáng/tối và nút 🌐 đổi ngôn ngữ ở góc phải thanh đầu trang (lưu theo máy). Chi tiết: mục 3 trong hướng dẫn sử dụng.

Chụp lại ảnh minh họa sau khi giao diện đổi (cần Playwright, `npm install --ignore-scripts`, `npm run vendor`, `npm run build`):
- `python3 tools/chup-anh-huong-dan.py` → ảnh tiếng Việt vào `docs/anh/`
- `python3 tools/chup-anh-huong-dan.py en` → ảnh tiếng Anh vào `docs/anh/en/`

## Thử giao diện (chưa cần Electron)
Đẩy mã lên GitHub → tab Actions → lượt "Kiem thu" → tải `sfides-ban-thu` → giải nén → mở `index.html` bằng Chrome/Edge.
Hoặc trên máy có Node: `npm install && npm run vendor`, rồi mở `src/renderer/index.html`.
Lần mở đầu tiên app hiện màn hình nhập thông tin giáo xứ + tạo quản trị viên (3.1). Muốn thử lại từ đầu: xóa dữ liệu trang (F12 → Application → Local Storage → xóa `sfides_db`).
Bản thử lưu dữ liệu trong trình duyệt, chỉ nên nhập dữ liệu giả. Ảnh tải lên được giữ trong IndexedDB của trình duyệt (`sfides_files`).

## Chạy bằng Electron
`npm install && npm run vendor && npm start`

## Tạo file .exe
Đẩy mã lên GitHub (nhánh main) → tab Actions → "Dong goi Windows" → tải `sfides-windows` (có bản cài và bản chạy ngay).

## Đồng bộ thủ công
Quản trị/trưởng ban: nút "Đồng bộ" → "Xuất toàn bộ" / "Xuất phần đã đổi" tạo gói `.sfides`; máy kia bấm "Nhập gói…", xem trước, chọn bản giữ ở các dòng xung đột rồi "Áp dụng" (dữ liệu được sao lưu trước).

Bản Windows còn có "Đồng bộ qua thư mục chung": cùng chọn một thư mục Google Drive/OneDrive/Dropbox trên mọi máy, bấm "Đồng bộ ngay" (chờ Drive đồng bộ xong giữa hai lần bấm ở hai máy).

**Chọn và kiểm tra thư mục chung:** hướng dẫn trong khung "Đồng bộ" có ba phần riêng, mỗi phần từng bước cho Windows và Mac: **B** Google Drive, **B2** OneDrive, **B3** Dropbox (tải app, đăng nhập, tạo + chia sẻ thư mục quyền chỉnh sửa, máy kia nhận lời mời, giữ tệp trên máy để app đọc được, ví dụ đường dẫn). Sau khi bấm "Chọn thư mục…", dưới ô đường dẫn có hai nút: "Mở thư mục đã chọn" (mở trong File Explorer / Finder, chỉ mở đúng thư mục đã chọn) và "Chép đường dẫn" (chép vào bộ nhớ tạm); cả hai chỉ bật khi đã chọn thư mục. Chi tiết: `docs/HUONG-DAN-SU-DUNG.md` mục 8.1 (bản English: `.en.md`).

**Đồng bộ tự động (Windows/Mac):** trong khung "Đồng bộ qua thư mục chung" có sẵn "Hướng dẫn thiết lập đồng bộ (từ A đến Z)" (nút "Xem hướng dẫn"): thư mục chung → máy quản trị → máy giáo lý viên → thêm máy quản trị → kiểm tra → sự cố.

**Máy mới nhận dữ liệu lần đầu (Windows/Mac):** ở màn lần mở đầu tiên, thay vì tạo quản trị mới, giáo lý viên gõ tên đăng nhập do quản trị cấp rồi bấm "Nhận từ thư mục chung…" (app tìm gói riêng `…-cho-<id>.sfides` của mình, bật sẵn lịch tự đồng bộ 30 phút). Cách dự phòng: "Nhận dữ liệu từ máy quản trị…" chọn tệp `.sfides` (dùng cho máy quản trị thứ hai; máy giáo lý viên nhận bằng tệp chỉ nhận một lần). Mã: `setup-nhan.js`, `setup-ui.js`.
- **Lịch tự đồng bộ:** bật lịch (mỗi ngày · các thứ trong tuần · mỗi N phút), "Lưu lịch", "Chạy thử ngay"; chỉ chạy khi app đang mở, mở muộn thì chạy bù một lần, không chạy khi đang nhập liệu.
- **Nhật ký đồng bộ:** nút "Xem nhật ký" — ai gửi gói, lúc nào, thêm/sửa/xóa bao nhiêu dòng, dòng bị chặn vì ngoài quyền, quyết định tự động của quy tắc xung đột (50 mục mới nhất; chỉ Quản trị, Trưởng ban và Phó ban thấy, cùng những người có nút Đồng bộ).
- **Drive ngắt / thư mục lỗi:** app báo rõ nguyên nhân và cách xử lý dưới ô đường dẫn, có nút "Kiểm tra lại"; dữ liệu trên máy không mất. Bảng thông báo: `docs/HUONG-DAN-SU-DUNG.md` mục 8.1 (bản English: `.en.md`).

## Tạo file .dmg (macOS)
Đẩy mã lên GitHub → tab Actions → "Dong goi macOS" → tải `sfides-macos` (hai tệp: `...-x64.dmg` cho Mac Intel, `...-arm64.dmg` cho Mac chip M). Bản chưa có chứng chỉ Apple nên lần đầu mở có cảnh báo (macOS 15 trở lên: Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Vẫn mở). Chi tiết cho cả Windows và Mac: `docs/HUONG-DAN-MO-APP-LAN-DAU.md`; riêng Mac, từng bước: `docs/HUONG-DAN-CAI-MAC.md`.

## Sau khi sửa mã
`npm run build` (ghép lại index.html) · `npm test` · `npm run smoke` (cần Playwright)

Tách lại từ app tổng: `node tools/extract.js <QLGX.html> && npm run build`
