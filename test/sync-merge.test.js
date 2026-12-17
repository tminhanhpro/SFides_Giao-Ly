/* 7.2 — nhập gói đồng bộ: thêm, sửa, xóa, xung đột, trùng khóa, tệp, gói hỏng. */
const assert = require('assert'), L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js');
const schema = require('../schema.json');
const mk = () => L.create({ schema, beforeSave: S.stamp });
const wait = ms => new Promise(r => setTimeout(r, ms));
const roundtrip = async pkg => S.unpack(await S.pack(pkg));
async function sendTo(from, to, changedOnly, o) {
  from.flush();
  const pkg = await roundtrip(await S.build(from.state, { changedOnly }, o && o.read));
  if (changedOnly) S.markExported(from.state, pkg);
  const P = S.plan(to.state, pkg, { checkUnique: (t, r) => to.checkUnique(t, r, r.id) });
  return { P, pkg };
}
(async () => {
  const A = mk(), B = mk();
  const lop = (await A.client.from('giao_ly_lop').insert({ ten_lop: 'X' }).select().single()).data;

  /* 1. thêm mới */
  let { P } = await sendTo(A, B, false);
  assert(P.add.some(i => i.key === String(lop.id)), 'phải có dòng thêm');
  assert.strictEqual(P.conflicts.length, 0);
  let out = await S.apply(B.state, P, {});
  assert(out.add >= 1);
  assert.strictEqual(B.table('giao_ly_lop').find(r => r.id === lop.id).ten_lop, 'X');
  ({ P } = await sendTo(A, B, false));
  assert.strictEqual(P.total, 0, 'nhập lại gói cũ không còn gì để làm'); assert(P.same > 0);

  /* 2. B sửa → A nhận (đi thẳng, không xung đột) */
  await wait(5);
  await B.client.from('giao_ly_lop').update({ ten_lop: 'X-B' }).eq('id', lop.id);
  ({ P } = await sendTo(B, A, true));
  assert.strictEqual(P.update.length, 1); assert.strictEqual(P.conflicts.length, 0);
  await S.apply(A.state, P, {});
  assert.strictEqual(A.table('giao_ly_lop')[0].ten_lop, 'X-B');
  ({ P } = await sendTo(B, A, false)); assert.strictEqual(P.total, 0);

  /* 3. cả hai cùng sửa → xung đột, không ghi đè im lặng */
  await A.client.from('giao_ly_lop').update({ ten_lop: 'X-A2' }).eq('id', lop.id);
  A.flush(); await wait(5);
  await B.client.from('giao_ly_lop').update({ ten_lop: 'X-B2' }).eq('id', lop.id);
  ({ P } = await sendTo(B, A, false));
  assert.strictEqual(P.conflicts.length, 1);
  const c = P.conflicts[0];
  assert.strictEqual(c.def, 'remote', 'B sửa sau nên mặc định lấy bản B');
  assert(c.changes.some(x => x.col === 'ten_lop' && x.local === 'X-A2' && x.remote === 'X-B2'));
  assert.strictEqual(A.table('giao_ly_lop')[0].ten_lop, 'X-A2', 'chưa áp dụng thì chưa đổi');
  out = await S.apply(A.state, P, { [c.k]: 'local' });
  assert.strictEqual(out.conflictLocal, 1);
  assert.strictEqual(A.table('giao_ly_lop')[0].ten_lop, 'X-A2');
  /* A giữ bản mình → gửi lại cho B thì B nhận thẳng, hết xung đột */
  ({ P } = await sendTo(A, B, true));
  assert.strictEqual(P.conflicts.length, 0); assert.strictEqual(P.update.length, 1);
  await S.apply(B.state, P, {});
  assert.strictEqual(B.table('giao_ly_lop')[0].ten_lop, 'X-A2');

  /* 3b. xung đột chọn bản trong gói */
  await A.client.from('giao_ly_lop').update({ ten_lop: 'A3' }).eq('id', lop.id);
  A.flush(); await wait(5);
  await B.client.from('giao_ly_lop').update({ ten_lop: 'B3' }).eq('id', lop.id);
  ({ P } = await sendTo(B, A, false));
  out = await S.apply(A.state, P, { [P.conflicts[0].k]: 'remote' });
  assert.strictEqual(out.conflictRemote, 1); assert.strictEqual(A.table('giao_ly_lop')[0].ten_lop, 'B3');
  ({ P } = await sendTo(A, B, false)); assert.strictEqual(P.conflicts.length, 0);

  /* 4. xóa ở B → A xóa theo; gói cũ không làm dòng "sống lại" */
  A.flush();
  const stale = await roundtrip(await S.build(A.state, {}));
  await B.client.from('giao_ly_lop').delete().eq('id', lop.id);
  ({ P } = await sendTo(B, A, false));
  assert.strictEqual(P.del.length, 1);
  await S.apply(A.state, P, {});
  assert.strictEqual(A.table('giao_ly_lop').length, 0);
  const Pold = S.plan(A.state, stale, {});
  assert.strictEqual(Pold.add.length + Pold.update.length, 0, 'không sống lại');
  assert(Pold.keep >= 1);

  /* 5. tệp hỏng / bảng lạ / sai hàm băm */
  A.flush();
  const l2 = (await A.client.from('giao_ly_lop').insert({ ten_lop: 'Y' }).select().single()).data;
  A.flush();
  const pk = await roundtrip(await S.build(A.state, {}));
  const r = pk.rows.find(x => x.row && x.row.ten_lop === 'Y'); r.row.ten_lop = 'Y-bị-sửa';
  pk.rows.push({ k: 'bang_la|1', h: 'a', t: 'x', p: [], row: { id: '1' } });
  pk.rows.push({ k: 'khong-co-gach', h: 'a', t: 'x', p: [], row: {} });
  const Pb = S.plan(B.state, pk, {});
  assert(Pb.bad.length >= 2 && Pb.unknownTable === 1);
  assert(!Pb.add.some(i => i.row.ten_lop === 'Y-bị-sửa'));

  /* 6. trùng khóa duy nhất: hai máy cùng tạo tài khoản "glv1" */
  const prof = (id) => ({ id, username: 'glv1', full_name: 'GLV', role: 'giao_ly_vien', status: 'active', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' });
  A.table('profiles').push(prof('11111111-1111-4111-8111-111111111111'));
  B.table('profiles').push(prof('22222222-2222-4222-8222-222222222222'));
  ({ P } = await sendTo(A, B, false));
  assert(P.blocked.some(i => i.row.username === 'glv1'), 'phải chặn trùng username');
  out = await S.apply(B.state, P, {});
  assert.strictEqual(B.table('profiles').filter(x => x.username === 'glv1').length, 1);

  /* 7. tệp đính kèm + khóa QR */
  const C = mk(), D = mk();
  C.state.meta.files = { 'anh/a.png': { mime: 'image/png', size: 3, updated_at: '2026-12-01T00:00:00Z' } };
  C.state.meta.checkin_secret = 'bi-mat-C';
  C.flush();
  const pkg = await roundtrip(await S.build(C.state, {}, async () => new Uint8Array([1, 2, 3])));
  const Pf = S.plan(D.state, pkg, {});
  assert.strictEqual(Pf.files.length, 1); assert(Pf.adoptSecret);
  const saved = {};
  out = await S.apply(D.state, Pf, {}, { writeFile: async (k, b) => { saved[k] = Array.from(b); } });
  assert.deepStrictEqual(saved['anh/a.png'], [1, 2, 3]);
  assert.strictEqual(D.state.meta.checkin_secret, 'bi-mat-C');
  assert.strictEqual(S.plan(D.state, pkg, {}).files.length, 0, 'tệp đã có thì không ghi lại');
  D.state.meta.checkin_secret = 'khac';
  assert(S.plan(D.state, pkg, {}).secretDiffers);

  console.log('sync-merge: tất cả test đạt');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
