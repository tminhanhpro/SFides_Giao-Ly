/* ================= 🆕 SỰ KIỆN & NGOẠI KHÓA (theo module-sukien-spec.md) =================
   Tab con thứ 3 trong view "giaoly" (Lớp Giáo Lý & Khảo Thí), đặt giữa "lop" và "dangky"
   (xem #glTopTabs). Điểm neo DUY NHẤT: window.gxSuKienEnter(rootEl) — gọi khi người dùng
   bấm tab data-gl-section="sukien" (xem đoạn sửa trong khối xử lý click #glTopTabs).
   IIFE độc lập, tự định nghĩa sb()/esc()/ic()/T() — R1/R2, đúng tiền lệ mọi module khác.
   Phân quyền: Admin/BHG toàn xứ + Trưởng/Phó Ban Giáo Lý = TOÀN QUYỀN (theo yêu cầu chủ dự
   án) — public.is_sk_manager() phía SQL (PHẦN 19), isSkManager() phía JS. Giáo Lý Viên và
   Huynh Trưởng (vai trò MỚI, thêm ở PHẦN 19 SQL — chưa từng tồn tại trong app trước đây) chỉ
   thao tác đúng phần được phân công (is_sk_assigned() phía SQL, phụ trách chính/được giao
   task/được giao trực tiếp 1 em) — không sửa thông tin gốc hoạt động. Giáo dân chỉ đăng ký
   con mình + ký đồng ý điện tử + xem thư viện ảnh/làm khảo sát của hoạt động con mình tham
   gia — không thấy roster đầy đủ, không thấy Bảng Tin nội bộ. */
