'use strict';
/* 7.4b — Đăng Ký Học Giáo Lý › 3 hộp (Chi Tiết, Chuyển Vào Lớp, Nhập Đơn) dùng hộp thoại chung: nhãn thật, lỗi dưới ô, chống bấm đôi. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const dk = rd('src/renderer/js/giaoly/13-dang-ky.js'), nhap = rd('src/renderer/js/dang-ky-nhap.js'), css = rd('src/renderer/css/components.css');
const I = require('../src/renderer/js/i18n.js');
vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const m = dk.slice(dk.indexOf('/* ---------- Hộp thoại (7.4b)'), dk.indexOf('/* ---------- Xoá (dùng chung'));
/* dùng hộp thoại chung, không còn hộp Tailwind tự dựng */
assert(/SfidesModal\.open\(/.test(m) && /role','dialog'/.test(m) && /aria-modal/.test(m) && /aria-labelledby/.test(m), 'hộp Chi Tiết/Chuyển lớp dùng SfidesModal + role=dialog');
assert(!/fixed inset-0|bg-black\/50|text-\[1[0-9]px\]|parish-/.test(m), 'không còn class Tailwind cũ ở 2 hộp');
assert(/sf-modal__header/.test(m) && /sf-modal__body/.test(m) && /sf-modal__footer/.test(m), 'đầu / thân / chân hộp chung');
assert(/getElementById\('dkglModal'\)/.test(m) && /box\.id = 'dkglModal'/.test(m) && /window\.dkglCloseModal = /.test(m), 'giữ #dkglModal và window.dkglCloseModal');
assert(m.includes('onclick="dkglCloseModal()"'), 'giữ onclick dkglCloseModal (khóa giao diện)');
for (const t of ['dkglViewDetail', 'dkglOpenAssign', 'dkglConfirmAssign']) assert(new RegExp('window\\.' + t + ' = ').test(m), 'giữ window.' + t);
assert(m.includes('onclick="dkglConfirmAssign('), 'giữ onclick dkglConfirmAssign ở từng lớp');
/* chi tiết: nhãn dt/dd, dữ liệu người nhập có data-no-i18n */
assert(/<dl class="dk-dl">/.test(m) && /<dt>Mã tra cứu<\/dt>/.test(m) && /<dt>Ngày gửi<\/dt>/.test(m), 'chi tiết dùng danh sách dt/dd có nhãn');
/* chuyển lớp: chống bấm đôi, lỗi trong hộp, hộp còn khi lỗi */
assert(/ASSIGNING/.test(m) && /\.dk-as__opt/.test(m) && /aria-busy/.test(m) && /id="dkAsErr" role="alert"/.test(m) && /catch\(ex\)/.test(m), 'chuyển lớp: khóa bấm đôi, aria-busy, lỗi dkAsErr, bắt ngoại lệ');
assert(/ASSIGN_SEQ/.test(m), 'mở hộp chọn lớp hai lần nhanh chỉ dựng hộp lần cuối');
/* nhập đơn */
assert(/SfidesModal\.open\(/.test(nhap) && /id="dkNhapForm"/.test(nhap) && /novalidate/.test(nhap) && /form="dkNhapForm"/.test(nhap), 'nhập đơn: SfidesModal, form novalidate, nút Lưu ở chân hộp');
assert(/<label class="sf-label/.test(nhap) && /for="' \+ id/.test(nhap) && /sf-label--req/.test(nhap), 'nhập đơn: nhãn thật gắn ô (for/id), dấu * bằng sf-label--req');
assert(/id="dkNhapTenErr" role="alert"/.test(nhap) && /aria-invalid/.test(nhap) && /id="dkNhapErr"/.test(nhap), 'nhập đơn: lỗi dưới ô Họ tên + lỗi chung ở chân hộp');
assert(/box\._saving/.test(nhap) && /aria-busy/.test(nhap) && /catch\(ex\)/.test(nhap), 'nhập đơn: chống bấm đôi + bắt ngoại lệ');
assert(!/required>|required\b.*input|bg-parish|text-\[1[0-9]px\]|fixed inset-0/.test(nhap.replace(/\/\*[\s\S]*?\*\//g, '')), 'không còn class Tailwind / required cũ');
for (const n of ['type', 'full_name', 'saint_name', 'birth_date', 'phone', 'zone', 'class_level', 'note']) assert(nhap.includes("'" + n + "'") || nhap.includes('name="' + n + '"'), 'giữ ô ' + n);
assert(/data-x/.test(nhap) && /dkNhap'/.test(nhap) && /\[type=submit\]/.test(nhap), 'giữ #dkNhap, data-x, [type=submit]');
assert(/'pastoral_registrations'\)\.insert\(row\)/.test(nhap) && /status:'approved'/.test(nhap) && /lookup_code:'DK'/.test(nhap), 'giữ cách ghi đơn (approved + mã tra cứu DK…)');
/* CSS + từ điển */
assert(/7\.4b/.test(css) && /\.dk-dl\b/.test(css) && /\.dk-as__opt/.test(css) && /\.dk-foot__err/.test(css), 'có CSS mục 7.4b');
const css74 = css.slice(css.indexOf('7.4b Đăng Ký'));
assert(!/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(css74), 'CSS 7.4b chỉ dùng token, không mã màu cứng');
const mau = { 'Loại đơn': 'Form type', 'Mã tra cứu': 'Lookup code', 'Ngày gửi': 'Submitted', 'Họ tên': 'Full name', 'Chọn lớp để xếp học viên này vào.': 'Choose the class to place this student in.', 'Lưu đơn': 'Save form', 'Huỷ': 'Cancel' };
for (const k of Object.keys(mau)) assert.notStrictEqual(I.translate(k), k, 'thiếu bản Anh: ' + k);
for (const k of ['Loại đơn', 'Mã tra cứu', 'Ngày gửi', 'Chọn lớp để xếp học viên này vào.']) assert.strictEqual(I.translate(k), mau[k], k);
console.log('OK dang-ky-hop');
