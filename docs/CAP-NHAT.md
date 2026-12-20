# Cập nhật tự động (8.8.7)

App kiểm tra bản mới trên GitHub Releases của `tminhanhpro/SFides_Giao-Ly` (8 giây sau khi mở, và khi bấm **Trợ giúp → Kiểm tra bản cập nhật**).

| Bản đang dùng | Hành vi |
|---|---|
| Windows, **bản cài đặt** (`SFides-Install-x.y.z.exe`) | Hỏi → tải → hỏi khởi động lại → tự cài. Sao lưu dữ liệu trước khi cài; thư mục `data` trong thư mục cài được giữ nguyên. |
| Windows **chạy ngay** (`SFides-Portable`) và macOS | Chỉ báo có bản mới và mở trang tải (portable không tự cài được; macOS chưa ký số). |
| Chạy khi phát triển | Không làm gì. |

## Phát hành một bản mới
1. Sửa `"version"` trong `package.json` (ví dụ `0.2.0`), commit, push.
2. `git tag v0.2.0 && git push origin v0.2.0`
3. Workflow **Phat hanh** build Windows + macOS và đăng lên Releases (kèm `latest.yml` để app Windows nhận ra bản mới). Tag phải trùng `version`, nếu không workflow dừng.

Lưu ý: repo phải **công khai** (public) thì máy người dùng mới đọc được Releases. Máy đang chạy bản cũ (chưa có tính năng này) phải cài tay bản đầu tiên có cập nhật tự động một lần.
