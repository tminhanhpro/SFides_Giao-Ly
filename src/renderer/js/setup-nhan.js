/* SFides — setup-nhan.js (8.9.3b.1, 8.9.3b.3a, 8.9.3b.4a): máy MỚI nhận dữ liệu lần đầu ngay từ màn khởi tạo, không cần tài khoản quản trị tạm.
 * Dùng gói do máy quản trị xuất (gói riêng cho một giáo lý viên "…-cho-<id>.sfides", hoặc gói đầy đủ cho máy quản trị thứ hai).
 * Chỉ chạy khi máy còn cần cài đặt (chưa có quản trị nào có mật khẩu). Gói phải có ít nhất một tài khoản có mật khẩu, và không phải gói của máy GLV.
 * Sau khi nhập: đánh dấu đã cài đặt (meta.setup_done) để app chuyển thẳng sang màn đăng nhập. SfidesSetupNhan.importFirstRun(db, bytes, opts). */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory(require('./sync.js'), require('./setup.js'));
  else root.SfidesSetupNhan = factory(root.SfidesSync, root.SfidesSetup);
})(typeof self!=='undefined'?self:this, function(Sync, Setup){
  'use strict';

  function profileRows(pkg){
    return (pkg.rows||[]).filter(function(r){ return r && r.h!==null && r.row && typeof r.k==='string' && r.k.indexOf('profiles|')===0; }).map(function(r){ return r.row; });
  }
  /* Xem gói có dùng được để thiết lập máy mới không: { users:[tên đăng nhập], to, full } hoặc ném lỗi */
  function inspect(pkg){
    if(pkg.from) throw new Error('Đây là gói của máy giáo lý viên, không dùng để thiết lập máy mới. Hãy dùng gói do máy quản trị xuất.');
    var users = profileRows(pkg).filter(function(p){ return p.password_hash && p.is_active!==false; });
    if(!users.length) throw new Error('Gói này không có tài khoản nào để đăng nhập. Hãy dùng gói do máy quản trị xuất (gói riêng cho giáo lý viên hoặc gói đầy đủ).');
    return { users:users.map(function(p){ return p.username || p.full_name || ''; }), to:pkg.to||null, full:!pkg.to };
  }

  /* Trả về { out, users, to, full } — ném lỗi tiếng Việt nếu không nhập được. Không ghi gì khi lỗi. */
  async function importFirstRun(db, bytes, opts){
    opts = opts || {};
    if(!Setup.needsSetup(db)) throw new Error('Máy này đã được cài đặt, không dùng được cách nhận dữ liệu lần đầu.');
    var pkg = await Sync.unpack(bytes), info = inspect(pkg);
    var P = Sync.plan(db.state, pkg, { checkUnique:function(t, r){ return db.checkUnique(t, r, r.id); } });
    if(P.blocked.length || P.bad.length) throw new Error('Gói có dữ liệu không hợp lệ hoặc trùng khóa, không nhập được.');
    var out = await Sync.apply(db.state, P, {}, { writeFile:opts.writeFile, source:'first-run', backup:opts.backup });
    var m = Sync.meta(db.state);
    if(info.to) m.scopeUser = String(info.to); /* máy này do giáo lý viên dùng: không bao giờ ghi gói đầy đủ */
    db.state.meta.setup_done = db.nowISO();
    /* 8.9.3b.4a: giáo lý viên không có menu Đồng bộ nên không tự bật được lịch → máy GLV nhận từ thư mục được bật sẵn lịch (nếu chưa có) */
    if(info.to && opts.syncSchedule && !db.state.meta.syncSchedule) db.state.meta.syncSchedule = Object.assign({}, opts.syncSchedule, { enabled:true, enabledAt:db.nowISO() });
    db.persist(true);
    return { out:out, users:info.users, to:info.to, full:info.full };
  }

  /* ---------- 8.9.3b.3a: nhận từ THƯ MỤC CHUNG ----------
   * Máy GLV mới chưa biết mã người dùng của mình, chỉ biết tên đăng nhập quản trị đã cấp. Nên: đọc các gói riêng "…-cho-<id>.sfides" trong thư mục chung,
   * giữ gói có tài khoản (tên đăng nhập hoặc email) trùng, rồi nhập như importFirstRun. Tên tệp phải khớp mã người nhận trong gói (tệp bị đổi tên thì bỏ qua);
   * gói của máy GLV (có `from`), gói đầy đủ (không có `to`), tệp hỏng đều bị bỏ qua. Nhiều gói cho cùng một người (nhiều máy quản trị) → lấy gói mới nhất.
   * dir = { get(), list(), read(name) } (cùng dạng với window.sfSyncDir). */
  /* lịch mặc định của máy GLV (chỉ khi nhận từ thư mục chung): cứ 30 phút nhận gói mới và ghi gói của máy; cùng dạng với meta.syncSchedule (sync-lich.js) */
  var DEFAULT_SCHEDULE = { enabled:true, mode:'interval', every:30, times:['08:00'], days:[1,2,3,4,5] };
  var CHO = /-cho-([A-Za-z0-9_-]+)\.sfides$/;
  function norm(s){ return String(s==null ? '' : s).trim().toLowerCase(); }

  async function findInFolder(dir, username){
    var want = norm(username);
    if(!want) throw new Error('Hãy nhập tên đăng nhập của bạn (do quản trị cấp).');
    if(!dir || !(await dir.get())) throw new Error('Chưa chọn thư mục chung.');
    var cand = (await dir.list()).filter(function(x){ return CHO.test(x.name); });
    if(!cand.length) throw new Error('Thư mục chung chưa có gói dành cho giáo lý viên. Hãy nhờ máy quản trị bấm \"Đồng bộ ngay\" rồi thử lại.');
    var found = [], unreadable = 0;
    for(var i=0;i<cand.length;i++){
      var f = cand[i], pkg, bytes;
      try{ bytes = await dir.read(f.name); pkg = await Sync.unpack(bytes); }catch(e){ unreadable++; continue; }
      if(pkg.from || !pkg.to) continue;
      var id = String(pkg.to), m = CHO.exec(f.name);
      if(!m || m[1]!==id.replace(/[^A-Za-z0-9_-]/g,'').slice(0,60)) continue;
      var mine = profileRows(pkg).some(function(p){
        return String(p.id)===id && p.password_hash && p.is_active!==false && (norm(p.username)===want || (p.email && norm(p.email)===want));
      });
      if(mine) found.push({ name:f.name, bytes:bytes, mtime:f.mtime||0 });
    }
    if(!found.length){
      var who = String(username).trim();
      if(unreadable) throw new Error('Không tìm thấy gói dành cho "'+who+'" trong thư mục chung. Kiểm tra lại tên đăng nhập (đúng như quản trị đã cấp), hoặc nhờ máy quản trị bấm "Đồng bộ ngay" (có '+unreadable+' tệp không đọc được).');
      throw new Error('Không tìm thấy gói dành cho "'+who+'" trong thư mục chung. Kiểm tra lại tên đăng nhập (đúng như quản trị đã cấp), hoặc nhờ máy quản trị bấm "Đồng bộ ngay".');
    }
    found.sort(function(a, b){ return b.mtime - a.mtime; });
    return found[0];
  }

  /* Trả về { out, users, to, full, file } — ném lỗi tiếng Việt nếu không nhận được. Không ghi gì khi lỗi. */
  async function importFromFolder(db, dir, username, opts){
    if(!Setup.needsSetup(db)) throw new Error('Máy này đã được cài đặt, không dùng được cách nhận dữ liệu lần đầu.');
    var f = await findInFolder(dir, username);
    var r = await importFirstRun(db, f.bytes, Object.assign({ syncSchedule:DEFAULT_SCHEDULE }, opts));
    r.file = f.name;
    return r;
  }

  return { importFirstRun:importFirstRun, inspect:inspect, findInFolder:findInFolder, importFromFolder:importFromFolder, DEFAULT_SCHEDULE:DEFAULT_SCHEDULE };
});
