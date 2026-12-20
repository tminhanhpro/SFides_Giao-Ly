'use strict';
/* 4.5.4a — Mọi chữ tiếng Việt ở Đồng bộ thủ công (xuất, nhập gói, xem trước, xung đột) phải có bản Anh. Đồng bộ thư mục chung: bước 4.5.4b. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const js = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f);
const I = require(js('i18n.js'));
vm.runInNewContext(fs.readFileSync(js('i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
const doc = f => fs.readFileSync(js(f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const mau = { 'Đã tự xử lý theo quy tắc (2)': 'Resolved automatically by rule (2)', 'Xung đột (2) — cả hai máy cùng sửa, hãy chọn': 'Conflicts (2) — both devices edited this, please choose', 'Máy này (2026-12-18 10:00)': 'This device (2026-12-18 10:00)',
  '…và 3 cột khác': '…and 3 more columns', 'Có 2 bản ghi không hợp lệ trong gói — đã bỏ qua.': '2 invalid records in the package were skipped.',
  'Đã nhập: thêm 1, cập nhật 2, xóa 0, giữ bản máy này 1, tệp 3. Ứng dụng sẽ tải lại.': 'Imported: 1 added, 2 updated, 0 deleted, 1 kept from this device, 3 files. The app will reload.',
  'Đã tạo gói: 12 bản ghi, 0 tệp.': 'Package created: 12 records, 0 files.', 'Từ tệp a.sfides': 'From file a.sfides', 'Không xuất được: x': 'Could not export: x', 'Không nhập được: x': 'Could not import: x', 'Không sao lưu được trước khi nhập: x': 'Could not back up before importing: x', '(3) sẽ được chép vào máy.': '(3) will be copied to this device.' };
/* mảnh ghép của câu dài: chấp nhận khi nằm trong một câu mẫu đã dịch đủ */
const manh = t => Object.keys(mau).some(k => k.includes(t));
const BO = [/^[ ,.:;—'"()+-]+$/, /^Đã tự xử lý theo quy tắc \($/, /^\.? ?Gói tạo lúc $/, /^Gói tạo lúc $/, /^Xung đột \($/, /^\) — cả hai máy cùng sửa, hãy chọn$/, /^\) sẽ được chép vào máy\.$/, /^Máy này \($/, /^Trong gói \($/, /^…và $/, /^ cột khác$/, /^Có $/, /^ bản ghi không hợp lệ trong gói — đã bỏ qua\.$/,
  /^Đã nhập: thêm $/, /^, cập nhật $/, /^, xóa $/, /^, giữ bản máy này $/, /^, tệp $/, /^\. ?Ứng dụng sẽ tải lại\.$/, /^ Ứng dụng sẽ tải lại\.$/, /^Không nhập được: $/, /^Không sao lưu được trước khi nhập: $/, /^Đã tạo gói: $/, /^ bản ghi, $/, /^ tệp\.$/, /^Không xuất được: $/, /^Từ tệp $/, /^Từ tệp$/];
const sot = [];
for (const f of ['sync-ui.js', 'sync-import-ui.js']) for (const line of doc(f).split('\n')) {
  if (/console\.|\.className|querySelector|NAMES =/.test(line)) continue;
  for (const m of line.matchAll(/>([^<>'"`]*)<|>([^<>'"`]+)['`]|['`]([^<>'"`]*)<|'([^'<>]*)'|"([^"<>=]*)"/g)) {
    const t = (m.slice(1).find(Boolean) || '').trim().replace(/\s+/g, ' ');
    if (t && VI.test(t) && I.translate(t) === t && !BO.some(r => r.test(t)) && !manh(t)) sot.push(f + ': ' + t);
  }
}
assert.deepStrictEqual([...new Set(sot)], []);
/* tên bảng trong NAMES */
const names = [...doc('sync-import-ui.js').match(/var NAMES = \{([^}]*)\}/)[1].matchAll(/:'([^']+)'/g)].map(m => m[1]);
names.forEach(n => assert.notStrictEqual(I.translate(n), n, n));
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);
const ui = fs.readFileSync(js('sync-import-ui.js'), 'utf8');
assert.ok(/data-no-i18n>'\s*\+\s*esc\(c\.label/.test(ui) && /data-no-i18n>' \+ items\.slice/.test(ui));
console.log('i18n-dongbo: tất cả test đạt');
