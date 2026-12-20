'use strict';
/* 8.8.16 — tự ghi gói của máy này vào thư mục chung: chỉ ghi tệp của mình, bỏ qua khi không đổi, không ghi khi chưa chọn thư mục, nối đúng với main/preload. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const Sync = require('../src/renderer/js/sync.js');
const code = rd('src/renderer/js/sync-tu-ghi.js');

function make(dir) {
  const writes = [], root = { SfidesSync: Sync, sfSyncDir: { get: async () => dir, write: async (n, b) => { writes.push([n, b.length]); } } };
  const state = { tables: { t: [{ id: '1', ho_ten: 'A' }] }, meta: {} };
  root.SFIDES = { db: { state, flush() { } }, readFile: async () => null };
  new Function('globalThis', 'window', code.replace("typeof window !== 'undefined' ? window : globalThis", 'globalThis'))(root, undefined);
  return { root, writes, state };
}
(async () => {
  /* chưa chọn thư mục → không ghi */
  let m = make(''); m.root.SfidesAutoSync.touch(); assert.strictEqual(await m.root.SfidesAutoSync.run(true), false); assert.strictEqual(m.writes.length, 0);
  /* đã chọn: ghi đúng tên tệp của máy mình */
  m = make('/drive'); const A = m.root.SfidesAutoSync; A.touch();
  assert.strictEqual(await A.run(true), true);
  assert.strictEqual(m.writes.length, 1); assert(/^sfides-db-[a-z0-9]+\.sfides$/.test(m.writes[0][0]), 'tên ' + m.writes[0][0]); assert(m.writes[0][1] > 20);
  assert.strictEqual(A.isDirty(), false);
  /* không đổi gì → ghi lại bị bỏ qua (kể cả khi đóng app) */
  A.touch(); assert.strictEqual(await A.run(true), false); assert.strictEqual(m.writes.length, 1);
  /* có dòng mới → ghi */
  m.state.tables.t.push({ id: '2', ho_ten: 'B' }); A.touch();
  assert.strictEqual(await A.run(true), true); assert.strictEqual(m.writes.length, 2);
  /* chưa có thay đổi nào và không ép → không ghi */
  assert.strictEqual(await A.run(false), false);
  /* lỗi ghi (Drive ngắt) không ném ra ngoài */
  m.root.sfSyncDir.write = async () => { throw new Error('mất ổ'); }; m.state.tables.t.push({ id: '3' }); A.touch();
  assert.strictEqual(await A.run(true), false);
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });

/* nối dây: không đọc / không nhận gói máy khác; main chờ trang ghi xong khi đóng; preload; app.js; thứ tự nạp */
assert(!/\.read\(|\.list\(|apply\(/.test(code), 'chỉ ghi, không đọc/nhận gói khác');
const main = rd('src/main/main.js'), pre = rd('src/main/preload.js'), app = rd('src/renderer/js/app.js'), bi = rd('tools/build-index.js');
assert(/win\.on\('close'/.test(main) && /app:before-close/.test(main) && /app:close-ready/.test(main) && /setTimeout\(dong, 10000\)/.test(main) && /syncDir\.get\(\)/.test(main), 'main: chờ trang ghi trước khi đóng, tối đa 10 giây, chỉ khi có thư mục chung');
assert(/onBeforeClose/.test(pre) && /closeReady/.test(pre), 'preload');
assert(/SfidesAutoSync\.touch\(\)/.test(app), 'app.js gọi touch khi lưu');
assert(bi.indexOf('sync-tu-ghi.js') > bi.indexOf('sync.js') && bi.indexOf('sync-tu-ghi.js') < bi.indexOf('js/app.js'), 'nạp sau sync.js, trước app.js');
console.log('OK dong-bo-tu-ghi');
