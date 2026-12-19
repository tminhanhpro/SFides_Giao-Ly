(function(){
  'use strict';
  var SS_KEY = 'gx_gl_active_lop';

  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function isGLV(){ try{ return !!(window.isGLV && window.isGLV()); }catch(_){ return false; } }
  function cu(){ return window.currentUser || null; }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }

  /* ---------- Hàm tổng: render 5 card còn lại (an toàn nếu các bước sau chưa có) ---------- */
  if(typeof window.renderGiaoLy !== 'function'){
    window.renderGiaoLy = function(){
      var lop = window.__glLop || null;
      var ids = ['glLessonCard','glStudentCard','glAttendanceArea','glGradeCard','glExamCard'];
      var names = ['Bài Học','Học Viên','Điểm Danh','Bảng Điểm','Khảo Thí'];
      ids.forEach(function(id, i){
        var el = document.getElementById(id); if(!el) return;
        var fn = window['renderGL_'+id];
        if(typeof fn === 'function'){ try{ fn(lop); return; }catch(e){ console.error(e); } }
        el.innerHTML = '<h3 class="text-[14px] font-bold text-parish-blue">'+names[i]+'</h3>'+
          '<p class="mt-1 text-[12px] text-muted-foreground">'+(lop ? ('Lớp đang chọn: '+esc(lop.ten_lop||'')) : 'Chưa chọn lớp.')+'</p>';
      });
      ic();
    };
  }

  /* ================= A. TẢI DANH SÁCH LỚP (lọc ở QUERY) ================= */
  async function fetchLopList(){
    var s = sb(); if(!s) return { rows: [], error: new Error('Chưa cấu hình kết nối dữ liệu.') };
    var u = cu();
    try{
      if(isBGL()){
        var r1 = await s.from('giao_ly_lop').select('*').order('thu_tu', { ascending:true }).order('ten_lop', { ascending:true });
        return { rows: r1.data||[], error: r1.error };
      }
      if(isGLV() && u && u.id){
        var r2 = await s.from('giao_ly_lop')
          .select('*, giao_ly_phan_cong!inner(user_id)')
          .eq('giao_ly_phan_cong.user_id', u.id)
          .order('thu_tu', { ascending:true }).order('ten_lop', { ascending:true });
        return { rows: r2.data||[], error: r2.error };
      }
      if(u && u.household_id){
        var r3 = await s.from('giao_ly_hoc_vien').select('lop_id').eq('household_id', u.household_id);
        if(r3.error) return { rows: [], error: r3.error };
        var ids = Array.from(new Set((r3.data||[]).map(function(x){ return x.lop_id; }).filter(Boolean)));
        if(!ids.length) return { rows: [], error: null };
        var r4 = await s.from('giao_ly_lop').select('*').in('id', ids)
          .order('thu_tu', { ascending:true }).order('ten_lop', { ascending:true });
        return { rows: r4.data||[], error: r4.error };
      }
      return { rows: [], error: null };
    }catch(ex){ return { rows: [], error: ex }; }
  }

  /* ================= B. THANH TAB ================= */
  function renderTabs(rows, err){
    var bar = document.getElementById('glTabsBar'); if(!bar) return;
    var bgl = isBGL();
    var act = bgl || isGLV(); /* B8: GLV thấy 3 nút thao tác trên lớp mình phụ trách */
    /* [VÁ #16 — B3] #glTabsBar bị VẼ LẠI TOÀN BỘ (innerHTML=...) mỗi lần đổi lớp/tải danh sách —
       nút "+" mobile PHẢI nằm ngay trong chuỗi head này (không injectBtn() riêng như glBtnEditClass
       phía dưới), nếu không sẽ biến mất mỗi lần renderTabs() chạy lại. Bọc 3 nút gốc trong
       "hidden md:flex" (glBtnEditClass vẫn được injectBtn() chèn ĐÚNG VÀO wrapper này vì nó chèn
       'afterend' ngay sau glBtnCreateClass — cùng cha, không cần sửa injectBtn()). */
    var head = '<div class="mb-3 flex flex-wrap items-center justify-between gap-2">'+
      '<h3 class="flex items-center gap-2 text-[14px] font-bold text-parish-blue"><i data-lucide="layers" class="h-4 w-4"></i>Danh Sách Lớp Giáo Lý</h3>'+
      /* [5.4] Menu "Thao tác" (từ md trở lên). 4 nút cũ (Tạo/Phân công/Sửa/Xóa lớp) vẫn được vẽ — giữ id và bộ xử lý — nhưng nằm trong vùng ẩn #glLegacyActions;
         mục menu gọi .click() lên đúng nút cũ. glBtnEditClass vẫn do injectBtn() chèn vào vùng này (afterend glBtnCreateClass). */
      ((bgl||act) ? '<div class="sf-actmenu">'+
        '<button type="button" id="glActionsMenuBtn" class="sf-btn sf-btn--secondary" aria-haspopup="menu" aria-expanded="false" aria-controls="glActionsMenu">Thao tác <i data-lucide="chevron-down" class="h-4 w-4"></i></button>'+
        '<div id="glActionsMenu" class="sf-menu" role="menu" aria-label="Thao tác" hidden></div>'+
      '</div>' : '')+
      '<div id="glLegacyActions" class="hidden" hidden>'+
        (bgl ? '<button type="button" id="glBtnCreateClass" class="bg-parish-green hover:opacity-90 text-white text-[12px] font-semibold px-3 py-2 rounded-md">+ Tạo Lớp Mới</button>' : '')+
        (act ? '<button type="button" id="glBtnAssignGLV" class="h-9 rounded-md border border-slate-800 dark:border-white px-3 text-[13px] font-semibold text-foreground">👥 Phân Công GLV</button>' : '')+
        (act ? '<button type="button" id="glBtnDeleteClass" class="h-9 rounded-md border border-slate-800 dark:border-white px-3 text-[13px] font-semibold text-parish-danger">🗑️ Xóa Lớp</button>' : '')+
      '</div>'+
      /* Không cần class "hidden" ở đây — sự hiện diện của chính nút này trong chuỗi head đã do
         (bgl||act) quyết định rồi, khác với 2 nút Thông Báo/Hội Đoàn (dùng poller riêng vì nút
         gốc tương ứng ẩn/hiện bằng cách toggle class 'hidden' ở NHIỀU nơi khác, không phải build
         string 1 lần như ở đây). */
      ((bgl||act) ? '<button type="button" id="glBtnActionsFab" class="inline-flex h-10 w-10 items-center justify-center rounded-md border border-parish-border bg-parish-surface text-foreground hover:bg-foreground/5 md:hidden"><i data-lucide="plus" class="h-5 w-5"></i></button>' : '')+
      '</div>';

    if(err){
      bar.innerHTML = head + '<p class="text-[13px] text-parish-danger">Lỗi tải danh sách lớp: '+esc(err.message||err)+'</p>';
      bindHeadButtons(); ic(); stHide(); return;
    }
    if(!rows || !rows.length){
      window.__glLop = null;
      bar.innerHTML = head + '<p class="text-[13px] text-muted-foreground">Chưa có lớp giáo lý nào.</p>';
      bindHeadButtons(); ic(); stHide(); window.renderGiaoLy(); return;
    }

    var saved = null; try{ saved = sessionStorage.getItem(SS_KEY); }catch(_){ }
    var cur = window.__glLop && rows.find(function(r){ return String(r.id)===String(window.__glLop.id); });
    if(!cur && saved) cur = rows.find(function(r){ return String(r.id)===String(saved); });
    if(!cur) cur = rows[0];
    window.__glLop = cur;
    try{ sessionStorage.setItem(SS_KEY, String(cur.id)); }catch(_){ }

    var tabs = rows.map(function(r){
      var on = String(r.id)===String(cur.id);
      var cls = on
        ? 'bg-parish-blue text-white shadow-sm rounded-md px-4 py-2 text-[18px] font-semibold whitespace-nowrap'
        : 'bg-parish-surface text-muted-foreground border border-parish-border rounded-md px-4 py-2 text-[18px] hover:bg-muted whitespace-nowrap';
      return '<button type="button" class="'+cls+'" data-gl-tab="'+esc(r.id)+'">'+esc(r.ten_lop||'(Không tên)')+'</button>';
    }).join('');

    /* [5.1] Chọn lớp bằng ô thả xuống. 4.8.6 → 5.1: các nút [data-gl-tab] cũ vẫn được vẽ (giữ id/data-*, bộ xử lý onclick bên dưới) nhưng ẩn;
       ô chọn mới gọi .click() lên đúng nút cũ nên mọi logic đổi lớp giữ nguyên. Tên lớp là dữ liệu → data-no-i18n (tên nào trùng từ điển sẽ không bị dịch). */
    var opts = rows.map(function(r){
      var nm = r.ten_lop, on = String(r.id)===String(cur.id);
      return '<option value="'+esc(r.id)+'"'+(on?' selected':'')+(nm?' data-no-i18n':'')+'>'+esc(nm||'(Không tên)')+'</option>';
    }).join('');
    bar.innerHTML = head +
      '<div class="flex flex-wrap items-end gap-3">'+
        '<div class="sf-field" style="min-width:240px;max-width:420px;flex:1 1 240px">'+
          '<label class="sf-label" for="glClassSelect">Lớp Giáo Lý</label>'+
          '<select id="glClassSelect" class="sf-select">'+opts+'</select>'+
        '</div>'+
      '</div>'+
      '<div id="glTabsLegacy" class="hidden" hidden data-no-i18n>'+tabs+'</div>'+
      '<p class="mt-2 text-[18px] text-muted-foreground">Lớp đang chọn: <span class="font-semibold text-foreground" data-no-i18n>'+esc(cur.ten_lop||'')+'</span>'+
      ((cur.nien_khoa||cur.nam_hoc)? ' — Năm học '+esc(cur.nien_khoa||cur.nam_hoc):'')+(cur.nganh? ' — '+esc(cur.nganh):'')+'</p>';

    var sel = document.getElementById('glClassSelect');
    if(sel) sel.onchange = function(){
      var btn = bar.querySelector('[data-gl-tab="'+String(sel.value).replace(/"/g,'\\"')+'"]');
      if(btn) btn.click();
    };

    bar.querySelectorAll('[data-gl-tab]').forEach(function(b){
      b.onclick = function(){
        var id = b.getAttribute('data-gl-tab');
        var lop = (window.__glRows||[]).find(function(r){ return String(r.id)===String(id); });
        if(!lop) return;
        window.__glLop = lop;
        try{ sessionStorage.setItem(SS_KEY, String(id)); }catch(_){ }
        renderTabs(window.__glRows, null);
        window.renderGiaoLy();
      };
    });
    bindHeadButtons(); ic();
    window.renderGiaoLy();
    window.glStatsRefresh();
  }

  function bindHeadButtons(){
    try{ if(typeof window.__glInjectEditBtn === 'function') window.__glInjectEditBtn(); }catch(_){ }
    var b1 = document.getElementById('glBtnCreateClass'); if(b1) b1.onclick = openCreateClass;
    var b2 = document.getElementById('glBtnDeleteClass'); if(b2) b2.onclick = openDeleteClass;
    var b3 = document.getElementById('glBtnAssignGLV');   if(b3) b3.onclick = openAssignGLV;
    var b4 = document.getElementById('glBtnActionsFab');  if(b4) b4.onclick = gxOpenGiaoLyActionSheet;
    bindActionsMenu();
  }

  /* ================= [5.4] MENU "THAO TÁC" =================
     Mục menu được dựng lúc mở (để lấy cả nút Sửa Lớp do injectBtn() chèn sau, và chữ đã dịch) rồi gọi .click() lên nút cũ trong #glLegacyActions. */
  var ACT_ITEMS = [['glBtnCreateClass','plus'], ['glBtnAssignGLV','users'], ['glBtnEditClass','pencil'], ['glBtnDeleteClass','trash-2']];
  var _actDoc = false;
  function actClose(back){
    var m = document.getElementById('glActionsMenu'), b = document.getElementById('glActionsMenuBtn');
    if(!m || m.hidden) return; m.hidden = true; if(b){ b.setAttribute('aria-expanded','false'); if(back) b.focus(); }
  }
  function actOpen(focusFirst){
    var m = document.getElementById('glActionsMenu'), b = document.getElementById('glActionsMenuBtn'); if(!m || !b) return;
    m.innerHTML = '';
    ACT_ITEMS.forEach(function(row){
      var old = document.getElementById(row[0]); if(!old) return;
      var label = (old.textContent||'').replace(/\s+/g,' ').replace(/^[^\p{L}\p{N}]+/u,'').trim();
      var it = document.createElement('button'); it.type = 'button'; it.setAttribute('role','menuitem'); it.setAttribute('data-gl-act', row[0]);
      it.className = 'sf-menu__item' + (row[0]==='glBtnDeleteClass' ? ' sf-menu__item--danger' : '');
      var i = document.createElement('i'); i.setAttribute('data-lucide', row[1]); it.appendChild(i);
      var sp = document.createElement('span'); sp.textContent = label; it.appendChild(sp);
      it.onclick = function(){ actClose(); old.click(); };
      m.appendChild(it);
    });
    if(!m.children.length) return;
    m.hidden = false; b.setAttribute('aria-expanded','true'); ic();
    if(focusFirst){ var f = m.querySelector('.sf-menu__item'); if(f) f.focus(); }
  }
  function bindActionsMenu(){
    var b = document.getElementById('glActionsMenuBtn'), m = document.getElementById('glActionsMenu'); if(!b || !m) return;
    b.onclick = function(){ if(m.hidden) actOpen(false); else actClose(); };
    b.onkeydown = function(e){ if(e.key==='ArrowDown'){ actOpen(true); e.preventDefault(); } };
    m.onkeydown = function(e){
      var list = Array.prototype.slice.call(m.querySelectorAll('.sf-menu__item')), i = list.indexOf(document.activeElement);
      if(e.key==='Escape'){ actClose(true); e.preventDefault(); }
      else if(e.key==='ArrowDown'){ list[(i+1) % list.length].focus(); e.preventDefault(); }
      else if(e.key==='ArrowUp'){ list[(i<=0 ? list.length : i) - 1].focus(); e.preventDefault(); }
      else if(e.key==='Home'){ list[0].focus(); e.preventDefault(); }
      else if(e.key==='End'){ list[list.length-1].focus(); e.preventDefault(); }
      else if(e.key==='Tab'){ actClose(); }
    };
    if(!_actDoc){
      _actDoc = true;
      document.addEventListener('click', function(e){ var w = document.querySelector('#glTabsBar .sf-actmenu'); if(w && !w.contains(e.target)) actClose(); });
    }
  }

  /* [VÁ #16 — B3] Đọc lại 4 nút gốc (kể cả glBtnEditClass do injectBtn() vừa chèn ở trên) theo
     ĐÚNG thứ tự yêu cầu: Tạo lớp mới, Phân công GLV, Sửa lớp, Xoá lớp — không tự suy luận quyền
     lần 2 (R2), chỉ đọc xem nút gốc có tồn tại trong DOM hay không. */
  function gxOpenGiaoLyActionSheet(){
    var order = ['glBtnCreateClass','glBtnAssignGLV','glBtnEditClass','glBtnDeleteClass'];
    var items = order.map(function(id){ return document.getElementById(id); })
      .filter(function(btn){ return !!btn; })
      .map(function(btn){
        var label = (btn.textContent||'').replace(/\s+/g,' ').trim();
        return { label: label, onClick: function(){ btn.click(); } };
      });
    window.gxOpenActionSheet({ title:'Thao tác', items: items });
  }
  window.gxOpenGiaoLyActionSheet = gxOpenGiaoLyActionSheet;

  var _glLoading = false, _glLastLoad = 0;
  async function loadGiaoLyTabs(force){
    var bar = document.getElementById('glTabsBar'); if(!bar) return;
    /* [V39.36] Trưởng khu không được vào khu vực Giáo Lý */
    if(typeof window.gxCanSeeGiaoLy==='function' && !window.gxCanSeeGiaoLy()){
      window.__glRows = []; window.__glLop = null;
      bar.innerHTML = '<p class="text-[13px] text-muted-foreground">Bạn không có quyền truy cập khu vực Giáo Lý.</p>';
      var sec = document.querySelector('section[data-view="giaoly"]'); if(sec) sec.classList.remove('active');
      return;
    }
    var now = Date.now();
    if(_glLoading) return;
    if(!force && (now - _glLastLoad) < 1200) return;
    _glLoading = true; _glLastLoad = now;
    try{ return await _loadGiaoLyTabs(bar); } finally { _glLoading = false; }
  }
  async function _loadGiaoLyTabs(bar){
    if(!(window.__glRows||[]).length) bar.innerHTML = '<p class="text-[13px] text-muted-foreground">Đang tải danh sách lớp...</p>';
    var res = await fetchLopList();
    window.__glRows = res.rows || [];
    renderTabs(window.__glRows, res.error);
  }
  window.loadGiaoLyTabs = loadGiaoLyTabs;

  /* ================= [5.2] 4 Ô THỐNG KÊ — số liệu thật của lớp đang chọn =================
     Chỉ đọc dữ liệu (không ghi). Vùng #glStats nằm NGOÀI #glTabsBar nên không bị vẽ lại khi đổi lớp.
     Chỉ hiện cho Ban Giáo Lý / Giáo Lý Viên (cùng nhóm thấy được Học Viên & Bảng Điểm). */
  var _stSeq = 0, _stTimer = null, _stChan = null, _stChanLop = '', _stBase = null;
  function stHide(){ var el = document.getElementById('glStats'); if(el){ el.classList.add('hidden'); el.innerHTML = ''; } }
  function stTile(id, icon, tone, label, value, hint){
    return '<div class="sf-stat sf-stat--'+tone+'" data-stat="'+id+'">'+
      '<span class="sf-stat__icon" aria-hidden="true"><i data-lucide="'+icon+'" class="h-5 w-5"></i></span>'+
      '<div class="sf-stat__body">'+
        '<p class="sf-stat__label">'+label+'</p>'+
        '<p class="sf-stat__value" data-no-i18n>'+value+'</p>'+
        '<p class="sf-stat__hint">'+hint+'</p>'+
      '</div></div>';
  }
  function stPaint(v){
    var el = document.getElementById('glStats'); if(!el) return;
    var g = window.glClassAvg ? window.glClassAvg() : null;
    var gOk = g && _stBase && String(g.lop_id) === String(_stBase.lop_id);
    var chuyen = '—', chuyenHint = 'Chưa có dữ liệu điểm danh';
    if(v.att && v.att.total){
      chuyen = Math.round(v.att.co * 100 / v.att.total) + '%';
      chuyenHint = 'Qua ' + v.att.days + ' buổi điểm danh';
    }
    var diem = '…', diemHint = 'Đang tải…';
    if(gOk){
      if(g.n){ diem = (Math.round(g.avg * 10) / 10).toFixed(1); diemHint = g.n + '/' + g.total + ' học viên đã có điểm'; }
      else { diem = '—'; diemHint = 'Chưa có điểm'; }
    }
    var bh = v.bh ? String(v.bh.n) : '—';
    var bhHint = (v.bh && v.bh.n) ? (v.bh.last ? 'Gần nhất: ' + stVn(v.bh.last) : 'Chưa ghi ngày học') : 'Chưa có bài học';
    el.innerHTML =
      stTile('sisso', 'users', 'primary', 'Sĩ số', v.sisso == null ? '—' : String(v.sisso), 'Học viên trong lớp') +
      stTile('chuyencan', 'calendar-check', 'success', 'Chuyên cần', chuyen, chuyenHint) +
      stTile('diemtb', 'award', 'warning', 'Điểm TB cả năm', diem, diemHint) +
      stTile('baihoc', 'book-open', 'info', 'Bài học', bh, bhHint);
    el.classList.remove('hidden'); ic();
  }
  function stVn(iso){ var p = String(iso||'').slice(0,10).split('-'); return p.length === 3 ? (p[2]+'/'+p[1]+'/'+p[0]) : String(iso||''); }
  async function stRefresh(){
    var el = document.getElementById('glStats'); if(!el) return;
    var lop = window.__glLop || null;
    if(!lop || !(isBGL() || isGLV())){ stHide(); _stBase = null; return; }
    var my = ++_stSeq, id = String(lop.id);
    _stBase = { lop_id: id };
    var v = { sisso: null, att: null, bh: null };
    if(!el.querySelector('[data-stat]')) stPaint(v);
    var s = sb(); if(!s){ stPaint(v); return; }
    try{
      var r1 = await s.from('giao_ly_hoc_vien').select('id', { count:'exact', head:true }).eq('lop_id', lop.id);
      if(!r1.error) v.sisso = r1.count == null ? (r1.data||[]).length : r1.count;
    }catch(_){ }
    try{
      var r2 = await s.from('giao_ly_diem_danh').select('hoc_vien_id,ngay_diem_danh,co_mat').eq('lop_id', lop.id).limit(5000);
      if(!r2.error){
        var days = {}, co = 0; (r2.data||[]).forEach(function(a){ var d = String(a.ngay_diem_danh||'').slice(0,10); if(d) days[d] = 1; if(a.co_mat) co++; });
        v.att = { total: (r2.data||[]).length, co: co, days: Object.keys(days).length };
      }
    }catch(_){ }
    try{
      var r3 = await s.from('giao_ly_bai_hoc').select('id,ngay_hoc').eq('lop_id', lop.id).limit(2000);
      if(!r3.error){
        var last = ''; (r3.data||[]).forEach(function(b){ var d = String(b.ngay_hoc||'').slice(0,10); if(d && d > last) last = d; });
        v.bh = { n: (r3.data||[]).length, last: last };
      }
    }catch(_){ }
    if(my !== _stSeq || String((window.__glLop||{}).id) !== id) return; /* đã đổi lớp trong lúc tải */
    _stBase = { lop_id: id, v: v };
    stPaint(v);
  }
  function stSoon(){ clearTimeout(_stTimer); _stTimer = setTimeout(stRefresh, 250); }
  function stSubscribe(){
    var s = sb(), lop = window.__glLop || null; if(!s) return;
    var id = lop ? String(lop.id) : '';
    if(_stChanLop === id && _stChan) return;
    if(_stChan){ try{ s.removeChannel(_stChan); }catch(_){ } _stChan = null; }
    _stChanLop = id; if(!id) return;
    try{
      _stChan = s.channel('gl_thong_ke_'+id)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_diem_danh', filter:'lop_id=eq.'+id }, stSoon)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_bai_hoc', filter:'lop_id=eq.'+id }, stSoon)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_hoc_vien', filter:'lop_id=eq.'+id }, stSoon)
        .subscribe();
    }catch(e){ console.warn('[GL-TK] realtime', e); }
  }
  window.glStatsRefresh = function(){ stSubscribe(); return stRefresh(); };
  /* điểm TB do 09-bang-diem.js nạp xong mới có → chỉ vẽ lại phần đã có, không truy vấn lại */
  document.addEventListener('gl:grades-loaded', function(ev){
    var lop = window.__glLop || null; if(!lop || !_stBase || !_stBase.v) return;
    if(ev && ev.detail && String(ev.detail.lop_id) !== String(lop.id)) return;
    stPaint(_stBase.v);
  });
  document.addEventListener('gx:students-changed', stSoon);

  /* ================= [5.3] 6 THẺ CŨ → TAB CON =================
     Chỉ BẬT/TẮT HIỂN THỊ: 6 thẻ giữ nguyên id, nội dung và bộ xử lý. Thẻ không đang chọn được thêm class .sf-subtab-off (display:none);
     KHÔNG dùng class "hidden" vì các module quyền (Học Viên, Bảng Điểm, Khảo Thí…) tự thêm/bỏ "hidden" — nút tab nào có thẻ đang "hidden" (không đủ quyền) thì ẩn theo. */
  var SUBTABS = [
    ['attendance','glAttendanceArea','Điểm Danh','clipboard-check'], ['lesson','glLessonCard','Bài Học','book-open'],
    ['student','glStudentCard','Học Viên','users'], ['grade','glGradeCard','Bảng Điểm','award'],
    ['exam','glExamCard','Khảo Thí','file-text'], ['schedule','glScheduleCard','Lịch Học','calendar']
  ];
  var SS_SUB = 'gx_gl_active_subtab', _subKey = null, _subObs = null;
  function subAvail(row){ var el = document.getElementById(row[1]); return !!el && !el.classList.contains('hidden'); }
  function subSync(){
    var bar = document.getElementById('glSubTabs'); if(!bar) return;
    var avail = SUBTABS.filter(subAvail);
    if(!_subKey){ try{ _subKey = sessionStorage.getItem(SS_SUB); }catch(_){ } }
    if(!avail.some(function(r){ return r[0] === _subKey; })) _subKey = avail.length ? avail[0][0] : null;
    SUBTABS.forEach(function(r){
      var el = document.getElementById(r[1]), btn = bar.querySelector('[data-gl-subtab="'+r[0]+'"]'), on = r[0] === _subKey;
      if(el) el.classList.toggle('sf-subtab-off', !on);
      if(btn){ btn.hidden = !subAvail(r); btn.setAttribute('aria-selected', on ? 'true' : 'false'); btn.tabIndex = on ? 0 : -1; btn.classList.toggle('is-active', on); }
    });
    bar.classList.toggle('hidden', !avail.length);
  }
  window.glOpenSubtab = function(key){
    if(!SUBTABS.some(function(r){ return r[0] === key; })) return false;
    _subKey = key; try{ sessionStorage.setItem(SS_SUB, key); }catch(_){ }
    subSync(); return true;
  };
  function subBuild(){
    var bar = document.getElementById('glSubTabs'); if(!bar || bar.getAttribute('data-built')) return;
    bar.setAttribute('data-built', '1');
    bar.innerHTML = SUBTABS.map(function(r){
      return '<button type="button" role="tab" class="sf-tab" data-gl-subtab="'+r[0]+'" aria-controls="'+r[1]+'" aria-selected="false"><i data-lucide="'+r[3]+'" class="h-4 w-4"></i><span>'+r[2]+'</span></button>';
    }).join('');
    bar.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-gl-subtab]'); if(b) window.glOpenSubtab(b.getAttribute('data-gl-subtab')); });
    bar.addEventListener('keydown', function(e){
      var k = e.key; if(k !== 'ArrowLeft' && k !== 'ArrowRight' && k !== 'Home' && k !== 'End') return;
      var list = SUBTABS.filter(subAvail); if(!list.length) return;
      var i = list.map(function(r){ return r[0]; }).indexOf(_subKey);
      i = k === 'Home' ? 0 : k === 'End' ? list.length-1 : (i + (k === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
      window.glOpenSubtab(list[i][0]);
      var nb = bar.querySelector('[data-gl-subtab="'+list[i][0]+'"]'); if(nb) nb.focus(); e.preventDefault();
    });
    ic();
    if(window.MutationObserver && !_subObs){
      _subObs = new MutationObserver(function(){ subSync(); });
      SUBTABS.forEach(function(r){ var el = document.getElementById(r[1]); if(el) _subObs.observe(el, { attributes:true, attributeFilter:['class'] }); });
    }
    subSync();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', subBuild); else subBuild();

  /* ================= Modal host (tạo mới, không đụng UI cũ) ================= */
  function ensureHost(id, html){
    var el = document.getElementById(id);
    if(!el){ var d=document.createElement('div'); d.innerHTML = html.trim(); el = d.firstElementChild; document.body.appendChild(el); }
    return el;
  }
  function show(id){ var e=document.getElementById(id); if(e){ e.classList.remove('hidden'); e.classList.add('flex'); } ic(); }
  function hide(id){ var e=document.getElementById(id); if(e){ e.classList.add('hidden'); e.classList.remove('flex'); } }
  /* [VÁ #16 — A6, sửa lại] Logic cũ `if(ev && ev.target!==ev.currentTarget) return` làm NGƯỢC lại
     ý muốn — chỉ chặn khi bấm vào CON bên trong (bubble lên), còn bấm ĐÚNG vào nền (target===
     currentTarget) thì lại cho đóng, tức modal Tạo Lớp/Xoá Lớp/Phân Công GLV vẫn đóng được bằng
     bấm nền dù đợt vá A6 (17 vị trí khác) đã dọn sạch pattern `e.target===w` — hàm này thoát vì
     dùng biến `ev.currentTarget` khác tên nên không khớp grep lúc đó. Đổi sang ĐÚNG khuôn
     closeModal(id, ev) của app: hễ có truyền event (chỉ backdrop mới truyền) là chặn tuyệt đối,
     nút ✕/Huỷ vẫn đóng bình thường vì chúng gọi glCloseModal(id) KHÔNG kèm event. */
  window.glCloseModal = function(id, ev){ if(ev) return; hide(id); };

  var INPUT = 'h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[15px] outline-none focus:border-parish-blue';
  var LABEL = 'mb-1 block text-[13px] font-medium';

  /* ================= C. TẠO LỚP MỚI ================= */
  var NGANH = ['Chiên Con','Ấu Nhi','Thiếu Nhi','Nghĩa Sĩ','Hiệp Sĩ','Dự Tòng','Hôn Nhân'];
  function openCreateClass(){
    if(!isBGL()){ T('Bạn không có quyền tạo lớp.','warning'); return; }
    ensureHost('createClassModal',
      '<div id="createClassModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="glCloseModal(\'createClassModal\', event)">'+
      '<form id="createClassForm" class="my-8 w-full max-w-md overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
        '<div class="flex items-center justify-between bg-parish-blue px-5 py-4">'+
          '<h3 class="pr-4 text-[17px] font-bold text-white">Tạo Lớp Giáo Lý Mới</h3>'+
          '<button type="button" onclick="glCloseModal(\'createClassModal\')" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div class="space-y-4 p-5">'+
          '<label class="block"><span class="'+LABEL+'">Tên lớp <span class="text-parish-danger">*</span></span><input id="ccTenLop" class="'+INPUT+'" placeholder="Ví dụ: Thiếu Nhi 1A"></label>'+
          '<label class="block"><span class="'+LABEL+'">Năm học</span><input id="ccNienKhoa" value="2025-2026" class="'+INPUT+'"></label>'+
          '<label class="block"><span class="'+LABEL+'">Khối</span><input id="ccNganh" list="blockOptions" class="'+INPUT+'" placeholder="VD: Thiếu Nhi"></label>'+
          '<div class="grid grid-cols-2 gap-4">'+
            '<label class="block"><span class="'+LABEL+'">Lớp</span><input id="ccKhoi" list="blockOptions" class="'+INPUT+'" placeholder="VD: Lớp 1"></label>'+
            '<label class="block"><span class="'+LABEL+'">Thứ tự</span><input id="ccThuTu" type="number" value="1" class="'+INPUT+'"></label>'+
          '</div>'+
          '<p id="ccError" class="hidden text-[12px] font-medium text-parish-danger"></p>'+
        '</div>'+
        '<div class="flex gap-3 border-t border-parish-border p-5">'+
          '<button type="button" onclick="glCloseModal(\'createClassModal\')" class="h-10 flex-1 rounded-md border border-parish-border text-[14px] font-semibold hover:bg-muted">Hủy</button>'+
          '<button type="submit" id="ccSubmit" class="h-10 flex-1 rounded-md bg-parish-green text-[14px] font-semibold text-white hover:opacity-90">Tạo Lớp</button>'+
        '</div>'+
      '</form></div>');
    var f = document.getElementById('createClassForm');
    f.onsubmit = submitCreateClass;
    document.getElementById('ccError').classList.add('hidden');
    document.getElementById('ccTenLop').value = '';
    show('createClassModal');
    setTimeout(function(){ try{ document.getElementById('ccTenLop').focus(); }catch(_){ } }, 60);
  }

  async function submitCreateClass(ev){
    ev.preventDefault();
    var errEl = document.getElementById('ccError');
    var ten = (document.getElementById('ccTenLop').value||'').trim();
    if(!ten){ errEl.textContent='Vui lòng nhập tên lớp.'; errEl.classList.remove('hidden'); return false; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return false; }
    var btn = document.getElementById('ccSubmit'); btn.disabled = true;
    var payload = {
      ten_lop: ten,
      nien_khoa: (document.getElementById('ccNienKhoa').value||'').trim() || '2025-2026',
      nam_hoc: (document.getElementById('ccNienKhoa').value||'').trim() || '2025-2026',
      nganh: (document.getElementById('ccNganh').value||'').trim() || null,
      khoi: (document.getElementById('ccKhoi').value||'').trim() || null,
      thu_tu: parseInt(document.getElementById('ccThuTu').value||'1', 10) || 1
    };
    var r = await s.from('giao_ly_lop').insert(payload).select().single();
    for(var guard=0; guard<5 && r.error; guard++){
      var m = /Could not find the '([^']+)' column/i.exec(r.error.message||'');
      if(!m || !(m[1] in payload)) break;
      delete payload[m[1]];
      r = await s.from('giao_ly_lop').insert(payload).select().single();
    }
    btn.disabled = false;
    if(r.error){
      errEl.textContent = 'Không tạo được lớp: '+r.error.message; errEl.classList.remove('hidden');
      T('Không tạo được lớp: '+r.error.message, 'error'); return false;
    }
    hide('createClassModal');
    /* B8: ghi nhớ Khối tự nhập vào custom_blocks để lần sau có gợi ý */
    try{ if(typeof window.gxEnsureBlock==='function'){
      window.gxEnsureBlock(payload.nganh); window.gxEnsureBlock(payload.khoi);
    } }catch(_){ }
    T('Đã tạo lớp','success');
    if(r.data && r.data.id){ try{ sessionStorage.setItem(SS_KEY, String(r.data.id)); }catch(_){ } window.__glLop = r.data; }
    await loadGiaoLyTabs();
    return false;
  }

  /* ================= D. XOÁ LỚP (gõ XOA) ================= */
  async function openDeleteClass(){
    if(!isBGL() && !isGLV()){ T('Bạn không có quyền xoá lớp.','warning'); return; }
    var lop = window.__glLop;
    if(!lop){ T('Chưa chọn lớp để xoá.','warning'); return; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    var hv = await s.from('giao_ly_hoc_vien').select('id', { count:'exact', head:true }).eq('lop_id', lop.id);
    var bd = await s.from('giao_ly_diem_danh').select('id', { count:'exact', head:true }).eq('lop_id', lop.id);
    if(hv.error) T('Không đếm được học viên: '+hv.error.message, 'warning');
    if(bd.error) T('Không đếm được buổi điểm danh: '+bd.error.message, 'warning');
    var nHV = hv.count||0, nBD = bd.count||0;

    ensureHost('deleteClassModal',
      '<div id="deleteClassModal" class="modal fixed inset-0 z-50 hidden items-center justify-center bg-black/70 p-4" onclick="glCloseModal(\'deleteClassModal\', event)">'+
      '<div class="w-[440px] max-w-full rounded-xl bg-parish-surface p-5 shadow-2xl border border-parish-danger/30">'+
        '<h3 class="text-[16px] font-bold uppercase text-parish-danger">Cảnh báo xoá lớp giáo lý</h3>'+
        '<p id="dcSummary" class="mt-2 text-[13px] text-muted-foreground"></p>'+
        '<p class="mt-3 text-[13px] font-medium">Gõ chữ <span class="font-bold text-parish-danger">XOA</span> để xác nhận:</p>'+
        '<input id="dcConfirm" class="mt-2 '+INPUT+'" placeholder="XOA">'+
        '<div class="mt-4 flex gap-3">'+
          '<button type="button" onclick="glCloseModal(\'deleteClassModal\')" class="h-10 flex-1 rounded-md border border-parish-border text-[14px] font-semibold hover:bg-muted">Hủy</button>'+
          '<button type="button" id="dcSubmit" disabled class="h-10 flex-1 rounded-md bg-parish-danger text-[14px] font-semibold text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">Xoá vĩnh viễn</button>'+
        '</div>'+
      '</div></div>');

    document.getElementById('dcSummary').innerHTML =
      'Xoá lớp <span class="font-semibold text-foreground">'+esc(lop.ten_lop||'')+'</span> sẽ mất vĩnh viễn: '+
      '<span class="font-semibold text-parish-danger">'+nHV+'</span> học viên và '+
      '<span class="font-semibold text-parish-danger">'+nBD+'</span> buổi điểm danh. Không thể khôi phục!';
    var inp = document.getElementById('dcConfirm'), btn = document.getElementById('dcSubmit');
    inp.value=''; btn.disabled = true;
    inp.oninput = function(){ btn.disabled = (inp.value.trim() !== 'XOA'); };
    btn.onclick = function(){ if(inp.value.trim()!=='XOA') return; doDeleteClass(lop); };
    show('deleteClassModal');
  }

  async function doDeleteClass(lop){
    var s = sb(); if(!s) return;
    /* B8: thao tác phá hoại → luôn yêu cầu mật khẩu admin, kể cả trưởng ban giáo lý */
    hide('deleteClassModal');
    var finish = async function(){
      T('Đã xoá lớp '+(lop.ten_lop||''), 'success');
      window.__glLop = null; try{ sessionStorage.removeItem(SS_KEY); }catch(_){ }
      await loadGiaoLyTabs();
    };
    if(typeof window.startGenericDelete === 'function'){
      window.startGenericDelete({
        label: 'lớp giáo lý "'+(lop.ten_lop||'')+'"',
        perform: async function(){
          var d = await s.from('giao_ly_lop').delete().eq('id', lop.id);
          if(d.error) throw new Error(d.error.message);
        },
        onDone: function(){ finish(); }
      });
      return;
    }
    var r = await s.from('giao_ly_lop').delete().eq('id', lop.id);
    if(r.error){ T('Xoá lớp thất bại: '+r.error.message, 'error'); return; }
    await finish();
  }

  /* ================= E. PHÂN CÔNG GLV ================= */
  async function openAssignGLV(){
    if(!isBGL() && !isGLV()){ T('Bạn không có quyền phân công.','warning'); return; }
    var lop = window.__glLop;
    if(!lop){ T('Chưa chọn lớp để phân công.','warning'); return; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }

    ensureHost('assignGLVModal',
      '<div id="assignGLVModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="glCloseModal(\'assignGLVModal\', event)">'+
      '<div class="my-8 w-full max-w-lg overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
        '<div class="flex items-center justify-between bg-parish-power px-5 py-4">'+
          '<h3 id="agTitle" class="pr-4 text-[17px] font-bold text-white">Phân Công Giáo Lý Viên</h3>'+
          '<button type="button" onclick="glCloseModal(\'assignGLVModal\')" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div id="agBody" class="max-h-[60vh] space-y-2 overflow-y-auto p-5"></div>'+
        '<div class="flex gap-3 border-t border-parish-border p-5">'+
          '<button type="button" onclick="glCloseModal(\'assignGLVModal\')" class="h-10 flex-1 rounded-md border border-parish-border text-[14px] font-semibold hover:bg-muted">Hủy</button>'+
          '<button type="button" id="agSave" class="h-10 flex-1 rounded-md bg-parish-power text-[14px] font-semibold text-white hover:opacity-90">Lưu Phân Công</button>'+
        '</div>'+
      '</div></div>');

    document.getElementById('agTitle').textContent = 'Phân Công GLV — '+(lop.ten_lop||'');
    var body = document.getElementById('agBody');
    body.innerHTML = '<p class="text-[13px] text-muted-foreground">Đang tải danh sách giáo lý viên...</p>';
    show('assignGLVModal');

    var p = await s.rpc('list_personnel');
    if(p.error){ body.innerHTML = '<p class="text-[13px] text-parish-danger">Lỗi tải nhân sự: '+esc(p.error.message)+'</p>'; T('Lỗi tải nhân sự: '+p.error.message,'error'); return; }
    function rolesOf(r){
      var out = [];
      ['roles','role','vai_tro','role_names','role_name'].forEach(function(k){
        var v = r[k]; if(v==null) return;
        if(Array.isArray(v)) out = out.concat(v.map(String));
        else out = out.concat(String(v).split(/[,;|]/));
      });
      return out.map(function(x){ return x.trim().toLowerCase(); }).filter(Boolean);
    }
    var list = (p.data||[]).filter(function(r){
      return rolesOf(r).some(function(x){ return x==='giao_ly_vien' || x==='glv' || x.indexOf('giáo lý viên')>=0 || x.indexOf('giao ly vien')>=0; });
    });
    if(!list.length){
      /* Không có ai gắn vai trò GLV -> cho chọn từ toàn bộ nhân sự để BGL không bị bế tắc */
      list = (p.data||[]).slice();
      if(!list.length){ body.innerHTML = '<p class="p-6 text-center text-[18px] text-muted-foreground">Chưa có dữ liệu.</p>'; return; }
    }

    var cur = await s.from('giao_ly_phan_cong').select('user_id, vai_tro').eq('lop_id', lop.id);
    if(cur.error) T('Không đọc được phân công hiện tại: '+cur.error.message, 'warning');
    var map = {}; (cur.data||[]).forEach(function(x){ map[x.user_id] = x.vai_tro||'chinh'; });

    body.innerHTML = list.map(function(r){
      var uid = r.id || r.user_id;
      var on = Object.prototype.hasOwnProperty.call(map, uid);
      return '<div class="flex items-center gap-3 rounded-md border border-parish-border px-3 py-2">'+
        '<input type="checkbox" data-ag-check="'+esc(uid)+'" '+(on?'checked':'')+' class="h-4 w-4 accent-[#2563eb]">'+
        '<div class="min-w-0 flex-1"><p class="truncate text-[14px] font-medium">'+esc(r.full_name||window.displayUsername(r)||uid)+'</p>'+
        '<p class="truncate text-[12px] text-muted-foreground">'+esc(r.phone||window.displayUsername(r)||'')+'</p></div>'+
        '<select data-ag-role="'+esc(uid)+'" class="h-10 rounded-md border border-parish-border bg-parish-surface px-2 text-[13px] outline-none focus:border-parish-blue">'+
          '<option value="chinh"'+((map[uid]==='chinh')?' selected':'')+'>GLV chính</option>'+
          '<option value="phu"'+((map[uid]==='phu')?' selected':'')+'>GLV phụ</option>'+
        '</select></div>';
    }).join('');

    document.getElementById('agSave').onclick = async function(){
      var btn = this; btn.disabled = true;
      var rows = [];
      body.querySelectorAll('[data-ag-check]').forEach(function(chk){
        if(!chk.checked) return;
        var uid = chk.getAttribute('data-ag-check');
        var sel = body.querySelector('[data-ag-role="'+uid+'"]');
        rows.push({ lop_id: lop.id, user_id: uid, vai_tro: sel ? sel.value : 'chinh' });
      });
      var d = await s.from('giao_ly_phan_cong').delete().eq('lop_id', lop.id);
      if(d.error){ btn.disabled=false; T('Xoá phân công cũ thất bại: '+d.error.message,'error'); return; }
      if(rows.length){
        var i = await s.from('giao_ly_phan_cong').insert(rows);
        if(i.error){ btn.disabled=false; T('Lưu phân công thất bại: '+i.error.message,'error'); return; }
      }
      btn.disabled = false;
      hide('assignGLVModal');
      T('Đã lưu phân công GLV ('+rows.length+' người)','success');
      await loadGiaoLyTabs();
    };
    ic();
  }

  /* ================= Kích hoạt khi mở tab Giáo Lý ================= */
  var loadedOnce = false;
  function maybeLoad(){
    var v = document.querySelector('[data-view="giaoly"]');
    if(!v || !v.classList.contains('active')) return;
    if(!window.currentUser) {
      var bar = document.getElementById('glTabsBar');
      if(bar) bar.innerHTML = '<p class="text-[13px] text-muted-foreground">Vui lòng đăng nhập để xem lớp giáo lý.</p>';
      return;
    }
    loadGiaoLyTabs();
  }
  window.reloadGiaoLy = maybeLoad;

  (function hookNav(){
    var orig = window.goTo;
    if(typeof orig === 'function'){
      window.goTo = function(id){ orig.apply(this, arguments); if(id==='giaoly') setTimeout(maybeLoad, 50); };
    }
    document.addEventListener('click', function(e){
      var nav = e.target && e.target.closest ? e.target.closest('[data-nav],[data-goto],[data-view-link]') : null;
      if(!nav) return;
      var t = nav.getAttribute('data-nav')||nav.getAttribute('data-goto')||nav.getAttribute('data-view-link')||'';
      if(String(t).indexOf('giaoly')<0) return;
      setTimeout(maybeLoad, 300);
    }, true);
  })();

  var lastRole = '';
  setInterval(function(){
    var r = (window.currentUser && (window.currentUser.roles||[]).join(',')) || '';
    if(r !== lastRole){ lastRole = r; maybeLoad(); }
  }, 1500);

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(maybeLoad, 400); });
  else setTimeout(maybeLoad, 400);
})();
