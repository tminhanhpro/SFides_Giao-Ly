# SFides — Tiến độ kiểm cuối Bước 8.9.7.6 → 8.9.8 (ghi ngày 20/12/2026)

Ghi lại để làm tiếp ở cuộc trò chuyện mới. Quy ước: mỗi phần nhỏ một zip riêng, không gộp; chạy lại `npm test` trước khi đóng zip.

## Đã kiểm (xong)
- **`npm test`**: chạy sau 5b và 5c, thoát mã 0 (cần `npm install --ignore-scripts`, `npm run vendor`, `npm run build` trước). Chưa chạy lại sau khi sửa `tools/smoke.js` (chỉ sửa công cụ kiểm, không đụng `src/`).
- **Smoke (`tools/smoke.js`)**: bấm 121 nút, **0 lỗi** (số cũ: 103). Chạy 4 phần vì mỗi lệnh bash ≤ 300 giây: `SMOKE_ONLY=0,1` (24 nút) · `2,3,4,5` (68) · `6,7` (7) · `sk` (22). Số nút mỗi vùng: lop 14, lop/lesson 11, lop/student 27, lop/grade 16, lop/exam 13, lop/schedule 13, sukien 2, dangky 5; chi tiết sự kiện: overview 4, agenda 3, roster 6, kanban 3, budget 6. Kết quả gộp ở `test-output/kiem-nut/smoke.json`.
- **Bài `check-*`**: 45 / 102 đã chạy bằng `sh tools/chay-kiem-nut-lo.sh` (kết quả `test-output/kiem-nut/<tên>.rc|.out`): **42 đạt, 3 báo lỗi** (xem dưới).

### 3 bài báo lỗi (chưa sửa)
| Bài | Dòng lỗi | Nguyên nhân |
|---|---|---|
| `check-khung` | danh sách mục menu thực tế có thêm `baoloi` so với danh sách bài kiểm mong đợi | **Đã xác nhận:** `khung.js` có mục `baoloi` ("Gởi báo lỗi", nhóm tools) mà `check-khung.js` chưa biết → sửa BÀI KIỂM |
| `check-dong-bo-thu-muc` | "thư mục lỗi: có thông báo, hai nút mở lại" (dòng 40 của bài) | **Chưa điều tra.** Nghi: từ 8.9.7.4c, Đồng bộ ngay kiểm thư mục trước và báo bằng câu ngắn của `SfidesSyncDirError`, không còn câu "Không đồng bộ được: …" mà bài đang đợi |
| `check-ngonngu` | "thanh đầu có nút 🌐 English" và "bấm lại về tiếng Việt" | **Chưa điều tra.** Nghi: nút ngôn ngữ nay là `[data-shell-lang]` với nhãn khác chữ "English" (bài kiểm cũ chọn theo chữ) |

Lưu ý: bài kiểm cũ từng báo lỗi do BÀI KIỂM chứ không do mã app (xem mục Bước 8.6 trong `TIEP-THEO.md`). Với hai bài "chưa điều tra", phải xem mã app và bài kiểm trước khi kết luận; nếu là lỗi thật của app thì sửa app, rồi ghi rõ.

### 45 bài đã chạy
`check-ban-phim`, `check-caidat`, `check-chon-lop`, `check-chungnhan`, `check-chuyen-canh`, `check-co-gian`, `check-dang-ky-danh-sach`, `check-dang-ky-hop`, `check-dangky`, `check-dangnhap`, `check-dethi`, `check-diem`, `check-diemdanh`, `check-dong-bo-hop`, `check-dong-bo-nhap`, `check-dong-bo-thu-muc` ✗, `check-dong-bo-xem-truoc`, `check-hoc-vien-bang`, `check-hocvien`, `check-hop-thoai-chungnhan`, `check-hop-thoai-chungnhan-loai`, `check-hop-thoai-dethi`, `check-hop-thoai-lenlop`, `check-hop-thoai-qr`, `check-hoso`, `check-in-an-xem-truoc`, `check-khoa`, `check-khung` ✗, `check-lenlop`, `check-lichhoc`, `check-lop`, `check-may-test-camera-thumuc`, `check-may-test-in-giay`, `check-may-test-keo-tha`, `check-may-test-khung`, `check-may-test-pdf`, `check-ngonngu` ✗, `check-phong-to`, `check-qr`, `check-so-ho-hop`, `check-su-kien-chi-tiet`, `check-su-kien-chuong-trinh`, `check-su-kien-danh-sach-trang-thai`, `check-su-kien-gan-ht-loat`, `check-su-kien-ghi-khoan`

