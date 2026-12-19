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
    cam_trai:  {label:'Cắm Trại',  color:'parish-gold',   icon:'tent', badge:'warning', accent:'--warning'},
    van_nghe:  {label:'Văn Nghệ',  color:'parish-purple', icon:'music-4', badge:'info', accent:'--info'},
    bac_ai:    {label:'Bác Ái',    color:'parish-green',  icon:'heart-handshake', badge:'success', accent:'--success'},
    hoc_thuat: {label:'Học Thuật', color:'parish-blue',   icon:'graduation-cap', badge:'primary', accent:'--primary'},
    do_vui:    {label:'Đố Vui',    color:'parish-danger', icon:'puzzle', badge:'danger', accent:'--danger'},
    khac:      {label:'Khác',      color:'muted-foreground', icon:'flag', badge:'neutral', accent:'--text-faint'}
  };
  function loaiMeta(k){ return LOAI_META[k] || LOAI_META.khac; }
  var TRANGTHAI_META = {
    lap_ke_hoach: {label:'Lập Kế Hoạch',     color:'muted-foreground', badge:'neutral'},
    mo_dang_ky:   {label:'Đang Mở Đăng Ký',  color:'parish-blue', badge:'info'},
    dang_dien_ra: {label:'Đang Diễn Ra',     color:'parish-green', badge:'success'},
    hoan_thanh:   {label:'Hoàn Thành',       color:'parish-gold', badge:'primary'}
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
  var STATE = { mode:'list', calendar:false, calOffset:0, calOpen:{}, filter:{q:'',loai:'',trangthai:''}, rows:[], listErr:null, listSeq:0, current:null, tab:'overview',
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
  /* [7.1d] loadEvents không còn nuốt lỗi: lỗi truy vấn chính → STATE.listErr (danh sách vẽ khối lỗi + Thử lại, không giả làm "chưa có hoạt động");
     lỗi đếm sĩ số → toast cảnh báo, thẻ ghi "Chưa tải được sĩ số" và không vẽ thanh tiến độ (trước đây hiện 0 em / 0%). */
  async function loadEvents(){
    STATE.listErr = null;
    var c = sb(); if(!c) return [];
    var r = await c.from('giao_ly_su_kien').select('*').eq('is_deleted', false).order('thoi_gian_bat_dau', {ascending:false});
    if(r.error){ STATE.listErr = r.error.message; T('Tải danh sách hoạt động thất bại: '+r.error.message,'error'); return []; }
    var rows = r.data || [];
    if(rows.length){
      var ids = rows.map(function(x){ return x.id; });
      var r2 = await c.from('giao_ly_su_kien_thanh_vien').select('su_kien_id,trang_thai').in('su_kien_id', ids);
      if(r2.error){
        T('Không tải được sĩ số: '+r2.error.message,'warning');
        rows.forEach(function(x){ x.__cnt = null; });
        return rows;
      }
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
    var my = ++STATE.listSeq;
    listEl.setAttribute('aria-busy','true');
    listEl.innerHTML = '<div class="sf-state sf-state--compact sk-list-load" role="status"><p class="sf-state__text">Đang tải danh sách hoạt động…</p></div>';
    var rows = [];
    try{
      rows = await loadEvents();
      if(my !== STATE.listSeq) return;
      STATE.rows = rows;
      await autoAdvanceStatuses();
    }catch(ex){
      if(my !== STATE.listSeq) return;
      STATE.rows = []; STATE.listErr = (ex && ex.message) || String(ex);
    }
    if(my !== STATE.listSeq) return;
    listEl.removeAttribute('aria-busy');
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

  /* [7.1a] Tiêu đề + thanh lọc dùng thành phần chung (sf-btn, sf-field, sf-input, sf-select, .sf-filterbar).
     Phần đầu và thanh lọc chỉ vẽ MỘT lần; gõ/chọn lọc chỉ vẽ lại vùng kết quả #skListBody
     (trước đây vẽ lại cả trang nên ô tìm mất con trỏ sau mỗi chữ gõ). */
  function filterActive(){ var f = STATE.filter; return !!(f.q || f.loai || f.trangthai); }
  function paintList(){
    var listEl = D.getElementById('skListView'); if(!listEl) return;
    var canCreate = isSkManager();
    var html = '';
    html += '<div class="sk-head">';
    html += '  <div><h2 class="sk-head__title">🚩 Sự Kiện &amp; Ngoại Khóa</h2><p class="sk-head__sub">Cắm trại, văn nghệ, bác ái, ngoại khóa giáo lý — quản lý từ kế hoạch tới quyết toán.</p></div>';
    if(canCreate) html += '  <button type="button" id="skBtnCreate" class="sf-btn sf-btn--primary"><i data-lucide="plus" class="h-4 w-4"></i>Tạo Hoạt Động Mới</button>';
    html += '</div>';
    if(STATE.listErr){
      html += '<div class="sf-state sf-state--error sk-list-err" role="alert"><div class="sf-state__icon" aria-hidden="true">⚠️</div>'
        +'<p class="sf-state__text">Không tải được danh sách hoạt động: '+esc(STATE.listErr)+'</p>'
        +'<div class="sf-state__actions"><button type="button" id="skListRetry" class="sf-btn sf-btn--secondary sf-btn--sm">Thử lại</button></div></div>';
      listEl.innerHTML = html;
      ic();
      var rb = D.getElementById('skListRetry'); if(rb) rb.onclick = function(){ renderList(); };
      var cb = D.getElementById('skBtnCreate'); if(cb) cb.onclick = function(){ openEditEventModal(null); };
      return;
    }
    html += '<div id="skFilterBar" class="sf-filterbar sk-filterbar" role="search" aria-label="Lọc hoạt động">';
    html += '  <div class="sf-field"><label class="sf-label" for="skFilterQ">Tìm kiếm</label><input id="skFilterQ" type="search" class="sf-input" placeholder="Tìm theo tên/địa điểm…" autocomplete="off" value="'+esc(STATE.filter.q)+'" /></div>';
    html += '  <div class="sf-field"><label class="sf-label" for="skFilterLoai">Loại hoạt động</label><select id="skFilterLoai" class="sf-select"><option value="">Tất cả loại hoạt động</option>' +
            Object.keys(LOAI_META).map(function(k){ return '<option value="'+k+'"'+(STATE.filter.loai===k?' selected':'')+'>'+esc(LOAI_META[k].label)+'</option>'; }).join('') + '</select></div>';
    html += '  <div class="sf-field"><label class="sf-label" for="skFilterTT">Trạng thái</label><select id="skFilterTT" class="sf-select"><option value="">Tất cả trạng thái</option>' +
            TT_ORDER.map(function(k){ return '<option value="'+k+'"'+(STATE.filter.trangthai===k?' selected':'')+'>'+esc(ttMeta(k).label)+'</option>'; }).join('') + '</select></div>';
    html += '  <button type="button" id="skFilterClear" class="sf-btn sf-btn--ghost"'+(filterActive()?'':' hidden')+'>Xóa lọc</button>';
    html += '  <button type="button" id="skBtnCalToggle" class="sf-btn '+(STATE.calendar?'sf-btn--primary':'sf-btn--secondary')+'" aria-pressed="'+(STATE.calendar?'true':'false')+'"><i data-lucide="calendar" class="h-4 w-4"></i>'+(STATE.calendar?'Xem Danh Sách':'Xem Lịch')+'</button>';
    html += '</div>';
    html += '<div id="skListBody"></div>';
    listEl.innerHTML = html;
    paintListBody();
    ic();
    wireListEvents();
  }

  function paintListBody(){
    var body = D.getElementById('skListBody'); if(!body) return;
    var rows = filteredRows();
    var html = '';
    if(STATE.calendar){
      html += calendarHtml(rows);
    } else if(!rows.length){
      if(filterActive()){
        html += '<div class="sf-state sf-state--empty sk-list-empty"><div class="sf-state__icon" aria-hidden="true">🔎</div><p class="sf-state__text">Chưa có hoạt động nào khớp bộ lọc.</p>'
          +'<div class="sf-state__actions"><button type="button" id="skEmptyClear" class="sf-btn sf-btn--secondary sf-btn--sm">Xóa lọc</button></div></div>';
      } else {
        html += '<div class="sf-state sf-state--empty sk-list-empty"><div class="sf-state__icon" aria-hidden="true">🚩</div><p class="sf-state__text">Chưa có hoạt động nào.</p>'
          +(isSkManager()?'<div class="sf-state__actions"><button type="button" id="skEmptyCreate" class="sf-btn sf-btn--primary sf-btn--sm">Tạo Hoạt Động Mới</button></div>':'')+'</div>';
      }
    } else {
      html += '<div class="sk-grid">';
      rows.forEach(function(r){ html += cardHtml(r); });
      html += '</div>';
    }
    body.innerHTML = html;
    ic();
    if(STATE.calendar){
      var goCal = function(id, fn){
        var b = D.getElementById(id); if(!b) return;
        b.onclick = function(){ fn(); paintListBody(); var t = D.getElementById(id); if(!t || t.disabled) t = D.getElementById('skCalNext'); if(t) t.focus(); };
      };
      goCal('skCalPrev', function(){ STATE.calOffset = (STATE.calOffset||0) - 1; });
      goCal('skCalNext', function(){ STATE.calOffset = (STATE.calOffset||0) + 1; });
      goCal('skCalToday', function(){ STATE.calOffset = 0; });
      D.querySelectorAll('#skListBody .sk-cal__more').forEach(function(b){
        b.onclick = function(){
          var k = b.getAttribute('data-sk-day'); STATE.calOpen[k] = !STATE.calOpen[k]; paintListBody();
          var t = D.querySelector('#skListBody .sk-cal__more[data-sk-day="'+k+'"]'); if(t) t.focus();
        };
      });
    }
    var ec = D.getElementById('skEmptyClear'); if(ec) ec.onclick = function(){ var b = D.getElementById('skFilterClear'); if(b) b.click(); };
    var en = D.getElementById('skEmptyCreate'); if(en) en.onclick = function(){ var b = D.getElementById('skBtnCreate'); if(b) b.click(); };
    D.querySelectorAll('#skListBody .sk-card').forEach(function(el){
      el.onclick = function(){ openDetail(el.getAttribute('data-sk-id')); };
      el.onkeydown = function(e){ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); openDetail(el.getAttribute('data-sk-id')); } };
    });
  }

  /* [7.1b] Thẻ hoạt động dùng .sf-card--interactive; loại và trạng thái là .sf-badge (luôn có chữ, có icon/chấm).
     Giữ .sk-card + data-sk-id (mọi bộ xử lý và bài kiểm cũ dựa vào đó); thêm tabindex/role để mở bằng bàn phím. */
  /* 7.1c — thanh tiến độ trên thẻ: đang diễn ra/hoàn thành = đã điểm danh/đã đăng ký; còn lại = đã đăng ký/sĩ số dự kiến.
   * Mẫu số 0 (chưa có ai, hoặc chưa đặt sĩ số dự kiến) → không vẽ thanh. Không đổi dữ liệu, chỉ đọc __cnt. */
  function tienDoThe(r, cnt){
    var tu, den;
    if(r.trang_thai==='dang_dien_ra' || r.trang_thai==='hoan_thanh'){ tu = cnt.attended; den = cnt.total; }
    else { tu = cnt.total; den = Number(r.si_so_du_kien)||0; }
    if(!(den>0)) return null;
    return {pct: Math.round(100*tu/den), tu: tu, den: den};
  }

  function cardHtml(r){
    var lm = loaiMeta(r.loai), tm = ttMeta(r.trang_thai);
    var cntUnknown = (r.__cnt === null);
    var cnt = r.__cnt || {total:0, attended:0};
    var footRight = 'Sĩ số: '+cnt.total+(r.si_so_du_kien?'/'+r.si_so_du_kien:'')+' em';
    if(r.trang_thai==='dang_dien_ra' || r.trang_thai==='hoan_thanh') footRight = 'Đã điểm danh: '+cnt.attended+'/'+cnt.total+' em';
    else if(r.trang_thai==='mo_dang_ky') footRight = 'Đã đăng ký: '+cnt.total+' em';
    if(cntUnknown) footRight = 'Chưa tải được sĩ số';
    var tdo = cntUnknown ? null : tienDoThe(r, cnt);
    var html = '';
    html += '<article class="sk-card sf-card sf-card--interactive" style="--_c:var('+lm.accent+')" data-sk-id="'+r.id+'" tabindex="0" role="button">';
    html += '  <div class="sf-card__body">';
    html += '    <div class="sk-card__badges">';
    html += '      <span class="sf-badge sf-badge--'+lm.badge+'"><i data-lucide="'+lm.icon+'" class="h-3 w-3" aria-hidden="true"></i>'+esc(lm.label)+'</span>';
    html += '      <span class="sf-badge sf-badge--'+tm.badge+' sf-badge--dot">'+esc(tm.label)+'</span>';
    html += '    </div>';
    html += '    <h3 data-no-i18n class="sk-card__title">'+esc(r.ten)+'</h3>';
    html += '    <ul class="sk-card__meta">';
    if(r.dia_diem) html += '      <li data-no-i18n><i data-lucide="map-pin" class="h-3 w-3" aria-hidden="true"></i>'+esc(r.dia_diem)+'</li>';
    html += '      <li><i data-lucide="clock" class="h-3 w-3" aria-hidden="true"></i>'+vnDate(r.thoi_gian_bat_dau)+(r.thoi_gian_ket_thuc?(' — '+vnDate(r.thoi_gian_ket_thuc)):'')+'</li>';
    html += '    </ul>';
    if(tdo){
      html += '    <div class="sk-card__prog">';
      html += '      <div class="sk-bar'+(tdo.pct>100?' sk-bar--over':(tdo.pct===100?' sk-bar--full':''))+'" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(tdo.pct,100)+'" aria-labelledby="skc-'+r.id+'" data-pct="'+tdo.pct+'"><span class="sk-bar__fill" style="width:'+Math.min(tdo.pct,100)+'%"></span></div>';
      html += '      <span class="sk-card__pct">'+tdo.pct+'%</span>';
      html += '    </div>';
    }
    html += '  </div>';
    html += '  <div class="sf-card__footer sk-card__foot">';
    html += '    <span class="sk-card__count" id="skc-'+r.id+'">'+esc(footRight)+'</span>';
    html += '    <span class="sk-card__go">Chi tiết →</span>';
    html += '  </div>';
    html += '</article>';
    return html;
  }

  var CAL_MAX = 3; /* 7.2c — tối đa 3 chip mỗi ngày; nhiều hơn thì gọn lại kèm nút "+N nữa" */
  function calendarHtml(rows){
    var now = new Date(), off = STATE.calOffset||0, vm = new Date(now.getFullYear(), now.getMonth()+off, 1), y = vm.getFullYear(), m = vm.getMonth();
    var first = new Date(y,m,1), startDow = first.getDay();
    var daysInMonth = new Date(y,m+1,0).getDate();
    var byDay = {};
    rows.forEach(function(r){
      if(!r.thoi_gian_bat_dau) return;
      var d = new Date(r.thoi_gian_bat_dau);
      if(d.getFullYear()===y && d.getMonth()===m){ var k=d.getDate(); (byDay[k]=byDay[k]||[]).push(r); }
    });
    var homNay = off===0 ? now.getDate() : 0;
    var html = '<div class="sk-cal">';
    html += '<div class="sk-cal__head">';
    html += '  <div class="sk-cal__nav"><button type="button" id="skCalPrev" class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Tháng trước" title="Tháng trước"><i data-lucide="chevron-left" class="h-4 w-4" aria-hidden="true"></i></button>';
    html += '  <button type="button" id="skCalNext" class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Tháng sau" title="Tháng sau"><i data-lucide="chevron-right" class="h-4 w-4" aria-hidden="true"></i></button></div>';
    html += '  <div class="sk-cal__title" aria-live="polite">Tháng '+(m+1)+'/'+y+'</div>';
    html += '  <button type="button" id="skCalToday" class="sf-btn sf-btn--secondary sf-btn--sm"'+(off===0?' disabled':'')+'>Hôm nay</button>';
    html += '</div>';
    html += '<div class="sk-cal__grid grid grid-cols-7">';
    ['CN','T2','T3','T4','T5','T6','T7'].forEach(function(d, i){ html += '<div class="sk-cal__dow'+((i===0||i===6)?' sk-cal__dow--we':'')+'">'+d+'</div>'; });
    for(var i=0;i<startDow;i++) html += '<div class="sk-cal__pad"></div>';
    for(var d2=1; d2<=daysInMonth; d2++){
      var evs = byDay[d2] || [], dow = (startDow + d2 - 1) % 7;
      html += '<div class="sk-cal__day'+((dow===0||dow===6)?' sk-cal__day--we':'')+(d2===homNay?' sk-cal__day--today':'')+'"'+(d2===homNay?' aria-current="date"':'')+'>';
      html += '<div class="sk-cal__num">'+d2+'</div>';
      var dKey = y+'-'+(m+1)+'-'+d2, moRong = !!STATE.calOpen[dKey], hien = (evs.length>CAL_MAX && !moRong) ? evs.slice(0, CAL_MAX) : evs;
      hien.forEach(function(r){
        var lm = loaiMeta(r.loai);
        html += '<div class="sk-card sk-cal__ev" style="--_c:var('+lm.accent+')" data-sk-id="'+r.id+'" tabindex="0" role="button" data-no-i18n title="'+esc(r.ten)+'">'+esc(r.ten)+'</div>';
      });
      if(evs.length>CAL_MAX) html += '<button type="button" class="sk-cal__more" data-sk-day="'+dKey+'" aria-expanded="'+(moRong?'true':'false')+'">'+(moRong?'Thu gọn':'+'+(evs.length-CAL_MAX)+' nữa')+'</button>';
      html += '</div>';
    }
    html += '</div></div>';
    return html;
  }

  function wireListEvents(){
    function sync(){
      var c = D.getElementById('skFilterClear'); if(c) c.hidden = !filterActive();
      paintListBody();
    }
    var q = D.getElementById('skFilterQ'); if(q) q.oninput = function(){ STATE.filter.q = q.value; sync(); };
    var lo = D.getElementById('skFilterLoai'); if(lo) lo.onchange = function(){ STATE.filter.loai = lo.value; sync(); };
    var tt = D.getElementById('skFilterTT'); if(tt) tt.onchange = function(){ STATE.filter.trangthai = tt.value; sync(); };
    var clr = D.getElementById('skFilterClear');
    if(clr) clr.onclick = function(){
      STATE.filter = {q:'', loai:'', trangthai:''};
      if(q) q.value = ''; if(lo) lo.value = ''; if(tt) tt.value = '';
      sync(); if(q) q.focus();
    };
    var cal = D.getElementById('skBtnCalToggle');
    if(cal) cal.onclick = function(){ STATE.calOffset = 0; STATE.calOpen = {}; STATE.calendar = !STATE.calendar; paintList(); var b = D.getElementById('skBtnCalToggle'); if(b) b.focus(); };
    var btn = D.getElementById('skBtnCreate'); if(btn) btn.onclick = function(){ openEditEventModal(null); };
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
    if(STATE._opening) return; /* [7.3g] bấm đôi thẻ hoạt động chỉ mở một lần */
    STATE._opening = true;
    var r;
    try{ r = await c.from('giao_ly_su_kien').select('*').eq('id', id).single(); }
    catch(ex){ r = { error: ex }; }
    finally{ STATE._opening = false; }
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

  var SK_EDIT_BTN_HTML = '<button type="button" id="skBtnEditCore" class="sf-btn sf-btn--secondary"><i data-lucide="pencil" class="h-4 w-4" aria-hidden="true"></i>Sửa</button>';
  function paintDetailShell(){
    var detEl = D.getElementById('skDetailView'); if(!detEl) return;
    var row = STATE.current, lm = loaiMeta(row.loai);
    var html = '';
    var tm = ttMeta(row.trang_thai);
    html += '<button type="button" id="skBtnBack" class="sf-btn sf-btn--ghost sk-back"><i data-lucide="arrow-left" class="h-4 w-4" aria-hidden="true"></i>Quay lại danh sách sự kiện</button>';
    html += '<header class="sk-dhead" style="--_c:var('+lm.accent+')">';
    html += '  <div class="sk-dhead__main">';
    html += '    <div class="sk-card__badges">';
    html += '      <span class="sf-badge sf-badge--'+lm.badge+'"><i data-lucide="'+lm.icon+'" class="h-3 w-3" aria-hidden="true"></i>'+esc(lm.label)+'</span>';
    html += '      <span class="sf-badge sf-badge--'+tm.badge+' sf-badge--dot">'+esc(tm.label)+'</span>';
    html += '    </div>';
    html += '    <h1 data-no-i18n class="sk-dhead__title">'+esc(row.ten)+'</h1>';
    html += '    <p id="skDetailMeta" class="sk-dhead__meta">'+metaLineHtml(row)+'</p>';
    html += '  </div>';
    html += '  <div id="skDetailActions" class="sk-dhead__actions">';
    if(isSkManager()) html += SK_EDIT_BTN_HTML;
    html += '  </div>';
    html += '</header>';
    html += '<div id="skDetailTabs" class="sf-tabs sk-dtabs" role="tablist" aria-label="Chi tiết hoạt động"></div>';
    html += '<div id="skDetailPane" role="tabpanel"></div>';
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
    btn.className = 'sf-btn sf-btn--secondary';
    btn.innerHTML = '<i data-lucide="pencil" class="h-4 w-4" aria-hidden="true"></i>Sửa';
    btn.onclick = function(){ openEditEventModal(row); };
    actionsWrap.appendChild(btn);
    ic();
  }

  function metaLineHtml(row){
    return '<i data-lucide="map-pin" class="h-3 w-3 inline -mt-0.5"></i> <span data-no-i18n>'+esc(row.dia_diem||'—')+'</span> &nbsp;•&nbsp; <i data-lucide="clock" class="h-3 w-3 inline -mt-0.5"></i> '+vnDate(row.thoi_gian_bat_dau)+(row.thoi_gian_ket_thuc?(' – '+vnDate(row.thoi_gian_ket_thuc)):'')+' &nbsp;•&nbsp; <i data-lucide="user" class="h-3 w-3 inline -mt-0.5"></i> Phụ trách: <span data-no-i18n>'+esc(row.__phuTrachName||'—')+'</span>'
      + (row.thu_quy_id ? (' &nbsp;•&nbsp; <i data-lucide="banknote" class="h-3 w-3 inline -mt-0.5"></i> Thủ quỹ: <span data-no-i18n>'+esc(row.__thuQuyName||'—')+'</span>') : '');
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
  function paintDetailTabs(keepFocus){
    var wrap = D.getElementById('skDetailTabs'); if(!wrap) return;
    if(wrap.contains(D.activeElement)) keepFocus = true; /* tab Phân Công tự vẽ lại thanh tab khi đếm việc: giữ tiêu điểm bàn phím */
    var html = '';
    DETAIL_TABS.forEach(function(t){
      var on = STATE.tab === t.key;
      var badge = (t.key==='kanban' && STATE.__openTaskCount) ? '<span class="sf-badge sf-badge--danger sf-badge--sm">'+STATE.__openTaskCount+'</span>' : '';
      html += '<button type="button" role="tab" data-sk-tab="'+t.key+'" class="sf-tab'+(on?' is-active':'')+'" aria-selected="'+(on?'true':'false')+'" aria-controls="skDetailPane" tabindex="'+(on?'0':'-1')+'"><i data-lucide="'+t.icon+'" class="h-4 w-4" aria-hidden="true"></i><span>'+t.label+'</span>'+badge+'</button>';
    });
    wrap.innerHTML = html;
    ic();
    function go(key, focus){ STATE.tab = key; paintDetailTabs(focus); loadDetailTab(); }
    wrap.querySelectorAll('[data-sk-tab]').forEach(function(b){
      b.onclick = function(){ go(b.getAttribute('data-sk-tab'), true); };
    });
    wrap.onkeydown = function(e){
      var k = e.key; if(k!=='ArrowLeft' && k!=='ArrowRight' && k!=='Home' && k!=='End') return;
      var i = DETAIL_TABS.map(function(t){ return t.key; }).indexOf(STATE.tab), n = DETAIL_TABS.length;
      i = k==='Home' ? 0 : k==='End' ? n-1 : (i + (k==='ArrowRight'?1:-1) + n) % n;
      e.preventDefault(); go(DETAIL_TABS[i].key, true);
    };
    if(keepFocus){ var cur = wrap.querySelector('[data-sk-tab="'+STATE.tab+'"]'); if(cur) cur.focus(); }
  }

  /* [7.3g] Vùng tab của trang chi tiết: trạng thái đang tải / lỗi dùng .sf-state, có nút Thử lại; các lần tải nối tiếp nhau
     (đổi tab nhanh chỉ vẽ tab cuối, tab chậm không ghi đè tab mới); lỗi bất ngờ không còn để vùng kẹt ở "Đang tải…".
     Giữ nguyên: #skDetailPane, các hàm render*Tab, thứ tự tab, mọi câu chữ cũ. */
  var paneSeq = 0, paneChain = Promise.resolve();
  function paneError(pane, text){
    pane.removeAttribute('aria-busy'); pane.setAttribute('tabindex','-1');
    pane.innerHTML = '<div class="sf-state sf-state--error sk-pane-err" role="alert"><div class="sf-state__icon" aria-hidden="true">⚠️</div>'
      +'<p class="sf-state__text">'+esc(text)+'</p>'
      +'<div class="sf-state__actions"><button type="button" id="skPaneRetry" class="sf-btn sf-btn--secondary sf-btn--sm">Thử lại</button></div></div>';
    var b = D.getElementById('skPaneRetry');
    if(b) b.onclick = async function(){ b.disabled = true; await loadDetailTab(); var p2 = D.getElementById('skDetailPane'); if(p2 && p2.getAttribute('tabindex')==='-1') p2.focus(); };
  }
  function loadDetailTab(){
    var my = ++paneSeq;
    paneChain = paneChain.then(function(){ if(my !== paneSeq) return; return runDetailTab(); });
    return paneChain;
  }
  async function runDetailTab(){
    var pane = D.getElementById('skDetailPane'); if(!pane) return;
    pane.setAttribute('aria-busy','true');
    pane.innerHTML = '<div class="sf-state sf-state--compact sk-pane-load" role="status"><p class="sf-state__text">Đang tải…</p></div>';
    try{
      if(STATE.tab==='overview') await renderOverviewTab(pane);
      else if(STATE.tab==='agenda') await renderAgendaTab(pane);
      else if(STATE.tab==='roster') await renderRosterTab(pane);
      else if(STATE.tab==='kanban') await renderKanbanTab(pane);
      else if(STATE.tab==='budget') await renderBudgetTab(pane);
    }catch(ex){
      console.error('[loadDetailTab]', ex);
      var p2 = D.getElementById('skDetailPane'); if(p2) paneError(p2, 'Không tải được nội dung: '+((ex && ex.message) || ex));
      return;
    }
    var p3 = D.getElementById('skDetailPane'); if(p3) p3.removeAttribute('aria-busy');
  }

  /* ---------- TAB 1: TỔNG QUAN ---------- */
  async function renderOverviewTab(pane){
    var row = STATE.current, c = sb();
    var logs = [], notes = [];
    if(c){
      var r1 = await c.from('giao_ly_su_kien_thong_bao_log').select('*').eq('su_kien_id', row.id).order('gui_luc', {ascending:false}).limit(20);
      if(r1.error){ paneError(pane, 'Không tải được Tổng Quan: '+r1.error.message); return; }
      logs = r1.data || [];
      if(isSkStaff()){
        var r2 = await c.from('giao_ly_su_kien_bang_tin').select('*').eq('su_kien_id', row.id).order('created_at', {ascending:false}).limit(50);
        if(r2.error){ paneError(pane, 'Không tải được Tổng Quan: '+r2.error.message); return; }
        notes = r2.data || [];
      }
    }
    /* [7.3b] Tab Tổng Quan dùng thành phần chung: .sf-card (+ header/body), .sf-btn, .sf-input, .sf-state--compact.
       Giữ nguyên: #skBtnSendNotice, #skNoteInput, #skNoteSend, các câu chữ cũ, truy vấn dữ liệu, openSendNoticeModal. */
    function empty(ic0, t){ return '<div class=\"sf-state sf-state--compact sk-ov__empty\"><div class=\"sf-state__icon\" aria-hidden=\"true\">'+ic0+'</div><p class=\"sf-state__text\">'+t+'</p></div>'; }
    var html = '<div class=\"sk-ov\">';
    html += '<div class=\"sk-ov__top\">';
    html += '  <section class=\"sf-card sk-ov__card\" aria-labelledby=\"skOvDescT\">';
    html += '    <div class=\"sf-card__header\"><h3 id=\"skOvDescT\" class=\"sf-card__title\"><i data-lucide=\"file-text\" class=\"h-4 w-4\" aria-hidden=\"true\"></i> Mô Tả / Kế Hoạch</h3></div>';
    html += '    <div class=\"sf-card__body\">' + (row.mo_ta ? '<p class=\"sk-ov__desc\" data-no-i18n>'+esc(row.mo_ta)+'</p>' : empty('📝','Chưa có mô tả.')) + '</div>';
    html += '  </section>';
    html += '  <section class=\"sf-card sk-ov__card\" aria-labelledby=\"skOvNoticeT\">';
    html += '    <div class=\"sf-card__header\"><h3 id=\"skOvNoticeT\" class=\"sf-card__title\"><i data-lucide=\"bell\" class=\"h-4 w-4\" aria-hidden=\"true\"></i> Thông Báo Đã Gửi Cho Phụ Huynh</h3>' + (isSkStaff() ? '<div class=\"sf-card__actions\"><button type=\"button\" id=\"skBtnSendNotice\" class=\"sf-btn sf-btn--primary sf-btn--sm\"><i data-lucide=\"send\" class=\"h-3 w-3\" aria-hidden=\"true\"></i>Gửi Thông Báo</button></div>' : '') + '</div>';
    html += '    <div class=\"sf-card__body\">';
    if(!logs.length) html += empty('🔔','Chưa gửi thông báo nào.');
    else { html += '<ul class=\"sk-log\">'; logs.forEach(function(l){ html += '<li class=\"sk-log__row\"><span class=\"sk-log__what\"><span>'+esc(NOTICE_LABEL(l.loai_thong_bao))+'</span> <span class=\"sk-log__n\">('+l.so_luong_nguoi_nhan+' người nhận)</span></span><time class=\"sk-log__when\">'+vnDateTime(l.gui_luc)+'</time></li>'; }); html += '</ul>'; }
    html += '    </div>';
    html += '  </section>';
    html += '</div>';
    if(isSkStaff()){
      html += '<section class=\"sf-card sk-ov__card\" aria-labelledby=\"skOvBoardT\">';
      html += '  <div class=\"sf-card__header\"><h3 id=\"skOvBoardT\" class=\"sf-card__title\"><i data-lucide=\"messages-square\" class=\"h-4 w-4\" aria-hidden=\"true\"></i> Bảng Tin Nội Bộ</h3><span class=\"sk-ov__hint\">(chỉ Ban Tổ Chức thấy — không hiện cho phụ huynh)</span></div>';
      html += '  <div class=\"sf-card__body\">';
      /* [FIX_PLAN_2 B11 — JS-49] Bảng tin chung, không có @mention (chỉ insert nguyên văn nội dung). */
      html += '    <div class=\"sk-note-form\"><input id=\"skNoteInput\" type=\"text\" placeholder=\"Nhắn cho cả nhóm…\" aria-label=\"Nhắn cho cả nhóm…\" class=\"sf-input\" autocomplete=\"off\" /><button type=\"button\" id=\"skNoteSend\" class=\"sf-btn sf-btn--primary\">Gửi</button></div>';
      if(!notes.length) html += empty('💬','Chưa có tin nào.');
      else { html += '    <div class=\"sk-notes\">'; notes.forEach(function(n){ html += '<article class=\"sk-note\"><time class=\"sk-note__when\">'+vnDateTime(n.created_at)+'</time><p class=\"sk-note__text\" data-no-i18n>'+esc(n.noi_dung)+'</p></article>'; }); html += '</div>'; }
      html += '  </div>';
      html += '</section>';
    }
    html += '</div>';
    pane.innerHTML = html; ic();
    var sendBtn = D.getElementById('skNoteSend'), noteInp = D.getElementById('skNoteInput'), sending = false;
    async function sendNote(){
      if(sending || !noteInp) return;
      var v = noteInp.value.trim(); if(!v){ noteInp.focus(); return; }
      sending = true; sendBtn.disabled = true; sendBtn.setAttribute('aria-busy','true'); /* chống bấm đôi: trước đây bấm 2 lần = 2 tin giống nhau */
      var ok = false;
      try{
        var c2 = sb(); var r = await c2.from('giao_ly_su_kien_bang_tin').insert({su_kien_id: row.id, tac_gia_id: myId(), noi_dung: v});
        if(r.error) T('Gửi thất bại: '+r.error.message,'error'); else ok = true;
      }catch(e){ T('Gửi thất bại: '+((e && e.message) || e),'error'); }
      if(!ok){ sending = false; sendBtn.disabled = false; sendBtn.removeAttribute('aria-busy'); noteInp.focus(); return; }
      if(STATE.current !== row || !D.body.contains(pane)) return; /* đã rời tab/chi tiết khác thì không vẽ lại */
      await renderOverviewTab(pane);
      var n2 = D.getElementById('skNoteInput'); if(n2) n2.focus(); /* gửi xong con trỏ ở ô nhập để gõ tiếp */
    }
    if(sendBtn) sendBtn.onclick = sendNote;
    if(noteInp) noteInp.onkeydown = function(e){ if(e.key==='Enter' && !e.isComposing){ e.preventDefault(); sendNote(); } }; /* isComposing: không gửi nhầm khi đang gõ Telex/VNI */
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
    if(r.error){ paneError(pane, 'Không tải được Chương Trình: '+r.error.message); return; }
    STATE.agenda = r.data || [];
    var canEdit = isSkManager();
    /* [7.3c] Tab Chương Trình: .sf-card + dòng thời gian .sk-ag (giờ | nội dung | nút biểu tượng .sf-btn--icon có aria-label).
       Giữ nguyên: #skAgendaAdd, .skAgUp/.skAgDown/.skAgEdit/.skAgDel + data-i, STATE.agenda, mọi hộp thoại và truy vấn. */
    function tm(iso){ return iso ? vnDateTime(iso).split(' ')[0] : ''; }
    function ib(cls, lab, iconHtml, extra){ return '<button type=\"button\" class=\"'+cls+' sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm'+(extra||'')+'\" data-i=\"IDX\" aria-label=\"'+lab+'\" title=\"'+lab+'\">'+iconHtml+'</button>'; }
    var html = '<section class=\"sf-card sk-agc\" aria-labelledby=\"skAgT\">';
    html += '<div class=\"sf-card__header\"><h3 id=\"skAgT\" class=\"sf-card__title\">⏰ Chương Trình / Timeline</h3>' + (canEdit ? '<div class=\"sf-card__actions\"><button type=\"button\" id=\"skAgendaAdd\" class=\"sf-btn sf-btn--primary sf-btn--sm\">+ Thêm Mục</button></div>' : '') + '</div>';
    html += '<div class=\"sf-card__body\">';
    if(!STATE.agenda.length) html += '<div class=\"sf-state sf-state--compact sk-ov__empty\"><div class=\"sf-state__icon\" aria-hidden=\"true\">🗓️</div><p class=\"sf-state__text\">Chưa có chương trình chi tiết.</p></div>';
    else {
      html += '<ol class=\"sk-ag\">';
      STATE.agenda.forEach(function(a, idx){
        var d = vnDate(a.gio_bat_dau);
        html += '<li class=\"sk-ag__row\">';
        html += '  <div class=\"sk-ag__time\"><time class=\"sk-ag__start\">'+(tm(a.gio_bat_dau)||'—')+(a.gio_ket_thuc?('<span class=\"sk-ag__end\"> – '+tm(a.gio_ket_thuc)+'</span>'):'')+'</time>'+(d?'<span class=\"sk-ag__date\">'+d+'</span>':'')+'</div>';
        html += '  <p data-no-i18n class=\"sk-ag__text\">'+esc(a.noi_dung)+'</p>';
        if(canEdit){
          html += '  <div class=\"sk-ag__acts\">';
          if(idx>0) html += ib('skAgUp','Chuyển mục lên','<i data-lucide=\"chevron-up\" class=\"h-4 w-4\" aria-hidden=\"true\"></i>').replace('IDX',idx);
          if(idx<STATE.agenda.length-1) html += ib('skAgDown','Chuyển mục xuống','<i data-lucide=\"chevron-down\" class=\"h-4 w-4\" aria-hidden=\"true\"></i>').replace('IDX',idx);
          html += ib('skAgEdit','Sửa mục','<i data-lucide=\"pencil\" class=\"h-4 w-4\" aria-hidden=\"true\"></i>').replace('IDX',idx);
          html += ib('skAgDel','Xoá mục','<i data-lucide=\"trash-2\" class=\"h-4 w-4\" aria-hidden=\"true\"></i>',' sk-ag__del').replace('IDX',idx);
          html += '  </div>';
        }
        html += '</li>';
      });
      html += '</ol>';
    }
    html += '</div></section>';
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

  var AG_MOVING = false;
  async function moveAgendaItem(idx, dir){
    /* [7.3c] Chống bấm dồn (hai lần bấm nhanh từng đổi chỗ hai lần = về chỗ cũ), báo lỗi, giữ tiêu điểm theo mục vừa dời. */
    if(AG_MOVING) return;
    var other = STATE.agenda[idx+dir]; var cur = STATE.agenda[idx]; if(!other) return;
    AG_MOVING = true;
    try{
      var c = sb();
      var r1 = await c.from('giao_ly_su_kien_chuong_trinh').update({thu_tu: other.thu_tu}).eq('id', cur.id);
      if(r1.error){ T('Lưu thất bại: '+r1.error.message,'error'); return; }
      var r2 = await c.from('giao_ly_su_kien_chuong_trinh').update({thu_tu: cur.thu_tu}).eq('id', other.id);
      if(r2.error){ T('Lưu thất bại: '+r2.error.message,'error'); }
    }catch(e){ T('Lưu thất bại: '+((e && e.message)||e),'error'); }
    finally{ AG_MOVING = false; }
    var pane = D.getElementById('skDetailPane'); if(!pane || STATE.tab!=='agenda') return;
    await renderAgendaTab(pane);
    var ni = idx+dir, want = pane.querySelector((dir<0?'.skAgUp':'.skAgDown')+'[data-i=\"'+ni+'\"]') || pane.querySelector((dir<0?'.skAgDown':'.skAgUp')+'[data-i=\"'+ni+'\"]');
    if(want) want.focus();
  }

  /* ---------- TAB 3: THÀNH VIÊN & ĐIỂM DANH ---------- */
  async function renderRosterTab(pane){
    var row = STATE.current, c = sb();
    if(isParentUser()){ await renderRosterParentView(pane); return; }
    var r = await c.from('giao_ly_su_kien_thanh_vien').select('*, giao_ly_hoc_vien(id,ho_ten,ten_thanh,"to",giao_khu,lop_id,giao_ly_lop(ten_lop))').eq('su_kien_id', row.id).order('ngay_dang_ky', {ascending:true});
    if(r.error){ paneError(pane, 'Tải roster thất bại: '+r.error.message); return; }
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
    /* [7.3d1] Tab Thành Viên & Điểm Danh (phía nhân sự): .sf-card + thanh công cụ + .sf-table + .sf-badge + nút .sf-btn.
       Giữ nguyên: mọi id (skBtnQR, skBtnPrintQR, skBtnBulkHt, skBtnAddMember, skLuotSelect, skRosterCkAll, skOfflineBadge), class
       (skRosterCk, skBtnThuPhi, skBtnYte, skBtnAssignHT, skBtnCheckin + data-tv/data-st, skBtnBaoThieu), data-tv của hàng, logic dữ liệu. */
    var total = STATE.roster.length, pct = total ? Math.min(100, Math.round(attended*100/total)) : 0;
    var html = '<section class=\"sf-card sk-ro\" aria-labelledby=\"skRoT\">';
    html += '<div class=\"sf-card__header sk-ro__head\"><h3 id=\"skRoT\" class=\"sf-card__title\">Thành Viên &amp; Điểm Danh</h3></div>';
    html += '<div class=\"sk-ro__bar\">';
    html += '  <div class=\"sk-ro__sum\"><span id=\"skRoSum\">Đã tải '+total+'/'+(row.si_so_du_kien||total)+' em'+(STATE.__lastLuot?(' — '+attended+'/'+total+' em đã điểm danh lượt '+(LUOT_LABEL[STATE.__lastLuot]||STATE.__lastLuot)):'')+'</span>';
    if(total) html += '<div class=\"sk-card__prog\"><div class=\"sk-bar'+(pct>=100?' sk-bar--full':'')+'\" role=\"progressbar\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-valuenow=\"'+pct+'\" aria-labelledby=\"skRoSum\"><span class=\"sk-bar__fill\" style=\"width:'+pct+'%\"></span></div><span class=\"sk-card__pct\">'+pct+'%</span></div>';
    html += '  </div>';
    html += '  <div class=\"sk-ro__tools\">';
    html += '    <select id=\"skLuotSelect\" class=\"sf-select sk-ro__luot\" aria-label=\"Lượt điểm danh\">'+Object.keys(LUOT_LABEL).map(function(k){ return '<option value=\"'+k+'\">Lượt: '+LUOT_LABEL[k]+'</option>'; }).join('')+'</select>';
    html += '    <button type=\"button\" id=\"skBtnQR\" class=\"sf-btn sf-btn--secondary sf-btn--sm\"><i data-lucide=\"qr-code\" class=\"h-3 w-3\" aria-hidden=\"true\"></i>Quét QR Điểm Danh</button>';
    html += '    <button type=\"button\" id=\"skBtnPrintQR\" class=\"sf-btn sf-btn--secondary sf-btn--sm\"><i data-lucide=\"printer\" class=\"h-3 w-3\" aria-hidden=\"true\"></i>In Thẻ QR</button>';
    html += '    <button type=\"button\" id=\"skBtnBulkHt\" class=\"sf-btn sf-btn--secondary sf-btn--sm\"><i data-lucide=\"users\" class=\"h-3 w-3\" aria-hidden=\"true\"></i>Gán HT Hàng Loạt</button>';
    html += '    <button type=\"button\" id=\"skBtnAddMember\" class=\"sf-btn sf-btn--primary sf-btn--sm\">+ Thêm Học Viên</button>';
    html += '  </div>';
    html += '</div>';
    html += '<div id=\"skOfflineBadge\" class=\"sk-offline hidden\" role=\"status\">📴 Có dữ liệu điểm danh lưu offline — chờ đồng bộ khi có mạng.</div>';
    if(!total){
      html += '<div class=\"sf-state sf-state--compact\"><div class=\"sf-state__icon\" aria-hidden=\"true\">👥</div><p class=\"sf-state__text\">Chưa có học viên nào trong hoạt động này.</p></div>';
    } else {
    html += '<div class=\"sf-table-wrap sk-ro__wrap\"><table class=\"sf-table sf-table--striped sf-table--compact sf-table--sticky sk-ro__table\"><thead><tr>';
    html += '<th><input type=\"checkbox\" id=\"skRosterCkAll\" class=\"sf-check__input\" aria-label=\"Chọn tất cả\" /></th><th>Mã / Tên</th><th>Lớp</th><th>Khu/Tổ</th><th>Phí Trại</th><th>Y Tế Khẩn Cấp</th><th>Huynh Trưởng Phụ Trách</th><th>Trạng Thái Lượt</th><th>Thao Tác</th>';
    html += '</tr></thead><tbody>';
    STATE.roster.forEach(function(tv){
      var hv = tv.giao_ly_hoc_vien || {};
      var lopName = (hv.giao_ly_lop && hv.giao_ly_lop.ten_lop) || '';
      var khuTo = [hv.giao_khu, hv['to']].filter(Boolean).join(' • ');
      var lc = latest[tv.id];
      var phiOk = tv.phi_da_nop && STATE.current.phi_tham_gia && tv.phi_da_nop >= STATE.current.phi_tham_gia;
      html += '<tr data-tv=\"'+tv.id+'\">';
      html += '  <td><input type=\"checkbox\" class=\"skRosterCk sf-check__input\" value=\"'+tv.id+'\" aria-label=\"Chọn học viên\" /></td>';
      html += '  <td data-no-i18n class=\"sk-ro__name\">'+esc((hv.ten_thanh?hv.ten_thanh+' ':'')+ (hv.ho_ten||''))+'</td>';
      html += '  <td data-no-i18n>'+esc(lopName||'—')+'</td>';
      html += '  <td data-no-i18n>'+esc(khuTo||'—')+'</td>';
      html += '  <td><button type=\"button\" class=\"skBtnThuPhi sk-chip sf-badge sf-badge--'+(phiOk?'success':'danger')+'\" data-tv=\"'+tv.id+'\" title=\"Bấm để ghi nhận thu phí\">'+(phiOk?'Đã đóng':'Chưa đóng — Thu')+'</button></td>';
      html += '  <td><button type=\"button\" class=\"skBtnYte sf-btn sf-btn--secondary sf-btn--sm\" data-tv=\"'+tv.id+'\">Xem y tế</button></td>';
      html += '  <td>'+(tv.huynh_truong_phu_trach_id ? ('<span class=\"sf-badge sf-badge--success\">✓ '+(STATE.__htNames&&STATE.__htNames[tv.huynh_truong_phu_trach_id] ? '<span data-no-i18n>'+esc(STATE.__htNames[tv.huynh_truong_phu_trach_id])+'</span>' : 'Đã gán')+'</span>') : '<button type=\"button\" class=\"skBtnAssignHT sf-btn sf-btn--secondary sf-btn--sm\" data-tv=\"'+tv.id+'\">Gán HT</button>')+'</td>';
      html += '  <td>'+(lc ? ('<span class=\"sf-badge sf-badge--'+(lc.trang_thai==='co_mat'?'success':lc.trang_thai==='vang'?'danger':'warning')+'\">'+esc(LUOT_LABEL[lc.luot]||lc.luot)+': '+esc(lc.trang_thai)+'</span>') : '<span class=\"sk-ro__none\">Chưa điểm danh</span>')+'</td>';
      html += '  <td><div class=\"sk-ro__acts\">';
      html += '    <button type=\"button\" class=\"skBtnCheckin sf-btn sf-btn--primary sf-btn--sm\" data-tv=\"'+tv.id+'\" data-st=\"co_mat\">Có mặt</button>';
      html += '    <button type=\"button\" class=\"skBtnCheckin sf-btn sf-btn--danger-soft sf-btn--sm\" data-tv=\"'+tv.id+'\" data-st=\"vang\">Vắng</button>';
      html += '    <button type=\"button\" class=\"skBtnCheckin sf-btn sf-btn--secondary sf-btn--sm\" data-tv=\"'+tv.id+'\" data-st=\"don_som\">Đón sớm</button>';
      html += '    <button type=\"button\" class=\"skBtnBaoThieu sf-btn sf-btn--danger sf-btn--sm\" data-tv=\"'+tv.id+'\">🚨 Báo Thiếu</button>';
      html += '  </div></td>';
      html += '</tr>';
    });
    html += '</tbody></table></div>';
    }
    html += '</section>';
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

  /* 7.3d2 — hộp Thêm Học Viên: .sf-modal (SfidesModal), tìm + danh sách kết quả + nhập tay có báo lỗi dưới ô. */
  var AM_SEQ = 0;
  function amErr(msg){
    var e = D.getElementById('skAmManualNameErr'), c = D.getElementById('skAmManualName');
    if(e){ e.textContent = msg || ''; e.hidden = !msg; }
    if(c){ if(msg) c.setAttribute('aria-invalid','true'); else c.removeAttribute('aria-invalid'); }
  }
  function openAddMemberModal(){
    var old = D.getElementById('skAddMemberModal'); if(old){ if(old._h) old._h.close('replace'); else old.remove(); }
    var box = D.createElement('div');
    box.id = 'skAddMemberModal'; box.className = 'sf-modal__box sf-modal--md sk-am';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skAmTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skAmTitle" class="sf-modal__title">+ Thêm Học Viên Vào Hoạt Động</h2>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<div class="sf-modal__body" data-body>'
        +'<div class="sf-field"><label class="sf-label" for="skAmSearch">Tìm học viên</label>'
          +'<input id="skAmSearch" type="text" class="sf-input" autocomplete="off" aria-controls="skAmResults" placeholder="Gõ tên — tìm cả trong Lớp Giáo Lý lẫn Sổ Hộ…"></div>'
        +'<div id="skAmResults" class="sk-am__results" aria-live="polite"><p class="sk-am__hint">Gõ ít nhất 2 ký tự để tìm…</p></div>'
        +'<div class="sk-am__manual">'
          +'<button type="button" id="skAmManualToggle" class="sf-btn sf-btn--ghost sf-btn--sm" aria-expanded="false" aria-controls="skAmManualForm">+ Không tìm thấy? Nhập tay (người ngoài giáo xứ/khách)</button>'
          +'<form id="skAmManualForm" class="sk-am__form" novalidate hidden>'
            +'<div class="sf-field"><label class="sf-label sf-label--req" for="skAmManualName">Họ và tên</label>'
              +'<input id="skAmManualName" class="sf-input" autocomplete="off" aria-describedby="skAmManualNameErr">'
              +'<p class="sf-field__error" id="skAmManualNameErr" data-err-for="name" role="alert" hidden></p></div>'
            +'<div class="sk-am__two">'
              +'<div class="sf-field"><label class="sf-label" for="skAmManualSaint">Tên thánh</label><input id="skAmManualSaint" class="sf-input" autocomplete="off"></div>'
              +'<div class="sf-field"><label class="sf-label" for="skAmManualDob">Ngày sinh</label><input type="date" id="skAmManualDob" class="sf-input"></div>'
            +'</div>'
            +'<div><button type="submit" class="sf-btn sf-btn--primary sf-btn--sm">Thêm Người Này</button></div>'
          +'</form>'
        +'</div>'
      +'</div>'
      +'<footer class="sf-modal__footer" data-foot><button type="button" data-sk-close class="sf-btn sf-btn--secondary">Đóng</button></footer>';
    var h = window.SfidesModal.open(box, { focus:'#skAmSearch', onClose:function(){ box._closed = true; AM_SEQ++; } });
    box._h = h;
    box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var inp = D.getElementById('skAmSearch'), res = D.getElementById('skAmResults');
    var HINT = '<p class="sk-am__hint">Gõ ít nhất 2 ký tự để tìm…</p>';

    async function finishAdd(name){
      T('Đã thêm '+name+'.','success');
      h.close('done');
      var pane = D.getElementById('skDetailPane');
      if(pane){ await renderRosterTab(pane); var b = D.getElementById('skBtnAddMember'); if(b) b.focus(); }
    }
    function setBusy(on){
      box._busy = on; if(on) box.setAttribute('aria-busy','true'); else box.removeAttribute('aria-busy');
      box.querySelectorAll('.skAmPick, #skAmManualForm button[type=submit]').forEach(function(b){ b.disabled = on; });
    }

    var runSearch = debounce(async function(){
      if(box._closed) return;
      var q = inp.value.trim(), my = ++AM_SEQ;
      if(q.length < 2){ res.innerHTML = HINT; return; }
      res.innerHTML = '<p class="sk-am__hint">Đang tìm…</p>';
      var glRows, hmRows;
      try{
        var c = sb();
        var already = STATE.roster.map(function(x){ return x.hoc_vien_id; });
        var r1 = await c.from('giao_ly_hoc_vien').select('id,ho_ten,ten_thanh,"to",giao_khu').ilike('ho_ten', '%'+q+'%').limit(15);
        var r2 = await c.from('household_members').select('id,full_name,saint_name,household_id,birth_date,households(zone,group_unit)').ilike('full_name', '%'+q+'%').limit(15);
        if(my !== AM_SEQ || box._closed) return;
        if(r1.error || r2.error){ throw new Error((r1.error||r2.error).message); }
        glRows = (r1.data||[]).filter(function(hv){ return already.indexOf(hv.id)===-1; });
        hmRows = r2.data || [];
      }catch(ex){
        if(my !== AM_SEQ || box._closed) return;
        res.innerHTML = '<p class="sf-field__error" role="alert">'+esc('Tìm kiếm thất bại: '+((ex && ex.message)||ex))+'</p>';
        return;
      }
      var html2 = '';
      if(glRows.length){
        html2 += '<p class="sk-am__group">Có sẵn trong Lớp Giáo Lý</p>';
        html2 += glRows.map(function(hv){
          var nm = (hv.ten_thanh?hv.ten_thanh+' ':'')+hv.ho_ten;
          return '<div class="skAmRow sk-am__row" data-mode="hv" data-hv="'+hv.id+'" data-name="'+esc(nm)+'"><span class="sk-am__name" data-no-i18n>'+esc(nm)+' <span class="sk-am__sub">('+esc(hv['to']||hv.giao_khu||'')+')</span></span><button type="button" class="skAmPick sf-btn sf-btn--primary sf-btn--sm">Thêm</button></div>';
        }).join('');
      }
      if(hmRows.length){
        html2 += '<p class="sk-am__group">Trong Sổ Hộ (chưa có trong Lớp Giáo Lý — sẽ tự thêm mới)</p>';
        html2 += hmRows.map(function(hm){
          var nm = (hm.saint_name?hm.saint_name+' ':'')+hm.full_name;
          var zone = hm.households ? [hm.households.zone, hm.households.group_unit].filter(Boolean).join(' • ') : '';
          return '<div class="skAmRow sk-am__row" data-mode="hm" data-member="'+hm.id+'" data-household="'+hm.household_id+'" data-fullname="'+esc(hm.full_name||'')+'" data-saint="'+esc(hm.saint_name||'')+'" data-dob="'+esc(hm.birth_date||'')+'" data-zone="'+esc(hm.households&&hm.households.zone||'')+'" data-tozone="'+esc(hm.households&&hm.households.group_unit||'')+'" data-name="'+esc(nm)+'"><span class="sk-am__name" data-no-i18n>'+esc(nm)+' <span class="sk-am__sub">('+esc(zone)+')</span></span><button type="button" class="skAmPick sf-btn sf-btn--secondary sf-btn--sm">Thêm</button></div>';
        }).join('');
      }
      res.innerHTML = html2 || '<p class="sk-am__hint">Không tìm thấy — thử "Nhập tay" bên dưới.</p>';
      res.querySelectorAll('.skAmPick').forEach(function(btn){
        btn.onclick = async function(){
          if(box._busy || box._closed) return;
          var row = btn.closest('.skAmRow');
          setBusy(true); btn.textContent = '…';
          try{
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
              if(ins.error){ T('Tạo hồ sơ thất bại: '+ins.error.message,'error'); setBusy(false); btn.textContent='Thêm'; return; }
              hocVienId = ins.data.id;
            }
            var r3 = await c2.from('giao_ly_su_kien_thanh_vien').insert({su_kien_id: STATE.current.id, hoc_vien_id: hocVienId, created_by: myId()});
            if(r3.error){ T('Thêm thất bại: '+r3.error.message,'error'); setBusy(false); btn.textContent='Thêm'; return; }
            await finishAdd(row.getAttribute('data-name'));
          }catch(ex){
            T('Thêm thất bại: '+((ex && ex.message)||ex),'error');
            if(!box._closed){ setBusy(false); btn.textContent='Thêm'; }
          }
        };
      });
    }, 350);
    inp.oninput = runSearch;

    var tg = D.getElementById('skAmManualToggle'), form = D.getElementById('skAmManualForm');
    tg.onclick = function(){
      form.hidden = !form.hidden; tg.setAttribute('aria-expanded', form.hidden ? 'false' : 'true');
      if(!form.hidden) D.getElementById('skAmManualName').focus();
    };
    D.getElementById('skAmManualName').addEventListener('input', function(){ amErr(''); });
    form.onsubmit = async function(e){
      e.preventDefault();
      if(box._busy || box._closed) return;
      var nameEl = D.getElementById('skAmManualName'), name = nameEl.value.trim();
      if(!name){ amErr('Vui lòng nhập họ tên.'); T('Vui lòng nhập họ tên.','warning'); nameEl.focus(); return; }
      amErr(''); setBusy(true);
      try{
        var c2 = sb();
        var ins = await c2.from('giao_ly_hoc_vien').insert({
          ho_ten: name, ten_thanh: D.getElementById('skAmManualSaint').value.trim()||null,
          ngay_sinh: D.getElementById('skAmManualDob').value||null
        }).select().single();
        if(ins.error){ T('Tạo hồ sơ thất bại: '+ins.error.message,'error'); setBusy(false); return; }
        var r3 = await c2.from('giao_ly_su_kien_thanh_vien').insert({su_kien_id: STATE.current.id, hoc_vien_id: ins.data.id, created_by: myId()});
        if(r3.error){ T('Thêm thất bại: '+r3.error.message,'error'); setBusy(false); return; }
        await finishAdd(name);
      }catch(ex){
        T('Thêm thất bại: '+((ex && ex.message)||ex),'error');
        if(!box._closed) setBusy(false);
      }
    };
  }

  function debounce(fn, ms){ var t; return function(){ var a=arguments, ctx=this; clearTimeout(t); t=setTimeout(function(){ fn.apply(ctx,a); }, ms); }; }

  async function openYteModal(tvId){
    var c = sb();
    var r = await c.from('giao_ly_su_kien_y_te').select('*').eq('thanh_vien_id', tvId).maybeSingle();
    if(r.error){ T('Không xem được thông tin y tế (bạn có phải Huynh Trưởng được giao trực tiếp không?): '+r.error.message,'error'); return; }
    var data = (r.data && r.data.thong_tin_y_te) || {};
    var old = D.getElementById('skYteModal'); if(old){ if(old._h) old._h.close('replace'); else old.remove(); }
    function fld(id, label, val, input){ return '<div class="sf-field"><label class="sf-label" for="'+id+'">'+label+'</label>'+input.replace('>',' class="sf-input" autocomplete="off" value="'+esc(val)+'">')+'</div>'; }
    var box = D.createElement('div');
    box.id = 'skYteModal'; box.className = 'sf-modal__box sf-modal--md';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skYteTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skYteTitle" class="sf-modal__title">🚑 Y Tế Khẩn Cấp</h2>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<form id="skYteForm" class="sf-modal__body" data-body novalidate>'
        + fld('skYteDiUng','Dị ứng',data.di_ung||'','<input id="skYteDiUng">')
        + fld('skYteBenhLy','Bệnh lý',data.benh_ly||'','<input id="skYteBenhLy">')
        + fld('skYteThuoc','Thuốc đang dùng',data.thuoc_dang_dung||'','<input id="skYteThuoc">')
        + fld('skYteSdt','SĐT khẩn cấp (cách nhau dấu phẩy)',Array.isArray(data.sdt_khan_cap)?data.sdt_khan_cap.join(', '):(data.sdt_khan_cap||''),'<input id="skYteSdt">')
      +'</form>'
      +'<footer class="sf-modal__footer" data-foot><p id="skYteErr" class="sf-field__error" role="alert" hidden></p>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--secondary">Đóng</button>'
        +'<button type="submit" form="skYteForm" class="sf-btn sf-btn--primary">Lưu</button></footer>';
    var h = window.SfidesModal.open(box, { focus:'#skYteDiUng', onClose:function(){ box._closed = true; } });
    box._h = h;
    box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var form = D.getElementById('skYteForm'), err = D.getElementById('skYteErr');
    form.addEventListener('input', function(){ err.textContent = ''; err.hidden = true; });
    function fail(msg){ err.textContent = msg; err.hidden = false; T(msg,'error'); }
    form.onsubmit = async function(e){
      e.preventDefault();
      if(box._saving || box._closed) return;
      box._saving = true; box.setAttribute('aria-busy','true');
      var sub = box.querySelector('button[type=submit]'); if(sub) sub.disabled = true;
      var payload = { thanh_vien_id: tvId, thong_tin_y_te: {
        di_ung: D.getElementById('skYteDiUng').value.trim(),
        benh_ly: D.getElementById('skYteBenhLy').value.trim(),
        thuoc_dang_dung: D.getElementById('skYteThuoc').value.trim(),
        sdt_khan_cap: D.getElementById('skYteSdt').value.split(',').map(function(s){return s.trim();}).filter(Boolean)
      }, updated_at: new Date().toISOString() };
      try{
        var c2 = sb(); var rr = await c2.from('giao_ly_su_kien_y_te').upsert(payload, {onConflict:'thanh_vien_id'});
        if(rr.error){ fail('Lưu thất bại: '+rr.error.message); }
        else { T('Đã lưu thông tin y tế.','success'); h.close('saved'); return; }
      }catch(ex){ fail('Lưu thất bại: '+((ex && ex.message)||ex)); }
      box._saving = false; box.removeAttribute('aria-busy'); if(sub) sub.disabled = false;
    };
  }

  async function openAssignHtModal(tvId){
    var c = sb();
    var r = await c.from('profiles').select('id,full_name').eq('role','huynh_truong');
    var opts = (r.data||[]).map(function(p){ return '<option value="'+p.id+'">'+esc(p.full_name||p.id)+'</option>'; }).join('');
    var old = D.getElementById('skHtModal'); if(old){ if(old._h) old._h.close('replace'); else old.remove(); }
    var box = D.createElement('div');
    box.id = 'skHtModal'; box.className = 'sf-modal__box sf-modal--sm';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skHtTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skHtTitle" class="sf-modal__title">Gán Huynh Trưởng Phụ Trách</h2>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<div class="sf-modal__body" data-body><div class="sf-field"><label class="sf-label sf-label--req" for="skHtSelect">Huynh Trưởng</label>'
        +'<select id="skHtSelect" class="sf-select" aria-describedby="skHtErr"><option value="">— Chọn Huynh Trưởng —</option>'+opts+'</select>'
        +'<p class="sf-field__error" id="skHtErr" role="alert" hidden></p></div></div>'
      +'<footer class="sf-modal__footer" data-foot>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--secondary">Huỷ</button>'
        +'<button type="button" id="skHtSave" class="sf-btn sf-btn--primary">Lưu</button></footer>';
    var h = window.SfidesModal.open(box, { focus:'#skHtSelect', onClose:function(){ box._closed = true; } });
    box._h = h;
    box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var sel = D.getElementById('skHtSelect'), er = D.getElementById('skHtErr'), save = D.getElementById('skHtSave');
    function setErr(m){ er.textContent = m || ''; er.hidden = !m; if(m) sel.setAttribute('aria-invalid','true'); else sel.removeAttribute('aria-invalid'); }
    sel.addEventListener('change', function(){ setErr(''); });
    save.onclick = async function(){
      if(box._saving || box._closed) return;
      var htId = sel.value; if(!htId){ setErr('Vui lòng chọn Huynh Trưởng.'); T('Vui lòng chọn Huynh Trưởng.','warning'); sel.focus(); return; }
      box._saving = true; box.setAttribute('aria-busy','true'); save.disabled = true;
      try{
        var c2 = sb(); var rr = await c2.from('giao_ly_su_kien_thanh_vien').update({huynh_truong_phu_trach_id: htId}).eq('id', tvId);
        if(rr.error){ setErr('Gán thất bại: '+rr.error.message); T('Gán thất bại: '+rr.error.message,'error'); }
        else {
          T('Đã gán Huynh Trưởng phụ trách.','success'); h.close('saved');
          var pane = D.getElementById('skDetailPane');
          if(pane){ await renderRosterTab(pane); var again = pane.querySelector('.skBtnAssignHT[data-tv="'+tvId+'"]') || pane.querySelector('tr[data-tv="'+tvId+'"] .skRosterCk'); if(again) again.focus(); }
          return;
        }
      }catch(ex){ setErr('Gán thất bại: '+((ex && ex.message)||ex)); T('Gán thất bại: '+((ex && ex.message)||ex),'error'); }
      box._saving = false; box.removeAttribute('aria-busy'); save.disabled = false;
    };
  }

  /* ---------- GÁN HUYNH TRƯỞNG HÀNG LOẠT / THÔNG MINH ---------- */
  /* 7.3d3c — hộp .sf-modal (SfidesModal), dựng lúc mở, gỡ lúc đóng. Giữ id skBulkHtModal / skBulkHtSave, class skBulkHtCk,
     radio name=skBulkMode (chia_deu | cung_1), [data-sk-close], mọi câu chữ cũ. Lỗi hiện dưới danh sách (#skBulkHtErr). */
  async function openBulkAssignHtModal(pane){
    var c = sb();
    var r = await c.from('profiles').select('id,full_name').eq('role','huynh_truong').order('full_name', {ascending:true});
    var htList = r.data || [];
    if(!htList.length){ T('Chưa có tài khoản Huynh Trưởng nào trong hệ thống.','warning'); return; }
    var checkedIds = getCheckedRosterIds(pane);
    var targetRows = checkedIds.length
      ? STATE.roster.filter(function(tv){ return checkedIds.indexOf(tv.id)!==-1; })
      : STATE.roster.filter(function(tv){ return !tv.huynh_truong_phu_trach_id; });
    var old = D.getElementById('skBulkHtModal'); if(old){ if(old._h) old._h.close('replace'); else old.remove(); }
    var box = D.createElement('div');
    box.id = 'skBulkHtModal'; box.className = 'sf-modal__box sf-modal--sm';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skBulkHtTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skBulkHtTitle" class="sf-modal__title">🎯 Gán Huynh Trưởng Hàng Loạt</h2>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<div class="sf-modal__body" data-body>'
        +'<p class="sk-bh__sum">'+(checkedIds.length ? ('Áp dụng cho '+targetRows.length+' em đã tick chọn trong danh sách.') : ('Chưa tick chọn em nào — sẽ áp dụng cho toàn bộ '+targetRows.length+' em CHƯA có Huynh Trưởng phụ trách.'))+'</p>'
        +'<fieldset class="sf-check-group sk-bh__group" aria-describedby="skBulkHtErr"><legend class="sf-label sf-label--req">Chọn 1 hoặc nhiều Huynh Trưởng</legend>'
          +'<div class="sk-bh__list">'+htList.map(function(p){ return '<label class="sf-check"><input type="checkbox" class="skBulkHtCk sf-check__input" value="'+esc(p.id)+'" /><span data-no-i18n>'+esc(p.full_name||p.id)+'</span></label>'; }).join('')+'</div>'
          +'<p class="sf-field__error" id="skBulkHtErr" role="alert" hidden></p></fieldset>'
        +'<fieldset class="sf-check-group sk-bh__group">'
          +'<label class="sf-check"><input type="radio" class="sf-check__input" name="skBulkMode" value="chia_deu" checked /><span>Chia đều tự động (mỗi Huynh Trưởng phụ trách 1 phần bằng nhau)</span></label>'
          +'<label class="sf-check"><input type="radio" class="sf-check__input" name="skBulkMode" value="cung_1" /><span>Gán TẤT CẢ cho 1 Huynh Trưởng (chọn đúng 1 người ở trên)</span></label>'
        +'</fieldset></div>'
      +'<footer class="sf-modal__footer" data-foot>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--secondary">Huỷ</button>'
        +'<button type="button" id="skBulkHtSave" class="sf-btn sf-btn--primary">Gán Ngay</button></footer>';
    var h = window.SfidesModal.open(box, { focus:'.skBulkHtCk', onClose:function(){ box._closed = true; } });
    box._h = h;
    box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var er = D.getElementById('skBulkHtErr'), save = D.getElementById('skBulkHtSave');
    function setErr(m){ er.textContent = m || ''; er.hidden = !m; box.querySelectorAll('.skBulkHtCk').forEach(function(k){ if(m) k.setAttribute('aria-invalid','true'); else k.removeAttribute('aria-invalid'); }); }
    box.addEventListener('change', function(){ setErr(''); });
    function warn(m){ setErr(m); T(m,'warning'); var f = box.querySelector('.skBulkHtCk'); if(f) f.focus(); }
    save.onclick = async function(){
      if(box._saving || box._closed) return;
      var pickedHt = Array.prototype.map.call(box.querySelectorAll('.skBulkHtCk:checked'), function(el){ return el.value; });
      var mode = (box.querySelector('input[name="skBulkMode"]:checked')||{}).value || 'chia_deu';
      if(!pickedHt.length){ warn('Vui lòng chọn ít nhất 1 Huynh Trưởng.'); return; }
      if(!targetRows.length){ warn('Không còn em nào cần gán.'); return; }
      if(mode==='cung_1' && pickedHt.length!==1){ warn('Chế độ "Gán tất cả cho 1 người" cần chọn đúng 1 Huynh Trưởng.'); return; }
      box._saving = true; box.setAttribute('aria-busy','true'); save.disabled = true;
      var okCount = 0, failCount = 0;
      try{
        var c2 = sb();
        for(var i=0;i<targetRows.length;i++){
          var htId = mode==='cung_1' ? pickedHt[0] : pickedHt[i % pickedHt.length]; // chia đều kiểu round-robin
          var rr = await c2.from('giao_ly_su_kien_thanh_vien').update({huynh_truong_phu_trach_id: htId}).eq('id', targetRows[i].id);
          if(rr.error) failCount++; else okCount++;
        }
      }catch(ex){ failCount = targetRows.length - okCount; }
      T('Đã gán '+okCount+' em'+(failCount?(' — '+failCount+' em lỗi'):'')+'.', failCount?'warning':'success');
      h.close('saved');
      await renderRosterTab(pane);
      var again = D.getElementById('skBtnBulkHt'); if(again) again.focus();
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
    var old = D.getElementById('skThuPhiModal'); if(old){ if(old._h) old._h.close('replace'); else old.remove(); }
    var box = D.createElement('div');
    box.id = 'skThuPhiModal'; box.className = 'sf-modal__box sf-modal--sm';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skThuPhiTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skThuPhiTitle" class="sf-modal__title">💰 Thu Phí Trại — '+esc(name)+'</h2>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<form id="skThuPhiForm" class="sf-modal__body" data-body novalidate>'
        +'<p class="sk-tp__sum">Phí quy định: '+money(target)+' — Đã đóng trước đó: '+money(paid)+'</p>'
        +'<div class="sf-field"><label class="sf-label sf-label--req" for="skThuPhiSoTien">Số tiền thu thêm lần này</label>'
          +'<input type="text" inputmode="numeric" data-gx-money="1" id="skThuPhiSoTien" class="sf-input" autocomplete="off" aria-required="true" aria-describedby="skThuPhiErr skThuPhiHint" value="'+(suggest?skGroupDigits(suggest):'')+'">'
          +'<p class="sf-field__error" id="skThuPhiErr" role="alert" hidden></p>'
          +'<p class="sf-field__hint" id="skThuPhiHint">Khoản này sẽ tự động ghi vào Sổ Thu Chi của hoạt động (mục "Kết Quả &amp; Thu Chi").</p></div>'
      +'</form>'
      +'<footer class="sf-modal__footer" data-foot>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--secondary">Huỷ</button>'
        +'<button type="submit" form="skThuPhiForm" class="sf-btn sf-btn--primary">Ghi Nhận Đã Thu</button></footer>';
    var h = window.SfidesModal.open(box, { focus:'#skThuPhiSoTien', onClose:function(){ box._closed = true; } });
    box._h = h;
    box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var inp = D.getElementById('skThuPhiSoTien'), er = D.getElementById('skThuPhiErr');
    try{ inp.select(); }catch(_){}
    function setErr(m){ er.textContent = m || ''; er.hidden = !m; if(m) inp.setAttribute('aria-invalid','true'); else inp.removeAttribute('aria-invalid'); }
    inp.addEventListener('input', function(){ setErr(''); });
    D.getElementById('skThuPhiForm').onsubmit = async function(e){
      e.preventDefault();
      /* [FIX] Khoá cứng nút \"Ghi Nhận Đã Thu\" NGAY khi bấm (đồng bộ, trước mọi await) để chặn
         double-submit — trước đây bấm nhanh 2 lần (hoặc bấm lại do mạng chậm) sẽ ghi 2 dòng
         trùng vào giao_ly_su_kien_thu_chi + cộng 2 lần vào phi_da_nop, không có cảnh báo nào. */
      if(box._saving || box._closed) return;
      var btn = box.querySelector('button[type=submit]');
      var soTien = skMoneyVal(inp);
      if(soTien<=0){ setErr('Vui lòng nhập số tiền hợp lệ.'); T('Vui lòng nhập số tiền hợp lệ.','warning'); inp.focus(); return; }
      box._saving = true; box.setAttribute('aria-busy','true');
      if(btn){ btn.disabled = true; btn.textContent = 'Đang ghi...'; }
      function reopen(){ box._saving = false; box.removeAttribute('aria-busy'); if(btn){ btn.disabled = false; btn.textContent = 'Ghi Nhận Đã Thu'; } }
      var rpcDone = false;
      try{
        var c = sb();
        /* [FIX_PLAN_2 B10 — JS-41] Cộng dồn ATOMIC phía server (sk_add_phi_da_nop, SQL PHẦN 19) — không còn
           khoảng hở đọc-rồi-ghi phía client (2 người ghi cùng lúc không đè mất khoản của nhau). */
        var r1 = await c.rpc('sk_add_phi_da_nop', { p_thanh_vien_id: tvId, p_amount: soTien });
        if(r1.error){ setErr('Cập nhật thất bại: '+r1.error.message); T('Cập nhật thất bại: '+r1.error.message,'error'); reopen(); return; }
        rpcDone = true;
        /* thanh_vien_id neo lại đúng người — cho phép \"Xoá\" dòng này sau tự trừ ngược phi_da_nop
           nếu ghi nhầm/trùng (xem nút Xoá trong renderBudgetTab). */
        var r2 = await c.from('giao_ly_su_kien_thu_chi').insert({su_kien_id: STATE.current.id, loai:'thu', noi_dung:'Phí tham gia — '+name, so_tien: soTien, created_by: myId(), thanh_vien_id: tvId});
        if(r2.error){ T('Đã cập nhật phí nhưng ghi Sổ Thu Chi thất bại: '+r2.error.message,'warning'); }
        else { T('Đã ghi nhận thu phí '+money(soTien)+' cho '+name+'.','success'); }
      }catch(ex){
        var msg = (ex && ex.message) || ex;
        if(!rpcDone){ setErr('Cập nhật thất bại: '+msg); T('Cập nhật thất bại: '+msg,'error'); reopen(); return; }
        T('Đã cập nhật phí nhưng ghi Sổ Thu Chi thất bại: '+msg,'warning');
      }
      /* đã cộng phí (có thể sổ chưa ghi) → đóng hộp, KHÔNG cho ghi lại để khỏi cộng hai lần */
      h.close('done');
      var p2 = D.getElementById('skDetailPane') || pane;
      if(p2){ await renderRosterTab(p2); var again = p2.querySelector('.skBtnThuPhi[data-tv="'+tvId+'"]'); if(again) again.focus(); }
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
    var pane = D.getElementById('skDetailPane');
    if(pane && STATE.tab==='roster'){
      await renderRosterTab(pane);
      /* [7.3d1] bảng vẽ lại nên nút vừa bấm mất — trả tiêu điểm về đúng nút đó để điểm danh tiếp bằng bàn phím */
      var again = pane.querySelector('.skBtnCheckin[data-tv="'+tvId+'"][data-st="'+trangThai+'"]') || pane.querySelector('.skBtnBaoThieu[data-tv="'+tvId+'"]');
      if(again) again.focus();
    }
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
  /* 7.3d4 — hộp .sf-modal (SfidesModal), dựng lúc mở, gỡ lúc đóng. Giữ id skQrScanModal, skQrVideo, skQrCanvas, skQrStatus,
     skQrLog, skQrCloseBtn, skQrManualBtn và mọi câu chữ cũ. MỌI đường đóng (✕, Đóng, Esc, bấm nền, Nhập mã tay, mở lại)
     đều dừng camera qua onClose → stopQrStream(). */
  function stopQrStream(){
    if(SK_QR_RAF) cancelAnimationFrame(SK_QR_RAF);
    SK_QR_RAF = null;
    if(SK_QR_STREAM){ SK_QR_STREAM.getTracks().forEach(function(t){ t.stop(); }); SK_QR_STREAM = null; }
  }
  function openQrScanModal(){
    /* [FIX_PLAN B5 / JS-26] đóng hộp cũ (và dừng camera cũ) trước khi mở hộp mới — không để camera mồ côi. */
    closeQrScanModal();
    var box = D.createElement('div');
    box.id = 'skQrScanModal'; box.className = 'sf-modal__box sf-modal--sm';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skQrTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skQrTitle" class="sf-modal__title">📷 Quét QR Điểm Danh</h2>'
        +'<button type="button" id="skQrCloseBtn" class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<div class="sf-modal__body" data-body>'
        +'<div class="sk-qr__view"><video id="skQrVideo" playsinline muted></video><canvas id="skQrCanvas" hidden></canvas></div>'
        +'<p id="skQrStatus" class="sk-qr__status" role="status">Đang mở camera…</p>'
        +'<div id="skQrLog" class="sk-qr__log" role="log" aria-live="polite"></div></div>'
      +'<footer class="sf-modal__footer" data-foot>'
        +'<button type="button" id="skQrManualBtn" class="sf-btn sf-btn--secondary">Không dùng được camera? Nhập mã tay</button></footer>';
    var h = window.SfidesModal.open(box, { focus:'#skQrManualBtn', onClose:function(){ box._closed = true; stopQrStream();
      /* điểm danh vẽ lại bảng nên nút cũ có thể đã bị thay — trả tiêu điểm về nút Quét QR nếu không còn ai giữ */
      setTimeout(function(){ var b = D.getElementById('skBtnQR'); if(b && (!D.activeElement || D.activeElement === D.body)) b.focus(); }, 0); } });
    box._h = h;
    D.getElementById('skQrCloseBtn').onclick = function(){ h.close('x'); };
    D.getElementById('skQrManualBtn').onclick = function(){ h.close('manual'); openAddManualCheckinByCode(); };
    startQrCamera();
  }
  function closeQrScanModal(){
    stopQrStream();
    var m = D.getElementById('skQrScanModal');
    if(m){ if(m._h && !m._closed) m._h.close('replace'); else m.remove(); }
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
    var canvas = D.getElementById('skQrCanvas'); if(!canvas){ stopQrStream(); return; } // hộp đã đóng trong lúc chờ camera
    var ctx = canvas.getContext('2d', {willReadFrequently:true});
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
      if(logEl) logEl.insertAdjacentHTML('afterbegin', '<div class="sk-qr__err">✕ Mã không hợp lệ hoặc không khớp em nào trong hoạt động này</div>');
      return;
    }
    doCheckin(tv.id, 'co_mat');
    if(logEl) logEl.insertAdjacentHTML('afterbegin', '<div class="sk-qr__ok">✓ Đã điểm danh: <span data-no-i18n>'+esc(name||'')+'</span></div>');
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
  /* 7.3d5 — góc nhìn phụ huynh dùng thành phần chung: .sf-card (mỗi em một khối .sk-pv__kid), .sf-badge, .sf-btn, .sf-state--compact;
     hộp Đồng Ý là .sf-modal (SfidesModal). Giữ id/class/data-*: skParentReg[data-hv], skParentConsent[data-tv], skParentYte[data-tv],
     skConsentModal/skConsentCk/skConsentSave, [data-sk-close], truy vấn + ghi dữ liệu cũ và mọi câu chữ cũ. */
  async function renderRosterParentView(pane){
    var row = STATE.current, c = sb();
    var u = cu();
    var r = await c.from('giao_ly_hoc_vien').select('id,ho_ten,ten_thanh').eq('household_id', u.household_id);
    var myKids = r.data || [];
    var r2 = await c.from('giao_ly_su_kien_thanh_vien').select('*').eq('su_kien_id', row.id).in('hoc_vien_id', myKids.map(function(k){return k.id;}));
    var mine = r2.data || [];
    var html = '<section class="sf-card sk-pv"><header class="sf-card__header"><h3 class="sf-card__title">Đăng Ký Cho Con Em</h3></header><div class="sf-card__body">';
    if(!myKids.length) html += '<div class="sf-state sf-state--compact"><div class="sf-state__icon" aria-hidden="true">👪</div><p class="sf-state__text">Không tìm thấy học viên nào thuộc hộ gia đình của bạn trong Lớp Giáo Lý.</p></div>';
    myKids.forEach(function(k){
      var reg = mine.find(function(x){ return x.hoc_vien_id===k.id; });
      html += '<div class="sk-pv__kid" data-hv="'+k.id+'">';
      html += '  <div class="sk-pv__head"><span data-no-i18n class="sk-pv__name">'+esc((k.ten_thanh?k.ten_thanh+' ':'')+k.ho_ten)+'</span>' + (reg ? '<span class="sf-badge sf-badge--success">Đã đăng ký</span>' : (row.trang_thai==='mo_dang_ky' ? '<button type="button" class="skParentReg sf-btn sf-btn--primary sf-btn--sm" data-hv="'+k.id+'">Đăng Ký</button>' : '<span class="sf-badge sf-badge--neutral">Chưa mở đăng ký</span>')) + '</div>';
      if(reg){
        html += '  <div class="sk-pv__actions">';
        html += '    <button type="button" class="skParentConsent sf-btn sf-btn--secondary sf-btn--sm" data-tv="'+reg.id+'">✍️ Ký Đồng Ý Tham Gia</button>';
        html += '    <button type="button" class="skParentYte sf-btn sf-btn--secondary sf-btn--sm" data-tv="'+reg.id+'">🚑 Khai Y Tế Khẩn Cấp</button>';
        html += '  </div>';
      }
      html += '</div>';
    });
    html += '</div></section>';
    pane.innerHTML = html; ic();
    pane.querySelectorAll('.skParentReg').forEach(function(b){
      b.onclick = async function(){
        if(b._busy) return; b._busy = true; b.disabled = true; // chặn bấm đôi → không đăng ký trùng
        var hvId = b.getAttribute('data-hv');
        try{
          var r3 = await c.from('giao_ly_su_kien_thanh_vien').insert({su_kien_id: row.id, hoc_vien_id: hvId});
          if(r3.error){ T('Đăng ký thất bại: '+r3.error.message,'error'); b._busy = false; b.disabled = false; return; }
        }catch(ex){ T('Đăng ký thất bại: '+((ex && ex.message)||ex),'error'); b._busy = false; b.disabled = false; return; }
        T('Đã đăng ký thành công.','success');
        await renderRosterTab(pane);
        var nx = pane.querySelector('.sk-pv__kid[data-hv="'+hvId+'"] .skParentConsent'); if(nx) nx.focus();
      };
    });
    pane.querySelectorAll('.skParentConsent').forEach(function(b){ b.onclick = function(){ openConsentModal(b.getAttribute('data-tv')); }; });
    pane.querySelectorAll('.skParentYte').forEach(function(b){ b.onclick = function(){ openYteModal(b.getAttribute('data-tv')); }; });
  }

  function openConsentModal(tvId){
    var old = D.getElementById('skConsentModal'); if(old){ if(old._h) old._h.close('replace'); else old.remove(); }
    var box = D.createElement('div');
    box.id = 'skConsentModal'; box.className = 'sf-modal__box sf-modal--sm';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skConsentTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skConsentTitle" class="sf-modal__title">✍️ Đồng Ý Tham Gia</h2>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<div class="sf-modal__body" data-body>'
        +'<p class="sk-cs__text">Tôi xác nhận đồng ý cho con em tham gia hoạt động "'+esc(STATE.current.ten)+'" do giáo xứ tổ chức và cam kết cung cấp thông tin y tế trung thực.</p>'
        +'<div class="sf-field"><label class="sf-check"><input type="checkbox" id="skConsentCk" class="sf-check__input" aria-describedby="skConsentErr" /><span>Tôi đồng ý (dùng tick điện tử thay chữ ký)</span></label>'
        +'<p class="sf-field__error" id="skConsentErr" role="alert" hidden></p></div></div>'
      +'<footer class="sf-modal__footer" data-foot>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--secondary">Huỷ</button>'
        +'<button type="button" id="skConsentSave" class="sf-btn sf-btn--primary">Xác Nhận</button></footer>';
    var h = window.SfidesModal.open(box, { focus:'#skConsentCk', onClose:function(){ box._closed = true; } });
    box._h = h;
    box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var ck = D.getElementById('skConsentCk'), er = D.getElementById('skConsentErr'), save = D.getElementById('skConsentSave');
    function setErr(m){ er.textContent = m || ''; er.hidden = !m; if(m) ck.setAttribute('aria-invalid','true'); else ck.removeAttribute('aria-invalid'); }
    ck.addEventListener('change', function(){ setErr(''); });
    save.onclick = async function(){
      if(box._saving || box._closed) return;
      if(!ck.checked){ setErr('Vui lòng tick đồng ý trước khi xác nhận.'); T('Vui lòng tick đồng ý trước khi xác nhận.','warning'); ck.focus(); return; }
      box._saving = true; box.setAttribute('aria-busy','true'); save.disabled = true;
      try{
        var c = sb();
        var r = await c.from('giao_ly_su_kien_dong_y').upsert({thanh_vien_id: tvId, da_ky:true, ky_luc:new Date().toISOString(), chu_ky_data:'tick', updated_at:new Date().toISOString()}, {onConflict:'thanh_vien_id'});
        if(r.error){ setErr('Lưu thất bại: '+r.error.message); T('Lưu thất bại: '+r.error.message,'error'); }
        else {
          await c.from('giao_ly_su_kien_thanh_vien').update({trang_thai:'da_ky_dong_y'}).eq('id', tvId);
          T('Đã ghi nhận đồng ý.','success'); h.close('saved'); return;
        }
      }catch(ex){ setErr('Lưu thất bại: '+((ex && ex.message)||ex)); T('Lưu thất bại: '+((ex && ex.message)||ex),'error'); }
      box._saving = false; box.removeAttribute('aria-busy'); save.disabled = false;
    };
  }

  /* ---------- TAB 4: KANBAN PHÂN CÔNG ---------- */
  async function renderKanbanTab(pane){
    var row = STATE.current, c = sb();
    var r = await c.from('giao_ly_su_kien_task').select('*, giao_ly_su_kien_task_nguoi_nhan(profile_id, la_truong_nhom)').eq('su_kien_id', row.id).order('created_at', {ascending:true});
    if(r.error){ paneError(pane, 'Không tải được bảng Phân Công: '+r.error.message); return; }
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
    /* [7.3e1] Bảng kanban dùng thành phần chung: .sf-btn, .sf-card (thẻ việc), .sf-badge (độ ưu tiên, sĩ số cột), .sf-state--compact (cột trống). */
    var html = '<div class="sk-kb__bar"><h3 class="sk-kb__heading">📋 Phân Công Công Việc</h3>';
    if(isSkManager()) html += '<button type="button" id="skTaskAdd" class="sf-btn sf-btn--primary sf-btn--sm">+ Giao Việc Mới</button>';
    html += '</div>';
    html += '<div class="sk-kb">';
    TASK_COLS.forEach(function(col){
      var items = STATE.tasks.filter(function(t){ return col.st.indexOf(t.trang_thai)!==-1 && !t.task_cha_id; });
      html += '<section class="sk-kb-col sk-kb__col" data-col="'+col.key+'" aria-labelledby="skKbT_'+col.key+'">';
      html += '  <h4 class="sk-kb__title" id="skKbT_'+col.key+'"><span>'+col.label+'</span><span class="sf-badge sf-badge--neutral sf-badge--sm">'+items.length+'</span></h4>';
      html += '  <div class="sk-kb__list">';
      if(items.length) items.forEach(function(t){ html += taskCardHtml(t); });
      else html += '<div class="sf-state sf-state--compact sk-kb__empty"><p class="sf-state__text">Chưa có việc</p></div>';
      html += '  </div></section>';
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
    var PRI_BADGE = { thap:'neutral', trung_binh:'info', cao:'warning', khan:'danger' };
    return '<article class="sk-task-card sf-card sf-card--interactive'+(overdue?' sk-task-card--overdue':'')+'" tabindex="0" role="button" draggable="'+(canDragTask(t)?'true':'false')+'" data-task="'+t.id+'">'
      + '<div class="sf-card__body sk-task__body">'
      + '<div class="sk-task__head"><span data-no-i18n class="sk-task__name">'+esc(t.ten)+'</span><span class="sf-badge sf-badge--sm sf-badge--'+(PRI_BADGE[t.do_uu_tien]||'info')+'">'+pri.l+'</span></div>'
      + '<div class="sk-task__meta">Phụ trách: <span data-no-i18n>'+(assignees||'—')+'</span></div>'
      + (t.han_chot ? '<div class="sk-task__meta'+(overdue?' sk-task__meta--late':'')+'">Hạn: '+vnDate(t.han_chot)+(overdue?' (Quá hạn)':'')+'</div>' : '')
      + (subCount ? '<div class="sk-task__meta">'+subCount+' việc con</div>' : '')
      + '</div></article>';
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
      el.addEventListener('keydown', function(ev){ if((ev.key==='Enter' || ev.key===' ') && ev.target===el){ ev.preventDefault(); el.onclick(); } });
      el.addEventListener('dragstart', function(ev){
        if(el.getAttribute('draggable')!=='true'){ ev.preventDefault(); return; }
        ev.dataTransfer.setData('text/plain', el.getAttribute('data-task'));
      });
    });
    pane.querySelectorAll('.sk-kb-col').forEach(function(col){
      col.addEventListener('dragover', function(ev){ ev.preventDefault(); col.classList.add('is-drop'); });
      col.addEventListener('dragleave', function(){ col.classList.remove('is-drop'); });
      col.addEventListener('drop', async function(ev){
        ev.preventDefault(); col.classList.remove('is-drop');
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

  /* [7.3e2] Hộp Giao Việc / Chi Tiết Công Việc dùng .sf-modal (SfidesModal), dựng lúc mở, gỡ lúc đóng.
     Nhãn trạng thái dễ đọc thay cho mã (chua_nhan…); giá trị lưu vẫn là mã cũ. */
  var TASK_ST_LABEL = { chua_nhan:'Chưa Nhận', da_nhan:'Đã Nhận', dang_lam:'Đang Làm', cho_duyet:'Chờ Duyệt', hoan_thanh:'Hoàn Thành' };
  var TASK_ST_BADGE = { chua_nhan:'neutral', da_nhan:'info', dang_lam:'info', cho_duyet:'warning', hoan_thanh:'success' };
  function openTaskModal(task){
    var old = D.getElementById('skTaskModal'); if(old){ if(old._h) old._h.close('replace'); else old.remove(); }
    var isEdit = !!(task && task.id); task = task || {};
    var mgr = isSkManager();
    STATE.__pendingParentTask = task.task_cha_id || null;
    var subtasks = isEdit ? STATE.tasks.filter(function(x){ return x.task_cha_id===task.id; }) : [];
    var parent = task.task_cha_id ? STATE.tasks.find(function(x){ return x.id===task.task_cha_id; }) : null;
    var stOpts = TASK_COLS.reduce(function(a,c){ return a.concat(c.st); },[]);
    var box = D.createElement('div');
    box.id = 'skTaskModal'; box.className = 'sf-modal__box sf-modal--md';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skTkTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skTkTitle" class="sf-modal__title">'+(isEdit?'Chi Tiết Công Việc':'Giao Việc Mới')+'</h2>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<form id="skTaskForm" class="sf-modal__body" data-body novalidate>'
        +(parent ? '<p class="sk-tk__parent">Việc con của: <strong data-no-i18n>'+esc(parent.ten)+'</strong></p>' : '')
        +'<div class="sf-field"><label class="sf-label'+(mgr?' sf-label--req':'')+'" for="skTkTen">Tên việc</label>'
          +'<input id="skTkTen" class="sf-input" autocomplete="off" aria-required="true" aria-describedby="skTkTenErr" value="'+esc(task.ten||'')+'"'+(mgr?'':' readonly')+'>'
          +'<p class="sf-field__error" id="skTkTenErr" role="alert" hidden></p></div>'
        +'<div class="sk-tk__two">'
          +'<div class="sf-field"><label class="sf-label" for="skTkPri">Độ ưu tiên</label><select id="skTkPri" class="sf-select"'+(mgr?'':' disabled')+'>'+Object.keys(TASK_PRI).map(function(k){ return '<option value="'+k+'"'+(task.do_uu_tien===k?' selected':'')+'>'+TASK_PRI[k].l+'</option>'; }).join('')+'</select></div>'
          +'<div class="sf-field"><label class="sf-label" for="skTkHan">Hạn chót</label><input type="datetime-local" id="skTkHan" class="sf-input" value="'+toInputDT(task.han_chot)+'"'+(mgr?'':' disabled')+'></div>'
        +'</div>'
        +(mgr ? '<div class="sf-field"><span class="sf-label" id="skTkAsgLbl">Người phụ trách (tick chọn, có thể chọn nhiều người)</span>'
          +'<div id="skTkAssignees" class="sk-tk__assignees" role="group" aria-labelledby="skTkAsgLbl" aria-busy="true"><p class="sk-tk__muted">Đang tải danh sách…</p></div></div>' : '')
        +'<div class="sf-field"><label class="sf-label" for="skTkTt">Trạng thái</label><select id="skTkTt" class="sf-select">'+stOpts.map(function(k){ return '<option value="'+k+'"'+(task.trang_thai===k?' selected':'')+'>'+TASK_ST_LABEL[k]+'</option>'; }).join('')+'</select></div>'
        +'<div class="sf-field"><label class="sf-label" for="skTkNote">Ghi chú</label><textarea id="skTkNote" class="sf-textarea" rows="3">'+esc(task.ghi_chu||'')+'</textarea></div>'
        +((isEdit && subtasks.length) ? '<div class="sf-field"><span class="sf-label" id="skTkSubLbl">Việc con</span><ul class="sk-tk__subs" aria-labelledby="skTkSubLbl">'
          +subtasks.map(function(s){ return '<li class="sk-tk__sub"><span class="sk-tk__subname" data-no-i18n>'+esc(s.ten)+'</span><span class="sf-badge sf-badge--sm sf-badge--'+(TASK_ST_BADGE[s.trang_thai]||'neutral')+'">'+(TASK_ST_LABEL[s.trang_thai]||esc(s.trang_thai))+'</span></li>'; }).join('')
          +'</ul></div>' : '')
      +'</form>'
      +'<footer class="sf-modal__footer sk-tk__foot" data-foot>'
        +'<p class="sf-field__error sk-tk__err" id="skTkErr" role="alert" hidden></p>'
        +((isEdit && mgr) ? '<span class="sk-tk__foot-l"><button type="button" id="skTaskAddSub" class="sf-btn sf-btn--secondary">+ Việc con</button><button type="button" id="skTaskDel" class="sf-btn sf-btn--danger-soft">Xoá</button></span>' : '')
        +'<button type="button" data-sk-close class="sf-btn sf-btn--secondary">Đóng</button>'
        +'<button type="submit" form="skTaskForm" class="sf-btn sf-btn--primary">Lưu</button></footer>';
    var h = window.SfidesModal.open(box, { focus: mgr ? '#skTkTen' : '#skTkTt', onClose:function(){ box._closed = true; } });
    box._h = h;
    box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var ten = D.getElementById('skTkTen');
    ten.addEventListener('input', function(){ taskSetTenErr(box, ''); });
    box.addEventListener('input', function(){ taskSetErr(box, ''); });
    box.addEventListener('change', function(){ taskSetErr(box, ''); });
    if(mgr) loadAssigneeOptions(task, box);
    D.getElementById('skTaskForm').onsubmit = function(e){ e.preventDefault(); submitTaskForm(box, task.id||null); };
    if(isEdit){
      var delBtn = D.getElementById('skTaskDel'); if(delBtn) delBtn.onclick = function(){ deleteTask(task, box); };
      var subBtn = D.getElementById('skTaskAddSub'); if(subBtn) subBtn.onclick = function(){
        if(box._saving || box._closed) return;
        var sub = {task_cha_id: task.id, su_kien_id: task.su_kien_id};
        h.close('sub'); openTaskModal(sub);
      };
    }
  }
  function taskSetErr(box, m){ var er = box.querySelector('#skTkErr'); if(!er) return; er.textContent = m || ''; er.hidden = !m; }
  function taskSetTenErr(box, m){
    var er = box.querySelector('#skTkTenErr'), inp = box.querySelector('#skTkTen'); if(!er || !inp) return;
    er.textContent = m || ''; er.hidden = !m;
    if(m) inp.setAttribute('aria-invalid','true'); else inp.removeAttribute('aria-invalid');
  }
  function taskBusy(box, on){
    box._saving = !!on;
    if(on) box.setAttribute('aria-busy','true'); else box.removeAttribute('aria-busy');
    box.querySelectorAll('#skTaskForm ~ footer button, button[type=submit]').forEach(function(b){ if(!b.hasAttribute('data-sk-close')) b.disabled = !!on; });
  }

  async function loadAssigneeOptions(task, box){
    var wrap = D.getElementById('skTkAssignees'); if(!wrap) return;
    var c = sb();
    var r;
    try{
      r = await c.from('profiles').select('id,full_name,role')
        .in('role', ['giao_ly_vien','huynh_truong','truong_ban_giao_ly','pho_ban_giao_ly'])
        .order('full_name', {ascending:true});
    }catch(ex){ r = { error: ex }; }
    if(box && box._closed) return;
    wrap.removeAttribute('aria-busy');
    if(r.error){ wrap.innerHTML = '<p class="sf-field__error" role="alert">Tải danh sách thất bại: '+esc(r.error.message||r.error)+'</p>'; return; }
    var mine = (task.giao_ly_su_kien_task_nguoi_nhan||[]).map(function(n){ return n.profile_id; });
    var rows = r.data || [];
    wrap.innerHTML = rows.length ? rows.map(function(p){
      return '<label class="sf-check"><input type="checkbox" class="skTkAssigneeCk sf-check__input" value="'+esc(p.id)+'" '+(mine.indexOf(p.id)!==-1?'checked':'')+' /> <span data-no-i18n>'+esc(p.full_name||p.id)+'</span> <span class="sk-tk__muted">('+ROLE_LABEL(p.role)+')</span></label>';
    }).join('') : '<p class="sk-tk__muted">Chưa có Giáo Lý Viên/Huynh Trưởng nào trong hệ thống.</p>';
    /* chỉ khi danh sách đã tải xong mới được sửa người phụ trách (tránh xoá mất khi lưu quá sớm hoặc khi tải lỗi) */
    if(box) box._asgLoaded = true;
  }
  function getCheckedAssignees(){
    return Array.prototype.map.call(D.querySelectorAll('.skTkAssigneeCk:checked'), function(el){ return el.value; });
  }

  async function submitTaskForm(box, existingId){
    if(box._saving || box._closed) return;
    var ten = D.getElementById('skTkTen').value.trim();
    if(!ten){ taskSetTenErr(box, 'Vui lòng nhập tên việc.'); T('Vui lòng nhập tên việc.','warning'); D.getElementById('skTkTen').focus(); return; }
    var c = sb(), savedId = existingId, warnMsg = '';
    taskBusy(box, true);
    function fail(m){ taskSetErr(box, m); T(m,'error'); taskBusy(box, false); }
    try{
      if(!existingId){
        if(!isSkManager()){ fail('Chỉ Ban Tổ Chức được giao việc mới.'); return; }
        var payload = {
          su_kien_id: STATE.current.id,
          task_cha_id: STATE.__pendingParentTask || null,
          ten: ten, do_uu_tien: D.getElementById('skTkPri').value,
          han_chot: D.getElementById('skTkHan').value ? new Date(D.getElementById('skTkHan').value).toISOString() : null,
          trang_thai: D.getElementById('skTkTt').value, ghi_chu: D.getElementById('skTkNote').value.trim() || null,
          nguoi_giao_id: myId()
        };
        var r = await c.from('giao_ly_su_kien_task').insert(payload).select().single();
        if(r.error){ fail('Tạo thất bại: '+r.error.message); return; }
        savedId = r.data.id;
        var ids = box._asgLoaded ? getCheckedAssignees() : [];
        if(ids.length){
          var rows = ids.map(function(pid,i){ return {task_id:r.data.id, profile_id:pid, la_truong_nhom:i===0}; });
          var ra = await c.from('giao_ly_su_kien_task_nguoi_nhan').insert(rows);
          if(ra && ra.error) warnMsg = 'Đã giao việc nhưng lưu người phụ trách thất bại: '+ra.error.message;
        }
        if(!warnMsg) T('Đã giao việc.','success');
      } else {
        /* [FIX_PLAN_2 B11 — JS-44c] Ô "Tên việc" chỉ khoá bằng thuộc tính readonly ở giao diện cho
           non-manager — readonly (khác disabled) VẪN gửi được .value, và readonly có thể bị gỡ qua
           devtools. sktask_update (RLS) không có ràng buộc theo TỪNG cột nên trước đây payload luôn
           gửi "ten" bất kể vai trò, để lộ đường đổi tên việc của người khác. Giờ chỉ gửi "ten" khi
           thật sự là is_sk_manager() — non-manager gửi payload KHÔNG có "ten" nên cột đó giữ nguyên. */
        var payload2 = { ghi_chu: D.getElementById('skTkNote').value.trim() || null, trang_thai: D.getElementById('skTkTt').value, updated_at: new Date().toISOString() };
        if(isSkManager()){ payload2.ten = ten; payload2.do_uu_tien = D.getElementById('skTkPri').value; payload2.han_chot = D.getElementById('skTkHan').value ? new Date(D.getElementById('skTkHan').value).toISOString() : null; }
        var r2 = await c.from('giao_ly_su_kien_task').update(payload2).eq('id', existingId);
        if(r2.error){ fail('Lưu thất bại: '+r2.error.message); return; }
        if(isSkManager() && box._asgLoaded){
          var ids2 = getCheckedAssignees();
          var rd = await c.from('giao_ly_su_kien_task_nguoi_nhan').delete().eq('task_id', existingId);
          if(rd && rd.error) warnMsg = 'Đã cập nhật nhưng lưu người phụ trách thất bại: '+rd.error.message;
          else if(ids2.length){
            var ri = await c.from('giao_ly_su_kien_task_nguoi_nhan').insert(ids2.map(function(pid,i){ return {task_id:existingId, profile_id:pid, la_truong_nhom:i===0}; }));
            if(ri && ri.error) warnMsg = 'Đã cập nhật nhưng lưu người phụ trách thất bại: '+ri.error.message;
          }
        }
        if(!warnMsg) T('Đã cập nhật.','success');
      }
    }catch(ex){
      /* lỗi bất ngờ: nếu việc chưa được ghi thì cho thử lại; nếu đã ghi (tạo mới có savedId) thì đóng để khỏi tạo trùng */
      var msg = (ex && ex.message) || String(ex);
      if(!existingId && savedId){ warnMsg = 'Đã giao việc nhưng lưu người phụ trách thất bại: '+msg; }
      else if(existingId){ fail('Lưu thất bại: '+msg); return; }
      else { fail('Tạo thất bại: '+msg); return; }
    }
    if(warnMsg) T(warnMsg,'warning');
    if(box._h) box._h.close('saved');
    var pane = D.getElementById('skDetailPane');
    if(pane){
      await renderKanbanTab(pane);
      var again = pane.querySelector('.sk-task-card[data-task="'+savedId+'"]') || D.getElementById('skTaskAdd');
      if(again) again.focus();
    }
  }

  async function deleteTask(task, box){
    if(box && (box._saving || box._closed)) return;
    if(!confirm('Xoá việc "'+task.ten+'"?')) return;
    if(box) taskBusy(box, true);
    var r;
    try{ r = await sb().from('giao_ly_su_kien_task').delete().eq('id', task.id); }
    catch(ex){ r = { error: ex }; }
    if(r.error){
      var m = 'Xoá thất bại: '+(r.error.message||r.error);
      if(box && !box._closed){ taskSetErr(box, m); taskBusy(box, false); }
      T(m,'error'); return;
    }
    if(box && box._h) box._h.close('deleted');
    var pane = D.getElementById('skDetailPane');
    if(pane){
      await renderKanbanTab(pane);
      var again = D.getElementById('skTaskAdd') || pane.querySelector('.sk-task-card');
      if(again) again.focus();
    }
  }

  /* ---------- TAB 5: KẾT QUẢ & THU CHI ---------- */
  async function renderBudgetTab(pane){
    var row = STATE.current, c = sb();
    /* [VÁ #4] Thủ Quỹ được gán riêng cho hoạt động này (row.thu_quy_id) cũng xem được tab này dù
       không phải is_sk_manager() — khớp đúng RLS sktc_select đã mở thêm is_sk_treasurer(). */
    if(!isSkManager() && !isSkTreasurer(row)){ pane.innerHTML = '<div class="sf-state sf-state--compact sk-bd__none"><div class="sf-state__icon" aria-hidden="true">🔒</div><p class="sf-state__text">Chỉ Ban Tổ Chức xem được Kết Quả &amp; Thu Chi.</p></div>'; renderReadOnlyExtras(pane, row); return; }
    var r = await c.from('giao_ly_su_kien_thu_chi').select('*').eq('su_kien_id', row.id).order('created_at', {ascending:false});
    /* [FIX_PLAN JS-13] Trước đây "r.data || []" nuốt luôn lỗi truy vấn (RLS từ chối, mất mạng...) —
       tổng Thu/Chi hiện ra "0đ" y hệt trường hợp hoạt động thật sự chưa có khoản nào, không cảnh
       báo gì. Giờ hiện rõ lỗi thay vì vẽ 1 báo cáo tài chính trống-nhưng-sai. */
    if(r.error){ pane.innerHTML = '<div class="sf-state sf-state--compact sf-state--error" role="alert"><div class="sf-state__icon" aria-hidden="true">⚠️</div><p class="sf-state__text">Không tải được Sổ Thu Chi: '+esc(r.error.message)+'</p></div>'; return; }
    STATE.budget = r.data || [];
    var thu = STATE.budget.filter(function(x){return x.loai==='thu';}).reduce(function(a,x){return a+Number(x.so_tien||0);},0);
    var chi = STATE.budget.filter(function(x){return x.loai==='chi';}).reduce(function(a,x){return a+Number(x.so_tien||0);},0);
    /* [7.3f1] Ba ô tổng (.sf-stat) + thẻ Sổ Thu Chi (.sf-card, bảng .sf-table, huy hiệu Thu/Chi, nút .sf-btn).
       Giữ nguyên: #skTcAdd/#skTcPdf/#skTcXlsx, .skTcReceipt[data-url], .skTcDel[data-id], STATE.budget, mọi truy vấn và hộp thoại. */
    function stat(tone, icon, label, value, id){
      return '<div class="sf-stat sf-stat--'+tone+'" data-stat="'+id+'"><span class="sf-stat__icon" aria-hidden="true"><i data-lucide="'+icon+'" class="h-5 w-5"></i></span>'
        +'<div class="sf-stat__body"><p class="sf-stat__label">'+label+'</p><p class="sf-stat__value" data-no-i18n>'+money(value)+'</p></div></div>';
    }
    var html = '';
    html += '<div class="sf-stats sk-bd__stats">'
      + stat('success','trending-up','Tổng Thu',thu,'thu')
      + stat('danger','trending-down','Tổng Chi',chi,'chi')
      + stat((thu-chi)<0?'danger':'primary','wallet','Quỹ Còn Lại',thu-chi,'quy')
      + '</div>';
    html += '<section class="sf-card sf-card--flush sk-bd" aria-labelledby="skBdT">';
    html += '<div class="sf-card__header"><h3 id="skBdT" class="sf-card__title">Sổ Thu Chi</h3><div class="sf-card__actions">'
      + '<button type="button" id="skTcAdd" class="sf-btn sf-btn--primary sf-btn--sm">+ Ghi Khoản</button>'
      + '<button type="button" id="skTcPdf" class="sf-btn sf-btn--secondary sf-btn--sm">🖨️ PDF</button>'
      + '<button type="button" id="skTcXlsx" class="sf-btn sf-btn--secondary sf-btn--sm">📊 Excel</button></div></div>';
    var canDeleteTc = isPlainAdmin() || isSkTreasurer(row);
    if(!STATE.budget.length){
      html += '<div class="sf-state sf-state--compact"><div class="sf-state__icon" aria-hidden="true">🧾</div><p class="sf-state__text">Chưa có khoản thu chi nào.</p></div>';
    } else {
      html += '<div class="sf-table-wrap sk-bd__wrap"><table class="sf-table sf-table--striped sf-table--compact sf-table--sticky"><thead><tr><th>Ngày</th><th>Loại</th><th>Nội dung</th><th class="sf-num">Số tiền</th><th>Chứng từ</th>'+(canDeleteTc?'<th class="sf-actions">Thao Tác</th>':'')+'</tr></thead><tbody>';
      STATE.budget.forEach(function(x){
        html += '<tr><td class="sk-bd__date">'+vnDate(x.created_at)+'</td>'
          +'<td>'+(x.loai==='thu'?'<span class="sf-badge sf-badge--success sf-badge--sm">Thu</span>':'<span class="sf-badge sf-badge--danger sf-badge--sm">Chi</span>')+'</td>'
          +'<td data-no-i18n class="sk-bd__text">'+esc(x.noi_dung)+'</td>'
          +'<td class="sf-num sk-bd__amt sk-bd__amt--'+(x.loai==='thu'?'thu':'chi')+'" data-no-i18n>'+money(x.so_tien)+'</td>'
          +'<td>'+(x.chung_tu_url?'<a href="#" class="skTcReceipt sk-bd__link" data-url="'+esc(x.chung_tu_url)+'">Xem</a>':'<span class="sk-bd__none-cell">—</span>')+'</td>'
          +(canDeleteTc?'<td class="sf-actions"><button type="button" class="skTcDel sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm sk-bd__del" data-id="'+esc(x.id)+'" aria-label="Xoá dòng này" title="Xoá dòng này (vd nếu ghi trùng)"><i data-lucide="trash-2" class="h-4 w-4" aria-hidden="true"></i></button></td>':'')
          +'</tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '</section>';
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
  var TC_DELETING = false;
  async function deleteBudgetEntry(id, pane){
    if(TC_DELETING) return; /* [7.3f1] bấm dồn: chỉ một lần xoá tại một thời điểm */
    var x = (STATE.budget||[]).find(function(r){ return r.id===id; }); if(!x) return;
    if(!confirm('Xoá dòng "'+(x.noi_dung||'')+'" ('+money(x.so_tien)+')? Không thể hoàn tác.')) return;
    TC_DELETING = true;
    try{
      var c = sb();
      var r = await c.rpc('delete_sukien_budget_entry', { p_id: id });
      if(r.error){ T('Xoá thất bại: '+r.error.message,'error'); return; }
      T('Đã xoá dòng sổ thu chi.','success');
      await renderBudgetTab(pane);
      var again = D.getElementById('skTcAdd'); if(again) again.focus(); /* bảng vẽ lại nên nút xoá cũ đã mất */
    }catch(e){
      T('Xoá thất bại: '+((e&&e.message)||e),'error'); /* trước đây lỗi bất ngờ im lặng */
    }finally{ TC_DELETING = false; }
  }

  async function renderReadOnlyExtras(pane, row){
    // Thư viện ảnh + Khảo sát — hiển thị cho MỌI vai trò được xem tab này (kể cả manager)
    var extra = D.createElement('div'); extra.className = 'mt-4 space-y-4';
    extra.appendChild(await buildAlbumBlock(row));
    extra.appendChild(await buildSurveyBlock(row));
    pane.appendChild(extra);
    ic();
  }

  async function openBudgetEntryModal(){
    var old = D.getElementById('skTcModal'); if(old){ if(old._h) old._h.close('replace'); else old.remove(); }
    await loadThreshold();
    /* [7.3f2] Hộp Ghi Khoản Thu/Chi: .sf-modal cỡ nhỏ dùng SfidesModal, dựng lúc mở, gỡ lúc đóng; lỗi dưới từng ô; chống bấm đôi.
       Giữ nguyên: #skTcModal, #skTcForm, #skTcLoai, #skTcNoiDung, #skTcSoTien (data-gx-money), #skTcFile, [data-sk-close], insert giao_ly_su_kien_thu_chi, uploadMedia(...,'thu-chi'). */
    var box = D.createElement('div');
    box.id = 'skTcModal'; box.className = 'sf-modal__box sf-modal--sm';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skTcTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skTcTitle" class="sf-modal__title">+ Ghi Khoản Thu/Chi</h2>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<form id="skTcForm" class="sf-modal__body" data-body novalidate>'
        +'<div class="sf-field"><label class="sf-label" for="skTcLoai">Loại</label>'
          +'<select id="skTcLoai" class="sf-select"><option value="thu">Thu</option><option value="chi">Chi</option></select></div>'
        +'<div class="sf-field"><label class="sf-label sf-label--req" for="skTcNoiDung">Nội dung</label>'
          +'<input id="skTcNoiDung" type="text" class="sf-input" autocomplete="off" aria-required="true" aria-describedby="skTcNdErr">'
          +'<p class="sf-field__error" id="skTcNdErr" role="alert" hidden></p></div>'
        +'<div class="sf-field"><label class="sf-label sf-label--req" for="skTcSoTien">Số tiền</label>'
          +'<input id="skTcSoTien" type="text" inputmode="numeric" data-gx-money="1" class="sf-input" autocomplete="off" aria-required="true" aria-describedby="skTcStErr">'
          +'<p class="sf-field__error" id="skTcStErr" role="alert" hidden></p></div>'
        +'<div class="sf-field"><label class="sf-label" for="skTcFile">Chứng từ</label>'
          +'<input id="skTcFile" type="file" accept="image/*,application/pdf" class="sf-input"></div>'
      +'</form>'
      +'<footer class="sf-modal__footer" data-foot>'
        +'<p class="sf-field__error sk-tk__err" id="skTcErr" role="alert" hidden></p>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--secondary">Huỷ</button>'
        +'<button type="submit" form="skTcForm" class="sf-btn sf-btn--primary">Lưu</button></footer>';
    var h = window.SfidesModal.open(box, { focus:'#skTcLoai', onClose:function(){ box._closed = true; } });
    box._h = h;
    box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var nd = D.getElementById('skTcNoiDung'), st = D.getElementById('skTcSoTien');
    function setErr(inp, id, m){ var er = D.getElementById(id); er.textContent = m || ''; er.hidden = !m; if(m) inp.setAttribute('aria-invalid','true'); else inp.removeAttribute('aria-invalid'); }
    function setGen(m){ var er = D.getElementById('skTcErr'); er.textContent = m || ''; er.hidden = !m; }
    nd.addEventListener('input', function(){ setErr(nd,'skTcNdErr',''); });
    st.addEventListener('input', function(){ setErr(st,'skTcStErr',''); });
    D.getElementById('skTcForm').onsubmit = async function(e){
      e.preventDefault();
      if(box._saving || box._closed) return;
      var btn = box.querySelector('button[type="submit"]');
      var noiDung = nd.value.trim(), soTien = skMoneyVal(st);
      setGen('');
      var bad = null;
      if(!noiDung){ setErr(nd,'skTcNdErr','Vui lòng nhập nội dung.'); bad = nd; }
      if(soTien<=0){ setErr(st,'skTcStErr','Vui lòng nhập số tiền hợp lệ.'); if(!bad) bad = st; }
      if(bad){ T('Vui lòng nhập đủ nội dung và số tiền.','warning'); bad.focus(); return; }
      box._saving = true; box.setAttribute('aria-busy','true');
      if(btn){ btn.disabled = true; btn.textContent = 'Đang lưu...'; }
      function reopen(){ box._saving = false; box.removeAttribute('aria-busy'); if(btn){ btn.disabled = false; btn.textContent = 'Lưu'; } }
      try{
        var loai = D.getElementById('skTcLoai').value;
        var url = null; var f = D.getElementById('skTcFile').files[0];
        if(f) url = await uploadMedia(f, 'thu-chi');
        var c = sb();
        /* [ĐÍNH CHÍNH] "Toàn quyền" của Thủ Quỹ KHÔNG bao gồm miễn duyệt chi vượt ngưỡng — chỉ Admin
           mới bỏ qua được ngưỡng, khớp đúng RLS sktc_insert (Thủ Quỹ xếp cùng nhóm is_sk_manager()). */
        var over = false; /* 6: bỏ duyệt chi, một người tự quản lý thu chi */
        if(over){
          var r = await c.rpc('submit_pending_action', {p_action_type:'insert', p_target_table:'giao_ly_su_kien_thu_chi', p_target_id:null,
            p_payload: {su_kien_id: STATE.current.id, loai: loai, noi_dung: noiDung, so_tien: soTien, chung_tu_url: url, created_by: myId()}});
          if(r.error){ setGen('Gửi duyệt thất bại: '+r.error.message); T('Gửi duyệt thất bại: '+r.error.message,'error'); reopen(); return; }
          T('Khoản chi vượt ngưỡng — đã gửi Admin duyệt.','warning');
        } else {
          var r2 = await c.from('giao_ly_su_kien_thu_chi').insert({su_kien_id: STATE.current.id, loai: loai, noi_dung: noiDung, so_tien: soTien, chung_tu_url: url, created_by: myId()});
          if(r2.error){ setGen('Lưu thất bại: '+r2.error.message); T('Lưu thất bại: '+r2.error.message,'error'); reopen(); return; }
          T('Đã ghi sổ.','success');
        }
      }catch(ex){
        var msg = (ex && ex.message) || ex; /* trước đây lỗi tải chứng từ / lỗi bất ngờ không được báo trong hộp */
        setGen('Lưu thất bại: '+msg); T('Lưu thất bại: '+msg,'error'); reopen(); return;
      }
      h.close('done');
      var p2 = D.getElementById('skDetailPane');
      if(p2){ await renderBudgetTab(p2); var again = D.getElementById('skTcAdd'); if(again) again.focus(); }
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
  var AL_BUSY = false; /* [7.3f3] đang tải lên / đang xoá: chỉ một việc tại một thời điểm */
  async function buildAlbumBlock(row){
    /* [7.3f3] Thẻ Thư Viện Ảnh/Video: .sf-card.sk-al, nút .sf-btn, lưới .sk-al__grid, ô ảnh bấm được bằng bàn phím.
       Giữ nguyên: #skAlbumFile, #skAlbumGrid, .skAlbumThumb[data-url][data-loai], .skAlbumDel[data-id][data-url], truy vấn giao_ly_su_kien_thu_vien,
       uploadMedia(f,'album'), openMediaSigned, mọi câu chữ cũ. */
    var wrap = D.createElement('section'); wrap.className = 'sf-card sf-card--flush sk-al'; wrap.setAttribute('aria-labelledby','skAlT');
    var c = sb();
    var r = await c.from('giao_ly_su_kien_thu_vien').select('*').eq('su_kien_id', row.id).order('created_at', {ascending:false}).limit(60);
    var items = r.data || [];
    var canDel = isSkManager();
    var html = '<div class="sf-card__header"><div class="sk-al__head"><h3 id="skAlT" class="sf-card__title">📷 Thư Viện Ảnh / Video</h3>'
      + (!r.error && items.length ? '<span class="sf-badge sf-badge--neutral sf-badge--sm sk-al__count" data-no-i18n>'+items.length+'</span>' : '')
      + '</div>'
      + (isSkStaff() ? '<div class="sf-card__actions"><label class="sf-btn sf-btn--primary sf-btn--sm sk-al__up" id="skAlbumUp">+ Tải Lên<input type="file" id="skAlbumFile" class="sk-al__file" accept="image/*,video/mp4" multiple /></label></div>' : '')
      + '</div>';
    if(r.error){
      /* [7.3f3] trước đây "r.data || []" nuốt lỗi → hiện "Chưa có ảnh/video" y như thư viện rỗng thật */
      console.error('[buildAlbumBlock] tải thư viện thất bại:', r.error);
      html += '<div id="skAlbumGrid" class="sk-al__grid"><div class="sf-state sf-state--compact sf-state--error" role="alert"><div class="sf-state__icon" aria-hidden="true">⚠️</div><p class="sf-state__text">Không tải được Thư Viện Ảnh/Video: '+esc(r.error.message)+'</p></div></div>';
    } else {
      html += '<div id="skAlbumGrid" class="sk-al__grid">';
      if(!items.length) html += '<div class="sf-state sf-state--compact"><div class="sf-state__icon" aria-hidden="true">🖼️</div><p class="sf-state__text">Chưa có ảnh/video.</p></div>';
      items.forEach(function(it){
        var isVid = it.loai==='video', openLbl = isVid ? 'Mở video' : 'Mở ảnh';
        html += '<div class="skAlbumThumb sk-al__item'+(isVid?' sk-al__item--video':'')+'" data-url="'+esc(it.url)+'" data-loai="'+esc(it.loai)+'">'
          + '<button type="button" class="sk-al__open" aria-label="'+openLbl+'"><span class="sk-al__kind">'+(isVid?'🎬 Video':'🖼️ Ảnh')+'</span></button>'
          + (canDel ? '<button type="button" class="skAlbumDel sf-btn sf-btn--icon sf-btn--sm sk-al__del" title="Xoá ảnh/video này" aria-label="Xoá ảnh/video này" data-id="'+esc(it.id)+'" data-url="'+esc(it.url)+'"><i data-lucide="trash-2" class="h-4 w-4" aria-hidden="true"></i></button>' : '')
          + '</div>';
      });
      html += '</div>';
    }
    wrap.innerHTML = html;
    function refresh(focusSel){
      var pane = D.getElementById('skDetailPane');
      return Promise.resolve(renderBudgetTab(pane)).then(function(){
        var f = D.querySelector(focusSel) || D.querySelector('.sk-al__open') || D.getElementById('skAlbumFile'); if(f) f.focus();
      });
    }
    var inp = wrap.querySelector('#skAlbumFile');
    if(inp) inp.onchange = async function(){
      if(AL_BUSY){ inp.value = ''; return; } /* [7.3f3] chọn thêm lúc đang tải: bỏ qua, tránh tải trùng */
      var files = Array.prototype.slice.call(inp.files || []); if(!files.length) return;
      AL_BUSY = true;
      var up = wrap.querySelector('#skAlbumUp'); if(up){ up.setAttribute('aria-busy','true'); up.classList.add('sk-al__up--busy'); }
      inp.disabled = true;
      var okCount = 0, errCount = 0, firstErr = '';
      try{
        for(var i=0;i<files.length;i++){
          var f = files[i];
          try{
            var url = await uploadMedia(f, 'album'); /* uploadMedia() đã tự toast lý do lỗi (size/định dạng/storage) cho từng file */
            if(!url){ errCount++; if(!firstErr) firstErr = f.name; continue; }
            var c2 = sb();
            var insR = await c2.from('giao_ly_su_kien_thu_vien').insert({su_kien_id: row.id, url: url, loai: f.type.indexOf('video')===0?'video':'anh', uploaded_by: myId()});
            if(insR.error){ errCount++; if(!firstErr) firstErr = f.name; console.error('[buildAlbumBlock] ghi bản ghi thư viện thất bại:', insR.error); }
            else okCount++;
          }catch(exU){ errCount++; if(!firstErr) firstErr = f.name; console.error('[buildAlbumBlock] lỗi bất ngờ khi tải lên:', exU); } /* trước đây ngoại lệ làm dừng cả lô và im lặng */
        }
        if(okCount && !errCount) T('Đã tải lên '+okCount+' tệp.','success');
        else if(okCount && errCount) T('Đã tải lên '+okCount+' tệp, '+errCount+' tệp lỗi (vd "'+firstErr+'").','warning');
        else if(errCount) T('Tải lên thất bại — không có tệp nào được lưu.','error');
      } finally { AL_BUSY = false; }
      await refresh('#skAlbumFile'); /* vẽ lại cả tab nên nút cũ đã mất; ô chọn tệp mới được dựng, tiêu điểm về đó */
    };
    wrap.querySelectorAll('.skAlbumThumb').forEach(function(el){
      el.onclick = function(e){ if(e.target.closest('.skAlbumDel')) return; openMediaSigned(el.getAttribute('data-url')); };
    });
    wrap.querySelectorAll('.skAlbumDel').forEach(function(btn){
      btn.onclick = async function(e){
        e.stopPropagation();
        if(btn.disabled || AL_BUSY) return;
        if(!confirm('Xoá vĩnh viễn ảnh/video này khỏi thư viện?')) return;
        AL_BUSY = true; btn.disabled = true;
        var id = btn.getAttribute('data-id'), path = btn.getAttribute('data-url');
        var done = false;
        try{
          var c3 = sb();
          var delRow = await c3.from('giao_ly_su_kien_thu_vien').delete().eq('id', id);
          if(delRow.error){ T('Xoá thất bại: '+delRow.error.message,'error'); return; }
          try{ await c3.storage.from('sukien-media').remove([path]); }catch(exS){ console.warn('[buildAlbumBlock] xoá file trong Storage thất bại (bản ghi CSDL đã xoá):', exS); }
          T('Đã xoá khỏi thư viện.','success'); done = true;
        }catch(exD){
          T('Xoá thất bại: '+((exD&&exD.message)||exD),'error'); /* trước đây ngoại lệ để nút tắt mãi */
        }finally{ AL_BUSY = false; if(!done) btn.disabled = false; }
        if(done) await refresh('#skAlbumUp input');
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
    /* [7.3f4a] Thẻ Khảo Sát: .sf-card.sk-sv, nút .sf-btn, câu hỏi có nhãn thật (for/id, fieldset+legend cho trắc nghiệm).
       Giữ nguyên: #skSurveyCreate/#skSurveyEdit/#skSurveyStop/#skSurveyResults, #skSurveyForm, .skSurveyAns[data-q], name skq_<id>, #skSurveyAnDanh, truy vấn, hộp Tạo/Sửa + Kết Quả (chưa đổi: 7.3f4b–c). */
    var wrap = D.createElement('section'); wrap.className = 'sf-card sf-card--flush sk-sv'; wrap.setAttribute('aria-labelledby','skSvT');
    var c = sb();
    var r = await c.from('giao_ly_su_kien_khao_sat').select('*, giao_ly_su_kien_khao_sat_cau_hoi(*)').eq('su_kien_id', row.id).eq('active', true).maybeSingle();
    var head = function(actions){ return '<div class="sf-card__header"><h3 id="skSvT" class="sf-card__title">📝 Khảo Sát Sau Hoạt Động</h3>'+(actions?'<div class="sf-card__actions">'+actions+'</div>':'')+'</div>'; };
    if(r.error){
      console.error('[buildSurveyBlock]', r.error);
      wrap.innerHTML = head('')
        + '<div class="sf-state sf-state--compact sf-state--error" role="alert"><div class="sf-state__icon" aria-hidden="true">⚠️</div><p class="sf-state__text">Không tải được khảo sát: '+esc(r.error.message)+'. Có thể có nhiều khảo sát cùng đang "active" cho hoạt động này (dữ liệu trùng từ trước) — báo Admin kiểm tra bảng giao_ly_su_kien_khao_sat.</p></div>';
      return wrap;
    }
    var survey = r.data;
    var acts = '';
    if(isSkManager() && !survey) acts += '<button type="button" id="skSurveyCreate" class="sf-btn sf-btn--primary sf-btn--sm">+ Tạo Khảo Sát</button>';
    if(isSkManager() && survey){
      acts += '<button type="button" id="skSurveyEdit" class="sf-btn sf-btn--secondary sf-btn--sm">✏️ Sửa</button>';
      acts += '<button type="button" id="skSurveyStop" class="sf-btn sf-btn--secondary sf-btn--sm sk-sv__stop">⏸ Ngưng</button>';
      acts += '<button type="button" id="skSurveyResults" class="sf-btn sf-btn--secondary sf-btn--sm">Xem Kết Quả</button>';
    }
    var html = head(acts);
    if(!survey) html += '<div class="sf-state sf-state--compact"><div class="sf-state__icon" aria-hidden="true">📝</div><p class="sf-state__text">Chưa có khảo sát cho hoạt động này.</p></div>';
    else {
      var qs = (survey.giao_ly_su_kien_khao_sat_cau_hoi || []).slice().sort(function(a,b){ return (a.thu_tu||0)-(b.thu_tu||0); });
      if(!qs.length) html += '<div class="sf-state sf-state--compact sf-state--error"><div class="sf-state__icon" aria-hidden="true">⚠️</div><p class="sf-state__text">Khảo sát này chưa có câu hỏi nào — bấm "Sửa" để thêm.</p></div>';
      html += '<form id="skSurveyForm" class="sk-sv__form" novalidate>';
      qs.forEach(function(q, qi){
        var lid = 'skq_'+q.id;
        if(q.loai==='sao'){
          html += '<div class="sf-field sk-sv__q"><label data-no-i18n class="sf-label" for="'+esc(lid)+'">'+esc(q.noi_dung)+'</label><select id="'+esc(lid)+'" data-q="'+esc(q.id)+'" class="skSurveyAns sf-select sf-select--sm sk-sv__stars"><option value="">—</option>'+[1,2,3,4,5].map(function(n){return '<option value="'+n+'">'+n+' ⭐</option>';}).join('')+'</select></div>';
        } else if(q.loai==='mo'){
          html += '<div class="sf-field sk-sv__q"><label data-no-i18n class="sf-label" for="'+esc(lid)+'">'+esc(q.noi_dung)+'</label><textarea id="'+esc(lid)+'" data-q="'+esc(q.id)+'" class="skSurveyAns sf-textarea" rows="2"></textarea></div>';
        } else {
          var opts = (q.lua_chon||[]);
          html += '<fieldset class="sf-field sf-check-group sk-sv__q"><legend data-no-i18n class="sf-label sk-sv__legend">'+esc(q.noi_dung)+'</legend><div class="sk-sv__opts">'
            + opts.map(function(o){ return '<label data-no-i18n class="sf-check"><input type="'+(q.loai==='trac_nghiem_da'?'checkbox':'radio')+'" name="skq_'+esc(q.id)+'" data-q="'+esc(q.id)+'" class="skSurveyAns sf-check__input" value="'+esc(o)+'" /> <span>'+esc(o)+'</span></label>'; }).join('')
            + '</div></fieldset>';
        }
      });
      if(qs.length){
        html += '<div class="sk-sv__foot"><label class="sf-check"><input type="checkbox" id="skSurveyAnDanh" class="sf-check__input" /> <span>Trả lời ẩn danh</span></label>';
        html += '<button type="submit" class="sf-btn sf-btn--primary">Gửi Khảo Sát</button></div>';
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
      try{
        var r2 = await c.from('giao_ly_su_kien_khao_sat').update({active:false}).eq('id', survey.id);
        if(r2.error){ T('Ngưng khảo sát thất bại: '+r2.error.message,'error'); stopBtn.disabled = false; return; }
        T('Đã ngưng khảo sát.','success');
      }catch(exS){ T('Ngưng khảo sát thất bại: '+((exS&&exS.message)||exS),'error'); stopBtn.disabled = false; return; } /* [7.3f4a] trước đây ngoại lệ để nút tắt mãi */
      try{ await renderBudgetTab(D.getElementById('skDetailPane')); var nb = D.getElementById('skSurveyCreate'); if(nb) nb.focus(); }catch(_){ }
    };
    var resultsBtn = wrap.querySelector('#skSurveyResults'); if(resultsBtn) resultsBtn.onclick = function(){ openSurveyResultsModal(survey); };
    var form = wrap.querySelector('#skSurveyForm');
    if(form) form.onsubmit = async function(e){
      e.preventDefault();
      var sbtn = form.querySelector('button[type="submit"]');
      if(sbtn && sbtn.disabled) return;
      if(sbtn){ sbtn.disabled = true; sbtn.textContent = 'Đang gửi...'; }
      try{ if(await submitSurvey(survey, row)) form.reset(); } /* [7.3f4a] gửi xong xoá câu trả lời — trước đây bấm lại sẽ gửi trùng */
      catch(exF){ T('Gửi thất bại: '+((exF&&exF.message)||exF),'error'); }
      finally{ if(sbtn && D.body.contains(sbtn)){ sbtn.disabled = false; sbtn.textContent = 'Gửi Khảo Sát'; } }
    };
    return wrap;
  }

  /* existingSurvey: null = tạo mới; object (kèm giao_ly_su_kien_khao_sat_cau_hoi đã nạp sẵn từ
     buildSurveyBlock) = sửa khảo sát đang active — đối chiếu câu hỏi theo id (data-qid) để chỉ
     update/insert/delete đúng phần thay đổi, không xoá-tạo-lại toàn bộ (giữ nguyên các câu trả lời
     cũ đã gắn với câu hỏi không đổi). */
  function openSurveyBuilderModal(row, existingSurvey){
    var m = D.getElementById('skSurveyBuildModal'); if(m){ if(m._h) m._h.close('replace'); else m.remove(); }
    var isEdit = !!existingSurvey;
    /* [7.3f4b] Hộp Tạo/Sửa Khảo Sát: .sf-modal cỡ vừa dùng SfidesModal, dựng lúc mở, gỡ lúc đóng; nhãn thật cho từng ô;
       báo lỗi trong hộp; chống bấm đôi; nút ✕ xoá câu hỏi có aria-label.
       Giữ nguyên: #skSurveyBuildModal, #skSbTen, #skSbQuestions, #skSbAddQ, #skSbSave, .skSbQRow[data-qid], .skSbQText, .skSbQType, .skSbQOpts, .skSbQRemove,
       [data-sk-close], cách đối chiếu câu hỏi theo id, mọi truy vấn giao_ly_su_kien_khao_sat(_cau_hoi). */
    var saveLabel = isEdit ? 'Lưu Thay Đổi' : 'Lưu & Kích Hoạt';
    var box = D.createElement('div');
    box.id = 'skSurveyBuildModal'; box.className = 'sf-modal__box sf-modal--md';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skSbTitle');
    box.innerHTML = ''
      +'<header class="sf-modal__header"><h2 id="skSbTitle" class="sf-modal__title">'+(isEdit?'✏️ Sửa Khảo Sát':'+ Tạo Khảo Sát')+'</h2>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      +'<form id="skSbForm" class="sf-modal__body sk-sb" data-body novalidate>'
        +'<div class="sf-field"><label class="sf-label" for="skSbTen">Tên khảo sát</label>'
          +'<input id="skSbTen" type="text" class="sf-input" autocomplete="off" value="'+esc((existingSurvey&&existingSurvey.ten)||'')+'"></div>'
        +'<div id="skSbQuestions" class="sk-sb__list"></div>'
        +'<p class="sf-field__error" id="skSbQErr" role="alert" hidden></p>'
        +'<div><button type="button" id="skSbAddQ" class="sf-btn sf-btn--secondary sf-btn--sm">+ Thêm câu hỏi</button></div>'
      +'</form>'
      +'<footer class="sf-modal__footer" data-foot>'
        +'<p class="sf-field__error sk-tk__err" id="skSbErr" role="alert" hidden></p>'
        +'<button type="button" data-sk-close class="sf-btn sf-btn--secondary">Huỷ</button>'
        +'<button type="submit" form="skSbForm" id="skSbSave" class="sf-btn sf-btn--primary">'+esc(saveLabel)+'</button></footer>';
    var h = window.SfidesModal.open(box, { focus:'#skSbTen', onClose:function(){ box._closed = true; } });
    box._h = h;
    box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var qWrap = D.getElementById('skSbQuestions'), qErr = D.getElementById('skSbQErr'), gErr = D.getElementById('skSbErr'), seq = 0;
    function setQErr(m){ qErr.textContent = m || ''; qErr.hidden = !m; }
    function setGen(m){ gErr.textContent = m || ''; gErr.hidden = !m; }
    function renum(){
      Array.prototype.forEach.call(qWrap.querySelectorAll('.skSbQRow'), function(el, i){
        var t = el.querySelector('.sk-sb__n'); if(t) t.textContent = 'Câu hỏi '+(i+1);
      });
    }
    function addQRow(prefill){
      var n = ++seq;
      var div = D.createElement('div'); div.className = 'skSbQRow sk-sb__q';
      if(prefill && prefill.id) div.setAttribute('data-qid', prefill.id);
      div.innerHTML = ''
        +'<div class="sk-sb__qhead"><strong class="sk-sb__n"></strong>'
          +'<button type="button" class="skSbQRemove sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm sk-sb__rm" aria-label="Xoá câu hỏi này" title="Xoá câu hỏi này">✕</button></div>'
        +'<div class="sf-field"><label class="sf-label" for="skSbQT'+n+'">Nội dung câu hỏi</label>'
          +'<input id="skSbQT'+n+'" type="text" class="skSbQText sf-input" autocomplete="off" value="'+esc((prefill&&prefill.noi_dung)||'')+'"></div>'
        +'<div class="sf-field"><label class="sf-label" for="skSbQY'+n+'">Loại câu hỏi</label>'
          +'<select id="skSbQY'+n+'" class="skSbQType sf-select"><option value="sao">Đánh sao</option><option value="trac_nghiem_don">Trắc nghiệm 1 đáp án</option><option value="trac_nghiem_da">Trắc nghiệm nhiều đáp án</option><option value="mo">Câu hỏi mở</option></select></div>'
        +'<div class="sf-field"><label class="sf-label" for="skSbQO'+n+'">Các lựa chọn</label>'
          +'<input id="skSbQO'+n+'" type="text" class="skSbQOpts sf-input" autocomplete="off" aria-describedby="skSbQH'+n+'" placeholder="Các lựa chọn (nếu trắc nghiệm), cách nhau bởi dấu phẩy" value="'+esc(((prefill&&prefill.lua_chon)||[]).join(', '))+'">'
          +'<p class="sf-field__hint" id="skSbQH'+n+'">Chỉ dùng cho câu trắc nghiệm.</p></div>';
      qWrap.appendChild(div);
      div.querySelector('.skSbQType').value = (prefill && prefill.loai) || 'sao';
      div.querySelector('.skSbQText').addEventListener('input', function(){ setQErr(''); this.removeAttribute('aria-invalid'); });
      div.querySelector('.skSbQRemove').onclick = function(){
        var next = div.nextElementSibling || div.previousElementSibling;
        div.remove(); renum(); setQErr('');
        var f = next ? next.querySelector('.skSbQText') : D.getElementById('skSbAddQ'); if(f) f.focus();
      };
      renum();
      return div;
    }
    if(isEdit && (existingSurvey.giao_ly_su_kien_khao_sat_cau_hoi||[]).length){
      existingSurvey.giao_ly_su_kien_khao_sat_cau_hoi
        .slice().sort(function(a,b){ return (a.thu_tu||0)-(b.thu_tu||0); })
        .forEach(function(q){ addQRow(q); });
    } else {
      addQRow(null);
    }
    D.getElementById('skSbAddQ').onclick = function(){
      var r = addQRow(null); setQErr('');
      var t = r.querySelector('.skSbQText'); t.focus(); if(r.scrollIntoView) r.scrollIntoView({block:'nearest'});
    };
    D.getElementById('skSbForm').onsubmit = async function(e){
      e.preventDefault();
      if(box._saving || box._closed) return;
      var btn = D.getElementById('skSbSave');
      setGen(''); setQErr('');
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
      if(!draft.length){
        var first = qWrap.querySelector('.skSbQText');
        setQErr('Cần ít nhất 1 câu hỏi có nội dung (không được để trống).');
        T('Cần ít nhất 1 câu hỏi có nội dung (không được để trống).','warning');
        if(first){ first.setAttribute('aria-invalid','true'); first.focus(); } else D.getElementById('skSbAddQ').focus();
        return;
      }
      var ten = D.getElementById('skSbTen').value.trim() || ('Khảo sát: '+row.ten);
      box._saving = true; box.setAttribute('aria-busy','true');
      btn.disabled = true; btn.textContent = 'Đang lưu...';
      function reopen(){ box._saving = false; box.removeAttribute('aria-busy'); if(!box._closed){ btn.disabled = false; btn.textContent = saveLabel; } }
      function fail(msg){ setGen(msg); T(msg,'error'); reopen(); }
      try{
        var c = sb();
        if(isEdit){
          var upd = await c.from('giao_ly_su_kien_khao_sat').update({ten: ten}).eq('id', existingSurvey.id);
          if(upd.error){ fail('Cập nhật khảo sát thất bại: '+upd.error.message); return; }
          var keptIds = draft.filter(function(x){ return x.qid; }).map(function(x){ return x.qid; });
          var origIds = (existingSurvey.giao_ly_su_kien_khao_sat_cau_hoi||[]).map(function(q){ return q.id; });
          var toDelete = origIds.filter(function(id){ return keptIds.indexOf(id)===-1; });
          if(toDelete.length){
            var delR = await c.from('giao_ly_su_kien_khao_sat_cau_hoi').delete().in('id', toDelete);
            if(delR.error){ fail('Xoá câu hỏi cũ thất bại: '+delR.error.message); return; }
          }
          for(var i=0;i<draft.length;i++){
            var it = draft[i];
            if(it.qid){
              var upR = await c.from('giao_ly_su_kien_khao_sat_cau_hoi').update({noi_dung: it.noi_dung, loai: it.loai, lua_chon: it.lua_chon, thu_tu: it.thu_tu}).eq('id', it.qid);
              if(upR.error){ fail('Cập nhật câu hỏi thất bại: '+upR.error.message); return; }
            } else {
              var insR = await c.from('giao_ly_su_kien_khao_sat_cau_hoi').insert({khao_sat_id: existingSurvey.id, noi_dung: it.noi_dung, loai: it.loai, lua_chon: it.lua_chon, thu_tu: it.thu_tu});
              if(insR.error){ fail('Thêm câu hỏi mới thất bại: '+insR.error.message); return; }
            }
          }
          T('Đã cập nhật khảo sát.','success');
        } else {
          var ins = await c.from('giao_ly_su_kien_khao_sat').insert({su_kien_id: row.id, loai_su_kien: row.loai, ten: ten, active: true, created_by: myId()}).select().single();
          if(ins.error){ fail('Tạo thất bại: '+ins.error.message); return; }
          var qrows = draft.map(function(it){ return {khao_sat_id: ins.data.id, noi_dung: it.noi_dung, loai: it.loai, lua_chon: it.lua_chon, thu_tu: it.thu_tu}; });
          var qr = await c.from('giao_ly_su_kien_khao_sat_cau_hoi').insert(qrows);
          if(qr.error){
            T('Đã tạo khảo sát nhưng thêm câu hỏi thất bại: '+qr.error.message+'. Bấm "Sửa" trên khảo sát vừa tạo để thêm lại câu hỏi.','warning');
            console.error('[openSurveyBuilderModal] insert câu hỏi thất bại:', qr.error);
          } else {
            T('Đã tạo khảo sát.','success');
          }
        }
      }catch(ex){
        fail('Lưu thất bại: '+((ex && ex.message) || ex)); return; /* trước đây ngoại lệ bất ngờ không được báo trong hộp */
      }
      h.close('done');
      try{ await renderBudgetTab(D.getElementById('skDetailPane')); }catch(_){ }
      var back = D.getElementById('skSurveyEdit') || D.getElementById('skSurveyCreate'); if(back) back.focus();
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
      else if(String(el.value||'').trim()!==''){ byQ[q] = el.value; } /* [7.3f4a] ô chọn sao / ô mở để trống không ghi — trước đây gửi "trống" vẫn ghi 2 câu trả lời rỗng */
    });
    var rows = Object.keys(byQ).map(function(qid){ return {cau_hoi_id: qid, su_kien_id: row.id, an_danh: anDanh, nguoi_tra_loi_id: anDanh?null:myId(), gia_tri: byQ[qid]}; });
    if(!rows.length){ T('Vui lòng trả lời ít nhất 1 câu.','warning'); return; }
    var r = await c.from('giao_ly_su_kien_khao_sat_tra_loi').insert(rows);
    if(r.error){ T('Gửi thất bại: '+r.error.message,'error'); return; }
    T('Cảm ơn bạn đã hoàn thành khảo sát!','success');
    return true;
  }

  async function openSurveyResultsModal(survey){
    /* [7.3f4c] Hộp Kết Quả Khảo Sát: .sf-modal cỡ vừa dùng SfidesModal; mỗi câu một khối (.sk-sr__q); câu chọn có thanh tỷ lệ;
       trạng thái rỗng / lỗi tải thật sự hiện ra (trước đây lỗi tải vẫn hiện "0 câu trả lời"); chống bấm đôi nút Xem Kết Quả.
       Giữ nguyên: #skSurveyResultModal, [data-sk-close], truy vấn giao_ly_su_kien_khao_sat_tra_loi (in cau_hoi_id), cách tính trung bình / đếm lựa chọn, data-no-i18n trên chữ người nhập. */
    if(openSurveyResultsModal._busy) return;
    openSurveyResultsModal._busy = true;
    try{
      var old = D.getElementById('skSurveyResultModal'); if(old){ if(old._h) old._h.close('replace'); else old.remove(); }
      var qs = survey.giao_ly_su_kien_khao_sat_cau_hoi||[];
      var qIds = qs.map(function(q){return q.id;});
      var answers = [], loadErr = null;
      try{
        var r = await sb().from('giao_ly_su_kien_khao_sat_tra_loi').select('*').in('cau_hoi_id', qIds);
        if(r.error) loadErr = r.error.message; else answers = r.data || [];
      }catch(ex){ loadErr = (ex && ex.message) || String(ex); }
      var body = '';
      if(loadErr){
        body = '<div class="sf-state sf-state--error" role="alert"><p class="sf-state__title">Không tải được kết quả: '+esc(loadErr)+'</p></div>';
      } else if(!qs.length){
        body = '<div class="sf-state sf-state--compact"><p class="sf-state__title">Khảo sát chưa có câu hỏi.</p></div>';
      } else {
        qs.forEach(function(q){
          var ans = answers.filter(function(a){ return a.cau_hoi_id===q.id; });
          body += '<section class="sk-sr__q"><h3 data-no-i18n class="sk-sr__qt">'+esc(q.noi_dung)+'</h3>';
          if(!ans.length){ body += '<p class="sf-field__hint">Chưa có câu trả lời.</p>'; }
          else if(q.loai==='sao'){ var avg = (ans.reduce(function(a,x){return a+Number(x.gia_tri||0);},0)/ans.length).toFixed(1); body += '<div class="sk-sr__avg">Trung bình: <b>'+avg+' ⭐</b> ('+ans.length+' đánh giá)</div>'; }
          else if(q.loai==='mo'){ body += '<ul class="sk-sr__open">'+ans.map(function(a){ return '<li data-no-i18n>'+esc(a.gia_tri||'')+'</li>'; }).join('')+'</ul>'; }
          else {
            var cnt = {}; ans.forEach(function(a){ var vs = Array.isArray(a.gia_tri)?a.gia_tri:[a.gia_tri]; vs.forEach(function(v){ cnt[v]=(cnt[v]||0)+1; }); });
            var ks = Object.keys(cnt), mx = Math.max.apply(null, ks.map(function(k){return cnt[k];}));
            body += '<ul class="sk-sr__opts">'+ks.map(function(k){ return '<li class="sk-sr__opt"><span class="sk-sr__name"><span data-no-i18n>'+esc(k)+'</span>: '+cnt[k]+'</span><span class="sk-sr__bar" aria-hidden="true"><i style="width:'+Math.round(cnt[k]/mx*100)+'%"></i></span></li>'; }).join('')+'</ul>';
          }
          body += '</section>';
        });
      }
      var box = D.createElement('div');
      box.id = 'skSurveyResultModal'; box.className = 'sf-modal__box sf-modal--md';
      box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','skSrTitle');
      box.innerHTML = ''
        +'<header class="sf-modal__header"><h2 id="skSrTitle" class="sf-modal__title">'+(loadErr?'Kết Quả Khảo Sát':'Kết Quả Khảo Sát ('+answers.length+' câu trả lời)')+'</h2>'
          +'<button type="button" data-sk-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
        +'<div class="sf-modal__body sk-sr" data-body>'+body+'</div>'
        +'<footer class="sf-modal__footer" data-foot><button type="button" data-sk-close class="sf-btn sf-btn--secondary">Đóng</button></footer>';
      var h = window.SfidesModal.open(box, { focus:'footer [data-sk-close]' });
      box._h = h;
      box.querySelectorAll('[data-sk-close]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    } finally { openSurveyResultsModal._busy = false; }
  }

  console.log('[SỰ KIỆN & NGOẠI KHÓA] Đã nạp module (tab con "sukien" trong Lớp Giáo Lý & Khảo Thí) — 12+ bảng mới PHẦN 19, vai trò mới huynh_truong, offline check-in, Kanban, khảo sát, thư viện ảnh, ngân sách có ngưỡng duyệt.');
})();
