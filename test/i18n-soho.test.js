'use strict';
/* 4.5.2 — Mọi chữ tiếng Việt ở Sổ Hộ phải có bản Anh; mã hộ/tên/giáo khu là dữ liệu có data-no-i18n. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const js = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f);
const I = require(js('i18n.js'));
vm.runInNewContext(fs.readFileSync(js('i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
const raw = fs.readFileSync(js('so-ho.js'), 'utf8');
/* bỏ phần suy hồ sơ (so sánh với giá trị dữ liệu "Con", "Chủ hộ"…) và chú thích */
const src = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/function fromMember[\s\S]*?\n  \}\n/, '');
const BO = [/^[ ,.:;—'"()+-]+$/, /^Hộ $/];
const sot = [];
for (const line of src.split('\n')) {
  if (/console\.|indexOf\(|\.className|querySelector|relationship===|relationship!==/.test(line)) continue;
  for (const m of line.matchAll(/>([^<>'"`]*)<|>([^<>'"`]+)['`]|['`]([^<>'"`]*)<|'([^'<>]*)'|"([^"<>=]*)"/g)) {
    const t = (m.slice(1).find(Boolean) || '').trim().replace(/\s+/g, ' ');
    if (t && VI.test(t) && I.translate(t) === t && !BO.some(r => r.test(t))) sot.push(t);
  }
}
/* giá trị chọn sẵn trong OPT và nhãn ô trong HO/TV cũng phải dịch được */
const khoa = [...raw.matchAll(/\['(\w+)','([^']+)'/g)].map(m => m[2]).concat(['Chủ hộ', 'Vợ/Chồng', 'Con', 'Cha', 'Mẹ', 'Khác', 'Nam', 'Nữ']);
khoa.forEach(t => { if (VI.test(t) && I.translate(t) === t) sot.push(t); });
assert.deepStrictEqual([...new Set(sot)], []);
const mau = { '(Con)': '(Child)', '(Chủ hộ)': '(Head of household)', '(Vợ/Chồng)': '(Spouse)', 'Hộ': 'Household', 'Thêm hộ': 'Add household', 'Sửa hộ': 'Edit household', 'Thêm thành viên': 'Add member', 'Sửa thành viên': 'Edit member', 'Mã hộ đã tồn tại.': 'This household code already exists.' };
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);
for (const k of ['head_name', 'household_code', 'full_name', 'zone']) assert.ok(new RegExp('data-no-i18n[^\\n]{0,120}' + k).test(raw), 'thiếu data-no-i18n cho ' + k);
console.log('i18n-soho: tất cả test đạt');
