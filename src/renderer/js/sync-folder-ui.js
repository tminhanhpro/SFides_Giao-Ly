/* SFides — sync-folder-ui.js (7.3): đồng bộ qua thư mục chung. Chỉ có khi chạy bằng Electron (sfSyncDir). */
(function(){
  'use strict';
  var BTN = 'rounded-md border border-parish-border px-3 py-2 text-[13px] font-bold';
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

  function section(host){
    if(!window.sfSyncDir) return;
    host.innerHTML = '<hr class="my-3"><p class="mb-1 text-[13px] font-bold">Đồng bộ qua thư mục chung</p>'
      + '<p class="mb-2 text-[13px] text-muted-foreground">Chọn một thư mục của Google Drive / OneDrive / Dropbox (cùng thư mục trên mọi máy). Mỗi máy ghi gói của mình vào đó và nhận gói của các máy khác. Chờ Drive đồng bộ xong rồi hãy bấm bên máy kia.</p>'
      + '<div data-path class="mb-2 break-all text-[13px]"></div><div class="flex flex-wrap gap-2"><button type="button" data-pick class="'+BTN+'">Chọn thư mục…</button><button type="button" data-now class="'+BTN+' bg-parish-blue text-white">Đồng bộ ngay</button></div>'
      + '<div data-status class="mt-2 text-[13px]"></div><div data-rev class="mt-2"></div>';
    var pathEl = host.querySelector('[data-path]'), st = host.querySelector('[data-status]'), rev = host.querySelector('[data-rev]'), now = host.querySelector('[data-now]');
    function say(t){ st.textContent = t; }
    async function show(){ var d = await sfSyncDir.get(); pathEl.innerHTML = d ? 'Thư mục: <b>'+esc(d)+'</b>' : '<i>Chưa chọn thư mục.</i>'; now.disabled = !d; }
    host.querySelector('[data-pick]').onclick = function(){ sfSyncDir.choose().then(show).catch(function(e){ toast(e.message,'error'); }); };
    now.onclick = async function(){
      now.disabled = true;
      try{
        var r = await syncNow(function(P, title){ return SfidesSyncUI.review(rev, P, { title:title, skipLabel:'Bỏ qua gói này' }); }, say);
        var msg = 'Xong. '+(r.others? 'Đã nhận '+r.applied+' gói'+(r.skipped?', bỏ qua '+r.skipped:'')+'.' : 'Chưa thấy gói của máy khác trong thư mục.')+' Đã ghi gói của máy này.';
        say(msg + (r.errors.length ? ' Lỗi: '+r.errors.join('; ') : ''));
        toast(msg, r.errors.length ? 'info' : 'success');
        if(r.applied) setTimeout(function(){ location.reload(); }, 2500);
      }catch(e){ say(''); toast('Không đồng bộ được: '+e.message,'error'); }
      show();
    };
    show();
  }
  window.SfidesSyncUI.folderSection = section;
})();
