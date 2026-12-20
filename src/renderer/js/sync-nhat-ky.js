/* SFides — sync-nhat-ky.js (8.9.7.1): dữ liệu cho màn "Nhật ký đồng bộ" (chưa có giao diện — giao diện ở 8.9.7.2).
 * Đọc hai nguồn trong meta.sync của máy này:
 *   runs — mỗi lần nhận gói có thay đổi: lúc nào, từ máy nào / người nào, nguồn (auto · run-now · manual), số dòng thêm / sửa / xóa / xung đột / tệp, số dòng bị chặn.
 *   log  — từng quyết định tự động theo quy tắc 8.9.4 (bảng, dòng, quy tắc, bản được chọn).
 * Chỉ ĐỌC, không đổi dữ liệu. build(state, opts) → { runs, decisions, totals } đã sắp mới nhất trước.
 * opts: { limit (mặc định 100), who(userId) → tên hiển thị (nếu không có thì tra bảng profiles), since: ISO }. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesSyncLog = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var TABLE_NAME = {
    giao_ly_lop:'Lớp', giao_ly_hoc_vien:'Học viên', giao_ly_diem_danh:'Điểm danh', giao_ly_bang_diem:'Bảng điểm', giao_ly_bai_hoc:'Bài học',
    giao_ly_lich_hoc:'Lịch học', giao_ly_len_lop_log:'Nhật ký lên lớp', giao_ly_de_thi:'Đề thi', giao_ly_phan_cong:'Phân công', giao_ly_cau_hoi:'Ngân hàng câu hỏi',
    certificate_types:'Loại chứng nhận', profiles:'Tài khoản', parish_configs:'Cấu hình giáo xứ'
  };
  var SOURCE_TEXT = { auto:'Tự động', 'run-now':'Chạy thử ngay', manual:'Bấm tay' };
  var PICK_TEXT = { local:'Giữ bản của máy này', remote:'Lấy bản từ máy gửi' };

  function tableName(t){ return TABLE_NAME[t] || String(t||''); }
  function nameOf(state, userId, who){
    if(userId==null) return '';
    if(typeof who==='function'){ try{ var w = who(String(userId)); if(w) return String(w); }catch(_){ } }
    var ps = (state.tables && state.tables.profiles) || [];
    for(var i=0;i<ps.length;i++){ if(String(ps[i].id)===String(userId)) return String(ps[i].full_name || ps[i].username || ps[i].id); }
    return '';
  }
  function num(n){ return typeof n==='number' && isFinite(n) ? n : 0; }
  function desc(a, b){ return a.t < b.t ? 1 : a.t > b.t ? -1 : 0; }

  function build(state, opts){
    opts = opts || {};
    var m = (state && state.meta && state.meta.sync) || {}, limit = opts.limit > 0 ? opts.limit : 100, since = opts.since || '';
    var peers = m.peers || {};
    function sender(from, by){
      var id = by || (from && peers[from] && peers[from].userId) || null;
      return { userId:id, name:nameOf(state, id, opts.who) };
    }
    var runs = (m.runs || []).filter(function(r){ return r && r.t && r.t >= since; }).map(function(r){
      var s = sender(r.from, r.by), rows = num(r.add)+num(r.update)+num(r.del)+num(r.conflict)+num(r.files);
      return { t:r.t, from:r.from||null, userId:s.userId, who:s.name, source:r.source||'manual', sourceText:SOURCE_TEXT[r.source] || SOURCE_TEXT.manual,
        add:num(r.add), update:num(r.update), del:num(r.del), conflict:num(r.conflict), auto:num(r.auto), files:num(r.files), denied:num(r.denied), rows:rows };
    }).sort(desc).slice(0, limit);
    var decisions = (m.log || []).filter(function(l){ return l && l.t && l.t >= since; }).map(function(l){
      var s = sender(l.from, null);
      return { t:l.t, from:l.from||null, userId:s.userId, who:s.name, table:l.table, tableName:tableName(l.table), key:l.key, label:l.label||'',
        rule:l.rule, ruleText:(root_SYNC_RULES()[l.rule]) || '', pick:l.pick, pickText:PICK_TEXT[l.pick] || '', localAt:l.localAt||null, remoteAt:l.remoteAt||null };
    }).sort(desc).slice(0, limit);
    var totals = { runs:runs.length, decisions:decisions.length, rows:0, denied:0 };
    runs.forEach(function(r){ totals.rows += r.rows; totals.denied += r.denied; });
    return { runs:runs, decisions:decisions, totals:totals };
  }
  /* Câu chữ quy tắc lấy từ sync.js nếu có (một nguồn duy nhất), không có thì dùng bản dự phòng */
  var FALLBACK_RULES = { 'glv-lop':'Dòng của lớp: bản của giáo lý viên được phân công', 'admin-chung':'Dòng dùng chung: bản của quản trị', 'sua-moi-hon':'Xóa và sửa: giữ bản mới hơn' };
  function root_SYNC_RULES(){
    var g = typeof self!=='undefined' ? self : (typeof globalThis!=='undefined' ? globalThis : {});
    return (g.SfidesSync && g.SfidesSync.RULE_TEXT) || FALLBACK_RULES;
  }
  return { build:build, tableName:tableName, TABLE_NAME:TABLE_NAME, SOURCE_TEXT:SOURCE_TEXT, PICK_TEXT:PICK_TEXT };
});
