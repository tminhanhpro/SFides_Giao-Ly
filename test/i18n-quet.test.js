'use strict';
/* 4.8.1 — quét tĩnh toàn bộ mã giao diện: mọi mảnh chữ tiếng Việt phải có bản Anh, hoặc nằm trong tools/lib/quet-ngoai-le.json với lý do.
 * Danh sách ngoại lệ chỉ được GIẢM: mục thừa (không còn trong mã) làm test hỏng; mục "chua-phan-loai"/"thieu" không được tăng. */
const assert = require('assert');
const Q = require('../tools/lib/quet-chu.js'), S = require('../tools/quet-tu-dien.js');

/* 1) bộ quét tự thử */
assert.deepStrictEqual(Q.manhHtml('<b>Xin chào ${x}</b><i>ok</i><input placeholder="Tên đăng nhập" title="Trợ giúp">'), ['Tên đăng nhập', 'Trợ giúp', 'Xin chào \u0001']);
assert.deepStrictEqual(Q.manhHtml('<script>var a="Không dịch"</script><style>.a{}</style><p>No accent</p>'), []);
const tat = Q.tatCa();
assert(tat.length > 1200, 'quét được ' + tat.length + ' mảnh (mong đợi > 1200)');
assert(new Set(tat.map(x => x.f)).size > 30, 'quét đủ số tệp');
assert(tat.some(x => /index\.html$|giaoly\.html$/.test(x.f)), 'có quét tệp .html');

/* 2) mọi mảnh thiếu đã được phân loại; ngoại lệ không thừa */
const now = S.thieu(), nl = S.docNL();
const moi = [...now.keys()].filter(k => !nl[k]);
assert.deepStrictEqual(moi, [], 'mảnh tiếng Việt chưa có bản Anh (thêm vào i18n-tu-dien.js, hoặc phân loại bằng node tools/quet-tu-dien.js --ghi rồi sửa loại):\n' + moi.join('\n'));
const thua = Object.keys(nl).filter(k => !now.has(k));
assert.deepStrictEqual(thua, [], 'ngoại lệ không còn thiếu nữa (đã dịch hoặc đã xóa khỏi mã) — chạy --ghi để dọn:\n' + thua.join('\n'));
for (const k of Object.keys(nl)) assert(S.LOAI.includes(nl[k]), 'loại không hợp lệ: ' + k + ' → ' + nl[k]);

/* 3) bậc thang: số mục chưa rà / phải dịch chỉ giảm */
const dem = l => Object.values(nl).filter(x => x === l).length;
const TRAN = { 'chua-phan-loai': 0, thieu: 0 };
assert(dem('chua-phan-loai') <= TRAN['chua-phan-loai'], 'chua-phan-loai tăng: ' + dem('chua-phan-loai'));
assert(dem('thieu') <= TRAN.thieu, 'thieu tăng: ' + dem('thieu'));
console.log('OK i18n-quet:', tat.length, 'mảnh;', Object.keys(nl).length, 'ngoại lệ (chưa rà', dem('chua-phan-loai') + ', phải dịch', dem('thieu') + ')');
