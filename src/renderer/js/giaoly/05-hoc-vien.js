(function(){
  'use strict';
  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function isGLV(){ try{ return !!(window.isGLV && window.isGLV()); }catch(_){ return false; } }
  function canEdit(){ return isBGL() || isGLV(); }
  function canSee(){ return canEdit(); }
  function vn(iso){ if(!iso) return ''; var p=String(iso).slice(0,10).split('-'); return p.length===3 ? (p[2]+'/'+p[1]+'/'+p[0]) : String(iso); }
  function ageOf(iso){ if(!iso) return null; var d=new Date(String(iso).slice(0,10)); if(isNaN(d)) return null;
    var t=new Date(), a=t.getFullYear()-d.getFullYear(); var m=t.getMonth()-d.getMonth();
    if(m<0 || (m===0 && t.getDate()<d.getDate())) a--; return (a>=0 && a<130) ? a : null; }
  function pick(o,keys){ for(var i=0;i<keys.length;i++){ var v=o&&o[keys[i]]; if(v!==undefined && v!==null && v!=='') return v; } return ''; }
  function dobOf(o){ return pick(o||{}, ['dob','birth_date','ngay_sinh','birthday']); }
  function zoneOf(o){ return pick(o||{}, ['zone','giao_khu','zone_name']); }
  function groupOf(o){ return pick(o||{}, ['group_unit','to','group_name','xom','nhom']); }
  function nameOf(o){ return pick(o||{}, ['full_name','ho_ten','name']); }
  function saintOf(o){ return pick(o||{}, ['saint_name','ten_thanh','holy_name']); }

  var INPUT = 'h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[15px] outline-none focus:border-parish-blue';
  var LABEL = 'mb-1 block text-[13px] font-medium';
  var BTN_MAIN = 'h-10 rounded-md bg-parish-blue px-4 text-[14px] font-semibold text-white hover:opacity-90';
  var BTN_SEC  = 'h-10 rounded-md border border-parish-border px-4 text-[14px] font-semibold hover:bg-muted';

  var _rows = [], _chan = null, _chanLop = null, _shellLop = null, _hh = [], _mem = [];

  /* ================= SHELL ================= */
  /* [5.5] bộ lọc bảng học viên (chỉ ẩn/hiện hàng, không đổi dữ liệu) */
  var _fq = '', _fz = '', _fg = '';
  function fold(x){ return String(x==null?'':x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase(); }

  function shell(lop){
    var el = document.getElementById('glStudentCard'); if(!el) return null;
    if(!canSee()){ el.classList.add('hidden'); el.innerHTML=''; _shellLop=null; return null; }
    el.classList.remove('hidden');
    if(_shellLop === String(lop && lop.id) && el.querySelector('#glStudentBody')) return el;
    _shellLop = String(lop && lop.id);
    _fq = ''; _fz = ''; _fg = '';
    el.innerHTML =
      '<div class="mb-3 flex flex-wrap items-center justify-between gap-2">'+
        '<h3 class="flex items-center gap-2 text-base font-bold text-parish-blue"><i data-lucide="users" class="h-5 w-5"></i>Học Viên</h3>'+
        '<div class="flex flex-wrap items-center gap-2">'+
          (canEdit()&&lop ? '<button type="button" id="glBtnAddStudent" class="bg-parish-blue hover:opacity-90 text-white text-[14px] font-semibold px-4 py-2 rounded-md"><span class="md:hidden">+</span><span class="hidden md:inline">+ Thêm Học Viên</span></button>' : '')+
          (canEdit()&&lop ? '<button type="button" id="glBtnCertBatch" disabled class="bg-parish-gold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[14px] font-semibold px-4 py-2 rounded-md"><span class="md:hidden">🏅</span><span class="hidden md:inline">🏅 Chứng Nhận Hàng Loạt</span></button>' : '')+
          (lop ? '<button type="button" id="glBtnPrintQr" class="bg-parish-purple hover:opacity-90 text-white text-[14px] font-semibold px-3 py-2 rounded-md inline-flex items-center gap-1.5" title="In Thẻ QR"><i data-lucide="qr-code" class="h-4 w-4"></i><span class="hidden md:inline">In Thẻ QR</span></button>' : '')+
          (lop ? '<button type="button" id="glBtnPrintStudents" class="bg-parish-blue hover:opacity-90 text-white text-[14px] font-semibold px-4 py-2 rounded-md"><span class="md:hidden">🖨️</span><span class="hidden md:inline">🖨️ In Danh Sách Lớp</span></button>' : '')+
        '</div>'+
      '</div>'+
      /* [5.5] Thanh lọc cố định (nằm ngoài vùng cuộn của bảng, dính đầu thẻ khi cuộn trang) */
      (lop ? '<div id="glStudentFilter" class="sf-filterbar" role="search" aria-label="Lọc học viên" hidden>'+
        '<div class="sf-field"><label class="sf-label" for="glStudentSearch">Tìm học viên</label><input id="glStudentSearch" type="search" class="sf-input" placeholder="Tìm theo tên, tên Thánh, hộ gia đình…" autocomplete="off"></div>'+
        '<div class="sf-field"><label class="sf-label" for="glStudentZone">Giáo Khu</label><select id="glStudentZone" class="sf-select"></select></div>'+
        '<div class="sf-field"><label class="sf-label" for="glStudentGroup">Tổ</label><select id="glStudentGroup" class="sf-select"></select></div>'+
        '<button type="button" id="glStudentFilterClear" class="sf-btn sf-btn--ghost" hidden>Xóa lọc</button>'+
      '</div>' : '')+
      '<div id="glStudentBody"><p class="text-[13px] text-muted-foreground">Đang tải học viên...</p></div>';
    var b1=document.getElementById('glBtnAddStudent'); if(b1) b1.onclick=openAdd;
    var b2=document.getElementById('glBtnPrintStudents'); if(b2) b2.onclick=printList;
    var b3=document.getElementById('glBtnCertBatch'); if(b3) b3.onclick=openCertBatch;
    /* [MỚI] In Thẻ QR — mọi học viên đã tải của lớp đang xem (_rows), tái dùng gxGlPrintQrCards
       dùng chung (xem khối script ngay sau gxLoadStudents). */
    var b4=document.getElementById('glBtnPrintQr'); if(b4) b4.onclick=function(){
      if(typeof window.gxGlPrintQrCards!=='function'){ T('Chưa nạp được module in thẻ QR.','error'); return; }
      window.gxGlPrintQrCards(_rows, lop ? (lop.ten_lop||'') : '');
    };
    bindFilter();
    ic();
    return el;
  }

  /* [5.5] bảng dùng thành phần sf-table: đầu bảng cố định khi cuộn, hàng xen màu, bấm hàng mở hồ sơ */
  function uniq(fn){
    var m = {}; _rows.forEach(function(r){ var v = String(fn(r)||'').trim(); if(v) m[v] = 1; });
    return Object.keys(m).sort(function(a,b){ return a.localeCompare(b, 'vi', {numeric:true}); });
  }
  function fillSelect(id, allLabel, vals, cur){
    var sel = document.getElementById(id); if(!sel) return cur;
    if(cur && vals.indexOf(cur) < 0) cur = '';
    sel.innerHTML = '<option value="">'+esc(allLabel)+'</option>'+vals.map(function(v){
      return '<option value="'+esc(v)+'" data-no-i18n'+(v===cur?' selected':'')+'>'+esc(v)+'</option>';
    }).join('');
    sel.value = cur; return cur;
  }
  function filtered(){
    var q = fold(_fq).trim();
    return _rows.map(function(r,i){ return { r:r, i:i }; }).filter(function(x){
      var r = x.r;
      if(_fz && String(zoneOf(r)||'').trim() !== _fz) return false;
      if(_fg && String(groupOf(r)||'').trim() !== _fg) return false;
      if(!q) return true;
      return fold([saintOf(r), nameOf(r), r.household_code, zoneOf(r), groupOf(r)].join(' ')).indexOf(q) >= 0;
    });
  }
  function bindFilter(){
    var q = document.getElementById('glStudentSearch'), z = document.getElementById('glStudentZone'), g = document.getElementById('glStudentGroup'), c = document.getElementById('glStudentFilterClear');
    if(q) q.oninput = function(){ _fq = q.value; paint(null, true); };
    if(z) z.onchange = function(){ _fz = z.value; paint(null, true); };
    if(g) g.onchange = function(){ _fg = g.value; paint(null, true); };
    if(c) c.onclick = function(){ _fq = ''; _fz = ''; _fg = ''; if(q) q.value = ''; paint(null, true); if(q) q.focus(); };
  }

  function paint(err, keepPicks){
    var body = document.getElementById('glStudentBody'); if(!body) return;
    var bar = document.getElementById('glStudentFilter');
    if(err){ if(bar) bar.hidden = true; body.innerHTML = '<p class="text-[13px] text-parish-danger">Lỗi tải học viên: '+esc(err.message||err)+'</p>'; return; }
    if(!_rows.length){ if(bar) bar.hidden = true; body.innerHTML = '<p class="text-[13px] text-muted-foreground">Chưa có học viên trong lớp này.</p>'; return; }
    var keep = keepPicks ? pickedIds() : [];
    if(bar){
      bar.hidden = false;
      _fz = fillSelect('glStudentZone', 'Tất cả giáo khu', uniq(zoneOf), _fz);
      _fg = fillSelect('glStudentGroup', 'Tất cả tổ', uniq(groupOf), _fg);
      var clr = document.getElementById('glStudentFilterClear'); if(clr) clr.hidden = !(_fq || _fz || _fg);
    }
    var admin = canEdit(), view = filtered();
    var rowsHtml = view.map(function(x){
      var r = x.r, i = x.i;
      return '<tr data-gl-row="'+esc(r.id)+'"'+(admin?' tabindex="0"':'')+'>'+
        (admin?'<td><input type="checkbox" data-gl-pick="'+esc(r.id)+'"></td>':'')+
        '<td>'+(i+1)+'</td>'+
        '<td class="font-semibold">'+esc(saintOf(r))+'</td>'+
        '<td class="font-bold" style="min-width:11rem">'+'<span data-no-i18n>'+esc(nameOf(r))+'</span>'+(r.is_manual?' <span class="text-[12px] font-normal text-muted-foreground">(ngoài xứ)</span>':'')+'</td>'+
        '<td class="whitespace-nowrap">'+esc(vn(dobOf(r)))+'</td>'+
        '<td class="whitespace-nowrap">'+esc(zoneOf(r))+'</td>'+
        '<td class="whitespace-nowrap">'+esc(groupOf(r))+'</td>'+
        '<td class="whitespace-nowrap">'+esc(r.household_code||'')+'</td>'+
        (admin?('<td class="sf-actions"><div class="flex items-center gap-1">'+
          '<button type="button" data-gl-edit="'+esc(r.id)+'" title="Sửa" class="text-parish-gold hover:bg-parish-gold/10 p-1.5 rounded-md"><i data-lucide="pen" class="h-4 w-4 pointer-events-none"></i></button>'+
          '<button type="button" data-gl-del="'+esc(r.id)+'" title="Xoá" class="text-parish-danger hover:bg-parish-danger/10 p-1.5 rounded-md"><i data-lucide="trash-2" class="h-4 w-4 pointer-events-none"></i></button>'+
          '<button type="button" data-gl-cert="'+esc(r.id)+'" title="Chứng Nhận" class="text-parish-blue hover:bg-parish-blue/10 p-1.5 rounded-md"><i data-lucide="award" class="h-4 w-4 pointer-events-none"></i></button>'+
        '</div></td>'):'')+
      '</tr>';
    }).join('');
    body.innerHTML =
      '<div class="sf-table-wrap" style="--sf-table-h:min(60vh,640px)"><table class="sf-table sf-table--striped sf-table--sticky'+(admin?' sf-table--clickable':'')+'">'+
      '<thead><tr>'+
        (admin?'<th><input type="checkbox" id="glPickAll"></th>':'')+
        '<th>STT</th><th>Tên Thánh</th><th>Họ và Tên</th><th>Ngày Sinh</th><th>Giáo Khu</th><th>Tổ</th><th>Hộ Gia Đình</th>'+
        (admin?'<th>Thao Tác</th>':'')+
      '</tr></thead><tbody>'+rowsHtml+'</tbody></table></div>'+
      (view.length ? '' : '<p class="mt-3 text-[13px] text-muted-foreground">Không có học viên khớp bộ lọc.</p>')+
      '<p class="mt-2 text-[12px] text-muted-foreground">'+(view.length===_rows.length ? 'Tổng: '+_rows.length+' học viên.' : 'Hiển thị: '+view.length+'/'+_rows.length+' học viên.')+'</p>';
    if(keep.length) keep.forEach(function(id){ var cb = body.querySelector('[data-gl-pick="'+String(id).replace(/"/g,'\\"')+'"]'); if(cb) cb.checked = true; });
    ic();
    updateCertBatchBtn();
  }

  /* [BƯỚC 13] Chứng nhận — 1 em (data-gl-cert) hoặc hàng loạt (checkbox + nút riêng ở shell()).
     Chỉ gọi sang module gxCert dùng chung (window.gxCertOpenStudent) — không tự vẽ popup ở đây. */
  function pickedIds(){
    var out = [];
    document.querySelectorAll('#glStudentBody [data-gl-pick]:checked').forEach(function(x){ out.push(x.getAttribute('data-gl-pick')); });
    return out;
  }
  function updateCertBatchBtn(){
    var b = document.getElementById('glBtnCertBatch'); if(!b) return;
    var n = pickedIds().length;
    b.disabled = n===0;
    var full = n>0 ? ('🏅 Chứng Nhận Hàng Loạt ('+n+')') : '🏅 Chứng Nhận Hàng Loạt';
    var mob = n>0 ? ('🏅 ('+n+')') : '🏅';
    b.innerHTML = '<span class="md:hidden">'+mob+'</span><span class="hidden md:inline">'+full+'</span>';
  }
  function openCertBatch(){
    var ids = pickedIds();
    if(!ids.length){ T('Chưa chọn học viên nào.','warning'); return; }
    if(typeof window.gxCertOpenStudent === 'function') window.gxCertOpenStudent(ids);
    else T('Chưa nạp được module Giấy Chứng Nhận.','error');
  }

  /* [5.5] mở hồ sơ của hàng: dùng nút "Hồ sơ" (data-hoso) do hocvien-hoso.js gắn; không có thì mở form sửa nhanh */
  function openRow(row){
    if(!canEdit()) return;
    var b = row.querySelector('[data-hoso]');
    if(b) b.click(); else openEdit(row.getAttribute('data-gl-row'));
  }
  document.addEventListener('keydown', function(e){
    if((e.key==='Enter' || e.key===' ') && e.target && e.target.matches && e.target.matches('#glStudentBody tr[data-gl-row]')){ e.preventDefault(); openRow(e.target); }
  });
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-gl-edit],[data-gl-del],[data-gl-cert]') : null;
    if(t){
      var idE = t.getAttribute('data-gl-edit'), idD = t.getAttribute('data-gl-del'), idC = t.getAttribute('data-gl-cert');
      if(idE) openEdit(idE);
      else if(idD) removeStudent(idD);
      else if(idC){ if(typeof window.gxCertOpenStudent==='function') window.gxCertOpenStudent(idC); else T('Chưa nạp được module Giấy Chứng Nhận.','error'); }
      return;
    }
    /* [5.5] bấm vào hàng (không phải ô tick/nút) → mở hồ sơ đầy đủ; không làm gì nếu đang bôi chọn chữ */
    var row = e.target && e.target.closest ? e.target.closest('#glStudentBody tr[data-gl-row]') : null;
    if(row && !e.target.closest('button,a,input,select,textarea,label')){
      var sel = document.getSelection ? String(document.getSelection()) : '';
      if(!sel) openRow(row);
      return;
    }
    if(e.target && e.target.id==='glPickAll'){
      var on = e.target.checked;
      document.querySelectorAll('#glStudentBody [data-gl-pick]').forEach(function(x){ x.checked = on; });
      updateCertBatchBtn();
    }
  });
  document.addEventListener('change', function(e){
    if(e.target && e.target.matches && e.target.matches('#glStudentBody [data-gl-pick]')) updateCertBatchBtn();
  });

  async function loadStudents(){
    var lop = window.__glLop || null;
    if(!shell(lop)) return;
    if(!lop){ var b=document.getElementById('glStudentBody'); if(b) b.innerHTML='<p class="text-[13px] text-muted-foreground">Chưa chọn lớp.</p>'; return; }
    var s = sb(); if(!s){ paint(new Error('Chưa cấu hình kết nối dữ liệu.')); return; }
    /* [V39.35] dùng chung gxLoadStudents(lop_id) với Điểm danh & Bảng điểm */
    try{ _rows = await window.gxLoadStudents(lop.id); }
    catch(ex){ paint(ex); return; }
    paint(null);
    try{ if(typeof window.glAttendanceRefresh==='function') window.glAttendanceRefresh(); }catch(_){ }
    try{ window.gxNotifyStudentsChanged(lop.id); }catch(_){ }
  }

  function subscribe(lop){
    var s = sb(); if(!s) return;
    var id = lop ? String(lop.id) : '';
    if(_chanLop === id && _chan) return;
    if(_chan){ try{ s.removeChannel(_chan); }catch(_){ } _chan=null; }
    _chanLop = id; if(!id) return;
    try{
      _chan = s.channel('gl_hoc_vien_'+id)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_hoc_vien', filter:'lop_id=eq.'+id }, function(){ loadStudents(); })
        .subscribe();
    }catch(e){ console.warn('[GL-HV] realtime', e); }
  }

  /* ================= MODAL THÊM HỌC VIÊN ================= */
  function ensureAddModal(){
    if(document.getElementById('addStudentModal')) return;
    var d = document.createElement('div');
    d.innerHTML = (
      '<div id="addStudentModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="glStudentCloseModal(\'addStudentModal\', event)">'+
      '<form id="addStudentForm" class="my-8 w-full max-w-lg overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
        '<div class="flex items-center justify-between bg-parish-blue px-5 py-4">'+
          '<h3 class="pr-4 text-[17px] font-bold text-white">Thêm Học Viên Vào Lớp</h3>'+
          '<button type="button" onclick="glStudentCloseModal(\'addStudentModal\')" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div class="space-y-4 p-5">'+
          '<label class="flex items-center gap-2 text-[13px] font-medium"><input id="asManual" type="checkbox" class="h-4 w-4 accent-[#1e3a8a]"> Nhập Thủ Công (dự tòng / ngoài xứ)</label>'+
          '<div id="asAuto" class="space-y-4">'+
            '<label class="block"><span class="'+LABEL+'">Giáo Khu</span><select id="asZone" class="'+INPUT+'"></select></label>'+
            '<label class="block"><span class="'+LABEL+'">Tổ / Xóm Đạo</span><select id="asGroup" class="'+INPUT+'"><option value="">-- Chọn Giáo Khu trước --</option></select></label>'+
            '<label class="block"><span class="'+LABEL+'">Hộ Gia Đình</span><select id="asHouse" class="'+INPUT+'"><option value="">-- Chọn Tổ trước --</option></select></label>'+
            '<div><span class="'+LABEL+'">Thành viên trong hộ</span><div id="asMembers" class="max-h-56 space-y-1 overflow-y-auto rounded-md border border-parish-border p-3 text-[13px]"><p class="text-[12px] text-muted-foreground">Chọn hộ gia đình để hiện danh sách.</p></div></div>'+
          '</div>'+
          '<div id="asManualForm" class="hidden space-y-4">'+
            '<label class="block"><span class="'+LABEL+'">Tên Thánh</span><input id="asMSaint" class="gx-uc '+INPUT+'" placeholder="Maria"></label>'+
            '<label class="block"><span class="'+LABEL+'">Họ và Tên <span class="text-parish-danger">*</span></span><input id="asMName" class="gx-uc '+INPUT+'" placeholder="Nguyễn Văn A"></label>'+
            '<label class="block"><span class="'+LABEL+'">Ngày Sinh</span><input id="asMDob" type="date" class="'+INPUT+'"></label>'+
            '<label class="block"><span class="'+LABEL+'">Ghi chú</span><input id="asMNote" class="'+INPUT+'" placeholder="Dự tòng / ngoài xứ"></label>'+
          '</div>'+
          '<p id="asError" class="hidden text-[12px] font-medium text-parish-danger"></p>'+
        '</div>'+
        '<div class="flex gap-3 border-t border-parish-border p-5">'+
          '<button type="button" onclick="glStudentCloseModal(\'addStudentModal\')" class="'+BTN_SEC+' flex-1">Hủy</button>'+
          '<button type="submit" id="asSubmit" class="'+BTN_MAIN+' flex-1">Thêm vào lớp</button>'+
        '</div>'+
      '</form></div>').trim();
    document.body.appendChild(d.firstElementChild);
    document.getElementById('addStudentForm').onsubmit = submitAdd;
    document.getElementById('asManual').onchange = function(){
      var on = this.checked;
      document.getElementById('asAuto').classList.toggle('hidden', on);
      document.getElementById('asManualForm').classList.toggle('hidden', !on);
    };
    document.getElementById('asZone').onchange = fillGroups;
    document.getElementById('asGroup').onchange = fillHouses;
    document.getElementById('asHouse').onchange = fillMembers;
  }
  /* [VÁ #16 — A6, sửa lại] Cùng lỗi logic ngược (cho phép đóng khi bấm ĐÚNG nền) như glCloseModal. */
  window.glStudentCloseModal = function(id, ev){
    if(ev) return;
    var e = document.getElementById(id); if(e){ e.classList.add('hidden'); e.classList.remove('flex'); }
  };

  function units(){ try{ return (window.getPastoralUnits ? window.getPastoralUnits() : window.__units) || {parents:[],children:[]}; }catch(_){ return {parents:[],children:[]}; } }

  function openAdd(){
    if(!canEdit()){ T('Bạn không có quyền thêm học viên.','warning'); return; }
    if(!window.__glLop){ T('Chưa chọn lớp.','warning'); return; }
    ensureAddModal();
    var u = units();
    var z = document.getElementById('asZone');
    z.innerHTML = '<option value="">-- Chọn Giáo Khu --</option>' + (u.parents||[]).map(function(p){ return '<option value="'+esc(p)+'">'+esc(p)+'</option>'; }).join('');
    document.getElementById('asGroup').innerHTML = '<option value="">-- Chọn Giáo Khu trước --</option>';
    document.getElementById('asHouse').innerHTML = '<option value="">-- Chọn Tổ trước --</option>';
    document.getElementById('asMembers').innerHTML = '<p class="text-[12px] text-muted-foreground">Chọn hộ gia đình để hiện danh sách.</p>';
    document.getElementById('asManual').checked = false;
    document.getElementById('asAuto').classList.remove('hidden');
    document.getElementById('asManualForm').classList.add('hidden');
    ['asMSaint','asMName','asMDob','asMNote'].forEach(function(id){ var e=document.getElementById(id); if(e) e.value=''; });
    document.getElementById('asError').classList.add('hidden');
    var m = document.getElementById('addStudentModal'); m.classList.remove('hidden'); m.classList.add('flex');
    ic();
  }

  function fillGroups(){
    var u = units();
    var zone = document.getElementById('asZone').value || '';
    var g = document.getElementById('asGroup');
    var list = (u.children||[]).filter(function(c){
      if(typeof c === 'string') return true;
      return !zone || String(c.parent||'') === zone;
    }).map(function(c){ return typeof c === 'string' ? c : (c.name||c.label||''); }).filter(Boolean);
    /* [VÁ #15] Giáo khu không có "Tổ" nào trong cấu hình (pastoral_units) → trước đây dropdown Tổ
       chỉ còn placeholder rỗng, không ai chọn được nên fillHouses() (chỉ gắn vào asGroup.onchange)
       không bao giờ chạy, người dùng bị kẹt mãi ở "-- Chọn Tổ trước --" dù fillHouses() bản thân
       đã xử lý đúng trường hợp !grp (dòng ~9838). Khi list rỗng, gọi thẳng fillHouses() để hiện
       ngay danh sách hộ của cả khu (không lọc theo tổ) thay vì bắt buộc phải chọn Tổ trước. */
    if(!list.length){
      g.innerHTML = '<option value="">(Giáo khu này không chia Tổ)</option>';
      fillHouses();
      return;
    }
    g.innerHTML = '<option value="">-- Chọn Tổ --</option>' + list.map(function(c){ return '<option value="'+esc(c)+'">'+esc(c)+'</option>'; }).join('');
    document.getElementById('asHouse').innerHTML = '<option value="">-- Chọn Tổ trước --</option>';
    document.getElementById('asMembers').innerHTML = '<p class="text-[12px] text-muted-foreground">Chọn hộ gia đình để hiện danh sách.</p>';
  }

  async function fillHouses(){
    var zone = document.getElementById('asZone').value || '';
    var grp  = document.getElementById('asGroup').value || '';
    var h = document.getElementById('asHouse');
    h.innerHTML = '<option value="">Đang tải...</option>';
    var s = sb(); if(!s){ h.innerHTML='<option value="">(Chưa kết nối CSDL)</option>'; return; }
    var q = s.from('households').select('*').order('household_code',{ascending:true});
    if(zone) q = q.eq('zone', zone);
    var r = await q;
    if(r.error){ h.innerHTML='<option value="">(Lỗi tải hộ)</option>'; T('Không tải được danh sách hộ: '+r.error.message,'error'); return; }
    _hh = (r.data||[]).filter(function(x){ return !grp || String(groupOf(x)||'') === grp || !groupOf(x); });
    h.innerHTML = '<option value="">-- Chọn Hộ Gia Đình --</option>' + _hh.map(function(x){
      return '<option value="'+esc(x.id)+'">'+esc(x.household_code||'')+' — '+esc(x.head_name||'')+'</option>';
    }).join('');
    if(!_hh.length) h.innerHTML = '<option value="">(Không có hộ nào)</option>';
    document.getElementById('asMembers').innerHTML = '<p class="text-[12px] text-muted-foreground">Chọn hộ gia đình để hiện danh sách.</p>';
  }

  async function fillMembers(){
    var box = document.getElementById('asMembers');
    var hoId = document.getElementById('asHouse').value || '';
    if(!hoId){ box.innerHTML = '<p class="text-[12px] text-muted-foreground">Chọn hộ gia đình để hiện danh sách.</p>'; return; }
    var ho = _hh.find(function(x){ return String(x.id)===String(hoId); }) || {};
    box.innerHTML = '<p class="text-[12px] text-muted-foreground">Đang tải thành viên...</p>';
    var s = sb(); if(!s){ box.innerHTML='<p class="text-[12px] text-parish-danger">Chưa kết nối CSDL.</p>'; return; }
    var r = await s.from('household_members').select('*').eq('household_id', hoId).eq('status','active');
    if(r.error || !(r.data||[]).length){
      var r2 = await s.from('household_members').select('*').eq('household_code', ho.household_code||'');
      if(r2.error){ box.innerHTML='<p class="text-[12px] text-parish-danger">Lỗi tải thành viên: '+esc(r2.error.message)+'</p>'; return; }
      _mem = (r2.data||[]).filter(function(m){ return (m.status||'active')==='active'; });
    } else { _mem = r.data||[]; }
    if(!_mem.length){ box.innerHTML = '<p class="text-[12px] text-muted-foreground">Hộ này chưa có thành viên.</p>'; return; }
    var existing = {}; _rows.forEach(function(r){ if(r.member_id) existing[String(r.member_id)] = true; });
    box.innerHTML = _mem.map(function(m){
      var has = !!existing[String(m.id)];
      var age = ageOf(dobOf(m));
      return '<label class="flex items-center gap-2 py-1">'+
        '<input type="checkbox" class="h-4 w-4 accent-[#1e3a8a]" data-as-mem="'+esc(m.id)+'"'+(has?' disabled':'')+'>'+
        '<span class="'+(has?'text-muted-foreground':'')+'">'+'<span data-no-i18n>'+esc(((saintOf(m)?saintOf(m)+' ':'')+nameOf(m)).trim())+'</span>'+
        (age!==null?' <span class="text-[12px] text-muted-foreground">('+age+' tuổi)</span>':'')+
        (has?' <span class="text-[12px] text-muted-foreground">(đã có)</span>':'')+'</span></label>';
    }).join('');
  }

  function studentPayload(base){
    return Object.assign({
      ten_thanh: base.saint_name || null,
      ho_ten: base.full_name || null,
      ngay_sinh: base.dob || null,
      giao_khu: base.zone || null,
      to: base.group_unit || null
    }, base);
  }

  async function insertRows(rows){
    var s = sb();
    var payload = rows.map(studentPayload);
    var r = await s.from('giao_ly_hoc_vien').insert(payload).select();
    for(var g=0; g<8 && r.error; g++){
      var m = /Could not find the '([^']+)' column/i.exec(r.error.message||'');
      if(!m || m[1]==='lop_id') break;
      payload = payload.map(function(p){ var c=Object.assign({},p); delete c[m[1]]; return c; });
      r = await s.from('giao_ly_hoc_vien').insert(payload).select();
    }
    return r;
  }

  async function submitAdd(ev){
    ev.preventDefault();
    var errEl = document.getElementById('asError');
    errEl.classList.add('hidden');
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return false; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return false; }
    var btn = document.getElementById('asSubmit'); btn.disabled = true;
    try{
      var manual = document.getElementById('asManual').checked;
      var rows = [], skipped = 0;
      if(manual){
        var nm = (document.getElementById('asMName').value||'').trim();
        if(!nm){ errEl.textContent='Vui lòng nhập Họ và Tên.'; errEl.classList.remove('hidden'); return false; }
        rows.push({
          lop_id: lop.id, member_id: null, household_id: null, household_code: null,
          saint_name: (document.getElementById('asMSaint').value||'').trim() || null,
          full_name: nm,
          dob: document.getElementById('asMDob').value || null,
          zone: null, group_unit: null, is_manual: true,
          ghi_chu: (document.getElementById('asMNote').value||'').trim() || null
        });
      } else {
        var hoId = document.getElementById('asHouse').value || '';
        var ho = _hh.find(function(x){ return String(x.id)===String(hoId); }) || {};
        var checks = Array.prototype.slice.call(document.querySelectorAll('#asMembers input[data-as-mem]'));
        var existing = {}; _rows.forEach(function(r){ if(r.member_id) existing[String(r.member_id)] = true; });
        checks.forEach(function(c){
          var id = c.getAttribute('data-as-mem');
          if(existing[String(id)]){ if(c.checked) skipped++; return; }
          if(!c.checked) return;
          var m = _mem.find(function(x){ return String(x.id)===String(id); }); if(!m) return;
          rows.push({
            lop_id: lop.id, member_id: m.id,
            household_id: ho.id || m.household_id || null,
            household_code: ho.household_code || m.household_code || null,
            saint_name: saintOf(m) || null,
            full_name: nameOf(m) || '',
            dob: dobOf(m) || null,
            zone: zoneOf(ho) || zoneOf(m) || null,
            group_unit: groupOf(ho) || groupOf(m) || null,
            is_manual: false, ghi_chu: null
          });
        });
        if(!rows.length && !skipped){ errEl.textContent='Vui lòng chọn ít nhất một thành viên.'; errEl.classList.remove('hidden'); return false; }
      }

      var added = 0;
      if(rows.length){
        var r = await insertRows(rows);
        if(r.error && /duplicate key|23505/i.test(r.error.message||'')){
          for(var i=0;i<rows.length;i++){
            var one = await insertRows([rows[i]]);
            if(one.error){ if(/duplicate key|23505/i.test(one.error.message||'')) skipped++; else { errEl.textContent='Lỗi: '+one.error.message; errEl.classList.remove('hidden'); T('Không thêm được học viên: '+one.error.message,'error'); return false; } }
            else added += (one.data||[]).length || 1;
          }
        } else if(r.error){
          errEl.textContent = 'Không thêm được học viên: '+r.error.message;
          errEl.classList.remove('hidden'); T('Không thêm được học viên: '+r.error.message,'error'); return false;
        } else { added = (r.data||[]).length || rows.length; }
      }
      window.glStudentCloseModal('addStudentModal');
      T('Đã thêm '+added+' người, bỏ qua '+skipped+' người đã có.','success');
      await loadStudents();
    } finally { btn.disabled = false; }
    return false;
  }

  /* ================= SỬA HỌC VIÊN ================= */
  function ensureEditModal(){
    if(document.getElementById('editStudentModal')) return;
    var d = document.createElement('div');
    d.innerHTML = (
      '<div id="editStudentModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="glStudentCloseModal(\'editStudentModal\', event)">'+
      '<form id="editStudentForm" class="my-8 w-full max-w-md overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
        '<div class="flex items-center justify-between bg-parish-gold px-5 py-4">'+
          '<h3 class="pr-4 text-[17px] font-bold text-white">Sửa Thông Tin Học Viên</h3>'+
          '<button type="button" onclick="glStudentCloseModal(\'editStudentModal\')" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div class="space-y-4 p-5">'+
          '<label class="block"><span class="'+LABEL+'">Tên Thánh</span><input id="esSaint" class="'+INPUT+'"></label>'+
          '<label class="block"><span class="'+LABEL+'">Họ và Tên <span class="text-parish-danger">*</span></span><input id="esName" class="'+INPUT+'"></label>'+
          '<label class="block"><span class="'+LABEL+'">Ngày Sinh</span><input id="esDob" type="date" class="'+INPUT+'"></label>'+
          '<div class="grid grid-cols-2 gap-4">'+
            '<label class="block"><span class="'+LABEL+'">Giáo Khu</span><input id="esZone" class="'+INPUT+'"></label>'+
            '<label class="block"><span class="'+LABEL+'">Tổ</span><input id="esGroup" class="'+INPUT+'"></label>'+
          '</div>'+
          '<label class="block"><span class="'+LABEL+'">Ghi chú</span><input id="esNote" class="'+INPUT+'"></label>'+
          /* [VÁ #15] Học viên thêm tay (dự tòng/ngoài xứ/gõ trực tiếp, không qua "Thêm Học Viên
             Từ Sổ Hộ") trước đây không có cách nào liên kết lại với đúng thành viên trong
             Sổ Hộ khi họ đăng ký/được nhập hộ sau này — cột member_id/household_id đã có
             sẵn trong bảng giao_ly_hoc_vien (dùng cho certificate_logs nguồn 'catechism_class')
             nhưng chưa từng được điền ở luồng sửa tay. Thêm picker Hộ→Thành viên tái dùng dữ liệu
             window._allHouseholds đã tải sẵn (không gọi thêm CSDL), ghi lại đủ 3 cột. */
          '<div class="rounded-md border border-parish-border p-3">'+
            '<p class="mb-2 text-[13px] font-semibold">🔗 Liên Kết Với Sổ Hộ <span class="font-normal text-muted-foreground">(để đồng bộ bí tích, không bắt buộc)</span></p>'+
            '<label class="block"><span class="'+LABEL+'">Hộ gia đình</span><select id="esLinkHouse" class="'+INPUT+'"><option value="">-- Không liên kết --</option></select></label>'+
            '<label class="mt-2 block"><span class="'+LABEL+'">Thành viên</span><select id="esLinkMember" class="'+INPUT+'"><option value="">-- Chọn hộ trước --</option></select></label>'+
          '</div>'+
          '<p id="esError" class="hidden text-[12px] font-medium text-parish-danger"></p>'+
        '</div>'+
        '<div class="flex gap-3 border-t border-parish-border p-5">'+
          '<button type="button" onclick="glStudentCloseModal(\'editStudentModal\')" class="'+BTN_SEC+' flex-1">Hủy</button>'+
          '<button type="submit" id="esSubmit" class="'+BTN_MAIN+' flex-1">Lưu thay đổi</button>'+
        '</div>'+
      '</form></div>').trim();
    document.body.appendChild(d.firstElementChild);
    document.getElementById('editStudentForm').onsubmit = submitEdit;
    document.getElementById('esLinkHouse').addEventListener('change', function(){ fillLinkMembers(''); });
  }

  /* [VÁ #15] Nạp danh sách hộ vào #esLinkHouse (từ window._allHouseholds đã tải sẵn cho Sổ Gia
     Đình — nếu chưa có thì để trống, không tự gọi thêm CSDL để tránh phình phạm vi module này). */
  function fillLinkHouses(selectedHouseId){
    var sel = document.getElementById('esLinkHouse'); if(!sel) return;
    var list = window._allHouseholds || [];
    sel.innerHTML = '<option value="">-- Không liên kết --</option>' + list.map(function(h){
      return '<option value="'+esc(h.id)+'">'+esc(h.household_code||'')+' — '+esc(h.head_name||'(chưa có tên)')+'</option>';
    }).join('');
    sel.value = selectedHouseId || '';
  }
  function fillLinkMembers(selectedMemberId){
    var houseSel = document.getElementById('esLinkHouse');
    var memSel = document.getElementById('esLinkMember'); if(!memSel) return;
    var hid = houseSel ? houseSel.value : '';
    if(!hid){ memSel.innerHTML = '<option value="">-- Chọn hộ trước --</option>'; return; }
    var h = (window._allHouseholds||[]).find(function(x){ return String(x.id)===String(hid); });
    var members = (h && Array.isArray(h.household_members)) ? h.household_members : [];
    if(!members.length){ memSel.innerHTML = '<option value="">(Hộ này chưa có thành viên)</option>'; return; }
    memSel.innerHTML = '<option value="">-- Chọn thành viên --</option>' + members.map(function(m){
      return '<option value="'+esc(m.id)+'">'+esc(m.full_name||'')+(m.is_head?' (Chủ hộ)':(m.relationship?' ('+esc(m.relationship)+')':''))+'</option>';
    }).join('');
    memSel.value = selectedMemberId || '';
  }

  var _editId = null;
  function openEdit(id){
    if(!canEdit()){ T('Bạn không có quyền sửa học viên.','warning'); return; }
    var r = _rows.find(function(x){ return String(x.id)===String(id); }); if(!r){ T('Không tìm thấy học viên.','warning'); return; }
    ensureEditModal(); _editId = id;
    document.getElementById('esSaint').value = saintOf(r)||'';
    document.getElementById('esName').value  = nameOf(r)||'';
    document.getElementById('esDob').value   = String(dobOf(r)||'').slice(0,10);
    document.getElementById('esZone').value  = zoneOf(r)||'';
    document.getElementById('esGroup').value = groupOf(r)||'';
    document.getElementById('esNote').value  = r.ghi_chu||r.note||'';
    fillLinkHouses(r.household_id||'');
    fillLinkMembers(r.member_id||'');
    document.getElementById('esError').classList.add('hidden');
    var m = document.getElementById('editStudentModal'); m.classList.remove('hidden'); m.classList.add('flex');
    ic();
  }

  async function submitEdit(ev){
    ev.preventDefault();
    var errEl = document.getElementById('esError');
    var nm = (document.getElementById('esName').value||'').trim();
    if(!nm){ errEl.textContent='Vui lòng nhập Họ và Tên.'; errEl.classList.remove('hidden'); return false; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return false; }
    var btn = document.getElementById('esSubmit'); btn.disabled = true;
    /* [VÁ #15] Ghi lại liên kết Sổ Hộ (nếu có chọn) — member_id/household_id đã có sẵn
       trong schema (chỉ chưa từng được điền qua luồng sửa tay), household_code tiện tra cứu. */
    var linkHouseId = document.getElementById('esLinkHouse').value || null;
    var linkMemberId = document.getElementById('esLinkMember').value || null;
    var linkHouse = linkHouseId ? (window._allHouseholds||[]).find(function(x){ return String(x.id)===String(linkHouseId); }) : null;
    var payload = studentPayload({
      saint_name: (document.getElementById('esSaint').value||'').trim() || null,
      full_name: nm,
      dob: document.getElementById('esDob').value || null,
      zone: (document.getElementById('esZone').value||'').trim() || null,
      group_unit: (document.getElementById('esGroup').value||'').trim() || null,
      ghi_chu: (document.getElementById('esNote').value||'').trim() || null,
      household_id: linkHouseId,
      member_id: linkMemberId,
      household_code: linkHouse ? (linkHouse.household_code||null) : null
    });
    var r = await s.from('giao_ly_hoc_vien').update(payload).eq('id', _editId).select();
    for(var g=0; g<8 && r.error; g++){
      var m = /Could not find the '([^']+)' column/i.exec(r.error.message||'');
      if(!m) break;
      delete payload[m[1]];
      r = await s.from('giao_ly_hoc_vien').update(payload).eq('id', _editId).select();
    }
    btn.disabled = false;
    if(r.error){ errEl.textContent='Không lưu được: '+r.error.message; errEl.classList.remove('hidden'); T('Không lưu được: '+r.error.message,'error'); return false; }
    window.glStudentCloseModal('editStudentModal');
    T('Đã cập nhật học viên.','success');
    await loadStudents();
    return false;
  }

  async function removeStudent(id){
    if(!canEdit()){ T('Bạn không có quyền xoá học viên.','warning'); return; }
    var r = _rows.find(function(x){ return String(x.id)===String(id); }); if(!r) return;
    var ten = ((saintOf(r)?saintOf(r)+' ':'')+nameOf(r)).trim();
    if(!window.confirm('Xoá '+ten+' khỏi lớp? Toàn bộ điểm danh và điểm sẽ mất.')) return;
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    var d = await s.from('giao_ly_hoc_vien').delete().eq('id', id);
    if(d.error){ T('Xoá thất bại: '+d.error.message,'error'); return; }
    T('Đã xoá '+ten+' khỏi lớp.','success');
    await loadStudents();
  }

  /* ================= IN DANH SÁCH A4 ================= */
  function parishName(){
    var el=document.getElementById('cfgParishName');
    var v=(el&&el.value)||localStorage.getItem('__parishName')||'GIÁO XỨ DŨNG LẠC';
    return String(v).toUpperCase();
  }
  function printList(){
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return; }
    var nam = lop.nien_khoa || lop.nam_hoc || '';
    var html =
      '<p class="gx-h1">'+esc(parishName())+'</p>'+
      '<p class="gx-h2">DANH SÁCH LỚP GIÁO LÝ</p>'+
      '<p class="gx-sub">Lớp: '+esc(lop.ten_lop||'')+(nam?(' — Năm học '+esc(nam)):'')+'</p>'+
      '<table><thead><tr>'+
        '<th style="width:8%">STT</th><th style="width:16%">Tên Thánh</th><th style="width:26%">Họ và Tên</th>'+
        '<th style="width:14%">Ngày Sinh</th><th style="width:14%">Giáo Khu</th><th style="width:10%">Tổ</th><th style="width:12%">Ký Tên</th>'+
      '</tr></thead><tbody>'+
      (_rows.length ? _rows.map(function(r,i){
        return '<tr><td class="ctr">'+(i+1)+'</td><td>'+esc(saintOf(r))+'</td><td>'+esc(nameOf(r))+'</td>'+
          '<td class="ctr">'+esc(vn(dobOf(r)))+'</td><td>'+esc(zoneOf(r))+'</td><td class="ctr">'+esc(groupOf(r))+'</td><td></td></tr>';
      }).join('') : '<tr><td colspan="7" class="ctr">Chưa có học viên.</td></tr>')+
      '</tbody></table>'+
      '<table class="gx-sign"><tr><td><b>Giáo Lý Viên</b><span class="sp"></span></td><td><b>Trưởng Ban Giáo Lý</b><span class="sp"></span></td></tr></table>';
    if(typeof window.gxPrintSheetA4 === 'function'){ window.gxPrintSheetA4(html); return; }
    T('Không tìm thấy khung in dùng chung.','warning');
  }

  /* ================= HOOK ================= */
  function applyStudentVisibility(){
    var el = document.getElementById('glStudentCard'); if(!el) return;
    if(!canSee()){ el.classList.add('hidden'); el.innerHTML=''; _shellLop=null; }
    else { el.classList.remove('hidden'); if(!el.querySelector('#glStudentBody')) { shell(window.__glLop||null); loadStudents(); } }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', applyStudentVisibility); else applyStudentVisibility();
  var _lastSee = canSee();
  setInterval(function(){ var v = canSee(); if(v !== _lastSee){ _lastSee = v; applyStudentVisibility(); } }, 1500);

  window.renderGL_glStudentCard = function(lop){
    if(!canSee()){ var el=document.getElementById('glStudentCard'); if(el){ el.classList.add('hidden'); el.innerHTML=''; } _shellLop=null; return; }
    shell(lop||null);
    subscribe(lop||null);
    loadStudents();
  };
})();
