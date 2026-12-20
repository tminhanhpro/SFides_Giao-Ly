/* 8.9.7.5 — hướng dẫn sử dụng (mục đồng bộ tự động, lịch, nhật ký, Drive ngắt): tên nút phải còn trong app, thông báo phải khớp mã, hai bản Việt / Anh cùng cấu trúc. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const vi = rd('docs/HUONG-DAN-SU-DUNG.md');
const js = f => rd('src/renderer/js/' + f);
const src = ['sync-folder-ui.js', 'sync-lich-ui.js', 'sync-nhat-ky-ui.js', 'sync-huong-dan-ui.js', 'sync-loi-thu-muc.js', 'setup-ui.js'].map(js).join('\n');
const strip = s => s.replace(/[^\p{L}\p{N}+ ]/gu, '').replace(/\s+/g, ' ').trim(), flat = strip(src);
const mucVi = vi.slice(vi.indexOf('### 8.1.'), vi.indexOf('## 9.'));
assert(mucVi.length > 1500, 'có mục 8.1');
/* mọi chữ in đậm là tên nút / mục / tiêu đề thông báo thật trong app */
const bold = [...new Set([...mucVi.matchAll(/\*\*([^*]+)\*\*/g)].map(m => m[1].replace(/[.:]+$/, '')))];
const BO_QUA = ['Xem lại thư mục đã chọn', 'Lịch tự đồng bộ', 'Nhật ký đồng bộ', 'Khi Drive bị ngắt hoặc thư mục không dùng được', 'Máy mới nhận dữ liệu lần đầu', 'Đồng bộ qua thư mục chung', 'không bị mất'];
for (const b of bold) if (!BO_QUA.includes(b)) assert(flat.includes(strip(b)), 'tên nút/mục trong hướng dẫn không còn trong app: ' + b);
/* các câu thông báo ở bảng khớp tiêu đề trong sync-loi-thu-muc.js */
const E = require('../src/renderer/js/sync-loi-thu-muc.js');
for (const k of ['offline', 'gone', 'denied', 'readonly', 'full', 'busy']) assert(mucVi.includes(E.INFO[k].title), 'bảng thiếu thông báo: ' + E.INFO[k].title);
assert(mucVi.includes('Chưa ghi được gói của máy này') && flat.includes(strip('Chưa ghi được gói của máy này')));
assert(mucVi.includes('50 mục') && /50/.test(js('sync-nhat-ky-ui.js')), 'số mục nhật ký khớp mã');
assert(vi.includes('Hướng dẫn thiết lập đồng bộ (từ A đến Z)') && src.includes('Hướng dẫn thiết lập đồng bộ (từ A đến Z)'));
/* bản English (nếu đã có mục 8.1) cùng cấu trúc: cùng số bảng / hàng / danh sách */
const en = rd('docs/HUONG-DAN-SU-DUNG.en.md');
if (en.includes('### 8.1.')) {
  const mucEn = en.slice(en.indexOf('### 8.1.'), en.indexOf('## 9.'));
  const dem = (t, re) => (t.match(re) || []).length;
  for (const re of [/^\d\. /gm, /^\|.*\|$/gm, /^\*\*/gm]) assert.strictEqual(dem(mucEn, re), dem(mucVi, re), 'bản Anh khác cấu trúc: ' + re);
  /* tên nút / mục in đậm ở bản Anh phải là chữ English thật trong từ điển của app */
  const tuDien = strip(rd('src/renderer/js/i18n-tu-dien.js').replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))));
  const boldEn = [...new Set([...mucEn.matchAll(/\*\*([^*]+)\*\*/g)].map(m => m[1].replace(/[.:]+$/, '')))];
  const BO_QUA_EN = ['Checking the chosen folder', 'Automatic sync schedule', 'Sync log', 'Setting up a new computer', 'When Drive is disconnected or the folder cannot be used', 'not lost', 'one shared folder'];
  for (const b of boldEn) if (!BO_QUA_EN.includes(b)) assert(tuDien.includes(strip(b)), 'tên nút trong bản Anh không khớp từ điển English: ' + b);
  assert(!/[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i.test(mucEn.replace(/Đồng bộ|đồng bộ/g, '')), 'bản Anh còn chữ Việt ngoài tên nút của app');
}
/* 8.9.10.4a — mục 8.1 trỏ đúng các phần B, B2, B3 và nhắc hai nút mới (nhãn có thật trong app); ví dụ đường dẫn khớp hướng dẫn trong app */
assert(/phần B \(Google Drive\), B2 \(OneDrive\) và B3 \(Dropbox\)/.test(mucVi), 'mục 8.1 (Việt) trỏ phần B, B2, B3');
assert(mucVi.includes('**Mở thư mục đã chọn**') && mucVi.includes('**Chép đường dẫn**') && src.includes('>Mở thư mục đã chọn<') && src.includes('>Chép đường dẫn<'), 'mục 8.1 (Việt) nhắc hai nút có thật');
const gd = require('fs').readFileSync(path.join(__dirname, '..', 'src/renderer/js/sync-huong-dan-ui.js'), 'utf8');
for (const ex of ['G:\\\\My Drive\\\\SFides-DongBo', 'OneDrive\\\\SFides-DongBo', 'Dropbox\\\\SFides-DongBo']) assert(gd.includes(ex) && mucVi.includes(ex.replace(/\\\\/g, '\\')), 'ví dụ đường dẫn khớp hướng dẫn trong app: ' + ex);
if (en.includes('### 8.1.')) {
  const mucEn2 = en.slice(en.indexOf('### 8.1.'), en.indexOf('## 9.'));
  assert(/part B \(Google Drive\), B2 \(OneDrive\) and B3 \(Dropbox\)/.test(mucEn2) && mucEn2.includes('**Open selected folder**') && mucEn2.includes('**Copy path**'), 'mục 8.1 (English) trỏ B, B2, B3 và nhắc hai nút');
}
console.log('docs-dong-bo: tất cả test đạt'); process.exit(0);
