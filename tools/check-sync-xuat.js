/* 7.1 — bấm xuất gói trong giao diện, mở lại tệp tải về. */
const path=require('path'), fs=require('fs'), {chromium}=require('playwright'), S=require('../src/renderer/js/sync.js');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({acceptDownloads:true}), errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.setDefaultTimeout(6000);
  await p.addInitScript(`window.lucide={createIcons(){}};`);
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html'));
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]');
  await p.click('[data-nav="dongbo"]');
  const [d]=await Promise.all([p.waitForEvent('download'), p.click('#sfSync [data-full]')]);
  const pkg=await S.unpack(fs.readFileSync(await d.path()));
  console.log(d.suggestedFilename(),'|',pkg.rows.length,'bản ghi | có tài khoản:',pkg.rows.some(r=>r.k.startsWith('profiles|')));
  console.log('Lỗi trang:',errs); await b.close();
})();
