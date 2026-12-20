# SFides trên máy Mac — cài đặt và chạy từng bước

Dành cho người dùng máy Mac (MacBook, iMac, Mac mini…). Làm lần lượt từ **Bước 1** đến **Bước 7**; mỗi bước xong mới sang bước sau. Phần **Sự cố thường gặp** ở cuối để tra khi gặp thông báo lạ.

> Chỉ cài SFides từ tệp do chính người quản lý dự án gửi hoặc tải từ kho GitHub của dự án. SFides **chưa có chữ ký số của Apple** (Apple Developer Program mất phí hằng năm), nên macOS sẽ cảnh báo ở **lần mở đầu tiên**. Đây là cảnh báo thông thường với ứng dụng chưa ký, không có nghĩa tệp hỏng hay có virus. Làm đúng Bước 4 **một lần**; những lần sau mở như mọi ứng dụng khác.

Phần chung cho cả Windows và Mac nằm ở `HUONG-DAN-MO-APP-LAN-DAU.md`; cách dùng app nằm ở `HUONG-DAN-SU-DUNG.md`.

---

## Bước 1. Xem máy Mac của bạn dùng chip gì

Có **hai bản cài khác nhau**, chọn sai là app không chạy (hoặc chạy chậm).

1. Bấm biểu tượng **Apple** (góc trên bên trái màn hình) → **Giới thiệu về máy Mac này** (About This Mac).
2. Nhìn dòng **Chip** (hoặc **Bộ xử lý**):
   - Ghi **Apple M1 / M2 / M3 / M4…** → dùng bản **`arm64`**.
   - Ghi **Intel …** → dùng bản **`x64`**.

| Máy Mac | Tệp cần tải |
|---|---|
| Chip Apple (M1, M2, M3, M4…) | `SFides-macOS-<số phiên bản>-arm64.dmg` |
| Chip Intel | `SFides-macOS-<số phiên bản>-x64.dmg` |

Lưu ý: bản `arm64` **không chạy** trên Mac Intel. Bản `x64` trên Mac chip Apple có thể chạy nhờ Rosetta (macOS sẽ tự hỏi cài Rosetta nếu cần) nhưng chậm hơn, vì vậy hãy dùng đúng bản.

Phiên bản macOS thấy ngay trong cửa sổ đó (ví dụ "macOS Sequoia 15.1"). Hãy nhớ **số 15 hay 14…**, vì Bước 4 làm khác nhau theo số này. SFides chưa được thử trên mọi đời macOS; nếu máy quá cũ mà không mở được, báo lại kèm phiên bản macOS.

---

## Bước 2. Tải tệp cài đặt (`.dmg`)

Chọn **một** trong hai cách.

**Cách A — người quản lý gửi tệp:** lưu tệp `.dmg` vào thư mục **Tải về** (Downloads).

**Cách B — tự tải từ GitHub:**
1. Mở trình duyệt, vào trang **Releases** của dự án: `https://github.com/tminhanhpro/SFides_Giao-Ly/releases`
2. Chọn bản **mới nhất** (nằm trên cùng), kéo xuống mục **Assets**.
3. Bấm tải đúng tệp theo Bước 1 (`…-arm64.dmg` hoặc `…-x64.dmg`). **Bỏ qua** các tệp `.exe`, `.blockmap`, `.yml`.

Nếu người quản lý đưa bản lấy từ tab **Actions** (mục `sfides-macos`): tải về là một tệp `.zip`, bấm đúp để giải nén, bên trong có hai tệp `.dmg`; chọn đúng tệp theo Bước 1.

---

## Bước 3. Cài SFides vào thư mục Ứng dụng

1. Bấm đúp tệp `.dmg` vừa tải. Một cửa sổ mở ra, có biểu tượng **SFides** và lối tắt **Applications** (Ứng dụng).
2. **Kéo biểu tượng SFides thả lên Applications.** Chờ sao chép xong.
3. Đóng cửa sổ đó. Trên Desktop (hoặc cột bên trái của Finder) có ổ đĩa tên **SFides …**: bấm chuột phải → **Đẩy ra** (Eject).
4. Có thể xóa tệp `.dmg` trong Tải về cho gọn (không bắt buộc).

