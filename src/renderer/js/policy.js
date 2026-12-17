/* SFides — policy.js : phân quyền theo lớp ở TẦNG DỮ LIỆU (3.4), tương đương RLS của Supabase.
 * Quản trị/Trưởng ban: thấy và sửa tất cả. Người khác (GLV): chỉ dữ liệu của lớp được phân công.
 * Chưa đăng nhập (db.getUser()==null: khởi tạo, test, nhập gói đồng bộ) → không giới hạn. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesPolicy = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var MANAGER = ['admin','bhg_admin','bhg','truong_ban_giao_ly','pho_ban_giao_ly'];
  var BY_LOP = { giao_ly_hoc_vien:'lop_id', giao_ly_diem_danh:'lop_id', giao_ly_bang_diem:'lop_id',
    giao_ly_bai_hoc:'lop_id', giao_ly_lich_hoc:'lop_id', giao_ly_phan_cong:'lop_id' };

  function rolesOf(u){
    var out = []; if(u.role) out.push(u.role); if(Array.isArray(u.roles)) out = out.concat(u.roles);
    return out.map(function(r){ return String(r).toLowerCase(); });
  }
  function isManager(u){ return rolesOf(u).some(function(r){ return MANAGER.indexOf(r)>=0; }); }

  function create(db){
    function assigned(u){
      var set = {};
      db.table('giao_ly_phan_cong').forEach(function(p){
        if(String(p.user_id)===String(u.id) && p.active!==false) set[String(p.lop_id)] = true;
      });
      return set;
    }
    /* Trả null nếu không giới hạn; ngược lại { read(t)→fn|null, write(t,op)→fn|null } */
    function scope(){
      var u = db.getUser();
      if(!u || isManager(u)) return null;
      var mine = assigned(u);
      function has(id){ return id!=null && mine[String(id)]===true; }
      return {
        read: function(t){
          if(t==='giao_ly_lop') return function(r){ return has(r.id); };
          if(t==='giao_ly_len_lop_log') return function(r){ return has(r.lop_cu_id) || has(r.lop_moi_id); };
          if(t==='giao_ly_de_thi') return function(r){ return r.lop_id==null || has(r.lop_id); };
          if(BY_LOP[t]) return function(r){ return has(r[BY_LOP[t]]); };
          return null;
        },
        /* op: insert | update | delete — old: bản ghi hiện có (nếu có), nw: bản ghi mới (insert/update) */
        write: function(t, op, old, nw){
          if(t==='giao_ly_lop') return op==='update' && has(old.id);
          if(t==='giao_ly_phan_cong') return false;
          if(t==='giao_ly_len_lop_log') return op==='insert' && (has(nw.lop_cu_id) || has(nw.lop_moi_id));
          if(t==='giao_ly_de_thi' || BY_LOP[t]){
            var col = t==='giao_ly_de_thi' ? 'lop_id' : BY_LOP[t];
            if(old && !has(old[col])) return false;
            if(nw && !has(nw[col])) return false;
            return true;
          }
          return true;
        }
      };
    }
    return { scope:scope };
  }
  return { create:create, isManager:isManager };
});
