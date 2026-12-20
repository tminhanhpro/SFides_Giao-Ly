# Kết quả gốc trước khi đổi giao diện (bước 0.1)

Chạy ngày 2026-12-17 trên mã SFides_b9_6, Chromium + Playwright (Linux). Mọi bước đổi giao diện sau này phải giữ đúng các con số này.

| Hạng mục | Kết quả gốc |
|---|---|
| `npm test` | 25 bộ đạt (cần `acorn`, `xlsx` trong NODE_PATH) |
| Bộ kiểm thao tác thật (`tools/check-*.js`) | **119 / 119** bước đạt, 0 lỗi trang |
| Bấm thử mọi nút (`tools/smoke.js`) | **58** nút đã bấm, 0 lỗi (59 mục, 1 nút tắt đúng lúc) |

## 119 bước theo bài kiểm
check-lop 16 · check-hocvien 5 · check-diemdanh 5 · check-qr 2 · check-diem 6 · check-dethi 12 · check-lichhoc 10 · check-lenlop 5 · check-sukien1 12 · check-sukien2 12 · check-sukien3 5 · check-sukien4 6 · check-sukien5 6 · check-sukien6 3 · check-sukien7 3 · check-dangky 5 · check-chungnhan 3 = 119.
Ba bài đồng bộ (`check-sync-xuat`, `check-sync-nhap`, `check-sync-thumuc`) không in dòng OK/LỖI nhưng phải thoát mã 0.

## Số nút theo tab (smoke)
lop 40 · sukien 2 · dangky 5 · sk/overview 4 · sk/agenda 3 · sk/roster 6 · sk/kanban 3 · sk/budget 6.

## Cách chạy lại
```
export NODE_PATH=<nơi-có-playwright>:<nơi-có-acorn-và-xlsx>
npm test
node tools/smoke.js
for f in tools/check-*.js; do node $f; done   # bỏ check-electron, check-mac-menu (cần Electron thật)
```
Mỗi bài `check-sukien2` mất ~1 phút; cả bộ vài phút — chạy từng nhóm nếu máy có giới hạn thời gian.

## Ảnh "trước" (bước 0.3)
`docs/ux/anh-truoc/sang` và `docs/ux/anh-truoc/toi` — 8 màn × 2 chế độ, cửa sổ 1280×900: caidat, khoa, dangnhap, lop, sukien, sukien-chitiet, dangky, taikhoan.
Chụp lại và so:
```
node tools/chup-anh.js test-output/sau            # thêm --toi cho chế độ tối
node tools/so-anh.js docs/ux/anh-truoc/sang test-output/sau --ra test-output/lech
```
Bước chỉ thêm mã nền phải ra 0%; bước đổi giao diện thì xem ảnh lệch (đỏ = khác) để duyệt bằng mắt. Mã khóa khôi phục được che khi chụp vì mỗi lần một khác.

## Lỗi WinRAR / thư mục tạm (bước 0.4)
`src/main/datadir.js`: nếu nơi lưu dự kiến (cạnh .exe hoặc `PORTABLE_EXECUTABLE_DIR`) nằm trong thư mục tạm (`%TEMP%`, `Rar$EXa…`, `7zO…`, `Temp1_….zip`) thì dùng `%APPDATA%\SFides` và hiện thông báo (qua `dataDir.warning` đã có sẵn trong main.js). Test: `test/datadir.test.js`. Cần thử tay trên Windows thật: bấm đúp `SFides-Portable-*.exe` ngay trong WinRAR → phải thấy thông báo, dữ liệu nằm ở AppData.

## Trang mẫu thành phần (bước 2.7)
`docs/ux/mau-thanh-phan.html` hiện đủ mọi thành phần của bước 2 (nút, ô nhập, thẻ/bảng/huy hiệu, toast, hộp thoại, trạng thái), mọi biến thể và trạng thái. Mở thẳng bằng trình duyệt (cần đã chạy `npm run vendor`); thêm `?tinh` để tắt chuyển động, `?toi` / `?sang` để ép chế độ.
Ảnh gốc đã chốt: `docs/ux/anh-mau/sang/*.png` và `docs/ux/anh-mau/toi/*.png` (mỗi nhóm một ảnh, rộng 1000 px). Sau mỗi lần sửa `components.css` / `tokens.css`:
```
node tools/chup-mau.js test-output/mau
node tools/so-anh.js docs/ux/anh-mau/sang test-output/mau/sang --ra test-output/lech-mau-sang
node tools/so-anh.js docs/ux/anh-mau/toi  test-output/mau/toi  --ra test-output/lech-mau-toi
```
Sửa chỉ thêm mã (không đổi giao diện) phải ra 0%; sửa có chủ ý thì xem ảnh lệch bằng mắt, đồng ý rồi chép ảnh mới đè lên `docs/ux/anh-mau/`. Test `trang-mau` bảo đảm trang mẫu luôn có đủ mọi class `sf-*` và đủ ảnh gốc.

