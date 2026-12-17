/* 5.2c — Sự Kiện: thu chi. */
const path=require('path'), {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:900}}), errs=[];
  p.on('pageerror',e=>errs.push(e.message)); p.setDefaultTimeout(6000);
  let promptAnswer=''; p.on('dialog',d=>{ if(d.type()==='prompt') d.accept(promptAnswer); else d.accept(); });
  p.on('console',m=>{ if(m.text().startsWith('TOAST')) console.log('  ',m.text()); });
  await p.addInitScript(`window.lucide={createIcons(){}};`);
  const wait=()=>p.waitForTimeout(700);
  const step=async(name,fn)=>{ try{ await fn(); await wait(); console.log('OK',name); }catch(e){ console.log('LỖI',name,e.message.split('\n').slice(0,4).join(' | ')); } };
  const patch=()=>p.evaluate(()=>{ if(window.__tp) return; window.__tp=1; const o=window.toast; window.toast=function(m,v){ console.log('TOAST '+v+': '+m); return o&&o.apply(this,arguments); }; });
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html')); await wait();
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.waitForTimeout(1500);
  await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]'); await wait();
  // nền: 1 lớp có 2 học viên, 1 sổ hộ có thành viên (chưa vào lớp), 1 huynh trưởng, 1 hoạt động có phí
  await p.evaluate(async()=>{ const c=SFIDES.db.client;
    const L=(await c.from('giao_ly_lop').insert({ten_lop:'Lớp 1',nien_khoa:'2026-2027'}).select().single()).data;
    await c.from('giao_ly_hoc_vien').insert([{lop_id:L.id,ho_ten:'Nguyễn An',full_name:'Nguyễn An',ten_thanh:'Phêrô'},{lop_id:L.id,ho_ten:'Nguyễn Bình',full_name:'Nguyễn Bình'}]);
    const hh=(await c.from('households').insert({household_code:'H9',head_name:'Ông Chín',zone:'Khu 3'}).select().single()).data;
    await c.from('household_members').insert({household_id:hh.id,full_name:'Trần Sổ Hộ',saint_name:'Anna',dob:'2014-05-05'});
    SFIDES.db.table('profiles').push({id:SFIDES.db.uuid(),username:'ht1',full_name:'Huynh Trưởng Một',role:'huynh_truong',roles:['huynh_truong'],is_active:true,status:'active'});
    await c.from('giao_ly_su_kien').insert({ten:'Trại Hè',loai:'cam_trai',phi_tham_gia:100000,trang_thai:'dang_dien_ra'}); SFIDES.db.flush(); });
  await p.reload(); await wait();
  await p.click('[data-gl-section="sukien"]'); await wait(); await wait(); await patch();
  await p.locator('.sk-card',{hasText:'Trại Hè'}).first().click(); await wait(); await wait();
  await p.click('[data-sk-tab="budget"]'); await wait(); await wait();
  const TC=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_su_kien_thu_chi').map(x=>x.loai+'|'+x.noi_dung+'|'+x.so_tien));
  const add=async(l,n,t)=>{ await p.click('#skTcAdd'); await wait(); await p.selectOption('#skTcLoai',l); await p.fill('#skTcNoiDung',n); await p.fill('#skTcSoTien',t); await p.click('#skTcForm button[type=submit]'); await wait(); };
  await step('ghi thu',async()=>{ await add('thu','Ủng hộ','500000'); console.log(await TC()); });
  await step('ghi chi vượt ngưỡng (quản trị)',async()=>{ await add('chi','Thuê xe','3000000'); console.log(await TC()); });
  await step('xem bản in',async()=>{ const n=await p.evaluate(()=>document.body.children.length); await p.click('#skTcPdf'); await wait(); const r=await p.evaluate(n=>{ const a=[...document.body.children].slice(n); const ok=a.some(e=>(e.innerText||e.contentDocument?.body.innerText||'').includes('BÁO CÁO THU CHI')); a.forEach(e=>e.remove()); return {moi:a.length,coBaoCao:ok}; },n); console.log(r); });
  await step('xuất Excel',async()=>{ const d=p.waitForEvent('download'); d.catch(()=>{}); await p.click('#skTcXlsx'); console.log('  tệp',(await d).suggestedFilename()); });
  await step('xóa dòng',async()=>{ await p.locator('.skTcDel').first().click(); await wait(); console.log(await TC()); });
  await step('tải lại còn dữ liệu',async()=>{ await p.evaluate(()=>SFIDES.db.flush()); await p.reload(); await wait(); console.log(await TC()); });
  console.log('Lỗi trang:',errs); await b.close();
})();
