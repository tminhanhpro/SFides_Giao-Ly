# SFides — Kế hoạch tách "Lớp Giáo Lý" thành app riêng (Windows + macOS)

> Cập nhật: 19/12/2026 · **Đổi giao diện (plan_UX): Bước 0–8 xong** — menu trái, sáng/tối, Việt/Anh, tab con Lớp Giáo Lý, co giãn, bàn phím, tương phản, bảng kiểm cuối 8.6, hướng dẫn sử dụng 2 ngôn ngữ 8.7 (xem `docs/ux/KE-HOACH-CHIA-BUOC.md`; hướng dẫn: `HUONG-DAN-SU-DUNG.md`, `HUONG-DAN-SU-DUNG.en.md`). Phím tắt: Alt+1…Alt+6, mũi tên đổi tab con, Esc.
> Trạng thái giai đoạn đóng gói (ghi từ 17/12/2026): **xong đến 7.6b; đang 8.1 (workflow macOS, chờ chạy trên GitHub); xong 8.3, 9.1, 9.2 và 9.3; chờ thử bản Windows (6.5)**
> Nguồn: `GIAO_XU.zip` (app QLGX tổng, 1 file HTML ~2,4 MB, dùng Supabase)
> Ký hiệu: `[x]` đã xong · `[ ]` chưa làm · `[~]` đang làm

---

## 0. Yêu cầu đã chốt

| Mục | Quyết định |
|---|---|
| Tên app | **SFides** (logo do chủ dự án tự thay, dùng 1 file nguồn duy nhất) |
| Nền tảng | Windows trước (`.exe`), khi ổn mới làm macOS (`.dmg`) |
| Build | GitHub Actions (upload mã lên GitHub) |
| Chạy | **Offline** hoàn toàn ở giai đoạn đầu |
| Online sau này | Không dùng dịch vụ database; **đồng bộ thủ công** |
| Phạm vi | Lấy **cả 3 tab**: Lớp Giáo Lý & Khảo Thí · Sự Kiện & Ngoại Khóa · Đăng Ký Học Giáo Lý |
| Nút | Tất cả phải hoạt động, trừ các nút liên kết sang phần khác của app tổng |
| Học viên | Hỗ trợ **cả 3 cách**: nhập tay + Excel · thông tin gia đình/phụ huynh tích hợp · mini sổ hộ |
| Tài khoản | Nhiều tài khoản local; mỗi GLV chỉ thấy lớp mình phụ trách |

### 5 mặc định xử lý liên kết (đã duyệt)

1. **Giấy chứng nhận bí tích** cho học viên: giữ lại, lưu bằng bảng riêng trong SFides.
2. **Thông báo gửi phụ huynh**: chuyển thành nhật ký trong app (không gửi đẩy vì không có máy chủ).
3. **Phân công GLV**: lấy từ danh sách tài khoản SFides.
4. **Đăng ký học giáo lý**: nhập đơn thủ công (không có phần giáo dân tự nộp đơn).
5. **Thu chi sự kiện**: giữ trong tab Sự Kiện, không liên kết Kế Toán Quỹ của app tổng.

---

## 1. Kiến trúc

- **Giữ nguyên mã giao diện Giáo Lý gốc** (~15 khối mã). Chỉ thay phần kết nối dữ liệu, nên các nút hoạt động đúng như bản gốc.
- **Electron**: một mã nguồn → `.exe` (Windows) và `.dmg` (macOS).
- **Lớp dữ liệu offline `localdb.js`**: giả lập API Supabase (`from/select/insert/update/upsert/delete`, lọc, quan hệ, `rpc`, `channel`, `auth`, `storage`).
- **Lưu trữ**: 1 file JSON trong thư mục dữ liệu của app, tự sao lưu mỗi ngày.
- **Chuẩn bị đồng bộ**: mọi bản ghi có `id` duy nhất, `updated_at`, cờ xóa.
- **Giao hàng theo giai đoạn**: sau mỗi giai đoạn gửi 1 file zip để đẩy lên GitHub và build.
- **Kiểm thử**: logic kiểm bằng script tự động; giao diện Electron do chủ dự án thử trên máy thật rồi báo lỗi.

