// Trích schema các bảng cần dùng từ file SQL tổng hợp của app tổng
const fs=require('fs');
const sql=fs.readFileSync('/home/claude/src/QLGX_V41_SQL_TONG_HOP.sql','utf8');
const TABLES=process.argv[2]?process.argv[2].split(','):null;
function splitTop(s){const out=[];let d=0,cur='',q=null;for(let i=0;i<s.length;i++){const c=s[i];if(q){cur+=c;if(c===q)q=null;continue;}if(c==="'"||c==='"'){q=c;cur+=c;continue;}if(c==='(')d++;if(c===')')d--;if(c===','&&d===0){out.push(cur);cur='';}else cur+=c;}if(cur.trim())out.push(cur);return out.map(x=>x.trim()).filter(Boolean);}
const schema={};
const re=/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?"?([a-z0-9_]+)"?\s*\(/gi;let m;
while((m=re.exec(sql))){
  let i=re.lastIndex,d=1;while(d>0&&i<sql.length){const c=sql[i++];if(c==='(')d++;else if(c===')')d--;}
  const body=sql.slice(re.lastIndex,i-1);const name=m[1].toLowerCase();
  const t=schema[name]||(schema[name]={cols:{},fks:[],unique:[]});
  for(const part of splitTop(body)){
    const low=part.toLowerCase();
    if(/^(primary\s+key|constraint|unique|foreign\s+key|check)/.test(low)){
      const u=part.match(/unique\s*\(([^)]*)\)/i);if(u)t.unique.push(u[1].split(',').map(x=>x.trim().replace(/"/g,'')));
      const f=part.match(/foreign\s+key\s*\(([^)]*)\)\s*references\s+(?:public\.)?"?([a-z0-9_]+)/i);if(f)t.fks.push({col:f[1].trim(),ref:f[2]});
      continue;}
    const cm=part.match(/^"?([a-z0-9_]+)"?\s+([a-z_]+(?:\s+with(?:out)?\s+time\s+zone)?(?:\[\])?)/i);if(!cm)continue;
    const col={type:cm[2].toLowerCase()};
    const dm=part.match(/default\s+((?:'[^']*'(?:::[a-z_ ]+)?)|(?:[a-z_]+\([^)]*\))|(?:[-\w.]+))/i);if(dm)col.default=dm[1];
    if(/not\s+null/i.test(part))col.notnull=true;
    const rf=part.match(/references\s+(?:public\.)?"?([a-z0-9_]+)"?/i);if(rf){t.fks.push({col:cm[1],ref:rf[1]});}
    if(/primary\s+key/i.test(part))col.pk=true;
    if(/\bunique\b/i.test(part))t.unique.push([cm[1]]);
    t.cols[cm[1]]=col;
  }
}
// alter table add column
const ra=/alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?(?:public\.)?"?([a-z0-9_]+)"?\s+([^;]+);/gi;
while((m=ra.exec(sql))){const name=m[1].toLowerCase();const t=schema[name];if(!t)continue;
  const adds=[...m[2].matchAll(/add\s+column\s+(?:if\s+not\s+exists\s+)?"?([a-z0-9_]+)"?\s+([a-z_]+(?:\s+with(?:out)?\s+time\s+zone)?)([^,]*)/gi)];
  for(const a of adds){const col={type:a[2].toLowerCase()};const dm=a[3].match(/default\s+((?:'[^']*'(?:::[a-z_ ]+)?)|(?:[a-z_]+\([^)]*\))|(?:[-\w.]+))/i);if(dm)col.default=dm[1];if(/not\s+null/i.test(a[3]))col.notnull=true;const rf=a[3].match(/references\s+(?:public\.)?"?([a-z0-9_]+)"?/i);if(rf)t.fks.push({col:a[1],ref:rf[1]});t.cols[a[1]]=t.cols[a[1]]||col;}}
const keep=TABLES||Object.keys(schema).filter(k=>k.startsWith('giao_ly_'));
const out={};for(const k of keep)if(schema[k])out[k]=schema[k];else console.error('MISSING',k);
fs.writeFileSync(process.argv[3]||'schema.json',JSON.stringify(out,null,1));
console.log(Object.keys(out).length,'tables');
for(const k of Object.keys(out))console.log(k,Object.keys(out[k].cols).length,'cols',out[k].fks.map(f=>f.col+'→'+f.ref).join(' '),out[k].unique.length?('uniq:'+JSON.stringify(out[k].unique)):'');
