/* 5.3 — Đăng ký học giáo lý. */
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
  const go=async()=>{ await p.click('[data-gl-section="dangky"]'); await wait(); await wait(); await patch(); };
  const DK=()=>p.evaluate(()=>({don:SFIDES.db.table('pastoral_registrations').map(x=>x.full_name+'|'+x.status+'|'+(x.class_name||'-')), hv:SFIDES.db.table('giao_ly_hoc_vien').map(h=>h.ho_ten+'|'+(h.ngay_sinh||'-'))}));
  const nhap=async(n,l)=>{ await p.click('#dkBtnNhap'); await p.fill('#dkNhap [name=full_name]',n); await p.fill('#dkNhap [name=birth_date]','2016-03-02'); await p.fill('#dkNhap [name=class_level]',l); await p.click('#dkNhap [type=submit]'); await wait(); };
  await step('nhập đơn',async()=>{ await go(); await nhap('Lê Mới','Khai Tâm'); await nhap('Đỗ Thử','Rước Lễ'); console.log(await DK()); });
  await step('tải lại còn đơn',async()=>{ await p.evaluate(()=>SFIDES.db.flush()); await p.reload(); await wait(); await go(); console.log(await p.locator('#dkglClusters tbody tr').count(),'dòng'); });
  await step('xếp lớp',async()=>{ await p.locator('#dkglClusters tr',{hasText:'Lê Mới'}).locator('[onclick^=dkglOpenAssign]').click(); await wait(); await p.locator('[onclick^=dkglConfirmAssign]').first().click(); await wait(); console.log(await DK()); });
  await step('in cụm',async()=>{ const n=await p.evaluate(()=>document.body.children.length); await p.locator('[onclick^=dkglPrintCluster]').first().click(); await wait(); console.log(await p.evaluate(n=>{ const a=[...document.body.children].slice(n); const r=a.length; a.forEach(e=>e.remove()); return r; },n),'bản in'); });
  await step('xóa đơn',async()=>{ await p.locator('[onclick^=dkglDelete]').first().click(); await wait(); await p.locator('input[type=password]:visible').fill('matkhau1'); await p.keyboard.press('Enter'); await wait(); await p.getByText('XÁC NHẬN XÓA HOÀN TOÀN').click(); await wait(); console.log(await DK()); });
  console.log('Lỗi trang:',errs); await b.close();
})();
