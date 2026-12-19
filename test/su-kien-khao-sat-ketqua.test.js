'use strict';
/* 7.3f4c — Sự Kiện › hộp Kết Quả Khảo Sát: .sf-modal cỡ vừa dùng SfidesModal, khối từng câu, rỗng/lỗi tải, chống bấm đôi, giữ id/truy vấn cũ. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), dic = rd('src/renderer/js/i18n-tu-dien.js'), css = rd('src/renderer/css/components.css');
const m = sk.slice(sk.indexOf('async function openSurveyResultsModal('), sk.indexOf("console.log('[SỰ KIỆN & NGOẠI KHÓA]"));
assert(m.includes("id = 'skSurveyResultModal'"), 'giữ #skSurveyResultModal');
assert(/sf-modal__box sf-modal--md/.test(m) && /SfidesModal\.open\(/.test(m) && /role','dialog'/.test(m) && /aria-modal/.test(m) && /aria-labelledby/.test(m), 'sf-modal cỡ vừa qua SfidesModal');
assert(/data-sk-close/.test(m) && /aria-label="Đóng"/.test(m), 'giữ [data-sk-close], ✕ có aria-label');
assert(/from\('giao_ly_su_kien_khao_sat_tra_loi'\)\.select\('\*'\)\.in\('cau_hoi_id', qIds\)/.test(m), 'giữ truy vấn câu trả lời');
assert(/loadErr/.test(m) && /sf-state--error/.test(m) && /sf-state--compact/.test(m) && /_busy/.test(m), 'lỗi tải, rỗng, chống bấm đôi');
assert(/toFixed\(1\)/.test(m) && /Trung bình: <b>/.test(m) && /data-no-i18n/.test(m) && /esc\(q\.noi_dung\)/.test(m), 'giữ cách tính trung bình, escape + data-no-i18n chữ người nhập');
assert(!/modal fixed inset-0|rounded-md|bg-parish-|wireModalClose|text-\[1/.test(m), 'không còn class Tailwind cũ');
assert(/7\.3f4c/.test(css) && /\.sk-sr__q\{/.test(css), 'có CSS mục 7.3f4c');
assert(dic.includes("'Chưa có câu trả lời.':'No answers yet.'") && dic.includes('Could not load the results'), 'từ điển có chữ mới');
console.log('OK su-kien-khao-sat-ketqua');
