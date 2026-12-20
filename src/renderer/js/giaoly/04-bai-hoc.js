(function(){
  'use strict';
  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function missingCol(err, col){ var msg = String((err&&err.message)||''); return msg.indexOf(col)>=0 && /column|schema cache/i.test(msg); }
  /* Luật kiểm tra tách theo loại câu: tn / ds cần đáp án; tl chỉ cần nội dung */
  function validateItem(it){
    var errs = [];
    var loai = String(it.loai||'tn');
    if(!String(it.noi_dung||'').trim()) errs.push('Thiếu nội dung câu hỏi');
    if(loai !== 'tl'){
      var n = ['A','B','C','D'].filter(function(k){ return String(it[k]||'').trim(); }).length;
      if(loai === 'ds'){
        if(n < 2) errs.push('Câu đúng/sai cần 2 đáp án Đúng và Sai');
      } else if(n < 2) errs.push('Câu trắc nghiệm cần ít nhất 2 đáp án (A. / B. hoặc 1. / 2.)');
      if(!it.correct) errs.push('Chưa đánh dấu đáp án đúng (dùng * hoặc dòng "Đáp án: B")');
      else if(!String(it[it.correct]||'').trim()) errs.push('Đáp án đúng '+it.correct+' đang trống');
    }
    it.errors = errs;
    return errs;
  }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function isGLV(){ try{ return !!(window.isGLV && window.isGLV()); }catch(_){ return false; } }
  function cu(){ return window.currentUser || null; }
  function canEdit(){ return isBGL() || isGLV(); }
  function todayISO(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function vn(iso){ if(!iso) return ''; var p=String(iso).slice(0,10).split('-'); return p.length===3 ? (p[2]+'/'+p[1]+'/'+p[0]) : String(iso); }

  var INPUT = 'h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[15px] outline-none focus:border-parish-blue';
  var LABEL = 'mb-1 block text-[13px] font-medium';

  var _chan = null, _chanLop = null, _shellLop = null, _rows = [];

  function shell(lop){
    var el = document.getElementById('glLessonCard'); if(!el) return null;
    if(_shellLop === String(lop && lop.id) && el.querySelector('#glLessonBody')) return el;
    _shellLop = String(lop && lop.id);
    el.innerHTML =
      '<div class="mb-3 flex flex-wrap items-center justify-between gap-2">'+
        '<h3 class="flex items-center gap-2 text-base font-bold text-parish-blue"><i data-lucide="book-open" class="h-5 w-5"></i>Bài Học</h3>'+
        '<div class="flex flex-wrap items-center gap-2">'+
          (canEdit()&&lop ? '<button type="button" id="glBtnAddLesson" class="bg-parish-power/10 text-parish-power hover:bg-parish-power/20 text-[18px] font-medium px-3 py-1.5 rounded-md">+ Thêm Bài Học</button>' : '')+

        '</div>'+
      '</div>'+
      '<div id="glLessonBody"><p class="text-[13px] text-muted-foreground">Đang tải bài học...</p></div>';
    var b1 = document.getElementById('glBtnAddLesson'); if(b1) b1.onclick = function(){ openLessonModal(null); };
    var b2 = document.getElementById('glBtnPrintLessons'); if(b2) b2.onclick = printLessons;
    ic();
    return el;
  }

  function paint(lop, err){
    var body = document.getElementById('glLessonBody'); if(!body) return;
    if(err){ body.innerHTML = '<p class="text-[13px] text-parish-danger">Lỗi tải bài học: '+esc(err.message||err)+'</p>'; return; }
    var t = todayISO();
    var today = _rows.filter(function(r){ return String(r.ngay_hoc||'').slice(0,10) === t; });
    var recent = _rows.slice().sort(function(a,b){ return String(b.ngay_hoc||'').localeCompare(String(a.ngay_hoc||'')); }).slice(0,5);

    var html = '';
    if(today.length){
      html += '<div class="space-y-2">'+ today.map(function(r){
        return '<div class="rounded-md border border-parish-border bg-muted/40 p-3">'+
          '<p class="text-[13px] font-semibold text-parish-blue">'+esc(r.tieu_de||'(Không tiêu đề)')+' <span class="text-[12px] font-normal text-muted-foreground">— '+esc(vn(r.ngay_hoc))+'</span></p>'+
          (r.noi_dung ? '<p class="mt-1 whitespace-pre-line text-[13px]">'+esc(r.noi_dung)+'</p>' : '')+
        '</div>';
      }).join('') + '</div>';
    } else {
      html += '<p class="text-[18px] text-muted-foreground">Chưa có bài học cho hôm nay.</p>';
    }
    html += '<div class="mt-4"><p class="mb-2 text-[13px] font-semibold">5 bài học gần nhất</p>';
    html += recent.length
      ? '<div class="overflow-x-auto"><table class="w-full text-left text-[13px]"><thead><tr class="border-b border-parish-border text-[12px] text-muted-foreground"><th class="py-2 pr-3">Ngày</th><th class="py-2 pr-3">Tiêu đề</th><th class="py-2">Nội dung</th>'+(canEdit()?'<th class="w-24 py-2 text-center">Thao Tác</th>':'')+'</tr></thead><tbody>'+
        recent.map(function(r){
          return '<tr class="border-b border-parish-border/60"><td class="py-2 pr-3 whitespace-nowrap">'+esc(vn(r.ngay_hoc))+'</td><td class="py-2 pr-3 font-medium">'+esc(r.tieu_de||'')+'</td><td class="py-2 text-muted-foreground">'+esc((r.noi_dung||'').slice(0,120))+'</td>'+
            (canEdit()
              ? '<td class="py-2 text-center whitespace-nowrap">'+
                  '<button type="button" data-gl-ls-edit="'+esc(r.id)+'" title="Sửa bài học" class="pen text-parish-gold hover:bg-parish-gold/10 p-1.5 rounded-md"><i data-lucide="pen" class="h-4 w-4"></i></button>'+
                  '<button type="button" data-gl-ls-del="'+esc(r.id)+'" title="Xoá bài học" class="text-parish-danger hover:bg-parish-danger/10 p-1.5 rounded-md ml-1"><i data-lucide="trash-2" class="h-4 w-4"></i></button>'+
                '</td>'
              : '')+
          '</tr>';
        }).join('')+'</tbody></table></div>'
      : '<p class="text-[12px] text-muted-foreground">Chưa có bài học nào.</p>';
    html += '</div>';
    body.innerHTML = html;
    ic();
  }

  async function renderLessons(){
    var lop = window.__glLop || null;
    if(!shell(lop)) return;
    if(!lop){ var b=document.getElementById('glLessonBody'); if(b) b.innerHTML='<p class="text-[13px] text-muted-foreground">Chưa chọn lớp.</p>'; return; }
    var s = sb(); if(!s){ paint(lop, new Error('Chưa cấu hình kết nối dữ liệu.')); return; }
    var r = await s.from('giao_ly_bai_hoc').select('*').eq('lop_id', lop.id).order('ngay_hoc', { ascending:false }).limit(200);
    if(r.error){ paint(lop, r.error); return; }
    _rows = r.data || [];
    paint(lop, null);
  }

  function subscribe(lop){
    var s = sb(); if(!s) return;
    var id = lop ? String(lop.id) : '';
    if(_chanLop === id && _chan) return;
    if(_chan){ try{ s.removeChannel(_chan); }catch(_){ } _chan = null; }
    _chanLop = id;
    if(!id) return;
    try{
      _chan = s.channel('gl_bai_hoc_'+id)
        .on('postgres_changes', { event:'*', schema:'public', table:'giao_ly_bai_hoc', filter:'lop_id=eq.'+id }, function(){ renderLessons(); })
        .subscribe();
    }catch(e){ console.warn('[GL] realtime', e); }
  }

  /* ---------- Modal thêm bài học ---------- */
  function ensureModal(){
    if(document.getElementById('lessonModal')) return;
    var d = document.createElement('div');
    d.innerHTML = (
      '<div id="lessonModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="glLessonCloseModal(event)">'+
      '<form id="lessonForm" class="my-8 w-full max-w-md overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
        '<div class="flex items-center justify-between bg-parish-blue px-5 py-4">'+
          '<h3 class="pr-4 text-[17px] font-bold text-white">Thêm Bài Học</h3>'+
          '<button type="button" onclick="glLessonCloseModal()" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div class="space-y-4 p-5">'+
          '<label class="block"><span class="'+LABEL+'">Ngày</span><input id="lsDate" type="date" class="'+INPUT+'"></label>'+
          '<label class="block"><span class="'+LABEL+'">Tiêu đề <span class="text-parish-danger">*</span></span><input id="lsTitle" class="'+INPUT+'" placeholder="Ví dụ: Bài 5 — Bí tích Thánh Thể"></label>'+
          '<label class="block"><span class="'+LABEL+'">Nội dung</span><textarea id="lsContent" rows="6" class="w-full rounded-md border border-parish-border bg-parish-surface p-3 text-[15px] outline-none focus:border-parish-blue"></textarea></label>'+
          '<p id="lsError" class="hidden text-[12px] font-medium text-parish-danger"></p>'+
        '</div>'+
        '<div class="border-t border-parish-border p-5">'+
          '<button type="submit" id="lsSubmit" class="bg-parish-green text-white h-10 text-[14px] font-semibold w-full rounded-md hover:opacity-90">💾 Lưu</button>'+
        '</div>'+
      '</form></div>').trim();
    document.body.appendChild(d.firstElementChild);
    document.getElementById('lessonForm').onsubmit = submitLesson;
  }
  /* [VÁ #16 — A6, sửa lại] Cùng lỗi logic ngược (cho phép đóng khi bấm ĐÚNG nền) như glCloseModal. */
  window.glLessonCloseModal = function(ev){
    if(ev) return;
    var e = document.getElementById('lessonModal'); if(e){ e.classList.add('hidden'); e.classList.remove('flex'); }
  };
  var _lsEditId = null;
  function openLessonModal(row){
    if(!canEdit()){ T('Bạn không có quyền thêm bài học.','warning'); return; }
    if(!window.__glLop){ T('Chưa chọn lớp.','warning'); return; }
    ensureModal();
    _lsEditId = row ? row.id : null;
    document.querySelector('#lessonModal h3').textContent = row ? 'Sửa Bài Học' : 'Thêm Bài Học';
    document.getElementById('lsSubmit').innerHTML = row ? '💾 Cập Nhật' : '💾 Lưu';
    document.getElementById('lsDate').value = row ? String(row.ngay_hoc||'').slice(0,10) : todayISO();
    document.getElementById('lsTitle').value = row ? (row.tieu_de||'') : '';
    document.getElementById('lsContent').value = row ? (row.noi_dung||'') : '';
    document.getElementById('lsError').classList.add('hidden');
    var m = document.getElementById('lessonModal'); m.classList.remove('hidden'); m.classList.add('flex');
    ic();
    setTimeout(function(){ try{ document.getElementById('lsTitle').focus(); }catch(_){ } }, 60);
  }

  async function submitLesson(ev){
    ev.preventDefault();
    var errEl = document.getElementById('lsError');
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return false; }
    var title = (document.getElementById('lsTitle').value||'').trim();
    if(!title){ errEl.textContent='Vui lòng nhập tiêu đề bài học.'; errEl.classList.remove('hidden'); return false; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return false; }
    var u = cu();
    var payload = {
      lop_id: lop.id,
      ngay_hoc: document.getElementById('lsDate').value || todayISO(),
      tieu_de: title,
      noi_dung: (document.getElementById('lsContent').value||'').trim() || null,
      created_by: (u && u.id) || null
    };
    var editing = _lsEditId;
    if(editing) delete payload.created_by;
    var btn = document.getElementById('lsSubmit'); btn.disabled = true;
    async function run(){
      return editing
        ? await s.from('giao_ly_bai_hoc').update(payload).eq('id', editing).select().single()
        : await s.from('giao_ly_bai_hoc').insert(payload).select().single();
    }
    var r = await run();
    for(var g=0; g<4 && r.error; g++){
      var m = /Could not find the '([^']+)' column/i.exec(r.error.message||'');
      if(!m || !(m[1] in payload) || m[1]==='lop_id') break;
      delete payload[m[1]];
      r = await run();
    }
    btn.disabled = false;
    if(r.error){
      var lbl = editing ? 'Cập nhật bài học' : 'Lưu bài học';
      errEl.textContent = lbl+' thất bại: '+r.error.message; errEl.classList.remove('hidden');
      T(lbl+' thất bại: '+r.error.message, 'warning');
      console.error(r.error);
      return false;
    }
    window.glLessonCloseModal();
    T(editing ? 'Đã cập nhật bài học' : 'Đã lưu bài học','success');
    _lsEditId = null;
    renderLessons();
    return false;
  }

  /* ---------- Sửa / Xoá bài học ---------- */
  function findLesson(id){ return _rows.find(function(x){ return String(x.id)===String(id); }) || null; }
  function confirmDeleteLesson(id){
    if(!canEdit()){ T('Bạn không có quyền xoá bài học.','warning'); return; }
    var row = findLesson(id); if(!row){ T('Không tìm thấy bài học.','warning'); return; }
    var host = document.getElementById('lessonDelModal');
    if(host) host.remove();
    var d = document.createElement('div');
    d.innerHTML = (
      '<div id="lessonDelModal" class="modal fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">'+
        '<div class="my-8 w-full max-w-md overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
          '<div class="flex items-center justify-between bg-parish-danger px-5 py-4">'+
            '<h3 class="pr-4 text-[17px] font-bold text-white">Xoá Bài Học</h3>'+
          '</div>'+
          '<div class="p-5"><p class="text-[15px]">Bạn có chắc muốn xoá bài học <b>'+esc(row.tieu_de||'(Không tiêu đề)')+'</b>'+(row.ngay_hoc?(' — '+esc(vn(row.ngay_hoc))):'')+' ? Hành động này không thể hoàn tác.</p></div>'+
          '<div class="flex gap-3 border-t border-parish-border p-5">'+
            '<button type="button" data-ls-no class="h-10 flex-1 rounded-md border border-parish-border text-[14px] font-semibold hover:bg-muted">Hủy</button>'+
            '<button type="button" data-ls-yes class="h-10 flex-1 rounded-md bg-parish-danger text-[14px] font-semibold text-white hover:opacity-90">Xoá</button>'+
          '</div>'+
        '</div>'+
      '</div>').trim();
    var el = d.firstElementChild;
    document.body.appendChild(el);
    el.querySelector('[data-ls-no]').onclick = function(){ el.remove(); };
    el.querySelector('[data-ls-yes]').onclick = async function(){
      var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','warning'); return; }
      if(typeof window.gxGuardDestructive!=='function'){ T('Chưa nạp được hộp xác nhận mật khẩu, nên chưa thể xoá.','error'); return; }
      this.disabled = true;
      var okPw = await window.gxGuardDestructive('Nhập mật khẩu của bạn để xác nhận xoá bài học này.','Xoá bài học');
      if(!okPw){ this.disabled=false; return; }
      var del = await s.from('giao_ly_bai_hoc').delete().eq('id', id);
      if(del.error){ this.disabled=false; T('Xoá bài học thất bại: '+del.error.message,'warning'); console.error(del.error); return; }
      el.remove();
      T('Đã xoá bài học "'+(row.tieu_de||'')+'"','success');
      renderLessons();
    };
    ic();
  }
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-gl-ls-edit],[data-gl-ls-del]') : null;
    if(!t) return;
    var ide = t.getAttribute('data-gl-ls-edit'), idd = t.getAttribute('data-gl-ls-del');
    if(ide){ var row = findLesson(ide); if(row) openLessonModal(row); else T('Không tìm thấy bài học.','warning'); }
    else if(idd){ confirmDeleteLesson(idd); }
  });

  /* ---------- In lịch học A4 ---------- */
  function printLessons(){
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return; }
    var rows = _rows.slice().sort(function(a,b){ return String(b.ngay_hoc||'').localeCompare(String(a.ngay_hoc||'')); });
    var bodyHtml =
      '<div style="font-family:Inter,Arial,sans-serif;color:#111;">'+
        '<table style="width:100%;border-collapse:collapse;font-size:12.5px;">'+
          '<thead><tr>'+
            '<th style="border:1px solid #333;padding:6px;width:22%;text-align:left;">Ngày</th>'+
            '<th style="border:1px solid #333;padding:6px;width:30%;text-align:left;">Tiêu đề</th>'+
            '<th style="border:1px solid #333;padding:6px;text-align:left;">Nội dung</th>'+
          '</tr></thead><tbody>'+
          (rows.length ? rows.map(function(r){
            return '<tr><td style="border:1px solid #333;padding:6px;">'+esc(vn(r.ngay_hoc))+'</td>'+
                   '<td style="border:1px solid #333;padding:6px;">'+esc(r.tieu_de||'')+'</td>'+
                   '<td style="border:1px solid #333;padding:6px;white-space:pre-line;">'+esc(r.noi_dung||'')+'</td></tr>';
          }).join('') : '<tr><td colspan="3" style="border:1px solid #333;padding:10px;text-align:center;">Chưa có bài học.</td></tr>')+
          '</tbody></table>'+
      '</div>';
    if(typeof window.openPrintView !== 'function'){ T('Không tìm thấy khung in.','error'); return; }
    window.openPrintView({
      title:'LỊCH HỌC GIÁO LÝ',
      subtitle:'Lớp: '+(lop.ten_lop||'')+((lop.nien_khoa||lop.nam_hoc)?(' — Năm học '+(lop.nien_khoa||lop.nam_hoc)):'')+' — Ngày in: '+window.gxTodayVN(),
      bodyHtml: bodyHtml
    });
  }

  /* ---------- Hook vào renderGiaoLy ---------- */
  window.glPrintLessonsA4 = printLessons;
  window.glGetLessons = function(){ return _rows.slice(); };
  window.renderGL_glLessonCard = function(lop){
    shell(lop || null);
    subscribe(lop || null);
    renderLessons();
  };
})();
