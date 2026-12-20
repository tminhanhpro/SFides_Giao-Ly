/* 8.9.7.3 — Hướng dẫn thiết lập đồng bộ từ A đến Z trong khung Đồng bộ: đủ các phần A–G, mọi câu có bản English, nhãn nút nhắc đúng chữ trên giao diện, nối dây, CSS token. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const win = { SfidesSyncUI: {} }; vm.runInNewContext(rd('src/renderer/js/sync-huong-dan-ui.js'), { window: win });
const U = win.SfidesSyncUI, P = U.GUIDE_PARTS;
assert(typeof U.guideSection === 'function' && typeof U.guideHtml === 'function');
assert.strictEqual(P.map(p => p[0][0]).join(''), 'ABBBCDEFG', 'đủ các phần A, B, B2, B3, C–G');
assert(P.every(p => p[1].length >= 2), 'mỗi phần có ít nhất 2 bước');
const all = P.flatMap(p => [p[0]].concat(p[1])), h = U.guideHtml();
assert.strictEqual((h.match(/<li>/g) || []).length, P.reduce((a, p) => a + p[1].length, 0)); assert.strictEqual((h.match(/<ol /g) || []).length, 9);
/* nội dung then chốt: các bước bắt buộc phải có */
const txt = all.join('\n');
for (const k of ['Google Drive', 'chia sẻ', 'Chọn thư mục…', 'Đồng bộ ngay', 'Lưu lịch', 'Xuất toàn bộ', 'Nhận từ thư mục chung…', 'Nhận dữ liệu từ máy quản trị…', 'Tên đăng nhập của bạn (do quản trị cấp)', 'Phân công GLV', 'Nhật ký đồng bộ', 'Chạy thử ngay', 'xung đột'])
  assert(txt.includes(k), 'hướng dẫn nhắc: ' + k);
/* các nhãn nút được nhắc phải có thật trong mã giao diện */
const ui = ['sync-ui.js', 'sync-import-ui.js', 'sync-folder-ui.js', 'sync-lich-ui.js', 'sync-nhat-ky-ui.js', 'accounts-ui.js', 'setup-ui.js'].map(f => rd('src/renderer/js/' + f)).join('\n');
for (const k of ['Chọn thư mục…', 'Đồng bộ ngay', 'Lưu lịch', 'Xuất toàn bộ', 'Nhận từ thư mục chung…', 'Nhận dữ liệu từ máy quản trị…', 'Tên đăng nhập của bạn (do quản trị cấp)', 'Chạy thử ngay', 'Nhật ký đồng bộ']) assert(ui.includes(k), 'nhãn có trong giao diện: ' + k);
/* English: mọi câu và tiêu đề đều dịch, và câu English nhắc đúng nhãn English của giao diện */
const miss = all.concat(['Hướng dẫn thiết lập đồng bộ (từ A đến Z)', 'Xem hướng dẫn', 'Ẩn hướng dẫn']).filter(t => I.translate(t) === t);
assert.strictEqual(miss.length, 0, 'thiếu bản English: ' + miss.join(' | '));
const en = all.map(t => I.translate(t)).join('\n');
for (const vi of ['Chọn thư mục…', 'Đồng bộ ngay', 'Lưu lịch', 'Xuất toàn bộ', 'Nhận từ thư mục chung…', 'Nhận dữ liệu từ máy quản trị…', 'Tên đăng nhập của bạn (do quản trị cấp)', 'Chạy thử ngay', 'Lịch tự đồng bộ', 'Nhật ký đồng bộ', 'Đồng bộ qua thư mục chung', 'Lần chạy gần nhất', 'Phân công GLV'])
  if (txt.includes(vi)) assert(en.includes(I.translate(vi)), 'bản English phải dùng đúng nhãn "' + I.translate(vi) + '" cho "' + vi + '"');
