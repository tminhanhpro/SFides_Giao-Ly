/* 8.3 — hướng dẫn mở app lần đầu phải có đủ các bước then chốt (đừng vô tình xóa mất khi sửa tài liệu). */
const assert = require('assert'), fs = require('fs'), path = require('path');
const d = fs.readFileSync(path.join(__dirname, '../docs/HUONG-DAN-MO-APP-LAN-DAU.md'), 'utf8');
for (const k of ['Thông tin thêm', 'Vẫn chạy', 'Bỏ chặn', 'Vẫn mở', 'Quyền riêng tư & Bảo mật', 'xattr -dr com.apple.quarantine /Applications/SFides.app', 'arm64', 'x64', 'Camera', '99 USD', '%APPDATA%\\SFides', 'Application Support/SFides', 'Sao lưu ngay'])
  assert(d.includes(k), 'hướng dẫn thiếu: ' + k);
const names = require('../package.json').build;
assert(/Install/.test(names.nsis.artifactName) && /Portable/.test(names.portable.artifactName) && /arm64|\$\{arch\}/.test(names.dmg.artifactName), 'tên tệp trong hướng dẫn phải khớp cấu hình đóng gói');
assert(fs.readFileSync(path.join(__dirname, '../README.md'), 'utf8').includes('HUONG-DAN-MO-APP-LAN-DAU.md'), 'README phải trỏ tới hướng dẫn');
console.log('docs: tất cả test đạt');

/* 9.1 — hướng dẫn sử dụng + sao lưu/khôi phục: ảnh phải có thật, tên nút/menu phải khớp mã, số liệu khớp store.js. */
const docs = path.join(__dirname, '../docs'), rd = f => fs.readFileSync(path.join(docs, f), 'utf8');
const use = rd('HUONG-DAN-SU-DUNG.md'), bak = rd('HUONG-DAN-SAO-LUU-KHOI-PHUC.md');
for (const [name, text] of [['sử dụng', use], ['sao lưu', bak]])
  for (const m of text.matchAll(/!\[[^\]]*\]\((anh\/[^)]+)\)/g))
    assert(fs.existsSync(path.join(docs, m[1])), 'hướng dẫn ' + name + ' trỏ tới ảnh không có: ' + m[1]);
