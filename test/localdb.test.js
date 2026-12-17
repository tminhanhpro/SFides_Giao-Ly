const assert=require('assert');
const L=require('../src/renderer/js/localdb.js');
const schema=require('../schema.json');
(async()=>{
  const db=L.create({schema,backend:{load:()=>null,save:()=>{}}}); const c=db.client;
  // lớp + phân công + embed inner
  let r=await c.from('giao_ly_lop').insert({ten_lop:'Rước Lễ 1',thu_tu:1}).select().single();
  assert(!r.error,JSON.stringify(r.error)); const lopA=r.data;
  r=await c.from('giao_ly_lop').insert({ten_lop:'Thêm Sức 2',thu_tu:2}).select().single(); const lopB=r.data;
  const glv=db.uuid();
  r=await c.from('giao_ly_phan_cong').insert({lop_id:lopA.id,user_id:glv}); assert(!r.error,JSON.stringify(r.error));
  r=await c.from('giao_ly_phan_cong').insert({lop_id:lopA.id,user_id:glv}); assert(r.error&&r.error.code==='23505','unique phan_cong');
  r=await c.from('giao_ly_lop').select('*, giao_ly_phan_cong!inner(user_id)').eq('giao_ly_phan_cong.user_id',glv).order('thu_tu',{ascending:true});
  assert(!r.error && r.data.length===1 && r.data[0].ten_lop==='Rước Lễ 1', JSON.stringify(r));
  // học viên + embed nhiều-một
  r=await c.from('giao_ly_hoc_vien').insert([{ho_ten:'Nguyễn A',lop_id:lopA.id},{ho_ten:'Trần B',lop_id:lopB.id}]).select();
  assert(r.data.length===2);
  r=await c.from('giao_ly_hoc_vien').select('id,ho_ten,lop_id,giao_ly_lop(ten_lop)').in('lop_id',[lopA.id]);
  assert(r.data[0].giao_ly_lop.ten_lop==='Rước Lễ 1');
  // điểm danh upsert theo unique
  const hv=r.data[0];
  r=await c.from('giao_ly_diem_danh').upsert({lop_id:lopA.id,hoc_vien_id:hv.id,ngay_diem_danh:'2026-12-13',trang_thai:'co_mat'},{onConflict:'hoc_vien_id,ngay_diem_danh'}); assert(!r.error,JSON.stringify(r.error));
  r=await c.from('giao_ly_diem_danh').upsert({lop_id:lopA.id,hoc_vien_id:hv.id,ngay_diem_danh:'2026-12-13',trang_thai:'vang'},{onConflict:'hoc_vien_id,ngay_diem_danh'});
  r=await c.from('giao_ly_diem_danh').select('*').eq('hoc_vien_id',hv.id); assert(r.data.length===1);
  // realtime
  let ev=0; const ch=c.channel('x').on('postgres_changes',{event:'*',schema:'public',table:'giao_ly_bai_hoc'},()=>ev++).subscribe();
  await c.from('giao_ly_bai_hoc').insert({lop_id:lopA.id,tieu_de:'Bài 1'}); assert(ev===1,'realtime '+ev);
  // cascade xoá lớp
  await c.from('giao_ly_lop').delete().eq('id',lopA.id);
  r=await c.from('giao_ly_hoc_vien').select('*').eq('lop_id',lopA.id); assert(r.data.length===0,'cascade hv');
  r=await c.from('giao_ly_diem_danh').select('*'); assert(r.data.length===0,'cascade dd');
  // single lỗi, or, ilike, count
  r=await c.from('giao_ly_hoc_vien').select('*').eq('ho_ten','không có').single(); assert(r.error&&r.error.code==='PGRST116');
  r=await c.from('giao_ly_hoc_vien').select('*',{count:'exact',head:true}); assert(r.count===1);
  r=await c.from('giao_ly_hoc_vien').select('*').or('ho_ten.ilike.%tran%,ho_ten.eq.zzz'); assert(r.data.length===0); // "Trần" khác "tran" (dấu)
  r=await c.from('giao_ly_hoc_vien').select('*').or('ho_ten.ilike.%Trần%,ho_ten.eq.zzz'); assert(r.data.length===1);
  console.log('localdb: tất cả test đạt');
})().catch(e=>{console.error('FAIL',e);process.exit(1);});
