// 8.9.9.5b (G5): Sổ hộ ở tầng dữ liệu — GLV chỉ đọc hộ cùng giáo khu / tổ với học viên lớp mình, không ghi hộ;
// chỉ cập nhật cột sacraments của thành viên là học viên lớp mình. Quản trị, Trưởng/Phó ban không bị giới hạn; BHG thuần đọc tất cả, không ghi.
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), P = require('../src/renderer/js/policy.js');
(async () => {
  const db = L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} } });
  db.setPolicy(P.create(db)); const c = db.client;
  const U = (id, role, roles) => ({ id, role, roles: roles || [role] });
  const ad = U('ad', 'admin'), tb = U('tb', 'truong_ban_giao_ly'), pb = U('pb', 'pho_ban_giao_ly'), bhg = U('bhg', 'bhg'), bhgAd = U('bhgad', 'bhg_admin');
  const glvA = U('glvA', 'giao_ly_vien'), glvB = U('glvB', 'giao_ly_vien'), glvTrong = U('glvT', 'giao_ly_vien'), bhgGlv = U('bhgGlv', 'bhg', ['bhg', 'giao_ly_vien']);

  db.setUser(ad);
  const ins = async (t, o) => { const r = await c.from(t).insert(o).select().single(); assert(!r.error, t + ': ' + (r.error && r.error.message)); return r.data; };
  const lopA = await ins('giao_ly_lop', { ten_lop: 'A' }), lopB = await ins('giao_ly_lop', { ten_lop: 'B' }), lopT = await ins('giao_ly_lop', { ten_lop: 'Trống' });
  for (const [u, l] of [['glvA', lopA], ['glvB', lopB], ['glvT', lopT]]) await ins('giao_ly_phan_cong', { lop_id: l.id, user_id: u });
  const H = async (code, zone, grp) => ins('households', { household_code: code, head_name: 'Chủ ' + code, zone, group_unit: grp, status: 'active' });
  const h1 = await H('H1', 'K1', 'T1'), h2 = await H('H2', 'K1', 'T1'), h3 = await H('H3', 'K1', 'T2'), h4 = await H('H4', 'K2', 'T1'),
    h5 = await H('H5', 'K2', null), h6 = await H('H6', 'K3', 'T9'), h7 = await H('H7', null, null);
  const M = async (h, n) => ins('household_members', { household_id: h.id, household_code: h.household_code, full_name: n, status: 'active', sacraments: '' });
  const m1 = await M(h1, 'Con H1'), m2 = await M(h2, 'Người H2'), m3 = await M(h3, 'Người H3'), m4 = await M(h4, 'Người H4'), m6 = await M(h6, 'Người H6');
  // lớp A: một học viên ở hộ H1 (K1/T1); lớp B: một học viên ở K2 không ghi tổ, không có household_id
  await ins('giao_ly_hoc_vien', { lop_id: lopA.id, ho_ten: 'HV A', household_id: h1.id, member_id: m1.id, zone: 'K1', group_unit: 'T1' });
  await ins('giao_ly_hoc_vien', { lop_id: lopB.id, ho_ten: 'HV B', giao_khu: 'K2' });
  const names = async (u, t, f) => { db.setUser(u); const r = await c.from(t).select('*'); assert(!r.error); return r.data.map(f).sort(); };
  const hos = u => names(u, 'households', x => x.household_code), mems = u => names(u, 'household_members', x => x.full_name);
  const all = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7'];

  // 1. Quản trị, Trưởng / Phó ban, bhg_admin, BHG thuần: thấy hết
  for (const u of [ad, tb, pb, bhgAd, bhg, bhgGlv]) assert.deepStrictEqual(await hos(u), all, u.role + ' thấy toàn bộ Sổ hộ');
  assert.strictEqual((await mems(tb)).length, 5);

  // 2. GLV lớp A: cùng giáo khu K1 + tổ T1 → H1, H2 (không H3 khác tổ, không K2/K3, không hộ thiếu giáo khu)
  assert.deepStrictEqual(await hos(glvA), ['H1', 'H2']);
  assert.deepStrictEqual(await mems(glvA), ['Con H1', 'Người H2']);
  // 3. GLV lớp B: học viên ghi giáo khu K2, không ghi tổ → cả giáo khu K2 (H4, H5), không K1
  assert.deepStrictEqual(await hos(glvB), ['H4', 'H5']);
  assert.deepStrictEqual(await mems(glvB), ['Người H4']);
  // 4. GLV lớp chưa có học viên: không thấy hộ nào (nhập tay)
  assert.deepStrictEqual(await hos(glvTrong), []);
  assert.deepStrictEqual(await mems(glvTrong), []);
  // 5. danh sách hộ nạp sẵn cho form liên kết (visible) khớp quyền
  db.setUser(glvA); assert.deepStrictEqual(db.visible('households').map(x => x.household_code).sort(), ['H1', 'H2']);
  db.setUser(tb); assert.strictEqual(db.visible('households').length, 7);

  // 6. GLV không thêm, sửa, xóa hộ
  db.setUser(glvA);
  assert((await c.from('households').insert({ household_code: 'HX', head_name: 'x' })).error, 'GLV không thêm hộ');
  assert((await c.from('households').update({ head_name: 'đổi' }).eq('id', h1.id)).error, 'GLV không sửa hộ');
  assert((await c.from('households').delete().eq('id', h1.id)).error, 'GLV không xóa hộ');
  assert((await c.from('household_members').insert({ household_id: h1.id, full_name: 'Mới' })).error, 'GLV không thêm thành viên');
  assert((await c.from('household_members').update({ full_name: 'Sửa' }).eq('id', m1.id)).error, 'GLV không sửa tên thành viên');
  assert((await c.from('household_members').update({ status: 'inactive' }).eq('id', m1.id)).error, 'GLV không xóa mềm thành viên');
  assert((await c.from('household_members').update({ sacraments: 'Rửa Tội' }).eq('id', m2.id)).error, 'GLV không cập nhật thành viên không phải học viên lớp mình');
  await c.from('household_members').update({ sacraments: 'Rửa Tội' }).eq('id', m4.id); // hộ không thấy được: không dòng nào bị đổi
  assert.strictEqual(db.table('household_members').find(x => x.id === m4.id).sacraments, '', 'không đổi được thành viên hộ ngoài tầm nhìn');
  assert((await c.from('household_members').delete().eq('id', m1.id)).error, 'GLV không xóa thành viên');
  // 7. ...nhưng đồng bộ bí tích (chỉ cột sacraments, thành viên là học viên lớp mình) vẫn chạy
  const ok = await c.from('household_members').update({ sacraments: 'Rửa Tội' }).eq('id', m1.id);
  assert(!ok.error, 'GLV cập nhật sacraments của học viên lớp mình: ' + (ok.error && ok.error.message));
  assert.strictEqual(db.table('household_members').find(x => x.id === m1.id).sacraments, 'Rửa Tội');
  // GLV lớp B không cập nhật được thành viên của lớp A
  db.setUser(glvB); await c.from('household_members').update({ sacraments: 'x' }).eq('id', m1.id);
  assert.strictEqual(db.table('household_members').find(x => x.id === m1.id).sacraments, 'Rửa Tội', 'GLV B không đổi được thành viên lớp A');

  // 8. thành viên là học viên lớp mình nhưng hộ khác giáo khu (liên kết member_id, không household_id) vẫn đọc và đồng bộ được
  db.setUser(ad); await ins('giao_ly_hoc_vien', { lop_id: lopA.id, ho_ten: 'HV A2', member_id: m6.id });
  db.setUser(glvA);
  assert((await c.from('household_members').select('*').eq('id', m6.id)).data.length === 1, 'đọc được thành viên là học viên lớp mình');
  assert(!(await c.from('household_members').update({ sacraments: 'Thêm Sức' }).eq('id', m6.id)).error);
  assert.deepStrictEqual(await hos(glvA), ['H1', 'H2'], 'hộ H6 vẫn không hiện (chỉ thành viên liên kết)');

  // 9. BHG thuần và bhg_admin: ghi theo vai trò (BHG không ghi, bhg_admin ghi)
  db.setUser(bhg); assert((await c.from('households').update({ head_name: 'b' }).eq('id', h1.id)).error, 'BHG không sửa hộ');
  db.setUser(bhgAd); assert(!(await c.from('households').update({ head_name: 'Chủ H1 mới' }).eq('id', h1.id)).error, 'bhg_admin sửa được hộ');
  db.setUser(tb); assert(!(await c.from('households').update({ head_name: 'Chủ H1' }).eq('id', h1.id)).error, 'Trưởng ban sửa được hộ');
  db.setUser(bhgGlv); assert((await c.from('households').update({ head_name: 'z' }).eq('id', h1.id)).error, 'BHG kiêm GLV không sửa hộ');

  console.log('phan-quyen-so-ho: tất cả test đạt');
})().catch(e => { console.error(e); process.exit(1); });
