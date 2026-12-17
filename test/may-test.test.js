/* "Kiểm tra máy" (mục C của bảng kiểm cuối): mã phải đọc được, có đủ 5 bài, có trong index.html, và nút mở nằm trên thanh người dùng. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const r = path.join(__dirname, '../src/renderer'), rd = f => fs.readFileSync(path.join(r, f), 'utf8');
const code = rd('js/may-test.js');
new Function(code); /* không lỗi cú pháp */
for (const k of ['Camera thật', 'Thư mục chung', 'In giấy A4', 'Kéo-thả thẻ việc', 'Lưu PDF giấy chứng nhận', 'gxCertSavePdf', 'openPrintView', 'getUserMedia', 'sfSyncDir', 'Sao chép báo cáo', 'draggable'])
  assert(code.includes(k), 'may-test.js thiếu: ' + k);
assert(/js\/may-test\.js/.test(rd('index.html')), 'index.html phải nạp may-test.js (chạy: npm run build)');
assert(rd('js/login-ui.js').includes('SfidesDeviceTest.open'), 'thanh trên cùng phải có nút Kiểm tra máy');
assert(/img\/logo\.png/.test(rd('js/login-ui.js')) && /img\/logo-chu\.png/.test(rd('js/setup-ui.js') + rd('js/login-ui.js')), 'đăng nhập/thiết lập phải hiện logo');
for (const f of ['img/logo.png', 'img/logo-chu.png']) assert(fs.readFileSync(path.join(r, f)).slice(1, 4).toString() === 'PNG', f + ' phải là PNG');
const pre = fs.readFileSync(path.join(__dirname, '../src/main/preload.js'), 'utf8'), main = fs.readFileSync(path.join(__dirname, '../src/main/main.js'), 'utf8');
assert(/remove: name => ipcRenderer\.invoke\('syncdir:remove'/.test(pre) && /'write', 'remove'\]/.test(main), 'preload + main phải có syncdir:remove');
assert(rd('js/sync-folder-ui.js').includes("'kiem-tra-may-'"), 'đồng bộ thật phải bỏ qua tệp thử');
console.log('may-test: tất cả test đạt');
