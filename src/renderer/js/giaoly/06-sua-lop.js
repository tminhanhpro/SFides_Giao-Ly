(function(){
  'use strict';
  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  var INPUT = 'h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[15px] outline-none focus:border-parish-blue';
  var LABEL = 'mb-1 block text-[13px] font-medium';
  var NGANH = ['Chiên Con','Ấu Nhi','Thiếu Nhi','Nghĩa Sĩ','Hiệp Sĩ','Dự Tòng','Hôn Nhân'];

  function ensureModal(){
    if(document.getElementById('editClassModal')) return;
    var d = document.createElement('div');
    d.innerHTML = (
      '<div id="editClassModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="glEditClassClose(event)">'+
      '<form id="editClassForm" class="my-8 w-full max-w-md overflow-hidden rounded-xl bg-parish-surface shadow-2xl">'+
        '<div class="flex items-center justify-between bg-parish-blue px-5 py-4">'+
          '<h3 class="pr-4 text-[17px] font-bold text-white">Sửa Thông Tin Lớp Giáo Lý</h3>'+
          '<button type="button" onclick="glEditClassClose()" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div class="space-y-4 p-5">'+
          '<label class="block"><span class="'+LABEL+'">Tên lớp <span class="text-parish-danger">*</span></span><input id="ecTenLop" class="'+INPUT+'" placeholder="Ví dụ: Thiếu Nhi 1A"></label>'+
          '<label class="block"><span class="'+LABEL+'">Năm học</span><input id="ecNienKhoa" class="'+INPUT+'"></label>'+
          '<label class="block"><span class="'+LABEL+'">Ngành</span><select id="ecNganh" class="'+INPUT+'">'+NGANH.map(function(n){return '<option value="'+n+'">'+n+'</option>';}).join('')+'</select></label>'+
          '<div class="grid grid-cols-2 gap-4">'+
            '<label class="block"><span class="'+LABEL+'">Khối</span><input id="ecKhoi" class="'+INPUT+'" placeholder="Khối 1"></label>'+
            '<label class="block"><span class="'+LABEL+'">Thứ tự</span><input id="ecThuTu" type="number" class="'+INPUT+'"></label>'+
          '</div>'+
          '<p id="ecError" class="hidden text-[12px] font-medium text-parish-danger"></p>'+
        '</div>'+
        '<div class="flex gap-3 border-t border-parish-border p-5">'+
          '<button type="button" onclick="glEditClassClose()" class="h-10 flex-1 rounded-md border border-parish-border text-[14px] font-semibold hover:bg-muted">Hủy</button>'+
          '<button type="submit" id="ecSubmit" class="h-10 flex-1 rounded-md bg-parish-gold text-[14px] font-semibold text-white hover:opacity-90">Lưu Thay Đổi</button>'+
        '</div>'+
      '</form></div>').trim();
    document.body.appendChild(d.firstElementChild);
    document.getElementById('editClassForm').onsubmit = submitEdit;
  }
  /* [VÁ #16 — A6, sửa lại] Cùng lỗi logic ngược như glCloseModal ở trên — đổi sang chặn tuyệt đối
     khi có truyền event (chỉ backdrop truyền), nút ✕/Huỷ gọi không kèm event vẫn đóng bình thường. */
  window.glEditClassClose = function(ev){
    if(ev) return;
    var e = document.getElementById('editClassModal'); if(e){ e.classList.add('hidden'); e.classList.remove('flex'); }
  };

  function openEdit(){
    if(!isBGL()){ T('Bạn không có quyền sửa lớp.','warning'); return; }
    var lop = window.__glLop;
    if(!lop){ T('Chưa chọn lớp để sửa.','warning'); return; }
    ensureModal();
    document.getElementById('ecTenLop').value = lop.ten_lop || '';
    document.getElementById('ecNienKhoa').value = lop.nien_khoa || lop.nam_hoc || '2025-2026';
    var sel = document.getElementById('ecNganh');
    sel.value = lop.nganh || NGANH[0];
    if(sel.value !== (lop.nganh||NGANH[0]) && lop.nganh){
      sel.insertAdjacentHTML('beforeend','<option value="'+esc(lop.nganh)+'">'+esc(lop.nganh)+'</option>');
      sel.value = lop.nganh;
    }
    document.getElementById('ecKhoi').value = lop.khoi || '';
    document.getElementById('ecThuTu').value = (lop.thu_tu==null?1:lop.thu_tu);
    document.getElementById('ecError').classList.add('hidden');
    var m = document.getElementById('editClassModal'); m.classList.remove('hidden'); m.classList.add('flex');
    ic();
    setTimeout(function(){ try{ document.getElementById('ecTenLop').focus(); }catch(_){ } }, 60);
  }
  window.glOpenEditClass = openEdit;

  async function submitEdit(ev){
    ev.preventDefault();
    var errEl = document.getElementById('ecError');
    var lop = window.__glLop; if(!lop){ T('Chưa chọn lớp.','warning'); return false; }
    var ten = (document.getElementById('ecTenLop').value||'').trim();
    if(!ten){ errEl.textContent='Vui lòng nhập tên lớp.'; errEl.classList.remove('hidden'); return false; }
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return false; }
    var btn = document.getElementById('ecSubmit'); btn.disabled = true;
    var nk = (document.getElementById('ecNienKhoa').value||'').trim() || '2025-2026';
    var payload = {
      ten_lop: ten,
      nien_khoa: nk,
      nam_hoc: nk,
      nganh: document.getElementById('ecNganh').value,
      khoi: (document.getElementById('ecKhoi').value||'').trim() || null,
      thu_tu: parseInt(document.getElementById('ecThuTu').value||'1',10) || 1
    };
    var r = await s.from('giao_ly_lop').update(payload).eq('id', lop.id).select().single();
    for(var guard=0; guard<5 && r.error; guard++){
      var m = /Could not find the '([^']+)' column/i.exec(r.error.message||'');
      if(!m || !(m[1] in payload)) break;
      delete payload[m[1]];
      r = await s.from('giao_ly_lop').update(payload).eq('id', lop.id).select().single();
    }
    btn.disabled = false;
    if(r.error){
      errEl.textContent = 'Không lưu được thay đổi: '+r.error.message; errEl.classList.remove('hidden');
      T('Không lưu được thay đổi: '+r.error.message,'error'); return false;
    }
    window.glEditClassClose();
    T('Đã cập nhật thông tin lớp','success');
    if(r.data) window.__glLop = r.data;
    if(typeof window.loadGiaoLyTabs === 'function') await window.loadGiaoLyTabs(true);
    return false;
  }

  /* Chèn nút "Sửa Lớp" vào thanh tab (giữ nguyên UI cũ, chỉ thêm) */
  function injectBtn(){
    if(!isBGL() && !isGLV()) return;
    var ref = document.getElementById('glBtnCreateClass');
    var before = null;
    if(!ref){ before = document.getElementById('glBtnAssignGLV') || document.getElementById('glBtnDeleteClass'); }
    if(!ref && !before) return;
    if(document.getElementById('glBtnEditClass')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'glBtnEditClass';
    b.className = 'h-9 rounded-md border border-slate-800 dark:border-white px-3 text-[13px] font-semibold text-foreground';
    b.textContent = '✏️ Sửa Lớp';
    b.onclick = openEdit;
    if(ref) ref.insertAdjacentElement('afterend', b);
    else before.insertAdjacentElement('beforebegin', b);
  }
  window.__glInjectEditBtn = injectBtn;
  /* Chèn lại ngay lập tức khi thanh tab được vẽ lại (tránh nút bị mất rồi hiện lại khi đổi lớp) */
  try{
    var mo = new MutationObserver(function(){ injectBtn(); });
    var startObs = function(){
      var bar = document.getElementById('glTabsBar');
      if(bar){ mo.observe(bar, { childList:true, subtree:true }); injectBtn(); return true; }
      return false;
    };
    if(!startObs()){ var iv = setInterval(function(){ if(startObs()) clearInterval(iv); }, 300); }
  }catch(_){ setInterval(injectBtn, 800); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', injectBtn); else injectBtn();
})();
