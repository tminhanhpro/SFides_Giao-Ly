'use strict';
/* 7.5 — Sổ Hộ: hộp dùng hộp thoại chung, nhãn thật, lỗi dưới ô, chống bấm đôi, bảng chung. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const s = rd('src/renderer/js/so-ho.js'), css = rd('src/renderer/css/components.css');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
assert(/SfidesModal\.open\(/.test(s) && /box\.id = 'sohoModal'/.test(s) && /sf-modal--lg/.test(s) && /role','dialog'/.test(s) && /aria-modal/.test(s) && /aria-labelledby/.test(s), 'dùng SfidesModal, #sohoModal, role=dialog');
assert(!/fixed inset-0|bg-black\/50|text-\[1[0-9]px\]|parish-surface|parish-border|INP\b/.test(s.replace(/var BTN = [^\n]*\n/, '')), 'không còn class Tailwind cũ trong hộp (nút Sổ hộ ở thanh công cụ giữ kiểu cũ)');
assert(/sf-modal__header/.test(s) && /sf-modal__body" data-body/.test(s) && /sf-modal__footer/.test(s), 'đầu / thân [data-body] / chân hộp');
assert(/sf-table sf-table--striped sf-table--compact sf-table--sticky/.test(s) && /sf-state sf-state--compact/.test(s), 'bảng chung + trạng thái rỗng');
assert(/<label class="sf-label/.test(s) && /for="'\+id/.test(s) && /sf-label--req/.test(s) && /sf-field__error/.test(s) && /aria-invalid/.test(s), 'nhãn thật + lỗi dưới ô + aria-invalid');
assert(!/'Mã hộ \*'|'Chủ hộ \*'|'Giáo khu \*'|'Họ và tên \*'/.test(s), 'dấu * không còn dính trong chữ');
assert(/if\(busy \|\| box\._closed\) return/.test(s) && /setBusy\(/.test(s) && /aria-busy/.test(s) && /catch\(ex\)/.test(s) && /SEQ/.test(s), 'chống bấm đôi, aria-busy, bắt ngoại lệ, chống vẽ chồng');
for (const t of ['data-soho', 'data-open', 'data-edit', 'data-del', 'data-back', 'data-x', 'data-err', 'data-body']) assert(s.includes(t), 'giữ ' + t);
assert(/from\('household_members'\)\.update\(\{ status:'inactive' \}\)/.test(s) && /d\.status = 'active'/.test(s) && /d\.is_head = d\.relationship==='Chủ hộ'/.test(s), 'giữ cách ghi dữ liệu');
assert(/7\.5/.test(css) && /\.soho__wrap/.test(css) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(css.slice(css.indexOf('7.5 Sổ Hộ'))), 'CSS 7.5 chỉ dùng token');
for (const [k, v] of Object.entries({ 'Mã hộ': 'Household code', 'Vui lòng điền ô này.': 'Please fill in this field.', 'Chưa có hộ nào.': 'No households yet.', 'Hộ này chưa có thành viên.': 'This household has no members yet.', 'Không tải được dữ liệu.': 'Could not load the data.' })) assert.strictEqual(I.translate(k), v, k);
console.log('OK so-ho-hop');
