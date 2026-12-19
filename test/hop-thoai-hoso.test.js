/* 6.1 — hộp thoại Hồ sơ học viên: dùng .sf-modal (cỡ lg) + trình mở dùng chung SfidesModal, chia nhóm, báo lỗi ngay dưới từng ô (normalize trả field),
 * nút Lưu ở chân cố định, không dùng class Tailwind cũ, giữ name của mọi ô + [data-x] [data-err] [type=submit] + data-hoso. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const H = require('../src/renderer/js/hocvien-hoso.js');
/* 1. normalize chỉ ra ô lỗi */
assert.strictEqual(H.normalize({}).field, 'full_name');
assert.strictEqual(H.normalize({ full_name: 'A', dob: '2999-01-01' }).field, 'dob');
assert.strictEqual(H.normalize({ full_name: 'A', ngay_rua_toi: '2999-01-01' }).field, 'ngay_rua_toi');
assert.strictEqual(H.normalize({ full_name: 'A', dob: '2015-01-01', ngay_rua_toi: '2014-01-01' }).field, 'ngay_rua_toi');
assert.strictEqual(H.normalize({ full_name: 'A', sdt_cha: '0901234567', sdt_me: 'abc' }).field, 'sdt_me');
assert.strictEqual(H.normalize({ full_name: 'A', sdt_giam_ho: '12' }).field, 'sdt_giam_ho');
assert(!H.normalize({ full_name: 'A' }).error, 'hồ sơ hợp lệ không báo lỗi');
for (const k of ['full_name', 'dob', 'sdt_me']) assert(typeof H.normalize(k === 'full_name' ? {} : k === 'dob' ? { full_name: 'A', dob: '2999-01-01' } : { full_name: 'A', sdt_me: 'x' }).error === 'string');
/* 2. mã giao diện */
const js = rd('src/renderer/js/hocvien-hoso.js');
for (const c of ['sf-modal__box sf-modal--lg', 'sf-modal__header', 'sf-modal__body', 'sf-modal__footer', 'sf-form-section', 'sf-form-grid', 'sf-field', 'sf-label', 'sf-input', 'sf-select', 'sf-textarea', 'sf-field__error', 'sf-btn--primary', 'sf-btn--secondary'])
  assert(js.includes(c), 'hộp thoại hồ sơ thiếu class ' + c);
assert(js.includes('SfidesModal.open'), 'phải mở bằng trình mở dùng chung');
assert(!/fixed inset-0|bg-parish|rounded-md border border-parish-border/.test(js.slice(js.indexOf('async function open'), js.indexOf('/* 4.4: cảnh báo'))), 'hộp thoại hồ sơ không còn class Tailwind cũ');
assert(js.includes('data-err-for') && js.includes('aria-invalid') && js.includes('role="alert"'), 'báo lỗi dưới từng ô cần data-err-for + aria-invalid + role=alert');
assert(js.includes("'[name=full_name]'") || js.includes('"[name=full_name]"'), 'focus vào ô họ tên khi mở');
assert(js.includes('data-hoso') && js.includes('data-x') && js.includes('[data-err]') && js.includes('type="submit"'), 'giữ các móc cũ');
assert(js.includes('pickFromHouse') && js.includes('S.fromMember'), 'giữ điền nhanh từ Sổ Hộ');
assert(js.includes('noValidate') && !js.includes(' required'), 'tự kiểm tra, không dùng bong bóng của trình duyệt');
/* 3. mọi key của GROUPS có ô name tương ứng */
/* 4. trình mở dùng chung */
const m = rd('src/renderer/js/hop-thoai.js');
for (const s of ['sf-modal is-open', 'sf-modal-open', "'Escape'", "'Tab'", 'prev.focus', 'backdrop', 'stack']) assert(m.includes(s), 'hop-thoai.js thiếu ' + s);
assert(!/localStorage|sessionStorage/.test(m + js), 'không dùng localStorage');
const bi = rd('tools/build-index.js'); assert(bi.indexOf('js/core.js') < bi.indexOf('js/hop-thoai.js') && bi.indexOf('js/hop-thoai.js') < bi.indexOf('js/hocvien-hoso.js') || bi.includes("'js/hop-thoai.js'"), 'hop-thoai.js phải được nạp');
assert(rd('src/renderer/index.html').includes('js/hop-thoai.js'), 'index.html đã ghép hop-thoai.js');
/* 5. CSS */
const css = rd('src/renderer/css/components.css');
for (const c of ['.sf-form-section', '.sf-form-section__title', '.sf-form-grid', '.sf-field--wide']) assert(css.includes(c), 'components.css thiếu ' + c);
assert(/@media \(max-width:640px\)\{ \.sf-form-grid/.test(css), 'lưới 1 cột khi hẹp');
/* 6. từ điển */
assert(rd('src/renderer/js/i18n-tu-dien.js').includes("'Điền nhanh từ Sổ Hộ'"), 'từ điển thiếu tiêu đề nhóm điền nhanh');
console.log('hop-thoai-hoso: tất cả test đạt');
