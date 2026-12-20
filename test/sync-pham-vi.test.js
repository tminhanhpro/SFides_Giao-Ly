/* 8.9.1 — gói đồng bộ của máy GLV chỉ chứa dữ liệu lớp được phân công; máy quản trị vẫn đầy đủ. */
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js'), P = require('../src/renderer/js/policy.js');
(async () => {
  const db = L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} }, beforeSave: S.stamp });
  db.setPolicy(P.create(db)); const c = db.client;
  const ad = { id: 'ad', role: 'admin', roles: ['admin'] }, A = { id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] };
  db.setUser(ad);
  const l1 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 2' }).select().single()).data;
  await c.from('giao_ly_phan_cong').insert([{ lop_id: l1.id, user_id: 'A' }, { lop_id: l2.id, user_id: 'B' }]);
  const h1 = (await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV1', lop_id: l1.id }).select().single()).data;
  const h2 = (await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV2', lop_id: l2.id }).select().single()).data;
  await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'Chưa xếp lớp' });
  await c.from('giao_ly_diem_danh').insert([{ lop_id: l1.id, hoc_vien_id: h1.id, co_mat: true }, { lop_id: l2.id, hoc_vien_id: h2.id, co_mat: true }]);
  await c.from('giao_ly_bai_hoc').insert([{ lop_id: l1.id, tieu_de: 'Bài 1' }, { lop_id: l2.id, tieu_de: 'Bài 2' }]);
  await c.from('giao_ly_de_thi').insert([{ lop_id: l1.id, ma_de: 1 }, { lop_id: null, ma_de: 2 }]);
  await c.from('profiles').insert({ id: 'A', username: 'a', role: 'giao_ly_vien', password_hash: 'SECRET-HASH' });
  await c.from('households').insert({ household_code: 'H1' });
  db.state.meta.checkin_secret = 'QR-SECRET';
  const names = pkg => pkg.rows.filter(r => r.row).map(r => r.k.split('|')[0] + ':' + (r.row.ten_lop || r.row.ho_ten || r.row.tieu_de || r.row.ma_de || r.row.id));

  /* quản trị: gói đầy đủ */
  assert.strictEqual(S.scopeFor(db, P), null);
  let full = await S.build(db.state, { scope: S.scopeFor(db, P) });
  assert(names(full).includes('giao_ly_lop:Lớp 2') && names(full).includes('profiles:A') && full.secret === 'QR-SECRET');

  /* GLV A: chỉ lớp 1 */
  db.setUser(A);
  const sc = S.scopeFor(db, P); assert.deepStrictEqual(sc.lops, [l1.id]);
  let g = await S.build(db.state, { scope: sc });
  const n = names(g);
  assert(n.includes('giao_ly_lop:Lớp 1') && n.includes('giao_ly_hoc_vien:HV1') && n.includes('giao_ly_bai_hoc:Bài 1') && n.includes('giao_ly_de_thi:1'));
  assert(!n.some(x => /Lớp 2|HV2|Bài 2|Chưa xếp|:2$/.test(x)), 'không lọt dữ liệu lớp khác / đề chung: ' + n);
  assert.strictEqual(g.rows.filter(r => r.k.startsWith('giao_ly_diem_danh|')).length, 1);
  assert(!g.rows.some(r => /^(profiles|households|giao_ly_phan_cong)\|/.test(r.k)), 'không gửi tài khoản / hộ khẩu / phân công');
  assert(!JSON.stringify(g).includes('SECRET-HASH') && g.secret === null, 'không lộ mật khẩu băm / mã QR');

  /* đăng xuất vẫn giữ giới hạn của máy GLV (không ghi gói đầy đủ khi đóng app) */
  db.setUser(null);
  const sc2 = S.scopeFor(db, P); assert(sc2 && sc2.userId === 'A');
  assert(!names(await S.build(db.state, { scope: sc2 })).includes('giao_ly_lop:Lớp 2'));
  /* thiếu Policy mà đang đăng nhập → coi là bị giới hạn (không mở rộng quyền) */
  db.setUser(ad); db.setUser(A); assert(S.scopeFor(db, { isManager: () => false }));
  /* quản trị đăng nhập lại → máy trở về gói đầy đủ */
  db.setUser(ad); assert.strictEqual(S.scopeFor(db, P), null);
  assert(names(await S.build(db.state, { scope: null })).includes('giao_ly_lop:Lớp 2'));

  /* dòng đã xóa của lớp mình vẫn được báo; changedOnly vẫn lọc */
  db.setUser(A); S.markExported(db.state, await S.build(db.state, { scope: S.scopeFor(db, P) }));
  await c.from('giao_ly_hoc_vien').delete().eq('id', h1.id);
  const part = await S.build(db.state, { changedOnly: true, scope: S.scopeFor(db, P) });
  assert(part.rows.length === 2 && part.rows.every(r => r.h === null && /^(giao_ly_hoc_vien|giao_ly_diem_danh)\|/.test(r.k)), 'xóa học viên kéo theo điểm danh của em đó; không dòng nào khác');
  console.log('sync-pham-vi: tất cả test đạt');
  return second();
})().catch(e => { console.error(e); process.exit(1); });

