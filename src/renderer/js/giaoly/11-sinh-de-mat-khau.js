(function(){
  'use strict';
  var D = document;
  function sbx(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  function uid(){ var u=window.currentUser||null; return (u&&u.id)||null; }
  function isBGL(){ try{ return !!(window.isBGL && window.isBGL()); }catch(_){ return false; } }
  function isGLV(){ try{ return !!(window.isGLV && window.isGLV()); }catch(_){ return false; } }
  function isAdminX(){ var u=window.currentUser||{}; return u.role==='admin'||u.role==='bhg_admin'; }

  /* ============ A. XÁC NHẬN MẬT KHẨU DÙNG CHUNG ============ */
  function ensurePwModal(){
    if(D.getElementById('gxPwConfirmModal')) return D.getElementById('gxPwConfirmModal');
    var m=D.createElement('div');
    m.id='gxPwConfirmModal';
    m.className='fixed inset-0 z-[10000] hidden items-center justify-center bg-black/50 p-4';
    m.innerHTML=
      '<div class="w-full max-w-md rounded-lg bg-parish-danger p-5 text-white shadow-sm">'+
        '<h3 id="gxPwTitle" class="text-[17px] font-bold">Xác nhận mật khẩu</h3>'+
        '<p id="gxPwDesc" class="mt-1 text-[13px] text-white/90"></p>'+
        '<input id="gxPwInput" type="password" autocomplete="current-password" placeholder="Mật khẩu tài khoản đang đăng nhập" class="mt-3 h-10 w-full rounded-md border border-white/50 bg-white/10 px-3 text-[15px] text-white outline-none placeholder-white/70 focus:border-white" />'+
        '<p id="gxPwErr" class="mt-2 hidden rounded-md bg-white/15 px-3 py-2 text-[13px]"></p>'+
        '<div class="mt-4 flex gap-2">'+
          '<button type="button" id="gxPwCancel" class="h-10 flex-1 rounded-md bg-white/15 text-[14px] font-semibold hover:bg-white/25">Hủy</button>'+
          '<button type="button" id="gxPwOk" class="h-10 flex-1 rounded-md bg-white text-[14px] font-bold text-parish-danger hover:bg-white/90">Xác nhận</button>'+
        '</div>'+
      '</div>';
    D.body.appendChild(m);
    return m;
  }
  // gxAskPassword(desc) -> Promise<boolean>
  window.gxAskPassword = function(desc, title){
    var m=ensurePwModal();
    D.getElementById('gxPwTitle').textContent = title||'Xác nhận mật khẩu';
    D.getElementById('gxPwDesc').textContent = desc||'';
    var inp=D.getElementById('gxPwInput'), err=D.getElementById('gxPwErr');
    inp.value=''; err.classList.add('hidden'); err.textContent='';
    m.classList.remove('hidden'); m.classList.add('flex');
    setTimeout(function(){ try{ inp.focus(); }catch(_){ } }, 60);
    return new Promise(function(resolve){
      function close(v){ m.classList.add('hidden'); m.classList.remove('flex'); resolve(v); }
      D.getElementById('gxPwCancel').onclick=function(){ close(false); };
      D.getElementById('gxPwOk').onclick=async function(){
        var pw=inp.value;
        if(!pw){ err.textContent='Vui lòng nhập mật khẩu.'; err.classList.remove('hidden'); return; }
        var s=sbx();
        if(!s){ close(true); return; }
        try{
          var email=(window.currentUser&&window.currentUser.email)||null;
          if(!email){ var u=await s.auth.getUser(); email=u&&u.data&&u.data.user&&u.data.user.email; }
          if(!email){ err.textContent='Không xác định được tài khoản đang đăng nhập.'; err.classList.remove('hidden'); return; }
          var r=await s.auth.signInWithPassword({ email:email, password:pw });
          if(r.error){ err.textContent='Mật khẩu không đúng.'; err.classList.remove('hidden'); return; }
        }catch(ex){ err.textContent='Lỗi xác thực: '+(ex.message||ex); err.classList.remove('hidden'); return; }
        close(true);
      };
      inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); D.getElementById('gxPwOk').click(); } };
    });
  };

  /* gxGuardDestructive(desc, title) -> Promise<boolean>
     Cổng chung cho thao tác xoá của giáo lý viên / huynh trưởng: họ phải nhập mật khẩu CỦA CHÍNH MÌNH
     (kiểm bằng băm lưu trên máy, chạy offline). Ban Giáo Lý (quản trị, quản trị BHG, trưởng ban, phó ban)
     không bị hỏi thêm. Nếu hộp mật khẩu chưa nạp thì CHẶN (trả false), không cho qua. */
  var BGL_KHONG_HOI = ['admin','bhg_admin','truong_ban_giao_ly','pho_ban_giao_ly'];
  function thuocBanGiaoLy(){
    var u=window.currentUser||{};
    var ds=(Array.isArray(u.roles)?u.roles.slice():[]); if(u.role) ds.push(u.role);
    return ds.some(function(r){ return BGL_KHONG_HOI.indexOf(r)!==-1; });
  }
  window.gxGuardDestructive = async function(desc, title){
    if(thuocBanGiaoLy()) return true;
    if(typeof window.gxAskPassword!=='function'){
      T('Chưa nạp được hộp xác nhận mật khẩu, nên chưa thể xoá.','error');
      return false;
    }
    return !!(await window.gxAskPassword(desc, title));
  };

  /* ============ B. XOÁ HỌC VIÊN CẦN MẬT KHẨU GLV ============ */
  D.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-gl-del]') : null;
    if(!t) return;
    if(t.getAttribute('data-pw-ok')==='1'){ t.removeAttribute('data-pw-ok'); return; }
    e.preventDefault(); e.stopPropagation();
    window.gxAskPassword('Nhập mật khẩu giáo lý viên để xác nhận xoá học viên này.','Xoá học viên').then(function(ok){
      if(!ok) return;
      t.setAttribute('data-pw-ok','1');
      t.click();
    });
  }, true);

  /* ============ C. BADGE TÀI KHOẢN — BỎ DÒNG ĐẦU ============ */
  window.updateUserAccountBadge = function(){
    var el = D.getElementById('userAccountBadge'); if(!el) return;
    var u = window.currentUser;
    if(!u){ el.classList.add('hidden'); el.innerHTML=''; return; }
    var raw = ((Array.isArray(u.roles) && u.roles.length) ? u.roles : [u.role])
      .filter(function(r){ return !!r; });
    var list = (typeof window.gxSortRoles==='function') ? window.gxSortRoles(raw) : raw;
    var roles = (typeof window.roleLabelV4==='function') ? window.roleLabelV4(list[0]) : (list[0]||'');
    var allLabels = list.map(function(r){ try{ return window.roleLabelV4(r); }catch(_){ return r; } }).join(' · ');
    el.innerHTML =
      '<p class="text-[10px] text-white/80 leading-tight">' + esc(window.displayUsername(u)) + '</p>' +
      '<p class="font-semibold text-parish-gold leading-tight" title="'+esc(allLabels)+'">' + esc(roles) + '</p>';
    el.classList.remove('hidden');
  };
  try{ window.updateUserAccountBadge(); }catch(_){ }

  /* ============ D. HỘI ĐOÀN — SỬA / XOÁ ============ */
  function assocList(){ try{ return (typeof ASSOCS!=='undefined'?ASSOCS:(window.ASSOCS||[])); }catch(_){ return window.ASSOCS||[]; } }
  function activeAssocId(){ try{ return (typeof activeAssoc!=='undefined'?activeAssoc:window.activeAssoc); }catch(_){ return window.activeAssoc; } }
  function rerenderAssoc(){ try{ if(typeof renderAssoc==='function') renderAssoc(); }catch(_){ } }

  function assocModal(id, title, a){
    var old=D.getElementById(id); if(old) old.remove();
    var m=D.createElement('div');
    m.id=id;
    m.className='fixed inset-0 z-[9990] hidden items-center justify-center bg-black/50 p-4';
    var I='h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[15px] outline-none focus:border-parish-blue';
    m.innerHTML=
      '<div class="w-full max-w-lg rounded-lg bg-parish-surface p-5 shadow-sm">'+
        '<h3 class="mb-3 text-[17px] font-bold text-parish-blue">'+esc(title)+'</h3>'+
        '<div class="space-y-3">'+
          '<label class="block"><span class="mb-1 block text-[13px] font-medium">Tên Hội Đoàn <span class="text-parish-danger">*</span></span><input id="'+id+'_name" class="'+I+'" value="'+esc((a&&a.name)||'')+'" placeholder="Ví dụ: Ca Đoàn Cêcilia"></label>'+
          '<label class="block"><span class="mb-1 block text-[13px] font-medium">Trưởng Hội Đoàn</span><input id="'+id+'_leader" class="'+I+'" value="'+esc((a&&a.leader)||'')+'" placeholder="Họ và tên"></label>'+
          '<label class="block"><span class="mb-1 block text-[13px] font-medium">Điện Thoại Liên Hệ</span><input id="'+id+'_phone" inputmode="numeric" class="'+I+'" value="'+esc((a&&a.phone)||'')+'" placeholder="09xxxxxxxx"></label>'+
          '<label class="block"><span class="mb-1 block text-[13px] font-medium">Ghi Chú / Mục Đích</span><textarea id="'+id+'_note" rows="3" class="w-full rounded-md border border-parish-border bg-parish-surface px-3 py-2 text-[15px] outline-none focus:border-parish-blue">'+esc((a&&a.note)||'')+'</textarea></label>'+
        '</div>'+
        '<div class="mt-4 flex gap-2">'+
          '<button type="button" id="'+id+'_cancel" class="h-10 flex-1 rounded-md border border-parish-border text-[14px] font-semibold">Hủy</button>'+
          '<button type="button" id="'+id+'_ok" class="h-10 flex-1 rounded-md bg-parish-blue text-[14px] font-semibold text-white hover:opacity-90">Lưu</button>'+
        '</div>'+
      '</div>';
    D.body.appendChild(m);
    m.classList.remove('hidden'); m.classList.add('flex');
    D.getElementById(id+'_cancel').onclick=function(){ m.remove(); };
    return m;
  }

  window.gxOpenEditAssoc = function(){
    if(!isAdminX()){ T('Chỉ Admin / Ban Hành Giáo được sửa hội đoàn.','warning'); return; }
    var a=assocList().find(function(x){ return String(x.id)===String(activeAssocId()); });
    if(!a){ T('Vui lòng chọn một hội đoàn trước.','warning'); return; }
    var id='gxEditAssocModal';
    var m=assocModal(id,'Sửa Thông Tin Hội Đoàn',a);
    D.getElementById(id+'_ok').onclick=async function(){
      var name=(D.getElementById(id+'_name').value||'').trim();
      if(!name){ T('Vui lòng nhập tên hội đoàn.','warning'); return; }
      var leader=(D.getElementById(id+'_leader').value||'').trim();
      var phone=(D.getElementById(id+'_phone').value||'').trim();
      var note=(D.getElementById(id+'_note').value||'').trim();
      var s=sbx();
      if(s && !String(a.id).startsWith('a')){
        var r=await s.from('associations').update({ name:name }).eq('id', a.id);
        if(r.error){ T('Lưu thất bại: '+r.error.message,'error'); return; }
      }
      a.name=name; a.leader=leader; a.phone=phone; a.note=note;
      m.remove(); rerenderAssoc(); T('Đã cập nhật hội đoàn.','success');
    };
  };

  window.gxDeleteAssoc = async function(){
    if(!isAdminX()){ T('Chỉ Admin / Ban Hành Giáo được xoá hội đoàn.','warning'); return; }
    var a=assocList().find(function(x){ return String(x.id)===String(activeAssocId()); });
    if(!a){ T('Vui lòng chọn một hội đoàn trước.','warning'); return; }
    var ok=await window.gxAskPassword('Hội đoàn "'+(a.name||'')+'" và toàn bộ dữ liệu liên quan sẽ bị xoá vĩnh viễn. Nhập mật khẩu Admin để xác nhận.','Xoá hội đoàn');
    if(!ok) return;
    var s=sbx();
    if(s){
      try{ await s.from('association_members').delete().eq('association_id', a.id); }catch(_){ }
      var r=await s.from('associations').delete().eq('id', a.id);
      if(r.error){ T('Xoá thất bại: '+r.error.message,'error'); return; }
    }
    var arr=assocList(); var i=arr.findIndex(function(x){ return String(x.id)===String(a.id); });
    if(i>=0) arr.splice(i,1);
    try{
      var nxt=arr[0]&&arr[0].id;
      if(typeof setAssoc==='function' && nxt) setAssoc(nxt); else { window.activeAssoc=nxt; rerenderAssoc(); }
    }catch(_){ rerenderAssoc(); }
    T('Đã xoá hội đoàn.','success');
  };

  function injectAssocButtons(){
    var tabs=D.getElementById('assocTabs'); if(!tabs) return;
    if(tabs.querySelector('#gxBtnEditAssoc')) return;
    if(!isAdminX()) return;
    /* [VÁ #16 — B3] Thêm "hidden md:inline-block" — trên mobile 2 nút này ẩn hẳn (đã gộp vào
       action sheet của nút "+", xem gxOpenAssocActionSheet()); trên desktop hiện y hệt trước. */
    var base='hidden md:inline-block rounded-md px-3 py-2 text-[13px] font-semibold border ';
    var e=D.createElement('button');
    e.type='button'; e.id='gxBtnEditAssoc';
    e.className=base+'border-parish-gold text-parish-gold hover:bg-parish-gold/10 ml-2';
    e.textContent='✏️ Sửa';
    e.onclick=function(ev){ ev.preventDefault(); ev.stopPropagation(); window.gxOpenEditAssoc(); };
    var d=D.createElement('button');
    d.type='button'; d.id='gxBtnDeleteAssoc';
    d.className=base+'border-parish-danger text-parish-danger hover:bg-parish-danger/10 ml-2';
    d.textContent='🗑️ Xoá';
    d.onclick=function(ev){ ev.preventDefault(); ev.stopPropagation(); window.gxDeleteAssoc(); };
    tabs.appendChild(e); tabs.appendChild(d);
  }
  setInterval(injectAssocButtons, 900);
  setTimeout(injectAssocButtons, 1200);

  /* ============ E. SINH ĐỀ THI TỰ ĐỘNG ============ */
  var QT='giao_ly_cau_hoi', ET='giao_ly_de_thi';
  var INPUT='h-10 w-full rounded-md border border-parish-border bg-parish-surface px-3 text-[15px] outline-none focus:border-parish-blue';
  var LABEL='mb-1 block text-[13px] font-medium';
  var NOTE='text-[12px] text-muted-foreground';
  var _bank=[], _bankLoaded=false, _exams=[], _cfgParish=null;

  function canSee(){ return isBGL()||isGLV(); }

  async function loadBank(){
    var s=sbx(); if(!s) return;
    var r=await s.from(QT).select('*').limit(2000);
    if(r.error){ console.error('[QLGX] giao_ly_cau_hoi:', r.error); T('Không tải được ngân hàng câu hỏi (bảng giao_ly_cau_hoi): '+r.error.message,'error'); return; }
    _bank=r.data||[]; _bankLoaded=true;
    try{ window.__gxBankDirty=false; }catch(_){ }
  }
  async function loadParish(){
    if(_cfgParish) return _cfgParish;
    var s=sbx(); if(!s) return (_cfgParish={});
    try{
      var r=await s.from('parish_configs').select('*').eq('id',1).maybeSingle();
      _cfgParish=(r&&r.data)||{};
    }catch(_){ _cfgParish={}; }
    return _cfgParish;
  }
  function parishName(){
    var c=_cfgParish||{};
    return String(c.parish_name||c.ten_giao_xu||(D.getElementById('cfgParishName')||{}).value||'GIÁO XỨ DŨNG LẠC').toUpperCase();
  }
  function deaneryName(){
    var c=_cfgParish||{};
    return String(c.deanery||c.giao_hat||c.ten_giao_hat||'GIÁO HẠT').toUpperCase();
  }

  function uniq(arr){ var o={}, r=[]; arr.forEach(function(v){ if(v&&!o[v]){ o[v]=1; r.push(v); } }); return r.sort(); }
  function shuffle(a){ // Fisher–Yates
    for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; }
    return a;
  }

  /* ---- Hộp thoại (6.4): .sf-modal cỡ rất lớn dùng SfidesModal; giữ nguyên mọi id cũ ---- */
  var _box=null, _modal=null, _running=false;
  function setHidden(el, hide){ if(el) el.hidden=!!hide; return el; }
  function F(forId, label, ctl, cls){ return '<div class="sf-field'+(cls?' '+cls:'')+'"><label class="sf-label" for="'+forId+'">'+label+'</label>'+ctl+'</div>'; }
  function ensureModal(){
    if(_box) return _box;
    var old=D.getElementById('examGeneratorModal'); if(old) { _box=old; return old; }
    var box=D.createElement('div');
    box.id='examGeneratorModal';
    box.className='sf-modal__box sf-modal--xl';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','egHeading');
    box.innerHTML=
      '<header class="sf-modal__header"><h2 id="egHeading" class="sf-modal__title">🎲 Tạo Đề Thi Tự Động</h2>'+
        '<button type="button" id="egClose" class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'+
      '<div class="sf-modal__body">'+
        '<div class="sf-eg">'+
          '<div class="sf-eg__form">'+
            '<section class="sf-form-section" aria-labelledby="egG1"><h3 class="sf-form-section__title" id="egG1">Thông tin đề</h3><div class="sf-form-grid">'+
              F('egTitle','Tên bài thi','<input id="egTitle" class="sf-input" autocomplete="off" placeholder="Kiểm tra Giáo lý học kỳ I" />','sf-field--wide')+
              F('egNganh','Khối','<select id="egNganh" class="sf-select"></select>')+
              F('egKhoi','Lớp','<select id="egKhoi" class="sf-select"></select>')+
              F('egBai','Bài (chọn nhiều)','<select id="egBai" multiple size="5" class="sf-select" aria-describedby="egBaiHint"></select><p id="egBaiHint" class="sf-field__hint">Bỏ trống = tất cả các bài của khối/lớp.</p>','sf-field--wide')+
            '</div></section>'+
            '<section class="sf-form-section" aria-labelledby="egG2"><h3 class="sf-form-section__title" id="egG2">Số câu và điểm</h3><div class="sf-form-grid">'+
              F('egNTN','Số câu trắc nghiệm','<input id="egNTN" type="number" class="sf-input" min="0" value="10" aria-describedby="egCntErr" />')+
              F('egDTN','Tổng điểm phần TN','<input id="egDTN" type="number" class="sf-input" min="0" step="0.25" value="6" />')+
              F('egNTL','Số câu tự luận','<input id="egNTL" type="number" class="sf-input" min="0" value="2" aria-describedby="egCntErr" />')+
              F('egDTL','Tổng điểm phần TL','<input id="egDTL" type="number" class="sf-input" min="0" step="0.25" value="4" />')+
              '<p id="egCntErr" class="sf-field__error sf-field--wide" role="alert" hidden>Cần ít nhất 1 câu hỏi.</p>'+
            '</div></section>'+
            '<section class="sf-form-section" aria-labelledby="egG3"><h3 class="sf-form-section__title" id="egG3">Độ khó và thời gian</h3><div class="sf-form-grid">'+
              '<div class="sf-field sf-field--wide"><label class="sf-label" for="egPde">Tỷ lệ độ khó (%)</label>'+
                '<div class="sf-eg__trio">'+
                  '<input id="egPde" type="number" class="sf-input" min="0" max="100" value="40" placeholder="Dễ" aria-label="Dễ" aria-describedby="egPctErr" />'+
                  '<input id="egPtb" type="number" class="sf-input" min="0" max="100" value="40" placeholder="TB" aria-label="TB" aria-describedby="egPctErr" />'+
                  '<input id="egPkho" type="number" class="sf-input" min="0" max="100" value="20" placeholder="Khó" aria-label="Khó" aria-describedby="egPctErr" />'+
                '</div>'+
                '<p id="egPctErr" class="sf-field__error" role="alert" hidden>Tổng tỷ lệ phải bằng 100%.</p></div>'+
              F('egTime','Thời gian (phút)','<input id="egTime" type="number" class="sf-input" min="1" value="45" />')+
              F('egN','Số mã đề','<input id="egN" type="number" class="sf-input" min="1" max="20" value="2" />')+
            '</div></section>'+
          '</div>'+
          '<aside class="sf-eg__side" aria-labelledby="egG4">'+
            '<h3 class="sf-form-section__title" id="egG4">Ngân hàng hiện có</h3>'+
            '<p id="egStat" class="sf-eg__stat" aria-live="polite">Dễ 0 / TB 0 / Khó 0</p>'+
            '<p id="egStat2" class="sf-field__hint"></p>'+
            '<p id="egWarn" class="sf-eg__warn" role="alert" hidden></p>'+
          '</aside>'+
        '</div>'+
        '<section id="egResult" class="sf-eg__result" aria-labelledby="egG5" hidden><h3 class="sf-form-section__title" id="egG5">Xem trước đề</h3>'+
          '<div id="egTabs" class="sf-tabs" role="tablist" aria-label="Mã đề"></div>'+
          '<div id="egPreview" role="tabpanel"></div></section>'+
      '</div>'+
      '<footer class="sf-modal__footer sf-modal__footer--split">'+
        '<div class="sf-eg__actions"><button type="button" id="egPdfDe" class="sf-btn sf-btn--secondary">📥 Tải PDF Đề Thi</button>'+
          '<button type="button" id="egPdfDa" class="sf-btn sf-btn--secondary">📥 Tải PDF Đáp Án</button></div>'+
        '<div class="sf-eg__actions"><button type="button" data-x class="sf-btn sf-btn--secondary">Đóng</button>'+
          '<button type="button" id="egRun" class="sf-btn sf-btn--primary">Sinh Đề</button></div>'+
      '</footer>';
    function closeIt(){ if(_modal) _modal.close('close'); }
    box.querySelector('[data-x]').onclick=closeIt;
    ['egNganh','egKhoi','egBai','egNTN','egNTL','egPde','egPtb','egPkho'].forEach(function(id){
      var e=box.querySelector('#'+id); if(e) e.onchange=e.oninput=function(){
        if(id==='egNganh'){ fillKhoi(); }
        if(id==='egNganh'||id==='egKhoi'){ fillBai(); }
        refreshStat();
      };
    });
    box.querySelector('#egRun').onclick=runGenerate;
    box.querySelector('#egPdfDe').onclick=function(){ exportPDF(false); };
    box.querySelector('#egPdfDa').onclick=function(){ exportPDF(true); };
    _box=box;
    return box;
  }

  /* B7 (V39.14): Khối = cột nganh, Lớp = cột khoi (đúng nhãn của 2 popup nhập). */
  function curNganh(){ return (D.getElementById('egNganh')||{}).value||''; }
  function curKhoi(){ return (D.getElementById('egKhoi')||{}).value||''; }
  function fillNganh(){
    var sel=D.getElementById('egNganh'); if(!sel) return;
    var cur=sel.value;
    var list=uniq(_bank.map(function(r){ return String(r.nganh||''); }));
    sel.innerHTML='<option value="">Tất cả</option>'+list.map(function(k){ return '<option value="'+esc(k)+'">'+esc(k)+'</option>'; }).join('');
    if(cur && list.indexOf(cur)>=0) sel.value=cur;
  }
  function fillKhoi(){
    var sel=D.getElementById('egKhoi'); if(!sel) return;
    var cur=sel.value, ng=curNganh();
    var list=uniq(_bank.filter(function(r){ return !ng || String(r.nganh||'')===ng; }).map(function(r){ return String(r.khoi||''); }));
    sel.innerHTML='<option value="">Tất cả</option>'+list.map(function(k){ return '<option value="'+esc(k)+'">'+esc(k)+'</option>'; }).join('');
    if(cur && list.indexOf(cur)>=0) sel.value=cur;
    fillBai();
  }
  function fillBai(){
    var sel=D.getElementById('egBai'); if(!sel) return;
    var ng=curNganh(), khoi=curKhoi();
    var list=uniq(_bank.filter(function(r){
      if(ng && String(r.nganh||'')!==ng) return false;
      if(khoi && String(r.khoi||'')!==khoi) return false;
      return true;
    }).map(function(r){ return String(r.bai||''); }));
    sel.innerHTML=list.map(function(b){ return '<option value="'+esc(b)+'">'+esc(b)+'</option>'; }).join('');
  }
  function selectedBai(){
    var sel=D.getElementById('egBai'); if(!sel) return [];
    return Array.prototype.slice.call(sel.selectedOptions||[]).map(function(o){ return o.value; });
  }
  function num(id, dflt){ var e=D.getElementById(id); var v=parseFloat(e&&e.value); return isNaN(v)?(dflt||0):v; }

  function poolFor(){
    var ng=curNganh();
    var khoi=curKhoi();
    var bais=selectedBai();
    return _bank.filter(function(r){
      if(ng && String(r.nganh||'')!==ng) return false;
      if(khoi && String(r.khoi||'')!==khoi) return false;
      if(bais.length && bais.indexOf(String(r.bai||''))<0) return false;
      return true;
    });
  }
  function splitPool(pool){
    return {
      tn: pool.filter(function(r){ return String(r.loai||'tn')!=='tl'; }),
      tl: pool.filter(function(r){ return String(r.loai||'')==='tl'; })
    };
  }
  function byMuc(list){
    return { de:list.filter(function(r){ return r.muc_do==='de'; }),
             tb:list.filter(function(r){ return r.muc_do==='tb'; }),
             kho:list.filter(function(r){ return r.muc_do==='kho'; }) };
  }
  function matrixFor(n){
    var pde=num('egPde',0), ptb=num('egPtb',0), pkho=num('egPkho',0);
    var de=Math.round(n*pde/100), tb=Math.round(n*ptb/100);
    var kho=n-de-tb; if(kho<0){ tb+=kho; kho=0; if(tb<0){ de+=tb; tb=0; } }
    return { de:de, tb:tb, kho:kho };
  }
  function pctOk(){
    var t=num('egPde',0)+num('egPtb',0)+num('egPkho',0);
    var ok = Math.round(t)===100;
    ['egPde','egPtb','egPkho'].forEach(function(id){
      var e=D.getElementById(id); if(!e) return;
      if(ok) e.removeAttribute('aria-invalid'); else e.setAttribute('aria-invalid','true');
    });
    setHidden(D.getElementById('egPctErr'), ok);
    return ok;
  }
  var MUCLBL={de:'Dễ',tb:'TB',kho:'Khó'};

  function shortage(){
    var pool=poolFor(), sp=splitPool(pool);
    var nTN=Math.max(0, Math.round(num('egNTN',0))), nTL=Math.max(0, Math.round(num('egNTL',0)));
    var miss=[];
    [['tn',sp.tn,nTN],['tl',sp.tl,nTL]].forEach(function(pair){
      var kind=pair[0], list=pair[1], n=pair[2];
      if(!n) return;
      var m=matrixFor(n), g=byMuc(list);
      ['de','tb','kho'].forEach(function(k){
        var need=m[k], have=g[k].length;
        if(have<need) miss.push('Thiếu '+(need-have)+' câu mức '+MUCLBL[k]+' ('+(kind==='tn'?'trắc nghiệm':'tự luận')+')');
      });
    });
    return miss;
  }

  function refreshStat(){
    var pool=poolFor(), g=byMuc(pool), sp=splitPool(pool);
    var st=D.getElementById('egStat'); if(st) st.textContent='Dễ '+g.de.length+' / TB '+g.tb.length+' / Khó '+g.kho.length;
    var st2=D.getElementById('egStat2'); if(st2) st2.textContent='Trắc nghiệm: '+sp.tn.length+' câu · Tự luận: '+sp.tl.length+' câu';
    var okPct=pctOk();
    var miss=shortage();
    var w=D.getElementById('egWarn'), run=D.getElementById('egRun');
    var bad = !okPct || miss.length>0;
    if(w){
      if(miss.length){ w.textContent=miss.join(' · '); w.hidden=false; }
      else if(!okPct){ w.textContent='Tổng tỷ lệ độ khó phải bằng 100%.'; w.hidden=false; }
      else w.hidden=true;
    }
    if(run && !_running) run.disabled=bad;
    if(Math.round(num('egNTN',0))+Math.round(num('egNTL',0))>0) cntErr(false);
  }
  function cntErr(on){
    setHidden(D.getElementById('egCntErr'), !on);
    ['egNTN','egNTL'].forEach(function(id){ var e=D.getElementById(id); if(!e) return; if(on) e.setAttribute('aria-invalid','true'); else e.removeAttribute('aria-invalid'); });
  }

  function pickN(list, n, used){
    var pool=list.filter(function(r){ return !used[r.id]; });
    shuffle(pool);
    var out=pool.slice(0,n);
    out.forEach(function(r){ used[r.id]=1; });
    return out;
  }

  function buildOne(maDe, cfg){
    var pool=poolFor(), sp=splitPool(pool), used={};
    var qs=[];
    [['tn',sp.tn,cfg.nTN],['tl',sp.tl,cfg.nTL]].forEach(function(pair){
      var kind=pair[0], list=pair[1], n=pair[2]; if(!n) return;
      var m=matrixFor(n), g=byMuc(list);
      ['de','tb','kho'].forEach(function(k){
        pickN(g[k], m[k], used).forEach(function(r){ qs.push({ row:r, kind:kind }); });
      });
    });
    shuffle(qs);
    var perTN = cfg.nTN? (cfg.dTN/cfg.nTN) : 0;
    var perTL = cfg.nTL? (cfg.dTL/cfg.nTL) : 0;
    var snap=qs.map(function(item, idx){
      var r=item.row;
      var o={ id:r.id, stt:idx+1, loai:item.kind, muc_do:r.muc_do, bai:r.bai||'', khoi:r.khoi||'',
              noi_dung:r.noi_dung||'', giai_thich:r.giai_thich||'', dap_an_tu_luan:r.dap_an_tu_luan||'',
              diem: Math.round((item.kind==='tn'?perTN:perTL)*100)/100 };
      if(item.kind!=='tl'){
        var opts=[];
        ['a','b','c','d'].forEach(function(k){
          var v=r['dap_an_'+k];
          if(v!=null && String(v).trim()!=='') opts.push({ key:k, text:String(v) });
        });
        shuffle(opts);
        var letters=['A','B','C','D'];
        o.dap_an=opts.map(function(op,i){ return { label:letters[i], text:op.text, origin:op.key }; });
        var correct=String(r.dap_an_dung||'').trim().toLowerCase();
        var f=o.dap_an.find(function(x){ return x.origin===correct; });
        o.dap_an_dung=f?f.label:'';
      }
      return o;
    });
    return { ma_de:maDe, ten_bai_thi:cfg.title, khoi:(cfg.nganh? (cfg.nganh+(cfg.khoi?(' — '+cfg.khoi):'')) : cfg.khoi), bai:cfg.bais.join(', '),
             thoi_gian:cfg.time, so_cau_tn:cfg.nTN, so_cau_tl:cfg.nTL, diem_tn:cfg.dTN, diem_tl:cfg.dTL,
             cau_hoi_ids:snap.map(function(x){ return x.id; }), dap_an_snapshot:snap, created_by:uid() };
  }

  async function runGenerate(){
    if(_running) return;   /* 6.4: chống bấm Sinh Đề hai lần (mỗi lần bấm lưu thêm một bộ mã đề) */
    if(!pctOk()){ T('Tổng tỷ lệ độ khó phải bằng 100%.','warning'); return; }
    var miss=shortage();
    if(miss.length){ T(miss[0],'warning'); return; }
    var cfg={
      title:(D.getElementById('egTitle').value||'ĐỀ KIỂM TRA GIÁO LÝ').trim(),
      nganh:curNganh(),
      khoi:curKhoi(),
      bais:selectedBai(),
      nTN:Math.max(0,Math.round(num('egNTN',0))), nTL:Math.max(0,Math.round(num('egNTL',0))),
      dTN:num('egDTN',0), dTL:num('egDTL',0),
      time:Math.max(1,Math.round(num('egTime',45)))
    };
    if(!cfg.nTN && !cfg.nTL){
      cntErr(true);
      var f0=D.getElementById('egNTN'); if(f0){ try{ f0.focus(); }catch(_){ } }
      T('Cần ít nhất 1 câu hỏi.','warning'); return;
    }
    cntErr(false);
    var N=Math.max(1,Math.min(20,Math.round(num('egN',1))));
    var runBtn=D.getElementById('egRun');
    _running=true; if(runBtn){ runBtn.disabled=true; runBtn.setAttribute('aria-busy','true'); }
    try{
      var list=[];
      for(var i=0;i<N;i++) list.push(buildOne(101+i, cfg));
      var s=sbx();
      if(s){
        var r=await s.from(ET).insert(list).select();
        if(r.error){ T('Lưu đề thi thất bại: '+r.error.message,'error'); }
        else { T('Đã sinh và lưu '+N+' mã đề.','success'); }
      } else {
        T('Đã sinh '+N+' mã đề (chưa kết nối dữ liệu).','warning');
      }
      _exams=list;
      await loadParish();
      renderTabsPreview(0, true);
    } finally {
      _running=false;
      var rb=D.getElementById('egRun'); if(rb) rb.removeAttribute('aria-busy');
      refreshStat();
    }
  }

  /* 6.4: thẻ mã đề là .sf-tab (tablist); bấm thẻ vẽ lại nên đưa focus về đúng thẻ vừa chọn */
  function renderTabsPreview(active, focusTab){
    var tabs=D.getElementById('egTabs'), box=D.getElementById('egPreview');
    if(!tabs||!box) return;
    setHidden(D.getElementById('egResult'), !_exams.length);
    if(!_exams.length){ tabs.innerHTML=''; box.innerHTML=''; return; }
    tabs.innerHTML=_exams.map(function(e,i){
      var on=(i===active);
      return '<button type="button" role="tab" data-eg-tab="'+i+'" class="sf-tab'+(on?' is-active':'')+'" aria-selected="'+(on?'true':'false')+'" tabindex="'+(on?'0':'-1')+'">Mã đề '+e.ma_de+'</button>';
    }).join('');
    Array.prototype.forEach.call(tabs.querySelectorAll('[data-eg-tab]'), function(b){
      b.onclick=function(){ renderTabsPreview(parseInt(b.getAttribute('data-eg-tab'),10), true); };
      b.onkeydown=function(ev){
        var k=ev.key, n=_exams.length, cur=parseInt(b.getAttribute('data-eg-tab'),10), to=-1;
        if(k==='ArrowRight') to=(cur+1)%n; else if(k==='ArrowLeft') to=(cur-1+n)%n; else if(k==='Home') to=0; else if(k==='End') to=n-1;
        if(to>=0){ ev.preventDefault(); renderTabsPreview(to, true); }
      };
    });
    box.innerHTML='<div data-no-i18n class="sf-eg__paper">'+examHTML(_exams[active], false)+'</div>';
    if(focusTab){ var t=tabs.querySelector('[data-eg-tab="'+active+'"]'); if(t){ try{ t.focus(); }catch(_){ } } }
  }

  function headerHTML(e){
    return '<div class="ex-head" style="margin-bottom:8px">'+
      '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700">'+
        '<div>'+esc(deaneryName())+'<br/>'+esc(parishName())+'</div>'+
        '<div style="text-align:right">Mã đề: <b>'+e.ma_de+'</b><br/>Thời gian: '+esc(e.thoi_gian)+' phút</div>'+
      '</div>'+
      '<div style="text-align:center;font-size:15px;font-weight:800;margin-top:6px">'+esc(e.ten_bai_thi||'ĐỀ KIỂM TRA GIÁO LÝ').toUpperCase()+'</div>'+
      '<div style="text-align:center;font-size:12px">Khối: '+esc(e.khoi||'—')+(e.bai?(' — Bài: '+esc(e.bai)):'')+'</div>'+
      '<table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:12px;table-layout:fixed">'+
        '<tr>'+
          '<td style="border:1px solid #333;padding:8px 10px;width:46%;height:92px;vertical-align:top;line-height:2.4">Họ và tên: ..........................................<br/>SBD: ..................  Lớp: ..................</td>'+
          '<td style="border:1px solid #333;padding:8px 10px;width:32%;height:92px;vertical-align:top">Lời phê của giáo lý viên:</td>'+
          '<td style="border:1px solid #333;padding:8px 10px;width:22%;height:92px;vertical-align:top;text-align:left">Điểm</td>'+
        '</tr>'+
      '</table>';
  }

  function examHTML(e, isKey){
    var snap=e.dap_an_snapshot||[];
    if(isKey){
      var rows=snap.map(function(q){
        return '<tr><td style="border:1px solid #333;padding:4px;text-align:center">'+q.stt+'</td>'+
          '<td style="border:1px solid #333;padding:4px;text-align:center">'+(q.loai==='tl'?'Tự luận':(q.dap_an_dung||'—'))+'</td>'+
          '<td style="border:1px solid #333;padding:4px;text-align:center">'+q.diem+'</td>'+
          '<td style="border:1px solid #333;padding:4px">'+esc(q.loai==='tl'?(q.dap_an_tu_luan||q.giai_thich||''):(q.giai_thich||''))+'</td></tr>';
      }).join('');
      return '<div style="font-size:13px;font-weight:800;margin-bottom:6px">ĐÁP ÁN &amp; THANG ĐIỂM — MÃ ĐỀ '+e.ma_de+'</div>'+
        '<div style="font-size:12px;margin-bottom:6px">'+esc(e.ten_bai_thi||'')+' · Khối '+esc(e.khoi||'—')+'</div>'+
        '<table style="width:100%;border-collapse:collapse;font-size:12px">'+
        '<thead><tr><th style="border:1px solid #333;padding:4px">Câu</th><th style="border:1px solid #333;padding:4px">Đáp án</th><th style="border:1px solid #333;padding:4px">Điểm</th><th style="border:1px solid #333;padding:4px">Ghi chú / Gợi ý chấm</th></tr></thead>'+
        '<tbody>'+rows+'</tbody></table>';
    }
    /* [V39.18] Giãn nội dung: câu hỏi không dồn lên đầu trang, chỗ trả lời rộng
       rãi, mọi thứ nằm gọn trong khung lề in. */
    var body=snap.map(function(q){
      var ans=(q.loai==='tl')
        ? '<div style="margin-top:10px">'+'<div style="height:30px;border-bottom:1px dotted #999"></div>'.repeat(5)+'</div>'
        : '<div style="margin-top:6px">'+(q.dap_an||[]).map(function(o){
            return '<div style="font-size:12px;line-height:1.9;padding-left:10px">'+o.label+'. '+esc(o.text)+'</div>'; }).join('')+'</div>';
      return '<div class="q-item" style="page-break-inside:avoid;break-inside:avoid;margin-bottom:18px">'+
        '<div style="font-size:12px;font-weight:700;line-height:1.7">Câu '+q.stt+' ('+q.diem+' điểm): '+esc(q.noi_dung||'')+'</div>'+ans+'</div>';
    }).join('');
    return headerHTML(e)+'<div style="margin-top:16px">'+body+'</div>';
  }

  function stamp(){
    var d=new Date();
    function z(n){ return (n<10?'0':'')+n; }
    return z(d.getDate())+'-'+z(d.getMonth()+1)+'-'+d.getFullYear();
  }
  function slug(t){
    return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/\u0111/g,'d').replace(/\u0110/g,'D')
      .replace(/[^0-9A-Za-z]+/g,'_').replace(/^_+|_+$/g,'') || 'GiaoLy';
  }
  /* B7 (V39.14): tên file gồm học kỳ + ngày tháng năm. */
  function hocKy(){
    var t=String((_exams[0]||{}).ten_bai_thi||'');
    var s=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if(/(hoc\s*ky|hk)\s*(1|i\b)/.test(s)) return 'HocKy1';
    if(/(hoc\s*ky|hk)\s*(2|ii\b)/.test(s)) return 'HocKy2';
    return slug(t||(_exams[0]||{}).khoi||'GiaoLy');
  }
  function pdfName(isKey){
    return (isKey?'DapAn_':'DeThi_')+hocKy()+'_'+stamp()+'.pdf';
  }

  /* [V39.13 - B7] S\u1eeda l\u1ed7i PDF tr\u1eafng trang: html2pdf kh\u00f4ng ch\u1ee5p \u0111\u01b0\u1ee3c ph\u1ea7n t\u1eed
     \u1ea9n (display:none / iframe ngo\u00e0i lu\u1ed3ng render) n\u00ean canvas r\u1ed7ng. Nay d\u1ef1ng container
     th\u1eadt trong document, \u0111\u1ea9y ra ngo\u00e0i vi\u1ec1n m\u00e0n h\u00ecnh v\u00e0 ch\u1edd 300ms cho font/icon. */
  async function exportPDF(isKey){
    if(!_exams.length){ T('Ch\u01b0a c\u00f3 \u0111\u1ec1 thi. B\u1ea5m "Sinh \u0110\u1ec1" tr\u01b0\u1edbc.','warning'); return; }
    if(typeof html2pdf==='undefined'){ T('Ch\u01b0a t\u1ea3i \u0111\u01b0\u1ee3c th\u01b0 vi\u1ec7n PDF.','error'); return; }
    var body=_exams.map(function(e,i){
      var last=(i===_exams.length-1);
      return '<div class="exam-page">'+examHTML(e, isKey)+'</div>'+
             (last? '' : '<div class="html2pdf__page-break" style="page-break-after:always;height:0"></div>');
    }).join('');
    var btns=[D.getElementById('egPdfDe'), D.getElementById('egPdfDa')];
    var olds=btns.map(function(b){ return b? b.textContent : ''; });
    btns.forEach(function(b){ if(b){ b.disabled=true; b.textContent='\u0110ang t\u1ea1o PDF\u2026'; } });
    var host=D.createElement('div');
    host.setAttribute('aria-hidden','true');
    host.setAttribute('data-no-i18n','');   /* đề in luôn tiếng Việt */
    /* [V39.14] Đã kiểm chứng: html2canvas chụp RỖNG với mọi container
       position:fixed/absolute hoặc opacity thấp. Chỉ container nằm trong
       luồng (in-flow), hiển thị thật, đủ chiều cao mới cho ra PDF có nội dung.
       Vì vậy: chèn container vào đầu thẻ body và phủ một lớp trắng "Đang tạo
       PDF…" lên trên để người dùng không thấy trang nhấp nháy. */
    host.style.cssText='position:relative;width:760px;margin:0;padding:0;background:#ffffff;color:#000000;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.45;';
    host.innerHTML='<style>#gxPdfHost,#gxPdfHost *{box-sizing:border-box}#gxPdfHost table{border-collapse:collapse;max-width:100%}#gxPdfHost .q-item{page-break-inside:avoid;break-inside:avoid}</style>'+
      /* [V39.19] Đệm trái/phải 10px để sai số quy đổi px->mm không cắt mất chữ sát mép phải. */
      '<div id="gxPdfHost" style="padding:0 12px 0 2px;background:#ffffff;color:#000000">'+body+'</div>';
    var mask=D.createElement('div');
    mask.style.cssText='position:fixed;inset:0;background:#ffffff;z-index:2147483647;display:flex;align-items:center;justify-content:center;font:600 16px Arial,Helvetica,sans-serif;color:#334155';
    mask.textContent='Đang tạo PDF, vui lòng đợi…';
    var sy=window.scrollY||0;
    D.body.insertBefore(host, D.body.firstChild);
    D.body.appendChild(mask);
    window.scrollTo(0,0);
    try{ if(D.fonts && D.fonts.ready) await D.fonts.ready; }catch(_){ }
    await new Promise(function(r){ setTimeout(r, 300); });

    try{
      await html2pdf().set({
        margin: [15, 15, 15, 15],
        filename: pdfName(isKey),
        image: { type:'jpeg', quality:0.98 },
        html2canvas: { scale:2, useCORS:true, backgroundColor:'#ffffff', scrollX:0, scrollY:0 },
        jsPDF: { unit:'mm', format:'a4', orientation:'portrait' },
        pagebreak: { mode:['css','legacy'], after:'.html2pdf__page-break' }
      }).from(host.querySelector('#gxPdfHost')).save();
      T('\u0110\u00e3 t\u1ea1o file '+pdfName(isKey),'success');
    }catch(ex){
      T('T\u1ea1o PDF th\u1ea5t b\u1ea1i: '+(ex && ex.message ? ex.message : ex),'error');
    }finally{
      try{ host.remove(); }catch(_){ }
      try{ mask.remove(); }catch(_){ }
      try{ window.scrollTo(0, sy); }catch(_){ }
      btns.forEach(function(b,i){ if(b){ b.disabled=false; b.textContent=olds[i]; } });
    }

  }

  /* B7 (V39.14): luôn nạp lại ngân hàng khi mở popup để câu vừa nhập /
     vừa sao chép có mặt ngay, không cần F5. */
  async function openGenerator(){
    var m=ensureModal();
    if(_modal){ var f=m.querySelector('#egTitle'); if(f) f.focus(); }
    else {
      var h=window.SfidesModal.open(m, { focus:'#egTitle', onClose:function(){ if(_modal===h) _modal=null; } });
      _modal=h;
    }
    var cl=D.getElementById('egClose'); if(cl) cl.onclick=function(){ if(_modal) _modal.close('close'); };
    var st=D.getElementById('egStat'); if(st) st.textContent='Đang tải ngân hàng câu hỏi…';
    await loadBank();
    await loadParish();
    fillNganh(); fillKhoi(); refreshStat(); ic();
  }
  window.gxOpenExamGenerator=openGenerator;

  /* ---- Gắn nút vào #glExamCard (phần dưới) ---- */
  function injectExamBtn(){
    var card=D.getElementById('glExamCard'); if(!card) return;
    if(!canSee()) return;
    if(!card.querySelector('#qbList')) return;
    if(card.querySelector('#gxBtnExamGen')) return;
    var area=D.createElement('div');
    area.id='examGenArea';
    area.className='mt-4 border-t border-parish-border pt-4';
    area.innerHTML=
      '<div class="flex flex-wrap items-center justify-between gap-2">'+
        '<h4 class="text-[14px] font-bold text-parish-purple">Sinh Đề Thi Tự Động</h4>'+
        '<button type="button" id="gxBtnExamGen" class="bg-parish-purple hover:opacity-90 text-white text-[14px] font-semibold px-4 py-2 rounded-md shadow-sm">🎲 Tạo Đề Thi Tự Động</button>'+
      '</div>'+
      '<p class="mt-1 text-[18px] text-muted-foreground">Rút câu ngẫu nhiên theo ma trận độ khó, xáo trộn thứ tự câu và phương án A/B/C/D cho từng mã đề, lưu nguyên văn để in lại y hệt.</p>';
    card.appendChild(area);
    D.getElementById('gxBtnExamGen').onclick=function(){ openGenerator(); };
    ic();
  }
  var _injTimer=setInterval(function(){
    injectExamBtn();
    if(D.getElementById('gxBtnExamGen')) clearInterval(_injTimer);
  }, 800);
  setTimeout(injectExamBtn, 1500);
})();
