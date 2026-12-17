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
      '<div class="hidden flex-wrap items-center gap-2 md:flex">'+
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
      bindHeadButtons(); ic(); return;
    }
    if(!rows || !rows.length){
      window.__glLop = null;
      bar.innerHTML = head + '<p class="text-[13px] text-muted-foreground">Chưa có lớp giáo lý nào.</p>';
      bindHeadButtons(); ic(); window.renderGiaoLy(); return;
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

    bar.innerHTML = head + '<div class="flex gap-2 overflow-x-auto pb-1">'+tabs+'</div>'+
      '<p class="mt-2 text-[18px] text-muted-foreground">Lớp đang chọn: <span class="font-semibold text-foreground">'+esc(cur.ten_lop||'')+'</span>'+
      ((cur.nien_khoa||cur.nam_hoc)? ' — Năm học '+esc(cur.nien_khoa||cur.nam_hoc):'')+(cur.nganh? ' — '+esc(cur.nganh):'')+'</p>';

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
  }

  function bindHeadButtons(){
    try{ if(typeof window.__glInjectEditBtn === 'function') window.__glInjectEditBtn(); }catch(_){ }
    var b1 = document.getElementById('glBtnCreateClass'); if(b1) b1.onclick = openCreateClass;
    var b2 = document.getElementById('glBtnDeleteClass'); if(b2) b2.onclick = openDeleteClass;
    var b3 = document.getElementById('glBtnAssignGLV');   if(b3) b3.onclick = openAssignGLV;
    var b4 = document.getElementById('glBtnActionsFab');  if(b4) b4.onclick = gxOpenGiaoLyActionSheet;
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
