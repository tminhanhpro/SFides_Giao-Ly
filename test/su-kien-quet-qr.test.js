'use strict';
/* 7.3d4 — Sự Kiện › hộp Quét QR: .sf-modal qua SfidesModal; giữ id; mọi đường đóng đều dừng camera; nhật ký có class màu. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css');
const m = sk.slice(sk.indexOf('function stopQrStream('), sk.indexOf('async function startQrCamera('));
for (const id of ['skQrScanModal', 'skQrVideo', 'skQrCanvas', 'skQrStatus', 'skQrLog', 'skQrCloseBtn', 'skQrManualBtn']) assert(m.includes('"' + id + '"') || m.includes("'" + id + "'"), 'giữ id #' + id);
assert(/SfidesModal\.open\(box/.test(m) && /aria-modal/.test(m) && /aria-labelledby/.test(m), 'SfidesModal + role dialog');
assert(/sf-modal__header/.test(m) && /sf-modal__body/.test(m) && /sf-modal__footer/.test(m), 'đầu/thân/chân');
assert(/onClose:function\(\)\{[^}]*stopQrStream\(\)/.test(m), 'mọi đường đóng dừng camera qua onClose');
assert(/role="status"/.test(m) && /role="log"/.test(m), 'trạng thái / nhật ký có role');
assert(/h\.close\('manual'\); openAddManualCheckinByCode\(\)/.test(m), 'Nhập mã tay giữ luồng cũ');
assert(!/bg-parish-|bg-black\/|z-\[9600\]|text-\[1[0-9]px\]/.test(m), 'không còn Tailwind cũ');
assert(/sk-qr__ok/.test(sk) && /sk-qr__err/.test(sk) && /hộp đã đóng trong lúc chờ camera/.test(sk), 'nhật ký có class, canvas có chốt chặn');
const c = css.slice(css.indexOf('7.3d4 Sự Kiện'));
assert(c.includes('.sk-qr__view{') && !/#[0-9a-fA-F]{3,6}\b/.test(c), 'CSS 7.3d4 dùng token');
console.log('OK su-kien-quet-qr');
