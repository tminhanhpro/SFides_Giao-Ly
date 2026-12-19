/* 5.1 — Quét QR điểm danh: camera giả phát đúng ảnh mã QR của học viên. */
const path=require('path'), {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1280,height:900}}), errs=[];
  p.on('pageerror',e=>errs.push(e.message)); let answer=''; p.on('dialog',d=>d.type()==='prompt'?d.accept(answer):d.accept()); p.setDefaultTimeout(6000);
  await p.addInitScript(`window.lucide={createIcons(){}};
    navigator.mediaDevices.getUserMedia=async()=>{ const c=document.createElement('canvas'); c.width=c.height=400; const g=c.getContext('2d');
      setInterval(()=>{ g.fillStyle='#fff'; g.fillRect(0,0,400,400); if(window.__qr) g.drawImage(window.__qr,50,50,300,300); },100); return c.captureStream(10); };`);
  const wait=(t)=>p.waitForTimeout(t||900);
  const step=async(n,fn)=>{ try{ await fn(); await wait(); console.log('OK',n); }catch(e){ console.log('LỖI',n,e.message.split('\n').slice(0,3).join(' | ')); process.exitCode=1; } };
  await p.goto('file://'+path.join(__dirname,'../src/renderer/index.html')); await wait();
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await wait(1500);
  await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]'); await wait();
  await p.evaluate(async()=>{ const c=SFIDES.db.client;
    const L=(await c.from('giao_ly_lop').insert({ten_lop:'Lớp 1',nien_khoa:'2026-2027'}).select().single()).data;
    await c.from('giao_ly_hoc_vien').insert([{lop_id:L.id,ho_ten:'Nguyễn An'},{lop_id:L.id,ho_ten:'Lê Bình'}]); SFIDES.db.flush(); });
  await p.reload(); await wait();
  const DD=()=>p.evaluate(()=>SFIDES.db.table('giao_ly_diem_danh').map(x=>[x.hoc_vien_id,x.co_mat]));
  const code=(i)=>p.evaluate(async i=>(await SFIDES.db.client.rpc('gl_sign_checkin_code',{p_hoc_vien_id:SFIDES.db.table('giao_ly_hoc_vien')[i].id})).data,i);
  await p.click('[data-nav="lop"]'); await wait(); await p.selectOption('#glClassSelect',{label:'Lớp 1'}); await wait(1500);
  await step('quét bằng camera',async()=>{
    const c=await code(0); console.log('  mã:',String(c).slice(0,12)+'…');
    await p.evaluate(c=>{ const d=document.createElement('div'); new QRCode(d,{text:c,width:300,height:300,correctLevel:QRCode.CorrectLevel.M}); window.__qr=d.querySelector('canvas'); },c);
    await p.click('#glBtnQrScan'); await wait(3000);
    console.log('  nhật ký quét:', (await p.locator('#glQrLog').innerText()).trim(), '| db:', (await DD()).length);
    if((await DD()).length!==1) throw new Error('quét không ghi điểm danh');
    await wait(3500); if((await DD()).length!==1) throw new Error('quét lặp ghi trùng');
  });
  await step('nhập mã tay + mã giả bị từ chối',async()=>{
    await p.evaluate(()=>{ window.__qr=null; });
    const c=await code(1); answer=c.slice(0,-1)+(c.endsWith('0')?'1':'0'); await p.click('#glQrManualBtn'); await p.fill('#sfPrompt input',answer); await p.press('#sfPrompt input','Enter'); await wait();
    if((await DD()).length!==1) throw new Error('mã giả được nhận');
    await wait(4000); answer=c; await p.click('#glQrManualBtn'); await p.fill('#sfPrompt input',answer); await p.press('#sfPrompt input','Enter'); await wait(1500); console.log('  db:',(await DD()).length);
    if((await DD()).length!==2) throw new Error('nhập tay không ghi');
    await p.click('#glQrCloseBtn');
  });
  console.log('Lỗi trang:',errs); await b.close();
})();
