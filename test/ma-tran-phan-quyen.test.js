// 8.9.9.1: ma trận phân quyền docs/ux/MA-TRAN-PHAN-QUYEN.md phải khớp mã (policy.js, rpc.js, accounts.js)
const assert = require('assert'), fs = require('fs'), path = require('path');
const Policy = require('../src/renderer/js/policy.js'), Acc = require('../src/renderer/js/accounts.js');
const L = require('../src/renderer/js/localdb.js');

const md = fs.readFileSync(path.join(__dirname, '../docs/ux/MA-TRAN-PHAN-QUYEN.md'), 'utf8');
const COLS = ['qt', 'tb', 'pb', 'bhg', 'glv', 'ht'], SYM = ['W', 'R', 'L', 'LR', '-'];
const ROLE = { qt: 'admin', tb: 'truong_ban_giao_ly', pb: 'pho_ban_giao_ly', bhg: 'bhg', glv: 'giao_ly_vien', ht: 'huynh_truong' };

// 1. đọc bảng ma trận
const M = {};
const sec = md.split('## 3. Ma trận')[1].split('\n## 4.')[0];
sec.split('\n').filter(l => /^\| [a-z-]+ \|/.test(l) && !l.startsWith('| Mã hàng')).forEach(l => {
  const c = l.split('|').slice(1, -1).map(s => s.trim());
  assert.strictEqual(c.length, 9, 'mỗi hàng phải có 9 ô: ' + c[0]);
  const cells = {}; COLS.forEach((k, i) => { cells[k] = c[2 + i]; assert(SYM.includes(cells[k]), c[0] + '/' + k + ': ký hiệu lạ "' + cells[k] + '"'); });
  M[c[0]] = cells;
});
const KEYS = ['lop', 'phan-cong', 'dang-ky', 'so-ho', 'su-kien', 'y-te', 'tk-glv', 'tk-ht', 'tk-pho-bhg', 'tk-cao', 'dong-bo', 'nhat-ky'];
assert.deepStrictEqual(Object.keys(M), KEYS, 'ma trận phải đủ và đúng thứ tự các hàng');

// 2. quyết định chủ dự án: Trưởng ban là người cao nhất trong giáo lý
const ONLY_ADMIN = ['tk-cao', 'tk-pho-bhg']; // việc chỉ Quản trị làm
KEYS.filter(k => !ONLY_ADMIN.includes(k)).forEach(k => assert.notStrictEqual(M[k].tb, '-', 'Trưởng ban phải có quyền ở hàng ' + k));
KEYS.filter(k => !ONLY_ADMIN.includes(k)).forEach(k => { if (M[k].qt === 'W') assert.strictEqual(M[k].tb, 'W', 'Trưởng ban phải làm được mọi việc Quản trị làm (trừ việc chỉ Quản trị): ' + k); });
assert.strictEqual(M['tk-glv'].tb, 'W', 'G2: Trưởng ban tạo được tài khoản GLV');
assert.strictEqual(M['so-ho'].tb, 'W', 'G5: Trưởng ban thấy Sổ hộ toàn giáo xứ');
assert.strictEqual(M['tk-cao'].tb, '-'); assert.strictEqual(M['tk-cao'].qt, 'W');

// 3. mã: ai là "manager" (ghi mọi lớp) — khớp cột hàng "lop"; chỗ lệch đã biết ghi ở PENDING
global.window = global.window || {}; const Rpc = require('../src/renderer/js/rpc.js');
const fullLop = k => M.lop[k] === 'W';
const mism = [];
COLS.forEach(k => {
  const u = { id: k, role: ROLE[k], roles: [ROLE[k]] };
  if (Policy.isManager(u) !== fullLop(k)) mism.push('policy:' + k);
  if (Rpc.isManager(u) !== fullLop(k)) mism.push('rpc:' + k);
});
assert.deepStrictEqual(mism, [], 'mã lệch ma trận (8.9.9.2 đã tách bhg khỏi manager): ' + mism.join(', '));
// 8.9.9.6 (G6): Nhật ký đồng bộ nằm trong khung Đồng bộ — ai xem được = ai Đồng bộ được (SfidesSyncUI.canSync = Rpc.isManager)
COLS.forEach(k => assert.strictEqual(M['nhat-ky'][k] === 'R', Rpc.isManager({ id: k, role: ROLE[k], roles: [ROLE[k]] }), 'nhat-ky/' + k));
assert(!Rpc.isManager({ role: 'bhg' }) && Rpc.isManager({ role: 'bhg_admin' }), 'G3: bhg chỉ xem, bhg_admin toàn quyền');

