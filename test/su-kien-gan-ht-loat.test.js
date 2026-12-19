'use strict';
/* 7.3d3c — Sự Kiện › hộp Gán HT hàng loạt: .sf-modal qua SfidesModal; giữ id, class, radio, logic chia đều / gán tất cả; lỗi dưới danh sách. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css');
const m = sk.slice(sk.indexOf('async function openBulkAssignHtModal('), sk.indexOf('function baoThieu('));
for (const id of ['skBulkHtModal', 'skBulkHtSave', 'skBulkHtErr']) assert(m.includes('"' + id + '"') || m.includes("'" + id + "'"), 'giữ id #' + id);
assert(/skBulkHtCk/.test(m) && /name="skBulkMode"/.test(m) && /value="chia_deu"/.test(m) && /value="cung_1"/.test(m), 'giữ class + radio');
assert(/SfidesModal\.open\(box/.test(m) && /aria-modal/.test(m) && /aria-labelledby/.test(m), 'SfidesModal + role dialog');
assert(/sf-modal__header/.test(m) && /sf-modal__body/.test(m) && /sf-modal__footer/.test(m), 'đầu/thân/chân');
assert(/data-sk-close/.test(m) && /_saving/.test(m) && /aria-busy/.test(m), 'nút đóng + chặn bấm đôi');
assert(/i % pickedHt\.length/.test(m) && /huynh_truong_phu_trach_id: htId/.test(m) && /giao_ly_su_kien_thanh_vien/.test(m), 'giữ logic chia đều round-robin');
assert(/aria-invalid/.test(m) && /role="alert"/.test(m), 'lỗi dưới danh sách');
assert(/data-no-i18n/.test(m), 'tên huynh trưởng không dịch');
assert(!/bg-parish-|bg-black\/50|z-\[9500\]|text-\[1[0-9]px\]|wireModalClose/.test(m), 'không còn Tailwind cũ');
const c = css.slice(css.indexOf('7.3d3c Sự Kiện'));
assert(c.includes('.sk-bh__sum{') && !/#[0-9a-fA-F]{3,6}\b/.test(c), 'CSS 7.3d3c dùng token');
console.log('OK su-kien-gan-ht-loat');
