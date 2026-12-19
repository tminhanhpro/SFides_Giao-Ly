'use strict';
/* 4.8.6 — chốt i18n: ngoại lệ chỉ còn loại có lý do (đếm chỉ được giảm), thứ-ngày và tên bí tích trong câu cảnh báo được dịch,
 * quy tắc không cờ KHÔNG dịch nhóm bắt được (tên người), trang PDF mẫu giữ tiếng Việt, bộ quét thật có mặt. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const S = require('../tools/quet-tu-dien.js'), Q = require('../tools/lib/quet-chu.js');
const root = path.join(__dirname, '..');

/* 1) loại ngoại lệ */
assert.deepStrictEqual(S.LOAI, ['in', 'du-lieu', 'ghep', 'noi-bo'], 'chỉ 4 loại có lý do');
const nl = S.docNL(), dem = {};
for (const v of Object.values(nl)) dem[v] = (dem[v] || 0) + 1;
for (const v of Object.keys(dem)) assert(S.LOAI.includes(v), 'loại không hợp lệ: ' + v);
const TRAN = { in: 105, 'du-lieu': 42, ghep: 36, 'noi-bo': 12 };
for (const k of S.LOAI) assert((dem[k] || 0) <= TRAN[k], 'ngoại lệ "' + k + '" tăng: ' + dem[k] + ' > ' + TRAN[k]);

/* 2) thứ trong tuần ghép ngày; tên bí tích trong câu cảnh báo */
const I = Q.dich();
[['Chúa Nhật', 'Sunday'], ['Thứ Hai', 'Monday'], ['Thứ Ba', 'Tuesday'], ['Thứ Tư', 'Wednesday'], ['Thứ Năm', 'Thursday'], ['Thứ Sáu', 'Friday'], ['Thứ Bảy', 'Saturday']]
  .forEach(([vi, en]) => assert.strictEqual(I.translate(vi + ', 18/12/2026'), en + ', 18/12/2026'));
assert.strictEqual(I.translate('Chưa ghi nhận đã lãnh Rửa Tội trong hồ sơ — vẫn có thể tiếp tục nếu chắc chắn.'), 'No record of Baptism in the profile — you can still continue if you are sure.');
assert.strictEqual(I.translate('Chưa ghi nhận đã lãnh Bí Tích X trong hồ sơ — vẫn có thể tiếp tục nếu chắc chắn.'), 'No record of Bí Tích X in the profile — you can still continue if you are sure.', 'nhóm không có trong từ điển giữ nguyên');
/* quy tắc không cờ: tên người trùng từ điển KHÔNG bị dịch */
assert(/before to: Sáng\. /.test(I.translate('ĐÃ TỪNG CẤP GIẤY trước đó cho: Sáng. Vẫn có thể tiếp tục nếu chắc chắn cần cấp lại (thất lạc, in lại...).')), 'tên "Sáng" phải giữ nguyên');

/* 3) trang PDF mẫu của Kiểm tra máy giữ tiếng Việt (quyết định 4.5.5) */
assert(/gxCertPage\\?" data-no-i18n/.test(fs.readFileSync(path.join(root, 'src/renderer/js/may-test.js'), 'utf8')), 'trang PDF mẫu phải có data-no-i18n');

/* 4) bộ quét thật có mặt và còn đủ các bước */
const chot = fs.readFileSync(path.join(root, 'tools/check-tu-dien-chot.js'), 'utf8');
for (const k of ['dongbo', 'taikhoan', 'maytest', 'data-soho', 'data-sk-tab', 'openPrintView', 'ONLY']) assert(chot.includes(k), 'check-tu-dien-chot.js thiếu: ' + k);
console.log('OK i18n-chot: ngoại lệ', JSON.stringify(dem));
