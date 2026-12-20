/* SFides — core.js : hàm dùng chung bản offline cho mã Giáo Lý gốc.
 * Danh sách tên bắt buộc: tools/core-contract.json
 * Khởi động: SfidesCore.init(db)  →  SfidesCore.setUser(profile) */
(function(){
  'use strict';
  var W = window, D = document;

  function esc(s){
    return String(s==null?'':s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function icon(){ try{ if(W.lucide) W.lucide.createIcons(); }catch(_){} }
  function el(tag, cls, html){ var e=D.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
  function show(m){ m.classList.remove('hidden'); m.classList.add('flex'); }
  function hide(m){ m.classList.add('hidden'); m.classList.remove('flex'); }

  /* ---------- thông báo ---------- */
  function toast(msg, variant, opts){
    var styles = { success:['bg-parish-green','check-circle-2'], info:['bg-parish-blue','info'], warning:['bg-parish-gold','alert-triangle'], error:['bg-parish-danger','alert-octagon'] };
    var s = styles[variant] || styles.success;
    var box = D.getElementById('toastContainer');
    if(!box){ box = el('div','pointer-events-none fixed inset-x-0 top-20 z-[10060] flex flex-col items-center gap-2 px-4'); box.id='toastContainer'; D.body.appendChild(box); }
    var t = el('div','pointer-events-auto flex w-full max-w-sm items-center gap-3 overflow-hidden rounded-lg border border-parish-border bg-parish-surface shadow-2xl',
      '<span class="flex h-full w-1.5 self-stretch '+s[0]+'"></span><i data-lucide="'+s[1]+'" class="h-5 w-5 shrink-0"></i>'
      + '<p class="flex-1 py-3 text-[14px] font-medium">'+((opts&&opts.html)?String(msg):esc(msg))+'</p>'
      + '<button type="button" aria-label="Đóng" class="mr-2 h-7 w-7">✕</button>');
    t.querySelector('button').onclick = function(){ t.remove(); };
    box.appendChild(t); icon();
    setTimeout(function(){ t.remove(); }, 3200);
  }

  /* ---------- hộp thoại ---------- */
  function ensureDialog(){
    var m = D.getElementById('gxBigDialogModal'); if(m) return m;
    m = el('div','fixed inset-0 z-[9999] hidden items-center justify-center bg-black/60 p-4',
      '<div id="gxBigDialogBox" class="w-full max-w-md rounded-xl border-2 bg-parish-surface p-5 shadow-2xl">'
      + '<h3 id="gxBigDialogTitle" class="text-center text-[19px] font-bold"></h3>'
      + '<div id="gxBigDialogBody" class="mt-3 text-[15px] leading-relaxed"></div>'
      + '<div id="gxBigDialogInputWrap" class="mt-3 hidden"><input id="gxBigDialogInput" type="text" class="h-12 w-full rounded-md border-2 border-parish-border bg-parish-surface px-3 text-center text-[18px] font-bold outline-none"></div>'
      + '<div class="mt-5 flex justify-end gap-2"><button type="button" id="gxBigDialogCancel" class="rounded-md border border-parish-border px-4 py-2.5 font-bold"></button>'
      + '<button type="button" id="gxBigDialogConfirm" class="rounded-md px-4 py-2.5 font-bold text-white"></button></div></div>');
    m.id='gxBigDialogModal'; D.body.appendChild(m); return m;
  }
  function gxBigDialog(opts){
    opts = opts || {};
    var m = ensureDialog(), q = function(id){ return D.getElementById(id); };
    var ok = q('gxBigDialogConfirm'), no = q('gxBigDialogCancel'), inp = q('gxBigDialogInput');
    q('gxBigDialogTitle').textContent = opts.title || 'Xác nhận';
    q('gxBigDialogBody').innerHTML = opts.html || '';
    q('gxBigDialogBox').classList.toggle('border-parish-danger', !!opts.danger);
    q('gxBigDialogInputWrap').classList.toggle('hidden', !opts.withInput);
    inp.value = opts.inputValue || ''; inp.placeholder = opts.inputPlaceholder || '';
    inp.classList.remove('border-parish-danger');
    no.textContent = opts.cancelText || 'Hủy'; ok.textContent = opts.confirmText || 'Xác Nhận';
    ok.classList.toggle('bg-parish-danger', !!opts.danger); ok.classList.toggle('bg-parish-blue', !opts.danger);
    show(m);
    if(opts.withInput) setTimeout(function(){ inp.focus(); inp.select(); }, 60);
    no.onclick = function(){ hide(m); if(typeof opts.onCancel==='function') opts.onCancel(); };
    ok.onclick = function(){
      var val = opts.withInput ? inp.value.trim() : undefined;
      if(opts.withInput && opts.required && !val){ inp.focus(); inp.classList.add('border-parish-danger'); return; }
      hide(m); if(typeof opts.onConfirm==='function') opts.onConfirm(val);
    };
  }
  function gxBigConfirmAsync(opts){
    return new Promise(function(resolve){
      gxBigDialog(Object.assign({}, opts, { onConfirm:function(){ resolve(true); }, onCancel:function(){ resolve(false); } }));
    });
  }
  function showRedAlert(message, onConfirm, title, confirmLabel){
    gxBigDialog({ danger:true, title:title||'⚠️ Cảnh Báo Xác Nhận Xóa', html:message||'Thao tác này <b>KHÔNG THỂ KHÔI PHỤC</b>!',
      cancelText:'HỦY BỎ', confirmText:confirmLabel||'XÁC NHẬN XÓA HOÀN TOÀN', onConfirm:onConfirm });
  }
  /* Xoá an toàn: nhập mật khẩu → cảnh báo đỏ → perform() → onDone() */
  async function startGenericDelete(ctx){
    if(!(await W.gxAskPassword('Nhập mật khẩu để xoá '+(ctx.label||'bản ghi')+'.', 'Xác Nhận Xoá Dữ Liệu'))) return;
    showRedAlert('Bạn có chắc chắn muốn <b>XÓA HOÀN TOÀN</b> '+esc(ctx.label||'bản ghi này')+'?<br>Thao tác này <b>KHÔNG THỂ KHÔI PHỤC</b>!', async function(){
      try{ await ctx.perform(); if(ctx.onDone) ctx.onDone(); }
      catch(e){ toast('Xoá thất bại: '+((e&&e.message)||e), 'error'); }
    });
  }

  /* ---------- bảng thao tác (nút ⋮) ---------- */
  function gxOpenActionSheet(opts){
    opts = opts || {};
    var items = Array.isArray(opts.items) ? opts.items : [];
    var old = D.getElementById('gxActionSheet'); if(old) old.remove();
    var sheet = el('div','fixed inset-0 z-[9996] flex items-end justify-center bg-black/50',
      '<div class="max-h-[70vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-parish-surface p-3 shadow-2xl">'
      + '<div class="mb-2 flex justify-between px-1"><h3 class="text-[15px] font-bold">'+esc(opts.title||'Thao tác')+'</h3><button type="button" data-x="1" aria-label="Đóng">✕</button></div>'
      + (items.map(function(it,i){ return '<button type="button" data-i="'+i+'" class="flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-[15px] hover:bg-foreground/5">'
          + (it.icon?'<i data-lucide="'+esc(it.icon)+'" class="h-5 w-5 shrink-0"></i>':'')+'<span>'+esc(it.label||'')+'</span></button>'; }).join('')
        || '<p class="p-4 text-center text-[13px]">Không có thao tác nào.</p>')
      + '</div>');
    sheet.id='gxActionSheet';
    sheet.addEventListener('click', function(e){
      var b = e.target.closest('button');
      if(e.target===sheet || (b && b.dataset.x)){ sheet.remove(); return; }
      if(b && b.dataset.i!=null){ var it=items[+b.dataset.i]; sheet.remove(); if(it&&typeof it.onClick==='function') it.onClick(); }
    });
    D.body.appendChild(sheet); icon();
  }

  /* ---------- modal chung ---------- */
  function openModal(id){ var m=D.getElementById(id); if(m) show(m); }
  function closeModal(id, backdropEvent){ if(backdropEvent) return; var m=D.getElementById(id); if(m) hide(m); }

  /* ---------- in, Excel, tệp ---------- */
  function gxTodayVN(){ var d=new Date(); return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear(); }
  function gxPrintSheetA4(innerHtml){ W.openPrintView({ title:'BẢN IN', subtitle:'Ngày in: '+gxTodayVN(), bodyHtml:innerHtml }); }
  function gxXlsxCell(v){
    if(v==null) return '';
    if(typeof v!=='string') return v;
    var s = v.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
    return /^[=+\-@\t\r]/.test(s) ? "'"+s : s;   // chặn công thức Excel độc hại
  }
  async function gxOpenSignedUrl(client, bucket, path, expiresSec, opts){
    var r = await client.storage.from(bucket).createSignedUrl(path, expiresSec);
    if(r.error || !r.data || !r.data.signedUrl){ toast(((opts&&opts.errPrefix)||'Không mở được file')+'.', 'error'); return null; }
    W.open(r.data.signedUrl, '_blank', 'noopener'); return r.data.signedUrl;
  }

  /* ---------- tài khoản & vai trò ---------- */
  var ROLE_LABEL = { admin:'Quản Trị Viên', bhg_admin:'Quản Trị Ban Hành Giáo', truong_ban_giao_ly:'Trưởng Ban Giáo Lý', pho_ban_giao_ly:'Phó Ban Giáo Lý', giao_ly_vien:'Giáo Lý Viên', bhg:'Ban Hành Giáo (chỉ xem)', huynh_truong:'Huynh Trưởng' };
  var ROLE_RANK = { admin:1, bhg_admin:2, truong_ban_giao_ly:3, pho_ban_giao_ly:4, giao_ly_vien:5, huynh_truong:6, bhg:7 };
  function hasRole(r){ return ((W.currentUser && W.currentUser.roles) || []).indexOf(r) !== -1; }
  function isAdmin(){ return hasRole('admin') || hasRole('bhg_admin'); }
  function isBGL(){ return isAdmin() || hasRole('truong_ban_giao_ly'); }
  function isGLV(){ return hasRole('giao_ly_vien'); }
  function gxCanSeeGiaoLy(){ return Object.keys(ROLE_LABEL).some(hasRole); }
  function gxSortRoles(list){
    return (Array.isArray(list)?list:[]).filter(function(r,i,a){ return r && a.indexOf(r)===i; })
      .sort(function(a,b){ return (ROLE_RANK[a]||50)-(ROLE_RANK[b]||50); });
  }
  function gxGetDeviceId(){
    var v=null; try{ v=localStorage.getItem('sfides_device_id'); }catch(_){}
    if(!v){ v = crypto.randomUUID().slice(0,9).toUpperCase(); try{ localStorage.setItem('sfides_device_id', v); }catch(_){} }
    return v;
  }

  /* Phần thuộc app tổng (Hội Đoàn) — SFides không có */
  function noop(){}

  Object.assign(W, {
    gxEsc:esc, icon:icon, toast:toast, gxBigDialog:gxBigDialog, gxBigConfirmAsync:gxBigConfirmAsync, showRedAlert:showRedAlert,
    startGenericDelete:startGenericDelete, gxOpenActionSheet:gxOpenActionSheet, openModal:openModal, closeModal:closeModal,
    gxTodayVN:gxTodayVN, gxPrintSheetA4:gxPrintSheetA4, gxXlsxCell:gxXlsxCell, gxOpenSignedUrl:gxOpenSignedUrl,
    gxOnline:function(){ return true; },            // dữ liệu nằm trên máy → luôn "trực tuyến"
    hasRole:hasRole, isAdmin:isAdmin, isBGL:isBGL, isGLV:isGLV, gxCanSeeGiaoLy:gxCanSeeGiaoLy, gxSortRoles:gxSortRoles,
    roleLabelV4:function(r){ return ROLE_LABEL[r] || r || 'Khách'; },
    displayUsername:function(o){ return o ? (o.username || String(o.email||'').split('@')[0]) : ''; },
    gxGetDeviceId:gxGetDeviceId,
    currentUser:null, CURRENT_USER:null,
    ASSOCS:[], setAssoc:noop, renderAssoc:noop,
    __units:{ parents:[], children:[] }, getPastoralUnits:function(){ return W.__units; },
    _allHouseholds:[],                              // Giai đoạn 4.3: mini sổ hộ sẽ nạp vào đây
    gxParishHead:{ diocese:'', parish:'' }, PARISH:{ address:'' }, __parishInfo:{ deanery:'', parish_name:'' },
    gxApplyRegistryBooks:null,                      // của Sổ Bộ Bí Tích (app tổng)
    getSupabase:function(){ return W.supabaseClient || null; }
  });

  var DB = null;
  W.SfidesCore = {
    ROLE_LABEL:ROLE_LABEL,
    init:function(db){
      DB = db;
      W.supabaseClient = db.client;
      var cfg = db.table('parish_configs').filter(function(r){ return String(r.id)==='1'; })[0] || {};
      W.gxParishHead.diocese = cfg.diocese_name || ''; W.gxParishHead.parish = cfg.parish_name || '';
      W.PARISH.address = cfg.address || '';
      W.__parishInfo.parish_name = cfg.parish_name || '';
      W._allHouseholds = db.table('households');
    },
    /* 8.9.9.5b: danh sách hộ cho form liên kết chỉ gồm hộ người dùng được thấy (GLV: cùng giáo khu / tổ) */
    setUser:function(u){ W.currentUser = u; W.CURRENT_USER = u; if(DB){ W._allHouseholds = DB.visible ? DB.visible('households') : DB.table('households'); } }
  };
})();
/* SFides — hộp nhập một dòng, thay prompt() vì Electron không hỗ trợ. */
window.sfPrompt = function(message){
  return new Promise(function(done){
    var box = document.createElement('div');
    box.id = 'sfPrompt';
    box.className = 'fixed inset-0 flex items-center justify-center bg-black/60 p-3';
    box.style.zIndex = 10000;
    box.innerHTML = '<form class="w-full max-w-sm rounded-lg bg-parish-surface p-4 shadow-lg">'
      + '<p class="mb-2 text-[14px] font-semibold" data-msg></p>'
      + '<input type="text" autocomplete="off" class="w-full rounded-md border border-parish-border bg-background px-3 py-2 text-[14px]">'
      + '<div class="mt-3 flex justify-end gap-2"><button type="button" data-no class="rounded-md bg-foreground/10 px-4 py-2 text-[13px] font-semibold">Hủy</button>'
      + '<button type="submit" class="rounded-md bg-parish-blue px-4 py-2 text-[13px] font-semibold text-white">Đồng ý</button></div></form>';
    box.querySelector('[data-msg]').textContent = message || '';
    var input = box.querySelector('input');
    function close(v){ box.remove(); done(v); }
    box.querySelector('form').onsubmit = function(e){ e.preventDefault(); close(input.value); };
    box.querySelector('[data-no]').onclick = function(){ close(null); };
    box.onkeydown = function(e){ if(e.key === 'Escape') close(null); };
    document.body.appendChild(box);
    input.focus();
  });
};
/* 6.3 — mã Giáo Lý (giaoly/02-qr-diem-danh.js…) mở hộp thoại bằng SfidesModal do js/hop-thoai.js cung cấp (nạp SAU core.js và ghi đè tên này).
   Đây là bản giữ chỗ để hợp đồng tên toàn cục (tools/core-contract.json) đủ ngay từ core.js và để báo lỗi rõ ràng nếu hop-thoai.js chưa được nạp. */
window.SfidesModal = window.SfidesModal || {
  open: function(){ throw new Error('SfidesModal not loaded: js/hop-thoai.js must come after core.js'); },
  depth: function(){ return 0; }
};
