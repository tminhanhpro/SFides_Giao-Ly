/* 6.6b1 — form Loại Chứng Nhận dùng .sf-modal + SfidesModal; giữ id cũ và logic lưu certificate_types; lỗi dưới từng ô, chân hộp cố định, chống bấm Lưu hai lần. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, '../src/renderer/' + f), 'utf8');
const all = R('js/giaoly/14-chung-nhan.js');
const i = all.indexOf('var TFORM = null'), j = all.indexOf('setInterval(ensureAdminCard');
assert(i > 0 && j > i, 'không tìm thấy vùng form Loại Chứng Nhận');
const js = all.slice(i, j);
for (const c of ['sf-modal__box', 'sf-modal--md', 'sf-modal__header', 'sf-modal__body', 'sf-modal__footer', 'sf-btn--primary', 'sf-btn--secondary', 'sf-form-section', 'sf-label--req', 'sf-input', 'sf-textarea', 'sf-check__input', 'sf-check-group', 'sf-field__error', 'sf-cert__formerr', "setAttribute('role','dialog')", "setAttribute('aria-modal','true')", 'window.SfidesModal.open(box', 'novalidate', 'form="gxCertTypeForm"'])
  assert(js.includes(c), 'thiếu ' + c);
assert(!/fixed inset-0|bg-black|bg-parish|border-parish|text-parish|text-\[1[0-9]px\]|max-w-lg|overflow-y-auto|text-muted-foreground|\bLABEL\b|\bINPUT\b|BTN_SEC/.test(js), 'không còn class Tailwind cũ trong form');
for (const id of ['gxCertTypeFormModal', 'gxCertTypeForm', 'gxCertFormTitle', 'gxCertFormCloseBtn', 'ctfName', 'ctfTitle', 'ctfEn', 'ctfCompletion', 'ctfSponsor', 'ctfSecond', 'ctfActive', 'ctfSort', 'ctfCancelBtn'])
  assert(js.includes(id), 'mất id ' + id);
for (const k of ["from('certificate_types').update(payload).eq('id', editId)", "from('certificate_types').insert(payload)", 'payload.is_default = false', 'payload.code = code', 'function openTypeForm', 'function closeTypeForm', 'async function onSubmitTypeForm', 'show_sponsor', 'show_second_person', 'subtitle_en', 'completion_text', 'sort_order', 'print_title', 'display_name'])
  assert(js.includes(k), 'mất logic ' + k);
assert(js.includes('box._saving') && js.includes('aria-busy') && js.includes('saveBtn.disabled'), 'chống bấm Lưu hai lần + báo bận');
assert(js.includes('aria-invalid') && js.includes('aria-describedby') && js.includes('data-err-for'), 'báo lỗi dưới ô (aria-invalid / aria-describedby / data-err-for)');
assert(js.includes("T('Vui lòng nhập đủ các ô bắt buộc (*).','warning')"), 'toast cũ vẫn giữ');
assert(js.includes('box._closed') && js.includes('var editId = FORM_EDIT_ID'), 'đóng giữa chừng không chạm hộp đã đóng; lưu theo id lúc bấm');
assert(!js.includes('.remove()') || !js.slice(0, js.indexOf('async function onSubmitTypeForm')).includes('m.remove()'), 'đóng qua SfidesModal');
assert(!js.includes("classList.add('hidden')") && !js.includes("classList.add('flex')"), 'không còn bật/tắt hộp bằng class hidden/flex');
const css = R('css/components.css');
assert(css.includes('6.6b1 Form "Loại Chứng Nhận"') && css.includes('.sf-cert__formerr') && css.includes('.sf-cert__order'), 'thiếu CSS 6.6b1');
const I = require('../tools/lib/quet-chu.js').dich();
for (const [vi, en] of [['Nội dung trên giấy', 'Content on the certificate'], ['Tùy chọn in', 'Print options'], ['Hiển thị', 'Display'], ['Tên hiển thị (trong danh sách chọn)', 'Display name (in the list)'], ['Tiêu đề in trên giấy', 'Title printed on certificate'], ['Câu mô tả đã hoàn thành', 'Completion sentence'], ['Cần nhập tên hiển thị.', 'Enter a display name.'], ['Cần nhập tiêu đề in trên giấy.', 'Enter the title to print on the certificate.'], ['Cần nhập câu mô tả đã hoàn thành.', 'Enter the completion sentence.'], ['Số nhỏ hiện trước trong danh sách chọn.', 'Smaller numbers appear first in the list.'], ['Lưu thất bại: x', 'Could not save: x']])
  assert.strictEqual(I.translate(vi), en, vi);
console.log('hop-thoai-chungnhan-loai: tất cả test đạt');
