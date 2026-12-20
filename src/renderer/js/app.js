/* Lỗi khởi động hiện thành thông báo đỏ, không để trang trắng im lặng. */
(function(){
  function show(m){ try{
    var d = document.getElementById('sfFatal');
    if(!d){ d = document.createElement('div'); d.id = 'sfFatal'; d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#b91c1c;color:#fff;padding:10px 16px;font:14px sans-serif;white-space:pre-wrap'; document.body.appendChild(d); }
    d.textContent = 'SFides gặp lỗi: ' + m + '\nChụp màn hình này gửi người hỗ trợ.';
  }catch(_){} }
  window.addEventListener('error', function(e){ show(e.message || e.error); });
  window.addEventListener('unhandledrejection', function(e){ show((e.reason && e.reason.message) || e.reason); });
})();
/* SFides — app.js : khởi động. Electron lưu ra tệp; mở bằng trình duyệt thì dùng localStorage
 * và màn hình đăng nhập (3.2). */
(function(){
  'use strict';
  var KEY = 'sfides_db';
  var disk = window.sfDisk; /* có khi chạy bằng Electron (6.2): ghi ra tệp trên đĩa */
  var opts = { schema: window.SFIDES_SCHEMA, beforeSave: function(s){ var r = SfidesSync.stamp(s); try{ if(window.SfidesAutoSync) SfidesAutoSync.touch(); }catch(_){ } return r; }, backend: disk ? {
    load: function(){ return disk.load(); },
    save: function(s){ disk.save(s); }
  } : {
    load: function(){ return localStorage.getItem(KEY); },
    save: function(s){ localStorage.setItem(KEY, s); }
  } };
  var db = SfidesLocalDB.create(opts);
  /* 5.2g: giữ tệp trong IndexedDB để tải lại không mất (Electron sẽ lưu ra đĩa ở 6.1). */
  var mem = {}, urls = {};
  var MIME = { jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp', mp4:'video/mp4', pdf:'application/pdf' };
  var idb = disk ? Promise.resolve(null) : new Promise(function(ok){
    try{
      var q = indexedDB.open('sfides_files', 1);
      q.onupgradeneeded = function(){ q.result.createObjectStore('f'); };
      q.onsuccess = function(){
        var cur = q.result.transaction('f').objectStore('f').openCursor();
        cur.onsuccess = function(){ var c = cur.result; if(!c) return ok(q.result); mem[c.key] = c.value; c.continue(); };
        cur.onerror = function(){ ok(q.result); };
      };
      q.onerror = function(){ ok(null); };
    }catch(e){ ok(null); }
  });
  async function store(fn){
    var d = await idb; if(!d) return;
    await new Promise(function(ok, fail){ var t = d.transaction('f','readwrite'); fn(t.objectStore('f')); t.oncomplete = ok; t.onerror = t.onabort = function(){ fail(t.error); }; });
  }
  function drop(k){ if(urls[k]){ URL.revokeObjectURL(urls[k]); delete urls[k]; } }
  var adapter = disk ? {
    write: disk.write, read: disk.read, remove: disk.remove, exists: disk.exists,
    url: function(k){ return 'sfides-file://' + k.split('/').map(encodeURIComponent).join('/'); }
  } : {
    write: async function(k,b){ await store(function(s){ s.put(b,k); }); drop(k); mem[k]=b; },
    read: async function(k){ await idb; return mem[k]; },
    remove: async function(k){ await store(function(s){ s.delete(k); }); drop(k); delete mem[k]; },
    exists: async function(k){ await idb; return k in mem; },
    url: function(k){ if(!mem[k]) return ''; return urls[k] || (urls[k] = URL.createObjectURL(new Blob([mem[k]], { type: MIME[k.split('.').pop().toLowerCase()] || '' }))); }
  };
  opts.files = SfidesFiles.create(db, adapter);
  SfidesRpc.register(db);
  SfidesAuth.attach(db);
  db.setPolicy(SfidesPolicy.create(db));
  SfidesCore.init(db);
  /* 5.4: app tổng nạp sẵn loại chứng nhận bằng SQL; bản offline tự nạp khi bảng còn trống. */
  if(!db.table('certificate_types').length){
    [['rua_toi','Rửa Tội','GIẤY CHỨNG NHẬN BÍ TÍCH RỬA TỘI','Baptism Certificate','Đã lãnh nhận Bí Tích Rửa Tội','rua_toi',true],
     ['ruoc_le','Rước Lễ Lần Đầu','GIẤY CHỨNG NHẬN RƯỚC LỄ LẦN ĐẦU','First Holy Communion Certificate','Đã hoàn thành Lớp Giáo Lý và lãnh nhận Bí Tích Thánh Thể lần đầu','thanh_the',false],
     ['them_suc','Thêm Sức','GIẤY CHỨNG NHẬN BÍ TÍCH THÊM SỨC','Confirmation Certificate','Đã hoàn thành Lớp Giáo Lý chuẩn bị và được lãnh nhận Bí Tích Thêm Sức','them_suc',true]
    ].forEach(function(t,i){ db.table('certificate_types').push({ id:db.uuid(), code:t[0], display_name:t[1], print_title:t[2], subtitle_en:t[3], completion_text:t[4], sacrament_key:t[5], show_sponsor:t[6], show_second_person:false, is_default:true, active:true, sort_order:i+1, created_at:db.nowISO() }); });
    db.persist();
  }

  window.SFIDES = { db:db, ui:SfidesUiSettings.create(db), writeFile: function(k,b){ return adapter.write(k,b); }, backup: function(){ db.flush(); return disk && disk.backup ? disk.backup() : ''; }, readFile: function(k){ return disk ? disk.read(k) : idb.then(function(){ return mem[k]; }); } };
  /* 1.4: áp chế độ sáng/tối ngay từ đầu (cả màn cài đặt/đăng nhập); nút đổi nằm ở thanh người dùng. */
  window.SFIDES.theme = SfidesTheme.attach(window.SFIDES.ui, window);
  /* 4.1: ngôn ngữ giao diện, áp từ màn cài đặt/đăng nhập trở đi */
  window.SFIDES.i18n = SfidesI18n.attach(window.SFIDES.ui, window);
  window.addEventListener('beforeunload', function(){ db.flush(); });

  function start(profile){
    var user = SfidesAuth.publicUser(profile);
    db.setUser(user); SfidesCore.setUser(user);
    try{ SfidesLoginUI.mountBar(user, db); }catch(e){ console.error(e); }
    try{ SfidesShellApp.mount(user, db); }catch(e){ console.error(e); }
    if(typeof window.loadGiaoLyTabs === 'function') window.loadGiaoLyTabs();
    /* 8.9.6: lịch tự đồng bộ (chỉ khi chạy bằng Electron và đã chọn thư mục chung) */
    try{
      if(window.sfSyncDir && window.SfidesSyncSchedule && window.SfidesAutoSync && !window.SFIDES.sched){
        window.SFIDES.sched = SfidesSyncSchedule.create({ meta:function(){ return db.state.meta; }, persist:function(){ db.persist(); }, job:function(f){ return SfidesAutoSync.scheduled(f); }, isBusy:SfidesAutoSync.isBusy,
          kindOf:function(m){ var c = window.SfidesSyncDirError && SfidesSyncDirError.classify(m); return c && c.kind!=='other' ? c.kind : null; } });
        window.SFIDES.sched.start();
      }
    }catch(e){ console.error(e); }
    icon();
    if(profile.must_change_password) SfidesAccountsUI.changePassword(db, true);
    /* Quản trị đăng nhập mà dữ liệu chưa có khóa khôi phục (vd. dữ liệu cũ) → cấp ngay */
    if(SfidesAccounts.roleOf(user)==='admin' && !SfidesRecovery.has(db)){
      SfidesRecovery.generate(db).then(function(k){ return SfidesRecoveryUI.showKey(db, k); });
    }
  }

  /* Lần chạy đầu: cài đặt giáo xứ + quản trị viên; tạo xong vào thẳng; các lần sau qua màn hình đăng nhập. */
  (SfidesSetup.needsSetup(db) ? SfidesSetupUI.show(db).then(function(p){ if(p) SfidesLoginUI.remember(p); /* p rỗng: máy nhận dữ liệu từ máy quản trị (8.9.3b.2), tự đăng nhập bằng tài khoản có sẵn */ return SfidesLoginUI.show(db); }) : SfidesLoginUI.show(db)).then(start);
})();
