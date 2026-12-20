/* SFides — localdb.js
 * Bộ "giả lập Supabase" chạy hoàn toàn offline: cùng API from().select()/insert()/update()/upsert()/delete(),
 * filter, embed quan hệ, rpc, channel (realtime nội bộ), auth, storage — để mã giao diện Giáo Lý gốc chạy không cần sửa.
 * Dữ liệu: { tables:{ten_bang:[hàng...]} } lưu qua backend (Electron: file JSON; test: bộ nhớ).
 * Mỗi hàng luôn có id, created_at, updated_at (phục vụ đồng bộ thủ công theo bản ghi mới nhất).
 */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesLocalDB = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';

  function uuid(){
    try{ if(typeof crypto!=='undefined' && crypto.randomUUID) return crypto.randomUUID(); }catch(_){}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16);});
  }
  function nowISO(){ return new Date().toISOString(); }
  function clone(v){ return v==null?v:JSON.parse(JSON.stringify(v)); }
  function pgErr(code,message,details){ var e={code:code,message:message,details:details||null,hint:null}; return e; }

  /* Ràng buộc duy nhất ngoài schema (unique index trong SQL gốc) */
  var EXTRA_UNIQUE = {
    giao_ly_diem_danh:[['hoc_vien_id','ngay_diem_danh']],
    giao_ly_bang_diem:[['hoc_vien_id']],
    giao_ly_phan_cong:[['lop_id','user_id']],
    giao_ly_hoc_vien:[{cols:['lop_id','member_id'],whereNotNull:'member_id'}],
    giao_ly_su_kien_thanh_vien:[['su_kien_id','hoc_vien_id']],
    profiles:[['username']]
  };
  /* Quan hệ ngoài schema (FK trỏ sang auth.users đã đổi thành profiles) */
  var AUTH_FK = /(^|_)(user|created_by|nguoi_[a-z_]*_id|thu_quy_id|tac_gia_id|uploaded_by|profile_id|huynh_truong_phu_trach_id|nguoi_giao_id)$/;

  function create(opts){
    opts = opts || {};
    var schema = opts.schema || {};
    var backend = opts.backend || { load:function(){return null;}, save:function(){} };
    var rpcHandlers = {};
    var state = { tables:{}, meta:{} };
    var session = { user:null };
    var channels = [];
    var saveTimer = null;
    var policy = null; // { scope() } — xem policy.js

    (function init(){
      var raw = backend.load();
      if(raw){ try{ state = typeof raw==='string'?JSON.parse(raw):raw; }catch(_){ state={tables:{},meta:{}}; } }
      state.tables = state.tables || {}; state.meta = state.meta || {};
      Object.keys(schema).forEach(function(t){ if(!state.tables[t]) state.tables[t]=[]; });
    })();

    function write(){ if(opts.beforeSave) opts.beforeSave(state); backend.save(JSON.stringify(state)); }
    function persist(now){
      if(now){ write(); return; }
      if(saveTimer) return;
      saveTimer = setTimeout(function(){ saveTimer=null; try{ write(); }catch(e){ console.error('[localdb] lưu lỗi',e); } }, 150);
    }
    function table(t){ if(!state.tables[t]) state.tables[t]=[]; return state.tables[t]; }

    /* ---------- giá trị mặc định theo schema ---------- */
    function defaultFor(def){
      if(def==null) return undefined;
      var d = String(def).trim();
      var low = d.toLowerCase();
      if(/^(now\(\)|current_timestamp|timezone\()/.test(low) || /^timezone/.test(low)) return nowISO();
      if(/^current_date/.test(low)) return nowISO().slice(0,10);
      if(/^(gen_random_uuid|uuid_generate_v4)/.test(low)) return uuid();
      if(/^auth\.uid\(\)/.test(low)) return session.user ? session.user.id : null;
      if(low==='true') return true; if(low==='false') return false; if(low==='null') return null;
      if(/^-?\d+(\.\d+)?$/.test(d)) return Number(d);
      var m = d.match(/^'([\s\S]*)'(?:::[a-z_ \[\]]+)?$/i);
      if(m){
        var v = m[1].replace(/''/g,"'");
        if(/::(jsonb?)$/i.test(d)){ try{ return JSON.parse(v); }catch(_){ return v; } }
        if(/::[a-z_ ]*\[\]$/i.test(d) || /^\{.*\}$/.test(v)){ if(v==='{}') return []; }
        return v;
      }
      if(/^array\[\]/i.test(low)) return [];
      return undefined;
    }
    function applyDefaults(t, row){
      var sc = schema[t]; var out = {};
      if(sc) Object.keys(sc.cols).forEach(function(c){
        var col = sc.cols[c];
        var v = defaultFor(col.default);
        if(v!==undefined) out[c] = v;
      });
      Object.keys(row).forEach(function(k){ if(row[k]!==undefined) out[k]=row[k]; });
      if(out.id==null && (!sc || sc.cols.id || !sc.cols)) out.id = uuid();
      if(out.id==null) out.id = uuid();
      var n = nowISO();
      if(!out.created_at) out.created_at = n;
      if(!out.updated_at) out.updated_at = n;
      // cột chưa có trong schema vẫn giữ nguyên (mã gốc có thể ghi thêm)
      if(sc) Object.keys(sc.cols).forEach(function(c){ if(out[c]===undefined) out[c]=null; });
      return out;
    }

    /* ---------- so sánh / lọc ---------- */
    function getVal(row, col){
      if(col.indexOf('->>')>0 || col.indexOf('->')>0){
        var parts = col.split(/->>?/); var v=row[parts[0]];
        if(typeof v==='string'){ try{ v=JSON.parse(v);}catch(_){} }
        for(var i=1;i<parts.length && v!=null;i++) v = v[parts[i]];
        return v;
      }
      return row[col];
    }
    function cmp(a,b){
      if(a==null||b==null) return null;
      if(typeof a==='number' && typeof b!=='number' && b!=='' && !isNaN(Number(b))) b=Number(b);
      if(typeof b==='number' && typeof a!=='number' && a!=='' && !isNaN(Number(a))) a=Number(a);
      return a<b?-1:(a>b?1:0);
    }
    function eqv(a,b){
      if(a==null||b==null) return false;
      if(typeof a==='boolean' || typeof b==='boolean') return String(a)===String(b);
      if(typeof a==='number' || typeof b==='number') return Number(a)===Number(b);
      return String(a)===String(b);
    }
    function likeRe(p, ci){
      var re = '^'+String(p).replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/%/g,'.*').replace(/_/g,'.')+'$';
      return new RegExp(re, ci?'i':'');
    }
    function parseList(v){
      if(Array.isArray(v)) return v;
      var s=String(v).trim(); if(s[0]==='('||s[0]==='{') s=s.slice(1,-1);
      return s.split(',').map(function(x){ return x.trim().replace(/^"|"$/g,''); });
    }
    function testOp(row, col, op, val){
      var v = getVal(row,col);
      switch(op){
        case 'eq': return eqv(v,val);
        case 'neq': return v!=null && !eqv(v,val) || (v==null && val!=null && false);
        case 'gt': var c1=cmp(v,val); return c1!==null && c1>0;
        case 'gte': var c2=cmp(v,val); return c2!==null && c2>=0;
        case 'lt': var c3=cmp(v,val); return c3!==null && c3<0;
        case 'lte': var c4=cmp(v,val); return c4!==null && c4<=0;
        case 'like': return v!=null && likeRe(val,false).test(String(v));
        case 'ilike': return v!=null && likeRe(val,true).test(String(v));
        case 'is':
          if(val===null || String(val)==='null') return v==null;
          if(val===true || String(val)==='true') return v===true;
          if(val===false || String(val)==='false') return v===false;
          return false;
        case 'in': return parseList(val).some(function(x){ return eqv(v,x); });
        case 'cs': case 'contains':
          if(Array.isArray(v)){ var need=Array.isArray(val)?val:parseList(val); return need.every(function(n){ return v.some(function(x){return eqv(x,n);}); }); }
          if(v && typeof v==='object' && val && typeof val==='object') return Object.keys(val).every(function(k){ return JSON.stringify(v[k])===JSON.stringify(val[k]); });
          return false;
        case 'cd': return false;
        case 'ov': case 'overlaps': return Array.isArray(v) && parseList(val).some(function(n){ return v.some(function(x){return eqv(x,n);}); });
        default: return true;
      }
    }
    function splitOr(s){
      var out=[],d=0,cur='';
      for(var i=0;i<s.length;i++){ var c=s[i];
        if(c==='(')d++; if(c===')')d--;
        if(c===','&&d===0){out.push(cur);cur='';} else cur+=c; }
      if(cur) out.push(cur); return out;
    }
    function testOrExpr(row, expr){
      return splitOr(expr).some(function(part){
        part = part.trim();
        var m = part.match(/^(and|or)\((.*)\)$/);
        if(m){ var subs=splitOr(m[2]); return m[1]==='and' ? subs.every(function(p){return testOrExpr(row,p);}) : subs.some(function(p){return testOrExpr(row,p);}); }
        var m2 = part.match(/^([^.]+)\.(not\.)?([a-z]+)\.(.*)$/);
        if(!m2) return false;
        var r = testOp(row, m2[1], m2[3], m2[4]);
        return m2[2] ? !r : r;
      });
    }

    /* ---------- quan hệ (embed) ---------- */
    function relationInfo(parent, name, hint){
      var ps = schema[parent] || {fks:[],cols:{}};
      var cs = schema[name];
      // nhiều-một: bảng cha có cột FK trỏ tới name
      var fk = (ps.fks||[]).filter(function(f){ return f.ref===name && (!hint || f.col===hint); })[0];
      if(fk) return { kind:'one', col:fk.col, target:name };
      // một-nhiều: bảng con trỏ về parent
      if(cs){
        var back = (cs.fks||[]).filter(function(f){ return f.ref===parent && (!hint || f.col===hint); })[0];
        if(back) return { kind:'many', col:back.col, target:name };
      }
      // profiles / auth
      if(name==='profiles'){
        var af = Object.keys(ps.cols||{}).filter(function(c){ return AUTH_FK.test(c); })[0];
        if(af) return { kind:'one', col:af, target:'profiles' };
      }
      return null;
    }
    function parseSelect(str){
      str = (str==null || str==='') ? '*' : String(str);
      var items=[],d=0,cur='';
      for(var i=0;i<str.length;i++){ var c=str[i];
        if(c==='(')d++; if(c===')')d--;
        if(c===','&&d===0){items.push(cur);cur='';} else cur+=c; }
      if(cur.trim()) items.push(cur);
      var plain=[], embeds=[], star=false;
      items.forEach(function(it){
        it = it.trim(); if(!it) return;
        var m = it.match(/^(?:([A-Za-z_0-9]+):)?([A-Za-z_0-9]+)(?:!([A-Za-z_0-9]+))?(!inner)?\(([\s\S]*)\)$/);
        if(m){
          var hint = m[3] && m[3]!=='inner' ? m[3] : null;
          embeds.push({ alias:m[1]||m[2], name:m[2], hint:hint, inner:!!m[4] || m[3]==='inner', cols:m[5] });
        } else if(it==='*') star=true;
        else plain.push(it.replace(/"/g,'').replace(/^[A-Za-z_0-9]+:/,''));
      });
      return { star:star, plain:plain, embeds:embeds };
    }
    function project(t, row, sel){
      var out;
      if(sel.star) out = clone(row);
      else { out = {}; sel.plain.forEach(function(c){ var n=c.split('::')[0]; out[n]=clone(row[n]===undefined?null:row[n]); }); }
      for(var i=0;i<sel.embeds.length;i++){
        var e = sel.embeds[i];
        var rel = relationInfo(t, e.name, e.hint);
        var inner = parseSelect(e.cols);
        if(!rel){ out[e.alias] = null; continue; }
        if(rel.kind==='one'){
          var target = table(rel.target).filter(function(r){ return String(r.id)===String(row[rel.col]); })[0];
          out[e.alias] = target ? project(rel.target, target, inner) : null;
        } else {
          out[e.alias] = table(rel.target).filter(function(r){ return String(r[rel.col])===String(row.id); }).map(function(r){ return project(rel.target, r, inner); });
        }
      }
      return out;
    }

    /* ---------- realtime nội bộ ---------- */
    function emit(t, type, nw, old){
      channels.forEach(function(ch){
        ch._subs.forEach(function(s){
          if(s.table && s.table!==t && s.table!=='*') return;
          if(s.event!=='*' && s.event.toUpperCase()!==type) return;
          if(s.filter){
            var fm = String(s.filter).match(/^([^=]+)=eq\.(.*)$/);
            var ref = nw || old;
            if(fm && ref && String(ref[fm[1]])!==fm[2]) return;
          }
          try{ s.cb({ schema:'public', table:t, eventType:type, commit_timestamp:nowISO(), new:nw?clone(nw):{}, old:old?clone(old):{} }); }catch(e){ console.error(e); }
        });
      });
    }

    function checkUnique(t, row, selfId){
      var lists = [];
      var sc = schema[t];
      if(sc) (sc.unique||[]).forEach(function(u){ lists.push({cols:u}); });
      (EXTRA_UNIQUE[t]||[]).forEach(function(u){ lists.push(Array.isArray(u)?{cols:u}:u); });
      for(var i=0;i<lists.length;i++){
        var u = lists[i], cols=u.cols;
        if(cols.some(function(c){ return row[c]==null; })) continue;
        if(u.whereNotNull && row[u.whereNotNull]==null) continue;
        var dup = table(t).filter(function(r){
          if(selfId!=null && String(r.id)===String(selfId)) return false;
          return cols.every(function(c){ return eqv(r[c],row[c]) || (r[c]===row[c]); });
        })[0];
        if(dup) return pgErr('23505','duplicate key value violates unique constraint "'+t+'_'+cols.join('_')+'_key"','Key ('+cols.join(', ')+') already exists.');
      }
      return null;
    }
    function checkNotNull(t,row){
      var sc = schema[t]; if(!sc) return null;
      for(var c in sc.cols){
        var col=sc.cols[c];
        if(col.notnull && col.default===undefined && (row[c]==null) && c!=='id')
          return pgErr('23502','null value in column "'+c+'" of relation "'+t+'" violates not-null constraint');
      }
      return null;
    }
    function cascadeDelete(t, row){
      Object.keys(schema).forEach(function(ct){
        (schema[ct].fks||[]).forEach(function(f){
          if(f.ref!==t) return;
          var kids = table(ct).filter(function(r){ return String(r[f.col])===String(row.id); });
          if(!kids.length) return;
          var cascade = /^(giao_ly_(bai_hoc|lich_hoc|diem_danh|bang_diem|phan_cong|hoc_vien)|giao_ly_su_kien_)/.test(ct) || ct==='household_members' || ct==='giao_ly_su_kien_task_nguoi_nhan';
          if(cascade){ kids.forEach(function(k){ removeRow(ct,k,true); }); }
          else kids.forEach(function(k){ k[f.col]=null; });
        });
      });
    }
    function removeRow(t,row,silent){
      cascadeDelete(t,row);
      var arr=table(t); var i=arr.indexOf(row); if(i>=0) arr.splice(i,1);
      if(!silent) emit(t,'DELETE',null,row); else emit(t,'DELETE',null,row);
    }

    /* ---------- Query builder ---------- */
    function Builder(t){
      this.t=t; this.op='select'; this.filters=[]; this.orders=[]; this.lim=null; this.off=0;
      this.selStr='*'; this.payload=null; this.single_=false; this.maybe_=false;
      this.returning=false; this.countMode=null; this.head=false; this.onConflict=null; this.ignoreDup=false;
    }
    var P = Builder.prototype;
    P.select=function(cols,o){ if(this.op==='select'){ this.selStr=cols; if(o&&o.count) this.countMode=o.count; if(o&&o.head) this.head=true; } else { this.returning=true; this.selStr=cols||'*'; } return this; };
    P.insert=function(rows){ this.op='insert'; this.payload=rows; return this; };
    P.update=function(obj){ this.op='update'; this.payload=obj; return this; };
    P.upsert=function(rows,o){ this.op='upsert'; this.payload=rows; if(o){ this.onConflict=o.onConflict||null; this.ignoreDup=!!o.ignoreDuplicates; } return this; };
    P.delete=function(){ this.op='delete'; return this; };
    ['eq','neq','gt','gte','lt','lte','like','ilike','is','in','contains','overlaps'].forEach(function(op){
      P[op]=function(col,val){ this.filters.push({op:op,col:col,val:val}); return this; };
    });
    P.or=function(expr){ this.filters.push({op:'or',expr:expr}); return this; };
    P.not=function(col,op,val){ this.filters.push({op:'not',col:col,inner:op,val:val}); return this; };
    P.match=function(obj){ var s=this; Object.keys(obj||{}).forEach(function(k){ s.filters.push({op:'eq',col:k,val:obj[k]}); }); return this; };
    P.filter=function(col,op,val){ this.filters.push({op:op,col:col,val:val}); return this; };
    P.order=function(col,o){ this.orders.push({col:col,asc:!(o&&o.ascending===false),nullsFirst:o&&o.nullsFirst}); return this; };
    P.limit=function(n){ this.lim=n; return this; };
    P.range=function(a,b){ this.off=a; this.lim=b-a+1; return this; };
    P.single=function(){ this.single_=true; return this; };
    P.maybeSingle=function(){ this.maybe_=true; return this; };
    P.abortSignal=function(){ return this; };
    P.csv=function(){ return this; };
    P.then=function(res,rej){ return this._run().then(res,rej); };
    P.catch=function(rej){ return this._run().catch(rej); };

    P._match=function(rows){
      var fl=this.filters, t=this.t;
      function one(r,f,col){
        if(f.op==='or') return testOrExpr(r,f.expr);
        if(f.op==='not') return !testOp(r,col,f.inner,f.val);
        return testOp(r,col,f.op,f.val);
      }
      return rows.filter(function(r){
        return fl.every(function(f){
          var col=f.col;
          // lọc theo cột của bảng nhúng: embed.cot (vd giao_ly_phan_cong.user_id)
          if(col && col.indexOf('.')>0 && col.indexOf('->')<0){
            var pre=col.split('.')[0], rest=col.slice(pre.length+1);
            var rel=relationInfo(t,pre,null);
            if(rel){
              var kids = rel.kind==='one'
                ? table(rel.target).filter(function(x){ return String(x.id)===String(r[rel.col]); })
                : table(rel.target).filter(function(x){ return String(x[rel.col])===String(r.id); });
              return kids.some(function(k){ return one(k,f,rest); });
            }
          }
          return one(r,f,col);
        });
      });
    };
    P._finish=function(rows, count){
      var self=this;
      if(self.orders.length) rows = rows.slice().sort(function(a,b){
        for(var i=0;i<self.orders.length;i++){
          var o=self.orders[i], x=getVal(a,o.col), y=getVal(b,o.col);
          if(x==null&&y==null) continue;
          if(x==null) return o.nullsFirst?-1:1; if(y==null) return o.nullsFirst?1:-1;
          var c = (typeof x==='number'&&typeof y==='number') ? x-y : String(x).localeCompare(String(y),'vi',{numeric:true});
          if(c!==0) return o.asc?c:-c;
        }
        return 0;
      });
      if(self.off) rows=rows.slice(self.off);
      if(self.lim!=null) rows=rows.slice(0,self.lim);
      var sel = parseSelect(self.selStr);
      var data = rows.map(function(r){ return project(self.t,r,sel); });
      // !inner: loại cha không có con khớp
      sel.embeds.filter(function(e){return e.inner;}).forEach(function(e){
        data = data.filter(function(d){ var v=d[e.alias]; return Array.isArray(v)?v.length>0:v!=null; });
      });
      if(self.head) return { data:null, error:null, count:count, status:200, statusText:'OK' };
      if(self.single_){
        if(data.length!==1) return { data:null, error:pgErr('PGRST116','JSON object requested, multiple (or no) rows returned','The result contains '+data.length+' rows'), count:count, status:406 };
        return { data:data[0], error:null, count:count, status:200 };
      }
      if(self.maybe_){
        if(data.length>1) return { data:null, error:pgErr('PGRST116','JSON object requested, multiple (or no) rows returned'), status:406 };
        return { data:data[0]||null, error:null, count:count, status:200 };
      }
      return { data:data, error:null, count:count, status:200 };
    };
    P._run=function(){
      var self=this, t=self.t;
      return new Promise(function(resolve){
        try{ resolve(self._exec()); }
        catch(e){ console.error('[localdb]',t,self.op,e); resolve({ data:null, error:pgErr('XX000',String(e&&e.message||e)) }); }
      });
    };
    function rlsErr(t){ return pgErr('42501','new row violates row-level security policy for table "'+t+'"'); }
    P._exec=function(){
      var self=this, t=self.t, arr=table(t), n;
      var sc = policy ? policy.scope() : null, rd = sc ? sc.read(t) : null;
      if(rd) arr = arr.filter(rd);   // chỉ thấy/sửa/xóa được các dòng mình có quyền
      if(self.op==='select'){
        var rows=self._match(arr);
        return self._finish(rows, self.countMode?rows.length:null);
      }
      if(self.op==='insert' || self.op==='upsert'){
        var list = Array.isArray(self.payload)?self.payload:[self.payload];
        var made=[], err=null;
        for(var i=0;i<list.length;i++){
          var src=list[i]||{};
          if(self.op==='upsert'){
            var keys = self.onConflict ? self.onConflict.split(',').map(function(s){return s.trim();}) : ['id'];
            var ex = (keys.every(function(k){return src[k]!=null;})) ? arr.filter(function(r){ return keys.every(function(k){ return eqv(r[k],src[k]); }); })[0] : null;
            if(ex){
              if(self.ignoreDup){ continue; }
              if(sc && !sc.write(t,'update',ex,Object.assign({},ex,src))){ err = rlsErr(t); break; }
              var old=clone(ex);
              Object.keys(src).forEach(function(k){ ex[k]=src[k]; }); ex.updated_at=nowISO();
              made.push(ex); emit(t,'UPDATE',ex,old); continue;
            }
          }
          var row = applyDefaults(t,src);
          if(sc && !sc.write(t,'insert',null,row)){ err = rlsErr(t); break; }
          err = checkNotNull(t,row) || checkUnique(t,row,null);
          if(err) break;
          table(t).push(row); made.push(row); emit(t,'INSERT',row,null);
        }
        if(err) return { data:null, error:err, status:409 };
        persist();
        if(!self.returning && !self.single_ && !self.maybe_) return { data:null, error:null, status:201 };
        var s2=self.selStr||'*'; var sel=parseSelect(s2);
        var out=made.map(function(r){ return project(t,r,sel); });
        if(self.single_ || self.maybe_) return { data:out[0]||null, error:null, status:201 };
        return { data:out, error:null, status:201 };
      }
      if(self.op==='update'){
        var targets=self._match(arr), err2=null;
        for(var j=0;j<targets.length;j++){
          var r=targets[j], old2=clone(r), tmp=Object.assign({},r,self.payload);
          if(self.payload.id===undefined) tmp.id=r.id;
          if(sc && !sc.write(t,'update',r,tmp)){ err2 = rlsErr(t); break; }
          err2=checkUnique(t,tmp,r.id); if(err2) break;
          Object.keys(self.payload).forEach(function(k){ r[k]=self.payload[k]; });
          if(self.payload.updated_at===undefined) r.updated_at=nowISO();
          emit(t,'UPDATE',r,old2);
        }
        if(err2) return { data:null, error:err2, status:409 };
        persist();
        if(!self.returning && !self.single_ && !self.maybe_) return { data:null, error:null, status:204 };
        var sel3=parseSelect(self.selStr||'*'); var o3=targets.map(function(r){ return project(t,r,sel3); });
        if(self.single_) return o3.length===1?{data:o3[0],error:null}:{data:null,error:pgErr('PGRST116','JSON object requested, multiple (or no) rows returned')};
        if(self.maybe_) return { data:o3[0]||null, error:null };
        return { data:o3, error:null, status:200 };
      }
      if(self.op==='delete'){
        var del=self._match(arr);
        if(sc && del.some(function(r){ return !sc.write(t,'delete',r,null); })) return { data:null, error:rlsErr(t), status:403 };
        del.forEach(function(r){ removeRow(t,r); });
        persist();
        if(!self.returning) return { data:null, error:null, status:204 };
        return { data:del.map(function(r){return clone(r);}), error:null };
      }
      return { data:null, error:pgErr('XX000','op không hỗ trợ') };
    };

    /* ---------- client ---------- */
    var client = {
      __local:true,
      from:function(t){ return new Builder(t); },
      rpc:function(name,args){
        return new Promise(function(resolve){
          var h = rpcHandlers[name];
          if(!h){ console.warn('[localdb] rpc chưa hỗ trợ:',name); resolve({ data:null, error:pgErr('42883','Hàm "'+name+'" không có trong bản offline') }); return; }
          Promise.resolve().then(function(){ return h(args||{}, api); }).then(function(d){
            persist(); resolve({ data:d===undefined?null:d, error:null });
          }, function(e){ resolve({ data:null, error:pgErr('P0001',String(e&&e.message||e)) }); });
        });
      },
      channel:function(name){
        var ch = { _name:name, _subs:[],
          on:function(kind,filter,cb){ if(kind==='postgres_changes') ch._subs.push({ event:(filter&&filter.event)||'*', table:filter&&filter.table, filter:filter&&filter.filter, cb:cb }); return ch; },
          subscribe:function(cb){ if(channels.indexOf(ch)<0) channels.push(ch); if(typeof cb==='function') setTimeout(function(){ cb('SUBSCRIBED'); },0); return ch; },
          unsubscribe:function(){ var i=channels.indexOf(ch); if(i>=0) channels.splice(i,1); return Promise.resolve('ok'); }
        };
        return ch;
      },
      removeChannel:function(ch){ if(ch&&ch.unsubscribe) return ch.unsubscribe(); return Promise.resolve('ok'); },
      removeAllChannels:function(){ channels.length=0; return Promise.resolve([]); },
      auth:{
        getUser:function(){ return Promise.resolve({ data:{ user:session.user }, error:null }); },
        getSession:function(){ return Promise.resolve({ data:{ session: session.user?{ user:session.user, access_token:'local' }:null }, error:null }); },
        onAuthStateChange:function(){ return { data:{ subscription:{ unsubscribe:function(){} } } }; },
        signOut:function(){ session.user=null; return Promise.resolve({ error:null }); }
      },
      storage:{
        from:function(bucket){
          var fb = opts.files;
          return {
            upload:function(path,file,o){ return fb?fb.put(bucket,path,file,o):Promise.resolve({data:null,error:pgErr('XX000','Chưa có kho tệp')}); },
            remove:function(paths){ return fb?fb.remove(bucket,paths):Promise.resolve({data:[],error:null}); },
            getPublicUrl:function(path){ return { data:{ publicUrl: fb?fb.url(bucket,path):'' } }; },
            createSignedUrl:function(path){ return Promise.resolve({ data:{ signedUrl: fb?fb.url(bucket,path):'' }, error:null }); },
            download:function(path){ return fb&&fb.get?fb.get(bucket,path):Promise.resolve({data:null,error:pgErr('XX000','Không có tệp')}); },
            list:function(){ return Promise.resolve({ data:[], error:null }); }
          };
        }
      }
    };

    var api = {
      client:client, state:state, table:table, uuid:uuid, nowISO:nowISO, persist:persist, emit:emit, checkUnique:checkUnique,
      registerRpc:function(name,fn){ rpcHandlers[name]=fn; },
      setPolicy:function(p){ policy=p; },
      visible:function(t){ var sc = policy ? policy.scope() : null, rd = sc ? sc.read(t) : null, a = table(t); return rd ? a.filter(rd) : a; },
      setUser:function(u){ session.user=u; },
      getUser:function(){ return session.user; },
      exportAll:function(){ return clone(state); },
      replaceAll:function(s){ state = s; state.tables=state.tables||{}; state.meta=state.meta||{}; api.state=state; persist(true); },
      flush:function(){ if(saveTimer){ clearTimeout(saveTimer); saveTimer=null; } write(); }
    };
    // state có thể bị thay thế trong replaceAll → luôn đọc qua closure
    return api;
  }

  return { create:create, uuid:uuid };
});
