/* 8.9.3 — máy quản trị ghi gói riêng cho từng GLV; máy GLV chỉ đọc gói đề tên mình. */
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js'), P = require('../src/renderer/js/policy.js');
const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} }, beforeSave: S.stamp });
const keys = pkg => pkg.rows.filter(r => r.row).map(r => r.k.split('|')[0]);
(async () => {
  const ad = mk(); ad.setPolicy(P.create(ad)); ad.setUser({ id: 'ad', role: 'admin', roles: ['admin'] }); const c = ad.client;
  const l1 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 2' }).select().single()).data;
  await c.from('profiles').insert([
    { id: 'ad', username: 'ad', role: 'admin', roles: ['admin'], password_hash: 'H-AD' },
    { id: 'A', username: 'a', role: 'giao_ly_vien', roles: ['giao_ly_vien'], password_hash: 'H-A' },
    { id: 'B', username: 'b', role: 'giao_ly_vien', roles: ['giao_ly_vien'], password_hash: 'H-B' },
    { id: 'K', username: 'k', role: 'giao_ly_vien', roles: ['giao_ly_vien'], password_hash: 'H-K', is_active: false },
    { id: 'G', username: 'g', role: 'giao_dan', roles: ['giao_dan'], password_hash: 'H-G' }]);
  await c.from('giao_ly_phan_cong').insert([{ lop_id: l1.id, user_id: 'A' }, { lop_id: l2.id, user_id: 'B' }]);
  await c.from('giao_ly_hoc_vien').insert([{ ho_ten: 'HV1', lop_id: l1.id }, { ho_ten: 'HV2', lop_id: l2.id }]);
  await c.from('giao_ly_cau_hoi').insert({ noi_dung: 'Câu hỏi chung', loai: 'tn' });
  await c.from('households').insert({ household_code: 'H1' });
  ad.state.meta.checkin_secret = 'QR';

  /* danh sách gói cần ghi: 1 gói chung + 1 gói cho mỗi GLV đang hoạt động (không cho quản trị, tài khoản bị khóa, giáo dân) */
  const box = S.outbox(ad, P), base = 'sfides-' + S.meta(ad.state).dbId;
  assert.deepStrictEqual(box.map(x => x.name), [base + '.sfides', base + '-cho-A.sfides', base + '-cho-B.sfides']);
  box.forEach(x => assert(/^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,100}\.sfides$/.test(x.name), 'tên hợp lệ với syncdir: ' + x.name));

  /* gói cho A: chỉ lớp 1, tài khoản của A, phân công của A, bảng dùng chung */
  const pA = await S.build(ad.state, box[1].opts);
  assert.strictEqual(pA.to, 'A'); assert.strictEqual(pA.from, null);
  const txt = JSON.stringify(pA);
  assert(!/H-AD|H-B|H-K|H-G|Lớp 2|HV2/.test(txt), 'không lộ tài khoản/lớp người khác');
  assert(/H-A/.test(txt) && /Lớp 1/.test(txt) && /HV1/.test(txt) && /Câu hỏi chung/.test(txt));
  assert(!keys(pA).includes('households') && pA.secret === 'QR');
  assert.strictEqual(pA.rows.filter(r => r.row && r.k.startsWith('giao_ly_phan_cong|')).length, 1);

  /* máy GLV A nhận gói riêng: có đủ dữ liệu lớp mình, không bị chặn */
  const mA = mk(); const R = S.plan(mA.state, pA, {});
  assert.strictEqual(R.denied.length, 0); await S.apply(mA.state, R, {}, {});
  assert.deepStrictEqual(mA.state.tables.giao_ly_lop.map(x => x.ten_lop), ['Lớp 1']);
  assert.deepStrictEqual(mA.state.tables.profiles.map(x => x.id), ['A']);
  assert.strictEqual(R.adoptSecret, true); assert.strictEqual(mA.state.meta.checkin_secret, 'QR', 'GLV nhận mã QR điểm danh dùng chung');

  /* quy tắc đọc thư mục */
  const scA = { userId: 'A' };
  assert.strictEqual(S.inboxOk(base + '-cho-A.sfides', scA), true);
  assert.strictEqual(S.inboxOk(base + '-cho-B.sfides', scA), false, 'GLV A không đọc gói của B');
  assert.strictEqual(S.inboxOk(base + '.sfides', scA), false, 'GLV không đọc gói đầy đủ của quản trị');
  assert.strictEqual(S.inboxOk('sfides-db-x-cho-AA.sfides', scA), false, 'khớp đúng cả mã, không khớp đuôi');
  assert.strictEqual(S.inboxOk('kiem-tra-may-abc.sfides', scA), false);
  assert.strictEqual(S.inboxOk(base + '-cho-A.sfides', null), false, 'quản trị không đọc tệp gửi riêng');
  assert.strictEqual(S.inboxOk('sfides-db-glv.sfides', null), true);
  assert.strictEqual(S.inboxOk('kiem-tra-may-abc.sfides', null), false);

  /* máy GLV: danh sách ghi ra chỉ có gói thu hẹp của chính mình (không tạo gói riêng cho ai) */
  mA.setPolicy(P.create(mA)); mA.setUser({ id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] });
  await mA.client.from('profiles').insert({ id: 'A2', username: 'a2', role: 'giao_ly_vien', roles: ['giao_ly_vien'] }).then(() => { }, () => { });
  const boxA = S.outbox(mA, P); assert.strictEqual(boxA.length, 1); assert(boxA[0].opts.scope && boxA[0].opts.scope.userId === 'A');
  /* quản trị: gói riêng không lọt sang GLV khác dù đổi phân công (A mất lớp 1 → gói mới của A không còn lớp 1) */
  await c.from('giao_ly_phan_cong').delete().eq('user_id', 'A');
  const pA2 = await S.build(ad.state, { forUser: 'A' });
  assert(!/HV1/.test(JSON.stringify(pA2.rows.filter(r => r.row))), 'sau khi gỡ phân công, gói mới không còn dữ liệu lớp cũ');
  console.log('sync-goi-rieng: tất cả test đạt');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
