// Giai đoạn 3.5: khóa khôi phục khẩn cấp
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), Auth = require('../src/renderer/js/auth.js'), R = require('../src/renderer/js/recovery.js'), S = require('../src/renderer/js/setup.js');
const rejects = (p, re) => assert.rejects(p, e => re.test(e.message));
(async () => {
  const db = L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} } }); Auth.attach(db);
  const prof = await S.createFirstRun(db, { parish: { parish_name: 'GX Thử' }, admin: { full_name: 'QT', username: 'quantri', password: 'matkhau1', password2: 'matkhau1' } });
  assert(!R.has(db));
  const key = await R.generate(db);
  assert(/^SFID(-[0-9A-HJKMNP-TV-Z]{5}){5}$/.test(key), key);
  assert(R.has(db) && !JSON.stringify(db.state.meta).includes(key.replace(/-/g, '').slice(4)), 'không lưu khóa dạng rõ');
  assert(await R.verify(db, key)); assert(await R.verify(db, key.toLowerCase().replace(/-/g, ' ')), 'không phân biệt hoa thường/dấu cách');
  assert(!(await R.verify(db, key.slice(0, -1) + (key.endsWith('0') ? '1' : '0'))));
  assert(!(await R.verify(db, 'rác')));
  // đọc khóa từ nội dung file
  const txt = R.fileText(db, key); assert(txt.includes(key) && txt.includes('GX Thử'));
  assert.strictEqual(R.normalize(R.extractKey(txt)), R.normalize(key));

  // người thường khác bị chặn: GLV không phải quản trị
  db.table('profiles').push({ id: 'g', username: 'glv1', role: 'giao_ly_vien', roles: ['giao_ly_vien'], ...(await Auth.hashPassword('x12345')) });
  await rejects(R.recover(db, { key: txt, username: 'glv1', password: 'moi12345' }), /Không có tài khoản quản trị/);
  await rejects(R.recover(db, { key: txt, username: 'quantri', password: '12' }), /tối thiểu/);
  assert((await Auth.login(db, 'quantri', 'matkhau1')).ok, 'lỗi đầu vào không làm đổi mật khẩu');

  // khôi phục thật sự, kể cả khi tài khoản đang bị khóa
  prof.is_active = false; prof.status = 'locked';
  const out = await R.recover(db, { key: txt, username: 'QuanTri', password: 'moi12345' });
  assert(out.newKey !== key && /^SFID/.test(out.newKey));
  Auth.resetThrottle(); assert((await Auth.login(db, 'quantri', 'moi12345')).ok && !(await Auth.login(db, 'quantri', 'matkhau1')).ok);
  // khóa cũ hết hiệu lực, khóa mới dùng được
  await rejects(R.recover(db, { key, username: 'quantri', password: 'lan2lan2' }), /không đúng/);
  assert(await R.verify(db, out.newKey));
  assert(db.table('activity_logs').some(l => l.action_type === 'recovery'));

  // chống đoán khóa: sai 5 lần → khóa 60 giây
  R.resetThrottle(); const t0 = 5e6;
  for (let i = 0; i < 5; i++) await rejects(R.recover(db, { key: 'SFID-AAAAA-AAAAA-AAAAA-AAAAA-AAAAA', username: 'quantri', password: 'abcdef' }, t0), /không đúng/);
  await rejects(R.recover(db, { key: out.newKey, username: 'quantri', password: 'abcdef' }, t0 + 1000), /quá nhiều lần/);
  const ok = await R.recover(db, { key: out.newKey, username: 'quantri', password: 'abcdef' }, t0 + 61000); assert(ok.newKey);

  // tạo lại khóa: phải là quản trị + đúng mật khẩu
  db.setUser(Auth.publicUser(prof)); await rejects(R.regenerate(db, 'sai'), /không đúng/);
  const k3 = await R.regenerate(db, 'abcdef'); assert(!(await R.verify(db, ok.newKey)) && await R.verify(db, k3));
  db.setUser({ id: 'g', role: 'giao_ly_vien', roles: ['giao_ly_vien'] }); await rejects(R.regenerate(db, 'x12345'), /Chỉ quản trị/);
  // dữ liệu chưa có khóa
  const db2 = L.create({ schema: require('../schema.json') }); await rejects(R.recover(db2, { key, username: 'a', password: 'abcdef' }), /chưa có khóa/);
  console.log('recovery: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