## Khung app (bước 3.1)
`src/renderer/css/khung.css` + `src/renderer/js/khung.js` (`SfidesShell.create`): menu trái 7 mục (Lớp Giáo Lý · Sự Kiện · Đăng Ký · Sổ Hộ | Đồng bộ · Tài khoản · Kiểm tra máy), thanh đầu trang (nút thu gọn, tên giáo xứ, chỗ đặt công cụ, người dùng), vùng nội dung tối đa 1280 px. Menu thu gọn còn biểu tượng (64 px), phím ↑ ↓ Home End, chế độ sáng/tối theo token.
**Chưa gắn vào app thật** (index.html không đổi) nên ảnh "trước" vẫn khớp 0%; bước 3.2 mới nối menu → `.click()` lên nút cũ.
Trang mẫu: `docs/ux/mau-khung.html` (`?tinh` `?toi` `?sang` `?rail` `?muc=sukien`). Ảnh gốc: `docs/ux/anh-khung/`.
```
node tools/chup-khung.js test-output/khung
node tools/so-anh.js docs/ux/anh-khung test-output/khung
node tools/check-khung.js        # 8 bước hành vi (cần playwright)
```
Kiểm sau 3.1: `npm test` 26 bộ đạt (thêm khung) · ui-lock KHỚP 100% (21 mục mới hợp lệ) · smoke 58 nút, 0 lỗi · các bài check-* cho đúng số bước của từng bài như bảng gốc (tổng cộng các số trong bảng là 116, không phải 119 — con số 119 trong bảng gốc cộng nhầm; từng bài vẫn khớp).

## Nối menu vào app thật (bước 3.2)
`src/renderer/js/khung-app.js` (`SfidesShellApp.mount`, gọi trong `app.js` ngay sau `mountBar`): chuyển nội dung cũ vào khung mới, ẩn thanh người dùng/hàng tab cũ bằng `.sf-legacy` (không xóa), menu mới gọi `.click()` lên `#glTopTabs [data-gl-section]`, `#sfSyncBtn`, `#sfAccBtn`, `#sfDevBtn`; nút Đổi mật khẩu / Đăng xuất / sáng-tối tạm đặt ở đầu trang (3.3 làm lại).
- Mục đang chọn đồng bộ theo mọi cú bấm vào `[data-gl-section]` (kể cả mã cũ như may-test.js tự `.click()`).
- Đồng bộ / Tài khoản / Đăng Ký chỉ hiện khi nút cũ tương ứng có (theo vai trò), kiểm lại mỗi 1,5 giây như logic cũ.
- **Sổ Hộ: app hiện chưa có màn hình Sổ Hộ** (`so-ho.js` chỉ là mô-đun dữ liệu để liên kết hộ khi nhập học viên) nên mục menu này đang ẩn; không tự bịa màn mới để giữ đúng "100% chức năng". Cần quyết định ở bước 7.5.
- Các bài kiểm trong `tools/` đổi sang bấm menu mới (`[data-nav=…]`, `[data-shell-act="logout"]`) — đúng đường đi của người dùng thật; nút cũ vẫn còn trong trang.
Kết quả: npm test 26 bộ đạt · ui-lock KHỚP 100% · smoke 58 nút 0 lỗi · các bài check-* đúng số bước gốc (69 + 47 = 116) · 3 bài đồng bộ mã 0.
Ảnh "sau" khác ảnh "trước" là chủ ý (khung mới); xem bằng `tools/so-anh.js`.

## Thanh đầu trang (bước 3.3)
Menu người dùng: bấm tên (ảnh đại diện chữ cái đầu + mũi tên) mở menu nhỏ **Đổi mật khẩu / Đăng xuất** (gọi `#sfPwdBtn`, `#sfLogout` cũ); đóng bằng Esc, bấm ra ngoài, chọn mục; phím ↑ ↓ chạy trong menu. Nút sáng/tối nằm cạnh. **Chỗ đặt nút ngôn ngữ** (`[data-shell-lang]`) có sẵn nhưng ẩn tới bước 4.1. Tiêu đề: tên mục đang xem · tên giáo xứ.
Công cụ kiểm đăng xuất đổi thành 2 bước: bấm `[data-shell-user]` rồi `[data-shell-act="logout"]`.
Kết quả: npm test đạt · ui-lock KHỚP 100% · smoke 58 nút 0 lỗi · check-* đúng số bước gốc · check-khung 10/10 · ảnh gốc khung 6 ảnh (thêm menu mở sáng/tối).
