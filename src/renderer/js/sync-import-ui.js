/* SFides — sync-import-ui.js : nhập gói .sfides (7.2) — xem trước, chọn xử lý xung đột, rồi mới áp dụng. */
(function(){
  'use strict';
  var BTN = 'rounded-md border border-parish-border px-3 py-2 text-[13px] font-bold';
  var NAMES = { giao_ly_lop:'Lớp giáo lý', giao_ly_hoc_vien:'Học viên', giao_ly_bai_hoc:'Bài học', giao_ly_lich_hoc:'Lịch học', giao_ly_diem_danh:'Điểm danh', giao_ly_bang_diem:'Bảng điểm', giao_ly_phan_cong:'Phân công GLV', profiles:'Tài khoản' };
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function tname(t){ return NAMES[t] || t.replace(/^giao_ly_/,'').replace(/_/g,' '); }
  function short(v){ if(v==null||v==='') return '(trống)'; var s = typeof v==='object' ? JSON.stringify(v) : String(v); return s.length>50 ? s.slice(0,50)+'…' : s; }
  function when(t){ return t ? String(t).slice(0,16).replace('T',' ') : '?'; }

  function group(list){
    var g = {}; list.forEach(function(it){ (g[it.table] = g[it.table] || []).push(it); });
    return Object.keys(g).map(function(t){
      var items = g[t];
      return '<div class="mb-1"><b>'+esc(tname(t))+'</b> ('+items.length+'): '
        + items.slice(0,8).map(function(i){ return esc(i.label||'—'); }).join(', ') + (items.length>8 ? ', …' : '') + '</div>';
    }).join('');
  }
  function section(title, list, cls){
    return list.length ? '<div class="mb-3 rounded-md border border-parish-border p-2"><div class="mb-1 font-bold '+(cls||'')+'">'+esc(title)+' ('+list.length+')</div>'+group(list)+'</div>' : '';
  }

  function render(host, P, o){
    var h = '<div class="text-[13px]">'
      + '<p class="mb-2 text-muted-foreground">'+(o.title?'<b>'+esc(o.title)+'</b> · ':'')+'Gói tạo lúc <b>'+esc(when(P.createdAt))+'</b>. Chưa có gì bị thay đổi — hãy xem trước rồi bấm "Áp dụng".</p>';
    if(!P.total && !P.tomb.length && !P.blocked.length && !P.bad.length) h += '<p class="mb-3 font-bold text-parish-blue">Dữ liệu trên máy này đã có đủ mọi thứ trong gói. Không có gì để nhập.</p>';
    h += section('Thêm mới', P.add, 'text-green-700') + section('Cập nhật (bản trong gói mới hơn)', P.update, 'text-parish-blue') + section('Xóa (đã xóa ở máy gửi)', P.del, 'text-red-700');
    if(P.files.length) h += '<div class="mb-3 rounded-md border border-parish-border p-2"><b>Tệp ảnh/tài liệu</b> ('+P.files.length+') sẽ được chép vào máy.</div>';
    if(P.conflicts.length){
      h += '<div class="mb-3 rounded-md border-2 border-amber-500 p-2"><div class="mb-1 font-bold text-amber-700">Xung đột ('+P.conflicts.length+') — cả hai máy cùng sửa, hãy chọn</div>';
      P.conflicts.forEach(function(c, i){
        var rows = c.changes.slice(0,6).map(function(x){ return '<tr><td class="pr-2 text-muted-foreground">'+esc(x.col)+'</td><td class="pr-2">'+esc(short(x.local))+'</td><td>'+esc(short(x.remote))+'</td></tr>'; }).join('');
        h += '<div class="mb-2 border-t border-parish-border pt-2"><div class="font-bold">'+esc(tname(c.table))+': '+esc(c.label||'—')+'</div>'
          + '<table class="my-1 text-[12px]"><tr class="font-bold"><td class="pr-2">Cột</td><td class="pr-2">Máy này ('+esc(when(c.localEntry.t))+')</td><td>Trong gói ('+esc(when(c.remote.t))+')</td></tr>'+rows+'</table>'
          + (c.changes.length>6 ? '<div class="text-[12px] text-muted-foreground">…và '+(c.changes.length-6)+' cột khác</div>' : '')
          + '<label class="mr-4"><input type="radio" name="cf'+i+'" value="local"'+(c.def==='local'?' checked':'')+'> Giữ bản máy này</label>'
          + (c.noRemote ? '<span class="text-[12px] text-red-700">Bản trong gói trùng khóa với dòng khác, không thể lấy.</span>' : '<label><input type="radio" name="cf'+i+'" value="remote"'+(c.def==='remote'?' checked':'')+'> Lấy bản trong gói</label>')
          + '</div>';
      });
      h += '<div class="text-[12px] text-muted-foreground">Mặc định chọn bản sửa sau cùng.</div></div>';
    }
    if(P.blocked.length) h += section('Bỏ qua vì trùng khóa duy nhất (vd. trùng tên đăng nhập)', P.blocked, 'text-red-700');
    if(P.bad.length || P.unknownTable) h += '<div class="mb-3 text-red-700">Có '+(P.bad.length+P.unknownTable)+' bản ghi không hợp lệ trong gói — đã bỏ qua.</div>';
    if(P.secretDiffers) h += '<div class="mb-3 text-amber-700">Lưu ý: mã QR điểm danh của máy gửi khác máy này nên không quét được ở đây.</div>';
    h += '<div class="flex flex-wrap gap-2"><button type="button" data-go class="'+BTN+' bg-parish-blue text-white"'+(P.total||P.tomb.length?'':' disabled')+'>Áp dụng</button><button type="button" data-cancel class="'+BTN+'">'+esc(o.skipLabel||'Hủy')+'</button></div></div>';
    host.innerHTML = h;
    host.querySelector('[data-cancel]').onclick = function(){ o.onCancel(); };
    host.querySelector('[data-go]').onclick = async function(ev){
      var btn = ev.target; btn.disabled = true;
      try{
        var db = SFIDES.db, choices = {};
        P.conflicts.forEach(function(c, i){ var r = host.querySelector('input[name=cf'+i+']:checked'); if(r) choices[c.k] = r.value; });
        try{ SFIDES.backup(); }catch(e){ throw new Error('Không sao lưu được trước khi nhập: '+e.message); }
        var out = await SfidesSync.apply(db.state, P, choices, { writeFile: SFIDES.writeFile });
        db.flush();
        toast('Đã nhập: thêm '+out.add+', cập nhật '+(out.update+out.conflictRemote)+', xóa '+out.del+', giữ bản máy này '+out.conflictLocal+', tệp '+out.files+'.'+(o.reload?' Ứng dụng sẽ tải lại.':''),'success');
        o.onApply(out);
      }catch(e){ toast('Không nhập được: '+e.message,'error'); btn.disabled = false; }
    };
  }

  async function pick(host, box, file){
    host.innerHTML = '<p class="text-[13px]">Đang đọc gói…</p>';
    try{
      var pkg = await SfidesSync.unpack(new Uint8Array(await file.arrayBuffer()));
      if(pkg.dbId && SFIDES.db.state.meta.sync && pkg.dbId===SFIDES.db.state.meta.sync.dbId) throw new Error('Đây là gói do chính máy này xuất ra.');
      var P = SfidesSync.plan(SFIDES.db.state, pkg, { checkUnique: function(t, r){ return SFIDES.db.checkUnique(t, r, r.id); } });
      render(host, P, { reload:true, onCancel:function(){ mount(host, box); }, onApply:function(){ setTimeout(function(){ location.reload(); }, 1800); } });
    }catch(e){ host.innerHTML = ''; mount(host, box); toast(e.message,'error'); }
  }

  function mount(host, box){
    host.innerHTML = '<hr class="my-3"><p class="mb-2 text-[13px] text-muted-foreground">Nhập gói từ máy khác: xem trước thay đổi rồi mới áp dụng. Dữ liệu được sao lưu trước khi nhập.</p>'
      + '<button type="button" data-imp class="'+BTN+'">Nhập gói…</button><input type="file" data-file accept=".sfides" class="hidden">';
    var inp = host.querySelector('[data-file]');
    host.querySelector('[data-imp]').onclick = function(){ inp.click(); };
    inp.onchange = function(){ if(inp.files[0]) pick(host, box, inp.files[0]); };
  }
  /* Dùng chung cho đồng bộ thư mục (7.3): hiện bản xem trước trong host, trả về Promise<{applied}> */
  window.SfidesSyncUI.review = function(host, P, o){
    return new Promise(function(ok){
      render(host, P, { title:o.title, skipLabel:o.skipLabel, onCancel:function(){ host.innerHTML=''; ok({ applied:false }); }, onApply:function(out){ host.innerHTML=''; ok({ applied:true, out:out }); } });
    });
  };
  window.SfidesSyncUI.extend = function(host, box){
    mount(host, box);
    if(window.SfidesSyncUI.folderSection){ var d = document.createElement('div'); host.appendChild(d); window.SfidesSyncUI.folderSection(d); }
  };
})();
