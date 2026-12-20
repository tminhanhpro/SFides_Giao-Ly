# SFides — Ma trận phân quyền (nguồn sự thật)

Ngày lập: 20/12/2026 (8.9.9.1). Đối chiếu với mã bằng `test/ma-tran-phan-quyen.test.js` — sửa phân quyền trong mã thì phải sửa ma trận này (và ngược lại), nếu không test đỏ.
Nguồn so sánh: `docs/ux/DOI-CHIEU-PHAN-QUYEN.md` (app tổng giáo xứ QLGX V41).

## 1. Quyết định của chủ dự án (20/12/2026)
- **SFides đã tách khỏi app tổng, nên Trưởng ban Giáo Lý là người cao nhất trong công việc giáo lý**: làm được mọi việc mà Quản trị làm, trừ việc tạo / sửa tài khoản Trưởng ban và Quản trị (tài khoản kỹ thuật tạo ở lần mở đầu tiên).
- **G2 — giữ nguyên:** Trưởng ban được tạo, sửa, khóa, đặt lại mật khẩu tài khoản Giáo Lý Viên.
- **G5 — giữ nguyên:** Trưởng ban thấy và sửa Sổ hộ toàn giáo xứ (`households`, `household_members`).

## 2. Cách đọc
Cột: **QT** Quản trị (gồm `bhg_admin`) · **TB** Trưởng ban · **PB** Phó ban · **BHG** · **GLV** Giáo Lý Viên · **HT** Huynh trưởng.
Ký hiệu: `W` xem + sửa · `R` chỉ xem · `L` xem + sửa trong phần được giao (lớp / hoạt động) · `LR` chỉ xem trong phần được giao · `-` không.
Cột cuối: **Mã** = đã đúng với mã hiện tại và được test kiểm; **Chờ 8.9.9.x** = ma trận ghi ĐÍCH, mã chưa theo kịp (test ghi rõ chỗ lệch, xong phần nào thì bỏ chỗ lệch ở test phần đó); **Chưa kiểm** = ghi theo kế hoạch, chưa có test đối chiếu.

## 3. Ma trận
| Mã hàng | Việc | QT | TB | PB | BHG | GLV | HT | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| lop | Lớp, học viên, điểm danh, bảng điểm, bài học, lịch học, đề thi, lên lớp | W | W | W | R | L | L | Mã (8.9.9.2) |
| phan-cong | Phân công GLV vào lớp | W | W | W | R | LR | LR | Mã (8.9.9.2) |
| dang-ky | Đăng ký học giáo lý (GLV chỉ xem, đúng như tab hiện có) | W | W | W | R | R | - | Mã (8.9.9.2; test đọc `13-dang-ky.js`) |
| so-ho | Sổ hộ toàn giáo xứ (`households`, `household_members`) | W | W | W | R | LR | - | Mã (8.9.9.5b: GLV chỉ đọc hộ cùng giáo khu / tổ với học viên lớp mình, không ghi hộ; test `phan-quyen-so-ho`) |
| su-kien | Sự kiện: danh sách, chương trình, thành viên, thu chi, giao việc | W | W | W | - | L | L | Mã (8.9.9.2 ghi; 8.9.9.5a xem: BHG không thấy sự kiện, GLV / HT chỉ thấy hoạt động được giao; test `phan-quyen-su-kien`) |
| y-te | Sự kiện: y tế khẩn cấp | W | W | W | - | - | L | Mã (8.9.9.5a) |
| tk-glv | Tạo / sửa / khóa / đặt lại mật khẩu tài khoản Giáo Lý Viên | W | W | - | - | - | - | Mã |
| tk-ht | Tạo / sửa / khóa / đặt lại mật khẩu tài khoản Huynh trưởng | W | W | - | - | - | - | Mã (8.9.9.3a) |
| tk-pho-bhg | Tạo / sửa tài khoản Phó ban, BHG | W | - | - | - | - | - | Mã (8.9.9.3a) |
| tk-cao | Tạo / sửa tài khoản Trưởng ban, Quản trị | W | - | - | - | - | - | Mã |
| dong-bo | Đồng bộ: xuất / nhập gói, thư mục chung, lịch tự đồng bộ (GLV, HT: chỉ gói riêng của mình) | W | W | W | - | L | L | Mã (8.9.9.2) |
| nhat-ky | Xem Nhật ký đồng bộ | R | R | R | - | - | - | Mã (8.9.9.6: nhật ký nằm trong khung Đồng bộ, chỉ người dùng được Đồng bộ mới thấy; test `ma-tran-phan-quyen`) |

