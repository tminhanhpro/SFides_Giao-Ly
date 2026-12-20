/* SFides — rpc.js : các hàm "server" (RPC) giả lập chạy offline cho mã Giáo Lý gốc.
 * Gắn vào lớp dữ liệu: SfidesRpc.register(db)  (db = kết quả của SfidesLocalDB.create)
 */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesRpc = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var MANAGER_ROLES = ['admin','bhg_admin','truong_ban_giao_ly','pho_ban_giao_ly']; // 'bhg' chỉ xem, không còn là manager (8.9.9.2)
  var STAFF_ROLES = MANAGER_ROLES.concat(['giao_ly_vien','huynh_truong']);

  function rolesOf(u){
    if(!u) return [];
    var out = [];
    if(u.role) out.push(String(u.role));
    if(Array.isArray(u.roles)) out = out.concat(u.roles.map(String));
    return out.map(function(x){ return x.toLowerCase(); });
  }
  function isManager(u){ return rolesOf(u).some(function(r){ return MANAGER_ROLES.indexOf(r)>=0; }); }
  function isAdmin(u){ return rolesOf(u).some(function(r){ return r==='admin'||r==='bhg_admin'; }); }

  /* HMAC-SHA256 qua Web Crypto (trình duyệt/Electron/Node 20+) */
  function hex(buf){ return Array.prototype.map.call(new Uint8Array(buf),function(b){ return ('0'+b.toString(16)).slice(-2); }).join(''); }
  async function hmac(secret, msg){
    var enc = new TextEncoder();
    var key = await crypto.subtle.importKey('raw', enc.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
    var sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
    return hex(sig).slice(0,12);
  }
  function secretOf(db){
    var m = db.state.meta;
    if(!m.checkin_secret){ m.checkin_secret = db.uuid()+db.uuid(); db.persist(); }
    return m.checkin_secret;
  }
  async function signCode(db, prefix, id){
    return prefix+'.'+id+'.'+await hmac(secretOf(db), prefix+'.'+id);
  }
  async function verifyCode(db, prefix, code){
    var m = String(code||'').trim().match(/^([A-Z0-9]+)\.([0-9a-fA-F-]{36})\.([0-9a-f]{12})$/);
    if(!m || m[1]!==prefix) return null;
    var good = await hmac(secretOf(db), prefix+'.'+m[2]);
    return good===m[3] ? m[2] : null;
  }

  function me(db){ return db.getUser(); }
  function must(cond,msg){ if(!cond) throw new Error(msg); }

  function isTreasurer(db, skId){
    var u = me(db); if(!u) return false;
    if(isManager(u)) return true;
    var sk = db.table('giao_ly_su_kien').filter(function(r){ return String(r.id)===String(skId); })[0];
    return !!(sk && String(sk.thu_quy_id)===String(u.id));
  }
  function isAssigned(db, skId){
    var u = me(db); if(!u) return false;
    if(isManager(u)) return true;
    var uid = String(u.id);
    var sk = db.table('giao_ly_su_kien').filter(function(r){ return String(r.id)===String(skId); })[0];
    if(sk && String(sk.nguoi_phu_trach_id)===uid) return true;
    var tasks = db.table('giao_ly_su_kien_task').filter(function(t){ return String(t.su_kien_id)===String(skId); }).map(function(t){ return t.id; });
    if(db.table('giao_ly_su_kien_task_nguoi_nhan').some(function(n){ return String(n.profile_id)===uid && tasks.indexOf(n.task_id)>=0; })) return true;
    return db.table('giao_ly_su_kien_thanh_vien').some(function(tv){ return String(tv.su_kien_id)===String(skId) && String(tv.huynh_truong_phu_trach_id)===uid; });
  }

  /* Thực thi 1 hành động chờ duyệt (dùng khi quản trị phê duyệt hoặc tự duyệt) */
  function applyPending(db, p){
    var rows = db.table(p.target_table);
    var payload = p.payload || {};
    if(p.action_type==='insert'){
      var row = Object.assign({ id:db.uuid(), created_at:db.nowISO(), updated_at:db.nowISO() }, payload);
      rows.push(row); db.emit(p.target_table,'INSERT',row,null); return row;
    }
    var col = p.filter_column || 'id';
    var val = p.filter_column ? p.filter_value : p.target_id;
    var hit = rows.filter(function(r){ return String(r[col])===String(val); });
    must(hit.length, 'Không tìm thấy bản ghi để áp dụng.');
    if(p.action_type==='update'){
      hit.forEach(function(r){ var old=JSON.parse(JSON.stringify(r)); Object.assign(r,payload); r.updated_at=db.nowISO(); db.emit(p.target_table,'UPDATE',r,old); });
    } else if(p.action_type==='delete'){
      hit.forEach(function(r){ var i=rows.indexOf(r); if(i>=0) rows.splice(i,1); db.emit(p.target_table,'DELETE',null,r); });
    } else throw new Error('Loại hành động không hỗ trợ: '+p.action_type);
    return hit;
  }

  function register(db){
    var R = db.registerRpc;

    R('list_personnel', function(){
      return db.table('profiles').filter(function(p){ return p.is_active!==false && p.status!=='locked'; }).map(function(p){
        var roles = (Array.isArray(p.roles)&&p.roles.length) ? p.roles : (p.role?[p.role]:[]);
        return { id:p.id, username:p.username, full_name:p.full_name, phone:p.phone, role:p.role, roles:roles, status:p.status };
      });
    });

    R('is_sk_assigned', function(a){ return isAssigned(db, a.p_su_kien_id); });

    R('gl_sign_checkin_code', function(a){ return signCode(db,'GL1',a.p_hoc_vien_id); });
    R('gl_verify_checkin_code', function(a){ return verifyCode(db,'GL1',a.p_code); });
    R('sk_sign_checkin_code', function(a){ return signCode(db,'SK1',a.p_thanh_vien_id); });
    R('sk_verify_checkin_code', function(a){ return verifyCode(db,'SK1',a.p_code); });

    R('sk_add_phi_da_nop', function(a){
      var amt = Number(a.p_amount);
      must(isFinite(amt) && amt>0, 'Số tiền không hợp lệ.');
      var tv = db.table('giao_ly_su_kien_thanh_vien').filter(function(r){ return String(r.id)===String(a.p_thanh_vien_id); })[0];
      must(tv, 'Không tìm thấy thành viên trong hoạt động.');
      must(isAssigned(db, tv.su_kien_id), 'Bạn không có quyền ghi nhận thu phí cho hoạt động này.');
      var old = JSON.parse(JSON.stringify(tv));
      tv.phi_da_nop = (Number(tv.phi_da_nop)||0) + amt; tv.updated_at = db.nowISO();
      db.emit('giao_ly_su_kien_thanh_vien','UPDATE',tv,old);
      return tv.phi_da_nop;
    });

    R('delete_sukien_budget_entry', function(a){
      var rows = db.table('giao_ly_su_kien_thu_chi');
      var row = rows.filter(function(r){ return String(r.id)===String(a.p_id); })[0];
      must(row, 'Không tìm thấy dòng sổ thu chi.');
      must(isAdmin(me(db)) || isTreasurer(db,row.su_kien_id), 'Bạn không có quyền xoá dòng sổ thu chi này.');
      rows.splice(rows.indexOf(row),1); db.emit('giao_ly_su_kien_thu_chi','DELETE',null,row);
      if(row.thanh_vien_id && row.loai==='thu'){
        var tv = db.table('giao_ly_su_kien_thanh_vien').filter(function(r){ return String(r.id)===String(row.thanh_vien_id); })[0];
        if(tv){ var old=JSON.parse(JSON.stringify(tv)); tv.phi_da_nop = Math.max(0,(Number(tv.phi_da_nop)||0)-(Number(row.so_tien)||0)); tv.updated_at=db.nowISO(); db.emit('giao_ly_su_kien_thanh_vien','UPDATE',tv,old); }
      }
      return null;
    });

    /* Hàng chờ duyệt: quản trị/BGL gửi thì áp dụng ngay; người khác thì chờ duyệt */
    R('submit_pending_action', function(a){
      var u = me(db); must(u, 'Chưa đăng nhập.');
      var rec = { id:db.uuid(), created_at:db.nowISO(), actor_id:u.id, actor_role:u.role||null,
        action_type:a.p_action_type, target_table:a.p_target_table, target_id:a.p_target_id||null,
        payload:a.p_payload||{}, filter_column:a.p_filter_column||null, filter_value:a.p_filter_value==null?null:String(a.p_filter_value),
        status:'pending', reviewed_by:null, reviewed_at:null, reject_reason:null };
      if(isAdmin(u)){
        applyPending(db, rec); rec.status='approved'; rec.reviewed_by=u.id; rec.reviewed_at=db.nowISO();
      }
      db.table('pending_actions').push(rec);
      return rec.id;
    });

    R('log_activity', function(a){
      var u = me(db);
      db.table('activity_logs').push({ id:db.uuid(), created_at:db.nowISO(), actor_id:u?u.id:null, actor_name:u?(u.full_name||u.username):null,
        action_type:a.p_action_type, target_table:a.p_target_table, target_id:a.p_target_id||null, summary:a.p_summary||'' });
      return null;
    });

    /* Thông báo phụ huynh: bản offline ghi vào "thong_bao_noi_bo" + nhật ký gửi */
    function skMembers(skId){ return db.table('giao_ly_su_kien_thanh_vien').filter(function(t){ return String(t.su_kien_id)===String(skId); }); }
    R('sk_notify_parents', function(a){
      var n = skMembers(a.p_su_kien_id).length, u = me(db);
      db.table('thong_bao_noi_bo').push({ id:db.uuid(), created_at:db.nowISO(), su_kien_id:a.p_su_kien_id, thanh_vien_id:null,
        tieu_de:a.p_title||'', noi_dung:a.p_body||'', loai:a.p_loai||'thu_cong', created_by:u?u.id:null, so_nguoi_nhan:n });
      db.table('giao_ly_su_kien_thong_bao_log').push({ id:db.uuid(), su_kien_id:a.p_su_kien_id, loai_thong_bao:a.p_loai||'thu_cong', gui_luc:db.nowISO(), kenh:'noi_bo', so_luong_nguoi_nhan:n });
      return n;
    });
    R('sk_notify_member_parents', function(a){
      var tv = db.table('giao_ly_su_kien_thanh_vien').filter(function(r){ return String(r.id)===String(a.p_thanh_vien_id); })[0];
      var u = me(db);
      db.table('thong_bao_noi_bo').push({ id:db.uuid(), created_at:db.nowISO(), su_kien_id:tv?tv.su_kien_id:null, thanh_vien_id:a.p_thanh_vien_id,
        tieu_de:a.p_title||'', noi_dung:a.p_body||'', loai:a.p_loai||'thu_cong', created_by:u?u.id:null, so_nguoi_nhan:1 });
      return 1;
    });
    R('check_sk_reminders', function(){ return 0; });

    /* Lên lớp: chuyển học viên đạt từ lớp cũ sang lớp mới, ghi nhật ký, xóa khỏi lớp cũ.
       Kiểm tra hết trước khi ghi nên không bao giờ kẹt nửa chừng (học viên vừa ở lớp cũ vừa ở lớp mới). */
    function normName(x){ return String(x||'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim(); }
    function hvName(r){ return r.full_name || r.ho_ten || ''; }
    R('gl_promote_students', async function(a){
      var u = me(db); must(u, 'Chưa đăng nhập.');
      must(isManager(u), 'Chỉ Ban Giáo Lý được lên lớp.');
      var lops = db.table('giao_ly_lop');
      var oldL = lops.filter(function(l){ return String(l.id)===String(a.p_lop_cu_id); })[0];
      var newL = lops.filter(function(l){ return String(l.id)===String(a.p_lop_moi_id); })[0];
      must(oldL, 'Không tìm thấy lớp cũ.'); must(newL, 'Không tìm thấy lớp đích.');
      must(String(oldL.id)!==String(newL.id), 'Lớp đích phải khác lớp hiện tại.');
      var list = Array.isArray(a.p_students) ? a.p_students : [];
      must(list.length, 'Chưa chọn học viên nào.');
      var hvs = db.table('giao_ly_hoc_vien');
      var inNew = hvs.filter(function(h){ return String(h.lop_id)===String(newL.id); });
      var plan = [], skipped = 0, seen = {};
      list.forEach(function(st){
        var src = hvs.filter(function(h){ return String(h.id)===String(st.id) && String(h.lop_id)===String(oldL.id); })[0];
        must(src, 'Học viên "'+(st.ho_ten||st.id)+'" không còn ở lớp cũ.');
        if(seen[src.id]) return; seen[src.id] = 1;
        var dup = inNew.some(function(h){
          if(src.member_id && h.member_id && String(h.member_id)===String(src.member_id)) return true;
          return normName(hvName(h))===normName(hvName(src)) && String(h.ngay_sinh||h.dob||'')===String(src.ngay_sinh||src.dob||'');
        });
        if(dup){ skipped++; return; }
        plan.push({ src:src, st:st });
      });
      var moved = 0;
      for(var i=0;i<plan.length;i++){
        var src = plan[i].src, st = plan[i].st;
        var row = JSON.parse(JSON.stringify(src));
        row.id = db.uuid(); row.lop_id = newL.id; row.ten_lop = newL.ten_lop || row.ten_lop || null;
        row.created_at = db.nowISO(); row.dtb_ca_nam = null; row.dat = null; row.ty_le_vang = null;
        hvs.push(row); db.emit('giao_ly_hoc_vien','INSERT',row,null);
        var log = { id:db.uuid(), hoc_vien_id:row.id, household_id:src.household_id||null, member_id:src.member_id||null,
          lop_cu_id:oldL.id, lop_moi_id:newL.id, dtb_ca_nam:st.dtb==null?null:st.dtb, ty_le_vang:st.absent==null?null:st.absent,
          dat:!!st.pass, created_by:u.id||null, created_at:db.nowISO() };
        db.table('giao_ly_len_lop_log').push(log); db.emit('giao_ly_len_lop_log','INSERT',log,null);
        var del = await db.client.from('giao_ly_hoc_vien').delete().eq('id', src.id);
        must(!del.error, del.error && del.error.message);
        moved++;
      }
      return { moved:moved, skipped:skipped };
    });
  }

  return { register:register, applyPending:applyPending, isManager:isManager, isAdmin:isAdmin, MANAGER_ROLES:MANAGER_ROLES, STAFF_ROLES:STAFF_ROLES };
});
