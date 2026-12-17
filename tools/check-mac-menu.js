/* 8.2 — các vai trò menu chỉ có trên Mac (hideOthers, unhide, zoom, front) có được Electron chấp nhận không:  xvfb-run -a node tools/check-mac-menu.js */
const path=require('path'), fs=require('fs'), os=require('os'), {_electron}=require('playwright');
(async()=>{
  const root=path.join(__dirname,'..'), dir=fs.mkdtempSync(path.join(os.tmpdir(),'sfmac-'));
  const app=await _electron.launch({executablePath:require('electron'),args:[root,'--user-data-dir='+dir].concat(process.getuid&&process.getuid()===0?['--no-sandbox']:[])});
  const p=await app.firstWindow(); await p.waitForSelector('#sfSetup');
  console.log('menu Mac dựng được:', await app.evaluate(({Menu})=>{
    const sep={type:'separator'};
    const m=Menu.buildFromTemplate([{label:'SFides',submenu:[{label:'Giới thiệu',click(){}},sep,{role:'hide'},{role:'hideOthers'},{role:'unhide'},sep,{role:'quit'}]},
      {label:'Cửa sổ',submenu:[{role:'minimize'},{role:'zoom'},sep,{role:'front'}]}]);
    return m.items.map(i=>i.label+':'+i.submenu.items.filter(x=>x.type!=='separator').length).join(' ');
  }));
  await app.close();
})().catch(e=>{ console.error(e.message); process.exit(1); });
