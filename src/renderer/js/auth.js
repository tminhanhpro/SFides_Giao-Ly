/* SFides — auth.js : mật khẩu băm (PBKDF2-SHA256) và đăng nhập offline. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesAuth = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var ITER = 150000;
  function hex(b){ return Array.prototype.map.call(new Uint8Array(b),function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); }
  function unhex(s){ return new Uint8Array((String(s).match(/../g)||[]).map(function(h){ return parseInt(h,16); })); }
  async function derive(password, saltHex){
    var key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(password)), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name:'PBKDF2', hash:'SHA-256', salt:unhex(saltHex), iterations:ITER }, key, 256));
  }
  async function hashPassword(password){
    var salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    return { password_salt:salt, password_hash:await derive(password, salt) };
  }
  async function verifyPassword(password, profile){
    if(!profile || !profile.password_hash || !profile.password_salt) return false;
    return (await derive(password, profile.password_salt)) === profile.password_hash;
  }
  /* Gắn signInWithPassword vào client của localdb (mã gốc dùng để xác nhận mật khẩu trước khi xoá) */
  function attach(db){
    db.client.auth.signInWithPassword = async function(c){
      var name = String((c && (c.email || c.username)) || '').trim().toLowerCase();
      var p = db.table('profiles').filter(function(r){
        return String(r.username||'').toLowerCase()===name || (r.email && String(r.email).toLowerCase()===name);
      })[0];
      var ok = p && p.is_active!==false && p.status!=='locked' && await verifyPassword(c.password, p);
      if(!ok) return { data:{ user:null, session:null }, error:{ message:'Invalid login credentials' } };
      var user = publicUser(p);
      db.setUser(user);
      return { data:{ user:user, session:{ user:user, access_token:'local' } }, error:null };
    };
  }
  /* Đăng nhập có kiểm soát: trả { ok, user } hoặc { ok:false, reason:'bad'|'locked'|'throttled', wait }.
   * Sai 5 lần liên tiếp → chờ 30 giây (đếm trong bộ nhớ, tắt app là hết). */
  var fails = {};
  var MAX_FAILS = 5, WAIT_MS = 30000;
  async function login(db, name, password, now){
    var key = String(name||'').trim().toLowerCase(), t = now==null ? Date.now() : now;
    var f = fails[key];
    if(f && f.until > t) return { ok:false, reason:'throttled', wait:Math.ceil((f.until-t)/1000) };
    var p = db.table('profiles').filter(function(r){
      return String(r.username||'').toLowerCase()===key || (r.email && String(r.email).toLowerCase()===key);
    })[0];
    if(p && (p.is_active===false || p.status==='locked') && await verifyPassword(password, p)) return { ok:false, reason:'locked' };
    var r = await db.client.auth.signInWithPassword({ email:key, password:password });
    if(r.error){
      f = fails[key] = f || { n:0, until:0 };
      if(++f.n >= MAX_FAILS){ f.n = 0; f.until = t + WAIT_MS; return { ok:false, reason:'throttled', wait:WAIT_MS/1000 }; }
      return { ok:false, reason:'bad' };
    }
    delete fails[key];
    return { ok:true, user:r.data.user };
  }
  function resetThrottle(){ fails = {}; }
  function publicUser(p){
    var roles = (Array.isArray(p.roles) && p.roles.length) ? p.roles.slice() : (p.role ? [p.role] : []);
    return { id:p.id, username:p.username, full_name:p.full_name, phone:p.phone, role:p.role||roles[0]||null, roles:roles, email:p.email||p.username };
  }
  return { hashPassword:hashPassword, verifyPassword:verifyPassword, attach:attach, publicUser:publicUser, login:login, resetThrottle:resetThrottle };
});
