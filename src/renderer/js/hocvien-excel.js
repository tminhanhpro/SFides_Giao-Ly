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

  function open(){
    var lop = root.__glLop; if(!lop) return;
    var rows = [], el = document.createElement('div');
    el.className = 'fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4';
    el.innerHTML = '<div class="my-6 w-full max-w-2xl rounded-xl bg-parish-surface p-5 shadow-2xl"><h3 class="mb-3 text-[17px] font-bold text-parish-blue">Nhập học viên từ Excel</h3>'+
      '<p class="mb-3 text-[13px]">Lớp: <b>'+esc(lop.ten_lop||'')+'</b>. Ngày ghi dạng ngày/tháng/năm.</p>'+
      '<button type="button" data-t class="mb-3 rounded-md border border-parish-blue px-3 py-2 text-parish-blue">Tải file mẫu</button> <input type="file" accept=".xlsx,.xls,.csv">'+
      '<div data-out class="my-3 max-h-80 overflow-auto text-[13px]"></div>'+
      '<div class="flex gap-3"><button type="button" data-x class="flex-1 rounded-md border border-parish-border py-2">Đóng</button><button type="button" data-ok disabled class="flex-1 rounded-md bg-parish-blue py-2 font-semibold text-white disabled:opacity-40">Lưu</button></div></div>';
    var out = el.querySelector('[data-out]'), ok = el.querySelector('[data-ok]');
    el.querySelector('[data-t]').onclick = template;
    el.querySelector('[data-x]').onclick = function(){ el.remove(); };
    el.querySelector('input').onchange = async function(){
      rows = []; ok.disabled = true; ok.textContent = 'Lưu'; out.textContent = '';
      var file = this.files[0]; if(!file) return;
      try{
        var wb = root.XLSX.read(await file.arrayBuffer(), { type:'array', raw:true });
        var p = parse(root.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header:1, raw:true, defval:'' }));
        if(p.error){ out.textContent = p.error; return; }
        rows = p.rows;
      }catch(e){ out.textContent = 'Không đọc được file: '+e.message; return; }
      markDup(rows, await H.classKeys(root.SFIDES.db.client, lop.id));
      var good = rows.filter(function(r){ return !r.error; }).length;
      var dups = rows.filter(function(r){ return r.dup; }).length;
      function label(){ var n = good - (el.querySelector('[data-dup]') && el.querySelector('[data-dup]').checked ? 0 : dups); ok.textContent = 'Lưu '+n+' học viên'; ok.disabled = !n; }
      out.innerHTML = '<p class="mb-2 font-semibold">Hợp lệ '+good+' · Lỗi '+(rows.length-good)+' (dòng lỗi sẽ bỏ qua) · Trùng '+dups+'</p>'+(dups?'<label class="mb-2 block"><input type="checkbox" data-dup> Vẫn lưu cả dòng trùng</label>':'')+'<table class="w-full">'+
        rows.map(function(r){ return '<tr><td>Dòng '+r.line+'</td><td>'+esc(r.name)+'</td><td class="'+(r.error?'text-parish-danger':'')+'">'+esc(r.error || (r.dup?'Trùng họ tên + ngày sinh':'OK'))+'</td></tr>'; }).join('')+'</table>';
      label(); var cb = el.querySelector('[data-dup]'); if(cb) cb.onchange = label;
    };
    ok.onclick = async function(){
      ok.disabled = true;
      var res = await importRows(root.SFIDES.db.client, rows, lop, !!(el.querySelector('[data-dup]') && el.querySelector('[data-dup]').checked));
      if(res.error){ out.textContent = res.error; return; }
      out.textContent = 'Đã lưu '+res.count+' học viên.'; ok.textContent = 'Đã lưu';
    };
    document.body.appendChild(el);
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
