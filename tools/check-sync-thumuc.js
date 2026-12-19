/* 7.3 — "Đồng bộ ngay" qua thư mục chung giả lập bằng thư mục thật (dùng chính src/main/syncdir.js). */
const path=require('path'), fs=require('fs'), os=require('os'), {chromium}=require('playwright'), L=require('../src/renderer/js/localdb.js'), S=require('../src/renderer/js/sync.js'), SD=require('../src/main/syncdir.js');
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'drive-')), sd=SD.create(path.join(dir,'c.json')); sd.set(dir);
  const O=L.create({schema:require('../schema.json'),beforeSave:S.stamp});
  await O.client.from('giao_ly_lop').insert({ten_lop:'Lớp máy B'}); O.flush();
  sd.write('sfides-may-b.sfides', await S.pack(await S.build(O.state,{})));
  fs.writeFileSync(path.join(dir,'sfides-hong.sfides'),'rác');
  const b=await chromium.launch(), p=await b.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.setDefaultTimeout(8000);
  await p.exposeFunction('__list',()=>sd.list()); await p.exposeFunction('__read',n=>Array.from(sd.read(n))); await p.exposeFunction('__write',(n,a)=>sd.write(n,Uint8Array.from(a)));
  await p.addInitScript(`window.lucide={createIcons(){}};
    window.sfSyncDir={get:async()=>'Drive',choose:async()=>'Drive',list:()=>__list(),read:async n=>Uint8Array.from(await __read(n)),write:(n,b)=>__write(n,Array.from(b))};`);
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html'));
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]');
  await p.click('[data-nav="dongbo"]'); await p.click('#sfSync [data-now]');
  await p.waitForSelector('#sfSync [data-go]');
  console.log('Xem trước có lớp máy B:', /Lớp máy B/.test(await p.innerText('#sfSync')));
  await p.click('#sfSync [data-go]');
  await p.waitForFunction(()=>SFIDES.db.table('giao_ly_lop').some(r=>r.ten_lop==='Lớp máy B'));
  await p.waitForTimeout(3200);
  const files=sd.list().map(x=>x.name); console.log('Tệp trong thư mục:',files);
  const mine=files.find(n=>n!=='sfides-may-b.sfides'&&n!=='sfides-hong.sfides');
  const pkg=await S.unpack(sd.read(mine)); console.log('Gói máy này có lớp máy B:',pkg.rows.some(r=>r.row&&r.row.ten_lop==='Lớp máy B'));
  console.log('Lỗi trang:',errs); await b.close();
})();
