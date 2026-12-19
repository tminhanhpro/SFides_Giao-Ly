(function(){
  'use strict';
  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function isGLV(){ try{ return !!(window.isGLV && window.isGLV()); }catch(_){ return false; } }
  function cu(){ return window.currentUser || null; }
  function canManage(){ return isBGL() || isGLV(); }
  function pick(o, keys){ for(var i=0;i<keys.length;i++){ var v=o[keys[i]]; if(v!=null && v!=='') return v; } return ''; }
  function nameOf(o){ return pick(o||{}, ['full_name','ho_ten','name']); }
  function saintOf(o){ return pick(o||{}, ['saint_name','ten_thanh','holy_name']); }
  function todayISO(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  var DOW = ['Chúa Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
  function longDate(d){ return DOW[d.getDay()]+', '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear(); }
  function vn(iso){ if(!iso) return ''; var p=String(iso).slice(0,10).split('-'); return p.length===3 ? (p[2]+'/'+p[1]+'/'+p[0]) : String(iso); }

  var _students = [], _att = [], _chan = null, _chanLop = null;
  var _openStudentId = null, _viewYM = null;

  /* ---------- Modal host ---------- */
  function ensureHost(id, html){
    var el = document.getElementById(id);
    if(!el){ var d=document.createElement('div'); d.innerHTML = html.trim(); el = d.firstElementChild; document.body.appendChild(el); }
    return el;
  }
  function show(id){ var e=document.getElementById(id); if(e){ e.classList.remove('hidden'); e.classList.add('flex'); } ic(); }
  function hide(id){ var e=document.getElementById(id); if(e){ e.classList.add('hidden'); e.classList.remove('flex'); } }
  /* [VÁ #16 — A6, sửa lại] Cùng lỗi logic ngược (cho phép đóng khi bấm ĐÚNG nền) như glCloseModal. */
  window.glAttClose = function(id, ev){ if(ev) return; hide(id); if(id==='studentAttendanceModal') _openStudentId=null; };

  /* ================= TẢI DỮ LIỆU ================= */
  async function fetchStudents(lop){
    if(!lop) return [];
    /* [V39.35] dùng chung gxLoadStudents(lop_id) — chỉ lọc theo lop_id */
    try{ return await window.gxLoadStudents(lop.id); }catch(ex){ return []; }
  }
  async function fetchAtt(lop){
    var s = sb(); if(!s || !lop) return [];
    var r = await s.from('giao_ly_diem_danh').select('*').eq('lop_id', lop.id).limit(5000);
    if(r.error){ T('Lỗi tải điểm danh: '+r.error.message,'error'); return []; }
    return r.data||[];
  }

  /* ================= TẦNG 1 — BẢNG LỚP ================= */
  function paintClass(lop){
    var el = document.getElementById('glAttendanceArea'); if(!el) return;
    var t = todayISO();
    var byStudentToday = {};
    _att.forEach(function(a){ if(String(a.ngay_diem_danh||'').slice(0,10)===t) byStudentToday[String(a.hoc_vien_id)] = a; });

    var head = '<div class="mb-3 flex flex-wrap items-center justify-between gap-2">'+
      '<h3 class="flex items-center gap-2 text-base font-bold text-parish-blue"><i data-lucide="clipboard-check" class="h-5 w-5"></i>Điểm Danh</h3>'+
      '</div>'+
      '<div class="mb-3 flex flex-wrap items-center gap-2">'+
      '<button type="button" id="glBtnQuickAtt" class="bg-parish-power hover:opacity-90 text-white text-[14px] font-semibold px-4 py-2 rounded-md shadow-sm inline-flex items-center gap-2">📋 Điểm Danh Hôm Nay</button>'+
      '<button type="button" id="glBtnQrScan" class="bg-parish-purple hover:opacity-90 text-white text-[14px] font-semibold px-3 py-2 rounded-md shadow-sm inline-flex items-center gap-1.5" title="Quét QR Điểm Danh"><i data-lucide="scan-line" class="h-4 w-4"></i><span class="hidden md:inline">Quét QR Điểm Danh</span></button>'+
      '</div>';

    var body;
    if(!_students.length){
      body = '<p class="text-[13px] text-muted-foreground">Lớp chưa có học viên.</p>';
    } else {
      body = '<div class="overflow-x-auto"><table class="w-full text-left text-[13px]">'+
        '<thead><tr class="border-b border-parish-border text-[12px] text-muted-foreground">'+
          '<th class="w-12 py-2 pr-2">STT</th><th class="py-2 pr-2">Học Viên</th>'+
          '<th class="w-40 py-2 pr-2 text-[18px]">Hôm Nay</th><th class="w-28 py-2 text-[18px]">Lịch Sử</th>'+
        '</tr></thead><tbody>'+
        _students.map(function(r,i){
          var a = byStudentToday[String(r.id)];
          var st = !a ? '<span class="text-[18px] text-muted-foreground">Chưa điểm danh</span>'
            : (a.co_mat ? '<span class="text-[18px] font-bold text-parish-green">Có mặt</span>'
              : '<span class="text-[18px] font-bold text-parish-danger">Vắng'+(a.co_phep?' (P)':'')+'</span>');
          return '<tr class="border-b border-parish-border/60 '+(i%2===1?'bg-foreground/[0.02]':'')+'">'+
            '<td class="w-12 py-2 pr-2">'+(i+1)+'</td>'+
            '<td class="py-2 pr-2 font-bold">'+(((saintOf(r)?saintOf(r)+' ':'')+nameOf(r)).trim()?'<span data-no-i18n>'+esc(((saintOf(r)?saintOf(r)+' ':'')+nameOf(r)).trim())+'</span>':'(Không tên)')+'</td>'+
            '<td class="w-40 py-2 pr-2">'+st+'</td>'+
            '<td class="w-28 py-2"><button type="button" data-gl-att-hist="'+esc(r.id)+'" class="text-parish-power hover:bg-parish-power/10 p-1.5 rounded-md inline-flex items-center gap-1 text-[18px] font-medium">📝 Lịch Sử</button></td>'+
          '</tr>';
        }).join('')+
        '</tbody></table></div>'+
        '<p class="mt-2 text-[18px] text-muted-foreground">Tổng: '+_students.length+' học viên.</p>';
    }
    var _nCo=0,_nVang=0,_nPhep=0,_nChua=0;
    _students.forEach(function(r){ var a=byStudentToday[String(r.id)];
      if(!a){ _nChua++; } else if(a.co_mat){ _nCo++; } else { _nVang++; if(a.co_phep) _nPhep++; } });
    var sumBox = '<div class="mb-3 flex flex-wrap items-center gap-2 text-[18px] font-semibold">'+
      '<span class="rounded-md bg-parish-green/10 px-3 py-1.5 text-parish-green">✅ Có mặt: '+_nCo+'</span>'+
      '<span class="rounded-md bg-parish-danger/10 px-3 py-1.5 text-parish-danger">❌ Vắng: '+_nVang+' (có phép '+_nPhep+')</span>'+
      '<span class="rounded-md bg-muted px-3 py-1.5 text-muted-foreground">⏳ Chưa điểm danh: '+_nChua+'</span>'+
      '<span class="rounded-md bg-parish-power/10 px-3 py-1.5 text-parish-power">👥 Sĩ số: '+_students.length+'</span>'+
    '</div>';
    el.innerHTML = head + sumBox + body;
    var b = document.getElementById('glBtnQuickAtt'); if(b) b.onclick = openQuick;
    var bq = document.getElementById('glBtnQrScan'); if(bq) bq.onclick = openQrScan;
    ic();
  }

  /* ================= MODAL ĐIỂM DANH HÔM NAY ================= */
  function ensureQuickModal(){
    ensureHost('quickAttendanceModal',
      '<div id="quickAttendanceModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="glAttClose(\'quickAttendanceModal\', event)">'+
      '<div class="my-8 w-full max-w-lg overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
        '<div class="flex items-center justify-between bg-parish-blue px-5 py-4">'+
          '<h3 id="qaTitle" class="pr-4 text-[17px] font-bold text-white">Điểm Danh</h3>'+
          '<button type="button" onclick="glAttClose(\'quickAttendanceModal\')" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div class="p-5">'+
          '<div class="mb-3 flex items-center gap-3">'+
            '<button type="button" id="qaAll" class="text-[12px] text-parish-power font-medium">Chọn tất cả</button>'+
            '<button type="button" id="qaNone" class="text-[12px] text-parish-power font-medium">Bỏ chọn tất cả</button>'+
          '</div>'+
          '<div id="qaList" class="max-h-[55vh] space-y-1 overflow-y-auto rounded-md border border-parish-border p-3"></div>'+
          '<p id="qaError" class="mt-2 hidden text-[12px] font-medium text-parish-danger"></p>'+
          '<button type="button" id="qaSave" class="bg-parish-green text-white font-bold w-full py-2.5 rounded-md mt-4">💾 Lưu Điểm Danh Hôm Nay</button>'+
        '</div>'+
      '</div></div>');
    document.getElementById('qaAll').onclick = function(){ setAll(true); };
    document.getElementById('qaNone').onclick = function(){ setAll(false); };
    document.getElementById('qaSave').onclick = saveQuick;
  }
  function setAll(v){
    document.querySelectorAll('#qaList [data-qa-mat]').forEach(function(c){ c.checked = v; syncRow(c); });
  }
  function syncRow(chk){
    var id = chk.getAttribute('data-qa-mat');
    var wrap = document.querySelector('#qaList [data-qa-perm-wrap="'+id+'"]');
    if(wrap) wrap.classList.toggle('hidden', !!chk.checked);
  }
  function openQuick(){
    if(!canManage()){ T('Bạn không có quyền điểm danh.','warning'); return; }
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return; }
    if(!_students.length){ T('Lớp chưa có học viên.','warning'); return; }
    ensureQuickModal();
    var d = new Date(), t = todayISO();
    document.getElementById('qaTitle').textContent = longDate(d);
    var old = {};
    _att.forEach(function(a){ if(String(a.ngay_diem_danh||'').slice(0,10)===t) old[String(a.hoc_vien_id)] = a; });
    document.getElementById('qaError').classList.add('hidden');
    document.getElementById('qaList').innerHTML = _students.map(function(r){
      var a = old[String(r.id)];
      var mat = a ? !!a.co_mat : true;
      var phep = a ? (a.co_phep !== false) : true;
      return '<div class="flex flex-wrap items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-muted">'+
        '<span class="text-[13px] font-semibold">'+(((saintOf(r)?saintOf(r)+' ':'')+nameOf(r)).trim()?'<span data-no-i18n>'+esc(((saintOf(r)?saintOf(r)+' ':'')+nameOf(r)).trim())+'</span>':'(Không tên)')+'</span>'+
        '<span class="flex items-center gap-3">'+
          '<label class="inline-flex items-center gap-1.5 text-[13px]"><input type="checkbox" data-qa-mat="'+esc(r.id)+'" '+(mat?'checked':'')+' class="h-4 w-4 accent-[#16a34a]"> Có Mặt</label>'+
          '<label data-qa-perm-wrap="'+esc(r.id)+'" class="'+(mat?'hidden ':'')+'inline-flex items-center gap-1.5 text-[13px] text-muted-foreground"><input type="checkbox" data-qa-perm="'+esc(r.id)+'" '+(phep?'checked':'')+' class="h-4 w-4 accent-[#d97706]"> Có phép</label>'+
        '</span>'+
      '</div>';
    }).join('');
    document.querySelectorAll('#qaList [data-qa-mat]').forEach(function(c){ c.onchange = function(){ syncRow(c); }; });
    show('quickAttendanceModal');
  }

  async function saveQuick(){
    var lop = window.__glLop; if(!lop) return;
    if(!canManage()){ T('Bạn không có quyền điểm danh.','warning'); return; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    if(typeof window.gxOnline==='function' && !window.gxOnline()){ T('Mất kết nối mạng. Vui lòng thử lại khi có mạng.','error'); return; }
    var u = cu() || {};
    var btn = document.getElementById('qaSave'), errEl = document.getElementById('qaError');
    if(btn.disabled) return;
    btn.disabled = true;
    var t = todayISO(), now = new Date().toISOString();
    var rows = [];
    document.querySelectorAll('#qaList [data-qa-mat]').forEach(function(c){
      var id = c.getAttribute('data-qa-mat');
      var perm = document.querySelector('#qaList [data-qa-perm="'+id+'"]');
      rows.push({
        lop_id: lop.id, hoc_vien_id: id, ngay_diem_danh: t,
        co_mat: !!c.checked,
        co_phep: c.checked ? false : !!(perm && perm.checked),
        updated_by: u.id || null, updated_at: now
      });
    });
    if(!rows.length){ btn.disabled = false; T('Lớp chưa có học viên để điểm danh.','warning'); return; }
    var r;
    try{
      r = await s.from('giao_ly_diem_danh').upsert(rows, { onConflict:'hoc_vien_id,ngay_diem_danh' });
    }catch(ex){
      btn.disabled = false;
      console.error('[QLGX] giao_ly_diem_danh:', ex);
      errEl.textContent = 'Lưu điểm danh thất bại (bảng giao_ly_diem_danh): '+(ex&&ex.message?ex.message:ex); errEl.classList.remove('hidden');
      T('Lưu điểm danh thất bại (bảng giao_ly_diem_danh): '+(ex&&ex.message?ex.message:ex),'error');
      return;
    }
    for(var guard=0; guard<4 && r.error; guard++){
      var m = /Could not find the '([^']+)' column/i.exec(r.error.message||'');
      if(!m) break;
      var k = m[1]; var found = false;
      rows.forEach(function(row){ if(k in row){ delete row[k]; found = true; } });
      if(!found) break;
      r = await s.from('giao_ly_diem_danh').upsert(rows, { onConflict:'hoc_vien_id,ngay_diem_danh' });
    }
    btn.disabled = false;
    if(r.error){
      errEl.textContent = 'Lưu điểm danh thất bại: '+r.error.message; errEl.classList.remove('hidden');
      T('Lưu điểm danh thất bại: '+r.error.message,'error');
      return; /* GIỮ modal */
    }
    hide('quickAttendanceModal');
    T('Đã lưu điểm danh','success');
    /* Bảng sẽ cập nhật qua realtime; fallback nếu realtime không có */
    setTimeout(function(){ if(!_chan) refresh(); }, 300);
  }

  /* ================= [MỚI] QUÉT QR ĐIỂM DANH — cùng luồng dữ liệu với "Điểm Danh Hôm Nay",
     chỉ khác cách chọn học viên (quét thay vì tích) ================= */
  function openQrScan(){
    if(!canManage()){ T('Bạn không có quyền điểm danh.','warning'); return; }
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return; }
    if(!_students.length){ T('Lớp chưa có học viên.','warning'); return; }
    if(typeof window.gxGlOpenQrScanModal !== 'function'){ T('Chưa nạp được module quét QR.','error'); return; }
    window.gxGlOpenQrScanModal(_students, function(hocVienId){ doQuickCheckin(hocVienId); });
  }
  async function doQuickCheckin(hocVienId){
    var lop = window.__glLop; if(!lop) return;
    if(!canManage()) return;
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    if(typeof window.gxOnline==='function' && !window.gxOnline()){ T('Mất kết nối mạng. Vui lòng thử lại khi có mạng.','error'); return; }
    var u = cu() || {};
    var t = todayISO(), now = new Date().toISOString();
    var row = { lop_id: lop.id, hoc_vien_id: hocVienId, ngay_diem_danh: t, co_mat:true, co_phep:false, updated_by:u.id||null, updated_at: now };
    var r = await s.from('giao_ly_diem_danh').upsert([row], { onConflict:'hoc_vien_id,ngay_diem_danh' });
    for(var guard=0; guard<4 && r.error; guard++){
      var m = /Could not find the '([^']+)' column/i.exec(r.error.message||'');
      if(!m) break;
      var k = m[1]; if(k in row){ delete row[k]; } else break;
      r = await s.from('giao_ly_diem_danh').upsert([row], { onConflict:'hoc_vien_id,ngay_diem_danh' });
    }
    if(r.error){ T('Ghi điểm danh thất bại: '+r.error.message,'error'); return; }
    setTimeout(function(){ if(!_chan) refresh(); }, 300);
  }

  /* ================= TẦNG 2 — LỊCH SỬ HỌC VIÊN ================= */
  function ensureStudentModal(){
    ensureHost('studentAttendanceModal',
      '<div id="studentAttendanceModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="glAttClose(\'studentAttendanceModal\', event)">'+
      '<div class="my-8 w-full max-w-lg overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
        '<div class="flex items-center justify-between bg-parish-blue px-5 py-4">'+
          '<h3 id="saTitle" class="pr-4 text-[17px] font-bold text-white">Lịch Sử Điểm Danh</h3>'+
          '<button type="button" onclick="glAttClose(\'studentAttendanceModal\')" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div id="saBody" class="p-5"></div>'+
      '</div></div>');
  }

  function yearRange(lop){
    var nk = String((lop && (lop.nien_khoa||lop.nam_hoc)) || '');
    var m = /(\d{4})\s*[-–\/]\s*(\d{4})/.exec(nk);
    if(m) return { from:{y:parseInt(m[1],10), m:8}, to:{y:parseInt(m[2],10), m:7} };
    var m2 = /(\d{4})/.exec(nk);
    if(m2) return { from:{y:parseInt(m2[1],10), m:0}, to:{y:parseInt(m2[1],10), m:11} };
    return null;
  }
  function ymIndex(y,m){ return y*12+m; }

  function statsHtml(list){
    var co = 0, vang = 0, phep = 0;
    list.forEach(function(a){ if(a.co_mat) co++; else { vang++; if(a.co_phep) phep++; } });
    return '<div class="bg-parish-power/10 border border-parish-power/30 text-parish-blue p-3 rounded-md font-bold text-[14px] mb-4">'+
      '📊 Có mặt: '+co+' buổi | Vắng: '+vang+' buổi (có phép '+phep+')</div>';
  }

  function monthGrid(list, y, m){
    /* [VÁ #14] Trước đây chỉ tô 15% opacity + viền màu (chữ số vẫn nền gần như trong suốt) —
       khó nhìn, và không phân biệt được "vắng có phép" (dùng chung màu đỏ với vắng thường, chỉ
       thêm chữ "(P)" nhỏ). Đổi sang tô NGUYÊN Ô nền đặc (xanh/đỏ/cam), chữ trắng đậm tương phản
       rõ ở cả 2 chế độ sáng/tối (dùng màu cố định thay vì biến theme để không lo tương phản đổi
       theo theme), kèm chú thích màu bên dưới lịch. */
    var map = {};
    list.forEach(function(a){ map[String(a.ngay_diem_danh||'').slice(0,10)] = a; });
    var first = new Date(y, m, 1), days = new Date(y, m+1, 0).getDate();
    var cells = '';
    var lead = first.getDay();
    for(var i=0;i<lead;i++) cells += '<div></div>';
    for(var d=1; d<=days; d++){
      var iso = y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
      var a = map[iso];
      if(!a){
        cells += '<div class="p-2 rounded-md text-center text-[12px] text-muted-foreground/50">'+d+'</div>';
      } else if(a.co_mat){
        cells += '<div style="background:#16a34a;color:#fff" class="font-bold p-2 rounded-md text-center text-[13px] shadow-sm">'+d+'</div>';
      } else if(a.co_phep){
        cells += '<div style="background:#d97706;color:#fff" class="font-bold p-2 rounded-md text-center text-[13px] shadow-sm">'+d+'</div>';
      } else {
        cells += '<div style="background:#dc2626;color:#fff" class="font-bold p-2 rounded-md text-center text-[13px] shadow-sm">'+d+'</div>';
      }
    }
    var dows = ['CN','T2','T3','T4','T5','T6','T7'].map(function(x){ return '<div class="text-center text-[12px] text-muted-foreground">'+x+'</div>'; }).join('');
    var legend = '<div class="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground">'
      + '<span class="inline-flex items-center gap-1"><span style="background:#16a34a" class="inline-block h-3 w-3 rounded"></span>Có mặt</span>'
      + '<span class="inline-flex items-center gap-1"><span style="background:#dc2626" class="inline-block h-3 w-3 rounded"></span>Vắng</span>'
      + '<span class="inline-flex items-center gap-1"><span style="background:#d97706" class="inline-block h-3 w-3 rounded"></span>Vắng có phép</span>'
      + '</div>';
    return '<div class="grid grid-cols-7 gap-1 mb-1">'+dows+'</div><div class="grid grid-cols-7 gap-1">'+cells+'</div>'+legend;
  }

  function navHtml(lop, y, m, prefix){
    var rg = yearRange(lop);
    var cur = ymIndex(y,m);
    var canPrev = !rg || cur > ymIndex(rg.from.y, rg.from.m);
    var canNext = !rg || cur < ymIndex(rg.to.y, rg.to.m);
    var b = 'bg-muted hover:bg-parish-border p-1.5 rounded-md';
    return '<div class="mb-3 flex items-center justify-center gap-3">'+
      '<button type="button" '+(canPrev?'':'disabled')+' data-'+prefix+'-prev="1" class="'+b+' disabled:opacity-40 disabled:cursor-not-allowed">&lt;</button>'+
      '<span class="text-[14px] font-semibold">Tháng '+String(m+1).padStart(2,'0')+'/'+y+'</span>'+
      '<button type="button" '+(canNext?'':'disabled')+' data-'+prefix+'-next="1" class="'+b+' disabled:opacity-40 disabled:cursor-not-allowed">&gt;</button>'+
    '</div>';
  }

  function renderStudentModal(){
    if(!_openStudentId) return;
    ensureStudentModal();
    var lop = window.__glLop;
    var st = _students.find(function(x){ return String(x.id)===String(_openStudentId); });
    var list = _att.filter(function(a){ return String(a.hoc_vien_id)===String(_openStudentId); });
    document.getElementById('saTitle').textContent = 'Lịch Sử — '+(((saintOf(st)?saintOf(st)+' ':'')+nameOf(st)).trim()||'Học viên');
    if(!_viewYM){ var d = new Date(); _viewYM = { y:d.getFullYear(), m:d.getMonth() }; }
    var rg = yearRange(lop);
    if(rg){
      var cur = ymIndex(_viewYM.y,_viewYM.m);
      if(cur < ymIndex(rg.from.y,rg.from.m)) _viewYM = { y:rg.from.y, m:rg.from.m };
      if(cur > ymIndex(rg.to.y,rg.to.m)) _viewYM = { y:rg.to.y, m:rg.to.m };
    }
    var body = document.getElementById('saBody');
    body.innerHTML = statsHtml(list) + navHtml(lop, _viewYM.y, _viewYM.m, 'sa') + monthGrid(list, _viewYM.y, _viewYM.m);
    var p = body.querySelector('[data-sa-prev]'); if(p) p.onclick = function(){ step(-1); };
    var n = body.querySelector('[data-sa-next]'); if(n) n.onclick = function(){ step(1); };
    ic();
  }
  function step(k){
    var m = _viewYM.m + k, y = _viewYM.y;
    if(m < 0){ m = 11; y--; } if(m > 11){ m = 0; y++; }
    _viewYM = { y:y, m:m };
    renderStudentModal();
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-gl-att-hist]') : null;
    if(!t) return;
    _openStudentId = t.getAttribute('data-gl-att-hist');
    _viewYM = null;
    renderStudentModal();
    show('studentAttendanceModal');
  });

  /* ================= PHỤ HUYNH — chỉ xem lịch sử của con ================= */
  var _kidsAtt = {}, _kidsYM = {}, _kidsLop = {}, _kidsLesson = {}, _kidsSched = {};
  var H2 = 'mb-3 flex items-center gap-2 text-[20px] font-bold text-parish-blue';
  var DOWN = ['Chúa Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
  function pBox(title, icon2, inner){
    return '<div class="mb-4 rounded-lg border border-parish-border bg-parish-surface p-4">'+
      '<h3 class="'+H2+'"><i data-lucide="'+icon2+'" class="h-5 w-5"></i>'+title+'</h3>'+inner+'</div>';
  }
  function pEmpty(t){ return '<p class="p-6 text-center text-[18px] text-muted-foreground">'+esc(t)+'</p>'; }

  async function paintParent(){
    var el = document.getElementById('glAttendanceArea'); if(!el) return;
    var s = sb(), u = cu();
    el.innerHTML = pBox('Giáo Lý Của Con','clipboard-check','<p class="text-[15px] text-muted-foreground">Đang tải...</p>');
    ic();
    if(!s || !u){ el.innerHTML = pBox('Giáo Lý Của Con','clipboard-check', pEmpty('Vui lòng đăng nhập để xem thông tin giáo lý của con.')); ic(); return; }

    var q = s.from('giao_ly_hoc_vien').select('*');
    q = u.household_id ? q.eq('household_id', u.household_id) : q.eq('household_id', '00000000-0000-0000-0000-000000000000');
    var r = u.household_id ? await q.limit(50) : { data: [], error: null };
    if(r.error){
      console.error(r.error);
      el.innerHTML = pBox('Giáo Lý Của Con','clipboard-check', pEmpty('Chưa đọc được dữ liệu giáo lý của con. Vui lòng thử lại sau.'));
      ic(); return;
    }
    var kids = r.data || [];
    if(!u.household_id || !kids.length){
      el.innerHTML = pBox('Giáo Lý Của Con','clipboard-check',
        '<div class="rounded-md bg-parish-gold/10 p-4 text-[15px]">'+
          'Hiện chưa có học viên nào được ghi danh lớp giáo lý. Vui lòng liên hệ Ban Giáo Lý.'+
        '</div>');
      ic(); return;
    }

    var ids = kids.map(function(k){ return k.id; });
    var ra = await s.from('giao_ly_diem_danh').select('*').in('hoc_vien_id', ids).limit(5000);
    if(ra.error){ T('Tải điểm danh thất bại: '+ra.error.message,'warning'); console.error(ra.error); }
    var att = ra.data || [];
    _kidsAtt = {};
    kids.forEach(function(k){ _kidsAtt[String(k.id)] = att.filter(function(a){ return String(a.hoc_vien_id)===String(k.id); }); });

    var lopIds = Array.from(new Set(kids.map(function(k){ return k.lop_id; }).filter(Boolean)));
    _kidsLop = {}; _kidsLesson = {}; _kidsSched = {};
    if(lopIds.length){
      var rl = await s.from('giao_ly_lop').select('*').in('id', lopIds).limit(100);
      if(rl.error){ T('Tải thông tin lớp thất bại: '+rl.error.message,'warning'); console.error(rl.error); }
      (rl.data||[]).forEach(function(l){ _kidsLop[String(l.id)] = l; });

      var rb = await s.from('giao_ly_bai_hoc').select('*').in('lop_id', lopIds).order('ngay_hoc', { ascending:false }).limit(300);
      if(rb.error){ T('Tải bài học thất bại: '+rb.error.message,'warning'); console.error(rb.error); }
      (rb.data||[]).forEach(function(x){ (_kidsLesson[String(x.lop_id)] = _kidsLesson[String(x.lop_id)]||[]).push(x); });

      var rs2 = await s.from('giao_ly_lich_hoc').select('*').in('lop_id', lopIds).order('thu', { ascending:true }).limit(200);
      if(rs2.error){ if(!/does not exist|schema cache/i.test(rs2.error.message||'')){ T('Tải lịch học thất bại: '+rs2.error.message,'warning'); console.error(rs2.error); } }
      (rs2.data||[]).forEach(function(x){ (_kidsSched[String(x.lop_id)] = _kidsSched[String(x.lop_id)]||[]).push(x); });
    }

    function lopName(k){ var l=_kidsLop[String(k.lop_id)]; return (l && (l.ten_lop||'')) || '(Chưa rõ lớp)'; }
    function kidName(k){ return ((saintOf(k)?saintOf(k)+' ':'')+nameOf(k)).trim() || '(Không tên)'; }

    /* KHỐI 1 — Danh sách con đang học giáo lý */
    var block1 = pBox('Con Đang Học Giáo Lý','users',
      '<div class="overflow-x-auto"><table class="w-full text-left text-[15px]">'+
        '<thead><tr class="border-b border-parish-border text-[13px] text-muted-foreground"><th class="py-2 pr-3">Họ Tên</th><th class="py-2">Lớp</th></tr></thead><tbody>'+
        kids.map(function(k){
          return '<tr class="border-b border-parish-border/60"><td class="py-2 pr-3 font-medium">'+esc(kidName(k))+'</td><td class="py-2">'+esc(lopName(k))+'</td></tr>';
        }).join('')+
      '</tbody></table></div>');

    /* KHỐI 2 — Điểm danh của con */
    var block2 = pBox('Điểm Danh Của Con','clipboard-check',
      kids.map(function(k){
        return '<div class="mb-4 rounded-md border border-parish-border p-4" data-kid-box="'+esc(k.id)+'">'+
          '<p class="mb-2 text-[15px] font-bold text-parish-blue">'+esc(kidName(k))+' <span class="text-[13px] font-normal text-muted-foreground">— '+esc(lopName(k))+'</span></p>'+
          '<div data-kid-body="'+esc(k.id)+'"></div>'+
        '</div>';
      }).join(''));

    /* KHỐI 3 — Bài học của lớp con */
    var block3 = pBox('Bài Học Của Lớp Con','book-open',
      lopIds.map(function(id){
        var list = (_kidsLesson[String(id)]||[]).slice(0,20);
        var l = _kidsLop[String(id)];
        return '<div class="mb-4">'+
          '<p class="mb-2 text-[15px] font-bold text-parish-blue">'+esc((l&&l.ten_lop)||'')+'</p>'+
          (list.length
            ? '<div class="overflow-x-auto"><table class="w-full text-left text-[15px]"><thead><tr class="border-b border-parish-border text-[13px] text-muted-foreground"><th class="py-2 pr-3">Ngày</th><th class="py-2 pr-3">Tiêu đề</th><th class="py-2">Nội dung</th></tr></thead><tbody>'+
              list.map(function(x){
                return '<tr class="border-b border-parish-border/60"><td class="py-2 pr-3 whitespace-nowrap">'+esc(vn(x.ngay_hoc))+'</td><td class="py-2 pr-3 font-medium">'+esc(x.tieu_de||'')+'</td><td class="py-2 text-muted-foreground">'+esc((x.noi_dung||'').slice(0,160))+'</td></tr>';
              }).join('')+'</tbody></table></div>'
            : pEmpty('Chưa có dữ liệu.'))+
        '</div>';
      }).join(''));

    /* KHỐI 4 — Lịch học của lớp con */
    var block4 = pBox('Lịch Học Của Lớp Con','calendar-days',
      lopIds.map(function(id){
        var list = _kidsSched[String(id)]||[];
        var l = _kidsLop[String(id)];
        return '<div class="mb-4">'+
          '<p class="mb-2 text-[15px] font-bold text-parish-blue">'+esc((l&&l.ten_lop)||'')+'</p>'+
          (list.length
            ? '<div class="overflow-x-auto"><table class="w-full text-left text-[15px]"><thead><tr class="border-b border-parish-border text-[13px] text-muted-foreground"><th class="py-2 pr-3">Thứ</th><th class="py-2 pr-3">Giờ</th><th class="py-2 pr-3">Địa điểm</th><th class="py-2">Ghi chú</th></tr></thead><tbody>'+
              list.map(function(x){
                var thu = DOWN[((Number(x.thu)||1)-1+7)%7] || ('Thứ '+x.thu);
                var gio = [x.gio_bat_dau||'', x.gio_ket_thuc||''].filter(Boolean).join(' - ');
                return '<tr class="border-b border-parish-border/60"><td class="py-2 pr-3 font-medium">'+esc(thu)+'</td><td class="py-2 pr-3">'+esc(gio)+'</td><td class="py-2 pr-3">'+esc(x.dia_diem||'')+'</td><td class="py-2 text-muted-foreground">'+esc(x.ghi_chu||'')+'</td></tr>';
              }).join('')+'</tbody></table></div>'
            : pEmpty('Chưa có dữ liệu.'))+
        '</div>';
      }).join(''));

    el.innerHTML = block1 + block2 + block3 + block4;
    kids.forEach(function(k){ if(!_kidsYM[String(k.id)]){ var d=new Date(); _kidsYM[String(k.id)] = { y:d.getFullYear(), m:d.getMonth() }; } paintKid(k); });
    ic();
  }
  function paintKid(k){
    var box = document.querySelector('[data-kid-body="'+String(k.id).replace(/"/g,'')+'"]'); if(!box) return;
    var list = _kidsAtt[String(k.id)] || [];
    var ym = _kidsYM[String(k.id)];
    var lop = (window.__glRows||[]).find(function(r){ return String(r.id)===String(k.lop_id); }) || null;
    var rg = yearRange(lop);
    if(rg){
      var cur = ymIndex(ym.y, ym.m);
      if(cur < ymIndex(rg.from.y,rg.from.m)) ym = _kidsYM[String(k.id)] = { y:rg.from.y, m:rg.from.m };
      if(cur > ymIndex(rg.to.y,rg.to.m)) ym = _kidsYM[String(k.id)] = { y:rg.to.y, m:rg.to.m };
    }
    box.innerHTML = statsHtml(list) + navHtml(lop, ym.y, ym.m, 'kid') + monthGrid(list, ym.y, ym.m);
    var p = box.querySelector('[data-kid-prev]'); if(p) p.onclick = function(){ shiftKid(k, -1); };
    var n = box.querySelector('[data-kid-next]'); if(n) n.onclick = function(){ shiftKid(k, 1); };
    ic();
  }
  function shiftKid(k, d){
    var ym = _kidsYM[String(k.id)]; var m = ym.m + d, y = ym.y;
    if(m<0){ m=11; y--; } if(m>11){ m=0; y++; }
    _kidsYM[String(k.id)] = { y:y, m:m };
    paintKid(k);
  }

  /* ================= REALTIME ================= */
  var _chanHV = null;
  function subscribe(lop){
    var s = sb(); if(!s) return;
    var id = lop ? String(lop.id) : '';
    if(_chanLop === id && _chan && _chanHV) return;
    if(_chan){ try{ s.removeChannel(_chan); }catch(_){ } _chan = null; }
    if(_chanHV){ try{ s.removeChannel(_chanHV); }catch(_){ } _chanHV = null; }
    _chanLop = id; if(!id) return;
    try{
      _chan = s.channel('gl_diem_danh_'+id)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_diem_danh', filter:'lop_id=eq.'+id }, function(){ refresh(); })
        .subscribe();
      _chanHV = s.channel('gl_dd_hoc_vien_'+id)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_hoc_vien', filter:'lop_id=eq.'+id }, function(){
          refresh();
          try{ if(typeof window.renderGL_glStudentCard==='function') window.renderGL_glStudentCard(window.__glLop||null); }catch(_){ }
        })
        .subscribe();
    }catch(e){ console.warn('[GL-DD] realtime', e); }
  }
  window.glAttendanceRefresh = function(){ try{ refresh(); }catch(_){ } };

  var _busy = false;
  async function refresh(){
    if(_busy) return; _busy = true;
    try{
      var lop = window.__glLop || null;
      if(!lop){
        var el = document.getElementById('glAttendanceArea');
        if(el) el.innerHTML = '<h3 class="mb-1 text-base font-bold text-parish-blue">Điểm Danh</h3><p class="text-[12px] text-muted-foreground">Chưa chọn lớp.</p>';
        return;
      }
      _students = await fetchStudents(lop);
      _att = await fetchAtt(lop);
      paintClass(lop);
      if(_openStudentId && !document.getElementById('studentAttendanceModal').classList.contains('hidden')) renderStudentModal();
    } finally { _busy = false; }
  }

  window.renderGL_glAttendanceArea = function(lop){
    if(canManage()){ subscribe(lop||null); refresh(); }
    else { if(_chan){ try{ sb().removeChannel(_chan); }catch(_){ } _chan=null; _chanLop=null; } paintParent(); }
  };
})();
