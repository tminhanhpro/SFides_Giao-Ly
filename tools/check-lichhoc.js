/* 5.1 — rà lịch học (thêm/sửa/xóa/sao chép/in A4), Lên Lớp Tự Động, Đồng bộ bí tích. */
const path=require('path'), {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:900}}), errs=[];
  p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); p.setDefaultTimeout(6000);
  p.on('console',m=>{ if(m.text().startsWith('TOAST')) console.log('  ',m.text()); });
  await p.addInitScript(`window.lucide={createIcons(){}};`);
  const wait=()=>p.waitForTimeout(700);
  const step=async(name,fn)=>{ try{ await fn(); await wait(); console.log('OK',name); }catch(e){ console.log('LỖI',name,e.message.split('\n').slice(0,4).join(' | ')); } };
  const patch=()=>p.evaluate(()=>{ if(window.__tp) return; window.__tp=1; const o=window.toast; window.toast=function(m,v){ console.log('TOAST '+v+': '+m); return o&&o.apply(this,arguments); }; });
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html')); await wait();
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.waitForTimeout(1500);
  await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]'); await wait();
  const tab=async()=>{ await p.click('[data-gl-section="lop"]'); await wait(); await wait(); await patch(); };
  await tab();
  // dữ liệu nền: 2 lớp, học viên có điểm + điểm danh, liên kết sổ hộ
  await p.evaluate(async()=>{ const c=SFIDES.db.client;
    const L1=(await c.from('giao_ly_lop').insert({ten_lop:'Lớp 1',nien_khoa:'2026-2027'}).select().single()).data;
    await c.from('giao_ly_lop').insert({ten_lop:'Lớp 2',nien_khoa:'2027-2028'});
    const hh=(await c.from('households').insert({household_code:'H1',head_name:'Ba A'}).select().single()).data;
    const mem=(await c.from('household_members').insert({household_id:hh.id,full_name:'Giỏi A',saint_name:'Maria',dob:'2015-01-01'}).select().single()).data;
    const hs=(await c.from('giao_ly_hoc_vien').insert([{lop_id:L1.id,ho_ten:'Giỏi A',full_name:'Giỏi A',ten_thanh:'Maria',member_id:mem.id,household_id:hh.id},{lop_id:L1.id,ho_ten:'Vắng B',full_name:'Vắng B'},{lop_id:L1.id,ho_ten:'Yếu C',full_name:'Yếu C'}]).select()).data;
    const g=(id,v)=>({lop_id:L1.id,hoc_vien_id:id,hk1_mieng:[v],hk1_15p:[v],hk1_giua_ky:v,hk1_thi:v,hk2_mieng:[v],hk2_15p:[v],hk2_giua_ky:v,hk2_thi:v,tac_phong:String(v)});
    await c.from('giao_ly_bang_diem').insert([g(hs[0].id,9),g(hs[1].id,9),g(hs[2].id,2)]);
    const att=[]; for(const d of ['2026-10-04','2026-10-11','2026-10-18','2026-10-25','2026-11-01']){ att.push({lop_id:L1.id,hoc_vien_id:hs[0].id,ngay_diem_danh:d,co_mat:true},{lop_id:L1.id,hoc_vien_id:hs[1].id,ngay_diem_danh:d,co_mat:d==='2026-10-04'},{lop_id:L1.id,hoc_vien_id:hs[2].id,ngay_diem_danh:d,co_mat:true}); }
    await c.from('giao_ly_diem_danh').insert(att); SFIDES.db.flush(); });
  await p.reload(); await wait(); await tab();
  const open=async(n)=>{ await p.getByText(n,{exact:true}).first().click(); await wait(); await wait(); };
  const S=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_lich_hoc').map(r=>[r.thu,r.gio_bat_dau,r.gio_ket_thuc,r.dia_diem,r.ap_dung_ca_nam].join('|')));
  await open('Lớp 1');
  await step('lịch: thêm', async()=>{ await p.click('#glBtnAddSched'); await wait(); await p.selectOption('#schThu','0'); await p.fill('#schStart','08:00'); await p.fill('#schEnd','09:30'); await p.fill('#schPlace','Phòng 1'); await p.fill('#schNote','Sau lễ'); await p.click('#schSubmit'); await wait(); console.log('  db:',JSON.stringify(await S())); });
  await step('lịch: giờ kết thúc trước giờ bắt đầu bị chặn', async()=>{ await p.click('#glBtnAddSched'); await wait(); await p.fill('#schStart','10:00'); await p.fill('#schEnd','09:00'); await p.click('#schSubmit'); await wait(); console.log('  lỗi:', await p.locator('#schError').textContent(), '| db:', (await S()).length); await p.evaluate(()=>glSchedClose()); });
  await step('lịch: sửa', async()=>{ await p.locator('[data-sched-edit]').first().click(); await wait(); await p.fill('#schPlace','Phòng 2'); await p.click('#schSubmit'); await wait(); console.log('  db:',JSON.stringify(await S())); });
  await step('lịch: sao chép sang Lớp 2', async()=>{ await p.click('#glBtnCopySched'); await wait(); await p.locator('#glCopyBody [data-cid]').filter({hasText:'Lớp 2'}).click(); await wait(); await wait(); console.log('  db:',JSON.stringify(await S())); });
  await step('lịch: in A4', async()=>{ await p.evaluate(()=>{ window.__h=null; window.gxPrintSheetA4=function(h){ window.__h=h; }; }); await p.click('#glBtnPrintSched'); await wait(); const h=await p.evaluate(()=>window.__h); console.log('  có tiêu đề:', /LỊCH HỌC GIÁO LÝ/.test(h), '| có dòng lịch:', /Phòng 2/.test(h)); });
  await step('lịch: tải lại + xóa', async()=>{ await p.reload(); await wait(); await tab(); await open('Lớp 1'); await p.locator('[data-sched-del]').first().click(); await wait(); await p.getByRole('button',{name:'XÁC NHẬN XÓA HOÀN TOÀN'}).click(); await wait(); console.log('  db:',JSON.stringify(await S())); });
  const hv=()=>p.evaluate(()=>{ const L=Object.fromEntries(SFIDES.db.table('giao_ly_lop').map(l=>[l.id,l.ten_lop])); return SFIDES.db.table('giao_ly_hoc_vien').map(h=>(h.full_name||h.ho_ten)+'@'+L[h.lop_id]).sort().join(', '); });
  await step('lên lớp: mở bảng, gợi ý đạt/không đạt', async()=>{ await p.click('#gxBtnPromote'); await wait(); await wait();
    console.log('  tick sẵn:', await p.locator('[data-pr]').evaluateAll(a=>a.map(e=>e.closest('tr').innerText.replace(/\s+/g,' ').slice(0,40)+' ='+e.checked)));
    console.log('  lớp đích:', await p.locator('#prTarget option').allTextContents()); });
  await step('lên lớp: xác nhận', async()=>{ await p.selectOption('#prTarget',{label:/Lớp 2/}).catch(async()=>{ const v=await p.locator('#prTarget option').filter({hasText:'Lớp 2'}).getAttribute('value'); await p.selectOption('#prTarget',v); });
    await p.click('#prRun'); await wait(); await wait(); console.log('  db:', await hv(), '| nhật ký:', await p.evaluate(()=>SFIDES.db.table('giao_ly_len_lop_log').length)); });
  await step('lên lớp: tải lại còn đúng', async()=>{ await p.reload(); await wait(); console.log('  db:', await hv()); await tab(); });
  await step('đồng bộ bí tích', async()=>{ await open('Lớp 2'); await p.click('#gxBtnSacSync'); await wait(); await p.selectOption('#sySac','rua_toi'); await p.fill('#syDate','2026-05-01'); await p.click('#syPrev'); await wait(); await wait();
    console.log('  xem trước:', (await p.locator('#syPreview').innerText()).replace(/\s+/g,' ').slice(0,120)); await p.click('#sySave'); await wait(); await wait();
    console.log('  sổ hộ:', await p.evaluate(()=>JSON.stringify(SFIDES.db.table('household_members').map(m=>[m.full_name,m.sacraments])))); });
  console.log('lỗi trang:',JSON.stringify(errs)); await b.close();
})();
