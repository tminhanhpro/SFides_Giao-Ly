/* [V39.35] Hàm dùng chung tải học viên theo lớp — CHỈ lọc theo lop_id.
   Danh sách học viên, Điểm danh và Bảng điểm đều gọi hàm này để không lệch dữ liệu. */
(function(){
  'use strict';
  function _sb(){ try{ return (typeof getSupabase==='function') ? getSupabase() : null; }catch(_){ return null; } }
  function _T(m,v){ try{ toast(m, v||'error'); }catch(_){ console.error(m); } }
  function _pick(o,keys){ for(var i=0;i<keys.length;i++){ var v=o&&o[keys[i]]; if(v!=null && v!=='') return v; } return ''; }
  function _name(o){ return _pick(o||{}, ['full_name','ho_ten','name']); }
  window.gxLoadStudents = async function(lopId){
    var id = (lopId && lopId.id) ? lopId.id : lopId;
    if(!id) return [];
    var s = _sb(); if(!s){ _T('Chưa cấu hình kết nối dữ liệu.','error'); return []; }
    var r = await s.from('giao_ly_hoc_vien').select('*').eq('lop_id', id).limit(1000);
    if(r.error){
      _T('Lỗi tải học viên (bảng giao_ly_hoc_vien): '+(r.error.message||''),'error');
      console.error('[QLGX] giao_ly_hoc_vien:', r.error);
      var e = new Error(r.error.message||'Lỗi tải học viên'); e.__sb = r.error; throw e;
    }
    return (r.data||[]).sort(function(a,b){ return String(_name(a)).localeCompare(String(_name(b)),'vi'); });
  };
  window.gxNotifyStudentsChanged = function(lopId){
    var id = (lopId && lopId.id) ? lopId.id : lopId;
    try{ document.dispatchEvent(new CustomEvent('gx:students-changed', { detail:{ lop_id: id ? String(id) : '' } })); }catch(_){ }
  };
})();