> Phải kéo vào **Applications**, đừng chạy thẳng từ cửa sổ `.dmg` (ổ đĩa `.dmg` chỉ là ổ tạm, đẩy ra là mất lối mở app, và các bước ở Bước 4 viết cho bản đã nằm trong Applications).

---

## Bước 4. Mở SFides lần đầu (qua cảnh báo của macOS)

Mở **Finder → Applications**, bấm đúp **SFides**. Cách làm tiếp theo tùy phiên bản macOS ở Bước 1.

### macOS 15 (Sequoia) trở lên
1. macOS báo không mở được SFides → bấm **Xong** (Done). *(Đừng bấm "Move to Bin / Chuyển vào Thùng rác".)*
2. Mở **Cài đặt Hệ thống** (System Settings) → **Quyền riêng tư & Bảo mật** (Privacy & Security) → kéo xuống phần **Bảo mật** (Security).
3. Thấy dòng *"SFides" đã bị chặn để bảo vệ máy Mac của bạn* → bấm **Vẫn mở** (Open Anyway).
4. Nhập mật khẩu (hoặc Touch ID) của máy Mac → bấm **Mở** (Open) ở hộp thoại cuối.

Nút **Vẫn mở** chỉ hiện **sau khi bạn vừa thử mở app ở bước 1**. Nếu không thấy, quay lại Applications, bấm đúp SFides một lần nữa rồi vào lại Quyền riêng tư & Bảo mật.

### macOS 14 (Sonoma) trở xuống
1. Trong Applications, bấm **chuột phải** vào SFides (hoặc giữ phím **Control** rồi bấm) → chọn **Mở** (Open).
2. Hộp thoại cảnh báo hiện ra → bấm **Mở** lần nữa.

Nếu hộp thoại không có nút Mở, làm theo các bước của macOS 15 ở trên.

### Nếu macOS báo "SFides đã hỏng và không thể mở"
Đây là **cờ cách ly** macOS gắn vào mọi tệp tải từ mạng, **không phải** tệp hỏng.
1. Mở **Terminal**: nhấn **Command (⌘) + Phím cách**, gõ `Terminal`, nhấn Enter.
2. Dán đúng **một dòng** sau rồi nhấn Enter (không có thông báo gì là bình thường):

```
xattr -dr com.apple.quarantine /Applications/SFides.app
```

3. Đóng Terminal, mở SFides lại như bình thường.

Làm xong Bước 4 một lần, các lần sau chỉ cần bấm đúp SFides (hoặc bấm biểu tượng trong Dock / Launchpad).

**Mẹo:** để mở nhanh, khi SFides đang chạy bấm chuột phải biểu tượng trong Dock → **Tùy chọn** → **Giữ trong Dock**.

---

## Bước 5. Thiết lập lần đầu và đăng nhập

Lần đầu mở, SFides hiện màn hình nhập **thông tin giáo xứ** và tạo **tài khoản quản trị viên**:
1. Điền các ô có dấu `*`; mật khẩu tối thiểu 6 ký tự → **Bắt đầu sử dụng**.
2. App hiện **khóa khôi phục khẩn cấp**. **Bấm tải file khóa và lưu vào USB hoặc nơi an toàn.** Nếu quên mật khẩu quản trị, đây là cách duy nhất để vào lại app.
3. Những lần sau: đăng nhập bằng tên đăng nhập và mật khẩu.

Chi tiết từng màn hình: `HUONG-DAN-SU-DUNG.md`, mục 1 và 2.

**Phím tắt trên Mac:** trong hướng dẫn, phím **Alt** chính là phím **Option (⌥)**. **Option + 1 … Option + 6** mở các mục menu trái theo thứ tự đang hiện; **Esc** đóng hộp thoại.

**Menu trên cùng màn hình (thanh menu của Mac):** **SFides** (Giới thiệu, Ẩn, Thoát SFides), **Tệp** (Sao lưu ngay, Mở thư mục sao lưu, Mở thư mục dữ liệu), **Sửa**, **Xem**, **Cửa sổ**, **Trợ giúp** (Mở thư mục dữ liệu, Kiểm tra bản cập nhật). Thoát hẳn app: **SFides → Thoát SFides** (hoặc ⌘Q). Bấm nút đỏ góc trên cửa sổ chỉ đóng cửa sổ.

