/* SFides — setup.js : lần chạy đầu — tạo quản trị viên + thông tin giáo xứ (Giai đoạn 3.1). */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory(require('./auth.js'));
  else root.SfidesSetup = factory(root.SfidesAuth);
})(typeof self!=='undefined'?self:this, function(Auth){
  'use strict';
  var MIN_PASS = 6;

  function isAdminProfile(p){
    var roles = (Array.isArray(p.roles)&&p.roles.length) ? p.roles : (p.role?[p.role]:[]);
    return roles.some(function(r){ r=String(r).toLowerCase(); return r==='admin'||r==='bhg_admin'; });
  }
  /* Cần cài đặt lần đầu khi chưa có quản trị viên nào có mật khẩu */
  function needsSetup(db){
    if(db.state.meta.setup_done) return false;
    return !db.table('profiles').some(function(p){ return isAdminProfile(p) && p.password_hash; });
  }

  /* Trả về { field: 'thông báo lỗi' } — rỗng nghĩa là hợp lệ */
  function validate(input, db){
    var e = {}, a = (input&&input.admin)||{}, p = (input&&input.parish)||{};
    if(!String(p.parish_name||'').trim()) e.parish_name = 'Nhập tên giáo xứ.';
    if(!String(a.full_name||'').trim()) e.full_name = 'Nhập họ tên quản trị viên.';
    var un = String(a.username||'').trim().toLowerCase();
    if(!un) e.username = 'Nhập tên đăng nhập.';
    else if(!/^[a-z0-9._-]{3,30}$/.test(un)) e.username = 'Tên đăng nhập 3–30 ký tự: chữ không dấu, số, dấu . _ -';
    else if(db && db.table('profiles').some(function(r){ return String(r.username||'').toLowerCase()===un && !(isAdminProfile(r)&&!r.password_hash); }))
      e.username = 'Tên đăng nhập này đã có người dùng.';
    if(String(a.password||'').length < MIN_PASS) e.password = 'Mật khẩu tối thiểu '+MIN_PASS+' ký tự.';
    else if(a.password !== a.password2) e.password2 = 'Mật khẩu nhập lại không khớp.';
    return e;
  }

  /* Ghi cấu hình giáo xứ (parish_configs id=1) + tạo/nâng cấp tài khoản quản trị. Trả về hồ sơ quản trị. */
  async function createFirstRun(db, input){
    var err = validate(input, db);
    if(Object.keys(err).length){ var x = new Error(Object.keys(err).map(function(k){ return err[k]; })[0]); x.fields = err; throw x; }
    var a = input.admin, p = input.parish, now = db.nowISO();
    var pw = await Auth.hashPassword(a.password);

    var cfgRows = db.table('parish_configs'), cfg = cfgRows.filter(function(r){ return String(r.id)==='1'; })[0];
    var vals = { parish_name:String(p.parish_name).trim(), diocese_name:String(p.diocese_name||'').trim(),
      address:String(p.address||'').trim(), phone:String(p.phone||'').trim(), email:String(p.email||'').trim(), updated_at:now };
    if(cfg) Object.assign(cfg, vals);
    else cfgRows.push(Object.assign({ id:1, custom_zones:[], created_at:now }, vals));

    /* Bản dùng thử cũ có tài khoản quản trị chưa mật khẩu: nâng cấp tại chỗ để giữ dữ liệu liên quan */
    var profiles = db.table('profiles');
    var prof = profiles.filter(function(r){ return isAdminProfile(r) && !r.password_hash; })[0];
    var fields = { username:String(a.username).trim().toLowerCase(), full_name:String(a.full_name).trim(),
      phone:String(a.phone||'').trim()||null, role:'admin', roles:['admin'], status:'active', is_active:true,
      must_change_password:false, password_hash:pw.password_hash, password_salt:pw.password_salt, updated_at:now };
    if(prof) Object.assign(prof, fields);
    else { prof = Object.assign({ id:db.uuid(), created_at:now }, fields); profiles.push(prof); }

    db.state.meta.setup_done = now;
    db.persist(true);
    return prof;
  }

  return { needsSetup:needsSetup, validate:validate, createFirstRun:createFirstRun, MIN_PASS:MIN_PASS };
});
