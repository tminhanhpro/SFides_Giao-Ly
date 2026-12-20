/* SFides — từ điển Việt → Anh, chia theo khu vực. Thuật ngữ giáo lý sẽ rà lại ở bước 4.7. */

/* 4.2 — khung, menu, nút sáng/tối */
SfidesI18n.add({
  'Giáo lý':'Catechism', 'Hệ thống':'System', 'Lớp Giáo Lý':'Catechism Classes', 'Sự Kiện':'Events', 'Đăng Ký':'Registration',
  'Sổ Hộ':'Household Register', 'Đồng bộ':'Sync', 'Tài khoản':'Accounts', 'Kiểm tra máy':'Device Check',
  'Đổi mật khẩu':'Change password', 'Đăng xuất':'Sign out', 'Menu chính':'Main menu', 'Chuyển tới nội dung chính':'Skip to main content', 'Thu gọn / mở menu':'Collapse / expand menu', 'Ngôn ngữ':'Language',
  'Tối':'Dark', 'Sáng':'Light',
  'Chuyển sang chế độ tối':'Switch to dark mode', 'Chuyển sang chế độ sáng':'Switch to light mode',
  'Chuyển sang chế độ tối (giữ Shift khi bấm: theo máy)':'Switch to dark mode (Shift+click: follow system)',
  'Chuyển sang chế độ sáng (giữ Shift khi bấm: theo máy)':'Switch to light mode (Shift+click: follow system)'
});

/* 4.2 — đăng nhập */
SfidesI18n.add({
  'SFides — Quản lý giáo lý':'SFides — Catechism management', 'SFides - Quản Lý Lớp Giáo Lý':'SFides - Catechism Class Management',
  'Tự động: gói của máy này được ghi vào thư mục sau khi có thay đổi (khoảng 30 giây) và khi đóng app. Việc ghi chỉ cần thư mục trên máy, không cần mạng; Google Drive trên máy sẽ tự tải lên khi có internet. Máy khác vẫn bấm Đồng bộ ngay để nhận.':'Automatic: this computer\'s package is written to the folder after changes (about 30 seconds) and when the app closes. Writing only needs the folder on this computer, no internet; Google Drive on this computer uploads it when online. Other computers still press Sync now to receive.', 'Quản lý lớp giáo lý':'Catechism class management',
  'Đăng nhập':'Sign in', 'Dùng tài khoản do quản trị viên cấp.':'Use the account your administrator gave you.',
  'Tên đăng nhập':'Username', 'Mật khẩu':'Password', 'Hiện':'Show', 'Ẩn':'Hide', 'Phím Caps Lock đang bật.':'Caps Lock is on.',
  'Quên mật khẩu? Nhờ quản trị viên đặt lại.':'Forgot your password? Ask an administrator to reset it.',
  'Mất mật khẩu quản trị?':'Lost the administrator password?',
  'Sai tên đăng nhập hoặc mật khẩu.':'Wrong username or password.',
  'Tài khoản đã bị khóa. Liên hệ quản trị viên.':'This account is locked. Contact an administrator.'
}, [
  [/^Sai quá nhiều lần\. Thử lại sau (\d+) giây\.$/, 'Too many failed attempts. Try again in $1 seconds.']
]);

/* 4.2 — cài đặt lần đầu */
SfidesI18n.add({
  'Chào mừng đến với SFides':'Welcome to SFides',
  'Lần chạy đầu tiên: nhập thông tin giáo xứ và tạo tài khoản quản trị viên.':'First run: enter your parish details and create the administrator account.',
  'Mọi dữ liệu được lưu ngay trên máy này.':'All data is stored on this computer.',
  'Thông tin giáo xứ':'Parish details', 'Tên giáo xứ *':'Parish name *', 'Ví dụ: Giáo xứ Long Kiên':'Example: Giáo xứ Long Kiên',
  'Giáo phận':'Diocese', 'Địa chỉ':'Address', 'Điện thoại giáo xứ':'Parish phone',
  'Tài khoản quản trị viên':'Administrator account', 'Họ tên *':'Full name *', 'Tên đăng nhập *':'Username *',
  'chữ không dấu, số, . _ -':'unaccented letters, digits, . _ -',
  'Mật khẩu * (tối thiểu 6 ký tự)':'Password * (at least 6 characters)', 'Nhập lại mật khẩu *':'Repeat password *',
  'Hiện mật khẩu':'Show password', 'Bắt đầu sử dụng':'Get started', 'Không lưu được.':'Could not save.',
  'Nhập tên giáo xứ.':'Enter the parish name.', 'Nhập họ tên quản trị viên.':'Enter the administrator’s full name.',
  'Nhập tên đăng nhập.':'Enter a username.',
  'Tên đăng nhập 3–30 ký tự: chữ không dấu, số, dấu . _ -':'Username: 3–30 characters, unaccented letters, digits, . _ -',
  'Tên đăng nhập này đã có người dùng.':'This username is already taken.',
  'Mật khẩu nhập lại không khớp.':'The passwords do not match.'
}, [
  [/^Mật khẩu tối thiểu (\d+) ký tự\.$/, 'Password must be at least $1 characters.']
]);

/* 4.2 — khóa khôi phục */
SfidesI18n.add({
  'Khóa khôi phục khẩn cấp':'Emergency recovery key',
  'Nếu quên mật khẩu quản trị, file này là cách duy nhất để vào lại app. Hãy lưu file vào USB hoặc nơi an toàn (không gửi cho người khác).':'If you forget the administrator password, this file is the only way back into the app. Save it to a USB drive or another safe place (do not send it to anyone).',
  'Khóa cũ đã được dùng và hết hiệu lực. Đây là khóa mới. Hãy lưu file vào USB hoặc nơi an toàn (không gửi cho người khác).':'The old key has been used and no longer works. This is your new key. Save the file to a USB drive or another safe place (do not send it to anyone).',
  'Tải file khóa':'Download key file', 'Sao chép':'Copy', 'Tôi đã lưu file khóa ở nơi an toàn':'I have saved the key file somewhere safe', 'Tiếp tục':'Continue',
  'Đã tạo file SFides-khoa-khoi-phuc.txt.':'Created SFides-khoa-khoi-phuc.txt.', 'Đã sao chép khóa.':'Key copied.',
  'Không sao chép được. Hãy bôi đen khóa rồi bấm Ctrl+C.':'Could not copy. Select the key and press Ctrl+C.',
  'Mất mật khẩu quản trị':'Lost administrator password',
  'Chọn file khóa khôi phục đã lưu lúc cài đặt (hoặc dán khóa), rồi đặt mật khẩu mới cho tài khoản quản trị.':'Choose the recovery key file saved during setup (or paste the key), then set a new password for the administrator account.',
  'File khóa':'Key file', 'Hoặc dán khóa':'Or paste the key', 'Tên đăng nhập quản trị':'Administrator username',
  'Mật khẩu mới (tối thiểu 6 ký tự)':'New password (at least 6 characters)', 'Nhập lại mật khẩu mới':'Repeat new password',
  'Đặt lại mật khẩu':'Reset password', 'Hủy':'Cancel',
  'Tạo lại khóa khôi phục':'Create a new recovery key',
  'Khóa cũ sẽ hết hiệu lực ngay. Nhập mật khẩu của bạn để xác nhận.':'The old key stops working immediately. Enter your password to confirm.',
  'Mật khẩu hiện tại':'Current password', 'Tạo khóa mới':'Create new key',
  'Chỉ quản trị viên được tạo khóa khôi phục.':'Only an administrator can create a recovery key.',
  'Mật khẩu không đúng.':'Incorrect password.', 'Dữ liệu này chưa có khóa khôi phục.':'This data has no recovery key yet.',
  'Khóa khôi phục không đúng.':'Incorrect recovery key.'
}, [
  [/^Nhập sai quá nhiều lần\. Thử lại sau (\d+) giây\.$/, 'Too many wrong attempts. Try again in $1 seconds.'],
  [/^Không có tài khoản quản trị tên "(.*)"\.?$/, 'There is no administrator account named "$1".']
]);

/* 4.3.1 — Lớp Giáo Lý: thanh lớp, tạo / sửa / xóa lớp, phân công (tên ngành giữ nguyên, rà ở 4.7) */
SfidesI18n.add({
  'Lớp Giáo Lý & Khảo Thí':'Catechism Classes & Exams', 'Sự Kiện & Ngoại Khóa':'Events & Activities', 'Đăng Ký Học Giáo Lý':'Catechism Registration',
  'Bài Học':'Lessons', 'Học Viên':'Students', 'Điểm Danh':'Attendance', 'Bảng Điểm':'Grades', 'Khảo Thí':'Exams',
  'Chưa cấu hình kết nối dữ liệu.':'The data connection is not configured.', 'Danh Sách Lớp Giáo Lý':'Catechism class list',
  'Tạo Lớp Mới':'New class', 'Phân Công GLV':'Assign catechists', 'Xóa Lớp':'Delete class', 'Xoá lớp':'Delete class', 'Sửa Lớp':'Edit class',
  'Chưa có lớp giáo lý nào.':'No catechism classes yet.', 'Lớp đang chọn:':'Selected class:', 'Chưa chọn lớp.':'No class selected.', 'Thao tác':'Actions',
  'Bạn không có quyền truy cập khu vực Giáo Lý.':'You do not have access to the Catechism area.',
  'Đang tải danh sách lớp...':'Loading classes...', 'Vui lòng đăng nhập để xem lớp giáo lý.':'Please sign in to view catechism classes.',
  'Tạo Lớp Giáo Lý Mới':'New catechism class', 'Sửa Thông Tin Lớp Giáo Lý':'Edit class details',
  'Tên lớp':'Class name', 'Ví dụ: Thiếu Nhi 1A':'Example: Thiếu Nhi 1A', 'Năm học':'School year', 'Khối':'Grade level', 'Ngành':'Division',
  'VD: Thiếu Nhi':'E.g. Thiếu Nhi', 'VD: Lớp 1':'E.g. Lớp 1', 'Khối 1':'Grade 1', 'Lớp':'Class', 'Thứ tự':'Order',
  'Tạo Lớp':'Create class', 'Lưu Thay Đổi':'Save changes', 'Vui lòng nhập tên lớp.':'Please enter the class name.',
  'Cảnh báo xoá lớp giáo lý':'Delete class warning', 'Gõ chữ':'Type', 'để xác nhận:':'to confirm:', 'Xoá vĩnh viễn':'Delete permanently',
  'sẽ mất vĩnh viễn:':'will permanently lose:', 'học viên và':'students and', 'buổi điểm danh. Không thể khôi phục!':'attendance sessions. This cannot be undone!',
  'Phân Công Giáo Lý Viên':'Assign catechists', 'Lưu Phân Công':'Save assignments', 'Đang tải danh sách giáo lý viên...':'Loading catechists...',
  'giáo lý viên':'catechist', 'Chưa có dữ liệu.':'No data yet.', 'GLV chính':'Lead catechist', 'GLV phụ':'Assistant catechist'
}, [
  [/^Lớp đang chọn: (.+)$/, 'Selected class: $1'],
  [/^Năm học (\d.*)$/, 'School year $1'],
  [/^Phân Công GLV — (.*)$/, 'Assign catechists — $1'],
  [/^Lỗi tải danh sách lớp: (.*)$/, 'Could not load classes: $1'],
  [/^Lỗi tải nhân sự: (.*)$/, 'Could not load staff: $1'],
  [/^Không đọc được phân công hiện tại: (.*)$/, 'Could not read current assignments: $1']
]);

/* 4.3.2 — Điểm danh, quét QR, "Giáo lý của con" */
SfidesI18n.add({
  'Chúa Nhật':'Sunday', 'Thứ Hai':'Monday', 'Thứ Ba':'Tuesday', 'Thứ Tư':'Wednesday', 'Thứ Năm':'Thursday', 'Thứ Sáu':'Friday', 'Thứ Bảy':'Saturday',
  'Điểm Danh Hôm Nay':'Today’s attendance', 'Quét QR Điểm Danh':'Scan attendance QR', 'Lớp chưa có học viên.':'This class has no students yet.',
  'Hôm Nay':'Today', 'Lịch Sử':'History', 'Chưa điểm danh':'Not marked', 'Có mặt':'Present', 'Có Mặt':'Present', 'Vắng':'Absent', 'Vắng (P)':'Absent (excused)',
  'Có phép':'Excused', 'Vắng có phép':'Excused absence', 'Chọn tất cả':'Select all', 'Bỏ chọn tất cả':'Clear all',
  'Lưu Điểm Danh Hôm Nay':'Save today’s attendance', 'Bạn không có quyền điểm danh.':'You do not have permission to take attendance.',
  'Chưa chọn lớp.':'No class selected.', 'Mất kết nối mạng. Vui lòng thử lại khi có mạng.':'No network connection. Please try again when online.',
  'Lớp chưa có học viên để điểm danh.':'This class has no students to mark.', 'Chưa nạp được module quét QR.':'The QR scanner module did not load.',
  'Lịch Sử Điểm Danh':'Attendance history', 'Tháng':'Month', 'Học viên':'Student', 'Giáo Lý Của Con':'My child’s catechism', 'Đang tải...':'Loading...',
  'Vui lòng đăng nhập để xem thông tin giáo lý của con.':'Please sign in to view your child’s catechism information.',
  'Chưa đọc được dữ liệu giáo lý của con. Vui lòng thử lại sau.':'Could not read your child’s catechism data. Please try again later.',
  'Hiện chưa có học viên nào được ghi danh lớp giáo lý. Vui lòng liên hệ Ban Giáo Lý.':'No student is enrolled in a catechism class yet. Please contact the Catechesis Board.',
  '(Chưa rõ lớp)':'(Class unknown)', '(Không tên)':'(No name)', 'Con Đang Học Giáo Lý':'Children in catechism', 'Họ Tên':'Full name',
  'Điểm Danh Của Con':'My child’s attendance', 'Bài Học Của Lớp Con':'My child’s lessons', 'Lịch Học Của Lớp Con':'My child’s class schedule',
  'Ngày':'Date', 'Tiêu đề':'Title', 'Nội dung':'Content', 'Thứ':'Weekday', 'Giờ':'Time', 'Địa điểm':'Location', 'Ghi chú':'Notes',
  '(Không ký được mã QR)':'(Could not sign the QR code)', '(Không tạo được QR)':'(Could not create the QR code)', 'Đang mở camera…':'Opening camera…',
  'Không dùng được camera? Nhập mã tay':'Camera not working? Enter the code manually',
  'Dán/nhập mã QR vừa quét (hoặc dán nguyên chuỗi in trên thẻ):':'Paste or type the scanned QR code (or the full text printed on the card):',
  'Chưa kết nối CSDL':'Database not connected', 'Mã QR không hợp lệ hoặc không phải thẻ đã in từ hệ thống':'Invalid QR code, or not a card printed by this system',
  'Mã không khớp học viên nào trong lớp':'The code does not match any student in this class',
  'Chưa tải được thư viện quét QR — dùng "Nhập mã tay" bên dưới.':'The QR library did not load — enter the code manually below.',
  'Trình duyệt này không hỗ trợ camera — dùng "Nhập mã tay" bên dưới.':'This device does not support the camera — enter the code manually below.',
  'Không mở được camera (bị từ chối quyền truy cập?) — dùng "Nhập mã tay" bên dưới.':'Could not open the camera (permission denied?) — enter the code manually below.',
  'Đưa mã QR trên thẻ học viên vào giữa khung hình…':'Center the QR code from the student card in the frame…'
}, [
  [/^Lỗi tải điểm danh: (.*)$/, 'Could not load attendance: $1'],
  [/^Tổng: (\d+) học viên\.$/, 'Total: $1 students.'],
  [/^Có mặt: (\d+)$/, 'Present: $1'], [/^Vắng: (\d+) \(có phép (\d+)\)$/, 'Absent: $1 (excused $2)'],
  [/^Chưa điểm danh: (\d+)$/, 'Not marked: $1'], [/^Sĩ số: (\d+)$/, 'Class size: $1'],
  [/^Có mặt: (\d+) buổi \| Vắng: (\d+) buổi \(có phép (\d+)\)$/, 'Present: $1 | Absent: $2 (excused $3)'],
  [/^Lịch Sử — (.*)$/, 'History — $1'], [/^Thẻ QR Điểm Danh — (.*)$/, 'Attendance QR card — $1'], [/^Đã điểm danh: (.*)$/, 'Marked present: $1']
]);

/* 4.3.3 — Bài học (kèm lỗi đọc câu hỏi nằm cùng tệp); bản in giữ tiếng Việt */
SfidesI18n.add({
  'Thêm Bài Học':'Add lesson', 'Đang tải bài học...':'Loading lessons...', 'Chưa có bài học cho hôm nay.':'No lesson for today.',
  '5 bài học gần nhất':'5 most recent lessons', 'Thao Tác':'Actions', 'Sửa bài học':'Edit lesson', 'Xoá bài học':'Delete lesson',
  'Chưa có bài học nào.':'No lessons yet.', 'Ví dụ: Bài 5 — Bí tích Thánh Thể':'Example: Lesson 5 — The Sacrament of the Eucharist',
  'Lưu':'Save', 'Bạn không có quyền thêm bài học.':'You do not have permission to add lessons.', 'Sửa Bài Học':'Edit lesson', 'Cập Nhật':'Update',
  'Vui lòng nhập tiêu đề bài học.':'Please enter the lesson title.', 'Bạn không có quyền xoá bài học.':'You do not have permission to delete lessons.',
  'Không tìm thấy bài học.':'Lesson not found.', 'Xoá Bài Học':'Delete lesson', 'Bạn có chắc muốn xoá bài học':'Are you sure you want to delete the lesson',
  '? Hành động này không thể hoàn tác.':'? This cannot be undone.', 'Xoá':'Delete', '(Không tiêu đề)':'(Untitled)',
  'Thiếu nội dung câu hỏi':'The question text is missing', 'Câu đúng/sai cần 2 đáp án Đúng và Sai':'A true/false question needs the two answers Đúng and Sai',
  'Câu trắc nghiệm cần ít nhất 2 đáp án (A. / B. hoặc 1. / 2.)':'A multiple-choice question needs at least 2 answers (A. / B. or 1. / 2.)',
  'Chưa đánh dấu đáp án đúng (dùng * hoặc dòng "Đáp án: B")':'No correct answer marked (use * or a line "Đáp án: B")'
}, [
  [/^Lỗi tải bài học: (.*)$/, 'Could not load lessons: $1'],
  [/^Đáp án đúng (.+) đang trống$/, 'The correct answer $1 is empty']
]);

/* 4.3.4a — danh sách học viên, thêm / sửa / xóa; bản in và tên mẫu giữ tiếng Việt */
SfidesI18n.add({
  'Thêm Học Viên':'Add student', 'Chứng Nhận Hàng Loạt':'Bulk certificates', 'In Thẻ QR':'Print QR cards', 'In Danh Sách Lớp':'Print class list',
  'Đang tải học viên...':'Loading students...', 'Chưa nạp được module in thẻ QR.':'The QR card printing module did not load.',
  'Chưa có học viên trong lớp này.':'No students in this class yet.', 'Tên Thánh':'Saint name', 'Họ và Tên':'Full name', 'Ngày Sinh':'Date of birth',
  'Giáo Khu':'Parish zone', 'Tổ':'Group', 'Hộ Gia Đình':'Household', '(ngoài xứ)':'(outside the parish)', 'Sửa':'Edit', 'Chứng Nhận':'Certificate',
  'Chưa chọn học viên nào.':'No students selected.', 'Chưa nạp được module Giấy Chứng Nhận.':'The certificate module did not load.',
  'Thêm Học Viên Vào Lớp':'Add student to class', 'Nhập Thủ Công (dự tòng / ngoài xứ)':'Manual entry (catechumen / outside parish)',
  'Tổ / Xóm Đạo':'Group / neighborhood', '-- Chọn Giáo Khu trước --':'-- Choose a zone first --', '-- Chọn Tổ trước --':'-- Choose a group first --',
  'Thành viên trong hộ':'Household members', 'Chọn hộ gia đình để hiện danh sách.':'Choose a household to list its members.',
  'Dự tòng / ngoài xứ':'Catechumen / outside parish', 'Thêm vào lớp':'Add to class', 'Bạn không có quyền thêm học viên.':'You do not have permission to add students.',
  '-- Chọn Giáo Khu --':'-- Choose zone --', '(Giáo khu này không chia Tổ)':'(This zone has no groups)', '-- Chọn Tổ --':'-- Choose group --',
  '(Chưa kết nối CSDL)':'(Database not connected)', '(Lỗi tải hộ)':'(Could not load households)', '-- Chọn Hộ Gia Đình --':'-- Choose household --',
  '(Không có hộ nào)':'(No households)', 'Đang tải thành viên...':'Loading members...', 'Chưa kết nối CSDL.':'Database not connected.',
  'Hộ này chưa có thành viên.':'This household has no members.', '(Hộ này chưa có thành viên)':'(This household has no members)', '(đã có)':'(already added)',
  'Vui lòng nhập Họ và Tên.':'Please enter the full name.', 'Vui lòng chọn ít nhất một thành viên.':'Please choose at least one member.',
  'Sửa Thông Tin Học Viên':'Edit student details', 'Liên Kết Với Sổ Hộ':'Link to household register',
  '(để đồng bộ bí tích, không bắt buộc)':'(for syncing sacraments, optional)', 'Hộ gia đình':'Household', '-- Không liên kết --':'-- Not linked --',
  'Thành viên':'Member', '-- Chọn hộ trước --':'-- Choose a household first --', 'Lưu thay đổi':'Save changes',
  '-- Chọn thành viên --':'-- Choose member --', 'Bạn không có quyền sửa học viên.':'You do not have permission to edit students.',
  'Không tìm thấy học viên.':'Student not found.', 'Bạn không có quyền xoá học viên.':'You do not have permission to delete students.'
}, [
  [/^Lỗi tải học viên \(bảng giao_ly_hoc_vien\): (.*)$/, 'Could not load students (table giao_ly_hoc_vien): $1'],
  [/^Lỗi tải học viên: (.*)$/, 'Could not load students: $1'], [/^Lỗi tải thành viên: (.*)$/, 'Could not load members: $1'],
  [/^(\d+) tuổi$/, '$1 years old'], [/^\((\d+) tuổi\)$/, '($1 years old)']
]);

