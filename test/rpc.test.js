const assert=require('assert');
const L=require('../src/renderer/js/localdb.js'),RPC=require('../src/renderer/js/rpc.js');
const schema=require('../schema.json');
(async()=>{
  const db=L.create({schema,backend:{load:()=>null,save:()=>{}}}); RPC.register(db); const c=db.client;
  const admin={id:db.uuid(),role:'admin',full_name:'QT'}, glv={id:db.uuid(),role:'giao_ly_vien',full_name:'GLV1'};
  db.table('profiles').push({id:admin.id,username:'qt',full_name:'QT',role:'admin',is_active:true},{id:glv.id,username:'glv1',full_name:'GLV1',role:'giao_ly_vien',is_active:true});
  db.setUser(admin);
  // list_personnel
  let r=await c.rpc('list_personnel'); assert(r.data.length===2 && r.data.find(x=>x.username==='glv1').roles[0]==='giao_ly_vien');
  // mã QR ký/kiểm
  const hv=(await c.from('giao_ly_hoc_vien').insert({ho_ten:'A'}).select().single()).data;
  const code=(await c.rpc('gl_sign_checkin_code',{p_hoc_vien_id:hv.id})).data; assert(/^GL1\./.test(code));
  assert((await c.rpc('gl_verify_checkin_code',{p_code:code})).data===hv.id,'verify ok');
  assert((await c.rpc('gl_verify_checkin_code',{p_code:code.slice(0,-1)+(code.slice(-1)==='0'?'1':'0')})).data===null,'verify sai chữ ký');
  assert((await c.rpc('gl_verify_checkin_code',{p_code:'rác'})).data===null);
  assert((await c.rpc('sk_verify_checkin_code',{p_code:code})).data===null,'khác tiền tố');
  // sự kiện + phân quyền + thu phí
  const sk=(await c.from('giao_ly_su_kien').insert({ten:'Cắm trại',nguoi_phu_trach_id:glv.id,thu_quy_id:glv.id}).select().single()).data;
  const tv=(await c.from('giao_ly_su_kien_thanh_vien').insert({su_kien_id:sk.id,hoc_vien_id:hv.id}).select().single()).data;
  db.setUser({id:db.uuid(),role:'giao_ly_vien'}); assert((await c.rpc('is_sk_assigned',{p_su_kien_id:sk.id})).data===false);
  r=await c.rpc('sk_add_phi_da_nop',{p_thanh_vien_id:tv.id,p_amount:50000}); assert(r.error&&/quyền/.test(r.error.message));
  db.setUser(glv); assert((await c.rpc('is_sk_assigned',{p_su_kien_id:sk.id})).data===true);
  assert((await c.rpc('sk_add_phi_da_nop',{p_thanh_vien_id:tv.id,p_amount:50000})).data===50000);
  assert((await c.rpc('sk_add_phi_da_nop',{p_thanh_vien_id:tv.id,p_amount:25000})).data===75000);
  assert((await c.rpc('sk_add_phi_da_nop',{p_thanh_vien_id:tv.id,p_amount:-1})).error);
  // xóa dòng thu chi trừ ngược phí
  const tc=(await c.from('giao_ly_su_kien_thu_chi').insert({su_kien_id:sk.id,loai:'thu',noi_dung:'Phí',so_tien:25000,thanh_vien_id:tv.id}).select().single()).data;
  assert(!(await c.rpc('delete_sukien_budget_entry',{p_id:tc.id})).error);
  assert((await c.from('giao_ly_su_kien_thanh_vien').select('phi_da_nop').eq('id',tv.id).single()).data.phi_da_nop===50000);
  // duyệt chờ: GLV gửi → pending; admin gửi → áp dụng ngay
  const pid=(await c.rpc('submit_pending_action',{p_action_type:'insert',p_target_table:'giao_ly_su_kien_thu_chi',p_payload:{su_kien_id:sk.id,loai:'chi',noi_dung:'Mua lều',so_tien:3000000}})).data;
  assert(db.table('pending_actions')[0].status==='pending' && !db.table('giao_ly_su_kien_thu_chi').some(x=>x.noi_dung==='Mua lều'));
  db.setUser(admin);
  await c.rpc('submit_pending_action',{p_action_type:'insert',p_target_table:'giao_ly_su_kien_thu_chi',p_payload:{su_kien_id:sk.id,loai:'chi',noi_dung:'Mua dây',so_tien:100000}});
  assert(db.table('giao_ly_su_kien_thu_chi').some(x=>x.noi_dung==='Mua dây'));
  RPC.applyPending(db,db.table('pending_actions')[0]); assert(db.table('giao_ly_su_kien_thu_chi').some(x=>x.noi_dung==='Mua lều'));
  // thông báo nội bộ + nhật ký
  assert((await c.rpc('sk_notify_parents',{p_su_kien_id:sk.id,p_title:'T',p_body:'B',p_loai:'thu_cong'})).data===1);
  assert(db.table('thong_bao_noi_bo').length===1 && db.table('giao_ly_su_kien_thong_bao_log').length===1);
  await c.rpc('log_activity',{p_action_type:'x',p_target_table:'t',p_summary:'s'}); assert(db.table('activity_logs').length===1);
  // lên lớp
  db.setUser(admin);
  const L1=(await c.from('giao_ly_lop').insert({ten_lop:'Lớp 1',nien_khoa:'2026-2027'}).select().single()).data, L2=(await c.from('giao_ly_lop').insert({ten_lop:'Lớp 2',nien_khoa:'2027-2028'}).select().single()).data;
  const mk=async(l,n,d)=>(await c.from('giao_ly_hoc_vien').insert({lop_id:l.id,ho_ten:n,full_name:n,ngay_sinh:d}).select().single()).data;
  const h1=await mk(L1,'Nguyễn A','2015-01-01'), h2=await mk(L1,'Trần B','2015-02-02'), h3=await mk(L1,'Lê C','2015-03-03'); await mk(L2,'  trần  b ','2015-02-02');
  await c.from('giao_ly_diem_danh').insert({lop_id:L1.id,hoc_vien_id:h1.id,ngay_diem_danh:'2026-10-04',co_mat:true});
  const pr=a=>c.rpc('gl_promote_students',{p_lop_cu_id:L1.id,p_lop_moi_id:L2.id,p_students:a});
  assert((await c.rpc('gl_promote_students',{p_lop_cu_id:L1.id,p_lop_moi_id:L1.id,p_students:[{id:h1.id}]})).error,'cùng lớp');
  assert((await pr([{id:h1.id},{id:db.uuid()}])).error,'học viên lạ → lỗi'); assert(db.table('giao_ly_hoc_vien').filter(h=>h.lop_id===L2.id).length===1,'lỗi thì không ghi gì');
  r=await pr([{id:h1.id,dtb:7.5,absent:0.1,pass:true},{id:h2.id,dtb:6,absent:0,pass:true}]);
  assert(r.data.moved===1 && r.data.skipped===1,'1 chuyển, 1 trùng bị bỏ qua: '+JSON.stringify(r));
  const inL2=db.table('giao_ly_hoc_vien').filter(h=>h.lop_id===L2.id).map(h=>h.ho_ten).sort(); assert(inL2.length===2 && inL2.includes('Nguyễn A'));
  assert(!db.table('giao_ly_hoc_vien').some(h=>h.id===h1.id),'đã xóa khỏi lớp cũ'); assert(db.table('giao_ly_diem_danh').length===0,'điểm danh lớp cũ bị xóa theo');
  const lg=db.table('giao_ly_len_lop_log'); assert(lg.length===1 && lg[0].lop_cu_id===L1.id && lg[0].lop_moi_id===L2.id && lg[0].dat===true);
  db.setUser(glv); assert((await pr([{id:h3.id}])).error,'GLV không được lên lớp'); db.setUser(admin);
  assert((await c.rpc('hàm_không_có')).error);
  console.log('rpc: tất cả test đạt');
})().catch(e=>{console.error('FAIL',e);process.exit(1);});
