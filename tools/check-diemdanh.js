/* 5.1 — rà điểm danh: tầng 1 (hôm nay), tầng 2 (lịch sử), in thẻ QR, quét QR (nhập mã tay). */
const path=require('path'), {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:900}}), errs=[];
  require('./lib/tab-tu-dong.js')(p);
  p.on('pageerror',e=>errs.push(e.message)); p.setDefaultTimeout(5000);
  let promptAnswer=null; p.on('dialog',d=>{ if(d.type()==='prompt') d.accept(promptAnswer||''); else d.accept(); });
  await p.addInitScript(`window.lucide={createIcons(){}};`);
  const wait=()=>p.waitForTimeout(700);
  const step=async(name,fn)=>{ try{ await fn(); await wait(); console.log('OK',name); }catch(e){ console.log('LỖI',name,e.message.split('\n')[0]); } };
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html')); await wait();
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.waitForTimeout(1500);
  await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]'); await wait();
  const tab=async()=>{ await p.click('[data-nav="lop"]'); await wait(); };
  await tab();
  await p.evaluate(()=>document.getElementById('glBtnCreateClass').click()); await p.fill('#ccTenLop','Lớp Thử'); await p.click('#ccSubmit'); await wait();
  await p.evaluate(async()=>{ const c=SFIDES.db.client, l=SFIDES.db.table('giao_ly_lop')[0];
    await c.from('giao_ly_hoc_vien').insert([{lop_id:l.id,ho_ten:'Nguyễn A',full_name:'Nguyễn A'},{lop_id:l.id,ho_ten:'Trần B',full_name:'Trần B'},{lop_id:l.id,ho_ten:'Lê C',full_name:'Lê C'}]); SFIDES.db.flush(); });
  await p.reload(); await wait(); await tab(); await p.selectOption('#glClassSelect',{label:'Lớp Thử'}); await wait();
  const att=()=>p.evaluate(()=>{ const hv=Object.fromEntries(SFIDES.db.table('giao_ly_hoc_vien').map(h=>[h.id,h.full_name||h.ho_ten])); return SFIDES.db.table('giao_ly_diem_danh').map(a=>hv[a.hoc_vien_id]+':'+(a.co_mat?'M':(a.co_phep?'P':'V'))).sort().join(', '); });
  const today=()=>p.locator('table tbody tr').allTextContents().then(a=>a.map(s=>s.replace(/\s+/g,' ').trim()));
  await step('tầng 1: điểm danh hôm nay (dòng 1 có mặt, dòng 2-3 vắng có phép)', async()=>{
    await p.click('#glBtnQuickAtt'); await wait();
    await p.locator('[data-qa-mat]').nth(0).check();
    await p.locator('[data-qa-mat]').nth(1).uncheck(); await p.locator('[data-qa-perm]').nth(1).check();
    await p.locator('[data-qa-mat]').nth(2).uncheck(); await p.locator('[data-qa-perm]').nth(2).uncheck();
    await p.click('#qaSave'); await wait(); await wait();
    console.log('  dữ liệu:', await att());
    console.log('  bảng:', JSON.stringify((await today()).filter(s=>/Có mặt|Vắng|Chưa/.test(s))));
  });
  await step('tải lại, tầng 1 còn nguyên; mở lại form thấy đúng trạng thái', async()=>{
    await p.reload(); await wait(); await tab(); await p.selectOption('#glClassSelect',{label:'Lớp Thử'}); await wait();
    console.log('  dữ liệu:', await att());
    await p.click('#glBtnQuickAtt'); await wait();
    console.log('  tích sẵn:', await p.locator('[data-qa-mat]').evaluateAll(a=>a.map(e=>e.checked)), 'phép:', await p.locator('[data-qa-perm]').evaluateAll(a=>a.map(e=>e.checked)));
    await p.evaluate(()=>document.getElementById('quickAttendanceModal').classList.add('hidden'));
  });
  await step('tầng 2: lịch sử học viên (thống kê + lịch tháng)', async()=>{
    await p.locator('[data-gl-att-hist]').nth(1).click(); await wait();
    console.log('  tiêu đề:', await p.locator('#saTitle').textContent(), '|', (await p.locator('#saBody').textContent()).match(/Có mặt: \d+ buổi \| Vắng: \d+ buổi \(có phép \d+\)/)?.[0]);
    const prev=p.locator('[data-sa-prev]'); if(await prev.isEnabled()){ await prev.click(); await wait(); console.log('  lùi tháng:', (await p.locator('#saBody').textContent()).match(/Tháng \d+\/\d+/)?.[0]); }
    await p.evaluate(()=>document.getElementById('studentAttendanceModal').classList.add('hidden'));
  });
  await step('in thẻ QR', async()=>{
    await p.evaluate(()=>{ window.__pv=null; const o=window.openPrintView; window.openPrintView=function(a){ window.__pv=a; }; });
    await p.click('[data-gl-section="hocvien"], #glBtnPrintQr').catch(()=>{});
    await p.click('#glBtnPrintQr'); await p.waitForTimeout(2500);
    const r=await p.evaluate(()=>window.__pv&&{t:window.__pv.title,imgs:(window.__pv.bodyHtml.match(/<img /g)||[]).length,fail:(window.__pv.bodyHtml.match(/Không/g)||[]).length});
    console.log('  khung in:', JSON.stringify(r));
  });
  await step('quét QR (nhập mã tay) → điểm danh', async()=>{
    const info=await p.evaluate(async()=>{ const c=SFIDES.db.client, hv=SFIDES.db.table('giao_ly_hoc_vien').find(h=>(h.full_name||h.ho_ten)==='Lê C');
      const r=await c.rpc('gl_sign_checkin_code',{p_hoc_vien_id:hv.id}); const bad=await c.rpc('gl_verify_checkin_code',{p_code:r.data.slice(0,-3)+'xxx'});
      return {code:r.data,badOk:!!bad.data}; });
    console.log('  mã ký:', info.code.slice(0,12)+'…', '| mã giả bị từ chối:', !info.badOk);
    await p.evaluate(async()=>{ await SFIDES.db.client.from('giao_ly_diem_danh').delete().neq('id','0'); SFIDES.db.flush(); }); console.log('  trước khi quét:', JSON.stringify(await att()));
    promptAnswer=info.code;
    await p.click('#glBtnQrScan'); await wait(); await p.click('#glQrManualBtn'); await wait(); await wait();
    console.log('  dữ liệu:', await att());
  });
  console.log('lỗi trang:',JSON.stringify(errs)); await b.close();
})();