/* 4.3.4b — hồ sơ đầy đủ, nhập Excel, Sổ hộ; tên cột "Họ và tên" trong file Excel giữ tiếng Việt */
SfidesI18n.add({
  'Tên thánh':'Saint name', 'Họ và tên *':'Full name *', 'Ngày sinh':'Date of birth', 'Giới tính':'Gender', 'Nam':'Male', 'Nữ':'Female',
  'Nơi sinh':'Place of birth', 'Giáo khu':'Parish zone', 'Tổ / xóm đạo':'Group / neighborhood', 'Gia đình / phụ huynh':'Family / parents',
  'Họ tên cha':'Father’s name', 'Điện thoại cha':'Father’s phone', 'Họ tên mẹ':'Mother’s name', 'Điện thoại mẹ':'Mother’s phone',
  'Người giám hộ':'Guardian', 'Điện thoại giám hộ':'Guardian’s phone', 'Bí tích & ghi chú':'Sacraments & notes',
  'Ngày rửa tội':'Baptism date', 'Nơi rửa tội':'Place of baptism', 'Giáo xứ gốc':'Home parish',
  'Vui lòng nhập họ và tên.':'Please enter the full name.', 'Ngày không hợp lệ (không được ở tương lai).':'Invalid date (it cannot be in the future).',
  'Ngày rửa tội không thể trước ngày sinh.':'The baptism date cannot be before the date of birth.', 'Số điện thoại không hợp lệ.':'Invalid phone number.',
  'Không lưu được (bạn không có quyền với lớp này).':'Could not save (you do not have permission for this class).',
  'Hồ sơ học viên':'Student profile', 'Hồ sơ':'Profile', 'Hồ sơ đầy đủ':'Full profile',
  'Lớp đã có học viên cùng họ tên và ngày sinh. Bấm Lưu lần nữa nếu vẫn muốn lưu.':'This class already has a student with the same name and date of birth. Press Save again to save anyway.',
  'Điền từ sổ hộ: chọn hộ':'Fill from household register: choose a household', 'Chọn thành viên':'Choose a member',
  'Nhập Excel':'Import Excel', 'Nhập học viên từ Excel':'Import students from Excel', '. Ngày ghi dạng ngày/tháng/năm.':'. Dates use day/month/year.',
  'Tải file mẫu':'Download template', 'Đóng':'Close', 'Vẫn lưu cả dòng trùng':'Save duplicate rows too', 'Trùng họ tên + ngày sinh':'Duplicate name + date of birth',
  'Đã lưu':'Saved', 'Không thấy cột "Họ và tên". Hãy dùng file mẫu.':'Column "Họ và tên" not found. Please use the template.',
  'File không có dòng dữ liệu nào.':'The file has no data rows.', 'Không có dòng hợp lệ để lưu.':'No valid rows to save.',
  'Sổ hộ':'Household register', 'Mã hộ *':'Household code *', 'Chủ hộ *':'Head of household *', 'Giáo khu *':'Parish zone *', 'Địa chỉ':'Address', 'Điện thoại':'Phone',
  'Quan hệ':'Relationship', 'Chủ hộ':'Head of household', 'Vợ/Chồng':'Spouse', 'Con':'Child', 'Cha':'Father', 'Mẹ':'Mother', 'Khác':'Other',
  'Danh sách hộ':'Household list', 'Bỏ':'Remove', 'Thêm hộ':'Add household', 'Sửa hộ':'Edit household', 'Thêm thành viên':'Add member', 'Sửa thành viên':'Edit member',
  'Vui lòng điền các ô có dấu *.':'Please fill in the fields marked *.', 'Mã hộ đã tồn tại.':'This household code already exists.'
}, [
  [/^Không đọc được file: (.*)$/, 'Could not read the file: $1'], [/^Lưu (\d+) học viên$/, 'Save $1 students'], [/^Đã lưu (\d+) học viên\.$/, 'Saved $1 students.'],
  [/^Hợp lệ (\d+) · Lỗi (\d+) \(dòng lỗi sẽ bỏ qua\) · Trùng (\d+)$/, 'Valid $1 · Errors $2 (error rows are skipped) · Duplicates $3'],
  [/^Dòng (\d+)$/, 'Row $1'], [/^Hộ (.+ — .+)$/, 'Household $1']
]);

/* 4.3.4c — lên lớp, đồng bộ bí tích, chứng nhận (tờ giấy in giữ tiếng Việt) */
SfidesI18n.add({
  'Chỉ Ban Giáo Lý được lên lớp.':'Only the Catechesis Board can promote students.', 'Lên Lớp Tự Động':'Automatic promotion',
  'Đang tải dữ liệu học viên, điểm và điểm danh…':'Loading students, grades and attendance…', 'ĐTB Cả Năm':'Year average', 'Tỷ Lệ Vắng':'Absence rate',
  'buổi điểm danh). Có thể tick / bỏ tick để sửa tay. Dữ liệu năm cũ được giữ nguyên.':'attendance sessions). Tick or untick to adjust by hand. Past-year data is kept.',
  'Lớp đích (năm học kế tiếp)':'Target class (next school year)', '(Chưa có lớp khác)':'(No other class)', 'Xác Nhận Lên Lớp':'Confirm promotion',
  'Vui lòng chọn lớp đích.':'Please choose the target class.', 'Đang xử lý…':'Processing…', 'Không có học viên nào được chuyển':'No students were moved',
  'thành công.':'successfully.', 'Rửa Tội':'Baptism', 'Thánh Thể':'Eucharist', 'Thêm Sức':'Confirmation', 'Truyền Chức Thánh':'Holy Orders', 'Hôn Phối':'Matrimony',
  'Chỉ Admin / Ban Hành Giáo được đồng bộ bí tích.':'Only an admin or the Parish Council can sync sacraments.',
  'Đồng Bộ Bí Tích Vào Sổ Hộ':'Sync sacraments to household register', 'Loại bí tích':'Sacrament', 'Ngày lãnh nhận':'Date received',
  'Bấm “Xem trước” để tải danh sách sẽ ghi vào sổ giáo xứ.':'Press “Preview” to load what will be written to the parish register.',
  'Xem Trước':'Preview', 'Xem trước':'Preview', 'Ghi Vào Sổ':'Write to register', 'Vui lòng chọn ngày lãnh nhận.':'Please choose the date received.',
  'Đang tải…':'Loading…', 'Đang ghi…':'Writing…', 'Không có ai.':'Nobody.', 'Ghi đè':'Overwrite', 'Không có bản ghi nào để cập nhật.':'No records to update.',
  'Không có học viên nào liên kết với sổ giáo xứ (thiếu member_id).':'No student is linked to the parish register (missing member_id).',
  'Lên lớp giữ nguyên dữ liệu năm cũ. Đồng bộ bí tích ghi vào sổ giáo xứ, người đã có ngày sẽ bị bỏ qua trừ khi tick ghi đè.':'Promotion keeps past-year data. Sacrament sync writes to the parish register; people who already have a date are skipped unless you tick overwrite.',
  'Cấp Giấy Chứng Nhận':'Issue certificate', 'trong hồ sơ — vẫn có thể tiếp tục nếu chắc chắn.':'in the profile — you can still continue if you are sure.',
  'Danh xưng':'Title', 'Người phối ngẫu (không bắt buộc, có thể để trống viết tay sau)':'Spouse (optional, may be left blank to fill in by hand)',
  'Loại Chứng Nhận (chọn 1 hoặc nhiều — chọn nhiều sẽ gộp chung vào 1 giấy)':'Certificate type (choose one or more — several are combined on one certificate)',
  'Cần chọn ít nhất 1 loại chứng nhận.':'Choose at least one certificate type.', 'Chưa chọn người nào.':'Nobody selected.', 'Chưa chọn loại chứng nhận nào.':'No certificate type selected.',
  'Các dòng để trống (chủ tế, cha mẹ đỡ đầu, ngày cấp, chữ ký, con dấu...) sẽ được điền tay sau khi in.':'Blank lines (celebrant, godparents, issue date, signature, seal...) are filled in by hand after printing.',
  'Quay lại':'Back', 'In':'Print', 'Lưu PDF':'Save PDF', 'Chưa tải xong thư viện PDF, vui lòng thử lại sau giây lát hoặc dùng nút In.':'The PDF library is still loading. Try again shortly or use Print.',
  'Đang xuất PDF...':'Exporting PDF...', 'Thiếu thư viện html2canvas.':'The html2canvas library is missing.', 'Thiếu thư viện jsPDF.':'The jsPDF library is missing.',
  'Đang tạo PDF, vui lòng đợi…':'Creating PDF, please wait…', 'Không có nội dung chứng nhận để xuất PDF.':'There is no certificate content to export.',
  'Lỗi không xác định':'Unknown error', 'Thử Lại':'Retry', 'Chưa có Loại Chứng Nhận nào đang bật — vào Cấu Hình để thêm.':'No certificate type is enabled — add one in Settings.',
  'Bạn không có quyền cấp Giấy Chứng Nhận.':'You do not have permission to issue certificates.', 'Không tải được thông tin thành viên.':'Could not load member information.',
  'Không tải được thông tin.':'Could not load the information.', 'Không tải được thông tin học viên.':'Could not load student information.',
  'Loại Chứng Nhận':'Certificate types', 'Thêm Loại Chứng Nhận':'Add certificate type', 'Sửa Loại Chứng Nhận':'Edit certificate type',
  'Chưa có loại chứng nhận nào.':'No certificate types yet.', '(đang ẩn)':'(hidden)', 'Tên hiển thị (trong danh sách chọn) *':'Display name (in the list) *',
  'VD: Rửa Tội Trẻ Sơ Sinh':'E.g. Rửa Tội Trẻ Sơ Sinh', 'Tiêu đề in trên giấy *':'Title printed on certificate *', 'VD: GIẤY CHỨNG NHẬN BÍ TÍCH RỬA TỘI':'E.g. GIẤY CHỨNG NHẬN BÍ TÍCH RỬA TỘI',
  'Dòng phụ tiếng Anh (không bắt buộc)':'English subtitle (optional)', 'Câu mô tả đã hoàn thành *':'Completion sentence *', 'VD: Đã lãnh nhận Bí Tích Rửa Tội':'E.g. Đã lãnh nhận Bí Tích Rửa Tội',
  'Cha mẹ đỡ đầu':'Godparents', 'Người phối ngẫu':'Spouse', 'Đang bật (hiện trong danh sách chọn)':'Enabled (shown in the list)', 'Thứ tự hiển thị':'Display order',
  'Vui lòng nhập đủ các ô bắt buộc (*).':'Please fill in all required fields (*).'
}, [
  [/^Lên Lớp Tự Động — (.*)$/, 'Automatic promotion — $1'], [/^Đồng Bộ Bí Tích Vào Sổ Hộ — (.*)$/, 'Sync sacraments to household register — $1'],
  [/^Lỗi tải bảng điểm: (.*)$/, 'Could not load grades: $1'], [/^Lỗi tải sổ giáo xứ: (.*)$/, 'Could not load the parish register: $1'],
  [/^Lên lớp thất bại: (.*)$/, 'Promotion failed: $1'], [/^Xuất PDF lỗi: (.*)$/, 'PDF export failed: $1'],
  [/^Lỗi tải Loại Chứng Nhận \(bảng certificate_types\): (.*)$/, 'Could not load certificate types (table certificate_types): $1']
]);
SfidesI18n.add({ 'Ghi nhật ký chứng nhận thất bại':'Could not log the certificate' }, [
  [/^Tiêu chuẩn: ĐTB Cả Năm ≥ 5\.0 và tỷ lệ vắng < 20% \(tổng (\d+) buổi điểm danh\)\. Có thể tick \/ bỏ tick để sửa tay\. Dữ liệu năm cũ được giữ nguyên\.$/, 'Criteria: year average ≥ 5.0 and absence rate < 20% ($1 attendance sessions in total). Tick or untick to adjust by hand. Past-year data is kept.'],
  [/^Đạt \((\d+)\)$/, 'Passed ($1)'], [/^Không đạt \((\d+)\)$/, 'Not passed ($1)'],
  [/^\(đã có (\d+) em trong lớp đích\)$/, '($1 already in the target class)'],
  [/^Sẽ ghi mới \((\d+)\)$/, 'Will be added ($1)'], [/^Đã có ngày \((\d+)\) — mặc định BỎ QUA$/, 'Already dated ($1) — SKIPPED by default'],
  [/^Chưa ghi nhận đã lãnh (.*) trong hồ sơ — vẫn có thể tiếp tục nếu chắc chắn\.$/, 'No record of $1 in the profile — you can still continue if you are sure.', true],
  [/^Danh sách sẽ cấp giấy \((\d+) người\)$/, 'Certificates will be issued to ($1 people)'],
  [/^ĐÃ TỪNG CẤP GIẤY trước đó cho: (.*)\. Vẫn có thể tiếp tục nếu chắc chắn cần cấp lại \(thất lạc, in lại\.\.\.\)\.$/, 'Already issued before to: $1. You can still continue if a reissue is needed (lost, reprint...).']
]);

/* 4.3.5 — bảng điểm (phiếu liên lạc in giữ tiếng Việt); tên bảng, câu SQL không dịch */
SfidesI18n.add({
  'Cả Năm':'Full year', 'HK1':'Sem 1', 'HK2':'Sem 2', '🔒 Đã khoá':'🔒 Locked', 'In Phiếu Liên Lạc':'Print report cards',
  'Số buổi đã điểm danh:':'Attendance sessions:', 'STT':'No.', 'Chuyên Cần':'Attendance', 'Miệng':'Oral', '15p':'15 min', 'Giữa Kỳ':'Midterm',
  'Thi HK':'Final exam', 'ĐTB HK':'Sem. average', 'Xếp Loại':'Rating', 'Tác Phong':'Conduct',
  'Giỏi':'Excellent', 'Khá':'Good', 'Trung Bình':'Average', 'Yếu':'Weak',
  'Miệng / 15p: nhập nhiều điểm cách nhau dấu phẩy (ví dụ: 8, 9, 7). Điểm hợp lệ từ 0 đến 10.':'Oral / 15 min: separate several scores with commas (e.g. 8, 9, 7). Valid scores are 0 to 10.',
  'Bảng':'Table', 'chưa có trong cơ sở dữ liệu. Chạy SQL sau trong Supabase:':'is missing from the database. Run this SQL in Supabase:',
  'Sổ điểm kỳ này đã khoá.':'This semester’s gradebook is locked.', 'Điểm phải là số từ 0 đến 10.':'Scores must be numbers from 0 to 10.',
  'Chưa cấu hình kết nối dữ liệu.':'The data connection is not configured.', 'Mất kết nối mạng. Điểm chưa được lưu.':'No network connection. The score was not saved.'
}, [
  [/^Khóa Sổ HK([12])$/, 'Lock Sem $1'], [/^Mở Khoá HK([12])$/, 'Unlock Sem $1'],
  [/^Lưu điểm thất bại \(bảng giao_ly_bang_diem\): (.*)$/, 'Could not save the score (table giao_ly_bang_diem): $1'], [/^Lưu điểm thất bại: (.*)$/, 'Could not save the score: $1']
]);

/* 4.3.6 — khảo thí: ngân hàng câu hỏi, sinh đề (đề thi và đáp án in giữ tiếng Việt; câu hỏi người dùng nhập không dịch) */
SfidesI18n.add({
  'Khảo Thí — Ngân Hàng Câu Hỏi':'Exams — Question bank', 'Đang có 0 câu':'0 questions', '🙈 Ẩn Ngân Hàng':'🙈 Hide bank', '👁 Hiện Ngân Hàng':'👁 Show bank',
  'Ẩn Ngân Hàng':'Hide bank', 'Hiện Ngân Hàng':'Show bank', '+ Nhập Câu Hỏi':'+ Add question', 'Nhập Câu Hỏi':'Add question', 'Bài':'Lesson', 'Loại':'Type', 'Mức độ':'Difficulty',
  'Tìm kiếm':'Search', 'Tất cả':'All', 'Nội dung câu hỏi...':'Question text...', 'Trắc nghiệm':'Multiple choice', 'Tự luận':'Essay', 'Đúng - Sai':'True - False', 'Đúng/Sai':'True/False',
  'Dễ':'Easy', 'TB':'Medium', 'Khó':'Hard', 'Đang tải câu hỏi...':'Loading questions...', 'Chưa có câu hỏi phù hợp.':'No matching questions.', 'Giải thích:':'Explanation:',
  'Xoá hàng loạt câu hỏi':'Delete questions', 'Ngân Hàng Câu Hỏi':'Question bank', 'Nhập từng câu':'One at a time', 'Nhập nhanh hàng loạt':'Bulk entry', 'VD: Bài 5':'E.g. Lesson 5',
  'Loại câu hỏi':'Question type', 'Nội dung câu hỏi':'Question text', 'Nhập nội dung câu hỏi...':'Type the question...', 'Đáp án (chọn ô tròn ở đáp án đúng)':'Answers (select the correct one)',
  'Đáp án mẫu (tự luận — không bắt buộc)':'Model answer (essay — optional)', 'Gợi ý chấm / đáp án mẫu...':'Marking guide / model answer...', 'Thang điểm':'Points', 'Giải thích':'Explanation',
  'Không bắt buộc':'Optional', '💾 Lưu & Nhập Câu Tiếp':'💾 Save & add next', 'Lưu & Nhập Câu Tiếp':'Save & add next',
  'Sau khi lưu: giữ Khối/Lớp/Bài/Loại/Mức độ, chỉ xoá nội dung & đáp án.':'After saving, grade, class, lesson, type and difficulty are kept; only the text and answers are cleared.',
  'Câu vừa lưu trong phiên này':'Saved in this session', 'Chưa có câu nào.':'No questions yet.', 'Dán danh sách câu hỏi':'Paste a list of questions',
  'Phân tích':'Parse', 'Lưu tất cả':'Save all', 'Đúng':'Correct', 'Đáp án đúng':'Correct answer', 'Vui lòng dán nội dung câu hỏi trước khi bấm Phân tích.':'Paste some questions before pressing Parse.',
  'Không phân tích được câu nào.':'No questions could be read.', 'Loại câu':'Type', 'Nội dung':'Content', 'Đáp án mẫu (không bắt buộc)':'Model answer (optional)', 'Đang lưu...':'Saving...',
  '💾 Cập Nhật Câu Hỏi':'💾 Update question', 'Cập Nhật Câu Hỏi':'Update question', 'Sao chép câu hỏi':'Copy question', 'Nhập hoặc chọn khối':'Type or pick a grade level', 'Nhập hoặc chọn lớp':'Type or pick a class',
  'Thiếu nội dung câu hỏi':'Missing question text', 'Câu đúng/sai cần 2 đáp án Đúng và Sai':'True/false needs the two answers Đúng and Sai',
  'Câu trắc nghiệm cần ít nhất 2 đáp án (A. / B. hoặc 1. / 2.)':'Multiple choice needs at least 2 answers (A. / B. or 1. / 2.)', 'Chưa đánh dấu đáp án đúng (dùng * hoặc dòng "Đáp án: B")':'No correct answer marked (use * or a line "Đáp án: B")',
  'Xác nhận mật khẩu':'Confirm password', 'Mật khẩu tài khoản đang đăng nhập':'Password of the signed-in account', 'Xác nhận':'Confirm', 'Vui lòng nhập mật khẩu.':'Please enter the password.',
  'Không xác định được tài khoản đang đăng nhập.':'Could not identify the signed-in account.', 'Mật khẩu không đúng.':'Wrong password.',
  'Nhập mật khẩu giáo lý viên để xác nhận xoá học viên này.':'Enter the catechist password to confirm deleting this student.', 'Xoá học viên':'Delete student',
  'Nhập mật khẩu của bạn để xác nhận xoá bài học này.':'Enter your password to confirm deleting this lesson.',
  'Nhập mật khẩu của bạn để xác nhận xoá dòng lịch học này.':'Enter your password to confirm deleting this schedule entry.',
  'Ghi đè lịch học':'Overwrite schedule', 'Lịch cũ của lớp đích sẽ bị xoá hết. Nhập mật khẩu của bạn để xác nhận.':'The target class’s existing schedule will be deleted entirely. Enter your password to confirm.',
  'Xoá câu hỏi':'Delete question', 'Nhập mật khẩu của bạn để xác nhận xoá câu hỏi này.':'Enter your password to confirm deleting this question.',
  'Chưa nạp được hộp xác nhận mật khẩu, nên chưa thể xoá.':'The password confirmation box did not load, so nothing was deleted.',
  'Tên Hội Đoàn':'Association name', 'Ví dụ: Ca Đoàn Cêcilia':'Example: Ca Đoàn Cêcilia', 'Trưởng Hội Đoàn':'Association leader', 'Họ và tên':'Full name', 'Điện Thoại Liên Hệ':'Contact phone',
  'Ghi Chú / Mục Đích':'Notes / Purpose', 'Sửa Thông Tin Hội Đoàn':'Edit association', 'Xoá hội đoàn':'Delete association',
  'Sinh Đề Thi Tự Động':'Automatic exam generator', '🎲 Tạo Đề Thi Tự Động':'🎲 Generate exam', 'Tạo Đề Thi Tự Động':'Generate exam',
  'Rút câu ngẫu nhiên theo ma trận độ khó, xáo trộn thứ tự câu và phương án A/B/C/D cho từng mã đề, lưu nguyên văn để in lại y hệt.':'Draws random questions by difficulty, shuffles question and A/B/C/D order for each version, and stores them verbatim for identical reprints.',
  'Tên bài thi':'Exam title', 'Kiểm tra Giáo lý học kỳ I':'Kiểm tra Giáo lý học kỳ I', 'Bài (chọn nhiều)':'Lessons (select several)', 'Bỏ trống = tất cả các bài của khối/lớp.':'Leave empty = all lessons for the grade/class.',
  'Số câu trắc nghiệm':'Multiple-choice questions', 'Tổng điểm phần TN':'Multiple-choice points', 'Số câu tự luận':'Essay questions', 'Tổng điểm phần TL':'Essay points',
  'Tỷ lệ độ khó (%)':'Difficulty mix (%)', 'Tổng tỷ lệ phải bằng 100%.':'The percentages must total 100%.', 'Tổng tỷ lệ độ khó phải bằng 100%.':'The difficulty percentages must total 100%.',
  'Thời gian (phút)':'Time (minutes)', 'Số mã đề':'Number of versions', 'Ngân hàng hiện có':'Available in bank', 'Sinh Đề':'Generate',
  '📥 Tải PDF Đề Thi':'📥 Exam PDF', '📥 Tải PDF Đáp Án':'📥 Answer key PDF', 'Tải PDF Đề Thi':'Exam PDF', 'Tải PDF Đáp Án':'Answer key PDF', 'Đang tải ngân hàng câu hỏi…':'Loading the question bank…', 'Đang tạo PDF…':'Creating PDF…'
}, [
  [/^Đang có (\d+) câu$/, '$1 questions'], [/^Đã chọn (\d+) câu$/, '$1 selected'], [/^([\d.,]+) điểm$/, '$1 pts'],
  [/^Lỗi tải ngân hàng câu hỏi: (.*)$/, 'Could not load the question bank: $1'],
  [/^Xoá (\d+) câu hỏi khỏi ngân hàng\. Nhập mật khẩu của bạn để xác nhận\.$/, 'Delete $1 questions from the bank. Enter your password to confirm.'],
  [/^Đáp án ([A-D])$/, 'Answer $1'], [/^Đáp án đúng ([A-D]) đang trống$/, 'Correct answer $1 is empty'],
  [/^Đã phân tích (\d+) câu$/, 'Parsed $1 questions'], [/^Đã phân tích (\d+) câu — (\d+) câu cần sửa$/, 'Parsed $1 questions — $2 need fixing'],
  [/^Đang lưu (\d+)\/(\d+) câu \((\d+)%\)$/, 'Saving $1/$2 questions ($3%)'],
  [/^Lỗi xác thực: (.*)$/, 'Verification error: $1'], [/^Mã đề (\d+)$/, 'Version $1'],
  [/^Dễ (\d+) \/ TB (\d+) \/ Khó (\d+)$/, 'Easy $1 / Medium $2 / Hard $3'], [/^Trắc nghiệm: (\d+) câu · Tự luận: (\d+) câu$/, 'Multiple choice: $1 · Essay: $2'],
  [/^Hội đoàn "(.*)" và toàn bộ dữ liệu liên quan sẽ bị xoá vĩnh viễn\. Nhập mật khẩu Admin để xác nhận\.$/, 'The association "$1" and all related data will be permanently deleted. Enter the admin password to confirm.']
]);
/* cảnh báo thiếu câu: nhiều mục nối bằng " · " */
(function(){
  var MUC = { 'Dễ':'easy', 'TB':'medium', 'Khó':'hard' }, ONE = /Thiếu (\d+) câu mức (Dễ|TB|Khó) \((trắc nghiệm|tự luận)\)/g;
  SfidesI18n.add({}, [[/^Thiếu \d+ câu mức .+\)$/, function(s){
    return s.replace(ONE, function(_, n, m, k){ return 'Missing ' + n + ' ' + MUC[m] + ' questions (' + (k==='tự luận' ? 'essay' : 'multiple choice') + ')'; });
  }]]);
})();
SfidesI18n.add({ '🗑 Xoá các câu đã chọn':'🗑 Delete selected', 'Xoá các câu đã chọn':'Delete selected' });

