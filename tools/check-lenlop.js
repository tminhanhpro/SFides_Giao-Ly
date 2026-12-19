/* 5.1 (phần cuối) — Lên lớp + đồng bộ bí tích vào Sổ Hộ. */
const path=require('path'), {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:900}}), errs=[];
  p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); p.setDefaultTimeout(6000);
  p.on('console',m=>{ if(/TOAST|rpc|error/i.test(m.text())) console.log('  ',m.text().slice(0,200)); });
  await p.addInitScript(`window.lucide={createIcons(){}};`);
  const wait=(t)=>p.waitForTimeout(t||900);
  const step=async(n,fn)=>{ try{ await fn(); await wait(); console.log('OK',n); }catch(e){ console.log('LỖI',n,e.message.split('\n').slice(0,3).join(' | ')); process.exitCode=1; } };
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html')); await wait();
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await wait(1500);
  await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]'); await wait();
  await p.evaluate(async()=>{ const c=SFIDES.db.client;
    const L=(await c.from('giao_ly_lop').insert({ten_lop:'Lớp 1',nien_khoa:'2026-2027',thu_tu:1}).select().single()).data;
    await c.from('giao_ly_lop').insert({ten_lop:'Lớp 2',nien_khoa:'2027-2028',thu_tu:2});
    const hh=(await c.from('households').insert({household_code:'H1',head_name:'Ông Một'}).select().single()).data;
    const m=(await c.from('household_members').insert({household_id:hh.id,full_name:'Trần Có Hộ',saint_name:'Anna'}).select().single()).data;
    await c.from('giao_ly_hoc_vien').insert([{lop_id:L.id,ho_ten:'Trần Có Hộ',member_id:m.id,household_id:hh.id},{lop_id:L.id,ho_ten:'Lê Không Hộ'}]);
    SFIDES.db.flush(); });
  await p.reload(); await wait();
  const T=(n)=>p.evaluate(n=>SFIDES.db.table(n),n);
  const openLop=async()=>{ await p.click('[data-nav="lop"]'); await wait(); await p.selectOption('#glClassSelect',{label:'Lớp 1'}); await wait(1500); await p.click('[data-gl-subtab="student"]'); await wait(300); }; /* 5.3: thẻ Học Viên nay là tab con */
  await step('mở lớp 1',async()=>{ await openLop(); await p.locator('#gxBtnSacSync').waitFor(); });
  await step('đồng bộ Rửa Tội vào Sổ Hộ',async()=>{
    await p.click('#gxBtnSacSync'); await wait(); await p.selectOption('#sySac','rua_toi'); await p.fill('#syDate','2026-04-04');
    await p.click('#syPrev'); await wait(); await p.click('#sySave'); await wait(1500);
    console.log('  sacraments:', (await T('household_members'))[0].sacraments, '| sổ rửa tội:', JSON.stringify((await T('book_baptisms')||[]).map(x=>x.baptism_date)));
  });
  await step('đồng bộ lần 2 không tạo trùng',async()=>{
    await p.click('#gxBtnSacSync'); await wait(); await p.selectOption('#sySac','rua_toi'); await p.click('#syPrev'); await wait(); await p.click('#sySave'); await wait(1500);
    console.log('  số dòng sổ:', (await T('book_baptisms')||[]).length, '| sacraments:', (await T('household_members'))[0].sacraments);
    await p.evaluate(()=>{ const x=document.getElementById('gxSacModal'); document.querySelectorAll('[id^=gx][id$=Modal]').forEach(e=>e.remove()); });
  });
  await step('lên lớp tự động',async()=>{
    await p.click('#gxBtnPromote'); await wait(1500);
    for(const cb of await p.locator('[data-pr]').all()) await cb.check();
    await p.selectOption('#prTarget',{label:'Lớp 2 — 2027-2028'}); await p.click('#prRun'); await wait(2000);
    const lops=await T('giao_ly_lop'), hv=await T('giao_ly_hoc_vien');
    console.log('  học viên:', hv.map(h=>h.ho_ten+'→'+lops.find(l=>l.id===h.lop_id).ten_lop+(h.member_id?' (có hộ)':'')).join(', '), '| nhật ký:', (await T('giao_ly_len_lop_log')).length);
    if(hv.some(h=>h.lop_id!==lops.find(l=>l.ten_lop==='Lớp 2').id)) throw new Error('chưa chuyển hết');
  });
  await step('tải lại còn dữ liệu',async()=>{ await p.reload(); await wait(); console.log('  ',(await T('giao_ly_hoc_vien')).length,'học viên'); });
  console.log('Lỗi trang:',errs); await b.close();
})();
