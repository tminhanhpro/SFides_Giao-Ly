/* SFides — 4.2: nhập học viên từ Excel (file mẫu, báo lỗi theo dòng, xem trước rồi mới lưu). */
(function(root){
  'use strict';
  var H = typeof module !== 'undefined' ? require('./hocvien-hoso.js') : root.SfidesHoSo;
  var FIELDS = []; H.GROUPS.forEach(function(g){ g[1].forEach(function(f){ FIELDS.push({ key:f[0], label:f[1].replace(' *',''), type:f[2] }); }); });
  function plain(s){ return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/[^a-z0-9]/gi,'').toLowerCase(); }
  function pad(n){ return (n<10?'0':'')+n; }

  /* Nhận số ngày của Excel, dd/mm/yyyy hoặc yyyy-mm-dd; sai thì giữ nguyên để báo lỗi */
  function toDate(v){
    if(typeof v === 'number') return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0,10);
    var s = String(v==null?'':v).trim(), m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/.exec(s);
    if(m) s = m[3]+'-'+pad(+m[2])+'-'+pad(+m[1]);
    var i = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if(i){ var d = new Date(Date.UTC(+i[1], i[2]-1, +i[3])); if(d.toISOString().slice(0,10)!==s) return 'sai'; }
    return s;
  }

  /* aoa: mảng dòng, dòng đầu là tiêu đề */
  function parse(aoa){
    var head = (aoa[0]||[]).map(plain);
    var cols = FIELDS.map(function(f){ return head.indexOf(plain(f.label)); });
    if(cols[FIELDS.findIndex(function(f){ return f.key==='full_name'; })] < 0) return { error:'Không thấy cột "Họ và tên". Hãy dùng file mẫu.' };
    var rows = [];
    aoa.slice(1).forEach(function(line, n){
      if(!line || line.every(function(v){ return String(v==null?'':v).trim()===''; })) return;
      var input = {};
      FIELDS.forEach(function(f, i){
        var v = cols[i] < 0 ? '' : line[cols[i]];
        if(f.type==='date') v = toDate(v);
        if(f.type==='tel' && typeof v==='number') v = '0'+v;      /* Excel làm mất số 0 đầu */
        if(f.type==='sex') v = ({ nam:'Nam', nu:'Nữ' })[plain(v)] || '';
        input[f.key] = v;
      });
      var r = H.normalize(input);
      rows.push({ line:n+2, name:String(input.full_name||''), input:input, error:r.error||null });
    });
    return rows.length ? { rows:rows } : { error:'File không có dòng dữ liệu nào.' };
  }

  /* 4.4: đánh dấu dòng trùng với lớp hoặc trùng dòng phía trên trong file */
  function markDup(rows, keys){
    var seen = Object.assign({}, keys);
    rows.forEach(function(r){
      if(r.error) return;
      var n = H.normalize(r.input).data, k = H.dupKey(n.full_name, n.dob);
      r.dup = !!seen[k]; seen[k] = 1;
    });
  }

  async function importRows(db, rows, lop, withDup){
    var list = rows.filter(function(r){ return !r.error && (withDup || !r.dup); }).map(function(r){
      return Object.assign({ lop_id:lop.id, ten_lop:lop.ten_lop||null, status:'active' }, H.normalize(r.input).data);
    });
    if(!list.length) return { error:'Không có dòng hợp lệ để lưu.' };
    var res = await db.from('giao_ly_hoc_vien').insert(list).select();
    if(res.error) return { error:res.error.message };
    if((res.data||[]).length !== list.length) return { error:'Không lưu được (bạn không có quyền với lớp này).' };
    return { count:list.length };
  }

  function template(){
    var X = root.XLSX, wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([FIELDS.map(function(f){ return f.label; })]), 'HocVien');
    X.writeFile(wb, 'mau-hoc-vien.xlsx');
  }

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return '&#'+c.charCodeAt(0)+';'; }); }

  /* 6.2: hộp thoại .sf-modal (lớn): chuẩn bị file → chọn file → xem trước (huy hiệu + bảng đầu cố định) → Lưu ở đáy */
  function open(){
    var lop = root.__glLop; if(!lop) return;
    var rows = [], box = document.createElement('div');
    box.className = 'sf-modal__box sf-modal--lg'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'hxTitle');
    box.innerHTML = '<header class="sf-modal__header"><h2 id="hxTitle" class="sf-modal__title">Nhập học viên từ Excel</h2>'+
      '<button type="button" data-x class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'+
      '<div class="sf-modal__body">'+
        '<section class="sf-form-section"><div class="sf-form-grid">'+
          '<div class="sf-field sf-field--wide"><p style="margin:0">Lớp: <b data-no-i18n>'+esc(lop.ten_lop||'')+'</b>. Ngày ghi dạng ngày/tháng/năm.</p></div>'+
          '<div class="sf-field"><button type="button" data-t class="sf-btn sf-btn--secondary">Tải file mẫu</button></div>'+
          '<div class="sf-field"><input type="file" id="hxFile" class="sf-input" accept=".xlsx,.xls,.csv" aria-describedby="hxMsg"></div>'+
        '</div></section>'+
        '<section class="sf-form-section" aria-live="polite"><div data-out><p class="sf-field__hint" data-empty>Chưa chọn file.</p></div></section>'+
      '</div>'+
      '<footer class="sf-modal__footer"><button type="button" data-x class="sf-btn sf-btn--secondary">Đóng</button><button type="button" data-ok disabled class="sf-btn sf-btn--primary">Lưu</button></footer>';
    var out = box.querySelector('[data-out]'), ok = box.querySelector('[data-ok]'), input = box.querySelector('input[type=file]');
    function msg(text, kind){ out.innerHTML = kind === 'ok' ? '<span class="sf-badge sf-badge--success sf-badge--dot">'+esc(text)+'</span>' : '<p class="sf-field__error" id="hxMsg" role="alert">'+esc(text)+'</p>'; }
    box.querySelector('[data-t]').onclick = template;
    var modal = root.SfidesModal.open(box, { focus:'[data-t]' });
    [].forEach.call(box.querySelectorAll('[data-x]'), function(b){ b.onclick = function(){ modal.close('cancel'); }; });
    input.onchange = async function(){
      rows = []; ok.disabled = true; ok.textContent = 'Lưu'; out.innerHTML = '';
      var file = this.files[0]; if(!file){ out.innerHTML = '<p class="sf-field__hint" data-empty>Chưa chọn file.</p>'; return; }
      try{
        var wb = root.XLSX.read(await file.arrayBuffer(), { type:'array', raw:true });
        var p = parse(root.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header:1, raw:true, defval:'' }));
        if(p.error){ msg(p.error); return; }
        rows = p.rows;
      }catch(e){ msg('Không đọc được file: '+e.message); return; }
      markDup(rows, await H.classKeys(root.SFIDES.db.client, lop.id));
      var good = rows.filter(function(r){ return !r.error; }).length;
      var dups = rows.filter(function(r){ return r.dup; }).length;
      function chk(){ var c = box.querySelector('[data-dup]'); return !!(c && c.checked); }
      function label(){ var n = good - (chk() ? 0 : dups); ok.textContent = 'Lưu '+n+' học viên'; ok.disabled = !n; }
      out.innerHTML = '<p style="margin:0 0 var(--sp-2);font-weight:var(--fw-semibold)">Hợp lệ '+good+' · Lỗi '+(rows.length-good)+' (dòng lỗi sẽ bỏ qua) · Trùng '+dups+'</p>'+
        (dups?'<label class="sf-check" style="margin-bottom:var(--sp-2)"><input type="checkbox" data-dup class="sf-check__input"><span>Vẫn lưu cả dòng trùng</span></label>':'')+
        '<div class="sf-table-wrap" style="--sf-table-h:320px"><table class="sf-table sf-table--striped sf-table--sticky sf-table--compact"><thead><tr><th>Dòng</th><th>Họ và tên</th><th>Kết quả</th></tr></thead><tbody>'+
        rows.map(function(r){
          var res = r.error ? '<span class="sf-field__error" style="display:inline">'+esc(r.error)+'</span>'
            : r.dup ? '<span class="sf-badge sf-badge--warning sf-badge--dot">Trùng họ tên + ngày sinh</span>' : '<span class="sf-badge sf-badge--success sf-badge--dot">OK</span>';
          return '<tr><td>Dòng '+r.line+'</td><td><span data-no-i18n>'+esc(r.name)+'</span></td><td>'+res+'</td></tr>';
        }).join('')+'</tbody></table></div>';
      label(); var cb = box.querySelector('[data-dup]'); if(cb) cb.onchange = label;
    };
    ok.onclick = async function(){
      ok.disabled = true;
      var c = box.querySelector('[data-dup]');
      var res = await importRows(root.SFIDES.db.client, rows, lop, !!(c && c.checked));
      if(res.error){ msg(res.error); return; }
      msg('Đã lưu '+res.count+' học viên.', 'ok'); ok.textContent = 'Đã lưu'; input.value = '';
    };
  }

  function mount(){
    var add = document.getElementById('glBtnAddStudent');
    if(!add || add.parentNode.querySelector('[data-xlsx]')) return;
    var b = document.createElement('button'); b.type='button'; b.textContent='Nhập Excel'; b.setAttribute('data-xlsx','');
    b.className = 'rounded-md border border-parish-blue px-3 py-2 text-[14px] font-semibold text-parish-blue';
    b.onclick = open; add.parentNode.appendChild(b);
  }
  if(typeof document !== 'undefined') new MutationObserver(mount).observe(document.documentElement, { childList:true, subtree:true });

  var api = { parse:parse, markDup:markDup, importRows:importRows };
  if(typeof module !== 'undefined') module.exports = api; else root.SfidesExcelHV = api;
})(typeof window !== 'undefined' ? window : globalThis);
