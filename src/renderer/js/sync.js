/* SFides — sync.js : đồng bộ thủ công (Giai đoạn 7).
 * meta.sync.rows["bảng|khóa"] = { h: dấu vân tay (null = đã xóa), t: lúc sửa, n: số thứ tự trên máy này, p: các dấu cũ } */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesSync = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var FORMAT = 'sfides-sync', HIST = 20;

  function stable(v){
    if(v===null || typeof v!=='object') return JSON.stringify(v===undefined?null:v);
    if(Array.isArray(v)) return '['+v.map(stable).join(',')+']';
    return '{'+Object.keys(v).sort().filter(function(k){ return v[k]!==undefined && v[k]!==null; }).map(function(k){ return JSON.stringify(k)+':'+stable(v[k]); }).join(',')+'}';
  }
  function hash(row){
    var c = Object.assign({}, row); delete c.updated_at;
    var s = stable(c), a = 0x811c9dc5, b = 0x01000193;
    for(var i=0;i<s.length;i++){ var x=s.charCodeAt(i); a=Math.imul(a^x,16777619); b=Math.imul(b^x,2246822519); }
    return (a>>>0).toString(36)+'.'+(b>>>0).toString(36);
  }
  /* Bảng không có cột id: khóa ghép từ các cột *_id */
  function keyOf(row){
    if(row.id!=null) return String(row.id);
    return Object.keys(row).filter(function(k){ return /_id$/.test(k); }).sort().map(function(k){ return row[k]; }).join('+') || hash(row);
  }
  function meta(state){
    var m = state.meta.sync || (state.meta.sync = { seq:0, rows:{} });
    if(!m.dbId) m.dbId = 'db-'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
    return m;
  }

  /* Gọi trước mỗi lần lưu: ghi nhận dòng mới, dòng sửa, dòng đã xóa (bắt được mọi đường ghi). */
  function stamp(state, now){
    var m = meta(state), seen = {}, first = !m.started;
    now = now || new Date().toISOString();
    Object.keys(state.tables).forEach(function(t){
      state.tables[t].forEach(function(r){
        var k = t+'|'+keyOf(r), h = hash(r), e = m.rows[k];
        seen[k] = 1;
        if(e && e.h===h) return;
        var p = e ? (e.p||[]).concat(e.h===null?['x']:[e.h]).slice(-HIST) : [];
        m.rows[k] = { h:h, t: first ? (r.updated_at||r.created_at||'1970-01-01') : now, n:++m.seq, p:p };
      });
    });
    Object.keys(m.rows).forEach(function(k){
      var e = m.rows[k];
      if(e.h===null || seen[k]) return;
      m.rows[k] = { h:null, t:now, n:++m.seq, p:(e.p||[]).concat(e.h).slice(-HIST) };
    });
    m.started = true;
    return m;
  }

  function b64(bytes){
    var s=''; for(var i=0;i<bytes.length;i+=0x8000) s+=String.fromCharCode.apply(null, bytes.subarray(i,i+0x8000));
    return btoa(s);
  }
  function unb64(s){ var x=atob(s), a=new Uint8Array(x.length); for(var i=0;i<x.length;i++) a[i]=x.charCodeAt(i); return a; }
  async function pipe(bytes, stream){ return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
  async function pack(obj){ return pipe(new TextEncoder().encode(JSON.stringify(obj)), new CompressionStream('gzip')); }
  async function unpack(bytes){
    var obj;
    try{ obj = JSON.parse(new TextDecoder().decode(await pipe(bytes, new DecompressionStream('gzip')))); }
    catch(_){ throw new Error('Tệp không đọc được hoặc không phải gói SFides.'); }
    if(!obj || obj.format!==FORMAT || !obj.rows) throw new Error('Tệp không phải gói đồng bộ SFides.');
    return obj;
  }

  /* opts.changedOnly: chỉ lấy phần đổi từ lần xuất trước. readFile(key) → Uint8Array */
  async function build(state, opts, readFile){
    opts = opts || {};
    var m = stamp(state), since = opts.changedOnly ? (m.lastExport||0) : 0;
    var byKey = {};
    Object.keys(state.tables).forEach(function(t){ state.tables[t].forEach(function(r){ byKey[t+'|'+keyOf(r)] = r; }); });
    var rows = [];
    Object.keys(m.rows).forEach(function(k){
      var e = m.rows[k]; if(e.n<=since) return;
      rows.push({ k:k, h:e.h, t:e.t, p:e.p||[], row: e.h===null ? null : byKey[k] });
    });
    var idx = state.meta.files || {}, files = [];
    var wanted = JSON.stringify(rows.map(function(x){ return x.row; }));
    for(var key of Object.keys(idx)){
      var name = key.slice(key.indexOf('/')+1);
      if(opts.changedOnly && !(idx[key].updated_at > (m.lastExportAt||'')) && wanted.indexOf(name)<0) continue;
      var bytes = readFile ? await readFile(key) : null;
      if(bytes) files.push({ key:key, info:idx[key], data:b64(new Uint8Array(bytes)) });
    }
    return { format:FORMAT, version:1, dbId:m.dbId, createdAt:new Date().toISOString(), changedOnly:!!opts.changedOnly,
      secret: state.meta.checkin_secret||null, rows:rows, files:files, seq:m.seq };
  }
  /* Gọi sau khi gói đã được lưu ra tệp */
  function markExported(state, pkg){ var m = meta(state); m.lastExport = pkg.seq; m.lastExportAt = pkg.createdAt; }

  /* ---------- 7.2 Nhập gói: xem trước + gộp ---------- */
  function tok(h){ return h==null ? 'x' : h; }
  function descends(n, o){ return (n.p||[]).indexOf(tok(o.h))>=0; }
  function union(){ var out=[]; for(var i=0;i<arguments.length;i++) (arguments[i]||[]).forEach(function(x){ if(out.indexOf(x)<0) out.push(x); }); return out.slice(-40); }
  function clone(v){ return v==null?v:JSON.parse(JSON.stringify(v)); }
  function split(k){ var i=k.indexOf('|'); return [k.slice(0,i), k.slice(i+1)]; }
  var LABELS = ['ten_lop','ho_ten','full_name','username','ten','name','title','tieu_de','code','id'];
  function label(row){
    if(!row) return '(đã xóa)';
    for(var i=0;i<LABELS.length;i++){ var v=row[LABELS[i]]; if(v!=null && v!=='') return String(v).slice(0,60); }
    return '';
  }
  /* Các cột khác nhau giữa hai bản (bỏ qua updated_at) */
  function diff(a, b){
    a=a||{}; b=b||{};
    return Object.keys(Object.assign({},a,b)).filter(function(c){ return c!=='updated_at' && stable(a[c])!==stable(b[c]); })
      .map(function(c){ return { col:c, local:a[c]==null?null:a[c], remote:b[c]==null?null:b[c] }; });
  }

  /* Chỉ đọc, không đổi dữ liệu. opts.checkUnique(bảng, dòng) → có lỗi trùng khóa thì trả giá trị đúng. */
  function plan(state, pkg, opts){
    opts = opts || {};
    var m = stamp(state), P = { from:pkg.dbId, createdAt:pkg.createdAt, add:[], update:[], del:[], tomb:[], conflicts:[], blocked:[], bad:[], same:0, keep:0, unknownTable:0, files:[], secretDiffers:false, adoptSecret:false, secret:pkg.secret||null };
    var local = {};
    Object.keys(state.tables).forEach(function(t){ local[t]={}; state.tables[t].forEach(function(r){ local[t][keyOf(r)]=r; }); });
    (pkg.rows||[]).forEach(function(r){
      if(!r || typeof r.k!=='string' || r.k.indexOf('|')<1){ P.bad.push({ k:String(r&&r.k) }); return; }
      var sp = split(r.k), t = sp[0], key = sp[1];
      if(!state.tables[t]){ P.unknownTable++; return; }
      if(r.h!==null && (!r.row || typeof r.row!=='object' || hash(r.row)!==r.h || keyOf(r.row)!==key)){ P.bad.push({ k:r.k }); return; }
      var e = m.rows[r.k], rem = { h:r.h, t:r.t, p:r.p||[] };
      var it = { k:r.k, table:t, key:key, remote:rem, row:r.row||null, localRow:local[t][key]||null, label:label(r.row||local[t][key]) };
      if(!e){ (r.h===null ? P.tomb : P.add).push(it); }
      else if(e.h===r.h) P.same++;
      else if(descends(rem, e)) (r.h===null ? P.del : P.update).push(it);
      else if(descends(e, rem)) P.keep++;
      else { it.localEntry = { h:e.h, t:e.t, p:e.p||[] }; it.changes = diff(it.localRow, it.row); it.def = (r.t||'') > (e.t||'') ? 'remote' : 'local'; P.conflicts.push(it); }
    });
    /* trùng khóa duy nhất (vd. hai máy cùng tạo tài khoản "glv1") → không nhận, báo riêng */
    if(opts.checkUnique){
      ['add','update'].forEach(function(f){
        P[f] = P[f].filter(function(it){ if(opts.checkUnique(it.table, it.row)){ P.blocked.push(it); return false; } return true; });
      });
      P.conflicts.forEach(function(it){ if(it.row && opts.checkUnique(it.table, it.row)){ it.def='local'; it.noRemote=true; } });
    }
    (pkg.files||[]).forEach(function(f){
      var cur = (state.meta.files||{})[f.key];
      if(!cur || (f.info && f.info.updated_at > (cur.updated_at||''))) P.files.push(f);
    });
    var mine = state.meta.checkin_secret;
    if(pkg.secret){ if(!mine) P.adoptSecret = true; else if(mine!==pkg.secret) P.secretDiffers = true; }
    P.total = P.add.length+P.update.length+P.del.length+P.conflicts.length+P.files.length;
    return P;
  }

  /* choices: { "bảng|khóa": 'local'|'remote' } cho các xung đột; thiếu thì theo it.def.
   * opts.writeFile(key, bytes) lưu tệp. Trả về số liệu đã áp dụng. */
  async function apply(state, P, choices, opts){
    opts = opts || {}; choices = choices || {};
    var m = meta(state), now = opts.now || new Date().toISOString(), out = { add:0, update:0, del:0, conflictRemote:0, conflictLocal:0, files:0 };
    var dead = {};
    function find(t, key){ var a=state.tables[t]; for(var i=0;i<a.length;i++) if(keyOf(a[i])===key) return a[i]; return null; }
    function put(it){
      var cur = find(it.table, it.key), row = clone(it.row);
      if(cur){ Object.keys(cur).forEach(function(c){ delete cur[c]; }); Object.assign(cur, row); }
      else state.tables[it.table].push(row);
      delete dead[it.k];
    }
    function drop(it){ if(find(it.table, it.key)) dead[it.k] = it; }
    function note(it, p, h){ m.rows[it.k] = { h:h, t:it.remote.t||now, n:++m.seq, p:p }; }
    var cur = function(it){ return m.rows[it.k]; };
    P.add.forEach(function(it){ put(it); note(it, union(it.remote.p), it.remote.h); out.add++; });
    P.update.forEach(function(it){ var e=cur(it); put(it); note(it, union(e&&e.p, e&&[tok(e.h)], it.remote.p), it.remote.h); out.update++; });
    P.del.forEach(function(it){ var e=cur(it); drop(it); note(it, union(e&&e.p, e&&[tok(e.h)], it.remote.p), null); out.del++; });
    P.tomb.forEach(function(it){ note(it, union(it.remote.p), null); });
    P.conflicts.forEach(function(it){
      var pick = it.noRemote ? 'local' : (choices[it.k] || it.def), e = cur(it), p = union(e&&e.p, e&&[tok(e.h)], [tok(it.remote.h)], it.remote.p);
      if(pick==='remote'){ if(it.row) put(it); else drop(it); note(it, p, it.remote.h); out.conflictRemote++; }
      else { m.rows[it.k] = { h:e.h, t:now, n:++m.seq, p:p }; out.conflictLocal++; }
    });
    Object.keys(dead).forEach(function(k){ var it=dead[k]; state.tables[it.table] = state.tables[it.table].filter(function(r){ return keyOf(r)!==it.key; }); });
    if(P.adoptSecret && P.secret) state.meta.checkin_secret = P.secret;
    if(P.files.length){
      if(!state.meta.files) state.meta.files = {};
      for(var i=0;i<P.files.length;i++){
        var f = P.files[i];
        if(opts.writeFile){ await opts.writeFile(f.key, unb64(f.data)); state.meta.files[f.key] = f.info; out.files++; }
      }
    }
    stamp(state, now);
    return out;
  }

  return { plan:plan, apply:apply, diff:diff, label:label, stamp:stamp, hash:hash, keyOf:keyOf, build:build, pack:pack, unpack:unpack, unb64:unb64, markExported:markExported, meta:meta };
});
