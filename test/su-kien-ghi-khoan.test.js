'use strict';
/* 7.3f2 — Sự Kiện › hộp Ghi Khoản Thu/Chi: .sf-modal cỡ nhỏ dùng SfidesModal, lỗi dưới ô, chống bấm đôi, giữ id/truy vấn cũ. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), dic = rd('src/renderer/js/i18n-tu-dien.js');
const m = sk.slice(sk.indexOf('async function openBudgetEntryModal('), sk.indexOf('async function loadThreshold('));
for (const k of ['skTcModal', 'skTcForm', 'skTcLoai', 'skTcNoiDung', 'skTcSoTien', 'skTcFile']) assert(m.includes('id="' + k + '"') || m.includes("id = '" + k + "'"), 'giữ #' + k);
assert(/sf-modal__box sf-modal--sm/.test(m) && /SfidesModal\.open\(/.test(m) && /role','dialog'/.test(m) && /aria-modal/.test(m), 'sf-modal cỡ nhỏ qua SfidesModal');
assert(/data-gx-money="1"/.test(m) && /data-sk-close/.test(m) && /form="skTcForm"/.test(m), 'giữ data-gx-money, [data-sk-close], nút Lưu ở chân gắn form');
assert(/sf-label--req" for="skTcNoiDung"/.test(m) && /sf-label--req" for="skTcSoTien"/.test(m), 'nhãn có dấu * và for');
assert(/skTcNdErr/.test(m) && /skTcStErr/.test(m) && /aria-invalid/.test(m) && /skTcErr/.test(m), 'lỗi dưới ô + lỗi chung');
assert(/_saving/.test(m) && /aria-busy/.test(m) && /catch\(ex\)/.test(m) && /reopen\(\)/.test(m), 'chặn bấm đôi, bắt lỗi bất ngờ, bật lại nút');
assert(/from\('giao_ly_su_kien_thu_chi'\)\.insert/.test(m) && /uploadMedia\(f, 'thu-chi'\)/.test(m) && /loadThreshold\(\)/.test(m), 'giữ truy vấn, tải chứng từ, ngưỡng');
assert(/getElementById\('skTcAdd'\)/.test(m) && /focus\(\)/.test(m), 'trả tiêu điểm về nút Ghi Khoản');
assert(!/modal fixed inset-0|rounded-md|bg-parish-|h-9 w-full/.test(m), 'không còn class Tailwind cũ');
assert(dic.includes("'Vui lòng nhập nội dung.':'Please enter a description.'"), 'từ điển có câu lỗi mới');
console.log('OK su-kien-ghi-khoan');
