/* 5.3: nhập đơn đăng ký thủ công (mặc định 4). Người nhập là quản trị/trưởng ban nên đơn vào thẳng "chờ xếp lớp". */
(function(){
  'use strict';
  var FIELDS = [['full_name','Họ tên','text'],['saint_name','Tên thánh','text'],['birth_date','Ngày sinh','date'],['phone','Số điện thoại','tel'],['zone','Giáo khu','text'],['class_level','Lớp mong muốn','text'],['note','Ghi chú','text']];
  function canAdd(){ return ['admin','truong_ban_giao_ly'].some(function(r){ return (window.currentUser && window.currentUser.role === r) || (window.hasRole && window.hasRole(r)); }); }
  function close(){ var m = document.getElementById('dkNhap'); if(!m) return; if(m._h) m._h.close('api'); else m.remove(); }
  /* [7.4b] Hộp dùng SfidesModal (6.1): mỗi ô có nhãn thật (for/id), lỗi bắt buộc hiện ngay dưới ô Họ tên, lỗi lưu hiện ở chân hộp,
     bấm Lưu hai lần nhanh chỉ ghi một đơn; lỗi bất ngờ được bắt (nút bật lại). Giữ nguyên: #dkNhap, tên ô (type, full_name…), data-x, [type=submit]. */
  function field(name, label, type, wide){
    var id = 'dkNhap_' + name, req = name === 'full_name';
    return '<div class="sf-field' + (wide ? ' sf-field--wide' : '') + '"><label class="sf-label' + (req ? ' sf-label--req' : '') + '" for="' + id + '">' + label + '</label>'
      + (name === 'note'
        ? '<textarea id="' + id + '" name="' + name + '" class="sf-textarea" rows="3"></textarea>'
        : '<input id="' + id + '" name="' + name + '" type="' + type + '" class="sf-input" autocomplete="off"' + (req ? ' aria-required="true" aria-describedby="dkNhapTenErr"' : '') + '>')
      + (req ? '<p class="sf-field__error" id="dkNhapTenErr" role="alert" hidden></p>' : '') + '</div>';
  }
  function open(){
    close();
    var box = document.createElement('div'), F = {};
    FIELDS.forEach(function(f){ F[f[0]] = f; });
    box.id = 'dkNhap'; box.className = 'sf-modal__box sf-modal--md';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','dkNhapTitle');
    box.innerHTML = '<header class="sf-modal__header"><h2 id="dkNhapTitle" class="sf-modal__title">Nhập Đơn Đăng Ký</h2>'
      + '<button type="button" data-x class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      + '<form id="dkNhapForm" class="sf-modal__body" novalidate><div class="sf-form-grid">'
      +   '<div class="sf-field"><label class="sf-label" for="dkNhap_type">Loại đơn</label><select id="dkNhap_type" name="type" class="sf-select"><option value="giao_ly">Giáo lý</option><option value="du_tong">Dự tòng</option></select></div>'
      +   field.apply(null, F.full_name)
      +   field.apply(null, F.saint_name) + field.apply(null, F.birth_date)
      +   field.apply(null, F.phone) + field.apply(null, F.zone)
      +   field.apply(null, F.class_level)
      +   field('note', F.note[1], F.note[2], true)
      + '</div></form>'
      + '<footer class="sf-modal__footer dk-foot"><p class="sf-field__error dk-foot__err" id="dkNhapErr" role="alert" hidden></p>'
      +   '<button type="button" data-x class="sf-btn sf-btn--secondary">Huỷ</button>'
      +   '<button type="submit" form="dkNhapForm" class="sf-btn sf-btn--primary">Lưu đơn</button></footer>';
    var h = window.SfidesModal.open(box, { focus: '#dkNhap_full_name', onClose: function(){ box._closed = true; } });
    box._h = h;
    var form = box.querySelector('form'), ten = box.querySelector('#dkNhap_full_name'), tenErr = box.querySelector('#dkNhapTenErr'), err = box.querySelector('#dkNhapErr');
    box.querySelectorAll('[data-x]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    function setTenErr(m){ tenErr.textContent = m || ''; tenErr.hidden = !m; if(m) ten.setAttribute('aria-invalid','true'); else ten.removeAttribute('aria-invalid'); }
    function setErr(m){ err.textContent = m || ''; err.hidden = !m; }
    function busy(on){
      box._saving = !!on;
      if(on) box.setAttribute('aria-busy','true'); else box.removeAttribute('aria-busy');
      box.querySelector('[type=submit]').disabled = !!on;
    }
    ten.addEventListener('input', function(){ setTenErr(''); });
    box.addEventListener('input', function(){ setErr(''); });
    box.addEventListener('change', function(){ setErr(''); });
    form.onsubmit = async function(e){
      e.preventDefault();
      if(box._saving || box._closed) return;
      var row = { type: form.elements.type.value, status:'approved', lookup_code:'DK' + Date.now().toString(36).toUpperCase() };
      FIELDS.forEach(function(f){ row[f[0]] = form.elements[f[0]].value.trim() || null; });
      setErr('');
      if(!row.full_name){ setTenErr('Vui lòng nhập họ tên.'); ten.focus(); return; }
      setTenErr('');
      var c = window.getSupabase && window.getSupabase();
      if(!c){ setErr('Chưa kết nối CSDL.'); return; }
      busy(true);
      var r;
      try{ r = await c.from('pastoral_registrations').insert(row); }catch(ex){ r = { error: ex }; }
      if(r.error){ busy(false); setErr('Lưu thất bại: ' + (r.error.message || r.error)); return; }
      close(); window.toast('Đã lưu đơn đăng ký.','success'); window.dkglLoad();
    };
  }
  /* Mã gốc gọi dkglLoad nội bộ nên gắn nút khi bấm vào tab; nút nằm ngoài #dkglClusters. */
  document.addEventListener('click', function(ev){
    if(!ev.target.closest || !ev.target.closest('[data-gl-section="dangky"]')) return;
    var host = document.getElementById('dkglClusters'), btn = document.getElementById('dkBtnNhap'), acts = document.getElementById('dkHeadActions');
    if(host && !btn){
      /* 7.4a: nút nằm trong đầu trang #dkHeadActions (nếu có), không có thì chèn trước danh sách như cũ */
      var html = '<button type="button" id="dkBtnNhap" class="sf-btn sf-btn--primary">+ Nhập Đơn</button>';
      if(acts) acts.insertAdjacentHTML('beforeend', html); else host.insertAdjacentHTML('beforebegin', html.replace('sf-btn sf-btn--primary','sf-btn sf-btn--primary dk-btn-nhap'));
      btn = document.getElementById('dkBtnNhap'); btn.onclick = open;
    }
    if(btn) btn.style.display = canAdd() ? '' : 'none';
  }, true);
})();
