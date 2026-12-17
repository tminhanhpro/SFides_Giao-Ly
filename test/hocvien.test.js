const assert=require('assert');
const L=require('../src/renderer/js/localdb.js'), H=require('../src/renderer/js/hocvien-hoso.js');
(async()=>{
  const db=L.create({schema:require('../schema.json'),backend:{load:()=>null,save(){}}}).client;
  const lop=(await db.from('giao_ly_lop').insert({ten_lop:'Rước lễ 1'}).select()).data[0];
  assert(H.normalize({}).error);
  assert(H.normalize({full_name:'A',dob:'2999-01-01'}).error);
  assert(H.normalize({full_name:'A',sdt_me:'abc'}).error);
  const a=await H.save(db,{full_name:' Nguyễn  Văn A ',ten_me:'Trần B',sdt_me:'0901 234 567'},lop);
  assert(!a.error,a.error); assert.strictEqual(a.data.ho_ten,'Nguyễn Văn A'); assert.strictEqual(a.data.ten_me,'Trần B');
  const b=await H.save(db,{full_name:'Nguyễn Văn A',gioi_tinh:'Nam'},lop,a.data.id);
  assert.strictEqual(b.data.gioi_tinh,'Nam');
  console.log('hocvien: tất cả test đạt');
})().catch(e=>{console.error(e);process.exit(1)});
