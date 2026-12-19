'use strict';
/* 7.4a — Đăng Ký Học Giáo Lý › danh sách: thẻ cụm + bảng chung, nút sf-btn, trạng thái đang tải / rỗng / lỗi + Thử lại, chống tải chồng. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const dk = rd('src/renderer/js/giaoly/13-dang-ky.js'), nhap = rd('src/renderer/js/dang-ky-nhap.js'), html = rd('src/renderer/views/giaoly.html'),
  dic = rd('src/renderer/js/i18n-tu-dien.js'), css = rd('src/renderer/css/components.css');
const a = dk.slice(dk.indexOf('var LOAD_SEQ'), dk.indexOf('function rowById'));
assert(/sf-state sf-state--'\+kind\+' dk-state/.test(a) && /role="alert"/.test(a) && /role="status"/.test(a) && /id="dkglRetry"/.test(a), 'trạng thái dùng sf-state (alert/status) + nút Thử lại');
assert(/LOAD_SEQ/.test(a) && /catch\(ex\)/.test(a) && /aria-busy/.test(a), 'chống tải chồng, bắt ngoại lệ, aria-busy');
assert(/section class="sf-card sf-card--flush dk-cl"/.test(a) && /sf-table sf-table--striped sf-table--compact sf-table--sticky/.test(a) && /sf-table-wrap dk-cl__wrap/.test(a), 'thẻ cụm + bảng chung');
assert(!/bg-parish|text-\[1[0-9]px\]|border-parish/.test(a), 'không còn class Tailwind cũ ở danh sách');
for (const f of ['dkglViewDetail', 'dkglOpenAssign', 'dkglDelete', 'dkglPrintCluster']) assert(a.includes('onclick="' + f + '('), 'giữ onclick ' + f);
for (const t of ['dkglClusters', 'data-no-i18n']) assert(a.includes(t), 'giữ ' + t);
assert(/id="dkHeadActions"/.test(html) && /class="dk-head__title"/.test(html) && /id="dkglClusters"/.test(html), 'đầu trang trong giaoly.html, giữ #dkglClusters');
assert(/dkHeadActions/.test(nhap) && /id="dkBtnNhap"/.test(nhap) && /sf-btn sf-btn--primary/.test(nhap), 'nút Nhập Đơn nằm trong đầu trang');
assert(/7\.4a/.test(css) && /\.dk-cl__wrap/.test(css) && /\.dk-state/.test(css), 'có CSS mục 7.4a');
assert(dic.includes('Approved applications waiting to be placed in a class.'), 'từ điển có chữ mới');
console.log('OK dang-ky-danh-sach');
