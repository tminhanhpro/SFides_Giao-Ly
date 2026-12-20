(function(){
  'use strict';
  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function isGLV(){ try{ return !!(window.isGLV && window.isGLV()); }catch(_){ return false; } }
  function canEdit(){ return isBGL() || isGLV(); }
  function parishName(){ var el=document.getElementById('cfgParishName'); var v=(el&&el.value)||localStorage.getItem('__parishName')||'GIÁO XỨ DŨNG LẠC'; return String(v).toUpperCase(); }

  var INPUT = 'h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[15px] outline-none focus:border-parish-blue';
  var LABEL = 'mb-1 block text-[13px] font-medium';
  var DOW = ['Chúa Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
  var SQL_HINT = 'create table public.giao_ly_lich_hoc (id uuid primary key default gen_random_uuid(), lop_id uuid references public.giao_ly_lop(id) on delete cascade, thu int2 not null, gio_bat_dau text, gio_ket_thuc text, dia_diem text, ghi_chu text, ap_dung_ca_nam boolean default true, created_at timestamptz default now());';

  var _rows = [], _chan = null, _chanLop = null, _editing = null, _missing = false;

  function shell(lop){
    var el = document.getElementById('glScheduleCard'); if(!el) return null;
    el.innerHTML =
      '<div class="mb-3 flex flex-wrap items-center justify-between gap-2">'+
        '<h3 class="flex items-center gap-2 text-base font-bold text-parish-blue"><i data-lucide="calendar-days" class="h-5 w-5"></i>Lịch Học</h3>'+
        '<div class="flex flex-wrap items-center gap-2">'+
          (canEdit()&&lop ? '<button type="button" id="glBtnCopySched" class="h-9 rounded-md border border-parish-border px-3 text-[13px] font-semibold text-foreground">📋 Sao Chép Lịch</button>' : '')+
          (canEdit()&&lop ? '<button type="button" id="glBtnAddSched" class="bg-parish-green hover:opacity-90 text-white text-[12px] font-semibold px-3 py-2 rounded-md"><span class="md:hidden">+</span><span class="hidden md:inline">+ Thêm Lịch Học</span></button>' : '')+
          (lop ? '<button type="button" id="glBtnPrintSched" class="bg-parish-blue hover:opacity-90 text-white text-[12px] font-semibold px-3 py-2 rounded-md"><span class="md:hidden">🖨️</span><span class="hidden md:inline">🖨️ In Lịch Học A4</span></button>' : '')+
        '</div>'+
      '</div>'+
      '<div id="glSchedBody"><p class="text-[13px] text-muted-foreground">Đang tải lịch học...</p></div>';
    var b0=document.getElementById('glBtnCopySched'); if(b0) b0.onclick=openCopySched;
    var b1=document.getElementById('glBtnAddSched'); if(b1) b1.onclick=function(){ openModal(null); };
    var b2=document.getElementById('glBtnPrintSched'); if(b2) b2.onclick=printSched;
    ic();
    return el;
  }

  function paint(err){
    var body = document.getElementById('glSchedBody'); if(!body) return;
    if(err){
      var miss = /schema cache|does not exist|42P01|PGRST205/i.test(String(err.message||err));
      body.innerHTML = '<p class="text-[13px] text-parish-danger">Lỗi tải lịch học: '+esc(err.message||err)+'</p>'+
        (miss ? '<p class="mt-2 text-[12px] text-muted-foreground">Bảng <b>giao_ly_lich_hoc</b> chưa có trong cơ sở dữ liệu. Chạy SQL sau trong Supabase:</p><pre class="mt-1 overflow-x-auto rounded-md bg-muted p-3 text-[12px]">'+esc(SQL_HINT)+'</pre>' : '');
      return;
    }
    if(!_rows.length){ body.innerHTML = '<p class="text-[18px] text-muted-foreground">Chưa có lịch học nào cho lớp này.</p>'; return; }
    var admin = canEdit();
    body.innerHTML = '<div class="overflow-x-auto"><table class="w-full text-left text-[13px]">'+
      '<thead><tr class="border-b border-parish-border text-[12px] text-muted-foreground">'+
        '<th class="w-12 py-2 pr-2">STT</th><th class="w-32 py-2 pr-2">Thứ</th><th class="w-36 py-2 pr-2">Giờ Học</th>'+
        '<th class="w-40 py-2 pr-2">Địa Điểm</th><th class="py-2 pr-2">Ghi Chú</th><th class="w-28 py-2 pr-2">Áp Dụng</th>'+
        (admin?'<th class="w-28 py-2">Thao Tác</th>':'')+
      '</tr></thead><tbody>'+
      _rows.map(function(r,i){
        var gio = (r.gio_bat_dau||'') + (r.gio_ket_thuc?(' – '+r.gio_ket_thuc):'');
        return '<tr class="border-b border-parish-border/60 '+(i%2===1?'bg-foreground/[0.02]':'')+'">'+
          '<td class="py-2 pr-2">'+(i+1)+'</td>'+
          '<td class="py-2 pr-2 font-semibold text-parish-blue">'+esc(DOW[Number(r.thu)||0])+'</td>'+
          '<td class="py-2 pr-2">'+esc(gio||'—')+'</td>'+
          '<td data-no-i18n class="py-2 pr-2">'+esc(r.dia_diem||'—')+'</td>'+
          '<td data-no-i18n class="py-2 pr-2 text-muted-foreground">'+esc(r.ghi_chu||'')+'</td>'+
          '<td class="py-2 pr-2 text-[12px]">'+(r.ap_dung_ca_nam===false?'Tuần lẻ':'Mọi tuần trong năm học')+'</td>'+
          (admin?('<td class="py-2 whitespace-nowrap">'+
            '<button type="button" data-sched-edit="'+esc(r.id)+'" class="text-parish-power hover:bg-parish-power/10 p-1.5 rounded-md text-[12px] font-medium">✏️ Sửa</button> '+
            '<button type="button" data-sched-del="'+esc(r.id)+'" class="text-parish-danger hover:bg-parish-danger/10 p-1.5 rounded-md text-[12px] font-medium">🗑️</button>'+
          '</td>'):'')+
        '</tr>';
      }).join('')+'</tbody></table></div>';
    body.querySelectorAll('[data-sched-edit]').forEach(function(b){ b.onclick=function(){ openModal(b.getAttribute('data-sched-edit')); }; });
    body.querySelectorAll('[data-sched-del]').forEach(function(b){ b.onclick=function(){ askDelete(b.getAttribute('data-sched-del')); }; });
    ic();
  }

  /* ================= B8: SAO CHÉP LỊCH HỌC SANG LỚP KHÁC ================= */
  function closeCopy(){ var w=document.getElementById('glCopySchedModal'); if(w) w.remove(); }
  async function openCopySched(){
    if(!canEdit()){ T('Bạn không có quyền quản lý lịch học.','warning'); return; }
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return; }
    if(!_rows.length){ T('Lớp hiện tại chưa có lịch học để sao chép.','warning'); return; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    closeCopy();
    var w = document.createElement('div');
    w.id = 'glCopySchedModal';
    w.className = 'fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/50 p-4';
    w.innerHTML = '<div class="my-10 w-full max-w-md rounded-xl border border-parish-border bg-parish-surface p-4 text-foreground shadow-2xl">'+
      '<h3 class="text-[15px] font-bold">Sao chép lịch học đến lớp:</h3>'+
      '<div class="mt-1 mb-3 h-px w-full bg-parish-border"></div>'+
      '<div id="glCopyBody" class="grid grid-cols-2 gap-2"><p class="col-span-2 text-[13px] text-muted-foreground">Đang tải danh sách lớp…</p></div>'+
      '<div class="mt-4 flex justify-end"><button type="button" data-cancel class="h-9 rounded-md border border-parish-border px-3 text-[13px] font-semibold text-foreground">Đóng</button></div>'+
    '</div>';
    document.body.appendChild(w);
    w.querySelector('[data-cancel]').onclick = closeCopy;

    var body = w.querySelector('#glCopyBody');
    var list = (window.__glRows||[]).filter(function(r){ return String(r.id)!==String(lop.id); });
    if(!list.length){
      var q = await s.from('giao_ly_lop').select('id, ten_lop').neq('id', lop.id).limit(200);
      if(q.error){ body.innerHTML='<p class="col-span-2 text-[13px] text-parish-danger">Lỗi tải danh sách lớp: '+esc(q.error.message)+'</p>'; return; }
      list = q.data||[];
    }
    if(!list.length){ body.innerHTML='<p class="col-span-2 text-[13px] text-muted-foreground">Không có lớp nào khác để sao chép.</p>'; return; }
    body.innerHTML = list.map(function(r){
      return '<button type="button" data-cid="'+esc(r.id)+'" class="h-9 rounded-md bg-muted text-foreground text-[13px] font-semibold hover:bg-parish-power hover:text-white transition">'+esc(r.ten_lop||'(không tên)')+'</button>';
    }).join('');
    Array.prototype.forEach.call(body.querySelectorAll('[data-cid]'), function(b){
      b.onclick = function(){
        var t = list.filter(function(x){ return String(x.id)===b.getAttribute('data-cid'); })[0];
        if(t) askCopyMode(t);
      };
    });
  }

  async function askCopyMode(target){
    var s = sb(); if(!s) return;
    var chk = await s.from('giao_ly_lich_hoc').select('id').eq('lop_id', target.id).limit(1);
    if(chk.error){ T('Không kiểm tra được lịch lớp đích: '+chk.error.message,'error'); return; }
    if(!(chk.data||[]).length){ doCopySched(target, false); return; }
    var w = document.createElement('div');
    w.className = 'fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4';
    w.innerHTML = '<div class="w-full max-w-sm rounded-xl border border-parish-border bg-parish-surface p-4 text-foreground shadow-2xl">'+
      '<p class="text-[13px] font-semibold">Lớp này đã có lịch. Ghi đè hay Thêm vào?</p>'+
      '<div class="mt-4 flex justify-end gap-2">'+
        '<button type="button" data-add class="h-9 rounded-md border border-parish-border px-3 text-[13px] font-semibold text-foreground">Thêm vào</button>'+
        '<button type="button" data-ow class="h-9 rounded-md bg-parish-danger px-3 text-[13px] font-semibold text-white">Ghi đè</button>'+
      '</div></div>';
    document.body.appendChild(w);
    w.querySelector('[data-add]').onclick=function(){ w.remove(); doCopySched(target, false); };
    w.querySelector('[data-ow]').onclick=function(){ w.remove(); doCopySched(target, true); };
  }

  async function doCopySched(target, overwrite){
    var s = sb(); if(!s) return;
    if(overwrite){
      if(typeof window.gxGuardDestructive!=='function'){ T('Chưa nạp được hộp xác nhận mật khẩu, nên chưa thể xoá.','error'); return; }
      if(!(await window.gxGuardDestructive('Lịch cũ của lớp đích sẽ bị xoá hết. Nhập mật khẩu của bạn để xác nhận.','Ghi đè lịch học'))) return;
    }
    var src = await s.from('giao_ly_lich_hoc').select('*').eq('lop_id', (window.__glLop||{}).id).limit(200);
    if(src.error){ T('Không đọc được lịch lớp nguồn: '+src.error.message,'error'); return; }
    var rows = (src.data||[]).map(function(r){
      var o = {}; Object.keys(r).forEach(function(k){ if(k!=='id' && k!=='created_at') o[k]=r[k]; });
      o.lop_id = target.id; return o;
    });
    if(!rows.length){ T('Lớp nguồn chưa có lịch học.','warning'); return; }
    if(overwrite){
      var d = await s.from('giao_ly_lich_hoc').delete().eq('lop_id', target.id);
      if(d.error){ T('Không xoá được lịch cũ: '+d.error.message,'error'); return; }
    }
    var ins = await s.from('giao_ly_lich_hoc').insert(rows).select();
    if(ins.error || !ins.data){ T('Sao chép lịch thất bại: '+((ins.error&&ins.error.message)||'không có dữ liệu trả về'),'error'); return; }
    closeCopy();
    T('Đã sao chép lịch học thành công đến lớp '+(target.ten_lop||''), 'success');
    try{ var curLop = window.__glLop; if(curLop && String(curLop.id)===String(target.id)) await load(); }catch(_){ }
  }

  async function load(){
    var lop = window.__glLop || null;
    if(!shell(lop)) return;
    if(!lop){ var b=document.getElementById('glSchedBody'); if(b) b.innerHTML='<p class="text-[13px] text-muted-foreground">Chưa chọn lớp.</p>'; return; }
    var s = sb(); if(!s){ paint(new Error('Chưa cấu hình kết nối dữ liệu.')); return; }
    var r = await s.from('giao_ly_lich_hoc').select('*').eq('lop_id', lop.id).order('thu', { ascending:true }).limit(100);
    if(r.error){ _missing = true; paint(r.error); return; }
    _missing = false;
    _rows = (r.data||[]).sort(function(a,b){ return (Number(a.thu)||0)-(Number(b.thu)||0) || String(a.gio_bat_dau||'').localeCompare(String(b.gio_bat_dau||'')); });
    paint(null);
  }

  /* ---------- Modal thêm / sửa ---------- */
  function ensureModal(){
    if(document.getElementById('schedModal')) return;
    var d = document.createElement('div');
    d.innerHTML = (
      '<div id="schedModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="glSchedClose(event)">'+
      '<form id="schedForm" class="my-8 w-full max-w-md overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
        '<div class="flex items-center justify-between bg-parish-blue px-5 py-4">'+
          '<h3 id="schTitle" class="pr-4 text-[17px] font-bold text-white">Thêm Lịch Học</h3>'+
          '<button type="button" onclick="glSchedClose()" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div class="space-y-4 p-5">'+
          '<label class="block"><span class="'+LABEL+'">Thứ trong tuần <span class="text-parish-danger">*</span></span><select id="schThu" class="'+INPUT+'">'+
            DOW.map(function(n,i){ return '<option value="'+i+'">'+n+'</option>'; }).join('')+'</select></label>'+
          '<div class="grid grid-cols-2 gap-4">'+
            '<label class="block"><span class="'+LABEL+'">Giờ bắt đầu</span><input id="schStart" type="time" class="'+INPUT+'"></label>'+
            '<label class="block"><span class="'+LABEL+'">Giờ kết thúc</span><input id="schEnd" type="time" class="'+INPUT+'"></label>'+
          '</div>'+
          '<label class="block"><span class="'+LABEL+'">Địa điểm</span><input id="schPlace" class="'+INPUT+'" placeholder="Ví dụ: Phòng số 1 — Nhà Giáo Lý"></label>'+
          '<label class="block"><span class="'+LABEL+'">Ghi chú</span><input id="schNote" class="'+INPUT+'" placeholder="Ví dụ: Sau Thánh Lễ thiếu nhi"></label>'+
          '<label class="flex items-center gap-2 text-[13px]"><input id="schAll" type="checkbox" checked class="h-4 w-4 accent-[#16a34a]"> Áp dụng cho mọi tuần trong năm học</label>'+
          '<p id="schError" class="hidden text-[12px] font-medium text-parish-danger"></p>'+
        '</div>'+
        '<div class="flex gap-3 border-t border-parish-border p-5">'+
          '<button type="button" onclick="glSchedClose()" class="h-10 flex-1 rounded-md border border-parish-border text-[14px] font-semibold hover:bg-muted">Hủy</button>'+
          '<button type="submit" id="schSubmit" class="h-10 flex-1 rounded-md bg-parish-green text-[14px] font-semibold text-white hover:opacity-90">💾 Lưu</button>'+
        '</div>'+
      '</form></div>').trim();
    document.body.appendChild(d.firstElementChild);
    document.getElementById('schedForm').onsubmit = submit;
  }
  /* [VÁ #16 — A6, sửa lại] Cùng lỗi logic ngược (cho phép đóng khi bấm ĐÚNG nền) như glCloseModal. */
  window.glSchedClose = function(ev){
    if(ev) return;
    var e=document.getElementById('schedModal'); if(e){ e.classList.add('hidden'); e.classList.remove('flex'); }
    _editing = null;
  };
  function openModal(id){
    if(!canEdit()){ T('Bạn không có quyền quản lý lịch học.','warning'); return; }
    if(!window.__glLop){ T('Chưa chọn lớp.','warning'); return; }
    ensureModal();
    var r = id ? _rows.find(function(x){ return String(x.id)===String(id); }) : null;
    _editing = r || null;
    document.getElementById('schTitle').textContent = r ? 'Sửa Lịch Học' : 'Thêm Lịch Học';
    document.getElementById('schThu').value = String(r ? (Number(r.thu)||0) : 0);
    document.getElementById('schStart').value = (r && r.gio_bat_dau) ? String(r.gio_bat_dau).slice(0,5) : '';
    document.getElementById('schEnd').value = (r && r.gio_ket_thuc) ? String(r.gio_ket_thuc).slice(0,5) : '';
    document.getElementById('schPlace').value = (r && r.dia_diem) || '';
    document.getElementById('schNote').value = (r && r.ghi_chu) || '';
    document.getElementById('schAll').checked = r ? (r.ap_dung_ca_nam !== false) : true;
    document.getElementById('schError').classList.add('hidden');
    var m=document.getElementById('schedModal'); m.classList.remove('hidden'); m.classList.add('flex');
    ic();
  }

  async function submit(ev){
    ev.preventDefault();
    var errEl = document.getElementById('schError');
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return false; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return false; }
    var st = document.getElementById('schStart').value || '';
    var en = document.getElementById('schEnd').value || '';
    if(st && en && en <= st){ errEl.textContent='Giờ kết thúc phải sau giờ bắt đầu.'; errEl.classList.remove('hidden'); return false; }
    var payload = {
      lop_id: lop.id,
      thu: parseInt(document.getElementById('schThu').value||'0',10)||0,
      gio_bat_dau: st || null,
      gio_ket_thuc: en || null,
      dia_diem: (document.getElementById('schPlace').value||'').trim() || null,
      ghi_chu: (document.getElementById('schNote').value||'').trim() || null,
      ap_dung_ca_nam: !!document.getElementById('schAll').checked
    };
    var btn = document.getElementById('schSubmit'); btn.disabled = true;
    var r;
    async function run(){
      return _editing ? await s.from('giao_ly_lich_hoc').update(payload).eq('id', _editing.id).select().single()
                      : await s.from('giao_ly_lich_hoc').insert(payload).select().single();
    }
    r = await run();
    for(var g=0; g<4 && r.error; g++){
      var m = /Could not find the '([^']+)' column/i.exec(r.error.message||'');
      if(!m || !(m[1] in payload) || m[1]==='lop_id' || m[1]==='thu') break;
      delete payload[m[1]];
      r = await run();
    }
    btn.disabled = false;
    if(r.error){
      errEl.textContent = 'Không lưu được lịch học: '+r.error.message; errEl.classList.remove('hidden');
      T('Không lưu được lịch học: '+r.error.message,'error');
      return false;
    }
    window.glSchedClose();
    T('Đã lưu lịch học','success');
    load();
    return false;
  }

  function askDelete(id){
    if(!canEdit()){ T('Bạn không có quyền xoá lịch học.','warning'); return; }
    var r = _rows.find(function(x){ return String(x.id)===String(id); }); if(!r) return;
    var msg = 'Xoá lịch học '+(DOW[Number(r.thu)||0])+(r.gio_bat_dau?(' lúc '+r.gio_bat_dau):'')+' ?';
    if(typeof window.showRedAlert === 'function'){ window.showRedAlert(msg, function(){ doDelete(id); }); }
    else if(confirm(msg)){ doDelete(id); }
  }
  async function doDelete(id){
    var s = sb(); if(!s) return;
    if(typeof window.gxGuardDestructive!=='function'){ T('Chưa nạp được hộp xác nhận mật khẩu, nên chưa thể xoá.','error'); return; }
    if(!(await window.gxGuardDestructive('Nhập mật khẩu của bạn để xác nhận xoá dòng lịch học này.','Xoá lịch học'))) return;
    var r = await s.from('giao_ly_lich_hoc').delete().eq('id', id);
    if(r.error){ T('Xoá lịch học thất bại: '+r.error.message,'error'); return; }
    T('Đã xoá lịch học','success'); load();
  }

  /* ---------- In lịch học A4 ---------- */
  function printSched(){
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return; }
    var nam = lop.nien_khoa || lop.nam_hoc || '';
    var lessons = (typeof window.glGetLessons === 'function') ? window.glGetLessons() : [];
    lessons = lessons.slice().sort(function(a,b){ return String(a.ngay_hoc||'').localeCompare(String(b.ngay_hoc||'')); });
    function vn(iso){ if(!iso) return ''; var p=String(iso).slice(0,10).split('-'); return p.length===3?(p[2]+'/'+p[1]+'/'+p[0]):String(iso); }
    var html =
      '<p class="gx-h1">'+esc(parishName())+'</p>'+
      '<p class="gx-h2">LỊCH HỌC GIÁO LÝ</p>'+
      '<p class="gx-sub">Lớp: '+esc(lop.ten_lop||'')+(nam?(' — Năm học '+esc(nam)):'')+'</p>'+
      '<table><thead><tr><th style="width:8%">STT</th><th style="width:20%">Thứ</th><th style="width:22%">Giờ Học</th><th style="width:25%">Địa Điểm</th><th>Ghi Chú</th></tr></thead><tbody>'+
      (_rows.length ? _rows.map(function(r,i){
        return '<tr><td class="ctr">'+(i+1)+'</td><td>'+esc(DOW[Number(r.thu)||0])+'</td><td class="ctr">'+esc((r.gio_bat_dau||'')+(r.gio_ket_thuc?(' – '+r.gio_ket_thuc):''))+'</td><td>'+esc(r.dia_diem||'')+'</td><td>'+esc(r.ghi_chu||'')+'</td></tr>';
      }).join('') : '<tr><td colspan="5" class="ctr">Chưa có lịch học.</td></tr>')+
      '</tbody></table>'+
      (lessons.length ? ('<p class="gx-sub" style="margin-top:14px">DANH SÁCH BÀI HỌC</p>'+
        '<table><thead><tr><th style="width:8%">STT</th><th style="width:18%">Ngày</th><th style="width:32%">Tiêu Đề</th><th>Nội Dung</th></tr></thead><tbody>'+
        lessons.map(function(r,i){ return '<tr><td class="ctr">'+(i+1)+'</td><td class="ctr">'+esc(vn(r.ngay_hoc))+'</td><td>'+esc(r.tieu_de||'')+'</td><td>'+esc(r.noi_dung||'')+'</td></tr>'; }).join('')+
        '</tbody></table>') : '')+
      '<table class="gx-sign"><tr><td><b>Giáo Lý Viên</b><span class="sp"></span></td><td><b>Trưởng Ban Giáo Lý</b><span class="sp"></span></td></tr></table>';
    if(typeof window.gxPrintSheetA4 === 'function'){ window.gxPrintSheetA4(html); return; }
    T('Không tìm thấy khung in dùng chung.','warning');
  }

  function subscribe(lop){
    var s = sb(); if(!s || _missing) return;
    var id = lop ? String(lop.id) : '';
    if(_chanLop === id && _chan) return;
    if(_chan){ try{ s.removeChannel(_chan); }catch(_){ } _chan=null; }
    _chanLop = id; if(!id) return;
    try{
      _chan = s.channel('gl_lich_hoc_'+id)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_lich_hoc', filter:'lop_id=eq.'+id }, function(){ load(); })
        .subscribe();
    }catch(e){ console.warn('[GL-LH] realtime', e); }
  }

  window.renderGL_glScheduleCard = function(lop){
    shell(lop||null);
    subscribe(lop||null);
    load();
  };

  /* Cụm Lịch Học nằm ngoài danh sách render mặc định -> tự hook thêm */
  var _origRender = window.renderGiaoLy;
  window.renderGiaoLy = function(){
    try{ if(typeof _origRender==='function') _origRender.apply(this, arguments); }catch(e){ console.error(e); }
    try{ window.renderGL_glScheduleCard(window.__glLop||null); }catch(e){ console.error(e); }
  };
})();
