'use strict';
/* 4.8.2 — rà lõi (app, core, rpc, files, localdb, recovery-ui, sync): lỗi và nhãn hiện ra giao diện có bản Anh; ngoại lệ của các tệp lõi đã phân loại hết */
const assert = require('assert'), Q = require('../tools/lib/quet-chu.js'), S = require('../tools/quet-tu-dien.js');
const I = Q.dich();
const mau = {
  'Quản Trị Viên': 'Administrator', 'Quản Trị Ban Hành Giáo': 'Parish Council administrator', 'Khách': 'Guest', '(đã xóa)': '(deleted)', 'Lớp:': 'Class:',
  'Tệp quá lớn (tối đa 25 MB).': 'File too large (25 MB maximum).', 'Kiểu tệp không hỗ trợ.': 'Unsupported file type.',
  'Không tìm thấy lớp đích.': 'Target class not found.', 'Lớp đích phải khác lớp hiện tại.': 'The target class must be different from the current class.',
  'Học viên "Nguyễn An" không còn ở lớp cũ.': 'Student "Nguyễn An" is no longer in the source class.',
  'Loại hành động không hỗ trợ: xyz': 'Unsupported action type: xyz', 'Số tiền không hợp lệ.': 'Invalid amount.',
  'SFides gặp lỗi: boom\nChụp màn hình này gửi người hỗ trợ.': 'SFides ran into an error: boom Take a screenshot of this and send it to support.'
};
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);
/* câu màn khóa khôi phục: đã có bản Anh (có thể từ câu đầy đủ trong từ điển cũ), chỉ cần không còn chữ Việt */
for (const k of ['Nếu quên mật khẩu quản trị, file này là cách duy nhất để vào lại app. Hãy lưu file vào USB hoặc nơi an toàn (không gửi cho người khác).',
  'Khóa cũ đã được dùng và hết hiệu lực. Đây là khóa mới. Hãy lưu file vào USB hoặc nơi an toàn (không gửi cho người khác).']) { const t = I.translate(k); assert(t !== k && !Q.VI.test(t), k + ' → ' + t); }
const nl = S.docNL(), LOI = /^(app|core|files|localdb|rpc|ui-settings|recovery|recovery-ui|sync|sync-folder-ui|sync-import-ui|sync-ui|theme|so-ho|hocvien-excel|accounts|accounts-ui|login-ui|setup|setup-ui)\.js\|/;
const chua = Object.keys(nl).filter(k => LOI.test(k) && (nl[k] === 'chua-phan-loai' || nl[k] === 'thieu'));
assert.deepStrictEqual(chua, [], 'tệp lõi còn mục chưa phân loại');
console.log('OK i18n-quet-loi:', Object.keys(mau).length, 'câu; lõi đã phân loại hết');