---

## 2. Các giai đoạn

### Giai đoạn 0 — Chốt yêu cầu
- [x] Duyệt phạm vi, 3 tab, cách nhập học viên, phân quyền
- [x] Duyệt 5 mặc định liên kết
- [ ] Gửi logo (PNG vuông 1024×1024); chưa có thì dùng logo tạm

### Giai đoạn 1 — Nền tảng dữ liệu
- [x] 1.1 Khảo sát mã nguồn: xác định khối mã Giáo Lý, ~30 hàm dùng chung, 12 hàm server
- [x] 1.2 Trích cấu trúc 40 bảng từ file SQL gốc → `schema.json`
- [x] 1.3 Viết `localdb.js` (truy vấn, quan hệ, xóa theo lớp, ràng buộc trùng, realtime nội bộ)
- [x] 1.4 Test tự động `localdb.test.js` (tạo lớp, phân công GLV, học viên, điểm danh, xóa lớp) — đạt
- [x] 1.5 Hàm server giả lập offline:
  - [x] `list_personnel` (danh sách nhân sự = tài khoản SFides)
  - [x] `is_sk_assigned` (quyền phụ trách sự kiện)
  - [x] `gl_sign_checkin_code`, `gl_verify_checkin_code` (QR điểm danh lớp)
  - [x] `sk_sign_checkin_code`, `sk_verify_checkin_code` (QR điểm danh sự kiện)
  - [x] `sk_add_phi_da_nop`, `delete_sukien_budget_entry`
  - [x] `submit_pending_action` (quản trị duyệt trực tiếp)
  - [x] `sk_notify_parents`, `sk_notify_member_parents`, `check_sk_reminders` → ghi nhật ký
  - [x] `log_activity` → nhật ký hoạt động
- [x] 1.6 Kho tệp (ảnh thư viện sự kiện, logo giáo xứ, ảnh scan) lưu thành file trong thư mục dữ liệu
- **Xong khi:** toàn bộ test tự động của giai đoạn 1 đạt.

### Giai đoạn 2 — Tách giao diện
- [x] 2.1 Script tách tự động (đọc file gốc → xuất `renderer/`), chạy lại được mỗi khi nguồn đổi
- [x] 2.2 Lấy đúng các khối mã Giáo Lý + style + hộp thoại tĩnh cần thiết (15 khối + 3 style; không cần hộp thoại tĩnh nào)
- [x] 2.3 Viết lại ~30 hàm dùng chung bản offline: thông báo, hộp thoại, bảng thao tác, in A4, xuất Excel, quản lý modal
- [~] 2.4 Đóng gói thư viện cục bộ (Tailwind build thành CSS tĩnh, biểu tượng, Excel, QR, PDF, font) — bản gốc tải từ mạng nên không chạy offline — đã viết `tools/vendor.js`; chờ GitHub Actions chạy để xác nhận
- [x] 2.5 Chạy thử trong môi trường giả lập, dò lỗi thiếu hàm (Chromium + thư viện giả; `tools/smoke.js`)
- **Xong khi:** 3 tab hiển thị, không báo lỗi thiếu hàm.

