// 8.9.3b.3a: máy GLV mới tìm gói "-cho-<id>" của mình trong thư mục chung theo tên đăng nhập rồi nhận dữ liệu
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js'), P = require('../src/renderer/js/policy.js');
const Setup = require('../src/renderer/js/setup.js'), N = require('../src/renderer/js/setup-nhan.js'), Lich = require('../src/renderer/js/sync-lich.js');
const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} }, beforeSave: S.stamp });
// thư mục chung giả: cùng dạng với window.sfSyncDir
const fakeDir = (files, dir = 'D:\\Drive\\SFides') => {
  const reads = [];
  return { reads, get: async () => dir, list: async () => files.map(f => ({ name: f.name, size: f.bytes.length, mtime: f.mtime || 1 })), read: async n => { reads.push(n); return files.find(f => f.name === n).bytes; } };
};
(async () => {
  const ad = mk(); ad.setPolicy(P.create(ad)); ad.setUser({ id: 'ad', role: 'admin', roles: ['admin'] }); const c = ad.client;
  const l1 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 2' }).select().single()).data;
  await c.from('profiles').insert([
    { id: 'ad', username: 'ad', role: 'admin', roles: ['admin'], password_hash: 'H-AD' },
    { id: 'A', username: 'glv1', email: 'glv1@x.vn', role: 'giao_ly_vien', roles: ['giao_ly_vien'], password_hash: 'H-A' },
    { id: 'B', username: 'glv2', role: 'giao_ly_vien', roles: ['giao_ly_vien'], password_hash: 'H-B' }]);
  await c.from('giao_ly_phan_cong').insert([{ lop_id: l1.id, user_id: 'A' }, { lop_id: l2.id, user_id: 'B' }]);
  const box = S.outbox(ad, P), packOf = async (to, nm) => ({ name: nm || box.find(b => b.to === to).name, bytes: await S.pack(await S.build(ad.state, box.find(b => b.to === to).opts)) });
  const fA = await packOf('A'), fB = await packOf('B'), fAdmin = { name: S.outbox(ad, P)[0].name, bytes: await S.pack(await S.build(ad.state, box[0].opts)) };
  assert(/-cho-A\.sfides$/.test(fA.name) && /-cho-B\.sfides$/.test(fB.name));

  // 1. tìm đúng gói theo tên đăng nhập (không phân biệt hoa thường, bỏ khoảng trắng); chỉ gói của mình được nhận, gói của người khác không vào máy
  const m = mk(), dir = fakeDir([fAdmin, fB, fA]);
  const r = await N.importFromFolder(m, dir, '  GLV1 ', {});
  assert.strictEqual(r.file, fA.name); assert.deepStrictEqual(r.users, ['glv1']); assert.strictEqual(r.to, 'A');
  assert(!Setup.needsSetup(m) && S.meta(m.state).scopeUser === 'A');
  assert.deepStrictEqual(m.state.tables.giao_ly_lop.map(x => x.ten_lop), ['Lớp 1']);
  assert(!JSON.stringify(m.state).includes('H-B') && !JSON.stringify(m.state).includes('H-AD'));
  assert(!dir.reads.includes(fAdmin.name), 'không đọc gói thường của máy quản trị');

  // 2. đăng nhập bằng email cũng tìm được
  const m2 = mk(); assert.strictEqual((await N.importFromFolder(m2, fakeDir([fB, fA]), 'GLV1@x.vn', {})).to, 'A');

  // 3. không thấy tên → báo lỗi, máy vẫn còn cần cài đặt, không ghi gì
  const m3 = mk();
  await assert.rejects(() => N.importFromFolder(m3, fakeDir([fA, fB]), 'ai-do', {}), /Không tìm thấy gói dành cho "ai-do"/);
  await assert.rejects(() => N.importFromFolder(m3, fakeDir([fA, fB]), '   ', {}), /nhập tên đăng nhập/);
  await assert.rejects(() => N.importFromFolder(m3, fakeDir([fAdmin]), 'glv1', {}), /chưa có gói dành cho giáo lý viên/);
  await assert.rejects(() => N.importFromFolder(m3, fakeDir([]), 'glv1', {}), /chưa có gói/);
  await assert.rejects(() => N.importFromFolder(m3, { get: async () => '', list: async () => [], read: async () => null }, 'glv1', {}), /Chưa chọn thư mục chung/);
  assert(Setup.needsSetup(m3) && m3.state.tables.profiles.length === 0 && m3.state.tables.giao_ly_lop.length === 0);

  // 4. tệp hỏng bị bỏ qua (và được nhắc số tệp); tệp bị đổi tên sang mã người khác không được tin
  const rac = { name: 'sfides-zzz-cho-C.sfides', bytes: new Uint8Array([1, 2, 3]) };
  const m4 = mk(); assert.strictEqual((await N.importFromFolder(m4, fakeDir([rac, fA]), 'glv1', {})).to, 'A');
  const doiTen = { name: fB.name, bytes: fA.bytes };   // nội dung của A nhưng đặt tên của B
  await assert.rejects(() => N.importFromFolder(mk(), fakeDir([doiTen]), 'glv1', {}), /Không tìm thấy/);
  await assert.rejects(() => N.importFromFolder(mk(), fakeDir([rac]), 'glv1', {}), /1 tệp không đọc được/);

  // 5. gói của máy GLV (có "from") đặt tên -cho- cũng bị bỏ qua
  const gl = mk(); gl.setPolicy(P.create(gl)); gl.setUser({ id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] });
  await S.apply(gl.state, S.plan(gl.state, await S.unpack(fA.bytes), {}), {}, {});
  const fGlv = { name: fA.name, bytes: await S.pack(await S.build(gl.state, { scope: S.scopeFor(gl, P) })) };
  await assert.rejects(() => N.importFromFolder(mk(), fakeDir([fGlv]), 'glv1', {}), /Không tìm thấy/);

  // 6. tài khoản bị khóa / ngưng hoạt động: không có trong gói nên không tìm thấy
  await c.from('profiles').update({ is_active: false }).eq('id', 'B');
  const fB2 = await packOf('B');
  const lockedBox = S.outbox(ad, P); assert(!lockedBox.some(b => b.to === 'B'), 'quản trị không còn ghi gói cho người bị ngưng');
  await assert.rejects(() => N.importFromFolder(mk(), fakeDir([fB2]), 'glv2', {}), /Không tìm thấy/);

  // 7. cùng một người có hai gói (hai máy quản trị) → lấy gói mới nhất theo giờ sửa
  const cu = { name: 'sfides-m1-cho-A.sfides', bytes: fA.bytes, mtime: 100 }, moi = { name: 'sfides-m2-cho-A.sfides', bytes: fA.bytes, mtime: 900 };
  assert.strictEqual((await N.findInFolder(fakeDir([cu, moi]), 'glv1')).name, 'sfides-m2-cho-A.sfides');

  // 8. máy đã cài đặt: từ chối ngay, không đọc tệp nào
  const dir8 = fakeDir([fA]);
  await assert.rejects(() => N.importFromFolder(m, dir8, 'glv1', {}), /đã được cài đặt/);
  assert.strictEqual(dir8.reads.length, 0);

  // 9. 8.9.3b.4a: máy GLV nhận từ thư mục được bật sẵn lịch tự đồng bộ (GLV không có menu Đồng bộ để tự bật); nhận từ tệp thì không đụng tới lịch
  const sc = m.state.meta.syncSchedule;
  assert(sc && sc.enabled === true && sc.mode === 'interval' && sc.every === 30 && sc.enabledAt, 'lịch mặc định đã bật');
  const sch = Lich.create({ meta: () => m.state.meta, persist() { }, job: async () => ({}), isBusy: () => false });
  assert.strictEqual(sch.status().enabled, true); assert(sch.status().next instanceof Date, 'lịch hiểu được và có lần chạy tới');
  const mf = mk(); await N.importFirstRun(mf, fA.bytes, {}); assert(!mf.state.meta.syncSchedule, 'nhận từ tệp: không có thư mục chung nên không bật lịch');
  const mg = mk(); await N.importFirstRun(mg, fAdmin.bytes, { syncSchedule: N.DEFAULT_SCHEDULE }); assert(!mg.state.meta.syncSchedule, 'gói đầy đủ (máy quản trị thứ hai): không bật lịch');

  console.log('setup-nhan-thu-muc: tất cả test đạt');
})().catch(e => { console.error(e); process.exit(1); });
