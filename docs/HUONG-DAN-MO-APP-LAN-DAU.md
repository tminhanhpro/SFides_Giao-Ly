# SFides — Mở ứng dụng lần đầu (Windows và Mac)

SFides chưa có "chữ ký số" của nhà phát hành (Apple Developer và chứng chỉ ký mã cho Windows đều mất phí hằng năm). Vì vậy Windows và macOS sẽ **cảnh báo ở lần mở đầu tiên**. Đây là cảnh báo thông thường với ứng dụng chưa ký, không có nghĩa là tệp bị hỏng hay có virus. Chỉ cần làm theo các bước dưới **một lần**; những lần sau mở bình thường.

> Chỉ cài SFides từ tệp do chính người quản lý dự án gửi hoặc tải từ kho GitHub của dự án. Đừng làm các bước dưới đây với tệp lấy từ nguồn lạ.

---

## A. Windows — màn hình xanh "Windows đã bảo vệ PC của bạn" (SmartScreen)

Áp dụng cho cả bản cài (`SFides-Install-….exe`) và bản chạy ngay (`SFides-Portable-….exe`).

1. Khi hiện hộp **"Windows đã bảo vệ PC của bạn"**, bấm chữ **Thông tin thêm** (More info).
2. Nút **Vẫn chạy** (Run anyway) hiện ra → bấm vào.
3. Bản cài: làm theo trình cài đặt (có thể chọn thư mục cài). Bản chạy ngay: ứng dụng mở luôn.

Nếu tải về từ trình duyệt mà Windows chặn không cho mở: chuột phải tệp `.exe` → **Thuộc tính** → ở cuối tab Chung tích **Bỏ chặn** (Unblock) → OK, rồi mở lại.

Nếu phần mềm diệt virus (không phải của Windows) cảnh báo: chọn cho phép/bỏ qua tệp này, hoặc thêm vào danh sách ngoại lệ.

**Nơi cài và nơi lưu dữ liệu (Windows):** bản cài đặt mặc định cài vào ổ D, E, F… (ổ cố định đầu tiên khác C); máy chỉ có ổ C thì cài vào C. Bạn vẫn có thể bấm **Duyệt** để chọn nơi khác. **Dữ liệu của bạn nằm trong thư mục `data` ngay trong thư mục cài** (ví dụ `D:\SFides\data`; dùng menu **Tệp → Mở thư mục dữ liệu**). Bản **chạy ngay** (`Portable`, không cài) lưu dữ liệu trong thư mục `SFides-data` nằm cạnh tệp `.exe`. Gỡ cài đặt **không** xóa thư mục `data`. Bản cũ (trước b9_5) lưu ở `%APPDATA%\SFides`; lần mở đầu tiên SFides tự chép dữ liệu đó sang nơi mới và giữ nguyên bản cũ. Menu **Tệp → Sao lưu ngay** và **Mở thư mục sao lưu** dùng để sao lưu.

---

## B. macOS — "không thể mở vì không xác minh được nhà phát triển"

> Hướng dẫn cài và chạy trên Mac **từng bước, đầy đủ hơn** (chọn bản chip, tải, cài, mở lần đầu, camera, dữ liệu, đồng bộ, cập nhật, gỡ, sự cố): `HUONG-DAN-CAI-MAC.md`.

Chọn đúng tệp `.dmg` cho máy của bạn:

| Máy Mac | Tệp |
|---|---|
| Chip Apple (M1, M2, M3, M4…) | `SFides-macOS-….-arm64.dmg` |
| Chip Intel | `SFides-macOS-….-x64.dmg` |

Không chắc? Bấm biểu tượng Apple → **Giới thiệu về máy Mac này**: nếu ghi "Chip Apple …" thì dùng `arm64`, nếu ghi "Intel" thì dùng `x64`.

### Cài đặt
1. Mở tệp `.dmg`, **kéo SFides vào thư mục Applications (Ứng dụng)**.
2. Đóng cửa sổ `.dmg`, bấm chuột phải vào biểu tượng ổ đĩa SFides trên Desktop → Eject (Đẩy ra).

### Mở lần đầu — macOS 15 (Sequoia) trở lên
1. Mở **SFides** trong Applications. macOS báo không mở được → bấm **Xong** (Done).
2. Vào **Cài đặt Hệ thống → Quyền riêng tư & Bảo mật** (System Settings → Privacy & Security), kéo xuống phần **Bảo mật**.
3. Thấy dòng *"SFides" đã bị chặn…* → bấm **Vẫn mở** (Open Anyway) → nhập mật khẩu máy → **Mở**.

### Mở lần đầu — macOS 14 (Sonoma) trở xuống
Bấm **chuột phải** (hoặc giữ phím Control + bấm) vào SFides trong Applications → **Mở** → bấm **Mở** lần nữa trong hộp thoại.
(Nếu cách này không hiện nút Mở, dùng các bước của macOS 15 ở trên.)

### Nếu macOS báo "SFides đã hỏng và không thể mở" (Move to Bin)
Đây là cờ cách ly của macOS với tệp tải từ mạng, **không phải** tệp hỏng. Mở ứng dụng **Terminal** (Spotlight: gõ "Terminal"), dán đúng một dòng sau rồi Enter:

```
xattr -dr com.apple.quarantine /Applications/SFides.app
```

Sau đó mở SFides lại như bình thường.

### Camera (quét QR điểm danh)
Lần đầu bấm quét, macOS hỏi quyền camera → chọn **OK**. Nếu đã lỡ từ chối: **Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Camera** → bật **SFides**, rồi mở lại app.

**Dữ liệu của bạn** nằm ở `~/Library/Application Support/SFides` (thư mục bị ẩn; dùng menu **Tệp → Mở thư mục dữ liệu** của SFides).

---

## C. Khi nào các cảnh báo này biến mất?

- **macOS:** khi dự án đăng ký Apple Developer Program (99 USD/năm) và ký + "công chứng" (notarize) ứng dụng.
- **Windows:** khi dự án mua chứng chỉ ký mã (có phí hằng năm). Ngay cả khi đã ký, SmartScreen có thể còn cảnh báo vài tuần đầu cho tới khi ứng dụng có đủ lượt tải.

Hiện tại dự án **chưa** làm hai việc này; việc có làm hay không do người quản lý dự án quyết định.

---

## D. Cập nhật phiên bản mới

Cài đè bản mới lên bản cũ (Windows: chạy lại bản cài; Mac: kéo SFides mới vào Applications, chọn Thay thế). Dữ liệu nằm ngoài ứng dụng nên không bị mất. **Hãy bấm Tệp → Sao lưu ngay trước khi cập nhật.** Bản mới chưa ký nên có thể hiện lại cảnh báo ở lần mở đầu — làm lại các bước trên.
