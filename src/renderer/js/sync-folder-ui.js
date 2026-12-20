/* SFides — sync-folder-ui.js (7.3): đồng bộ qua thư mục chung. Chỉ có khi chạy bằng Electron (sfSyncDir). */
(function(){
  'use strict';
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function ownName(){ return 'sfides-'+SfidesSync.meta(SFIDES.db.state).dbId+'.sfides'; }

  /* Nhận các gói của máy khác (có xem trước), rồi ghi gói của máy này. Trả về số gói đã áp dụng. */
  async function syncNow(review, say){
    var db = SFIDES.db, me = ownName(), dir = window.sfSyncDir, applied = 0, skipped = 0, errors = [];
    var sc = SfidesSync.scopeFor(db, window.SfidesPolicy);
    var list = (await dir.list()).filter(function(x){ return x.name!==me && x.name.indexOf('kiem-tra-may-')!==0 && SfidesSync.inboxOk(x.name, sc); }); /* bỏ tệp thử của "Kiểm tra máy"; máy GLV chỉ đọc tệp gửi riêng cho mình */
    for(var i=0;i<list.length;i++){
      var f = list[i];
      try{
        say('Đang đọc '+f.name+' ('+(i+1)+'/'+list.length+')…');
        var pkg = await SfidesSync.unpack(await dir.read(f.name));
        if(pkg.dbId===SfidesSync.meta(db.state).dbId) continue;
        if(sc && String(pkg.to)!==sc.userId) continue; /* máy GLV: bỏ gói không đề tên mình (kể cả tệp bị đổi tên) */
        var P = SfidesSync.plan(db.state, pkg, { checkUnique:function(t, r){ return db.checkUnique(t, r, r.id); } });
        if(P.denied && P.denied.length) errors.push(f.name+': đã chặn '+P.denied.length+' dòng ngoài quyền người gửi');
        if(!P.total){
          if(P.tomb.length){ await SfidesSync.apply(db.state, P, {}, { writeFile:SFIDES.writeFile, backup:SFIDES.backup, source:'manual' }); db.flush(); }
          continue;
        }
        say('');
        if(applied===0 && !skipped) { try{ SFIDES.backup(); }catch(_){ } }
        var res = await review(P, 'Từ tệp '+f.name);
        if(res.applied) applied++; else skipped++;
      }catch(e){ errors.push(f.name+': '+e.message); }
    }
    say('Đang ghi gói của máy này…');
    var box = SfidesSync.outbox(db, window.SfidesPolicy), wrote = true;
    /* 8.9.7.4c: ghi không được (Drive ngắt giữa chừng, hết chỗ, chỉ cho đọc…) thì vẫn báo phần đã NHẬN, kèm lý do — không ném lỗi làm mất kết quả */
    try{
      for(var j=0;j<box.length;j++){
        var mine = await SfidesSync.build(db.state, box[j].opts, SFIDES.readFile); mine.to = box[j].to;
        await dir.write(box[j].name, await SfidesSync.pack(mine));
      }
    }catch(e){ wrote = false; errors.push(ownName()+': '+e.message); }
    return { applied:applied, skipped:skipped, errors:errors, others:list.length, wrote:wrote };
  }

  /* 8.9.7.4c: khung báo TÌNH TRẠNG thư mục chung. st = kết quả sfSyncDir.status() ({ ok, dir, writable, kind, message }).
     Thư mục dùng được → trống (hoặc, khi người dùng vừa bấm Kiểm tra lại, một dòng "sẵn sàng"). Có vấn đề (Drive ngắt, không còn, hết chỗ, không quyền…)
     → .sf-alert--error (chỉ-đọc: --warning) gồm tiêu đề · đường dẫn · các bước xử lý · câu trấn an dữ liệu vẫn an toàn · nút Kiểm tra lại. Chưa chọn thư mục → trống (ô đường dẫn đã báo). */
  function healthHtml(st, o){
    var E = window.SfidesSyncDirError;
    if(!E || !st || st.kind==='none') return '';
    if(st.ok && st.writable!==false){
      return o && o.confirm ? '<div class="sf-alert sf-alert--success"><span class="sf-alert__icon" aria-hidden="true"></span><div class="sf-alert__body"><strong>Thư mục chung sẵn sàng</strong> <span>Đọc và ghi được.</span></div></div>' : '';
    }
    var c = E.classify(st.message || st.kind), warn = c.kind==='readonly';
    return '<div class="sf-alert sf-alert--'+(warn ? 'warning' : 'error')+' sync__health-box" role="'+(warn ? 'note' : 'alert')+'"><span class="sf-alert__icon" aria-hidden="true"></span><div class="sf-alert__body">'
      + '<strong>'+esc(c.title)+'</strong>'
      + (c.path ? '<div class="sync__health-path"><span>Thư mục:</span> <b data-no-i18n>'+esc(c.path)+'</b></div>' : '')
      + '<ul class="sync__health-list">'+c.hints.map(function(h){ return '<li>'+esc(h)+'</li>'; }).join('')+'</ul>'
      + (c.reassure ? '<p class="sync__health-safe">'+esc(c.reassure)+'</p>' : '')
      + '<div class="sync__acts"><button type="button" data-recheck class="sf-btn sf-btn--secondary sf-btn--sm">Kiểm tra lại</button></div></div></div>';
  }

  /* [7.7c] Khung "Đồng bộ qua thư mục chung" (chỉ có khi chạy bằng Electron): khối .sync__dir (đường kẻ trên · tiêu đề · lời nhắc · ô đường dẫn · nút chung · trạng thái role=status ·
     vùng [data-rev] chứa bản xem trước 7.7b2). Đang đồng bộ: aria-busy, khóa cả hai nút (kể cả Chọn thư mục), trạng thái có vòng quay; kết quả tô theo loại (xong / có lỗi / lỗi).
     Giữ nguyên: [data-path], [data-pick], [data-now], [data-status], [data-rev], folderSection, syncNow, mọi câu chữ cũ. */
  function section(host){
    if(!window.sfSyncDir) return;
    host.innerHTML = '<section class="sync__dir" aria-labelledby="sfSyncDirTitle"><h3 id="sfSyncDirTitle" class="sync__dirtitle">Đồng bộ qua thư mục chung</h3>'
      + '<p class="sync__hint">Chọn một thư mục của Google Drive / OneDrive / Dropbox (cùng thư mục trên mọi máy). Mỗi máy ghi gói của mình vào đó và nhận gói của các máy khác. Chờ Drive đồng bộ xong rồi hãy bấm bên máy kia.</p>'
      + '<p class="sync__hint">Tự động: gói của máy này được ghi vào thư mục sau khi có thay đổi (khoảng 30 giây) và khi đóng app. Việc ghi chỉ cần thư mục trên máy, không cần mạng; Google Drive trên máy sẽ tự tải lên khi có internet. Máy khác vẫn bấm Đồng bộ ngay để nhận.</p>'
      + '<div data-path class="sync__path"></div><div class="sync__acts sync__pathacts"><button type="button" data-open class="sf-btn sf-btn--secondary sf-btn--sm" disabled>Mở thư mục đã chọn</button><button type="button" data-copy class="sf-btn sf-btn--secondary sf-btn--sm" disabled>Chép đường dẫn</button></div><div data-health class="sync__health" aria-live="polite"></div><div class="sync__acts"><button type="button" data-pick class="sf-btn sf-btn--secondary">Chọn thư mục…</button><button type="button" data-now class="sf-btn sf-btn--primary">Đồng bộ ngay</button></div>'
      + '<div data-status class="sync__status" role="status" aria-live="polite"></div><div data-rev class="sync__rev"></div></section>';
    /* 8.9.7.3: hướng dẫn thiết lập từ A đến Z nằm đầu khung */
    if(window.SfidesSyncUI.guideSection){ var gd = document.createElement('div'); host.insertBefore(gd, host.firstChild); window.SfidesSyncUI.guideSection(gd); }
    var sec = host.querySelector('.sync__dir'), pathEl = host.querySelector('[data-path]'), st = host.querySelector('[data-status]'), rev = host.querySelector('[data-rev]'), now = host.querySelector('[data-now]'), pick = host.querySelector('[data-pick]'), health = host.querySelector('[data-health]'), opn = host.querySelector('[data-open]'), cpy = host.querySelector('[data-copy]'), busy = false, hasDir = false;
    function say(t, kind){ st.textContent = t; st.className = 'sync__status' + (kind ? ' sync__status--'+kind : ''); }
    function lock(on){ busy = !!on; if(on) sec.setAttribute('aria-busy','true'); else sec.removeAttribute('aria-busy'); pick.disabled = !!on; now.disabled = !!on || !hasDir; opn.disabled = cpy.disabled = !!on || !hasDir; }
    /* 8.9.7.4c: hỏi main xem thư mục dùng được không (không ném lỗi) rồi vẽ khung tình trạng; trả về status */
    async function check(confirm){
      var st;
      try{ st = sfSyncDir.status ? await sfSyncDir.status() : { ok:true, kind:'ok', writable:true }; }
      catch(e){ st = { ok:false, kind:'other', message:e.message }; }
      health.innerHTML = healthHtml(st, { confirm:!!confirm });
      pathEl.classList.toggle('sync__path--bad', !st.ok && st.kind!=='none');
      var rc = health.querySelector('[data-recheck]'); if(rc) rc.onclick = function(){ if(busy) return; rc.disabled = true; check(true).then(function(){ show(); }); };
      return st;
    }
    /* một lỗi từ lúc đồng bộ → nếu là lỗi thư mục (Drive ngắt…) thì hiện khung giải thích; trả về true nếu đã xử lý */
    function folderError(e){
      var E = window.SfidesSyncDirError; if(!E || !E.isFolderProblem(e)) return false;
      var c = E.classify(e); health.innerHTML = healthHtml({ ok:c.kind==='readonly', writable:false, kind:c.kind, message:c.raw });
      pathEl.classList.add('sync__path--bad'); var rc = health.querySelector('[data-recheck]'); if(rc) rc.onclick = function(){ if(busy) return; rc.disabled = true; check(true).then(function(){ show(); }); };
      return true;
    }
    async function show(){ var d = await sfSyncDir.get(); hasDir = !!d; pathEl.innerHTML = d ? 'Thư mục: <b data-no-i18n>'+esc(d)+'</b>' : '<i>Chưa chọn thư mục.</i>'; pathEl.classList.toggle('sync__path--none', !d); now.disabled = busy || !d; opn.disabled = cpy.disabled = busy || !d; }
    pick.onclick = function(){ if(busy) return; sfSyncDir.choose().then(show).then(function(){ return check(false); }).catch(function(e){ toast(e.message,'error'); }); };
    /* 8.9.10.3b: mở thư mục chung trong File Explorer / Finder (main chỉ mở đúng thư mục đã chọn) */
    opn.onclick = async function(){
      if(busy || !hasDir) return;
      try{
        if(!sfSyncDir.open) throw new Error('Bản app này chưa có chức năng mở thư mục.');
        await sfSyncDir.open();
      }catch(e){ if(folderError(e)) toast(window.SfidesSyncDirError.classify(e).title,'error'); else toast(e.message,'error'); }
    };
    /* 8.9.10.3b: chép đường dẫn thư mục chung vào bộ nhớ tạm (để dán vào ô địa chỉ của File Explorer / Finder) */
    function copyText(text){
      function fallback(){
        try{ var a = document.createElement('textarea'); a.value = text; document.body.appendChild(a); a.select(); var ok = document.execCommand('copy'); a.remove(); return !!ok; }catch(_){ return false; }
      }
      if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function(){ return true; }, function(){ return fallback(); });
      return Promise.resolve(fallback());
    }
    cpy.onclick = async function(){
      if(busy || !hasDir) return;
      var d = ''; try{ d = await sfSyncDir.get(); }catch(_){ }
      if(!d){ toast('Không chép được đường dẫn.','error'); return; }
      var ok = await copyText(d);
      toast(ok ? 'Đã chép đường dẫn thư mục.' : 'Không chép được đường dẫn.', ok ? 'success' : 'error');
    };
    now.onclick = async function(){
      if(busy) return; lock(true); say('Đang đọc thư mục…'); st.classList.add('is-busy');
      try{
        /* 8.9.7.4c: kiểm trước — Drive ngắt / thư mục không còn thì báo rõ ngay, không chạy rồi mới lỗi */
        var pre = await check(false);
        if(!pre.ok && pre.kind!=='none'){ say(''); var pc = window.SfidesSyncDirError.classify(pre.message); toast(pc.title,'error'); lock(false); show(); return; }
        var r = await syncNow(function(P, title){ return SfidesSyncUI.review(rev, P, { title:title, skipLabel:'Bỏ qua gói này' }); }, function(t){ say(t); st.classList.add('is-busy'); });
        var head = r.others? 'Đã nhận '+r.applied+' gói'+(r.skipped?', bỏ qua '+r.skipped:'')+'.' : 'Chưa thấy gói của máy khác trong thư mục.';
        var msg = r.wrote ? 'Xong. '+head+' Đã ghi gói của máy này.' : head+' Chưa ghi được gói của máy này.';
        say(msg + (r.errors.length ? ' Lỗi: '+r.errors.join('; ') : ''), r.errors.length ? 'warn' : 'ok');
        toast(msg, r.errors.length ? 'info' : 'success');
        if(!r.wrote || r.errors.length) await check(false);   /* ghi / đọc hỏng: cho biết thư mục đang ra sao */
        if(r.applied) setTimeout(function(){ location.reload(); }, 2500);
      }catch(e){ say(''); if(folderError(e)) toast(window.SfidesSyncDirError.classify(e).title,'error'); else toast('Không đồng bộ được: '+e.message,'error'); }
      lock(false); show();
    };
    show().then(function(){ return check(false); }).catch(function(){ });
    /* 8.9.7.4d: lịch vừa chạy xong (hoặc lỗi) → kiểm lại tình trạng; tự gỡ khi khung đã bị đóng */
    if(window.document && document.addEventListener){
      var again = function(){
        if(!host.isConnected){ document.removeEventListener('sfides:folder-recheck', again); return; }
        if(!busy) check(false).then(function(){ return show(); }).catch(function(){ });
      };
      document.addEventListener('sfides:folder-recheck', again);
    }
    /* 8.9.6: lịch tự đồng bộ nằm ngay dưới khung thư mục */
    if(window.SfidesSyncUI.scheduleSection){ var sch = document.createElement('div'); host.appendChild(sch); window.SfidesSyncUI.scheduleSection(sch); }
    /* 8.9.7.2: Nhật ký đồng bộ nằm dưới lịch */
    if(window.SfidesSyncUI.logSection){ var lg = document.createElement('div'); host.appendChild(lg); window.SfidesSyncUI.logSection(lg); }
  }
  window.SfidesSyncUI.folderSection = section; window.SfidesSyncUI.folderHealthHtml = healthHtml; window.SfidesSyncUI.folderSyncNow = syncNow;
})();