assert((use.match(/!\[/g) || []).length >= 10, 'hướng dẫn sử dụng cần có ảnh minh họa');
const viImgs = fs.readdirSync(path.join(docs, 'anh'), { withFileTypes: true }).filter(e => e.isFile()).map(e => e.name);
for (const f of viImgs) assert(use.includes('anh/' + f), 'ảnh chưa được dùng trong hướng dẫn: ' + f);
/* 8.7.3 — bộ ảnh tiếng Anh docs/anh/en/ phải có đúng cùng tên tệp với bộ tiếng Việt (hướng dẫn .en.md dùng anh/en/<tên>) */
const enImgs = fs.readdirSync(path.join(docs, 'anh', 'en')).sort();
assert.deepStrictEqual(enImgs, viImgs.slice().sort(), 'bộ ảnh tiếng Anh phải cùng tên tệp với bộ tiếng Việt');
const src = [path.join(__dirname, '../src/main/main.js'), path.join(__dirname, '../src/main/menu.js'), ...['login-ui.js', 'accounts-ui.js', 'sync-ui.js', 'sync-import-ui.js', 'sync-folder-ui.js', 'recovery-ui.js', 'hocvien-excel.js', 'dang-ky-nhap.js'].map(f => path.join(__dirname, '../src/renderer/js', f)),
  path.join(__dirname, '../src/renderer/views/giaoly.html'), ...fs.readdirSync(path.join(__dirname, '../src/renderer/js/giaoly')).filter(f => f.endsWith('.js')).map(f => path.join(__dirname, '../src/renderer/js/giaoly', f))]
  .map(f => fs.readFileSync(f, 'utf8')).join('\n');
const strip = s => s.replace(/[^\p{L}\p{N}+ ]/gu, '').replace(/\s+/g, ' ').trim();
const flat = strip(src);
for (const label of ['Sao lưu ngay', 'Mở thư mục sao lưu', 'Mở thư mục dữ liệu', 'Tải file khóa', 'Mất mật khẩu quản trị?', 'Khóa khôi phục', 'Phân Công GLV', 'Tạo Lớp Mới', 'Thêm Học Viên', 'Nhập Excel', 'Tải file mẫu', 'Lên Lớp Tự Động', 'Điểm Danh Hôm Nay', 'Quét QR Điểm Danh', 'Khóa Sổ', 'In Phiếu Liên Lạc', 'Tạo Đề Thi Tự Động', 'In Lịch Học A4', 'Nhập Đơn', 'Xuất toàn bộ', 'Xuất phần đã đổi', 'Nhập gói', 'Đồng bộ ngay', 'Đặt lại MK', 'Thêm tài khoản'])
  assert(flat.includes(strip(label)), 'tên nút/menu trong hướng dẫn không còn trong app: ' + label);
const KEEP = require('../src/main/store').KEEP;
assert(new RegExp('\\*\\*' + KEEP + ' bản gần nhất\\*\\*').test(bak), 'hướng dẫn sao lưu phải ghi đúng số bản giữ lại (' + KEEP + ')');
for (const k of ['%APPDATA%\\SFides', 'Application Support/SFides', 'data.json', 'backups', 'files', 'sfides-NĂM-THÁNG-NGÀY.json', 'thu-cong-', 'data.hong-', 'Tệp → Sao lưu ngay', 'không gồm ảnh', 'đổi tên thành `data.json`', 'Khóa khôi phục khẩn cấp'])
  assert(bak.includes(k), 'hướng dẫn sao lưu thiếu: ' + k);
assert(/sfides-NĂM-THÁNG-NGÀY|sfides-\d{4}/.test(bak) && /DAILY|sfides-/.test(fs.readFileSync(path.join(__dirname, '../src/main/store.js'), 'utf8')), 'tên tệp sao lưu phải khớp store.js');
const readme = fs.readFileSync(path.join(__dirname, '../README.md'), 'utf8');
for (const f of ['HUONG-DAN-SU-DUNG.md', 'HUONG-DAN-SAO-LUU-KHOI-PHUC.md']) assert(readme.includes(f), 'README phải trỏ tới ' + f);
console.log('docs 9.1: tất cả test đạt');

/* 9.2 — hướng dẫn cập nhật: khớp tên tệp cài và menu thật. */
const upd = rd('HUONG-DAN-CAP-NHAT.md'), pk = require('../package.json').build;
for (const k of ['Tệp → Sao lưu ngay', 'Giới thiệu SFides', 'SFides-Install-', 'SFides-Portable-', 'arm64', 'x64', 'Applications', 'Thay thế', '%APPDATA%\\SFides', 'Application Support/SFides', 'HUONG-DAN-SAO-LUU-KHOI-PHUC.md', 'HUONG-DAN-MO-APP-LAN-DAU.md', 'sfides-windows', 'sfides-macos'])
  assert(upd.includes(k), 'hướng dẫn cập nhật thiếu: ' + k);
assert(pk.nsis.artifactName.startsWith('SFides-Install-') && pk.portable.artifactName.startsWith('SFides-Portable-'), 'tên tệp cài phải khớp hướng dẫn cập nhật');
assert(pk.nsis.deleteAppDataOnUninstall === false, 'gỡ cài đặt không được xóa dữ liệu (hướng dẫn cập nhật dựa vào điều này)');
assert(readme.includes('HUONG-DAN-CAP-NHAT.md'), 'README phải trỏ tới HUONG-DAN-CAP-NHAT.md');
console.log('docs 9.2: tất cả test đạt');

/* 9.3 — bảng kiểm cuối: không còn dòng lỗi, có đủ các khu vực và mục việc phải thử tay. */
const bk = rd('BANG-KIEM-CUOI.md');
assert(!/❌|⚠️/.test(bk), 'bảng kiểm cuối còn dòng lỗi/chưa chạy');
for (const k of ['5.1', '5.2', '5.3', '5.4', 'Đồng bộ thủ công', 'B. Danh sách nút đã bấm thử', 'C. Chưa kiểm được', 'Windows (6.5)', 'macOS (8.4)', 'Camera thật'])
  assert(bk.includes(k), 'bảng kiểm cuối thiếu: ' + k);
assert(/\*\*(\d+) \/ \1\*\*/.test(bk), 'bảng kiểm cuối: số bước đạt phải bằng tổng số bước');
assert(readme.includes('BANG-KIEM-CUOI.md'), 'README phải trỏ tới BANG-KIEM-CUOI.md');
console.log('docs 9.3: tất cả test đạt');

/* 8.7.5 — hướng dẫn tiếng Anh: ảnh có thật, dùng đủ bộ anh/en/, nhãn tiếng Anh khớp từ điển của app, trỏ qua lại với bản Việt */
const en = rd('HUONG-DAN-SU-DUNG.en.md');
for (const m of en.matchAll(/!\[[^\]]*\]\((anh\/[^)]+)\)/g)) assert(fs.existsSync(path.join(docs, m[1])), 'hướng dẫn tiếng Anh trỏ tới ảnh không có: ' + m[1]);
for (const f of enImgs) assert(en.includes('anh/en/' + f), 'ảnh tiếng Anh chưa được dùng trong hướng dẫn .en.md: ' + f);
assert(!/\]\(anh\/(?!en\/)/.test(en), 'hướng dẫn tiếng Anh chỉ được dùng ảnh trong anh/en/');
const dict = fs.readFileSync(path.join(__dirname, '../src/renderer/js/i18n-tu-dien.js'), 'utf8');
for (const label of ['Download key file', 'Lost the administrator password?', 'Export everything', 'Export changes only', 'Import package…', 'Sync now', 'Sync through a shared folder', 'Add account', 'Reset password', 'Recovery key', 'New activity', 'Details →', 'New class', 'Assign catechists', 'Edit class', 'Delete class', 'Generate exam', 'Print report cards', 'Scan attendance QR', 'Import Excel', 'Download template', 'Household register', 'Skip to main content', 'Change password', 'Sign out', 'Head of Catechesis', 'Catechist', 'Administrator', 'Copy report', 'Delete test files'])
  assert(dict.includes("'" + label + "'") || dict.includes(label), 'nhãn tiếng Anh không còn trong từ điển app: ' + label);
assert(en.includes('HUONG-DAN-SU-DUNG.md') && use.includes('HUONG-DAN-SU-DUNG.en.md'), 'hai bản hướng dẫn phải trỏ tới nhau');
console.log('docs 8.7.5: tất cả test đạt');
