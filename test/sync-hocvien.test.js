/* 7.5 — hai máy cùng sửa một học viên: không mất dữ liệu, không im lặng ghi đè, rồi hội tụ về cùng một bản. */
const assert = require('assert'), L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js');
const schema = require('../schema.json'), mk = () => L.create({ schema, beforeSave: S.stamp });
const wait = ms => new Promise(r => setTimeout(r, ms));
const rt = async p => S.unpack(await S.pack(p));
const T = 'giao_ly_hoc_vien';
const hv = (d, id) => d.table(T).find(r => r.id === id);
const mem = d => ({ id: d.state.meta.sync.dbId });
async function edit(d, id, patch) { await d.client.from(T).update(patch).eq('id', id); d.flush(); await wait(4); }
/* A gửi bản đầy đủ cho B (xem trước → chọn → áp dụng) */
async function send(from, to, pick) {
  from.flush();
  const P = S.plan(to.state, await rt(await S.build(from.state, {})), { checkUnique: (t, r) => to.checkUnique(t, r, r.id) });
  const out = await S.apply(to.state, P, pick || {});
  to.flush(); return { P, out };
}
const snap = d => JSON.stringify(d.table(T).slice().sort((a, b) => a.id < b.id ? -1 : 1).map(r => { const c = { ...r }; delete c.updated_at; return c; }));

(async () => {
  const A = mk(), B = mk();
  const lop = (await A.client.from('giao_ly_lop').insert({ ten_lop: 'Rước Lễ 1' }).select().single()).data;
  const h1 = (await A.client.from(T).insert({ lop_id: lop.id, ho_ten: 'Nguyễn Văn An', ten_thanh: 'Phêrô', sdt_cha: '0900000001' }).select().single()).data;
  const h2 = (await A.client.from(T).insert({ lop_id: lop.id, ho_ten: 'Trần Thị Bé', ten_thanh: 'Maria' }).select().single()).data;
  A.flush(); await wait(4);
  await send(A, B);
  assert.strictEqual(snap(A), snap(B), 'ban đầu hai máy giống nhau');

  /* a. mỗi máy sửa một học viên khác nhau → trộn tự động, không hỏi */
  await edit(A, h1.id, { sdt_cha: '0911111111' });
  await edit(B, h2.id, { ten_thanh: 'Anna' });
  let r = await send(B, A); assert.strictEqual(r.P.conflicts.length, 0); assert.strictEqual(r.P.update.length, 1);
  r = await send(A, B); assert.strictEqual(r.P.conflicts.length, 0);
  assert.strictEqual(snap(A), snap(B));
  assert.strictEqual(hv(A, h1.id).sdt_cha, '0911111111'); assert.strictEqual(hv(A, h2.id).ten_thanh, 'Anna');

  /* b. cùng sửa MỘT học viên, khác cột → vẫn báo xung đột, thấy rõ từng cột, không mất giá trị nào */
  await edit(A, h1.id, { dia_chi: '12 Lê Lợi' });
  await edit(B, h1.id, { ghi_chu: 'Nghỉ 2 buổi' });
  let P = S.plan(A.state, await rt(await S.build(B.state, {})), {});
  assert.strictEqual(P.conflicts.length, 1);
  const cols = P.conflicts[0].changes.map(c => c.col).sort();
  assert.deepStrictEqual(cols, ['dia_chi', 'ghi_chu']);
  assert.strictEqual(hv(A, h1.id).dia_chi, '12 Lê Lợi', 'xem trước không đổi dữ liệu');
  assert.strictEqual(hv(A, h1.id).ghi_chu == null, true);
  /* chọn bản máy B ở A, rồi A gửi lại cho B → hai máy giống hệt */
  await S.apply(A.state, P, { [P.conflicts[0].k]: 'remote' }); A.flush();
  assert.strictEqual(hv(A, h1.id).ghi_chu, 'Nghỉ 2 buổi');
  r = await send(A, B); assert.strictEqual(r.P.conflicts.length, 0);
  assert.strictEqual(snap(A), snap(B));
  r = await send(B, A); assert.strictEqual(r.P.total, 0, 'đã hội tụ, không còn gì để nhập');

  /* c. cùng sửa MỘT cột của cùng học viên → mặc định lấy bản sửa sau; chọn "giữ máy này" thì lan sang máy kia */
  await edit(A, h2.id, { ho_ten: 'Trần Thị Bé (A)' });
  await edit(B, h2.id, { ho_ten: 'Trần Thị Bé (B)' });
  P = S.plan(A.state, await rt(await S.build(B.state, {})), {});
  assert.strictEqual(P.conflicts[0].def, 'remote');
  await S.apply(A.state, P, { [P.conflicts[0].k]: 'local' }); A.flush();
  assert.strictEqual(hv(A, h2.id).ho_ten, 'Trần Thị Bé (A)');
  r = await send(A, B); assert.strictEqual(r.P.conflicts.length, 0); assert.strictEqual(r.P.update.length, 1);
  assert.strictEqual(hv(B, h2.id).ho_ten, 'Trần Thị Bé (A)'); assert.strictEqual(snap(A), snap(B));

  /* d. một máy xóa, máy kia sửa → xung đột (xóa vs sửa), không tự xóa mất dữ liệu mới sửa */
  await A.client.from(T).delete().eq('id', h1.id); A.flush(); await wait(4);
  await edit(B, h1.id, { sdt_cha: '0922222222' });
  P = S.plan(B.state, await rt(await S.build(A.state, {})), {});
  assert.strictEqual(P.conflicts.length, 1); assert.strictEqual(P.conflicts[0].row, null, 'bản trong gói là bản đã xóa');
  assert.strictEqual(P.del.length, 0);
  await S.apply(B.state, P, { [P.conflicts[0].k]: 'local' }); B.flush();     /* giữ học viên (bản đã sửa) */
  assert.strictEqual(hv(B, h1.id).sdt_cha, '0922222222');
  r = await send(B, A);                                                       /* A nhận lại: học viên "sống lại" vì B chủ động giữ */
  assert.strictEqual(r.P.conflicts.length, 0);
  assert.strictEqual(hv(A, h1.id).sdt_cha, '0922222222'); assert.strictEqual(snap(A), snap(B));

  /* e. ba máy: C sửa, nhận qua A rồi tới B (gói đi vòng) vẫn hội tụ, không xung đột giả */
  const C = mk(); await send(A, C);
  await edit(C, h2.id, { dia_chi: 'Giáo khu Thánh Tâm' });
  await send(C, A); await send(A, B);
  r = await send(B, C); assert.strictEqual(r.P.conflicts.length, 0);
  assert.strictEqual(snap(A), snap(B)); assert.strictEqual(snap(B), snap(C));
  assert.strictEqual(hv(B, h2.id).dia_chi, 'Giáo khu Thánh Tâm');

  console.log('sync-hocvien: tất cả test đạt (5 tình huống)');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
