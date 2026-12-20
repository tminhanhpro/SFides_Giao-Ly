/* SFides — policy.js : phân quyền theo lớp ở TẦNG DỮ LIỆU (3.4), tương đương RLS của Supabase.
 * Quản trị/Trưởng ban/Phó ban: thấy và sửa tất cả. BHG (không phải bhg_admin): thấy tất cả, KHÔNG sửa (8.9.9.2, G3).
 * Người khác (GLV): chỉ dữ liệu của lớp được phân công.
 * Sự kiện (8.9.9.5a, G7): GLV / Huynh trưởng chỉ thấy và sửa hoạt động được giao (phụ trách, thủ quỹ, nhận việc, phụ trách em trong roster);
 * sổ thu chi chỉ thủ quỹ của hoạt động (người được giao chỉ ghi được dòng thu phí); y tế khẩn cấp chỉ Huynh trưởng được giao; BHG (chỉ xem) không thấy sự kiện.
 * Sổ hộ (8.9.9.5b, G5): GLV chỉ ĐỌC hộ cùng giáo khu / tổ với học viên lớp mình (cùng hộ của học viên đó), không ghi hộ; chỉ cập nhật cột sacraments của thành viên đang là học viên lớp mình (đồng bộ bí tích).
 * Chưa đăng nhập (db.getUser()==null: khởi tạo, test, nhập gói đồng bộ) → không giới hạn. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesPolicy = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var MANAGER = ['admin','bhg_admin','truong_ban_giao_ly','pho_ban_giao_ly'];
  var VIEWER = ['bhg']; // chỉ xem (G3): bhg_admin mới toàn quyền
  var BY_LOP = { giao_ly_hoc_vien:'lop_id', giao_ly_diem_danh:'lop_id', giao_ly_bang_diem:'lop_id',
    giao_ly_bai_hoc:'lop_id', giao_ly_lich_hoc:'lop_id', giao_ly_phan_cong:'lop_id' };

  /* Bảng sự kiện (8.9.9.5a). Trực tiếp: có cột su_kien_id. Gián tiếp: qua thành viên (tv), việc (task), khảo sát (ks). */
  var SK = 'giao_ly_su_kien', SKP = 'giao_ly_su_kien_';
  var SK_DIRECT = ['chuong_trinh','thanh_vien','task','thong_bao_log','thu_vien','khao_sat','bang_tin','khao_sat_tra_loi'].map(function(x){ return SKP+x; });
  var SK_VIA_TV = [SKP+'diem_danh_luot', SKP+'dong_y'];
  function isSkTable(t){
    return t===SK || SK_DIRECT.indexOf(t)>=0 || SK_VIA_TV.indexOf(t)>=0 ||
      t===SKP+'thu_chi' || t===SKP+'y_te' || t===SKP+'task_nguoi_nhan' || t===SKP+'khao_sat_cau_hoi';
  }

  function rolesOf(u){
    var out = []; if(u.role) out.push(u.role); if(Array.isArray(u.roles)) out = out.concat(u.roles);
    return out.map(function(r){ return String(r).toLowerCase(); });
  }
  function isManager(u){ return rolesOf(u).some(function(r){ return MANAGER.indexOf(r)>=0; }); }
  function isViewer(u){ return !isManager(u) && rolesOf(u).some(function(r){ return VIEWER.indexOf(r)>=0; }); }

  function create(db){
    function assigned(u){
      var set = {};
      db.table('giao_ly_phan_cong').forEach(function(p){
        if(String(p.user_id)===String(u.id) && p.active!==false) set[String(p.lop_id)] = true;
      });
      return set;
    }
    /* Hoạt động của người dùng u: mine (được giao, xem + sửa), treas (là thủ quỹ). Tính lười, mỗi lần scope() một lượt. */
    function eventAccess(u){
      var uid = String(u.id), mine = {}, treas = {}, tvSk = {}, taskSk = {}, ksSk = {};
      db.table(SK).forEach(function(r){
        if(String(r.nguoi_phu_trach_id)===uid) mine[String(r.id)] = true;
        if(String(r.thu_quy_id)===uid){ mine[String(r.id)] = true; treas[String(r.id)] = true; }
      });
      db.table(SKP+'task').forEach(function(t){ taskSk[String(t.id)] = String(t.su_kien_id); });
      db.table(SKP+'task_nguoi_nhan').forEach(function(n){ if(String(n.profile_id)===uid && taskSk[String(n.task_id)]) mine[taskSk[String(n.task_id)]] = true; });
      db.table(SKP+'thanh_vien').forEach(function(tv){
        tvSk[String(tv.id)] = String(tv.su_kien_id);
        if(String(tv.huynh_truong_phu_trach_id)===uid) mine[String(tv.su_kien_id)] = true;
      });
      db.table(SKP+'khao_sat').forEach(function(k){ ksSk[String(k.id)] = String(k.su_kien_id); });
      return { mine:function(id){ return id!=null && mine[String(id)]===true; }, treas:function(id){ return id!=null && treas[String(id)]===true; },
        ofTv:function(id){ return id==null ? null : (tvSk[String(id)]||null); }, ofTask:function(id){ return id==null ? null : (taskSk[String(id)]||null); },
        ofKs:function(id){ return id==null ? null : (ksSk[String(id)]||null); } };
    }
    /* Sổ hộ cho GLV (8.9.9.5b): hộ thấy được = hộ của học viên lớp mình, hoặc cùng giáo khu / tổ với một học viên lớp mình.
       Học viên không ghi tổ thì cả giáo khu; hộ không ghi tổ thì khớp theo giáo khu. Thành viên thấy được = thuộc hộ thấy được, hoặc chính là học viên lớp mình. */
    function houseAccess(has){
      var hhSet = {}, memSet = {}, pairs = {}, zoneAll = {}, zoneAny = {}, hhById = {}, hhVis = null;
      db.table('households').forEach(function(h){ hhById[String(h.id)] = h; });
      function unit(z, g){
        z = z ? String(z).trim() : ''; g = g ? String(g).trim() : ''; if(!z) return;
        zoneAny[z] = true; if(g) pairs[z+'|'+g] = true; else zoneAll[z] = true;
      }
      db.table('giao_ly_hoc_vien').forEach(function(r){
        if(!has(r.lop_id)) return;
        if(r.household_id) hhSet[String(r.household_id)] = true;
        if(r.member_id) memSet[String(r.member_id)] = true;
        var h = r.household_id ? hhById[String(r.household_id)] : null;
        unit(r.zone || r.giao_khu || (h && h.zone), r.group_unit || r.to || (h && h.group_unit));
        if(h) unit(h.zone, h.group_unit);
      });
      function hv(h){
        if(hhSet[String(h.id)]) return true;
        var z = h.zone ? String(h.zone).trim() : '', g = h.group_unit ? String(h.group_unit).trim() : '';
        if(!z) return false;
        return !!zoneAll[z] || (g ? !!pairs[z+'|'+g] : !!zoneAny[z]);
      }
      function vis(){
        if(hhVis) return hhVis; hhVis = {};
        Object.keys(hhById).forEach(function(id){ if(hv(hhById[id])) hhVis[id] = true; });
        return hhVis;
      }
      return { house:function(r){ return hv(r); },
        member:function(m){ return memSet[String(m.id)]===true || vis()[String(m.household_id)]===true; },
        ownMember:function(id){ return id!=null && memSet[String(id)]===true; } };
    }
    /* Bảng sự kiện, người không phải manager: sự kiện của dòng r (hoặc null) */
    function skOf(A, t, r){
      if(t===SK) return r.id;
      if(SK_DIRECT.indexOf(t)>=0 || t===SKP+'thu_chi') return r.su_kien_id;
      if(SK_VIA_TV.indexOf(t)>=0 || t===SKP+'y_te') return A.ofTv(r.thanh_vien_id);
      if(t===SKP+'task_nguoi_nhan') return A.ofTask(r.task_id);
      if(t===SKP+'khao_sat_cau_hoi') return A.ofKs(r.khao_sat_id);
      return null;
    }

    /* Trả null nếu không giới hạn; ngược lại { read(t)→fn|null, write(t,op)→fn|null } */
    function scope(){
      var u = db.getUser();
      if(!u || isManager(u)) return null;
      var mine = assigned(u);
      function has(id){ return id!=null && mine[String(id)]===true; }
      var viewer = isViewer(u), alsoStaff = rolesOf(u).some(function(r){ return r==='giao_ly_vien' || r==='huynh_truong'; });
      var isHT = rolesOf(u).indexOf('huynh_truong')>=0, A = null;
      function acc(){ return A || (A = eventAccess(u)); }
      var H = null; function hs(){ return H || (H = houseAccess(has)); }
      /* BHG thuần (chỉ xem): đọc mọi bảng lớp / sổ hộ, nhưng KHÔNG thấy sự kiện và y tế (8.9.9.5a) */
      if(viewer && !alsoStaff) return { read: function(t){ return isSkTable(t) ? function(){ return false; } : null; }, write: function(){ return false; } };
      return {
        read: function(t){
          if(isSkTable(t)){
            var a = acc();
            if(t===SKP+'y_te') return function(r){ return isHT && a.mine(skOf(a,t,r)); };
            if(t===SKP+'thu_chi') return function(r){ return a.treas(r.su_kien_id); };
            return function(r){ return a.mine(skOf(a,t,r)); };
          }
          if(viewer) return null; // BHG kiêm GLV/HT vẫn xem tất cả, chỉ GHI theo lớp được giao
          if(t==='households') return function(r){ return hs().house(r); };
          if(t==='household_members') return function(r){ return hs().member(r); };
          if(t==='giao_ly_lop') return function(r){ return has(r.id); };
          if(t==='giao_ly_len_lop_log') return function(r){ return has(r.lop_cu_id) || has(r.lop_moi_id); };
          if(t==='giao_ly_de_thi') return function(r){ return r.lop_id==null || has(r.lop_id); };
          if(BY_LOP[t]) return function(r){ return has(r[BY_LOP[t]]); };
          return null;
        },
        /* op: insert | update | delete — old: bản ghi hiện có (nếu có), nw: bản ghi mới (insert/update) */
        write: function(t, op, old, nw){
          if(isSkTable(t)){
            var a = acc(), so = old ? skOf(a,t,old) : null, sn = nw ? skOf(a,t,nw) : null;
            if(t===SK && op==='insert') return false; // chỉ Ban Giáo Lý tạo hoạt động
            if(t===SKP+'y_te') return isHT && (!old || a.mine(so)) && (!nw || a.mine(sn));
            if(t===SKP+'thu_chi'){
              if(op==='insert') return a.treas(sn) || (a.mine(sn) && nw.loai==='thu' && nw.thanh_vien_id!=null); // người được giao chỉ ghi dòng thu phí của em
              return a.treas(so);
            }
            if(old && !a.mine(so)) return false;
            if(nw && !a.mine(sn)) return false;
            return true;
          }
          if(t==='households') return false; // GLV không ghi Sổ hộ (8.9.9.5b)
          if(t==='household_members'){ // chỉ cập nhật cột sacraments của thành viên đang là học viên lớp mình (đồng bộ bí tích)
            if(op!=='update' || !old || !nw || !hs().ownMember(old.id)) return false;
            return Object.keys(nw).every(function(k){ return k==='sacraments' || k==='updated_at' || String(nw[k]==null?'':nw[k])===String(old[k]==null?'':old[k]); });
          }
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
  return { create:create, isManager:isManager, isViewer:isViewer, isSkTable:isSkTable };
});
