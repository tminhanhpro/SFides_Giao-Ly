/* SFides — sync-import-ui.js : nhập gói .sfides (7.2) — xem trước, chọn xử lý xung đột, rồi mới áp dụng. */
(function(){
  'use strict';
  var NAMES = { giao_ly_lop:'Lớp giáo lý', giao_ly_hoc_vien:'Học viên', giao_ly_bai_hoc:'Bài học', giao_ly_lich_hoc:'Lịch học', giao_ly_diem_danh:'Điểm danh', giao_ly_bang_diem:'Bảng điểm', giao_ly_phan_cong:'Phân công GLV', profiles:'Tài khoản' };
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function tname(t){ return NAMES[t] || t.replace(/^giao_ly_/,'').replace(/_/g,' '); }
  function short(v){ if(v==null||v==='') return '(trống)'; var s = typeof v==='object' ? JSON.stringify(v) : String(v); return s.length>50 ? s.slice(0,50)+'…' : s; }
  function cell(v){ return (v==null||v==='') ? '(trống)' : '<span data-no-i18n>'+esc(short(v))+'</span>'; }
  function when(t){ return t ? String(t).slice(0,16).replace('T',' ') : '?'; }

  /* [7.7b2] Bản xem trước thay đổi (dùng cho cả Nhập gói và Thư mục chung): mỗi nhóm là một thẻ .sf-card (tiêu đề + huy hiệu số lượng: Thêm mới = success,
     Cập nhật = info, Xóa / Bỏ qua = danger), xung đột là thẻ cảnh báo có bảng .sf-table (cột · máy này · trong gói) và hai lựa chọn .sf-check radio,
     cảnh báo dùng .sf-alert. Hàng nút Áp dụng / Hủy dính đáy thân hộp. Đang áp dụng: aria-busy, khóa cả hai nút. Giữ nguyên: [data-go], [data-cancel],
     radio name=cf{i} (value local|remote), NAMES, review(), mọi câu chữ cũ. */
  function group(list){
    var g = {}; list.forEach(function(it){ (g[it.table] = g[it.table] || []).push(it); });
    return Object.keys(g).map(function(t){
      var items = g[t];
      return '<div class="sync__grp"><b>'+esc(tname(t))+'</b> ('+items.length+'): '
        + '<span data-no-i18n>' + items.slice(0,8).map(function(i){ return esc(i.label||'—'); }).join(', ') + (items.length>8 ? ', …' : '') + '</span></div>';
    }).join('');
  }
  function section(title, list, kind){
    return list.length ? '<section class="sf-card sf-card--flat sync__card"><div class="sf-card__header"><h3 class="sf-card__title"><span>'+esc(title)+'</span></h3><span class="sf-badge sf-badge--'+(kind||'neutral')+'">'+list.length+'</span></div>'
      + '<div class="sf-card__body">'+group(list)+'</div></section>' : '';
  }
  function tbao(kind, html){ return '<div class="sf-alert sf-alert--'+kind+'" role="'+(kind==='error'?'alert':'note')+'"><span class="sf-alert__icon" aria-hidden="true"></span><div class="sf-alert__body">'+html+'</div></div>'; }

  function render(host, P, o){
    var h = '<div class="sync__rv"><p class="sync__intro">'+(o.title?'<b>'+esc(o.title)+'</b> · ':'')+'Gói tạo lúc <b>'+esc(when(P.createdAt))+'</b>. Chưa có gì bị thay đổi — hãy xem trước rồi bấm "Áp dụng".</p>';
    if(!P.total && !P.tomb.length && !P.blocked.length && !(P.denied||[]).length && !P.bad.length) h += tbao('info', 'Dữ liệu trên máy này đã có đủ mọi thứ trong gói. Không có gì để nhập.');
    h += section('Thêm mới', P.add, 'success') + section('Cập nhật (bản trong gói mới hơn)', P.update, 'info') + section('Xóa (đã xóa ở máy gửi)', P.del, 'danger');
    if(P.files.length) h += '<section class="sf-card sf-card--flat sync__card"><div class="sf-card__body"><b>Tệp ảnh/tài liệu</b> ('+P.files.length+') sẽ được chép vào máy.</div></section>';
    var manual = P.conflicts.filter(function(c){ return !c.auto; }), autos = P.conflicts.filter(function(c){ return !!c.auto; });
    /* [8.9.4] Xung đột đã có quy tắc (GLV thắng dòng lớp, quản trị thắng dòng chung, xóa-vs-sửa) → tự xử lý, chỉ liệt kê, không hỏi */
    if(autos.length){
      h += '<section class="sf-card sf-card--flat sync__card sync__card--auto"><div class="sf-card__header"><h3 class="sf-card__title">Đã tự xử lý theo quy tắc ('+autos.length+')</h3><span class="sf-badge sf-badge--info">'+autos.length+'</span></div><div class="sf-card__body">';
      autos.forEach(function(c){
        h += '<div class="sync__auto"><span>'+esc(tname(c.table))+'</span>: <span data-no-i18n>'+esc(c.label||'—')+'</span> — <span>'+esc(SfidesSync.RULE_TEXT[c.auto.rule]||c.auto.rule)+'</span> → <b>'+(c.auto.pick==='remote'?'Lấy bản trong gói':'Giữ bản máy này')+'</b></div>';
      });
      h += '<p class="sync__note">Mọi quyết định được ghi vào nhật ký đồng bộ.</p></div></section>';
    }
    if(manual.length){
      h += '<section class="sf-card sf-card--flat sync__card sync__card--conflict"><div class="sf-card__header"><h3 class="sf-card__title">Xung đột ('+manual.length+') — cả hai máy cùng sửa, hãy chọn</h3><span class="sf-badge sf-badge--warning">'+manual.length+'</span></div><div class="sf-card__body sync__cfs">';
      P.conflicts.forEach(function(c, i){
        if(c.auto) return; /* tên radio cf{i} giữ theo thứ tự gốc */
        var rows = c.changes.slice(0,6).map(function(x){ return '<tr><td data-no-i18n>'+esc(x.col)+'</td><td>'+cell(x.local)+'</td><td>'+cell(x.remote)+'</td></tr>'; }).join('');
        h += '<div class="sync__cf"><div class="sync__cfname"><span>'+esc(tname(c.table))+'</span>: <span data-no-i18n>'+esc(c.label||'—')+'</span></div>'
          + '<div class="sf-table-wrap sync__tw"><table class="sf-table sf-table--compact"><thead><tr><th>Cột</th><th>Máy này ('+esc(when(c.localEntry.t))+')</th><th>Trong gói ('+esc(when(c.remote.t))+')</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
          + (c.changes.length>6 ? '<div class="sync__more-cols">…và '+(c.changes.length-6)+' cột khác</div>' : '')
          + '<div class="sync__pick" role="radiogroup">'
          + '<label class="sf-check"><input type="radio" class="sf-check__input" name="cf'+i+'" value="local"'+(c.def==='local'?' checked':'')+'><span>Giữ bản máy này</span></label>'
          + (c.noRemote ? '<span class="sf-badge sf-badge--danger">Bản trong gói trùng khóa với dòng khác, không thể lấy.</span>' : '<label class="sf-check"><input type="radio" class="sf-check__input" name="cf'+i+'" value="remote"'+(c.def==='remote'?' checked':'')+'><span>Lấy bản trong gói</span></label>')
          + '</div></div>';
      });
      h += '<p class="sync__note">Mặc định chọn bản sửa sau cùng.</p></div></section>';
    }
    if((P.denied||[]).length) h += section('Đã chặn vì ngoài quyền người gửi (không thuộc lớp được phân công)', P.denied, 'danger');
    if(P.blocked.length) h += section('Bỏ qua vì trùng khóa duy nhất (vd. trùng tên đăng nhập)', P.blocked, 'danger');
    if(P.bad.length || P.unknownTable) h += tbao('error', 'Có '+(P.bad.length+P.unknownTable)+' bản ghi không hợp lệ trong gói — đã bỏ qua.');
    if(P.secretDiffers) h += tbao('warning', 'Lưu ý: mã QR điểm danh của máy gửi khác máy này nên không quét được ở đây.');
    h += '<div class="sync__rvact"><button type="button" data-go class="sf-btn sf-btn--primary"'+(P.total||P.tomb.length?'':' disabled')+'>Áp dụng</button><button type="button" data-cancel class="sf-btn sf-btn--secondary">'+esc(o.skipLabel||'Hủy')+'</button></div></div>';
    host.innerHTML = h;
    var go = host.querySelector('[data-go]'), cancel = host.querySelector('[data-cancel]'), rv = host.querySelector('.sync__rv');
    function busy(on){ if(on) rv.setAttribute('aria-busy','true'); else rv.removeAttribute('aria-busy'); go.disabled = !!on || !(P.total||P.tomb.length); cancel.disabled = !!on; }
    cancel.onclick = function(){ o.onCancel(); };
    go.onclick = async function(){
      if(rv.getAttribute('aria-busy')) return; busy(true);
      try{
        var db = SFIDES.db, choices = {};
        P.conflicts.forEach(function(c, i){ var r = host.querySelector('input[name=cf'+i+']:checked'); if(r) choices[c.k] = r.value; });
        try{ SFIDES.backup(); }catch(e){ throw new Error('Không sao lưu được trước khi nhập: '+e.message); }
        var out = await SfidesSync.apply(db.state, P, choices, { writeFile: SFIDES.writeFile, source: 'manual' });
        db.flush();
        toast('Đã nhập: thêm '+out.add+', cập nhật '+(out.update+out.conflictRemote)+', xóa '+out.del+', giữ bản máy này '+out.conflictLocal+', tệp '+out.files+'.'+(o.reload?' Ứng dụng sẽ tải lại.':''),'success');
        o.onApply(out);
      }catch(e){ toast('Không nhập được: '+e.message,'error'); busy(false); }
    };
  }

  /* [7.7b1] Phần Nhập gói: khối .sync__imp (đường kẻ trên · lời nhắc · nút .sf-btn--secondary · ô chọn tệp ẩn). Đang đọc gói: .sf-state--loading (role status). Chọn lại đúng tệp cũ vẫn nhận (xóa value sau khi lấy tệp). */
  function loading(t){ return '<div class="sf-state sf-state--loading sf-state--compact sync__loading" role="status" aria-live="polite"><span class="sf-spinner" aria-hidden="true"></span><p class="sf-state__text">'+t+'</p></div>'; }
  async function pick(host, box, file){
    host.innerHTML = loading('Đang đọc gói…');
    try{
      var pkg = await SfidesSync.unpack(new Uint8Array(await file.arrayBuffer()));
      if(pkg.dbId && SFIDES.db.state.meta.sync && pkg.dbId===SFIDES.db.state.meta.sync.dbId) throw new Error('Đây là gói do chính máy này xuất ra.');
      var P = SfidesSync.plan(SFIDES.db.state, pkg, { checkUnique: function(t, r){ return SFIDES.db.checkUnique(t, r, r.id); } });
      render(host, P, { reload:true, onCancel:function(){ mount(host, box); }, onApply:function(){ setTimeout(function(){ location.reload(); }, 1800); } });
    }catch(e){ host.innerHTML = ''; mount(host, box); toast(e.message,'error'); }
  }

  function mount(host, box){
    host.innerHTML = '<div class="sync__imp"><p class="sync__hint">Nhập gói từ máy khác: xem trước thay đổi rồi mới áp dụng. Dữ liệu được sao lưu trước khi nhập.</p>'
      + '<button type="button" data-imp class="sf-btn sf-btn--secondary">Nhập gói…</button><input type="file" data-file accept=".sfides" hidden></div>';
    var inp = host.querySelector('[data-file]');
    host.querySelector('[data-imp]').onclick = function(){ inp.click(); };
    inp.onchange = function(){ var f = inp.files[0]; inp.value = ''; if(f) pick(host, box, f); };
  }
  /* Dùng chung cho đồng bộ thư mục (7.3): hiện bản xem trước trong host, trả về Promise<{applied}> */
  window.SfidesSyncUI.review = function(host, P, o){
    return new Promise(function(ok){
      render(host, P, { title:o.title, skipLabel:o.skipLabel, onCancel:function(){ host.innerHTML=''; ok({ applied:false }); }, onApply:function(out){ host.innerHTML=''; ok({ applied:true, out:out }); } });
    });
  };
  /* [7.7c] Nhập gói và Thư mục chung nằm ở hai khung riêng trong [data-more]: xem trước / Hủy ở Nhập gói chỉ dựng lại khung của nó, không làm mất khung Thư mục chung. */
  window.SfidesSyncUI.extend = function(host, box){
    host.innerHTML = '';
    var imp = document.createElement('div'); host.appendChild(imp); mount(imp, box);
    if(window.SfidesSyncUI.folderSection){ var d = document.createElement('div'); host.appendChild(d); window.SfidesSyncUI.folderSection(d); }
  };
})();