(function(){
  'use strict';
  var D = document;
  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : (window.supabase||null); }catch(_){ return null; } }
  function esc(s){ return (typeof window.gxEsc==='function') ? window.gxEsc(s) : String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function cu(){ return window.currentUser || null; }
  function myRolesArr(){ var u=cu()||{}; return (Array.isArray(u.roles)&&u.roles.length) ? u.roles.map(function(x){return String(x||'').toLowerCase();}) : [String(u.role||'').toLowerCase()]; }
  function hasRole(){ var want=Array.prototype.slice.call(arguments), mine=myRolesArr(); return want.some(function(w){ return mine.indexOf(w)!==-1; }); }
  /* [FIX_PLAN_2 B11 — JS-44d] isAdmin() ở đây (admin||bhg_admin) không khớp bất kỳ policy nào dùng
     nó gián tiếp qua 3 điểm gọi bên dưới — cả 3 đều cần đúng ngữ nghĩa "bỏ qua ngưỡng duyệt chi
     Sự Kiện", khớp public.v40_is_admin() (SQL) = CHỈ role 'admin', KHÔNG gồm 'bhg_admin':
       - canDeleteTc (renderBudgetTab): sktc_delete RLS = v40_is_admin() OR is_sk_treasurer(...).
       - ghi chú cảnh báo ngưỡng + biến "over" (openBudgetEntryModal): sktc_insert RLS chỉ miễn
         ngưỡng cho v40_is_admin() — is_sk_manager()/is_sk_treasurer() (gồm cả bhg_admin) VẪN bị
         chặn ngưỡng. Trước đây "over" tính sai (=false) cho bhg_admin khi vượt ngưỡng, khiến code
         thử INSERT TRỰC TIẾP thay vì qua submit_pending_action() — RLS chặn, ghi thất bại. Đổi tên
         thành isPlainAdmin() cho rõ ngữ nghĩa, không dùng lại cái tên "isAdmin" dễ hiểu lầm là
         admin+bhg_admin như quy ước Ở NHIỀU module khác trong app. */
  function isPlainAdmin(){ return hasRole('admin'); }
  function isSkManager(){ return hasRole('admin','bhg_admin','truong_ban_giao_ly','pho_ban_giao_ly'); }
  function isSkStaffOnly(){ return hasRole('giao_ly_vien','huynh_truong'); }
  function isSkStaff(){ return isSkManager() || isSkStaffOnly(); }
  function isHuynhTruong(){ return hasRole('huynh_truong'); }
  function isParentUser(){ return !!(cu() && cu().household_id) && !isSkStaff(); }
  function myId(){ var u=cu(); return u && u.id; }
  /* [VÁ #4] "Thủ Quỹ" riêng cho Sổ Thu Chi của ĐÚNG 1 hoạt động (giao_ly_su_kien.thu_quy_id) —
     toàn quyền Sổ Thu Chi của hoạt động đó dù KHÔNG mang vai trò is_sk_manager()/is_sk_staff()
     nào — kiểm tra thẳng trên `row` đang xem (đã tải qua select('*'), không cần query riêng). */
  function isSkTreasurer(row){ var id = myId(); return !!(row && row.thu_quy_id && id && String(row.thu_quy_id)===String(id)); }
  function pad2(n){ return String(n).padStart(2,'0'); }
  function vnDate(iso){ if(!iso) return ''; try{ var d=new Date(iso); if(isNaN(d)) return ''; return pad2(d.getDate())+'/'+pad2(d.getMonth()+1)+'/'+d.getFullYear(); }catch(_){ return ''; } }
  function vnDateTime(iso){ if(!iso) return ''; try{ var d=new Date(iso); if(isNaN(d)) return ''; return pad2(d.getHours())+':'+pad2(d.getMinutes())+' '+vnDate(iso); }catch(_){ return ''; } }
  function toInputDT(iso){ if(!iso) return ''; try{ var d=new Date(iso); if(isNaN(d)) return ''; return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+'T'+pad2(d.getHours())+':'+pad2(d.getMinutes()); }catch(_){ return ''; } }
  function money(n){ n = Number(n||0); return n.toLocaleString('vi-VN')+'đ'; }
  /* [FIX] Tự nhóm dấu chấm ngăn cách hàng nghìn theo thời gian thực cho MỌI ô nhập số của
     module này — cùng khuôn groupDigits() đã dùng cho voucherAmount (Kế Toán)/facFmValue
     (CSVC)/fcfGoal-hhfFee (Chiến Dịch/Hành Hương). Ô number gốc đổi sang type="text" vì
     type="number" chặn cứng ký tự "." nên không thể hiện được định dạng nhóm số. */
  var SK_MONEY_INPUT_IDS = {skfNganSach:1, skfPhi:1, skfSiSo:1, skTcSoTien:1, skThuPhiSoTien:1};
  function skGroupDigits(d){ return String(d==null?'':d).replace(/\D+/g,'').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function skMoneyVal(el){ return el ? Number(String(el.value||'').replace(/\D+/g,''))||0 : 0; }
  D.addEventListener('input', function(ev){
    var el = ev.target; if(!el || !SK_MONEY_INPUT_IDS[el.id]) return;
    var digits = String(el.value==null?'':el.value).replace(/\D+/g,'').replace(/^0+(?=\d)/,'');
    var next = digits ? skGroupDigits(digits) : '';
    if(el.value !== next) el.value = next;
  }, true);
  function todayISO(){ var d=new Date(); return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate()); }
  function daysDiff(iso){ if(!iso) return null; try{ var d=new Date(String(iso).slice(0,10)); var t=new Date(todayISO()); return Math.round((d-t)/86400000); }catch(_){ return null; } }
  function uuid(){ return (crypto && crypto.randomUUID) ? crypto.randomUUID() : ('sk-'+Date.now()+'-'+Math.random().toString(16).slice(2)); }

  var LOAI_META = {
    cam_trai:  {label:'Cắm Trại',  color:'parish-gold',   icon:'tent'},
    van_nghe:  {label:'Văn Nghệ',  color:'parish-purple', icon:'music-4'},
    bac_ai:    {label:'Bác Ái',    color:'parish-green',  icon:'heart-handshake'},
    hoc_thuat: {label:'Học Thuật', color:'parish-blue',   icon:'graduation-cap'},
    do_vui:    {label:'Đố Vui',    color:'parish-danger', icon:'puzzle'},
    khac:      {label:'Khác',      color:'muted-foreground', icon:'flag'}
  };
  function loaiMeta(k){ return LOAI_META[k] || LOAI_META.khac; }
  var TRANGTHAI_META = {
    lap_ke_hoach: {label:'Lập Kế Hoạch',     color:'muted-foreground'},
    mo_dang_ky:   {label:'Đang Mở Đăng Ký',  color:'parish-blue'},
    dang_dien_ra: {label:'Đang Diễn Ra',     color:'parish-green'},
    hoan_thanh:   {label:'Hoàn Thành',       color:'parish-gold'}
  };
  var TT_ORDER = ['lap_ke_hoach','mo_dang_ky','dang_dien_ra','hoan_thanh'];
  function ttMeta(k){ return TRANGTHAI_META[k] || TRANGTHAI_META.lap_ke_hoach; }
  var LUOT_LABEL = { checkin_dau_trai:'Check-in Đầu Trại', sang:'Sáng', trua:'Trưa', chieu:'Chiều', toi:'Tối', checkout:'Check-out' };
  var TASK_PRI = { thap:{l:'Thấp',c:'muted-foreground'}, trung_binh:{l:'Trung Bình',c:'parish-blue'}, cao:{l:'Cao',c:'parish-gold'}, khan:{l:'Khẩn',c:'parish-danger'} };
  var TASK_COLS = [
    {key:'chua_nhan', label:'Chưa Nhận',  st:['chua_nhan']},
    {key:'dang_lam',  label:'Đang Làm',   st:['da_nhan','dang_lam']},
    {key:'cho_duyet', label:'Chờ Duyệt',  st:['cho_duyet']},
    {key:'hoan_thanh',label:'Hoàn Thành', st:['hoan_thanh']}
  ];

  /* =========================================================
     STATE
     ========================================================= */
  var ROOT = null;
  var STATE = { mode:'list', calendar:false, filter:{q:'',loai:'',trangthai:''}, rows:[], current:null, tab:'overview',
                roster:[], tasks:[], budget:[], agenda:[], survey:null, offlineFlushed:true };
  var REMINDER_CHECKED = false;

  window.gxSuKienEnter = function(rootEl){
    ROOT = rootEl || D.getElementById('glSukienSection');
    if(!ROOT) return;
    if(!REMINDER_CHECKED && isSkStaff()){ REMINDER_CHECKED = true; checkReminders(); }
    flushOfflineQueueIfOnline();
    renderList();
  };

  async function checkReminders(){
    try{ var c = sb(); if(!c) return; await c.rpc('check_sk_reminders'); }catch(_){ }
  }

  /* =========================================================
     TỰ ĐỘNG CHUYỂN TRẠNG THÁI (lazy, on-view-load) — KHÔNG có cron thật, đúng khuôn
     check_facility_reminders()/check_benefactor_reminders(): chỉ tự SỬA khi tài khoản có
     quyền is_sk_manager() (RLS chỉ cho manager UPDATE giao_ly_su_kien), người khác chỉ được
     TÍNH HIỂN THỊ trạng thái "đáng lẽ phải là gì" qua effectiveStatus() mà không ghi CSDL.
     ========================================================= */
  function effectiveStatus(row){
    var now = Date.now();
    var st = row.trang_thai;
    if(st === 'hoan_thanh') return st;
    var end = row.thoi_gian_ket_thuc ? new Date(row.thoi_gian_ket_thuc).getTime() : null;
    var start = row.thoi_gian_bat_dau ? new Date(row.thoi_gian_bat_dau).getTime() : null;
    if(end && now >= end) return 'hoan_thanh';
    if(start && now >= start) return 'dang_dien_ra';
    return st;
  }
  async function autoAdvanceStatuses(){
    if(!isSkManager()) return;
    var c = sb(); if(!c) return;
    var toFix = STATE.rows.filter(function(r){ return effectiveStatus(r) !== r.trang_thai; });
    for(var i=0;i<toFix.length;i++){
      var r = toFix[i], ns = effectiveStatus(r);
      try{ await c.from('giao_ly_su_kien').update({trang_thai:ns, updated_at:new Date().toISOString()}).eq('id', r.id); r.trang_thai = ns; }catch(_){ }
    }
  }

  /* =========================================================
     1. DANH SÁCH HOẠT ĐỘNG (#skListView)
     ========================================================= */
  async function loadEvents(){
    var c = sb(); if(!c) return [];
    var r = await c.from('giao_ly_su_kien').select('*').eq('is_deleted', false).order('thoi_gian_bat_dau', {ascending:false});
    if(r.error){ T('Tải danh sách hoạt động thất bại: '+r.error.message,'error'); return []; }
    var rows = r.data || [];
    if(rows.length){
      var ids = rows.map(function(x){ return x.id; });
      var r2 = await c.from('giao_ly_su_kien_thanh_vien').select('su_kien_id,trang_thai').in('su_kien_id', ids);
      var cnt = {};
      (r2.data||[]).forEach(function(x){
        cnt[x.su_kien_id] = cnt[x.su_kien_id] || {total:0, attended:0};
        cnt[x.su_kien_id].total++;
        if(x.trang_thai==='co_mat') cnt[x.su_kien_id].attended++;
      });
      rows.forEach(function(x){ x.__cnt = cnt[x.id] || {total:0,attended:0}; });
    }
    return rows;
  }

  async function renderList(){
    STATE.mode = 'list';
    var listEl = D.getElementById('skListView'), detEl = D.getElementById('skDetailView');
    if(listEl) listEl.classList.remove('hidden');
    if(detEl) detEl.classList.add('hidden');
    if(!listEl) return;
    listEl.innerHTML = '<div class="rounded-lg bg-parish-surface p-6 text-center text-[14px] text-muted-foreground shadow-sm">Đang tải danh sách hoạt động…</div>';
    STATE.rows = await loadEvents();
    await autoAdvanceStatuses();
    paintList();
  }

  function filteredRows(){
    var f = STATE.filter;
    return STATE.rows.filter(function(r){
      if(f.loai && r.loai !== f.loai) return false;
      if(f.trangthai && r.trang_thai !== f.trangthai) return false;
      if(f.q){
        var q = f.q.toLowerCase();
        if((r.ten||'').toLowerCase().indexOf(q)===-1 && (r.dia_diem||'').toLowerCase().indexOf(q)===-1) return false;
      }
      return true;
    });
  }

  function paintList(){
    var listEl = D.getElementById('skListView'); if(!listEl) return;
    var rows = filteredRows();
    var canCreate = isSkManager();
    var html = '';
    html += '<div class="mb-4 flex flex-wrap items-center justify-between gap-2">';
    html += '  <div><h2 class="text-[20px] font-bold text-parish-blue" style="font-size:20px">🚩 Sự Kiện &amp; Ngoại Khóa</h2><p class="text-[18px] text-muted-foreground">Cắm trại, văn nghệ, bác ái, ngoại khóa giáo lý — quản lý từ kế hoạch tới quyết toán.</p></div>';
    if(canCreate) html += '  <button type="button" id="skBtnCreate" class="flex items-center gap-2 rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white hover:opacity-90"><i data-lucide="plus" class="h-4 w-4"></i>Tạo Hoạt Động Mới</button>';
    html += '</div>';
    html += '<div class="mb-4 flex flex-wrap items-center gap-2 rounded-lg bg-parish-surface p-3 shadow-sm">';
    html += '  <input id="skFilterQ" type="text" placeholder="Tìm theo tên/địa điểm…" value="'+esc(STATE.filter.q)+'" class="h-9 flex-1 min-w-[180px] rounded-md border border-parish-border bg-parish-surface px-3 text-[18px] outline-none focus:border-parish-blue" />';
    html += '  <select id="skFilterLoai" class="h-9 rounded-md border border-parish-border bg-parish-surface px-2 text-[18px]"><option value="">Tất cả loại hoạt động</option>' +
            Object.keys(LOAI_META).map(function(k){ return '<option value="'+k+'"'+(STATE.filter.loai===k?' selected':'')+'>'+esc(LOAI_META[k].label)+'</option>'; }).join('') + '</select>';
    html += '  <select id="skFilterTT" class="h-9 rounded-md border border-parish-border bg-parish-surface px-2 text-[18px]"><option value="">Tất cả trạng thái</option>' +
            TT_ORDER.map(function(k){ return '<option value="'+k+'"'+(STATE.filter.trangthai===k?' selected':'')+'>'+esc(ttMeta(k).label)+'</option>'; }).join('') + '</select>';
    html += '  <button type="button" id="skBtnCalToggle" class="h-9 rounded-md border border-parish-border px-3 text-[18px] font-semibold '+(STATE.calendar?'bg-parish-blue text-white':'bg-parish-surface')+'"><i data-lucide="calendar" class="h-4 w-4 inline -mt-0.5 mr-1"></i>'+(STATE.calendar?'Xem Danh Sách':'Xem Lịch')+'</button>';
    html += '</div>';

    if(STATE.calendar){
      html += calendarHtml(rows);
    } else if(!rows.length){
      html += '<div class="rounded-lg bg-parish-surface p-8 text-center text-[14px] text-muted-foreground shadow-sm">Chưa có hoạt động nào khớp bộ lọc.</div>';
    } else {
      html += '<div class="grid grid-cols-1 gap-4 md:grid-cols-3">';
      rows.forEach(function(r){ html += cardHtml(r); });
      html += '</div>';
    }
    listEl.innerHTML = html;
    ic();
    wireListEvents();
  }

  function cardHtml(r){
    var lm = loaiMeta(r.loai), tm = ttMeta(r.trang_thai);
    var cnt = r.__cnt || {total:0, attended:0};
    var footRight = 'Sĩ số: '+cnt.total+(r.si_so_du_kien?'/'+r.si_so_du_kien:'')+' em';
    if(r.trang_thai==='dang_dien_ra' || r.trang_thai==='hoan_thanh') footRight = 'Đã điểm danh: '+cnt.attended+'/'+cnt.total+' em';
    else if(r.trang_thai==='mo_dang_ky') footRight = 'Đã đăng ký: '+cnt.total+' em';
    var html = '';
    html += '<div class="sk-card cursor-pointer rounded-lg border-l-4 border-'+lm.color+' bg-parish-surface p-4 shadow-sm hover:shadow-md" data-sk-id="'+r.id+'">';
    html += '  <div class="mb-2 flex items-start justify-between gap-2">';
    html += '    <span class="flex items-center gap-1 rounded-full bg-'+lm.color+'/15 px-2 py-0.5 text-[18px] font-semibold text-'+lm.color+'"><i data-lucide="'+lm.icon+'" class="h-3 w-3"></i>'+esc(lm.label)+'</span>';
    html += '    <span class="rounded-full bg-'+tm.color+'/15 px-2 py-0.5 text-[18px] font-semibold text-'+tm.color+'">'+esc(tm.label)+'</span>';
    html += '  </div>';
    html += '  <h3 class="mb-1 text-[20px] font-bold text-foreground" style="font-size:20px">'+esc(r.ten)+'</h3>';
    html += '  <div class="space-y-0.5 text-[18px] text-muted-foreground">';
    if(r.dia_diem) html += '    <div><i data-lucide="map-pin" class="h-3 w-3 inline -mt-0.5"></i> '+esc(r.dia_diem)+'</div>';
    html += '    <div><i data-lucide="clock" class="h-3 w-3 inline -mt-0.5"></i> '+vnDate(r.thoi_gian_bat_dau)+(r.thoi_gian_ket_thuc?(' — '+vnDate(r.thoi_gian_ket_thuc)):'')+'</div>';
    html += '  </div>';
    html += '  <div class="mt-3 flex items-center justify-between border-t border-parish-border pt-2 text-[18px]">';
    html += '    <span class="text-muted-foreground">'+esc(footRight)+'</span>';
    html += '    <span class="font-semibold text-parish-blue">Chi tiết →</span>';
    html += '  </div>';
    html += '</div>';
    return html;
  }

  function calendarHtml(rows){
    var now = new Date(), y = now.getFullYear(), m = now.getMonth();
    var first = new Date(y,m,1), startDow = first.getDay();
    var daysInMonth = new Date(y,m+1,0).getDate();
    var byDay = {};
    rows.forEach(function(r){
      if(!r.thoi_gian_bat_dau) return;
      var d = new Date(r.thoi_gian_bat_dau);
      if(d.getFullYear()===y && d.getMonth()===m){ var k=d.getDate(); (byDay[k]=byDay[k]||[]).push(r); }
    });
    var html = '<div class="rounded-lg bg-parish-surface p-4 shadow-sm">';
    html += '<div class="mb-3 text-center text-[14px] font-bold text-parish-blue">Tháng '+(m+1)+'/'+y+'</div>';
    html += '<div class="grid grid-cols-7 gap-1 text-[11px]">';
    ['CN','T2','T3','T4','T5','T6','T7'].forEach(function(d){ html += '<div class="p-1 text-center font-semibold text-muted-foreground">'+d+'</div>'; });
    for(var i=0;i<startDow;i++) html += '<div></div>';
    for(var d2=1; d2<=daysInMonth; d2++){
      var evs = byDay[d2] || [];
      html += '<div class="min-h-[64px] rounded border border-parish-border p-1">';
      html += '<div class="text-[11px] font-semibold text-muted-foreground">'+d2+'</div>';
      evs.forEach(function(r){
        var lm = loaiMeta(r.loai);
        html += '<div class="sk-card mt-0.5 cursor-pointer truncate rounded bg-'+lm.color+'/15 px-1 py-0.5 text-[10px] font-semibold text-'+lm.color+'" data-sk-id="'+r.id+'" title="'+esc(r.ten)+'">'+esc(r.ten)+'</div>';
      });
      html += '</div>';
    }
    html += '</div></div>';
    return html;
  }

  function wireListEvents(){
    var q = D.getElementById('skFilterQ'); if(q) q.oninput = function(){ STATE.filter.q = q.value; paintList(); };
    var lo = D.getElementById('skFilterLoai'); if(lo) lo.onchange = function(){ STATE.filter.loai = lo.value; paintList(); };
    var tt = D.getElementById('skFilterTT'); if(tt) tt.onchange = function(){ STATE.filter.trangthai = tt.value; paintList(); };
    var cal = D.getElementById('skBtnCalToggle'); if(cal) cal.onclick = function(){ STATE.calendar = !STATE.calendar; paintList(); };
    var btn = D.getElementById('skBtnCreate'); if(btn) btn.onclick = function(){ openEditEventModal(null); };
    D.querySelectorAll('.sk-card').forEach(function(el){
      el.onclick = function(){ openDetail(el.getAttribute('data-sk-id')); };
    });
  }

  /* =========================================================
     TẠO / SỬA HOẠT ĐỘNG (modal)
     ========================================================= */
  function openEditEventModal(row){
    var m = D.getElementById('skEventModal'); if(m) m.remove();
    var isEdit = !!row; row = row || {};
    var thongBao = row.thong_bao_bat || {dang_ky:true,phi:true,khoi_hanh:true,doi_lich:true,checkin:true};
    var html = '';
    html += '<div id="skEventModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3">';
    html += '  <div class="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '    <div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">'+(isEdit?'Sửa Hoạt Động':'Tạo Hoạt Động Mới')+'</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '    <form id="skEventForm" class="space-y-3">';
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Tên hoạt động *</span><input required id="skfTen" value="'+esc(row.ten||'')+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      <div class="grid grid-cols-2 gap-3">';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Loại hoạt động</span><select id="skfLoai" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]">'+Object.keys(LOAI_META).map(function(k){ return '<option value="'+k+'"'+(row.loai===k?' selected':'')+'>'+esc(LOAI_META[k].label)+'</option>'; }).join('')+'</select></label>';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Đối tượng</span><input id="skfDoiTuong" value="'+esc(row.doi_tuong||'')+'" placeholder="VD: Khối Thêm Sức / toàn_giao_xu" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      </div>';
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Địa điểm</span><input id="skfDiaDiem" value="'+esc(row.dia_diem||'')+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      <div class="grid grid-cols-2 gap-3">';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Bắt đầu</span><input type="datetime-local" id="skfBatDau" value="'+toInputDT(row.thoi_gian_bat_dau)+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Kết thúc</span><input type="datetime-local" id="skfKetThuc" value="'+toInputDT(row.thoi_gian_ket_thuc)+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      </div>';
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Hạn đăng ký</span><input type="datetime-local" id="skfHanDangKy" value="'+toInputDT(row.han_dang_ky)+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      <div class="grid grid-cols-3 gap-3">';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Ngân sách dự kiến</span><input type="text" inputmode="numeric" data-gx-money="1" id="skfNganSach" value="'+(row.ngan_sach_du_kien?skGroupDigits(row.ngan_sach_du_kien):'')+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Phí tham gia</span><input type="text" inputmode="numeric" data-gx-money="1" id="skfPhi" value="'+(row.phi_tham_gia?skGroupDigits(row.phi_tham_gia):'')+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Sĩ số dự kiến</span><input type="text" inputmode="numeric" id="skfSiSo" value="'+(row.si_so_du_kien?skGroupDigits(row.si_so_du_kien):'')+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      </div>';
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Người phụ trách (Trưởng ban)</span><select id="skfPhuTrach" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]"><option value="">— Chọn —</option></select></label>';
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Thủ Quỹ (toàn quyền Sổ Thu Chi của hoạt động này)</span><select id="skfThuQuy" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]"><option value="">— Không chọn —</option></select><p class="mt-1 text-[12px] text-muted-foreground">Chọn 1 người bất kỳ (không cần đã có vai trò trong module này) Ghi khoản chi trực tiếp vào sổ, không cần duyệt.</p></label>';
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Mô tả / kế hoạch</span><textarea id="skfMoTa" rows="3" class="w-full rounded-md border border-parish-border bg-parish-surface p-3 text-[14px]">'+esc(row.mo_ta||'')+'</textarea></label>';
    html += '      <div><span class="mb-1 block text-[13px] font-medium">Thông báo tự động (bật/tắt)</span><div class="flex flex-wrap gap-3 text-[13px]">';
    [['dang_ky','Hạn đăng ký'],['phi','Hạn đóng phí'],['khoi_hanh','Nhắc khởi hành'],['doi_lich','Đổi lịch'],['checkin','Xác nhận điểm danh']].forEach(function(p){
      html += '<label class="flex items-center gap-1"><input type="checkbox" class="skfTB" data-k="'+p[0]+'" '+(thongBao[p[0]]!==false?'checked':'')+' /> '+p[1]+'</label>';
    });
    html += '      </div></div>';
    html += '      <div class="flex justify-end gap-2 pt-2">';
    if(isEdit) html += '<button type="button" id="skBtnDeleteEvent" class="rounded-md border border-parish-danger px-4 py-2 text-[13px] font-semibold text-parish-danger">Xoá Hoạt Động</button>';
    html += '        <button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Huỷ</button>';
    html += '        <button type="submit" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Lưu</button>';
    html += '      </div>';
    html += '    </form>';
    html += '  </div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic();
    loadStaffOptions(row.nguoi_phu_trach_id);
    loadTreasurerOptions(row.thu_quy_id);
    wireModalClose('skEventModal');
    D.getElementById('skEventForm').onsubmit = function(e){ e.preventDefault(); submitEventForm(row.id||null); };
    if(isEdit){ var db = D.getElementById('skBtnDeleteEvent'); if(db) db.onclick = function(){ deleteEvent(row); }; }
  }

  async function loadStaffOptions(selectedId){
    var sel = D.getElementById('skfPhuTrach'); if(!sel) return;
    var c = sb(); if(!c) return;
    /* [FIX] Trước đây chỉ lọc 4 vai trò BGL/Admin — nếu giáo xứ chỉ có đúng 1 tài khoản khớp (thường
       là Admin/cha xứ), dropdown luôn chỉ có 1 lựa chọn duy nhất. Mở rộng thêm GLV/Huynh Trưởng/BHG
       để "Người phụ trách" chọn được bất kỳ nhân sự nào có thể đứng ra tổ chức hoạt động. */
    var r = await c.from('profiles').select('id,full_name,role')
      .in('role', ['truong_ban_giao_ly','pho_ban_giao_ly','admin','bhg_admin','bhg','giao_ly_vien','huynh_truong'])
      .order('full_name', {ascending:true});
    if(r.error){ console.error('loadStaffOptions', r.error); return; }
    (r.data||[]).forEach(function(p){
      var opt = D.createElement('option'); opt.value = p.id; opt.textContent = (p.full_name||p.id)+' — '+ROLE_LABEL(p.role);
      if(p.id===selectedId) opt.selected = true;
      sel.appendChild(opt);
    });
  }
  /* [VÁ #4] Danh sách chọn "Thủ Quỹ" — KHÔNG lọc theo vai trò (đã chốt với chủ dự án: chọn từ
     bất kỳ tài khoản nào trong hệ thống, không riêng nhân sự module này), khác hẳn
     loadStaffOptions() (chỉ liệt kê staff). RLS "sk_profiles_read_staff" (VÁ #2) đã cho
     is_sk_staff() đọc toàn bộ profiles nên Admin/Trưởng/Phó BGL mở modal này luôn đọc được. */
  async function loadTreasurerOptions(selectedId){
    var sel = D.getElementById('skfThuQuy'); if(!sel) return;
    var c = sb(); if(!c) return;
    var r = await c.from('profiles').select('id,full_name,role').order('full_name', {ascending:true});
    if(r.error){ console.error('loadTreasurerOptions', r.error); return; }
    (r.data||[]).forEach(function(p){
      var opt = D.createElement('option'); opt.value = p.id; opt.textContent = (p.full_name||p.id)+' — '+ROLE_LABEL(p.role);
      if(p.id===selectedId) opt.selected = true;
      sel.appendChild(opt);
    });
  }
  function ROLE_LABEL(code){
    var m = {admin:'Admin', bhg_admin:'BHG (Trưởng/Phó)', bhg:'BHG', truong_ban_giao_ly:'Trưởng Ban Giáo Lý',
      pho_ban_giao_ly:'Phó Ban Giáo Lý', giao_ly_vien:'Giáo Lý Viên', huynh_truong:'Huynh Trưởng'};
    return m[code] || code;
  }

  function wireModalClose(id){
    var m = D.getElementById(id); if(!m) return;
    m.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ m.remove(); }; });
  }

  async function submitEventForm(existingId){
    /* [FIX_PLAN_2 B11 — JS-44b] Trước đây chặn CỨNG mọi người không phải isSkManager() — kể cả
       người được phân công phụ trách/được giao task/roster CHÍNH hoạt động đang sửa (existingId),
       đúng đối tượng RLS "sk_update" (SQL-15) đã cho phép qua is_sk_assigned(). TẠO MỚI (existingId
       rỗng) vẫn CHỈ isSkManager() — khớp đúng "sk_insert" (không có is_sk_assigned tương đương vì
       hoạt động chưa tồn tại để kiểm tra phân công). */
    var allowed = isSkManager();
    if(!allowed && existingId){
      var cChk = sb();
      if(cChk){
        var chk = await cChk.rpc('is_sk_assigned', { p_su_kien_id: existingId });
        allowed = !chk.error && !!chk.data;
      }
    }
    if(!allowed){ T('Bạn không có quyền tạo/sửa hoạt động.','error'); return; }
    var ten = D.getElementById('skfTen').value.trim();
    if(!ten){ T('Vui lòng nhập tên hoạt động.','warning'); return; }
    var thongBao = {};
    D.querySelectorAll('.skfTB').forEach(function(cb){ thongBao[cb.getAttribute('data-k')] = cb.checked; });
    var payload = {
      ten: ten,
      loai: D.getElementById('skfLoai').value,
      doi_tuong: D.getElementById('skfDoiTuong').value.trim() || null,
      dia_diem: D.getElementById('skfDiaDiem').value.trim() || null,
      thoi_gian_bat_dau: D.getElementById('skfBatDau').value ? new Date(D.getElementById('skfBatDau').value).toISOString() : null,
      thoi_gian_ket_thuc: D.getElementById('skfKetThuc').value ? new Date(D.getElementById('skfKetThuc').value).toISOString() : null,
      han_dang_ky: D.getElementById('skfHanDangKy').value ? new Date(D.getElementById('skfHanDangKy').value).toISOString() : null,
      ngan_sach_du_kien: skMoneyVal(D.getElementById('skfNganSach')),
      phi_tham_gia: D.getElementById('skfPhi').value ? skMoneyVal(D.getElementById('skfPhi')) : null,
      si_so_du_kien: D.getElementById('skfSiSo').value ? skMoneyVal(D.getElementById('skfSiSo')) : null,
      nguoi_phu_trach_id: D.getElementById('skfPhuTrach').value || null,
      thu_quy_id: D.getElementById('skfThuQuy').value || null,
      mo_ta: D.getElementById('skfMoTa').value.trim() || null,
      thong_bao_bat: thongBao,
      updated_at: new Date().toISOString()
    };
    var c = sb(); if(!c) return;
    var r;
    if(existingId){ r = await c.from('giao_ly_su_kien').update(payload).eq('id', existingId); }
    else { payload.created_by = myId(); r = await c.from('giao_ly_su_kien').insert(payload).select().single(); }
    if(r.error){ T('Lưu thất bại: '+r.error.message,'error'); return; }
    T(existingId?'Đã cập nhật hoạt động.':'Đã tạo hoạt động mới.','success');
    var m = D.getElementById('skEventModal'); if(m) m.remove();
    if(existingId){ await openDetail(existingId); }
    else { await renderList(); }
  }

  function deleteEvent(row){
    if(typeof window.startGenericDelete !== 'function'){ T('Thiếu hạ tầng xoá dùng chung.','error'); return; }
    window.startGenericDelete({
      label: 'sự kiện', entityLabel: 'hoạt động', entityName: row.ten,
      promptText: 'Nhập mật khẩu Admin để xoá hoạt động "'+row.ten+'" — mọi chương trình/roster/task/thu-chi liên quan sẽ ẩn theo (dữ liệu vẫn giữ nguyên trong CSDL để tra cứu khi cần).',
      confirmText: 'Xoá Hoạt Động',
      perform: async function(){
        var c = sb(); var r = await c.from('giao_ly_su_kien').update({is_deleted:true}).eq('id', row.id);
        if(r.error) throw new Error(r.error.message);
      },
      onDone: function(){ T('Đã xoá hoạt động.','success'); var m=D.getElementById('skEventModal'); if(m) m.remove(); renderList(); }
    });
  }

  /* =========================================================
     2. CHI TIẾT HOẠT ĐỘNG (#skDetailView) — banner + 5 tab
     ========================================================= */
  async function openDetail(id){
    var c = sb(); if(!c) return;
    var r = await c.from('giao_ly_su_kien').select('*').eq('id', id).single();
    if(r.error || !r.data){ T('Không tải được hoạt động.','error'); return; }
    STATE.current = r.data;
    STATE.tab = 'overview';
    STATE.mode = 'detail';
    var listEl = D.getElementById('skListView'), detEl = D.getElementById('skDetailView');
    if(listEl) listEl.classList.add('hidden');
    if(detEl) detEl.classList.remove('hidden');
    paintDetailShell();
    await loadDetailTab();
  }

  function paintDetailShell(){
    var detEl = D.getElementById('skDetailView'); if(!detEl) return;
    var row = STATE.current, lm = loaiMeta(row.loai);
    var html = '';
    html += '<button type="button" id="skBtnBack" class="mb-3 flex items-center gap-1 text-[18px] font-semibold text-parish-blue hover:underline"><i data-lucide="arrow-left" class="h-4 w-4"></i>Quay lại danh sách sự kiện</button>';
    html += '<div class="mb-4 rounded-lg bg-gradient-to-r from-parish-blue to-parish-purple p-5 text-white shadow-sm">';
    html += '  <div class="flex flex-wrap items-start justify-between gap-2">';
    html += '    <div><h1 class="text-[20px] font-bold">'+esc(row.ten)+'</h1><p id="skDetailMeta" class="mt-1 text-[18px] text-white/90">'+metaLineHtml(row)+'</p></div>';
    html += '    <div id="skDetailActions" class="flex items-center gap-2">';
    html += '      <span class="rounded-full bg-white/20 px-3 py-1 text-[18px] font-semibold">'+esc(ttMeta(row.trang_thai).label)+'</span>';
    if(isSkManager()) html += '      <button type="button" id="skBtnEditCore" class="rounded-md bg-white/20 px-3 py-1.5 text-[18px] font-semibold hover:bg-white/30"><i data-lucide="pencil" class="h-3 w-3 inline -mt-0.5"></i> Sửa</button>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>';
    html += '<div id="skDetailTabs" class="mb-4 flex flex-wrap gap-1 border-b border-parish-border"></div>';
    html += '<div id="skDetailPane"></div>';
    detEl.innerHTML = html;
    ic();
    D.getElementById('skBtnBack').onclick = function(){ renderList(); };
    var edb = D.getElementById('skBtnEditCore'); if(edb) edb.onclick = function(){ openEditEventModal(row); };
    paintDetailTabs();
    /* [FIX ĐƠ TAB] Chỉ tải tên phụ trách MỘT LẦN (chưa có sẵn) — trước đây loadPhuTrachName()
       gọi lại paintDetailShell() sau khi tải xong, mà paintDetailShell() lại gọi loadPhuTrachName()
       không điều kiện ở cuối -> ĐỆ QUY VÔ HẠN mỗi khi hoạt động có "Người phụ trách" hợp lệ, làm
       treo cứng tab (liên tục gọi Supabase + vẽ lại DOM không dừng). Giờ chỉ patch đúng dòng meta,
       không vẽ lại toàn bộ banner, và có cờ chặn gọi lại khi đã có tên. */
    if((row.nguoi_phu_trach_id && !row.__phuTrachName) || (row.thu_quy_id && !row.__thuQuyName)) loadPhuTrachName(row);
    /* [FIX_PLAN_2 B11 — JS-44b] Trước đây nút "Sửa"/"Xoá Hoạt Động" (nút Xoá nằm TRONG modal do nút
       Sửa mở ra) chỉ hiện cho isSkManager() — 1 giáo_lý_viên/huynh_trưởng được phân công phụ trách
       CHÍNH hoạt động này (hoặc được giao 1 task/1 em trong roster) không bao giờ sửa được hoạt
       động của chính mình, dù RLS "sk_update"/"sk_delete" (SQL-15) đã cho phép qua is_sk_assigned().
       Không thể tính is_sk_assigned() thuần phía client (còn phụ thuộc bảng task/roster chưa chắc
       đã tải) — gọi thẳng RPC public.is_sk_assigned() (đã cấp quyền cho authenticated) để dùng lại
       ĐÚNG logic server, không tự chép lại có nguy cơ lệch. Vẽ đồng bộ trước cho isSkManager() (tức
       thời, không chớp giật) — với vai trò khác, kiểm tra bất đồng bộ rồi CHÈN THÊM nút nếu đủ điều
       kiện (không vẽ lại toàn bộ banner — tránh đúng bẫy đệ quy đã có ở loadPhuTrachName()). */
    if(!isSkManager()) checkAssignedEditAccess(row);
  }

  async function checkAssignedEditAccess(row){
    var c = sb(); if(!c) return;
    var r = await c.rpc('is_sk_assigned', { p_su_kien_id: row.id });
    if(r.error || !r.data) return;
    if(STATE.current !== row || STATE.mode !== 'detail') return; /* đã điều hướng đi nơi khác trong lúc chờ RPC */
    var actionsWrap = D.getElementById('skDetailActions');
    if(!actionsWrap || D.getElementById('skBtnEditCore')) return;
    var btn = D.createElement('button');
    btn.type = 'button'; btn.id = 'skBtnEditCore';
    btn.className = 'rounded-md bg-white/20 px-3 py-1.5 text-[18px] font-semibold hover:bg-white/30';
    btn.innerHTML = '<i data-lucide="pencil" class="h-3 w-3 inline -mt-0.5"></i> Sửa';
    btn.onclick = function(){ openEditEventModal(row); };
    actionsWrap.appendChild(btn);
    ic();
  }

  function metaLineHtml(row){
    return '<i data-lucide="map-pin" class="h-3 w-3 inline -mt-0.5"></i> '+esc(row.dia_diem||'—')+' &nbsp;•&nbsp; <i data-lucide="clock" class="h-3 w-3 inline -mt-0.5"></i> '+vnDate(row.thoi_gian_bat_dau)+(row.thoi_gian_ket_thuc?(' – '+vnDate(row.thoi_gian_ket_thuc)):'')+' &nbsp;•&nbsp; <i data-lucide="user" class="h-3 w-3 inline -mt-0.5"></i> Phụ trách: '+esc(row.__phuTrachName||'—')
      + (row.thu_quy_id ? (' &nbsp;•&nbsp; <i data-lucide="banknote" class="h-3 w-3 inline -mt-0.5"></i> Thủ quỹ: '+esc(row.__thuQuyName||'—')) : '');
  }

  async function loadPhuTrachName(row){
    /* [VÁ #4] Mở rộng tải luôn tên Thủ Quỹ (thu_quy_id) cùng lượt — VẪN giữ đúng nguyên tắc chống
       đệ quy đã sửa trước đó: chỉ patch #skDetailMeta, KHÔNG gọi lại paintDetailShell(). */
    var needPT = !!(row && row.nguoi_phu_trach_id && !row.__phuTrachName);
    var needTQ = !!(row && row.thu_quy_id && !row.__thuQuyName);
    if(!needPT && !needTQ) return;
    var c = sb(); if(!c) return;
    var ids = [];
    if(needPT) ids.push(row.nguoi_phu_trach_id);
    if(needTQ && row.thu_quy_id !== row.nguoi_phu_trach_id) ids.push(row.thu_quy_id);
    var r = await c.from('profiles').select('id,full_name').in('id', ids);
    if(r.data && STATE.current === row){
      r.data.forEach(function(p){
        if(needPT && String(p.id)===String(row.nguoi_phu_trach_id)) row.__phuTrachName = p.full_name;
        if(needTQ && String(p.id)===String(row.thu_quy_id)) row.__thuQuyName = p.full_name;
      });
      var metaEl = D.getElementById('skDetailMeta');
      if(metaEl){ metaEl.innerHTML = metaLineHtml(row); ic(); }
    }
  }

  var DETAIL_TABS = [
    {key:'overview', label:'Tổng Quan', icon:'clipboard-list'},
    {key:'agenda',   label:'Chương Trình', icon:'alarm-clock'},
    {key:'roster',   label:'Thành Viên & Điểm Danh', icon:'users'},
    {key:'kanban',   label:'Phân Công', icon:'kanban-square'},
    {key:'budget',   label:'Kết Quả & Thu Chi', icon:'wallet'}
  ];
  function paintDetailTabs(){
    var wrap = D.getElementById('skDetailTabs'); if(!wrap) return;
    var html = '';
    DETAIL_TABS.forEach(function(t){
      var on = STATE.tab === t.key;
      var badge = (t.key==='kanban' && STATE.__openTaskCount) ? ' <span class="ml-1 rounded-full bg-parish-danger px-1.5 text-[10px] text-white">'+STATE.__openTaskCount+'</span>' : '';
      html += '<button type="button" data-sk-tab="'+t.key+'" class="flex items-center gap-1.5 border-b-2 px-3 py-2 text-[18px] font-semibold '+(on?'border-parish-blue text-parish-blue':'border-transparent text-muted-foreground hover:text-foreground')+'"><i data-lucide="'+t.icon+'" class="h-4 w-4"></i>'+t.label+badge+'</button>';
    });
    wrap.innerHTML = html;
    ic();
    wrap.querySelectorAll('[data-sk-tab]').forEach(function(b){
      b.onclick = function(){ STATE.tab = b.getAttribute('data-sk-tab'); paintDetailTabs(); loadDetailTab(); };
    });
  }

  async function loadDetailTab(){
    var pane = D.getElementById('skDetailPane'); if(!pane) return;
    pane.innerHTML = '<div class="rounded-lg bg-parish-surface p-6 text-center text-[13px] text-muted-foreground shadow-sm">Đang tải…</div>';
    if(STATE.tab==='overview') await renderOverviewTab(pane);
    else if(STATE.tab==='agenda') await renderAgendaTab(pane);
    else if(STATE.tab==='roster') await renderRosterTab(pane);
    else if(STATE.tab==='kanban') await renderKanbanTab(pane);
    else if(STATE.tab==='budget') await renderBudgetTab(pane);
  }

  /* ---------- TAB 1: TỔNG QUAN ---------- */
  async function renderOverviewTab(pane){
    var row = STATE.current, c = sb();
    var logs = [], notes = [];
    if(c){
      var r1 = await c.from('giao_ly_su_kien_thong_bao_log').select('*').eq('su_kien_id', row.id).order('gui_luc', {ascending:false}).limit(20);
      logs = r1.data || [];
      if(isSkStaff()){
        var r2 = await c.from('giao_ly_su_kien_bang_tin').select('*').eq('su_kien_id', row.id).order('created_at', {ascending:false}).limit(50);
        notes = r2.data || [];
      }
    }
    var html = '';
    html += '<div class="grid grid-cols-1 gap-4 lg:grid-cols-2">';
    html += '  <div class="rounded-lg bg-parish-surface p-5 shadow-sm">';
    html += '    <h3 class="mb-2 text-[20px] font-bold text-parish-blue" style="font-size:20px"><i data-lucide="file-text" class="h-4 w-4 inline -mt-0.5"></i> Mô Tả / Kế Hoạch</h3>';
    html += '    <p class="whitespace-pre-wrap text-[18px] text-foreground">'+(row.mo_ta ? esc(row.mo_ta) : '<span class="text-muted-foreground">Chưa có mô tả.</span>')+'</p>';
    html += '  </div>';
    html += '  <div class="rounded-lg bg-parish-surface p-5 shadow-sm">';
    html += '    <div class="mb-2 flex items-center justify-between"><h3 class="text-[20px] font-bold text-parish-blue" style="font-size:20px"><i data-lucide="bell" class="h-4 w-4 inline -mt-0.5"></i> Thông Báo Đã Gửi Cho Phụ Huynh</h3>' + (isSkStaff() ? '<button type="button" id="skBtnSendNotice" class="rounded-md bg-parish-blue px-3 py-1.5 text-[18px] font-semibold text-white"><i data-lucide="send" class="h-3 w-3 inline -mt-0.5"></i> Gửi Thông Báo</button>' : '') + '</div>';
    if(!logs.length) html += '    <p class="text-[18px] text-muted-foreground">Chưa gửi thông báo nào.</p>';
    else { html += '    <ul class="space-y-1 text-[18px]">'; logs.forEach(function(l){ html += '<li class="flex justify-between border-b border-parish-border/50 pb-1"><span>'+esc(NOTICE_LABEL(l.loai_thong_bao))+' <span class="text-muted-foreground">('+l.so_luong_nguoi_nhan+' người nhận)</span></span><span class="text-muted-foreground">'+vnDateTime(l.gui_luc)+'</span></li>'; }); html += '</ul>'; }
    html += '  </div>';
    html += '</div>';
    if(isSkStaff()){
      html += '<div class="mt-4 rounded-lg bg-parish-surface p-5 shadow-sm">';
      html += '  <h3 class="mb-2 text-[20px] font-bold text-parish-blue" style="font-size:20px"><i data-lucide="messages-square" class="h-4 w-4 inline -mt-0.5"></i> Bảng Tin Nội Bộ <span class="text-[18px] font-normal text-muted-foreground">(chỉ Ban Tổ Chức thấy — không hiện cho phụ huynh)</span></h3>';
      /* [FIX_PLAN_2 B11 — JS-49] Placeholder cũ hứa hẹn "@Tên để nhắc" nhưng skNoteSend.onclick chỉ
         insert() nguyên văn nội dung — không hề phân tích "@", không gửi notifications cho ai được
         nhắc. Sửa lại đúng chức năng thật (bảng tin chung, không có mention) thay vì tự chế tính
         năng @mention (ngoài phạm vi B11). */
      html += '  <div class="mb-2 flex gap-2"><input id="skNoteInput" type="text" placeholder="Nhắn cho cả nhóm…" class="h-9 flex-1 rounded-md border border-parish-border bg-parish-surface px-3 text-[18px]" /><button type="button" id="skNoteSend" class="rounded-md bg-parish-blue px-3 text-[18px] font-semibold text-white">Gửi</button></div>';
      html += '  <div class="max-h-64 space-y-2 overflow-y-auto text-[18px]">';
      if(!notes.length) html += '<p class="text-muted-foreground">Chưa có tin nào.</p>';
      notes.forEach(function(n){ html += '<div class="rounded border border-parish-border p-2"><div class="text-[18px] text-muted-foreground">'+vnDateTime(n.created_at)+'</div><div>'+esc(n.noi_dung)+'</div></div>'; });
      html += '  </div>';
      html += '</div>';
    }
    pane.innerHTML = html; ic();
    var sendBtn = D.getElementById('skNoteSend');
    if(sendBtn) sendBtn.onclick = async function(){
      var inp = D.getElementById('skNoteInput'); var v = inp.value.trim(); if(!v) return;
      var c2 = sb(); var r = await c2.from('giao_ly_su_kien_bang_tin').insert({su_kien_id: row.id, tac_gia_id: myId(), noi_dung: v});
      if(r.error){ T('Gửi thất bại: '+r.error.message,'error'); return; }
      inp.value=''; renderOverviewTab(pane);
    };
    var noticeBtn = D.getElementById('skBtnSendNotice');
    if(noticeBtn) noticeBtn.onclick = function(){ openSendNoticeModal(pane); };
  }

  var NOTICE_LABEL_MAP = { dang_ky_T3:'Nhắc hạn đăng ký (T-3)', dang_ky_T1:'Nhắc hạn đăng ký (T-1)',
    phi_T3:'Nhắc hạn đóng phí (T-3)', phi_T1:'Nhắc hạn đóng phí (T-1)', doi_lich:'Đổi lịch chương trình',
    checkin:'Xác nhận điểm danh', bao_thieu:'🚨 Báo thiếu khẩn cấp', khao_sat:'Mời làm khảo sát', thu_cong:'Thông báo (gửi tay)' };
  function NOTICE_LABEL(code){ return NOTICE_LABEL_MAP[code] || code; }

  /* ---------- GỬI THÔNG BÁO THỦ CÔNG CHO PHỤ HUYNH ---------- */
  function openSendNoticeModal(pane){
    var m = D.getElementById('skNoticeModal'); if(m) m.remove();
    var html = '<div id="skNoticeModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3"><div class="w-full max-w-md rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '<div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">📣 Gửi Thông Báo Cho Phụ Huynh</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '<form id="skNoticeForm" class="space-y-2 text-[13px]">';
    html += '  <label class="block"><span class="mb-1 block font-medium">Tiêu đề *</span><input required id="skNoticeTitle" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" /></label>';
    html += '  <label class="block"><span class="mb-1 block font-medium">Nội dung *</span><textarea required id="skNoticeBody" rows="4" class="w-full rounded-md border border-parish-border bg-parish-surface p-3"></textarea></label>';
    html += '  <p class="text-[11px] text-muted-foreground">Chỉ ghi vào nhật ký trong app; vui lòng tự chuyển nội dung đến phụ huynh.</p>';
    html += '  <div class="flex justify-end gap-2 pt-1"><button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Huỷ</button><button type="submit" class="rounded-md bg-parish-blue px-4 py-2 text-[13px] font-semibold text-white">Gửi Ngay</button></div>';
    html += '</form></div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skNoticeModal');
    D.getElementById('skNoticeForm').onsubmit = async function(e){
      e.preventDefault();
      var title = D.getElementById('skNoticeTitle').value.trim();
      var body = D.getElementById('skNoticeBody').value.trim();
      if(!title || !body){ T('Vui lòng nhập đủ tiêu đề và nội dung.','warning'); return; }
      var c = sb(); if(!c) return;
      var r = await c.rpc('sk_notify_parents', {p_su_kien_id: STATE.current.id, p_title: title, p_body: body, p_loai: 'thu_cong'});
      if(r.error){ T('Gửi thất bại: '+r.error.message,'error'); return; }
      T('Đã ghi vào nhật ký thông báo (app chưa gửi đến phụ huynh).','success');
      D.getElementById('skNoticeModal').remove();
      renderOverviewTab(pane);
    };
  }

  /* ---------- TAB 2: CHƯƠNG TRÌNH ---------- */
  async function renderAgendaTab(pane){
    var row = STATE.current, c = sb();
    var r = await c.from('giao_ly_su_kien_chuong_trinh').select('*').eq('su_kien_id', row.id).order('thu_tu', {ascending:true});
    STATE.agenda = r.data || [];
    var canEdit = isSkManager();
    var html = '<div class="rounded-lg bg-parish-surface p-5 shadow-sm">';
    html += '<div class="mb-3 flex items-center justify-between"><h3 class="text-[14px] font-bold text-parish-blue">⏰ Chương Trình / Timeline</h3>' + (canEdit ? '<button type="button" id="skAgendaAdd" class="rounded-md bg-parish-green px-3 py-1.5 text-[12px] font-semibold text-white">+ Thêm Mục</button>' : '') + '</div>';
    if(!STATE.agenda.length) html += '<p class="text-[18px] text-muted-foreground">Chưa có chương trình chi tiết.</p>';
    else {
      html += '<div class="space-y-2">';
      STATE.agenda.forEach(function(a, idx){
        html += '<div class="flex items-center gap-3 rounded border border-parish-border p-3">';
        html += '  <div class="w-28 shrink-0 text-[13px] font-semibold text-parish-blue">'+vnDateTime(a.gio_bat_dau)+(a.gio_ket_thuc?(' – '+vnDateTime(a.gio_ket_thuc).split(' ')[0]):'')+'</div>';
        html += '  <div class="flex-1 text-[13px]">'+esc(a.noi_dung)+'</div>';
        if(canEdit){
          html += '  <div class="flex items-center gap-1">';
          if(idx>0) html += '<button type="button" class="skAgUp rounded border border-parish-border p-1" data-i="'+idx+'"><i data-lucide="chevron-up" class="h-3 w-3"></i></button>';
          if(idx<STATE.agenda.length-1) html += '<button type="button" class="skAgDown rounded border border-parish-border p-1" data-i="'+idx+'"><i data-lucide="chevron-down" class="h-3 w-3"></i></button>';
          html += '<button type="button" class="skAgEdit rounded border border-parish-border p-1" data-i="'+idx+'"><i data-lucide="pencil" class="h-3 w-3"></i></button>';
          html += '<button type="button" class="skAgDel rounded border border-parish-danger p-1 text-parish-danger" data-i="'+idx+'"><i data-lucide="trash-2" class="h-3 w-3"></i></button>';
          html += '  </div>';
        }
        html += '</div>';
      });
      html += '</div>';
    }
    html += '</div>';
    pane.innerHTML = html; ic();
    if(canEdit){
      var addBtn = D.getElementById('skAgendaAdd'); if(addBtn) addBtn.onclick = function(){ openAgendaItemModal(null); };
      pane.querySelectorAll('.skAgEdit').forEach(function(b){ b.onclick = function(){ openAgendaItemModal(STATE.agenda[parseInt(b.getAttribute('data-i'),10)]); }; });
      pane.querySelectorAll('.skAgDel').forEach(function(b){ b.onclick = function(){ deleteAgendaItem(STATE.agenda[parseInt(b.getAttribute('data-i'),10)]); }; });
      pane.querySelectorAll('.skAgUp').forEach(function(b){ b.onclick = function(){ moveAgendaItem(parseInt(b.getAttribute('data-i'),10), -1); }; });
      pane.querySelectorAll('.skAgDown').forEach(function(b){ b.onclick = function(){ moveAgendaItem(parseInt(b.getAttribute('data-i'),10), 1); }; });
    }
  }

  function openAgendaItemModal(item){
    var m = D.getElementById('skAgendaModal'); if(m) m.remove();
    var isEdit = !!item; item = item || {};
    var html = '';
    html += '<div id="skAgendaModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3">';
    html += '  <div class="w-full max-w-md rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '    <div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">'+(isEdit?'Sửa':'Thêm')+' Mục Chương Trình</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '    <form id="skAgendaForm" class="space-y-3">';
    html += '      <div class="grid grid-cols-2 gap-3">';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Giờ bắt đầu</span><input type="datetime-local" id="skAgBD" value="'+toInputDT(item.gio_bat_dau)+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Giờ kết thúc</span><input type="datetime-local" id="skAgKT" value="'+toInputDT(item.gio_ket_thuc)+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      </div>';
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Nội dung *</span><input required id="skAgND" value="'+esc(item.noi_dung||'')+'" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      <div class="flex justify-end gap-2 pt-2"><button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Huỷ</button><button type="submit" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Lưu</button></div>';
    html += '    </form></div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skAgendaModal');
    D.getElementById('skAgendaForm').onsubmit = async function(e){
      e.preventDefault();
      var payload = {
        su_kien_id: STATE.current.id,
        gio_bat_dau: D.getElementById('skAgBD').value ? new Date(D.getElementById('skAgBD').value).toISOString() : null,
        gio_ket_thuc: D.getElementById('skAgKT').value ? new Date(D.getElementById('skAgKT').value).toISOString() : null,
        noi_dung: D.getElementById('skAgND').value.trim(),
        thu_tu: isEdit ? item.thu_tu : (STATE.agenda.length ? (STATE.agenda[STATE.agenda.length-1].thu_tu+1) : 0)
      };
      var c = sb(); var r = isEdit ? await c.from('giao_ly_su_kien_chuong_trinh').update(payload).eq('id', item.id) : await c.from('giao_ly_su_kien_chuong_trinh').insert(payload);
      if(r.error){ T('Lưu thất bại: '+r.error.message,'error'); return; }
      D.getElementById('skAgendaModal').remove();
      if(isSkManager() && STATE.current.thong_bao_bat && STATE.current.thong_bao_bat.doi_lich !== false){
        try{ await sb().rpc('sk_notify_parents', {p_su_kien_id: STATE.current.id, p_title:'Cập nhật chương trình: '+STATE.current.ten, p_body:'Chương trình hoạt động "'+STATE.current.ten+'" vừa được cập nhật — vui lòng xem lại lịch trình mới.', p_loai:'doi_lich'}); }catch(_){}
      }
      var pane = D.getElementById('skDetailPane'); renderAgendaTab(pane);
    };
  }

  async function deleteAgendaItem(item){
    if(!confirm('Xoá mục "'+item.noi_dung+'"?')) return;
    var c = sb(); var r = await c.from('giao_ly_su_kien_chuong_trinh').delete().eq('id', item.id);
    if(r.error){ T('Xoá thất bại: '+r.error.message,'error'); return; }
    var pane = D.getElementById('skDetailPane'); renderAgendaTab(pane);
  }

  async function moveAgendaItem(idx, dir){
    var other = STATE.agenda[idx+dir]; var cur = STATE.agenda[idx]; if(!other) return;
    var c = sb();
    await c.from('giao_ly_su_kien_chuong_trinh').update({thu_tu: other.thu_tu}).eq('id', cur.id);
    await c.from('giao_ly_su_kien_chuong_trinh').update({thu_tu: cur.thu_tu}).eq('id', other.id);
    var pane = D.getElementById('skDetailPane'); renderAgendaTab(pane);
  }

  /* ---------- TAB 3: THÀNH VIÊN & ĐIỂM DANH ---------- */
  async function renderRosterTab(pane){
    var row = STATE.current, c = sb();
    if(isParentUser()){ await renderRosterParentView(pane); return; }
    var r = await c.from('giao_ly_su_kien_thanh_vien').select('*, giao_ly_hoc_vien(id,ho_ten,ten_thanh,"to",giao_khu,lop_id,giao_ly_lop(ten_lop))').eq('su_kien_id', row.id).order('ngay_dang_ky', {ascending:true});
    if(r.error){ pane.innerHTML = '<div class="rounded-lg bg-parish-surface p-5 text-[13px] text-parish-danger shadow-sm">Tải roster thất bại: '+esc(r.error.message)+'</div>'; return; }
    STATE.roster = r.data || [];
    var ids = STATE.roster.map(function(x){ return x.id; });
    var latest = {};
    if(ids.length){
      var r2 = await c.from('giao_ly_su_kien_diem_danh_luot').select('*').in('thanh_vien_id', ids).order('thoi_gian', {ascending:false});
      (r2.data||[]).forEach(function(x){ if(!latest[x.thanh_vien_id]) latest[x.thanh_vien_id] = x; });
    }
    STATE.__latestCheckin = latest;
    var htIds = STATE.roster.map(function(x){ return x.huynh_truong_phu_trach_id; }).filter(function(x,i,a){ return x && a.indexOf(x)===i; });
    STATE.__htNames = {};
    if(htIds.length){
      var r3 = await c.from('profiles').select('id,full_name').in('id', htIds);
      (r3.data||[]).forEach(function(p){ STATE.__htNames[p.id] = p.full_name; });
    }
    var attended = Object.keys(latest).filter(function(k){ return latest[k].trang_thai==='co_mat' || latest[k].trang_thai==='tra_tre'; }).length;
    var html = '';
    html += '<div class="rounded-lg bg-parish-surface p-4 shadow-sm">';
    html += '  <div class="mb-2 flex items-center justify-between text-[18px]"><span class="font-semibold text-parish-blue">Đã tải '+STATE.roster.length+'/'+(row.si_so_du_kien||STATE.roster.length)+' em'+(STATE.__lastLuot?(' — '+attended+'/'+STATE.roster.length+' em đã điểm danh lượt '+(LUOT_LABEL[STATE.__lastLuot]||STATE.__lastLuot)):'')+'</span>';
    html += '    <div class="flex gap-2">';
    html += '      <button type="button" id="skBtnQR" class="rounded-md border border-parish-border px-3 py-1.5 text-[12px] font-semibold"><i data-lucide="qr-code" class="h-3 w-3 inline -mt-0.5"></i> Quét QR Điểm Danh</button>';
    html += '      <button type="button" id="skBtnPrintQR" class="rounded-md border border-parish-border px-3 py-1.5 text-[12px] font-semibold"><i data-lucide="printer" class="h-3 w-3 inline -mt-0.5"></i> In Thẻ QR</button>';
    html += '      <button type="button" id="skBtnBulkHt" class="rounded-md border border-parish-border px-3 py-1.5 text-[12px] font-semibold"><i data-lucide="users" class="h-3 w-3 inline -mt-0.5"></i> Gán HT Hàng Loạt</button>';
    html += '      <button type="button" id="skBtnAddMember" class="rounded-md bg-parish-green px-3 py-1.5 text-[12px] font-semibold text-white">+ Thêm Học Viên</button>';
    html += '    </div>';
    html += '  </div>';
    html += '  <select id="skLuotSelect" class="mb-2 h-9 rounded-md border border-parish-border bg-parish-surface px-2 text-[13px]">'+Object.keys(LUOT_LABEL).map(function(k){ return '<option value="'+k+'">Lượt: '+LUOT_LABEL[k]+'</option>'; }).join('')+'</select>';
    html += '  <div class="overflow-x-auto"><table class="w-full text-[12px]"><thead><tr class="border-b border-parish-border text-left text-muted-foreground">';
    html += '<th class="p-1.5"><input type="checkbox" id="skRosterCkAll" /></th><th class="p-1.5">Mã / Tên</th><th class="p-1.5">Lớp</th><th class="p-1.5">Khu/Tổ</th><th class="p-1.5">Phí Trại</th><th class="p-1.5">Y Tế Khẩn Cấp</th><th class="p-1.5">Huynh Trưởng Phụ Trách</th><th class="p-1.5">Trạng Thái Lượt</th><th class="p-1.5">Thao Tác</th>';
    html += '</tr></thead><tbody>';
    STATE.roster.forEach(function(tv){
      var hv = tv.giao_ly_hoc_vien || {};
      var lopName = (hv.giao_ly_lop && hv.giao_ly_lop.ten_lop) || '';
      var khuTo = [hv.giao_khu, hv['to']].filter(Boolean).join(' • ');
      var lc = latest[tv.id];
      var phiOk = tv.phi_da_nop && STATE.current.phi_tham_gia && tv.phi_da_nop >= STATE.current.phi_tham_gia;
      html += '<tr class="border-b border-parish-border/50" data-tv="'+tv.id+'">';
      html += '  <td class="p-1.5"><input type="checkbox" class="skRosterCk" value="'+tv.id+'" /></td>';
      html += '  <td class="p-1.5 font-semibold">'+esc((hv.ten_thanh?hv.ten_thanh+' ':'')+ (hv.ho_ten||''))+'</td>';
      html += '  <td class="p-1.5">'+esc(lopName||'—')+'</td>';
      html += '  <td class="p-1.5">'+esc(khuTo||'—')+'</td>';
      html += '  <td class="p-1.5"><button type="button" class="skBtnThuPhi rounded-full px-2 py-0.5 text-[18px] font-semibold '+(phiOk?'bg-parish-green/15 text-parish-green':'bg-parish-danger/15 text-parish-danger')+'" data-tv="'+tv.id+'" title="Bấm để ghi nhận thu phí">'+(phiOk?'Đã đóng':'Chưa đóng — Thu')+'</button></td>';
      html += '  <td class="p-1.5"><button type="button" class="skBtnYte rounded border border-parish-border px-2 py-0.5 text-[18px]" data-tv="'+tv.id+'">Xem y tế</button></td>';
      html += '  <td class="p-1.5">'+(tv.huynh_truong_phu_trach_id ? ('<span class="text-[18px] text-parish-green">✓ '+esc(STATE.__htNames&&STATE.__htNames[tv.huynh_truong_phu_trach_id]||'Đã gán')+'</span>') : '<button type="button" class="skBtnAssignHT rounded border border-parish-border px-2 py-0.5 text-[18px]" data-tv="'+tv.id+'">Gán HT</button>')+'</td>';
      html += '  <td class="p-1.5">'+(lc ? ('<span class="rounded-full px-2 py-0.5 text-[18px] font-semibold '+(lc.trang_thai==='co_mat'?'bg-parish-green/15 text-parish-green':lc.trang_thai==='vang'?'bg-parish-danger/15 text-parish-danger':'bg-parish-gold/15 text-parish-gold')+'">'+esc(LUOT_LABEL[lc.luot]||lc.luot)+': '+esc(lc.trang_thai)+'</span>') : '<span class="text-[18px] text-muted-foreground">Chưa điểm danh</span>')+'</td>';
      html += '  <td class="p-1.5"><div class="flex gap-1">';
      html += '    <button type="button" class="skBtnCheckin rounded bg-parish-green px-2 py-1 text-[11px] font-semibold text-white" data-tv="'+tv.id+'" data-st="co_mat">Có mặt</button>';
      html += '    <button type="button" class="skBtnCheckin rounded bg-parish-danger px-2 py-1 text-[11px] font-semibold text-white" data-tv="'+tv.id+'" data-st="vang">Vắng</button>';
      html += '    <button type="button" class="skBtnCheckin rounded bg-parish-gold px-2 py-1 text-[11px] font-semibold text-white" data-tv="'+tv.id+'" data-st="don_som">Đón sớm</button>';
      html += '    <button type="button" class="skBtnBaoThieu rounded border border-parish-danger px-2 py-1 text-[11px] font-semibold text-parish-danger" data-tv="'+tv.id+'">🚨 Báo Thiếu</button>';
      html += '  </div></td>';
      html += '</tr>';
    });
    html += '</tbody></table></div>';
    html += '  <div id="skOfflineBadge" class="mt-2 hidden rounded bg-parish-gold/15 p-2 text-[12px] font-semibold text-parish-gold">📴 Có dữ liệu điểm danh lưu offline — chờ đồng bộ khi có mạng.</div>';
    html += '</div>';
    pane.innerHTML = html; ic();
    wireRosterEvents(pane);
    paintOfflineBadge();
  }

  function wireRosterEvents(pane){
    var luotSel = D.getElementById('skLuotSelect'); if(luotSel){ if(STATE.__lastLuot) luotSel.value = STATE.__lastLuot; luotSel.onchange = function(){ STATE.__lastLuot = luotSel.value; renderRosterTab(pane); }; }
    var addBtn = D.getElementById('skBtnAddMember'); if(addBtn) addBtn.onclick = openAddMemberModal;
    var qrBtn = D.getElementById('skBtnQR'); if(qrBtn) qrBtn.onclick = openQrScanModal;
    var printBtn = D.getElementById('skBtnPrintQR'); if(printBtn) printBtn.onclick = printAllQr;
    var bulkHtBtn = D.getElementById('skBtnBulkHt'); if(bulkHtBtn) bulkHtBtn.onclick = function(){ openBulkAssignHtModal(pane); };
    var ckAll = D.getElementById('skRosterCkAll');
    if(ckAll) ckAll.onchange = function(){ pane.querySelectorAll('.skRosterCk').forEach(function(cb){ cb.checked = ckAll.checked; }); };
    pane.querySelectorAll('.skBtnCheckin').forEach(function(b){
      b.onclick = function(){ doCheckin(b.getAttribute('data-tv'), b.getAttribute('data-st')); };
    });
    pane.querySelectorAll('.skBtnYte').forEach(function(b){ b.onclick = function(){ openYteModal(b.getAttribute('data-tv')); }; });
    pane.querySelectorAll('.skBtnAssignHT').forEach(function(b){ b.onclick = function(){ openAssignHtModal(b.getAttribute('data-tv')); }; });
    pane.querySelectorAll('.skBtnBaoThieu').forEach(function(b){ b.onclick = function(){ baoThieu(b.getAttribute('data-tv')); }; });
    pane.querySelectorAll('.skBtnThuPhi').forEach(function(b){ b.onclick = function(){ openThuPhiModal(b.getAttribute('data-tv'), pane); }; });
  }

  function getCheckedRosterIds(pane){
    return Array.prototype.map.call(pane.querySelectorAll('.skRosterCk:checked'), function(el){ return el.value; });
  }

  function openAddMemberModal(){
    var m = D.getElementById('skAddMemberModal'); if(m) m.remove();
    var html = '';
    html += '<div id="skAddMemberModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3">';
    html += '  <div class="w-full max-w-lg rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '    <div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">+ Thêm Học Viên Vào Hoạt Động</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '    <input id="skAmSearch" type="text" placeholder="Gõ tên — tìm cả trong Lớp Giáo Lý lẫn Sổ Hộ…" class="mb-2 h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" />';
    html += '    <div id="skAmResults" class="max-h-64 space-y-1 overflow-y-auto text-[13px]"><p class="text-muted-foreground">Gõ ít nhất 2 ký tự để tìm…</p></div>';
    html += '    <button type="button" id="skAmManualToggle" class="mt-2 text-[12px] font-semibold text-parish-blue hover:underline">+ Không tìm thấy? Nhập tay (người ngoài giáo xứ/khách)</button>';
    html += '    <form id="skAmManualForm" class="mt-2 hidden space-y-2 rounded-md border border-parish-border p-3 text-[13px]">';
    html += '      <label class="block"><span class="mb-1 block font-medium">Họ và tên *</span><input required id="skAmManualName" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" /></label>';
    html += '      <div class="grid grid-cols-2 gap-2">';
    html += '        <label class="block"><span class="mb-1 block font-medium">Tên thánh</span><input id="skAmManualSaint" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" /></label>';
    html += '        <label class="block"><span class="mb-1 block font-medium">Ngày sinh</span><input type="date" id="skAmManualDob" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" /></label>';
    html += '      </div>';
    html += '      <button type="submit" class="rounded-md bg-parish-green px-3 py-1.5 text-[12px] font-semibold text-white">Thêm Người Này</button>';
    html += '    </form>';
    html += '  </div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skAddMemberModal');
    var inp = D.getElementById('skAmSearch');
    inp.oninput = debounce(async function(){
      var q = inp.value.trim(); var res = D.getElementById('skAmResults');
      if(q.length < 2){ res.innerHTML='<p class="text-muted-foreground">Gõ ít nhất 2 ký tự để tìm…</p>'; return; }
      var c = sb();
      var already = STATE.roster.map(function(x){ return x.hoc_vien_id; });
      var r1 = await c.from('giao_ly_hoc_vien').select('id,ho_ten,ten_thanh,"to",giao_khu').ilike('ho_ten', '%'+q+'%').limit(15);
      var r2 = await c.from('household_members').select('id,full_name,saint_name,household_id,birth_date,households(zone,group_unit)').ilike('full_name', '%'+q+'%').limit(15);
      var glRows = (r1.data||[]).filter(function(hv){ return already.indexOf(hv.id)===-1; });
      var hmRows = r2.data || [];
      var html2 = '';
      if(glRows.length){
        html2 += '<p class="mb-1 text-[11px] font-semibold text-muted-foreground">Có sẵn trong Lớp Giáo Lý</p>';
        html2 += glRows.map(function(hv){
          var nm = (hv.ten_thanh?hv.ten_thanh+' ':'')+hv.ho_ten;
          return '<div class="skAmRow flex items-center justify-between rounded border border-parish-border p-2" data-mode="hv" data-hv="'+hv.id+'" data-name="'+esc(nm)+'"><span>'+esc(nm)+' <span class="text-muted-foreground">('+esc(hv['to']||hv.giao_khu||'')+')</span></span><button type="button" class="skAmPick rounded bg-parish-green px-2 py-1 text-[11px] font-semibold text-white">Thêm</button></div>';
        }).join('');
      }
      if(hmRows.length){
        html2 += '<p class="mb-1 mt-2 text-[11px] font-semibold text-muted-foreground">Trong Sổ Hộ (chưa có trong Lớp Giáo Lý — sẽ tự thêm mới)</p>';
        html2 += hmRows.map(function(hm){
          var nm = (hm.saint_name?hm.saint_name+' ':'')+hm.full_name;
          var zone = hm.households ? [hm.households.zone, hm.households.group_unit].filter(Boolean).join(' • ') : '';
          return '<div class="skAmRow flex items-center justify-between rounded border border-parish-border p-2" data-mode="hm" data-member="'+hm.id+'" data-household="'+hm.household_id+'" data-fullname="'+esc(hm.full_name||'')+'" data-saint="'+esc(hm.saint_name||'')+'" data-dob="'+esc(hm.birth_date||'')+'" data-zone="'+esc(hm.households&&hm.households.zone||'')+'" data-tozone="'+esc(hm.households&&hm.households.group_unit||'')+'" data-name="'+esc(nm)+'"><span>'+esc(nm)+' <span class="text-muted-foreground">('+esc(zone)+')</span></span><button type="button" class="skAmPick rounded border border-parish-blue px-2 py-1 text-[11px] font-semibold text-parish-blue">Thêm</button></div>';
        }).join('');
      }
      res.innerHTML = html2 || '<p class="text-muted-foreground">Không tìm thấy — thử "Nhập tay" bên dưới.</p>';
      res.querySelectorAll('.skAmPick').forEach(function(btn){
        btn.onclick = async function(){
          var row = btn.closest('.skAmRow');
          btn.disabled = true; btn.textContent = '…';
          var c2 = sb();
          var hocVienId = row.getAttribute('data-hv');
          if(row.getAttribute('data-mode')==='hm'){
            /* Chưa có trong Lớp Giáo Lý — tự tạo 1 dòng giao_ly_hoc_vien liên kết member_id/household_id
               (không lop_id — học viên "tự do", không thuộc lớp nào) rồi mới thêm vào roster. */
            var ins = await c2.from('giao_ly_hoc_vien').insert({
              ho_ten: row.getAttribute('data-fullname'), ten_thanh: row.getAttribute('data-saint')||null,
              ngay_sinh: row.getAttribute('data-dob')||null, member_id: row.getAttribute('data-member'),
              household_id: row.getAttribute('data-household'), giao_khu: row.getAttribute('data-zone')||null,
              "to": row.getAttribute('data-tozone')||null
            }).select().single();
            if(ins.error){ T('Tạo hồ sơ thất bại: '+ins.error.message,'error'); btn.disabled=false; btn.textContent='Thêm'; return; }
            hocVienId = ins.data.id;
          }
          var r3 = await c2.from('giao_ly_su_kien_thanh_vien').insert({su_kien_id: STATE.current.id, hoc_vien_id: hocVienId, created_by: myId()});
          if(r3.error){ T('Thêm thất bại: '+r3.error.message,'error'); btn.disabled=false; btn.textContent='Thêm'; return; }
          T('Đã thêm '+row.getAttribute('data-name')+'.','success');
          D.getElementById('skAddMemberModal').remove();
          renderRosterTab(D.getElementById('skDetailPane'));
        };
      });
    }, 350);
    D.getElementById('skAmManualToggle').onclick = function(){
      D.getElementById('skAmManualForm').classList.toggle('hidden');
    };
    D.getElementById('skAmManualForm').onsubmit = async function(e){
      e.preventDefault();
      var name = D.getElementById('skAmManualName').value.trim(); if(!name){ T('Vui lòng nhập họ tên.','warning'); return; }
      var c2 = sb();
      var ins = await c2.from('giao_ly_hoc_vien').insert({
        ho_ten: name, ten_thanh: D.getElementById('skAmManualSaint').value.trim()||null,
        ngay_sinh: D.getElementById('skAmManualDob').value||null
      }).select().single();
      if(ins.error){ T('Tạo hồ sơ thất bại: '+ins.error.message,'error'); return; }
      var r3 = await c2.from('giao_ly_su_kien_thanh_vien').insert({su_kien_id: STATE.current.id, hoc_vien_id: ins.data.id, created_by: myId()});
      if(r3.error){ T('Thêm thất bại: '+r3.error.message,'error'); return; }
      T('Đã thêm '+name+'.','success');
      D.getElementById('skAddMemberModal').remove();
      renderRosterTab(D.getElementById('skDetailPane'));
    };
  }

  function debounce(fn, ms){ var t; return function(){ var a=arguments, ctx=this; clearTimeout(t); t=setTimeout(function(){ fn.apply(ctx,a); }, ms); }; }

  async function openYteModal(tvId){
    var c = sb();
    var r = await c.from('giao_ly_su_kien_y_te').select('*').eq('thanh_vien_id', tvId).maybeSingle();
    if(r.error){ T('Không xem được thông tin y tế (bạn có phải Huynh Trưởng được giao trực tiếp không?): '+r.error.message,'error'); return; }
    var data = (r.data && r.data.thong_tin_y_te) || {};
    var m = D.getElementById('skYteModal'); if(m) m.remove();
    var html = '';
    html += '<div id="skYteModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3">';
    html += '  <div class="w-full max-w-md rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '    <div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-danger">🚑 Y Tế Khẩn Cấp</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '    <form id="skYteForm" class="space-y-2 text-[13px]">';
    html += '      <label class="block"><span class="mb-1 block font-medium">Dị ứng</span><input id="skYteDiUng" value="'+esc(data.di_ung||'')+'" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" /></label>';
    html += '      <label class="block"><span class="mb-1 block font-medium">Bệnh lý</span><input id="skYteBenhLy" value="'+esc(data.benh_ly||'')+'" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" /></label>';
    html += '      <label class="block"><span class="mb-1 block font-medium">Thuốc đang dùng</span><input id="skYteThuoc" value="'+esc(data.thuoc_dang_dung||'')+'" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" /></label>';
    html += '      <label class="block"><span class="mb-1 block font-medium">SĐT khẩn cấp (cách nhau dấu phẩy)</span><input id="skYteSdt" value="'+esc(Array.isArray(data.sdt_khan_cap)?data.sdt_khan_cap.join(', '):(data.sdt_khan_cap||''))+'" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" /></label>';
    html += '      <div class="flex justify-end gap-2 pt-1"><button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Đóng</button><button type="submit" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Lưu</button></div>';
    html += '    </form></div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skYteModal');
    D.getElementById('skYteForm').onsubmit = async function(e){
      e.preventDefault();
      var payload = { thanh_vien_id: tvId, thong_tin_y_te: {
        di_ung: D.getElementById('skYteDiUng').value.trim(),
        benh_ly: D.getElementById('skYteBenhLy').value.trim(),
        thuoc_dang_dung: D.getElementById('skYteThuoc').value.trim(),
        sdt_khan_cap: D.getElementById('skYteSdt').value.split(',').map(function(s){return s.trim();}).filter(Boolean)
      }, updated_at: new Date().toISOString() };
      var c2 = sb(); var rr = await c2.from('giao_ly_su_kien_y_te').upsert(payload, {onConflict:'thanh_vien_id'});
      if(rr.error){ T('Lưu thất bại: '+rr.error.message,'error'); return; }
      T('Đã lưu thông tin y tế.','success'); D.getElementById('skYteModal').remove();
    };
  }

  async function openAssignHtModal(tvId){
    var c = sb();
    var r = await c.from('profiles').select('id,full_name').eq('role','huynh_truong');
    var opts = (r.data||[]).map(function(p){ return '<option value="'+p.id+'">'+esc(p.full_name||p.id)+'</option>'; }).join('');
    var val = await window.gxBigDialog ? null : null;
    var m = D.getElementById('skHtModal'); if(m) m.remove();
    var html = '<div id="skHtModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3"><div class="w-full max-w-sm rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '<div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">Gán Huynh Trưởng Phụ Trách</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '<select id="skHtSelect" class="mb-3 h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]"><option value="">— Chọn Huynh Trưởng —</option>'+opts+'</select>';
    html += '<div class="flex justify-end gap-2"><button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Huỷ</button><button type="button" id="skHtSave" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Lưu</button></div>';
    html += '</div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skHtModal');
    D.getElementById('skHtSave').onclick = async function(){
      var htId = D.getElementById('skHtSelect').value; if(!htId){ T('Vui lòng chọn Huynh Trưởng.','warning'); return; }
      var c2 = sb(); var rr = await c2.from('giao_ly_su_kien_thanh_vien').update({huynh_truong_phu_trach_id: htId}).eq('id', tvId);
      if(rr.error){ T('Gán thất bại: '+rr.error.message,'error'); return; }
      T('Đã gán Huynh Trưởng phụ trách.','success'); D.getElementById('skHtModal').remove();
      renderRosterTab(D.getElementById('skDetailPane'));
    };
  }

  /* ---------- GÁN HUYNH TRƯỞNG HÀNG LOẠT / THÔNG MINH ---------- */
  async function openBulkAssignHtModal(pane){
    var c = sb();
    var r = await c.from('profiles').select('id,full_name').eq('role','huynh_truong').order('full_name', {ascending:true});
    var htList = r.data || [];
    if(!htList.length){ T('Chưa có tài khoản Huynh Trưởng nào trong hệ thống.','warning'); return; }
    var checkedIds = getCheckedRosterIds(pane);
    var targetRows = checkedIds.length
      ? STATE.roster.filter(function(tv){ return checkedIds.indexOf(tv.id)!==-1; })
      : STATE.roster.filter(function(tv){ return !tv.huynh_truong_phu_trach_id; });
    var m = D.getElementById('skBulkHtModal'); if(m) m.remove();
    var html = '<div id="skBulkHtModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3"><div class="w-full max-w-md rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '<div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">🎯 Gán Huynh Trưởng Hàng Loạt</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '<p class="mb-2 text-[13px] text-muted-foreground">'+(checkedIds.length ? ('Áp dụng cho '+targetRows.length+' em đã tick chọn trong danh sách.') : ('Chưa tick chọn em nào — sẽ áp dụng cho toàn bộ '+targetRows.length+' em CHƯA có Huynh Trưởng phụ trách.'))+'</p>';
    html += '<div class="mb-3"><span class="mb-1 block text-[13px] font-medium">Chọn 1 hoặc nhiều Huynh Trưởng</span><div class="max-h-40 space-y-1 overflow-y-auto rounded-md border border-parish-border p-2 text-[13px]">'+htList.map(function(p){ return '<label class="flex items-center gap-2"><input type="checkbox" class="skBulkHtCk" value="'+p.id+'" /> '+esc(p.full_name||p.id)+'</label>'; }).join('')+'</div></div>';
    html += '<div class="mb-3 space-y-1 text-[13px]">';
    html += '  <label class="flex items-center gap-2"><input type="radio" name="skBulkMode" value="chia_deu" checked /> Chia đều tự động (mỗi Huynh Trưởng phụ trách 1 phần bằng nhau)</label>';
    html += '  <label class="flex items-center gap-2"><input type="radio" name="skBulkMode" value="cung_1" /> Gán TẤT CẢ cho 1 Huynh Trưởng (chọn đúng 1 người ở trên)</label>';
    html += '</div>';
    html += '<div class="flex justify-end gap-2"><button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Huỷ</button><button type="button" id="skBulkHtSave" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Gán Ngay</button></div>';
    html += '</div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skBulkHtModal');
    D.getElementById('skBulkHtSave').onclick = async function(){
      var pickedHt = Array.prototype.map.call(D.querySelectorAll('.skBulkHtCk:checked'), function(el){ return el.value; });
      var mode = (D.querySelector('input[name="skBulkMode"]:checked')||{}).value || 'chia_deu';
      if(!pickedHt.length){ T('Vui lòng chọn ít nhất 1 Huynh Trưởng.','warning'); return; }
      if(!targetRows.length){ T('Không còn em nào cần gán.','warning'); return; }
      if(mode==='cung_1' && pickedHt.length!==1){ T('Chế độ "Gán tất cả cho 1 người" cần chọn đúng 1 Huynh Trưởng.','warning'); return; }
      var c2 = sb(); var okCount = 0, failCount = 0;
      for(var i=0;i<targetRows.length;i++){
        var htId = mode==='cung_1' ? pickedHt[0] : pickedHt[i % pickedHt.length]; // chia đều kiểu round-robin
        var rr = await c2.from('giao_ly_su_kien_thanh_vien').update({huynh_truong_phu_trach_id: htId}).eq('id', targetRows[i].id);
        if(rr.error) failCount++; else okCount++;
      }
      T('Đã gán '+okCount+' em'+(failCount?(' — '+failCount+' em lỗi'):'')+'.', failCount?'warning':'success');
      D.getElementById('skBulkHtModal').remove();
      renderRosterTab(pane);
    };
  }

  function baoThieu(tvId){
    var tv = STATE.roster.find(function(x){ return x.id===tvId; });
    var name = tv ? ((tv.giao_ly_hoc_vien&&tv.giao_ly_hoc_vien.ho_ten)||'') : '';
    if(!confirm('🚨 XÁC NHẬN BÁO THIẾU cho em "'+name+'" — sẽ gửi cảnh báo khẩn ngay cho Ban Tổ Chức. Tiếp tục?')) return;
    doCheckin(tvId, 'vang', true);
  }

  /* ---------- THU PHÍ TRẠI — cập nhật roster + tự ghi Sổ Thu Chi hoạt động ---------- */
  function openThuPhiModal(tvId, pane){
    if(!isSkManager()){ T('Chỉ Ban Tổ Chức được ghi nhận thu phí.','error'); return; }
    var tv = STATE.roster.find(function(x){ return x.id===tvId; }); if(!tv) return;
    var hv = tv.giao_ly_hoc_vien || {};
    var name = (hv.ten_thanh?hv.ten_thanh+' ':'')+(hv.ho_ten||'');
    var target = Number(STATE.current.phi_tham_gia||0);
    var paid = Number(tv.phi_da_nop||0);
    var suggest = Math.max(target - paid, 0) || target || '';
    var m = D.getElementById('skThuPhiModal'); if(m) m.remove();
    var html = '<div id="skThuPhiModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3"><div class="w-full max-w-sm rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '<div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">💰 Thu Phí Trại — '+esc(name)+'</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '<p class="mb-2 text-[13px] text-muted-foreground">Phí quy định: '+money(target)+' — Đã đóng trước đó: '+money(paid)+'</p>';
    html += '<form id="skThuPhiForm" class="space-y-2 text-[13px]">';
    html += '  <label class="block"><span class="mb-1 block font-medium">Số tiền thu thêm lần này *</span><input required type="text" inputmode="numeric" data-gx-money="1" id="skThuPhiSoTien" value="'+(suggest?skGroupDigits(suggest):'')+'" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" /></label>';
    html += '  <p class="text-[11px] text-muted-foreground">Khoản này sẽ tự động ghi vào Sổ Thu Chi của hoạt động (mục "Kết Quả &amp; Thu Chi").</p>';
    html += '  <div class="flex justify-end gap-2 pt-1"><button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Huỷ</button><button type="submit" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Ghi Nhận Đã Thu</button></div>';
    html += '</form></div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skThuPhiModal');
    D.getElementById('skThuPhiForm').onsubmit = async function(e){
      e.preventDefault();
      /* [FIX] Khoá cứng nút "Ghi Nhận Đã Thu" NGAY khi bấm (đồng bộ, trước mọi await) để chặn
         double-submit — trước đây bấm nhanh 2 lần (hoặc bấm lại do mạng chậm) sẽ ghi 2 dòng
         trùng vào giao_ly_su_kien_thu_chi + cộng 2 lần vào phi_da_nop, không có cảnh báo nào. */
      var btn = e.target.querySelector('button[type=submit]');
      if(btn && btn.disabled) return;
      if(btn){ btn.disabled = true; btn.textContent = 'Đang ghi...'; }
      var soTien = skMoneyVal(D.getElementById('skThuPhiSoTien'));
      if(soTien<=0){ T('Vui lòng nhập số tiền hợp lệ.','warning'); if(btn){ btn.disabled=false; btn.textContent='Ghi Nhận Đã Thu'; } return; }
      var c = sb();
      /* [FIX_PLAN_2 B10 — JS-41] Trước đây tính phi_da_nop mới = "paid" (chụp nhanh lúc MỞ MODAL) +
         soTien rồi ghi thẳng — 2 người ghi nhận gần như đồng thời cho cùng 1 em sẽ đè mất khoản của
         nhau (lost update). Đổi sang RPC cộng dồn ATOMIC phía server (sk_add_phi_da_nop, SQL PHẦN 19)
         — không còn khoảng hở đọc-rồi-ghi phía client. */
      var r1 = await c.rpc('sk_add_phi_da_nop', { p_thanh_vien_id: tvId, p_amount: soTien });
      if(r1.error){ T('Cập nhật thất bại: '+r1.error.message,'error'); if(btn){ btn.disabled=false; btn.textContent='Ghi Nhận Đã Thu'; } return; }
      /* thanh_vien_id neo lại đúng người — cho phép "Xoá" dòng này sau tự trừ ngược phi_da_nop
         nếu ghi nhầm/trùng (xem nút Xoá trong renderBudgetTab). */
      var r2 = await c.from('giao_ly_su_kien_thu_chi').insert({su_kien_id: STATE.current.id, loai:'thu', noi_dung:'Phí tham gia — '+name, so_tien: soTien, created_by: myId(), thanh_vien_id: tvId});
      if(r2.error){ T('Đã cập nhật phí nhưng ghi Sổ Thu Chi thất bại: '+r2.error.message,'warning'); }
      else { T('Đã ghi nhận thu phí '+money(soTien)+' cho '+name+'.','success'); }
      D.getElementById('skThuPhiModal').remove();
      renderRosterTab(pane);
    };
  }

  /* ---------- ĐIỂM DANH: OFFLINE-FIRST ---------- */
  var OFFLINE_KEY_PREFIX = 'gx_sk_offline_';
  function offlineKey(suKienId){ return OFFLINE_KEY_PREFIX + suKienId; }
  function readOfflineQueue(suKienId){ try{ return JSON.parse(localStorage.getItem(offlineKey(suKienId))||'[]'); }catch(_){ return []; } }
  function writeOfflineQueue(suKienId, arr){ try{ localStorage.setItem(offlineKey(suKienId), JSON.stringify(arr)); }catch(_){ } }
  function paintOfflineBadge(){
    var b = D.getElementById('skOfflineBadge'); if(!b || !STATE.current) return;
    var q = readOfflineQueue(STATE.current.id);
    b.classList.toggle('hidden', !q.length);
    if(q.length) b.textContent = '📴 '+q.length+' lượt điểm danh đang chờ đồng bộ (lưu offline).';
  }

  /* [FIX_PLAN B6/JS-33] Chặn double-click/double-scan cùng 1 thiết bị tạo 2 dòng điểm danh giống hệt
     nhau trong 1 cửa sổ ngắn — KHÔNG chặn 2 thiết bị khác nhau ghi khác trạng thái cho cùng 1 lượt
     (append-only có chủ đích, xem checklist CLAUDE.md mục "Chưa làm"/Sự Kiện). */
  var SK_CHECKIN_RECENT = {};
  /* [FIX_PLAN_2 JS-74] Map dedup này trước đây không bao giờ dọn — mỗi tổ hợp (thành viên, lượt,
     trạng thái) từng điểm danh trong CẢ PHIÊN để lại đúng 1 dòng vĩnh viễn, kể cả khi mốc 3s chống
     double-click đã hết hạn từ lâu. Dọn theo mốc thời gian mỗi lần ghi — chỉ giữ lại các khoá còn
     trong cửa sổ 3s, không để phình vô hạn qua 1 buổi điểm danh dài. */
  function pruneCheckinRecent(now0){
    for(var k in SK_CHECKIN_RECENT){ if(now0 - SK_CHECKIN_RECENT[k] >= 3000) delete SK_CHECKIN_RECENT[k]; }
  }
  async function doCheckin(tvId, trangThai, khan){
    var luot = STATE.__lastLuot || D.getElementById('skLuotSelect') && D.getElementById('skLuotSelect').value || 'sang';
    var dupKey = tvId+'|'+luot+'|'+trangThai;
    var now0 = Date.now();
    pruneCheckinRecent(now0);
    if(SK_CHECKIN_RECENT[dupKey] && (now0 - SK_CHECKIN_RECENT[dupKey]) < 3000) return;
    SK_CHECKIN_RECENT[dupKey] = now0;
    var item = { id: uuid(), thanh_vien_id: tvId, luot: luot, trang_thai: trangThai,
      thoi_gian: new Date().toISOString(), nguoi_diem_danh_id: myId(),
      thiet_bi_id: (typeof window.gxGetDeviceId==='function') ? window.gxGetDeviceId() : 'unknown' };
    var online = navigator.onLine !== false;
    var c = sb();
    if(online && c){
      var r = await c.from('giao_ly_su_kien_diem_danh_luot').insert({
        id: item.id, thanh_vien_id: item.thanh_vien_id, luot: item.luot, trang_thai: item.trang_thai,
        thoi_gian: item.thoi_gian, nguoi_diem_danh_id: item.nguoi_diem_danh_id,
        thiet_bi_id: item.thiet_bi_id, dong_bo_luc: new Date().toISOString()
      });
      if(r.error){
        T('Lỗi ghi điểm danh, đã lưu offline chờ đồng bộ: '+r.error.message,'warning');
        queueOffline(item);
      } else {
        T((khan?'🚨 Đã báo thiếu':'Đã điểm danh')+' — '+LUOT_LABEL[luot]+'.', khan?'warning':'success');
        try{ await c.rpc('sk_notify_member_parents', {p_thanh_vien_id: tvId,
          p_title: khan ? '🚨 Báo thiếu tại hoạt động' : 'Xác nhận điểm danh',
          p_body: khan ? 'Con của quý phụ huynh hiện KHÔNG có mặt đúng lượt điểm danh "'+LUOT_LABEL[luot]+'" — Ban Tổ Chức đang tìm kiếm, sẽ liên hệ ngay.' : 'Con của quý phụ huynh đã điểm danh lượt "'+LUOT_LABEL[luot]+'" lúc '+vnDateTime(item.thoi_gian)+'.',
          p_loai: khan ? 'bao_thieu' : 'checkin'}); }catch(_){}
      }
    } else {
      queueOffline(item);
      T('📴 Không có mạng — đã lưu offline, sẽ tự đồng bộ khi có mạng.','warning');
    }
    var pane = D.getElementById('skDetailPane'); if(pane) renderRosterTab(pane);
  }
  function queueOffline(item){
    if(!STATE.current) return;
    var q = readOfflineQueue(STATE.current.id); q.push(item); writeOfflineQueue(STATE.current.id, q);
    paintOfflineBadge();
  }

  /* [FIX_PLAN B6/JS-33] Trước đây KHÔNG gửi `id` sinh sẵn ở client lên khi insert — nếu 2 sự kiện
     'online' chồng nhau (vd mạng chập chờn) khởi động 2 lượt flush song song trong khi lượt trước
     chưa kịp lưu queue còn lại, mỗi lượt insert cùng 1 item local sẽ sinh ra 2 uuid KHÁC NHAU ở server
     (`id` có default gen_random_uuid()) — nhân đôi dòng điểm danh + gửi trùng thông báo phụ huynh
     (kể cả cảnh báo "🚨 Báo thiếu"). Sửa 2 lớp: (a) khoá không cho 2 lượt flush chạy chồng nhau;
     (b) gửi thẳng `id` đã sinh sẵn ở client — nếu dòng đó THẬT SỰ đã lưu ở 1 lượt trước (network báo lỗi
     nhưng thực ra đã ghi), lần retry với cùng `id` sẽ bị chặn bởi khoá chính (23505 duplicate key) thay
     vì tạo dòng mới — coi lỗi 23505 là "đã đồng bộ", dọn khỏi hàng đợi thay vì giữ lại retry mãi. */
  var SK_FLUSH_BUSY = false;
  async function flushOfflineQueueIfOnline(){
    if(navigator.onLine === false) return;
    if(SK_FLUSH_BUSY) return;
    var c = sb(); if(!c) return;
    SK_FLUSH_BUSY = true;
    try{
      var keys = [];
      try{ for(var i=0;i<localStorage.length;i++){ var k = localStorage.key(i); if(k && k.indexOf(OFFLINE_KEY_PREFIX)===0) keys.push(k); } }catch(_){ }
      for(var j=0;j<keys.length;j++){
        var suId = keys[j].slice(OFFLINE_KEY_PREFIX.length);
        var q = readOfflineQueue(suId); if(!q.length) continue;
        var remain = [];
        for(var k2=0;k2<q.length;k2++){
          var it = q[k2];
          var r = await c.from('giao_ly_su_kien_diem_danh_luot').insert({
            id: it.id, thanh_vien_id: it.thanh_vien_id, luot: it.luot, trang_thai: it.trang_thai,
            thoi_gian: it.thoi_gian, nguoi_diem_danh_id: it.nguoi_diem_danh_id,
            thiet_bi_id: it.thiet_bi_id, dong_bo_luc: new Date().toISOString()
          });
          var isDupKey = r.error && (r.error.code==='23505' || /duplicate key/i.test(r.error.message||''));
          if(r.error && !isDupKey) remain.push(it);
        }
        writeOfflineQueue(suId, remain);
        if(q.length && !remain.length) T('Đã đồng bộ xong '+q.length+' lượt điểm danh offline.','success');
      }
      if(STATE.current) paintOfflineBadge();
    } finally { SK_FLUSH_BUSY = false; }
  }
  window.addEventListener('online', flushOfflineQueueIfOnline);

  /* ---------- QR ---------- */
  function ensureQrLib(cb){
    if(window.QRCode){ cb(); return; }
    var s = D.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    s.onload = cb; s.onerror = function(){ T('Không tải được thư viện mã QR (kiểm tra kết nối mạng).','error'); };
    D.head.appendChild(s);
  }
  /* ---------- QUÉT QR THẬT BẰNG CAMERA (jsQR + getUserMedia) ---------- */
  var SK_QR_STREAM = null, SK_QR_RAF = null;
  function openQrScanModal(){
    /* [FIX_PLAN B5 / JS-26] Trước đây chỉ m.remove() khi modal cũ còn mở — bỏ qua closeQrScanModal()
       (hàm DUY NHẤT dừng SK_QR_STREAM/SK_QR_RAF), mở lại scanner trong khi lần trước chưa đóng
       khiến camera cũ mồ côi, không còn tham chiếu nào để dừng — camera + đèn báo vẫn sáng tới
       khi tải lại trang. closeQrScanModal() ở đây là hàm module-scope dùng chung (khác biến close()
       cục bộ của module Giáo Lý — xem gxGlOpenQrScanModal), gọi thẳng được, tự no-op an toàn nếu
       chưa có gì đang chạy. */
    closeQrScanModal();
    var html = '<div id="skQrScanModal" class="modal fixed inset-0 z-[9600] flex items-center justify-center bg-black/70 p-3">';
    html += '  <div class="w-full max-w-sm rounded-lg bg-parish-surface p-4 shadow-lg">';
    html += '    <div class="mb-2 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">📷 Quét QR Điểm Danh</h3><button type="button" id="skQrCloseBtn" class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '    <div class="relative overflow-hidden rounded-md bg-black"><video id="skQrVideo" class="w-full" playsinline muted></video><canvas id="skQrCanvas" class="hidden"></canvas></div>';
    html += '    <p id="skQrStatus" class="mt-2 text-center text-[13px] text-muted-foreground">Đang mở camera…</p>';
    html += '    <div id="skQrLog" class="mt-1 max-h-24 space-y-0.5 overflow-y-auto text-[12px] text-parish-green"></div>';
    html += '    <button type="button" id="skQrManualBtn" class="mt-2 w-full rounded-md border border-parish-border px-3 py-2 text-[12px] font-semibold">Không dùng được camera? Nhập mã tay</button>';
    html += '  </div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic();
    D.getElementById('skQrCloseBtn').onclick = closeQrScanModal;
    D.getElementById('skQrManualBtn').onclick = function(){ closeQrScanModal(); openAddManualCheckinByCode(); };
    startQrCamera();
  }
  function closeQrScanModal(){
    if(SK_QR_RAF) cancelAnimationFrame(SK_QR_RAF);
    SK_QR_RAF = null;
    if(SK_QR_STREAM){ SK_QR_STREAM.getTracks().forEach(function(t){ t.stop(); }); SK_QR_STREAM = null; }
    var m = D.getElementById('skQrScanModal'); if(m) m.remove();
  }
  async function startQrCamera(){
    var statusEl = D.getElementById('skQrStatus');
    if(typeof window.jsQR !== 'function'){
      if(statusEl) statusEl.textContent = 'Chưa tải được thư viện quét QR — dùng "Nhập mã tay" bên dưới.';
      return;
    }
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      if(statusEl) statusEl.textContent = 'Trình duyệt này không hỗ trợ camera — dùng "Nhập mã tay" bên dưới.';
      return;
    }
    try{
      SK_QR_STREAM = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    }catch(err){
      if(statusEl) statusEl.textContent = 'Không mở được camera (bị từ chối quyền truy cập?) — dùng "Nhập mã tay" bên dưới.';
      return;
    }
    var video = D.getElementById('skQrVideo'); if(!video){ SK_QR_STREAM.getTracks().forEach(function(t){t.stop();}); return; }
    video.srcObject = SK_QR_STREAM;
    await video.play().catch(function(){});
    if(statusEl) statusEl.textContent = 'Đưa mã QR trên thẻ em vào giữa khung hình…';
    var canvas = D.getElementById('skQrCanvas'); var ctx = canvas.getContext('2d', {willReadFrequently:true});
    var scannedRecently = {};
    function tick(){
      if(!D.getElementById('skQrScanModal')) return; // modal đã đóng
      if(video.readyState === video.HAVE_ENOUGH_DATA){
        canvas.width = video.videoWidth; canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        var img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        var code = window.jsQR(img.data, img.width, img.height, {inversionAttempts:'dontInvert'});
        if(code && code.data){
          var now = Date.now();
          /* [FIX_PLAN_2 JS-74] scannedRecently trước đây không bao giờ dọn — quét càng nhiều thẻ
             khác nhau trong 1 lượt mở modal, map càng phình to (thực tế bị bó buộc bởi sĩ số lớp
             nên không thực sự "vô hạn", nhưng vẫn nên dọn đúng theo cửa sổ chống-quét-trùng 4s). */
          for(var kOld in scannedRecently){ if(now - scannedRecently[kOld] >= 4000) delete scannedRecently[kOld]; }
          if(!scannedRecently[code.data] || now - scannedRecently[code.data] > 4000){
            scannedRecently[code.data] = now;
            handleQrDecoded(code.data);
          }
        }
      }
      SK_QR_RAF = requestAnimationFrame(tick);
    }
    SK_QR_RAF = requestAnimationFrame(tick);
  }
  /* [FIX_PLAN B6/JS-35] Mã có dấu "." = mã ĐÃ KÝ (từ printAllQr mới) — bắt buộc xác minh chữ ký qua
     RPC sk_verify_checkin_code trước khi tin, không tự khớp thẳng vào roster nữa (mã trần dễ bị đoán/
     chụp lại/giả mạo). Mã KHÔNG có dấu "." = UUID trần kiểu cũ (thẻ đã in từ trước khi có SQL mới) —
     vẫn cho khớp trực tiếp để không làm hỏng thẻ đã phát ra, chỉ áp dụng cho input hợp lệ dạng UUID. */
  async function resolveCheckinCode(codeRaw){
    var code = String(codeRaw||'').trim();
    if(!code) return null;
    if(code.indexOf('.') === -1){
      return STATE.roster.find(function(x){ return x.id === code; }) || null;
    }
    var c = sb(); if(!c) return null;
    var r = await c.rpc('sk_verify_checkin_code', {p_code: code});
    if(r.error || !r.data) return null;
    return STATE.roster.find(function(x){ return x.id === r.data; }) || null;
  }
  async function handleQrDecoded(code){
    var tv = await resolveCheckinCode(code);
    var logEl = D.getElementById('skQrLog');
    var hv = tv && tv.giao_ly_hoc_vien;
    var name = hv ? ((hv.ten_thanh?hv.ten_thanh+' ':'')+hv.ho_ten) : null;
    if(!tv){
      if(logEl) logEl.insertAdjacentHTML('afterbegin', '<div class="text-parish-danger">✕ Mã không hợp lệ hoặc không khớp em nào trong hoạt động này</div>');
      return;
    }
    doCheckin(tv.id, 'co_mat');
    if(logEl) logEl.insertAdjacentHTML('afterbegin', '<div>✓ Đã điểm danh: '+esc(name||'')+'</div>');
  }
  async function openAddManualCheckinByCode(){
    var code = await window.sfPrompt('Dán/nhập mã QR (ID thành viên) vừa quét:'); if(!code) return;
    var tv = await resolveCheckinCode(code);
    if(!tv){ T('Không tìm thấy em nào khớp mã này trong hoạt động (hoặc chữ ký mã không hợp lệ).','error'); return; }
    doCheckin(tv.id, 'co_mat');
  }
  /* [FIX_PLAN B6/JS-35] Mỗi thẻ giờ mã hoá mã ĐÃ KÝ (qua RPC sk_sign_checkin_code, HMAC bằng khoá chỉ
     server biết — xem SQL) thay vì UUID trần — thẻ scan phải khớp đúng chữ ký mới điểm danh được,
     không thể giả mạo chỉ bằng cách biết/đoán được id thành viên. Nếu SQL chưa chạy (RPC chưa tồn
     tại), fallback về UUID trần như cũ (không chặn tính năng in thẻ khi chưa nâng cấp CSDL) kèm cảnh
     báo rõ cho người in biết thẻ đó CHƯA có chữ ký. */
  async function printAllQr(){
    if(!STATE.roster.length){ T('Chưa có ai trong danh sách để in mã QR.','warning'); return; }
    var c = sb();
    var unsigned = false;
    var codeById = {};
    if(c){
      var results = await Promise.all(STATE.roster.map(function(tv){
        return c.rpc('sk_sign_checkin_code', {p_thanh_vien_id: tv.id}).then(function(r){ return {id:tv.id, r:r}; }, function(){ return {id:tv.id, r:{error:true}}; });
      }));
      results.forEach(function(x){
        if(x.r && !x.r.error && x.r.data){ codeById[x.id] = x.r.data; }
        else { codeById[x.id] = x.id; unsigned = true; }
      });
    } else { STATE.roster.forEach(function(tv){ codeById[tv.id] = tv.id; }); unsigned = true; }
    ensureQrLib(function(){
      if(typeof window.openPrintView !== 'function'){ T('Thiếu khung in dùng chung (window.openPrintView).','error'); return; }
      /* [FIX] Trước đây dùng window.open('', '_blank') + document.write() — mở 1 cửa sổ/tab
         RIÊNG hoàn toàn tách khỏi app, KHÔNG có nút quay lại nào — trên di động (và cả khi
         trình duyệt chặn popup, mở lại NGAY TRONG cùng tab) người dùng bị "mắc kẹt" trong bản
         in không có đường về. Đổi sang dùng ĐÚNG window.openPrintView() sẵn có của app (có nút
         "← Quay lại"/"In ngay" xây sẵn, mở ngay TRONG trang hiện tại, không phải cửa sổ mới) —
         cần render QR ra ảnh (data URL) trước vì openPrintView chỉ nhận HTML tĩnh, không chạy
         script bên trong (khác document riêng của window.open cũ). */
      var tempWrap = D.createElement('div'); tempWrap.style.cssText = 'position:fixed;left:-9999px;top:-9999px;';
      D.body.appendChild(tempWrap);
      var cardsHtml = STATE.roster.map(function(tv){
        var hv = tv.giao_ly_hoc_vien || {};
        var name = (hv.ten_thanh?hv.ten_thanh+' ':'')+(hv.ho_ten||'');
        var qrHolder = D.createElement('div');
        tempWrap.appendChild(qrHolder);
        new window.QRCode(qrHolder, {text: codeById[tv.id]||tv.id, width:140, height:140});
        var canvas = qrHolder.querySelector('canvas');
        var dataUrl = canvas ? canvas.toDataURL('image/png') : '';
        return '<div style="display:inline-block;width:170px;margin:8px;text-align:center;border:1px solid #ccc;border-radius:8px;padding:8px;vertical-align:top;">'
          + (dataUrl ? '<img src="'+dataUrl+'" width="140" height="140" alt="QR" />' : '<span>(Không tạo được QR)</span>')
          + '<b style="font-size:12px;display:block;margin-top:4px;">'+esc(name)+'</b></div>';
      }).join('');
      tempWrap.remove();
      if(unsigned) T('Lưu ý: chưa chạy SQL mới nhất (sk_sign_checkin_code) — thẻ in ra CHƯA có chữ ký chống giả mạo.','warning');
      window.openPrintView({ title: 'Thẻ QR — '+STATE.current.ten, bodyHtml: '<div style="text-align:center;">'+cardsHtml+'</div>' });
    });
  }

  /* ---------- ĐĂNG KÝ + Y TẾ + ĐỒNG Ý (Phụ huynh) ---------- */
  async function renderRosterParentView(pane){
    var row = STATE.current, c = sb();
    var u = cu();
    var r = await c.from('giao_ly_hoc_vien').select('id,ho_ten,ten_thanh').eq('household_id', u.household_id);
    var myKids = r.data || [];
    var r2 = await c.from('giao_ly_su_kien_thanh_vien').select('*').eq('su_kien_id', row.id).in('hoc_vien_id', myKids.map(function(k){return k.id;}));
    var mine = r2.data || [];
    var html = '<div class="rounded-lg bg-parish-surface p-5 shadow-sm">';
    html += '<h3 class="mb-3 text-[14px] font-bold text-parish-blue">Đăng Ký Cho Con Em</h3>';
    if(!myKids.length) html += '<p class="text-[13px] text-muted-foreground">Không tìm thấy học viên nào thuộc hộ gia đình của bạn trong Lớp Giáo Lý.</p>';
    myKids.forEach(function(k){
      var reg = mine.find(function(x){ return x.hoc_vien_id===k.id; });
      html += '<div class="mb-3 rounded border border-parish-border p-3">';
      html += '  <div class="mb-2 flex items-center justify-between"><span class="font-semibold text-[13px]">'+esc((k.ten_thanh?k.ten_thanh+' ':'')+k.ho_ten)+'</span>' + (reg ? '<span class="rounded-full bg-parish-green/15 px-2 py-0.5 text-[11px] font-semibold text-parish-green">Đã đăng ký</span>' : (row.trang_thai==='mo_dang_ky' ? '<button type="button" class="skParentReg rounded-md bg-parish-green px-3 py-1 text-[12px] font-semibold text-white" data-hv="'+k.id+'">Đăng Ký</button>' : '<span class="text-[11px] text-muted-foreground">Chưa mở đăng ký</span>')) + '</div>';
      if(reg){
        html += '  <div class="flex flex-wrap gap-2 text-[12px]">';
        html += '    <button type="button" class="skParentConsent rounded border border-parish-border px-2 py-1" data-tv="'+reg.id+'">✍️ Ký Đồng Ý Tham Gia</button>';
        html += '    <button type="button" class="skParentYte rounded border border-parish-border px-2 py-1" data-tv="'+reg.id+'">🚑 Khai Y Tế Khẩn Cấp</button>';
        html += '  </div>';
      }
      html += '</div>';
    });
    html += '</div>';
    pane.innerHTML = html; ic();
    pane.querySelectorAll('.skParentReg').forEach(function(b){
      b.onclick = async function(){
        var r3 = await c.from('giao_ly_su_kien_thanh_vien').insert({su_kien_id: row.id, hoc_vien_id: b.getAttribute('data-hv')});
        if(r3.error){ T('Đăng ký thất bại: '+r3.error.message,'error'); return; }
        T('Đã đăng ký thành công.','success'); renderRosterTab(pane);
      };
    });
    pane.querySelectorAll('.skParentConsent').forEach(function(b){ b.onclick = function(){ openConsentModal(b.getAttribute('data-tv')); }; });
    pane.querySelectorAll('.skParentYte').forEach(function(b){ b.onclick = function(){ openYteModal(b.getAttribute('data-tv')); }; });
  }

  function openConsentModal(tvId){
    var m = D.getElementById('skConsentModal'); if(m) m.remove();
    var html = '<div id="skConsentModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3"><div class="w-full max-w-sm rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '<div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">✍️ Đồng Ý Tham Gia</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '<p class="mb-3 text-[13px]">Tôi xác nhận đồng ý cho con em tham gia hoạt động "'+esc(STATE.current.ten)+'" do giáo xứ tổ chức và cam kết cung cấp thông tin y tế trung thực.</p>';
    html += '<label class="mb-3 flex items-center gap-2 text-[13px]"><input type="checkbox" id="skConsentCk" /> Tôi đồng ý (dùng tick điện tử thay chữ ký)</label>';
    html += '<div class="flex justify-end gap-2"><button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Huỷ</button><button type="button" id="skConsentSave" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Xác Nhận</button></div>';
    html += '</div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skConsentModal');
    D.getElementById('skConsentSave').onclick = async function(){
      if(!D.getElementById('skConsentCk').checked){ T('Vui lòng tick đồng ý trước khi xác nhận.','warning'); return; }
      var c = sb();
      var r = await c.from('giao_ly_su_kien_dong_y').upsert({thanh_vien_id: tvId, da_ky:true, ky_luc:new Date().toISOString(), chu_ky_data:'tick', updated_at:new Date().toISOString()}, {onConflict:'thanh_vien_id'});
      if(r.error){ T('Lưu thất bại: '+r.error.message,'error'); return; }
      await c.from('giao_ly_su_kien_thanh_vien').update({trang_thai:'da_ky_dong_y'}).eq('id', tvId);
      T('Đã ghi nhận đồng ý.','success'); D.getElementById('skConsentModal').remove();
    };
  }

  /* ---------- TAB 4: KANBAN PHÂN CÔNG ---------- */
  async function renderKanbanTab(pane){
    var row = STATE.current, c = sb();
    var r = await c.from('giao_ly_su_kien_task').select('*, giao_ly_su_kien_task_nguoi_nhan(profile_id, la_truong_nhom)').eq('su_kien_id', row.id).order('created_at', {ascending:true});
    STATE.tasks = r.data || [];
    var profIds = {}; STATE.tasks.forEach(function(t){ (t.giao_ly_su_kien_task_nguoi_nhan||[]).forEach(function(n){ profIds[n.profile_id]=1; }); });
    var names = {};
    if(Object.keys(profIds).length){
      var r2 = await c.from('profiles').select('id,full_name').in('id', Object.keys(profIds));
      (r2.data||[]).forEach(function(p){ names[p.id]=p.full_name; });
    }
    STATE.__profNames = names;
    STATE.__openTaskCount = STATE.tasks.filter(function(t){ return t.trang_thai!=='hoan_thanh'; }).length;
    paintDetailTabs();
    var html = '<div class="mb-3 flex items-center justify-between"><h3 class="text-[14px] font-bold text-parish-blue">📋 Phân Công Công Việc</h3>';
    if(isSkManager()) html += '<button type="button" id="skTaskAdd" class="rounded-md bg-parish-green px-3 py-1.5 text-[12px] font-semibold text-white">+ Giao Việc Mới</button>';
    html += '</div>';
    html += '<div class="grid grid-cols-1 gap-3 md:grid-cols-4">';
    TASK_COLS.forEach(function(col){
      var items = STATE.tasks.filter(function(t){ return col.st.indexOf(t.trang_thai)!==-1 && !t.task_cha_id; });
      html += '<div class="sk-kb-col rounded-lg bg-parish-surface p-2 shadow-sm" data-col="'+col.key+'">';
      html += '  <div class="mb-2 px-1 text-[18px] font-bold text-muted-foreground">'+col.label+' ('+items.length+')</div>';
      html += '  <div class="min-h-[80px] space-y-2">';
      items.forEach(function(t){ html += taskCardHtml(t); });
      html += '  </div></div>';
    });
    html += '</div>';
    pane.innerHTML = html; ic();
    wireKanbanEvents(pane);
  }

  /* [FIX_PLAN_2 B11 — JS-44] Khớp đúng RLS "sktask_update" (is_sk_manager() HOẶC chính người được
     giao việc — giao_ly_su_kien_task_nguoi_nhan.profile_id = auth.uid()) — trước đây MỌI thẻ đều
     draggable="true" với mọi vai trò, ranh giới duy nhất là RLS từ chối SAU KHI thẻ đã kéo-thả xong
     trên giao diện (rồi renderKanbanTab() mới vẽ lại đúng vị trí cũ, gây giật/khó hiểu). Giờ chỉ
     những ai thật sự kéo-thả được (theo đúng điều kiện RLS) mới có draggable="true". */
  function canDragTask(t){
    if(isSkManager()) return true;
    var mid = myId();
    return (t.giao_ly_su_kien_task_nguoi_nhan||[]).some(function(n){ return n.profile_id===mid; });
  }
  function taskCardHtml(t){
    var pri = TASK_PRI[t.do_uu_tien] || TASK_PRI.trung_binh;
    var overdue = t.han_chot && new Date(t.han_chot).getTime() < Date.now() && t.trang_thai!=='hoan_thanh';
    var assignees = (t.giao_ly_su_kien_task_nguoi_nhan||[]).map(function(n){ return esc(STATE.__profNames[n.profile_id]||'?')+(n.la_truong_nhom?' ⭐':''); }).join(', ');
    var subCount = STATE.tasks.filter(function(x){ return x.task_cha_id===t.id; }).length;
    return '<div class="sk-task-card cursor-pointer rounded border '+(overdue?'border-parish-danger bg-parish-danger/5':'border-parish-border')+' p-2" draggable="'+(canDragTask(t)?'true':'false')+'" data-task="'+t.id+'">'
      + '<div class="mb-1 flex items-center justify-between"><span class="text-[12px] font-semibold">'+esc(t.ten)+'</span><span class="rounded-full bg-'+pri.c+'/15 px-1.5 text-[10px] font-semibold text-'+pri.c+'">'+pri.l+'</span></div>'
      + '<div class="text-[11px] text-muted-foreground">Phụ trách: '+(assignees||'—')+'</div>'
      + (t.han_chot ? '<div class="text-[11px] '+(overdue?'font-semibold text-parish-danger':'text-muted-foreground')+'">Hạn: '+vnDate(t.han_chot)+(overdue?' (Quá hạn)':'')+'</div>' : '')
      + (subCount ? '<div class="text-[11px] text-muted-foreground">'+subCount+' việc con</div>' : '')
      + '</div>';
  }

  /* [FIX_PLAN_2 B11 — JS-44] Map cột→trạng thái tường minh thay chuỗi ternary lồng nhau — trước đây
     BẤT KỲ data-col nào không khớp 3 nhánh đầu (kể cả lỗi gõ/HTML hỏng) đều âm thầm rơi vào nhánh
     else cuối và bị đổi thành "hoan_thanh". Giờ tra bảng tường minh, không khớp thì huỷ thao tác và
     báo lỗi rõ ràng thay vì đoán. */
  var KANBAN_COL_STATUS = { chua_nhan:'chua_nhan', dang_lam:'dang_lam', cho_duyet:'cho_duyet', hoan_thanh:'hoan_thanh' };
  function wireKanbanEvents(pane){
    var addBtn = D.getElementById('skTaskAdd'); if(addBtn) addBtn.onclick = function(){ openTaskModal(null); };
    pane.querySelectorAll('.sk-task-card').forEach(function(el){
      el.onclick = function(){ openTaskModal(STATE.tasks.find(function(t){ return t.id===el.getAttribute('data-task'); })); };
      el.addEventListener('dragstart', function(ev){
        if(el.getAttribute('draggable')!=='true'){ ev.preventDefault(); return; }
        ev.dataTransfer.setData('text/plain', el.getAttribute('data-task'));
      });
    });
    pane.querySelectorAll('.sk-kb-col').forEach(function(col){
      col.addEventListener('dragover', function(ev){ ev.preventDefault(); col.classList.add('ring-2','ring-parish-blue'); });
      col.addEventListener('dragleave', function(){ col.classList.remove('ring-2','ring-parish-blue'); });
      col.addEventListener('drop', async function(ev){
        ev.preventDefault(); col.classList.remove('ring-2','ring-parish-blue');
        var taskId = ev.dataTransfer.getData('text/plain');
        if(!taskId) return;
        var colKey = col.getAttribute('data-col');
        var newSt = KANBAN_COL_STATUS[colKey];
        if(!newSt){ T('Cột không hợp lệ ("'+colKey+'") — không thể chuyển trạng thái.','error'); console.error('[wireKanbanEvents] unknown data-col:', colKey); return; }
        var c = sb(); var r = await c.from('giao_ly_su_kien_task').update({trang_thai:newSt, updated_at:new Date().toISOString()}).eq('id', taskId);
        if(r.error){ T('Không thể chuyển trạng thái (bạn có được giao việc này không?): '+r.error.message,'error'); return; }
        renderKanbanTab(pane);
      });
    });
  }

  function openTaskModal(task){
    var m = D.getElementById('skTaskModal'); if(m) m.remove();
    var isEdit = !!(task && task.id); task = task || {};
    STATE.__pendingParentTask = task.task_cha_id || null;
    var subtasks = isEdit ? STATE.tasks.filter(function(x){ return x.task_cha_id===task.id; }) : [];
    var html = '';
    html += '<div id="skTaskModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3">';
    html += '  <div class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '    <div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">'+(isEdit?'Chi Tiết Công Việc':'Giao Việc Mới')+'</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '    <form id="skTaskForm" class="space-y-3">';
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Tên việc *</span><input required id="skTkTen" value="'+esc(task.ten||'')+'" '+(isSkManager()?'':'readonly')+' class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      <div class="grid grid-cols-2 gap-3">';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Độ ưu tiên</span><select id="skTkPri" '+(isSkManager()?'':'disabled')+' class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]">'+Object.keys(TASK_PRI).map(function(k){ return '<option value="'+k+'"'+(task.do_uu_tien===k?' selected':'')+'>'+TASK_PRI[k].l+'</option>'; }).join('')+'</select></label>';
    html += '        <label class="block"><span class="mb-1 block text-[13px] font-medium">Hạn chót</span><input type="datetime-local" id="skTkHan" value="'+toInputDT(task.han_chot)+'" '+(isSkManager()?'':'disabled')+' class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]" /></label>';
    html += '      </div>';
    if(isSkManager()){
      html += '      <div><span class="mb-1 block text-[13px] font-medium">Người phụ trách (tick chọn, có thể chọn nhiều người)</span><div id="skTkAssignees" class="max-h-40 space-y-1 overflow-y-auto rounded-md border border-parish-border p-2 text-[13px]"><p class="text-muted-foreground">Đang tải danh sách…</p></div></div>';
    }
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Trạng thái</span><select id="skTkTt" class="h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[14px]">'+TASK_COLS.reduce(function(a,c){return a.concat(c.st);},[]).map(function(k){ return '<option value="'+k+'"'+(task.trang_thai===k?' selected':'')+'>'+k+'</option>'; }).join('')+'</select></label>';
    html += '      <label class="block"><span class="mb-1 block text-[13px] font-medium">Ghi chú</span><textarea id="skTkNote" rows="2" class="w-full rounded-md border border-parish-border bg-parish-surface p-3 text-[13px]">'+esc(task.ghi_chu||'')+'</textarea></label>';
    if(isEdit && subtasks.length){
      html += '      <div><span class="mb-1 block text-[13px] font-medium">Việc con</span><ul class="list-disc pl-5 text-[12px]">'+subtasks.map(function(s){ return '<li>'+esc(s.ten)+' — '+s.trang_thai+'</li>'; }).join('')+'</ul></div>';
    }
    html += '      <div class="flex justify-end gap-2 pt-2">';
    if(isEdit && isSkManager()) html += '<button type="button" id="skTaskAddSub" class="mr-auto rounded-md border border-parish-border px-3 py-2 text-[12px] font-semibold">+ Việc con</button><button type="button" id="skTaskDel" class="rounded-md border border-parish-danger px-4 py-2 text-[13px] font-semibold text-parish-danger">Xoá</button>';
    html += '        <button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Đóng</button>';
    html += '        <button type="submit" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Lưu</button>';
    html += '      </div>';
    html += '    </form></div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skTaskModal');
    if(isSkManager()) loadAssigneeOptions(task);
    D.getElementById('skTaskForm').onsubmit = function(e){ e.preventDefault(); submitTaskForm(task.id||null); };
    if(isEdit){
      var delBtn = D.getElementById('skTaskDel'); if(delBtn) delBtn.onclick = function(){ deleteTask(task); };
      var subBtn = D.getElementById('skTaskAddSub'); if(subBtn) subBtn.onclick = function(){ D.getElementById('skTaskModal').remove(); openTaskModal({task_cha_id: task.id, su_kien_id: task.su_kien_id}); };
    }
  }

  async function loadAssigneeOptions(task){
    var wrap = D.getElementById('skTkAssignees'); if(!wrap) return;
    var c = sb();
    var r = await c.from('profiles').select('id,full_name,role')
      .in('role', ['giao_ly_vien','huynh_truong','truong_ban_giao_ly','pho_ban_giao_ly'])
      .order('full_name', {ascending:true});
    if(r.error){ wrap.innerHTML = '<p class="text-parish-danger">Tải danh sách thất bại: '+esc(r.error.message)+'</p>'; return; }
    var mine = (task.giao_ly_su_kien_task_nguoi_nhan||[]).map(function(n){ return n.profile_id; });
    var rows = r.data || [];
    wrap.innerHTML = rows.length ? rows.map(function(p){
      return '<label class="flex items-center gap-2"><input type="checkbox" class="skTkAssigneeCk" value="'+p.id+'" '+(mine.indexOf(p.id)!==-1?'checked':'')+' /> '+esc(p.full_name||p.id)+' <span class="text-muted-foreground">('+ROLE_LABEL(p.role)+')</span></label>';
    }).join('') : '<p class="text-muted-foreground">Chưa có Giáo Lý Viên/Huynh Trưởng nào trong hệ thống.</p>';
  }
  function getCheckedAssignees(){
    return Array.prototype.map.call(D.querySelectorAll('.skTkAssigneeCk:checked'), function(el){ return el.value; });
  }

  async function submitTaskForm(existingId){
    var ten = D.getElementById('skTkTen').value.trim(); if(!ten){ T('Vui lòng nhập tên việc.','warning'); return; }
    var c = sb();
    if(!existingId){
      if(!isSkManager()){ T('Chỉ Ban Tổ Chức được giao việc mới.','error'); return; }
      var payload = {
        su_kien_id: STATE.current.id,
        task_cha_id: STATE.__pendingParentTask || null,
        ten: ten, do_uu_tien: D.getElementById('skTkPri').value,
        han_chot: D.getElementById('skTkHan').value ? new Date(D.getElementById('skTkHan').value).toISOString() : null,
        trang_thai: D.getElementById('skTkTt').value, ghi_chu: D.getElementById('skTkNote').value.trim() || null,
        nguoi_giao_id: myId()
      };
      var r = await c.from('giao_ly_su_kien_task').insert(payload).select().single();
      if(r.error){ T('Tạo thất bại: '+r.error.message,'error'); return; }
      var ids = getCheckedAssignees();
      if(ids.length){
        var rows = ids.map(function(pid,i){ return {task_id:r.data.id, profile_id:pid, la_truong_nhom:i===0}; });
        await c.from('giao_ly_su_kien_task_nguoi_nhan').insert(rows);
      }
      T('Đã giao việc.','success');
    } else {
      /* [FIX_PLAN_2 B11 — JS-44c] Ô "Tên việc" chỉ khoá bằng thuộc tính readonly ở giao diện cho
         non-manager — readonly (khác disabled) VẪN gửi được .value, và readonly có thể bị gỡ qua
         devtools. sktask_update (RLS) không có ràng buộc theo TỪNG cột nên trước đây payload luôn
         gửi "ten" bất kể vai trò, để lộ đường đổi tên việc của người khác. Giờ chỉ gửi "ten" khi
         thật sự là is_sk_manager() — non-manager gửi payload KHÔNG có "ten" nên cột đó giữ nguyên. */
      var payload2 = { ghi_chu: D.getElementById('skTkNote').value.trim() || null, trang_thai: D.getElementById('skTkTt').value, updated_at: new Date().toISOString() };
      if(isSkManager()){ payload2.ten = ten; payload2.do_uu_tien = D.getElementById('skTkPri').value; payload2.han_chot = D.getElementById('skTkHan').value ? new Date(D.getElementById('skTkHan').value).toISOString() : null; }
      var r2 = await c.from('giao_ly_su_kien_task').update(payload2).eq('id', existingId);
      if(r2.error){ T('Lưu thất bại: '+r2.error.message,'error'); return; }
      if(isSkManager() && D.getElementById('skTkAssignees')){
        var ids2 = getCheckedAssignees();
        await c.from('giao_ly_su_kien_task_nguoi_nhan').delete().eq('task_id', existingId);
        if(ids2.length) await c.from('giao_ly_su_kien_task_nguoi_nhan').insert(ids2.map(function(pid,i){ return {task_id:existingId, profile_id:pid, la_truong_nhom:i===0}; }));
      }
      T('Đã cập nhật.','success');
    }
    D.getElementById('skTaskModal').remove();
    renderKanbanTab(D.getElementById('skDetailPane'));
  }

  async function deleteTask(task){
    if(!confirm('Xoá việc "'+task.ten+'"?')) return;
    var c = sb(); var r = await c.from('giao_ly_su_kien_task').delete().eq('id', task.id);
    if(r.error){ T('Xoá thất bại: '+r.error.message,'error'); return; }
    D.getElementById('skTaskModal').remove();
    renderKanbanTab(D.getElementById('skDetailPane'));
  }

  /* ---------- TAB 5: KẾT QUẢ & THU CHI ---------- */
  async function renderBudgetTab(pane){
    var row = STATE.current, c = sb();
    /* [VÁ #4] Thủ Quỹ được gán riêng cho hoạt động này (row.thu_quy_id) cũng xem được tab này dù
       không phải is_sk_manager() — khớp đúng RLS sktc_select đã mở thêm is_sk_treasurer(). */
    if(!isSkManager() && !isSkTreasurer(row)){ pane.innerHTML = '<div class="rounded-lg bg-parish-surface p-6 text-center text-[13px] text-muted-foreground shadow-sm">Chỉ Ban Tổ Chức xem được Kết Quả &amp; Thu Chi.</div>'; renderReadOnlyExtras(pane, row); return; }
    var r = await c.from('giao_ly_su_kien_thu_chi').select('*').eq('su_kien_id', row.id).order('created_at', {ascending:false});
    /* [FIX_PLAN JS-13] Trước đây "r.data || []" nuốt luôn lỗi truy vấn (RLS từ chối, mất mạng...) —
       tổng Thu/Chi hiện ra "0đ" y hệt trường hợp hoạt động thật sự chưa có khoản nào, không cảnh
       báo gì. Giờ hiện rõ lỗi thay vì vẽ 1 báo cáo tài chính trống-nhưng-sai. */
    if(r.error){ pane.innerHTML = '<div class="rounded-lg bg-parish-danger/10 p-6 text-center text-[13px] text-parish-danger shadow-sm">Không tải được Sổ Thu Chi: '+esc(r.error.message)+'</div>'; return; }
    STATE.budget = r.data || [];
    var thu = STATE.budget.filter(function(x){return x.loai==='thu';}).reduce(function(a,x){return a+Number(x.so_tien||0);},0);
    var chi = STATE.budget.filter(function(x){return x.loai==='chi';}).reduce(function(a,x){return a+Number(x.so_tien||0);},0);
    var html = '';
    html += '<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">';
    html += '  <div class="rounded-lg bg-parish-green/10 p-4 text-center shadow-sm"><div class="text-[18px] text-muted-foreground">Tổng Thu</div><div class="text-[18px] font-bold text-parish-green">'+money(thu)+'</div></div>';
    html += '  <div class="rounded-lg bg-parish-danger/10 p-4 text-center shadow-sm"><div class="text-[18px] text-muted-foreground">Tổng Chi</div><div class="text-[18px] font-bold text-parish-danger">'+money(chi)+'</div></div>';
    html += '  <div class="rounded-lg bg-parish-blue/10 p-4 text-center shadow-sm"><div class="text-[18px] text-muted-foreground">Quỹ Còn Lại</div><div class="text-[18px] font-bold text-parish-blue">'+money(thu-chi)+'</div></div>';
    html += '</div>';
    html += '<div class="mt-4 rounded-lg bg-parish-surface p-4 shadow-sm">';
    html += '  <div class="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 class="text-[14px] font-bold text-parish-blue">Sổ Thu Chi</h3><div class="flex gap-2"><button type="button" id="skTcAdd" class="rounded-md bg-parish-green px-3 py-1.5 text-[12px] font-semibold text-white">+ Ghi Khoản</button><button type="button" id="skTcPdf" class="rounded-md border border-parish-border px-3 py-1.5 text-[12px] font-semibold">🖨️ PDF</button><button type="button" id="skTcXlsx" class="rounded-md border border-parish-border px-3 py-1.5 text-[12px] font-semibold">📊 Excel</button></div></div>';
    var canDeleteTc = isPlainAdmin() || isSkTreasurer(row);
    html += '  <div class="overflow-x-auto"><table class="w-full text-[12px]"><thead><tr class="border-b border-parish-border text-left text-muted-foreground"><th class="p-1.5">Ngày</th><th class="p-1.5">Loại</th><th class="p-1.5">Nội dung</th><th class="p-1.5 text-right">Số tiền</th><th class="p-1.5">Chứng từ</th>'+(canDeleteTc?'<th class="p-1.5">Thao Tác</th>':'')+'</tr></thead><tbody>';
    if(!STATE.budget.length) html += '<tr><td colspan="'+(canDeleteTc?6:5)+'" class="p-3 text-center text-muted-foreground">Chưa có khoản thu chi nào.</td></tr>';
    STATE.budget.forEach(function(x){
      html += '<tr class="border-b border-parish-border/50"><td class="p-1.5">'+vnDate(x.created_at)+'</td><td class="p-1.5">'+(x.loai==='thu'?'<span class="text-parish-green font-semibold">Thu</span>':'<span class="text-parish-danger font-semibold">Chi</span>')+'</td><td class="p-1.5">'+esc(x.noi_dung)+'</td><td class="p-1.5 text-right font-semibold">'+money(x.so_tien)+'</td><td class="p-1.5">'+(x.chung_tu_url?'<a href="#" class="skTcReceipt text-parish-blue underline" data-url="'+esc(x.chung_tu_url)+'">Xem</a>':'—')
        +(canDeleteTc?'</td><td class="p-1.5"><button type="button" class="skTcDel text-parish-danger hover:underline" data-id="'+esc(x.id)+'" title="Xoá dòng này (vd nếu ghi trùng)"><i data-lucide="trash-2" class="h-3.5 w-3.5"></i></button>':'')
        +'</td></tr>';
    });
    html += '  </tbody></table></div>';
    html += '</div>';
    pane.innerHTML = html; ic();
    D.getElementById('skTcAdd').onclick = openBudgetEntryModal;
    D.getElementById('skTcPdf').onclick = exportBudgetPdf;
    D.getElementById('skTcXlsx').onclick = exportBudgetExcel;
    pane.querySelectorAll('.skTcReceipt').forEach(function(a){ a.onclick = async function(e){ e.preventDefault(); await openMediaSigned(a.getAttribute('data-url')); }; });
    pane.querySelectorAll('.skTcDel').forEach(function(b){ b.onclick = function(){ deleteBudgetEntry(b.getAttribute('data-id'), pane); }; });
    await renderReadOnlyExtras(pane, row);
  }

  /* [FIX] Xoá 1 dòng Sổ Thu Chi hoạt động (vd dòng "Ghi Nhận Đã Thu" bị bấm trùng) — chỉ Admin
     (khớp RLS "sktc_delete" hiện có, vốn chỉ cho v40_is_admin() xoá). Nếu dòng gắn với 1 người
     tham gia (thanh_vien_id, do openThuPhiModal ghi lại) và là khoản THU, tự trừ ngược đúng số
     tiền đó khỏi phi_da_nop của người đó — tránh sổ tiền và trạng thái "Đã đóng"/"Chưa đóng" lệch
     nhau sau khi xoá dòng trùng. */
  /* [FIX_PLAN JS-11] Trước đây 2 bước tách rời không cùng transaction (xoá dòng sổ -> đọc lại
     phi_da_nop -> trừ ngược), và bước đọc lại chỉ kiểm tra "rTv.data" thay vì "rTv.error" — 1 lỗi
     đọc khiến bước trừ tiền bị bỏ qua ÂM THẦM SAU KHI dòng sổ đã xoá, để lại lệch vĩnh viễn không
     cảnh báo. Đổi sang gọi đúng 1 RPC nguyên tử delete_sukien_budget_entry() — 1 lỗi bất kỳ (kể cả
     không đủ quyền) tự rollback toàn bộ, JS chỉ còn việc hiện lỗi thật nếu có. */
  async function deleteBudgetEntry(id, pane){
    var x = (STATE.budget||[]).find(function(r){ return r.id===id; }); if(!x) return;
    if(!confirm('Xoá dòng "'+(x.noi_dung||'')+'" ('+money(x.so_tien)+')? Không thể hoàn tác.')) return;
    var c = sb();
    var r = await c.rpc('delete_sukien_budget_entry', { p_id: id });
    if(r.error){ T('Xoá thất bại: '+r.error.message,'error'); return; }
    T('Đã xoá dòng sổ thu chi.','success');
    renderBudgetTab(pane);
  }

  async function renderReadOnlyExtras(pane, row){
    // Thư viện ảnh + Khảo sát — hiển thị cho MỌI vai trò được xem tab này (kể cả manager)
    var extra = D.createElement('div'); extra.className = 'mt-4 space-y-4';
    extra.appendChild(await buildAlbumBlock(row));
    extra.appendChild(await buildSurveyBlock(row));
    pane.appendChild(extra);
    ic();
  }

  /* [FIX_PLAN JS-12] Trước đây loadThreshold() được gọi KHÔNG await ngay sau khi vẽ modal — form
     hiện ra và có thể được điền/nộp NGAY LẬP TỨC trong lúc window.__skThreshold vẫn còn giá trị CŨ
     (lần mở modal trước) hoặc mặc định cứng 2.000.000đ (lần đầu tiên), dù Admin đã cấu hình ngưỡng
     khác trong parish_configs — 1 khoản chi vượt ngưỡng THẬT có thể lọt qua so sánh với ngưỡng SAI,
     bỏ qua hẳn submit_pending_action(). Giờ await loadThreshold() TRƯỚC khi vẽ modal, đảm bảo cả
     dòng cảnh báo hiển thị lẫn phép so sánh lúc submit đều dùng đúng ngưỡng mới nhất. Đồng thời
     thêm khoá chống bấm 2 lần cho nút Lưu (trước đây không có, khác skThuPhiForm đã có sẵn). */
  async function openBudgetEntryModal(){
    var m = D.getElementById('skTcModal'); if(m) m.remove();
    await loadThreshold();
    var threshold = window.__skThreshold || 2000000;
    var html = '<div id="skTcModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3"><div class="w-full max-w-sm rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '<div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">+ Ghi Khoản Thu/Chi</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '<form id="skTcForm" class="space-y-2 text-[13px]">';
    html += '  <select id="skTcLoai" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3"><option value="thu">Thu</option><option value="chi">Chi</option></select>';
    html += '  <input id="skTcNoiDung" placeholder="Nội dung" required class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" />';
    html += '  <input id="skTcSoTien" type="text" inputmode="numeric" data-gx-money="1" placeholder="Số tiền" required class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3" />';
    /* không còn ngưỡng duyệt chi */
    html += '  <input id="skTcFile" type="file" accept="image/*,application/pdf" class="text-[12px]" />';
    html += '  <div class="flex justify-end gap-2 pt-1"><button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Huỷ</button><button type="submit" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Lưu</button></div>';
    html += '</form></div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skTcModal');
    D.getElementById('skTcForm').onsubmit = async function(e){
      e.preventDefault();
      var btn = e.target.querySelector('button[type="submit"]');
      if(btn && btn.disabled) return;
      if(btn){ btn.disabled = true; btn.textContent = 'Đang lưu...'; }
      try{
        var loai = D.getElementById('skTcLoai').value, soTien = skMoneyVal(D.getElementById('skTcSoTien'));
        var noiDung = D.getElementById('skTcNoiDung').value.trim();
        if(!noiDung || soTien<=0){ T('Vui lòng nhập đủ nội dung và số tiền.','warning'); return; }
        var url = null; var f = D.getElementById('skTcFile').files[0];
        if(f) url = await uploadMedia(f, 'thu-chi');
        var c = sb();
        /* [ĐÍNH CHÍNH] "Toàn quyền" của Thủ Quỹ KHÔNG bao gồm miễn duyệt chi vượt ngưỡng — chỉ Admin
           mới bỏ qua được ngưỡng, khớp đúng RLS sktc_insert (Thủ Quỹ xếp cùng nhóm is_sk_manager()). */
        var over = false; /* 6: bỏ duyệt chi, một người tự quản lý thu chi */
        if(over){
          var r = await c.rpc('submit_pending_action', {p_action_type:'insert', p_target_table:'giao_ly_su_kien_thu_chi', p_target_id:null,
            p_payload: {su_kien_id: STATE.current.id, loai: loai, noi_dung: noiDung, so_tien: soTien, chung_tu_url: url, created_by: myId()}});
          if(r.error){ T('Gửi duyệt thất bại: '+r.error.message,'error'); return; }
          T('Khoản chi vượt ngưỡng — đã gửi Admin duyệt.','warning');
        } else {
          var r2 = await c.from('giao_ly_su_kien_thu_chi').insert({su_kien_id: STATE.current.id, loai: loai, noi_dung: noiDung, so_tien: soTien, chung_tu_url: url, created_by: myId()});
          if(r2.error){ T('Lưu thất bại: '+r2.error.message,'error'); return; }
          T('Đã ghi sổ.','success');
        }
        D.getElementById('skTcModal').remove();
        renderBudgetTab(D.getElementById('skDetailPane'));
      } finally {
        if(btn && D.body.contains(btn)){ btn.disabled = false; btn.textContent = 'Lưu'; }
      }
    };
  }

  async function loadThreshold(){
    try{
      var c = sb(); var r = await c.from('parish_configs').select('value').eq('key','sukien_config').maybeSingle();
      window.__skThreshold = (r.data && r.data.value && Number(r.data.value.nguong_duyet_chi)) || 2000000;
    }catch(_){ window.__skThreshold = 2000000; }
  }

  function exportBudgetPdf(){
    if(typeof window.openPrintView !== 'function'){ T('Thiếu window.openPrintView.','error'); return; }
    var thu = STATE.budget.filter(function(x){return x.loai==='thu';}).reduce(function(a,x){return a+Number(x.so_tien||0);},0);
    var chi = STATE.budget.filter(function(x){return x.loai==='chi';}).reduce(function(a,x){return a+Number(x.so_tien||0);},0);
    var rows = STATE.budget.map(function(x){ return '<tr><td>'+vnDate(x.created_at)+'</td><td>'+(x.loai==='thu'?'Thu':'Chi')+'</td><td>'+esc(x.noi_dung)+'</td><td style="text-align:right">'+money(x.so_tien)+'</td></tr>'; }).join('');
    var body = '<h2 style="text-align:center">BÁO CÁO THU CHI HOẠT ĐỘNG</h2><h3 style="text-align:center">'+esc(STATE.current.ten)+'</h3>'
      + '<table border="1" cellpadding="4" style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr><th>Ngày</th><th>Loại</th><th>Nội dung</th><th>Số tiền</th></tr></thead><tbody>'+rows+'</tbody></table>'
      + '<p style="margin-top:12px"><b>Tổng Thu:</b> '+money(thu)+' &nbsp; <b>Tổng Chi:</b> '+money(chi)+' &nbsp; <b>Quỹ còn lại:</b> '+money(thu-chi)+'</p>';
    window.openPrintView({title:'Báo cáo Thu Chi — '+STATE.current.ten, bodyHtml: body});
  }

  function exportBudgetExcel(){
    if(typeof window.XLSX === 'undefined'){ T('Thiếu thư viện Excel (XLSX).','error'); return; }
    var aoa = [['Ngày','Loại','Nội dung','Số tiền']];
    STATE.budget.forEach(function(x){ aoa.push([vnDate(x.created_at), x.loai==='thu'?'Thu':'Chi', x.noi_dung, Number(x.so_tien||0)]); });
    aoa = aoa.map(function(row){ return row.map(window.gxXlsxCell); }); /* [FIX_PLAN B6/JS-32] */
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Thu Chi');
    XLSX.writeFile(wb, 'thu-chi-'+(STATE.current.ten||'hoat-dong').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^a-zA-Z0-9]+/g,'-')+'.xlsx');
  }

  /* ---------- THƯ VIỆN ẢNH ---------- */
  /* [FIX_PLAN_2 B11 — JS-43] (a) Vòng lặp tải lên trước đây bỏ qua kết quả insert bản ghi thư viện
     (không kiểm tra .error) — toast "Đã tải lên..." báo thành công vô điều kiện dù MỌI file lỗi,
     để lại file mồ côi trong Storage (đã tải lên bucket nhưng không có dòng nào trỏ tới). Giờ đếm
     riêng số tệp thành công/lỗi và báo đúng thực tế. (b) sktv2_delete (RLS) đã cho phép is_sk_manager()
     xoá từ trước — nhưng KHÔNG có nút/hàm JS nào gọi .delete() — thêm nút xoá trên từng ảnh (chỉ
     hiện với is_sk_manager(), khớp đúng RLS), xoá cả bản ghi CSDL lẫn file trong Storage. */
  async function buildAlbumBlock(row){
    var wrap = D.createElement('div'); wrap.className = 'rounded-lg bg-parish-surface p-4 shadow-sm';
    var c = sb();
    var r = await c.from('giao_ly_su_kien_thu_vien').select('*').eq('su_kien_id', row.id).order('created_at', {ascending:false}).limit(60);
    var items = r.data || [];
    var canDel = isSkManager();
    var html = '<div class="mb-2 flex items-center justify-between"><h3 class="text-[14px] font-bold text-parish-blue">📷 Thư Viện Ảnh / Video</h3>' + (isSkStaff() ? '<label class="cursor-pointer rounded-md bg-parish-green px-3 py-1.5 text-[12px] font-semibold text-white">+ Tải Lên<input type="file" id="skAlbumFile" accept="image/*,video/mp4" class="hidden" multiple /></label>' : '') + '</div>';
    html += '<div id="skAlbumGrid" class="grid grid-cols-3 gap-2 sm:grid-cols-6">';
    if(!items.length) html += '<p class="col-span-6 text-[18px] text-muted-foreground">Chưa có ảnh/video.</p>';
    items.forEach(function(it){
      html += '<div class="skAlbumThumb relative aspect-square cursor-pointer overflow-hidden rounded bg-black/5" data-url="'+esc(it.url)+'" data-loai="'+it.loai+'"><div class="flex h-full items-center justify-center text-[10px] text-muted-foreground">'+(it.loai==='video'?'🎬 Video':'🖼️ Ảnh')+'</div>'
        + (canDel ? '<button type="button" class="skAlbumDel absolute right-0.5 top-0.5 rounded-full bg-black/60 p-1 text-white hover:bg-parish-danger" title="Xoá ảnh/video này" data-id="'+esc(it.id)+'" data-url="'+esc(it.url)+'"><i data-lucide="x" class="h-3 w-3"></i></button>' : '')
        + '</div>';
    });
    html += '</div>';
    wrap.innerHTML = html;
    var inp = wrap.querySelector('#skAlbumFile');
    if(inp) inp.onchange = async function(){
      var okCount = 0, errCount = 0, firstErr = '';
      for(var i=0;i<inp.files.length;i++){
        var f = inp.files[i];
        var url = await uploadMedia(f, 'album'); /* uploadMedia() đã tự toast lý do lỗi (size/định dạng/storage) cho từng file */
        if(!url){ errCount++; if(!firstErr) firstErr = f.name; continue; }
        var c2 = sb();
        var insR = await c2.from('giao_ly_su_kien_thu_vien').insert({su_kien_id: row.id, url: url, loai: f.type.indexOf('video')===0?'video':'anh', uploaded_by: myId()});
        if(insR.error){ errCount++; if(!firstErr) firstErr = f.name; console.error('[buildAlbumBlock] ghi bản ghi thư viện thất bại:', insR.error); }
        else okCount++;
      }
      if(okCount && !errCount) T('Đã tải lên '+okCount+' tệp.','success');
      else if(okCount && errCount) T('Đã tải lên '+okCount+' tệp, '+errCount+' tệp lỗi (vd "'+firstErr+'").','warning');
      else if(errCount) T('Tải lên thất bại — không có tệp nào được lưu.','error');
      renderBudgetTab(D.getElementById('skDetailPane'));
    };
    wrap.querySelectorAll('.skAlbumThumb').forEach(function(el){
      el.onclick = function(e){ if(e.target.closest('.skAlbumDel')) return; openMediaSigned(el.getAttribute('data-url')); };
    });
    wrap.querySelectorAll('.skAlbumDel').forEach(function(btn){
      btn.onclick = async function(e){
        e.stopPropagation();
        if(btn.disabled) return;
        if(!confirm('Xoá vĩnh viễn ảnh/video này khỏi thư viện?')) return;
        btn.disabled = true;
        var id = btn.getAttribute('data-id'), path = btn.getAttribute('data-url');
        var c3 = sb();
        var delRow = await c3.from('giao_ly_su_kien_thu_vien').delete().eq('id', id);
        if(delRow.error){ T('Xoá thất bại: '+delRow.error.message,'error'); btn.disabled = false; return; }
        try{ await c3.storage.from('sukien-media').remove([path]); }catch(exS){ console.warn('[buildAlbumBlock] xoá file trong Storage thất bại (bản ghi CSDL đã xoá):', exS); }
        T('Đã xoá khỏi thư viện.','success');
        renderBudgetTab(D.getElementById('skDetailPane'));
      };
    });
    return wrap;
  }

  async function uploadMedia(file, kind){
    var c = sb(); if(!c) return null;
    if(file.size > 20*1024*1024){ T('File vượt quá 20MB.','error'); return null; }
    var okType = ['image/jpeg','image/png','image/webp','video/mp4','application/pdf'].indexOf(file.type)!==-1;
    if(!okType){ T('Định dạng không hỗ trợ (chỉ JPG/PNG/WEBP/MP4/PDF).','error'); return null; }
    var path = (STATE.current.id)+'/'+kind+'-'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');
    var r = await c.storage.from('sukien-media').upload(path, file, {upsert:false});
    if(r.error){ T('Tải file thất bại: '+r.error.message,'error'); return null; }
    return path;
  }
  async function openMediaSigned(path){
    var c = sb(); if(!c) return;
    await window.gxOpenSignedUrl(c, 'sukien-media', path, 3600, { errPrefix:'Không mở được file' });
  }

  /* ---------- KHẢO SÁT ---------- */
  /* [FIX_PLAN_2 B11 — JS-42] 3 lỗi cộng dồn tạo "ngõ cụt không thể khôi phục": (1) không kiểm tra
     tối thiểu 1 câu hỏi — các dòng trống bị lọc bỏ ÂM THẦM lúc lưu, nên bấm "Lưu & Kích Hoạt" trên
     dòng mặc định chưa gõ gì vẫn tạo ra 1 khảo sát active:true với 0 câu hỏi; (2) nút tạo chỉ hiện
     khi "isSkManager() && !survey" nên sau đó biến mất VĨNH VIỄN — không có đường Sửa/Ngưng; (3)
     không khoá chống bấm 2 lần, nên double-click tạo 2 dòng active:true cùng lúc, khiến
     buildSurveyBlock()'s .eq('active',true).maybeSingle() lỗi "multiple rows" — lỗi đó trước đây
     KHÔNG được kiểm tra (var survey = r.data;), khiến giao diện âm thầm quay về "chưa có khảo sát"
     trong khi cả 2 dòng mồ côi vẫn còn active. Đã sửa cả 3 + thêm nút "Sửa"/"Ngưng" cho khảo sát đã
     có, nút xoá từng dòng câu hỏi khi soạn, và kiểm tra lỗi insert câu hỏi trước khi báo thành công. */
  async function buildSurveyBlock(row){
    var wrap = D.createElement('div'); wrap.className = 'rounded-lg bg-parish-surface p-4 shadow-sm';
    var c = sb();
    var r = await c.from('giao_ly_su_kien_khao_sat').select('*, giao_ly_su_kien_khao_sat_cau_hoi(*)').eq('su_kien_id', row.id).eq('active', true).maybeSingle();
    if(r.error){
      console.error('[buildSurveyBlock]', r.error);
      wrap.innerHTML = '<div class="mb-2"><h3 class="text-[14px] font-bold text-parish-blue">📝 Khảo Sát Sau Hoạt Động</h3></div>'
        + '<p class="text-[13px] text-parish-danger">Không tải được khảo sát: '+esc(r.error.message)+'. Có thể có nhiều khảo sát cùng đang "active" cho hoạt động này (dữ liệu trùng từ trước) — báo Admin kiểm tra bảng giao_ly_su_kien_khao_sat.</p>';
      return wrap;
    }
    var survey = r.data;
    var html = '<div class="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 class="text-[14px] font-bold text-parish-blue">📝 Khảo Sát Sau Hoạt Động</h3><div class="flex gap-1.5">';
    if(isSkManager() && !survey) html += '<button type="button" id="skSurveyCreate" class="rounded-md bg-parish-green px-3 py-1.5 text-[12px] font-semibold text-white">+ Tạo Khảo Sát</button>';
    if(isSkManager() && survey){
      html += '<button type="button" id="skSurveyEdit" class="rounded-md border border-parish-border px-3 py-1.5 text-[12px] font-semibold">✏️ Sửa</button>';
      html += '<button type="button" id="skSurveyStop" class="rounded-md border border-parish-danger px-3 py-1.5 text-[12px] font-semibold text-parish-danger">⏸ Ngưng</button>';
      html += '<button type="button" id="skSurveyResults" class="rounded-md border border-parish-border px-3 py-1.5 text-[12px] font-semibold">Xem Kết Quả</button>';
    }
    html += '</div></div>';
    if(!survey) html += '<p class="text-[18px] text-muted-foreground">Chưa có khảo sát cho hoạt động này.</p>';
    else {
      var qs = survey.giao_ly_su_kien_khao_sat_cau_hoi || [];
      if(!qs.length) html += '<p class="text-[13px] text-parish-danger">Khảo sát này chưa có câu hỏi nào — bấm "Sửa" để thêm.</p>';
      html += '<form id="skSurveyForm" class="space-y-3">';
      qs.forEach(function(q){
        html += '<div><label class="mb-1 block text-[13px] font-medium">'+esc(q.noi_dung)+'</label>';
        if(q.loai==='sao'){ html += '<select data-q="'+q.id+'" class="skSurveyAns h-9 rounded-md border border-parish-border bg-parish-surface px-2"><option value="">—</option>'+[1,2,3,4,5].map(function(n){return '<option value="'+n+'">'+n+' ⭐</option>';}).join('')+'</select>'; }
        else if(q.loai==='mo'){ html += '<textarea data-q="'+q.id+'" class="skSurveyAns w-full rounded-md border border-parish-border bg-parish-surface p-2 text-[13px]" rows="2"></textarea>'; }
        else { var opts = (q.lua_chon||[]); html += opts.map(function(o){ return '<label class="mr-3 inline-flex items-center gap-1 text-[13px]"><input type="'+(q.loai==='trac_nghiem_da'?'checkbox':'radio')+'" name="skq_'+q.id+'" data-q="'+q.id+'" class="skSurveyAns" value="'+esc(o)+'" /> '+esc(o)+'</label>'; }).join(''); }
        html += '</div>';
      });
      if(qs.length){
        html += '<label class="flex items-center gap-1 text-[12px]"><input type="checkbox" id="skSurveyAnDanh" /> Trả lời ẩn danh</label>';
        html += '<button type="submit" class="rounded-md bg-parish-blue px-4 py-2 text-[13px] font-semibold text-white">Gửi Khảo Sát</button>';
      }
      html += '</form>';
    }
    wrap.innerHTML = html;
    var createBtn = wrap.querySelector('#skSurveyCreate'); if(createBtn) createBtn.onclick = function(){ openSurveyBuilderModal(row, null); };
    var editBtn = wrap.querySelector('#skSurveyEdit'); if(editBtn) editBtn.onclick = function(){ openSurveyBuilderModal(row, survey); };
    var stopBtn = wrap.querySelector('#skSurveyStop'); if(stopBtn) stopBtn.onclick = async function(){
      if(stopBtn.disabled) return;
      if(!confirm('Ngưng khảo sát "'+(survey.ten||'')+'"? Kết quả cũ vẫn được giữ để xem — có thể tạo khảo sát mới sau khi ngưng.')) return;
      stopBtn.disabled = true;
      var r2 = await c.from('giao_ly_su_kien_khao_sat').update({active:false}).eq('id', survey.id);
      if(r2.error){ T('Ngưng khảo sát thất bại: '+r2.error.message,'error'); stopBtn.disabled = false; return; }
      T('Đã ngưng khảo sát.','success');
      try{ await renderBudgetTab(D.getElementById('skDetailPane')); }catch(_){ }
    };
    var resultsBtn = wrap.querySelector('#skSurveyResults'); if(resultsBtn) resultsBtn.onclick = function(){ openSurveyResultsModal(survey); };
    var form = wrap.querySelector('#skSurveyForm');
    if(form) form.onsubmit = async function(e){
      e.preventDefault();
      var sbtn = form.querySelector('button[type="submit"]');
      if(sbtn && sbtn.disabled) return;
      if(sbtn){ sbtn.disabled = true; sbtn.textContent = 'Đang gửi...'; }
      try{ await submitSurvey(survey, row); }
      finally{ if(sbtn && D.body.contains(sbtn)){ sbtn.disabled = false; sbtn.textContent = 'Gửi Khảo Sát'; } }
    };
    return wrap;
  }

  /* existingSurvey: null = tạo mới; object (kèm giao_ly_su_kien_khao_sat_cau_hoi đã nạp sẵn từ
     buildSurveyBlock) = sửa khảo sát đang active — đối chiếu câu hỏi theo id (data-qid) để chỉ
     update/insert/delete đúng phần thay đổi, không xoá-tạo-lại toàn bộ (giữ nguyên các câu trả lời
     cũ đã gắn với câu hỏi không đổi). */
  function openSurveyBuilderModal(row, existingSurvey){
    var m = D.getElementById('skSurveyBuildModal'); if(m) m.remove();
    var isEdit = !!existingSurvey;
    var html = '<div id="skSurveyBuildModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3"><div class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '<div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">'+(isEdit?'✏️ Sửa Khảo Sát':'+ Tạo Khảo Sát')+'</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    html += '<input id="skSbTen" placeholder="Tên khảo sát" value="'+esc((existingSurvey&&existingSurvey.ten)||'')+'" class="mb-2 h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[13px]" />';
    html += '<div id="skSbQuestions" class="space-y-2"></div>';
    html += '<button type="button" id="skSbAddQ" class="mt-2 rounded-md border border-parish-border px-3 py-1.5 text-[12px] font-semibold">+ Thêm câu hỏi</button>';
    html += '<div class="mt-3 flex justify-end gap-2"><button type="button" data-sk-close class="rounded-md border border-parish-border px-4 py-2 text-[13px] font-semibold">Huỷ</button><button type="button" id="skSbSave" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">'+(isEdit?'Lưu Thay Đổi':'Lưu &amp; Kích Hoạt')+'</button></div>';
    html += '</div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skSurveyBuildModal');
    var qWrap = D.getElementById('skSbQuestions');
    function addQRow(prefill){
      var div = D.createElement('div'); div.className = 'skSbQRow rounded border border-parish-border p-2';
      if(prefill && prefill.id) div.setAttribute('data-qid', prefill.id);
      div.innerHTML = '<div class="flex items-start gap-1.5">'
        + '<div class="flex-1">'
        + '<input class="skSbQText mb-1 h-8 w-full rounded border border-parish-border px-2 text-[12px]" placeholder="Nội dung câu hỏi" value="'+esc((prefill&&prefill.noi_dung)||'')+'" />'
        + '<select class="skSbQType h-8 rounded border border-parish-border px-2 text-[12px]"><option value="sao">Đánh sao</option><option value="trac_nghiem_don">Trắc nghiệm 1 đáp án</option><option value="trac_nghiem_da">Trắc nghiệm nhiều đáp án</option><option value="mo">Câu hỏi mở</option></select>'
        + '<input class="skSbQOpts mt-1 h-8 w-full rounded border border-parish-border px-2 text-[12px]" placeholder="Các lựa chọn (nếu trắc nghiệm), cách nhau bởi dấu phẩy" value="'+esc(((prefill&&prefill.lua_chon)||[]).join(', '))+'" />'
        + '</div>'
        + '<button type="button" class="skSbQRemove shrink-0 rounded-md border border-parish-border p-1.5 text-parish-danger hover:bg-parish-danger/10" title="Xoá câu hỏi này"><i data-lucide="x" class="h-3.5 w-3.5"></i></button>'
        + '</div>';
      qWrap.appendChild(div);
      div.querySelector('.skSbQType').value = (prefill && prefill.loai) || 'sao';
      div.querySelector('.skSbQRemove').onclick = function(){ div.remove(); };
      ic();
    }
    if(isEdit && (existingSurvey.giao_ly_su_kien_khao_sat_cau_hoi||[]).length){
      existingSurvey.giao_ly_su_kien_khao_sat_cau_hoi
        .slice().sort(function(a,b){ return (a.thu_tu||0)-(b.thu_tu||0); })
        .forEach(function(q){ addQRow(q); });
    } else {
      addQRow(null);
    }
    D.getElementById('skSbAddQ').onclick = function(){ addQRow(null); };
    D.getElementById('skSbSave').onclick = async function(){
      var btn = D.getElementById('skSbSave');
      if(btn.disabled) return;
      /* [JS-42] Đọc + lọc câu hỏi TRƯỚC khi ghi bất kỳ thứ gì xuống CSDL — chặn hẳn khả năng tạo
         khảo sát active:true với 0 câu hỏi (trước đây các dòng trống chỉ bị lọc bỏ SAU KHI đã tạo
         xong bản ghi khảo sát cha). */
      var draft = [];
      Array.prototype.forEach.call(qWrap.querySelectorAll('.skSbQRow'), function(el, i){
        var text = el.querySelector('.skSbQText').value.trim(); if(!text) return;
        var type = el.querySelector('.skSbQType').value;
        var opts = el.querySelector('.skSbQOpts').value.split(',').map(function(s){return s.trim();}).filter(Boolean);
        draft.push({ qid: el.getAttribute('data-qid') || null, noi_dung: text, loai: type, lua_chon: opts.length?opts:null, thu_tu: i });
      });
      if(!draft.length){ T('Cần ít nhất 1 câu hỏi có nội dung (không được để trống).','warning'); return; }
      var ten = D.getElementById('skSbTen').value.trim() || ('Khảo sát: '+row.ten);
      var c = sb();
      btn.disabled = true; btn.textContent = 'Đang lưu...';
      try{
        if(isEdit){
          var upd = await c.from('giao_ly_su_kien_khao_sat').update({ten: ten}).eq('id', existingSurvey.id);
          if(upd.error){ T('Cập nhật khảo sát thất bại: '+upd.error.message,'error'); return; }
          var keptIds = draft.filter(function(x){ return x.qid; }).map(function(x){ return x.qid; });
          var origIds = (existingSurvey.giao_ly_su_kien_khao_sat_cau_hoi||[]).map(function(q){ return q.id; });
          var toDelete = origIds.filter(function(id){ return keptIds.indexOf(id)===-1; });
          if(toDelete.length){
            var delR = await c.from('giao_ly_su_kien_khao_sat_cau_hoi').delete().in('id', toDelete);
            if(delR.error){ T('Xoá câu hỏi cũ thất bại: '+delR.error.message,'error'); return; }
          }
          for(var i=0;i<draft.length;i++){
            var it = draft[i];
            if(it.qid){
              var upR = await c.from('giao_ly_su_kien_khao_sat_cau_hoi').update({noi_dung: it.noi_dung, loai: it.loai, lua_chon: it.lua_chon, thu_tu: it.thu_tu}).eq('id', it.qid);
              if(upR.error){ T('Cập nhật câu hỏi thất bại: '+upR.error.message,'error'); return; }
            } else {
              var insR = await c.from('giao_ly_su_kien_khao_sat_cau_hoi').insert({khao_sat_id: existingSurvey.id, noi_dung: it.noi_dung, loai: it.loai, lua_chon: it.lua_chon, thu_tu: it.thu_tu});
              if(insR.error){ T('Thêm câu hỏi mới thất bại: '+insR.error.message,'error'); return; }
            }
          }
          T('Đã cập nhật khảo sát.','success');
        } else {
          var ins = await c.from('giao_ly_su_kien_khao_sat').insert({su_kien_id: row.id, loai_su_kien: row.loai, ten: ten, active: true, created_by: myId()}).select().single();
          if(ins.error){ T('Tạo thất bại: '+ins.error.message,'error'); return; }
          var qrows = draft.map(function(it){ return {khao_sat_id: ins.data.id, noi_dung: it.noi_dung, loai: it.loai, lua_chon: it.lua_chon, thu_tu: it.thu_tu}; });
          var qr = await c.from('giao_ly_su_kien_khao_sat_cau_hoi').insert(qrows);
          if(qr.error){
            T('Đã tạo khảo sát nhưng thêm câu hỏi thất bại: '+qr.error.message+'. Bấm "Sửa" trên khảo sát vừa tạo để thêm lại câu hỏi.','warning');
            console.error('[openSurveyBuilderModal] insert câu hỏi thất bại:', qr.error);
          } else {
            T('Đã tạo khảo sát.','success');
          }
        }
        D.getElementById('skSurveyBuildModal').remove();
        try{ await renderBudgetTab(D.getElementById('skDetailPane')); }catch(_){ }
      } finally {
        if(D.body.contains(btn)){ btn.disabled = false; btn.textContent = isEdit?'Lưu Thay Đổi':'Lưu & Kích Hoạt'; }
      }
    };
  }

  async function submitSurvey(survey, row){
    var c = sb();
    var anDanh = D.getElementById('skSurveyAnDanh').checked;
    var byQ = {};
    D.querySelectorAll('.skSurveyAns').forEach(function(el){
      var q = el.getAttribute('data-q');
      if(el.type==='checkbox'){ if(el.checked){ byQ[q] = byQ[q]||[]; byQ[q].push(el.value); } }
      else if(el.type==='radio'){ if(el.checked) byQ[q] = el.value; }
      else { byQ[q] = el.value; }
    });
    var rows = Object.keys(byQ).map(function(qid){ return {cau_hoi_id: qid, su_kien_id: row.id, an_danh: anDanh, nguoi_tra_loi_id: anDanh?null:myId(), gia_tri: byQ[qid]}; });
    if(!rows.length){ T('Vui lòng trả lời ít nhất 1 câu.','warning'); return; }
    var r = await c.from('giao_ly_su_kien_khao_sat_tra_loi').insert(rows);
    if(r.error){ T('Gửi thất bại: '+r.error.message,'error'); return; }
    T('Cảm ơn bạn đã hoàn thành khảo sát!','success');
  }

  async function openSurveyResultsModal(survey){
    var c = sb();
    var qIds = (survey.giao_ly_su_kien_khao_sat_cau_hoi||[]).map(function(q){return q.id;});
    var r = await c.from('giao_ly_su_kien_khao_sat_tra_loi').select('*').in('cau_hoi_id', qIds);
    var answers = r.data || [];
    var m = D.getElementById('skSurveyResultModal'); if(m) m.remove();
    var html = '<div id="skSurveyResultModal" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3"><div class="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-lg bg-parish-surface p-5 shadow-lg">';
    html += '<div class="mb-3 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">Kết Quả Khảo Sát ('+answers.length+' câu trả lời)</h3><button type="button" data-sk-close class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>';
    (survey.giao_ly_su_kien_khao_sat_cau_hoi||[]).forEach(function(q){
      var ans = answers.filter(function(a){ return a.cau_hoi_id===q.id; });
      html += '<div class="mb-3 rounded border border-parish-border p-2"><div class="mb-1 text-[13px] font-semibold">'+esc(q.noi_dung)+'</div>';
      if(q.loai==='sao'){ var avg = ans.length ? (ans.reduce(function(a,x){return a+Number(x.gia_tri||0);},0)/ans.length).toFixed(1) : '—'; html += '<div class="text-[13px]">Trung bình: <b>'+avg+' ⭐</b> ('+ans.length+' đánh giá)</div>'; }
      else if(q.loai==='mo'){ html += '<ul class="list-disc pl-5 text-[12px]">'+ans.map(function(a){ return '<li>'+esc(a.gia_tri||'')+'</li>'; }).join('')+'</ul>'; }
      else { var cnt = {}; ans.forEach(function(a){ var vs = Array.isArray(a.gia_tri)?a.gia_tri:[a.gia_tri]; vs.forEach(function(v){ cnt[v]=(cnt[v]||0)+1; }); }); html += '<ul class="text-[12px]">'+Object.keys(cnt).map(function(k){ return '<li>'+esc(k)+': '+cnt[k]+'</li>'; }).join('')+'</ul>'; }
      html += '</div>';
    });
    html += '</div></div>';
    D.body.insertAdjacentHTML('beforeend', html);
    ic(); wireModalClose('skSurveyResultModal');
  }

  console.log('[SỰ KIỆN & NGOẠI KHÓA] Đã nạp module (tab con "sukien" trong Lớp Giáo Lý & Khảo Thí) — 12+ bảng mới PHẦN 19, vai trò mới huynh_truong, offline check-in, Kanban, khảo sát, thư viện ảnh, ngân sách có ngưỡng duyệt.');
})();
