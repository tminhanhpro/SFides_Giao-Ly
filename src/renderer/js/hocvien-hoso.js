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
    if(!d.full_name) return { error:'Vui lòng nhập họ và tên.' };
    var bad = ['dob','ngay_rua_toi'].some(function(k){ return d[k] && (!/^\d{4}-\d{2}-\d{2}$/.test(d[k]) || d[k] > today()); });
    if(bad) return { error:'Ngày không hợp lệ (không được ở tương lai).' };
    if(d.dob && d.ngay_rua_toi && d.ngay_rua_toi < d.dob) return { error:'Ngày rửa tội không thể trước ngày sinh.' };
    var phone = ['sdt_cha','sdt_me','sdt_giam_ho'].some(function(k){ return d[k] && !/^\+?[\d .\-]{8,18}$/.test(d[k]); });
    if(phone) return { error:'Số điện thoại không hợp lệ.' };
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
    var el = document.createElement('div');
    el.className = 'fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4';
    el.innerHTML = '<form class="my-6 w-full max-w-2xl rounded-xl bg-parish-surface p-5 shadow-2xl"><h3 class="mb-3 text-[17px] font-bold text-parish-blue">Hồ sơ học viên</h3>' +
      GROUPS.map(function(g){
        return '<fieldset class="mb-4"><legend class="mb-2 font-semibold">'+g[0]+'</legend><div class="grid grid-cols-1 gap-3 md:grid-cols-2">' +
          g[1].map(function(f){
            var cls = 'mt-1 w-full rounded-md border border-parish-border bg-transparent px-3 py-2';
            var field = f[2]==='sex'
              ? '<select name="'+f[0]+'" class="'+cls+'"><option value="">—</option><option>Nam</option><option>Nữ</option></select>'
              : '<input name="'+f[0]+'" type="'+(f[2]||'text')+'" class="'+cls+'">';
            return '<label class="block text-[13px]">'+f[1]+field+'</label>';
          }).join('') + '</div></fieldset>';
      }).join('') +
      '<p data-err class="mb-2 text-[13px] text-parish-danger"></p><div class="flex gap-3"><button type="button" data-x class="flex-1 rounded-md border border-parish-border py-2">Hủy</button><button type="submit" class="flex-1 rounded-md bg-parish-blue py-2 font-semibold text-white">Lưu</button></div></form>';
    var form = el.firstChild;
    KEYS.forEach(function(k){ form.elements[k].value = row[k] || ''; });
    var link = {}, warned = '';
    if(!id && root.SfidesSoHo) pickFromHouse(form, link);
    el.querySelector('[data-x]').onclick = function(){ el.remove(); };
    form.onsubmit = async function(ev){
      ev.preventDefault();
      var btn = form.querySelector('[type=submit]'); btn.disabled = true;
      var v = {}; KEYS.forEach(function(k){ v[k] = form.elements[k].value; });
      Object.assign(v, link);
      var key = dupKey(v.full_name, v.dob);
      if(warned !== key && (await classKeys(root.SFIDES.db.client, lop.id, id))[key]){
        warned = key; btn.disabled = false;
        el.querySelector('[data-err]').textContent = 'Lớp đã có học viên cùng họ tên và ngày sinh. Bấm Lưu lần nữa nếu vẫn muốn lưu.';
        return;
      }
      var res = await save(db, v, lop, id);
      if(res.error){ el.querySelector('[data-err]').textContent = res.error; btn.disabled = false; return; }
      el.remove();
    };
    document.body.appendChild(el);
  }

  /* 4.3: chọn một thành viên trong sổ hộ thì tự điền hồ sơ */
  async function pickFromHouse(form, link){
    var S = root.SfidesSoHo, hos = await S.households(); if(!hos.length) return;
    var box = document.createElement('div'); box.className = 'mb-3 grid grid-cols-1 gap-2 md:grid-cols-2';
    var h = document.createElement('select'), m = document.createElement('select'), list = [];
    h.className = m.className = 'rounded-md border border-parish-border bg-transparent px-3 py-2';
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
    };
    box.append(h, m); form.insertBefore(box, form.children[1]);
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
