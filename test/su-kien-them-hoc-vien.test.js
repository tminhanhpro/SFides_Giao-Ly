'use strict';
/* 7.3d2 — Sự Kiện › hộp Thêm Học Viên: .sf-modal qua SfidesModal; giữ id/class/data-*, logic chèn dữ liệu; chống bấm đôi; lỗi dưới ô. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css'), dic = rd('src/renderer/js/i18n-tu-dien.js');
const m = sk.slice(sk.indexOf('var AM_SEQ'), sk.indexOf('function debounce('));
for (const id of ['skAddMemberModal', 'skAmSearch', 'skAmResults', 'skAmManualToggle', 'skAmManualForm', 'skAmManualName', 'skAmManualSaint', 'skAmManualDob'])
  assert(m.includes('id="' + id + '"') || m.includes("'" + id + "'"), 'giữ id #' + id);
for (const k of ['skAmRow', 'skAmPick', 'data-sk-close', 'data-mode="hv"', 'data-mode="hm"', 'data-member=', 'data-household=', 'data-fullname=', 'data-saint=', 'data-dob=', 'data-zone=', 'data-tozone=', 'data-name='])
  assert(m.includes(k), 'giữ ' + k);
assert(/SfidesModal\.open\(box/.test(m) && /role',\s*'dialog'/.test(m) && /aria-modal/.test(m) && /aria-labelledby/.test(m), 'dùng SfidesModal + role dialog');
assert(/sf-modal__header/.test(m) && /sf-modal__body/.test(m) && /sf-modal__footer/.test(m), 'đầu / thân / chân hộp');
assert(/for="skAmSearch"/.test(m) && /for="skAmManualName"/.test(m) && /sf-label--req/.test(m), 'nhãn gắn ô, dấu * bằng sf-label--req');
assert(/skAmManualNameErr/.test(m) && /aria-invalid/.test(m) && /role="alert"/.test(m), 'lỗi dưới ô họ tên');
assert(/aria-expanded/.test(m) && /aria-controls="skAmManualForm"/.test(m), 'nút Nhập tay có aria-expanded');
assert(/_busy/.test(m) && /aria-busy/.test(m), 'chặn bấm đôi');
assert(/AM_SEQ/.test(m) || /AM_SEQ/.test(sk), 'bỏ kết quả tìm kiếm cũ');
assert(/catch\(ex\)/.test(m), 'lỗi bất ngờ được báo');
assert(!/bg-parish-|rounded-md border border-parish|text-\[1[0-9]px\]|bg-black\/50|z-\[9500\]/.test(m), 'không còn class Tailwind cũ');
for (const t of ['giao_ly_hoc_vien', 'giao_ly_su_kien_thanh_vien', 'household_members', 'created_by: myId()', 'su_kien_id: STATE.current.id', 'member_id', 'household_id'])
  assert(m.includes(t), 'giữ logic ' + t);
for (const s of ['Đang tìm…']) assert(dic.includes("'" + s + "'"), 'từ điển có ' + s);
assert(dic.includes('Tìm kiếm thất bại'), 'từ điển có mẫu lỗi tìm kiếm');
for (const s of ['Tìm học viên', 'Họ và tên', 'Tên thánh', 'Ngày sinh', 'Đóng', 'Thêm', 'Thêm Người Này']) assert(dic.includes("'" + s + "':"), 'từ điển có ' + s);
const c = css.slice(css.indexOf('7.3d2 Sự Kiện'));
for (const k of ['.sk-am__results{', '.sk-am__row{', '.sk-am__name{', '.sk-am__form{', '.sk-am__form[hidden]{']) assert(c.includes(k), 'CSS có ' + k);
assert(!/#[0-9a-fA-F]{3,6}\b/.test(c), 'CSS 7.3d2 dùng token');
console.log('OK su-kien-them-hoc-vien');
