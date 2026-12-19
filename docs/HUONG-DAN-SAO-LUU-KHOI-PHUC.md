# SFides — Sao lưu và khôi phục dữ liệu

Toàn bộ dữ liệu SFides nằm **trên máy của bạn**, không có bản nào trên mạng. Vì vậy sao lưu ra ngoài máy (USB, đám mây) là việc quan trọng nhất để không mất dữ liệu khi hỏng ổ đĩa, mất máy hoặc xóa nhầm.

---

## 1. Dữ liệu nằm ở đâu

| Hệ điều hành | Thư mục dữ liệu |
|---|---|
| Windows (bản cài đặt) | thư mục `data` trong thư mục cài, ví dụ `D:\SFides\data` (menu **Tệp → Mở thư mục dữ liệu**). Bản cũ trước b9_5 dùng `%APPDATA%\SFides` |
| Windows (bản chạy ngay) | thư mục `SFides-data` nằm cạnh tệp `.exe` |
| macOS | `~/Library/Application Support/SFides` (Finder → menu **Đi** → **Đi tới thư mục…** → dán đường dẫn) |

Cách nhanh nhất ở cả hai hệ điều hành: trong app, menu **Tệp → Mở thư mục dữ liệu**.

Trong thư mục này:

| Mục | Là gì |
|---|---|
| `data.json` | **toàn bộ dữ liệu**: lớp, học viên, điểm, sự kiện, tài khoản… |
| `files\` | ảnh và tệp đính kèm (thư viện ảnh sự kiện, logo giáo xứ, ảnh scan) |
| `backups\` | các bản sao lưu của `data.json` |

> Gỡ cài đặt app **không** xóa thư mục này.

---

## 2. App tự sao lưu những gì

- **Mỗi ngày một bản**: lần đầu mở app trong ngày, SFides chụp lại `data.json` thành `backups\sfides-NĂM-THÁNG-NGÀY.json`. App giữ **14 bản gần nhất** (14 ngày có mở app), bản cũ hơn tự xóa.
- **Trước khi nhập gói đồng bộ** (`.sfides`): app tự tạo một bản sao lưu, tên dạng `thu-cong-…`.
- **Sao lưu thủ công**: menu **Tệp → Sao lưu ngay** tạo `backups\thu-cong-NĂM-THÁNG-NGÀY_GIỜPHÚTGIÂY.json`. Bản thủ công **không bị tự xóa**; thỉnh thoảng hãy dọn bớt bản cũ.
- Menu **Tệp → Mở thư mục sao lưu** mở thẳng thư mục `backups`.

**Lưu ý quan trọng**
1. Các bản trong `backups\` **chỉ gồm `data.json`**, **không gồm ảnh** trong thư mục `files\`.
2. Chúng nằm **cùng ổ đĩa** với dữ liệu chính, nên không cứu được bạn khi hỏng ổ đĩa hay mất máy. Cần chép ra ngoài (mục 3).
3. Ghi dữ liệu được làm an toàn: mất điện giữa chừng không làm hỏng `data.json` đang có.

---

## 3. Sao lưu ra ngoài máy (nên làm định kỳ)

Gợi ý: **mỗi tuần một lần**, và trước khi lên lớp cuối năm, nhập gói đồng bộ, hay cập nhật phiên bản app.

1. Trong app: **Tệp → Sao lưu ngay** (để có bản mới nhất).
2. Đóng SFides.
3. **Tệp → Mở thư mục dữ liệu** (hoặc mở đường dẫn ở mục 1) rồi chép **cả thư mục `SFides`** (hoặc tối thiểu `data.json`, `backups\` và `files\`) sang USB hoặc thư mục Google Drive/OneDrive/Dropbox.
4. Đặt tên thư mục theo ngày, ví dụ `SFides-2026-12-17`, để phân biệt các lần.

Dữ liệu có thông tin học viên và tài khoản: giữ USB ở nơi an toàn, đừng để trong thư mục chia sẻ công khai.

---

## 4. Khôi phục

### 4.1. Dữ liệu hỏng hoặc mất — app tự khôi phục

Nếu `data.json` bị hỏng hoặc không còn, khi mở app SFides **tự lấy bản sao lưu mới nhất còn dùng được** và hiện thông báo kiểu *"Tệp dữ liệu bị hỏng. Đã khôi phục từ bản sao lưu …"*. Tệp hỏng được giữ lại với tên `data.hong-….json` (đừng xóa, có thể cứu thêm được).

Nếu không có bản sao lưu nào dùng được, app báo lỗi và nêu thư mục dữ liệu. Khi đó hãy dùng bản chép ngoài máy (mục 4.2).

### 4.2. Tự khôi phục một bản cụ thể (hoặc từ USB)

Dùng khi bạn lỡ xóa/sửa nhầm dữ liệu và muốn quay về một ngày trước, hoặc chuyển dữ liệu từ máy khác.

1. **Đóng hẳn SFides** (không để chạy nền).
2. Mở thư mục dữ liệu theo đường dẫn ở mục 1 (menu của app không dùng được khi app đã đóng).
3. **Giữ lại bản hiện tại** để lỡ chọn nhầm còn quay lại được: đổi tên `data.json` thành `data-truoc-khi-khoi-phuc.json`.
4. Vào `backups\`, chọn bản muốn dùng (tên có ngày), **chép** nó ra thư mục dữ liệu và **đổi tên thành `data.json`** (đúng tên này, không có chữ thừa).
5. Mở SFides và đăng nhập. Kiểm tra lại dữ liệu cần thiết.

Dữ liệu sau thời điểm của bản sao lưu sẽ **không còn** trong bản vừa khôi phục. Nếu cần lấy lại phần đó, bản `data-truoc-khi-khoi-phuc.json` vẫn còn.

Khóa khôi phục khẩn cấp cũng lưu trong dữ liệu: nếu bạn đã cấp khóa mới **sau** thời điểm của bản sao lưu, file khóa mới có thể không khớp với bản vừa khôi phục. Khi đó dùng file khóa cũ hơn, hoặc nhờ quản trị viên khác đặt lại mật khẩu.

**Khôi phục ảnh:** chép lại thư mục `files\` từ bản sao lưu ngoài máy (nếu có) vào thư mục dữ liệu, ghi đè thư mục `files\` hiện tại.

### 4.3. Chuyển sang máy tính khác

Cách 1 — **chép dữ liệu**: cài SFides ở máy mới, mở một lần rồi đóng hẳn (để app tạo thư mục dữ liệu). Chép `data.json` và thư mục `files\` từ máy cũ vào thư mục dữ liệu của máy mới (ghi đè), rồi mở app và đăng nhập bằng tài khoản cũ.

Cách 2 — **gói đồng bộ**: trên máy cũ bấm **Đồng bộ → Xuất toàn bộ**, trên máy mới bấm **Nhập gói…** (xem hướng dẫn sử dụng, mục 8). Cách này hợp khi máy mới đã có dữ liệu riêng cần gộp.

---

## 5. Khóa khôi phục khẩn cấp khác gì sao lưu?

| | Khóa khôi phục | Sao lưu |
|---|---|---|
| Dùng khi | quên mật khẩu **quản trị** | mất hoặc hỏng dữ liệu |
| Cứu được | quyền đăng nhập (đặt lại mật khẩu) | dữ liệu lớp, học viên, điểm… |
| Không cứu được | dữ liệu đã mất | mật khẩu đã quên (dùng khóa khôi phục) |

Hãy giữ **cả hai**. Khóa khôi phục cấp lại bằng **Tài khoản → Khóa khôi phục** (chỉ quản trị); mỗi lần cấp khóa mới thì khóa cũ không dùng được nữa.

---

## 6. Bảng kiểm nhanh

- [ ] Đã cất file khóa khôi phục ở nơi an toàn, ngoài máy
- [ ] Hằng tuần: **Tệp → Sao lưu ngay**, rồi chép thư mục dữ liệu ra USB hoặc đám mây
- [ ] Trước lên lớp cuối năm, trước nhập gói đồng bộ, trước cập nhật app: có bản sao lưu mới
- [ ] Thỉnh thoảng thử mở một bản sao lưu để chắc rằng nó dùng được
- [ ] Biết đường dẫn thư mục dữ liệu trên máy mình (mục 1)

## Mở SFides thẳng từ trong WinRAR / 7-Zip
Nếu bấm đúp tệp `.exe` ngay trong cửa sổ WinRAR, 7-Zip hoặc Explorer (chưa giải nén), Windows chỉ bung nó vào thư mục tạm rồi xóa đi. SFides nhận ra điều này, lưu dữ liệu vào `%APPDATA%\SFides` để không bị mất và hiện thông báo. Cách dùng đúng: giải nén SFides ra một thư mục thường (ví dụ ổ D) rồi chạy từ đó; dữ liệu đã nhập sẽ tự chuyển sang thư mục mới.
