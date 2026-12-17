/* ================= BƯỚC 13 — GIẤY CHỨNG NHẬN BÍ TÍCH (Sổ Giáo Xứ + Lớp Giáo Lý) =================
   Xem BUOC_13_GIAY_CHUNG_NHAN.md. Module độc lập (IIFE riêng, tự định nghĩa sb()/esc()/ic()/T()/vn()
   — chấp nhận lặp lại tiện ích chung nhỏ, đúng tiền lệ nhiều module khác trong file này).
   Điểm nối DUY NHẤT với 2 module khác: 1 nút trong memberRow() (Sổ Giáo Xứ) gọi
   window.gxCertOpenMember(id), và 1 nút + checkbox hàng loạt trong glStudent paint() (Lớp Giáo Lý)
   gọi window.gxCertOpenStudent(idOrIds) — cả 2 module kia không biết gì thêm về cách module này
   hoạt động bên trong. Khung in dùng lại NGUYÊN VẸN window.openPrintView (mở rộng thêm opts.rawBody
   ở phần trên, không viết khung in mới). */
(function(){
  'use strict';
  var D = document;
  function sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : (window.supabase||null); }catch(_){ return null; } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function ic(){ try{ if(typeof icon==='function') icon(); else if(window.lucide) lucide.createIcons(); }catch(_){ } }
  function T(m,v){ try{ toast(m, v||'success'); }catch(_){ console.log(m); } }
  function vn(iso){ if(!iso) return ''; var p=String(iso).slice(0,10).split('-'); return p.length===3 ? (p[2]+'/'+p[1]+'/'+p[0]) : String(iso); }
  function fold(s){
    return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'')
      .replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().replace(/\s+/g,' ').trim();
  }
  function rolesNow(){
    var u = window.currentUser || null; if(!u) return [];
    var arr = (Array.isArray(u.roles) && u.roles.length) ? u.roles.slice() : [u.role_code||u.role];
    return arr.map(function(x){ return String(x||'').toLowerCase(); }).filter(Boolean);
  }
  function hasRole(){
    var want = Array.prototype.slice.call(arguments).map(function(x){ return String(x).toLowerCase(); });
    var mine = rolesNow();
    return mine.some(function(r){ return want.indexOf(r) !== -1; });
  }
  function isAdminBHG(){ return hasRole('admin','bhg_admin','bhg'); }
  /* [FIX_PLAN_2 B9 — JS-38] Khớp ĐÚNG bộ role mà RLS certificate_logs_insert cho phép ghi
     (is_admin() or is_bhg() or v40_is_zone_head() or is_catechism_staff() — is_bhg() đã nằm trong
     isAdminBHG(), is_catechism_staff() = is_bhg() or role in truong_ban_giao_ly/pho_ban_giao_ly/
     giao_ly_vien, xem SQL ~296-339). Trước đây 4 điểm vào gxCertOpen* KHÔNG hề kiểm tra quyền —
     chỉ ẩn nút ở phía gọi (Sổ Giáo Xứ/Lớp Giáo Lý), gọi thẳng window.gxCertOpenMember('<id>') từ
     console vẫn dựng ra giấy chứng nhận đầy đủ, hoàn thiện TRƯỚC VÀ BẤT KỂ certificate_logs có ghi
     được hay không (writeLogsWithRetry chạy SAU khi đã in/lưu PDF xong, không chặn). */
  function isCertStaff(){ return isAdminBHG() || hasRole('truong_khu','truong_ban_giao_ly','pho_ban_giao_ly','giao_ly_vien'); }

  var LABEL   = 'mb-1 block text-[12px] font-semibold text-muted-foreground';
  var INPUT   = 'h-10 w-full rounded-md border border-parish-border bg-transparent px-3 text-[15px] outline-none focus:border-parish-blue';
  var BTN_MAIN= 'inline-flex items-center justify-center h-10 rounded-md bg-parish-blue px-4 text-[14px] font-semibold text-white hover:opacity-90';
  var BTN_SEC = 'inline-flex items-center justify-center h-10 rounded-md border border-parish-border px-4 text-[14px] font-semibold hover:bg-foreground/5';

  /* ---- Bí tích đã ghi nhận trên hồ sơ — lặp lại tối thiểu từ SAC_KEYS của Sổ Giáo Xứ, chỉ để
     cảnh báo mềm, không phải logic nghiệp vụ trùng lặp (đúng tiền lệ esc()/sb()/... lặp lại). ---- */
  var SAC_ALIASES = {
    rua_toi:    ['rửa tội','rua toi','baptism'],
    thanh_the:  ['thánh thể','thanh the','eucharist','rước lễ'],
    them_suc:   ['thêm sức','them suc','confirmation'],
    truyen_chuc:['truyền chức','truyen chuc','holy orders'],
    hon_phoi:   ['hôn phối','hon phoi','marriage','matrimony']
  };
  var SAC_LABELS = { rua_toi:'Rửa Tội', thanh_the:'Thánh Thể', them_suc:'Thêm Sức', truyen_chuc:'Truyền Chức Thánh', hon_phoi:'Hôn Phối' };
  function hasSacrament(raw, key){
    if(!key) return true;
    var s = (raw||'').toString().toLowerCase(); if(!s) return false;
    var al = SAC_ALIASES[key] || [];
    for(var i=0;i<al.length;i++){ if(s.indexOf(al[i])>=0) return true; }
    return false;
  }

  function ageFrom(iso){
    if(!iso) return null;
    var b = new Date(iso); if(isNaN(b.getTime())) return null;
    var t = new Date(), age = t.getFullYear()-b.getFullYear(), m = t.getMonth()-b.getMonth();
    if(m<0 || (m===0 && t.getDate()<b.getDate())) age--;
    return age;
  }
  function suggestTitle(p){
    var age = ageFrom(p.birthDate);
    if(age!=null && age<15) return 'Em';
    if(p.gender==='nam') return 'Anh';
    if(p.gender==='nu') return 'Chị';
    return 'Em';
  }

  /* ---- Danh mục "Loại Chứng Nhận" — cache 5 phút ---- */
  var TYPES = [], TYPES_AT = 0;
  function activeTypes(){ return TYPES.filter(function(t){ return t.active; }); }
  async function loadTypes(force){
    if(!force && TYPES.length && (Date.now()-TYPES_AT) < 5*60*1000) return TYPES;
    var c = sb(); if(!c) return TYPES;
    var r = await c.from('certificate_types').select('*').order('sort_order',{ascending:true});
    if(r.error){ T('Lỗi tải Loại Chứng Nhận (bảng certificate_types): '+r.error.message+' — có thể CSDL chưa chạy lại SQL tổng hợp mới nhất.','error'); return TYPES; }
    TYPES = r.data||[]; TYPES_AT = Date.now();
    return TYPES;
  }

  /* ---- Nền/khung viền — vẽ bằng CSS thuần (đã chốt với chủ dự án 2026-08-16, không nhúng ảnh). ---- */
  function ensureCertStyle(){
    if(D.getElementById('gxCertStyle')) return;
    var st = D.createElement('style'); st.id='gxCertStyle';
    st.textContent = ''
      +'.gxCertPage{position:relative;width:100%;aspect-ratio:297/210;box-sizing:border-box;background:#fdf9ef;font-family:Lora,Georgia,serif;color:#3b2f1e;overflow:hidden;page-break-after:always;}'
      +'.gxCertPage:last-child{page-break-after:auto;}'
      +'.gxCertFrame{position:absolute;inset:4%;border:2.5px solid #b8860b;}'
      +'.gxCertFrame::before{content:"";position:absolute;inset:5px;border:1px solid #b8860b;}'
      +'.gxCertCorner{position:absolute;width:9%;height:13%;border:2.5px solid #b8860b;}'
      +'.gxCertCornerTL{top:-8px;left:-8px;border-right:0;border-bottom:0;}'
      +'.gxCertCornerTR{top:-8px;right:-8px;border-left:0;border-bottom:0;}'
      +'.gxCertCornerBL{bottom:-8px;left:-8px;border-right:0;border-top:0;}'
      +'.gxCertCornerBR{bottom:-8px;right:-8px;border-left:0;border-top:0;}'
      +'.gxCertInner{position:absolute;inset:8%;text-align:center;display:flex;flex-direction:column;align-items:center;}'
      +'.gxCertDiocese{font-size:12px;letter-spacing:1px;text-transform:uppercase;font-weight:700;}'
      +'.gxCertIcon{margin:6px 0;font-size:26px;line-height:1;}'
      +'.gxCertIcon .gxCertCross{font-size:15px;margin-top:-4px;color:#8a6d00;}'
      +'.gxCertTitle{font-size:22px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:#7a2c2c;margin-top:2px;}'
      +'.gxCertEn{font-size:11px;font-style:italic;color:#8a6d00;margin-top:2px;}'
      +'.gxCertLead{font-size:13px;margin-top:12px;}'
      +'.gxCertName{font-size:19px;font-weight:700;margin-top:8px;}'
      +'.gxCertMeta{font-size:13px;margin-top:6px;}'
      +'.gxCertLine{font-size:13px;margin-top:9px;}'
      +'.gxCertBlank{display:inline-block;min-width:130px;border-bottom:1px solid #3b2f1e;padding:0 4px;}'
      +'.gxCertBlankSm{min-width:70px;}'
      +'.gxCertFooterRow{display:flex;align-items:flex-end;justify-content:space-between;width:100%;margin-top:auto;padding-top:14px;}'
      +'.gxCertIssue{font-size:12px;text-align:left;}'
      +'.gxCertSign{font-size:12px;text-align:center;}'
      +'.gxCertSign p{margin:1px 0;}'
      +'.gxCertSign .gxCertBlank{display:block;min-width:110px;margin:4px auto 0;}';
    D.head.appendChild(st);
  }

  /* [VÁ #14] Chọn NHIỀU loại chứng nhận cùng lúc — types giờ là 1 MẢNG (trước đây 1 object).
     >1 loại: tiêu đề chung chung "GIẤY CHỨNG NHẬN BÍ TÍCH" (không nêu cụ thể bí tích nào) + mỗi
     loại có riêng 1 dòng "Đã lãnh nhận Bí Tích ... vào ngày:..."; đúng 1 loại: giữ nguyên hành vi
     cũ (tiêu đề riêng của loại đó). */
  function buildCertHtml(types, person){
    var arr = Array.isArray(types) ? types : [types];
    var multi = arr.length > 1;
    var head = window.gxParishHead || {};
    var diocese = (head.diocese || 'GIÁO PHẬN').toUpperCase();
    var parish  = (head.parish  || 'GIÁO XỨ').toUpperCase();
    var address = (window.PARISH && window.PARISH.address) || '';
    var danhXung = person.__danhXung || 'Em';
    var saint = person.saintName ? esc(person.saintName) : '<span class="gxCertBlank"></span>';
    var dobTxt = vn(person.birthDate); dobTxt = dobTxt ? esc(dobTxt) : '<span class="gxCertBlank"></span>';
    var title = multi ? 'GIẤY CHỨNG NHẬN BÍ TÍCH' : (arr[0].print_title||'');
    var subtitleEn = (!multi && arr[0].subtitle_en) ? '<div class="gxCertEn">'+esc(arr[0].subtitle_en)+'</div>' : '';
    var completionLines = arr.map(function(t){
      return '<p class="gxCertLine">'+esc(t.completion_text||'')+' vào ngày: <span class="gxCertBlank"></span></p>';
    }).join('');
    var sponsorLine = arr.some(function(t){ return t.show_sponsor; }) ? '<p class="gxCertLine">Cha mẹ đỡ đầu: <span class="gxCertBlank"></span></p>' : '';
    var secondLine = arr.some(function(t){ return t.show_second_person; })
      ? '<p class="gxCertLine">Người phối ngẫu: '+(person.__secondPerson? esc(person.__secondPerson) : '<span class="gxCertBlank"></span>')+'</p>'
      : '';
    var addrLine = address ? ' <span style="font-size:11px;font-style:italic;">('+esc(address)+')</span>' : '';
    return ''
      +'<div class="gxCertPage"><div class="gxCertFrame">'
        +'<div class="gxCertCorner gxCertCornerTL"></div><div class="gxCertCorner gxCertCornerTR"></div>'
        +'<div class="gxCertCorner gxCertCornerBL"></div><div class="gxCertCorner gxCertCornerBR"></div>'
        +'<div class="gxCertInner">'
          +'<div class="gxCertDiocese">'+esc(diocese)+'</div>'
          +'<div class="gxCertIcon">🕊️<div class="gxCertCross">✝</div></div>'
          +'<div class="gxCertTitle">'+esc(title)+'</div>'
          +subtitleEn
          +'<p class="gxCertLead">Linh mục quản xứ '+esc(parish)+' hân hoan chứng nhận rằng:</p>'
          +'<p class="gxCertName">'+esc(danhXung)+': '+esc(person.fullName||'')+'</p>'
          +'<p class="gxCertMeta">Tên Thánh: '+saint+'&nbsp;&nbsp;&nbsp;&nbsp;Ngày Sinh: '+dobTxt+'</p>'
          +completionLines
          +'<p class="gxCertLine">Tại Nhà thờ: '+esc(parish)+addrLine+'</p>'
          +'<p class="gxCertLine">Chủ tế: <span class="gxCertBlank"></span></p>'
          +sponsorLine
          +secondLine
          +'<div class="gxCertFooterRow">'
            +'<p class="gxCertIssue">Ngày cấp giấy: <span class="gxCertBlank gxCertBlankSm"></span>, <span class="gxCertBlank gxCertBlankSm"></span></p>'
            +'<div class="gxCertSign"><p>LINH MỤC QUẢN XỨ</p><p>Ký tên</p><span class="gxCertBlank"></span></div>'
          +'</div>'
        +'</div>'
      +'</div></div>';
  }

  /* ---- In: mở rộng window.openPrintView (rawBody) — không viết khung in mới (đúng R2). ---- */
  window.gxCertPrint = function(htmlList){
    if(typeof window.openPrintView !== 'function'){ T('Không tìm thấy khung in dùng chung.','error'); return; }
    ensureCertStyle();
    var arr = Array.isArray(htmlList) ? htmlList : [htmlList];
    window.openPrintView({ bodyHtml: arr.join(''), rawBody: true, pageSize: 'A4 landscape' });
  };

  /* ---- Modal cấp giấy: 2 bước trong CÙNG 1 modal (đổi hidden/hiện, không tạo 2 modal riêng). ---- */
  function ensureModal(){
    if(D.getElementById('gxCertModal')) return;
    var d = D.createElement('div');
    d.innerHTML = (''
      +'<div id="gxCertModal" class="fixed inset-0 z-[9500] hidden items-center justify-center bg-black/50 p-4">'
        +'<div id="gxCertBox" class="w-full max-w-lg rounded-lg bg-parish-surface shadow-xl max-h-[92vh] overflow-y-auto">'
          +'<div class="flex items-center justify-between border-b border-parish-border p-4">'
            +'<h3 class="text-[16px] font-bold text-parish-blue">🏅 Cấp Giấy Chứng Nhận</h3>'
            +'<button type="button" id="gxCertCloseBtn" class="text-[22px] leading-none text-muted-foreground hover:text-foreground">&times;</button>'
          +'</div>'
          +'<div id="gxCertStep1" class="space-y-3 p-5"></div>'
          +'<div id="gxCertStep2" class="hidden space-y-3 p-5"></div>'
        +'</div>'
      +'</div>').trim();
    D.body.appendChild(d.firstElementChild);
    D.getElementById('gxCertCloseBtn').addEventListener('click', closeModal);
  }
  function closeModal(){
    var m = D.getElementById('gxCertModal'); if(m){ m.classList.add('hidden'); m.classList.remove('flex'); }
    CTX = null;
  }

  var CTX = null; /* { people:[{__source,recordId,fullName,saintName,birthDate,gender,sacraments,__danhXung,__include}], typeCodes:[...], secondPerson } */

  /* [VÁ #14] typeCode (1 mã) -> typeCodes (mảng mã) — cho phép chọn NHIỀU loại chứng nhận gộp
     vào chung 1 giấy. */
  function selectedTypes(){
    var codes = (CTX.typeCodes||[]).length ? CTX.typeCodes : [activeTypes()[0] ? activeTypes()[0].code : null];
    var out = codes.map(function(c){ return TYPES.find(function(t){ return t.code===c; }); }).filter(Boolean);
    return out.length ? out : (activeTypes()[0] ? [activeTypes()[0]] : []);
  }

  function renderStep1(){
    var box = D.getElementById('gxCertBox'); if(box) box.className = 'w-full max-w-lg rounded-lg bg-parish-surface shadow-xl max-h-[92vh] overflow-y-auto';
    D.getElementById('gxCertStep1').classList.remove('hidden');
    D.getElementById('gxCertStep2').classList.add('hidden');
    var active = activeTypes();
    var types = selectedTypes();
    var batch = CTX.people.length > 1;
    var warn = '';
    if(!batch){
      var missing = types.filter(function(t){ return t.sacrament_key && !hasSacrament(CTX.people[0].sacraments, t.sacrament_key); });
      if(missing.length){
        warn = '<p class="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-[12.5px] text-amber-800">⚠️ Chưa ghi nhận đã lãnh '+missing.map(function(t){ return esc(SAC_LABELS[t.sacrament_key]||''); }).join(', ')+' trong hồ sơ — vẫn có thể tiếp tục nếu chắc chắn.</p>';
      }
    }
    var middleHtml;
    if(batch){
      middleHtml = '<div><span class="'+LABEL+'">Danh sách sẽ cấp giấy ('+CTX.people.length+' người)</span>'
        +'<div class="max-h-40 overflow-y-auto rounded-md border border-parish-border p-2 space-y-1">'
        + CTX.people.map(function(p,i){
            return '<label class="flex items-center gap-2 text-[13px]"><input type="checkbox" data-cert-pick="'+i+'" '+(p.__include!==false?'checked':'')+'> '+esc(p.fullName||'')+'</label>';
          }).join('')
        +'</div></div>';
    } else {
      middleHtml = ''
        +'<label class="block"><span class="'+LABEL+'">Danh xưng</span>'
          +'<select id="gxCertDanhXung" class="'+INPUT+'">'
            + ['Em','Anh','Chị'].map(function(x){ return '<option '+(x===CTX.people[0].__danhXung?'selected':'')+'>'+x+'</option>'; }).join('')
          +'</select></label>'
        +'<p class="text-[13px] text-muted-foreground">'+esc(CTX.people[0].fullName||'')+'</p>';
    }
    var secondPersonField = types.some(function(t){ return t.show_second_person; })
      ? '<label class="block"><span class="'+LABEL+'">Người phối ngẫu (không bắt buộc, có thể để trống viết tay sau)</span><input id="gxCertSecondPerson" class="'+INPUT+'" value="'+esc(CTX.secondPerson||'')+'"></label>'
      : '';
    var selectedCodes = types.map(function(t){ return t.code; });
    D.getElementById('gxCertStep1').innerHTML = ''
      +'<div><span class="'+LABEL+'">Loại Chứng Nhận (chọn 1 hoặc nhiều — chọn nhiều sẽ gộp chung vào 1 giấy)</span>'
        +'<div class="max-h-36 overflow-y-auto rounded-md border border-parish-border p-2 space-y-1">'
        + active.map(function(t){
            return '<label class="flex items-center gap-2 text-[13px]"><input type="checkbox" data-cert-type="'+esc(t.code)+'" '+(selectedCodes.indexOf(t.code)>=0?'checked':'')+'> '+esc(t.display_name)+'</label>';
          }).join('')
        +'</div></div>'
      + middleHtml
      + warn
      + secondPersonField
      + '<div class="flex gap-3 pt-2">'
        + '<button type="button" id="gxCertCancelBtn" class="'+BTN_SEC+' flex-1">Hủy</button>'
        + '<button type="button" id="gxCertPreviewBtn" class="'+BTN_MAIN+' flex-1">Xem trước</button>'
      +'</div>';
    ic();
    Array.prototype.forEach.call(D.querySelectorAll('[data-cert-type]'), function(cb){
      cb.addEventListener('change', function(){
        var checked = Array.prototype.slice.call(D.querySelectorAll('[data-cert-type]:checked')).map(function(x){ return x.getAttribute('data-cert-type'); });
        if(!checked.length){ cb.checked = true; T('Cần chọn ít nhất 1 loại chứng nhận.','warning'); return; }
        CTX.typeCodes = checked;
        renderStep1();
      });
    });
    D.getElementById('gxCertCancelBtn').addEventListener('click', closeModal);
    D.getElementById('gxCertPreviewBtn').addEventListener('click', onPreview);
    if(!batch){
      D.getElementById('gxCertDanhXung').addEventListener('change', function(){ CTX.people[0].__danhXung = this.value; });
    } else {
      Array.prototype.forEach.call(D.querySelectorAll('[data-cert-pick]'), function(cb){
        cb.addEventListener('change', function(){ CTX.people[parseInt(cb.getAttribute('data-cert-pick'),10)].__include = cb.checked; });
      });
    }
    var spInput = D.getElementById('gxCertSecondPerson');
    if(spInput) spInput.addEventListener('input', function(){ CTX.secondPerson = this.value; });
  }

  /* [FIX_PLAN_2 JS-58] certificate_logs được ghi cho MỌI lần in/lưu PDF (writeLogs(), phía dưới)
     nhưng chưa từng được ĐỌC lại — "nhật ký chống-cấp-trùng" ghi trong code/SQL chỉ là cái tên,
     không có tác dụng chống trùng thật nào. Tra lại đúng cột nguồn (household_member_id /
     giao_ly_hoc_vien_id / book_record_id / out_parish_baptism_id, tuỳ __source của từng người) +
     certificate_type_code, gộp theo lô 1 truy vấn/nguồn (không N+1 theo từng người). Chỉ CẢNH BÁO,
     không chặn — quyết định "cấp lại hay không" (thất lạc, in lại...) là của người dùng. */
  var CERT_ID_COL = { parish_registry:'household_member_id', catechism_class:'giao_ly_hoc_vien_id', sacrament_book:'book_record_id' };
  async function checkAlreadyIssued(types, people){
    var c = sb(); var out = {}; if(!c) return out;
    var typeCodes = types.map(function(t){ return t.code; }); if(!typeCodes.length) return out;
    var bySource = {};
    people.forEach(function(p){ var src = p.__source||'out_parish'; (bySource[src]=bySource[src]||[]).push(p.recordId); });
    for(var src in bySource){
      var col = CERT_ID_COL[src] || 'out_parish_baptism_id';
      try{
        var r = await c.from('certificate_logs').select(col+',certificate_type_code,created_at')
          .in(col, bySource[src]).in('certificate_type_code', typeCodes);
        if(!r.error && r.data){
          r.data.forEach(function(row){
            var key = src+':'+row[col]+':'+row.certificate_type_code;
            if(!out[key] || row.created_at > out[key]) out[key] = row.created_at;
          });
        }
      }catch(e){ console.error('[gxCert] checkAlreadyIssued', e); }
    }
    return out;
  }
  async function onPreview(){
    var people = CTX.people.filter(function(p){ return p.__include !== false; });
    if(!people.length){ T('Chưa chọn người nào.','warning'); return; }
    var types = selectedTypes();
    if(!types.length){ T('Chưa chọn loại chứng nhận nào.','warning'); return; }
    people.forEach(function(p){ if(!p.__danhXung) p.__danhXung = suggestTitle(p); if(types.some(function(t){return t.show_second_person;})) p.__secondPerson = CTX.secondPerson||''; });
    ensureCertStyle();
    var htmls = people.map(function(p){ return buildCertHtml(types, p); });
    CTX.__previewHtmls = htmls; CTX.__previewPeople = people; CTX.__previewTypes = types;
    var already = await checkAlreadyIssued(types, people);
    var dupLines = [];
    people.forEach(function(p){
      types.forEach(function(t){
        var key = (p.__source||'out_parish')+':'+p.recordId+':'+t.code;
        if(already[key]) dupLines.push(esc(p.fullName||'')+' — '+esc(t.display_name)+' (đã cấp ngày '+vn(already[key])+')');
      });
    });
    var dupWarn = dupLines.length
      ? '<p class="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-[12.5px] text-amber-800">⚠️ ĐÃ TỪNG CẤP GIẤY trước đó cho: '+dupLines.join('; ')+'. Vẫn có thể tiếp tục nếu chắc chắn cần cấp lại (thất lạc, in lại...).</p>'
      : '';
    var box = D.getElementById('gxCertBox'); if(box) box.className = 'w-full max-w-4xl rounded-lg bg-parish-surface shadow-xl max-h-[92vh] overflow-y-auto';
    D.getElementById('gxCertStep1').classList.add('hidden');
    var s2 = D.getElementById('gxCertStep2');
    s2.classList.remove('hidden');
    s2.innerHTML = ''
      + '<div class="rounded-md border border-parish-border bg-[#f4f1e8] p-2" style="max-height:60vh;overflow-y:auto;">'
      + htmls.map(function(h){ return '<div style="margin-bottom:10px;">'+h+'</div>'; }).join('')
      + '</div>'
      + dupWarn
      + '<p class="text-[12px] text-muted-foreground">Các dòng để trống (chủ tế, cha mẹ đỡ đầu, ngày cấp, chữ ký, con dấu...) sẽ được điền tay sau khi in.</p>'
      + '<div class="flex gap-3 pt-2">'
        + '<button type="button" id="gxCertBackBtn" class="'+BTN_SEC+' flex-1">← Quay lại</button>'
        + '<button type="button" id="gxCertPrintBtn" class="'+BTN_MAIN+' flex-1">🖨️ In</button>'
        + '<button type="button" id="gxCertPdfBtn" class="'+BTN_MAIN+' flex-1">💾 Lưu PDF</button>'
      +'</div>';
    D.getElementById('gxCertBackBtn').addEventListener('click', function(){
      var box2 = D.getElementById('gxCertBox'); if(box2) box2.className = 'w-full max-w-lg rounded-lg bg-parish-surface shadow-xl max-h-[92vh] overflow-y-auto';
      D.getElementById('gxCertStep2').classList.add('hidden');
      D.getElementById('gxCertStep1').classList.remove('hidden');
    });
    D.getElementById('gxCertPrintBtn').addEventListener('click', onPrintConfirm);
    D.getElementById('gxCertPdfBtn').addEventListener('click', onPdfConfirm);
  }

  /* [VÁ #14] Tách "In / Lưu PDF" thành 2 nút riêng theo yêu cầu chủ dự án: "In" giữ nguyên hành
     vi cũ (mở hộp thoại in trình duyệt); "Lưu PDF" tự xuất file .pdf ngay (dùng lại html2pdf.js
     đã nhúng sẵn trong app cho tính năng xuất PDF Kế Toán — không viết thêm cơ chế PDF mới, đúng
     R2). Trình duyệt sẽ tự hỏi nơi lưu NẾU người dùng đã bật tuỳ chọn "Hỏi vị trí lưu mỗi khi tải
     xuống" trong cài đặt trình duyệt — đây là giới hạn của giải pháp không-server đã chốt từ Bước
     13 (BUOC_13_GIAY_CHUNG_NHAN.md), không có cách nào ép trình duyệt luôn hiện hộp thoại chọn nơi
     lưu bằng JavaScript thuần. */
  async function onPrintConfirm(){
    /* [FIX_PLAN_2 JS-58] Trước đây không khoá nút "In" (khác onPdfConfirm() ngay bên dưới đã có
       disabled) — bấm đúp trong khoảng thời gian ngắn trước khi closeModal() dọn DOM ghi 2 dòng
       certificate_logs cho đúng 1 lần cấp giấy. */
    var btn = D.getElementById('gxCertPrintBtn');
    if(btn && btn.disabled) return;
    if(btn) btn.disabled = true;
    window.gxCertPrint(CTX.__previewHtmls);
    /* [FIX_PLAN JS-15] Chụp types/people TRƯỚC khi closeModal() xoá sạch CTX — writeLogsWithRetry()
       chạy nền, không chặn đóng modal, tự hiện hộp thoại "Thử Lại" nếu ghi nhật ký thất bại. */
    writeLogsWithRetry(CTX.__previewTypes, CTX.__previewPeople);
    closeModal();
  }
  async function onPdfConfirm(){
    if(typeof window.html2pdf !== 'function'){ T('Chưa tải xong thư viện PDF, vui lòng thử lại sau giây lát hoặc dùng nút In.','warning'); return; }
    var btn = D.getElementById('gxCertPdfBtn');
    if(btn){ btn.disabled = true; btn.textContent = 'Đang xuất PDF...'; }
    try{
      await window.gxCertSavePdf(CTX.__previewHtmls);
      writeLogsWithRetry(CTX.__previewTypes, CTX.__previewPeople);
      closeModal();
    }catch(ex){ T('Xuất PDF lỗi: '+(ex&&ex.message?ex.message:ex),'error'); }
    finally{ if(btn){ btn.disabled = false; btn.textContent = '💾 Lưu PDF'; } }
  }
  /* [VÁ #15 — lần 2] "position:fixed;z-index:-1" (bản vá trước, theo đúng mẫu gxLedgerExportPdf)
     VẪN ra PDF trắng trên trình duyệt thật — đúng cảnh báo đã có sẵn trong chính file này ở
     exportPDF() (khối Giáo Lý, dòng ~12978): html2canvas chụp RỖNG với MỌI container
     position:fixed/absolute, không riêng vấn đề opacity. Đổi sang đúng kỹ thuật đã kiểm chứng
     hoạt động — chèn container THẬT vào đầu thẻ body (in-flow, position:relative), phủ 1 lớp mask
     trắng đục z-index tối đa lên trên (che luôn cả backdrop modal Chứng Nhận đang mở phía sau —
     không cần tự đóng modal riêng), chờ fonts.ready + 300ms rồi mới chụp. */
  /* [VÁ #15 — lần 3] 2 lần sửa trước (đổi opacity→z-index rồi ép height cố định) VẪN không hết
     "tràn trang" — cả 2 lần đều vẫn tin tưởng cơ chế PHÂN TRANG TỰ ĐỘNG của html2pdf.js (dù dùng
     mode 'legacy' hay 'css'), và cơ chế đó rõ ràng không đáng tin cậy với đúng bố cục chứng nhận
     này (nội dung toàn phần tử position:absolute lồng trong 1 khung overflow:hidden). Thay vì tiếp
     tục dò lỗi trong hộp đen của html2pdf.js, bỏ HẲN html2pdf() cho hàm này — tự chụp TỪNG
     .gxCertPage thành 1 canvas riêng (html2canvas trực tiếp, không qua lớp bọc), rồi tự thêm từng
     canvas làm ĐÚNG 1 trang PDF (jsPDF trực tiếp, doc.addImage phủ kín khổ A4 ngang 297×210mm) —
     không còn bất kỳ "phân trang tự động" nào để có thể tính sai nữa: 1 chứng nhận = 1 canvas =
     1 trang PDF, quan hệ 1-1 tuyệt đối. ⚠️ Đã kiểm chứng qua Browser tool: html2pdf.js@0.10.1
     (đã nhúng sẵn trong app) KHÔNG expose window.html2canvas/window.jspdf ra global — chỉ có
     window.html2pdf (hàm gộp). Hàm exportAccountingPDF() (dòng ~7358) đọc window.jspdf.jsPDF là
     CODE CHẾT/LUÔN LỖI từ trước tới giờ (luôn rơi vào nhánh "Chưa tải được thư viện PDF.", không
     ai phát hiện vì hiếm dùng) — không phải bằng chứng cách gọi này hoạt động. Đã tự thêm 2 thẻ
     script UMD độc lập cho html2canvas + jsPDF ngay trong phần head (cạnh dòng nhúng html2pdf.js)
     để 2 biến global này THẬT SỰ tồn tại. */
  window.gxCertSavePdf = async function(htmlList){
    ensureCertStyle();
    if(typeof window.html2canvas !== 'function'){ throw new Error('Thiếu thư viện html2canvas.'); }
    var jsPDFCtor = window.jspdf && window.jspdf.jsPDF;
    if(!jsPDFCtor){ throw new Error('Thiếu thư viện jsPDF.'); }
    var arr = Array.isArray(htmlList) ? htmlList : [htmlList];
    var CERT_W = 1200;
    var CERT_H = Math.round(CERT_W * 210 / 297);
    var host = D.createElement('div');
    host.setAttribute('aria-hidden','true');
    host.style.cssText = 'position:relative;width:'+CERT_W+'px;margin:0;background:#fff;';
    host.innerHTML = arr.join('');
    var pages = Array.prototype.slice.call(host.querySelectorAll('.gxCertPage'));
    /* Ép chiều cao pixel tuyệt đối cho từng trang (không phụ thuộc aspect-ratio — bài học #11) và
       bỏ page-break-after (không còn cần thiết, mỗi trang giờ tự chụp riêng, không đi qua cơ chế
       phân trang chung nào nữa). */
    pages.forEach(function(pg){ pg.style.aspectRatio = 'auto'; pg.style.height = CERT_H + 'px'; pg.style.pageBreakAfter = 'auto'; });
    var mask = D.createElement('div');
    mask.style.cssText = 'position:fixed;inset:0;background:#ffffff;z-index:2147483647;display:flex;align-items:center;justify-content:center;font:600 16px Arial,Helvetica,sans-serif;color:#334155';
    mask.textContent = 'Đang tạo PDF, vui lòng đợi…';
    var sy = window.scrollY||0;
    D.body.insertBefore(host, D.body.firstChild);
    D.body.appendChild(mask);
    window.scrollTo(0,0);
    try{ if(D.fonts && D.fonts.ready) await D.fonts.ready; }catch(_){ }
    await new Promise(function(r){ setTimeout(r, 300); });
    try{
      if(!pages.length) throw new Error('Không có nội dung chứng nhận để xuất PDF.');
      var doc = new jsPDFCtor({ unit:'mm', format:'a4', orientation:'landscape' });
      for(var i=0; i<pages.length; i++){
        if(i>0) doc.addPage('a4','landscape');
        var canvas = await window.html2canvas(pages[i], {
          scale:2, useCORS:true, backgroundColor:'#ffffff',
          width:CERT_W, height:CERT_H, windowWidth:CERT_W, windowHeight:CERT_H
        });
        doc.addImage(canvas.toDataURL('image/jpeg',0.95), 'JPEG', 0, 0, 297, 210);
      }
      doc.save('giay-chung-nhan-'+Date.now()+'.pdf');
    } finally {
      try{ host.remove(); }catch(_){ }
      try{ mask.remove(); }catch(_){ }
      try{ window.scrollTo(0, sy); }catch(_){ }
    }
  };

  /* [VÁ #14] type -> types (mảng) — ghi 1 dòng nhật ký/loại/người (giữ đúng cấu trúc audit hiện
     có, chỉ lặp thêm theo số loại đã chọn thay vì gộp chung 1 dòng mơ hồ). */
  /* [FIX_PLAN JS-15] Trước đây lỗi insert chỉ console.error rồi thôi — giấy đã in/lưu PDF xong,
     người dùng không hề biết nhật ký chống-cấp-trùng (certificate_logs) đã ghi hụt. Giờ trả về
     {ok, error} để caller (writeLogsWithRetry) hiện rõ lỗi + cho phép thử lại ngay, không phải
     tự đi tìm trong console. */
  async function writeLogs(types, people){
    var c = sb(); if(!c) return { ok:false, error:'Chưa kết nối CSDL.' };
    var arr = Array.isArray(types) ? types : [types];
    var rows = [];
    people.forEach(function(p){
      arr.forEach(function(type){
        var row = {
          source: p.__source,
          certificate_type_code: type.code,
          person_snapshot: {
            full_name: p.fullName||'', saint_name: p.saintName||'', birth_date: p.birthDate||null,
            danh_xung: p.__danhXung||'', second_person: p.__secondPerson||null, type_display_name: type.display_name
          }
        };
        if(p.__source==='parish_registry') row.household_member_id = p.recordId;
        else if(p.__source==='catechism_class') row.giao_ly_hoc_vien_id = p.recordId;
        else if(p.__source==='sacrament_book'){ row.book_record_id = p.recordId; row.book_code = p.__bookCode; }
        else row.out_parish_baptism_id = p.recordId;
        rows.push(row);
      });
    });
    var r = await c.from('certificate_logs').insert(rows);
    if(r.error){ console.error('[gxCert] Ghi nhật ký certificate_logs thất bại:', r.error); return { ok:false, error:r.error.message }; }
    return { ok:true };
  }
  /* [FIX_PLAN JS-15] Gọi sau khi giấy ĐÃ in/lưu PDF xong — không chặn luồng in ấn chờ nhật ký, chỉ
     báo lại rõ ràng nếu ghi thất bại và cho bấm "Thử Lại" ngay (giữ nguyên types/people đã chụp
     lại từ trước khi đóng modal, vì CTX bị xoá sạch ngay khi closeModal() chạy). */
  function writeLogsWithRetry(types, people){
    writeLogs(types, people).then(function(res){
      if(res && !res.ok){
        var msg = 'Giấy chứng nhận ĐÃ in/lưu PDF thành công, nhưng KHÔNG ghi được vào nhật ký chống cấp trùng (certificate_logs): '
          + esc(res.error||'Lỗi không xác định') + '. Nên bấm "Thử Lại" để giữ đúng lịch sử cấp giấy.';
        if(typeof window.gxBigDialog==='function'){
          window.gxBigDialog({ title:'Ghi nhật ký chứng nhận thất bại', html: msg, danger:true, confirmText:'Thử Lại',
            onConfirm: function(){ writeLogsWithRetry(types, people); } });
        } else {
          T(msg,'error');
        }
      }
    });
  }

  /* ---- Điểm vào dùng chung — luôn tự tải dữ liệu THẬT theo id từ CSDL, không phụ thuộc cache
     nội bộ của Sổ Giáo Xứ/Lớp Giáo Lý (giảm tối đa mức độ đụng chạm sang 2 module đó — đúng R1). ---- */
  function openWith(people){
    ensureModal();
    loadTypes().then(function(){
      if(!activeTypes().length){ T('Chưa có Loại Chứng Nhận nào đang bật — vào Cấu Hình để thêm.','warning'); return; }
      people.forEach(function(p){ p.__danhXung = suggestTitle(p); p.__include = true; });
      CTX = { people: people, typeCodes: [activeTypes()[0].code], secondPerson: '' };
      renderStep1();
      var m = D.getElementById('gxCertModal'); m.classList.remove('hidden'); m.classList.add('flex');
      ic();
    });
  }

  window.gxCertOpenMember = async function(memberId){
    if(!isCertStaff()){ T('Bạn không có quyền cấp Giấy Chứng Nhận.','error'); return; } /* [JS-38] */
    var c = sb(); if(!c){ T('Chưa kết nối CSDL.','error'); return; }
    var r = await c.from('household_members').select('id,full_name,saint_name,birth_date,gender,sacraments').eq('id', memberId).maybeSingle();
    if(r.error || !r.data){ T('Không tải được thông tin thành viên.','error'); return; }
    var m = r.data;
    openWith([{ __source:'parish_registry', recordId:m.id, fullName:m.full_name, saintName:m.saint_name, birthDate:m.birth_date, gender:m.gender, sacraments:m.sacraments }]);
  };

  /* [VÁ #14] Nguồn thứ 3 — "Lưu Trữ Trẻ Rửa Tội Ngoài Giáo Xứ" (out_parish_baptisms). Cùng khuôn
     gxCertOpenMember/gxCertOpenStudent: tự truy vấn lại dữ liệu THẬT theo id, không phụ thuộc
     cache của module gx13/gx388 (giảm tối đa mức độ đụng chạm — đúng R1). */
  window.gxCertOpenOutParishBaptism = async function(id){
    if(!isCertStaff()){ T('Bạn không có quyền cấp Giấy Chứng Nhận.','error'); return; } /* [JS-38] */
    var c = sb(); if(!c){ T('Chưa kết nối CSDL.','error'); return; }
    var r = await c.from('out_parish_baptisms').select('id,child_name,saint_name,birth_date').eq('id', id).maybeSingle();
    if(r.error || !r.data){ T('Không tải được thông tin.','error'); return; }
    var x = r.data;
    openWith([{ __source:'out_parish_baptism', recordId:x.id, fullName:x.child_name, saintName:x.saint_name, birthDate:x.birth_date, gender:null, sacraments:null }]);
  };

  /* [ĐỢT 4-5 — B5.4.1] Nguồn thứ 4 — Sổ Bộ Bí Tích (book_baptisms/book_confirmations/
     book_marriages/book_deaths/book_holy_orders/book_marriage_banns). Cùng khuôn 3 nguồn kia:
     tự truy vấn lại dữ liệu THẬT theo id, không phụ thuộc cache của module Sổ Bộ Bí Tích (R1).
     Hôn Phối/Rao Hôn Phối có 2 người (chú rể + cô dâu) -> mở dạng hàng loạt (batch) sẵn có. */
  var GXCERT_BOOK_TABLE = { baptism:'book_baptisms', confirmation:'book_confirmations', marriage:'book_marriages', death:'book_deaths', marriage_bann:'book_marriage_banns', holy_order:'book_holy_orders' };
  var GXCERT_BOOK_SAC_LABEL = { baptism:'Rửa Tội', confirmation:'Thêm Sức', marriage:'Hôn Phối', death:null, marriage_bann:null, holy_order:'Truyền Chức Thánh' };
  window.gxCertOpenBookRecord = async function(bookCode, id){
    if(!isCertStaff()){ T('Bạn không có quyền cấp Giấy Chứng Nhận.','error'); return; } /* [JS-38] */
    var table = GXCERT_BOOK_TABLE[bookCode];
    if(!table){ T('Loại sổ không hợp lệ: '+bookCode,'error'); return; }
    var c = sb(); if(!c){ T('Chưa kết nối CSDL.','error'); return; }
    var r = await c.from(table).select('*').eq('id', id).maybeSingle();
    if(r.error || !r.data){ T('Không tải được bản ghi sổ bộ: '+(r.error?r.error.message:''),'error'); return; }
    var row = r.data, people = [], sac = GXCERT_BOOK_SAC_LABEL[bookCode];
    function p(fullName, saintName, birthDate, gender){
      return { __source:'sacrament_book', __bookCode:bookCode, recordId:row.id, fullName:fullName||'', saintName:saintName||'', birthDate:birthDate||null, gender:gender||null, sacraments:sac };
    }
    if(bookCode==='marriage'){
      people.push(p(row.groom_name, row.groom_saint_name, row.groom_birth_date, 'nam'));
      people.push(p(row.bride_name, row.bride_saint_name, row.bride_birth_date, 'nu'));
    } else if(bookCode==='marriage_bann'){
      people.push(p(row.groom_name, '', null, 'nam'));
      people.push(p(row.bride_name, '', null, 'nu'));
    } else {
      people.push(p(row.full_name, row.saint_name, row.birth_date, row.gender));
    }
    openWith(people);
  };

  window.gxCertOpenStudent = async function(idOrIds){
    if(!isCertStaff()){ T('Bạn không có quyền cấp Giấy Chứng Nhận.','error'); return; } /* [JS-38] */
    var ids = Array.isArray(idOrIds) ? idOrIds : [idOrIds];
    if(!ids.length) return;
    var c = sb(); if(!c){ T('Chưa kết nối CSDL.','error'); return; }
    var r = await c.from('giao_ly_hoc_vien').select('id,ho_ten,ten_thanh,ngay_sinh').in('id', ids);
    if(r.error || !r.data || !r.data.length){ T('Không tải được thông tin học viên.','error'); return; }
    var people = r.data.map(function(x){ return { __source:'catechism_class', recordId:x.id, fullName:x.ho_ten, saintName:x.ten_thanh, birthDate:x.ngay_sinh, gender:null, sacraments:null }; });
    openWith(people);
  };

  /* ---- Trang quản trị "Loại Chứng Nhận" trong Cấu Hình — tự chèn 1 khối section mới bằng JS,
     không sửa HTML tĩnh của trang Cấu Hình (đúng khuôn nhiều cụm quản trị khác đã tự chèn kiểu này). ---- */
  function ensureAdminCard(){
    var admin = isAdminBHG();
    var existing = D.getElementById('gxCertAdminCard');
    if(!admin){ if(existing) existing.remove(); return; }
    if(existing) return;
    var host = D.querySelector('section[data-view="config"] > div.mx-auto'); if(!host) return;
    var card = D.createElement('section');
    card.id = 'gxCertAdminCard';
    card.className = 'mt-4 rounded-lg bg-parish-surface p-4 shadow-md';
    card.innerHTML = ''
      +'<div class="mb-3 flex flex-wrap items-center justify-between gap-2">'
        +'<h2 class="text-[16px] font-bold uppercase text-parish-blue">🏅 Loại Chứng Nhận</h2>'
        +'<button type="button" id="gxCertAddTypeBtn" class="'+BTN_MAIN+'">+ Thêm Loại Chứng Nhận</button>'
      +'</div>'
      +'<div id="gxCertAdminList" class="space-y-2"><p class="text-[13px] text-muted-foreground">Đang tải...</p></div>';
    var certAnchor = D.getElementById('supabaseConfigPanel');
    if(certAnchor){ certAnchor.parentNode.insertBefore(card, certAnchor); } else { host.appendChild(card); }
    D.getElementById('gxCertAddTypeBtn').addEventListener('click', function(){ openTypeForm(null); });
    renderAdminList();
  }
  async function renderAdminList(){
    await loadTypes(true);
    var host = D.getElementById('gxCertAdminList'); if(!host) return;
    if(!TYPES.length){ host.innerHTML = '<p class="text-[13px] text-muted-foreground">Chưa có loại chứng nhận nào.</p>'; return; }
    host.innerHTML = TYPES.map(function(t){
      return '<div class="flex items-center justify-between gap-2 rounded-md border border-parish-border px-3 py-2">'
        +'<div><p class="text-[18px] font-semibold">'+esc(t.display_name)+(t.active?'':' <span class="text-[11px] font-normal text-muted-foreground">(đang ẩn)</span>')+'</p>'
        +'<p class="text-[18px] text-muted-foreground">'+esc(t.print_title)+'</p></div>'
        +'<div class="flex shrink-0 items-center gap-1.5">'
          +'<button type="button" data-cert-edit="'+esc(t.id)+'" class="rounded-md border border-parish-border px-2 py-1 text-[18px] font-medium hover:bg-foreground/5">Sửa</button>'
          +'<button type="button" data-cert-toggle="'+esc(t.id)+'" class="rounded-md border border-parish-border px-2 py-1 text-[18px] font-medium hover:bg-foreground/5">'+(t.active?'Ẩn':'Hiện')+'</button>'
          +(t.is_default?'':'<button type="button" data-cert-del="'+esc(t.id)+'" class="rounded-md border border-parish-danger px-2 py-1 text-[12px] font-medium text-parish-danger hover:bg-parish-danger/5">Xoá</button>')
        +'</div></div>';
    }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('[data-cert-edit]'), function(b){
      b.addEventListener('click', function(){ openTypeForm(TYPES.find(function(t){ return t.id===b.getAttribute('data-cert-edit'); })); });
    });
    Array.prototype.forEach.call(host.querySelectorAll('[data-cert-toggle]'), function(b){
      b.addEventListener('click', async function(){
        var t = TYPES.find(function(x){ return x.id===b.getAttribute('data-cert-toggle'); }); if(!t) return;
        var c = sb(); if(!c) return;
        var r = await c.from('certificate_types').update({ active: !t.active }).eq('id', t.id);
        if(r.error){ T('Cập nhật thất bại: '+r.error.message,'error'); return; }
        renderAdminList();
      });
    });
    Array.prototype.forEach.call(host.querySelectorAll('[data-cert-del]'), function(b){
      b.addEventListener('click', async function(){
        var t = TYPES.find(function(x){ return x.id===b.getAttribute('data-cert-del'); }); if(!t) return;
        if(!confirm('Xoá loại chứng nhận "'+t.display_name+'"?')) return;
        var c = sb(); if(!c) return;
        var r = await c.from('certificate_types').delete().eq('id', t.id);
        if(r.error){ T('Xoá thất bại: '+r.error.message,'error'); return; }
        T('Đã xoá "'+t.display_name+'".','success');
        renderAdminList();
      });
    });
  }

  function ensureTypeFormModal(){
    if(D.getElementById('gxCertTypeFormModal')) return;
    var d = D.createElement('div');
    d.innerHTML = (''
      +'<div id="gxCertTypeFormModal" class="fixed inset-0 z-[9600] hidden items-center justify-center bg-black/50 p-4">'
        +'<div class="w-full max-w-lg rounded-lg bg-parish-surface shadow-xl max-h-[92vh] overflow-y-auto">'
          +'<div class="flex items-center justify-between border-b border-parish-border p-4">'
            +'<h3 id="gxCertFormTitle" class="text-[16px] font-bold text-parish-blue">Thêm Loại Chứng Nhận</h3>'
            +'<button type="button" id="gxCertFormCloseBtn" class="text-[22px] leading-none text-muted-foreground hover:text-foreground">&times;</button>'
          +'</div>'
          +'<form id="gxCertTypeForm" class="space-y-3 p-5">'
            +'<label class="block"><span class="'+LABEL+'">Tên hiển thị (trong danh sách chọn) *</span><input required id="ctfName" class="'+INPUT+'" placeholder="VD: Rửa Tội Trẻ Sơ Sinh"></label>'
            +'<label class="block"><span class="'+LABEL+'">Tiêu đề in trên giấy *</span><input required id="ctfTitle" class="'+INPUT+'" placeholder="VD: GIẤY CHỨNG NHẬN BÍ TÍCH RỬA TỘI"></label>'
            +'<label class="block"><span class="'+LABEL+'">Dòng phụ tiếng Anh (không bắt buộc)</span><input id="ctfEn" class="'+INPUT+'" placeholder="VD: Baptism Certificate"></label>'
            +'<label class="block"><span class="'+LABEL+'">Câu mô tả đã hoàn thành *</span><textarea required id="ctfCompletion" class="'+INPUT+' min-h-[64px]" placeholder="VD: Đã lãnh nhận Bí Tích Rửa Tội"></textarea></label>'
            +'<label class="flex items-center gap-2 text-[13px]"><input type="checkbox" id="ctfSponsor"> In dòng "Cha mẹ đỡ đầu"</label>'
            +'<label class="flex items-center gap-2 text-[13px]"><input type="checkbox" id="ctfSecond"> In dòng "Người phối ngẫu" (dùng cho Hôn Phối)</label>'
            +'<label class="flex items-center gap-2 text-[13px]"><input type="checkbox" id="ctfActive" checked> Đang bật (hiện trong danh sách chọn)</label>'
            +'<label class="block"><span class="'+LABEL+'">Thứ tự hiển thị</span><input type="number" id="ctfSort" class="'+INPUT+'" value="9"></label>'
            +'<div class="flex gap-3 pt-2">'
              +'<button type="button" id="ctfCancelBtn" class="'+BTN_SEC+' flex-1">Hủy</button>'
              +'<button type="submit" class="'+BTN_MAIN+' flex-1">Lưu</button>'
            +'</div>'
          +'</form>'
        +'</div>'
      +'</div>').trim();
    D.body.appendChild(d.firstElementChild);
    D.getElementById('gxCertFormCloseBtn').addEventListener('click', closeTypeForm);
    D.getElementById('ctfCancelBtn').addEventListener('click', closeTypeForm);
    D.getElementById('gxCertTypeForm').addEventListener('submit', onSubmitTypeForm);
  }
  function closeTypeForm(){
    var m = D.getElementById('gxCertTypeFormModal'); if(m){ m.classList.add('hidden'); m.classList.remove('flex'); }
    FORM_EDIT_ID = null;
  }
  var FORM_EDIT_ID = null;
  function openTypeForm(t){
    ensureTypeFormModal();
    FORM_EDIT_ID = t ? t.id : null;
    D.getElementById('gxCertFormTitle').textContent = t ? 'Sửa Loại Chứng Nhận' : 'Thêm Loại Chứng Nhận';
    D.getElementById('ctfName').value = t ? (t.display_name||'') : '';
    D.getElementById('ctfTitle').value = t ? (t.print_title||'') : '';
    D.getElementById('ctfEn').value = t ? (t.subtitle_en||'') : '';
    D.getElementById('ctfCompletion').value = t ? (t.completion_text||'') : '';
    D.getElementById('ctfSponsor').checked = t ? !!t.show_sponsor : true;
    D.getElementById('ctfSecond').checked = t ? !!t.show_second_person : false;
    D.getElementById('ctfActive').checked = t ? !!t.active : true;
    D.getElementById('ctfSort').value = t ? (t.sort_order||9) : (TYPES.length+1);
    var m = D.getElementById('gxCertTypeFormModal'); m.classList.remove('hidden'); m.classList.add('flex');
  }
  async function onSubmitTypeForm(e){
    e.preventDefault();
    var name = D.getElementById('ctfName').value.trim();
    var title = D.getElementById('ctfTitle').value.trim();
    var completion = D.getElementById('ctfCompletion').value.trim();
    if(!name || !title || !completion){ T('Vui lòng nhập đủ các ô bắt buộc (*).','warning'); return; }
    var payload = {
      display_name: name, print_title: title,
      subtitle_en: D.getElementById('ctfEn').value.trim() || null,
      completion_text: completion,
      show_sponsor: D.getElementById('ctfSponsor').checked,
      show_second_person: D.getElementById('ctfSecond').checked,
      active: D.getElementById('ctfActive').checked,
      sort_order: parseInt(D.getElementById('ctfSort').value,10) || 9
    };
    var c = sb(); if(!c) return;
    var r;
    if(FORM_EDIT_ID){
      r = await c.from('certificate_types').update(payload).eq('id', FORM_EDIT_ID);
    } else {
      var code = fold(name).replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'') || ('ct_'+Date.now());
      payload.code = code; payload.is_default = false;
      r = await c.from('certificate_types').insert(payload);
    }
    if(r.error){ T('Lưu thất bại: '+r.error.message,'error'); return; }
    T('Đã lưu "'+name+'".','success');
    closeTypeForm();
    renderAdminList();
  }

  setInterval(ensureAdminCard, 1500);
  D.addEventListener('DOMContentLoaded', function(){ setTimeout(ensureAdminCard, 600); });

  console.log('[BƯỚC 13] Đã nạp module Giấy Chứng Nhận (certificate_types/certificate_logs) — nút "Chứng Nhận" ở Sổ Giáo Xứ + Lớp Giáo Lý (đơn lẻ + hàng loạt), khung in mở rộng openPrintView(rawBody), trang quản trị Loại Chứng Nhận trong Cấu Hình.');
})();
