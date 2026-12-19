'use strict';
/* 4.5.4b — Đồng bộ qua thư mục chung + lỗi đọc gói/thư mục chung phải có bản Anh; đường dẫn thư mục là dữ liệu. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const js = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f);
const I = require(js('i18n.js'));
vm.runInNewContext(fs.readFileSync(js('i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
const doc = f => fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const mau = {
  'Đang đọc sfides-a.sfides (1/2)…': 'Reading sfides-a.sfides (1/2)…', 'Không đồng bộ được: x': 'Could not sync: x', 'Từ tệp a.sfides': 'From file a.sfides', 'Không nhập được: x': 'Could not import: x',
  'Xong. Đã nhận 2 gói, bỏ qua 1. Đã ghi gói của máy này.': 'Done. Received 2 package(s), skipped 1. This device’s package was written.',
  'Xong. Đã nhận 0 gói. Đã ghi gói của máy này. Lỗi: a.sfides: Tệp không phải gói đồng bộ SFides.': 'Done. Received 0 package(s). This device’s package was written. Error: a.sfides: The file is not an SFides sync package.',
  'Xong. Chưa thấy gói của máy khác trong thư mục. Đã ghi gói của máy này.': 'Done. No packages from other devices found in the folder yet. This device’s package was written.',
  'Chưa chọn thư mục chung.': 'No shared folder chosen.', "Error invoking remote method 'sfSyncDir:list': Error: Chưa chọn thư mục chung.": 'No shared folder chosen.',
  'Thư mục chung không còn tồn tại: /x': 'The shared folder no longer exists: /x', 'Tên tệp không hợp lệ.': 'Invalid file name.', 'Không phải thư mục.': 'That is not a folder.',
  'Tệp quá lớn.': 'The file is too large.', 'Chỉ được xóa tệp thử.': 'Only test files can be deleted.'
};
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);
const manh = t => Object.keys(mau).some(k => k.includes(t));
const sot = [];
const nguon = [['sync-folder-ui.js', doc(js('sync-folder-ui.js'))], ['syncdir.js', doc(path.join(__dirname, '..', 'src', 'main', 'syncdir.js'))]];
for (const [f, src] of nguon) for (const line of src.split('\n')) {
  if (/console\.|\.className|querySelector|NAME =/.test(line)) continue;
  for (const m of line.matchAll(/>([^<>'"`]*)<|>([^<>'"`]+)['`]|['`]([^<>'"`]*)<|'([^'<>]*)'|"([^"<>=]*)"/g)) {
    const t = (m.slice(1).find(Boolean) || '').trim().replace(/\s+/g, ' ');
    if (t && VI.test(t) && I.translate(t) === t && !/^[ ,.:;—'"()+-]+$/.test(t) && !manh(t)) sot.push(f + ': ' + t);
  }
}
assert.deepStrictEqual([...new Set(sot)], []);
assert.ok(/<b data-no-i18n>'\+esc\(d\)/.test(fs.readFileSync(js('sync-folder-ui.js'), 'utf8')), 'đường dẫn thư mục phải là data-no-i18n');
console.log('i18n-dongbo-thumuc: tất cả test đạt');