/* 8.9.10.1 — phần B: các bước cụ thể cho Google Drive, đúng thứ tự, đủ Windows + Mac, đủ nhãn Drive ở cả hai ngôn ngữ */
const B = P[1], bTxt = B[1].join('\n'), bEn = B[1].map(t => I.translate(t)).join('\n');
assert(/Google Drive/.test(B[0]) && /Google Drive/.test(I.translate(B[0])), 'tiêu đề phần B nêu Google Drive (Việt + English)');
const ord = ['Drive for desktop', 'Thư mục mới', 'Chia sẻ', 'Thêm lối tắt', 'Mirror files', 'Offline access', 'Đồng bộ ngay', 'Kiểm tra:', 'Chọn thư mục…'].map(k => { const i = B[1].findIndex(t => t.includes(k)); assert(i >= 0, 'phần B nhắc: ' + k); return i; });
assert(ord.every((v, i) => i === 0 || v >= ord[i - 1]), 'các bước phần B đúng thứ tự: cài → tạo thư mục → chia sẻ → lối tắt → chế độ tải → kiểm tra → chọn thư mục');
for (const k of ['File Explorer', 'Finder', 'Windows', 'Mac', 'Stream files', 'Available offline', 'Editor', 'Shared with me']) assert(bTxt.includes(k), 'phần B (Việt) nhắc ' + k);
for (const k of ['Mirror files', 'Stream files', 'Offline access', 'Available offline', 'Add shortcut', 'Shared with me', 'Editor', 'Choose folder…', 'Sync now', 'OneDrive']) assert(bEn.includes(k), 'phần B (English) nhắc ' + k);
assert(!/[à-ỹ]/i.test(bEn.replace(/SFides-DongBo/g, '')), 'bản English phần B không còn chữ Việt');
assert(B[1].every(t => !/[<>]/.test(t)) && B[1].every(t => t.length < 420), 'mỗi bước là một câu thuần văn bản, không quá dài');
/* 8.9.10.2a — phần B2: OneDrive, đúng thứ tự, đủ Windows + Mac, đủ nhãn OneDrive ở cả hai ngôn ngữ */
const B2 = P[2], b2Txt = B2[1].join('\n'), b2En = B2[1].map(t => I.translate(t)).join('\n');
assert(/^B2\./.test(B2[0]) && /OneDrive/.test(B2[0]) && /OneDrive/.test(I.translate(B2[0])), 'tiêu đề B2 nêu OneDrive (Việt + English)');
const ord2 = ['onedrive.com, chọn Tải xuống', 'đăng nhập bằng tài khoản Microsoft', 'Thêm mới', 'Chia sẻ', 'Thêm lối tắt', 'lối tắt internet', 'Luôn giữ trên thiết bị này', 'Để OneDrive luôn chạy', 'Kiểm tra:', 'Chọn thư mục…', 'Chỉ chia sẻ'].map(k => { const i = B2[1].findIndex(t => t.includes(k)); assert(i >= 0, 'phần B2 nhắc: ' + k); return i; });
assert(ord2.every((v, i) => i === 0 || v >= ord2[i - 1]), 'các bước B2 đúng thứ tự: cài → đăng nhập → tạo → chia sẻ → lối tắt → giữ trên máy → kiểm tra → chọn thư mục');
for (const k of ['File Explorer', 'Finder', 'Windows', 'Mac', 'Always keep on this device', 'Can edit', 'Add shortcut to My files', 'Shared', 'Add new', 'Folder']) assert(b2Txt.includes(k), 'phần B2 (Việt) nhắc ' + k);
for (const k of ['Always keep on this device', 'Add shortcut to My files', 'Can edit', 'Add new', 'Share', 'Send', 'Choose folder…', 'Sync now', 'online-only', 'File Explorer', 'Finder']) assert(b2En.includes(k), 'phần B2 (English) nhắc ' + k);
assert(!/[à-ỹ]/i.test(b2En.replace(/SFides-DongBo/g, '')), 'bản English phần B2 không còn chữ Việt');
assert(B2[1].every(t => !/[<>]/.test(t)) && B2[1].every(t => t.length < 420), 'mỗi bước B2 là một câu thuần văn bản, không quá dài');
assert(!/sẽ được bổ sung/.test(bTxt), 'phần B không còn câu ghi chú tạm');
assert(/phần B2/.test(bTxt) && /phần B3/.test(bTxt) && /part B2/.test(bEn) && /part B3/.test(bEn), 'phần B trỏ sang B2 và B3 (Việt + English)');
/* 8.9.10.2b — phần B3: Dropbox, đúng thứ tự, đủ Windows + Mac, đủ nhãn Dropbox ở cả hai ngôn ngữ */
const B3 = P[3], b3Txt = B3[1].join('\n'), b3En = B3[1].map(t => I.translate(t)).join('\n');
assert(/^B3\./.test(B3[0]) && /Dropbox/.test(B3[0]) && /Dropbox/.test(I.translate(B3[0])), 'tiêu đề B3 nêu Dropbox (Việt + English)');
const ord3 = ['dropbox.com/install', 'đăng nhập bằng tài khoản Dropbox', 'Tạo (Create)', 'Chia sẻ', 'Tham gia thư mục', 'tự đồng bộ giữa mọi thành viên', 'Online-only', 'Để Dropbox luôn chạy', 'Kiểm tra:', 'Chọn thư mục…', 'Chỉ chia sẻ'].map(k => { const i = B3[1].findIndex(t => t.includes(k)); assert(i >= 0, 'phần B3 nhắc: ' + k); return i; });
assert(ord3.every((v, i) => i === 0 || v >= ord3[i - 1]), 'các bước B3 đúng thứ tự: cài → đăng nhập → tạo → chia sẻ → tham gia → chờ thư mục → giữ trên máy → kiểm tra → chọn thư mục');
for (const k of ['File Explorer', 'Finder', 'Windows', 'Mac', 'Can edit', 'Join folder', 'Selective Sync', 'Smart Sync', 'Local', 'Create', 'Folder']) assert(b3Txt.includes(k), 'phần B3 (Việt) nhắc ' + k);
for (const k of ['Can edit', 'Join folder', 'Selective Sync', 'Smart Sync', 'Online-only', 'Choose folder…', 'Sync now', 'File Explorer', 'Finder', 'Notifications']) assert(b3En.includes(k), 'phần B3 (English) nhắc ' + k);
assert(!/[à-ỹ]/i.test(b3En.replace(/SFides-DongBo/g, '')), 'bản English phần B3 không còn chữ Việt');
assert(B3[1].every(t => !/[<>]/.test(t)) && B3[1].every(t => t.length < 420), 'mỗi bước B3 là một câu thuần văn bản, không quá dài');
/* 8.9.10.3c — mỗi phần B, B2, B3 có một bước ví dụ đường dẫn (Windows + Mac) ngay sau bước chọn thư mục, nhắc đúng nhãn hai nút mới */
const btnUi = rd('src/renderer/js/sync-folder-ui.js');
for (const [part, svc, win, mac] of [[P[1], 'GoogleDrive', /G:\\My Drive\\SFides-DongBo/, /\/Library\/CloudStorage\/GoogleDrive-.*\/My Drive\/SFides-DongBo/], [P[2], 'OneDrive', /C:\\Users\\[^\\]+\\OneDrive\\SFides-DongBo/, /\/Library\/CloudStorage\/OneDrive-Personal\/SFides-DongBo/], [P[3], 'Dropbox', /C:\\Users\\[^\\]+\\Dropbox\\SFides-DongBo/, /\/Users\/[^/]+\/Dropbox\/SFides-DongBo/]]) {
  const steps = part[1], ci = steps.findIndex(t => t.startsWith('Khi chọn thư mục trong SFides')), ei = steps.findIndex(t => t.startsWith('Ví dụ đường dẫn'));
  assert(ci >= 0 && ei === ci + 1, svc + ': bước ví dụ nằm ngay sau bước chọn thư mục');
  const t = steps[ei], en = I.translate(t);
  assert(win.test(t) && mac.test(t) && /Windows/.test(t) && /Mac/.test(t), svc + ': ví dụ có đủ Windows và Mac');
  assert(t.includes('Mở thư mục đã chọn') && t.includes('Chép đường dẫn') && btnUi.includes('>Mở thư mục đã chọn<') && btnUi.includes('>Chép đường dẫn<'), svc + ': nhắc đúng nhãn hai nút có thật trên giao diện');
  assert(en !== t && en.includes('Open selected folder') && en.includes('Copy path') && win.test(en) && /Windows/.test(en) && /Mac/.test(en), svc + ': bản English dùng đúng nhãn nút và giữ đường dẫn');
  assert(!/[à-ỹ]/i.test(en.replace(/SFides-DongBo/g, '')), svc + ': bản English không còn chữ Việt');
  assert(!/[<>]/.test(t) && t.length < 420, svc + ': câu thuần văn bản, không quá dài');
}
/* 8.9.3b.4b — phần D, E viết lại: không còn bước "tài khoản quản trị tạm"; D nhận từ thư mục chung ở màn khởi tạo, có cách dự phòng bằng tệp */
const D = P[5], E = P[6], dTxt = D[1].join('\n'), eTxt = E[1].join('\n'), dEn = D[1].map(t => I.translate(t)).join('\n'), eEn = E[1].map(t => I.translate(t)).join('\n');
assert(/^D\./.test(D[0]) && /^E\./.test(E[0]));
assert(!/tạm/.test(txt) && !/temporary/i.test(all.map(t => I.translate(t)).join('\n')), 'không còn nhắc tài khoản tạm (Việt + English)');
const ordD = ['Chuẩn bị:', 'phần B, B2 hoặc B3', 'Cài SFides và mở lần đầu', 'Chọn đúng thư mục chung', 'App tự sang màn đăng nhập', 'mỗi 30 phút', 'Nếu không dùng được thư mục chung'].map(k => { const i = D[1].findIndex(t => t.includes(k)); assert(i >= 0, 'phần D nhắc: ' + k); return i; });
assert(ordD.every((v, i) => i === 0 || v > ordD[i - 1]), 'các bước phần D đúng thứ tự: chuẩn bị → thư mục chung → nhận → chọn thư mục → đăng nhập → lịch → cách dự phòng');
for (const k of ['Nhận từ thư mục chung…', 'Tên đăng nhập của bạn (do quản trị cấp)', 'Nhận dữ liệu từ máy quản trị…', 'Đã nhận dữ liệu', '-cho-', 'USB', 'Zalo']) assert(dTxt.includes(k), 'phần D (Việt) nhắc ' + k);
for (const k of ['Receive from the shared folder…', 'Your username (given by the administrator)', 'Receive data from the administrator’s computer…', 'Data received', '-cho-', 'USB', 'Zalo', 'Welcome screen']) assert(dEn.includes(k), 'phần D (English) nhắc ' + k);
for (const k of ['Nhận dữ liệu từ máy quản trị…', 'Xuất toàn bộ', 'Chọn thư mục…', 'Đồng bộ ngay']) assert(eTxt.includes(k), 'phần E (Việt) nhắc ' + k);
for (const k of ['Receive data from the administrator’s computer…', 'Export everything', 'Choose folder…', 'Sync now']) assert(eEn.includes(k), 'phần E (English) nhắc ' + k);
assert(E[1].findIndex(t => t.includes('Nhận dữ liệu từ máy quản trị…')) < E[1].findIndex(t => t.includes('Chọn thư mục…')), 'E: nhận gói đầy đủ trước, chọn thư mục sau');
assert(!/[à-ỹ]/i.test(dEn.replace(/SFides/g, '') + eEn), 'bản English phần D, E không còn chữ Việt');
assert(D[1].concat(E[1]).every(t => !/[<>]/.test(t) && t.length < 460), 'mỗi bước D, E là một câu thuần văn bản, không quá dài');
/* lịch 30 phút nói trong phần D phải đúng với mã */
assert(/30/.test(dTxt) && require('../src/renderer/js/setup-nhan.js').DEFAULT_SCHEDULE.every === 30, 'phần D nói 30 phút = lịch mặc định của máy GLV');
/* nối dây */
const fol = rd('src/renderer/js/sync-folder-ui.js'), idx = rd('tools/build-index.js'), css = rd('src/renderer/css/components.css');
assert(/guideSection\(gd\)/.test(fol) && fol.indexOf('guideSection(gd)') < fol.indexOf("host.querySelector('.sync__dir')"), 'hướng dẫn nằm đầu khung');
const pos = n => idx.indexOf("'js/" + n + ".js'"); assert(pos('sync-folder-ui') < pos('sync-huong-dan-ui') && pos('sync-huong-dan-ui') < pos('app'), 'thứ tự script');
assert(rd('src/renderer/index.html').includes('js/sync-huong-dan-ui.js'), 'index.html đã dựng lại');
const src = rd('src/renderer/js/sync-huong-dan-ui.js'); assert(/aria-expanded/.test(src) && /aria-controls="sfGuideBody"/.test(src) && /aria-labelledby/.test(src));
const c = css.slice(css.indexOf('8.9.7.3')); assert(/\.sync__guide/.test(c) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(c), 'CSS chỉ dùng token');
assert(rd('package.json').includes('node test/sync-huong-dan-ui.test.js'), 'có trong npm test');
console.log('sync-huong-dan-ui OK');
