/* 6.7 — khung xem trước bản in dùng .sf-btn + .sf-print; giữ id/hàm cũ; thêm gxDoPrint (bản trước gọi mà chưa định nghĩa); Esc/Tab/focus; i18n không thêm chuỗi mới. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, '../src/renderer/' + f), 'utf8');
const js = R('js/giaoly/00-in-an.js');
for (const c of ["w.className='sf-print'", "setAttribute('role','dialog')", "setAttribute('aria-modal','true')", "aria-labelledby','gxPrintTitle'", 'sf-print__bar', 'sf-print__bar--wide', 'sf-print__title',
  'sf-btn sf-btn--secondary no-print', 'sf-btn sf-btn--primary no-print', 'id="gxPrintBackBtn"', 'id="gxPrintGoBtn"', 'onclick="closePrintView()"', 'onclick="gxDoPrint()"', '&larr; Quay lại', '&#128424; In ngay',
  'window.gxDoPrint=function', 'window.print()', 'w._prev=D.activeElement', 'stopImmediatePropagation', 'class="gx-paper" data-no-i18n'])
  assert(js.includes(c), 'thiếu ' + c);
const bar = js.slice(js.indexOf("w.innerHTML="), js.indexOf("'<div class=\"gx-paper\""));
assert(!/parish-|text-\[|h-9|rounded-md|max-w-\[|toolbarWidthClass/.test(bar) && !js.includes('toolbarWidthClass'), 'không còn class Tailwind cũ ở thanh công cụ');
assert(!/gxPrintView[^\n]*data-no-i18n/.test(js), 'thanh công cụ xem trước vẫn phải được dịch (chỉ tên bản in và tờ giấy có data-no-i18n)');
for (const k of ['window.openPrintView=function', 'window.closePrintView=function', "id='gxPrintView'", "classList.add('gx-print-mode')", "classList.remove('gx-print-mode')", "id='gxPrintPageSize'", 'opts.rawBody', 'opts.pageSize', 'gxLoadParishHead', 'gxBody(opts.bodyHtml)'])
  assert(js.includes(k), 'mất logic ' + k);
const css = R('css/components.css');
for (const c of ['6.7 Khung xem trước bản in', '#gxPrintView.sf-print', 'var(--print-bg)', 'var(--print-bar-text)', '.sf-print__bar', '.sf-print__bar--wide', '.sf-print__title', 'position:sticky'])
  assert(css.includes(c), 'thiếu CSS ' + c);
const tok = R('css/tokens.css');
assert(/:root\{[\s\S]*--print-bg:#64748b/.test(tok) && /html\.dark\{[\s\S]*--print-bg:#0b1220/.test(tok) && tok.includes('--print-bar-text'), 'token nền khung in ở cả sáng và tối');
const I = require('../tools/lib/quet-chu.js').dich();
assert.strictEqual(I.translate('← Quay lại'), '← Back'); assert.strictEqual(I.translate('🖨 In ngay'), '🖨 Print now');
console.log('in-an-xem-truoc: tất cả test đạt');
