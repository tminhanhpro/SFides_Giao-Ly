// Giai đoạn 3.2: đăng nhập, tài khoản khóa, chống đoán mật khẩu
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), Auth = require('../src/renderer/js/auth.js');
(async () => {
  const db = L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} } }); Auth.attach(db);
  const pw = await Auth.hashPassword('mk123456');
  db.table('profiles').push({ id: 'a', username: 'glv1', full_name: 'A', role: 'giao_ly_vien', status: 'active', is_active: true, ...pw },
    { id: 'b', username: 'khoa', role: 'giao_ly_vien', status: 'locked', is_active: false, ...pw });
  let r = await Auth.login(db, ' GLV1 ', 'mk123456'); assert(r.ok && r.user.id === 'a' && !('password_hash' in r.user));
  assert(db.getUser().id === 'a');
  r = await Auth.login(db, 'khoa', 'mk123456'); assert(!r.ok && r.reason === 'locked');
  r = await Auth.login(db, 'khoa', 'sai'); assert(r.reason === 'bad', 'sai mật khẩu tài khoản khóa không lộ trạng thái khóa');
  r = await Auth.login(db, 'không-có', 'x'); assert(r.reason === 'bad');
  // chống đoán: 5 lần sai → chờ 30s, kể cả nhập đúng; hết hạn thì vào được
  Auth.resetThrottle(); const t0 = 1e6;
  for (let i = 0; i < 4; i++) assert((await Auth.login(db, 'glv1', 'sai', t0)).reason === 'bad');
  r = await Auth.login(db, 'glv1', 'sai', t0); assert(r.reason === 'throttled' && r.wait === 30);
  r = await Auth.login(db, 'glv1', 'mk123456', t0 + 10000); assert(r.reason === 'throttled' && r.wait === 20);
  r = await Auth.login(db, 'glv1', 'mk123456', t0 + 31000); assert(r.ok);
  // đăng nhập đúng xóa bộ đếm sai
  for (let i = 0; i < 4; i++) await Auth.login(db, 'glv1', 'sai', t0 + 40000);
  assert((await Auth.login(db, 'glv1', 'mk123456', t0 + 40000)).ok);
  assert((await Auth.login(db, 'glv1', 'sai', t0 + 40000)).reason === 'bad');
  console.log('login: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
