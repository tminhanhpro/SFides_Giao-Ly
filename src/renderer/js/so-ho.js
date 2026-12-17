/* SFides — 4.3: mini sổ hộ (hộ + thành viên) và tự điền hồ sơ học viên từ thành viên. */
(function(root){
  'use strict';
  var HO = [['household_code','Mã hộ *'],['head_name','Chủ hộ *'],['zone','Giáo khu *'],['group_unit','Tổ / xóm đạo'],['address','Địa chỉ'],['phone','Điện thoại']];
  var TV = [['saint_name','Tên thánh'],['full_name','Họ và tên *'],['relationship','Quan hệ','rel'],['gender','Giới tính','sex'],['dob','Ngày sinh','date'],['phone','Điện thoại']];
  var OPT = { rel:['Chủ hộ','Vợ/Chồng','Con','Cha','Mẹ','Khác'], sex:['Nam','Nữ'] };

  /* Trường hồ sơ học viên suy ra từ sổ hộ. Cha/mẹ chỉ tự điền khi thành viên là "Con". */
  function fromMember(ho, members, m){
    var out = { full_name:m.full_name, saint_name:m.saint_name, dob:m.dob||m.birth_date, gioi_tinh:m.gender,
      zone:ho.zone, group_unit:ho.group_unit, dia_chi:ho.address, member_id:m.id, household_id:ho.id };
    if(m.relationship==='Con') members.forEach(function(p){
      if(p.relationship!=='Chủ hộ' && p.relationship!=='Vợ/Chồng') return;
      var k = p.gender==='Nam' ? 'cha' : p.gender==='Nữ' ? 'me' : null;
      if(k){ out['ten_'+k] = p.full_name; out['sdt_'+k] = p.phone; }
    });
    return out;
  }

  /* Danh sách giáo khu / tổ cho form "Thêm học viên" gốc (offline không có cấu hình đơn vị mục vụ) */
  function unitsOf(list){
    var parents = [], children = [], seen = {};
    list.forEach(function(h){
      if(h.zone && parents.indexOf(h.zone)<0) parents.push(h.zone);
      if(h.group_unit && !seen[h.zone+'|'+h.group_unit]){ seen[h.zone+'|'+h.group_unit]=1; children.push({ name:h.group_unit, parent:h.zone }); }
    });
    return { parents:parents.sort(), children:children };
  }

  function db(){ return root.SFIDES.db.client; }
  async function households(){
    var r = await db().from('households').select('*').order('household_code',{ascending:true});
    var list = r.data || [];
    root.__units = unitsOf(list);
    return list;
  }
  async function members(hoId){
    var r = await db().from('household_members').select('*').eq('household_id', hoId).eq('status','active');
    return r.data || [];
  }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, function(c){ return '&#'+c.charCodeAt(0)+';'; }); }
  var INP = 'mt-1 w-full rounded-md border border-parish-border bg-transparent px-2 py-1';
  var BTN = 'rounded-md border border-parish-blue px-3 py-1 text-[13px] font-semibold text-parish-blue';

  function formHtml(fields){
    return '<form class="my-3 grid grid-cols-2 gap-2 text-[13px]">' + fields.map(function(f){
      var c = OPT[f[2]] ? '<select name="'+f[0]+'" class="'+INP+'"><option value="">—</option>'+OPT[f[2]].map(function(o){ return '<option>'+o+'</option>'; }).join('')+'</select>'
        : '<input name="'+f[0]+'" type="'+(f[2]||'text')+'" class="'+INP+'">';
      return '<label>'+f[1]+c+'</label>';
    }).join('') + '<button type="submit" class="'+BTN+' col-span-2">Lưu</button></form>';
  }

  async function open(){
    var el = document.createElement('div');
    el.className = 'fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4';
    el.innerHTML = '<div class="my-6 w-full max-w-2xl rounded-xl bg-parish-surface p-5 shadow-2xl"><h3 class="mb-3 text-[17px] font-bold text-parish-blue">Sổ hộ</h3><div data-body></div><button type="button" data-x class="mt-3 w-full rounded-md border border-parish-border py-2">Đóng</button></div>';
    el.querySelector('[data-x]').onclick = function(){ el.remove(); };
    document.body.appendChild(el);
    var body = el.querySelector('[data-body]');

    /* Một màn hình: danh sách + form thêm/sửa. ho=null là danh sách hộ. */
    async function show(ho, edit){
      var list = ho ? await members(ho.id) : await households();
      var fields = ho ? TV : HO;
      body.innerHTML = (ho ? '<button type="button" data-back class="'+BTN+'">← Danh sách hộ</button><p class="mt-2 font-semibold">Hộ '+esc(ho.household_code)+' — '+esc(ho.head_name)+'</p>' : '') +
        '<div class="max-h-60 overflow-auto">' + list.map(function(x, i){
          var label = ho ? [x.saint_name, x.full_name, x.relationship && '('+x.relationship+')'].filter(Boolean).join(' ') : x.household_code+' — '+x.head_name+' · '+(x.zone||'');
          return '<div class="flex items-center gap-2 border-b border-parish-border py-1 text-[13px]"><span class="flex-1">'+esc(label)+'</span>' +
            (ho ? '' : '<button type="button" data-open="'+i+'" class="'+BTN+'">Thành viên</button>') +
            '<button type="button" data-edit="'+i+'" class="'+BTN+'">Sửa</button>' +
            (ho ? '<button type="button" data-del="'+i+'" class="'+BTN+'">Bỏ</button>' : '') + '</div>';
        }).join('') + '</div><p class="mt-3 font-semibold">' + (edit ? 'Sửa' : 'Thêm') + (ho ? ' thành viên' : ' hộ') + '</p>' + formHtml(fields) + '<p data-err class="text-[13px] text-parish-danger"></p>';
      var form = body.querySelector('form'), err = body.querySelector('[data-err]');
      if(edit) fields.forEach(function(f){ form.elements[f[0]].value = edit[f[0]] || ''; });
      var back = body.querySelector('[data-back]'); if(back) back.onclick = function(){ show(null); };
      body.querySelectorAll('[data-open]').forEach(function(b){ b.onclick = function(){ show(list[b.getAttribute('data-open')]); }; });
      body.querySelectorAll('[data-edit]').forEach(function(b){ b.onclick = function(){ show(ho, list[b.getAttribute('data-edit')]); }; });
      body.querySelectorAll('[data-del]').forEach(function(b){ b.onclick = async function(){
        var r = await db().from('household_members').update({ status:'inactive' }).eq('id', list[b.getAttribute('data-del')].id);
        if(r.error) err.textContent = r.error.message; else show(ho);
      }; });
      form.onsubmit = async function(ev){
        ev.preventDefault();
        var d = {}; fields.forEach(function(f){ d[f[0]] = form.elements[f[0]].value.trim() || null; });
        if(fields.some(function(f){ return /\*$/.test(f[1]) && !d[f[0]]; })){ err.textContent = 'Vui lòng điền các ô có dấu *.'; return; }
        if(!ho && list.some(function(x){ return x.household_code===d.household_code && (!edit || x.id!==edit.id); })){ err.textContent = 'Mã hộ đã tồn tại.'; return; }
        if(ho){ d.household_id = ho.id; d.household_code = ho.household_code; d.birth_date = d.dob; d.is_head = d.relationship==='Chủ hộ'; }
        d.status = 'active';
        var t = db().from(ho ? 'household_members' : 'households');
        var r = edit ? await t.update(d).eq('id', edit.id).select() : await t.insert(d).select();
        if(r.error || !(r.data||[]).length){ err.textContent = r.error ? r.error.message : 'Không lưu được.'; return; }
        if(!ho) await households();
        show(ho);
      };
    }
    show(null);
  }

  var loaded = false;
  function mount(){
    var add = document.getElementById('glBtnAddStudent');
    if(!add || add.parentNode.querySelector('[data-soho]')) return;
    var b = document.createElement('button'); b.type='button'; b.textContent='Sổ hộ'; b.setAttribute('data-soho','');
    b.className = BTN; b.onclick = open; add.parentNode.appendChild(b);
    if(!loaded){ loaded = true; households(); }
  }
  if(typeof document !== 'undefined') new MutationObserver(mount).observe(document.documentElement, { childList:true, subtree:true });

  var api = { fromMember:fromMember, unitsOf:unitsOf, households:households, members:members };
  if(typeof module !== 'undefined') module.exports = api; else root.SfidesSoHo = api;
})(typeof window !== 'undefined' ? window : globalThis);
