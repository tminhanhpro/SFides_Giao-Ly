/* 5.1 — rà ngân hàng câu hỏi + sinh đề thi + PDF. */
const path=require('path'), {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:900},acceptDownloads:true}), errs=[];
  require('./lib/tab-tu-dong.js')(p);
  p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); p.setDefaultTimeout(6000);
  await p.addInitScript(`window.lucide={createIcons(){}};`); p.on('console',m=>{ if(m.text().startsWith('TOAST')) console.log('  ',m.text()); });
  const wait=()=>p.waitForTimeout(700);
  const step=async(name,fn)=>{ try{ await fn(); await wait(); console.log('OK',name); }catch(e){ console.log('LỖI',name,e.message.split('\n').slice(0,4).join(' | ')); } };
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html')); await wait();
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.waitForTimeout(1500);
  await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]'); await wait();
  await p.click('[data-nav="lop"]'); await wait(); await wait(); await p.evaluate(()=>{ const o=window.toast; window.toast=function(m,v){ console.log('TOAST '+v+': '+m); return o&&o.apply(this,arguments); }; });
  const Q=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_cau_hoi').map(q=>[q.nganh,q.khoi,q.bai,q.loai,q.muc_do,q.noi_dung.slice(0,18),q.dap_an_dung].join('|')));
  const cnt=()=>p.locator('#qbCount').textContent();
  console.log('  thẻ ngân hàng:', await p.locator('#glExamCard').isVisible(), await cnt());
  await step('thêm từng câu (Lưu & nhập câu tiếp)', async()=>{
    await p.click('#qbBtnOpen'); await wait();
    await p.fill('#qbNganh','Thiếu Nhi'); await p.fill('#qbKhoi','Lớp 1'); await p.fill('#qbBai','Bài 1');
    await p.selectOption('#qbLoai','tn'); await p.selectOption('#qbMuc','de');
    await p.fill('#qbNoiDung','Chúa Giêsu sinh ra ở đâu?');
    const a=p.locator('[data-qb-ans]'); await a.nth(0).fill('Bê-lem'); await a.nth(1).fill('Nadarét'); await a.nth(2).fill('Giêrusalem'); await a.nth(3).fill('Rôma');
    await p.click('#qbSaveNext'); await wait(); await wait();
    console.log('  db:', JSON.stringify(await Q()), '| phiên:', (await p.locator('#qbSession').textContent()).slice(0,40), '| nội dung đã xóa:', (await p.inputValue('#qbNoiDung'))==='');
  });
  await step('thêm tự luận + đúng/sai', async()=>{
    await p.selectOption('#qbLoai','tl'); await p.fill('#qbNoiDung','Kể tên 3 ngôi vị Thiên Chúa.'); await p.fill('#qbTuLuan','Cha, Con, Thánh Thần'); await p.click('#qbSaveNext'); await wait(); await wait();
    await p.selectOption('#qbLoai','ds'); await p.fill('#qbNoiDung','Chúa Nhật là ngày của Chúa.'); await p.click('#qbSaveNext'); await wait(); await wait();
    console.log('  db:', JSON.stringify(await Q()));
  });
  await step('nhập hàng loạt: phân tích + lưu tất cả', async()=>{
    await p.click('[data-qb-tab="bulk"]'); await wait();
    await p.selectOption('#qbBLoai','tn'); await p.fill('#qbBNganh','Thiếu Nhi'); await p.fill('#qbBKhoi','Lớp 1'); await p.fill('#qbBBai','Bài 2'); await p.selectOption('#qbBMuc','kho');
    const mk=(n)=>`Câu ${n}: Câu hỏi số ${n}?\nA. Một\n*B. Hai\nC. Ba\nD. Bốn`;
    await p.fill('#qbBulkText',[1,2,3,4].map(mk).join('\n\n')+'\n\nCâu 5: Câu lỗi không đáp án?\nA. Một'); await p.click('#qbParse'); await wait();
    console.log('  phân tích:', await p.locator('#qbParseInfo').textContent());
    await p.click('#qbSaveAll'); await wait(); console.log('  lưu khi còn câu lỗi → db:', (await Q()).length, '(đúng: bị chặn)'); await p.locator('[data-qbdel]').last().click(); await wait(); await p.click('#qbSaveAll'); await wait(); await wait(); await wait();
    console.log('  số câu trong db:', (await Q()).length, '| bài 2:', (await Q()).filter(x=>x.includes('Bài 2')).length);
    await p.evaluate(()=>qbCloseModal());
  });
  await step('đếm + lọc + tìm kiếm', async()=>{
    console.log('  ', await cnt());
    await p.fill('#qbfBai','Bài 2'); await wait(); console.log('  lọc Bài 2 →', await p.locator('[data-qb-edit]').count(), 'dòng');
    await p.fill('#qbfBai',''); await p.fill('#qbfQ','số 3'); await wait(); console.log('  tìm "số 3" →', await p.locator('[data-qb-edit]').count(), 'dòng'); await p.fill('#qbfQ',''); await wait();
  });
  await step('tải lại còn câu hỏi', async()=>{ await p.reload(); await wait(); await p.click('[data-nav="lop"]'); await wait(); await wait(); console.log('  ', await cnt()); });
  await step('sửa câu hỏi', async()=>{ await p.fill('#qbfQ','sinh ra ở đâu'); await wait(); await p.evaluate(()=>{ const o=window.toast; window.toast=function(m,v){ console.log('TOAST '+v+': '+m); return o&&o.apply(this,arguments); }; }); console.log('  dòng sau lọc:', await p.locator('[data-qb-edit]').count()); console.log('  nút:', await p.evaluate(()=>document.querySelector('[data-qb-edit]').outerHTML.slice(0,90))); await p.locator('[data-qb-edit]').first().click(); await wait(); console.log('  modal:', await p.evaluate(()=>{const m=document.getElementById('questionBankModal'); return m? m.className : 'không có'}));
    await p.fill('#qbNoiDung','Chúa Giêsu giáng sinh ở đâu?'); await p.click('#qbSaveNext'); await wait(); await wait(); console.log('  db:', JSON.stringify((await Q()).filter(x=>x.includes('Bài 1')&&x.includes('tn')))); await p.evaluate(()=>qbCloseModal()); await p.fill('#qbfQ',''); await wait(); });
  await step('sao chép sang lớp khác', async()=>{ const n=(await Q()).length; await p.locator('[data-qb-copy]').first().click(); await wait();
    await p.fill('#qbCpBlock','Ấu Nhi'); await p.fill('#qbCpClass','Lớp 2'); await p.click('#qbCpOk'); await wait(); await wait(); console.log('  trước/sau:', n, (await Q()).length); });
  await step('xóa 1 câu', async()=>{ const n=(await Q()).length; await p.fill('#qbfNganh','Thiếu Nhi'); await p.fill('#qbfBai','Bài 2'); await wait(); await p.locator('[data-qb-del]').first().click(); await wait(); console.log('  trước/sau:', n, (await Q()).length); await p.fill('#qbfNganh',''); await p.fill('#qbfBai',''); await wait(); });
  await step('xóa nhiều câu (chọn tất cả → xóa)', async()=>{ await p.fill('#qbfNganh','Ấu Nhi'); await wait(); await p.check('#qbSelAll'); await wait(); console.log('  đã chọn:', await p.locator('#qbSelInfo').textContent()); await p.click('#qbBulkDel'); await wait(); await p.fill('#gxPwInput','matkhau1'); await p.click('#gxPwOk'); await wait(); await wait(); console.log('  còn:', (await Q()).length, await p.locator('#qbSelInfo').textContent()); await p.fill('#qbfNganh',''); await wait(); });
  await step('ẩn/hiện ngân hàng', async()=>{ await p.click('#qbToggleBank'); await wait(); const h=await p.locator('#qbBankWrap').isVisible(); await p.click('#qbToggleBank'); await wait(); console.log('  ẩn:', !h, 'hiện lại:', await p.locator('#qbBankWrap').isVisible()); });
  const E=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_de_thi')?.length ?? 'không có bảng');
  await step('sinh đề thi 2 mã', async()=>{
    await p.evaluate(async()=>{ const rows=[]; for(const m of ['de','tb','kho']){ for(let i=0;i<4;i++) rows.push({nganh:'Thiếu Nhi',khoi:'Lớp 1',bai:'Bài 1',loai:'tn',muc_do:m,noi_dung:'TN '+m+' '+i,dap_an_a:'a',dap_an_b:'b',dap_an_c:'c',dap_an_d:'d',dap_an_dung:'B',thang_diem:1}); for(let i=0;i<2;i++) rows.push({nganh:'Thiếu Nhi',khoi:'Lớp 1',bai:'Bài 1',loai:'tl',muc_do:m,noi_dung:'TL '+m+' '+i,thang_diem:1}); } await SFIDES.db.client.from('giao_ly_cau_hoi').insert(rows); SFIDES.db.flush(); });
    await p.click('#gxBtnExamGen'); await wait(); await wait();
    console.log('  thống kê:', await p.locator('#egStat').textContent());
    const ng=await p.locator('#egNganh option').allTextContents(), kh=await p.locator('#egKhoi option').allTextContents(); console.log('  khối:',ng,'lớp:',kh);
    await p.selectOption('#egNganh',{label:'Thiếu Nhi'}); await wait(); await p.selectOption('#egKhoi',{label:'Lớp 1'}); await wait();
    const bai=await p.locator('#egBai option').allTextContents(); console.log('  bài:',bai); await p.selectOption('#egBai',bai[0]);
    await p.fill('#egNTN','3'); await p.fill('#egDTN','6'); await p.fill('#egNTL','1'); await p.fill('#egDTL','4'); await p.fill('#egN','2');
    await p.fill('#egPde','34'); await p.fill('#egPtb','33'); await p.fill('#egPkho','33'); await wait();
    console.log('  cảnh báo:', await p.locator('#egWarn').textContent());
    await p.click('#egRun'); await wait(); await wait(); await wait();
    console.log('  số đề lưu:', await E(), '| tab mã đề:', await p.locator('#egTabs button').allTextContents(), '| xem trước có chữ:', (await p.locator('#egPreview').textContent()).length>100);
  });
  await step('tải PDF đề thi + đáp án', async()=>{
    for(const id of ['egPdfDe','egPdfDa']){ const [d]=await Promise.all([p.waitForEvent('download',{timeout:25000}), p.click('#'+id)]); const f=await d.path(); console.log('  ',d.suggestedFilename(), require('fs').statSync(f).size,'byte'); }
  });
  console.log('lỗi trang:',JSON.stringify(errs)); await b.close();
})();
