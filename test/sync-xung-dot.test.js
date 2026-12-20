/* 8.9.4 — quy tắc xung đột tự động: GLV thắng ở dòng lớp, quản trị thắng dòng chung, xóa-vs-sửa giữ bản sửa mới hơn, nhật ký, sao lưu trước khi áp dụng. */
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js'), P = require('../src/renderer/js/policy.js');
const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} }, beforeSave: S.stamp });
const T = n => '2026-12-' + String(n).padStart(2, '0') + 'T08:00:00.000Z';
const row = (db, t, f) => db.state.tables[t].find(f);
(async () => {
  /* ---- dựng máy quản trị (ad) + máy GLV A nhận gói riêng ---- */
  const ad = mk(); ad.setPolicy(P.create(ad)); ad.setUser({ id: 'ad', role: 'admin', roles: ['admin'] }); const c = ad.client;
  const l1 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  await c.from('profiles').insert([{ id: 'ad', username: 'ad', role: 'admin', roles: ['admin'] }, { id: 'A', username: 'a', role: 'giao_ly_vien', roles: ['giao_ly_vien'], full_name: 'GLV A' }]);
  await c.from('giao_ly_phan_cong').insert({ lop_id: l1.id, user_id: 'A' });
  const hv = (await c.from('giao_ly_hoc_vien').insert([{ ho_ten: 'HV một', lop_id: l1.id }, { ho_ten: 'HV hai', lop_id: l1.id }, { ho_ten: 'HV ba', lop_id: l1.id }]).select()).data;
  await c.from('giao_ly_cau_hoi').insert({ noi_dung: 'Câu 1', loai: 'tn' });
  S.stamp(ad.state, T(1));
  const boxA = S.outbox(ad, P).find(x => x.to === 'A');
  const mA = mk(); mA.setPolicy(P.create(mA));
  const first = S.plan(mA.state, await S.build(ad.state, boxA.opts), {}); await S.apply(mA.state, first, {}, {});
  mA.setUser({ id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] }); S.scopeFor(mA, P); /* nhớ "máy này của GLV" */
  S.stamp(mA.state, T(1));
  assert.strictEqual(S.meta(mA.state).scopeUser, 'A');
  const aKey = id => row(mA, 'giao_ly_hoc_vien', r => r.id === id);
  const dKey = id => row(ad, 'giao_ly_hoc_vien', r => r.id === id);

  /* ---- 1. cả hai sửa cùng học viên: bản của GLV thắng, dù bản quản trị mới hơn ---- */
  aKey(hv[0].id).ho_ten = 'HV một (GLV sửa)'; S.stamp(mA.state, T(5));
  dKey(hv[0].id).ho_ten = 'HV một (quản trị sửa)'; S.stamp(ad.state, T(9));
  const pkgA = await S.build(mA.state, { scope: S.scopeFor(mA, P) });
  const P1 = S.plan(ad.state, pkgA, {});
  assert.strictEqual(P1.conflicts.length, 1); assert.strictEqual(P1.auto.length, 1);
  assert.deepStrictEqual([P1.conflicts[0].auto.rule, P1.conflicts[0].auto.pick, P1.conflicts[0].def], ['glv-lop', 'remote', 'remote']);
  assert((P1.conflicts[0].localEntry.t) > (P1.conflicts[0].remote.t), 'bản quản trị mới hơn, nhưng vẫn nhường bản GLV (khác mặc định 7.2)');

  /* ---- 2. sao lưu: gọi đúng 1 lần trước khi áp dụng; sao lưu lỗi thì không áp dụng gì ---- */
  let nb = 0;
  await assert.rejects(S.apply(ad.state, S.plan(ad.state, pkgA, {}), {}, { backup() { throw new Error('đĩa đầy'); } }), /Không sao lưu được trước khi nhập: đĩa đầy/);
  assert.strictEqual(dKey(hv[0].id).ho_ten, 'HV một (quản trị sửa)', 'sao lưu lỗi → dữ liệu không đổi');
  assert.strictEqual((S.meta(ad.state).log || []).length, 0);
  const out1 = await S.apply(ad.state, P1, { [P1.conflicts[0].k]: 'local' } /* lựa chọn tay bị bỏ qua với dòng tự xử lý */, { now: T(10), backup() { nb++; } });
  assert.strictEqual(nb, 1); assert.strictEqual(out1.auto, 1); assert.strictEqual(out1.conflictRemote, 1);
  assert.strictEqual(dKey(hv[0].id).ho_ten, 'HV một (GLV sửa)');
  const log = S.meta(ad.state).log;
  assert.strictEqual(log.length, 1);
  assert.deepStrictEqual([log[0].rule, log[0].pick, log[0].table, log[0].t, log[0].from, log[0].localAt, log[0].remoteAt], ['glv-lop', 'remote', 'giao_ly_hoc_vien', T(10), pkgA.dbId, T(9), T(5)]);
  assert(log[0].label.indexOf('HV một') === 0 || log[0].label === '', 'nhãn là tên dòng');
  /* không có gì để áp dụng thì không sao lưu */
  nb = 0; await S.apply(ad.state, S.plan(ad.state, pkgA, {}), {}, { backup() { nb++; } }); assert.strictEqual(nb, 0);

  /* ---- 3. xóa vs sửa (dòng lớp): giữ bản sửa trừ khi lệnh xóa mới hơn ---- */
  /* 3a. GLV xóa hv[1] lúc T(12); quản trị sửa lúc T(14) → giữ bản sửa */
  mA.state.tables.giao_ly_hoc_vien = mA.state.tables.giao_ly_hoc_vien.filter(r => r.id !== hv[1].id); S.stamp(mA.state, T(12));
  dKey(hv[1].id).ho_ten = 'HV hai (sửa sau)'; S.stamp(ad.state, T(14));
  /* 3b. GLV sửa hv[2] lúc T(13); quản trị xóa lúc T(16) → lệnh xóa mới hơn, xóa */
  aKey(hv[2].id).ho_ten = 'HV ba (GLV)'; S.stamp(mA.state, T(13));
  ad.state.tables.giao_ly_hoc_vien = ad.state.tables.giao_ly_hoc_vien.filter(r => r.id !== hv[2].id); S.stamp(ad.state, T(16));
  const P3 = S.plan(ad.state, await S.build(mA.state, { scope: S.scopeFor(mA, P) }), {});
  const by = id => P3.conflicts.find(x => x.key === String(id));
  assert.deepStrictEqual([by(hv[1].id).auto.rule, by(hv[1].id).auto.pick], ['sua-moi-hon', 'local']);
  assert.deepStrictEqual([by(hv[2].id).auto.rule, by(hv[2].id).auto.pick], ['sua-moi-hon', 'local']); /* local = đã xóa (T16 > T13) */
  await S.apply(ad.state, P3, {}, { now: T(17), backup() { } });
  assert.strictEqual(dKey(hv[1].id).ho_ten, 'HV hai (sửa sau)'); assert.strictEqual(dKey(hv[2].id), undefined);
  assert.deepStrictEqual(S.meta(ad.state).log.map(x => x.rule), ['glv-lop', 'sua-moi-hon', 'sua-moi-hon']);

  /* ---- 4. máy GLV nhận gói riêng của quản trị: dòng lớp → bản GLV, dòng chung → bản quản trị ---- */
  aKey(hv[0].id).ho_ten = 'HV một (GLV lần 2)'; S.stamp(mA.state, T(20));
  dKey(hv[0].id).ho_ten = 'HV một (QT lần 2)'; S.stamp(ad.state, T(22));
  row(mA, 'profiles', r => r.id === 'A').full_name = 'GLV A (tự đổi)'; S.stamp(mA.state, T(21));
  row(ad, 'profiles', r => r.id === 'A').full_name = 'GLV A (quản trị đặt)'; S.stamp(ad.state, T(19)); /* cũ hơn nhưng vẫn thắng */
  const P4 = S.plan(mA.state, await S.build(ad.state, boxA.opts), {});
  const lopC = P4.conflicts.find(x => x.table === 'giao_ly_hoc_vien'), chungC = P4.conflicts.find(x => x.table === 'profiles');
  assert.deepStrictEqual([lopC.auto.rule, lopC.def], ['glv-lop', 'local']);
  assert.deepStrictEqual([chungC.auto.rule, chungC.def], ['admin-chung', 'remote']);
  await S.apply(mA.state, P4, {}, { now: T(23), backup() { } });
  assert.strictEqual(aKey(hv[0].id).ho_ten, 'HV một (GLV lần 2)');
  assert.strictEqual(row(mA, 'profiles', r => r.id === 'A').full_name, 'GLV A (quản trị đặt)');
  assert.deepStrictEqual(S.meta(mA.state).log.map(x => x.rule).sort(), ['admin-chung', 'glv-lop']);

  /* ---- 5. hai máy cùng vai (không có quy tắc) vẫn hỏi như cũ, không ghi nhật ký tự động ---- */
  const x1 = mk(), x2 = mk();
  await x1.client.from('giao_ly_lop').insert({ id: 'L', ten_lop: 'Chung' }); S.stamp(x1.state, T(1));
  const f = S.plan(x2.state, await S.build(x1.state, {}), {}); await S.apply(x2.state, f, {}, {});
  x1.state.tables.giao_ly_lop[0].ten_lop = 'X1'; S.stamp(x1.state, T(3));
  x2.state.tables.giao_ly_lop[0].ten_lop = 'X2'; S.stamp(x2.state, T(4));
  const P5 = S.plan(x2.state, await S.build(x1.state, {}), {});
  assert.strictEqual(P5.conflicts.length, 1); assert.strictEqual(P5.auto.length, 0); assert.strictEqual(P5.conflicts[0].auto, undefined);
  assert.strictEqual(P5.conflicts[0].def, 'local', 'mặc định cũ: bản sửa sau cùng');
  const o5 = await S.apply(x2.state, P5, { [P5.conflicts[0].k]: 'remote' }, {}); /* lựa chọn tay vẫn có hiệu lực */
  assert.strictEqual(x2.state.tables.giao_ly_lop[0].ten_lop, 'X1'); assert.strictEqual(o5.auto, 0); assert.strictEqual((S.meta(x2.state).log || []).length, 0);

  /* ---- 6. nhật ký giới hạn 300 dòng ---- */
  const m = S.meta(ad.state); m.log = Array.from({ length: 299 }, (_, i) => ({ i }));
  aKey(hv[0].id).ho_ten = 'HV một (lần 3)'; S.stamp(mA.state, T(24));
  dKey(hv[0].id).ho_ten = 'HV một (QT lần 3)'; S.stamp(ad.state, T(25));
  const P6 = S.plan(ad.state, await S.build(mA.state, { scope: S.scopeFor(mA, P) }), {});
  await S.apply(ad.state, P6, {}, { now: T(26) }); assert.strictEqual(m.log.length, 300);
  dKey(hv[0].id).ho_ten = 'QT 4'; S.stamp(ad.state, T(27));
  aKey(hv[0].id).ho_ten = 'GLV 4'; S.stamp(mA.state, T(28));
  await S.apply(ad.state, S.plan(ad.state, await S.build(mA.state, { scope: S.scopeFor(mA, P) }), {}), {}, { now: T(29) });
  assert.strictEqual(m.log.length, 300); assert.strictEqual(m.log[0].i, 1, 'bỏ dòng cũ nhất'); assert.strictEqual(m.log[299].t, T(29));
  console.log('sync-xung-dot OK');
})().catch(e => { console.error(e); process.exit(1); });
