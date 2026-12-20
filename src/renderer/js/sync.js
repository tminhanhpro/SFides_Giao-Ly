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

  /* ---------- 8.9.1 Phạm vi gói theo phân công lớp ----------
   * Máy của giáo lý viên (người không phải quản trị/trưởng ban) CHỈ ghi vào gói các dòng thuộc lớp được phân công.
   * Danh sách trắng: tài khoản (mật khẩu băm), hộ khẩu, cấu hình, sự kiện, ... không bao giờ rời máy GLV.
   * Đã ghi nhớ "máy này đang do GLV dùng" (meta.sync.scopeUser) để đăng xuất / đóng app vẫn không ghi gói đầy đủ. */
  var OUT_TABLES = ['giao_ly_lop','giao_ly_hoc_vien','giao_ly_diem_danh','giao_ly_bang_diem','giao_ly_bai_hoc','giao_ly_lich_hoc','giao_ly_len_lop_log','giao_ly_de_thi'];
  var BY_LOP = { giao_ly_hoc_vien:'lop_id', giao_ly_diem_danh:'lop_id', giao_ly_bang_diem:'lop_id', giao_ly_bai_hoc:'lop_id', giao_ly_lich_hoc:'lop_id', giao_ly_de_thi:'lop_id' };
  var DOWN_TABLES = OUT_TABLES.concat(['giao_ly_phan_cong','profiles','giao_ly_cau_hoi','certificate_types']);
  function makeScope(state, userId, down){
    var mine = {};
    ((state.tables && state.tables.giao_ly_phan_cong) || []).forEach(function(p){
      if(String(p.user_id)===String(userId) && p.active!==false) mine[String(p.lop_id)] = true;
    });
    function has(id){ return id!=null && mine[String(id)]===true; }
    return {
      userId: String(userId), lops: Object.keys(mine), tables: (down ? DOWN_TABLES : OUT_TABLES).slice(),
      allow: function(t, r){
        if(down){ /* 8.9.3: máy quản trị → GLV: thêm tài khoản của chính người đó, phân công của họ, và 2 bảng dùng chung */
          if(t==='profiles') return String(r.id)===String(userId);
          if(t==='giao_ly_phan_cong') return String(r.user_id)===String(userId);
          if(t==='giao_ly_cau_hoi' || t==='certificate_types') return true;
        }
        if(OUT_TABLES.indexOf(t)<0) return false;
        if(t==='giao_ly_lop') return has(r.id);
        if(t==='giao_ly_len_lop_log') return has(r.lop_cu_id) || has(r.lop_moi_id);
        return has(r[BY_LOP[t]]);
      }
    };
  }
  /* null = máy quản trị/trưởng ban (gói đầy đủ). Ngược lại trả phạm vi của GLV. Policy: SfidesPolicy (isManager). */
  function scopeFor(db, Policy){
    var state = db.state, m = meta(state);
    Policy = Policy || (typeof self!=='undefined' ? self.SfidesPolicy : null);
    var u = typeof db.getUser==='function' ? db.getUser() : null, id;
    if(u){
      var mgr = !!(Policy && Policy.isManager && Policy.isManager(u));
      m.scopeUser = mgr ? null : String(u.id);
      id = m.scopeUser;
    } else id = m.scopeUser || null;
    return id ? makeScope(state, id) : null;
  }

  /* opts.changedOnly: chỉ lấy phần đổi từ lần xuất trước. readFile(key) → Uint8Array */
  async function build(state, opts, readFile){
    opts = opts || {};
    var m = stamp(state), since = opts.changedOnly ? (m.lastExport||0) : 0;
    var byKey = {};
    Object.keys(state.tables).forEach(function(t){ state.tables[t].forEach(function(r){ byKey[t+'|'+keyOf(r)] = r; }); });
    var rows = [];
    var down = !!opts.forUser, sc = down ? makeScope(state, opts.forUser, true) : (opts.scope || null);
    Object.keys(m.rows).forEach(function(k){
      var e = m.rows[k]; if(e.n<=since) return;
      if(sc){ /* 8.9.1: máy GLV — chỉ bảng lớp học, chỉ dòng của lớp được phân công (dòng đã xóa: chỉ ghi nhận khóa) */
        var t = split(k)[0];
        if(sc.tables.indexOf(t)<0) return;
        if(e.h!==null && !(byKey[k] && sc.allow(t, byKey[k]))) return;
      }
      rows.push({ k:k, h:e.h, t:e.t, p:e.p||[], row: e.h===null ? null : byKey[k] });
    });
    var idx = state.meta.files || {}, files = [];
    var wanted = JSON.stringify(rows.map(function(x){ return x.row; }));
    for(var key of Object.keys(idx)){
      var name = key.slice(key.indexOf('/')+1);
      if(sc && wanted.indexOf(name)<0) continue; /* máy GLV: chỉ tệp được dòng của lớp mình nhắc tới */
      if(opts.changedOnly && !(idx[key].updated_at > (m.lastExportAt||'')) && wanted.indexOf(name)<0) continue;
      var bytes = readFile ? await readFile(key) : null;
      if(bytes) files.push({ key:key, info:idx[key], data:b64(new Uint8Array(bytes)) });
    }
    return { format:FORMAT, version:1, dbId:m.dbId, createdAt:new Date().toISOString(), changedOnly:!!opts.changedOnly,
      secret: (sc && !down) ? null : (state.meta.checkin_secret||null), from: (sc && !down) ? { userId:sc.userId, role:'giao_ly_vien' } : null, to: down ? String(opts.forUser) : null, rows:rows, files:files, seq:m.seq };
  }
  /* ---------- 8.9.3 Tệp trong thư mục chung ----------
   * sfides-<mãMáy>.sfides                  : gói của máy (máy quản trị: đầy đủ; máy GLV: chỉ lớp của mình)
   * sfides-<mãMáy>-cho-<idNgườiDùng>.sfides : máy quản trị ghi RIÊNG cho từng GLV (chỉ lớp + tài khoản của người đó) */
  var STAFF = ['giao_ly_vien','huynh_truong'];
  function safeId(id){ return String(id).replace(/[^A-Za-z0-9_-]/g,'').slice(0,60); }
  function roleOf(p){ return String((Array.isArray(p.roles)&&p.roles[0]) || p.role || '').toLowerCase(); }
  /* Danh sách gói máy này phải ghi: [{ name, opts, to }] — opts đưa thẳng vào build() */
  function outbox(db, Policy){
    var state = db.state, sc = scopeFor(db, Policy), base = 'sfides-'+meta(state).dbId;
    var list = [{ name: base+'.sfides', opts: { scope: sc }, to: null }];
    if(!sc) ((state.tables && state.tables.profiles) || []).forEach(function(p){
      if(STAFF.indexOf(roleOf(p))<0 || p.is_active===false || p.status==='locked' || !p.id) return;
      list.push({ name: base+'-cho-'+safeId(p.id)+'.sfides', opts: { forUser: p.id }, to: String(p.id) });
    });
    return list;
  }
  /* Tệp nào máy này được đọc: máy GLV chỉ đọc tệp đề tên mình; máy quản trị đọc các gói thường (không đọc tệp "-cho-"). */
  function inboxOk(name, sc){
    if(String(name).indexOf('kiem-tra-may-')===0) return false;
    if(sc) return String(name).slice(-('-cho-'+safeId(sc.userId)+'.sfides').length) === '-cho-'+safeId(sc.userId)+'.sfides';
    return String(name).indexOf('-cho-')<0;
  }

  /* Gọi sau khi gói đã được lưu ra tệp */
  function markExported(state, pkg){ var m = meta(state); m.lastExport = pkg.seq; m.lastExportAt = pkg.createdAt; }

  /* ---------- 8.9.4 Quy tắc xung đột tự động ----------
   * Chỉ áp khi biết rõ vai trò hai bên (máy quản trị nhận gói của GLV, hoặc máy GLV nhận gói riêng của quản trị); hai máy cùng vai (vd. hai quản trị) vẫn hỏi như cũ.
   *  - Dòng của lớp (OUT_TABLES), cả hai cùng sửa: bản của GLV được phân công thắng.      → 'glv-lop'
   *  - Dòng chung (tài khoản, phân công, ngân hàng câu hỏi, loại chứng nhận...): bản của quản trị thắng. → 'admin-chung'
   *  - Một bên xóa, một bên sửa (dòng của lớp): giữ bản sửa trừ khi lệnh xóa mới hơn.      → 'sua-moi-hon' (dòng chung vẫn theo quản trị)
   * Mọi quyết định được ghi vào meta.sync.log (Nhật ký đồng bộ) khi áp dụng. */
  var LOG_MAX = 300, RUN_MAX = 200; /* 8.9.7.1: RUN_MAX = số lần nhận gói được nhớ trong meta.sync.runs */
  var RULE_TEXT = { 'glv-lop':'Dòng của lớp: bản của giáo lý viên được phân công', 'admin-chung':'Dòng dùng chung: bản của quản trị', 'sua-moi-hon':'Xóa và sửa: giữ bản mới hơn' };
  /* side: 'local' | 'remote' là bên của giáo lý viên; null nếu không xác định. Trả { pick, rule } hoặc null (để hỏi người dùng). */
  function autoRule(table, it, glvSide){
    if(!glvSide) return null;
    var classRow = OUT_TABLES.indexOf(table)>=0, adminSide = glvSide==='local' ? 'remote' : 'local';
    if(!classRow) return { pick:adminSide, rule:'admin-chung' };
    var localDel = it.localEntry.h===null, remoteDel = it.remote.h===null;
    if(localDel!==remoteDel){
      var newer = (it.remote.t||'') > (it.localEntry.t||'') ? 'remote' : 'local';
      var editSide = localDel ? 'remote' : 'local';
      /* giữ bản sửa; chỉ nhường cho lệnh xóa khi lệnh xóa mới hơn hẳn */
      return { pick: (newer!==editSide && (it.remote.t||'')!==(it.localEntry.t||'')) ? newer : editSide, rule:'sua-moi-hon' };
    }
    return { pick:glvSide, rule:'glv-lop' };
  }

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
    var m = stamp(state), P = { from:pkg.dbId, createdAt:pkg.createdAt, add:[], update:[], del:[], tomb:[], conflicts:[], auto:[], blocked:[], denied:[], bad:[], same:0, keep:0, unknownTable:0, files:[], secretDiffers:false, adoptSecret:false, secret:pkg.secret||null };
    var local = {};
    Object.keys(state.tables).forEach(function(t){ local[t]={}; state.tables[t].forEach(function(r){ local[t][keyOf(r)]=r; }); });
    /* 8.9.2: gói của máy GLV → chỉ nhận dòng thuộc lớp người đó ĐANG được phân công (theo bảng phân công trên máy này).
     * Nhớ máy gửi (mã CSDL) là máy GLV: xóa trường "from" khỏi gói cũng không gỡ được giới hạn. */
    var peers = m.peers || (m.peers = {}), senderId = (pkg.from && pkg.from.userId) || (peers[pkg.dbId] && peers[pkg.dbId].userId) || null;
    if(senderId && pkg.dbId) peers[pkg.dbId] = { userId:String(senderId) };
    var sc = senderId ? makeScope(state, senderId) : null;
    P.sender = senderId ? String(senderId) : null; /* 8.9.7.1: ghi vào lịch sử nhận gói */
    function permitted(t, key, r){
      if(sc.tables.indexOf(t)<0) return false;
      var cur = local[t] && local[t][key];
      if(cur && !sc.allow(t, cur)) return false;          /* dòng đang có trên máy này thuộc lớp khác */
      return r.h===null ? true : sc.allow(t, r.row);       /* dòng mới / sửa phải nằm trong lớp của người gửi */
    }
    (pkg.rows||[]).forEach(function(r){
      if(!r || typeof r.k!=='string' || r.k.indexOf('|')<1){ P.bad.push({ k:String(r&&r.k) }); return; }
      var sp = split(r.k), t = sp[0], key = sp[1];
      if(!state.tables[t]){ P.unknownTable++; return; }
      if(r.h!==null && (!r.row || typeof r.row!=='object' || hash(r.row)!==r.h || keyOf(r.row)!==key)){ P.bad.push({ k:r.k }); return; }
      var e = m.rows[r.k], rem = { h:r.h, t:r.t, p:r.p||[] };
      var it = { k:r.k, table:t, key:key, remote:rem, row:r.row||null, localRow:local[t][key]||null, label:label(r.row||local[t][key]) };
      if(sc && !permitted(t, key, r)){ P.denied.push(it); return; }
      if(!e){ (r.h===null ? P.tomb : P.add).push(it); }
      else if(e.h===r.h) P.same++;
      else if(descends(rem, e)) (r.h===null ? P.del : P.update).push(it);
      else if(descends(e, rem)) P.keep++;
      else {
        it.localEntry = { h:e.h, t:e.t, p:e.p||[] }; it.changes = diff(it.localRow, it.row); it.def = (r.t||'') > (e.t||'') ? 'remote' : 'local';
        /* 8.9.4: máy GLV (đã nhớ scopeUser) nhận gói của quản trị → GLV là 'local'; máy quản trị nhận gói của GLV → GLV là 'remote' */
        var au = autoRule(t, it, sc ? 'remote' : (m.scopeUser ? 'local' : null));
        if(au){ it.auto = au; it.def = au.pick; P.auto.push(it); }
        P.conflicts.push(it);
      }
    });
    /* trùng khóa duy nhất (vd. hai máy cùng tạo tài khoản "glv1") → không nhận, báo riêng */
    if(opts.checkUnique){
      ['add','update'].forEach(function(f){
        P[f] = P[f].filter(function(it){ if(opts.checkUnique(it.table, it.row)){ P.blocked.push(it); return false; } return true; });
      });
      P.conflicts.forEach(function(it){ if(it.row && opts.checkUnique(it.table, it.row)){ it.def='local'; it.noRemote=true; if(it.auto) it.auto.pick='local'; } });
    }
    var okRows = sc ? JSON.stringify(P.add.concat(P.update, P.conflicts).map(function(x){ return x.row; })) : '';
    (pkg.files||[]).forEach(function(f){
      if(sc && okRows.indexOf(f.key.slice(f.key.indexOf('/')+1))<0) return; /* máy GLV: chỉ nhận tệp mà dòng được phép nhắc tới */
      var cur = (state.meta.files||{})[f.key];
      if(!cur || (f.info && f.info.updated_at > (cur.updated_at||''))) P.files.push(f);
    });
    var mine = state.meta.checkin_secret;
    if(pkg.secret && !sc){ if(!mine) P.adoptSecret = true; else if(mine!==pkg.secret) P.secretDiffers = true; }
    P.total = P.add.length+P.update.length+P.del.length+P.conflicts.length+P.files.length;
    return P;
  }

  /* choices: { "bảng|khóa": 'local'|'remote' } cho các xung đột; thiếu thì theo it.def.
   * opts.writeFile(key, bytes) lưu tệp. Trả về số liệu đã áp dụng. */
  async function apply(state, P, choices, opts){
    opts = opts || {}; choices = choices || {};
    var m = meta(state), now = opts.now || new Date().toISOString(), out = { add:0, update:0, del:0, conflictRemote:0, conflictLocal:0, files:0, auto:0 };
    /* 8.9.4: sao lưu tự động trước MỌI lần áp dụng; không sao lưu được thì không áp dụng */
    if(typeof opts.backup==='function' && (P.total || P.tomb.length)){
      try{ opts.backup(); }catch(e){ throw new Error('Không sao lưu được trước khi nhập: '+e.message); }
    }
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
      var pick = it.noRemote ? 'local' : (it.auto ? it.def : (choices[it.k] || it.def)), e = cur(it), p = union(e&&e.p, e&&[tok(e.h)], [tok(it.remote.h)], it.remote.p);
      if(pick==='remote'){ if(it.row) put(it); else drop(it); note(it, p, it.remote.h); out.conflictRemote++; }
      else { m.rows[it.k] = { h:e.h, t:now, n:++m.seq, p:p }; out.conflictLocal++; }
      if(it.auto){
        out.auto++;
        var lg = m.log || (m.log = []);
        lg.push({ t:now, from:P.from||null, table:it.table, key:it.key, label:it.label||'', rule:it.auto.rule, pick:pick, localAt:it.localEntry.t||null, remoteAt:it.remote.t||null });
        if(lg.length>LOG_MAX) lg.splice(0, lg.length-LOG_MAX);
      }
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
    /* 8.9.7.1: lịch sử nhận gói (meta.sync.runs) — chỉ ghi khi thật sự có thay đổi, có dòng tự xử lý hoặc có dòng bị chặn */
    var denied = (P.denied || []).length, changed = out.add + out.update + out.del + out.conflictRemote + out.conflictLocal + out.files;
    if(changed || out.auto || denied){
      var rs = m.runs || (m.runs = []);
      rs.push({ t:now, from:P.from||null, by:P.sender||null, source:opts.source||'manual', add:out.add, update:out.update, del:out.del,
        conflict:out.conflictRemote + out.conflictLocal, auto:out.auto, files:out.files, denied:denied });
      if(rs.length>RUN_MAX) rs.splice(0, rs.length-RUN_MAX);
    }
    stamp(state, now);
    return out;
  }

  return { plan:plan, apply:apply, diff:diff, label:label, stamp:stamp, hash:hash, keyOf:keyOf, build:build, pack:pack, unpack:unpack, unb64:unb64, markExported:markExported, meta:meta, scopeFor:scopeFor, makeScope:makeScope, outbox:outbox, inboxOk:inboxOk, autoRule:autoRule, RULE_TEXT:RULE_TEXT };
});
