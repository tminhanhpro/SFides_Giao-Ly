/* SFides — accounts.js : quản lý tài khoản local (3.3). Mọi hàm kiểm quyền theo người đang đăng nhập (db.getUser()). */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory(require('./auth.js'));
  else root.SfidesAccounts = factory(root.SfidesAuth);
})(typeof self!=='undefined'?self:this, function(Auth){
  'use strict';
  var ROLES = { admin:'Quản trị', truong_ban_giao_ly:'Trưởng Ban Giáo Lý', pho_ban_giao_ly:'Phó Ban Giáo Lý', giao_ly_vien:'Giáo Lý Viên', huynh_truong:'Huynh Trưởng', bhg:'BHG (chỉ xem)' };
  /* Trưởng ban tạo được những vai trò làm việc ở lớp / hoạt động; Phó ban, BHG chỉ Quản trị tạo (8.9.9.3a) */
  var BY_TRUONG_BAN = ['giao_ly_vien','huynh_truong'];
  var MIN_PASS = 6;

  function roleOf(p){ return (Array.isArray(p.roles)&&p.roles[0]) || p.role || ''; }
  function isActive(p){ return p.is_active!==false && p.status!=='locked'; }
  function actor(db){ var u = db.getUser(); if(!u) throw new Error('Chưa đăng nhập.'); return u; }
  function actorRole(db){ return roleOf(actor(db)); }
  function find(db, id){ var p = db.table('profiles').filter(function(r){ return String(r.id)===String(id); })[0]; if(!p) throw new Error('Không tìm thấy tài khoản.'); return p; }
  function activeAdmins(db){ return db.table('profiles').filter(function(p){ return roleOf(p)==='admin' && isActive(p); }); }

  /* Vai trò mà người đang đăng nhập được phép tạo/sửa: Quản trị → tất cả; Trưởng ban → Giáo Lý Viên, Huynh Trưởng */
  function manageableRoles(db){
    var r = actorRole(db);
    return r==='admin' ? Object.keys(ROLES) : r==='truong_ban_giao_ly' ? BY_TRUONG_BAN.slice() : [];
  }
  function canManage(db, target){
    var ok = manageableRoles(db);
    return ok.indexOf(roleOf(target))>=0;
  }
  function must(c,m){ if(!c) throw new Error(m); }
  function checkPassword(pw){ must(String(pw||'').length>=MIN_PASS, 'Mật khẩu tối thiểu '+MIN_PASS+' ký tự.'); }
  function checkUsername(db, un, exceptId){
    un = String(un||'').trim().toLowerCase();
    must(/^[a-z0-9._-]{3,30}$/.test(un), 'Tên đăng nhập 3–30 ký tự: chữ không dấu, số, dấu . _ -');
    must(!db.table('profiles').some(function(r){ return String(r.id)!==String(exceptId) && String(r.username||'').toLowerCase()===un; }), 'Tên đăng nhập này đã có người dùng.');
    return un;
  }

  function list(db){
    must(manageableRoles(db).length, 'Bạn không có quyền xem danh sách tài khoản.');
    return db.table('profiles').filter(function(p){ return !!ROLES[roleOf(p)]; }).map(function(p){
      return { id:p.id, username:p.username, full_name:p.full_name, phone:p.phone, role:roleOf(p), active:isActive(p),
        must_change_password:!!p.must_change_password, editable:canManage(db,p) };
    });
  }

  async function create(db, f){
    must(manageableRoles(db).indexOf(f.role)>=0, 'Bạn không có quyền tạo tài khoản vai trò này.');
    must(String(f.full_name||'').trim(), 'Nhập họ tên.');
    var un = checkUsername(db, f.username); checkPassword(f.password);
    var pw = await Auth.hashPassword(f.password), now = db.nowISO();
    var p = { id:db.uuid(), username:un, full_name:String(f.full_name).trim(), phone:String(f.phone||'').trim()||null,
      role:f.role, roles:[f.role], status:'active', is_active:true, must_change_password:true,
      password_hash:pw.password_hash, password_salt:pw.password_salt, created_at:now, updated_at:now };
    db.table('profiles').push(p); db.persist(); return p.id;
  }

  function update(db, id, f){
    var p = find(db, id); must(canManage(db,p) || String(actor(db).id)===String(id), 'Bạn không có quyền sửa tài khoản này.');
    var self = String(actor(db).id)===String(id);
    if(f.full_name!==undefined){ must(String(f.full_name).trim(), 'Nhập họ tên.'); p.full_name = String(f.full_name).trim(); }
    if(f.phone!==undefined) p.phone = String(f.phone||'').trim()||null;
    if(f.username!==undefined && !self) p.username = checkUsername(db, f.username, id);
    if(f.role!==undefined && f.role!==roleOf(p)){
      must(!self, 'Không tự đổi vai trò của chính mình.');
      must(manageableRoles(db).indexOf(f.role)>=0, 'Bạn không có quyền gán vai trò này.');
      must(!(roleOf(p)==='admin' && activeAdmins(db).length<=1), 'Phải còn ít nhất một quản trị viên.');
      p.role = f.role; p.roles = [f.role];
    }
    p.updated_at = db.nowISO(); db.persist(); return true;
  }

  function setActive(db, id, active){
    var p = find(db, id); must(canManage(db,p), 'Bạn không có quyền khóa/mở tài khoản này.');
    if(!active){
      must(String(actor(db).id)!==String(id), 'Không thể tự khóa tài khoản của mình.');
      must(!(roleOf(p)==='admin' && isActive(p) && activeAdmins(db).length<=1), 'Phải còn ít nhất một quản trị viên đang hoạt động.');
    }
    p.is_active = !!active; p.status = active?'active':'locked'; p.updated_at = db.nowISO(); db.persist(); return true;
  }

  /* Quản trị/Trưởng ban đặt lại mật khẩu người khác: buộc họ đổi ở lần đăng nhập sau */
  async function resetPassword(db, id, newPass){
    var p = find(db, id); must(canManage(db,p), 'Bạn không có quyền đặt lại mật khẩu tài khoản này.');
    checkPassword(newPass);
    var pw = await Auth.hashPassword(newPass);
    p.password_hash = pw.password_hash; p.password_salt = pw.password_salt;
    p.must_change_password = String(actor(db).id)!==String(id); p.updated_at = db.nowISO(); db.persist(); return true;
  }

  /* Tự đổi mật khẩu của mình (phải đúng mật khẩu hiện tại) */
  async function changeOwnPassword(db, oldPass, newPass){
    var p = find(db, actor(db).id);
    must(await Auth.verifyPassword(oldPass, p), 'Mật khẩu hiện tại không đúng.');
    checkPassword(newPass); must(newPass!==oldPass, 'Mật khẩu mới phải khác mật khẩu cũ.');
    var pw = await Auth.hashPassword(newPass);
    p.password_hash = pw.password_hash; p.password_salt = pw.password_salt; p.must_change_password = false;
    p.updated_at = db.nowISO(); db.persist(); return true;
  }

  return { ROLES:ROLES, MIN_PASS:MIN_PASS, list:list, create:create, update:update, setActive:setActive,
    resetPassword:resetPassword, changeOwnPassword:changeOwnPassword, manageableRoles:manageableRoles, roleOf:roleOf };
});
