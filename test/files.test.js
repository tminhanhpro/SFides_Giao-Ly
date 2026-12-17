const assert=require('assert'),fs=require('fs'),os=require('os'),path=require('path');
const L=require('../src/renderer/js/localdb.js'),F=require('../src/renderer/js/files.js');
const schema=require('../schema.json');
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sfides-'));
  const db=L.create({schema,backend:{load:()=>null,save:()=>{}}});
  const files=F.create(db,F.fsAdapter(dir));
  const c=L.create({schema,backend:{load:()=>null,save:()=>{}},files}).client; // client dùng chung files
  const st=c.storage.from('sukien-media');
  // tải lên
  let r=await files.put('sukien-media','2026/anh 1.png',new Uint8Array([1,2,3,4]),{contentType:'image/png'});
  assert(!r.error&&r.data.path==='2026/anh 1.png',JSON.stringify(r));
  assert(fs.existsSync(path.join(dir,'sukien-media','2026','anh 1.png')));
  // trùng tên khi không upsert
  r=await files.put('sukien-media','2026/anh 1.png',new Uint8Array([9]),{}); assert(r.error&&r.error.statusCode==='409');
  r=await files.put('sukien-media','2026/anh 1.png',new Uint8Array([9,9]),{upsert:true}); assert(!r.error);
  // URL + đọc
  const u=files.url('sukien-media','2026/anh 1.png'); assert(u==='sfides-file://sukien-media/2026/anh%201.png',u);
  r=await files.get('sukien-media','2026/anh 1.png'); assert(!r.error); assert((await (r.data.arrayBuffer?r.data.arrayBuffer():r.data)).byteLength===2);
  // chặn đường dẫn nguy hiểm
  for(const bad of ['../x.png','a/../../b','a//b','C:\\x\\y.png','a/b|c']){
    const rr=await files.put('sukien-media',bad,new Uint8Array([1]),{}); assert(rr.error,'phải chặn '+bad);
  }
  // đường dẫn bắt đầu bằng / bị cắt về trong bucket, không thoát ra ngoài
  r=await files.put('sukien-media','/etc/passwd',new Uint8Array([1]),{}); assert(!r.error&&r.data.fullPath==='sukien-media/etc/passwd'); await files.remove('sukien-media',['etc/passwd']);
  assert((await files.put('../evil','a.png',new Uint8Array([1]),{})).error);
  // quá lớn
  assert((await files.put('b','big.bin',new Uint8Array(26*1024*1024),{})).error);
  // chỉ mục + xóa
  assert(db.state.meta.files['sukien-media/2026/anh 1.png'].size===2);
  r=await files.remove('sukien-media',['2026/anh 1.png']); assert(r.data.length===1);
  assert(!fs.existsSync(path.join(dir,'sukien-media','2026','anh 1.png')));
  assert((await files.get('sukien-media','2026/anh 1.png')).error.code==='404');
  // qua API Supabase-like
  const sdb=L.create({schema,backend:{load:()=>null,save:()=>{}}}); const f2=F.create(sdb,F.fsAdapter(dir));
  const cl=L.create({schema,backend:{load:()=>null,save:()=>{}},files:f2}).client;
  const up=await cl.storage.from('parish-logo').upload('logo.png',new Uint8Array([5,6]),{upsert:false,contentType:'image/png'});
  assert(!up.error); assert(cl.storage.from('parish-logo').getPublicUrl('logo.png').data.publicUrl.startsWith('sfides-file://parish-logo/'));
  fs.rmSync(dir,{recursive:true,force:true});
  console.log('files: tất cả test đạt');
})().catch(e=>{console.error('FAIL',e);process.exit(1);});
