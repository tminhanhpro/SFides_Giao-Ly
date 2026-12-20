// 8.9.9.5a (G7): bảng sự kiện ở tầng dữ liệu — GLV / Huynh trưởng chỉ thấy và sửa hoạt động được giao; y tế chỉ Huynh trưởng; BHG không thấy sự kiện
const assert = require('assert');
const L = require('../src/renderer/js/localdb.js'), P = require('../src/renderer/js/policy.js');
(async () => {
  const db = L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} } });
  db.setPolicy(P.create(db)); const c = db.client;
  const U = (id, role, roles) => ({ id, role, roles: roles || [role] });
  const ad = U('ad', 'admin'), tb = U('tb', 'truong_ban_giao_ly'), pb = U('pb', 'pho_ban_giao_ly'), bhg = U('bhg', 'bhg'), bhgAd = U('bhgad', 'bhg_admin');
  const glvPT = U('glvPT', 'giao_ly_vien'), glvTask = U('glvTask', 'giao_ly_vien'), glvKhac = U('glvKhac', 'giao_ly_vien');
  const htPhuTrach = U('htPT', 'huynh_truong'), htRoster = U('htRos', 'huynh_truong'), htKhac = U('htKhac', 'huynh_truong'), thuQuy = U('tq', 'giao_ly_vien');
  const bhgGlv = U('bhgGlv', 'bhg', ['bhg', 'giao_ly_vien']);

  db.setUser(ad);
  const ins = async (t, o) => { const r = await c.from(t).insert(o).select().single(); assert(!r.error, t + ': ' + (r.error && r.error.message)); return r.data; };
  const s1 = await ins('giao_ly_su_kien', { ten: 'Trại hè', nguoi_phu_trach_id: 'glvPT', thu_quy_id: 'tq' });
  const s2 = await ins('giao_ly_su_kien', { ten: 'Hành hương', nguoi_phu_trach_id: 'htPT' });
  const s3 = await ins('giao_ly_su_kien', { ten: 'Không ai được giao' });
  const hv = await ins('giao_ly_hoc_vien', { ho_ten: 'HV' });
  const tv1 = await ins('giao_ly_su_kien_thanh_vien', { su_kien_id: s1.id, hoc_vien_id: hv.id, huynh_truong_phu_trach_id: 'htRos' });
  const tv2 = await ins('giao_ly_su_kien_thanh_vien', { su_kien_id: s2.id, hoc_vien_id: hv.id });
  const tv3 = await ins('giao_ly_su_kien_thanh_vien', { su_kien_id: s3.id, hoc_vien_id: hv.id });
  const task1 = await ins('giao_ly_su_kien_task', { su_kien_id: s1.id, ten: 'Mua nước' });
  const task3 = await ins('giao_ly_su_kien_task', { su_kien_id: s3.id, ten: 'Việc khác' });
  assert(!(await c.from('giao_ly_su_kien_task_nguoi_nhan').insert([{ task_id: task1.id, profile_id: 'glvTask' }, { task_id: task3.id, profile_id: 'ad' }])).error);
  await ins('giao_ly_su_kien_thu_chi', { su_kien_id: s1.id, loai: 'chi', noi_dung: 'Mua gạo', so_tien: 1000 });
  await ins('giao_ly_su_kien_thu_chi', { su_kien_id: s3.id, loai: 'chi', noi_dung: 'Khác', so_tien: 5 });
  assert(!(await c.from('giao_ly_su_kien_y_te').insert([{ thanh_vien_id: tv1.id, thong_tin_y_te: { di_ung: 'x' } }, { thanh_vien_id: tv2.id, thong_tin_y_te: {} }, { thanh_vien_id: tv3.id, thong_tin_y_te: {} }])).error);
  const ks = await ins('giao_ly_su_kien_khao_sat', { su_kien_id: s1.id, ten: 'KS' });
  await ins('giao_ly_su_kien_khao_sat_cau_hoi', { khao_sat_id: ks.id, noi_dung: 'Câu?', loai: 'text' });

  const ten = async (t, col) => (await c.from(t).select('*')).data.map(x => x[col]).sort();
  const dem = async t => (await c.from(t).select('*')).data.length;

  // Ban Giáo Lý + bhg_admin: thấy hết
  for (const u of [ad, tb, pb, bhgAd]) { db.setUser(u); assert.strictEqual(await dem('giao_ly_su_kien'), 3, u.id); assert.strictEqual(await dem('giao_ly_su_kien_y_te'), 3, u.id); assert.strictEqual(await dem('giao_ly_su_kien_thu_chi'), 2, u.id); }

  // BHG (chỉ xem): không thấy sự kiện, y tế, thu chi...; vẫn thấy lớp / học viên
  db.setUser(bhg);
  for (const t of ['giao_ly_su_kien', 'giao_ly_su_kien_thanh_vien', 'giao_ly_su_kien_task', 'giao_ly_su_kien_task_nguoi_nhan', 'giao_ly_su_kien_thu_chi', 'giao_ly_su_kien_y_te', 'giao_ly_su_kien_khao_sat_cau_hoi'])
    assert.strictEqual(await dem(t), 0, 'BHG không được thấy ' + t);
  assert.strictEqual(await dem('giao_ly_hoc_vien'), 1, 'BHG vẫn xem được học viên');
  await c.from('giao_ly_su_kien').update({ ten: 'x' }).eq('id', s1.id); await c.from('giao_ly_su_kien').delete().eq('id', s1.id);
  db.setUser(ad); assert.deepStrictEqual(await ten('giao_ly_su_kien', 'ten'), ['Hành hương', 'Không ai được giao', 'Trại hè'], 'BHG không sửa / xóa được hoạt động'); db.setUser(bhg);

  // GLV phụ trách: chỉ thấy hoạt động 1 và dữ liệu con của nó
  db.setUser(glvPT);
  assert.deepStrictEqual(await ten('giao_ly_su_kien', 'ten'), ['Trại hè']);
  assert.strictEqual(await dem('giao_ly_su_kien_thanh_vien'), 1); assert.strictEqual(await dem('giao_ly_su_kien_task'), 1);
  assert.strictEqual(await dem('giao_ly_su_kien_task_nguoi_nhan'), 1); assert.strictEqual(await dem('giao_ly_su_kien_khao_sat_cau_hoi'), 1);
  assert.strictEqual(await dem('giao_ly_su_kien_thu_chi'), 0, 'người phụ trách (không phải thủ quỹ) không xem sổ thu chi');
  assert.strictEqual(await dem('giao_ly_su_kien_y_te'), 0, 'GLV không xem y tế khẩn cấp');
  assert(!(await c.from('giao_ly_su_kien').update({ mo_ta: 'sửa' }).eq('id', s1.id)).error, 'sửa hoạt động được giao');
  assert.strictEqual((await c.from('giao_ly_su_kien').select('*').eq('id', s1.id)).data[0].mo_ta, 'sửa');
  let r = await c.from('giao_ly_su_kien').update({ mo_ta: 'lén' }).eq('id', s3.id).select(); assert.strictEqual((r.data || []).length, 0, 'không sửa được hoạt động khác (dòng không thấy)');
  assert.strictEqual((await c.from('giao_ly_su_kien').select('*').eq('id', s3.id)).data.length, 0);
  r = await c.from('giao_ly_su_kien').insert({ ten: 'Tự tạo' }); assert(r.error && r.error.code === '42501', 'GLV không tạo được hoạt động');
  r = await c.from('giao_ly_su_kien_task').insert({ su_kien_id: s3.id, ten: 'Lén' }); assert(r.error && r.error.code === '42501', 'không thêm việc vào hoạt động khác');
  assert(!(await c.from('giao_ly_su_kien_task').insert({ su_kien_id: s1.id, ten: 'Việc mới' })).error, 'thêm việc vào hoạt động được giao');
  r = await c.from('giao_ly_su_kien_task').update({ su_kien_id: s3.id }).eq('id', task1.id); assert(r.error && r.error.code === '42501', 'không chuyển việc sang hoạt động khác');
  // thu phí: người được giao ghi được dòng thu phí của em, không ghi được dòng chi
  assert(!(await c.from('giao_ly_su_kien_thu_chi').insert({ su_kien_id: s1.id, loai: 'thu', noi_dung: 'Phí', so_tien: 10, thanh_vien_id: tv1.id })).error, 'ghi thu phí của em');
  r = await c.from('giao_ly_su_kien_thu_chi').insert({ su_kien_id: s1.id, loai: 'chi', noi_dung: 'Chi', so_tien: 10 }); assert(r.error && r.error.code === '42501', 'không ghi dòng chi');

  // GLV được giao một việc → thấy hoạt động chứa việc đó, không thấy hoạt động khác
  db.setUser(glvTask); assert.deepStrictEqual(await ten('giao_ly_su_kien', 'ten'), ['Trại hè']); assert.deepStrictEqual(await ten('giao_ly_su_kien_task', 'ten'), ['Mua nước', 'Việc mới']);
  // GLV chưa được giao gì: không thấy gì
  db.setUser(glvKhac); for (const t of ['giao_ly_su_kien', 'giao_ly_su_kien_thanh_vien', 'giao_ly_su_kien_task', 'giao_ly_su_kien_thu_chi', 'giao_ly_su_kien_y_te']) assert.strictEqual(await dem(t), 0, 'GLV chưa được giao: ' + t);

  // Thủ quỹ: thấy hoạt động của mình và sổ thu chi của nó, sửa / xóa dòng thu chi được
  db.setUser(thuQuy); assert.deepStrictEqual(await ten('giao_ly_su_kien', 'ten'), ['Trại hè']);
  const tc = (await c.from('giao_ly_su_kien_thu_chi').select('*')).data; assert(tc.length >= 1 && tc.every(x => x.su_kien_id === s1.id));
  assert(!(await c.from('giao_ly_su_kien_thu_chi').insert({ su_kien_id: s1.id, loai: 'chi', noi_dung: 'TQ chi', so_tien: 1 })).error);
  assert(!(await c.from('giao_ly_su_kien_thu_chi').delete().eq('id', tc[0].id)).error);

  // Huynh trưởng: phụ trách hoạt động 2 → thấy y tế của hoạt động 2; được giao một em ở hoạt động 1 → thấy y tế hoạt động 1; không thấy hoạt động 3
  db.setUser(htPhuTrach); assert.deepStrictEqual(await ten('giao_ly_su_kien', 'ten'), ['Hành hương']); assert.strictEqual(await dem('giao_ly_su_kien_y_te'), 1);
  assert(!(await c.from('giao_ly_su_kien_y_te').update({ thong_tin_y_te: { ghi: 1 } }).eq('thanh_vien_id', tv2.id)).error);
  r = await c.from('giao_ly_su_kien_y_te').upsert({ thanh_vien_id: tv3.id, thong_tin_y_te: { x: 1 } }, { onConflict: 'thanh_vien_id' }); assert(r.error && r.error.code === '42501', 'không ghi y tế hoạt động khác');
  db.setUser(htRoster); assert.deepStrictEqual(await ten('giao_ly_su_kien', 'ten'), ['Trại hè']); assert.strictEqual(await dem('giao_ly_su_kien_y_te'), 1);
  db.setUser(htKhac); assert.strictEqual(await dem('giao_ly_su_kien'), 0); assert.strictEqual(await dem('giao_ly_su_kien_y_te'), 0);

  // BHG kiêm GLV: theo phần được giao như GLV (không xem hết)
  db.setUser(ad); await c.from('giao_ly_su_kien').update({ nguoi_phu_trach_id: 'bhgGlv' }).eq('id', s3.id);
  db.setUser(bhgGlv); assert.deepStrictEqual(await ten('giao_ly_su_kien', 'ten'), ['Không ai được giao']); assert.strictEqual(await dem('giao_ly_su_kien_y_te'), 0);

  // chưa đăng nhập (khởi tạo / nhập gói đồng bộ): không giới hạn
  db.setUser(null); assert.strictEqual(await dem('giao_ly_su_kien'), 3);
  // danh sách bảng nhận diện
  for (const t of Object.keys(require('../schema.json').tables || require('../schema.json')).filter(k => /^giao_ly_su_kien/.test(k))) assert(P.isSkTable(t), 'bảng sự kiện chưa được phân quyền: ' + t);
  console.log('phan-quyen-su-kien: tất cả test đạt');
})().catch(e => { console.error(e); process.exit(1); });
