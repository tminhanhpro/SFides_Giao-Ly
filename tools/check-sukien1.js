/* 5.2a — Sự Kiện: danh sách, tạo/sửa/xóa, lọc, lịch, tổng quan (thông báo, bảng tin), chương trình (agenda). */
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
  const tab=async()=>{ await p.click('[data-gl-section="sukien"]'); await wait(); await wait(); await patch(); };
  await tab();
  const E=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_su_kien').map(e=>[e.ten,e.loai,e.dia_diem,e.phi_tham_gia,e.is_deleted?'ĐÃ XÓA':''].join('|')));
  const A=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_su_kien_chuong_trinh').sort((a,b)=>a.thu_tu-b.thu_term||a.thu_tu-b.thu_tu).map(x=>x.noi_dung+'#'+x.thu_tu));
  await step('tạo hoạt động ×2', async()=>{
    console.log('  loại:', await p.locator('#skFilterLoai option').allTextContents(), '| trạng thái:', await p.locator('#skFilterTT option').allTextContents());
    for(const [ten,idx,dd,phi,bd] of [['Cắm trại hè',1,'Núi Dinh','150000','2027-01-10T07:00'],['Họp ban',0,'Nhà xứ','','2027-02-01T19:00']]){
      await p.click('#skBtnCreate'); await wait(); await p.fill('#skfTen',ten); await p.locator('#skfLoai').selectOption({index:idx}); await p.fill('#skfDiaDiem',dd);
      await p.fill('#skfBatDau',bd); await p.fill('#skfKetThuc',bd.replace(/T\d\d/,'T17')); if(phi) await p.fill('#skfPhi',phi); await p.fill('#skfMoTa','Mô tả '+ten);
      await p.locator('#skEventForm button[type=submit]').click(); await wait(); await wait(); }
    console.log('  db:',JSON.stringify(await E()),'| thẻ:',await p.locator('.sk-card').count()); });
  await step('lọc theo tên / loại / trạng thái', async()=>{
    await p.fill('#skFilterQ','trại'); await wait(); console.log('  tìm "trại":', await p.locator('.sk-card').count()); await p.fill('#skFilterQ','');
    const lo=await p.locator('#skFilterLoai option').evaluateAll(o=>o.map(x=>x.value)); await p.selectOption('#skFilterLoai',lo[1]); await wait(); console.log('  lọc loại', lo[1],':', await p.locator('.sk-card').count()); await p.selectOption('#skFilterLoai','');
    const tt=await p.locator('#skFilterTT option').evaluateAll(o=>o.map(x=>x.value)); await p.selectOption('#skFilterTT',tt[tt.length-1]); await wait(); console.log('  lọc trạng thái', tt[tt.length-1],':', await p.locator('.sk-card').count()); await p.selectOption('#skFilterTT',''); await wait(); });
  await step('chuyển dạng lịch / danh sách', async()=>{ await p.click('#skBtnCalToggle'); await wait(); console.log('  dạng lịch có chữ Cắm trại:', (await p.locator('#glSukienSection').innerText()).includes('Cắm trại')); await p.click('#skBtnCalToggle'); await wait(); });
  await step('mở chi tiết + tổng quan', async()=>{ await p.locator('.sk-card',{hasText:'Cắm trại hè'}).first().click(); await wait(); await wait();
    console.log('  tab:', await p.locator('[data-sk-tab]').allTextContents()); console.log('  mô tả hiện:', (await p.locator('#skDetailPane').innerText()).includes('Mô tả Cắm trại hè')); });
  await step('gửi thông báo thủ công', async()=>{ await p.click('#skBtnSendNotice'); await wait(); await p.fill('#skNoticeTitle','Nhắc mang áo ấm'); await p.fill('#skNoticeBody','Các em mang áo ấm.'); await p.locator('#skNoticeForm button[type=submit]').click(); await wait(); await wait();
    console.log('  nhật ký gửi:', await p.evaluate(()=>SFIDES.db.table('giao_ly_su_kien_thong_bao_log').length), '| nội bộ:', await p.evaluate(()=>SFIDES.db.table('thong_bao_noi_bo').length), '| hiện ở tổng quan:', (await p.locator('#skDetailPane').innerText()).includes('gửi tay')); });
  await step('bảng tin nhóm', async()=>{ await p.fill('#skNoteInput','Mai họp lúc 7h'); await p.click('#skNoteSend'); await wait(); await wait(); console.log('  hiện:', (await p.locator('#skDetailPane').innerText()).includes('Mai họp lúc 7h'), '| db:', await p.evaluate(()=>SFIDES.db.table('giao_ly_su_kien_bang_tin').length)); });
  await step('chương trình: thêm 3 mục', async()=>{ await p.click('[data-sk-tab="agenda"]'); await wait(); await wait();
    for(const [h,n] of [['2027-01-10T07:00','Tập trung'],['2027-01-10T08:00','Trò chơi'],['2027-01-10T12:00','Ăn trưa']]){ await p.click('#skAgendaAdd'); await wait(); await p.fill('#skAgBD',h); await p.fill('#skAgND',n); await p.locator('#skAgendaForm button[type=submit]').click(); await wait(); await wait(); }
    console.log('  db:',JSON.stringify(await p.evaluate(()=>SFIDES.db.table('giao_ly_su_kien_chuong_trinh').map(x=>x.noi_dung+'#'+x.thu_tu)))); });
  await step('chương trình: sửa, đổi thứ tự, xóa', async()=>{
    await p.locator('.skAgEdit').nth(1).click(); await wait(); await p.fill('#skAgND','Trò chơi lớn'); await p.locator('#skAgendaForm button[type=submit]').click(); await wait(); await wait();
    await p.locator('.skAgDown').first().click(); await wait(); await wait();
    const order=async()=>(await p.locator('#skDetailPane .flex-1.text-\\[13px\\]').allTextContents()); console.log('  sau đổi thứ tự:', await order());
    await p.locator('.skAgDel').last().click(); await wait(); await wait(); console.log('  sau xóa:', await order()); });
  await step('tải lại còn dữ liệu', async()=>{ await p.reload(); await wait(); await tab(); await p.locator('.sk-card',{hasText:'Cắm trại hè'}).first().click(); await wait(); await wait(); await p.click('[data-sk-tab="agenda"]'); await wait(); await wait(); console.log('  chương trình:', (await p.locator('#skDetailPane').innerText()).replace(/\s+/g,' ').slice(0,160)); });
  await step('sửa hoạt động', async()=>{ await p.click('#skBtnEditCore'); await wait(); await p.fill('#skfDiaDiem','Vũng Tàu'); await p.fill('#skfPhi','200000'); await p.locator('#skEventForm button[type=submit]').click(); await wait(); await wait(); console.log('  db:',JSON.stringify(await E())); });
  await step('quay lại danh sách', async()=>{ await p.click('#skBtnBack'); await wait(); console.log('  thẻ:', await p.locator('.sk-card').count()); });
  await step('xóa hoạt động (mật khẩu + xác nhận)', async()=>{ await p.locator('.sk-card',{hasText:'Họp ban'}).first().click(); await wait(); await wait(); await p.click('#skBtnEditCore'); await wait(); await p.click('#skBtnDeleteEvent'); await wait();
    await p.fill('#gxPwInput','matkhau1'); await p.click('#gxPwOk'); await wait(); await p.getByRole('button',{name:/Xoá Hoạt Động|XÁC NHẬN XÓA/i}).last().click(); await wait(); await wait();
    console.log('  db:',JSON.stringify(await E()),'| thẻ còn:', await p.locator('.sk-card').count()); });
  console.log('lỗi trang:',JSON.stringify(errs)); await b.close();
})();
