/* 0.2 — bản khóa giao diện: mọi id, data-*, hàm window.* của bản gốc còn trong mã nguồn (quét tĩnh, không cần trình duyệt).
 * Quét có trình duyệt: node tools/ui-lock.js. Chủ ý thay đổi: node tools/ui-lock.js --ghi. */
const assert = require('assert'), { spawnSync } = require('child_process'), path = require('path');
const r = spawnSync(process.execPath, [path.join(__dirname, '../tools/ui-lock.js'), '--tinh'], { encoding: 'utf8' });
assert.strictEqual(r.status, 0, 'giao diện bị mất id/data-*/hàm so với bản khóa:\n' + r.stdout + r.stderr);
assert(/KHỚP 100%/.test(r.stdout));
const lock = require('../tools/ui-lock.json');
assert(lock.tinh.ids.length > 300 && lock.tinh.windowFns.includes('SFIDES') && lock.chay['tab-lop'].ids.includes('glTabsBar'), 'bản khóa phải đủ nội dung');
console.log('ui-lock: tất cả test đạt');
