'use strict';
/* 7.3g — Sự Kiện › vùng tab chi tiết: trạng thái đang tải / lỗi dùng .sf-state, nút Thử lại, tải nối tiếp, bắt lỗi từng tab, chống mở đôi. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), dic = rd('src/renderer/js/i18n-tu-dien.js'), css = rd('src/renderer/css/components.css');
const m = sk.slice(sk.indexOf('var paneSeq = 0'), sk.indexOf('/* ---------- TAB 1: TỔNG QUAN'));
assert(/sf-state sf-state--compact sk-pane-load" role="status"/.test(m) && /Đang tải…/.test(m) && /aria-busy/.test(m), 'đang tải: sf-state + role=status + aria-busy');
assert(/sf-state sf-state--error sk-pane-err" role="alert"/.test(m) && /id="skPaneRetry"/.test(m) && />Thử lại</.test(m), 'lỗi: sf-state--error + nút Thử lại');
assert(/paneChain/.test(m) && /my !== paneSeq/.test(m) && /catch\(ex\)/.test(m) && /Không tải được nội dung: /.test(m), 'tải nối tiếp, bỏ lần cũ, bắt lỗi bất ngờ');
for (const t of ['renderOverviewTab(pane)', 'renderAgendaTab(pane)', 'renderRosterTab(pane)', 'renderKanbanTab(pane)', 'renderBudgetTab(pane)']) assert(m.includes(t), 'giữ ' + t);
assert(!/rounded-lg bg-parish-surface p-6/.test(sk.slice(sk.indexOf('async function runDetailTab'), sk.indexOf('/* ---------- TAB 1'))), 'không còn class Tailwind cũ ở khối đang tải');
for (const t of ['Không tải được Tổng Quan: ', 'Không tải được Chương Trình: ', 'Không tải được bảng Phân Công: ', 'Tải roster thất bại: ']) assert(sk.includes("paneError(pane, '" + t), 'tab báo lỗi tải: ' + t);
assert(/STATE\._opening/.test(sk), 'chống mở đôi chi tiết');
assert(/7\.3g/.test(css) && /\.sk-pane-err/.test(css), 'có CSS mục 7.3g');
assert(dic.includes("'Thử lại':'Try again'") && dic.includes('Could not load the Program'), 'từ điển có chữ mới');
console.log('OK su-kien-vung-tab');