### Giai đoạn 3 — Tài khoản và phân quyền
- [x] 3.1 Lần chạy đầu: tạo quản trị viên + thông tin giáo xứ (form `setup-ui.js`, logic `setup.js`; bản dùng thử cũ được nâng cấp tại chỗ)
- [x] 3.2 Màn hình đăng nhập (mật khẩu lưu dạng băm; sai 5 lần chờ 30 giây; tài khoản khóa bị chặn; nút Đăng xuất)
- [x] 3.3 Quản lý tài khoản: Quản trị · Trưởng Ban Giáo Lý · Giáo Lý Viên; đổi mật khẩu, khóa tài khoản (`accounts.js`, `accounts-ui.js`; Trưởng ban chỉ quản lý GLV; luôn còn ≥1 quản trị)
- [x] 3.4 Phân công GLV vào lớp; GLV chỉ thấy lớp mình (kiểm ở tầng dữ liệu: `policy.js` gắn vào `localdb.js`, chặn cả đọc lẫn ghi lớp người khác)
- [x] 3.5 Quên mật khẩu: quản trị đặt lại; có file khóa khôi phục khẩn cấp (`recovery.js`, `recovery-ui.js`: cấp khóa lúc cài đặt, dùng 1 lần rồi đổi khóa mới, sai 5 lần chờ 60 giây)
- **Xong khi:** GLV A không thấy và không sửa được dữ liệu lớp của GLV B.

### Giai đoạn 4 — Học viên (3 cách nhập)
- [x] 4.1 Nhập tay đầy đủ, gồm thông tin gia đình/phụ huynh (`hocvien-hoso.js`: nút "+ Hồ sơ đầy đủ" và "Hồ sơ" ở từng dòng)
- [x] 4.2 Nhập hàng loạt từ Excel: file mẫu, báo lỗi theo dòng, xem trước rồi mới lưu (`hocvien-excel.js`, nút "Nhập Excel")
- [x] 4.3 Mini sổ hộ (hộ + thành viên); chọn thành viên thì tự điền học viên (`so-ho.js`, nút "Sổ hộ")
- [x] 4.4 Cảnh báo trùng học viên (cùng họ tên, ngày sinh, lớp): hồ sơ, nhập Excel, form thêm thủ công

### Giai đoạn 5 — Rà từng nút
Mỗi nút kiểm: bấm được · lưu đúng · tải lại còn dữ liệu · in/xuất đúng.
- [x] 5.1 (đã rà: tạo/sửa/xóa lớp, phân công GLV, bài học, học viên, điểm danh nhanh, Sổ hộ, Hồ sơ đầy đủ, Nhập Excel, bảng điểm, khóa sổ, phiếu liên lạc, ngân hàng câu hỏi, đề thi, lịch học, lên lớp, đồng bộ bí tích, quét QR; còn thử tay bằng camera thật) **Lớp & Khảo Thí**: tạo/sửa/xóa lớp · phân công GLV · bài học · học viên · điểm danh 2 tầng + quét QR · bảng điểm HK1/HK2/cả năm, khóa sổ, phiếu liên lạc · ngân hàng câu hỏi, đề thi · lịch học + in A4 · lên lớp
- [x] 5.2 (đã rà: chương trình, thành viên, điểm danh lượt, QR, thu phí, y tế, công việc, thu chi, khảo sát, bảng tin, thông báo, thư viện ảnh; còn thử tay: kéo-thả thẻ việc, chứng từ, duyệt chi bằng tài khoản thường) **Sự Kiện & Ngoại Khóa**: chương trình · thành viên · điểm danh lượt · công việc · thu chi · khảo sát · y tế · bảng tin · thư viện ảnh
- [x] 5.3 (thêm form nhập đơn thủ công `dang-ky-nhap.js`; đã rà nhập, xếp lớp, in cụm, xóa) **Đăng Ký Học Giáo Lý**: nhập đơn · duyệt · xếp lớp (gom cụm)
- [x] 5.4 (nạp sẵn 3 loại chứng nhận, bổ sung cột bị sót; đã rà xem trước, in 1 học viên; còn thử tay: Lưu PDF, in hàng loạt) **Giấy chứng nhận** học viên
- [x] 5.5 (đã duyệt: đổi "Sổ Gia Đình" → "Sổ Hộ", bỏ lời nhắc phụ huynh, bỏ duyệt chi; còn thử tay: liên kết Sổ Hộ, đồng bộ bí tích) Lập danh sách nút liên kết sang app tổng → gửi chủ dự án xem trước khi tắt
- **Xong khi:** bảng kiểm nút đạt 100% (trừ nút liên kết đã duyệt tắt).

