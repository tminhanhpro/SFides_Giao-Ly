# SFides — Đối chiếu phân quyền với app tổng giáo xứ (QLGX V41)

Ngày đối chiếu: 20/12/2026. Nguồn đối chiếu: `MA_TRAN_PHAN_QUYEN_V41.xlsx` (ma trận đã chốt của app tổng), `QLGX_V41_SQL_TONG_HOP.sql`
(hàm `is_admin`, `is_bhg`, `gl_is_bgl`, `gl_teaches`, `v40_is_*`, `is_sk_*`, RLS giáo lý) và `CLAUDE.md` của app tổng;
phía SFides: `src/renderer/js/policy.js`, `rpc.js`, `accounts.js`, `core.js`, `sync.js`.
Đối chiếu bằng cách ĐỌC mã và ma trận, chưa chạy thử trên app. Các mục ghi "cần kiểm" là nghi ngờ chưa xác nhận.

## 1. Phần giống nhau (không cần làm gì)
- Quản trị / `bhg_admin`: toàn quyền (khớp `is_admin()` của app tổng).
- Trưởng ban và Phó ban Giáo Lý: toàn quyền mọi lớp (khớp cột "Trưởng/Phó ban GL" của ma trận).
- Giáo lý viên: chỉ đọc/ghi lớp được phân công (khớp `gl_teaches()`); không sửa bảng phân công (`policy.js`: `giao_ly_phan_cong` → `false`).
- Hai app cùng dùng đúng tên vai trò `giao_ly_vien`, `huynh_truong`, `truong_ban_giao_ly`, `pho_ban_giao_ly`, `bhg_admin`, `bhg`.
- Sự kiện: logic "người phụ trách / có task / huynh trưởng được gán" (`isAssigned`) giống `is_sk_assigned()`.

## 2. Phần lệch (cần bổ sung vào kế hoạch — chi tiết các bước ở `docs/plan_dongbo.md`, mục 8.9.9)
| Mã | Ma trận / app tổng | SFides hiện tại | Mức |
|---|---|---|---|
| G1 | Có đủ vai trò: Trưởng ban, Phó ban, GLV, Huynh trưởng, BHG, Admin (và `bhg_admin`) | `core.js` biết 6 vai trò, nhưng `accounts.js` (`ROLES`) chỉ cho TẠO 3: Quản trị, Trưởng ban, GLV. Không tạo được Phó ban, Huynh trưởng, BHG qua menu Tài khoản, dù `policy`, `rpc`, `sync` (gói riêng cho huynh trưởng) đã nhắc tới | Cao |
| G2 | "Cấu hình, tạo tài khoản nhân sự": **chỉ Admin** | Trưởng ban cũng tạo / sửa / khóa / đặt lại mật khẩu được GLV (`accounts.manageableRoles`) | **Đã chốt 20/12/2026: giữ nguyên** (SFides đã tách, Trưởng ban là người cao nhất) |
| G3 | BHG (không phải `bhg_admin`): **chỉ xem** lớp giáo lý và tab Đăng ký học giáo lý | `bhg` nằm trong `MANAGER` của `policy.js` và `MANAGER_ROLES` của `rpc.js` → được ghi mọi lớp. App tổng: `is_sk_manager()` = admin, `bhg_admin`, trưởng/phó ban (KHÔNG có `bhg`) | Cao |
| G4 | GLV: "toàn quyền lớp mình, **phá hoại cần pass admin**" (xóa hàng loạt, xóa lớp…) | Tìm trong mã không thấy bước nhập mật khẩu quản trị cho thao tác xóa của GLV; `policy.write` cho GLV xóa thoải mái trong lớp mình | Cao |
| G5 | "Sổ giáo xứ — toàn giáo xứ": **ẩn tuyệt đối** với GLV và Trưởng/Phó ban; "hộ của mình" chỉ xem | `policy.read` không giới hạn bảng hộ khẩu (trả `null`); máy GLV không nhận dữ liệu hộ qua đồng bộ (8.9.1) nhưng chưa có test chặn ở tầng dữ liệu; Trưởng ban có đủ dữ liệu hộ | **Đã chốt 20/12/2026: Trưởng ban thấy Sổ hộ toàn giáo xứ.** Đã chặn GLV ở tầng dữ liệu (8.9.9.5b): chỉ đọc hộ cùng giáo khu / tổ với học viên lớp mình |
| G6 | "Nhật ký hoạt động (đọc)": chỉ BHG và Admin | Nhật ký đồng bộ nằm trong menu Đồng bộ, Trưởng ban cũng vào được | Thấp — 8.9.9.6: giữ hiện trạng (Quản trị, Trưởng ban, Phó ban xem được) |
| G7 | Sự kiện: manager = Admin, `bhg_admin`, Trưởng/Phó ban; staff = + GLV, Huynh trưởng | `policy.scope()` chỉ giới hạn bảng theo lớp; các bảng `giao_ly_su_kien*` đi theo nhánh "không giới hạn" ở tầng dữ liệu (chỉ `rpc.js` kiểm quyền) → cần kiểm GLV / Huynh trưởng đọc trực tiếp bảng sự kiện, y tế khẩn cấp (chỉ huynh trưởng được gán + manager) | Cần kiểm |
| G8 | Ma trận là "nguồn sự thật duy nhất" (file xlsx) | SFides chưa có ma trận riêng; quy tắc nằm rải rác ở `policy.js`, `rpc.js`, `accounts.js`, `khung.js` | Nền tảng cho G1–G7 |

## 3. Không áp dụng cho SFides (app tổng có, SFides không cần)
Khách, Giáo dân, Trưởng khu, Kế toán quỹ, Hội đoàn (và Thủ quỹ / Ca trưởng), Thánh ca, Cơ sở vật chất, Dọn rác Supabase, Đăng ký ý lễ.
SFides là app giáo lý chạy offline nên chỉ cần các cột: Admin, BHG, Trưởng/Phó ban GL, GLV, Huynh trưởng.
