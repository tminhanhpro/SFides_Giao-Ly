(function(){
  'use strict';
  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function isGLV(){ try{ return !!(window.isGLV && window.isGLV()); }catch(_){ return false; } }
  function canEdit(){ return isBGL() || isGLV(); }
  function pick(o,keys){ for(var i=0;i<keys.length;i++){ var v=o&&o[keys[i]]; if(v!=null && v!=='') return v; } return ''; }
  function nameOf(o){ return pick(o||{}, ['full_name','ho_ten','name']); }
  function saintOf(o){ return pick(o||{}, ['saint_name','ten_thanh','holy_name']); }
  function parishName(){ var el=document.getElementById('cfgParishName'); var v=(el&&el.value)||localStorage.getItem('__parishName')||'GIÁO XỨ DŨNG LẠC'; return String(v).toUpperCase(); }

  var CELL = 'h-9 w-16 text-center text-[14px] rounded-md border border-parish-border bg-parish-surface outline-none focus:border-parish-blue';
  var CELL_WIDE = 'h-9 w-24 text-center text-[14px] rounded-md border border-parish-border bg-parish-surface outline-none focus:border-parish-blue';
  var LOCKED_CLS = 'bg-muted text-muted-foreground cursor-not-allowed';
  var SQL_HINT = "create table public.giao_ly_bang_diem (id uuid primary key default gen_random_uuid(), lop_id uuid references public.giao_ly_lop(id) on delete cascade, hoc_vien_id uuid unique references public.giao_ly_hoc_vien(id) on delete cascade, hk1_mieng float8[] default '{}', hk1_15p float8[] default '{}', hk1_giua_ky float8, hk1_thi float8, hk2_mieng float8[] default '{}', hk2_15p float8[] default '{}', hk2_giua_ky float8, hk2_thi float8, tac_phong text, nhan_xet text, updated_at timestamptz default now());";

  var _hk = 'hk1';
  var _students = [], _grades = {}, _sessions = 0, _present = {}, _missing = false, _loadedLop = null;
  var _chanG = null, _chanA = null, _chanLop = null;

  function cols(hk){ return { mieng: hk+'_mieng', p15: hk+'_15p', giua: hk+'_giua_ky', thi: hk+'_thi' }; }
  function isLocked(hk){ var lop = window.__glLop||{}; return hk==='hk1' ? !!lop.khoa_hk1 : (hk==='hk2' ? !!lop.khoa_hk2 : (!!lop.khoa_hk1 && !!lop.khoa_hk2)); }

  function arr(v){ if(!v) return []; if(Array.isArray(v)) return v.map(Number).filter(function(x){ return !isNaN(x); });
    return String(v).replace(/[\[\]]/g,'').split(',').map(function(x){ return parseFloat(String(x).trim().replace(',','.')); }).filter(function(x){ return !isNaN(x); }); }
  function num(v){ var n = parseFloat(String(v==null?'':v).replace(',','.')); return isNaN(n) ? null : n; }
  function f1(n){ return (Math.round(Number(n)*10)/10).toFixed(1); }

  /* [FIX_PLAN_2 B11 — JS-46] (present/sessions)*10 không có chặn trên/dưới — khác mọi điểm nhập tay
     khác luôn bị saveCell() ép về [0,10] (~11966). Một dòng điểm danh trùng/sai ngày khiến present
     vượt quá sessions (vd đếm nhầm 2 lần cùng 1 buổi) đẩy "Chuyên Cần" > 10, âm thầm kéo lệch ĐTB
     học kỳ/cả năm và xếp loại chữ (dtbHK() dùng cc trực tiếp không kiểm tra lại). Chặn cứng [0,10]
     ngay tại nguồn, đối xứng với SQL-20 (CHECK constraint cho các cột điểm nhập tay). */
  function ccOf(hvId){ if(!_sessions) return null; return Math.min(10, Math.max(0, (Number(_present[String(hvId)]||0) / _sessions) * 10)); }
  function dtbHK(g, hk, cc){
    var c = cols(hk);
    var list = arr(g&&g[c.mieng]).concat(arr(g&&g[c.p15]));
    var avg = list.length ? list.reduce(function(a,b){ return a+b; },0)/list.length : 0;
    var giua = num(g&&g[c.giua]) || 0, thi = num(g&&g[c.thi]) || 0;
    return ((cc==null?0:cc)*1 + avg*1 + giua*2 + thi*3)/7;
  }
  function dtbYear(g, cc){ return (dtbHK(g,'hk1',cc) + dtbHK(g,'hk2',cc)*2)/3; }
  function rank(n){
    if(n>=9) return { t:'Giỏi', c:'text-parish-green' };
    if(n>=7) return { t:'Khá', c:'text-parish-power' };
    if(n>=5) return { t:'Trung Bình', c:'text-parish-gold' };
    return { t:'Yếu', c:'text-parish-danger' };
  }

  /* ================= RENDER ================= */
  function head(lop){
    var bgl = isBGL();
    var tabs = [['hk1','HK1'],['hk2','HK2'],['ca_nam','Cả Năm']].map(function(t){
      var on = _hk===t[0];
      return '<button type="button" data-gd-tab="'+t[0]+'" class="'+(on
        ? 'bg-parish-blue text-white rounded-md px-3 py-1.5 text-[13px] font-semibold'
        : 'bg-parish-surface text-muted-foreground border border-parish-border rounded-md px-3 py-1.5 text-[13px] hover:bg-muted')+'">'+t[1]+'</button>';
    }).join('');
    var lockedNow = isLocked(_hk);
    var badge = (_hk!=='ca_nam' && lockedNow) ? '<span class="bg-parish-danger/10 text-parish-danger text-[12px] px-2 py-0.5 rounded-full">🔒 Đã khoá</span>' : '';
    var lockBtns = '';
    if(bgl && lop){
      lockBtns = ['hk1','hk2'].map(function(k){
        var lk = isLocked(k);
        return '<button type="button" data-gd-lock="'+k+'" class="'+(lk
          ? 'bg-parish-gold hover:opacity-90 text-white text-[12px] font-semibold px-3 py-2 rounded-md'
          : 'bg-parish-danger hover:opacity-90 text-white text-[12px] font-semibold px-3 py-2 rounded-md')+'">'+(lk?'🔓 Mở Khoá ':'🔒 Khóa Sổ ')+k.toUpperCase()+'</button>';
      }).join('');
    }
    return '<div class="mb-3 flex flex-wrap items-center justify-between gap-2">'+
        '<h3 class="flex items-center gap-2 text-base font-bold text-parish-blue"><i data-lucide="clipboard-list" class="h-5 w-5"></i>Bảng Điểm '+badge+'</h3>'+
        '<div class="flex flex-wrap items-center gap-2">'+lockBtns+
          (lop ? '<button type="button" id="gdPrint" class="bg-parish-blue text-white text-[12px] font-semibold px-3 py-2 rounded-md hover:opacity-90">🖨️ In Phiếu Liên Lạc</button>' : '')+
        '</div>'+
      '</div>'+
      '<div class="mb-3 flex flex-wrap items-center gap-2">'+tabs+
        '<span class="ml-1 text-[18px] text-muted-foreground">Số buổi đã điểm danh: <b class="text-foreground">'+_sessions+'</b></span>'+
      '</div>';
  }

  function rowCells(r){
    var g = _grades[String(r.id)] || {};
    var cc = ccOf(r.id);
    var hkNow = _hk==='ca_nam' ? 'hk2' : _hk;
    var c = cols(hkNow);
    var locked = isLocked(hkNow) || !canEdit() || _hk==='ca_nam';
    var dis = locked ? ' disabled' : '';
    var lockCls = locked ? ' '+LOCKED_CLS : '';
    function inp(fld, val, wide){
      return '<input type="text" data-gd-hv="'+esc(r.id)+'" data-gd-fld="'+fld+'" value="'+esc(val==null?'':val)+'" class="'+(wide?CELL_WIDE:CELL)+lockCls+'"'+dis+'>';
    }
    var mieng = arr(g[c.mieng]).join(', ');
    var p15 = arr(g[c.p15]).join(', ');
    var d1 = dtbHK(g,'hk1',cc), d2 = dtbHK(g,'hk2',cc), dy = dtbYear(g,cc);
    var dHK = _hk==='hk2' ? d2 : (_hk==='hk1' ? d1 : d2);
    var showRank = _hk==='ca_nam' ? dy : dHK;
    var rk = rank(showRank);
    return '<td class="py-2 pr-2 text-center">'+(cc==null?'<span class="text-muted-foreground">—</span>':
        '<input type="text" readonly value="'+f1(cc)+'" class="'+CELL+' bg-muted">')+'</td>'+
      '<td class="py-2 pr-2 text-center">'+inp('mieng', mieng, true)+'</td>'+
      '<td class="py-2 pr-2 text-center">'+inp('p15', p15, true)+'</td>'+
      '<td class="py-2 pr-2 text-center">'+inp('giua', num(g[c.giua])==null?'':num(g[c.giua]))+'</td>'+
      '<td class="py-2 pr-2 text-center">'+inp('thi', num(g[c.thi])==null?'':num(g[c.thi]))+'</td>'+
      '<td class="py-2 pr-2 text-center font-semibold" data-gd-dtb="'+esc(r.id)+'">'+f1(dHK)+'</td>'+
      '<td class="py-2 pr-2 text-center font-semibold" data-gd-year="'+esc(r.id)+'">'+f1(dy)+'</td>'+
      /* [FIX B4/JS-23] Trước đây ô Tác Phong tự tính điều kiện khoá RIÊNG
         (!canEdit()||_hk==='ca_nam'), KHÔNG tham chiếu isLocked(hkNow) như mọi ô điểm khác trên
         cùng dòng — "Khoá Sổ" (nút 🔒) khoá được Miệng/15p/Giữa Kỳ/Thi HK nhưng Tác Phong vẫn
         gõ/sửa được bình thường dù giao diện hiện "🔒 Đã khoá". Dùng lại đúng biến `locked` đã
         tính ở đầu hàm (đã gồm isLocked(hkNow)) cho nhất quán với các ô còn lại. */
      '<td class="py-2 pr-2 text-center">'+
        '<input type="text" data-gd-hv="'+esc(r.id)+'" data-gd-fld="tac_phong" value="'+esc(g.tac_phong||'')+'" class="'+CELL_WIDE+lockCls+'"'+dis+'>'+
      '</td>'+
      '<td class="py-2 text-center text-[13px] font-bold '+rk.c+'" data-gd-rank="'+esc(r.id)+'">'+rk.t+'</td>';
  }

  function paint(err){
    var el = document.getElementById('glGradeCard'); if(!el) return;
    if(!canEdit()){ el.classList.add('hidden'); el.innerHTML=''; return; }
    el.classList.remove('hidden');
    var lop = window.__glLop || null;
    if(!lop){ el.innerHTML = '<h3 class="text-base font-bold text-parish-blue">Bảng Điểm</h3><p class="mt-1 text-[12px] text-muted-foreground">Chưa chọn lớp.</p>'; return; }
    if(err){
      var miss = /schema cache|does not exist|42P01|PGRST205/i.test(String(err.message||err));
      el.innerHTML = head(lop) + '<p class="text-[13px] text-parish-danger">Lỗi tải bảng điểm: '+esc(err.message||err)+'</p>'+
        (miss ? '<p class="mt-2 text-[12px] text-muted-foreground">Bảng <b>giao_ly_bang_diem</b> chưa có trong cơ sở dữ liệu. Chạy SQL sau trong Supabase:</p><pre class="mt-1 overflow-x-auto rounded-md bg-muted p-3 text-[12px]">'+esc(SQL_HINT)+'</pre>' : '');
      bindHead(); ic(); return;
    }
    var body;
    if(!_students.length){ body = '<p class="text-[13px] text-muted-foreground">Lớp chưa có học viên.</p>'; }
    else {
      body = '<div class="overflow-x-auto"><table class="w-full text-left text-[13px]">'+
        '<thead><tr class="border-b border-parish-border text-[12px] text-muted-foreground">'+
          '<th class="w-12 py-2 pr-2">STT</th><th class="py-2 pr-2">Họ Tên</th>'+
          '<th class="py-2 pr-2 text-center">Chuyên Cần</th><th class="py-2 pr-2 text-center">Miệng</th>'+
          '<th class="py-2 pr-2 text-center">15p</th><th class="py-2 pr-2 text-center">Giữa Kỳ</th>'+
          '<th class="py-2 pr-2 text-center">Thi HK</th><th class="py-2 pr-2 text-center">ĐTB HK</th>'+
          '<th class="py-2 pr-2 text-center">ĐTB Cả Năm</th><th class="py-2 pr-2 text-center">Tác Phong</th>'+
          '<th class="py-2 text-center">Xếp Loại</th>'+
        '</tr></thead><tbody>'+
        _students.map(function(r,i){
          return '<tr class="border-b border-parish-border/60 '+(i%2===1?'bg-foreground/[0.02]':'')+'" data-gd-row="'+esc(r.id)+'">'+
            '<td class="py-2 pr-2">'+(i+1)+'</td>'+
            '<td class="py-2 pr-2 font-semibold">'+(((saintOf(r)?saintOf(r)+' ':'')+nameOf(r)).trim()?'<span data-no-i18n>'+esc(((saintOf(r)?saintOf(r)+' ':'')+nameOf(r)).trim())+'</span>':'(Không tên)')+'</td>'+
            rowCells(r)+'</tr>';
        }).join('')+'</tbody></table></div>'+
        '<p class="mt-2 text-[18px] text-muted-foreground">Miệng / 15p: nhập nhiều điểm cách nhau dấu phẩy (ví dụ: 8, 9, 7). Điểm hợp lệ từ 0 đến 10.</p>';
    }
    el.innerHTML = head(lop) + body;
    bindHead(); bindCells(); ic();
  }

  function bindHead(){
    var el = document.getElementById('glGradeCard'); if(!el) return;
    el.querySelectorAll('[data-gd-tab]').forEach(function(b){ b.onclick=function(){ _hk = b.getAttribute('data-gd-tab'); paint(null); }; });
    el.querySelectorAll('[data-gd-lock]').forEach(function(b){ b.onclick=function(){ toggleLock(b.getAttribute('data-gd-lock')); }; });
    var p = document.getElementById('gdPrint'); if(p) p.onclick = printCards;
  }

  function bindCells(){
    var el = document.getElementById('glGradeCard'); if(!el) return;
    el.querySelectorAll('input[data-gd-fld]').forEach(function(inp){
      if(inp.disabled || inp.readOnly) return;
      inp.setAttribute('data-gd-old', inp.value);
      inp.onblur = function(){ saveCell(inp); };
      inp.onkeydown = function(e){ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); } };
    });
  }

  async function saveCell(inp){
    var hvId = inp.getAttribute('data-gd-hv');
    var fld = inp.getAttribute('data-gd-fld');
    var oldVal = inp.getAttribute('data-gd-old') || '';
    var raw = (inp.value||'').trim();
    if(raw === oldVal) return;
    var hkNow = _hk==='ca_nam' ? 'hk2' : _hk;
    /* [FIX B4/JS-23] Loại trừ 'tac_phong' khỏi kiểm tra khoá sổ ở client ĐÃ BỊ XOÁ — trước đây
       cho phép sửa Tác Phong ngay cả khi kỳ đã khoá (chỉ chặn ở JS, và SQL-8 xác nhận trigger
       gl_bd_guard() phía CSDL cũng có cùng lỗ hổng, đã vá song song). */
    if(isLocked(hkNow)){ inp.value = oldVal; T('Sổ điểm kỳ này đã khoá.','warning'); return; }
    var c = cols(hkNow);
    var payload = { hoc_vien_id: hvId, lop_id: (window.__glLop||{}).id };
    var newStore;
    function bad(msg){ inp.classList.add('border-parish-danger'); inp.value = oldVal; T(msg,'error'); setTimeout(function(){ inp.classList.remove('border-parish-danger'); }, 2500); }

    if(fld==='mieng' || fld==='p15'){
      var list = raw ? raw.split(',').map(function(x){ return parseFloat(String(x).trim().replace(',','.')); }) : [];
      for(var i=0;i<list.length;i++){ if(isNaN(list[i]) || list[i]<0 || list[i]>10){ bad('Điểm phải là số từ 0 đến 10.'); return; } }
      newStore = list; payload[fld==='mieng' ? c.mieng : c.p15] = list;
    } else if(fld==='giua' || fld==='thi'){
      var n = raw==='' ? null : parseFloat(raw.replace(',','.'));
      if(raw!=='' && (isNaN(n) || n<0 || n>10)){ bad('Điểm phải là số từ 0 đến 10.'); return; }
      newStore = n; payload[fld==='giua' ? c.giua : c.thi] = n;
    } else {
      newStore = raw || null; payload.tac_phong = newStore;
    }

    var s = sb(); if(!s){ bad('Chưa cấu hình kết nối dữ liệu.'); return; }
    if(typeof window.gxOnline==='function' && !window.gxOnline()){ bad('Mất kết nối mạng. Điểm chưa được lưu.'); return; }
    var r;
    try{
      r = await s.from('giao_ly_bang_diem').upsert(payload, { onConflict:'hoc_vien_id' }).select().single();
    }catch(ex){
      console.error('[QLGX] giao_ly_bang_diem:', ex);
      bad('Lưu điểm thất bại (bảng giao_ly_bang_diem): '+(ex&&ex.message?ex.message:ex)); return;
    }
    if(r.error){
      var msg = String(r.error.message||'');
      if(/kho[aá]|lock/i.test(msg)){ bad('Sổ điểm kỳ này đã khoá.'); await load(); return; }
      bad('Lưu điểm thất bại: '+msg); return;
    }
    _grades[String(hvId)] = r.data || Object.assign(_grades[String(hvId)]||{}, payload);
    inp.setAttribute('data-gd-old', inp.value);
    T('Đã lưu điểm','success');
    refreshRow(hvId);
  }

  function refreshRow(hvId){
    var g = _grades[String(hvId)] || {};
    var cc = ccOf(hvId);
    var d1 = dtbHK(g,'hk1',cc), d2 = dtbHK(g,'hk2',cc), dy = dtbYear(g,cc);
    var dHK = _hk==='hk2' ? d2 : d1;
    var el = document.getElementById('glGradeCard'); if(!el) return;
    var cell = el.querySelector('[data-gd-dtb="'+String(hvId).replace(/"/g,'')+'"]');
    var yr = el.querySelector('[data-gd-year="'+String(hvId).replace(/"/g,'')+'"]');
    var rk = el.querySelector('[data-gd-rank="'+String(hvId).replace(/"/g,'')+'"]');
    if(cell) cell.textContent = f1(_hk==='ca_nam' ? d2 : dHK);
    if(yr) yr.textContent = f1(dy);
    if(rk){
      var q = rank(_hk==='ca_nam' ? dy : dHK);
      rk.textContent = q.t;
      rk.className = 'py-2 text-center text-[13px] font-bold '+q.c;
    }
  }

  /* ================= KHOÁ SỔ ================= */
  var _toggleLockBusy = false;
  async function toggleLock(hk){
    if(!isBGL()){ T('Chỉ Ban Giáo Lý được khoá sổ điểm.','warning'); return; }
    /* [FIX B4/JS-23] `next` trước đây tính TRƯỚC confirm()/await, và nút bấm không hề bị khoá —
       bấm khoá rồi bấm mở khoá thật nhanh (2 click liên tiếp trước khi lần 1 kịp trả lời) khiến
       cả 2 lệnh UPDATE cùng đọc `isLocked(hk)` là giá trị CŨ, tính ra CÙNG 1 giá trị `next` —
       kết quả cuối cùng phụ thuộc UPDATE nào tới CSDL sau, không tất định. Thêm khoá nộp trùng +
       khoá nút trong lúc chờ, và tính lại `next` chỉ SAU khi đã chắc chắn không có lệnh nào khác
       đang chạy. */
    if(_toggleLockBusy) return;
    var lop = window.__glLop; if(!lop) return;
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    var field = hk==='hk1' ? 'khoa_hk1' : 'khoa_hk2';
    var next = !isLocked(hk);
    var msg = next ? ('Khoá sổ điểm '+hk.toUpperCase()+'? Sau khi khoá sẽ không nhập/sửa điểm kỳ này được nữa.')
                   : ('Mở khoá sổ điểm '+hk.toUpperCase()+' để tiếp tục nhập điểm?');
    if(!confirm(msg)) return;
    if(_toggleLockBusy) return;
    _toggleLockBusy = true;
    var el = document.getElementById('glGradeCard');
    var btn = el ? el.querySelector('[data-gd-lock="'+hk+'"]') : null;
    if(btn) btn.disabled = true;
    try{
      var upd = {}; upd[field] = next;
      var r = await s.from('giao_ly_lop').update(upd).eq('id', lop.id).select().single();
      if(r.error){
        T((/Could not find the '[^']+' column/i.test(r.error.message||'')
          ? 'Chưa có cột '+field+' trong bảng giao_ly_lop. Chạy SQL: alter table public.giao_ly_lop add column if not exists khoa_hk1 boolean default false, add column if not exists khoa_hk2 boolean default false;'
          : 'Không đổi được trạng thái khoá sổ: '+r.error.message), 'error');
        return;
      }
      window.__glLop = r.data || Object.assign(lop, upd);
      (window.__glRows||[]).forEach(function(x){ if(String(x.id)===String(lop.id)) Object.assign(x, upd); });
      T(next ? ('Đã khoá sổ '+hk.toUpperCase()) : ('Đã mở khoá sổ '+hk.toUpperCase()), 'success');
      paint(null);
    } finally {
      _toggleLockBusy = false;
      if(btn) btn.disabled = false;
    }
  }

  /* ================= IN PHIẾU LIÊN LẠC ================= */
  function printCards(){
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return; }
    if(!_students.length){ T('Lớp chưa có học viên.','warning'); return; }
    var nam = lop.nien_khoa || lop.nam_hoc || '';
    var pages = _students.map(function(r, idx){
      var g = _grades[String(r.id)] || {};
      var cc = ccOf(r.id);
      var d1 = dtbHK(g,'hk1',cc), d2 = dtbHK(g,'hk2',cc), dy = dtbYear(g,cc);
      var rk = rank(dy);
      function row(label, hk){
        var c = cols(hk);
        return '<tr><td>'+label+'</td>'+
          '<td class="ctr">'+(cc==null?'—':f1(cc))+'</td>'+
          '<td class="ctr">'+esc(arr(g[c.mieng]).join(', ')||'—')+'</td>'+
          '<td class="ctr">'+esc(arr(g[c.p15]).join(', ')||'—')+'</td>'+
          '<td class="ctr">'+(num(g[c.giua])==null?'—':f1(num(g[c.giua])))+'</td>'+
          '<td class="ctr">'+(num(g[c.thi])==null?'—':f1(num(g[c.thi])))+'</td>'+
          '<td class="ctr"><b>'+f1(hk==='hk1'?d1:d2)+'</b></td></tr>';
      }
      return '<div data-no-i18n style="'+(idx < _students.length-1 ? 'page-break-after:always;' : '')+'">'+
        '<p class="gx-h1">'+esc(parishName())+'</p>'+
        '<p class="gx-h2">PHIẾU LIÊN LẠC GIÁO LÝ</p>'+
        '<p class="gx-sub">Lớp: '+esc(lop.ten_lop||'')+(nam?(' — Năm học '+esc(nam)):'')+'</p>'+
        '<p class="gx-info"><b>Học viên:</b> '+esc(((saintOf(r)?saintOf(r)+' ':'')+nameOf(r)).trim()||'')+'</p>'+
        '<table><thead><tr><th style="width:16%">Học Kỳ</th><th>Chuyên Cần</th><th>Miệng</th><th>15 Phút</th><th>Giữa Kỳ</th><th>Thi HK</th><th>ĐTB HK</th></tr></thead><tbody>'+
          row('Học Kỳ 1','hk1')+row('Học Kỳ 2','hk2')+
        '</tbody></table>'+
        '<p class="gx-info"><b>Điểm trung bình cả năm:</b> '+f1(dy)+' &nbsp;&nbsp; <b>Xếp loại:</b> '+esc(rk.t)+' &nbsp;&nbsp; <b>Tác phong:</b> '+esc(g.tac_phong||'—')+'</p>'+
        '<p class="gx-info"><b>Nhận xét của Giáo Lý Viên:</b> '+esc(g.nhan_xet||'')+'</p>'+
        '<div style="height:40mm"></div>'+
        '<table class="gx-sign" style="margin-top:0"><tr><td><b>Phụ Huynh Ký Tên</b><span class="sp"></span></td><td><b>Giáo Lý Viên</b><span class="sp"></span></td><td><b>Trưởng Ban Giáo Lý</b><span class="sp"></span></td></tr></table>'+
      '</div>';
    }).join('');
    if(typeof window.gxPrintSheetA4 === 'function'){ window.gxPrintSheetA4(pages); return; }
    T('Không tìm thấy khung in dùng chung.','warning');
  }

  /* ================= DỮ LIỆU ================= */
  async function load(){
    if(!canEdit()){ paint(null); return; }
    var lop = window.__glLop || null;
    if(!lop){ paint(null); return; }
    var s = sb(); if(!s){ paint(new Error('Chưa cấu hình kết nối dữ liệu.')); return; }
    /* [V39.35] dùng chung gxLoadStudents(lop_id) — chỉ lọc theo lop_id,
       không lọc theo nam_hoc/nien_khoa nên không còn báo "Lớp chưa có học viên" sai. */
    try{ _students = await window.gxLoadStudents(lop.id); }
    catch(ex){ paint(ex); return; }

    var ra = await s.from('giao_ly_diem_danh').select('*').eq('lop_id', lop.id).limit(5000);
    var days = {}; _present = {};
    if(!ra.error){
      (ra.data||[]).forEach(function(a){
        var d = String(a.ngay_diem_danh||'').slice(0,10); if(d) days[d]=1;
        if(a.co_mat) _present[String(a.hoc_vien_id)] = (_present[String(a.hoc_vien_id)]||0)+1;
      });
    }
    _sessions = Object.keys(days).length;

    var rg = await s.from('giao_ly_bang_diem').select('*').eq('lop_id', lop.id).limit(1000);
    if(rg.error){ _missing = true; paint(rg.error); return; }
    _missing = false;
    _grades = {};
    (rg.data||[]).forEach(function(g){ _grades[String(g.hoc_vien_id)] = g; });
    _loadedLop = String(lop.id);
    paint(null);
    /* [5.2] báo cho ô thống kê (03-lop.js) đọc lại điểm TB */
    try{ document.dispatchEvent(new CustomEvent('gl:grades-loaded', { detail:{ lop_id:_loadedLop } })); }catch(_){ }
  }

  /* [5.2] Điểm TB cả năm của lớp — dùng ĐÚNG công thức của bảng điểm (dtbYear + chuyên cần), chỉ tính học viên đã có điểm. */
  window.glClassAvg = function(){
    var sum = 0, n = 0;
    _students.forEach(function(st){
      var g = _grades[String(st.id)]; if(!g) return;
      var has = ['hk1','hk2'].some(function(hk){ var c = cols(hk); return arr(g[c.mieng]).length || arr(g[c.p15]).length || num(g[c.giua])!=null || num(g[c.thi])!=null; });
      if(!has) return;
      var d = dtbYear(g, ccOf(st.id)); if(isNaN(d)) return;
      sum += d; n++;
    });
    return { lop_id:_loadedLop, n:n, total:_students.length, avg: n ? sum/n : null };
  };

  function subscribe(lop){
    var s = sb(); if(!s) return;
    var id = lop ? String(lop.id) : '';
    if(_chanLop === id && _chanG) return;
    if(_chanG){ try{ s.removeChannel(_chanG); }catch(_){ } _chanG=null; }
    if(_chanA){ try{ s.removeChannel(_chanA); }catch(_){ } _chanA=null; }
    _chanLop = id; if(!id) return;
    try{
      _chanG = s.channel('gl_bang_diem_'+id)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_bang_diem', filter:'lop_id=eq.'+id }, function(){ load(); })
        .subscribe();
      _chanA = s.channel('gl_bd_dd_'+id)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_diem_danh', filter:'lop_id=eq.'+id }, function(){ load(); })
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_hoc_vien', filter:'lop_id=eq.'+id }, function(){ load(); })
        .subscribe();
    }catch(e){ console.warn('[GL-BD] realtime', e); }
  }

  /* [V39.35] Thêm/xoá học viên -> nạp lại bảng điểm ngay, không cần tải lại trang. */
  document.addEventListener('gx:students-changed', function(ev){
    var lop = window.__glLop || null; if(!lop) return;
    var id = ev && ev.detail ? String(ev.detail.lop_id||'') : '';
    if(id && id !== String(lop.id)) return;
    var el = document.getElementById('glGradeCard');
    if(el && !el.classList.contains('hidden')) load();
  });

  window.renderGL_glGradeCard = function(lop){
    if(!canEdit()){ var el=document.getElementById('glGradeCard'); if(el){ el.classList.add('hidden'); el.innerHTML=''; } return; }
    subscribe(lop||null);
    load();
  };
})();
