/* 5.1 — rà bảng điểm: nhập, tải lại, khóa sổ, phiếu liên lạc. */
const path=require('path'), {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:900}}), errs=[];
  require('./lib/tab-tu-dong.js')(p);
  p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); p.setDefaultTimeout(5000);
  await p.addInitScript(`window.lucide={createIcons(){}};`);
  const wait=()=>p.waitForTimeout(700), rows=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_lop').map(l=>l.ten_lop+' | '+(l.nien_khoa||l.nam_hoc||'')));
  const step=async(name,fn)=>{ try{ await fn(); await wait(); console.log('OK',name, JSON.stringify(await rows())); }catch(e){ console.log('LỖI',name,e.message.split('\n')[0]); } };
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html')); await wait();
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.waitForTimeout(1500);
  await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]'); await wait();
  const tab=async()=>{ await p.click('[data-nav="lop"]'); await wait(); };
  await tab();
  const G=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_bang_diem').map(({id,hoc_vien_id,lop_id,created_at,updated_at,...r})=>JSON.stringify(Object.fromEntries(Object.entries(r).filter(([k,v])=>v!=null&&String(v)!==''&&String(v)!=='false')))));
  const open=async()=>{ await p.selectOption('#glClassSelect',{label:'Lớp Thử'}); await wait(); };
  await p.evaluate(()=>document.getElementById('glBtnCreateClass').click()); await p.fill('#ccTenLop','Lớp Thử'); await p.click('#ccSubmit'); await wait();
  await p.evaluate(async()=>{ const c=SFIDES.db.client, l=SFIDES.db.table('giao_ly_lop')[0]; await c.from('giao_ly_hoc_vien').insert({lop_id:l.id,ho_ten:'Nguyễn A',full_name:'Nguyễn A'}); SFIDES.db.flush(); });
  await p.reload(); await wait(); await tab(); await open();
  const enter=async()=>{ const c=p.locator('#glGradeCard input[data-gd-fld]:not([readonly]):not([disabled])'); const n=await c.count(); console.log('  ô nhập:', await c.evaluateAll(a=>a.map(e=>e.getAttribute('data-gd-fld')))); for(let i=0;i<n;i++){ const e=c.nth(i); await e.fill('8'); await e.press('Enter'); await p.waitForTimeout(500);} };
  for(const hk of ['hk1','hk2']) await step('nhập điểm '+hk, async()=>{ await p.click('[data-gd-tab='+hk+']'); await wait(); await enter(); console.log('  ', await G()); });
  await step('tải lại, xem cả năm', async()=>{ await p.reload(); await wait(); await tab(); await open(); await p.click('[data-gd-tab=ca_nam]'); await wait(); console.log('  ', (await p.locator('#glGradeCard tbody tr').first().innerText()).replace(/\s+/g,' '), await p.locator('#glGradeCard tbody input').evaluateAll(a=>a.map(e=>e.value).join(';'))); });
  const lk=async()=>{ await p.click('[data-gd-lock=hk1]'); await wait(); const ok=p.getByRole('button',{name:/XÁC NHẬN|Đồng ý|^Khoá|^Khóa|Mở khoá/i}).last(); if(await ok.isVisible() && !(await ok.getAttribute('data-gd-lock'))) await ok.click(); await wait(); await p.click('[data-gd-tab=hk1]'); await wait(); console.log('  còn sửa được:', await p.locator('#glGradeCard input[data-gd-fld]:not([readonly]):not([disabled])').count()); };
  await step('khóa sổ HK1', lk);
  await step('mở khóa HK1', lk);
  await step('phiếu liên lạc', async()=>{ await p.click('#gdPrint'); await wait(); console.log('  có phiếu:', /PHIẾU LIÊN LẠC/i.test(await p.locator('body').textContent())); });
  console.log('lỗi trang:',JSON.stringify(errs)); await b.close();
})();
