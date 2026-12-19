'use strict';
/* 7.3e2 — Sự Kiện › tab Phân Công: hộp Giao Việc / Chi Tiết Công Việc (#skTaskModal) dùng .sf-modal + thành phần chung; giữ id, class, logic lưu/xoá. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css'), dic = rd('src/renderer/js/i18n-tu-dien.js');
const a = sk.indexOf('var TASK_ST_LABEL'), b = sk.indexOf('/* ---------- TAB 5: KẾT QUẢ & THU CHI');
assert(a > 0 && b > a, 'tìm thấy khối hộp việc');
const m = sk.slice(a, b);
const open = m.slice(m.indexOf('function openTaskModal('), m.indexOf('function taskSetErr('));
assert(/SfidesModal\.open\(box/.test(open) && /sf-modal__box sf-modal--md/.test(open) && /box\.id = 'skTaskModal'/.test(open) && /role','dialog'/.test(open) && /aria-modal/.test(open) && /aria-labelledby','skTkTitle'/.test(open), 'dựng bằng SfidesModal, role=dialog');
assert(/sf-modal__header/.test(open) && /sf-modal__footer/.test(open) && /<form id="skTaskForm" class="sf-modal__body"[^>]*novalidate/.test(open) && /type="submit" form="skTaskForm"/.test(open), 'đầu / thân (form) / chân; nút Lưu là submit ngoài form');
['skTkTen', 'skTkPri', 'skTkHan', 'skTkAssignees', 'skTkTt', 'skTkNote', 'skTaskAddSub', 'skTaskDel', 'skTkTitle', 'skTkTenErr', 'skTkErr'].forEach(i => assert(open.includes('id="' + i + '"'), 'giữ/thêm id ' + i));
assert(/data-sk-close/.test(open) && /for="skTkTen"/.test(open) && /for="skTkPri"/.test(open) && /for="skTkHan"/.test(open) && /for="skTkTt"/.test(open) && /for="skTkNote"/.test(open), 'nút đóng, nhãn gắn ô bằng for/id');
assert(/class="sf-input"/.test(open) && /class="sf-select"/.test(open) && /class="sf-textarea"/.test(open) && /sf-label--req/.test(open) && /sf-field__error/.test(open), 'dùng thành phần chung, dấu * bằng sf-label--req, lỗi dưới ô');
assert(/mgr\?'':' readonly'/.test(open) && /mgr\?'':' disabled'/.test(open), 'non-manager: tên readonly, ưu tiên/hạn chót disabled');
assert(!/fixed inset-0|bg-parish-|rounded-md|text-\[1[0-9]px\]|h-10 w-full|bg-black\/50/.test(open), 'không còn Tailwind cũ');
assert(/TASK_ST_LABEL\[k\]/.test(open) && /value="'\+k\+'"/.test(open), 'ô trạng thái hiện nhãn, giá trị vẫn là mã cũ');
const st = sk.match(/var TASK_ST_LABEL = \{([^}]*)\}/)[1];
['chua_nhan', 'da_nhan', 'dang_lam', 'cho_duyet', 'hoan_thanh'].forEach(k => assert(st.includes(k + ':'), 'nhãn trạng thái ' + k));
assert(/_saving/.test(m) && /aria-busy/.test(m) && /_asgLoaded/.test(m) && /box\._h\.close\('saved'\)/.test(m) && /box\._h\.close\('deleted'\)/.test(m), 'chống bấm đôi, chỉ sửa người phụ trách khi danh sách đã tải, đóng bằng SfidesModal');
assert(/try\{/.test(m.slice(m.indexOf('async function submitTaskForm'))) && /catch\(ex\)/.test(m), 'bắt lỗi bất ngờ khi lưu');
/* logic dữ liệu cũ còn nguyên */
['giao_ly_su_kien_task', 'giao_ly_su_kien_task_nguoi_nhan', 'la_truong_nhom:i===0', 'nguoi_giao_id: myId()', 'task_cha_id: STATE.__pendingParentTask', "payload2.ten = ten", "confirm('Xoá việc \"'"].forEach(s => assert(m.includes(s), 'giữ nguyên: ' + s));
assert(/if\(isSkManager\(\)\)\{ payload2\.ten/.test(m), 'non-manager không gửi cột tên');
assert(/\+ Việc con/.test(open) && /Xoá/.test(open) && /isEdit && mgr/.test(open), '+ Việc con và Xoá chỉ cho quản lý khi sửa');
['Tên việc', 'Đã Nhận', 'Việc con của:', 'Đã giao việc nhưng lưu người phụ trách thất bại', 'Đã cập nhật nhưng lưu người phụ trách thất bại'].forEach(s => assert(dic.includes(s), 'từ điển có: ' + s));
const c = css.slice(css.indexOf('7.3e2 Sự Kiện'));
assert(c.includes('.sk-tk__two{') && c.includes('.sk-tk__foot-l{') && !/#[0-9a-fA-F]{3,6}\b/.test(c), 'CSS 7.3e2 dùng token');
console.log('OK su-kien-giao-viec');