// 3b. tab Đăng ký học giáo lý (13-dang-ky.js): ai ghi / ai chỉ xem — đọc từ mã nguồn
const dk = fs.readFileSync(path.join(__dirname, '../src/renderer/js/giaoly/13-dang-ky.js'), 'utf8');
const full = JSON.parse(dk.match(/function dkglFull\(\)\{ return dkglIn\((\[[^\]]*\])\)/)[1].replace(/'/g, '"'));
const view = JSON.parse(dk.match(/function dkglViewOnly\(\)\{[^\[]*(\[[^\]]*\])/)[1].replace(/'/g, '"'));
COLS.forEach(k => {
  const w = full.includes(ROLE[k]), r = view.includes(ROLE[k]);
  assert.strictEqual(w, M['dang-ky'][k] === 'W', 'dang-ky ghi/' + k);
  assert.strictEqual(r, M['dang-ky'][k] === 'R', 'dang-ky xem/' + k);
});

// 4. accounts: ai tạo được vai trò nào (hàng tk-glv, tk-cao)
const fakeDb = role => ({ getUser: () => ({ id: 'u', role, roles: [role] }) });
COLS.forEach(k => {
  const ok = Acc.manageableRoles(fakeDb(ROLE[k]));
  assert.strictEqual(ok.includes('giao_ly_vien'), M['tk-glv'][k] === 'W', 'tk-glv/' + k);
  assert.strictEqual(ok.includes('huynh_truong'), M['tk-ht'][k] === 'W', 'tk-ht/' + k);
  assert.strictEqual(ok.includes('pho_ban_giao_ly') && ok.includes('bhg'), M['tk-pho-bhg'][k] === 'W', 'tk-pho-bhg/' + k);
  assert.strictEqual(ok.includes('truong_ban_giao_ly') || ok.includes('admin'), M['tk-cao'][k] === 'W', 'tk-cao/' + k);
});

// 5. Sổ hộ ở tầng dữ liệu: Quản trị và Trưởng ban không bị giới hạn (G5)
const db = L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} } });
db.setPolicy(Policy.create(db));
['admin', 'truong_ban_giao_ly'].forEach(r => { db.setUser({ id: 'x', role: r, roles: [r] }); assert.strictEqual(db.policy ? db.policy.scope() : Policy.create(db).scope(), null, r + ' phải thấy toàn bộ Sổ hộ'); });
// 8.9.9.5b: GLV bị giới hạn ở bảng hộ (chi tiết ở test/phan-quyen-so-ho.test.js)
db.setUser({ id: 'g', role: 'giao_ly_vien', roles: ['giao_ly_vien'] });
const sc = Policy.create(db).scope();
assert.strictEqual(typeof sc.read('households'), 'function', 'GLV phải bị giới hạn ở households');
assert.strictEqual(typeof sc.read('household_members'), 'function', 'GLV phải bị giới hạn ở household_members');
assert.strictEqual(sc.write('households', 'update', {}, {}), false, 'GLV không ghi households');
assert.strictEqual(M['so-ho'].glv, 'LR');

// 6. BHG ở tầng dữ liệu: xem được, không ghi được (G3); bhg_admin ghi được
(async () => {
  const c = db.client;
  db.setUser(null); const lop = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp thử' }).select().single()).data;
  db.setUser({ id: 'b', role: 'bhg', roles: ['bhg'] });
  assert.strictEqual((await c.from('giao_ly_lop').select('*')).data.length, 1, 'BHG xem được lớp');
  assert((await c.from('giao_ly_lop').insert({ ten_lop: 'X' })).error, 'BHG không thêm được lớp');
  assert((await c.from('giao_ly_lop').update({ ten_lop: 'Y' }).eq('id', lop.id)).error, 'BHG không sửa được lớp');
  assert((await c.from('giao_ly_lop').delete().eq('id', lop.id)).error, 'BHG không xóa được lớp');
  assert.strictEqual((await c.from('giao_ly_lop').select('*')).data.length, 1);
  db.setUser({ id: 'ba', role: 'bhg_admin', roles: ['bhg_admin'] });
  assert(!(await c.from('giao_ly_lop').update({ ten_lop: 'Z' }).eq('id', lop.id)).error, 'bhg_admin sửa được lớp');
  // 7. tạo tài khoản thật (8.9.9.3a): Quản trị tạo đủ 6 vai trò, Trưởng ban chỉ GLV + Huynh trưởng
  const mk = (r, n) => ({ full_name: 'T ' + r, username: 'user' + n, role: r, password: 'abc123' });
  db.setUser({ id: 'adm', role: 'admin', roles: ['admin'] });
  let n = 0; for (const r of ['truong_ban_giao_ly', 'pho_ban_giao_ly', 'giao_ly_vien', 'huynh_truong', 'bhg']) await Acc.create(db, mk(r, n++));
  assert.deepStrictEqual(db.table('profiles').map(p => p.role).sort(), ['bhg', 'giao_ly_vien', 'huynh_truong', 'pho_ban_giao_ly', 'truong_ban_giao_ly']);
  db.setUser({ id: 'tbx', role: 'truong_ban_giao_ly', roles: ['truong_ban_giao_ly'] });
  await Acc.create(db, mk('huynh_truong', 90)); await Acc.create(db, mk('giao_ly_vien', 91));
  for (const r of ['pho_ban_giao_ly', 'bhg', 'truong_ban_giao_ly', 'admin']) { let bad = false; try { await Acc.create(db, mk(r, 92)); } catch (e) { bad = /không có quyền/.test(e.message); } assert(bad, 'Trưởng ban không được tạo ' + r); }
  console.log('ma-tran-phan-quyen: tất cả test đạt');
  process.exit(0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