/* 4.3.7 — lịch học (tờ in A4 giữ tiếng Việt; địa điểm và ghi chú người dùng nhập không dịch) */
SfidesI18n.add({
  'Lịch Học':'Schedule', '📋 Sao Chép Lịch':'📋 Copy schedule', 'Sao Chép Lịch':'Copy schedule', '+ Thêm Lịch Học':'+ Add session', 'Thêm Lịch Học':'Add session',
  '🖨️ In Lịch Học A4':'🖨️ Print schedule (A4)', 'In Lịch Học A4':'Print schedule (A4)', 'Đang tải lịch học...':'Loading schedule...',
  'Chưa có lịch học nào cho lớp này.':'No schedule for this class yet.', 'Giờ Học':'Time', 'Địa Điểm':'Location', 'Ghi Chú':'Notes', 'Áp Dụng':'Applies', 'Thao Tác':'Actions',
  'Tuần lẻ':'Selected weeks', 'Mọi tuần trong năm học':'Every week of the school year', '✏️ Sửa':'✏️ Edit',
  'Sao chép lịch học đến lớp:':'Copy the schedule to class:', 'Đang tải danh sách lớp…':'Loading classes…', 'Không có lớp nào khác để sao chép.':'There is no other class to copy to.',
  'Lớp này đã có lịch. Ghi đè hay Thêm vào?':'This class already has a schedule. Overwrite or add to it?', 'Thêm vào':'Add to it', 'Ghi đè':'Overwrite', '(không tên)':'(no name)',
  'Sửa Lịch Học':'Edit session', 'Thứ trong tuần':'Day of the week', 'Giờ bắt đầu':'Start time', 'Giờ kết thúc':'End time', 'Địa điểm':'Location', 'Ghi chú':'Notes',
  'Ví dụ: Phòng số 1 — Nhà Giáo Lý':'Example: Phòng số 1 — Nhà Giáo Lý', 'Ví dụ: Sau Thánh Lễ thiếu nhi':'Example: Sau Thánh Lễ thiếu nhi',
  'Áp dụng cho mọi tuần trong năm học':'Applies to every week of the school year', 'Giờ kết thúc phải sau giờ bắt đầu.':'The end time must be after the start time.', 'Xoá lịch học':'Delete session',
  'Chưa chọn lớp.':'No class selected.', 'Bạn không có quyền quản lý lịch học.':'You do not have permission to manage the schedule.', 'Bạn không có quyền xoá lịch học.':'You do not have permission to delete sessions.',
  'Lớp hiện tại chưa có lịch học để sao chép.':'The current class has no schedule to copy.', 'Lớp nguồn chưa có lịch học.':'The source class has no schedule.',
  'Đã lưu lịch học':'Schedule saved', 'Đã xoá lịch học':'Session deleted'
}, [
  [/^Lỗi tải lịch học: (.*)$/, 'Could not load the schedule: $1'], [/^Lỗi tải danh sách lớp: (.*)$/, 'Could not load classes: $1'],
  [/^Không lưu được lịch học: (.*)$/, 'Could not save the schedule: $1'], [/^Xoá lịch học thất bại: (.*)$/, 'Could not delete the session: $1'],
  [/^Không kiểm tra được lịch lớp đích: (.*)$/, 'Could not check the target class schedule: $1'], [/^Không đọc được lịch lớp nguồn: (.*)$/, 'Could not read the source schedule: $1'],
  [/^Không xoá được lịch cũ: (.*)$/, 'Could not remove the old schedule: $1'], [/^Sao chép lịch thất bại: (.*)$/, 'Copying the schedule failed: $1'],
  [/^Đã sao chép lịch học thành công đến lớp (.*)$/, 'Schedule copied to class $1'], [/^Xoá lịch học (.+?)(?: lúc ([\d:]+))? \?$/, function(_, d, h){ return 'Delete the ' + SfidesI18n.translate(d) + (h ? ' at ' + h : '') + ' session?'; }]
]);

/* 4.4.1 — Sự Kiện: danh sách, lịch tháng, tạo/sửa/xoá, khung chi tiết, tổng quan, chương trình.
 * Tên hoạt động, địa điểm, mô tả, tin nhắn, nội dung chương trình người dùng nhập không dịch. */
SfidesI18n.add({
  '🚩 Sự Kiện & Ngoại Khóa':'🚩 Events & Activities', 'Cắm trại, văn nghệ, bác ái, ngoại khóa giáo lý — quản lý từ kế hoạch tới quyết toán.':'Camps, performances, charity, catechism outings — managed from planning to final accounts.',
  'Tạo Hoạt Động Mới':'New activity', 'Tìm theo tên/địa điểm…':'Search by name or place…', 'Tất cả loại hoạt động':'All activity types', 'Tất cả trạng thái':'All statuses',
  'Chưa có hoạt động nào khớp bộ lọc.':'No activity matches the filter.', 'Đang tải danh sách hoạt động…':'Loading activities…', 'Chi tiết →':'Details →',
  'Cắm Trại':'Camp', 'Văn Nghệ':'Performance', 'Bác Ái':'Charity', 'Học Thuật':'Academic', 'Đố Vui':'Quiz', 'Khác':'Other',
  'Lập Kế Hoạch':'Planning', 'Đang Mở Đăng Ký':'Registration open', 'Đang Diễn Ra':'In progress', 'Hoàn Thành':'Completed',
  'Check-in Đầu Trại':'Camp check-in', 'Sáng':'Morning', 'Trưa':'Noon', 'Chiều':'Afternoon', 'Tối':'Evening', 'Check-out':'Check-out',
  'Thấp':'Low', 'Trung Bình':'Average', 'Cao':'High', 'Khẩn':'Urgent', 'Chưa Nhận':'Not started', 'Đang Làm':'In progress', 'Chờ Duyệt':'Awaiting review',
  'Hoạt động':'Activity', 'Sửa Hoạt Động':'Edit activity', 'Tên hoạt động *':'Activity name *', 'Loại hoạt động':'Activity type', 'Đối tượng':'Audience',
  'VD: Khối Thêm Sức / toàn_giao_xu':'E.g. Confirmation grade / toàn_giao_xu', 'Bắt đầu':'Start', 'Kết thúc':'End', 'Hạn đăng ký':'Registration deadline',
  'Ngân sách dự kiến':'Planned budget', 'Phí tham gia':'Participation fee', 'Sĩ số dự kiến':'Expected size', 'Người phụ trách (Trưởng ban)':'Person in charge (leader)',
  '— Chọn —':'— Select —', 'Thủ Quỹ (toàn quyền Sổ Thu Chi của hoạt động này)':'Treasurer (full access to this activity’s ledger)', '— Không chọn —':'— None —',
  'Chọn 1 người bất kỳ (không cần đã có vai trò trong module này) Ghi khoản chi trực tiếp vào sổ, không cần duyệt.':'Pick anyone (no role in this module needed). Entries go straight into the ledger without approval.',
  'Mô tả / kế hoạch':'Description / plan', 'Thông báo tự động (bật/tắt)':'Automatic notices (on/off)', 'Hạn đóng phí':'Fee deadline', 'Nhắc khởi hành':'Departure reminder',
  'Đổi lịch':'Schedule change', 'Xác nhận điểm danh':'Attendance confirmation', 'Xoá Hoạt Động':'Delete activity', 'Huỷ':'Cancel',
  'BHG (Trưởng/Phó)':'Board (Head/Deputy)', 'Trưởng Ban Giáo Lý':'Head of Catechesis', 'Phó Ban Giáo Lý':'Deputy Head of Catechesis', 'Giáo Lý Viên':'Catechist', 'Huynh Trưởng':'Youth leader',
  'Quay lại danh sách sự kiện':'Back to events', 'Phụ trách:':'In charge:', 'Thủ quỹ:':'Treasurer:',
  'Tổng Quan':'Overview', 'Chương Trình':'Program', 'Thành Viên & Điểm Danh':'Members & Attendance', 'Phân Công':'Assignments', 'Kết Quả & Thu Chi':'Results & Finances',
  'Mô Tả / Kế Hoạch':'Description / Plan', 'Chưa có mô tả.':'No description.', 'Thông Báo Đã Gửi Cho Phụ Huynh':'Notices sent to parents', 'Gửi Thông Báo':'Send notice',
  'Chưa gửi thông báo nào.':'No notices sent yet.', 'Bảng Tin Nội Bộ':'Internal board', '(chỉ Ban Tổ Chức thấy — không hiện cho phụ huynh)':'(visible to the Organizing Committee only — not shown to parents)',
  'Nhắn cho cả nhóm…':'Message the whole team…', 'Gửi':'Send', 'Chưa có tin nào.':'No messages yet.',
  'Nhắc hạn đăng ký (T-3)':'Registration reminder (T-3)', 'Nhắc hạn đăng ký (T-1)':'Registration reminder (T-1)', 'Nhắc hạn đóng phí (T-3)':'Fee reminder (T-3)', 'Nhắc hạn đóng phí (T-1)':'Fee reminder (T-1)',
  'Đổi lịch chương trình':'Program rescheduled', '🚨 Báo thiếu khẩn cấp':'🚨 Missing-child alert', 'Mời làm khảo sát':'Survey invitation', 'Thông báo (gửi tay)':'Notice (manual)',
  '📣 Gửi Thông Báo Cho Phụ Huynh':'📣 Send a notice to parents', 'Tiêu đề *':'Title *', 'Nội dung *':'Content *',
  'Chỉ ghi vào nhật ký trong app; vui lòng tự chuyển nội dung đến phụ huynh.':'This is only logged in the app; please pass the message to parents yourself.', 'Gửi Ngay':'Send now',
  'Lượt điểm danh':'Check-in session', 'Chọn học viên':'Select student', 'Chưa có học viên nào trong hoạt động này.':'No students in this activity yet.',
  'Chuyển mục lên':'Move item up', 'Chuyển mục xuống':'Move item down', 'Sửa mục':'Edit item', 'Xoá mục':'Delete item',
  '⏰ Chương Trình / Timeline':'⏰ Program / Timeline', '+ Thêm Mục':'+ Add item', 'Chưa có chương trình chi tiết.':'No detailed program yet.',
  'Vui lòng nhập đủ tiêu đề và nội dung.':'Please enter a title and content.', 'Đã ghi vào nhật ký thông báo (app chưa gửi đến phụ huynh).':'Saved to the notice log (the app has not sent it to parents).',
  'Đã xoá hoạt động.':'Activity deleted.', 'Thiếu hạ tầng xoá dùng chung.':'The shared delete helper is missing.'
}, [
  [/^Sĩ số: (\d+)(\/\d+)? em$/, 'Size: $1$2'], [/^Đã điểm danh: (\d+)\/(\d+) em$/, 'Checked in: $1/$2'], [/^Đã đăng ký: (\d+) em$/, 'Registered: $1'],
  [/^Tháng (\d+)\/(\d+)$/, 'Month $1/$2'], [/^\((\d+) người nhận\)$/, '($1 recipients)'], [/^Gửi thất bại: (.*)$/, 'Could not send: $1'],
  [/^Nhập mật khẩu Admin để xoá hoạt động "(.*)" — mọi chương trình\/roster\/task\/thu-chi liên quan sẽ ẩn theo \(dữ liệu vẫn giữ nguyên trong CSDL để tra cứu khi cần\)\.$/, 'Enter the admin password to delete the activity "$1" — its program, roster, tasks and ledger will be hidden (data stays in the database for reference).'],
  [/^Cập nhật chương trình: (.*)$/, 'Program updated: $1'], [/^Chương trình hoạt động "(.*)" vừa được cập nhật — vui lòng xem lại lịch trình mới\.$/, 'The program of "$1" has just been updated — please review the new schedule.']
]);
SfidesI18n.add({ 'Sửa Mục Chương Trình':'Edit program item', 'Thêm Mục Chương Trình':'Add program item' });
SfidesI18n.add({ 'Xem Lịch':'Calendar view', 'Xem Danh Sách':'List view' });

/* 4.4.2 — Sự Kiện › Thành Viên & Điểm Danh: roster, thêm học viên, y tế, gán huynh trưởng, quét QR, thu phí, cổng phụ huynh.
 * Tên em, lớp, khu/tổ, tên huynh trưởng là dữ liệu — không dịch. Thẻ QR in giữ tiếng Việt. */
SfidesI18n.add({
  '📷 Quét QR Điểm Danh':'📷 Scan attendance QR', 'Quét QR Điểm Danh':'Scan attendance QR', 'In Thẻ QR':'Print QR cards', 'Gán HT Hàng Loạt':'Bulk assign leaders',
  '+ Thêm Học Viên':'+ Add student', 'Mã / Tên':'Code / Name', 'Khu/Tổ':'Area / Group', 'Phí Trại':'Camp fee', 'Y Tế Khẩn Cấp':'Emergency medical', 'Huynh Trưởng Phụ Trách':'Youth leader in charge',
  'Trạng Thái Lượt':'Session status', 'Đã đóng':'Paid', 'Chưa đóng — Thu':'Unpaid — Collect', 'Bấm để ghi nhận thu phí':'Click to record a fee payment', 'Xem y tế':'View medical',
  'Đã gán':'Assigned', 'Gán HT':'Assign leader', 'Chưa điểm danh':'Not checked in', 'Có mặt':'Present', 'Vắng':'Absent', 'Đón sớm':'Early pickup', '🚨 Báo Thiếu':'🚨 Report missing',
  '📴 Có dữ liệu điểm danh lưu offline — chờ đồng bộ khi có mạng.':'📴 Offline attendance data is waiting to sync when the network is back.',
  '+ Thêm Học Viên Vào Hoạt Động':'+ Add a student to the activity', 'Gõ tên — tìm cả trong Lớp Giáo Lý lẫn Sổ Hộ…':'Type a name — searches catechism classes and the household register…',
  'Gõ ít nhất 2 ký tự để tìm…':'Type at least 2 characters to search…', '+ Không tìm thấy? Nhập tay (người ngoài giáo xứ/khách)':'+ Not found? Enter by hand (outside the parish / guest)',
  'Họ và tên *':'Full name *', 'Tên thánh':'Saint name', 'Ngày sinh':'Date of birth', 'Thêm Người Này':'Add this person', 'Có sẵn trong Lớp Giáo Lý':'Already in a catechism class', 'Thêm':'Add',
  'Trong Sổ Hộ (chưa có trong Lớp Giáo Lý — sẽ tự thêm mới)':'In the household register (not in a class yet — will be created)', 'Không tìm thấy — thử "Nhập tay" bên dưới.':'Not found — try "Enter by hand" below.',
  'Vui lòng nhập họ tên.':'Please enter the full name.', '🚑 Y Tế Khẩn Cấp':'🚑 Emergency medical', 'Dị ứng':'Allergies', 'Bệnh lý':'Medical conditions', 'Thuốc đang dùng':'Current medication',
  'SĐT khẩn cấp (cách nhau dấu phẩy)':'Emergency phones (comma-separated)', 'Đóng':'Close', 'Gán Huynh Trưởng Phụ Trách':'Assign a youth leader in charge', '— Chọn Huynh Trưởng —':'— Select a youth leader —',
  '🎯 Gán Huynh Trưởng Hàng Loạt':'🎯 Bulk-assign youth leaders', 'Chọn 1 hoặc nhiều Huynh Trưởng':'Select one or more youth leaders',
  'Chia đều tự động (mỗi Huynh Trưởng phụ trách 1 phần bằng nhau)':'Split evenly (each youth leader gets an equal share)', 'Gán TẤT CẢ cho 1 Huynh Trưởng (chọn đúng 1 người ở trên)':'Assign ALL to one youth leader (select exactly one above)', 'Gán Ngay':'Assign now',
  'Chưa có tài khoản Huynh Trưởng nào trong hệ thống.':'There is no youth leader account in the system.', 'Vui lòng chọn Huynh Trưởng.':'Please select a youth leader.',
  'Chỉ Ban Tổ Chức được ghi nhận thu phí.':'Only the Organizing Committee can record fee payments.', 'Số tiền thu thêm lần này *':'Amount collected this time *', 'Ghi Nhận Đã Thu':'Record payment', 'Đang ghi...':'Writing...',
  'Khoản này sẽ tự động ghi vào Sổ Thu Chi của hoạt động (mục "Kết Quả & Thu Chi").':'This is automatically added to the activity’s ledger (see "Results & Finances").',
  'Đang mở camera…':'Opening the camera…', 'Không dùng được camera? Nhập mã tay':'Camera unavailable? Enter the code by hand', 'Đưa mã QR trên thẻ em vào giữa khung hình…':'Hold the QR code on the card in the middle of the frame…',
  'Chưa tải được thư viện quét QR — dùng "Nhập mã tay" bên dưới.':'The QR scanning library did not load — use "Enter the code by hand" below.',
  'Trình duyệt này không hỗ trợ camera — dùng "Nhập mã tay" bên dưới.':'This browser does not support the camera — use "Enter the code by hand" below.',
  'Không mở được camera (bị từ chối quyền truy cập?) — dùng "Nhập mã tay" bên dưới.':'Could not open the camera (permission denied?) — use "Enter the code by hand" below.',
  '✕ Mã không hợp lệ hoặc không khớp em nào trong hoạt động này':'✕ Invalid code, or it matches nobody in this activity', 'Dán/nhập mã QR (ID thành viên) vừa quét:':'Paste/enter the QR code (member ID) you just scanned:',
  'Đăng Ký Cho Con Em':'Register your children', 'Không tìm thấy học viên nào thuộc hộ gia đình của bạn trong Lớp Giáo Lý.':'No student from your household was found in the catechism classes.',
  'Đã đăng ký':'Registered', 'Đăng Ký':'Register', 'Chưa mở đăng ký':'Registration not open', '✍️ Ký Đồng Ý Tham Gia':'✍️ Sign consent', '🚑 Khai Y Tế Khẩn Cấp':'🚑 Declare emergency medical info',
  '✍️ Đồng Ý Tham Gia':'✍️ Consent to participate', 'Tôi đồng ý (dùng tick điện tử thay chữ ký)':'I agree (an electronic tick replaces a signature)', 'Xác Nhận':'Confirm',
  'Vui lòng tick đồng ý trước khi xác nhận.':'Please tick the box to agree before confirming.'
}, [
  [/^Đã tải (\d+)\/(\d+) em(?: — (\d+)\/(\d+) em đã điểm danh lượt (.+))?$/, function(_, a, b, c, d, l){ return 'Loaded ' + a + '/' + b + (c ? ' — ' + c + '/' + d + ' checked in for ' + SfidesI18n.translate(l) : ''); }],
  [/^Lượt: (.+)$/, function(_, l){ return 'Session: ' + SfidesI18n.translate(l); }], [/^Tải roster thất bại: (.*)$/, 'Could not load the roster: $1'],
  [/^Áp dụng cho (\d+) em đã tick chọn trong danh sách\.$/, 'Applies to the $1 students ticked in the list.'],
  [/^Chưa tick chọn em nào — sẽ áp dụng cho toàn bộ (\d+) em CHƯA có Huynh Trưởng phụ trách\.$/, 'Nobody ticked — applies to all $1 students WITHOUT a leader in charge.'],
  [/^💰 Thu Phí Trại — (.*)$/, '💰 Camp fee — $1'], [/^Phí quy định: (.+) — Đã đóng trước đó: (.+)$/, 'Required fee: $1 — Already paid: $2'],
  [/^📴 (\d+) lượt điểm danh đang chờ đồng bộ \(lưu offline\)\.$/, '📴 $1 attendance entries waiting to sync (saved offline).'],
  [/^Tôi xác nhận đồng ý cho con em tham gia hoạt động "(.*)" do giáo xứ tổ chức và cam kết cung cấp thông tin y tế trung thực\.$/, 'I confirm that my child may take part in the activity "$1" organized by the parish, and I promise to give truthful medical information.'],
  [/^Tải danh sách thất bại: (.*)$/, 'Could not load the list: $1']
]);

/* 4.4.3 — Sự Kiện › Phân Công (Kanban), Kết Quả & Thu Chi, Thư Viện Ảnh/Video, Khảo Sát Sau Hoạt Động.
 * Tên việc, người phụ trách, nội dung thu chi, câu hỏi/đáp án/câu trả lời khảo sát là dữ liệu — không dịch.
 * Báo cáo PDF và file Excel thu chi giữ tiếng Việt (bản in/xuất). */
