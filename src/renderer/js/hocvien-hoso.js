/* SFides — 4.1: hồ sơ học viên đầy đủ (nhập tay) + gia đình/phụ huynh.
 * Tách riêng khỏi js/giaoly/ để chạy lại script tách không bị mất. */
(function(root){
  'use strict';
  var GROUPS = [
    ['Học viên', [['saint_name','Tên thánh'],['full_name','Họ và tên *'],['dob','Ngày sinh','date'],['gioi_tinh','Giới tính','sex'],['noi_sinh','Nơi sinh'],['dia_chi','Địa chỉ'],['zone','Giáo khu'],['group_unit','Tổ / xóm đạo']]],
    ['Gia đình / phụ huynh', [['ten_cha','Họ tên cha'],['sdt_cha','Điện thoại cha','tel'],['ten_me','Họ tên mẹ'],['sdt_me','Điện thoại mẹ','tel'],['ten_giam_ho','Người giám hộ'],['sdt_giam_ho','Điện thoại giám hộ','tel']]],
    ['Bí tích & ghi chú', [['ngay_rua_toi','Ngày rửa tội','date'],['noi_rua_toi','Nơi rửa tội'],['giao_xu_goc','Giáo xứ gốc'],['ghi_chu','Ghi chú']]]
  ];
  var KEYS = []; GROUPS.forEach(function(g){ g[1].forEach(function(f){ KEYS.push(f[0]); }); });

  function today(){ var d=new Date(); return new Date(d - d.getTimezoneOffset()*60000).toISOString().slice(0,10); }

  /* Trả về {data, error} */
  function normalize(input){
    var d = {};
    KEYS.forEach(function(k){ var v = String(input[k]==null?'':input[k]).trim().replace(/\s+/g,' '); d[k] = v || null; });
    if(!d.full_name) return { error:'Vui lòng nhập họ và tên.', field:'full_name' };
    var bad = ['dob','ngay_rua_toi'].filter(function(k){ return d[k] && (!/^\d{4}-\d{2}-\d{2}$/.test(d[k]) || d[k] > today()); })[0];
    if(bad) return { error:'Ngày không hợp lệ (không được ở tương lai).', field:bad };
    if(d.dob && d.ngay_rua_toi && d.ngay_rua_toi < d.dob) return { error:'Ngày rửa tội không thể trước ngày sinh.', field:'ngay_rua_toi' };
    var phone = ['sdt_cha','sdt_me','sdt_giam_ho'].filter(function(k){ return d[k] && !/^\+?[\d .\-]{8,18}$/.test(d[k]); })[0];
    if(phone) return { error:'Số điện thoại không hợp lệ.', field:phone };
    /* Cột song song mà mã Giáo Lý gốc đang đọc */
    d.ho_ten = d.full_name; d.ten_thanh = d.saint_name; d.ngay_sinh = d.dob; d.giao_khu = d.zone; d.to = d.group_unit;
    return { data:d };
  }

  /* 4.4: trùng = cùng lớp, cùng họ tên (không phân biệt hoa/thường, khoảng trắng) và ngày sinh */
  function dupKey(name, dob){ return String(name||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase()+'|'+String(dob||'').slice(0,10); }
  function keyOf(r){ return dupKey(r.full_name||r.ho_ten, r.dob||r.ngay_sinh); }
  async function classKeys(db, lopId, skipId){
    var r = await db.from('giao_ly_hoc_vien').select('*').eq('lop_id', lopId);
    var keys = {}; (r.data||[]).forEach(function(x){ if(x.id!==skipId) keys[keyOf(x)] = 1; });
    return keys;
  }

  async function save(db, input, lop, id){
    var n = normalize(input); if(n.error) return n;
    ['member_id','household_id'].forEach(function(k){ if(input[k]) n.data[k] = input[k]; });
    var t = db.from('giao_ly_hoc_vien'), r;
    if(id) r = await t.update(n.data).eq('id', id).select();
    else r = await t.insert(Object.assign({ lop_id:lop.id, ten_lop:lop.ten_lop||null, status:'active' }, n.data)).select();
    if(r.error) return { error:r.error.message };
    if(!r.data || !r.data.length) return { error:'Không lưu được (bạn không có quyền với lớp này).' };
    return { data:r.data[0] };
  }

  /* 6.1: hộp thoại .sf-modal (cỡ lớn), chia nhóm, báo lỗi ngay dưới từng ô, nút Lưu cố định ở đáy */
  var WIDE = { dia_chi:1, ghi_chu:1 }, AREA = { ghi_chu:1 };
  function fieldHtml(f){
    var key = f[0], type = f[2], req = / \*$/.test(f[1]), label = f[1].replace(/ \*$/, ''), id = 'hs-' + key;
    var ctl = type === 'sex'
      ? '<select id="'+id+'" name="'+key+'" class="sf-select" aria-describedby="hs-err-'+key+'"><option value="">—</option><option>Nam</option><option>Nữ</option></select>'
      : AREA[key]
        ? '<textarea id="'+id+'" name="'+key+'" class="sf-textarea" rows="3" aria-describedby="hs-err-'+key+'"></textarea>'
        : '<input id="'+id+'" name="'+key+'" type="'+(type||'text')+'" class="sf-input" autocomplete="off"'+(type==='tel'?' inputmode="tel"':'')+' aria-describedby="hs-err-'+key+'">';
    return '<div class="sf-field'+(WIDE[key]?' sf-field--wide':'')+'"><label class="sf-label'+(req?' sf-label--req':'')+'" for="'+id+'">'+label+'</label>'+ctl+
      '<p class="sf-field__error" id="hs-err-'+key+'" data-err-for="'+key+'" role="alert"></p></div>';
  }

  async function open(id){
    var db = root.SFIDES.db.client, lop = root.__glLop;
    if(!lop) return;
    var row = {};
    if(id){
      var r = await db.from('giao_ly_hoc_vien').select('*').eq('id', id);
      if(r.error || !r.data.length) return alert('Không tải được học viên.');
      row = r.data[0];
      var alt = { full_name:'ho_ten', saint_name:'ten_thanh', dob:'ngay_sinh', zone:'giao_khu', group_unit:'to' };
      Object.keys(alt).forEach(function(k){ row[k] = row[k] || row[alt[k]]; });
    }
    var form = document.createElement('form');
    form.className = 'sf-modal__box sf-modal--lg'; form.noValidate = true;
    form.setAttribute('role', 'dialog'); form.setAttribute('aria-modal', 'true'); form.setAttribute('aria-labelledby', 'hsTitle');
    form.innerHTML = '<header class="sf-modal__header"><h2 id="hsTitle" class="sf-modal__title">Hồ sơ học viên</h2>' +
      '<button type="button" data-x class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>' +
      '<div class="sf-modal__body">' + GROUPS.map(function(g, i){
        return '<section class="sf-form-section" aria-labelledby="hsG'+i+'"><h3 class="sf-form-section__title" id="hsG'+i+'">'+g[0]+'</h3><div class="sf-form-grid">' + g[1].map(fieldHtml).join('') + '</div></section>';
      }).join('') + '</div>' +
      '<footer class="sf-modal__footer"><p data-err class="sf-field__error" role="alert" style="flex:1 1 auto;margin:0"></p>' +
      '<button type="button" data-x class="sf-btn sf-btn--secondary">Hủy</button><button type="submit" class="sf-btn sf-btn--primary">Lưu</button></footer>';
    KEYS.forEach(function(k){ form.elements[k].value = row[k] || ''; });
    var link = {}, warned = '', busy = false, general = form.querySelector('[data-err]');
    function clearErr(k){
      var p = form.querySelector('[data-err-for="'+k+'"]'), c = form.elements[k];
      if(p) p.textContent = ''; if(c) c.removeAttribute('aria-invalid');
    }
    function clearAll(){ KEYS.forEach(clearErr); general.textContent = ''; }
    function showErr(field, msg){
      clearAll();
      var p = field && form.querySelector('[data-err-for="'+field+'"]'), c = field && form.elements[field];
      if(p && c){ p.textContent = msg; c.setAttribute('aria-invalid', 'true'); c.focus(); } else general.textContent = msg;
    }
    form.addEventListener('input', function(ev){ var n = ev.target && ev.target.name; if(n && KEYS.indexOf(n) >= 0){ clearErr(n); general.textContent = ''; } });
    form.addEventListener('change', function(ev){ var n = ev.target && ev.target.name; if(n && KEYS.indexOf(n) >= 0) clearErr(n); });
    var modal = root.SfidesModal.open(form, { focus:'[name=full_name]' });
    [].forEach.call(form.querySelectorAll('[data-x]'), function(b){ b.onclick = function(){ modal.close('cancel'); }; });
    if(!id && root.SfidesSoHo) pickFromHouse(form, link, clearAll);
    form.onsubmit = async function(ev){
      ev.preventDefault(); if(busy) return;
      var v = {}; KEYS.forEach(function(k){ v[k] = form.elements[k].value; });
      Object.assign(v, link);
      var n = normalize(v); if(n.error){ showErr(n.field, n.error); return; }
      var btn = form.querySelector('[type=submit]'); busy = true; btn.disabled = true;
      try{
        var key = dupKey(v.full_name, v.dob);
        if(warned !== key && (await classKeys(root.SFIDES.db.client, lop.id, id))[key]){
          warned = key; showErr('full_name', 'Lớp đã có học viên cùng họ tên và ngày sinh. Bấm Lưu lần nữa nếu vẫn muốn lưu.');
          return;
        }
        var res = await save(db, v, lop, id);
        if(res.error){ showErr(res.field, res.error); return; }
        modal.close('saved');
      } finally { busy = false; btn.disabled = false; }
    };
  }

  /* 4.3: chọn một thành viên trong sổ hộ thì tự điền hồ sơ (6.1: thành nhóm đầu hộp thoại) */
  async function pickFromHouse(form, link, clearAll){
    var S = root.SfidesSoHo, hos = await S.households(); if(!hos.length) return;
    var body = form.querySelector('.sf-modal__body'); if(!body) return;
    var box = document.createElement('section'); box.className = 'sf-form-section'; box.setAttribute('aria-labelledby', 'hsPickT');
    box.innerHTML = '<h3 class="sf-form-section__title" id="hsPickT">Điền nhanh từ Sổ Hộ</h3><div class="sf-form-grid"></div>';
    var h = document.createElement('select'), m = document.createElement('select'), list = [];
    h.className = m.className = 'sf-select';
    h.setAttribute('aria-label', 'Điền từ sổ hộ: chọn hộ'); m.setAttribute('aria-label', 'Chọn thành viên');
    h.add(new Option('Điền từ sổ hộ: chọn hộ', '')); m.add(new Option('Chọn thành viên', ''));
    hos.forEach(function(x){ h.add(new Option(x.household_code+' — '+x.head_name, x.id)); });
    h.onchange = async function(){
      list = h.value ? await S.members(h.value) : []; m.length = 1;
      list.forEach(function(x){ m.add(new Option(x.full_name, x.id)); });
    };
    m.onchange = function(){
      var tv = list.find(function(x){ return x.id===m.value; }); if(!tv) return;
      var d = S.fromMember(hos.find(function(x){ return x.id===h.value; }), list, tv);
      KEYS.forEach(function(k){ form.elements[k].value = d[k] || ''; });
      link.member_id = d.member_id; link.household_id = d.household_id;
      if(clearAll) clearAll();
    };
    box.lastChild.append(h, m); body.insertBefore(box, body.firstChild);
  }

  /* 4.4: cảnh báo cả ở form "Thêm học viên" gốc (nhập thủ công). Chặn ở pha capture, hỏi xong mới gửi lại. */
  var passed = null;
  if(typeof document !== 'undefined') document.addEventListener('submit', function(ev){
    var f = ev.target, manual = document.getElementById('asManual');
    if(f.id!=='addStudentForm' || !manual || !manual.checked || passed===f){ passed = null; return; }
    var lop = root.__glLop, name = document.getElementById('asMName').value, dob = document.getElementById('asMDob').value;
    if(!lop || !name.trim()) return;
    ev.preventDefault(); ev.stopPropagation();
    classKeys(root.SFIDES.db.client, lop.id).then(function(keys){
      if(keys[dupKey(name, dob)] && !root.confirm('Lớp đã có học viên cùng họ tên và ngày sinh. Vẫn thêm?')) return;
      /* phải đợi sự kiện submit cũ kết thúc, nếu không trình duyệt bỏ qua requestSubmit() */
      setTimeout(function(){ passed = f; f.requestSubmit(); }, 0);
    });
  }, true);

  /* Gắn nút vào danh sách học viên mỗi khi danh sách được vẽ lại */
  function button(text, id, cls){
    var b = document.createElement('button'); b.type='button'; b.textContent=text; b.className=cls;
    b.setAttribute('data-hoso', id); b.onclick = function(){ open(id || null); };
    return b;
  }
  function mount(){
    var add = document.getElementById('glBtnAddStudent');
    if(add && !add.parentNode.querySelector('[data-hoso]'))
      add.parentNode.insertBefore(button('+ Hồ sơ đầy đủ', '', 'rounded-md border border-parish-blue px-3 py-2 text-[14px] font-semibold text-parish-blue'), add.nextSibling);
    document.querySelectorAll('#glStudentBody [data-gl-edit]').forEach(function(e){
      var id = e.getAttribute('data-gl-edit');
      if(!e.parentNode.querySelector('[data-hoso]')) e.parentNode.appendChild(button('Hồ sơ', id, 'px-1 text-[12px] font-semibold text-parish-blue'));
    });
  }
  if(typeof document !== 'undefined') new MutationObserver(mount).observe(document.documentElement, { childList:true, subtree:true });

  var api = { normalize:normalize, save:save, open:open, GROUPS:GROUPS, dupKey:dupKey, classKeys:classKeys };
  if(typeof module !== 'undefined') module.exports = api; else root.SfidesHoSo = api;
})(typeof window !== 'undefined' ? window : globalThis);
