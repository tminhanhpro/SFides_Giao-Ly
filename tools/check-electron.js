/* 6.1 — mở app bằng Electron thật:  xvfb-run -a node tools/check-electron.js */
const path=require('path'), fs=require('fs'), os=require('os'), {_electron}=require('playwright');
(async()=>{
  const root=path.join(__dirname,'..'), dir=fs.mkdtempSync(path.join(os.tmpdir(),'sfides-'));
  const args=[root,'--user-data-dir='+dir].concat(process.getuid&&process.getuid()===0?['--no-sandbox']:[]);
  args.shift(); const opt={executablePath:process.env.SF_APP||require('electron'),args:process.env.SF_APP?args:[root].concat(args)}, errs=[];
  const app=await _electron.launch(opt), p=await app.firstWindow(); p.on('pageerror',e=>errs.push(e.message));
  await p.waitForSelector('#sfSetup');
  for(const [n,v] of Object.entries({parish_name:'GX',full_name:'QT',username:'quantri',password:'matkhau1',password2:'matkhau1'})) await p.fill('#sfSetup [name='+n+']',v);
  await p.click('#sfSetup button[type=submit]'); await p.check('#sfKey [data-ok]'); await p.click('#sfKey [data-go]'); await p.waitForTimeout(800);
  console.log('menu:', await app.evaluate(({Menu})=>Menu.getApplicationMenu().items.map(i=>i.label).join(', ')));
  console.log('thư viện:', await p.evaluate(()=>[typeof lucide,typeof XLSX,typeof QRCode,typeof jsQR,typeof html2pdf].join(' ')));
  const asked=p.evaluate(()=>sfPrompt('Thử')); await p.fill('#sfPrompt input','abc'); await p.press('#sfPrompt input','Enter'); console.log('hộp nhập:', await asked);
  const second=require('child_process').spawnSync(opt.executablePath,args,{timeout:20000});
  console.log('mở bản thứ hai → tự thoát:', second.status===0, '| cửa sổ đang mở:', app.windows().length);
  console.log('lưu tệp:', await p.evaluate(async()=>{ const png=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='),c=>c.charCodeAt(0));
    await sfDisk.write('thu/anh thử.png',png); const back=await sfDisk.read('thu/anh thử.png');
    const ok=await new Promise(r=>{ const i=new Image(); i.onload=()=>r(true); i.onerror=()=>r(false); i.src='sfides-file://thu/'+encodeURIComponent('anh thử.png'); });
    let chan=false; try{ await sfDisk.write('../ngoai.txt',png); }catch(e){ chan=true; }
    return 'đọc '+back.length+' byte, hiện ảnh '+ok+', chặn đường dẫn ngoài '+chan; }));
  await app.close();
  const saved=JSON.parse(fs.readFileSync(path.join(dir,'data.json'),'utf8'));
  console.log('data.json:', saved.tables.profiles.length,'tài khoản | tệp ảnh:', fs.existsSync(path.join(dir,'files','thu','anh thử.png')));
  const again=await _electron.launch(opt), q=await again.firstWindow(); await q.waitForSelector('#sfLogin');
  console.log('mở lại: còn dữ liệu (hiện màn đăng nhập)'); await again.close();
  console.log('Lỗi trang:',errs); process.exit(errs.length?1:0);
})().catch(e=>{ console.error(e.message); process.exit(1); });
