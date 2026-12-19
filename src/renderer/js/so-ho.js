/* SFides — 4.3: mini sổ hộ (hộ + thành viên) và tự điền hồ sơ học viên từ thành viên. */
(function(root){
  'use strict';
  var HO = [['household_code','Mã hộ','text',1],['head_name','Chủ hộ','text',1],['zone','Giáo khu','text',1],['group_unit','Tổ / xóm đạo'],['address','Địa chỉ'],['phone','Điện thoại']];
  var TV = [['saint_name','Tên thánh'],['full_name','Họ và tên','text',1],['relationship','Quan hệ','rel'],['gender','Giới tính','sex'],['dob','Ngày sinh','date'],['phone','Điện thoại']];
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
  var BTN = 'rounded-md border border-parish-blue px-3 py-1 text-[13px] font-semibold text-parish-blue';
  var B2 = 'sf-btn sf-btn--secondary sf-btn--sm';

  /* [7.5] Hộp Sổ Hộ dùng hộp thoại chung SfidesModal (6.1), cỡ lớn (800 px): đầu hộp (tiêu đề + ✕), thân cuộn (danh sách bằng bảng chung + biểu mẫu),
     chân cố định (Đóng). Mỗi ô có nhãn thật (label for/id), lỗi bắt buộc / trùng mã hiện ngay dưới ô, lỗi ghi hiện dưới biểu mẫu (#sohoErr),
     bấm Lưu / Bỏ nhiều lần cùng nhịp chỉ ghi một lần, chuyển màn nhanh chỉ vẽ màn cuối (SEQ). Giữ nguyên: [data-soho], [data-body], [data-open|edit|del|back|x|err],
     tên ô, bảng households / household_members, status active/inactive, mọi câu chữ cũ. */
  function field(f, pre){
    var id = pre + f[0], req = !!f[3], c = OPT[f[2]]
      ? '<select id="'+id+'" name="'+f[0]+'" class="sf-select"><option value="">—</option>'+OPT[f[2]].map(function(o){ return '<option>'+o+'</option>'; }).join('')+'</select>'
      : '<input id="'+id+'" name="'+f[0]+'" type="'+(f[2]||'text')+'" class="sf-input" autocomplete="off"'+(req?' aria-required="true"':'')+' aria-describedby="'+id+'Err">';
    return '<div class="sf-field"><label class="sf-label'+(req?' sf-label--req':'')+'" for="'+id+'">'+f[1]+'</label>'+c+'<p class="sf-field__error" id="'+id+'Err" role="alert" hidden></p></div>';
  }
  function formHtml(fields){
    return '<form class="sf-form-grid soho__form" novalidate>' + fields.map(function(f){ return field(f, 'soho_'); }).join('')
      + '<div class="sf-field sf-field--wide soho__acts"><button type="submit" class="sf-btn sf-btn--primary">Lưu</button><button type="button" data-cancel class="sf-btn sf-btn--secondary" hidden>Huỷ</button></div></form>';
  }
  function tbl(head, rows){
    return '<div class="sf-table-wrap soho__wrap"><table class="sf-table sf-table--striped sf-table--compact sf-table--sticky"><thead><tr>'+head+'<th class="sf-actions">Thao Tác</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  }

  async function open(){
    if(document.getElementById('sohoModal')) return;
    var box = document.createElement('div'), SEQ = 0, busy = false;
    box.id = 'sohoModal'; box.className = 'sf-modal__box sf-modal--lg';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','sohoTitle');
    box.innerHTML = '<header class="sf-modal__header"><h2 id="sohoTitle" class="sf-modal__title">Sổ hộ</h2>'
      + '<button type="button" data-x class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      + '<div class="sf-modal__body" data-body></div>'
      + '<footer class="sf-modal__footer"><button type="button" data-x class="sf-btn sf-btn--secondary">Đóng</button></footer>';
    var h = window.SfidesModal.open(box, { onClose: function(){ box._closed = true; } });
    box.querySelectorAll('[data-x]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    var body = box.querySelector('[data-body]');
    function setBusy(on){ busy = !!on; if(on) box.setAttribute('aria-busy','true'); else box.removeAttribute('aria-busy'); body.querySelectorAll('button').forEach(function(b){ b.disabled = !!on; }); }

    /* Một màn hình: danh sách + form thêm/sửa. ho=null là danh sách hộ. */
    async function show(ho, edit, keepFocus){
      var my = ++SEQ, list;
      try{ list = ho ? await members(ho.id) : await households(); }catch(ex){ list = null; }
      if(my !== SEQ || box._closed) return;
      if(!list){ body.innerHTML = '<div class="sf-state sf-state--error" role="alert"><p class="sf-state__text">Không tải được dữ liệu.</p></div>'; return; }
      var fields = ho ? TV : HO;
      /* tên, mã hộ, giáo khu là dữ liệu (không dịch); quan hệ là giá trị chọn sẵn nên vẫn dịch được */
      var rows = list.map(function(x, i){
        return ho
          ? '<tr><td data-no-i18n>'+esc([x.saint_name, x.full_name].filter(Boolean).join(' '))+'</td><td>'+esc(x.relationship||'')+'</td><td data-no-i18n>'+esc(x.dob||x.birth_date||'')+'</td><td data-no-i18n>'+esc(x.phone||'')+'</td>'
            + '<td class="sf-actions"><div class="soho__acts-r"><button type="button" data-edit="'+i+'" class="'+B2+'">Sửa</button><button type="button" data-del="'+i+'" class="'+B2+' sf-btn--danger-soft">Bỏ</button></div></td></tr>'
          : '<tr><td data-no-i18n>'+esc(x.household_code)+'</td><td data-no-i18n>'+esc(x.head_name)+'</td><td data-no-i18n>'+esc(x.zone||'')+'</td>'
            + '<td class="sf-actions"><div class="soho__acts-r"><button type="button" data-open="'+i+'" class="'+B2+'">Thành viên</button><button type="button" data-edit="'+i+'" class="'+B2+'">Sửa</button></div></td></tr>';
      }).join('');
      var title = ho ? (edit ? 'Sửa thành viên' : 'Thêm thành viên') : (edit ? 'Sửa hộ' : 'Thêm hộ');
      body.innerHTML = (ho ? '<div class="soho__head"><button type="button" data-back class="'+B2+'">← Danh sách hộ</button><p class="soho__ho">Hộ <span data-no-i18n>'+esc(ho.household_code)+' — '+esc(ho.head_name)+'</span></p></div>' : '')
        + (list.length ? tbl(ho ? '<th>Họ và tên</th><th>Quan hệ</th><th>Ngày sinh</th><th>Điện thoại</th>' : '<th>Mã hộ</th><th>Chủ hộ</th><th>Giáo khu</th>', rows)
          : '<div class="sf-state sf-state--compact" role="status"><p class="sf-state__text">'+(ho ? 'Hộ này chưa có thành viên.' : 'Chưa có hộ nào.')+'</p></div>')
        + '<section class="sf-form-section soho__sec" aria-labelledby="sohoFT"><h3 class="sf-form-section__title" id="sohoFT">'+title+'</h3>' + formHtml(fields) + '<p data-err id="sohoErr" class="sf-field__error soho__err" role="alert" hidden></p></section>';
      var form = body.querySelector('form'), err = body.querySelector('[data-err]');
      function gErr(m){ err.textContent = m || ''; err.hidden = !m; }
      function fErr(name, m){
        var e = form.querySelector('#soho_'+name+'Err'), i = form.elements[name]; if(!e || !i) return;
        e.textContent = m || ''; e.hidden = !m;
        if(m) i.setAttribute('aria-invalid','true'); else i.removeAttribute('aria-invalid');
      }
      if(edit){ fields.forEach(function(f){ form.elements[f[0]].value = edit[f[0]] || ''; }); var cb = form.querySelector('[data-cancel]'); cb.hidden = false; cb.onclick = function(){ show(ho); }; }
      form.addEventListener('input', function(ev){ if(ev.target && ev.target.name) fErr(ev.target.name, ''); gErr(''); });
      var back = body.querySelector('[data-back]'); if(back) back.onclick = function(){ show(null, null, true); };
      body.querySelectorAll('[data-open]').forEach(function(b){ b.onclick = function(){ show(list[b.getAttribute('data-open')], null, true); }; });
      body.querySelectorAll('[data-edit]').forEach(function(b){ b.onclick = function(){ show(ho, list[b.getAttribute('data-edit')], true); }; });
      body.querySelectorAll('[data-del]').forEach(function(b){ b.onclick = async function(){
        if(busy) return;
        setBusy(true);
        var r; try{ r = await db().from('household_members').update({ status:'inactive' }).eq('id', list[b.getAttribute('data-del')].id); }catch(ex){ r = { error: ex }; }
        if(box._closed) return;
        if(r.error){ setBusy(false); gErr(r.error.message || String(r.error)); return; }
        setBusy(false); show(ho);
      }; });
      form.onsubmit = async function(ev){
        ev.preventDefault();
        if(busy || box._closed) return;
        var d = {}, bad = null; gErr('');
        fields.forEach(function(f){ d[f[0]] = form.elements[f[0]].value.trim() || null; fErr(f[0], ''); });
        fields.forEach(function(f){ if(f[3] && !d[f[0]]){ fErr(f[0], 'Vui lòng điền ô này.'); bad = bad || f[0]; } });
        if(!bad && !ho && list.some(function(x){ return x.household_code===d.household_code && (!edit || x.id!==edit.id); })){ fErr('household_code', 'Mã hộ đã tồn tại.'); bad = 'household_code'; }
        if(bad){ form.elements[bad].focus(); return; }
        if(ho){ d.household_id = ho.id; d.household_code = ho.household_code; d.birth_date = d.dob; d.is_head = d.relationship==='Chủ hộ'; }
        d.status = 'active';
        setBusy(true);
        var r;
        try{ var t = db().from(ho ? 'household_members' : 'households'); r = edit ? await t.update(d).eq('id', edit.id).select() : await t.insert(d).select(); }
        catch(ex){ r = { error: ex }; }
        if(box._closed) return;
        if(r.error || !(r.data||[]).length){ setBusy(false); gErr(r.error ? (r.error.message || String(r.error)) : 'Không lưu được.'); return; }
        setBusy(false);
        if(!ho) await households();
        await show(ho);
        var first = body.querySelector('form input'); if(first) first.focus();
      };
      if(keepFocus){ body.setAttribute('tabindex','-1'); body.focus(); }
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
