const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const src=fs.readFileSync('/home/claude/src/QLGX_V41_63.html','utf8');
const want=process.argv.slice(2);
const re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m;
while((m=re.exec(src))){
  const body=m[2];if(!body.trim()||/src=/.test(m[1]))continue;
  let ast;try{ast=acorn.parse(body,{ecmaVersion:'latest',allowReturnOutsideFunction:true});}catch(e){continue;}
  const start=src.slice(0,m.index).split('\n').length;
  const out=(name,n,kind)=>{const t=body.slice(n.start,n.end);console.log('\n//=== '+name+' ['+kind+' @block '+start+', '+t.length+' chars]\n'+(t.length>1400?t.slice(0,1400)+'\n/* ...cut... */':t));};
  for(const n of ast.body)if(n.type==='FunctionDeclaration'&&want.includes(n.id.name))out(n.id.name,n,'fn');
  walk.simple(ast,{AssignmentExpression(n){const l=n.left;if(l.type==='MemberExpression'&&l.object.name==='window'&&want.includes(l.property.name))out('window.'+l.property.name,n,'win');}});
}
