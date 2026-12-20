(function(){
  'use strict';
  var D = document;
  function sb(){ try{ return (typeof window.getSupabase==='function') ? window.getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ if(typeof window.toast==='function') return window.toast(m, v||'success'); }catch(_){ } console.log(m); }
  function esc(v){ return String(v==null?'':v).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function ic(){ try{ if(window.lucide && lucide.createIcons) lucide.createIcons(); }catch(_){ } }
  function vnDate(v){ if(!v) return ''; var s=String(v).slice(0,10).split('-'); return s.length===3 ? (s[2]+'/'+s[1]+'/'+s[0]) : String(v); }
  function fmtDT(v){ if(!v) return ''; try{ return new Date(v).toLocaleString('vi-VN'); }catch(_){ return String(v).slice(0,16).replace('T',' '); } }

  /* ---------- Phân quyền (đúng theo BUOC_5, không đụng window.isBGL/isGLV chung
     vì các hàm đó đang thiếu vai trò 'bhg'/'pho_ban_giao_ly' cho các tính năng KHÁC
     của khu vực Giáo Lý — ngoài phạm vi bước này nên không sửa ở đó). ---------- */
  function dkglRole(){ return String((window.currentUser&&window.currentUser.role)||'').toLowerCase(); }
  function dkglHasRole(r){ try{ return !!(window.hasRole && window.hasRole(r)); }catch(_){ return false; } }
  function dkglIn(list){ var r = dkglRole(); return list.indexOf(r)>=0 || list.some(function(x){ return dkglHasRole(x); }); }
  function dkglFull(){ return dkglIn(['admin','bhg_admin','truong_ban_giao_ly','pho_ban_giao_ly']); }
  function dkglViewOnly(){ return !dkglFull() && dkglIn(['giao_ly_vien','bhg']); } /* BHG chỉ xem (8.9.9.2) */
  function dkglVisible(){ return dkglFull() || dkglViewOnly(); }

  var DATA = {}; /* cluster key -> rows */
  var META = {}; /* cluster key -> {label, icon} */
  var LOP_CACHE = [];

  function clusterKeyLabel(k){ return k ? k : 'Chưa chọn lớp mong muốn'; }

  /* [7.4a] Trạng thái (đang tải / rỗng / lỗi) dùng .sf-state; lỗi có nút Thử lại (#dkglRetry); lỗi bất ngờ không để màn kẹt ở "Đang tải...";
     tải chồng nhau chỉ vẽ lần cuối (LOAD_SEQ). */
  var LOAD_SEQ = 0;
  function dkState(kind, icon, text, retry){
    return '<div class="sf-state sf-state--'+kind+' dk-state"'+(kind==='error'?' role="alert"':(kind==='compact'?' role="status"':''))+'>'
      +(icon?'<div class="sf-state__icon" aria-hidden="true">'+icon+'</div>':'')
      +'<p class="sf-state__text">'+text+'</p>'
      +(retry?'<div class="sf-state__actions"><button type="button" id="dkglRetry" class="sf-btn sf-btn--secondary sf-btn--sm">Thử lại</button></div>':'')
      +'</div>';
  }
  function dkError(host, text){
    host.removeAttribute('aria-busy');
    host.innerHTML = dkState('error','⚠️',text,true);
    var rb = D.getElementById('dkglRetry'); if(rb) rb.onclick = function(){ dkglLoad(); var h = D.getElementById('dkglClusters'); if(h){ h.setAttribute('tabindex','-1'); h.focus(); } };
  }
  async function dkglLoad(){
    var host = D.getElementById('dkglClusters'); if(!host) return;
    var my = ++LOAD_SEQ;
    var c = sb();
    if(!c){ host.removeAttribute('aria-busy'); host.innerHTML = dkState('compact','🔌','Chưa kết nối CSDL.'); return; }
    host.setAttribute('aria-busy','true');
    host.innerHTML = dkState('compact','','Đang tải...');
    try{
      /* [VÁ LỖI #5] Nạp thêm 'du_tong' (dự tòng) — sau khi duyệt, đơn dự tòng giờ cũng dừng lại ở
         status='approved' chờ xếp lớp giống 'giao_ly' (xem reviewRequest), nên phải hiện ở đây. */
      var r = await c.from('pastoral_registrations').select('*').in('type',['giao_ly','du_tong']).eq('status','approved').order('created_at',{ascending:false});
      if(my !== LOAD_SEQ) return;
      if(r.error){ dkError(host, 'Lỗi tải danh sách (bảng pastoral_registrations): '+esc(r.error.message)); return; }
      DATA = {}; META = {};
      (r.data||[]).forEach(function(row){
        var isDT = String(row.type||'').toLowerCase()==='du_tong';
        /* Dự tòng luôn gộp chung 1 cụm duy nhất (form đăng ký dự tòng không có ô "Chọn lớp" như
           giáo lý) — dùng key riêng để không lẫn với cụm "Chưa chọn lớp mong muốn" của giáo lý. */
        var k = isDT ? '__dutong__' : ('gl:' + clusterKeyLabel((row.class_level||'').trim()));
        if(!META[k]) META[k] = isDT ? { icon:'🕊️', label:'Dự Tòng — Chờ Xếp Lớp', fixed:true } : { icon:'📚', label: clusterKeyLabel((row.class_level||'').trim()), fixed: !(row.class_level||'').trim() };
        (DATA[k] = DATA[k] || []).push(row);
      });
      host.removeAttribute('aria-busy');
      dkglRender();
    }catch(ex){
      if(my !== LOAD_SEQ) return;
      dkError(host, 'Lỗi tải danh sách (bảng pastoral_registrations): '+esc((ex&&ex.message)||ex));
    }
  }
  window.dkglLoad = dkglLoad;

  /* [7.4a] Mỗi cụm là một thẻ .sf-card--flush (tiêu đề + sĩ số + nút In), bảng .sf-table--striped trong .sf-table-wrap, nút .sf-btn--sm.
     Giữ nguyên: #dkglClusters, onclick dkglViewDetail / dkglOpenAssign / dkglDelete / dkglPrintCluster, data-no-i18n trên dữ liệu người nhập, mọi câu chữ cũ. */
  function dkglRender(){
    var host = D.getElementById('dkglClusters'); if(!host) return;
    var keys = Object.keys(DATA).sort(function(a,b){
      if(a==='__dutong__') return -1;
      if(b==='__dutong__') return 1;
      return META[a].label.localeCompare(META[b].label,'vi');
    });
    if(!keys.length){ host.innerHTML = dkState('empty','📋','Chưa có đăng ký học giáo lý / dự tòng nào đã được duyệt.'); return; }
    var canAct = dkglFull();
    function cell(v){ v = String(v==null?'':v).trim(); return v ? esc(v) : '<span class="dk-cl__none" aria-hidden="true">—</span>'; }
    host.innerHTML = keys.map(function(k, ci){
      var rows = DATA[k];
      var meta = META[k];
      var body = rows.map(function(row){
        return '<tr>'
          + '<td data-no-i18n class="dk-cl__name">'+esc(row.full_name||'')+'</td>'
          + '<td data-no-i18n class="dk-cl__phone">'+cell(row.phone)+'</td>'
          + '<td data-no-i18n>'+cell(row.zone)+'</td>'
          + '<td data-no-i18n class="dk-cl__date">'+esc(vnDate(row.created_at))+'</td>'
          + '<td class="sf-actions"><div class="dk-cl__acts">'
          +   '<button type="button" onclick="dkglViewDetail(\''+esc(row.id)+'\')" class="sf-btn sf-btn--secondary sf-btn--sm">👁 Xem chi tiết</button>'
          +   (canAct ? '<button type="button" onclick="dkglOpenAssign(\''+esc(row.id)+'\')" class="sf-btn sf-btn--primary sf-btn--sm">➡ Chuyển vào lớp</button>' : '')
          +   (canAct ? '<button type="button" onclick="dkglDelete(\''+esc(row.id)+'\')" class="sf-btn sf-btn--danger-soft sf-btn--sm">🗑 Xoá</button>' : '')
          + '</div></td></tr>';
      }).join('');
      return '<section class="sf-card sf-card--flush dk-cl" data-dk-cluster aria-labelledby="dkClT'+ci+'">'
        + '<div class="sf-card__header">'
        +   '<h3 id="dkClT'+ci+'" class="sf-card__title dk-cl__title">'+meta.icon+' '+(meta.fixed ? esc(meta.label) : '<span data-no-i18n>'+esc(meta.label)+'</span>')+' <span class="dk-cl__count">('+rows.length+' người)</span></h3>'
        +   (canAct ? '<div class="sf-card__actions"><button type="button" onclick="dkglPrintCluster(\''+esc(k)+'\')" class="sf-btn sf-btn--secondary sf-btn--sm">🖨️ In danh sách</button></div>' : '')
        + '</div>'
        + '<div class="sf-table-wrap dk-cl__wrap"><table class="sf-table sf-table--striped sf-table--compact sf-table--sticky">'
        +   '<thead><tr><th>Họ Tên</th><th>SĐT</th><th>Giáo Khu</th><th>Ngày Gửi</th><th class="sf-actions">Thao Tác</th></tr></thead>'
        +   '<tbody>'+body+'</tbody></table></div></section>';
    }).join('');
    ic();
  }

  function rowById(id){
    for(var k in DATA){ var f = DATA[k].filter(function(r){ return String(r.id)===String(id); })[0]; if(f) return f; }
    return null;
  }

  /* ---------- Hộp thoại (7.4b) ----------
     [7.4b] Hộp Chi Tiết và Chuyển Vào Lớp dùng hộp thoại chung SfidesModal (6.1): khóa cuộn nền, giữ Tab trong hộp, Esc đóng, trả tiêu điểm về nút đã mở.
     Hộp vẫn mang id #dkglModal (dựng lúc mở, gỡ lúc đóng); window.dkglCloseModal giữ nguyên tên. Nhập Đơn nằm ở dang-ky-nhap.js (#dkNhap). */
  function dkHead(id, titleHtml){
    return '<header class="sf-modal__header"><h2 id="'+id+'" class="sf-modal__title">'+titleHtml+'</h2>'
      + '<button type="button" data-dk-close onclick="dkglCloseModal()" class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>';
  }
  function dkBox(titleId){
    var box = D.createElement('div');
    box.id = 'dkglModal'; box.className = 'sf-modal__box sf-modal--md';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby',titleId);
    return box;
  }
  function dkglOpenModal(box, focus){
    dkglCloseModal();
    var h = window.SfidesModal.open(box, { focus: focus, onClose: function(){ box._closed = true; } });
    box._h = h;
    box.querySelectorAll('[data-dk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    ic();
    return h;
  }
  window.dkglCloseModal = function(){ var m = D.getElementById('dkglModal'); if(!m) return; if(m._h) m._h.close('api'); else m.remove(); };

  /* ---------- Xem chi tiết ---------- */
  window.dkglViewDetail = function(id){
    var row = rowById(id); if(!row) return;
    var box = dkBox('dkDtTitle');
    box.innerHTML = dkHead('dkDtTitle','Chi Tiết Đăng Ký Học Giáo Lý')
      + '<div class="sf-modal__body"><dl class="dk-dl">'
      +   '<dt>Họ tên</dt><dd data-no-i18n>'+esc(row.full_name||'—')+'</dd>'
      +   '<dt>Số điện thoại</dt><dd data-no-i18n>'+esc(row.phone||'—')+'</dd>'
      +   '<dt>Giáo khu</dt><dd data-no-i18n>'+esc(row.zone||'—')+'</dd>'
      +   '<dt>Lớp mong muốn</dt><dd data-no-i18n>'+esc(row.class_level||'—')+'</dd>'
      +   (row.birth_date ? '<dt>Ngày sinh</dt><dd data-no-i18n>'+esc(vnDate(row.birth_date))+'</dd>' : '')
      +   (row.note ? '<dt>Ghi chú</dt><dd data-no-i18n>'+esc(row.note)+'</dd>' : '')
      +   '<dt>Mã tra cứu</dt><dd data-no-i18n>'+esc(row.lookup_code||'—')+'</dd>'
      +   '<dt>Ngày gửi</dt><dd data-no-i18n>'+esc(fmtDT(row.created_at))+'</dd>'
      + '</dl></div>'
      + '<footer class="sf-modal__footer"><button type="button" data-dk-close onclick="dkglCloseModal()" class="sf-btn sf-btn--primary">Đóng</button></footer>';
    dkglOpenModal(box, '.sf-modal__footer .sf-btn');
  };

  /* ---------- Chuyển vào lớp ---------- */
  var ASSIGN_SEQ = 0, ASSIGNING = false;
  window.dkglOpenAssign = async function(id){
    if(!dkglFull()){ T('Bạn không có quyền chuyển lớp.','warning'); return; }
    var row = rowById(id); if(!row) return;
    var c = sb(); if(!c){ T('Chưa kết nối CSDL.','warning'); return; }
    var my = ++ASSIGN_SEQ, r;
    try{ r = await c.from('giao_ly_lop').select('id,ten_lop,nien_khoa,nam_hoc').order('thu_tu',{ascending:true}).order('ten_lop',{ascending:true}); }
    catch(ex){ r = { error: ex }; }
    if(my !== ASSIGN_SEQ) return;
    if(r.error){ T('Không tải được danh sách lớp: '+(r.error.message||r.error),'warning'); return; }
    LOP_CACHE = r.data||[];
    if(!LOP_CACHE.length){ T('Chưa có lớp giáo lý nào trong "Lớp Giáo Lý & Khảo Thí" để chuyển vào.','warning'); return; }
    var opts = LOP_CACHE.map(function(l){
      return '<li><button type="button" onclick="dkglConfirmAssign(\''+esc(id)+'\',\''+esc(l.id)+'\')" class="dk-as__opt">'
        + (l.ten_lop ? '<span class="dk-as__name" data-no-i18n>'+esc(l.ten_lop)+'</span>' : '<span class="dk-as__name">(Không tên)</span>')
        + (l.nien_khoa||l.nam_hoc ? ' <span class="dk-as__year">— Năm học <span data-no-i18n>'+esc(l.nien_khoa||l.nam_hoc)+'</span></span>' : '')
        + '</button></li>';
    }).join('');
    var box = dkBox('dkAsTitle');
    box.innerHTML = dkHead('dkAsTitle','Chuyển "'+esc(row.full_name||'')+'" Vào Lớp')
      + '<div class="sf-modal__body"><p class="dk-as__hint" id="dkAsHint">Chọn lớp để xếp học viên này vào.</p>'
      +   '<ul class="dk-as__list" aria-describedby="dkAsHint">'+opts+'</ul></div>'
      + '<footer class="sf-modal__footer dk-foot"><p class="sf-field__error dk-foot__err" id="dkAsErr" role="alert" hidden></p>'
      +   '<button type="button" data-dk-close class="sf-btn sf-btn--secondary">Huỷ</button></footer>';
    dkglOpenModal(box, '.dk-as__opt');
  };

  /* [7.4b] Bấm hai lần nhanh chỉ xếp lớp một lần (ASSIGNING + khóa các nút lớp); lỗi hiện ngay trong hộp, hộp còn để chọn lại;
     chỉ đóng hộp khi đã ghi xong. Lỗi bất ngờ (mất mạng…) được bắt thay vì để im lặng. */
  window.dkglConfirmAssign = async function(regId, lopId){
    if(ASSIGNING) return;
    var row = rowById(regId); if(!row) return;
    var lop = LOP_CACHE.filter(function(l){ return String(l.id)===String(lopId); })[0]; if(!lop) return;
    var c = sb(); if(!c){ T('Chưa kết nối CSDL.','warning'); return; }
    var box = D.getElementById('dkglModal'); if(box && !box.querySelector('.dk-as__opt')) box = null;
    function busy(on){
      if(!box) return;
      if(on) box.setAttribute('aria-busy','true'); else box.removeAttribute('aria-busy');
      box.querySelectorAll('.dk-as__opt').forEach(function(b){ b.disabled = !!on; });
    }
    function fail(m){
      var er = D.getElementById('dkAsErr');
      if(box && !box._closed && er){ er.textContent = m; er.hidden = false; } else T(m,'error');
    }
    ASSIGNING = true; busy(true);
    var er0 = D.getElementById('dkAsErr'); if(er0 && box){ er0.textContent = ''; er0.hidden = true; }
    var stu = {
      lop_id: lop.id, ho_ten: row.full_name||'', ten_thanh: row.saint_name||null,
      ngay_sinh: row.birth_date||null, giao_khu: row.zone||null,
      ghi_chu: 'Chuyển từ Đăng Ký Học Giáo Lý — mã tra cứu '+(row.lookup_code||row.id)
    };
    var ins;
    try{ ins = await c.from('giao_ly_hoc_vien').insert(stu); }catch(ex){ ins = { error: ex }; }
    if(ins.error){ ASSIGNING = false; busy(false); fail('Xếp lớp thất bại (bảng giao_ly_hoc_vien): '+(ins.error.message||ins.error)); return; }
    var upd;
    try{ upd = await c.from('pastoral_registrations').update({ status:'assigned', class_name: lop.ten_lop||null }).eq('id', regId).eq('status','approved'); }
    catch(ex){ upd = { error: ex }; }
    ASSIGNING = false;
    dkglCloseModal();
    if(upd.error){ T('Đã thêm học viên nhưng cập nhật đơn đăng ký thất bại: '+(upd.error.message||upd.error),'warning'); }
    else T('Đã chuyển "'+(row.full_name||'')+'" vào lớp '+(lop.ten_lop||'')+'.','success');
    dkglLoad();
    var hostEl = D.getElementById('dkglClusters'); if(hostEl){ hostEl.setAttribute('tabindex','-1'); hostEl.focus(); }
    try{ if(typeof window.loadGiaoLyTabs==='function') window.loadGiaoLyTabs(true); }catch(_){ }
  };

  /* ---------- Xoá (dùng chung cơ chế mật khẩu admin cho thao tác phá hoại) ---------- */
  window.dkglDelete = function(id){
    if(!dkglFull()){ T('Bạn không có quyền xoá.','warning'); return; }
    var row = rowById(id); if(!row) return;
    var run = async function(){
      var c = sb(); if(!c) throw new Error('Chưa kết nối CSDL.');
      var d = await c.from('pastoral_registrations').delete().eq('id', id);
      if(d.error) throw new Error(d.error.message);
    };
    if(typeof window.startGenericDelete==='function'){
      window.startGenericDelete({
        label: 'đăng ký học giáo lý của "'+(row.full_name||'')+'"',
        perform: run,
        onDone: function(){ T('Đã xoá đăng ký.','success'); dkglLoad(); }
      });
      return;
    }
    if(typeof window.showRedAlert==='function'){
      window.showRedAlert('Xoá <b>VĨNH VIỄN</b> đăng ký học giáo lý của "'+esc(row.full_name||'')+'"?', async function(){
        try{ await run(); T('Đã xoá đăng ký.','success'); dkglLoad(); }catch(ex){ T('Xoá thất bại: '+(ex.message||ex),'error'); }
      });
    }
  };

  /* ---------- In danh sách 1 cụm ---------- */
  window.dkglPrintCluster = function(key){
    if(!dkglFull()){ T('Bạn không có quyền in.','warning'); return; }
    var rows = DATA[key]||[];
    if(!rows.length){ T('Cụm này chưa có dữ liệu.','warning'); return; }
    if(typeof window.openPrintView!=='function'){ T('Không tìm thấy khung in dùng chung.','error'); return; }
    var body = rows.map(function(r,i){
      return '<tr><td>'+(i+1)+'</td><td>'+esc(r.full_name||'')+'</td><td>'+esc(r.phone||'')+'</td><td>'+esc(r.zone||'')+'</td><td>'+esc(vnDate(r.created_at))+'</td></tr>';
    }).join('');
    var bodyHtml = '<table class="w-full border-collapse"><thead><tr><th>STT</th><th>Họ Tên</th><th>SĐT</th><th>Giáo Khu</th><th>Ngày Gửi</th></tr></thead><tbody>'+body+'</tbody></table>';
    var todayVN = (typeof window.gxTodayVN==='function') ? window.gxTodayVN() : new Date().toLocaleDateString('vi-VN');
    var lbl = (META[key]&&META[key].label) ? META[key].label : key;
    window.openPrintView({ title: 'DANH SÁCH ĐĂNG KÝ HỌC GIÁO LÝ — '+lbl.toUpperCase(), subtitle: 'Ngày in: '+todayVN, bodyHtml: bodyHtml });
  };

  /* ---------- Chuyển đổi tab con trong khu vực Giáo Lý ---------- */
  function paintTopTabs(active){
    D.querySelectorAll('#glTopTabs .gl-top-tab').forEach(function(b){
      var on = b.getAttribute('data-gl-section')===active;
      b.className = 'gl-top-tab flex items-center gap-2 rounded-md px-4 py-2 text-[13px] font-semibold '+(on?'bg-parish-blue text-white':'text-muted-foreground hover:bg-foreground/5');
    });
  }
  D.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-gl-section]') : null;
    if(!b) return;
    var s = b.getAttribute('data-gl-section');
    paintTopTabs(s);
    /* [🆕 SỰ KIỆN & NGOẠI KHÓA] sửa lại thành so sánh đúng TỪNG giá trị s (trước đây chỉ so
       sánh nhị phân với 'dangky' — thêm tab thứ 3 sẽ khiến "lop" hiện sai khi chọn "sukien"). */
    var lopEl = D.getElementById('glLopSection'), dkEl = D.getElementById('dkglSection'), skEl = D.getElementById('glSukienSection');
    if(lopEl) lopEl.classList.toggle('hidden', s!=='lop');
    if(skEl) skEl.classList.toggle('hidden', s!=='sukien');
    if(dkEl) dkEl.classList.toggle('hidden', s!=='dangky');
    if(s==='dangky') dkglLoad();
    if(s==='sukien' && typeof window.gxSuKienEnter==='function') window.gxSuKienEnter(skEl);
    ic();
  });

  /* ---------- Ẩn tuyệt đối tab con nếu không đúng vai trò được xem ---------- */
  function applyDkglVisibility(){
    var btn = D.querySelector('#glTopTabs [data-gl-section="dangky"]');
    if(btn) btn.classList.toggle('hidden', !dkglVisible());
    var dkEl = D.getElementById('dkglSection');
    if(dkEl && !dkglVisible()) dkEl.classList.add('hidden');
  }
  setInterval(applyDkglVisibility, 1500);
  D.addEventListener('DOMContentLoaded', function(){ setTimeout(applyDkglVisibility, 700); });
  setTimeout(applyDkglVisibility, 1500);

  console.log('[BƯỚC 5 + VÁ #5] Đã nạp tab "Đăng Ký Học Giáo Lý" — nguồn: pastoral_registrations (type IN giao_ly,du_tong; status=approved), giáo lý nhóm theo class_level, dự tòng gộp 1 cụm riêng.');
})();
