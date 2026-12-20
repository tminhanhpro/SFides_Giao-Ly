/* SFides — sync-tu-nhan.js (8.9.5): NHẬN tự động gói của máy khác trong thư mục chung, không cần bấm "Đồng bộ ngay".
 * receive(): đọc các gói được phép đọc → lập kế hoạch (plan) → áp dụng theo quy tắc 8.9.4 → báo một thông báo nhỏ.
 * - Không chạy khi người dùng đang nhập liệu (hộp thoại mở, đang gõ trong ô nhập, đang đồng bộ tay): trả { skipped:'busy' }, lần sau thử lại.
 * - Gói còn xung đột CHƯA có quy tắc (hai máy cùng vai cùng sửa một dòng) không bao giờ tự áp dụng: bỏ qua cả gói, báo số gói đó, để người dùng bấm "Đồng bộ ngay" và chọn.
 * - Luôn sao lưu trước khi áp dụng (apply nhận backup). Dòng ngoài quyền người gửi vẫn bị chặn như 8.9.2.
 * - Tệp không đổi từ lần nhận trước (cùng tên, kích thước, giờ sửa) được bỏ qua không đọc lại.
 * deps: { db, dir, Sync, Policy, backup, writeFile, isBusy(), onChange(info), notify(msg) } */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesAutoReceive = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';

  function create(d){
    var running = false, seen = {};

    /* o.force = true: người dùng chủ động bấm "Chạy thử ngay" → không né việc đang bận */
    async function receive(o){
      var force = !!(o && o.force);
      var res = { received:0, rows:0, packs:0, manual:0, denied:0, errors:[], skipped:null };
      if(running){ res.skipped = 'running'; return res; }
      running = true;
      try{
        if(!d.dir || !(await d.dir.get())){ res.skipped = 'no-dir'; return res; }
        if(!force && d.isBusy && d.isBusy()){ res.skipped = 'busy'; return res; }
        var S = d.Sync, db = d.db, sc = S.scopeFor(db, d.Policy), me = 'sfides-'+S.meta(db.state).dbId+'.sfides';
        var list = (await d.dir.list()).filter(function(x){ return x.name!==me && S.inboxOk(x.name, sc); });
        for(var i=0;i<list.length;i++){
          var f = list[i], sig = f.size+':'+f.mtime;
          if(seen[f.name]===sig) continue;
          try{
            var pkg = await S.unpack(await d.dir.read(f.name));
            if(pkg.dbId===S.meta(db.state).dbId){ seen[f.name] = sig; continue; }
            if(sc && String(pkg.to)!==sc.userId){ seen[f.name] = sig; continue; }
            var P = S.plan(db.state, pkg, { checkUnique:function(t, r){ return db.checkUnique(t, r, r.id); } });
            res.denied += (P.denied||[]).length;
            if(P.conflicts.some(function(c){ return !c.auto; })){ res.manual++; continue; }   /* cần người chọn → không tự áp dụng */
            if(!P.total && !P.tomb.length){ seen[f.name] = sig; continue; }
            if(!force && d.isBusy && d.isBusy()){ res.skipped = 'busy'; break; }                         /* người dùng vừa mở hộp thoại trong lúc đọc tệp */
            var out = await S.apply(db.state, P, {}, { writeFile:d.writeFile, backup:d.backup, source:(force ? 'run-now' : 'auto') });
            db.flush();
            seen[f.name] = sig;
            res.packs++; res.rows += out.add + out.update + out.del + out.conflictRemote + out.conflictLocal + out.files;
          }catch(e){ res.errors.push(f.name+': '+e.message); }
        }
        res.received = res.packs;
        if(res.packs){
          if(d.onChange) try{ d.onChange(res); }catch(_){ }
          if(d.notify) d.notify('Đã nhận '+res.rows+' thay đổi từ máy khác.');
        }
        return res;
      }catch(e){ res.errors.push(e.message); return res; }
      finally{ running = false; }
    }
    return { receive:receive, forget:function(){ seen = {}; } };
  }
  return { create:create };
});