### Giai đoạn 6 — Đóng gói Windows
- [x] 6.1 Khung Electron: cửa sổ chính, menu tiếng Việt, chống mở trùng (`src/main/main.js`); thay prompt() bằng `sfPrompt` trong `core.js`; đã mở thử bằng Electron trên Linux, còn thử trên Windows
- [x] 6.2b (b9_5) Windows: cài mặc định ổ D/E/F (chỉ có ổ C mới cài C); dữ liệu trong `<thư mục cài>\data`, bản chạy ngay trong `SFides-data` cạnh .exe; tự chép dữ liệu cũ từ `%APPDATA%\SFides`
- [x] 6.2 Dữ liệu (bản trước b9_5) tại `%APPDATA%/SFides` (`data.json` + thư mục `files`); tự sao lưu mỗi ngày, giữ 14 bản; menu Tệp → "Sao lưu ngay" và "Mở thư mục sao lưu"; dữ liệu hỏng thì tự khôi phục (bản sao lưu hằng ngày chưa gồm ảnh trong `files`)
- [~] 6.3 Workflow GitHub Actions (`build.yml`): `.exe` bản cài (NSIS) + bản chạy ngay (portable) — đã đóng gói thử trên Linux; chờ chạy trên GitHub để xác nhận bản Windows
- [x] 6.4 Tên app SFides, biểu tượng lấy từ `assets/logo.png` (đang là logo tạm; thay tệp này rồi build lại)
- [ ] 6.5 Chủ dự án thử trên Windows → báo lỗi → sửa (vòng 1, vòng 2, … đến khi ổn)

### Giai đoạn 7 — Đồng bộ thủ công
- [x] 7.1 Xuất gói `.sfides` (toàn bộ hoặc phần đổi từ lần xuất trước): nút "Đồng bộ" cho quản trị và trưởng ban (`sync.js`, `sync-ui.js`)
- [x] 7.2 Nhập gói: xem trước thay đổi, gộp theo bản ghi mới nhất, báo xung đột (không im lặng ghi đè) (`sync.js` plan/apply, `sync-import-ui.js`; sao lưu trước khi nhập; trùng khóa duy nhất bị bỏ qua và báo; ghi nhớ bản đã xóa làm một phần 7.4)
- [x] 7.3 Đồng bộ qua thư mục chung (Google Drive / OneDrive / Dropbox) (`src/main/syncdir.js`, `sync-folder-ui.js`; mỗi máy ghi `sfides-<mã máy>.sfides`, nhận gói máy khác có xem trước; chỉ trong bản Electron; còn thử tay trên Windows với Drive thật)
- [x] 7.4 Ghi nhớ bản ghi đã xóa để lần gộp sau không "sống lại" (dấu xóa lưu trong `meta.sync`, có test gói cũ không làm dòng sống lại)
- [x] 7.5 Test: 2 bản dữ liệu giả cùng sửa 1 học viên (`test/sync-hocvien.test.js`: sửa khác học viên, khác cột, cùng cột, xóa vs sửa, 3 máy đi vòng — đều hội tụ về cùng một bản)

### Giai đoạn 8 — macOS (sau khi Windows ổn)
- [~] 8.1 Job build `.dmg` (Intel + Apple Silicon) trên GitHub (`.github/workflows/build-mac.yml` → artifact `sfides-macos`; ký ad-hoc bằng `tools/adhoc-sign.js`; cấu hình đã kiểm trên Linux, chờ chạy trên GitHub để xác nhận)
- [x] 8.2 Điều chỉnh đường dẫn dữ liệu, phím tắt cho Mac (dữ liệu `~/Library/Application Support/SFides` do Electron tự chọn; menu kiểu Mac: Giới thiệu/Ẩn/Cửa sổ, phím tắt Cmd do `role`; thêm "Mở thư mục dữ liệu"; xin quyền camera qua hệ thống + lời giải thích trong Info.plist (`perm.js`); biểu tượng Dock; còn thử tay trên Mac thật)
- [x] 8.3 Hướng dẫn mở app khi chưa có chứng chỉ Apple Developer (99 USD/năm); tương tự cảnh báo SmartScreen trên Windows (`docs/HUONG-DAN-MO-APP-LAN-DAU.md`: SmartScreen, macOS 15 "Vẫn mở", macOS 14 chuột phải, lệnh `xattr`, camera, cập nhật; cách mở thực tế cần xác nhận trên Mac/Windows thật)
- [ ] 8.4 Chủ dự án (hoặc người có Mac) thử và báo lỗi

