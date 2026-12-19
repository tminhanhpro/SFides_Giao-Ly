'use strict';
/* 7.1b — Sự Kiện: thẻ hoạt động dùng sf-card + sf-badge; giữ .sk-card và data-sk-id. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css');
const ch = sk.slice(sk.indexOf('function cardHtml('), sk.indexOf('function calendarHtml('));
assert(/class="sk-card sf-card sf-card--interactive"/.test(ch) && /data-sk-id="/.test(ch), 'thẻ: .sk-card + sf-card--interactive + data-sk-id');
assert(/tabindex="0"/.test(ch) && /role="button"/.test(ch), 'thẻ mở được bằng bàn phím');
assert(/sf-badge sf-badge--'\+lm\.badge/.test(ch) && /sf-badge--'\+tm\.badge\+' sf-badge--dot/.test(ch), 'huy hiệu loại + trạng thái (có chấm)');
assert(!/rounded-lg|border-l-4|bg-parish-surface|text-\[18px\]/.test(ch), 'không còn class Tailwind cũ trong thẻ');
assert(/data-no-i18n class="sk-card__title"/.test(ch), 'tên hoạt động giữ data-no-i18n');
assert(/data-no-i18n><i data-lucide="map-pin"/.test(ch), 'địa điểm giữ data-no-i18n');
for (const k of ['cam_trai', 'van_nghe', 'bac_ai', 'hoc_thuat', 'do_vui', 'khac']) assert(new RegExp(k + ':\\s*\\{[^}]*badge:\'\\w+\', accent:\'--[\\w-]+\'').test(sk), 'loại ' + k + ' có badge + accent');
for (const k of ['lap_ke_hoach', 'mo_dang_ky', 'dang_dien_ra', 'hoan_thanh']) assert(new RegExp(k + ':\\s*\\{[^}]*badge:\'\\w+\'').test(sk), 'trạng thái ' + k + ' có badge');
assert(/onkeydown[^;]*Enter[^;]*' '/.test(sk) || /e\.key==='Enter' \|\| e\.key===' '/.test(sk), 'Enter/Space mở chi tiết');
assert(/\.sk-card\.sf-card\{ border-left:4px solid var\(--_c/.test(css) && /\.sk-grid\{/.test(css), 'CSS thẻ + lưới');
assert(!/#[0-9a-fA-F]{3,6}\b/.test(css.slice(css.indexOf('7.1b Sự Kiện'))), 'CSS 7.1b dùng token');
assert(/id="skListBody"/.test(sk) && /class="sk-grid"/.test(sk), 'lưới .sk-grid trong #skListBody');
console.log('OK su-kien-the');