SfidesI18n.add({
  '📋 Phân Công Công Việc':'📋 Task assignments', '+ Giao Việc Mới':'+ Assign a new task', 'Giao Việc Mới':'Assign a new task', 'Chi Tiết Công Việc':'Task details',
  'Tên việc *':'Task name *', 'Độ ưu tiên':'Priority', 'Hạn chót':'Deadline', 'Người phụ trách (tick chọn, có thể chọn nhiều người)':'Person in charge (tick one or more people)',
  'Đang tải danh sách…':'Loading the list…', 'Chưa có Giáo Lý Viên/Huynh Trưởng nào trong hệ thống.':'There is no catechist or youth leader in the system yet.',
  'Trạng thái':'Status', 'Ghi chú':'Notes', 'Việc con':'Subtasks', '+ Việc con':'+ Subtask', 'Xoá':'Delete', 'Lưu':'Save',
  'Vui lòng nhập tên việc.':'Please enter the task name.', 'Chỉ Ban Tổ Chức được giao việc mới.':'Only the Organizing Committee can assign new tasks.',
  'Đã giao việc.':'Task assigned.', 'Đã cập nhật.':'Updated.',
  /* Kết Quả & Thu Chi */
  'Chỉ Ban Tổ Chức xem được Kết Quả & Thu Chi.':'Only the Organizing Committee can see Results & Finances.',
  'Tổng Thu':'Total income', 'Tổng Chi':'Total expenses', 'Quỹ Còn Lại':'Remaining fund', 'Sổ Thu Chi':'Income & expense ledger',
  '+ Ghi Khoản':'+ Add entry', 'Ngày':'Date', 'Loại':'Type', 'Số tiền':'Amount', 'Chứng từ':'Receipt', 'Thao Tác':'Actions',
  'Chưa có khoản thu chi nào.':'No income or expense entries yet.', 'Thu':'Income', 'Chi':'Expense', 'Xem':'View',
  'Xoá dòng này (vd nếu ghi trùng)':'Delete this row (e.g. if entered twice)',
  '+ Ghi Khoản Thu/Chi':'+ Add income / expense', 'Vui lòng nhập đủ nội dung và số tiền.':'Please enter both a description and an amount.',
  'Đã ghi sổ.':'Entry saved to the ledger.', 'Đã xoá dòng sổ thu chi.':'Ledger row deleted.',
  'Thiếu window.openPrintView.':'window.openPrintView is missing.', 'Thiếu thư viện Excel (XLSX).':'The Excel library (XLSX) is missing.',
  /* Thư viện ảnh / video */
  '📷 Thư Viện Ảnh / Video':'📷 Photo / video gallery', '+ Tải Lên':'+ Upload', 'Chưa có ảnh/video.':'No photos or videos yet.', '🎬 Video':'🎬 Video', '🖼️ Ảnh':'🖼️ Photo',
  'Xoá ảnh/video này':'Delete this photo/video', 'Tải lên thất bại — không có tệp nào được lưu.':'Upload failed — no file was saved.', 'Đã xoá khỏi thư viện.':'Removed from the gallery.',
  'File vượt quá 20MB.':'The file is larger than 20 MB.', 'Định dạng không hỗ trợ (chỉ JPG/PNG/WEBP/MP4/PDF).':'Unsupported format (JPG/PNG/WEBP/MP4/PDF only).',
  /* Khảo sát */
  '📝 Khảo Sát Sau Hoạt Động':'📝 Post-activity survey', '+ Tạo Khảo Sát':'+ Create survey', '✏️ Sửa':'✏️ Edit', '⏸ Ngưng':'⏸ Stop', 'Xem Kết Quả':'View results',
  'Chưa có khảo sát cho hoạt động này.':'There is no survey for this activity yet.', 'Khảo sát này chưa có câu hỏi nào — bấm "Sửa" để thêm.':'This survey has no questions yet — click "Edit" to add some.',
  'Trả lời ẩn danh':'Answer anonymously', 'Gửi Khảo Sát':'Submit survey', 'Đang gửi...':'Sending...',
  '✏️ Sửa Khảo Sát':'✏️ Edit survey', 'Tên khảo sát':'Survey name', '+ Thêm câu hỏi':'+ Add question', 'Lưu Thay Đổi':'Save changes', 'Lưu & Kích Hoạt':'Save & activate',
  'Nội dung câu hỏi':'Question text', 'Đánh sao':'Star rating', 'Trắc nghiệm 1 đáp án':'Multiple choice (one answer)', 'Trắc nghiệm nhiều đáp án':'Multiple choice (several answers)', 'Câu hỏi mở':'Open question',
  'Các lựa chọn (nếu trắc nghiệm), cách nhau bởi dấu phẩy':'Choices (for multiple choice), separated by commas', 'Xoá câu hỏi này':'Delete this question',
  'Cần ít nhất 1 câu hỏi có nội dung (không được để trống).':'At least one question with text is required (it cannot be left empty).',
  'Đã cập nhật khảo sát.':'Survey updated.', 'Đã tạo khảo sát.':'Survey created.', 'Đã ngưng khảo sát.':'Survey stopped.',
  'Vui lòng trả lời ít nhất 1 câu.':'Please answer at least one question.', 'Cảm ơn bạn đã hoàn thành khảo sát!':'Thank you for completing the survey!',
  'Khoản chi vượt ngưỡng — đã gửi Admin duyệt.':'The expense is above the limit — sent to the admin for approval.',
  /* Sửa lỗi từ 4.4.1: "Tối"/"Sáng" của chương trình (Evening/Morning) đè nghĩa Dark/Light của nút đổi chế độ. Tra nguyên chuỗi chạy trước nên khai đủ cả biểu tượng. */
  '🌙 Tối':'🌙 Dark', '☀️ Sáng':'☀️ Light'
}, [
  [/^(Chưa Nhận|Đang Làm|Chờ Duyệt|Hoàn Thành) \((\d+)\)$/, function(_, l, n){ return SfidesI18n.translate(l) + ' (' + n + ')'; }],
  [/^Hạn: (\S+)( \(Quá hạn\))?$/, function(_, d, q){ return 'Due: ' + d + (q ? ' (Overdue)' : ''); }], [/^(\d+) việc con$/, function(_, n){ return n + (n === '1' ? ' subtask' : ' subtasks'); }],
  [/^\((Admin|BHG \(Trưởng\/Phó\)|BHG|Trưởng Ban Giáo Lý|Phó Ban Giáo Lý|Giáo Lý Viên|Huynh Trưởng)\)$/, function(_, r){ return '(' + SfidesI18n.translate(r) + ')'; }],
  [/^Tạo thất bại: (.*)$/, 'Could not create: $1'], [/^Lưu thất bại: (.*)$/, 'Could not save: $1'], [/^Xoá thất bại: (.*)$/, 'Could not delete: $1'],
  [/^Xoá việc "(.*)"\?$/, 'Delete the task "$1"?'],
  [/^Không tải được Sổ Thu Chi: (.*)$/, 'Could not load the ledger: $1'],
  [/^Xoá dòng "(.*)" \((.+)\)\? Không thể hoàn tác\.$/, 'Delete the row "$1" ($2)? This cannot be undone.'],
  [/^Đã tải lên (\d+) tệp\.$/, 'Uploaded $1 file(s).'], [/^Đã tải lên (\d+) tệp, (\d+) tệp lỗi \(vd "(.*)"\)\.$/, 'Uploaded $1 file(s); $2 failed (e.g. "$3").'],
  [/^Tải file thất bại: (.*)$/, 'File upload failed: $1'], [/^Không mở được file(.*)$/, 'Could not open the file$1'],
  [/^Xoá vĩnh viễn ảnh\/video này khỏi thư viện\?$/, 'Permanently delete this photo/video from the gallery?'],
  [/^Không tải được khảo sát: (.*)\. Có thể có nhiều khảo sát cùng đang "active" cho hoạt động này \(dữ liệu trùng từ trước\) — báo Admin kiểm tra bảng giao_ly_su_kien_khao_sat\.$/, 'Could not load the survey: $1. There may be several "active" surveys for this activity (duplicate data) — ask the admin to check the table giao_ly_su_kien_khao_sat.'],
  [/^Ngưng khảo sát "(.*)"\? Kết quả cũ vẫn được giữ để xem — có thể tạo khảo sát mới sau khi ngưng\.$/, 'Stop the survey "$1"? Old results are kept for viewing — you can create a new survey after stopping.'],
  [/^Ngưng khảo sát thất bại: (.*)$/, 'Could not stop the survey: $1'], [/^Cập nhật khảo sát thất bại: (.*)$/, 'Could not update the survey: $1'],
  [/^Xoá câu hỏi cũ thất bại: (.*)$/, 'Could not delete the old questions: $1'], [/^Cập nhật câu hỏi thất bại: (.*)$/, 'Could not update the question: $1'],
  [/^Thêm câu hỏi mới thất bại: (.*)$/, 'Could not add the new question: $1'],
  [/^Đã tạo khảo sát nhưng thêm câu hỏi thất bại: (.*)\. Bấm "Sửa" trên khảo sát vừa tạo để thêm lại câu hỏi\.$/, 'The survey was created but adding questions failed: $1. Click "Edit" on the new survey to add them again.'],
  [/^Gửi thất bại: (.*)$/, 'Could not send: $1'], [/^Kết Quả Khảo Sát \((\d+) câu trả lời\)$/, 'Survey results ($1 answers)'],
  [/^Không thể chuyển trạng thái \(bạn có được giao việc này không\?\): (.*)$/, 'Could not change the status (are you assigned to this task?): $1'],
  [/^Cột không hợp lệ \("(.*)"\) — không thể chuyển trạng thái\.$/, 'Invalid column ("$1") — cannot change the status.'], [/^Gửi duyệt thất bại: (.*)$/, 'Could not send for approval: $1'],
  [/^Trung bình:$/, 'Average:'], [/^\((\d+) đánh giá\)$/, function(_, n){ return '(' + n + (n === '1' ? ' rating)' : ' ratings)'); }]
]);

/* 4.5.1 — Đăng Ký Học Giáo Lý (danh sách chờ xếp lớp, chi tiết, chuyển vào lớp, xoá, in, nhập đơn).
 * Họ tên, SĐT, giáo khu, tên lớp, ghi chú, mã tra cứu là dữ liệu nên có data-no-i18n. Tờ in giữ tiếng Việt.
 * Hộp mật khẩu / cảnh báo đỏ dùng chung (core.js) để bước 4.6. */
SfidesI18n.add({
  'Chưa chọn lớp mong muốn':'No preferred class chosen', 'Dự Tòng — Chờ Xếp Lớp':'Catechumens — awaiting class placement',
  'Đang tải...':'Loading...', 'Chưa có đăng ký học giáo lý / dự tòng nào đã được duyệt.':'No approved catechism or catechumen registrations yet.',
  'SĐT':'Phone', 'Ngày Gửi':'Submitted', '👁 Xem chi tiết':'👁 View details', '➡ Chuyển vào lớp':'➡ Move to class', '🗑 Xoá':'🗑 Delete', '🖨️ In danh sách':'🖨️ Print list',
  'Chi Tiết Đăng Ký Học Giáo Lý':'Catechism registration details', 'Họ tên:':'Full name:', 'Số điện thoại:':'Phone number:', 'Giáo khu:':'Parish zone:',
  'Lớp mong muốn:':'Preferred class:', 'Ngày sinh:':'Date of birth:', 'Ghi chú:':'Notes:', 'Mã tra cứu:':'Lookup code:', 'Ngày gửi:':'Submitted:',
  'Bạn không có quyền chuyển lớp.':'You do not have permission to move students between classes.',
  'Chưa có lớp giáo lý nào trong "Lớp Giáo Lý & Khảo Thí" để chuyển vào.':'There are no classes yet in "Catechism Classes & Exams" to move into.',
  'Bạn không có quyền xoá.':'You do not have permission to delete.', 'Đã xoá đăng ký.':'Registration deleted.',
  'VĨNH VIỄN':'PERMANENTLY', 'Bạn không có quyền in.':'You do not have permission to print.', 'Cụm này chưa có dữ liệu.':'This group has no data yet.',
  'Không tìm thấy khung in dùng chung.':'The shared print frame was not found.',
  /* nhập đơn thủ công */
  'Nhập Đơn Đăng Ký':'Enter a registration form', 'Số điện thoại':'Phone number', 'Lớp mong muốn':'Preferred class',
  'Giáo lý':'Catechism', 'Dự tòng':'Catechumen', 'Lưu đơn':'Save form', '+ Nhập Đơn':'+ Enter form', 'Vui lòng nhập họ tên.':'Please enter the full name.',
  'Đã lưu đơn đăng ký.':'Registration saved.'
}, [
  [/^\((\d+) người\)$/, function(_, n){ return '(' + n + (n === '1' ? ' person)' : ' people)'); }],
  [/^Lỗi tải danh sách \(bảng pastoral_registrations\): (.*)$/, 'Could not load the list (table pastoral_registrations): $1'],
  [/^— Năm học (.*)$/, '— School year $1'], [/^Chuyển "(.*)" Vào Lớp$/, 'Move "$1" to class'],
  [/^Không tải được danh sách lớp: (.*)$/, 'Could not load the class list: $1'],
  [/^Xếp lớp thất bại \(bảng giao_ly_hoc_vien\): (.*)$/, 'Could not place the student in the class (table giao_ly_hoc_vien): $1'],
  [/^Đã thêm học viên nhưng cập nhật đơn đăng ký thất bại: (.*)$/, 'The student was added but updating the registration failed: $1'],
  [/^Đã chuyển "(.*)" vào lớp (.*)\.$/, 'Moved "$1" to class $2.'],
  [/^đăng ký học giáo lý của "(.*)"\?$/, 'the catechism registration of "$1"?']
]);

/* 4.5.2 — Sổ Hộ (danh sách hộ, thành viên, thêm/sửa/bỏ). Mã hộ, tên chủ hộ, tên thành viên, giáo khu là dữ liệu nên có data-no-i18n;
 * "quan hệ" (Con, Cha, Mẹ…) là giá trị chọn sẵn nên vẫn dịch. Nhiều nhãn ô (Mã hộ, Giáo khu, Họ và tên…) đã có từ hồ sơ học viên. */
SfidesI18n.add({
  'Hộ':'Household', 'Sửa hộ':'Edit household', 'Sửa thành viên':'Edit member', 'Thêm thành viên':'Add member',
  'Vui lòng điền các ô có dấu *.':'Please fill in the fields marked *.', 'Mã hộ đã tồn tại.':'This household code already exists.', 'Không lưu được.':'Could not save.'
}, [
  [/^\((Chủ hộ|Vợ\/Chồng|Con|Cha|Mẹ|Khác)\)$/, function(_, r){ return '(' + SfidesI18n.translate(r) + ')'; }]
]);

/* 4.5.3 — Tài khoản (danh sách, thêm/sửa/khóa/đặt lại mật khẩu, đổi mật khẩu) và thông báo lỗi của accounts.js.
 * Họ tên, tên đăng nhập, điện thoại là dữ liệu nên có data-no-i18n. Cột "Tên đăng nhập" và trạng thái "Đang hoạt động" đổi chữ nhẹ
 * ở bản Việt để khỏi trùng nghĩa với "Đăng nhập" (Sign in) / "Hoạt động" (Activity) đã có trong từ điển. */
SfidesI18n.add({
  'Quản trị':'Administrator', 'Họ tên':'Full name', 'Vai trò':'Role', 'Khóa khôi phục':'Recovery key', '+ Thêm tài khoản':'+ Add account', '(bạn)':'(you)',
  'Đang hoạt động':'Active', 'Đã khóa':'Locked', 'Khóa':'Lock', 'Mở khóa':'Unlock', 'Đặt lại MK':'Reset password',
  'Thêm tài khoản':'Add account', 'Sửa tài khoản':'Edit account', 'Mật khẩu tạm':'Temporary password',
  'Mật khẩu tạm (người dùng sẽ phải đổi khi đăng nhập)':'Temporary password (the user must change it on sign-in)',
  'Mật khẩu của bạn do quản trị viên đặt. Hãy đổi sang mật khẩu riêng để tiếp tục.':'Your password was set by an administrator. Change it to your own password to continue.',
  'Mật khẩu mới':'New password', 'Đã đổi mật khẩu.':'Password changed.', 'Đã lưu.':'Saved.', 'Đã đặt lại mật khẩu.':'Password reset.',
  'Chưa đăng nhập.':'Not signed in.', 'Không tìm thấy tài khoản.':'Account not found.',
  'Tên đăng nhập 3–30 ký tự: chữ không dấu, số, dấu . _ -':'Username: 3–30 characters — unaccented letters, digits, and . _ -',
  'Tên đăng nhập này đã có người dùng.':'This username is already taken.', 'Bạn không có quyền xem danh sách tài khoản.':'You do not have permission to view the account list.',
  'Bạn không có quyền tạo tài khoản vai trò này.':'You do not have permission to create accounts with this role.', 'Nhập họ tên.':'Enter the full name.',
  'Bạn không có quyền sửa tài khoản này.':'You do not have permission to edit this account.', 'Không tự đổi vai trò của chính mình.':'You cannot change your own role.',
  'Bạn không có quyền gán vai trò này.':'You do not have permission to assign this role.', 'Phải còn ít nhất một quản trị viên.':'There must be at least one administrator.',
  'Bạn không có quyền khóa/mở tài khoản này.':'You do not have permission to lock/unlock this account.', 'Không thể tự khóa tài khoản của mình.':'You cannot lock your own account.',
  'Phải còn ít nhất một quản trị viên đang hoạt động.':'There must be at least one active administrator.',
  'Bạn không có quyền đặt lại mật khẩu tài khoản này.':'You do not have permission to reset this account’s password.',
  'Mật khẩu hiện tại không đúng.':'The current password is wrong.', 'Mật khẩu mới phải khác mật khẩu cũ.':'The new password must differ from the old one.'
}, [
  [/^Mật khẩu mới \(tối thiểu (\d+) ký tự\)$/, 'New password (at least $1 characters)'], [/^Mật khẩu tối thiểu (\d+) ký tự\.$/, 'The password must be at least $1 characters.'],
  [/^Đặt lại mật khẩu cho$/, 'Reset password for'], [/^Hoạt động · chờ đổi mật khẩu$/, 'Active · awaiting password change'], [/^Đang hoạt động · chờ đổi mật khẩu$/, 'Active · awaiting password change'],
  [/^· chờ đổi mật khẩu$/, '· awaiting password change'], [/^Đã khóa · chờ đổi mật khẩu$/, 'Locked · awaiting password change']
]);

/* 4.5.4a — Đồng bộ thủ công: xuất gói .sfides, nhập gói (xem trước, xung đột, áp dụng). Tên bản ghi, giá trị cột, tên tệp là dữ liệu (data-no-i18n).
 * Đồng bộ qua thư mục chung để 4.5.4b. */
SfidesI18n.add({
  'Đồng bộ thủ công':'Manual sync', 'Gói .sfides chứa thông tin học viên và tài khoản. Chỉ gửi cho người được phép.':'A .sfides package contains student and account information. Only send it to authorized people.',
  'Xuất toàn bộ':'Export everything', 'Xuất phần đã đổi':'Export changes only',
  'Không có gì thay đổi từ lần xuất trước.':'Nothing has changed since the last export.',
  'Nhập gói từ máy khác: xem trước thay đổi rồi mới áp dụng. Dữ liệu được sao lưu trước khi nhập.':'Import a package from another device: preview the changes before applying them. Your data is backed up before importing.',
  'Nhập gói…':'Import package…', 'Đang đọc gói…':'Reading the package…', 'Đây là gói do chính máy này xuất ra.':'This package was exported by this device.',
  'Gói tạo lúc':'Package created at', '. Chưa có gì bị thay đổi — hãy xem trước rồi bấm "Áp dụng".':'. Nothing has been changed yet — preview it, then click "Apply".',
  'Dữ liệu trên máy này đã có đủ mọi thứ trong gói. Không có gì để nhập.':'This device already has everything in the package. There is nothing to import.',
  'Thêm mới':'New', 'Cập nhật (bản trong gói mới hơn)':'Updates (the package version is newer)', 'Xóa (đã xóa ở máy gửi)':'Deletions (deleted on the sending device)',
  'Tệp ảnh/tài liệu':'Photo / document files', 'Cột':'Column', 'Giữ bản máy này':'Keep this device’s version', 'Lấy bản trong gói':'Use the package version',
  'Bản trong gói trùng khóa với dòng khác, không thể lấy.':'The package version has the same key as another row and cannot be used.',
  'Mặc định chọn bản sửa sau cùng.':'By default the most recently edited version is selected.',
  'Lịch tự đồng bộ':'Automatic sync schedule', 'Bật lịch tự đồng bộ':'Turn on the automatic sync schedule', 'Kiểu lịch':'Schedule type',
  'Đến giờ hẹn, app tự nhận gói của máy khác rồi ghi gói của máy này. Chỉ chạy khi app đang mở; mở muộn hơn giờ hẹn thì chạy bù một lần. Không chạy khi bạn đang nhập liệu.':'At the scheduled time the app receives packages from other devices and then writes this device’s package. It only runs while the app is open; if you open it after a scheduled time, it catches up once. It does not run while you are entering data.',
  'Mỗi ngày':'Every day', 'Các thứ trong tuần':'Selected weekdays', 'Cứ mỗi N phút':'Every N minutes', 'Các thứ':'Days', 'Giờ (cách nhau bằng dấu phẩy)':'Times (separated by commas)',
  'Số phút giữa hai lần':'Minutes between runs', 'Lưu lịch':'Save schedule', 'Chạy thử ngay':'Run now', 'Lần chạy gần nhất':'Last run', 'Lần tới':'Next run', 'Lịch đang tắt':'Schedule is off',
  'Xong':'Done', 'Có vấn đề':'Problem', 'Đồng bộ chưa sẵn sàng.':'Sync is not ready yet.',
  'Không có gì mới để nhận.':'Nothing new to receive.', 'Đã ghi gói của máy này.':'This device’s package was written.', 'Gói của máy này không đổi.':'This device’s package has not changed.',
  'Đã lưu lịch tự đồng bộ.':'Automatic sync schedule saved.', 'Đang có một lượt đồng bộ chạy.':'A sync run is already in progress.',
  'Kiểu lịch không hợp lệ.':'Invalid schedule type.', 'Nhập ít nhất một giờ.':'Enter at least one time.', 'Chọn ít nhất một ngày trong tuần.':'Choose at least one weekday.',
  'Dòng của lớp: bản của giáo lý viên được phân công':'Class rows: the assigned catechist’s version wins',
  'Dòng dùng chung: bản của quản trị':'Shared rows: the administrator’s version wins',
  'Xóa và sửa: giữ bản mới hơn':'Delete vs. edit: the newer change wins',
  'Mọi quyết định được ghi vào nhật ký đồng bộ.':'Every decision is recorded in the sync log.',
  'Đã chặn vì ngoài quyền người gửi (không thuộc lớp được phân công)':'Blocked: outside the sender\'s permissions (not an assigned class)',
  'Bỏ qua vì trùng khóa duy nhất (vd. trùng tên đăng nhập)':'Skipped because of a duplicate unique key (e.g. duplicate username)',
  'Lưu ý: mã QR điểm danh của máy gửi khác máy này nên không quét được ở đây.':'Note: the sending device uses a different attendance QR secret, so its QR codes cannot be scanned here.',
  'Áp dụng':'Apply', 'Bỏ qua gói này':'Skip this package', '(trống)':'(empty)',
  'Lớp giáo lý':'Catechism classes', 'Bài học':'Lessons', 'Lịch học':'Schedule', 'Điểm danh':'Attendance', 'Bảng điểm':'Grades', 'Phân công GLV':'Catechist assignments'
}, [
  [/^· Gói tạo lúc$/, '· Package created at'], [/^Từ tệp (.*)$/, 'From file $1'],
  [/^\((\d+)\) sẽ được chép vào máy\.$/, '($1) will be copied to this device.'],
  [/^Xung đột \((\d+)\) — cả hai máy cùng sửa, hãy chọn$/, 'Conflicts ($1) — both devices edited this, please choose'],
  [/^Đã tự xử lý theo quy tắc \((\d+)\)$/, 'Resolved automatically by rule ($1)'],
  [/^Đã nhận (\d+) thay đổi từ máy khác\.$/, 'Received $1 changes from another device.'],
  [/^Giờ không hợp lệ: (.*)$/, 'Invalid time: $1'], [/^Số phút phải từ (\d+) đến (\d+)\.$/, 'The interval must be between $1 and $2 minutes.'],
  [/^Đã nhận (\d+) thay đổi từ (\d+) gói\.$/, 'Received $1 changes from $2 packages.'], [/^(\d+) gói cần bạn chọn — hãy bấm Đồng bộ ngay\.$/, '$1 packages need your choice — click Sync now.'],
  [/^Đã chặn (\d+) dòng ngoài quyền người gửi\.$/, 'Blocked $1 rows outside the sender\'s permissions.'], [/^Có (\d+) lỗi \(thư mục không truy cập được, Drive ngắt…\)\.$/, '$1 errors (folder not accessible, Drive disconnected…).'],
  [/^Không chạy được: (.*)$/, 'Could not run: $1'],
  [/^Máy này \((.*)\)$/, 'This device ($1)'], [/^Trong gói \((.*)\)$/, 'In the package ($1)'], [/^…và (\d+) cột khác$/, '…and $1 more columns'],
  [/^Có (\d+) bản ghi không hợp lệ trong gói — đã bỏ qua\.$/, '$1 invalid records in the package were skipped.'],
  [/^Đã nhập: thêm (\d+), cập nhật (\d+), xóa (\d+), giữ bản máy này (\d+), tệp (\d+)\.( Ứng dụng sẽ tải lại\.)?$/, function(_, a, u, d, k, f, r){ return 'Imported: ' + a + ' added, ' + u + ' updated, ' + d + ' deleted, ' + k + ' kept from this device, ' + f + ' files.' + (r ? ' The app will reload.' : ''); }],
  [/^Không nhập được: (.*)$/, 'Could not import: $1'], [/^Không sao lưu được trước khi nhập: (.*)$/, 'Could not back up before importing: $1'],
  [/^Đã tạo gói: (\d+) bản ghi, (\d+) tệp\.$/, 'Package created: $1 records, $2 files.'], [/^Không xuất được: (.*)$/, 'Could not export: $1']
]);

/* 4.5.4b — Đồng bộ qua thư mục chung (Electron) + thông báo lỗi đọc gói của sync.js và thư mục chung của main/syncdir.js.
 * Đường dẫn thư mục và tên tệp là dữ liệu (data-no-i18n). Lỗi từ tiến trình chính có thể bị bọc tiền tố "Error invoking remote method …: Error:" nên mẫu cho phép tiền tố đó. */
