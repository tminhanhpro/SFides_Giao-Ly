/* SFides — sync-folder-ui.js (7.3): đồng bộ qua thư mục chung. Chỉ có khi chạy bằng Electron (sfSyncDir). */
(function(){
  'use strict';
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function ownName(){ return 'sfides-'+SfidesSync.meta(SFIDES.db.state).dbId+'.sfides'; }

  /* Nhận các gói của máy khác (có xem trước), rồi ghi gói của máy này. Trả về số gói đã áp dụng. */
  async function syncNow(review, say){
    var db = SFIDES.db, me = ownName(), dir = window.sfSyncDir, applied = 0, skipped = 0, errors = [];
    var list = (await dir.list()).filter(function(x){ return x.name!==me && x.name.indexOf('kiem-tra-may-')!==0; }); /* bỏ tệp thử của "Kiểm tra máy" */
    for(var i=0;i<list.length;i++){
      var f = list[i];
      try{
        say('Đang đọc '+f.name+' ('+(i+1)+'/'+list.length+')…');
        var pkg = await SfidesSync.unpack(await dir.read(f.name));
        if(pkg.dbId===SfidesSync.meta(db.state).dbId) continue;
        var P = SfidesSync.plan(db.state, pkg, { checkUnique:function(t, r){ return db.checkUnique(t, r, r.id); } });
        if(!P.total){
          if(P.tomb.length){ await SfidesSync.apply(db.state, P, {}, { writeFile:SFIDES.writeFile }); db.flush(); }
          continue;
        }
        say('');
        if(applied===0 && !skipped) { try{ SFIDES.backup(); }catch(_){ } }
        var res = await review(P, 'Từ tệp '+f.name);
        if(res.applied) applied++; else skipped++;
      }catch(e){ errors.push(f.name+': '+e.message); }
    }
    say('Đang ghi gói của máy này…');
    var mine = await SfidesSync.build(db.state, {}, SFIDES.readFile);
    await dir.write(me, await SfidesSync.pack(mine));
    return { applied:applied, skipped:skipped, errors:errors, others:list.length };
  }

  /* [7.7c] Khung "Đồng bộ qua thư mục chung" (chỉ có khi chạy bằng Electron): khối .sync__dir (đường kẻ trên · tiêu đề · lời nhắc · ô đường dẫn · nút chung · trạng thái role=status ·
     vùng [data-rev] chứa bản xem trước 7.7b2). Đang đồng bộ: aria-busy, khóa cả hai nút (kể cả Chọn thư mục), trạng thái có vòng quay; kết quả tô theo loại (xong / có lỗi / lỗi).
     Giữ nguyên: [data-path], [data-pick], [data-now], [data-status], [data-rev], folderSection, syncNow, mọi câu chữ cũ. */
  function section(host){
    if(!window.sfSyncDir) return;
    host.innerHTML = '<section class="sync__dir" aria-labelledby="sfSyncDirTitle"><h3 id="sfSyncDirTitle" class="sync__dirtitle">Đồng bộ qua thư mục chung</h3>'
      + '<p class="sync__hint">Chọn một thư mục của Google Drive / OneDrive / Dropbox (cùng thư mục trên mọi máy). Mỗi máy ghi gói của mình vào đó và nhận gói của các máy khác. Chờ Drive đồng bộ xong rồi hãy bấm bên máy kia.</p>'
      + '<div data-path class="sync__path"></div><div class="sync__acts"><button type="button" data-pick class="sf-btn sf-btn--secondary">Chọn thư mục…</button><button type="button" data-now class="sf-btn sf-btn--primary">Đồng bộ ngay</button></div>'
      + '<div data-status class="sync__status" role="status" aria-live="polite"></div><div data-rev class="sync__rev"></div></section>';
    var sec = host.querySelector('.sync__dir'), pathEl = host.querySelector('[data-path]'), st = host.querySelector('[data-status]'), rev = host.querySelector('[data-rev]'), now = host.querySelector('[data-now]'), pick = host.querySelector('[data-pick]'), busy = false, hasDir = false;
    function say(t, kind){ st.textContent = t; st.className = 'sync__status' + (kind ? ' sync__status--'+kind : ''); }
    function lock(on){ busy = !!on; if(on) sec.setAttribute('aria-busy','true'); else sec.removeAttribute('aria-busy'); pick.disabled = !!on; now.disabled = !!on || !hasDir; }
    async function show(){ var d = await sfSyncDir.get(); hasDir = !!d; pathEl.innerHTML = d ? 'Thư mục: <b data-no-i18n>'+esc(d)+'</b>' : '<i>Chưa chọn thư mục.</i>'; pathEl.classList.toggle('sync__path--none', !d); now.disabled = busy || !d; }
    pick.onclick = function(){ if(busy) return; sfSyncDir.choose().then(show).catch(function(e){ toast(e.message,'error'); }); };
    now.onclick = async function(){
      if(busy) return; lock(true); say('Đang đọc thư mục…'); st.classList.add('is-busy');
      try{
        var r = await syncNow(function(P, title){ return SfidesSyncUI.review(rev, P, { title:title, skipLabel:'Bỏ qua gói này' }); }, function(t){ say(t); st.classList.add('is-busy'); });
        var msg = 'Xong. '+(r.others? 'Đã nhận '+r.applied+' gói'+(r.skipped?', bỏ qua '+r.skipped:'')+'.' : 'Chưa thấy gói của máy khác trong thư mục.')+' Đã ghi gói của máy này.';
        say(msg + (r.errors.length ? ' Lỗi: '+r.errors.join('; ') : ''), r.errors.length ? 'warn' : 'ok');
        toast(msg, r.errors.length ? 'info' : 'success');
        if(r.applied) setTimeout(function(){ location.reload(); }, 2500);
      }catch(e){ say(''); toast('Không đồng bộ được: '+e.message,'error'); }
      lock(false); show();
    };
    show();
  }
  window.SfidesSyncUI.folderSection = section;
})();
