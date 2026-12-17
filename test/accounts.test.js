// Giai đoạn 3.3: quản lý tài khoản + phân quyền theo vai trò
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), Auth = require('../src/renderer/js/auth.js'), A = require('../src/renderer/js/accounts.js');
const bad = async (fn, re) => { try { await fn(); } catch (e) { assert(re.test(e.message), 'sai thông báo: ' + e.message); return; } assert.fail('phải báo lỗi ' + re); };
(async () => {
  const db = L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} } }); Auth.attach(db);
  const pw = await Auth.hashPassword('admin123');
  db.table('profiles').push({ id: 'ad', username: 'admin', full_name: 'QT', role: 'admin', roles: ['admin'], is_active: true, status: 'active', ...pw });
  const as = id => db.setUser(Auth.publicUser(db.table('profiles').filter(p => p.id === id)[0]));
  as('ad');

  // tạo tài khoản các vai trò
  const tb = await A.create(db, { full_name: 'Trưởng Ban', username: 'TruongBan', role: 'truong_ban_giao_ly', password: 'abc123' });
  const g1 = await A.create(db, { full_name: 'GLV Một', username: 'glv1', role: 'giao_ly_vien', password: 'abc123', phone: '0901' });
  const g2 = await A.create(db, { full_name: 'GLV Hai', username: 'glv2', role: 'giao_ly_vien', password: 'abc123' });
  await bad(() => A.create(db, { full_name: 'X', username: 'glv1', role: 'giao_ly_vien', password: 'abc123' }), /đã có/);
  await bad(() => A.create(db, { full_name: 'X', username: 'x y', role: 'giao_ly_vien', password: 'abc123' }), /Tên đăng nhập/);
  await bad(() => A.create(db, { full_name: 'X', username: 'xx1', role: 'giao_ly_vien', password: '123' }), /tối thiểu/);
  await bad(() => A.create(db, { full_name: 'X', username: 'xx1', role: 'khác', password: 'abc123' }), /không có quyền/);
  assert(db.table('profiles').filter(p => p.id === g1)[0].must_change_password === true, 'tài khoản mới buộc đổi mật khẩu');
  assert.strictEqual(A.list(db).length, 4);

  // đăng nhập được bằng mật khẩu do quản trị đặt
  assert((await Auth.login(db, 'glv1', 'abc123')).ok); as('ad');

  // GLV không quản lý được ai
  as(g1); await bad(async () => A.list(db), /không có quyền/);
  await bad(() => A.create(db, { full_name: 'X', username: 'xx2', role: 'giao_ly_vien', password: 'abc123' }), /không có quyền/);
  await bad(async () => A.setActive(db, g2, false), /không có quyền/);
  await bad(() => A.resetPassword(db, g2, 'abc999'), /không có quyền/);
  assert(A.update(db, g1, { full_name: 'GLV 1 mới' }) && db.table('profiles').filter(p => p.id === g1)[0].full_name === 'GLV 1 mới', 'tự sửa tên mình được');
  await bad(async () => A.update(db, g1, { role: 'admin' }), /Không tự đổi|không có quyền/);
  await bad(async () => A.update(db, g2, { full_name: 'hack' }), /không có quyền/);

  // Trưởng ban: chỉ quản lý GLV, không đụng quản trị/trưởng ban
  as(tb); assert.deepStrictEqual(A.list(db).map(x => x.editable ? x.username : null).filter(Boolean).sort(), ['glv1', 'glv2']);
  await bad(async () => A.setActive(db, 'ad', false), /không có quyền/);
  await bad(() => A.create(db, { full_name: 'X', username: 'xx3', role: 'admin', password: 'abc123' }), /không có quyền/);
  await bad(async () => A.update(db, g2, { role: 'admin' }), /không có quyền gán/);
  A.setActive(db, g2, false);
  as('ad'); assert((await Auth.login(db, 'glv2', 'abc123')).reason === 'locked');
  as(tb); A.setActive(db, g2, true); as('ad'); assert((await Auth.login(db, 'glv2', 'abc123')).ok);

  // đặt lại mật khẩu → mật khẩu cũ hết hiệu lực, buộc đổi
  as('ad'); await A.resetPassword(db, g1, 'moi12345');
  assert(!(await Auth.login(db, 'glv1', 'abc123')).ok); assert((await Auth.login(db, 'glv1', 'moi12345')).ok);
  assert(db.table('profiles').filter(p => p.id === g1)[0].must_change_password);
  // tự đổi mật khẩu
  await bad(() => A.changeOwnPassword(db, 'sai', 'newpass1'), /hiện tại không đúng/);
  await bad(() => A.changeOwnPassword(db, 'moi12345', 'moi12345'), /khác/);
  await bad(() => A.changeOwnPassword(db, 'moi12345', '12'), /tối thiểu/);
  await A.changeOwnPassword(db, 'moi12345', 'newpass1');
  assert(!db.table('profiles').filter(p => p.id === g1)[0].must_change_password);
  assert((await Auth.login(db, 'glv1', 'newpass1')).ok);

  // quản trị: không tự khóa, không bỏ quản trị cuối cùng
  as('ad'); await bad(async () => A.setActive(db, 'ad', false), /tự khóa/);
  await bad(async () => A.update(db, 'ad', { role: 'giao_ly_vien' }), /Không tự đổi/);
  const ad2 = await A.create(db, { full_name: 'QT2', username: 'admin2', role: 'admin', password: 'abc123' });
  as(ad2); A.setActive(db, 'ad', false); // còn admin2 → khóa admin1 được
  await bad(async () => A.update(db, 'ad', { role: 'giao_ly_vien' }), /ít nhất một quản trị/);
  A.setActive(db, 'ad', true); as('ad'); A.update(db, ad2, { role: 'giao_ly_vien' }); // đổi admin2 → GLV khi còn admin1
  await bad(async () => A.update(db, 'ad', { role: 'giao_ly_vien' }), /Không tự đổi/);
  assert(A.list(db).every(x => !('password_hash' in x)));
  console.log('accounts: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
