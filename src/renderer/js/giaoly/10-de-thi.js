(function(){
  'use strict';
  var TABLE = 'giao_ly_cau_hoi';
  /* [V39.35] missingCol trước đây chỉ có trong IIFE khác -> ReferenceError làm
     nút "Lưu tất cả" / "Lưu câu hỏi" chết lặng. Khai báo lại cục bộ tại đây. */
  function missingCol(err, col){
    var msg = String((err && err.message) || '');
    return msg.indexOf(col) >= 0 && /column|schema cache|Could not find/i.test(msg);
  }

  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function isGLV(){ try{ return !!(window.isGLV && window.isGLV()); }catch(_){ return false; } }
  function canSee(){ return isBGL() || isGLV(); }
  function uid(){ var u = window.currentUser||null; return (u && u.id) || null; }
  /* B7 (V39.14): admin + trưởng ban giáo lý thao tác tất cả; GLV thao tác câu thuộc
     khối/lớp mình phụ trách hoặc do mình tạo. */
  function hasR(code){ try{ return !!(window.hasRole && window.hasRole(code)); }catch(_){ return false; } }
  function isAdminRole(){ try{ return !!(window.isAdmin && window.isAdmin()); }catch(_){ return false; } }
  function isTBGL(){ return isAdminRole() || hasR('truong_ban_giao_ly') || hasR('bgl_truong'); }
  function myScopes(){
    var out=[]; var u=window.currentUser||{};
    ['khoi','lop','ten_lop','block','class_label','phu_trach'].forEach(function(k){
      var v=u[k]; if(v) out.push(String(v).trim().toLowerCase());
    });
    var arr=u.lop_phu_trach||u.classes||u.lops;
    if(Array.isArray(arr)) arr.forEach(function(v){ if(v) out.push(String(v.ten_lop||v.name||v).trim().toLowerCase()); });
    return out.filter(Boolean);
  }
  function inMyScope(r){
    var sc=myScopes(); if(!sc.length) return false;
    var a=String(r.nganh||'').trim().toLowerCase(), b=String(r.khoi||'').trim().toLowerCase();
    return (a && sc.indexOf(a)>=0) || (b && sc.indexOf(b)>=0);
  }
  function canRow(r){
    if(isTBGL() || isBGL()) return true;
    if(uid() && String(r.created_by)===String(uid())) return true;
    return isGLV() && inMyScope(r);
  }
  function canCopy(){ return canSee(); }
  function markBankDirty(){ try{ window.__gxBankDirty = true; }catch(_){ } }

  var INPUT = 'h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[15px] outline-none focus:border-parish-blue';
  var SEL   = INPUT;
  var LABEL = 'mb-1 block text-[13px] font-medium';
  var NOTE  = 'text-[12px] text-muted-foreground';

  var NGANH = ['Chiên Con','Ấu Nhi','Thiếu Nhi','Nghĩa Sĩ','Hiệp Sĩ','Dự Tòng','Hôn Nhân'];
  var LOAI  = [['tn','Trắc nghiệm'],['tl','Tự luận'],['ds','Đúng - Sai']];
  var MUC   = [['de','Dễ'],['tb','TB'],['kho','Khó']];

  var _rows = [], _err = null, _loading = false, _preview = [];
  var _f = { nganh:'', khoi:'', bai:'', loai:'', muc_do:'', q:'' };

  function opts(list, cur){
    return list.map(function(o){
      var v = Array.isArray(o)? o[0] : o, l = Array.isArray(o)? o[1] : o;
      return '<option value="'+esc(v)+'"'+(String(cur)===String(v)?' selected':'')+'>'+esc(l)+'</option>';
    }).join('');
  }
  function labelOf(list, v){ for(var i=0;i<list.length;i++){ if(list[i][0]===v) return list[i][1]; } return v||''; }
  function badgeMuc(m){
    var map = { de:'bg-parish-green/15 text-parish-green', tb:'bg-parish-gold/15 text-parish-gold', kho:'bg-parish-danger/15 text-parish-danger' };
    return '<span class="'+(map[m]||map.tb)+' text-[11px] font-semibold px-2 py-0.5 rounded-full">'+esc(labelOf(MUC,m))+'</span>';
  }

  /* ================= B7: TR\u1ea0NG TH\u00c1I \u1ea8N/HI\u1ec6N NG\u00c2N H\u00c0NG ================= */
  function bankHidden(){ try{ return localStorage.getItem('qbank_hidden')==='1'; }catch(_){ return false; } }
  function setBankHidden(v){ try{ localStorage.setItem('qbank_hidden', v?'1':'0'); }catch(_){ } applyBankHidden(); }
  function applyBankHidden(){
    var hid = bankHidden();
    var wrap = document.getElementById('qbBankWrap');
    if(wrap) wrap.classList.toggle('hidden', hid);
    var b = document.getElementById('qbToggleBank');
    if(b) b.textContent = hid ? '\ud83d\udc41 Hi\u1ec7n Ng\u00e2n H\u00e0ng' : '\ud83d\ude48 \u1ea8n Ng\u00e2n H\u00e0ng';
  }

  /* ================= B7: G\u1eegI \u00dd KH\u1ed0I / L\u1edaP ================= */
  var _blocks = [], _lops = [], _optLoaded = false;
  var LSB = 'qbank_blocks';
  function lsBlocks(){ try{ return JSON.parse(localStorage.getItem(LSB)||'[]')||[]; }catch(_){ return []; } }
  function lsSaveBlocks(list){ try{ localStorage.setItem(LSB, JSON.stringify(list.slice(0,300))); }catch(_){ } }
  /* B7 (V39.14): datalist đặt thẳng ở body để mọi popup đều dùng được,
     kể cả khi thẻ ngân hàng đang ẩn hoặc chưa vẽ. */
  function ensureDatalist(){
    var dl = document.getElementById('blockOptions');
    if(!dl){ dl = document.createElement('datalist'); dl.id = 'blockOptions'; document.body.appendChild(dl); }
    else if(dl.parentNode !== document.body){ document.body.appendChild(dl); }
    var dl2 = document.getElementById('classOptions');
    if(!dl2){ dl2 = document.createElement('datalist'); dl2.id = 'classOptions'; document.body.appendChild(dl2); }
    return dl;
  }
  /* [FIX_PLAN_2 JS-65] Bare .sort() so sánh kiểu chuỗi (lexicographic) — "Khối 10" đứng TRƯỚC
     "Khối 2" vì ký tự '1' < '2'. Comparator tự nhiên (numeric:true) so đúng phần số bên trong. */
  function natCmp(a,b){ return String(a).localeCompare(String(b), undefined, {numeric:true, sensitivity:'base'}); }
  function paintClassOptions(){
    var dl = document.getElementById('classOptions'); if(!dl) return;
    var all = [];
    _lops.forEach(function(v){ v=String(v||'').trim(); if(v && all.indexOf(v)<0) all.push(v); });
    _rows.forEach(function(r){ var v=String(r.khoi||'').trim(); if(v && all.indexOf(v)<0) all.push(v); });
    all.sort(natCmp);
    dl.innerHTML = all.map(function(v){ return '<option value="'+esc(v)+'"></option>'; }).join('');
  }
  function paintBlockOptions(){
    var dl = ensureDatalist(); if(!dl) return;
    var all = [];
    _blocks.concat(_lops).concat(lsBlocks()).forEach(function(v){ v = String(v||'').trim(); if(v && all.indexOf(v)<0) all.push(v); });
    _rows.forEach(function(r){ var v = String(r.nganh||'').trim(); if(v && all.indexOf(v)<0) all.push(v); });
    all.sort(natCmp);
    dl.innerHTML = all.map(function(v){ return '<option value="'+esc(v)+'"></option>'; }).join('');
    paintClassOptions();
  }
  async function loadOptions(){
    if(_optLoaded) return; _optLoaded = true;
    var s = sb(); if(!s) return;
    try{
      var rl = await s.from('giao_ly_lop').select('ten_lop').limit(500);
      if(!rl.error && rl.data) _lops = rl.data.map(function(x){ return x.ten_lop; }).filter(Boolean);
    }catch(_){ }
    try{
      var rb = await s.from('custom_blocks').select('name').limit(500);
      if(rb.error) console.warn('[QLGX] Không đọc được bảng custom_blocks:', rb.error.message||rb.error);
      else if(rb.data) _blocks = rb.data.map(function(x){ return x.name; }).filter(Boolean);
    }catch(ex){ console.warn('[QLGX] custom_blocks:', ex && ex.message ? ex.message : ex); }
    paintBlockOptions();
  }
  /* B7 (V39.14): lưu Khối mới bằng upsert (không lỗi khi trùng tên) và luôn
     lưu bản sao vào localStorage để lần sau vẫn còn gợi ý dù CSDL chưa có bảng. */
  async function ensureBlock(name){
    name = String(name||'').trim(); if(!name) return;
    var ls = lsBlocks(); if(ls.indexOf(name)<0){ ls.push(name); lsSaveBlocks(ls); }
    if(_blocks.indexOf(name)>=0){ paintBlockOptions(); return; }
    _blocks.push(name); paintBlockOptions();
    var s = sb(); if(!s) return;
    try{
      var r = await s.from('custom_blocks').upsert({ name:name }, { onConflict:'name', ignoreDuplicates:true }).select();
      if(r && r.error) console.warn('[QLGX] Lưu Khối mới thất bại:', r.error.message||r.error);
    }catch(ex){ console.warn('[QLGX] Lưu Khối mới thất bại:', ex && ex.message ? ex.message : ex); }
  }
  window.gxEnsureBlock = ensureBlock;
  function lopOptionsHTML(cur){
    var all = [];
    _lops.forEach(function(v){ v=String(v||'').trim(); if(v && all.indexOf(v)<0) all.push(v); });
    _rows.forEach(function(r){ var v=String(r.khoi||'').trim(); if(v && all.indexOf(v)<0) all.push(v); });
    all.sort(natCmp);
    return all.map(function(v){ return '<option value="'+esc(v)+'"'+(String(cur||'')===v?' selected':'')+'>'+esc(v)+'</option>'; }).join('');
  }

  /* ================= SHELL ================= */
  function shell(){
    var el = document.getElementById('glExamCard'); if(!el) return null;    if(!canSee()){ el.classList.add('hidden'); el.innerHTML=''; return null; }
    el.classList.remove('hidden');
    if(el.querySelector('#qbList')) return el;
    el.innerHTML =
      '<div class="mb-3 flex flex-wrap items-center justify-between gap-2">'+
        '<h3 class="flex items-center gap-2 text-[14px] font-bold text-parish-blue"><i data-lucide="clipboard-list" class="h-4 w-4"></i>Khảo Thí — Ngân Hàng Câu Hỏi</h3>'+
        '<div class="flex flex-wrap items-center gap-2">'+
          '<span id="qbCount" class="text-[13px] font-semibold text-parish-blue">Đang có 0 câu</span>'+
          '<button type="button" id="qbToggleBank" class="h-9 rounded-md border border-parish-border px-3 text-[13px] font-semibold text-foreground">\ud83d\ude48 \u1ea8n Ng\u00e2n H\u00e0ng</button>'+
          '<button type="button" id="qbBtnOpen" class="bg-parish-blue hover:opacity-90 text-white h-10 text-[14px] font-semibold px-4 rounded-md"><span class="md:hidden">+</span><span class="hidden md:inline">+ Nh\u1eadp C\u00e2u H\u1ecfi</span></button>'+
        '</div>'+
      '</div>'+
      '<div id="qbBankWrap">'+
      '<div class="mb-3 grid grid-cols-2 gap-2 md:grid-cols-6">'+
        '<div><label class="'+LABEL+'">Khối</label><input id="qbfNganh" list="blockOptions" class="'+INPUT+'" placeholder="Tất cả" /></div>'+
        '<div><label class="'+LABEL+'">Lớp</label><input id="qbfKhoi" list="classOptions" class="'+INPUT+'" placeholder="Tất cả" /></div>'+
        '<div><label class="'+LABEL+'">Bài</label><input id="qbfBai" class="'+INPUT+'" placeholder="Tất cả" /></div>'+
        '<div><label class="'+LABEL+'">Loại</label><select id="qbfLoai" class="'+SEL+'"><option value="">Tất cả</option>'+opts(LOAI,'')+'</select></div>'+
        '<div><label class="'+LABEL+'">Mức độ</label><select id="qbfMuc" class="'+SEL+'"><option value="">Tất cả</option>'+opts(MUC,'')+'</select></div>'+
        '<div><label class="'+LABEL+'">Tìm kiếm</label><input id="qbfQ" class="'+INPUT+'" placeholder="Nội dung câu hỏi..." /></div>'+
      '</div>'+
      '<div class="mb-2 flex flex-wrap items-center gap-2">'+
        '<label class="flex items-center gap-1 text-[13px] font-semibold"><input type="checkbox" id="qbSelAll" class="h-4 w-4" /> Chọn tất cả</label>'+
        '<span id="qbSelInfo" class="'+NOTE+'"></span>'+
        '<button type="button" id="qbBulkDel" class="hidden h-9 rounded-md border border-parish-danger px-3 text-[13px] font-semibold text-parish-danger hover:bg-parish-danger/10">\ud83d\uddd1 Xo\u00e1 c\u00e1c c\u00e2u \u0111\u00e3 ch\u1ecdn</button>'+
      '</div>'+
      '<div id="qbList"><p class="'+NOTE+'">Đang tải câu hỏi...</p></div>'+
      '</div>';

    ensureDatalist();
    el.querySelector('#qbBtnOpen').onclick = function(){ openModal(); };
    el.querySelector('#qbToggleBank').onclick = function(){ setBankHidden(!bankHidden()); };
    el.querySelector('#qbSelAll').onchange = function(){
      var on = this.checked; _sel = {};
      if(on) filtered().forEach(function(r){ if(canRow(r)) _sel[r.id]=1; });
      paint();
    };
    el.querySelector('#qbBulkDel').onclick = function(){ bulkDelete(); };
    applyBankHidden();
    var bind = function(id, key){
      var e = el.querySelector(id); if(!e) return;
      /* Ô gõ chữ chỉ lọc khi đang gõ (oninput). Nếu gắn thêm onchange, lúc bấm vào nút Sửa/Xóa ô lọc mất focus →
         danh sách vẽ lại giữa mousedown và mouseup → lần bấm đầu bị nuốt mất. Ô chọn (select) vẫn dùng onchange. */
      var isSel = e.tagName==='SELECT';
      var fn = function(){ var v = e.value.trim(); if(_f[key]===v) return; _f[key] = v; paint(); };
      e.oninput = fn; if(isSel) e.onchange = fn;
    };
    bind('#qbfNganh','nganh'); bind('#qbfKhoi','khoi'); bind('#qbfBai','bai');
    bind('#qbfLoai','loai'); bind('#qbfMuc','muc_do'); bind('#qbfQ','q');
    ic();
    return el;
  }

  function filtered(){
    var q = (_f.q||'').toLowerCase();
    return _rows.filter(function(r){
      if(_f.nganh && String(r.nganh||'').toLowerCase().indexOf(_f.nganh.toLowerCase())<0) return false;
      if(_f.khoi && String(r.khoi||'').toLowerCase().indexOf(_f.khoi.toLowerCase())<0) return false;
      if(_f.bai && String(r.bai||'').toLowerCase().indexOf(_f.bai.toLowerCase())<0) return false;
      if(_f.loai && String(r.loai||'')!==_f.loai) return false;
      if(_f.muc_do && String(r.muc_do||'')!==_f.muc_do) return false;
      if(q && String(r.noi_dung||'').toLowerCase().indexOf(q)<0) return false;
      return true;
    });
  }

  function paint(){
    var box = document.getElementById('qbList'); if(!box) return;
    var cnt = document.getElementById('qbCount');
    var rows = filtered();
    if(cnt) cnt.textContent = 'Đang có '+rows.length+' câu';
    if(_err){ box.innerHTML = '<p class="text-[13px] text-parish-danger">Lỗi tải ngân hàng câu hỏi: '+esc(_err.message||_err)+'</p>'; return; }
    if(_loading && !_rows.length){ box.innerHTML = '<p class="'+NOTE+'">Đang tải câu hỏi...</p>'; return; }
    if(!rows.length){ box.innerHTML = '<p class="text-[18px] text-muted-foreground">Chưa có câu hỏi phù hợp.</p>'; return; }
    box.innerHTML = '<div class="space-y-2">'+rows.map(function(r,i){
      var mine = canRow(r);
      var checked = _sel[r.id] ? ' checked' : '';
      var ans = ['a','b','c','d'].map(function(k){
        var v = r['dap_an_'+k]; if(!v) return '';
        var on = String(r.dap_an_dung||'').toUpperCase()===k.toUpperCase();
        return '<div data-no-i18n class="text-[13px] '+(on?'font-semibold text-parish-green':'')+'">'+k.toUpperCase()+'. '+esc(v)+(on?' ✓':'')+'</div>';
      }).join('');
      return '<div class="rounded-md border border-parish-border p-3">'+
        '<div class="flex items-start justify-between gap-2">'+
          '<div class="min-w-0">'+
            '<div class="mb-1 flex flex-wrap items-center gap-2">'+
              (mine? '<input type="checkbox" data-qb-sel="'+esc(r.id)+'"'+checked+' class="h-4 w-4" />' : '')+
              badgeMuc(r.muc_do)+
              '<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-parish-power/10 text-parish-power">'+esc(labelOf(LOAI,r.loai))+'</span>'+
              '<span data-no-i18n class="'+NOTE+'">'+esc([r.nganh,r.khoi,r.bai].filter(Boolean).join(' • '))+'</span>'+
              '<span class="'+NOTE+'">'+esc(String(r.thang_diem==null?1:r.thang_diem))+' điểm</span>'+
            '</div>'+
            '<div data-no-i18n class="text-[13px] font-semibold">'+(i+1)+'. '+esc(r.noi_dung||'')+'</div>'+
            (ans?'<div class="mt-1 space-y-0.5">'+ans+'</div>':'')+
            (r.giai_thich?'<div class="mt-1 '+NOTE+'">Giải thích: <span data-no-i18n>'+esc(r.giai_thich)+'</span></div>':'')+
          '</div>'+
          '<div class="flex shrink-0 items-center gap-1">'+
            (canCopy()? '<button type="button" data-qb-copy="'+esc(r.id)+'" title="Sao chép" class="hover:bg-parish-power/10 p-1.5 rounded-md"><i data-lucide="copy" class="h-4 w-4 text-parish-power pointer-events-none"></i></button>' : '')+
            (mine? '<button type="button" data-qb-edit="'+esc(r.id)+'" title="Sửa" class="text-parish-gold hover:bg-parish-gold/10 p-1.5 rounded-md"><i data-lucide="pen" class="h-4 w-4 pointer-events-none"></i></button>' : '')+
            (mine? '<button type="button" data-qb-del="'+esc(r.id)+'" title="Xoá" class="text-parish-danger hover:bg-parish-danger/10 p-1.5 rounded-md"><i data-lucide="trash-2" class="h-4 w-4 pointer-events-none"></i></button>' : '')+
          '</div>'+
        '</div>'+
      '</div>';
    }).join('')+'</div>';
    box.querySelectorAll('[data-qb-sel]').forEach(function(cb){
      cb.onchange = function(){
        var id = cb.getAttribute('data-qb-sel');
        if(cb.checked) _sel[id]=1; else delete _sel[id];
        paintSelInfo();
      };
    });
    paintSelInfo();
    ic();
    applyBankHidden();
  }

  /* ================= B7 (V39.14): CHỌN NHIỀU + XOÁ HÀNG LOẠT ================= */
  var _sel = {};
  function selIds(){ return Object.keys(_sel).filter(function(id){
    var r = _rows.find(function(x){ return String(x.id)===String(id); });
    return !!(r && canRow(r));
  }); }
  function paintSelInfo(){
    var ids = selIds();
    var info = document.getElementById('qbSelInfo');
    var btn  = document.getElementById('qbBulkDel');
    if(info) info.textContent = ids.length ? ('Đã chọn '+ids.length+' câu') : '';
    if(btn) btn.classList.toggle('hidden', ids.length===0);
  }
  async function bulkDelete(){
    var ids = selIds();
    if(!ids.length){ T('Chưa chọn câu hỏi nào.','warning'); return; }
    if(!window.confirm('Xoá vĩnh viễn '+ids.length+' câu hỏi đã chọn?')) return;
    if(typeof window.gxAskPassword !== 'function'){ T('Chưa nạp được hộp xác nhận mật khẩu, nên chưa thể xoá.','error'); return; }
    var ok = await window.gxAskPassword('Xoá '+ids.length+' câu hỏi khỏi ngân hàng. Nhập mật khẩu của bạn để xác nhận.','Xoá hàng loạt câu hỏi');
    if(!ok) return;
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    var r = await s.from(TABLE).delete().in('id', ids).select();
    if(r.error){ T('Xoá thất bại: '+(r.error.message||''),'error'); return; }
    _rows = _rows.filter(function(x){ return ids.indexOf(String(x.id))<0; });
    _sel = {}; markBankDirty(); paint();
    var sa = document.getElementById('qbSelAll'); if(sa) sa.checked = false;
    T('Đã xoá '+ids.length+' câu hỏi','success');
  }

  async function load(){
    if(!shell()) return;
    var s = sb(); if(!s){ _err = new Error('Chưa cấu hình kết nối dữ liệu.'); paint(); return; }
    _loading = true; _err = null; paint();
    try{
      var r = await s.from(TABLE).select('*').order('created_at', { ascending:false }).limit(500);
      _loading = false;
      if(r.error){ _err = r.error; console.error('[QLGX] giao_ly_cau_hoi:', r.error); T('Lỗi tải câu hỏi (bảng giao_ly_cau_hoi): '+(r.error.message||''),'error'); paint(); return; }
      _rows = r.data||[];
      paint();
      paintBlockOptions();
      loadOptions();
    }catch(ex){ _loading = false; _err = ex; paint(); }
  }

  /* ================= MODAL ================= */
  function ensureModal(){
    if(document.getElementById('questionBankModal')) return;
    var radios = ['A','B','C','D'].map(function(k){
      return '<div class="flex items-center gap-2">'+
        '<input type="radio" name="qbCorrect" value="'+k+'" class="h-4 w-4 accent-[color:var(--parish-green)]"'+(k==='A'?' checked':'')+' />'+
        '<input data-qb-ans="'+k+'" class="'+INPUT+'" placeholder="Đáp án '+k+'" />'+
      '</div>';
    }).join('');
    var html =
    '<div id="questionBankModal" class="modal fixed inset-0 z-50 hidden items-start justify-center overflow-y-auto bg-black/50 p-4" onclick="qbCloseModal(event)">'+
      '<div class="my-8 w-full max-w-3xl overflow-hidden rounded-xl bg-parish-surface shadow-2xl" onclick="event.stopPropagation()">'+
        '<div class="flex items-center justify-between bg-parish-blue px-5 py-3">'+
          '<h3 class="text-[15px] font-bold text-white">Ngân Hàng Câu Hỏi</h3>'+
          '<button type="button" onclick="qbCloseModal()" class="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/15"><i data-lucide="x" class="h-5 w-5"></i></button>'+
        '</div>'+
        '<div class="flex gap-2 border-b border-parish-border px-5 pt-3">'+
          '<button type="button" data-qb-tab="one" class="rounded-t-md px-4 py-2 text-[14px] font-semibold">Nhập từng câu</button>'+
          '<button type="button" data-qb-tab="bulk" class="rounded-t-md px-4 py-2 text-[14px] font-semibold">Nhập nhanh hàng loạt</button>'+
        '</div>'+

        '<div id="qbTabOne" class="space-y-3 p-5">'+
          '<div class="grid grid-cols-2 gap-3 md:grid-cols-5">'+
            '<div><label class="'+LABEL+'">Khối</label><input id="qbNganh" list="blockOptions" value="Thiếu Nhi" class="'+INPUT+'" placeholder="VD: Thiếu Nhi" /></div>'+
            '<div><label class="'+LABEL+'">Lớp</label><input id="qbKhoi" list="blockOptions" class="'+INPUT+'" placeholder="VD: Lớp 1" /></div>'+
            '<div><label class="'+LABEL+'">Bài</label><input id="qbBai" class="'+INPUT+'" placeholder="VD: Bài 5" /></div>'+
            '<div><label class="'+LABEL+'">Loại câu hỏi</label><select id="qbLoai" class="'+SEL+'">'+opts(LOAI,'tn')+'</select></div>'+
            '<div><label class="'+LABEL+'">Mức độ</label><select id="qbMuc" class="'+SEL+'">'+opts(MUC,'tb')+'</select></div>'+
          '</div>'+
          '<div><label class="'+LABEL+'">Nội dung câu hỏi</label><textarea id="qbNoiDung" rows="3" class="w-full rounded-md border border-parish-border bg-parish-surface p-3 text-[15px] outline-none focus:border-parish-blue" placeholder="Nhập nội dung câu hỏi..."></textarea></div>'+
          '<div id="qbAnswers"><label class="'+LABEL+'">Đáp án (chọn ô tròn ở đáp án đúng)</label><div class="grid gap-2 md:grid-cols-2">'+radios+'</div></div>'+
          '<div id="qbTuLuanWrap" class="hidden"><label class="'+LABEL+'">Đáp án mẫu (tự luận — không bắt buộc)</label><textarea id="qbTuLuan" rows="3" class="w-full rounded-md border border-parish-border bg-parish-surface p-3 text-[15px] outline-none focus:border-parish-blue" placeholder="Gợi ý chấm / đáp án mẫu..."></textarea></div>'+
          '<div class="grid grid-cols-2 gap-3">'+
            '<div><label class="'+LABEL+'">Thang điểm</label><input id="qbDiem" type="number" step="0.25" min="0" value="1" class="'+INPUT+'" /></div>'+
            '<div><label class="'+LABEL+'">Giải thích</label><input id="qbGiaiThich" class="'+INPUT+'" placeholder="Không bắt buộc" /></div>'+
          '</div>'+
          '<div class="flex flex-wrap items-center gap-2">'+
            '<button type="button" id="qbSaveNext" class="bg-parish-green hover:opacity-90 text-white h-10 text-[14px] font-semibold px-4 rounded-md">💾 Lưu &amp; Nhập Câu Tiếp</button>'+
            '<button type="button" onclick="qbCloseModal()" class="h-10 rounded-md border border-parish-border px-4 text-[14px] font-semibold hover:bg-muted">Đóng</button>'+
            '<span class="'+NOTE+'">Sau khi lưu: giữ Khối/Lớp/Bài/Loại/Mức độ, chỉ xoá nội dung &amp; đáp án.</span>'+
          '</div>'+
          '<div><p class="'+LABEL+'">Câu vừa lưu trong phiên này</p><div id="qbSession" class="space-y-1"><p class="'+NOTE+'">Chưa có câu nào.</p></div></div>'+
        '</div>'+

        '<div id="qbTabBulk" class="hidden space-y-3 p-5">'+
          '<div><label class="'+LABEL+'">Dán danh sách câu hỏi</label>'+
            '<p class="'+NOTE+'">Dòng header mẫu: Khối | Lớp | Bài | Loại | Mức độ | Nội dung | A | B | C | D | Đáp án</p>'+
            '<textarea id="qbBulkText" rows="14" class="w-full rounded-md border border-parish-border bg-parish-surface p-3 text-[15px] outline-none focus:border-parish-blue" placeholder="Câu: &lt;nội dung&gt;&#10;A. ...&#10;*B. ...      (dấu * = đáp án đúng)&#10;C. ...&#10;D. ...&#10;&#10;(mỗi câu cách nhau 1 dòng trống)"></textarea></div>'+
          '<div class="grid grid-cols-2 gap-3 md:grid-cols-5">'+
            '<div><label class="'+LABEL+'">Khối</label><input id="qbBNganh" list="blockOptions" value="Thiếu Nhi" class="'+INPUT+'" placeholder="VD: Thiếu Nhi" /></div>'+
            '<div><label class="'+LABEL+'">Lớp</label><input id="qbBKhoi" list="blockOptions" class="'+INPUT+'" placeholder="VD: Lớp 1" /></div>'+
            '<div><label class="'+LABEL+'">Bài</label><input id="qbBBai" class="'+INPUT+'" /></div>'+
            '<div><label class="'+LABEL+'">Loại</label><select id="qbBLoai" class="'+SEL+'">'+opts(LOAI,'tn')+'</select></div>'+
            '<div><label class="'+LABEL+'">Mức độ</label><select id="qbBMuc" class="'+SEL+'">'+opts(MUC,'tb')+'</select></div>'+
          '</div>'+
          '<div class="flex flex-wrap items-center gap-2">'+
            '<button type="button" id="qbParse" class="bg-parish-power hover:opacity-90 text-white text-[14px] font-semibold px-4 py-2 rounded-md">Phân tích</button>'+
            '<button type="button" id="qbSaveAll" class="bg-parish-green hover:opacity-90 text-white text-[14px] font-semibold px-4 py-2 rounded-md">Lưu tất cả</button>'+
            '<span id="qbParseInfo" class="'+NOTE+'"></span>'+
          '</div>'+
          '<div id="qbSaveProgress" class="hidden">'+
            '<div class="h-2 w-full overflow-hidden rounded-full bg-muted"><div id="qbSaveBar" class="h-2 w-0 rounded-full bg-parish-green transition-all"></div></div>'+
            '<p id="qbSaveTxt" class="mt-1 '+NOTE+'"></p>'+
          '</div>'+
          '<div id="qbPreview"></div>'+
        '</div>'+
      '</div>'+
    '</div>';
    var d = document.createElement('div'); d.innerHTML = html.trim();
    document.body.appendChild(d.firstElementChild);

    var m = document.getElementById('questionBankModal');
    m.querySelectorAll('[data-qb-tab]').forEach(function(b){
      b.onclick = function(){ switchTab(b.getAttribute('data-qb-tab')); };
    });
    m.querySelector('#qbSaveNext').onclick = saveOne;
    m.querySelector('#qbParse').onclick = doParse;
    m.querySelector('#qbSaveAll').onclick = saveAll;
    m.querySelector('#qbLoaiWrap');
    var loai = m.querySelector('#qbLoai');
    loai.onchange = function(){ syncLoai(); };
    syncLoai();
    switchTab('one');
    ic();
  }

  function syncLoai(){
    var m = document.getElementById('questionBankModal'); if(!m) return;
    var v = m.querySelector('#qbLoai').value;
    var box = m.querySelector('#qbAnswers');
    box.classList.toggle('hidden', v==='tl');
    var tlw = m.querySelector('#qbTuLuanWrap');
    if(tlw) tlw.classList.toggle('hidden', v!=='tl');
    if(v==='ds'){
      m.querySelectorAll('[data-qb-ans]').forEach(function(inp,i){
        if(i===0 && !inp.value) inp.value='Đúng';
        if(i===1 && !inp.value) inp.value='Sai';
      });
    }
  }

  function switchTab(k){
    var m = document.getElementById('questionBankModal'); if(!m) return;
    m.querySelectorAll('[data-qb-tab]').forEach(function(b){
      var on = b.getAttribute('data-qb-tab')===k;
      b.className = 'rounded-t-md px-4 py-2 text-[14px] font-semibold '+(on
        ? 'bg-parish-blue text-white'
        : 'text-muted-foreground hover:bg-muted');
    });
    m.querySelector('#qbTabOne').classList.toggle('hidden', k!=='one');
    m.querySelector('#qbTabBulk').classList.toggle('hidden', k!=='bulk');
  }

  /* [VÁ #16 — A6, sửa lại] Cùng lỗi logic ngược (cho phép đóng khi bấm ĐÚNG nền) như glCloseModal. */
  window.qbCloseModal = function(ev){
    if(ev) return;
    var m = document.getElementById('questionBankModal'); if(m){ m.classList.add('hidden'); m.classList.remove('flex'); }
  };
  function openModal(){
    if(!canSee()){ T('Bạn không có quyền nhập câu hỏi.','warning'); return; }
    ensureModal();
    exitEdit();
    var m = document.getElementById('questionBankModal');
    m.classList.remove('hidden'); m.classList.add('flex');
    var t = m.querySelector('#qbNoiDung'); if(t) t.focus();
    ic();
  }

  /* ================= TAB 1: LƯU TỪNG CÂU ================= */
  var _session = [], _editId = null;
  function exitEdit(){
    _editId = null;
    var m = document.getElementById('questionBankModal'); if(!m) return;
    var b = m.querySelector('#qbSaveNext');
    b.textContent = '💾 Lưu & Nhập Câu Tiếp';
    b.className = 'bg-parish-green hover:opacity-90 text-white h-10 text-[14px] font-semibold px-4 rounded-md';
  }
  function paintSession(){
    var box = document.getElementById('qbSession'); if(!box) return;
    if(!_session.length){ box.innerHTML = '<p class="'+NOTE+'">Chưa có câu nào.</p>'; return; }
    box.innerHTML = _session.map(function(r,i){
      return '<div class="rounded-md border border-parish-border px-3 py-2 text-[13px]">'+
        badgeMuc(r.muc_do)+' <span data-no-i18n class="ml-1 font-semibold">'+esc(r.noi_dung)+'</span>'+
        '<span data-no-i18n class="ml-2 '+NOTE+'">'+esc([r.nganh,r.khoi,r.bai].filter(Boolean).join(' • '))+'</span></div>';
    }).join('');
  }

  async function saveOne(){
    var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
    var m = document.getElementById('questionBankModal');
    var noiDung = m.querySelector('#qbNoiDung').value.trim();
    if(!noiDung){ T('Vui lòng nhập nội dung câu hỏi.','warning'); m.querySelector('#qbNoiDung').focus(); return; }
    var loai = m.querySelector('#qbLoai').value;
    var ans = {};
    m.querySelectorAll('[data-qb-ans]').forEach(function(inp){ ans[inp.getAttribute('data-qb-ans')] = inp.value.trim(); });
    var correct = (m.querySelector('input[name="qbCorrect"]:checked')||{}).value || 'A';
    if(loai!=='tl'){
      var nA = ['A','B','C','D'].filter(function(k){ return ans[k]; }).length;
      if(nA < 2){ T('Câu trắc nghiệm/đúng-sai cần ít nhất 2 đáp án.','warning'); return; }
      if(!ans[correct]){ T('Đáp án đúng đang để trống.','warning'); return; }
    }
    var tlAns = (m.querySelector('#qbTuLuan')||{}).value || '';
    tlAns = String(tlAns).trim();

    var payload = {
      nganh: m.querySelector('#qbNganh').value.trim() || null,
      khoi: m.querySelector('#qbKhoi').value.trim() || null,
      bai: m.querySelector('#qbBai').value.trim() || null,
      loai: loai,
      muc_do: m.querySelector('#qbMuc').value,
      noi_dung: noiDung,
      dap_an_a: loai==='tl'? null : (ans.A||null),
      dap_an_b: loai==='tl'? null : (ans.B||null),
      dap_an_c: loai==='tl'? null : (ans.C||null),
      dap_an_d: loai==='tl'? null : (ans.D||null),
      dap_an_dung: loai==='tl'? null : correct,
      dap_an_tu_luan: loai==='tl'? (tlAns||null) : null,
      thang_diem: parseFloat(m.querySelector('#qbDiem').value||'1')||1,
      giai_thich: m.querySelector('#qbGiaiThich').value.trim() || null,
      created_by: uid()
    };
    var btn = m.querySelector('#qbSaveNext'); btn.disabled = true;
    var r;
    if(_editId){
      delete payload.created_by;
      r = await s.from(TABLE).update(payload).eq('id', _editId).select().single();
      if(r.error && missingCol(r.error,'dap_an_tu_luan')){ delete payload.dap_an_tu_luan; r = await s.from(TABLE).update(payload).eq('id', _editId).select().single(); }
    } else {
      r = await s.from(TABLE).insert(payload).select().single();
      if(r.error && missingCol(r.error,'dap_an_tu_luan')){ delete payload.dap_an_tu_luan; r = await s.from(TABLE).insert(payload).select().single(); }
    }
    btn.disabled = false;
    if(r.error){ T((_editId?'Cập nhật':'Lưu')+' thất bại: '+(r.error.message||''),'error'); return; }

    if(_editId){
      var ie = _rows.findIndex(function(x){ return String(x.id)===String(_editId); });
      if(ie>=0 && r.data) _rows[ie] = r.data;
      exitEdit(); paint();
      T('Đã cập nhật câu hỏi','success');
      window.qbCloseModal();
      return;
    }
    ensureBlock(payload.nganh);
    markBankDirty();
    _rows.unshift(r.data);
    _session.unshift(r.data);
    paintSession(); paint();
    /* giữ Khối/Lớp/Bài/Loại/Mức độ — chỉ xoá nội dung + đáp án */
    m.querySelector('#qbNoiDung').value = '';
    m.querySelectorAll('[data-qb-ans]').forEach(function(inp){ inp.value=''; });
    m.querySelector('#qbGiaiThich').value = '';
    var first = m.querySelector('input[name="qbCorrect"][value="A"]'); if(first) first.checked = true;
    syncLoai();
    m.querySelector('#qbNoiDung').focus();
    T('Đã lưu câu hỏi','success');
  }

  /* ================= TAB 2: NHẬP HÀNG LOẠT ================= */
  /* [V39 - CORE FIX] validateItem trước đây chỉ được khai báo trong IIFE của module
     "Giáo Lý — Card Bài Học" nên khi parseBulk() gọi tới trong module Khảo Thí sẽ ném
     ReferenceError -> nút "Phân tích" chết ở MỌI trường hợp. Khai báo lại cục bộ tại đây. */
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

  function parseBulk(text, defLoai){
    var blocks = String(text||'').replace(/\r/g,'').split(/\n\s*\n/);
    var NUM = { '1':'A', '2':'B', '3':'C', '4':'D' };
    var out = [];
    blocks.forEach(function(b){
      var lines = b.split('\n').map(function(x){ return x.trim(); }).filter(Boolean);
      if(!lines.length) return;
      var item = { noi_dung:'', A:'', B:'', C:'', D:'', correct:'', tu_luan:'', loai:(defLoai||'tn'), errors:[] };
      lines.forEach(function(ln){
        var mq = ln.match(/^C[\u00e2a]u\s*\d*\s*[:.)]?\s*(.*)$/i);
        var mk = ln.match(/^\u0110[\u00e1a]p\s*[\u00e1a]n\s*[:.]\s*([A-Da-d1-4])\s*$/i);
        var mt = ln.match(/^(\u0110[\u00e1a]p\s*[\u00e1a]n\s*m[\u1eaba]u|G[\u1ee3o]i\s*\u00fd\s*ch[\u1ea5a]m)\s*[:.]\s*(.+)$/i);
        var ma = ln.match(/^\s*(\*?)\s*([A-Da-d1-4])\s*[.)]\s*(.+)$/);
        if(mk){
          var kk = mk[1].toUpperCase(); item.correct = NUM[kk] || kk;
        } else if(mt){
          item.tu_luan = mt[2].trim();
        } else if(ma){
          var k = ma[2].toUpperCase(); k = NUM[k] || k;
          item[k] = ma[3].trim();
          if(ma[1]==='*') item.correct = k;
        } else if(mq && !item.noi_dung){
          item.noi_dung = mq[1].trim();
        } else if(!item.noi_dung){
          item.noi_dung = ln;
        }
      });
      if(item.loai==='ds'){
        if(!item.A) item.A = '\u0110\u00fang';
        if(!item.B) item.B = 'Sai';
      }
      validateItem(item);
      out.push(item);
    });
    return out;
  }

  function doParse(){
    try{
      var m = document.getElementById('questionBankModal');
      if(!m){ T('Không tìm thấy hộp thoại Ngân Hàng Câu Hỏi.','warning'); return; }
      var ta = m.querySelector('#qbBulkText');
      var sel = m.querySelector('#qbBLoai');
      var raw = ta ? String(ta.value||'') : '';
      if(!raw.trim()){
        _preview = [];
        var b0 = m.querySelector('#qbPreview'); if(b0) b0.innerHTML = '<p class="'+NOTE+'">Vui lòng dán nội dung câu hỏi trước khi bấm Phân tích.</p>';
        var i0 = m.querySelector('#qbParseInfo'); if(i0) i0.textContent = '';
        T('Chưa có nội dung để phân tích.','warning');
        return;
      }
      _preview = parseBulk(raw, sel ? sel.value : 'tn');
      paintPreview();
    }catch(err){
      console.error('[QLGX] Phân tích câu hỏi thất bại:', err);
      T('Phân tích câu hỏi thất bại: '+(err && err.message ? err.message : err),'warning');
    }
  }

  function paintPreview(){
    var m = document.getElementById('questionBankModal'); if(!m) return;
    var box = m.querySelector('#qbPreview');
    var info = m.querySelector('#qbParseInfo');
    if(!_preview.length){ box.innerHTML = '<p class="'+NOTE+'">Kh\u00f4ng ph\u00e2n t\u00edch \u0111\u01b0\u1ee3c c\u00e2u n\u00e0o.</p>'; info.textContent=''; return; }
    var bad = _preview.filter(function(x){ return x.errors.length; }).length;
    info.textContent = '\u0110\u00e3 ph\u00e2n t\u00edch '+_preview.length+' c\u00e2u'+(bad? (' \u2014 '+bad+' c\u00e2u c\u1ea7n s\u1eeda') : '');
    var LOAI_OPT = [['tn','Tr\u1eafc nghi\u1ec7m'],['ds','\u0110\u00fang/Sai'],['tl','T\u1ef1 lu\u1eadn']];
    box.innerHTML = '<div class="overflow-x-auto"><table class="w-full text-left text-[13px]">'+
      '<thead><tr class="border-b border-parish-border text-[12px] text-muted-foreground">'+
        '<th class="w-10 py-2 pr-2">#</th><th class="w-28 py-2 pr-2">Lo\u1ea1i c\u00e2u</th><th class="py-2 pr-2">N\u1ed9i dung</th>'+
        '<th class="py-2 pr-2">A</th><th class="py-2 pr-2">B</th><th class="py-2 pr-2">C</th><th class="py-2 pr-2">D</th>'+
        '<th class="w-20 py-2 pr-2">\u0110\u00fang</th><th class="w-14 py-2">Xo\u00e1</th></tr></thead><tbody>'+
      _preview.map(function(x,i){
        var isTL = String(x.loai||'tn')==='tl';
        var cell = function(k){
          if(isTL) return '<td class="py-1 pr-2 text-[12px] text-muted-foreground">\u2014</td>';
          return '<td class="py-1 pr-2"><input data-qbp="'+i+'" data-qbk="'+k+'" value="'+esc(x[k])+'" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-2 text-[13px]" /></td>';
        };
        return '<tr class="border-b border-parish-border/60 '+(x.errors.length?'bg-parish-danger/10':'')+'">'+
          '<td class="py-1 pr-2">'+(i+1)+'</td>'+
          '<td class="py-1 pr-2"><select data-qbp="'+i+'" data-qbk="loai" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-1 text-[13px]">'+
            LOAI_OPT.map(function(o){ return '<option value="'+o[0]+'"'+(String(x.loai||'tn')===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select></td>'+
          '<td class="py-1 pr-2"><input data-qbp="'+i+'" data-qbk="noi_dung" value="'+esc(x.noi_dung)+'" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-2 text-[13px]" />'+
            (isTL? '<input data-qbp="'+i+'" data-qbk="tu_luan" value="'+esc(x.tu_luan||'')+'" placeholder="\u0110\u00e1p \u00e1n m\u1eabu (kh\u00f4ng b\u1eaft bu\u1ed9c)" class="mt-1 h-9 w-full rounded-md border border-parish-border bg-parish-surface px-2 text-[13px]" />':'')+
            (x.errors.length? '<div class="text-[12px] text-parish-danger">'+esc(x.errors.join('; '))+'</div>':'')+'</td>'+
          cell('A')+cell('B')+cell('C')+cell('D')+
          '<td class="py-1 pr-2">'+(isTL? '<span class="text-[12px] text-muted-foreground">\u2014</span>' :
            '<select data-qbp="'+i+'" data-qbk="correct" class="h-9 w-full rounded-md border border-parish-border bg-parish-surface px-1 text-[13px]">'+
            ['','A','B','C','D'].map(function(k){ return '<option value="'+k+'"'+(x.correct===k?' selected':'')+'>'+(k||'--')+'</option>'; }).join('')+'</select>')+'</td>'+
          '<td class="py-1"><button type="button" data-qbdel="'+i+'" class="text-parish-danger hover:bg-parish-danger/10 p-1.5 rounded-md"><i data-lucide="trash-2" class="h-4 w-4 pointer-events-none"></i></button></td>'+
        '</tr>';
      }).join('')+'</tbody></table></div>';

    box.querySelectorAll('[data-qbp]').forEach(function(inp){
      var handler = function(){
        var i = +inp.getAttribute('data-qbp'), k = inp.getAttribute('data-qbk');
        _preview[i][k] = inp.value;
        var it = _preview[i];
        if(k==='loai'){
          if(it.loai==='ds'){ if(!it.A) it.A='\u0110\u00fang'; if(!it.B) it.B='Sai'; }
          validateItem(it); paintPreview(); return;
        }
        validateItem(it);
        var tr = inp.closest('tr');
        if(tr) tr.className = 'border-b border-parish-border/60 '+(it.errors.length?'bg-parish-danger/10':'');
      };
      inp.oninput = handler; inp.onchange = handler;
    });
    box.querySelectorAll('[data-qbdel]').forEach(function(b){
      b.onclick = function(){ _preview.splice(+b.getAttribute('data-qbdel'),1); paintPreview(); };
    });
    ic();
  }

  function rerenderPreview(){ paintPreview(); }

  async function saveAll(){
    var m = document.getElementById('questionBankModal');
    var btn = m ? m.querySelector('#qbSaveAll') : null;
    try{
      var s = sb(); if(!s){ T('Chưa cấu hình kết nối dữ liệu.','error'); return; }
      if(!_preview.length){ T('Chưa có dữ liệu. Bấm "Phân tích" trước.','warning'); return; }
      if(btn && btn.disabled) return;
      if(typeof window.gxOnline==='function' && !window.gxOnline()){ T('Mất kết nối mạng. Chưa lưu được câu hỏi.','error'); return; }
      _preview.forEach(validateItem);
      var bad = _preview.filter(function(x){ return x.errors.length; });
      if(bad.length){ paintPreview(); T('Còn '+bad.length+' câu cần sửa, vui lòng xem dòng tô đỏ.','warning'); return; }
      if(!m){ T('Không tìm thấy hộp thoại Ngân Hàng Câu Hỏi.','warning'); return; }
      var base = {
        nganh: m.querySelector('#qbBNganh').value.trim() || null,
        khoi: m.querySelector('#qbBKhoi').value.trim() || null,
        bai: m.querySelector('#qbBBai').value.trim() || null,
        muc_do: m.querySelector('#qbBMuc').value,
        thang_diem: 1,
        created_by: uid()
      };
      var payload = _preview.map(function(x){
        var lo = String(x.loai||'tn'), tl = (lo==='tl');
        return Object.assign({}, base, {
          loai: lo,
          noi_dung: String(x.noi_dung||'').trim(),
          dap_an_a: tl? null : (x.A||null), dap_an_b: tl? null : (x.B||null),
          dap_an_c: tl? null : (x.C||null), dap_an_d: tl? null : (x.D||null),
          dap_an_dung: tl? null : (x.correct||null),
          dap_an_tu_luan: tl? (String(x.tu_luan||'').trim()||null) : null
        });
      });

      /* [V39.35] Lưu theo lô 100 dòng + thanh tiến trình. */
      var prog = m.querySelector('#qbSaveProgress');
      var bar  = m.querySelector('#qbSaveBar');
      var ptxt = m.querySelector('#qbSaveTxt');
      function setProg(done, total){
        if(!prog) return;
        prog.classList.remove('hidden');
        var pc = total ? Math.round(done*100/total) : 0;
        if(bar) bar.style.width = pc+'%';
        if(ptxt) ptxt.textContent = 'Đang lưu '+done+'/'+total+' câu ('+pc+'%)';
      }
      if(btn){ btn.disabled = true; btn.textContent = 'Đang lưu...'; }
      var CHUNK = 100, saved = [], done = 0, total = payload.length, dropTL = false;
      setProg(0, total);
      for(var i=0; i<payload.length; i+=CHUNK){
        var lot = payload.slice(i, i+CHUNK);
        if(dropTL) lot.forEach(function(p){ delete p.dap_an_tu_luan; });
        var r = await s.from(TABLE).insert(lot).select();
        if(r.error && missingCol(r.error,'dap_an_tu_luan')){
          dropTL = true;
          lot.forEach(function(p){ delete p.dap_an_tu_luan; });
          r = await s.from(TABLE).insert(lot).select();
        }
        if(r.error){
          if(btn){ btn.disabled = false; btn.textContent = 'Lưu tất cả'; }
          if(prog) prog.classList.add('hidden');
          console.error('[QLGX] giao_ly_cau_hoi insert:', r.error);
          T('Lưu thất bại (bảng giao_ly_cau_hoi): '+(r.error.message||r.error)+(saved.length?(' — đã lưu được '+saved.length+' câu.'):''),'error');
          if(saved.length){ _rows = saved.concat(_rows); paint(); }
          return;
        }
        saved = saved.concat(r.data||[]);
        done += lot.length;
        setProg(done, total);
      }
      if(btn){ btn.disabled = false; btn.textContent = 'Lưu tất cả'; }
      if(prog) prog.classList.add('hidden');
      ensureBlock(base.nganh);
      markBankDirty();
      _rows = saved.concat(_rows);
      _preview = [];
      m.querySelector('#qbBulkText').value = '';
      m.querySelector('#qbPreview').innerHTML = '';
      m.querySelector('#qbParseInfo').textContent = '';
      paint();
      T('Đã lưu '+(saved.length||total)+' câu hỏi','success');
    }catch(ex){
      if(btn){ btn.disabled = false; btn.textContent = 'Lưu tất cả'; }
      var pg = m ? m.querySelector('#qbSaveProgress') : null; if(pg) pg.classList.add('hidden');
      console.error('[QLGX] Lưu tất cả câu hỏi thất bại:', ex);
      T('Lưu tất cả thất bại (bảng giao_ly_cau_hoi): '+(ex && ex.message ? ex.message : ex)+((typeof saved!=='undefined' && saved && saved.length)?(' — đã lưu được '+saved.length+' câu.'):''),'error');
    }
  }

  /* ================= B7: SAO CH\u00c9P C\u00c2U H\u1ece I ================= */
  function closeCopy(){ var m=document.getElementById('qbCopyModal'); if(m) m.remove(); }
  function openCopy(id){
    var row = _rows.find(function(r){ return String(r.id)===String(id); });
    if(!row) return;
    if(!canCopy()){ T('B\u1ea1n kh\u00f4ng c\u00f3 quy\u1ec1n sao ch\u00e9p c\u00e2u h\u1ecfi.','warning'); return; }
    closeCopy();
    var w = document.createElement('div');
    w.id = 'qbCopyModal';
    w.className = 'fixed inset-0 z-[10001] flex items-center justify-center bg-black/50 p-4';
    w.innerHTML =
      '<div class="w-full max-w-md rounded-xl border border-parish-border bg-parish-surface p-4 text-foreground shadow-2xl">'+
        '<h3 class="text-[15px] font-bold">Sao ch\u00e9p c\u00e2u h\u1ecfi</h3>'+
        '<p data-no-i18n class="mt-1 '+NOTE+'">'+esc(String(row.noi_dung||'').slice(0,120))+'</p>'+
        '<div class="mt-3 space-y-3">'+
          '<div><label class="text-[12px] font-semibold text-muted-foreground">Kh\u1ed1i</label>'+
            '<input id="qbCpBlock" list="blockOptions" class="h-9 w-full rounded-md border border-parish-border bg-transparent px-3 text-[13px]" value="'+esc(row.nganh||'')+'" placeholder="Nh\u1eadp ho\u1eb7c ch\u1ecdn kh\u1ed1i" /></div>'+
          '<div><label class="text-[12px] font-semibold text-muted-foreground">L\u1edbp</label>'+
            '<input id="qbCpClass" list="classOptions" class="h-9 w-full rounded-md border border-parish-border bg-transparent px-3 text-[13px]" value="'+esc(row.khoi||'')+'" placeholder="Nh\u1eadp ho\u1eb7c ch\u1ecdn l\u1edbp" /></div>'+
        '</div>'+
        '<div class="mt-4 flex justify-end gap-2">'+
          '<button type="button" id="qbCpCancel" class="h-9 rounded-md border border-parish-border px-3 text-[13px] font-semibold text-foreground">H\u1ee7y</button>'+
          '<button type="button" id="qbCpOk" class="h-9 rounded-md bg-parish-gold px-3 text-[13px] font-semibold text-white">Sao ch\u00e9p</button>'+
        '</div>'+
      '</div>';
    document.body.appendChild(w);
    w.querySelector('#qbCpCancel').onclick = closeCopy;
    w.querySelector('#qbCpOk').onclick = function(){ doCopy(row, w); };
    ic();
  }
  async function doCopy(row, w){
    var s = sb(); if(!s){ T('Ch\u01b0a c\u1ea5u h\u00ecnh k\u1ebft n\u1ed1i d\u1eef li\u1ec7u.','error'); return; }
    var blk = w.querySelector('#qbCpBlock').value.trim();
    var cls = w.querySelector('#qbCpClass').value.trim();
    if(!blk){ T('Vui l\u00f2ng ch\u1ecdn ho\u1eb7c nh\u1eadp Kh\u1ed1i.','warning'); return; }
    if(!cls){ T('Vui l\u00f2ng ch\u1ecdn ho\u1eb7c nh\u1eadp L\u1edbp.','warning'); return; }
    var payload = {
      nganh: blk, khoi: cls || null, bai: row.bai || null,
      loai: row.loai || 'tn', muc_do: row.muc_do || 'tb',
      noi_dung: row.noi_dung || '',
      dap_an_a: row.dap_an_a||null, dap_an_b: row.dap_an_b||null,
      dap_an_c: row.dap_an_c||null, dap_an_d: row.dap_an_d||null,
      dap_an_dung: row.dap_an_dung||null,
      dap_an_tu_luan: row.dap_an_tu_luan||null,
      thang_diem: (row.thang_diem==null?1:row.thang_diem),
      giai_thich: row.giai_thich||null,
      created_by: uid()
    };
    var btn = w.querySelector('#qbCpOk'); btn.disabled = true;
    var r = await s.from(TABLE).insert(payload).select().single();
    if(r.error && missingCol(r.error,'dap_an_tu_luan')){ delete payload.dap_an_tu_luan; r = await s.from(TABLE).insert(payload).select().single(); }
    btn.disabled = false;
    if(r.error || !r.data){ T('Sao ch\u00e9p th\u1ea5t b\u1ea1i: '+((r.error&&r.error.message)||''),'error'); return; }
    await ensureBlock(blk);
    markBankDirty();
    _rows.unshift(r.data);
    closeCopy(); paint();
    T('\u0110\u00e3 sao ch\u00e9p c\u00e2u h\u1ecfi \u0111\u1ebfn Kh\u1ed1i '+blk+' \u2014 L\u1edbp '+cls,'success');
  }

  /* ================= SỬA / XOÁ ================= */
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-qb-edit],[data-qb-del],[data-qb-copy]') : null;
    if(!t) return;
    var ide = t.getAttribute('data-qb-edit'), idd = t.getAttribute('data-qb-del'), idc = t.getAttribute('data-qb-copy');
    if(idc) openCopy(idc); else if(ide) editRow(ide); else if(idd) delRow(idd);
  });

  function editRow(id){
    var row = _rows.find(function(r){ return String(r.id)===String(id); });
    if(!row) return;
    if(!canRow(row)){ T('Bạn chỉ được sửa câu hỏi do mình tạo.','warning'); return; }
    ensureModal();
    var m = document.getElementById('questionBankModal');
    m.classList.remove('hidden'); m.classList.add('flex');
    switchTab('one');
    m.querySelector('#qbNganh').value = row.nganh || '';
    m.querySelector('#qbKhoi').value = row.khoi || '';
    m.querySelector('#qbBai').value = row.bai || '';
    m.querySelector('#qbLoai').value = row.loai || 'tn';
    m.querySelector('#qbMuc').value = row.muc_do || 'tb';
    m.querySelector('#qbNoiDung').value = row.noi_dung || '';
    m.querySelectorAll('[data-qb-ans]').forEach(function(inp){
      inp.value = row['dap_an_'+inp.getAttribute('data-qb-ans').toLowerCase()] || '';
    });
    var c = m.querySelector('input[name="qbCorrect"][value="'+(String(row.dap_an_dung||'A').toUpperCase())+'"]');
    if(c) c.checked = true;
    m.querySelector('#qbDiem').value = (row.thang_diem==null?1:row.thang_diem);
    m.querySelector('#qbGiaiThich').value = row.giai_thich || '';
    var tlin = m.querySelector('#qbTuLuan'); if(tlin) tlin.value = row.dap_an_tu_luan || '';
    syncLoai();
    _editId = id;
    var b = m.querySelector('#qbSaveNext');
    b.textContent = '💾 Cập Nhật Câu Hỏi';
    b.className = 'bg-parish-gold hover:opacity-90 text-white h-10 text-[14px] font-semibold px-4 rounded-md';
    m.querySelector('#qbNoiDung').focus();
    ic();
  }

  async function delRow(id){
    var row = _rows.find(function(r){ return String(r.id)===String(id); });
    if(!row) return;
    if(!canRow(row)){ T('Bạn chỉ được xoá câu hỏi do mình tạo.','warning'); return; }
    if(!window.confirm('Xoá câu hỏi này?')) return;
    if(typeof window.gxGuardDestructive!=='function'){ T('Chưa nạp được hộp xác nhận mật khẩu, nên chưa thể xoá.','error'); return; }
    if(!(await window.gxGuardDestructive('Nhập mật khẩu của bạn để xác nhận xoá câu hỏi này.','Xoá câu hỏi'))) return;
    var s = sb(); if(!s) return;
    var r = await s.from(TABLE).delete().eq('id', id);
    if(r.error){ T('Xoá thất bại: '+(r.error.message||''),'error'); return; }
    _rows = _rows.filter(function(x){ return String(x.id)!==String(id); });
    delete _sel[id]; markBankDirty();
    paint(); T('Đã xoá câu hỏi','success');
  }

  /* ================= HOOK ================= */
  try{ if(document.body) ensureDatalist(); else document.addEventListener('DOMContentLoaded', function(){ ensureDatalist(); }); }catch(_){ }
  window.renderGL_glExamCard = function(){
    if(!shell()) return;
    loadOptions();
    if(!_rows.length && !_loading) load(); else paint();
  };
})();
