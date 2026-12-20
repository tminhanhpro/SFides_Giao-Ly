// 8.9.3b.1: máy mới nhận dữ liệu lần đầu từ màn khởi tạo (không cần quản trị tạm)
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js'), P = require('../src/renderer/js/policy.js');
const Setup = require('../src/renderer/js/setup.js'), N = require('../src/renderer/js/setup-nhan.js');
const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} }, beforeSave: S.stamp });
(async () => {
  const ad = mk(); ad.setPolicy(P.create(ad)); ad.setUser({ id: 'ad', role: 'admin', roles: ['admin'] }); const c = ad.client;
  const l1 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 2' }).select().single()).data;
  await c.from('profiles').insert([
    { id: 'ad', username: 'ad', role: 'admin', roles: ['admin'], password_hash: 'H-AD' },
    { id: 'A', username: 'a', role: 'giao_ly_vien', roles: ['giao_ly_vien'], password_hash: 'H-A' },
    { id: 'B', username: 'b', role: 'giao_ly_vien', roles: ['giao_ly_vien'], password_hash: 'H-B' }]);
  await c.from('giao_ly_phan_cong').insert([{ lop_id: l1.id, user_id: 'A' }, { lop_id: l2.id, user_id: 'B' }]);
  await c.from('giao_ly_hoc_vien').insert([{ ho_ten: 'HV1', lop_id: l1.id }, { ho_ten: 'HV2', lop_id: l2.id }]);
  const box = S.outbox(ad, P);
  const pA = await S.pack(await S.build(ad.state, box[1].opts));       // gói riêng cho GLV A
  const pFull = await S.pack(await S.build(ad.state, { forUser: undefined }));  // gói đầy đủ

  // 1. máy GLV mới: nhận gói riêng ngay từ màn khởi tạo
  const m = mk(); assert(Setup.needsSetup(m));
  const r = await N.importFirstRun(m, pA, {});
  assert.deepStrictEqual(r.users, ['a']); assert.strictEqual(r.to, 'A'); assert.strictEqual(r.full, false);
  assert(!Setup.needsSetup(m), 'xong thì không còn cần cài đặt (vào thẳng màn đăng nhập)');
  assert.deepStrictEqual(m.state.tables.giao_ly_lop.map(x => x.ten_lop), ['Lớp 1']);
  assert.deepStrictEqual(m.state.tables.profiles.map(x => x.id), ['A']);
  assert.strictEqual(S.meta(m.state).scopeUser, 'A', 'máy được nhớ là máy GLV');
  assert(!JSON.stringify(m.state).includes('H-AD') && !JSON.stringify(m.state).includes('HV2'));
  // phạm vi GLV đúng lớp
  m.setPolicy(P.create(m)); m.setUser({ id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] });
  assert.strictEqual((await m.client.from('giao_ly_lop').select('*')).data.length, 1);

  // 2. đã cài đặt rồi thì từ chối
  await assert.rejects(() => N.importFirstRun(m, pA, {}), /đã được cài đặt/);

  // 3. gói đầy đủ (máy quản trị thứ hai) nhận được, có quản trị đăng nhập được
  const m2 = mk(); const r2 = await N.importFirstRun(m2, pFull, {});
  assert.strictEqual(r2.full, true); assert(r2.users.includes('ad') && r2.users.includes('a'));
  assert(!Setup.needsSetup(m2)); assert.strictEqual(m2.state.tables.giao_ly_lop.length, 2);
  assert(!S.meta(m2.state).scopeUser);

  // 4. gói của máy GLV, tệp rác, gói không có tài khoản: từ chối, không ghi gì
  const gl = mk(); gl.setPolicy(P.create(gl)); gl.setUser({ id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] });
  await S.apply(gl.state, S.plan(gl.state, await S.unpack(pA), {}), {}, {});
  const pFromGlv = await S.pack(await S.build(gl.state, { scope: S.scopeFor(gl, P) }));
  const m3 = mk();
  await assert.rejects(() => N.importFirstRun(m3, pFromGlv, {}), /máy giáo lý viên/);
  await assert.rejects(() => N.importFirstRun(m3, new Uint8Array([1, 2, 3]), {}), /không đọc được|không phải gói/);
  const noUser = mk(); noUser.setUser({ id: 'x', role: 'admin', roles: ['admin'] });
  await noUser.client.from('giao_ly_lop').insert({ ten_lop: 'Chỉ lớp' });
  const pNo = await S.pack(await S.build(noUser.state, {}));
  await assert.rejects(() => N.importFirstRun(m3, pNo, {}), /không có tài khoản/);
  assert(Setup.needsSetup(m3) && m3.state.tables.giao_ly_lop.length === 0, 'lỗi thì không ghi gì');

  console.log('setup-nhan: tất cả test đạt');
})().catch(e => { console.error(e); process.exit(1); });
