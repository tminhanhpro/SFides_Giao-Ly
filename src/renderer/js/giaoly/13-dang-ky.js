(function(){
  'use strict';
  var D = document;
  function sb(){ try{ return (typeof window.getSupabase==='function') ? window.getSupabase() : null; }catch(_){ return null; } }
  function T(m,v){ try{ if(typeof window.toast==='function') return window.toast(m, v||'success'); }catch(_){ } console.log(m); }
  function esc(v){ return String(v==null?'':v).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function ic(){ try{ if(window.lucide && lucide.createIcons) lucide.createIcons(); }catch(_){ } }
  function vnDate(v){ if(!v) return ''; var s=String(v).slice(0,10).split('-'); return s.length===3 ? (s[2]+'/'+s[1]+'/'+s[0]) : String(v); }
  function fmtDT(v){ if(!v) return ''; try{ return new Date(v).toLocaleString('vi-VN'); }catch(_){ return String(v).slice(0,16).replace('T',' '); } }

  /* ---------- Phân quyền (đúng theo BUOC_5, không đụng window.isBGL/isGLV chung
     vì các hàm đó đang thiếu vai trò 'bhg'/'pho_ban_giao_ly' cho các tính năng KHÁC
     của khu vực Giáo Lý — ngoài phạm vi bước này nên không sửa ở đó). ---------- */
  function dkglRole(){ return String((window.currentUser&&window.currentUser.role)||'').toLowerCase(); }
  function dkglHasRole(r){ try{ return !!(window.hasRole && window.hasRole(r)); }catch(_){ return false; } }
  function dkglIn(list){ var r = dkglRole(); return list.indexOf(r)>=0 || list.some(function(x){ return dkglHasRole(x); }); }
  function dkglFull(){ return dkglIn(['admin','bhg_admin','bhg','truong_ban_giao_ly','pho_ban_giao_ly']); }
  function dkglViewOnly(){ return !dkglFull() && dkglIn(['giao_ly_vien']); }
  function dkglVisible(){ return dkglFull() || dkglViewOnly(); }

  var DATA = {}; /* cluster key -> rows */
  var META = {}; /* cluster key -> {label, icon} */
  var LOP_CACHE = [];

  function clusterKeyLabel(k){ return k ? k : 'Chưa chọn lớp mong muốn'; }

  async function dkglLoad(){
    var host = D.getElementById('dkglClusters'); if(!host) return;
    var c = sb();
    if(!c){ host.innerHTML = '<p class="rounded-lg bg-parish-surface p-5 text-[13px] text-muted-foreground shadow-sm">Chưa kết nối CSDL.</p>'; return; }
    host.innerHTML = '<p class="rounded-lg bg-parish-surface p-5 text-[13px] text-muted-foreground shadow-sm">Đang tải...</p>';
    /* [VÁ LỖI #5] Nạp thêm 'du_tong' (dự tòng) — sau khi duyệt, đơn dự tòng giờ cũng dừng lại ở
       status='approved' chờ xếp lớp giống 'giao_ly' (xem reviewRequest), nên phải hiện ở đây. */
    var r = await c.from('pastoral_registrations').select('*').in('type',['giao_ly','du_tong']).eq('status','approved').order('created_at',{ascending:false});
    if(r.error){ host.innerHTML = '<p class="rounded-lg bg-parish-surface p-5 text-[13px] text-parish-danger shadow-sm">Lỗi tải danh sách (bảng pastoral_registrations): '+esc(r.error.message)+'</p>'; return; }
    DATA = {}; META = {};
    (r.data||[]).forEach(function(row){
      var isDT = String(row.type||'').toLowerCase()==='du_tong';
      /* Dự tòng luôn gộp chung 1 cụm duy nhất (form đăng ký dự tòng không có ô "Chọn lớp" như
         giáo lý) — dùng key riêng để không lẫn với cụm "Chưa chọn lớp mong muốn" của giáo lý. */
      var k = isDT ? '__dutong__' : ('gl:' + clusterKeyLabel((row.class_level||'').trim()));
      if(!META[k]) META[k] = isDT ? { icon:'🕊️', label:'Dự Tòng — Chờ Xếp Lớp' } : { icon:'📚', label: clusterKeyLabel((row.class_level||'').trim()) };
      (DATA[k] = DATA[k] || []).push(row);
    });
    dkglRender();
  }
  window.dkglLoad = dkglLoad;

  function dkglRender(){
    var host = D.getElementById('dkglClusters'); if(!host) return;
    var keys = Object.keys(DATA).sort(function(a,b){
      if(a==='__dutong__') return -1;
      if(b==='__dutong__') return 1;
      return META[a].label.localeCompare(META[b].label,'vi');
    });
    if(!keys.length){ host.innerHTML = '<p class="rounded-lg bg-parish-surface p-5 text-[13px] text-muted-foreground shadow-sm">Chưa có đăng ký học giáo lý / dự tòng nào đã được duyệt.</p>'; return; }
    var canAct = dkglFull();
    host.innerHTML = keys.map(function(k){
      var rows = DATA[k];
      var meta = META[k];
      var body = rows.map(function(row){
        return '<tr class="border-b border-parish-border align-top">'
          + '<td class="px-3 py-2 text-[14px] font-semibold">'+esc(row.full_name||'')+'</td>'
          + '<td class="px-3 py-2 text-[14px]">'+esc(row.phone||'')+'</td>'
          + '<td class="px-3 py-2 text-[14px]">'+esc(row.zone||'')+'</td>'
          + '<td class="px-3 py-2 text-[13px] text-muted-foreground whitespace-nowrap">'+esc(vnDate(row.created_at))+'</td>'
          + '<td class="px-3 py-2"><div class="flex flex-wrap gap-1.5">'
          +   '<button type="button" onclick="dkglViewDetail(\''+esc(row.id)+'\')" class="h-8 rounded-md border border-parish-border bg-parish-surface px-2.5 text-[12px] font-semibold text-foreground">👁 Xem chi tiết</button>'
          +   (canAct ? '<button type="button" onclick="dkglOpenAssign(\''+esc(row.id)+'\')" class="h-8 rounded-md bg-parish-blue px-2.5 text-[12px] font-semibold text-white">➡ Chuyển vào lớp</button>' : '')
          +   (canAct ? '<button type="button" onclick="dkglDelete(\''+esc(row.id)+'\')" class="h-8 rounded-md bg-parish-danger/10 px-2.5 text-[12px] font-semibold text-parish-danger border border-parish-danger/30">🗑 Xoá</button>' : '')
          + '</div></td></tr>';
      }).join('');
      return '<div class="mb-4 rounded-lg bg-parish-surface p-4 shadow-sm">'
        + '<div class="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-parish-border pb-2">'
        +   '<h3 class="text-[15px] font-bold uppercase tracking-wide text-parish-blue">'+meta.icon+' '+esc(meta.label)+' <span class="text-[13px] font-normal normal-case text-muted-foreground">('+rows.length+' người)</span></h3>'
        +   (canAct ? '<button type="button" onclick="dkglPrintCluster(\''+esc(k)+'\')" class="h-9 rounded-md bg-parish-power px-3 text-[13px] font-semibold text-white">🖨️ In danh sách</button>' : '')
        + '</div>'
        + '<div class="overflow-x-auto"><table class="w-full border-collapse text-left">'
        +   '<thead><tr class="bg-parish-blue/5 text-parish-blue"><th class="px-3 py-2 text-[12px] font-bold uppercase">Họ Tên</th><th class="px-3 py-2 text-[12px] font-bold uppercase">SĐT</th><th class="px-3 py-2 text-[12px] font-bold uppercase">Giáo Khu</th><th class="px-3 py-2 text-[12px] font-bold uppercase">Ngày Gửi</th><th class="px-3 py-2 text-[12px] font-bold uppercase">Thao Tác</th></tr></thead>'
        +   '<tbody>'+body+'</tbody></table></div></div>';
    }).join('');
    ic();
  }

  function rowById(id){
    for(var k in DATA){ var f = DATA[k].filter(function(r){ return String(r.id)===String(id); })[0]; if(f) return f; }
    return null;
  }

  /* ---------- Xem chi tiết ---------- */
  window.dkglViewDetail = function(id){
    var row = rowById(id); if(!row) return;
    var html = '<div class="w-full max-w-md rounded-xl bg-parish-surface p-5 shadow-2xl">'
      + '<div class="mb-3 flex items-center justify-between border-b border-parish-border pb-2">'
      +   '<h3 class="text-[16px] font-bold text-parish-blue">Chi Tiết Đăng Ký Học Giáo Lý</h3>'
      +   '<button type="button" onclick="dkglCloseModal()" class="text-[20px] leading-none text-muted-foreground hover:text-parish-danger">&times;</button></div>'
      + '<div class="space-y-1.5 text-[14px]">'
      +   '<p><b>Họ tên:</b> '+esc(row.full_name||'—')+'</p>'
      +   '<p><b>Số điện thoại:</b> '+esc(row.phone||'—')+'</p>'
      +   '<p><b>Giáo khu:</b> '+esc(row.zone||'—')+'</p>'
      +   '<p><b>Lớp mong muốn:</b> '+esc(row.class_level||'—')+'</p>'
      +   (row.birth_date ? '<p><b>Ngày sinh:</b> '+esc(vnDate(row.birth_date))+'</p>' : '')
      +   (row.note ? '<p><b>Ghi chú:</b> '+esc(row.note)+'</p>' : '')
      +   '<p><b>Mã tra cứu:</b> '+esc(row.lookup_code||'—')+'</p>'
      +   '<p><b>Ngày gửi:</b> '+esc(fmtDT(row.created_at))+'</p>'
      + '</div>'
      + '<div class="mt-4 text-right"><button type="button" onclick="dkglCloseModal()" class="h-9 rounded-md bg-parish-blue px-4 text-[13px] font-semibold text-white">Đóng</button></div>'
      + '</div>';
    dkglOpenModal(html);
  };

  function dkglOpenModal(innerHtml){
    dkglCloseModal();
    var w = D.createElement('div');
    w.id = 'dkglModal';
    w.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4';
    w.innerHTML = innerHtml;
    D.body.appendChild(w);
    ic();
  }
  window.dkglCloseModal = function(){ var m = D.getElementById('dkglModal'); if(m) m.remove(); };

  /* ---------- Chuyển vào lớp ---------- */
  window.dkglOpenAssign = async function(id){
    if(!dkglFull()){ T('Bạn không có quyền chuyển lớp.','warning'); return; }
    var row = rowById(id); if(!row) return;
    var c = sb(); if(!c){ T('Chưa kết nối CSDL.','warning'); return; }
    var r = await c.from('giao_ly_lop').select('id,ten_lop,nien_khoa,nam_hoc').order('thu_tu',{ascending:true}).order('ten_lop',{ascending:true});
    if(r.error){ T('Không tải được danh sách lớp: '+r.error.message,'warning'); return; }
    LOP_CACHE = r.data||[];
    if(!LOP_CACHE.length){ T('Chưa có lớp giáo lý nào trong "Lớp Giáo Lý & Khảo Thí" để chuyển vào.','warning'); return; }
    var opts = LOP_CACHE.map(function(l){
      return '<button type="button" onclick="dkglConfirmAssign(\''+esc(id)+'\',\''+esc(l.id)+'\')" class="block w-full rounded-md border border-parish-border px-3 py-2 text-left text-[14px] hover:bg-parish-blue/5">'
        + esc(l.ten_lop||'(Không tên)') + (l.nien_khoa||l.nam_hoc ? ' <span class="text-[12px] text-muted-foreground">— Năm học '+esc(l.nien_khoa||l.nam_hoc)+'</span>' : '')
        + '</button>';
    }).join('');
    var html = '<div class="w-full max-w-md rounded-xl bg-parish-surface p-5 shadow-2xl">'
      + '<div class="mb-3 flex items-center justify-between border-b border-parish-border pb-2">'
      +   '<h3 class="text-[16px] font-bold text-parish-blue">Chuyển "'+esc(row.full_name||'')+'" Vào Lớp</h3>'
      +   '<button type="button" onclick="dkglCloseModal()" class="text-[20px] leading-none text-muted-foreground hover:text-parish-danger">&times;</button></div>'
      + '<div class="space-y-2">'+opts+'</div>'
      + '</div>';
    dkglOpenModal(html);
  };

  window.dkglConfirmAssign = async function(regId, lopId){
    var row = rowById(regId); if(!row) return;
    var lop = LOP_CACHE.filter(function(l){ return String(l.id)===String(lopId); })[0]; if(!lop) return;
    var c = sb(); if(!c){ T('Chưa kết nối CSDL.','warning'); return; }
    dkglCloseModal();
    var stu = {
      lop_id: lop.id, ho_ten: row.full_name||'', ten_thanh: row.saint_name||null,
      ngay_sinh: row.birth_date||null, giao_khu: row.zone||null,
      ghi_chu: 'Chuyển từ Đăng Ký Học Giáo Lý — mã tra cứu '+(row.lookup_code||row.id)
    };
    var ins = await c.from('giao_ly_hoc_vien').insert(stu);
    if(ins.error){ T('Xếp lớp thất bại (bảng giao_ly_hoc_vien): '+ins.error.message,'error'); return; }
    var upd = await c.from('pastoral_registrations').update({ status:'assigned', class_name: lop.ten_lop||null }).eq('id', regId).eq('status','approved');
    if(upd.error){ T('Đã thêm học viên nhưng cập nhật đơn đăng ký thất bại: '+upd.error.message,'warning'); }
    else T('Đã chuyển "'+(row.full_name||'')+'" vào lớp '+(lop.ten_lop||'')+'.','success');
    dkglLoad();
    try{ if(typeof window.loadGiaoLyTabs==='function') window.loadGiaoLyTabs(true); }catch(_){ }
  };

  /* ---------- Xoá (dùng chung cơ chế mật khẩu admin cho thao tác phá hoại) ---------- */
  window.dkglDelete = function(id){
    if(!dkglFull()){ T('Bạn không có quyền xoá.','warning'); return; }
    var row = rowById(id); if(!row) return;
    var run = async function(){
      var c = sb(); if(!c) throw new Error('Chưa kết nối CSDL.');
      var d = await c.from('pastoral_registrations').delete().eq('id', id);
      if(d.error) throw new Error(d.error.message);
    };
    if(typeof window.startGenericDelete==='function'){
      window.startGenericDelete({
        label: 'đăng ký học giáo lý của "'+(row.full_name||'')+'"',
        perform: run,
        onDone: function(){ T('Đã xoá đăng ký.','success'); dkglLoad(); }
      });
      return;
    }
    if(typeof window.showRedAlert==='function'){
      window.showRedAlert('Xoá <b>VĨNH VIỄN</b> đăng ký học giáo lý của "'+esc(row.full_name||'')+'"?', async function(){
        try{ await run(); T('Đã xoá đăng ký.','success'); dkglLoad(); }catch(ex){ T('Xoá thất bại: '+(ex.message||ex),'error'); }
      });
    }
  };

  /* ---------- In danh sách 1 cụm ---------- */
  window.dkglPrintCluster = function(key){
    if(!dkglFull()){ T('Bạn không có quyền in.','warning'); return; }
    var rows = DATA[key]||[];
    if(!rows.length){ T('Cụm này chưa có dữ liệu.','warning'); return; }
    if(typeof window.openPrintView!=='function'){ T('Không tìm thấy khung in dùng chung.','error'); return; }
    var body = rows.map(function(r,i){
      return '<tr><td>'+(i+1)+'</td><td>'+esc(r.full_name||'')+'</td><td>'+esc(r.phone||'')+'</td><td>'+esc(r.zone||'')+'</td><td>'+esc(vnDate(r.created_at))+'</td></tr>';
    }).join('');
    var bodyHtml = '<table class="w-full border-collapse"><thead><tr><th>STT</th><th>Họ Tên</th><th>SĐT</th><th>Giáo Khu</th><th>Ngày Gửi</th></tr></thead><tbody>'+body+'</tbody></table>';
    var todayVN = (typeof window.gxTodayVN==='function') ? window.gxTodayVN() : new Date().toLocaleDateString('vi-VN');
    var lbl = (META[key]&&META[key].label) ? META[key].label : key;
    window.openPrintView({ title: 'DANH SÁCH ĐĂNG KÝ HỌC GIÁO LÝ — '+lbl.toUpperCase(), subtitle: 'Ngày in: '+todayVN, bodyHtml: bodyHtml });
  };

  /* ---------- Chuyển đổi tab con trong khu vực Giáo Lý ---------- */
  function paintTopTabs(active){
    D.querySelectorAll('#glTopTabs .gl-top-tab').forEach(function(b){
      var on = b.getAttribute('data-gl-section')===active;
      b.className = 'gl-top-tab flex items-center gap-2 rounded-md px-4 py-2 text-[13px] font-semibold '+(on?'bg-parish-blue text-white':'text-muted-foreground hover:bg-foreground/5');
    });
  }
  D.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-gl-section]') : null;
    if(!b) return;
    var s = b.getAttribute('data-gl-section');
    paintTopTabs(s);
    /* [🆕 SỰ KIỆN & NGOẠI KHÓA] sửa lại thành so sánh đúng TỪNG giá trị s (trước đây chỉ so
       sánh nhị phân với 'dangky' — thêm tab thứ 3 sẽ khiến "lop" hiện sai khi chọn "sukien"). */
    var lopEl = D.getElementById('glLopSection'), dkEl = D.getElementById('dkglSection'), skEl = D.getElementById('glSukienSection');
    if(lopEl) lopEl.classList.toggle('hidden', s!=='lop');
    if(skEl) skEl.classList.toggle('hidden', s!=='sukien');
    if(dkEl) dkEl.classList.toggle('hidden', s!=='dangky');
    if(s==='dangky') dkglLoad();
    if(s==='sukien' && typeof window.gxSuKienEnter==='function') window.gxSuKienEnter(skEl);
    ic();
  });

  /* ---------- Ẩn tuyệt đối tab con nếu không đúng vai trò được xem ---------- */
  function applyDkglVisibility(){
    var btn = D.querySelector('#glTopTabs [data-gl-section="dangky"]');
    if(btn) btn.classList.toggle('hidden', !dkglVisible());
    var dkEl = D.getElementById('dkglSection');
    if(dkEl && !dkglVisible()) dkEl.classList.add('hidden');
  }
  setInterval(applyDkglVisibility, 1500);
  D.addEventListener('DOMContentLoaded', function(){ setTimeout(applyDkglVisibility, 700); });
  setTimeout(applyDkglVisibility, 1500);

  console.log('[BƯỚC 5 + VÁ #5] Đã nạp tab "Đăng Ký Học Giáo Lý" — nguồn: pastoral_registrations (type IN giao_ly,du_tong; status=approved), giáo lý nhóm theo class_level, dự tòng gộp 1 cụm riêng.');
})();
