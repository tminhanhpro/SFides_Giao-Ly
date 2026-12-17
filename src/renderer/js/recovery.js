/* SFides — recovery.js : khóa khôi phục khẩn cấp cho quản trị viên (3.5).
 * Khóa dạng SFID-XXXXX-XXXXX-XXXXX-XXXXX-XXXXX (125 bit), chỉ lưu bản băm trong dữ liệu.
 * Dùng khi mất mật khẩu quản trị: đặt lại mật khẩu 1 quản trị rồi tự đổi sang khóa mới. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory(require('./auth.js'));
  else root.SfidesRecovery = factory(root.SfidesAuth);
})(typeof self!=='undefined'?self:this, function(Auth){
  'use strict';
  var ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32 (không có I L O U)
  var MIN_PASS = 6, MAX_FAILS = 5, WAIT_MS = 60000;
  var fails = { n:0, until:0 };

  function newKey(){
    var b = crypto.getRandomValues(new Uint8Array(25)), s = '';
    for(var i=0;i<25;i++) s += ALPHA[b[i] & 31];
    return 'SFID-' + s.match(/.{5}/g).join('-');
  }
  /* Chuẩn hóa: hoa, bỏ ký tự phân cách, sửa nhầm O→0, I/L→1 */
  function normalize(k){
    return String(k||'').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/^SFID/,'').replace(/O/g,'0').replace(/[IL]/g,'1');
  }
  /* Lấy khóa ra từ nội dung file tải về (hoặc chuỗi dán vào) */
  function extractKey(text){
    var m = String(text||'').match(/SFID(?:[\s-]*[0-9A-Za-z]{5}){5}/i);
    return m ? m[0] : String(text||'').trim();
  }
  function valid(k){ return normalize(k).length===25; }

  function actor(db){ return db.getUser(); }
  function isAdminUser(u){ return !!u && ((u.roles||[]).indexOf('admin')>=0 || u.role==='admin'); }

  /* Tạo khóa mới, ghi bản băm; trả khóa dạng chữ (chỉ hiện đúng 1 lần) */
  async function generate(db){
    var key = newKey(), h = await Auth.hashPassword(normalize(key));
    db.state.meta.recovery = { hash:h.password_hash, salt:h.password_salt, created_at:db.nowISO() };
    db.persist(true);
    return key;
  }
  function has(db){ return !!(db.state.meta.recovery && db.state.meta.recovery.hash); }
  async function verify(db, key){
    var r = db.state.meta.recovery;
    if(!r || !valid(key)) return false;
    return Auth.verifyPassword(normalize(key), { password_hash:r.hash, password_salt:r.salt });
  }

  /* Tạo lại khóa (quản trị đang đăng nhập, phải nhập đúng mật khẩu hiện tại) — khóa cũ hết hiệu lực */
  async function regenerate(db, password){
    var u = actor(db); if(!isAdminUser(u)) throw new Error('Chỉ quản trị viên được tạo khóa khôi phục.');
    var p = db.table('profiles').filter(function(x){ return x.id===u.id; })[0];
    if(!(await Auth.verifyPassword(password, p))) throw new Error('Mật khẩu không đúng.');
    return generate(db);
  }

  /* Khôi phục: đặt mật khẩu mới cho 1 quản trị viên bằng khóa. Thành công → trả { profile, newKey } */
  async function recover(db, opts, now){
    var t = now==null ? Date.now() : now;
    if(fails.until > t) throw new Error('Nhập sai quá nhiều lần. Thử lại sau '+Math.ceil((fails.until-t)/1000)+' giây.');
    if(!has(db)) throw new Error('Dữ liệu này chưa có khóa khôi phục.');
    if(!(await verify(db, extractKey(opts.key)))){
      if(++fails.n >= MAX_FAILS){ fails.n = 0; fails.until = t + WAIT_MS; }
      throw new Error('Khóa khôi phục không đúng.');
    }
    var un = String(opts.username||'').trim().toLowerCase();
    var p = db.table('profiles').filter(function(x){ return String(x.username||'').toLowerCase()===un; })[0];
    if(!p || !isAdminUser({ role:p.role, roles:p.roles })) throw new Error('Không có tài khoản quản trị tên "'+un+'".');
    if(String(opts.password||'').length < MIN_PASS) throw new Error('Mật khẩu tối thiểu '+MIN_PASS+' ký tự.');
    var pw = await Auth.hashPassword(opts.password);
    p.password_hash = pw.password_hash; p.password_salt = pw.password_salt;
    p.must_change_password = false; p.is_active = true; p.status = 'active'; p.updated_at = db.nowISO();
    fails = { n:0, until:0 };
    var newKey = await generate(db);   // khóa dùng 1 lần: đổi ngay sang khóa mới
    db.table('activity_logs').push({ id:db.uuid(), created_at:db.nowISO(), actor_id:null, actor_name:'(khôi phục khẩn cấp)',
      action_type:'recovery', target_table:'profiles', target_id:p.id, summary:'Đặt lại mật khẩu quản trị "'+p.username+'" bằng khóa khôi phục' });
    db.persist(true);
    return { profile:p, newKey:newKey };
  }
  function resetThrottle(){ fails = { n:0, until:0 }; }

  /* Nội dung file tải về */
  function fileText(db, key){
    var cfg = db.table('parish_configs').filter(function(r){ return String(r.id)==='1'; })[0] || {};
    return 'SFides — KHÓA KHÔI PHỤC KHẨN CẤP\r\n'
      + 'Giáo xứ: '+(cfg.parish_name||'')+'\r\nTạo lúc: '+new Date().toLocaleString('vi-VN')+'\r\n\r\n'
      + 'Khóa:\r\n'+key+'\r\n\r\n'
      + 'Cách dùng: ở màn hình đăng nhập chọn "Mất mật khẩu quản trị?", chọn file này (hoặc dán khóa), nhập tên đăng nhập quản trị và mật khẩu mới.\r\n'
      + 'Giữ file ở nơi an toàn, KHÔNG gửi cho người khác. Ai có file này đặt lại được mật khẩu quản trị.\r\n'
      + 'Mỗi lần dùng, khóa cũ hết hiệu lực và app sẽ cấp khóa mới.\r\n';
  }
  return { generate:generate, has:has, verify:verify, regenerate:regenerate, recover:recover, normalize:normalize,
    extractKey:extractKey, valid:valid, fileText:fileText, resetThrottle:resetThrottle };
});
