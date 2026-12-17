// core.js phải cung cấp đủ tên trong hợp đồng; đăng nhập bằng mật khẩu băm hoạt động
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const L = require('../src/renderer/js/localdb.js'), Auth = require('../src/renderer/js/auth.js');
const code = fs.readFileSync(path.join(__dirname, '../src/renderer/js/core.js'), 'utf8');
const window = {};
vm.runInNewContext(code, { window, document: {}, console, setTimeout, crypto });
for (const n of require('../tools/core-contract.json').globals) assert(n in window, 'core.js thiếu: ' + n);

window.setUser = null;
window.SfidesCore.setUser({ roles: ['giao_ly_vien'] });
assert(window.isGLV() && !window.isBGL() && window.gxCanSeeGiaoLy());
assert.strictEqual(window.gxXlsxCell('=1+1'), "'=1+1");
assert.strictEqual(window.gxXlsxCell('A &amp; B'), 'A & B');

(async () => {
  const db = L.create({ schema: require('../schema.json') }); Auth.attach(db);
  db.table('profiles').push({ id: 'u1', username: 'glv1', role: 'giao_ly_vien', ...(await Auth.hashPassword('mk 123456')) });
  let r = await db.client.auth.signInWithPassword({ email: 'GLV1', password: 'sai' });
  assert(r.error && !db.getUser());
  r = await db.client.auth.signInWithPassword({ email: 'GLV1', password: 'mk 123456' });
  assert(!r.error && db.getUser().id === 'u1' && !('password_hash' in r.data.user));
  console.log('core: tất cả test đạt');
  process.exit(0);
})();
