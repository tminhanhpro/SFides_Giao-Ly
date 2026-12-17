// Giai đoạn 3.4: GLV A không thấy và không sửa được dữ liệu lớp của GLV B (kiểm ở tầng dữ liệu)
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), P = require('../src/renderer/js/policy.js');
(async () => {
  const db = L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} } });
  db.setPolicy(P.create(db)); const c = db.client;
  const ad = { id: 'ad', role: 'admin', roles: ['admin'] }, tb = { id: 'tb', role: 'truong_ban_giao_ly' };
  const A = { id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] }, B = { id: 'B', role: 'giao_ly_vien', roles: ['giao_ly_vien'] }, C = { id: 'C', role: 'giao_ly_vien', roles: ['giao_ly_vien'] };

  // Quản trị dựng dữ liệu: 2 lớp, mỗi lớp 1 GLV (A→lớp1, B→lớp2), GLV C chưa được phân công
  db.setUser(ad);
  const l1 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 2' }).select().single()).data;
  assert(!(await c.from('giao_ly_phan_cong').insert([{ lop_id: l1.id, user_id: 'A', vai_tro: 'chinh' }, { lop_id: l2.id, user_id: 'B', vai_tro: 'chinh' }])).error);
  const h1 = (await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV1', lop_id: l1.id }).select().single()).data;
  const h2 = (await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV2', lop_id: l2.id }).select().single()).data;
  await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'Chưa xếp lớp' });
  await c.from('giao_ly_diem_danh').insert([{ lop_id: l1.id, hoc_vien_id: h1.id, ngay_diem_danh: '2026-12-20', ngay_hoc: '2026-12-20', co_mat: true }, { lop_id: l2.id, hoc_vien_id: h2.id, ngay_diem_danh: '2026-12-20', ngay_hoc: '2026-12-20', co_mat: true }]);
  await c.from('giao_ly_bai_hoc').insert([{ lop_id: l1.id, tieu_de: 'Bài 1' }, { lop_id: l2.id, tieu_de: 'Bài 2' }]);
  const cnt = async (t) => (await c.from(t).select('*')).data.length;
  assert.strictEqual(await cnt('giao_ly_hoc_vien'), 3);

  // Trưởng ban thấy hết
  db.setUser(tb); assert.strictEqual(await cnt('giao_ly_lop'), 2); assert.strictEqual(await cnt('giao_ly_hoc_vien'), 3);

  // GLV A: chỉ thấy lớp 1 và dữ liệu lớp 1
  db.setUser(A);
  assert.deepStrictEqual((await c.from('giao_ly_lop').select('*')).data.map(x => x.ten_lop), ['Lớp 1']);
  assert.deepStrictEqual((await c.from('giao_ly_hoc_vien').select('ho_ten')).data.map(x => x.ho_ten), ['HV1']);
  assert.strictEqual(await cnt('giao_ly_diem_danh'), 1); assert.strictEqual(await cnt('giao_ly_bai_hoc'), 1);
  // cách truy vấn của mã gốc (embed !inner) vẫn ra đúng lớp của mình
  let r = await c.from('giao_ly_lop').select('*, giao_ly_phan_cong!inner(user_id)').eq('giao_ly_phan_cong.user_id', 'A');
  assert.deepStrictEqual(r.data.map(x => x.ten_lop), ['Lớp 1']);
  // đọc thẳng bằng id lớp khác → không thấy
  assert.strictEqual((await c.from('giao_ly_hoc_vien').select('*').eq('id', h2.id)).data.length, 0);
  assert.strictEqual((await c.from('giao_ly_hoc_vien').select('*', { count: 'exact', head: true }).eq('lop_id', l2.id)).count, 0);

  // ghi dữ liệu lớp mình: được
  assert(!(await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV mới', lop_id: l1.id })).error);
  assert(!(await c.from('giao_ly_hoc_vien').update({ ghi_chu: 'ok' }).eq('id', h1.id)).error);
  assert(!(await c.from('giao_ly_diem_danh').upsert({ lop_id: l1.id, hoc_vien_id: h1.id, ngay_diem_danh: '2026-12-27', ngay_hoc: '2026-12-27', co_mat: false })).error);
  assert(!(await c.from('giao_ly_lop').update({ ghi_chu: 'g' }).eq('id', l1.id)).error);

  // ghi vào lớp người khác: bị chặn
  r = await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'Lén', lop_id: l2.id }); assert(r.error && r.error.code === '42501');
  r = await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'Không lớp' }); assert(r.error, 'GLV không tạo học viên không thuộc lớp mình');
  await c.from('giao_ly_hoc_vien').update({ ho_ten: 'HACK' }).eq('id', h2.id); // không khớp dòng nào (không thấy)
  r = await c.from('giao_ly_hoc_vien').update({ lop_id: l2.id }).eq('id', h1.id); assert(r.error && r.error.code === '42501', 'không đẩy học viên sang lớp khác');
  await c.from('giao_ly_hoc_vien').delete().eq('id', h2.id);
  r = await c.from('giao_ly_diem_danh').insert({ lop_id: l2.id, hoc_vien_id: h2.id, ngay_diem_danh: '2026-12-21', ngay_hoc: '2026-12-21' }); assert(r.error);
  r = await c.from('giao_ly_bai_hoc').upsert({ id: db.table('giao_ly_bai_hoc').filter(x => x.lop_id === l2.id)[0].id, lop_id: l2.id, tieu_de: 'đè' }); assert(r.error);
  // GLV không tạo/xóa lớp, không đổi phân công
  assert((await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp lậu' })).error);
  await c.from('giao_ly_lop').delete().eq('id', l2.id);
  assert((await c.from('giao_ly_phan_cong').insert({ lop_id: l1.id, user_id: 'A', vai_tro: 'phu' })).error);
  await c.from('giao_ly_phan_cong').delete().eq('lop_id', l1.id);
  assert((await c.from('giao_ly_lop').delete().eq('id', l1.id)).error, 'xóa lớp của mình cũng bị chặn');

  // kiểm lại bằng quản trị: lớp 2 còn nguyên, không dòng nào bị đổi
  db.setUser(ad);
  assert.strictEqual(await cnt('giao_ly_lop'), 2); assert(db.table('giao_ly_hoc_vien').some(x => x.id === h2.id && x.ho_ten === 'HV2'));
  assert.strictEqual(db.table('giao_ly_phan_cong').length, 2); assert(!db.table('giao_ly_hoc_vien').some(x => x.ho_ten === 'Lén' || x.ho_ten === 'HACK'));
  assert(db.table('giao_ly_bai_hoc').some(x => x.tieu_de === 'Bài 2'));

  // GLV B chỉ thấy lớp 2; GLV C chưa phân công thì không thấy gì
  db.setUser(B); assert.deepStrictEqual((await c.from('giao_ly_hoc_vien').select('ho_ten')).data.map(x => x.ho_ten), ['HV2']);
  db.setUser(C); assert.strictEqual(await cnt('giao_ly_lop'), 0); assert.strictEqual(await cnt('giao_ly_hoc_vien'), 0);

  // đổi phân công có hiệu lực ngay: chuyển A sang lớp 2
  db.setUser(ad); await c.from('giao_ly_phan_cong').update({ user_id: 'C' }).eq('lop_id', l1.id);
  db.setUser(A); assert.strictEqual(await cnt('giao_ly_lop'), 0);
  db.setUser(C); assert.strictEqual(await cnt('giao_ly_lop'), 1);
  // phân công tạm ngưng (active=false) không còn quyền
  db.setUser(ad); await c.from('giao_ly_phan_cong').update({ active: false }).eq('user_id', 'C');
  db.setUser(C); assert.strictEqual(await cnt('giao_ly_lop'), 0);

  // chưa đăng nhập (hệ thống) → không giới hạn
  db.setUser(null); assert.strictEqual(await cnt('giao_ly_lop'), 2);
  console.log('policy: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
