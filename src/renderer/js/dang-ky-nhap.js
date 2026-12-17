/* 5.3: nhập đơn đăng ký thủ công (mặc định 4). Người nhập là quản trị/trưởng ban nên đơn vào thẳng "chờ xếp lớp". */
(function(){
  'use strict';
  var FIELDS = [['full_name','Họ tên *','text'],['saint_name','Tên thánh','text'],['birth_date','Ngày sinh','date'],['phone','Số điện thoại','tel'],['zone','Giáo khu','text'],['class_level','Lớp mong muốn','text'],['note','Ghi chú','text']];
  var CLS = 'h-9 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[13px]';
  function canAdd(){ return ['admin','truong_ban_giao_ly'].some(function(r){ return (window.currentUser && window.currentUser.role === r) || (window.hasRole && window.hasRole(r)); }); }
  function close(){ var m = document.getElementById('dkNhap'); if(m) m.remove(); }
  function open(){
    close();
    document.body.insertAdjacentHTML('beforeend', '<div id="dkNhap" class="modal fixed inset-0 z-[9500] flex items-center justify-center bg-black/50 p-3"><form class="max-h-[90vh] w-full max-w-md space-y-2 overflow-y-auto rounded-lg bg-parish-surface p-5 shadow-lg">'
      + '<h3 class="text-[15px] font-bold text-parish-blue">Nhập Đơn Đăng Ký</h3>'
      + '<select name="type" class="'+CLS+'"><option value="giao_ly">Giáo lý</option><option value="du_tong">Dự tòng</option></select>'
      + FIELDS.map(function(f){ return '<label class="block text-[13px]">'+f[1]+'<input name="'+f[0]+'" type="'+f[2]+'" class="'+CLS+'"'+(f[0]==='full_name'?' required':'')+'></label>'; }).join('')
      + '<div class="flex justify-end gap-2 pt-1"><button type="button" data-x class="rounded-md border border-parish-border px-4 py-2 text-[13px]">Huỷ</button><button type="submit" class="rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">Lưu đơn</button></div></form></div>');
    var m = document.getElementById('dkNhap'), form = m.querySelector('form');
    m.querySelector('[data-x]').onclick = close;
    form.onsubmit = async function(e){
      e.preventDefault();
      var btn = form.querySelector('[type=submit]'); if(btn.disabled) return;
      var row = { type: form.elements.type.value, status:'approved', lookup_code:'DK' + Date.now().toString(36).toUpperCase() };
      FIELDS.forEach(function(f){ row[f[0]] = form.elements[f[0]].value.trim() || null; });
      if(!row.full_name){ window.toast('Vui lòng nhập họ tên.','warning'); return; }
      btn.disabled = true;
      var r = await window.getSupabase().from('pastoral_registrations').insert(row);
      if(r.error){ btn.disabled = false; window.toast('Lưu thất bại: '+r.error.message,'error'); return; }
      close(); window.toast('Đã lưu đơn đăng ký.','success'); window.dkglLoad();
    };
  }
  /* Mã gốc gọi dkglLoad nội bộ nên gắn nút khi bấm vào tab; nút nằm ngoài #dkglClusters. */
  document.addEventListener('click', function(ev){
    if(!ev.target.closest || !ev.target.closest('[data-gl-section="dangky"]')) return;
    var host = document.getElementById('dkglClusters'), btn = document.getElementById('dkBtnNhap');
    if(host && !btn){ host.insertAdjacentHTML('beforebegin','<button type="button" id="dkBtnNhap" class="mb-3 rounded-md bg-parish-green px-4 py-2 text-[13px] font-semibold text-white">+ Nhập Đơn</button>'); btn = document.getElementById('dkBtnNhap'); btn.onclick = open; }
    if(btn) btn.style.display = canAdd() ? '' : 'none';
  }, true);
})();