/* 8.9.2 — máy quản trị chỉ nhận dòng đúng quyền của người gửi */
async function second() {
  const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} }, beforeSave: S.stamp });
  const ad = mk(); ad.setPolicy(P.create(ad)); ad.setUser({ id: 'ad', role: 'admin', roles: ['admin'] });
  const c = ad.client;
  const l1 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 2' }).select().single()).data;
  await c.from('giao_ly_phan_cong').insert([{ lop_id: l1.id, user_id: 'A' }, { lop_id: l2.id, user_id: 'B' }]);
  const h1 = (await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV1', lop_id: l1.id }).select().single()).data;
  const h2 = (await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV2', lop_id: l2.id }).select().single()).data;
  /* máy GLV A: bản sao của máy quản trị rồi sửa */
  const mA = mk(); const seed = await S.build(ad.state, {});
  const planAdd = S.plan(mA.state, seed, {}); await S.apply(mA.state, planAdd, {}, {});
  mA.setPolicy(P.create(mA)); mA.setUser({ id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] });
  assert(!(await mA.client.from('giao_ly_hoc_vien').update({ ghi_chu: 'A sửa' }).eq('id', h1.id)).error);
  await mA.client.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV mới của A', lop_id: l1.id });
  const pkg = await S.build(mA.state, { scope: S.scopeFor(mA, P) });
  assert.deepStrictEqual(pkg.from, { userId: 'A', role: 'giao_ly_vien' });
  let R = S.plan(ad.state, pkg, {});
  assert.strictEqual(R.denied.length, 0, 'gói hợp lệ không bị chặn');
  assert(R.update.some(x => x.table === 'giao_ly_hoc_vien') && R.add.some(x => x.row && x.row.ho_ten === 'HV mới của A'));

  /* gói bị sửa tay: thêm dòng của lớp 2 (của B), sửa học viên lớp 2, và nhét tài khoản quản trị */
  const forged = JSON.parse(JSON.stringify(pkg));
  const row2 = Object.assign({}, ad.state.tables.giao_ly_hoc_vien.find(r => r.id === h2.id), { ghi_chu: 'bị sửa lậu' });
  forged.rows.push({ k: 'giao_ly_hoc_vien|' + h2.id, h: S.hash(row2), t: '2099-01-01', p: [S.meta(ad.state).rows['giao_ly_hoc_vien|' + h2.id].h], row: row2 });
  const hijack = { id: 'x1', ho_ten: 'Lậu', lop_id: l2.id }; forged.rows.push({ k: 'giao_ly_hoc_vien|x1', h: S.hash(hijack), t: '2099-01-01', p: [], row: hijack });
  const prof = { id: 'ad', username: 'ad', role: 'admin', password_hash: 'XYZ' }; forged.rows.push({ k: 'profiles|ad', h: S.hash(prof), t: '2099-01-01', p: [], row: prof });
  forged.rows.push({ k: 'giao_ly_hoc_vien|' + h2.id, h: null, t: '2099-01-01', p: [], row: null });
  forged.secret = 'QR-GIA';
  R = S.plan(ad.state, forged, {});
  assert.strictEqual(R.denied.length, 4, 'chặn: sửa lớp khác, thêm lớp khác, tài khoản, xóa lớp khác — thực tế ' + R.denied.length);
  assert(![].concat(R.add, R.update, R.del, R.tomb, R.conflicts).some(x => /x1|profiles/.test(x.k) || x.key === h2.id));
  assert(!R.adoptSecret && !R.secretDiffers, 'bỏ qua mã QR trong gói GLV');
  /* sau khi áp dụng, dữ liệu lớp 2 và tài khoản không đổi */
  await S.apply(ad.state, R, {}, {});
  assert(ad.state.tables.giao_ly_hoc_vien.find(r => r.id === h2.id).ghi_chu == null, 'lớp 2 không bị sửa lậu');
  assert(!ad.state.tables.giao_ly_hoc_vien.some(r => r.id === 'x1') && !ad.state.tables.profiles.some(r => r.password_hash === 'XYZ'));
  assert(ad.state.tables.giao_ly_hoc_vien.find(r => r.id === h1.id).ghi_chu === 'A sửa', 'dòng hợp lệ vẫn được áp dụng');

  /* xóa trường from → vẫn bị giới hạn nhờ nhớ máy gửi */
  const stripped = JSON.parse(JSON.stringify(forged)); delete stripped.from;
  assert.strictEqual(S.plan(ad.state, stripped, {}).denied.length >= 4, true);
  /* đổi phân công: A không còn lớp 1 → gói cũ của A bị chặn */
  await c.from('giao_ly_phan_cong').delete().eq('user_id', 'A');
  await mA.client.from('giao_ly_hoc_vien').update({ ghi_chu: 'sửa nữa' }).eq('id', h1.id);
  const R2 = S.plan(ad.state, await S.build(mA.state, { scope: S.scopeFor(mA, P) }), {});
  assert(R2.denied.length >= 1 && R2.update.length === 0 && R2.add.length === 0);
  console.log('sync-pham-vi 8.9.2: tất cả test đạt');
  process.exit(0);
}
