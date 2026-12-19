/* 6.5 — hộp Lên Lớp Tự Động + Đồng Bộ Bí Tích dùng .sf-modal + SfidesModal; giữ id cũ và logic; bảng Đạt/Không đạt, lỗi dưới ô, chân hộp cố định, chống bấm hai lần. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, '../src/renderer/' + f), 'utf8');
const js = R('js/giaoly/12-len-lop.js');
for (const c of ['sf-modal__box', 'sf-modal--lg', 'sf-modal__header', 'sf-modal__body', 'sf-modal__footer', 'sf-btn--primary', 'sf-btn--secondary', 'sf-form-section', 'sf-form-grid', 'sf-label', 'sf-select', 'sf-input', 'sf-field__error', 'sf-table--striped', 'sf-table-wrap', 'sf-check__input', 'sf-badge', 'sf-alert--info', 'sf-lop__dup', 'sf-lop__actions', "setAttribute('role','dialog')", "setAttribute('aria-modal','true')", 'window.SfidesModal.open(box'])
  assert(js.includes(c), 'thiếu ' + c);
assert(!/fixed inset-0|bg-black|bg-parish|border-parish|text-parish|text-\[1[0-9]px\]|bg-foreground|overflow-y-auto/.test(js), 'không còn class Tailwind cũ trong 12-len-lop.js');
for (const id of ['gxPromoteModal', 'gxSacSyncModal', 'prTarget', 'prMsg', 'prRun', 'sySac', 'syDate', 'syPreview', 'syMsg', 'syPrev', 'sySave', 'gxPromoteArea', 'gxBtnPromote', 'gxBtnSacSync'])
  assert(js.includes(id), 'mất id ' + id);
for (const a of ['data-pr=', 'data-pr-cancel', 'data-sy-cancel', 'data-sy-over=', 'data-body', 'data-foot', 'data-x', 'data-want'])
  assert(js.includes(a), 'mất thuộc tính ' + a);
for (const k of ['function dtbHK', 'function dtbYear', "'gl_promote_students'", 'p_lop_cu_id', 'SAC_BOOK_TABLE', "'book_baptisms'", 'window.gxOpenPromote', 'window.gxOpenSacSync', 'function runPromote', 'function saveSacSync', 'function loadSacPreview', 'setInterval(injectBtns'])
  assert(js.includes(k), 'mất logic ' + k);
assert(js.includes('if(btn.disabled) return;') && js.includes('if(prevBtn.disabled) return;'), 'chống bấm hai lần (Xác Nhận / Ghi Vào Sổ / Xem Trước)');
assert(/aria-invalid/.test(js) && js.includes('syDateErr') && js.includes('aria-describedby="prMsg"'), 'báo lỗi dưới ô');
assert(js.includes('_closed') && js.includes('function stale()'), 'hộp đã đóng thì không vẽ tiếp; đổi lựa chọn thì xóa xem trước cũ');
assert(!js.includes('w.remove()'), 'đóng hộp qua SfidesModal (closeW), không remove() thủ công');
assert((js.match(/data-no-i18n/g) || []).length === 3, 'tên học viên vẫn bọc data-no-i18n (3 chỗ)');
const css = R('css/components.css');
assert(css.includes('6.5 Hộp Lên lớp') && css.includes('.sf-lop__title--ok') && css.includes('.sf-lop__dup') && css.includes('.sf-lop__actions'), 'thiếu CSS 6.5');
console.log('hop-thoai-lenlop: tất cả test đạt');