---

## Bước 6. Cho phép camera (quét QR điểm danh)

1. Lần đầu bấm **Quét QR Điểm Danh**, macOS hỏi quyền dùng camera → chọn **OK**.
2. Nếu đã lỡ bấm **Không cho phép**: **Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Camera** → bật công tắc **SFides** → **thoát hẳn SFides (⌘Q) rồi mở lại**.
3. Không thấy SFides trong danh sách Camera: mở SFides, bấm quét QR một lần để macOS hỏi lại, rồi quay lại danh sách.

Thử nhanh: menu trái → **Kiểm tra máy** → bài thử camera.

---

## Bước 7. Dữ liệu, sao lưu và đồng bộ trên Mac

**Dữ liệu của bạn nằm ngoài ứng dụng**, ở thư mục:

```
~/Library/Application Support/SFides
```

Thư mục `Library` bị ẩn. Cách mở dễ nhất: trong SFides bấm **Tệp → Mở thư mục dữ liệu**. Hoặc trong Finder: menu **Đi** → **Đi tới thư mục…** → dán đường dẫn trên → Enter.

**Sao lưu (nên làm thường xuyên và trước mỗi lần cập nhật):** **Tệp → Sao lưu ngay**; xem bản sao lưu bằng **Tệp → Mở thư mục sao lưu**. Chép thư mục sao lưu ra USB hoặc ổ đám mây. Cách khôi phục: `HUONG-DAN-SAO-LUU-KHOI-PHUC.md`.

**Đồng bộ nhiều máy qua thư mục chung** (Google Drive / OneDrive / Dropbox):
1. Cài ứng dụng đám mây trên Mac (ví dụ **Google Drive for Desktop**), đăng nhập, tạo thư mục chung (ví dụ `SFides-DongBo`) và chia sẻ quyền chỉnh sửa cho các máy khác.
2. Trong SFides: menu trái → **Đồng bộ** → **Chọn thư mục…** → chọn thư mục chung đó → **Đồng bộ ngay**.
3. Trên Mac, thư mục Google Drive thường nằm ở `/Users/<tên-của-bạn>/Library/CloudStorage/GoogleDrive-<email>/My Drive/SFides-DongBo`; Dropbox ở `/Users/<tên-của-bạn>/Dropbox/SFides-DongBo`. Tên người dùng và email trên máy bạn sẽ khác.
4. Nếu app báo không đọc được thư mục: trong ứng dụng đám mây, chọn **Giữ tệp trên máy** (Available offline / Mirror files) cho thư mục đó, đợi tải xong rồi bấm **Kiểm tra lại**. Nếu lần đầu SFides bị macOS chặn truy cập thư mục (Tài liệu, Màn hình nền, ổ đám mây…), chọn **OK** ở hộp thoại hỏi quyền.

Từng bước chi tiết cho Google Drive, OneDrive, Dropbox và lịch tự đồng bộ: `HUONG-DAN-SU-DUNG.md`, mục 8 và 8.1 (trong app: **Đồng bộ → Xem hướng dẫn**).

---

## Cập nhật lên bản mới

SFides kiểm tra bản mới khoảng 8 giây sau khi mở, hoặc khi bấm **Trợ giúp → Kiểm tra bản cập nhật**. **Trên Mac app chỉ báo có bản mới và mở trang tải**, không tự cài (vì chưa ký số). Làm như sau:
1. **Tệp → Sao lưu ngay.**
2. Tải bản `.dmg` mới (đúng chip như Bước 1–2).
3. Mở `.dmg`, kéo SFides vào **Applications**, khi hỏi chọn **Thay thế** (Replace).
4. Mở SFides. Bản mới chưa ký nên có thể hiện lại cảnh báo ở lần mở đầu → làm lại Bước 4. Dữ liệu nằm ngoài ứng dụng nên **không mất**.

Cách cập nhật chung cho cả Windows: `HUONG-DAN-CAP-NHAT.md`.

## Gỡ cài đặt

