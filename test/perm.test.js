/* 8.2 — quyền camera: Windows chỉ cần trang của app; macOS hỏi hệ thống và báo khi bị từ chối. */
const assert = require('assert'), { allowMedia } = require('../src/main/perm.js');
const U = 'file:///app/index.html';
const mac = (status, ans) => { const c = { asked: 0, denied: 0 }; return Object.assign(c, { status: () => status, ask: async () => { c.asked++; return ans; }, onDenied: () => { c.denied++; } }); };
(async () => {
  assert.strictEqual(await allowMedia('media', U, ['video'], null), true, 'Windows: camera của trang app được phép');
  assert.strictEqual(await allowMedia('media', U, ['video', 'audio'], null), false, 'không cho micro');
  assert.strictEqual(await allowMedia('media', 'https://x.com', ['video'], null), false, 'trang ngoài bị chặn');
  assert.strictEqual(await allowMedia('geolocation', U, [], null), false);
  let m = mac('granted'); assert.strictEqual(await allowMedia('media', U, ['video'], m), true); assert.strictEqual(m.asked, 0);
  m = mac('not-determined', true); assert.strictEqual(await allowMedia('media', U, ['video'], m), true); assert.strictEqual(m.asked, 1);
  m = mac('not-determined', false); assert.strictEqual(await allowMedia('media', U, ['video'], m), false);
  m = mac('denied'); assert.strictEqual(await allowMedia('media', U, ['video'], m), false); assert.strictEqual(m.denied, 1, 'hướng dẫn bật camera');
  m = mac('granted'); assert.strictEqual(await allowMedia('media', 'https://x.com', ['video'], m), false); assert.strictEqual(m.denied, 0);
  const b = require('../package.json').build.mac.extendInfo;
  assert(b && /camera/i.test(b.NSCameraUsageDescription), 'Info.plist phải có lời giải thích camera');
  console.log('perm: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
