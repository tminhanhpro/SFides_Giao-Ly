/* 8.9.7.1 — lịch sử nhận gói (meta.sync.runs) + dữ liệu Nhật ký đồng bộ (sync-nhat-ky.js): ai gửi, lúc nào, bao nhiêu dòng, nguồn, dòng bị chặn, quyết định tự động. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js'), P = require('../src/renderer/js/policy.js'), K = require('../src/renderer/js/sync-nhat-ky.js');
const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} }, beforeSave: S.stamp });
const T = n => '2026-12-' + String(n).padStart(2, '0') + 'T08:00:00.000Z';
const row = (db, t, f) => db.state.tables[t].find(f);
(async () => {
  const ad = mk(); ad.setPolicy(P.create(ad)); ad.setUser({ id: 'ad', role: 'admin', roles: ['admin'] }); const c = ad.client;
  const l1 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 2' }).select().single()).data;
  await c.from('profiles').insert([{ id: 'ad', username: 'ad', role: 'admin', roles: ['admin'] }, { id: 'A', username: 'a', role: 'giao_ly_vien', roles: ['giao_ly_vien'], full_name: 'GLV A' }]);
  await c.from('giao_ly_phan_cong').insert({ lop_id: l1.id, user_id: 'A' });
  const hv = (await c.from('giao_ly_hoc_vien').insert([{ ho_ten: 'HV một', lop_id: l1.id }, { ho_ten: 'HV hai', lop_id: l1.id }]).select()).data;
  S.stamp(ad.state, T(1));
  const mA = mk(); mA.setPolicy(P.create(mA));
  const boxA = S.outbox(ad, P).find(x => x.to === 'A');
  await S.apply(mA.state, S.plan(mA.state, await S.build(ad.state, boxA.opts), {}), {}, {});
  mA.setUser({ id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] }); S.scopeFor(mA, P); S.stamp(mA.state, T(1));

  /* ---- chưa có gì → nhật ký rỗng ---- */
  let r0 = K.build(ad.state); assert.deepStrictEqual([r0.runs.length, r0.decisions.length, r0.totals.rows, r0.totals.denied], [0, 0, 0, 0]);
  assert.strictEqual(ad.state.meta.sync.runs, undefined, 'chưa nhận gói nào thì không có runs');

  /* ---- lần 1: GLV A thêm 1 học viên + sửa 1 học viên → quản trị nhận tự động ---- */
  await mA.client.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV ba', lop_id: l1.id });
  row(mA, 'giao_ly_hoc_vien', r => r.id === hv[0].id).ho_ten = 'HV một (GLV sửa)'; S.stamp(mA.state, T(5));
  const pk1 = await S.build(mA.state, { scope: S.scopeFor(mA, P) });
  const o1 = await S.apply(ad.state, S.plan(ad.state, pk1, {}), {}, { now: T(6), source: 'auto' });
  assert.strictEqual(o1.add, 1); assert.strictEqual(o1.update, 1);
  let rs = S.meta(ad.state).runs; assert.strictEqual(rs.length, 1);
  assert.deepStrictEqual([rs[0].t, rs[0].source, rs[0].by, rs[0].add, rs[0].update, rs[0].del, rs[0].conflict, rs[0].auto, rs[0].denied], [T(6), 'auto', 'A', 1, 1, 0, 0, 0, 0]);
  assert.strictEqual(rs[0].from, S.meta(mA.state).dbId, 'ghi mã máy gửi');

  /* ---- lần 2: cả hai cùng sửa → tự xử lý theo quy tắc (vào log), nguồn \"Bấm tay\" mặc định ---- */
  row(mA, 'giao_ly_hoc_vien', r => r.id === hv[1].id).ho_ten = 'HV hai (GLV sửa)'; S.stamp(mA.state, T(7));
  row(ad, 'giao_ly_hoc_vien', r => r.id === hv[1].id).ho_ten = 'HV hai (quản trị sửa)'; S.stamp(ad.state, T(8));
  const pk2 = await S.build(mA.state, { scope: S.scopeFor(mA, P) });
  const P2 = S.plan(ad.state, pk2, {}); assert.strictEqual(P2.conflicts.length, 1);
  const o2 = await S.apply(ad.state, P2, {}, { now: T(9) });
  assert.strictEqual(o2.auto, 1);
  rs = S.meta(ad.state).runs; assert.strictEqual(rs.length, 2);
  assert.deepStrictEqual([rs[1].source, rs[1].conflict, rs[1].auto, rs[1].add + rs[1].update], ['manual', 1, 1, 0]);

  /* ---- lần 3: GLV A đẩy dòng của lớp KHÔNG được phân công → bị chặn, vẫn ghi vào lịch sử ---- */
  const pk3 = await S.build(mA.state, { scope: S.scopeFor(mA, P) });
  const lau = { id: 'LAU', ho_ten: 'Lậu', lop_id: l2.id }; pk3.rows = pk3.rows.concat([{ k: 'giao_ly_hoc_vien|LAU', h: S.hash(lau), t: T(10), p: [], row: lau }]);
  const P3 = S.plan(ad.state, pk3, {});
  assert.strictEqual(P3.denied.length, 1); await S.apply(ad.state, P3, {}, { now: T(11), source: 'run-now' }); rs = S.meta(ad.state).runs;
  assert.deepStrictEqual([rs[rs.length - 1].denied, rs[rs.length - 1].source, rs[rs.length - 1].add], [1, 'run-now', 0]); assert(!row(ad, 'giao_ly_hoc_vien', r => r.id === 'LAU'), 'dòng ngoài quyền không được áp dụng');

  /* ---- không có thay đổi gì thì không ghi thêm ---- */
  const before = S.meta(ad.state).runs.length;
  await S.apply(ad.state, S.plan(ad.state, await S.build(mA.state, { scope: S.scopeFor(mA, P) }), {}), {}, { now: T(12) });
  assert.strictEqual(S.meta(ad.state).runs.length, before, 'gói không đổi gì → không thêm dòng lịch sử');

  /* ---- build(): sắp mới nhất trước, tên người gửi tra từ bảng tài khoản, nhãn nguồn ---- */
  const R = K.build(ad.state);
  assert(R.runs.length >= 2 && R.runs[0].t >= R.runs[R.runs.length - 1].t, 'mới nhất trước');
  const first = R.runs.find(x => x.t === T(6));
  assert.deepStrictEqual([first.who, first.userId, first.sourceText, first.rows], ['GLV A', 'A', 'Tự động', 2]);
  assert.strictEqual(R.runs.find(x => x.t === T(9)).sourceText, 'Bấm tay');
  assert.strictEqual(R.decisions.length, 1); const d = R.decisions[0];
  assert.deepStrictEqual([d.tableName, d.rule, d.pick, d.who, d.pickText], ['Học viên', 'glv-lop', 'remote', 'GLV A', 'Lấy bản từ máy gửi']);
  assert.strictEqual(d.ruleText, 'Dòng của lớp: bản của giáo lý viên được phân công'); assert(d.label.indexOf('HV hai') === 0, 'nhãn dòng: ' + d.label);
  assert.strictEqual(R.totals.runs, R.runs.length); assert.strictEqual(R.totals.rows, R.runs.reduce((a, x) => a + x.rows, 0));
  assert.strictEqual(K.build(ad.state, { who: id => id === 'A' ? 'Cô Lan' : '' }).runs.find(x => x.t === T(6)).who, 'Cô Lan', 'who() ưu tiên hơn bảng tài khoản');
  assert.strictEqual(K.build(ad.state, { limit: 1 }).runs.length, 1); assert.strictEqual(K.build(ad.state, { since: T(8) }).runs.every(x => x.t >= T(8)), true);
  assert.strictEqual(K.tableName('giao_ly_lop'), 'Lớp'); assert.strictEqual(K.tableName('bang_la'), 'bang_la');
  assert.deepStrictEqual(K.build({ tables: {}, meta: {} }).runs, [], 'máy chưa có meta.sync cũng không lỗi');

  /* ---- giới hạn 200 lần ---- */
  const m = S.meta(ad.state); m.runs = []; for (let i = 0; i < 205; i++) m.runs.push({ t: T(1), add: 1 });
  await mA.client.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV bốn', lop_id: l1.id }); S.stamp(mA.state, T(13));
  await S.apply(ad.state, S.plan(ad.state, await S.build(mA.state, { scope: S.scopeFor(mA, P) }), {}), {}, { now: T(14) });
  assert.strictEqual(S.meta(ad.state).runs.length, 200, 'chỉ nhớ 200 lần gần nhất');

  /* ---- nối dây: 3 chỗ gọi apply đều truyền nguồn; module có trong build-index và npm test ---- */
  const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert(/source:\s*\(force \? 'run-now' : 'auto'\)/.test(rd('src/renderer/js/sync-tu-nhan.js')));
  assert(/source:\s*'manual'/.test(rd('src/renderer/js/sync-import-ui.js'))); assert(/source:'manual'/.test(rd('src/renderer/js/sync-folder-ui.js')));
  assert(rd('tools/build-index.js').includes("'js/sync-nhat-ky.js'"), 'sync-nhat-ky.js có trong build-index.js');
  assert(rd('package.json').includes('node test/sync-nhat-ky.test.js'), 'test có trong npm test');
  console.log('sync-nhat-ky OK');
})().catch(e => { console.error(e); process.exit(1); });
