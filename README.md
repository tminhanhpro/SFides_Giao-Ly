# SFides
App quản lý lớp giáo lý chạy offline (Windows trước, sau đó macOS). Kế hoạch: `docs/giao ly.md`.

## Hướng dẫn cho người dùng
- `docs/HUONG-DAN-SU-DUNG.md` — hướng dẫn sử dụng nhanh (có ảnh minh họa)
- `docs/HUONG-DAN-SAO-LUU-KHOI-PHUC.md` — sao lưu và khôi phục dữ liệu
- `docs/BANG-KIEM-CUOI.md` — bảng kiểm cuối: nút đã thử, kết quả, việc còn phải thử tay (tạo lại: `sh tools/chay-kiem-nut.sh`)
- `docs/HUONG-DAN-CAP-NHAT.md` — cập nhật phiên bản mà không mất dữ liệu
- `docs/HUONG-DAN-MO-APP-LAN-DAU.md` — cảnh báo khi mở app lần đầu (Windows/Mac)

Chụp lại ảnh minh họa sau khi giao diện đổi: `python3 tools/chup-anh-huong-dan.py` (cần Playwright + `npm run vendor`).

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

## Tạo file .dmg (macOS)
Đẩy mã lên GitHub → tab Actions → "Dong goi macOS" → tải `sfides-macos` (hai tệp: `...-x64.dmg` cho Mac Intel, `...-arm64.dmg` cho Mac chip M). Bản chưa có chứng chỉ Apple nên lần đầu mở có cảnh báo (macOS 15 trở lên: Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Vẫn mở). Chi tiết cho cả Windows và Mac: `docs/HUONG-DAN-MO-APP-LAN-DAU.md`.

## Sau khi sửa mã
`npm run build` (ghép lại index.html) · `npm test` · `npm run smoke` (cần Playwright)

Tách lại từ app tổng: `node tools/extract.js <QLGX.html> && npm run build`
