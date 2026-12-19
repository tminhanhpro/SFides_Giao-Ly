/* Rà 3 nút Giai đoạn 4: Sổ hộ, Hồ sơ đầy đủ, Nhập Excel. */
const path=require('path'), {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:900}}), errs=[];
  p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept()); p.setDefaultTimeout(5000);
  await p.addInitScript(`window.lucide={createIcons(){}};`);
  await p.addInitScript({path:require.resolve('xlsx/dist/xlsx.full.min.js')});
  const wait=()=>p.waitForTimeout(700), rows=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_lop').map(l=>l.ten_lop+' | '+(l.nien_khoa||l.nam_hoc||'')));
  const step=async(name,fn)=>{ try{ await fn(); await wait(); console.log('OK',name, JSON.stringify(await rows())); }catch(e){ console.log('LỖI',name,e.message.split('\n')[0]); } };
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html')); await wait();
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.waitForTimeout(1500);
  await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]'); await wait();
  const tab=async()=>{ await p.click('[data-nav="lop"]'); await wait(); await p.click('[data-gl-subtab="student"]'); await wait(300); }; /* 5.3: thẻ Học Viên nay là tab con */
  await tab();
  const T=n=>p.evaluate(n=>SFIDES.db.table(n),n);
  const open=async()=>{ await p.selectOption('#glClassSelect',{label:'Lớp Thử'}); await wait(); };
  await p.evaluate(()=>document.getElementById('glBtnCreateClass').click()); await p.fill('#ccTenLop','Lớp Thử'); await p.click('#ccSubmit'); await wait(); await open();
  const fill=async(o)=>{ const f=p.locator('[data-body] form'); for(const [n,v] of Object.entries(o)){ const e=f.locator('[name='+n+']'); if(n==='gender'||n==='relationship') await e.selectOption(v); else await e.fill(v); } await f.locator('[type=submit]').click(); await wait(); };
  await step('sổ hộ: thêm hộ + 3 người', async()=>{ await p.click('[data-soho]'); await fill({household_code:'H01',head_name:'Ba',zone:'Khu 1',address:'Ấp 2'}); await p.click('[data-open="0"]');
    await fill({full_name:'Lê Ba',relationship:'Chủ hộ',gender:'Nam',phone:'0901234567'}); await fill({full_name:'Lê Má',relationship:'Vợ/Chồng',gender:'Nữ'}); await fill({full_name:'Lê Con',relationship:'Con',dob:'2015-03-05'});
    console.log('  hộ', (await T('households')).length, 'người', (await T('household_members')).length); await p.getByRole('button',{name:'Đóng',exact:true}).last().click(); });
  await step('hồ sơ: điền từ sổ hộ', async()=>{ await p.click('button[data-hoso=""]'); const f=p.locator('form:has([name=ten_cha])'); await f.locator('select').nth(0).selectOption({index:1}); await wait(); await f.locator('select').nth(1).selectOption({label:'Lê Con'});
    await f.locator('[type=submit]').click(); await wait(); const h=(await T('giao_ly_hoc_vien'))[0]||{}; console.log('  ', h.full_name, '| cha', h.ten_cha, h.sdt_cha, '| mẹ', h.ten_me, '|', h.giao_khu, h.dia_chi); });
  await step('hồ sơ: sửa ở dòng', async()=>{ await p.locator('#glStudentBody [data-hoso]').first().click(); const f=p.locator('form:has([name=ten_cha])'); await f.locator('[name=noi_sinh]').fill('Bà Rịa'); await f.locator('[type=submit]').click(); await wait(); console.log('  ', (await T('giao_ly_hoc_vien'))[0].noi_sinh); });
  await step('nhập Excel', async()=>{ const X=require('xlsx'), wb=X.utils.book_new(); X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet([['Họ và tên','Ngày sinh'],['Phạm D','01/02/2016'],['Lê Con','05/03/2015'],['','01/01/2016']]),'S'); X.writeFile(wb,'/tmp/hv.xlsx');
    await p.click('[data-xlsx]'); await p.setInputFiles('input[type=file][accept*=xlsx]','/tmp/hv.xlsx'); await wait(); await p.locator('[data-ok]:has-text("Lưu 1")').click(); await wait(); console.log('  ', (await T('giao_ly_hoc_vien')).map(x=>x.full_name)); });
  await step('tải file mẫu', async()=>{ const d=p.waitForEvent('download'); await p.getByRole('button',{name:'Tải file mẫu'}).click(); console.log('  ', (await d).suggestedFilename()); });
  console.log('lỗi trang:',JSON.stringify(errs)); await b.close();
})();
