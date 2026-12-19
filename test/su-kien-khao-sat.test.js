'use strict';
/* 7.3f4a — Sự Kiện › khối Khảo Sát: thẻ .sf-card.sk-sv, nút .sf-btn, câu hỏi có nhãn thật; giữ id/class/data-*; ngưng không kẹt nút; gửi xong xoá câu trả lời. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css');
const sv = sk.slice(sk.indexOf('async function buildSurveyBlock('), sk.indexOf('function openSurveyBuilderModal('));
for (const k of ['skSurveyCreate', 'skSurveyEdit', 'skSurveyStop', 'skSurveyResults']) assert(new RegExp('id="' + k + '" class="sf-btn ').test(sv), 'giữ #' + k + ' dùng sf-btn');
for (const k of ['skSurveyForm', 'skSurveyAnDanh']) assert(sv.includes('id="' + k + '"'), 'giữ #' + k);
assert(/skSurveyAns/.test(sv) && /data-q="/.test(sv) && /name="skq_/.test(sv), 'giữ .skSurveyAns, data-q, name skq_');
assert(/sf-card sf-card--flush sk-sv/.test(sv) && /<fieldset class="sf-field sf-check-group/.test(sv) && /<legend/.test(sv) && /for="'\+esc\(lid\)/.test(sv), 'thẻ chung, trắc nghiệm fieldset+legend, nhãn for/id');
assert(/sf-state--error" role="alert"/.test(sv) && /sf-state sf-state--compact/.test(sv), 'rỗng + lỗi dùng sf-state');
assert(/data-no-i18n class="sf-label"/.test(sv) && /data-no-i18n class="sf-check"/.test(sv), 'nội dung câu hỏi / lựa chọn data-no-i18n');
assert(/catch\(exS\)/.test(sv) && /catch\(exF\)/.test(sv) && /form\.reset\(\)/.test(sv), 'ngưng bắt ngoại lệ, gửi xong reset');
assert(/return true;\s*\n\s*}/.test(sk.slice(sk.indexOf('async function submitSurvey('), sk.indexOf('async function openSurveyResultsModal('))), 'submitSurvey trả true khi thành công');
assert(!/text-\[1[0-9]px\]|bg-parish-|rounded-lg bg-|rounded-md|text-white|border-parish|text-parish-|space-y-3/.test(sv), 'không còn class Tailwind cũ');
const c = css.slice(css.indexOf('7.3f4a Sự Kiện'));
for (const k of ['.sk-sv__form{', '.sk-sv__opts{', '.sk-sv__foot{', '.sk-sv__stop{']) assert(c.includes(k), 'CSS có ' + k);
assert(!/#[0-9a-fA-F]{3,6}\b/.test(c), 'CSS 7.3f4a dùng token');
console.log('OK su-kien-khao-sat');