## Còn phải làm
### 57 bài `check-*` chưa chạy
`check-su-kien-giao-viec`, `check-su-kien-khao-sat`, `check-su-kien-khao-sat-hop`, `check-su-kien-khao-sat-ketqua`, `check-su-kien-lich`, `check-su-kien-lich-nhieu`, `check-su-kien-lich-thang`, `check-su-kien-loc`, `check-su-kien-phan-cong`, `check-su-kien-phu-huynh`, `check-su-kien-quet-qr`, `check-su-kien-so-thu-chi`, `check-su-kien-thanh-vien`, `check-su-kien-the`, `check-su-kien-them-hoc-vien`, `check-su-kien-thu-phi`, `check-su-kien-thu-vien-anh`, `check-su-kien-tien-do`, `check-su-kien-tong-quan`, `check-su-kien-vung-tab`, `check-su-kien-y-te-gan-ht`, `check-sukien1`, `check-sukien2`, `check-sukien3`, `check-sukien4`, `check-sukien5`, `check-sukien6`, `check-sukien7`, `check-sync-nhap`, `check-sync-thumuc`, `check-sync-xuat`, `check-tab-con`, `check-tai-khoan-bieu-mau`, `check-tai-khoan-doi-mat-khau`, `check-tai-khoan-hop`, `check-thao-tac`, `check-thong-ke`, `check-tu-dien`, `check-tu-dien-chot`, `check-tu-dien-dangky`, `check-tu-dien-dongbo`, `check-tu-dien-dongbo-thumuc`, `check-tu-dien-hopthoai-dom`, `check-tu-dien-hopthoai-goc`, `check-tu-dien-khaothi`, `check-tu-dien-kiemtramay`, `check-tu-dien-lichhoc`, `check-tu-dien-lop`, `check-tu-dien-main`, `check-tu-dien-soho`, `check-tu-dien-sukien1`, `check-tu-dien-sukien2`, `check-tu-dien-sukien3`, `check-tu-dien-taikhoan`, `check-tu-dien-ten-trung`, `check-tuong-phan`, `check-xlsx`

Cách chạy: `NODE_PATH` có playwright, xlsx, acorn → `sh tools/chay-kiem-nut-lo.sh` (mỗi lần xong khoảng 8–10 bài; lặp tới khi in "xong 102 / 102"; bài đã có `.rc` được bỏ qua nên nếu mất thư mục `test-output/kiem-nut` thì chạy lại từ đầu). Bỏ `check-electron` và `check-mac-menu` (cần Electron thật). Sau khi chạy xong: `grep -l '^LỖI' test-output/kiem-nut/*.out` (có bài in LỖI nhưng vẫn thoát mã 0).

## Cập nhật 8.9.8.1 (20/12/2026) — XONG
- Chạy xong 57 bài `check-*` còn lại: **102 / 102 đã chạy, 99 đạt, 3 lỗi** — chính là 3 lỗi đã ghi ở trên (`check-khung`, `check-dong-bo-thu-muc`, `check-ngonngu`). Không có bài nào in `LỖI` ngoài 3 bài này, không có bài nào thoát mã khác 0 ngoài 3 bài này.
- Lưu ý môi trường: `npm install playwright` mặc định lấy bản mới nhất, đòi trình duyệt khác bản có sẵn → mọi bài đều rớt "Executable doesn't exist". Phải cài đúng phiên bản trùng với trình duyệt đã có (`npm install --no-save --ignore-scripts playwright@<phiên bản của pip show playwright>`), rồi xóa các `.rc/.out` chứa chữ "Executable doesn't exist" và chạy lại.
- `tools/chay-kiem-nut-lo.sh`: đổi ngưỡng dừng mỗi lượt từ 215 xuống 150 giây (bài Sự Kiện chạy lâu, 215 giây dễ vượt giới hạn 300 giây của một lệnh). Mỗi lượt xong khoảng 7–8 bài.
- **8.9.8.2 đã xong** (zip `SFides_ux8_9_8_2.zip`): `check-khung` đạt 10/10. Ngoài `baoloi` (danh sách 8 mục, phím End, phím ↑), sửa thêm một chỗ ghi cứng độ rộng menu 232 px — thực tế là token `--sidebar-w` = 264 px; bài kiểm nay đọc từ token. Chỉ sửa bài kiểm, không đổi app. Còn 2 lỗi: `check-dong-bo-thu-muc`, `check-ngonngu`.
- **8.9.8.3a đã xong** (zip `SFides_ux8_9_8_3a_0.zip`): `check-dong-bo-thu-muc` đạt hết. Lỗi ở bài kiểm (chờ câu "Không đồng bộ được: " cũ trong khi app từ 8.9.7.4c báo tiêu đề lý do); đã sửa và thêm ca lỗi khác. Còn 1 lỗi: `check-ngonngu`.
- **8.9.8.3b đã xong** (zip `SFides_ux8_9_8_3b_0.zip`): `check-ngonngu` đạt 11/11. Lỗi ở bài kiểm (nút ngôn ngữ nay hiện `VIE`/`EN`, không còn chữ "English"); đã sửa, kiểm thêm `aria-label`. **Cả 3 lỗi đã biết đều là lỗi bài kiểm, app không đổi.**
- **8.9.8.4 đã xong** (zip `SFides_ux8_9_8_4_0.zip`): chạy lại toàn bộ — smoke 121 nút 0 lỗi, `check-*` 102/102 đạt. Không còn lỗi nào. **Không chạy song song:** 4–6 bài cùng lúc làm 18 bài báo lỗi giả (quá tải, có bài quá giờ mã 124); chạy tuần tự lại đều đạt.
- **8.9.8.5 đã xong** (zip chốt `SFides_ux8_9_8_5_0.zip`): `docs/BANG-KIEM-CUOI.md` tạo lại (190/190 bước, 121 nút, 0 lỗi, thêm mục 7b Khung Đồng bộ); `npm test` 136 bộ đạt. **8.9.8 Kiểm cuối hoàn tất.**
- Việc kế tiếp: **8.9.9** (đối chiếu phân quyền, bắt đầu 8.9.9.1 — cần chủ dự án chốt G2 và G5 trước, xem `docs/plan_dongbo.md`), **8.9.10** (hướng dẫn cài Drive/OneDrive/Dropbox), **8.9.3b** (máy GLV nhận dữ liệu lần đầu).
