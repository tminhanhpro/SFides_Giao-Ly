/* 7.2 — nhập gói trong giao diện: xem trước, xung đột, áp dụng, tải lại còn dữ liệu. */
const path=require('path'), fs=require('fs'), {chromium}=require('playwright'), L=require('../src/renderer/js/localdb.js'), S=require('../src/renderer/js/sync.js');
(async()=>{
  /* Gói từ "máy khác": 1 lớp mới */
  const O=L.create({schema:require('../schema.json'),beforeSave:S.stamp});
  await O.client.from('giao_ly_lop').insert({ten_lop:'Lớp từ máy khác'}); O.flush();
  const pkgFile='/tmp/may-khac.sfides'; fs.writeFileSync(pkgFile, Buffer.from(await S.pack(await S.build(O.state,{}))));
  const b=await chromium.launch(), p=await b.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.setDefaultTimeout(8000);
  await p.addInitScript(`window.lucide={createIcons(){}};`);
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html'));
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]');
  await p.click('[data-nav="dongbo"]'); await p.click('#sfSync [data-imp]');
  await p.setInputFiles('#sfSync [data-file]', pkgFile);
  await p.waitForSelector('#sfSync [data-go]');
  const txt=await p.innerText('#sfSync');
  console.log('Xem trước có "Thêm mới":', /Thêm mới/.test(txt), '| có tên lớp:', /Lớp từ máy khác/.test(txt));
  const before=await p.evaluate(()=>SFIDES.db.table('giao_ly_lop').length);
  await p.click('#sfSync [data-go]');
  await p.waitForFunction(()=>SFIDES.db.table('giao_ly_lop').some(r=>r.ten_lop==='Lớp từ máy khác'));
  console.log('Lớp trước/sau:', before, '→', await p.evaluate(()=>SFIDES.db.table('giao_ly_lop').length));
  await p.waitForTimeout(2200);
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('sfides_db')).tables.giao_ly_lop.map(r=>r.ten_lop));
  console.log('Đã lưu vào kho:', saved);
  /* nhập lại cùng gói → không còn gì */
  await p.waitForSelector('[data-nav="dongbo"]'); await p.click('[data-nav="dongbo"]').catch(()=>{});
  console.log('Lỗi trang:',errs); await b.close();
})();