/* "tên-tệp: lỗi; tên-tệp: lỗi" → dịch phần lỗi, giữ nguyên tên tệp */
function loiGoi(e){ return String(e).split('; ').map(function(x){ var m = /^(.*?): ([\s\S]*)$/.exec(x); return m ? m[1] + ': ' + SfidesI18n.translate(m[2]) : x; }).join('; '); }
SfidesI18n.add({
  'Đồng bộ qua thư mục chung':'Sync through a shared folder',
  'Chọn một thư mục của Google Drive / OneDrive / Dropbox (cùng thư mục trên mọi máy). Mỗi máy ghi gói của mình vào đó và nhận gói của các máy khác. Chờ Drive đồng bộ xong rồi hãy bấm bên máy kia.':'Choose a Google Drive / OneDrive / Dropbox folder (the same folder on every device). Each device writes its own package there and receives the packages of the other devices. Wait for Drive to finish syncing before clicking on the other device.',
  'Chọn thư mục…':'Choose folder…', 'Đồng bộ ngay':'Sync now', 'Thư mục:':'Folder:', 'Chưa chọn thư mục.':'No folder chosen yet.', 'Đang đọc thư mục…':'Reading the folder…', 'Đang ghi gói của máy này…':'Writing this device’s package…',
  'Tệp không đọc được hoặc không phải gói SFides.':'The file cannot be read or is not an SFides package.', 'Tệp không phải gói đồng bộ SFides.':'The file is not an SFides sync package.'
}, [
  [/^Đang đọc (.*) \((\d+)\/(\d+)\)…$/, 'Reading $1 ($2/$3)…'],
  [/^Xong\. Đã nhận (\d+) gói(?:, bỏ qua (\d+))?\. Đã ghi gói của máy này\.(?: Lỗi: (.*))?$/, function(_, a, k, e){ return 'Done. Received ' + a + ' package(s)' + (k ? ', skipped ' + k : '') + '. This device’s package was written.' + (e ? ' Error: ' + loiGoi(e) : ''); }],
  [/^Xong\. Chưa thấy gói của máy khác trong thư mục\. Đã ghi gói của máy này\.(?: Lỗi: (.*))?$/, function(_, e){ return 'Done. No packages from other devices found in the folder yet. This device’s package was written.' + (e ? ' Error: ' + loiGoi(e) : ''); }],
  [/^(?:([\w.-]+): )?đã chặn (\d+) dòng ngoài quyền người gửi$/, function(_, f, k){ return (f ? f + ': ' : '') + 'blocked ' + k + ' row(s) outside the sender’s permissions'; }],
  [/^Không đồng bộ được: (.*)$/, 'Could not sync: $1'],
  [/^(Error invoking remote method '[^']*': Error: )?Chưa chọn thư mục chung\.$/, 'No shared folder chosen.'],
  [/^(Error invoking remote method '[^']*': Error: )?Thư mục chung không còn tồn tại: (.*)$/, 'The shared folder no longer exists: $2'],
  [/^(Error invoking remote method '[^']*': Error: )?Tên tệp không hợp lệ\.$/, 'Invalid file name.'], [/^(Error invoking remote method '[^']*': Error: )?Không phải thư mục\.$/, 'That is not a folder.'],
  [/^(Error invoking remote method '[^']*': Error: )?Tệp quá lớn\.$/, 'The file is too large.'], [/^(Error invoking remote method '[^']*': Error: )?Chỉ được xóa tệp thử\.$/, 'Only test files can be deleted.']
]);

/* 4.5.5 — Kiểm tra máy (may-test.js): 5 bài thử trên máy thật. Đường dẫn thư mục, tên tệp, mã QR đọc được, tên camera, lỗi hệ thống là dữ liệu.
 * Trang in thử có data-no-i18n (mục đích là kiểm chữ Việt có dấu trên giấy). Báo cáo \"Sao chép báo cáo\" giữ tiếng Việt để gửi lại cho người làm app.
 * Các câu có chữ đậm xen giữa được tách thành từng mảnh (mỗi mảnh là một nút văn bản riêng). */
SfidesI18n.add({
  'Năm việc chỉ thử được trên máy thật. Làm lần lượt từng bài, bấm Đạt hoặc Lỗi, cuối cùng bấm \"Sao chép báo cáo\" và gửi lại.':'These five checks can only be done on a real device. Do them one by one, click Pass or Fail, then finally click \"Copy report\" and send it back.',
  '1. Camera thật — quét QR':'1. Real camera — scan a QR code', '2. Thư mục chung (Google Drive / OneDrive / Dropbox)':'2. Shared folder (Google Drive / OneDrive / Dropbox)',
  '3. In giấy A4':'3. Print on A4 paper', '4. Kéo-thả thẻ việc':'4. Drag and drop task cards', '5. Lưu PDF giấy chứng nhận':'5. Save the certificate as PDF',
  'Chưa thử':'Not tried', 'Đạt':'Pass', 'Lỗi':'Fail', 'Bỏ qua':'Skip', 'Kết quả:':'Result:',
  'Sao chép báo cáo':'Copy report', 'Xóa kết quả':'Clear results',
  'Đã sao chép báo cáo. Dán vào tin nhắn để gửi lại.':'Report copied. Paste it into a message to send it back.', 'Không sao chép được.':'Could not copy.',
  /* 1. camera */
  'Bật camera':'Turn on camera', 'Tắt':'Turn off', 'Hiện mã QR thử':'Show test QR code', 'Đã tắt camera.':'Camera turned off.',
  'Máy/bản chạy này không hỗ trợ camera.':'This device/version does not support the camera.', 'Thiếu thư viện quét QR (jsQR).':'The QR scanning library (jsQR) is missing.',
  'Thiếu thư viện tạo QR.':'The QR generating library is missing.',
  'Camera chưa được cho phép. Windows: Cài đặt → Quyền riêng tư & bảo mật → Camera → bật cho ứng dụng trên máy tính. macOS: Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Camera → bật SFides, rồi mở lại SFides.':'The camera has not been allowed. Windows: Settings → Privacy & security → Camera → turn it on for desktop apps. macOS: System Settings → Privacy & Security → Camera → turn on SFides, then reopen SFides.',
  'Không tìm thấy camera nào trên máy này.':'No camera was found on this device.',
  'Camera đang bị ứng dụng khác dùng (Zoom, Teams…). Tắt ứng dụng đó rồi thử lại.':'The camera is being used by another app (Zoom, Teams…). Close that app and try again.',
  /* 2. thư mục chung */
  'Bài này chỉ có trong bản cài đặt trên máy tính (Windows/macOS), không có khi mở bằng trình duyệt.':'This check is only available in the desktop app (Windows/macOS), not when opened in a browser.',
  'Cần':'You need', 'hai máy':'two devices', 'cùng chọn':'that both choose', 'một thư mục Drive':'one Drive folder',
  '. Máy A: chọn thư mục → Ghi và đọc thử. Máy B (sau khi Drive đồng bộ): chọn thư mục → Tìm tệp của máy khác.':'. Device A: choose the folder → Write and read test. Device B (after Drive has synced): choose the folder → Find the other device’s file.',
  'Ghi và đọc thử':'Write and read test', 'Tìm tệp của máy khác':'Find the other device’s file', 'Xóa tệp thử':'Delete test files',
  'Đường dẫn này không giống thư mục của Google Drive / OneDrive / Dropbox — đúng thư mục chưa?':'This path does not look like a Google Drive / OneDrive / Dropbox folder — is it the right folder?',
  'Hãy chọn thư mục trước.':'Choose a folder first.',
  'Liệt kê thư mục: thấy tệp, đúng kích thước':'Listing the folder: file found, correct size', 'Đọc lại: khớp từng byte':'Reading it back: matches byte for byte',
  'Bây giờ chờ Google Drive tải lên, rồi mở \"Kiểm tra máy\" ở máy kia → \"Tìm tệp của máy khác\".':'Now wait for Google Drive to upload it, then open \"Device Check\" on the other device → \"Find the other device’s file\".',
  'ghi xong nhưng không thấy tệp (hoặc sai kích thước) khi liệt kê thư mục':'the write finished but the file was not found (or has the wrong size) when listing the folder', 'đọc lại ra nội dung khác':'reading it back gave different content',
  'Chưa thấy tệp thử của máy khác. Máy kia đã bấm \"Ghi và đọc thử\" chưa? Drive có thể cần vài giây đến vài phút để đồng bộ; thử lại sau.':'No test file from another device yet. Has the other device clicked \"Write and read test\"? Drive may need a few seconds to a few minutes to sync; try again later.',
  /* 3. in giấy */
  'In thử A4 dọc':'Print A4 portrait test', 'In thử A4 ngang (như giấy chứng nhận)':'Print A4 landscape test (like the certificate)',
  'Thiếu hàm in (openPrintView).':'The print function (openPrintView) is missing.',
  'Đã mở bản xem trước. Bấm \"In ngay\", in ra giấy thật, rồi quay lại đây chọn Đạt/Lỗi. (Không có máy in: chọn \"Lưu thành PDF\" trong hộp thoại in để xem thử bố cục.)':'The preview is open. Click \"Print now\", print on real paper, then come back here and choose Pass/Fail. (No printer: choose \"Save as PDF\" in the print dialog to preview the layout.)',
  /* 4. kéo-thả */
  'Dùng chuột/bàn di chuột/màn hình cảm ứng kéo thẻ sang cột khác (cách làm giống bảng công việc thật).':'Use the mouse / trackpad / touch screen to drag the card to another column (works the same as the real task board).',
  'Chưa nhận':'Not accepted', 'Đang làm':'In progress', 'Hoàn thành':'Done', 'Thẻ thử — kéo tôi':'Test card — drag me', 'Mở bảng công việc thật (tab Sự Kiện)':'Open the real task board (Events tab)',
  'Mở một hoạt động → tab Công việc → kéo thẻ sang cột khác. Tài khoản không phải quản trị và không được giao việc thì không kéo được — đúng thiết kế.':'Open an activity → Tasks tab → drag a card to another column. An account that is not an administrator and has not been assigned the task cannot drag it — this is by design.',
  /* 5. Lưu PDF */
  'Tạo một giấy chứng nhận mẫu bằng đúng hàm của nút \"💾 Lưu PDF\".':'Creates a sample certificate using the very same function as the \"💾 Save PDF\" button.', 'Lưu PDF mẫu':'Save sample PDF',
  'Thiếu hàm lưu PDF chứng nhận.':'The certificate PDF function is missing.',
  /* 7.8b — bài 1 và 2: chữ chờ khung camera, các câu "đang làm" của bài thư mục chung */
  'Khung hình camera sẽ hiện ở đây.':'The camera view will appear here.', 'Đang mở camera…':'Opening camera…',
  'Đang ghi và đọc thử…':'Writing and reading the test file…', 'Đang tìm tệp của máy khác…':'Looking for the other device’s file…',
  'Đang xóa tệp thử…':'Deleting the test files…', 'Đang chọn thư mục…':'Choosing the folder…',
  'và kiểm tra: 1 trang A4':'and check: one A4 page,',
  'ngang':'landscape', 'logo SFides':'SFides logo',
  ', có':', with the', 'ở trên, tiếng Việt có dấu rõ, viền xanh không bị cắt. Rồi chọn Đạt/Lỗi.':'at the top, clear Vietnamese diacritics and the blue border not cut off. Then choose Pass/Fail.'
}, [
  [/^Camera đã mở(?: \((.*)\))?\. Đưa mã QR vào khung — dùng mã bên dưới \(chụp bằng điện thoại rồi đưa màn hình điện thoại ra trước camera\) hoặc thẻ QR\/trang in thử\.$/, function(_, d){ return 'Camera is on' + (d ? ' (' + d + ')' : '') + '. Hold a QR code in front of it — use the code below (photograph it with a phone, then hold the phone screen up to the camera) or a QR card / the test print page.'; }],
  [/^Đọc được mã: (.*)$/, 'Code read: $1'], [/^Không mở được camera: (.*)$/, 'Could not open the camera: $1'],
  [/^Không mở được bản xem trước: (.*)$/, 'Could not open the print preview: $1'],
  [/^Ghi tệp (.*) \((\d+) byte\): xong sau (\d+) ms$/, 'Wrote file $1 ($2 bytes): done in $3 ms'],
  [/^Thấy tệp từ máy khác: (.*) — ghi cách đây ~(\d+|\?) phút$/, 'Found a file from another device: $1 — written ~$2 min ago'],
  [/^Đã xóa (\d+) tệp thử trong thư mục chung\.$/, 'Deleted $1 test file(s) in the shared folder.'],
  [/^Đã thả sang cột \"(.*)\" \((\d+) lần\)\.$/, function(_, c, n){ return 'Dropped into column \"' + SfidesI18n.translate(c) + '\" (' + n + ' time(s)).'; }],
  [/^Đã tạo PDF sau (\d+) ms\. Chọn nơi lưu \(nếu hộp thoại hiện ra\), mở tệp$/, 'PDF created in $1 ms. Choose where to save it (if a dialog appears), open the file'],
  [/^Không tạo được PDF: (.*)$/, function(_, m){ return 'Could not create the PDF: ' + SfidesI18n.translate(m); }]
]);

/* 4.6.1 — hộp thoại gốc của trình duyệt (alert/confirm/prompt). i18n.js bọc các hàm này nên câu hỏi hiện bằng ngôn ngữ đang chọn.
 * Tên em, tên mục, tên việc trong câu hỏi là dữ liệu: giữ nguyên. Các câu \"Xoá việc / dòng / ảnh / khảo sát / lịch học\" đã có từ 4.4 và 4.3.7. */
SfidesI18n.add({
  'Không tải được học viên.':'Could not load the students.', 'Xoá câu hỏi này?':'Delete this question?',
  'Lớp đã có học viên cùng họ tên và ngày sinh. Vẫn thêm?':'The class already has a student with the same full name and date of birth. Add anyway?'
}, [
  [/^Xoá mục \"(.*)\"\?$/, 'Delete the item \"$1\"?'],
  [/^Xoá vĩnh viễn (\d+) câu hỏi đã chọn\?$/, 'Permanently delete the $1 selected questions?'], [/^Xoá loại chứng nhận \"(.*)\"\?$/, 'Delete the certificate type \"$1\"?'],
  [/^Xoá (.*) khỏi lớp\? Toàn bộ điểm danh và điểm sẽ mất\.$/, 'Remove $1 from the class? All attendance and grades will be lost.'],
  [/^Khoá sổ điểm (HK\d)\? Sau khi khoá sẽ không nhập\/sửa điểm kỳ này được nữa\.$/, 'Lock the $1 gradebook? Once locked, grades for this term can no longer be entered or edited.'],
  [/^Mở khoá sổ điểm (HK\d) để tiếp tục nhập điểm\?$/, 'Unlock the $1 gradebook to continue entering grades?'],
  [/^🚨 XÁC NHẬN BÁO THIẾU cho em \"(.*)\" — sẽ gửi cảnh báo khẩn ngay cho Ban Tổ Chức\. Tiếp tục\?$/, '🚨 CONFIRM MISSING-CHILD REPORT for \"$1\" — an urgent alert will be sent to the Organizing Committee right away. Continue?']
]);

/* 4.6.2 — toast và hộp thoại DOM dùng chung (core.js: gxBigDialog, showRedAlert, startGenericDelete, gxOpenActionSheet, sfPrompt; khung xem trước in 00-in-an.js).
 * Toast là chữ chèn vào trang nên bộ theo dõi dịch được; câu ghép từ nhiều mảnh (tên lớp, số lượng, lỗi hệ thống) dùng mẫu, phần dữ liệu giữ nguyên.
 * Chữ trên tờ in (BẢN IN, Ngày in, Không có dữ liệu để in) giữ tiếng Việt — khung giấy có data-no-i18n để xem trước giống bản in. */
(function () {
  var T = function (s) { return SfidesI18n.translate(s); };
  /* nhãn đối tượng xoá trong startGenericDelete: 'sự kiện', 'lớp giáo lý "A"', 'đăng ký học giáo lý của "A"', 'bản ghi' */
  function nhan(s) {
    var m;
    if ((m = /^lớp giáo lý "(.*)"$/.exec(s))) return 'the catechism class "' + m[1] + '"';
    if ((m = /^đăng ký học giáo lý của "(.*)"$/.exec(s))) return 'the catechism registration of "' + m[1] + '"';
    return ({ 'sự kiện': 'the event', 'bản ghi': 'the record', 'bản ghi này': 'this record' })[s] || s;
  }
  function loiLuu(_, e, n) { return 'Could not save: ' + e + (n ? ' — ' + n + ' question(s) were saved.' : ''); }
  SfidesI18n.add({
    /* hộp thoại dùng chung */
    'Cảnh Báo Xác Nhận Xóa': 'Confirm deletion warning', 'HỦY BỎ': 'CANCEL', 'XÁC NHẬN XÓA HOÀN TOÀN': 'CONFIRM PERMANENT DELETION',
    'Thao tác này': 'This action', 'KHÔNG THỂ KHÔI PHỤC': 'CANNOT BE UNDONE', 'Bạn có chắc chắn muốn': 'Are you sure you want to',
    'XÓA HOÀN TOÀN': 'PERMANENTLY DELETE', 'VĨNH VIỄN': 'PERMANENTLY', 'Xác Nhận Xoá Dữ Liệu': 'Confirm data deletion',
    'sự kiện?': 'the event?', 'bản ghi?': 'the record?', 'bản ghi này?': 'this record?',
    'Không có thao tác nào.': 'No actions available.', 'Đồng ý': 'OK', 'In ngay': 'Print now',
    'Thiếu hạ tầng xoá dùng chung.': 'The shared delete helper is missing.',
    'Ghi nhật ký chứng nhận thất bại': 'Could not write the certificate log',
    'Dán/nhập mã QR (ID thành viên) vừa quét:': 'Paste or type the QR code (member ID) you just scanned:',
    'Dán/nhập mã QR vừa quét (hoặc dán nguyên chuỗi in trên thẻ):': 'Paste or type the QR code you just scanned (or paste the whole string printed on the card):',
    /* toast — lớp, bài học, học viên */
    'Chưa có học viên nào để in thẻ QR.': 'There are no students to print QR cards for.',
    'Chưa tải được thư viện mã QR (kiểm tra kết nối mạng).': 'The QR code library could not be loaded (check the network connection).',
    'Thiếu khung in dùng chung.': 'The shared print frame is missing.', 'Không tìm thấy khung in.': 'The print frame was not found.',
    'Bạn không có quyền tạo lớp.': 'You do not have permission to create classes.', 'Đã tạo lớp': 'Class created',
    'Bạn không có quyền xoá lớp.': 'You do not have permission to delete classes.', 'Chưa chọn lớp để xoá.': 'No class selected to delete.',
    'Bạn không có quyền phân công.': 'You do not have permission to assign catechists.', 'Chưa chọn lớp để phân công.': 'No class selected for assignment.',
    'Bạn không có quyền sửa lớp.': 'You do not have permission to edit classes.', 'Chưa chọn lớp để sửa.': 'No class selected to edit.',
    'Đã cập nhật thông tin lớp': 'Class details updated', 'Đã cập nhật bài học': 'Lesson updated', 'Đã lưu bài học': 'Lesson saved',
    'Đã cập nhật học viên.': 'Student updated.', 'Đã lưu điểm danh': 'Attendance saved', 'Đã lưu điểm': 'Grades saved',
    'Chỉ Ban Giáo Lý được khoá sổ điểm.': 'Only the Catechesis Board can lock the gradebook.',
    /* toast — khảo thí, hội đoàn */
    'Chưa chọn câu hỏi nào.': 'No question selected.', 'Bạn không có quyền nhập câu hỏi.': 'You do not have permission to enter questions.',
    'Vui lòng nhập nội dung câu hỏi.': 'Please enter the question text.', 'Câu trắc nghiệm/đúng-sai cần ít nhất 2 đáp án.': 'Multiple-choice and true/false questions need at least 2 answers.',
    'Đáp án đúng đang để trống.': 'The correct answer is empty.', 'Đã cập nhật câu hỏi': 'Question updated', 'Đã lưu câu hỏi': 'Question saved', 'Đã xoá câu hỏi': 'Question deleted',
    'Không tìm thấy hộp thoại Ngân Hàng Câu Hỏi.': 'The Question bank dialog was not found.', 'Chưa có nội dung để phân tích.': 'There is no content to parse yet.',
    'Chưa có dữ liệu. Bấm "Phân tích" trước.': 'No data yet. Click "Parse" first.', 'Không tải được thư viện mã QR (kiểm tra kết nối mạng).': 'The QR code library could not be loaded (check the network connection).',
    'Mất kết nối mạng. Chưa lưu được câu hỏi.': 'Network connection lost. The questions were not saved.',
    'Bạn chỉ được sửa câu hỏi do mình tạo.': 'You can only edit questions you created.', 'Bạn chỉ được xoá câu hỏi do mình tạo.': 'You can only delete questions you created.',
    'Chỉ Admin / Ban Hành Giáo được sửa hội đoàn.': 'Only an admin or the Parish Council can edit associations.', 'Vui lòng chọn một hội đoàn trước.': 'Please choose an association first.',
    'Vui lòng nhập tên hội đoàn.': 'Please enter the association name.', 'Đã cập nhật hội đoàn.': 'Association updated.',
    'Chỉ Admin / Ban Hành Giáo được xoá hội đoàn.': 'Only an admin or the Parish Council can delete associations.', 'Đã xoá hội đoàn.': 'Association deleted.',
    'Cần ít nhất 1 câu hỏi.': 'At least 1 question is needed.',
    /* toast — Sự Kiện */
    'Bạn không có quyền tạo/sửa hoạt động.': 'You do not have permission to create or edit activities.', 'Vui lòng nhập tên hoạt động.': 'Please enter the activity name.',
    'Không tải được hoạt động.': 'Could not load the activity.', 'Đã lưu thông tin y tế.': 'Medical information saved.', 'Đã gán Huynh Trưởng phụ trách.': 'Youth leader assigned.',
    'Vui lòng chọn ít nhất 1 Huynh Trưởng.': 'Please select at least 1 youth leader.', 'Không còn em nào cần gán.': 'No children left to assign.',
    'Chế độ "Gán tất cả cho 1 người" cần chọn đúng 1 Huynh Trưởng.': 'The "Assign all to one person" mode needs exactly 1 youth leader selected.',
    'Vui lòng nhập số tiền hợp lệ.': 'Please enter a valid amount.',
    '📴 Không có mạng — đã lưu offline, sẽ tự đồng bộ khi có mạng.': '📴 No connection — saved offline and will sync automatically when back online.',
    'Không tìm thấy em nào khớp mã này trong hoạt động (hoặc chữ ký mã không hợp lệ).': 'No child in this activity matches this code (or the code signature is invalid).',
    'Chưa có ai trong danh sách để in mã QR.': 'There is nobody in the list to print QR codes for.', 'Thiếu khung in dùng chung (window.openPrintView).': 'The shared print frame (window.openPrintView) is missing.',
    'Lưu ý: chưa chạy SQL mới nhất (sk_sign_checkin_code) — thẻ in ra CHƯA có chữ ký chống giả mạo.': 'Note: the latest SQL (sk_sign_checkin_code) has not been run — printed cards do NOT yet carry the anti-forgery signature.',
    'Đã đăng ký thành công.': 'Registered successfully.', 'Đã ghi nhận đồng ý.': 'Consent recorded.'
  }, [
    /* hộp thoại xoá dùng chung (startGenericDelete) — nhãn là dữ liệu, giữ trong dấu nháy */
    [/^Nhập mật khẩu để xoá (.*)\.$/, function (_, l) { return 'Enter your password to delete ' + nhan(l) + '.'; }],
    [/^(lớp giáo lý ".*"|đăng ký học giáo lý của ".*")\?$/, function (_, l) { return nhan(l) + '?'; }],
    [/^Giấy chứng nhận ĐÃ in\/lưu PDF thành công, nhưng KHÔNG ghi được vào nhật ký chống cấp trùng \(certificate_logs\): (.*)\. Nên bấm "Thử Lại" để giữ đúng lịch sử cấp giấy\.$/,
      'The certificate WAS printed/saved as PDF successfully, but it could NOT be written to the anti-duplicate log (certificate_logs): $1. Click "Retry" to keep the issue history accurate.'],
    /* toast — lớp, bài học, học viên, điểm danh */
    [/^Đang tạo mã QR cho (\d+) học viên…$/, 'Creating QR codes for $1 student(s)…'],
    [/^Không tạo được lớp: (.*)$/, 'Could not create the class: $1'], [/^Không đếm được học viên: (.*)$/, 'Could not count the students: $1'],
    [/^Không đếm được buổi điểm danh: (.*)$/, 'Could not count the attendance sessions: $1'], [/^Đã xoá lớp (.*)$/, 'Class $1 deleted'],
    [/^Xoá lớp thất bại: (.*)$/, 'Could not delete the class: $1'], [/^Xoá phân công cũ thất bại: (.*)$/, 'Could not remove the previous assignments: $1'],
    [/^Lưu phân công thất bại: (.*)$/, 'Could not save the assignments: $1'], [/^Đã lưu phân công GLV \((\d+) người\)$/, 'Catechist assignments saved ($1)'],
    [/^Cập nhật thất bại: (.*)$/, 'Could not update: $1'], [/^Xoá bài học thất bại: (.*)$/, 'Could not delete the lesson: $1'],
    [/^Đã xoá bài học "(.*)"$/, 'Lesson "$1" deleted'], [/^Không tải được danh sách hộ: (.*)$/, 'Could not load the household list: $1'],
    [/^Đã nhận dữ liệu\. Tài khoản đăng nhập: (.*)\.$/, 'Data received. Sign-in accounts: $1.'],
    [/^Không tìm thấy gói dành cho "(.*)" trong thư mục chung\. Kiểm tra lại tên đăng nhập \(đúng như quản trị đã cấp\), hoặc nhờ máy quản trị bấm "Đồng bộ ngay" \(có (\d+) tệp không đọc được\)\.$/, 'No package for "$1" was found in the shared folder. Check the username (exactly as the administrator gave it), or ask the administrator\u2019s computer to press "Sync now" ($2 file(s) could not be read).'],
    [/^Không tìm thấy gói dành cho "(.*)" trong thư mục chung\. Kiểm tra lại tên đăng nhập \(đúng như quản trị đã cấp\), hoặc nhờ máy quản trị bấm "Đồng bộ ngay"\.$/, 'No package for "$1" was found in the shared folder. Check the username (exactly as the administrator gave it), or ask the administrator\u2019s computer to press "Sync now".'],
    [/^Lỗi: (.*)$/, 'Error: $1'], [/^Không thêm được học viên: (.*)$/, 'Could not add the student: $1'],
    [/^Đã thêm (\d+) người, bỏ qua (\d+) người đã có\.$/, 'Added $1 people, skipped $2 already in the class.'],
    [/^Không lưu được: (.*)$/, 'Could not save: $1'], [/^Đã xoá (.*) khỏi lớp\.$/, '$1 removed from the class.'],
    [/^Không lưu được thay đổi: (.*)$/, 'Could not save the changes: $1'],
    [/^Lưu điểm danh thất bại(?: \(bảng giao_ly_diem_danh\))?: (.*)$/, 'Could not save attendance: $1'], [/^Ghi điểm danh thất bại: (.*)$/, 'Could not record attendance: $1'],
    [/^Tải điểm danh thất bại: (.*)$/, 'Could not load attendance: $1'], [/^Tải thông tin lớp thất bại: (.*)$/, 'Could not load the class details: $1'],
    [/^Tải bài học thất bại: (.*)$/, 'Could not load the lessons: $1'], [/^Tải lịch học thất bại: (.*)$/, 'Could not load the schedule: $1'],
    /* toast — khảo thí, hội đoàn */
    [/^Đã xoá (\d+) câu hỏi$/, 'Deleted $1 question(s)'], [/^Lỗi tải câu hỏi \(bảng giao_ly_cau_hoi\): (.*)$/, 'Could not load the questions (table giao_ly_cau_hoi): $1'],
    [/^Phân tích câu hỏi thất bại: (.*)$/, 'Could not parse the questions: $1'],
    [/^Còn (\d+) câu cần sửa, vui lòng xem dòng tô đỏ\.$/, '$1 question(s) still need fixing — see the rows highlighted in red.'],
    [/^Lưu thất bại \(bảng giao_ly_cau_hoi\): (.*?)(?: — đã lưu được (\d+) câu\.)?$/, loiLuu],
    [/^Lưu tất cả thất bại \(bảng giao_ly_cau_hoi\): (.*?)(?: — đã lưu được (\d+) câu\.)?$/, loiLuu],
    [/^Đã lưu (\d+) câu hỏi$/, 'Saved $1 question(s)'],
    [/^Không tải được ngân hàng câu hỏi \(bảng giao_ly_cau_hoi\): (.*)$/, 'Could not load the question bank (table giao_ly_cau_hoi): $1'],
    [/^Lưu đề thi thất bại: (.*)$/, 'Could not save the exam: $1'], [/^Đã sinh và lưu (\d+) mã đề\.$/, 'Generated and saved $1 exam version(s).'],
    [/^Đã sinh (\d+) mã đề \(chưa kết nối dữ liệu\)\.$/, 'Generated $1 exam version(s) (no data connection).'],
    /* toast — lên lớp, đăng ký, chứng nhận */
    [/^Đã chuyển (\d+) học viên lên lớp (.*) thành công\.(?: Bỏ qua (\d+) em đã có sẵn\.)?$/, function (_, n, l, s) { return 'Promoted ' + n + ' student(s) to class ' + l + '.' + (s ? ' Skipped ' + s + ' already there.' : ''); }],
    [/^Có (\d+) bản ghi lỗi\.$/, '$1 record(s) had errors.'],
    [/^Cập nhật (\d+), bỏ qua (\d+)(?:\. Đã thêm (\d+) dòng vào Sổ Bộ Bí Tích)?\.$/, function (_, u, s, a) { return 'Updated ' + u + ', skipped ' + s + (a ? '. Added ' + a + ' row(s) to the sacrament register' : '') + '.'; }],
    [/^Loại sổ không hợp lệ: (.*)$/, 'Invalid register type: $1'], [/^Không tải được bản ghi sổ bộ: (.*)$/, 'Could not load the register record: $1'],
    [/^Đã xoá "(.*)"\.$/, 'Deleted "$1".'], [/^Đã lưu "(.*)"\.$/, 'Saved "$1".'],
    /* toast — Sự Kiện */
    [/^Tải danh sách hoạt động thất bại: (.*)$/, 'Could not load the activity list: $1'], [/^Tạo hồ sơ thất bại: (.*)$/, 'Could not create the profile: $1'],
    [/^Thêm thất bại: (.*)$/, 'Could not add: $1'], [/^Đã thêm (.*)\.$/, 'Added $1.'],
    [/^Không xem được thông tin y tế \(bạn có phải Huynh Trưởng được giao trực tiếp không\?\): (.*)$/, 'Could not view the medical information (are you the youth leader assigned directly?): $1'],
    [/^Gán thất bại: (.*)$/, 'Could not assign: $1'], [/^Đã gán (\d+) em(?: — (\d+) em lỗi)?\.$/, function (_, n, f) { return 'Assigned ' + n + ' child(ren)' + (f ? ' — ' + f + ' failed' : '') + '.'; }],
    [/^Đã cập nhật phí nhưng ghi Sổ Thu Chi thất bại: (.*)$/, 'The fee was updated but writing to the ledger failed: $1'],
    [/^Đã ghi nhận thu phí (.*) cho (.*)\.$/, 'Fee of $1 recorded for $2.'],
    [/^Lỗi ghi điểm danh, đã lưu offline chờ đồng bộ: (.*)$/, 'Could not record attendance; saved offline to sync later: $1'],
    [/^Đã đồng bộ xong (\d+) lượt điểm danh offline\.$/, 'Synced $1 offline attendance record(s).'], [/^Đăng ký thất bại: (.*)$/, 'Registration failed: $1']
  ]);
})();

/* 4.8.2 — rà lõi: tên vai trò, màn lỗi toàn cục, lỗi của rpc.js / files.js / localdb.js, màn khóa khôi phục, xem trước nhập gói */
(function(){
  var T = SfidesI18n.translate;
  SfidesI18n.add({
    'Quản Trị Viên':'Administrator', 'Quản Trị Ban Hành Giáo':'Parish Council administrator', 'Khách':'Guest', '(đã xóa)':'(deleted)', 'Lớp:':'Class:',
    'Không có dữ liệu tệp.':'No file data.', 'Kiểu tệp không hỗ trợ.':'Unsupported file type.', 'Tệp quá lớn (tối đa 25 MB).':'File too large (25 MB maximum).',
    'Đường dẫn ngoài thư mục dữ liệu.':'Path is outside the data folder.', 'Chưa có kho tệp':'No file store yet', 'Không có tệp':'File not found',
    'Không tìm thấy bản ghi để áp dụng.':'No record found to apply.', 'Số tiền không hợp lệ.':'Invalid amount.',
    'Không tìm thấy thành viên trong hoạt động.':'Member not found in this activity.',
    'Bạn không có quyền ghi nhận thu phí cho hoạt động này.':'You do not have permission to record fees for this activity.',
    'Không tìm thấy dòng sổ thu chi.':'Ledger entry not found.', 'Bạn không có quyền xoá dòng sổ thu chi này.':'You do not have permission to delete this ledger entry.',
    'Không tìm thấy lớp cũ.':'Source class not found.', 'Không tìm thấy lớp đích.':'Target class not found.',
    'Lớp đích phải khác lớp hiện tại.':'The target class must be different from the current class.',
    'Nếu quên mật khẩu quản trị, file này là cách duy nhất để vào lại app.':'If you forget the administrator password, this file is the only way back into the app.',
    'Khóa cũ đã được dùng và hết hiệu lực. Đây là khóa mới.':'The old key has been used and is no longer valid. This is the new key.'
  }, [
    [/^SFides gặp lỗi: ([\s\S]*?) Chụp màn hình này gửi người hỗ trợ\.$/, function(_, m){ return 'SFides ran into an error: ' + m + ' Take a screenshot of this and send it to support.'; }],
    [/^Học viên "(.*)" không còn ở lớp cũ\.$/, 'Student "$1" is no longer in the source class.'],
    [/^Loại hành động không hỗ trợ: (.*)$/, 'Unsupported action type: $1'],
    [/^([\s\S]+?) Hãy lưu file vào USB hoặc nơi an toàn \(không gửi cho người khác\)\.$/, function(_, a){ return T(a) + ' Save the file to a USB drive or another safe place (do not share it).'; }]
  ]);
})();

/* 4.8.3 — rà Lớp Giáo Lý 00–09: nút khoá sổ điểm, nhãn ghép trong danh sách hộ, xoá bài học có ngày, lỗi lưu bài học, báo lỗi quét QR */
SfidesI18n.add({
  '✕ Lỗi xác minh mã QR':'✕ Could not verify the QR code', '(chưa có tên)':'(unnamed)'
}, [
  [/^Mở Khoá (.+)$/, 'Unlock $1'], [/^Khóa Sổ (.+)$/, 'Lock $1'],
  [/^(.*) — \(chưa có tên\)$/, '$1 — (unnamed)'],
  [/^— (.+) \? Hành động này không thể hoàn tác\.$/, '— $1 ? This cannot be undone.'],
  [/^Chứng Nhận Hàng Loạt \((\d+)\)$/, 'Bulk certificates ($1)'],
  [/^Cập nhật bài học thất bại: (.*)$/, 'Could not update lesson: $1'], [/^Lưu bài học thất bại: (.*)$/, 'Could not save lesson: $1']
]);

/* 4.8.4 — rà Lớp Giáo Lý 10–14: nhập hàng loạt câu hỏi, thiếu câu khi sinh đề, lên lớp, cấp chứng nhận */
(function(){
  var T = SfidesI18n.translate, MUC = { 'Dễ':'Easy', 'TB':'Medium', 'Khó':'Hard' };
  SfidesI18n.add({
    'Câu: <nội dung> A. ... *B. ... (dấu * = đáp án đúng) C. ... D. ... (mỗi câu cách nhau 1 dòng trống)':'Question: <text> A. ... *B. ... (* marks the correct answer) C. ... D. ... (leave one blank line between questions)',
    'Dòng header mẫu: Khối | Lớp | Bài | Loại | Mức độ | Nội dung | A | B | C | D | Đáp án':'Sample header row: Grade | Class | Lesson | Type | Difficulty | Content | A | B | C | D | Answer',
    'Không có học viên đạt.':'No students passed.', 'Không có học viên không đạt.':'No students failed.',
    'Không có học viên nào được chuyển.':'No students were moved.',
    'In dòng "Cha mẹ đỡ đầu"':'Print the "Godparents" line', 'In dòng "Người phối ngẫu" (dùng cho Hôn Phối)':'Print the "Spouse" line (for Marriage)'
  }, [
    [/^Đáp án ([A-D])$/, 'Answer $1'],
    [/^Đã phân tích (\d+) câu — (\d+) câu cần sửa$/, function(_, n, b){ return 'Parsed ' + n + ' question' + (n === '1' ? '' : 's') + ' — ' + b + ' need' + (b === '1' ? 's' : '') + ' fixing'; }],
    [/^Thiếu (\d+) câu mức (Dễ|TB|Khó) \((trắc nghiệm|tự luận)\)$/, function(_, n, m, k){ return 'Missing ' + n + ' ' + MUC[m] + ' question(s) (' + (k === 'tự luận' ? 'essay' : 'multiple choice') + ')'; }],
    [/^Không có học viên nào được chuyển \(đã có (\d+) em trong lớp đích\)\.$/, 'No students were moved ($1 already in the target class).'],
    [/^\(hiện: (.*)\)$/, '(current: $1)'],
    [/^Cập nhật (\d+), bỏ qua (\d+), lỗi (\d+): (.*)$/, 'Updated $1, skipped $2, failed $3: $4'],
    [/^⚠️ Đã có ngày (.+) \((\d+)\) — mặc định BỎ QUA$/, function(_, l, n){ return '⚠️ ' + T(l) + ' date already set (' + n + ') — skipped by default'; }],
    [/^(.*) — (Rửa Tội|Thánh Thể|Thêm Sức|Truyền Chức|Hôn Phối) \(đã cấp ngày (.*)\)$/, function(_, a, l, d){ return a + ' — ' + T(l) + ' (issued on ' + d + ')'; }]
  ]);
})();

/* 4.8.6 — chốt: thứ trong tuần ghép với ngày ("Thứ Sáu, 18/12/2026" ở Điểm danh hôm nay) */
SfidesI18n.add({}, [
  [/^Chúa Nhật, (\d{2}\/\d{2}\/\d{4})$/, 'Sunday, $1'], [/^Thứ Hai, (\d{2}\/\d{2}\/\d{4})$/, 'Monday, $1'],
  [/^Thứ Ba, (\d{2}\/\d{2}\/\d{4})$/, 'Tuesday, $1'], [/^Thứ Tư, (\d{2}\/\d{2}\/\d{4})$/, 'Wednesday, $1'],
  [/^Thứ Năm, (\d{2}\/\d{2}\/\d{4})$/, 'Thursday, $1'], [/^Thứ Sáu, (\d{2}\/\d{2}\/\d{4})$/, 'Friday, $1'],
  [/^Thứ Bảy, (\d{2}\/\d{2}\/\d{4})$/, 'Saturday, $1']
]);

/* 5.2 — 4 ô thống kê của Lớp Giáo Lý */
SfidesI18n.add({
  'Sĩ số':'Enrollment', 'Học viên trong lớp':'Students in class', 'Chuyên cần':'Attendance rate', 'Chưa có dữ liệu điểm danh':'No attendance data yet',
  'Điểm TB cả năm':'Year average', 'Chưa có điểm':'No grades yet', 'Bài học':'Lessons', 'Chưa có bài học':'No lessons yet', 'Chưa ghi ngày học':'No lesson date recorded'
}, [
  [/^Qua (\d+) buổi điểm danh$/, 'Over $1 attendance session(s)'],
  [/^(\d+)\/(\d+) học viên đã có điểm$/, '$1 of $2 students graded'],
  [/^Gần nhất: (.+)$/, 'Latest: $1']
]);

/* 5.3 — tab con của Lớp Giáo Lý (nhãn Điểm Danh/Bài Học/Học Viên/Bảng Điểm/Khảo Thí/Lịch Học đã có sẵn) */
SfidesI18n.add({ 'Chức năng của lớp':'Class sections' });

/* 5.5 — thanh lọc và bảng học viên */
SfidesI18n.add({
  'Lọc học viên':'Filter students', 'Tìm học viên':'Search students', 'Tìm theo tên, tên Thánh, hộ gia đình…':'Search by name, saint name or household…',
  'Tất cả giáo khu':'All zones', 'Tất cả tổ':'All groups', 'Xóa lọc':'Clear filters', 'Không có học viên khớp bộ lọc.':'No students match the filters.'
}, [
  [/^Hiển thị: (\d+)\/(\d+) học viên\.$/, 'Showing $1 of $2 students.']
]);

/* 6.1 — hộp thoại Hồ sơ học viên (chia nhóm, báo lỗi dưới từng ô) */
SfidesI18n.add({ 'Điền nhanh từ Sổ Hộ':'Quick fill from Household Register' });

/* 6.2 — hộp thoại Nhập Excel (bảng xem trước có đầu cột) */
SfidesI18n.add({ 'Dòng':'Row', 'Kết quả':'Result', 'Chưa chọn file.':'No file chosen yet.' });

/* 6.3 — hộp quét QR điểm danh: dòng nhật ký "✓ Đã điểm danh: <tên>" tách tên học viên (data-no-i18n) khỏi chữ nên cần bản dịch của phần chữ */
SfidesI18n.add({ 'Đã điểm danh:':'Marked present:' });
/* 6.4 — hộp sinh đề thi tự động: tiêu đề 3 nhóm biểu mẫu, khung xem trước đề, tên danh sách thẻ mã đề */
SfidesI18n.add({ 'Thông tin đề':'Exam details', 'Số câu và điểm':'Questions and points', 'Độ khó và thời gian':'Difficulty and time', 'Xem trước đề':'Exam preview', 'Mã đề':'Exam versions' });
/* 6.6 — hộp Cấp Giấy Chứng Nhận: tách nhãn thành tiêu đề nhóm + dòng gợi ý */
SfidesI18n.add({ 'Chọn 1 hoặc nhiều — chọn nhiều sẽ gộp chung vào 1 giấy':'Choose one or more — several are combined on one certificate', 'Người nhận':'Recipient', 'ĐÃ TỪNG CẤP GIẤY trước đó cho:':'Already issued before to:', 'đã cấp ngày':'issued on', 'Vẫn có thể tiếp tục nếu chắc chắn cần cấp lại (thất lạc, in lại...).':'You can still continue if a reissue is needed (lost, reprint...).' });
/* 6.6b1 — form Loại Chứng Nhận: tiêu đề 3 nhóm, nhãn bắt buộc (dấu * nay do .sf-label--req vẽ), lỗi dưới ô, gợi ý thứ tự */
SfidesI18n.add({ 'Nội dung trên giấy':'Content on the certificate', 'Tùy chọn in':'Print options', 'Hiển thị':'Display',
  'Tên hiển thị (trong danh sách chọn)':'Display name (in the list)', 'Tiêu đề in trên giấy':'Title printed on certificate', 'Câu mô tả đã hoàn thành':'Completion sentence',
  'Cần nhập tên hiển thị.':'Enter a display name.', 'Cần nhập tiêu đề in trên giấy.':'Enter the title to print on the certificate.', 'Cần nhập câu mô tả đã hoàn thành.':'Enter the completion sentence.',
  'Số nhỏ hiện trước trong danh sách chọn.':'Smaller numbers appear first in the list.' });

/* 7.1a — Sự Kiện: thanh lọc danh sách (nhãn vùng tìm kiếm) */
SfidesI18n.add({ 'Lọc hoạt động':'Filter activities' });

/* 7.2a — lịch tháng Sự Kiện: tên thứ viết tắt */
SfidesI18n.add({ 'CN':'Sun', 'T2':'Mon', 'T3':'Tue', 'T4':'Wed', 'T5':'Thu', 'T6':'Fri', 'T7':'Sat' });

/* 7.2b — lịch Sự Kiện: chuyển tháng */
SfidesI18n.add({ 'Tháng trước':'Previous month', 'Tháng sau':'Next month', 'Hôm nay':'Today' });

/* 7.2c — lịch Sự Kiện: ngày nhiều hoạt động */
SfidesI18n.add({ 'Thu gọn':'Show less' }, [[/^\+(\d+) nữa$/, '+$1 more']]);

/* 7.3a — chi tiết Sự Kiện: nhãn vùng tab */
SfidesI18n.add({ 'Chi tiết hoạt động':'Activity details' });

/* 7.3d2 — Sự Kiện: hộp Thêm Học Viên (đang tìm, lỗi tìm kiếm) */
SfidesI18n.add({ 'Đang tìm…':'Searching…' }, [[/^Tìm kiếm thất bại: (.*)$/, 'Search failed: $1']]);

/* 7.3d3b — hộp Thu Phí: nhãn ô (dấu * nay do sf-label--req) */
SfidesI18n.add({ 'Số tiền thu thêm lần này':'Amount collected this time' });
/* 7.3e1 — tab Phân Công: cột kanban trống */
SfidesI18n.add({ 'Chưa có việc':'No tasks yet' });

/* 7.3e2 — hộp Giao Việc / Chi Tiết Công Việc: nhãn trạng thái (thay mã chua_nhan…), dòng việc cha, lỗi lưu người phụ trách */
SfidesI18n.add({ 'Tên việc':'Task name', 'Đã Nhận':'Accepted', 'Việc con của:':'Subtask of:' },
  [[/^Đã giao việc nhưng lưu người phụ trách thất bại: (.*)$/, 'Task assigned, but saving the people in charge failed: $1'],
   [/^Đã cập nhật nhưng lưu người phụ trách thất bại: (.*)$/, 'Updated, but saving the people in charge failed: $1']]);

/* 7.3f1 — tab Kết Quả & Thu Chi: nhãn nút xoá dòng sổ */
SfidesI18n.add({ 'Xoá dòng này':'Delete this row' });

/* 7.3f2 — hộp Ghi Khoản Thu/Chi: lỗi dưới ô nội dung */
SfidesI18n.add({ 'Vui lòng nhập nội dung.':'Please enter a description.' });

/* 7.3f3 — thư viện ảnh/video: nhãn nút mở ô ảnh, lỗi tải thư viện */
SfidesI18n.add({ 'Mở ảnh':'Open photo', 'Mở video':'Open video' },
  [[/^Không tải được Thư Viện Ảnh\/Video: (.*)$/, 'Could not load the photo / video gallery: $1']]);

/* 7.3f4b — hộp Tạo/Sửa Khảo Sát: nhãn ô lựa chọn, gợi ý, đầu mỗi câu hỏi */
SfidesI18n.add({ 'Các lựa chọn':'Choices', 'Chỉ dùng cho câu trắc nghiệm.':'Only used for multiple-choice questions.' },
  [[/^Câu hỏi (\d+)$/, 'Question $1']]);

/* 7.3f4c — hộp Kết Quả Khảo Sát: trạng thái rỗng + lỗi tải */
SfidesI18n.add({ 'Kết Quả Khảo Sát':'Survey results', 'Chưa có câu trả lời.':'No answers yet.', 'Khảo sát chưa có câu hỏi.':'This survey has no questions yet.' },
  [[/^Không tải được kết quả: (.*)$/, 'Could not load the results: $1']]);

/* 7.3g — vùng tab chi tiết Sự Kiện: nút Thử lại + lỗi tải từng tab */
SfidesI18n.add({ 'Thử lại':'Try again' },
  [[/^Không tải được nội dung: (.*)$/, 'Could not load the content: $1'], [/^Không tải được Tổng Quan: (.*)$/, 'Could not load the Overview: $1'],
   [/^Không tải được Chương Trình: (.*)$/, 'Could not load the Program: $1'], [/^Không tải được bảng Phân Công: (.*)$/, 'Could not load the task board: $1']]);

/* 7.1d — danh sách Sự Kiện: trạng thái rỗng / lỗi / sĩ số không tải được */
SfidesI18n.add({ 'Chưa có hoạt động nào.':'No activities yet.', 'Chưa tải được sĩ số':'Attendance counts unavailable' },
  [[/^Không tải được danh sách hoạt động: (.*)$/, 'Could not load the activity list: $1'], [/^Không tải được sĩ số: (.*)$/, 'Could not load attendance counts: $1']]);

/* 7.4a — Đăng Ký Học Giáo Lý: phụ đề đầu trang */
SfidesI18n.add({ 'Đơn đã duyệt, đang chờ xếp vào lớp.':'Approved applications waiting to be placed in a class.' });

/* 7.4b — Đăng Ký Học Giáo Lý: 3 hộp dùng hộp thoại chung (nhãn thật, lỗi dưới ô) */
SfidesI18n.add({ 'Loại đơn':'Form type', 'Mã tra cứu':'Lookup code', 'Ngày gửi':'Submitted', 'Chọn lớp để xếp học viên này vào.':'Choose the class to place this student in.' });

/* 7.5 — Sổ Hộ: nhãn thật (bỏ dấu * dính trong chữ), lỗi dưới ô, trạng thái rỗng / lỗi tải */
SfidesI18n.add({ 'Mã hộ':'Household code', 'Vui lòng điền ô này.':'Please fill in this field.', 'Chưa có hộ nào.':'No households yet.',
  'Hộ này chưa có thành viên.':'This household has no members yet.', 'Không tải được dữ liệu.':'Could not load the data.' });

/* Gởi báo lỗi (bao-loi.js) — hộp thoại báo lỗi; địa chỉ nhóm Zalo / Facebook là dữ liệu */
SfidesI18n.add({
  'Gởi báo lỗi':'Report a problem', '🐞 Gởi báo lỗi':'🐞 Report a problem',
  'Khi app gặp sự cố, hãy báo cho nhóm hỗ trợ để được sửa nhanh.':'When the app has a problem, tell the support group so it can be fixed quickly.',
  'Các trường hợp CẦN lưu file lỗi để gửi kèm:':'Cases where you NEED to save the error file and send it along:',
  'App bị treo, đơ, tự tắt, hoặc hiện bảng báo lỗi màu đỏ.':'The app freezes, hangs, closes by itself, or shows a red error box.',
  'Không đăng nhập được, hoặc màn hình bị trắng.':'You cannot sign in, or the screen turns white.',
  'Lớp, học viên, điểm danh hoặc sự kiện bị mất, bị sai.':'Classes, students, attendance or events are missing or wrong.',
  'Lưu, in, xuất Excel hoặc lưu PDF giấy chứng nhận không được.':'Saving, printing, exporting to Excel or saving the certificate PDF does not work.',
  'Đồng bộ giữa các máy bị lỗi, hoặc quét mã QR không được.':'Sync between devices fails, or scanning a QR code does not work.',
  'Bất cứ lỗi nào mà bạn không rõ vì sao.':'Any problem when you do not know why it happens.',
  'File lỗi chỉ gồm nhật ký hoạt động và thông tin máy. Không có mật khẩu, danh sách học viên hay dữ liệu lớp của bạn.':'The error file only contains the activity log and device information. It has no passwords, student lists or class data.',
  '💾 LƯU FILE LỖI':'💾 SAVE ERROR FILE', '💬 MỞ NHÓM ZALO':'💬 OPEN ZALO GROUP', '👥 MỞ NHÓM FACEBOOK':'👥 OPEN FACEBOOK GROUP',
  'Đã lưu file lỗi. Bấm MỞ NHÓM ZALO rồi gửi file này vào nhóm.':'Error file saved. Click OPEN ZALO GROUP, then send this file to the group.',
  'TRƯỚC KHI VÀO NHÓM ZALO':'BEFORE YOU JOIN THE ZALO GROUP',
  'Xin bạn nhắn thật rõ cho mọi người biết bạn gặp lỗi gì, để được giúp nhanh. Bạn cứ kể ngắn gọn các ý sau:':'Please tell everyone clearly what went wrong so you can be helped quickly. Briefly cover these points:',
  'Bạn đang làm gì thì bị lỗi (ví dụ: đang bấm Lưu ở phần Điểm danh).':'What you were doing when the problem happened (for example: clicking Save in Attendance).',
  'App bị sao (ví dụ: đứng hình, hiện chữ đỏ, màn hình trắng, không bấm được).':'What the app did (for example: froze, showed red text, white screen, buttons not responding).',
  'Lỗi xảy ra mỗi lần hay thỉnh thoảng, và là lần đầu hay đã bị nhiều lần.':'Whether it happens every time or only sometimes, and whether it is the first time or has happened often.',
  '📷 Nếu được, hãy chụp hình màn hình chỗ bị lỗi (bấm phím Windows + Shift + S, hoặc chụp màn hình bằng điện thoại) rồi gửi kèm vào nhóm. Càng nhiều hình càng dễ tìm ra lỗi.':'📷 If you can, take a screenshot of where the problem is (press Windows + Shift + S, or photograph the screen with a phone) and send it to the group. The more pictures, the easier it is to find the problem.',
  '📎 Nhớ gửi kèm file lỗi đã lưu vào nhóm.':'📎 Remember to send the saved error file to the group.',
  'Bạn chưa lưu file lỗi. Hãy bấm QUAY LẠI, chọn LƯU FILE LỖI trước rồi mới mở nhóm Zalo.':'You have not saved the error file yet. Click GO BACK, choose SAVE ERROR FILE first, and then open the Zalo group.',
  'QUAY LẠI':'GO BACK', 'ĐÃ HIỂU, MỞ ZALO':'GOT IT, OPEN ZALO'
}, [
  [/^Không tạo được file báo lỗi: (.*)$/, 'Could not create the error file: $1'],
  [/^Không mở được\. Hãy tự mở địa chỉ này: (.*)$/, 'Could not open it. Please open this address yourself: $1']
]);

/* Gởi báo lỗi — Hỗ trợ từ xa (HopToDesk) */
SfidesI18n.add({
  '🖥 HỖ TRỢ TỪ XA':'🖥 REMOTE SUPPORT', '🖥 HỖ TRỢ TỪ XA':'🖥 REMOTE SUPPORT', '⬇ TẢI HOPTODESK':'⬇ DOWNLOAD HOPTODESK',
  'Bấm TẢI HOPTODESK. Ở trang vừa mở, chọn Windows (64-bit) để tải file về.':'Click DOWNLOAD HOPTODESK. On the page that opens, choose Windows (64-bit) to download the file.',
  'Mở file vừa tải (thường nằm trong thư mục Downloads). Nếu Windows hỏi có cho chạy không, chọn Yes (Có).':'Open the downloaded file (usually in the Downloads folder). If Windows asks whether to allow it, choose Yes.',
  'Có thể dùng ngay, không bắt buộc cài. Muốn cài hẳn vào máy thì bấm nút Cài đặt (Install) trong cửa sổ HopToDesk.':'You can use it right away; installing is optional. To install it permanently, click Install in the HopToDesk window.',
  'Trên cửa sổ HopToDesk có ID và Mật khẩu của máy này. Chụp hình hoặc chép lại cả hai.':'The HopToDesk window shows this computer’s ID and Password. Take a photo or write down both.',
  'Gửi ID và Mật khẩu vào nhóm hỗ trợ (Zalo hoặc Facebook), rồi để máy bật, chờ người hỗ trợ kết nối.':'Send the ID and Password to the support group (Zalo or Facebook), then leave the computer on and wait for the support person to connect.',
  '⚠ Ai có ID và Mật khẩu đều điều khiển được máy. Chỉ cho người quản trị nhóm hỗ trợ kết nối, và tắt HopToDesk ngay khi hỗ trợ xong.':'⚠ Anyone with the ID and Password can control this computer. Only let the support group’s administrator connect, and close HopToDesk as soon as the support is done.'
});

/* 8.9.7.2 — Nhật ký đồng bộ (chỉ thêm chữ chưa có) */
SfidesI18n.add({
  'Nhật ký đồng bộ':'Sync log',
  'Xem lại những lần máy này nhận thay đổi từ máy khác: lúc nào, ai gửi, bao nhiêu dòng, dòng nào bị chặn và dòng nào được tự xử lý theo quy tắc.':'Review the times this device received changes from other devices: when, who sent them, how many rows, which rows were blocked and which were resolved automatically by rule.',
  'Xem nhật ký':'View log',
  'Ẩn nhật ký':'Hide log',
  'Không rõ người gửi':'Unknown sender',
  'Tự động':'Automatic',
  'Bấm tay':'Manual',
  'Các lần nhận gói':'Package receipts',
  'Quyết định tự động':'Automatic decisions',
  'Chưa có lần nhận gói nào.':'No packages received yet.',
  'Chưa có quyết định tự động nào.':'No automatic decisions yet.',
  'Giữ bản của máy này':'Kept this device’s version',
  'Lấy bản từ máy gửi':'Used the sender’s version',
  'Nhật ký lên lớp':'Promotion log',
  'Đề thi':'Exam',
  'Phân công':'Assignments',
  'Ngân hàng câu hỏi':'Question bank',
  'Loại chứng nhận':'Certificate types',
  'Cấu hình giáo xứ':'Parish settings',
}, [
  [/^Thêm (\d+), sửa (\d+), xóa (\d+), xung đột (\d+), tệp (\d+)\.$/, 'Added $1, edited $2, deleted $3, conflicts $4, files $5.'],
  [/^Đã tự xử lý (\d+) xung đột theo quy tắc\.$/, 'Resolved $1 conflicts automatically by rule.'],
  [/^Hiển thị (\d+) mục gần nhất\.$/, 'Showing the $1 most recent entries.']
]);

/* 8.9.7.3 — Hướng dẫn thiết lập đồng bộ từ A đến Z */
SfidesI18n.add({
  'Hướng dẫn thiết lập đồng bộ (từ A đến Z)':'Sync setup guide (A to Z)',
  'Các bước để nhiều máy dùng chung dữ liệu: chuẩn bị thư mục chung, thiết lập máy quản trị, máy giáo lý viên, rồi kiểm tra.':'Steps for several devices to share data: prepare the shared folder, set up the administrator device and the catechist devices, then check that it works.',
  'Xem hướng dẫn':'View guide',
  'Ẩn hướng dẫn':'Hide guide',
  'A. Hiểu cách đồng bộ hoạt động':'A. How sync works',
  'SFides không có máy chủ. Mỗi máy ghi gói dữ liệu của mình vào một thư mục chung trên Google Drive, OneDrive hoặc Dropbox, và đọc gói của các máy khác trong thư mục đó.':'SFides has no server. Each device writes its own data package to a shared folder on Google Drive, OneDrive or Dropbox, and reads the packages of the other devices in that folder.',
  'Đồng bộ không tức thời: cần cả hai máy mở app và dịch vụ đám mây đã tải xong tệp.':'Sync is not instant: both devices need the app open and the cloud service must have finished downloading the files.',
  'Máy quản trị (hoặc trưởng ban) có đủ dữ liệu. Máy giáo lý viên chỉ có và chỉ sửa các lớp được phân công; thay đổi của giáo lý viên được gửi về máy quản trị.':'The administrator (or head) device holds all the data. A catechist device only has and edits its assigned classes; the catechist’s changes are sent back to the administrator device.',
  'B. Chuẩn bị chung (làm một lần)':'B. Common preparation (once)',
  'Cài app trên mọi máy cần đồng bộ, và cài Google Drive, OneDrive hoặc Dropbox trên từng máy, đăng nhập đúng một tài khoản đám mây.':'Install the app on every device to be synced, and install Google Drive, OneDrive or Dropbox on each one, signed in to the same cloud account.',
  'Trong dịch vụ đám mây, tạo một thư mục riêng cho SFides (ví dụ SFides-DongBo) và chia sẻ thư mục đó cho các máy / người cần đồng bộ, với quyền chỉnh sửa.':'In the cloud service, create a dedicated folder for SFides (for example SFides-Sync) and share it with the devices / people who need to sync, with edit permission.',
  'Trên mỗi máy, đợi thư mục đó tải về đầy đủ và để dịch vụ đám mây luôn bật.':'On each device, wait until the folder has fully downloaded and keep the cloud service running.',
  'Chỉ chia sẻ thư mục cho người được phép: ai vào được thư mục đều đọc được các gói dữ liệu.':'Only share the folder with authorized people: anyone who can open the folder can read the data packages.',
  'C. Máy quản trị (máy chính)':'C. Administrator device (main device)',
  'Đăng nhập bằng tài khoản quản trị. Vào menu Tài khoản, tạo tài khoản cho từng giáo lý viên, rồi phân công lớp cho họ ở mục Phân công GLV.':'Sign in with the administrator account. Open the Accounts menu, create an account for each catechist, then assign classes to them under Catechist assignments.',
  'Vào menu Đồng bộ, ở khung Đồng bộ qua thư mục chung bấm Chọn thư mục… và chọn thư mục SFides đã chuẩn bị.':'Open the Sync menu, and in the Sync through a shared folder box click Choose folder… and pick the SFides folder you prepared.',
  'Bấm Đồng bộ ngay. App ghi gói của máy này và các gói riêng cho từng giáo lý viên vào thư mục.':'Click Sync now. The app writes this device’s package and a separate package for each catechist into the folder.',
  'Muốn tự chạy theo giờ: ở mục Lịch tự đồng bộ, bật lịch, chọn kiểu lịch (mỗi ngày, các thứ trong tuần hoặc mỗi N phút), nhập giờ rồi bấm Lưu lịch.':'To run automatically: in the Automatic sync schedule section, turn on the schedule, choose a type (every day, selected weekdays or every N minutes), enter the times and click Save schedule.',
  'Có thể bấm Chạy thử ngay để kiểm tra; kết quả hiện ở Lần chạy gần nhất.':'You can click Run now to test it; the result appears under Last run.',
  'D. Máy giáo lý viên (làm một lần cho mỗi máy)':'D. Catechist device (once per device)',
  'E. Thêm máy quản trị khác':'E. Adding another administrator device',
  'Nếu hai quản trị cùng sửa một dòng, app sẽ hỏi bạn chọn bản nào khi bấm Đồng bộ ngay; nhận tự động sẽ không áp dụng gói còn xung đột chưa có quy tắc.':'If two administrators edit the same row, the app asks which version to keep when you click Sync now; automatic receiving never applies a package that still has conflicts without a rule.',
  'F. Kiểm tra đã đồng bộ được chưa':'F. Checking that sync works',
  'Trên máy giáo lý viên: sửa một học viên của lớp mình rồi chờ khoảng 30 giây để app ghi gói vào thư mục chung.':'On the catechist device: edit a student in your class, then wait about 30 seconds for the app to write the package to the shared folder.',
  'Chờ Google Drive / OneDrive / Dropbox tải xong, rồi trên máy quản trị bấm Đồng bộ ngay hoặc chờ đến giờ hẹn.':'Wait for Google Drive / OneDrive / Dropbox to finish, then on the administrator device click Sync now or wait for the scheduled time.',
  'Mở mục Nhật ký đồng bộ bên dưới: lần nhận gói mới phải hiện đúng giờ, người gửi và số dòng.':'Open the Sync log section below: the new receipt should show the right time, sender and number of rows.',
  'G. Khi gặp sự cố':'G. Troubleshooting',
  'Chưa thấy gói của máy khác: kiểm tra hai máy chọn đúng cùng một thư mục và dịch vụ đám mây đã tải xong.':'No package from the other device yet: check that both devices chose the same folder and that the cloud service has finished downloading.',
  'Có dòng bị chặn: máy giáo lý viên gửi dòng của lớp không được phân công. Hãy kiểm tra phần phân công lớp ở máy quản trị.':'Rows were blocked: the catechist device sent rows of a class that is not assigned. Check the class assignments on the administrator device.',
  'Gói còn xung đột cần chọn: bấm Đồng bộ ngay trên máy đó và chọn bản giữ lại; mọi quyết định tự động đều có trong Nhật ký đồng bộ.':'A package still has conflicts to resolve: click Sync now on that device and choose the version to keep; every automatic decision is recorded in the Sync log.',
  'Lịch chỉ chạy khi app đang mở, theo đồng hồ của máy. Mở app muộn hơn giờ hẹn thì app chạy bù một lần.':'The schedule only runs while the app is open, by the device’s clock. If you open the app after the scheduled time, it runs once to catch up.',
  'Mỗi lần nhập gói, app tự sao lưu dữ liệu trước khi áp dụng (menu Tệp → Mở thư mục sao lưu).':'Each time a package is imported, the app backs up your data first (File menu → Open backup folder).',
});

/* 8.9.7.4b — Lỗi thư mục chung (Drive ngắt, hết chỗ, không có quyền…): lời giải thích của sync-loi-thu-muc.js và câu lỗi của main/syncdir.js. Đường dẫn là dữ liệu. */
SfidesI18n.add({
  'Thư mục chung không còn tồn tại:':'The shared folder no longer exists:',
  'Không truy cập được thư mục chung — ổ đĩa hoặc Google Drive / OneDrive / Dropbox có thể đang ngắt kết nối hoặc chưa sẵn sàng:':'The shared folder cannot be reached — the drive or Google Drive / OneDrive / Dropbox may be disconnected or not ready:',
  'Không có quyền truy cập thư mục chung:':'No permission to access the shared folder:',
  'Thư mục chung chỉ cho đọc, không ghi được:':'The shared folder is read-only and cannot be written to:',
  'Ổ đĩa chứa thư mục chung đã hết chỗ trống:':'The drive holding the shared folder is out of free space:',
  'Thư mục chung đang bận hoặc bị khóa, hãy thử lại sau ít phút:':'The shared folder is busy or locked; try again in a few minutes:',
  'Đường dẫn thư mục chung không còn là một thư mục:':'The shared folder path is no longer a folder:',
  'Tệp không còn trong thư mục chung (Drive có thể đang đồng bộ):':'The file is no longer in the shared folder (Drive may still be syncing):',
  'Dữ liệu trên máy này vẫn an toàn; khi thư mục dùng lại được, bấm Đồng bộ ngay hoặc chờ lịch tự đồng bộ.':'The data on this device is safe; once the folder is usable again, press Sync now or wait for the schedule.',
  'Chưa chọn thư mục chung':'No shared folder chosen',
  'Bấm "Chọn thư mục…" và chọn thư mục của Google Drive / OneDrive / Dropbox (cùng thư mục trên mọi máy).':'Press “Choose folder…” and pick the Google Drive / OneDrive / Dropbox folder (the same folder on every device).',
  'Thư mục chung không còn tồn tại':'The shared folder no longer exists',
  'Thư mục có thể đã bị xóa, đổi tên hoặc di chuyển.':'The folder may have been deleted, renamed or moved.',
  'Nếu dùng Google Drive / OneDrive / Dropbox: mở ứng dụng đó trên máy này, chờ nó báo đã sẵn sàng rồi bấm "Kiểm tra lại".':'If you use Google Drive / OneDrive / Dropbox: open that app on this device, wait until it says it is ready, then press “Check again”.',
  'Nếu thư mục đã đổi chỗ: bấm "Chọn thư mục…" và chọn lại đúng thư mục chung.':'If the folder was moved: press “Choose folder…” and pick the shared folder again.',
  'Không truy cập được thư mục chung — Drive có thể đang ngắt':'The shared folder cannot be reached — Drive may be disconnected',
  'Kiểm tra máy có mạng và ứng dụng Google Drive / OneDrive / Dropbox đang chạy, đã đăng nhập.':'Check that this device is online and the Google Drive / OneDrive / Dropbox app is running and signed in.',
  'Nếu thư mục nằm trên ổ đĩa ngoài hoặc USB: cắm lại thiết bị.':'If the folder is on an external drive or USB stick: plug the device in again.',
  'Chờ ít phút rồi bấm "Kiểm tra lại".':'Wait a few minutes, then press “Check again”.',
  'Không có quyền truy cập thư mục chung':'No permission to access the shared folder',
  'Tài khoản đang dùng trên máy này không có quyền mở thư mục.':'The account used on this device has no permission to open the folder.',
  'Nhờ người quản lý máy cấp quyền đọc và ghi cho thư mục, hoặc chọn một thư mục khác bằng "Chọn thư mục…".':'Ask whoever manages the device to grant read and write permission on the folder, or pick another folder with “Choose folder…”.',
  'Thư mục chung chỉ cho đọc, không ghi được':'The shared folder is read-only and cannot be written to',
  'Máy này vẫn nhận được gói của máy khác, nhưng gói của máy này chưa ghi được lên thư mục.':'This device can still receive other devices’ packages, but its own package cannot be written to the folder yet.',
  'Nếu thư mục được chia sẻ từ người khác: xin quyền chỉnh sửa (không chỉ quyền xem). Nếu thư mục bị đặt "Chỉ đọc": bỏ thuộc tính đó.':'If the folder is shared by someone else: ask for edit permission (not just view). If the folder is set to “Read-only”: remove that attribute.',
  'Ổ đĩa đã hết chỗ trống':'The drive is out of free space',
  'Giải phóng dung lượng ổ đĩa (xóa tệp không cần) hoặc, nếu tài khoản Drive đầy, dọn bớt hoặc mua thêm dung lượng.':'Free up disk space (delete files you do not need) or, if your Drive account is full, clean it up or buy more storage.',
  'Xong bấm "Kiểm tra lại" rồi "Đồng bộ ngay".':'Then press “Check again” and “Sync now”.',
  'Thư mục chung đang bận':'The shared folder is busy',
  'Một phần mềm khác (thường là chính Drive) đang dùng thư mục.':'Another program (usually Drive itself) is using the folder.',
  'Chờ ít phút rồi bấm "Đồng bộ ngay" lại.':'Wait a few minutes, then press “Sync now” again.',
  'Đường dẫn đã chọn không còn là thư mục':'The chosen path is no longer a folder',
  'Bấm "Chọn thư mục…" và chọn lại thư mục chung.':'Press “Choose folder…” and pick the shared folder again.',
  'Một gói trong thư mục vừa biến mất':'A package in the folder has just disappeared',
  'Thường do Drive đang đồng bộ lại. Chờ ít phút rồi bấm "Đồng bộ ngay" lại.':'This is usually because Drive is syncing again. Wait a few minutes, then press “Sync now” again.',
  'Không đồng bộ được':'Could not sync',
  'Bấm "Kiểm tra lại"; nếu vẫn lỗi, mở mục "Kiểm tra máy" ở thanh bên, làm bài "Thư mục chung" rồi gửi kết quả cho người hỗ trợ.':'Press “Check again”; if it still fails, open “Device Check” in the sidebar, run the “Shared folder” test and send the result to whoever supports you.'
}, [
  [/^(Error invoking remote method '[^']*': Error: )?(?:([\w.-]+): )?Thư mục chung không còn tồn tại: (.*)$/, function(_, w, f, p){ return (f ? f + ': ' : '') + 'The shared folder no longer exists: ' + p; }],
  [/^(Error invoking remote method '[^']*': Error: )?(?:([\w.-]+): )?Không truy cập được thư mục chung — ổ đĩa hoặc Google Drive \/ OneDrive \/ Dropbox có thể đang ngắt kết nối hoặc chưa sẵn sàng: (.*)$/, function(_, w, f, p){ return (f ? f + ': ' : '') + 'The shared folder cannot be reached — the drive or Google Drive / OneDrive / Dropbox may be disconnected or not ready: ' + p; }],
  [/^(Error invoking remote method '[^']*': Error: )?(?:([\w.-]+): )?Không có quyền truy cập thư mục chung: (.*)$/, function(_, w, f, p){ return (f ? f + ': ' : '') + 'No permission to access the shared folder: ' + p; }],
  [/^(Error invoking remote method '[^']*': Error: )?(?:([\w.-]+): )?Thư mục chung chỉ cho đọc, không ghi được: (.*)$/, function(_, w, f, p){ return (f ? f + ': ' : '') + 'The shared folder is read-only and cannot be written to: ' + p; }],
  [/^(Error invoking remote method '[^']*': Error: )?(?:([\w.-]+): )?Ổ đĩa chứa thư mục chung đã hết chỗ trống: (.*)$/, function(_, w, f, p){ return (f ? f + ': ' : '') + 'The drive holding the shared folder is out of free space: ' + p; }],
  [/^(Error invoking remote method '[^']*': Error: )?(?:([\w.-]+): )?Thư mục chung đang bận hoặc bị khóa, hãy thử lại sau ít phút: (.*)$/, function(_, w, f, p){ return (f ? f + ': ' : '') + 'The shared folder is busy or locked; try again in a few minutes: ' + p; }],
  [/^(Error invoking remote method '[^']*': Error: )?(?:([\w.-]+): )?Đường dẫn thư mục chung không còn là một thư mục: (.*)$/, function(_, w, f, p){ return (f ? f + ': ' : '') + 'The shared folder path is no longer a folder: ' + p; }],
  [/^(Error invoking remote method '[^']*': Error: )?(?:([\w.-]+): )?Tệp không còn trong thư mục chung \(Drive có thể đang đồng bộ\): (.*)$/, function(_, w, f, p){ return (f ? f + ': ' : '') + 'The file is no longer in the shared folder (Drive may still be syncing): ' + p; }]
]);

/* 8.9.7.4c — khung tình trạng thư mục chung + kết quả khi ghi gói không được. */
SfidesI18n.add({
  'Kiểm tra lại':'Check again', 'Thư mục chung sẵn sàng':'The shared folder is ready', 'Đọc và ghi được.':'It can be read and written.'
}, [
  [/^Đã nhận (\d+) gói(?:, bỏ qua (\d+))?\. Chưa ghi được gói của máy này\.(?: Lỗi: (.*))?$/, function(_, a, k, e){ return 'Received ' + a + ' package(s)' + (k ? ', skipped ' + k : '') + '. This device’s package could not be written yet.' + (e ? ' Error: ' + loiGoi(e) : ''); }],
  [/^Chưa thấy gói của máy khác trong thư mục\. Chưa ghi được gói của máy này\.(?: Lỗi: (.*))?$/, function(_, e){ return 'No packages from other devices found in the folder yet. This device’s package could not be written yet.' + (e ? ' Error: ' + loiGoi(e) : ''); }]
]);

/* 8.9.10.1 — hướng dẫn thiết lập đồng bộ: phần B viết lại thành các bước cụ thể cho Google Drive. */
SfidesI18n.add({
  'B. Chuẩn bị thư mục chung bằng Google Drive (làm một lần)': 'B. Prepare the shared folder with Google Drive (once)',
  'Trên mọi máy (Windows hoặc Mac), tải Drive cho máy tính (Drive for desktop) từ trang chính thức của Google: vào drive.google.com, bấm biểu tượng bánh răng và chọn mục tải Drive cho máy tính.': 'On every device (Windows or Mac), download Drive for desktop from Google’s official site: go to drive.google.com, click the gear icon and choose the option to get Drive for desktop.',
  'Cài đặt, mở Drive for desktop và đăng nhập bằng tài khoản Google; xong, Google Drive xuất hiện trong File Explorer (Windows) hoặc Finder (Mac).': 'Install it, open Drive for desktop and sign in with your Google account; afterwards Google Drive appears in File Explorer (Windows) or Finder (Mac).',
  'Trên máy quản trị: vào drive.google.com, bấm Mới (New), chọn Thư mục mới (New folder) và đặt tên là SFides-DongBo.': 'On the admin device: go to drive.google.com, click New, choose New folder and name it SFides-DongBo.',
  'Bấm chuột phải thư mục SFides-DongBo, chọn Chia sẻ (Share), nhập địa chỉ Gmail của từng người cần đồng bộ, đặt quyền Người chỉnh sửa (Editor) rồi bấm Gửi (Send); nếu mọi máy dùng cùng một tài khoản Google thì bỏ qua bước này và bước kế tiếp.': 'Right-click the SFides-DongBo folder, choose Share, enter the Gmail address of each person who needs to sync, set the role to Editor and click Send; if every device uses the same Google account, skip this step and the next one.',
  'Trên mỗi máy dùng tài khoản Google khác: vào drive.google.com, mở Được chia sẻ với tôi (Shared with me), bấm chuột phải thư mục SFides-DongBo, chọn Sắp xếp (Organize) rồi Thêm lối tắt (Add shortcut), chọn Drive của tôi (My Drive) và bấm Thêm (Add).': 'On each device that uses a different Google account: go to drive.google.com, open Shared with me, right-click the SFides-DongBo folder, choose Organize then Add shortcut, pick My Drive and click Add.',
  'Trong Drive for desktop, bấm biểu tượng bánh răng, chọn Tùy chọn (Preferences), mở Thư mục từ Drive (Folders from Drive), ở mục tùy chọn đồng bộ Drive của tôi (My Drive syncing options) chọn Mirror files (sao chép tệp) để tệp luôn có sẵn trên máy; cách này tải về toàn bộ Drive của tôi nên cần đủ dung lượng ổ đĩa.': 'In Drive for desktop, click the gear icon, choose Preferences, open Folders from Drive and, under My Drive syncing options, select Mirror files so the files are always stored on the device; this downloads all of My Drive, so make sure there is enough disk space.',
  'Nếu giữ chế độ mặc định Stream files (truyền trực tuyến), bấm chuột phải thư mục SFides-DongBo trong File Explorer hoặc Finder, chọn Truy cập ngoại tuyến (Offline access) rồi Có sẵn ngoại tuyến (Available offline) (trên Mac chỉ cần chọn Có sẵn ngoại tuyến), và đợi dấu tích xanh hiện ra; nếu không, SFides có thể không đọc được tệp khi chưa tải về máy.': 'If you keep the default Stream files mode, right-click the SFides-DongBo folder in File Explorer or Finder, choose Offline access then Available offline (on a Mac just choose Available offline) and wait for the green check to appear; otherwise SFides may be unable to read files that are not downloaded to the device.',
  'Để Drive for desktop luôn chạy khi dùng SFides, và đợi nó báo đã đồng bộ xong trước khi bấm Đồng bộ ngay.': 'Keep Drive for desktop running while you use SFides, and wait for it to finish syncing before you click Sync now.',
  'Kiểm tra: ở hai máy, mở thư mục SFides-DongBo trong File Explorer hoặc Finder, tạo thử một tệp văn bản ở máy này và chờ nó hiện ở máy kia; thấy rồi thì xóa tệp thử và sang phần C.': 'Check: on two devices, open the SFides-DongBo folder in File Explorer or Finder, create a test text file on one and wait for it to appear on the other; once it does, delete the test file and move on to part C.',
  'Khi chọn thư mục trong SFides ở các phần sau, bấm Chọn thư mục… và duyệt tới ổ Google Drive, vào My Drive (Drive của tôi) rồi chọn thư mục SFides-DongBo (hoặc lối tắt của nó).': 'When you pick the folder in SFides in the later parts, click Choose folder… and browse to the Google Drive location, open My Drive and select SFides-DongBo (or its shortcut).',
  'Dùng OneDrive hoặc Dropbox thay cho Google Drive: bỏ qua các bước cài Drive ở trên và làm theo phần B2 (OneDrive) hoặc phần B3 (Dropbox) ngay bên dưới.': 'To use OneDrive or Dropbox instead of Google Drive: skip the Drive installation steps above and follow part B2 (OneDrive) or part B3 (Dropbox) right below.'
});

/* 8.9.10.2a — hướng dẫn thiết lập đồng bộ: thêm phần B2 cho OneDrive. */
SfidesI18n.add({
  'B2. Chuẩn bị thư mục chung bằng OneDrive thay cho Google Drive (làm một lần)': 'B2. Prepare the shared folder with OneDrive instead of Google Drive (once)',
  'Trên mọi máy, Windows thường đã có sẵn OneDrive; nếu chưa có, hoặc trên Mac, tải OneDrive từ trang chính thức của Microsoft: vào onedrive.com, chọn Tải xuống (Download) rồi cài bản cho Windows hoặc Mac.': 'On every device, Windows usually already has OneDrive; if it does not, or on a Mac, download OneDrive from Microsoft’s official site: go to onedrive.com, choose Download and install the version for Windows or Mac.',
  'Mở OneDrive và đăng nhập bằng tài khoản Microsoft; xong, thư mục OneDrive xuất hiện trong File Explorer (Windows) hoặc Finder (Mac).': 'Open OneDrive and sign in with your Microsoft account; afterwards the OneDrive folder appears in File Explorer (Windows) or Finder (Mac).',
  'Trên máy quản trị: vào onedrive.com, bấm Thêm mới (Add new), chọn Thư mục (Folder) và đặt tên là SFides-DongBo.': 'On the admin device: go to onedrive.com, click Add new, choose Folder and name it SFides-DongBo.',
  'Chọn thư mục SFides-DongBo, bấm Chia sẻ (Share), nhập địa chỉ email Microsoft của từng người cần đồng bộ, đặt quyền Có thể chỉnh sửa (Can edit) rồi bấm Gửi (Send); nếu mọi máy dùng cùng một tài khoản Microsoft thì bỏ qua bước này và bước kế tiếp.': 'Select the SFides-DongBo folder, click Share, enter the Microsoft email address of each person who needs to sync, set the permission to Can edit and click Send; if every device uses the same Microsoft account, skip this step and the next one.',
  'Trên mỗi máy dùng tài khoản Microsoft khác: vào onedrive.com, mở mục Được chia sẻ (Shared), bấm chuột phải thư mục SFides-DongBo và chọn Thêm lối tắt vào Tệp của tôi (Add shortcut to My files).': 'On each device that uses a different Microsoft account: go to onedrive.com, open Shared, right-click the SFides-DongBo folder and choose Add shortcut to My files.',
  'Chờ thư mục SFides-DongBo hiện trong thư mục OneDrive ở File Explorer hoặc Finder; nếu nó chỉ hiện như lối tắt internet (mở ra trang web chứ không mở ra thư mục) thì SFides không dùng được, hãy gỡ lối tắt rồi thêm lại, hoặc dùng cùng một tài khoản Microsoft trên các máy.': 'Wait for the SFides-DongBo folder to appear inside the OneDrive folder in File Explorer or Finder; if it shows up only as an internet shortcut (it opens a web page instead of a folder), SFides cannot use it, so remove the shortcut and add it again, or use the same Microsoft account on every device.',
  'Bấm chuột phải thư mục SFides-DongBo trong File Explorer hoặc Finder, chọn Luôn giữ trên thiết bị này (Always keep on this device) và đợi dấu tích xanh đặc hiện ra; nếu để chế độ chỉ-trực-tuyến (biểu tượng đám mây), SFides có thể không đọc được tệp khi chưa tải về máy.': 'Right-click the SFides-DongBo folder in File Explorer or Finder, choose Always keep on this device and wait for the solid green check mark to appear; in online-only mode (cloud icon), SFides may not be able to read files that have not been downloaded to the device.',
  'Để OneDrive luôn chạy khi dùng SFides (biểu tượng đám mây ở khay hệ thống hoặc thanh menu), và đợi nó báo đã đồng bộ xong trước khi bấm Đồng bộ ngay.': 'Keep OneDrive running while you use SFides (cloud icon in the system tray or menu bar), and wait for it to report that syncing is finished before you click Sync now.',
  'Khi chọn thư mục trong SFides ở các phần sau, bấm Chọn thư mục… và duyệt tới thư mục OneDrive của bạn rồi chọn thư mục SFides-DongBo (hoặc lối tắt của nó).': 'When you pick the folder in SFides in the later parts, click Choose folder… and browse to your OneDrive folder, then select SFides-DongBo (or its shortcut).'
});

/* 8.9.10.2b — hướng dẫn thiết lập đồng bộ: thêm phần B3 cho Dropbox. */
SfidesI18n.add({
  'B3. Chuẩn bị thư mục chung bằng Dropbox thay cho Google Drive (làm một lần)': 'B3. Prepare the shared folder with Dropbox instead of Google Drive (once)',
  'Trên mọi máy (Windows hoặc Mac), tải ứng dụng Dropbox từ trang chính thức: vào dropbox.com/install, bấm Tải xuống (Download) rồi cài bản cho Windows hoặc Mac.': 'On every device (Windows or Mac), download the Dropbox app from the official site: go to dropbox.com/install, click Download and install the version for Windows or Mac.',
  'Mở Dropbox và đăng nhập bằng tài khoản Dropbox; xong, thư mục Dropbox xuất hiện trong File Explorer (Windows) hoặc Finder (Mac).': 'Open Dropbox and sign in with your Dropbox account; afterwards the Dropbox folder appears in File Explorer (Windows) or Finder (Mac).',
  'Trên máy quản trị: vào dropbox.com, bấm Tạo (Create), chọn Thư mục (Folder) và đặt tên là SFides-DongBo; hoặc tạo thẳng thư mục này trong thư mục Dropbox ở File Explorer hoặc Finder.': 'On the admin device: go to dropbox.com, click Create, choose Folder and name it SFides-DongBo; or create this folder directly inside the Dropbox folder in File Explorer or Finder.',
  'Bấm chuột phải thư mục SFides-DongBo trong File Explorer hoặc Finder, chọn Chia sẻ (Share) cạnh biểu tượng Dropbox, nhập địa chỉ email của từng người cần đồng bộ, đặt quyền Có thể chỉnh sửa (Can edit) rồi bấm Chia sẻ (Share); nếu mọi máy dùng cùng một tài khoản Dropbox thì bỏ qua bước này và bước kế tiếp.': 'Right-click the SFides-DongBo folder in File Explorer or Finder, choose Share next to the Dropbox icon, enter the email address of each person who needs to sync, set the permission to Can edit and click Share; if every device uses the same Dropbox account, skip this step and the next one.',
  'Trên mỗi máy dùng tài khoản Dropbox khác: mở email lời mời hoặc vào dropbox.com, mục Thông báo (Notifications) và bấm Tham gia thư mục (Join folder) dưới thư mục SFides-DongBo; tài khoản cần có email đã được xác minh.': 'On each device that uses a different Dropbox account: open the invitation email, or go to dropbox.com, open Notifications and click Join folder under the SFides-DongBo folder; the account needs a verified email address.',
  'Chờ thư mục SFides-DongBo hiện trong thư mục Dropbox ở File Explorer hoặc Finder; thư mục được chia sẻ tự đồng bộ giữa mọi thành viên, không cần thêm lối tắt.': 'Wait for the SFides-DongBo folder to appear inside the Dropbox folder in File Explorer or Finder; a shared folder syncs between all members automatically, so no shortcut is needed.',
  'Nếu thư mục SFides-DongBo hiện biểu tượng đám mây (Chỉ trực tuyến, Online-only), bấm chuột phải thư mục, chọn Smart Sync rồi Cục bộ (Local) (Smart Sync chỉ có ở một số gói Dropbox); nếu thư mục không có trên máy vì bị bỏ ra trong Đồng bộ chọn lọc (Selective Sync), hãy bật lại nó ở đó; nếu không, SFides có thể không đọc được tệp.': 'If the SFides-DongBo folder shows a cloud icon (Online-only), right-click it, choose Smart Sync and then Local (Smart Sync is only available on some Dropbox plans); if the folder is missing from the device because it is excluded in Selective Sync, turn it back on there; otherwise SFides may not be able to read the files.',
  'Để Dropbox luôn chạy khi dùng SFides (biểu tượng Dropbox ở khay hệ thống hoặc thanh menu), và đợi nó báo đã cập nhật xong trước khi bấm Đồng bộ ngay.': 'Keep Dropbox running while you use SFides (Dropbox icon in the system tray or menu bar), and wait for it to report that it is up to date before you click Sync now.',
  'Khi chọn thư mục trong SFides ở các phần sau, bấm Chọn thư mục… và duyệt tới thư mục Dropbox của bạn rồi chọn thư mục SFides-DongBo.': 'When you pick the folder in SFides in the later parts, click Choose folder… and browse to your Dropbox folder, then select SFides-DongBo.'
});

/* 8.9.10.3a — hệ điều hành không mở được thư mục chung (câu lỗi của hệ điều hành giữ nguyên). */
SfidesI18n.add({}, [
  [/^(Error invoking remote method '[^']*': Error: )?Không mở được thư mục chung bằng File Explorer \/ Finder: (.*)$/, function(_, w, e){ return 'Could not open the shared folder in File Explorer / Finder: ' + e; }]
]);

/* 8.9.10.3b — nút mở / chép đường dẫn thư mục chung. */
SfidesI18n.add({
  'Mở thư mục đã chọn': 'Open selected folder', 'Chép đường dẫn': 'Copy path',
  'Đã chép đường dẫn thư mục.': 'Folder path copied.', 'Không chép được đường dẫn.': 'Could not copy the path.',
  'Bản app này chưa có chức năng mở thư mục.': 'This version of the app cannot open the folder.'
});

/* 8.9.10.3c — ví dụ đường dẫn thư mục chung (Windows / Mac) trong các phần B, B2, B3 của hướng dẫn. */
SfidesI18n.add({
  'Ví dụ đường dẫn sau khi chọn (tên ổ đĩa và tên người dùng trên máy bạn sẽ khác): Windows G:\\My Drive\\SFides-DongBo; Mac /Users/tên-của-bạn/Library/CloudStorage/GoogleDrive-email-của-bạn/My Drive/SFides-DongBo. Bấm Mở thư mục đã chọn để xem lại thư mục, hoặc Chép đường dẫn để gửi cho người cùng cài.': 'Example path after choosing (the drive letter and user name on your device will differ): Windows G:\\My Drive\\SFides-DongBo; Mac /Users/your-name/Library/CloudStorage/GoogleDrive-your-email/My Drive/SFides-DongBo. Click Open selected folder to look at the folder again, or Copy path to send it to the other person setting up.',
  'Ví dụ đường dẫn sau khi chọn (tên người dùng trên máy bạn sẽ khác; tài khoản cơ quan hoặc trường có thư mục tên dạng OneDrive - tên-tổ-chức): Windows C:\\Users\\tên-của-bạn\\OneDrive\\SFides-DongBo; Mac /Users/tên-của-bạn/Library/CloudStorage/OneDrive-Personal/SFides-DongBo. Bấm Mở thư mục đã chọn để xem lại thư mục, hoặc Chép đường dẫn để gửi cho người cùng cài.': 'Example path after choosing (the user name on your device will differ; a work or school account has a folder named like OneDrive - organization-name): Windows C:\\Users\\your-name\\OneDrive\\SFides-DongBo; Mac /Users/your-name/Library/CloudStorage/OneDrive-Personal/SFides-DongBo. Click Open selected folder to look at the folder again, or Copy path to send it to the other person setting up.',
  'Ví dụ đường dẫn sau khi chọn (tên người dùng trên máy bạn sẽ khác): Windows C:\\Users\\tên-của-bạn\\Dropbox\\SFides-DongBo; Mac /Users/tên-của-bạn/Dropbox/SFides-DongBo hoặc /Users/tên-của-bạn/Library/CloudStorage/Dropbox/SFides-DongBo tùy phiên bản Dropbox. Bấm Mở thư mục đã chọn để xem lại thư mục, hoặc Chép đường dẫn để gửi cho người cùng cài.': 'Example path after choosing (the user name on your device will differ): Windows C:\\Users\\your-name\\Dropbox\\SFides-DongBo; Mac /Users/your-name/Dropbox/SFides-DongBo or /Users/your-name/Library/CloudStorage/Dropbox/SFides-DongBo depending on your Dropbox version. Click Open selected folder to look at the folder again, or Copy path to send it to the other person setting up.',
  'BHG (chỉ xem)': 'Board (view only)',
  'Ban Hành Giáo (chỉ xem)': 'Parish board (view only)',
  'Đây là gói của máy giáo lý viên, không dùng để thiết lập máy mới. Hãy dùng gói do máy quản trị xuất.': 'This is a package from a catechist\u2019s computer and cannot set up a new computer. Use a package exported by the administrator\u2019s computer.',
  'Gói này không có tài khoản nào để đăng nhập. Hãy dùng gói do máy quản trị xuất (gói riêng cho giáo lý viên hoặc gói đầy đủ).': 'This package has no account to sign in with. Use a package exported by the administrator\u2019s computer (the one made for a catechist, or the full package).',
  'Máy này đã được cài đặt, không dùng được cách nhận dữ liệu lần đầu.': 'This computer is already set up, so first-time receiving cannot be used.',
  'Gói có dữ liệu không hợp lệ hoặc trùng khóa, không nhập được.': 'The package has invalid data or duplicate keys and cannot be imported.',
  'Máy này của giáo lý viên, hoặc là máy thứ hai của quản trị? Nhận dữ liệu từ máy quản trị thay vì tạo tài khoản mới.': 'Is this a catechist\u2019s computer, or a second administrator computer? Receive the data from the administrator\u2019s computer instead of creating a new account.',
  'Nhận dữ liệu từ máy quản trị…': 'Receive data from the administrator\u2019s computer\u2026',
  'Không nhận được dữ liệu.': 'Could not receive the data.',
  /* 8.9.3b.3b: nhận từ thư mục chung ở màn khởi tạo */
  'Tên đăng nhập của bạn (do quản trị cấp)': 'Your username (given by the administrator)',
  'Nhận từ thư mục chung…': 'Receive from the shared folder\u2026',
  'Đang tìm gói trong thư mục chung…': 'Looking for your package in the shared folder\u2026',
  'Hãy nhập tên đăng nhập của bạn (do quản trị cấp).': 'Enter your username (given by the administrator).',
  'Thư mục chung chưa có gói dành cho giáo lý viên. Hãy nhờ máy quản trị bấm "Đồng bộ ngay" rồi thử lại.': 'The shared folder has no package for catechists yet. Ask the administrator\u2019s computer to press "Sync now", then try again.',
  /* 8.9.3b.4b: hướng dẫn phần D, E viết lại */
  'Chuẩn bị: máy quản trị đã tạo tài khoản cho giáo lý viên, đã phân công lớp (phần C) và đã bấm Đồng bộ ngay để ghi gói riêng vào thư mục chung. Hãy hỏi quản trị tên đăng nhập và mật khẩu được cấp cho bạn.': 'Before you start: the administrator device has created your catechist account, assigned your classes (part C) and clicked Sync now to write your own package into the shared folder. Ask the administrator for the username and password given to you.',
  'Trên máy giáo lý viên, làm các bước cài và chia sẻ thư mục ở phần B, B2 hoặc B3 cho tới bước Kiểm tra, để thấy thư mục chung và các tệp .sfides trong đó; chưa cần chọn thư mục trong SFides.': 'On the catechist device, follow the install and sharing steps in part B, B2 or B3 up to the Check step, so you can see the shared folder and the .sfides files in it; you do not need to choose the folder in SFides yet.',
  'Cài SFides và mở lần đầu. Ở màn Chào mừng, đừng tạo tài khoản quản trị mới: gõ tên đăng nhập quản trị đã cấp vào ô Tên đăng nhập của bạn (do quản trị cấp), rồi bấm Nhận từ thư mục chung…': 'Install SFides and open it for the first time. On the Welcome screen do not create a new administrator account: type the username given by the administrator into the Your username (given by the administrator) box, then click Receive from the shared folder\u2026',
  'Chọn đúng thư mục chung (cùng thư mục máy quản trị đang dùng). App chỉ đọc gói đề tên bạn, nhập dữ liệu rồi báo Đã nhận dữ liệu cùng tài khoản đăng nhập; nếu báo không tìm thấy gói, kiểm tra lại tên đăng nhập hoặc nhờ quản trị bấm Đồng bộ ngay.': 'Choose the correct shared folder (the same one the administrator device uses). The app reads only the package addressed to you, imports the data and reports Data received with your sign-in account; if it says no package was found, check the username or ask the administrator to click Sync now.',
  'App tự sang màn đăng nhập: đăng nhập bằng tài khoản giáo lý viên (lần đầu app có thể yêu cầu đổi mật khẩu).': 'The app moves to the sign-in screen: sign in with the catechist account (the first time, the app may ask you to change the password).',
  'Từ đây máy này chỉ ghi các lớp được phân công và tự nhận gói riêng của mình mỗi 30 phút khi app đang mở. Giáo lý viên không có menu Đồng bộ nên không cần và không thể chỉnh lịch.': 'From now on this device writes only the assigned classes and receives its own package every 30 minutes while the app is open. Catechists do not have the Sync menu, so there is no need (and no way) to change the schedule.',
  'Nếu không dùng được thư mục chung: nhờ quản trị chép cho bạn tệp gói riêng (tên có chữ -cho- và mã của bạn) trong thư mục chung qua USB hoặc Zalo, rồi ở màn Chào mừng bấm Nhận dữ liệu từ máy quản trị… và chọn tệp đó. Cách này chỉ nhận dữ liệu một lần: máy sẽ không tự đồng bộ vì giáo lý viên không có menu Đồng bộ để chọn thư mục.': 'If the shared folder cannot be used: ask the administrator to copy your own package file (its name contains -cho- and your code) from the shared folder to you by USB or Zalo, then on the Welcome screen click Receive data from the administrator\u2019s computer\u2026 and choose that file. This receives the data only once: the device will not sync automatically because catechists have no Sync menu to choose a folder.',
  'Cài app và mở lần đầu. Ở màn Chào mừng, bấm Nhận dữ liệu từ máy quản trị… và chọn tệp gói đầy đủ (trên máy quản trị chính: menu Đồng bộ → Xuất toàn bộ, rồi gửi tệp qua USB hoặc Zalo).': 'Install the app and open it for the first time. On the Welcome screen click Receive data from the administrator\u2019s computer\u2026 and choose the full package file (on the main administrator device: Sync menu \u2192 Export everything, then send the file by USB or Zalo).',
  'Đăng nhập bằng tài khoản quản trị, vào menu Đồng bộ, bấm Chọn thư mục… và chọn cùng thư mục chung, rồi bấm Đồng bộ ngay.': 'Sign in with an administrator account, open the Sync menu, click Choose folder\u2026 and pick the same shared folder, then click Sync now.'
});