### Giai đoạn 9 — Hoàn thiện
- [x] 9.1 Hướng dẫn sử dụng ngắn (có ảnh), hướng dẫn sao lưu/khôi phục (`docs/HUONG-DAN-SU-DUNG.md` với 12 ảnh trong `docs/anh/`, chụp từ app thật bằng dữ liệu mẫu qua `tools/chup-anh-huong-dan.py`; `docs/HUONG-DAN-SAO-LUU-KHOI-PHUC.md`; test kiểm ảnh, tên nút/menu khớp mã; chưa có ảnh menu Electron vì không chụp được ở môi trường này; các bước khôi phục thủ công cần thử trên máy thật)
- [x] 9.2 Cách cập nhật phiên bản mà không mất dữ liệu (`docs/HUONG-DAN-CAP-NHAT.md`: sao lưu trước, cài đè cho bản cài/chạy ngay/Mac, kiểm sau cập nhật, quay về bản cũ; còn thử tay cài đè trên máy thật)
- [x] 9.3 Bảng kiểm cuối: danh sách nút đã thử và kết quả (`docs/BANG-KIEM-CUOI.md`, sinh bằng `sh tools/chay-kiem-nut.sh`: 119/119 bước thao tác đạt + 58 nút bấm thử không lỗi; mục C liệt kê việc còn phải thử tay trên Windows/Mac/camera/Drive thật; đã sửa kịch bản `check-sukien2.js` còn giả lập `prompt()` cũ)

---

## 3. Rủi ro

| Rủi ro | Cách giảm |
|---|---|
| Mã gốc là chồng các bản vá, tách có thể phát sinh lỗi ẩn | Giai đoạn 5 rà từng nút; script tách chạy lại được |
| Không chạy được cửa sổ Electron ở môi trường của tôi | Chủ dự án thử trên máy thật sau mỗi giai đoạn |
| Mất dữ liệu do quên mật khẩu hoặc hỏng file | File khóa khôi phục + sao lưu hằng ngày |
| Mac cảnh báo vì chưa ký ứng dụng | Hướng dẫn mở sẵn; cân nhắc mua chứng chỉ sau |

---

## 4. Cấu trúc thư mục dự kiến

```
sfides/
├─ package.json                 # electron, electron-builder
├─ .github/workflows/build.yml  # build exe (sau thêm dmg)
├─ assets/logo.png              # 1 file logo duy nhất, thay là xong
├─ src/
│  ├─ main/                     # Electron: cửa sổ, lưu file, sao lưu
│  └─ renderer/
│     ├─ index.html             # khung đăng nhập + 3 tab
│     ├─ js/localdb.js          # lớp dữ liệu offline
│     ├─ js/rpc.js              # hàm server giả lập
│     ├─ js/core.js             # hàm dùng chung
│     └─ js/giaoly/*.js         # mã Giáo Lý gốc đã tách
├─ schema.json                  # cấu trúc bảng
├─ tools/                       # script tách, trích schema
└─ test/                        # test tự động
```

---

## 5. Cách làm việc từng vòng

1. Tôi hoàn thành 1 giai đoạn → gửi file zip + danh sách phần đã xong/chưa xong.
2. Bạn đẩy lên GitHub, build, thử trên máy thật.
3. Bạn báo lỗi (ảnh chụp màn hình + mô tả thao tác).
4. Tôi sửa và gửi bản mới. Lặp lại đến khi ổn rồi mới sang giai đoạn tiếp.
