(function(){
  'use strict';
  var D=document;
  function T(m,t){ try{ (window.toast||function(){})(m,t||'info'); }catch(_){ console.log(m); } }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function ic(){ try{ if(window.lucide && lucide.createIcons) lucide.createIcons(); }catch(_){ } }
  /* CSDL an toàn: KHÔNG bao giờ trả về thư viện window.supabase (không có .from) */
  function sbSafe(){
    try{
      var c=(typeof window.getSupabase==='function')? window.getSupabase() : null;
      return (c && typeof c.from==='function') ? c : null;
    }catch(_){ return null; }
  }
  window.gxSb=sbSafe;
  function todayVN(){ var d=new Date(); return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear(); }

  /* =========================================================
     1) DANH XƯNG GIÁO PHẬN / GIÁO XỨ CHO MỌI BẢN IN
     ========================================================= */
  var HEAD={ diocese:'', parish:'' };
  function pick(o,keys){ for(var i=0;i<keys.length;i++){ var v=o&&o[keys[i]]; if(v && String(v).trim()) return String(v).trim(); } return ''; }
  function fromDom(){
    var d=D.getElementById('cfgDeanery'), p=D.getElementById('cfgParishName');
    if(d && d.value && !HEAD.diocese) HEAD.diocese=d.value.trim();
    if(p && p.value && !HEAD.parish)  HEAD.parish =p.value.trim();
    var pi=window.__parishInfo||{};
    if(!HEAD.diocese) HEAD.diocese=pick(pi,['deanery','diocese','diocese_name','giao_phan']);
    if(!HEAD.parish)  HEAD.parish =pick(pi,['parish','parish_name','name','giao_xu']);
  }
  window.gxLoadParishHead=async function(){
    var c=sbSafe();
    if(c){
      try{
        var r=await c.from('parish_configs').select('value').eq('key','parish_info').maybeSingle();
        if(!r.error && r.data && r.data.value){
          var v=r.data.value; if(typeof v==='string'){ try{ v=JSON.parse(v); }catch(_){ v={}; } }
          HEAD.diocese=pick(v,['deanery','diocese','diocese_name','giao_phan'])||HEAD.diocese;
          HEAD.parish =pick(v,['parish','parish_name','name','giao_xu'])||HEAD.parish;
        }
      }catch(_){ }
      try{
        var r2=await c.from('parish_configs').select('*').eq('id',1).maybeSingle();
        if(!r2.error && r2.data){
          HEAD.diocese=HEAD.diocese||pick(r2.data,['diocese_name','diocese','deanery','giao_phan']);
          HEAD.parish =HEAD.parish ||pick(r2.data,['parish_name','parish','name']);
        }
      }catch(_){ }
    }
    fromDom();
    try{ if(window.gxParishHead){ window.gxParishHead.diocese=HEAD.diocese; window.gxParishHead.parish=HEAD.parish; } }catch(_){ }
    paintA4();
    return HEAD;
  };
  function headNow(){ fromDom(); return { diocese:HEAD.diocese||'GIÁO PHẬN', parish:HEAD.parish||'GIÁO XỨ' }; }
  window.gxHeadNow=headNow;
  function paintA4(){
    var h=headNow();
    var a=D.getElementById('gxA4Diocese'), b=D.getElementById('gxA4Parish');
    if(a) a.textContent=h.diocese;
    if(b) b.textContent=h.parish;
  }

  /* =========================================================
     2) KHUNG IN DÙNG CHUNG (bản chuẩn V39.21)
     ========================================================= */
  function ensureStyle(){
    if(D.getElementById('gxPrintViewStyle21')) return;
    var st=D.createElement('style'); st.id='gxPrintViewStyle21';
    st.textContent=
      '#gxPrintView{position:fixed;inset:0;z-index:10050;overflow:auto;background:#64748b;padding:16px;}'+
      '#gxPrintView .gx-paper{margin:0 auto;max-width:210mm;background:#fff;color:#000;padding:14mm;font-family:"Times New Roman",Times,serif;box-shadow:0 10px 30px rgba(0,0,0,.35);}'+
      '#gxPrintView .gx-paper table{width:100%;border-collapse:collapse;}'+
      '#gxPrintView .gx-paper th,#gxPrintView .gx-paper td{vertical-align:top;border:1px solid #000;padding:5px 6px;font-size:12px;}'+
      '#gxPrintView .gx-paper th{background:#eee;text-align:center;}'+
      '#gxPrintView .gx-paper .ctr,#gxPrintView .gx-paper .c{text-align:center;}'+
      '#gxPrintView .gx-paper .num{text-align:right;}'+
      '#gxPrintView .gx-paper .gx-sign td,#gxPrintView .gx-paper .sign td{border:0 !important;text-align:center;}'+
      '#gxPrintView .gx-paper .sp{display:block;height:22mm;}'+
      /* [V39.27] chống cắt chữ + lặp tiêu đề bảng khi in nhiều trang */
      '#gxPrintView .gx-paper th,#gxPrintView .gx-paper td{word-break:break-word;overflow-wrap:anywhere;}'+
      '#gxPrintView .gx-paper thead{display:table-header-group;}'+
      '#gxPrintView .gx-paper tfoot{display:table-footer-group;}'+
      '#gxPrintView .gx-paper tr,#gxPrintView .gx-paper td,#gxPrintView .gx-paper th{page-break-inside:avoid;break-inside:avoid;}'+
      '#gxPrintView .gx-paper .gx-empty{text-align:center;font-style:italic;padding:18px 0;}'+
      /* [V39.27] xem trước trên điện thoại (<=640px) */
      '@media screen and (max-width:640px){'+
        '#gxPrintView{padding:8px;}'+
        '#gxPrintView .gx-paper{padding:8mm 6mm;}'+
        '#gxPrintView .gx-paper table{display:block;overflow-x:auto;white-space:normal;}'+
      '}'+
      '';
      /* [V41-B1] Quy tắc @media print nằm DUY NHẤT ở <style> tổng đầu trang. */

    D.head.appendChild(st);
  }
  /* [V39.27] Bản in rỗng vẫn có dòng thông báo, không ra giấy trắng */
  function gxBody(html){
    var s = String(html==null?'':html);
    var probe = D.createElement('div'); probe.innerHTML = s;
    var hasRow = probe.querySelector('tbody tr, li, img');
    var text = (probe.textContent||'').replace(/\s+/g,'');
    if(!hasRow && !text) return '<div class="gx-empty">Không có dữ liệu để in.</div>';
    if(s.indexOf('<tbody')>=0 && !probe.querySelector('tbody tr')) return s + '<div class="gx-empty">Không có dữ liệu để in.</div>';
    return s;
  }
  window.closePrintView=function(){
    var st=D.getElementById('gxPrintPageSize'); if(st) st.remove();
    var v=D.getElementById('gxPrintView'), prev=v && v._prev;
    if(v) v.remove();
    D.body.classList.remove('gx-print-mode');
    /* 6.7: trả focus về nút đã mở bản in (nếu nút đó còn trong trang) */
    if(prev && prev.focus && D.contains(prev)){ try{ prev.focus(); }catch(_){ } }
  };
  /* 6.7: nút "In ngay" — bản gốc gọi gxDoPrint() nhưng hàm này chưa được định nghĩa ở đâu trong mã đã tách, nên bấm không có tác dụng. */
  window.gxDoPrint=function(){ try{ window.print(); }catch(_){ } };

  window.openPrintView=function(opts){
    opts=opts||{};
    ensureStyle();
    window.closePrintView();
    /* [V41.3] pageSize: chỉ áp cho lần in này (vd: "A5 landscape") */
    (function(){
      var st=D.getElementById('gxPrintPageSize');
      if(st) st.remove();
      if(!opts.pageSize) return;
      st=D.createElement('style'); st.id='gxPrintPageSize';
      st.textContent='@media print{ @page{ size:'+String(opts.pageSize)+'; margin:8mm; } }';
      D.head.appendChild(st);
    })();
    var h=headNow();
    var w=D.createElement('div');
    w.id='gxPrintView';
    /* [VÁ #15 — lần 4] Chủ dự án báo giấy chứng nhận không nằm đúng vị trí/không phóng lớn vừa
       trang A4 giống ảnh mẫu — nguyên nhân THẬT không phải PDF (đã sửa đúng ở lần 3, đã tự kiểm
       chứng qua Browser tool) mà là KHUNG XEM TRƯỚC trên màn hình (trước khi bấm "In ngay"):
       .gx-paper (CSS tĩnh, dòng ~20007) cố định `max-width:210mm` (khổ DỌC/portrait) — đúng cho
       mọi bản in dạng báo cáo thông thường của app, nhưng Giấy Chứng Nhận là trang NGANG/landscape
       297mm rộng, bị ép hiển thị co lại vừa khung 210mm hẹp hơn nhiều trên màn hình xem trước,
       trông nhỏ/lệch dù bản thân @media print (dòng 128) đã đúng bỏ giới hạn này khi in thật. Vì
       người dùng thường đánh giá/chụp màn hình ngay ở bước xem trước (chưa bấm in), khung xem
       trước hẹp sai này chính là thứ họ thấy là "sai vị trí". Sửa: khi opts.pageSize có chứa
       "landscape", ghi đè max-width lên 297mm (khớp opts.pageSize) ngay tại khung xem trước trên
       màn hình — không đụng gì tới mọi bản in dạng portrait khác (giữ nguyên 210mm mặc định). */
    var isLandscapePreview = /landscape/i.test(String(opts.pageSize||''));
    var paperInlineStyle = isLandscapePreview ? ' style="max-width:297mm;'+(opts.rawBody?'padding:0;':'')+'"' : '';
    var barClass = 'no-print sf-print__bar' + (isLandscapePreview ? ' sf-print__bar--wide' : '');
    /* [BƯỚC 13] opts.rawBody===true: bỏ khối tiêu đề chuẩn (giáo phận/giáo xứ/tiêu đề) — dùng
       cho nội dung tự quản lý toàn bộ bố cục trang của chính nó (vd Giấy Chứng Nhận có khung
       viền/tiêu đề riêng, không phải báo cáo dạng bảng thông thường). Mọi lời gọi openPrintView
       cũ không truyền opts.rawBody vẫn chạy y hệt như trước (mặc định false). */
    /* 6.7: khung xem trước là hộp thoại toàn màn hình: thanh công cụ dính trên cùng (Quay lại · tên bản in · In ngay), tờ giấy giữ nền trắng */
    w.className='sf-print';
    w.setAttribute('role','dialog'); w.setAttribute('aria-modal','true'); w.setAttribute('aria-labelledby','gxPrintTitle');
    w.tabIndex=-1;
    w._prev=D.activeElement;
    w.innerHTML=
      '<div class="'+barClass+'">'+
        '<button type="button" id="gxPrintBackBtn" onclick="closePrintView()" class="sf-btn sf-btn--secondary no-print">&larr; Quay lại</button>'+
        '<span id="gxPrintTitle" class="sf-print__title" data-no-i18n>'+esc(opts.title||'BẢN IN')+'</span>'+
        '<button type="button" id="gxPrintGoBtn" onclick="gxDoPrint()" class="sf-btn sf-btn--primary no-print">&#128424; In ngay</button>'+
      '</div>'+
      '<div class="gx-paper" data-no-i18n'+paperInlineStyle+'>'+
        (opts.rawBody ? '' :
        '<div style="text-align:center;line-height:1.45;">'+
          '<div style="font-size:13px;text-transform:uppercase;">'+esc(h.diocese)+'</div>'+
          '<div style="font-size:15px;font-weight:700;text-transform:uppercase;">'+esc(h.parish)+'</div>'+
          '<div style="font-size:18px;font-weight:700;margin-top:8px;font-family:Lora,Georgia,serif;">'+esc(opts.title||'BẢN IN')+'</div>'+
          (opts.subtitle? '<div style="font-size:13px;margin-top:4px;">'+esc(opts.subtitle)+'</div>':'')+
        '</div>')+
        '<div style="margin-top:'+(opts.rawBody?'0':'14px')+';">'+(gxBody(opts.bodyHtml))+'</div>'+
      '</div>';
    D.body.appendChild(w);
    D.body.classList.add('gx-print-mode');
    w.scrollTop = 0;
    try{ var go=D.getElementById('gxPrintGoBtn'); (go||w).focus(); }catch(_){ }
    /* làm tươi danh xưng nếu vừa đổi Cấu hình — bỏ qua khi rawBody vì không có khối tiêu đề
       chuẩn ở vị trí cố định để cập nhật lại (tránh ghi nhầm vào nội dung tự quản lý riêng). */
    if(!opts.rawBody){
      try{ window.gxLoadParishHead().then(function(){
        var v=D.getElementById('gxPrintView'); if(!v) return;
        var hh=headNow(), rows=v.querySelectorAll('.gx-paper > div:first-child > div');
        if(rows[0]) rows[0].textContent=hh.diocese;
        if(rows[1]) rows[1].textContent=hh.parish;
      }).catch(function(){ }); }catch(_){ }
    }

    ic();
  };
  /* 6.7: Esc đóng khung xem trước (ưu tiên hơn hộp .sf-modal bên dưới); Tab xoay vòng giữa Quay lại ↔ In ngay */
  D.addEventListener('keydown', function(e){
    var v=D.getElementById('gxPrintView'); if(!v) return;
    if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); window.closePrintView(); return; }
    if(e.key!=='Tab') return;
    var a=D.getElementById('gxPrintBackBtn'), b=D.getElementById('gxPrintGoBtn'); if(!a||!b) return;
    var cur=D.activeElement;
    if(e.shiftKey && (cur===a || !v.contains(cur))){ e.preventDefault(); b.focus(); }
    else if(!e.shiftKey && (cur===b || !v.contains(cur))){ e.preventDefault(); a.focus(); }
  }, true);

  /* [BƯỚC 6A] Kho Bản Nhạc — popup đầy đủ (bản cũ, đã bị đè) — đã dời hẳn sang mục
     "Thánh Ca & Kinh", xoá theo R2. */
  /* =========================================================
     4) BOOT
     ========================================================= */
  /* Đổi vai trò => ẩn/hiện sổ NGAY LẬP TỨC (không chờ nhịp 1 giây) */
  (function watchUser(){
    /* [FIX_PLAN B5 / JS-25] Đã xoá vòng lặp setInterval(...,200) chạy MÃI MÃI suốt vòng đời tab
       (5 lần/giây, không bao giờ clearInterval) — hoàn toàn thừa: Object.defineProperty bên dưới
       đã bẫy MỌI lần gán lại window.currentUser và gọi applyBooks() NGAY LẬP TỨC (đồng bộ + lại 1
       lần sau 50ms), còn khối "BOOT" phía trên (dòng ~20817) đã có sẵn 1 setInterval(applyBooks,
       1000) làm lưới an toàn định kỳ — 3 cơ chế cùng làm 1 việc là dư thừa không cần thiết. Đã
       xác nhận qua grep: không nơi nào trong file gán TRỰC TIẾP currentUser.role/currentUser.roles
       (chỉ đọc), window.currentUser luôn được GÁN LẠI NGUYÊN OBJECT (currentUser={...}; window.
       currentUser=currentUser), nên bẫy Object.defineProperty dưới đây luôn bắt được mọi thay đổi
       vai trò thật, không có khoảng hở nào cần "rút ngắn" bằng polling 200ms nữa. */
    try{
      var _u = window.currentUser;
      Object.defineProperty(window,'currentUser',{
        configurable:true,
        get:function(){ return _u; },
        set:function(v){
          _u=v;
          try{ if(typeof window.gxApplyRegistryBooks==='function') window.gxApplyRegistryBooks(); }catch(_){ }
          setTimeout(function(){ try{ window.gxApplyRegistryBooks&&window.gxApplyRegistryBooks(); }catch(_){ } },50);
          try{ window.gxLoadParishHead(); }catch(_){ }
        }
      });
    }catch(_){ }
  })();

  function boot(){
    try{ window.gxLoadParishHead(); }catch(_){ }
    paintA4();
  }
  if(D.readyState==='loading') D.addEventListener('DOMContentLoaded', boot); else boot();
  setTimeout(boot,1500); setTimeout(boot,4000);
  /* làm tươi danh xưng sau khi lưu Cấu hình / đăng nhập */
  D.addEventListener('click', function(e){
    var t=e.target && e.target.closest ? e.target.closest('button') : null;
    if(!t) return;
    if(/Lưu Giáo Phận|Lưu Cấu Hình|Đăng Nhập/i.test(t.textContent||'')) setTimeout(function(){ window.gxLoadParishHead(); },1200);
  }, true);
})();
