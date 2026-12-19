'use strict';
/* 8.2 — Windows phóng 125–150%: cửa sổ Electron nhỏ nhất 900 × 480 (laptop 1366×768 phóng 150% chỉ còn ~911×512 điểm CSS), cỡ chữ dùng rem (không còn px cứng 15/18/22 ở goc.css),
 * bộ kiểm trình duyệt tools/check-phong-to.js có mặt và đo ở 125% (1536×864, 1093×614) + 150% (1280×720, 911×512, 900×480), sáng và tối. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
assert(/minHeight: 480/.test(rd('src/main/main.js')), 'cửa sổ Electron minHeight 480');
const goc = rd('src/renderer/css/goc.css'), tk = rd('src/renderer/css/tokens.css');
assert(!/font-size:\s*(15|18|22)px/.test(goc), 'goc.css không còn font-size 15/18/22 px cứng');
assert(/--fs-sm:\.875rem/.test(tk) && /--fs-xl:1\.75rem/.test(tk), 'token cỡ chữ dùng rem');
const ck = rd('tools/check-phong-to.js');
assert(/dpr: 1\.25/.test(ck) && /dpr: 1\.5/.test(ck) && /911, 512/.test(ck) && /1093, 614/.test(ck), 'check-phong-to đo ở 125% và 150%');
assert(/deviceScaleFactor/.test(rd('tools/lib/khoi-dong.js')), 'khoi-dong.js nhận deviceScaleFactor');
console.log('OK phong-to');
