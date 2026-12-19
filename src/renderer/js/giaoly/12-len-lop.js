(function(){
  var D = document;
  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,t){ try{ (window.toast||function(){})(m, t||'info'); }catch(_){ console.log(m); } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(window.lucide && lucide.createIcons) lucide.createIcons(); }catch(_){ } }
  function me(){ return (window.currentUser||window.CURRENT_USER||{}); }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function isAdmin(){ try{ return !!(window.isAdmin && window.isAdmin()); }catch(_){ return false; } }
  function isBHG(){ try{ return isAdmin() || !!(window.hasRole && window.hasRole('bhg_admin')); }catch(_){ return isAdmin(); } }
  /* ---------- Hộp thoại (6.5): .sf-modal dùng SfidesModal (6.1); không đóng khi bấm nền mờ, chỉ đóng bằng Esc / ✕ / Đóng ---------- */
  var _open = {};
  function hide(el, h){ if(el) el.hidden = !!h; return el; }
  function msgOf(el, t){ if(!el) return; el.textContent = t; el.hidden = !t; }
  function alertErr(t){ return '<div class="sf-alert sf-alert--error" role="alert"><span class="sf-alert__icon" aria-hidden="true"></span><div class="sf-alert__body">'+t+'</div></div>'; }
  function loading(t){ return '<div class="sf-state sf-state--loading sf-state--compact" role="status" aria-live="polite"><span class="sf-spinner" aria-hidden="true"></span><p class="sf-state__text">'+t+'</p></div>'; }
  function overlay(id, title, bodyHtml, footHtml, size){
    if(_open[id]) _open[id].close('replace');
    var box = D.createElement('div');
    box.id = id; box.className = 'sf-modal__box ' + (size || 'sf-modal--lg');
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby', id+'Heading');
    box.innerHTML =
      '<header class="sf-modal__header"><h2 id="'+id+'Heading" class="sf-modal__title">'+title+'</h2>'+
        '<button type="button" data-x class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'+
      '<div class="sf-modal__body" data-body>'+bodyHtml+'</div>'+
      '<footer class="sf-modal__footer" data-foot>'+(footHtml||'')+'</footer>';
    var h = window.SfidesModal.open(box, { onClose:function(){ box._closed = true; if(_open[id] === h) delete _open[id]; } });
    _open[id] = h; box._h = h;
    box.querySelector('[data-x]').onclick = function(){ h.close('x'); };
    ic();
    return box;
  }
  function closeW(w){ if(w && w._h) w._h.close('code'); }

  /* ================= A. LÊN LỚP TỰ ĐỘNG ================= */
  function cols(hk){ return { mieng: hk+'_mieng', p15: hk+'_15p', giua: hk+'_giua_ky', thi: hk+'_thi' }; }
  function arrv(v){ if(!v) return []; if(Array.isArray(v)) return v.map(Number).filter(function(x){ return !isNaN(x); });
    return String(v).replace(/[\[\]]/g,'').split(',').map(function(x){ return parseFloat(String(x).trim().replace(',','.')); }).filter(function(x){ return !isNaN(x); }); }
  function num(v){ var n = parseFloat(String(v==null?'':v).replace(',','.')); return isNaN(n) ? null : n; }
  function dtbHK(g, hk, cc){
    var c = cols(hk);
    var list = arrv(g&&g[c.mieng]).concat(arrv(g&&g[c.p15]));
    var avg = list.length ? list.reduce(function(a,b){ return a+b; },0)/list.length : 0;
    var giua = num(g&&g[c.giua]) || 0, thi = num(g&&g[c.thi]) || 0;
    return ((cc==null?0:cc)*1 + avg*1 + giua*2 + thi*3)/7;
  }
  function dtbYear(g, cc){ return (dtbHK(g,'hk1',cc) + dtbHK(g,'hk2',cc)*2)/3; }
  function f1(n){ return (Math.round(Number(n)*10)/10).toFixed(1); }
  function nameOf(r){ return r.ho_ten || r.full_name || r.ten || ''; }

  var _pr = { rows:[], lops:[] };

  async function openPromote(){
    var lop = window.__glLop;
    if(!isBGL()){ T('Chỉ Ban Giáo Lý được lên lớp.','warning'); return; }
    if(!lop){ T('Chưa chọn lớp.','warning'); return; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }

    var w = overlay('gxPromoteModal','🔄 Lên Lớp Tự Động — '+esc(lop.ten_lop||''),
      loading('Đang tải dữ liệu học viên, điểm và điểm danh…'),
      '<button type="button" class="sf-btn sf-btn--secondary" data-pr-cancel>Đóng</button>', 'sf-modal--lg');
    w.querySelector('[data-pr-cancel]').onclick = function(){ closeW(w); };

    var rHV = await s.from('giao_ly_hoc_vien').select('*').eq('lop_id', lop.id).limit(500);
    if(w._closed) return;
    if(rHV.error){ T('Lỗi tải học viên: '+rHV.error.message,'error'); closeW(w); return; }
    var hv = rHV.data||[];
    var ids = hv.map(function(r){ return r.id; });

    var grades = {}, att = [];
    if(ids.length){
      var rG = await s.from('giao_ly_bang_diem').select('*').eq('lop_id', lop.id).limit(1000);
      if(rG.error){ T('Lỗi tải bảng điểm: '+rG.error.message,'error'); } else {
        (rG.data||[]).forEach(function(g){ grades[String(g.hoc_vien_id)] = g; });
      }
      var rA = await s.from('giao_ly_diem_danh').select('*').eq('lop_id', lop.id).limit(5000);
      if(rA.error){ T('Lỗi tải điểm danh: '+rA.error.message,'error'); } else { att = rA.data||[]; }
    }
    var rL = await s.from('giao_ly_lop').select('*').limit(500);
    if(rL.error){ T('Lỗi tải danh sách lớp: '+rL.error.message,'error'); }
    _pr.lops = (rL.data||[]).filter(function(x){ return String(x.id)!==String(lop.id); });

    if(w._closed) return;
    /* buổi học của lớp = số ngày điểm danh khác nhau */
    var days = {}; att.forEach(function(a){ var d=String(a.ngay_diem_danh||'').slice(0,10); if(d) days[d]=1; });
    var sessions = Object.keys(days).length;
    var present = {}; att.forEach(function(a){ if(a.co_mat) present[String(a.hoc_vien_id)] = (present[String(a.hoc_vien_id)]||0)+1; });

    _pr.rows = hv.map(function(r){
      var cc = sessions ? (Number(present[String(r.id)]||0)/sessions)*10 : null;
      var dtb = dtbYear(grades[String(r.id)]||{}, cc);
      var absent = sessions ? (sessions - Number(present[String(r.id)]||0)) / sessions : 0;
      var pass = (dtb >= 5.0) && (absent < 0.2);
      return { hv:r, dtb:dtb, absent:absent, pass:pass, pick:pass };
    }).sort(function(a,b){ return String(nameOf(a.hv)).localeCompare(String(nameOf(b.hv)),'vi'); });

    paintPromote(w, lop, sessions);
  }

  function prTable(list, empty){
    if(!list.length) return '<p class="sf-field__hint">'+empty+'</p>';
    return '<div class="sf-table-wrap" style="--sf-table-h:240px"><table class="sf-table sf-table--striped sf-table--sticky sf-table--compact">'+
      '<thead><tr><th scope="col">Học Viên</th><th scope="col" class="sf-num">ĐTB Cả Năm</th><th scope="col" class="sf-num">Tỷ Lệ Vắng</th></tr></thead><tbody>'+
      list.map(function(x){
        return '<tr data-pr-row="'+esc(x.hv.id)+'">'+
          '<td><label class="sf-check"><input type="checkbox" data-pr="'+esc(x.hv.id)+'" class="sf-check__input"'+(x.pick?' checked':'')+'>'+
            '<span data-no-i18n>'+esc(((x.hv.ten_thanh?x.hv.ten_thanh+' ':'')+nameOf(x.hv)).trim())+'</span></label></td>'+
          '<td class="sf-num"><span class="sf-badge sf-badge--sm '+(x.dtb>=5?'sf-badge--success':'sf-badge--danger')+'">'+f1(x.dtb)+'</span></td>'+
          '<td class="sf-num"><span class="sf-badge sf-badge--sm '+(x.absent<0.2?'sf-badge--neutral':'sf-badge--danger')+'">'+Math.round(x.absent*100)+'%</span></td>'+
        '</tr>';
      }).join('')+'</tbody></table></div>';
  }

  function paintPromote(w, lop, sessions){
    var pass = _pr.rows.filter(function(x){ return x.pass; });
    var fail = _pr.rows.filter(function(x){ return !x.pass; });
    var opts = _pr.lops.map(function(l){
      return '<option value="'+esc(l.id)+'">'+esc(l.ten_lop||'')+(l.nien_khoa||l.nam_hoc?(' — '+esc(l.nien_khoa||l.nam_hoc)):'')+'</option>';
    }).join('');
    w.querySelector('[data-body]').innerHTML =
      '<div class="sf-alert sf-alert--info"><span class="sf-alert__icon" aria-hidden="true"></span><div class="sf-alert__body">Tiêu chuẩn: ĐTB Cả Năm ≥ 5.0 và tỷ lệ vắng &lt; 20% (tổng '+sessions+' buổi điểm danh). Có thể tick / bỏ tick để sửa tay. Dữ liệu năm cũ được giữ nguyên.</div></div>'+
      '<section class="sf-form-section" aria-labelledby="prG1"><h3 class="sf-form-section__title sf-lop__title--ok" id="prG1">✅ Đạt ('+pass.length+')</h3>'+prTable(pass,'Không có học viên đạt.')+'</section>'+
      '<section class="sf-form-section" aria-labelledby="prG2"><h3 class="sf-form-section__title sf-lop__title--bad" id="prG2">⚠️ Không đạt ('+fail.length+')</h3>'+prTable(fail,'Không có học viên không đạt.')+'</section>'+
      '<section class="sf-form-section"><div class="sf-field"><label class="sf-label" for="prTarget">Lớp đích (năm học kế tiếp)</label>'+
        '<select id="prTarget" class="sf-select" aria-describedby="prMsg">'+(opts||'<option value="">(Chưa có lớp khác)</option>')+'</select>'+
        '<p id="prMsg" class="sf-field__error" role="alert" hidden></p></div></section>';
    w.querySelector('[data-foot]').innerHTML =
      '<button type="button" class="sf-btn sf-btn--secondary" data-pr-cancel>Đóng</button>'+
      '<button type="button" id="prRun" class="sf-btn sf-btn--primary">Xác Nhận Lên Lớp</button>';
    w.querySelector('[data-pr-cancel]').onclick = function(){ closeW(w); };
    w.querySelectorAll('[data-pr]').forEach(function(cb){
      cb.onchange = function(){
        var id = cb.getAttribute('data-pr');
        var row = _pr.rows.find(function(x){ return String(x.hv.id)===String(id); });
        if(row) row.pick = cb.checked;
        msgOf(w.querySelector('#prMsg'), '');
      };
    });
    w.querySelector('#prTarget').onchange = function(){ this.removeAttribute('aria-invalid'); msgOf(w.querySelector('#prMsg'), ''); };
    w.querySelector('#prRun').onclick = function(){ runPromote(w, lop); };
    ic();
  }

  /* [FIX_PLAN_2 B11 — JS-45] Trước đây "Lên Lớp" chạy 3 lệnh REST tuần tự ĐỘC LẬP cho từng học
     viên (ghi danh lớp mới → ghi nhật ký → xoá khỏi lớp cũ) — nếu bước 3 lỗi, học viên kẹt VỪA có
     ở lớp mới VỪA có ở lớp cũ, nhật ký lên lớp đã ghi nhưng không có gì tự dọn lại (không rollback).
     Bộ đếm trùng ("have") cũng chỉ là 1 snapshot đọc TRƯỚC vòng lặp, không re-check tại thời điểm
     ghi — 2 người bấm "Lên Lớp" gần như đồng thời có thể tạo trùng học viên ở lớp đích. Đã chuyển
     toàn bộ vòng lặp sang RPC gl_promote_students() (SQL-25, PHẦN 15) — chạy trong ĐÚNG 1 transaction
     phía server, tự kiểm tra trùng NGAY tại thời điểm ghi (không phải theo snapshot cũ), và có lưới
     an toàn UNIQUE INDEX (giao_ly_hoc_vien_lop_member_uidx) chặn trùng thật ở tầng CSDL. Không còn
     cần "dropCols" (workaround dò cột thiếu qua lỗi 42703 của schema cũ) — RPC viết thẳng theo đúng
     schema hiện có, không có khái niệm lệch cột giữa các lần chạy trong CÙNG 1 phiên. */
  async function runPromote(w, lop){
    var msg = w.querySelector('#prMsg'), sel = w.querySelector('#prTarget');
    function bad(t, f){ msgOf(msg, t); if(f){ f.setAttribute('aria-invalid','true'); f.focus(); } }
    msgOf(msg, ''); sel.removeAttribute('aria-invalid');
    var target = (sel||{}).value || '';
    if(!target){ bad('Vui lòng chọn lớp đích.', sel); return; }
    var picked = _pr.rows.filter(function(x){ return x.pick; });
    if(!picked.length){ bad('Chưa chọn học viên nào.'); return; }
    var s = sb(); if(!s){ bad('Chưa cấu hình kết nối dữ liệu.'); return; }
    var btn = w.querySelector('#prRun'); if(btn.disabled) return; btn.disabled = true; btn.classList.add('is-loading'); btn.textContent = 'Đang xử lý…';

    var lopMoi = _pr.lops.find(function(x){ return String(x.id)===String(target); }) || null;
    var tenLopMoi = (lopMoi && (lopMoi.ten_lop||'')) || '';

    var students = picked.map(function(x){
      var r = x.hv;
      return {
        id: r.id, member_id: r.member_id || null, household_id: r.household_id || null,
        ten_thanh: r.ten_thanh || null, ho_ten: nameOf(r), ngay_sinh: r.ngay_sinh || null,
        giao_khu: r.giao_khu || null, to: r.to || null, ghi_chu: r.ghi_chu || null,
        dtb: Math.round(x.dtb*10)/10, absent: Math.round(x.absent*1000)/1000, pass: !!x.pass
      };
    });

    var res = await s.rpc('gl_promote_students', { p_lop_cu_id: lop.id, p_lop_moi_id: target, p_students: students });
    if(res.error){
      bad('Lên lớp thất bại: '+res.error.message+'. Không có học viên nào bị thay đổi (transaction đã cuộn ngược, không kẹt nửa chừng).');
      console.error(res.error);
      T('Lên lớp thất bại: '+res.error.message,'warning');
      btn.disabled=false; btn.classList.remove('is-loading'); btn.textContent='Xác Nhận Lên Lớp';
      return;
    }
    var moved = (res.data && res.data.moved) || 0;
    var skip = (res.data && res.data.skipped) || 0;
    if(!moved){ bad('Không có học viên nào được chuyển'+(skip?(' (đã có '+skip+' em trong lớp đích)'):'')+'.'); btn.disabled=false; btn.classList.remove('is-loading'); btn.textContent='Xác Nhận Lên Lớp'; return; }

    T('Đã chuyển '+moved+' học viên lên lớp '+tenLopMoi+' thành công.'+(skip?(' Bỏ qua '+skip+' em đã có sẵn.'):''),'success');
    try{ if(typeof window.loadGiaoLyTabs==='function') await window.loadGiaoLyTabs(true); }catch(_){ }
    try{ window.renderGiaoLy(); }catch(_){ }
    closeW(w);
  }

  /* ================= B. ĐỒNG BỘ BÍ TÍCH VÀO SỔ GIÁO XỨ ================= */
  var SAC = {
    rua_toi:  { label:'Rửa Tội',   col:'ngay_rua_toi' },
    thanh_the:{ label:'Thánh Thể', col:'ngay_thanh_the' },
    them_suc: { label:'Thêm Sức',  col:'ngay_them_suc' }
  };
  var _sy = { rows:[], key:'rua_toi', date:'' };

  var SY_HINT = 'Bấm “Xem trước” để tải danh sách sẽ ghi vào sổ giáo xứ.';
  function openSacSync(){
    var lop = window.__glLop;
    if(!isBHG()){ T('Chỉ Admin / Ban Hành Giáo được đồng bộ bí tích.','warning'); return; }
    if(!lop){ T('Chưa chọn lớp.','warning'); return; }
    var today = new Date().toISOString().slice(0,10);
    var w = overlay('gxSacSyncModal','⛪ Đồng Bộ Bí Tích Vào Sổ Hộ — '+esc(lop.ten_lop||''),
      '<section class="sf-form-section"><div class="sf-form-grid">'+
        '<div class="sf-field"><label class="sf-label" for="sySac">Loại bí tích</label>'+
          '<select id="sySac" class="sf-select">'+
            '<option value="rua_toi">Rửa Tội</option><option value="thanh_the">Thánh Thể</option><option value="them_suc">Thêm Sức</option>'+
          '</select></div>'+
        '<div class="sf-field"><label class="sf-label" for="syDate">Ngày lãnh nhận</label>'+
          '<input id="syDate" type="date" value="'+today+'" class="sf-input" aria-describedby="syDateErr">'+
          '<p id="syDateErr" class="sf-field__error" role="alert" hidden>Vui lòng chọn ngày lãnh nhận.</p></div>'+
      '</div></section>'+
      '<section class="sf-form-section"><div id="syPreview" aria-live="polite"><p class="sf-field__hint">'+SY_HINT+'</p></div>'+
      '<p id="syMsg" class="sf-field__error" role="alert" hidden></p></section>',
      '<button type="button" class="sf-btn sf-btn--secondary" data-sy-cancel>Đóng</button>'+
      '<button type="button" id="syPrev" class="sf-btn sf-btn--secondary">Xem Trước</button>'+
      '<button type="button" id="sySave" class="sf-btn sf-btn--primary" disabled>Ghi Vào Sổ</button>',
      'sf-modal--lg');
    w.querySelector('[data-sy-cancel]').onclick = function(){ closeW(w); };
    w.querySelector('#syPrev').onclick = function(){ loadSacPreview(w, lop); };
    w.querySelector('#sySave').onclick = function(){ saveSacSync(w); };
    /* đổi loại bí tích / ngày sau khi xem trước → danh sách cũ không còn đúng: xóa xem trước, phải bấm Xem Trước lại */
    function stale(){
      _sy.rows = [];
      w.querySelector('#sySave').disabled = true;
      w.querySelector('#syPreview').innerHTML = '<p class="sf-field__hint">'+SY_HINT+'</p>';
      w.querySelector('#syDate').removeAttribute('aria-invalid'); hide(w.querySelector('#syDateErr'), true);
      msgOf(w.querySelector('#syMsg'), '');
    }
    w.querySelector('#sySac').onchange = stale;
    w.querySelector('#syDate').oninput = stale;
  }

  async function loadSacPreview(w, lop){
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    var dateEl = w.querySelector('#syDate'), prevBtn = w.querySelector('#syPrev'), saveBtn = w.querySelector('#sySave');
    if(prevBtn.disabled) return;
    _sy.key = w.querySelector('#sySac').value;
    _sy.date = dateEl.value;
    var box = w.querySelector('#syPreview');
    msgOf(w.querySelector('#syMsg'), ''); saveBtn.disabled = true; _sy.rows = [];
    if(!_sy.date){ dateEl.setAttribute('aria-invalid','true'); hide(w.querySelector('#syDateErr'), false); dateEl.focus(); return; }
    dateEl.removeAttribute('aria-invalid'); hide(w.querySelector('#syDateErr'), true);
    prevBtn.disabled = true; prevBtn.classList.add('is-loading');
    box.innerHTML = loading('Đang tải…');
    function done(){ prevBtn.disabled = false; prevBtn.classList.remove('is-loading'); }

    var rHV = await s.from('giao_ly_hoc_vien').select('*').eq('lop_id', lop.id).limit(500);
    if(w._closed) return;
    if(rHV.error){ box.innerHTML = alertErr('Lỗi tải học viên: '+esc(rHV.error.message)); done(); return; }
    var hv = (rHV.data||[]).filter(function(r){ return r.member_id; });
    if(!hv.length){ box.innerHTML = '<p class="sf-field__hint">Không có học viên nào liên kết với sổ giáo xứ (thiếu member_id).</p>'; done(); return; }

    var col = SAC[_sy.key].col;
    var rM = await s.from('household_members').select('*').in('id', hv.map(function(r){ return r.member_id; }));
    if(w._closed) return;
    if(rM.error){ box.innerHTML = alertErr('Lỗi tải sổ giáo xứ: '+esc(rM.error.message)); done(); return; }
    var byId = {}; (rM.data||[]).forEach(function(m){ byId[String(m.id)] = m; });

    _sy.rows = hv.map(function(r){
      var m = byId[String(r.member_id)] || null;
      var cur = m ? (m[col]||null) : null;
      return { hv:r, mem:m, cur:cur, over:false };
    }).filter(function(x){ return !!x.mem; });

    var fresh = _sy.rows.filter(function(x){ return !x.cur; });
    var dup   = _sy.rows.filter(function(x){ return !!x.cur; });

    box.innerHTML =
      '<h3 class="sf-form-section__title sf-lop__title--ok">Sẽ ghi mới ('+fresh.length+')</h3>'+
      (fresh.length ? '<div class="sf-table-wrap" style="--sf-table-h:220px"><table class="sf-table sf-table--striped sf-table--sticky sf-table--compact"><thead><tr><th scope="col">Học Viên</th></tr></thead><tbody>'+
          fresh.map(function(x){ return '<tr><td>'+'<span data-no-i18n>'+esc(((x.mem.saint_name?x.mem.saint_name+' ':'')+(x.mem.full_name||'')).trim())+'</span>'+'</td></tr>'; }).join('')+'</tbody></table></div>'
        : '<p class="sf-field__hint">Không có ai.</p>')+
      '<h3 class="sf-form-section__title sf-lop__title--bad sf-lop__gap">⚠️ Đã có ngày '+esc(SAC[_sy.key].label)+' ('+dup.length+') — mặc định BỎ QUA</h3>'+
      (dup.length ? '<div class="sf-lop__dup">'+dup.map(function(x){
          return '<label class="sf-check">'+
            '<input type="checkbox" data-sy-over="'+esc(x.mem.id)+'" class="sf-check__input">'+
            '<span>'+'<span data-no-i18n>'+esc(((x.mem.saint_name?x.mem.saint_name+' ':'')+(x.mem.full_name||'')).trim())+'</span>'+' <span class="sf-field__hint">(hiện: '+esc(String(x.cur).slice(0,10))+')</span> — Ghi đè</span></label>';
        }).join('')+'</div>' : '<p class="sf-field__hint">Không có ai.</p>');

    box.querySelectorAll('[data-sy-over]').forEach(function(cb){
      cb.onchange = function(){
        var id = cb.getAttribute('data-sy-over');
        var row = _sy.rows.find(function(x){ return String(x.mem.id)===String(id); });
        if(row) row.over = cb.checked;
      };
    });
    saveBtn.disabled = false; done();
  }

  /* [ĐỢT 4-5 — A13.2] `col` (ngay_rua_toi/ngay_thanh_the/ngay_them_suc) KHÔNG BAO GIỜ tồn tại
     trên household_members — trước đây luôn ghi lỗi "Could not find the '...' column" rồi ÂM
     THẦM bỏ qua ngày lãnh nhận, chỉ còn giữ được dòng chữ "sacraments" (mất hẳn ngày cụ thể).
     Bỏ hẳn cột ma đó — thay vào đó, với Rửa Tội/Thêm Sức (2 loại CÓ sổ bộ tương ứng), tự thêm
     1 dòng vào đúng book_baptisms/book_confirmations (chỉ khi household_member_id CHƯA có dòng
     "active" nào, tránh trùng lặp nếu bấm đồng bộ nhiều lần) — giữ đúng ngày lãnh nhận thật.
     Thánh Thể (Rước Lễ Lần Đầu) không có sổ bộ riêng trong 6 Sổ Bộ Bí Tích chuẩn — chỉ còn cập
     nhật dòng chữ sacraments như trước, không mất tính năng nào so với hiện tại. */
  var SAC_BOOK_TABLE = { rua_toi:'book_baptisms', them_suc:'book_confirmations' };
  async function saveSacSync(w){
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    var msg = w.querySelector('#syMsg'); msgOf(msg, '');
    var label = SAC[_sy.key].label, bookTable = SAC_BOOK_TABLE[_sy.key] || null;
    var todo = _sy.rows.filter(function(x){ return !x.cur || x.over; });
    var skip = _sy.rows.length - todo.length;
    if(!todo.length){ msgOf(msg, 'Không có bản ghi nào để cập nhật.'); return; }
    var btn = w.querySelector('#sySave'); if(btn.disabled) return; btn.disabled = true; btn.classList.add('is-loading'); btn.textContent = 'Đang ghi…';

    var done = 0, fail = 0, lastErr = '', bookAdded = 0;
    for(var i=0;i<todo.length;i++){
      var x = todo[i];
      var sacs = String(x.mem.sacraments||'');
      if(sacs.indexOf(label) < 0) sacs = sacs ? (sacs+', '+label) : label;
      var r = await s.from('household_members').update({ sacraments: sacs }).eq('id', x.mem.id);
      if(r.error){ fail++; lastErr = r.error.message; continue; }
      done++;
      if(bookTable){
        try{
          var chk = await s.from(bookTable).select('id').eq('household_member_id', x.mem.id).eq('status','active').limit(1);
          if(!chk.error && (!chk.data || !chk.data.length)){
            var payload2 = { source:'family', household_member_id: x.mem.id, full_name: x.mem.full_name||'', saint_name: x.mem.saint_name||'', gender: x.mem.gender||null, birth_date: x.mem.birth_date||x.mem.dob||null, zone: x.hv.giao_khu||null, group_unit: x.hv.to||null };
            if(bookTable==='book_baptisms') payload2.baptism_date = _sy.date; else payload2.confirmation_date = _sy.date;
            var ins2 = await s.from(bookTable).insert(payload2);
            if(!ins2.error) bookAdded++;
          }
        }catch(_){ }
      }
    }
    btn.disabled = false; btn.classList.remove('is-loading'); btn.textContent = 'Ghi Vào Sổ';
    if(fail){ msgOf(msg, 'Cập nhật '+done+', bỏ qua '+skip+', lỗi '+fail+': '+lastErr); T('Có '+fail+' bản ghi lỗi.','error'); }
    else { T('Cập nhật '+done+', bỏ qua '+skip+(bookTable?('. Đã thêm '+bookAdded+' dòng vào Sổ Bộ Bí Tích'):'')+'.','success'); closeW(w); }
  }

  /* ================= CHÈN NÚT ================= */
  function injectBtns(){
    var card = D.getElementById('glStudentCard'); if(!card) return;
    if(!window.__glLop) { var oldArea = D.getElementById('gxPromoteArea'); if(oldArea) oldArea.remove(); return; }
    if(!isBGL() && !isBHG()) { var o2 = D.getElementById('gxPromoteArea'); if(o2) o2.remove(); return; }
    var area = D.getElementById('gxPromoteArea');
    if(!area){
      area = D.createElement('div');
      area.id = 'gxPromoteArea';
      area.className = 'sf-lop__actions';
      card.appendChild(area);
    } else if(area.parentNode !== card){ card.appendChild(area); }
    var want = (isBGL()?'p':'')+(isBHG()?'s':'');
    if(area.getAttribute('data-want') === want) return;
    area.setAttribute('data-want', want);
    area.innerHTML =
      (isBGL() ? '<button type="button" id="gxBtnPromote" class="sf-btn sf-btn--primary">🔄 Lên Lớp Tự Động</button>' : '')+
      (isBHG() ? '<button type="button" id="gxBtnSacSync" class="sf-btn sf-btn--secondary">⛪ Đồng Bộ Bí Tích Vào Sổ Hộ</button>' : '')+
      '<p class="sf-field__hint sf-lop__note">Lên lớp giữ nguyên dữ liệu năm cũ. Đồng bộ bí tích ghi vào sổ giáo xứ, người đã có ngày sẽ bị bỏ qua trừ khi tick ghi đè.</p>';
    var b1 = D.getElementById('gxBtnPromote'); if(b1) b1.onclick = function(){ openPromote(); };
    var b2 = D.getElementById('gxBtnSacSync'); if(b2) b2.onclick = function(){ openSacSync(); };
    ic();
  }
  setInterval(injectBtns, 800);
  window.gxOpenPromote = openPromote;
  window.gxOpenSacSync = openSacSync;
})();