## 4. Việc còn lại để mã khớp ma trận
- ~~8.9.9.2 (G3)~~ **xong:** `bhg` không còn là manager ở `policy.js` và `rpc.js` — BHG xem được tất cả ở tầng dữ liệu nhưng không ghi được, không dùng được Đồng bộ, tab Đăng ký chỉ xem; `bhg_admin` giữ toàn quyền. Còn lại: BHG vẫn đọc được bảng sự kiện (chờ 8.9.9.5); `core.js` chưa có nhãn / thứ hạng vai trò `bhg` và `14-chung-nhan.js` (`isAdminBHG`) còn cho `bhg` cấp chứng nhận — xử lý cùng 8.9.9.3 khi cho tạo tài khoản BHG, chủ dự án xem có muốn BHG cấp chứng nhận không.
- ~~8.9.9.3a (G1)~~ **xong:** `accounts.js` tạo thêm được Phó ban, Huynh trưởng, BHG. Quản trị tạo cả 6 vai trò; Trưởng ban tạo GLV và Huynh trưởng (Huynh trưởng là phần ghi thêm theo ý mình, chủ dự án chưa chốt — nếu không muốn thì bỏ `huynh_truong` khỏi `BY_TRUONG_BAN`); Phó ban và BHG chỉ Quản trị tạo. `core.js` có nhãn / thứ hạng `bhg` nên BHG vào được khu Giáo Lý (chỉ xem). Còn lại: 8.9.9.3b rà form Tài khoản (nhãn huy hiệu) và hướng dẫn sử dụng.
- ~~8.9.9.4 (G4)~~ **xong (4b, 4c):** thao tác xóa của GLV và Huynh trưởng phải nhập mật khẩu của CHÍNH MÌNH (không phải mật khẩu quản trị, vì máy GLV không có nó) — xem mục 5. Test: `test/xoa-mat-khau.test.js`.
- ~~8.9.9.5a (G7)~~ **xong:** `policy.js` chặn bảng sự kiện ở tầng dữ liệu. "Được giao" = người phụ trách, thủ quỹ, người nhận một việc (task), hoặc Huynh trưởng phụ trách một em trong roster (khớp `is_sk_assigned` + thủ quỹ). GLV / Huynh trưởng chỉ thấy và sửa hoạt động được giao, không tạo hoạt động; sổ thu chi chỉ thủ quỹ xem, người được giao chỉ ghi được dòng thu phí của em; y tế khẩn cấp chỉ Huynh trưởng được giao; BHG thuần không thấy sự kiện (BHG kiêm GLV/HT theo phần được giao). Ngoài phạm vi: `thong_bao_noi_bo`.
- ~~8.9.9.5b (G5)~~ **xong:** `policy.js` chặn Sổ hộ ở tầng dữ liệu. Chủ dự án chốt cách **"hộ theo giáo khu / tổ"**: GLV đọc được hộ của học viên lớp mình và mọi hộ cùng giáo khu + tổ với một học viên lớp mình (học viên không ghi tổ thì cả giáo khu; hộ không ghi tổ thì khớp theo giáo khu); thành viên thấy được là thành viên của các hộ đó hoặc chính học viên lớp mình. GLV không thêm, sửa, xóa hộ và thành viên; ngoại lệ duy nhất là cập nhật cột `sacraments` của thành viên đang là học viên lớp mình (nút Đồng bộ bí tích ở Lên lớp). Form "Thêm học viên" của GLV vẫn chọn được hộ cho học viên mới nếu hộ cùng giáo khu / tổ với lớp; lớp chưa có học viên nào thì không thấy hộ, dùng "Nhập tay". Danh sách hộ nạp sẵn (`_allHouseholds`) lọc theo quyền qua `db.visible()`.
- ~~8.9.9.6 (G6)~~ **xong, giữ hiện trạng:** chủ dự án chưa yêu cầu giới hạn thêm, nên Nhật ký đồng bộ do Quản trị, Trưởng ban và Phó ban xem (đúng những vai trò có nút Đồng bộ; BHG chỉ xem, GLV, Huynh trưởng không có). Nếu sau này chỉ muốn Quản trị xem, đổi điều kiện hiện mục Nhật ký trong `sync-nhat-ky-ui.js` và cột ở hàng nhat-ky.

Ghi chú: Phó ban đang được coi ngang Trưởng ban ở mọi hàng ngoại trừ tạo tài khoản GLV (`accounts.manageableRoles` chỉ cho Quản trị và Trưởng ban) — khớp mã, chưa có quyết định khác.

## 5. Xóa cần mật khẩu (8.9.9.4)
Hàm `window.gxGuardDestructive` (`giaoly/11-sinh-de-mat-khau.js`): Quản trị, Quản trị BHG, Trưởng ban, Phó ban đi thẳng; Giáo Lý Viên, Huynh trưởng nhập mật khẩu của chính mình (kiểm bằng băm trên máy, chạy offline). Hộp mật khẩu chưa nạp thì chặn.
| Thao tác | Tệp | Quản trị / Trưởng ban / Phó ban | GLV, Huynh trưởng |
|---|---|---|---|
| Xóa học viên khỏi lớp | `05-hoc-vien.js` (bắt ở `11-…`) | mật khẩu của mình | mật khẩu của mình |
| Xóa bài học | `04-bai-hoc.js` | không hỏi | mật khẩu của mình |
| Xóa một dòng lịch học | `08-lich-hoc.js` | không hỏi | mật khẩu của mình |
| Sao chép lịch, chọn Ghi đè | `08-lich-hoc.js` | không hỏi | mật khẩu của mình |
| Xóa một câu hỏi | `10-de-thi.js` | không hỏi | mật khẩu của mình |
| Xóa hàng loạt câu hỏi | `10-de-thi.js` | mật khẩu của mình | mật khẩu của mình |
| Xóa lớp, mở khóa sổ điểm | `03-lop.js`, `09-bang-diem.js` | Ban Giáo Lý (xóa lớp: gõ XOA + mật khẩu của mình) | không làm được |
Giới hạn: kiểm ở giao diện như app tổng; ai mở được công cụ nhà phát triển vẫn gọi thẳng tầng dữ liệu được.
