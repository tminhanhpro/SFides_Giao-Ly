# SFides — Thao tác "phá hoại" của Giáo Lý Viên (8.9.9.4a, khảo sát — chưa đổi mã)

Ngày: 20/12/2026. Nguồn: đọc `src/renderer/js/giaoly/*.js`, `core.js`, `policy.js`, `auth.js`. Mục G4 của `DOI-CHIEU-PHAN-QUYEN.md`: app tổng quy định GLV "toàn quyền lớp mình, phá hoại cần mật khẩu".

## 1. Điều đã có sẵn (phát hiện khi khảo sát)
- `window.gxAskPassword(mô tả, tiêu đề)` (`giaoly/11-sinh-de-mat-khau.js`) là hộp hỏi mật khẩu dùng chung. Nó kiểm **mật khẩu của chính tài khoản đang đăng nhập**, bằng `auth.signInWithPassword` của localdb (`auth.js`, so băm lưu trên máy) → **chạy được offline trên máy GLV**, không cần mạng, không cần mật khẩu quản trị.
- Chỗ đang dùng nó: xóa học viên (bắt mọi nút `[data-gl-del]`, hỏi "mật khẩu giáo lý viên"), xóa hàng loạt câu hỏi đề thi (mô tả ghi "mật khẩu Admin" nhưng thực tế kiểm mật khẩu của người đang đăng nhập — câu chữ sai), xóa lớp (`startGenericDelete`), xóa hội đoàn.
- Mật khẩu quản trị **không có** trên máy GLV: gói đồng bộ riêng của GLV (8.9.1) chỉ chứa bảng lớp học, không có `profiles` của người khác. Vì vậy "nhập mật khẩu quản trị" đúng nghĩa đen không kiểm được offline.

## 2. GLV đang xóa được gì (tầng dữ liệu `policy.js` cho GLV xóa bảng của lớp mình: học viên, điểm danh, bảng điểm, bài học, lịch học, đề thi; KHÔNG xóa được lớp, phân công)
| # | Nút / thao tác | Tệp | Bảo vệ hiện tại | GLV tới được? |
|---|---|---|---|---|
| 1 | Xóa học viên khỏi lớp (mất cả điểm danh và điểm) | `05-hoc-vien.js:586` | `confirm` + mật khẩu của mình (`11-…:69`) | Có |
| 2 | Xóa bài học | `04-bai-hoc.js:210` | chỉ hộp xác nhận | Có |
| 3 | Xóa một dòng lịch học | `08-lich-hoc.js:263` | chỉ `confirm` | Có |
| 4 | Sao chép lịch sang lớp khác, chọn **ghi đè** (xóa hết lịch cũ của lớp đích) | `08-lich-hoc.js:131` | hộp hỏi ghi đè | Có (lớp đích phải là lớp được giao) |
| 5 | Xóa một câu hỏi trong ngân hàng đề | `10-de-thi.js:858` | chỉ `confirm` | Có |
| 6 | Xóa hàng loạt câu hỏi | `10-de-thi.js:283` | `confirm` + mật khẩu của mình (câu chữ ghi "Admin") | Có |
| 7 | Xóa lớp | `03-lop.js:440` | gõ XOA + mật khẩu của mình | **Không** (tầng dữ liệu chặn; nút dành cho Ban Giáo Lý) |
| 8 | Mở khóa sổ điểm | `09-bang-diem.js:241` | `confirm`; `isBGL()` | **Không** (chỉ quản trị, trưởng ban) |
| 9 | Xóa / sửa điểm danh, bảng điểm | `07-diem-danh.js`, `09-bang-diem.js` | — | Không có lệnh xóa; chỉ sửa giá trị (khi sổ chưa khóa) |
| 10 | Sự kiện: xóa hoạt động, mục chương trình, việc, ảnh, câu hỏi khảo sát, dòng thu chi | `15-su-kien.js` | `confirm`; thu chi cần quản trị / thủ quỹ (`rpc.js`) | Một phần — thuộc 8.9.9.5 (G7), không xử lý ở đây |

## 3. Đề xuất (4b đã làm xong theo hướng A, xem plan_dongbo.md) (mặc định sẽ làm nếu chủ dự án không đổi ý)
**Hướng A — dùng lại `gxAskPassword` cho mọi nút GLV tới được (mục 1–6), kiểm mật khẩu của chính GLV.** Chạy offline, không đổi kiến trúc, giống cách app tổng thực sự làm.
- 4b: thêm hàm dùng chung `gxGuardDestructive(mô tả, tiêu đề)` (không hỏi nếu người dùng thuộc Ban Giáo Lý: quản trị, trưởng ban, phó ban — họ đã có `confirm`; hỏi mật khẩu cho GLV và Huynh trưởng) rồi nối vào mục 2, 3, 4, 5; sửa câu chữ ở mục 6 (bỏ chữ "Admin"); bắt luôn trường hợp `gxAskPassword` chưa nạp thì **chặn** (hiện mục 6 cho qua).
- 4c: test (nối bằng mã nguồn + DOM giả: sai mật khẩu thì không xóa, đúng thì xóa, Ban Giáo Lý không bị hỏi), English cho câu mới, `HUONG-DAN-SU-DUNG` (+ English) nói GLV xóa phải nhập mật khẩu của mình, cập nhật ma trận và plan.

Hai hướng khác, chưa làm, nếu chủ dự án muốn chặt hơn:
- **Hướng B — mật khẩu quản trị đúng nghĩa:** máy GLV phải mang theo băm mật khẩu quản trị (rủi ro: lộ băm cho mọi GLV) — không khuyến nghị.
- **Hướng C — chờ duyệt:** GLV bấm xóa thì tạo yêu cầu, quản trị duyệt khi đồng bộ (mã `applyPending` ở `rpc.js` có sẵn khung, nhưng GLV phải chờ và dữ liệu vẫn hiện tới lúc duyệt). Phức tạp, để sau nếu thật cần.

Ghi chú giới hạn: kiểm mật khẩu chỉ ở giao diện (như app tổng), không phải ở tầng dữ liệu — ai mở được công cụ nhà phát triển vẫn gọi thẳng được. Chặn thật ở tầng dữ liệu cần một cơ chế khác (hướng C).
