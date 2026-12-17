// Giai đoạn 3.1: lần chạy đầu tạo quản trị viên + thông tin giáo xứ
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), Auth = require('../src/renderer/js/auth.js'), S = require('../src/renderer/js/setup.js');
const schema = require('../schema.json');
const mk = () => { const db = L.create({ schema, backend: { load: () => null, save: () => {} } }); Auth.attach(db); return db; };
const good = () => ({ parish: { parish_name: 'Giáo xứ A', diocese_name: 'Giáo phận B', address: '1 Đường C' },
  admin: { full_name: 'Nguyễn Văn Quản', username: 'QuanTri', password: 'matkhau1', password2: 'matkhau1' } });

(async () => {
  let db = mk(); assert(S.needsSetup(db), 'db trống phải cần cài đặt');

  // kiểm tra đầu vào
  let e = S.validate({ parish: {}, admin: {} }, db);
  assert(e.parish_name && e.full_name && e.username && e.password);
  let g = good(); g.admin.password2 = 'khac'; assert(S.validate(g, db).password2);
  g = good(); g.admin.password = g.admin.password2 = '123'; assert(S.validate(g, db).password);
  g = good(); g.admin.username = 'Có dấu'; assert(S.validate(g, db).username);
  await assert.rejects(() => S.createFirstRun(db, { parish: {}, admin: {} }), /giáo xứ/);
  assert(S.needsSetup(db) && db.table('profiles').length === 0, 'lỗi thì không ghi gì');

  // tạo thành công
  const prof = await S.createFirstRun(db, good());
  assert(!S.needsSetup(db));
  assert.strictEqual(prof.username, 'quantri'); assert.deepStrictEqual(prof.roles, ['admin']);
  assert(prof.password_hash && prof.password_hash !== 'matkhau1' && prof.password_salt);
  const cfg = db.table('parish_configs').filter(r => String(r.id) === '1')[0];
  assert(cfg.parish_name === 'Giáo xứ A' && cfg.diocese_name === 'Giáo phận B' && cfg.address === '1 Đường C');
  // đăng nhập được bằng mật khẩu vừa đặt (không phân biệt hoa thường tên đăng nhập)
  let r = await db.client.auth.signInWithPassword({ email: 'QUANTRI', password: 'sai' }); assert(r.error);
  r = await db.client.auth.signInWithPassword({ email: 'QUANTRI', password: 'matkhau1' }); assert(!r.error && db.getUser().id === prof.id);

  // bản dùng thử cũ: quản trị chưa mật khẩu được nâng cấp tại chỗ, không tạo thêm tài khoản
  db = mk(); db.table('profiles').push({ id: 'old', username: 'quantri', full_name: 'Dùng thử', role: 'admin', roles: ['admin'] });
  assert(S.needsSetup(db));
  const up = await S.createFirstRun(db, good());
  assert(up.id === 'old' && db.table('profiles').length === 1 && up.password_hash);

  // tên đăng nhập trùng với người khác bị chặn
  db = mk(); db.table('profiles').push({ id: 'u', username: 'quantri', role: 'giao_ly_vien', password_hash: 'x' });
  assert(S.validate(good(), db).username);

  // đã cài đặt (setup_done) thì không hỏi lại dù không có admin
  db = mk(); db.state.meta.setup_done = 'x'; assert(!S.needsSetup(db));
  console.log('setup: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