1. Thoát SFides (⌘Q).
2. Trong Applications, kéo **SFides** vào **Thùng rác**.
3. Việc này **không xóa dữ liệu**. Chỉ khi chắc chắn không cần nữa (đã sao lưu ra nơi khác), mới xóa thư mục `~/Library/Application Support/SFides`.

---

## Sự cố thường gặp

| Thông báo / hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| "Không thể mở SFides vì không xác minh được nhà phát triển" | App chưa ký số của Apple | Bước 4 (macOS 15: **Vẫn mở**; macOS 14 trở xuống: chuột phải → **Mở**) |
| "SFides đã hỏng và không thể mở" / "Move to Bin" | Cờ cách ly của macOS | Lệnh `xattr -dr com.apple.quarantine /Applications/SFides.app` ở Bước 4 |
| Không thấy nút **Vẫn mở** trong Quyền riêng tư & Bảo mật | Chưa thử mở app, hoặc đã quá lâu sau lần thử | Bấm đúp SFides trong Applications một lần, rồi vào lại Cài đặt Hệ thống |
| App không mở được dù đã làm Bước 4 | Có thể cài nhầm bản chip (arm64 trên Mac Intel) | Gỡ SFides, tải lại đúng bản theo Bước 1 |
| macOS đòi cài **Rosetta** | Đang dùng bản `x64` trên Mac chip Apple | Chọn **Cài đặt**, hoặc tốt hơn tải bản `arm64` |
| Mở app không có gì xảy ra, không có cửa sổ | App đang chạy ẩn (đã đóng cửa sổ nhưng chưa thoát) | Bấm biểu tượng trong Dock; hoặc **SFides → Thoát SFides** rồi mở lại |
| Quét QR không có hình camera | Chưa cấp quyền camera | Bước 6 |
| Mất mật khẩu quản trị | — | Màn đăng nhập → **Mất mật khẩu quản trị?** → nạp file khóa đã lưu ở Bước 5 |
| Không thấy dữ liệu cũ sau khi cập nhật | Dữ liệu nằm ngoài app nên thường không mất; có thể đang đăng nhập máy / tài khoản Mac khác | Mở **Tệp → Mở thư mục dữ liệu** kiểm tra; nếu cần, khôi phục từ bản sao lưu (`HUONG-DAN-SAO-LUU-KHOI-PHUC.md`) |
| Thư mục đồng bộ báo lỗi | Ứng dụng đám mây chưa tải tệp về máy, hoặc thiếu quyền truy cập thư mục | Mục "Đồng bộ nhiều máy" ở Bước 7 |

Khi cần nhờ hỗ trợ, gửi kèm: phiên bản macOS, loại chip (Bước 1), tên tệp `.dmg` đã cài và ảnh chụp thông báo lỗi. Có thể dùng **Kiểm tra máy → Sao chép báo cáo** để gửi kết quả thử camera, thư mục chung, in giấy.

---

## Phụ lục dành cho người quản lý: tự dựng bản Mac

**Không cần Mac** để tạo `.dmg`: đẩy mã lên GitHub → tab **Actions** → chạy **Dong goi macOS** → tải `sfides-macos` (hai tệp `x64` và `arm64`). Bản phát hành chính thức: workflow **Phat hanh** đăng `.dmg` lên **Releases**.

**Chạy thử từ mã nguồn trên Mac** (cho người làm phần mềm):
1. Cài **Node.js** (bản LTS mới, tải ở nodejs.org).
2. Mở Terminal, vào thư mục dự án, chạy lần lượt:

```
npm install
npm run vendor
npm start
```

3. Tự dựng `.dmg` trên Mac: `npm run dist:mac` (kết quả trong thư mục `dist/`; cần công cụ dòng lệnh Xcode, cài bằng `xcode-select --install`). Bản dựng được **ký ad-hoc** (`tools/adhoc-sign.js`) để Mac chip Apple mở được sau Bước 4.

Khi nào cảnh báo biến mất: khi dự án đăng ký Apple Developer Program (99 USD/năm) và ký + "công chứng" (notarize) ứng dụng. Hiện tại chưa làm; việc có làm hay không do người quản lý dự án quyết định.
