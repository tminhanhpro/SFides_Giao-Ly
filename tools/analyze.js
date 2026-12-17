const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const src=fs.readFileSync('/home/claude/src/QLGX_V41_63.html','utf8');
const blocks=[];
const re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m;
while((m=re.exec(src))){const start=src.slice(0,m.index).split('\n').length;blocks.push({start,attrs:m[1],body:m[2]});}
const need=['QRCode','XLSX','__hubRows','__units','_allHouseholds','currentUser','displayUsername','getPastoralUnits','getSupabase','gxAskPassword','gxBigDialog','gxCanSeeGiaoLy','gxCertOpenStudent','gxEsc','gxGetDeviceId','gxLoadParishHead','gxLogActivity','gxOnline','gxOpenActionSheet','gxOpenSignedUrl','gxPaintHeaderTitleLines','gxParishHead','gxPrintSheetA4','gxToastError','gxTodayVN','gxXlsxCell','openPrintView','paintParishEverywhere','showRedAlert','startGenericDelete','toast','cleanupRealtimeChannels','closeModal','groupDigits','icon','mountSupportCard','hasRole','isBGL','isGLV','gxCanSeeGiaoLy'];
const where={};
for(const b of blocks){
  if(!b.body.trim()||/src=/.test(b.attrs))continue;
  let ast;try{ast=acorn.parse(b.body,{ecmaVersion:'latest',allowReturnOutsideFunction:true});}catch(e){console.log('PARSE FAIL block',b.start,e.message.slice(0,80));continue;}
  for(const n of ast.body){
    if(n.type==='FunctionDeclaration'&&need.includes(n.id.name))(where[n.id.name]=where[n.id.name]||[]).push(b.start+':fn');
    if(n.type==='VariableDeclaration')for(const d of n.declarations)if(need.includes(d.id.name))(where[d.id.name]=where[d.id.name]||[]).push(b.start+':var');
  }
  // any window.X = ... anywhere
  walk.simple(ast,{AssignmentExpression(n){const l=n.left;if(l.type==='MemberExpression'&&l.object.name==='window'&&l.property&&need.includes(l.property.name||l.property.value))(where[l.property.name]=where[l.property.name]||[]).push(b.start+':win')}});
}
for(const k of need)console.log(k.padEnd(26),(where[k]||['??']).join(', '));
