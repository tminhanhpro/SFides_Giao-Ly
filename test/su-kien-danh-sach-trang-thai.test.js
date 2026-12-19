'use strict';
/* 7.1d — Sự Kiện › danh sách: đang tải / rỗng (2 loại) / lỗi + Thử lại dùng .sf-state; không nuốt lỗi; chống vẽ chồng. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), dic = rd('src/renderer/js/i18n-tu-dien.js'), css = rd('src/renderer/css/components.css');
const a = sk.slice(sk.indexOf('async function loadEvents'), sk.indexOf('function filteredRows'));
assert(/sf-state sf-state--compact sk-list-load" role="status"/.test(a) && /aria-busy/.test(a), 'đang tải: sf-state + role=status + aria-busy');
assert(/STATE\.listErr = r\.error\.message/.test(a) && /listSeq/.test(a) && /catch\(ex\)/.test(a), 'lỗi truy vấn được ghi lại, chống vẽ chồng, bắt ngoại lệ');
const b = sk.slice(sk.indexOf('function paintList()'), sk.indexOf('function cardHtml'));
assert(/sf-state sf-state--error sk-list-err" role="alert"/.test(b) && /id="skListRetry"/.test(b) && /Không tải được danh sách hoạt động: /.test(b), 'lỗi: sf-state--error + Thử lại');
assert(/sf-state sf-state--empty sk-list-empty/.test(b) && /id="skEmptyClear"/.test(b) && /id="skEmptyCreate"/.test(b) && /Chưa có hoạt động nào khớp bộ lọc\./.test(b) && /Chưa có hoạt động nào\./.test(b), 'rỗng: hai loại, có nút Xóa lọc / Tạo');
assert(!/rounded-lg bg-parish-surface p-(6|8)/.test(a + b), 'không còn class Tailwind cũ ở các khối trạng thái');
assert(/Chưa tải được sĩ số/.test(sk) && /__cnt = null/.test(sk), 'lỗi đếm sĩ số có xử lý riêng');
for (const t of ['skBtnCreate', 'skFilterClear', 'skFilterBar', 'skListBody']) assert(sk.includes(t), 'giữ ' + t);
assert(/7\.1d/.test(css) && /\.sk-list-err/.test(css), 'có CSS mục 7.1d');
assert(dic.includes("'Chưa có hoạt động nào.':'No activities yet.'") && dic.includes('Could not load the activity list'), 'từ điển có chữ mới');
console.log('OK su-kien-danh-sach-trang-thai');
