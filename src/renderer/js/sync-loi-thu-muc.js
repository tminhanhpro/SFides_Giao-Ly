/* SFides — sync-loi-thu-muc.js (8.9.7.4b): nhận ra LOẠI lỗi của thư mục chung từ câu chữ lỗi và đưa ra lời giải thích + cách xử lý dễ hiểu (Drive ngắt, hết chỗ, không có quyền…).
 * Lỗi từ tiến trình chính (main/syncdir.js, 8.9.7.4a) đi qua IPC chỉ còn câu chữ, và có thể bị bọc "Error invoking remote method '…': Error: " hoặc có tên tệp đứng trước
 * ("sfides-x.sfides: <lỗi>") nên nhận theo câu mở đầu cố định ở BẤT KỲ chỗ nào trong chuỗi. Không nhận ra → kind 'other' (giữ nguyên câu gốc).
 * classify(lỗi) → { kind, known, title, hints:[…], reassure, path, raw } — title/hints/reassure là tiếng Việt (giao diện dịch qua SfidesI18n). Không đụng tới dữ liệu. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesSyncDirError = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  /* PHẢI giống main/syncdir.js MSG (có test đối chiếu) */
  var PREFIX = {
    gone: 'Thư mục chung không còn tồn tại: ',
    offline: 'Không truy cập được thư mục chung — ổ đĩa hoặc Google Drive / OneDrive / Dropbox có thể đang ngắt kết nối hoặc chưa sẵn sàng: ',
    denied: 'Không có quyền truy cập thư mục chung: ',
    readonly: 'Thư mục chung chỉ cho đọc, không ghi được: ',
    full: 'Ổ đĩa chứa thư mục chung đã hết chỗ trống: ',
    busy: 'Thư mục chung đang bận hoặc bị khóa, hãy thử lại sau ít phút: ',
    notdir: 'Đường dẫn thư mục chung không còn là một thư mục: ',
    nofile: 'Tệp không còn trong thư mục chung (Drive có thể đang đồng bộ): '
  };
  var NONE = 'Chưa chọn thư mục chung.';
  var SAFE = 'Dữ liệu trên máy này vẫn an toàn; khi thư mục dùng lại được, bấm Đồng bộ ngay hoặc chờ lịch tự đồng bộ.';
  var INFO = {
    none: { title:'Chưa chọn thư mục chung', hints:['Bấm "Chọn thư mục…" và chọn thư mục của Google Drive / OneDrive / Dropbox (cùng thư mục trên mọi máy).'] },
    gone: { title:'Thư mục chung không còn tồn tại',
      hints:['Thư mục có thể đã bị xóa, đổi tên hoặc di chuyển.', 'Nếu dùng Google Drive / OneDrive / Dropbox: mở ứng dụng đó trên máy này, chờ nó báo đã sẵn sàng rồi bấm "Kiểm tra lại".', 'Nếu thư mục đã đổi chỗ: bấm "Chọn thư mục…" và chọn lại đúng thư mục chung.'], reassure:SAFE },
    offline: { title:'Không truy cập được thư mục chung — Drive có thể đang ngắt',
      hints:['Kiểm tra máy có mạng và ứng dụng Google Drive / OneDrive / Dropbox đang chạy, đã đăng nhập.', 'Nếu thư mục nằm trên ổ đĩa ngoài hoặc USB: cắm lại thiết bị.', 'Chờ ít phút rồi bấm "Kiểm tra lại".'], reassure:SAFE },
    denied: { title:'Không có quyền truy cập thư mục chung',
      hints:['Tài khoản đang dùng trên máy này không có quyền mở thư mục.', 'Nhờ người quản lý máy cấp quyền đọc và ghi cho thư mục, hoặc chọn một thư mục khác bằng "Chọn thư mục…".'], reassure:SAFE },
    readonly: { title:'Thư mục chung chỉ cho đọc, không ghi được',
      hints:['Máy này vẫn nhận được gói của máy khác, nhưng gói của máy này chưa ghi được lên thư mục.', 'Nếu thư mục được chia sẻ từ người khác: xin quyền chỉnh sửa (không chỉ quyền xem). Nếu thư mục bị đặt "Chỉ đọc": bỏ thuộc tính đó.'], reassure:SAFE },
    full: { title:'Ổ đĩa đã hết chỗ trống',
      hints:['Giải phóng dung lượng ổ đĩa (xóa tệp không cần) hoặc, nếu tài khoản Drive đầy, dọn bớt hoặc mua thêm dung lượng.', 'Xong bấm "Kiểm tra lại" rồi "Đồng bộ ngay".'], reassure:SAFE },
    busy: { title:'Thư mục chung đang bận',
      hints:['Một phần mềm khác (thường là chính Drive) đang dùng thư mục.', 'Chờ ít phút rồi bấm "Đồng bộ ngay" lại.'], reassure:SAFE },
    notdir: { title:'Đường dẫn đã chọn không còn là thư mục',
      hints:['Bấm "Chọn thư mục…" và chọn lại thư mục chung.'], reassure:SAFE },
    nofile: { title:'Một gói trong thư mục vừa biến mất',
      hints:['Thường do Drive đang đồng bộ lại. Chờ ít phút rồi bấm "Đồng bộ ngay" lại.'] },
    other: { title:'Không đồng bộ được', hints:['Bấm "Kiểm tra lại"; nếu vẫn lỗi, mở mục "Kiểm tra máy" ở thanh bên, làm bài "Thư mục chung" rồi gửi kết quả cho người hỗ trợ.'] }
  };
  /* lỗi hệ điều hành chưa được main bọc (phòng khi còn lọt qua) */
  var OSCODE = [
    [/\b(ENOENT)\b/, 'gone'], [/\b(ENOTDIR)\b/, 'notdir'], [/\b(EACCES|EPERM)\b/, 'denied'], [/\bEROFS\b/, 'readonly'], [/\b(ENOSPC|EDQUOT)\b/, 'full'],
    [/\b(EBUSY|EMFILE|ENFILE|ETXTBSY|EAGAIN)\b/, 'busy'], [/\b(EIO|ENXIO|ENODEV|ENOTCONN|ETIMEDOUT|ENETDOWN|ENETUNREACH|EHOSTUNREACH|ECONNRESET|ESTALE|UNKNOWN)\b/, 'offline']
  ];
  var IPC = /^Error invoking remote method '[^']*': (Error: )?/;

  function raw(e){ return String(e && e.message != null ? e.message : e == null ? '' : e).replace(IPC, ''); }
  function classify(err){
    var s = raw(err), kind = null, path = '', k;
    if(s.indexOf(NONE) >= 0) kind = 'none';
    else for(k in PREFIX){
      var i = s.indexOf(PREFIX[k]);
      if(i >= 0){ kind = k; path = s.slice(i + PREFIX[k].length).split('; ')[0]; break; }
    }
    var known = !!kind;
    if(!kind) for(var j=0;j<OSCODE.length;j++){ if(OSCODE[j][0].test(s)){ kind = OSCODE[j][1]; break; } }
    if(!kind) kind = 'other';
    var inf = INFO[kind];
    return { kind:kind, known:known || kind!=='other', title:inf.title, hints:inf.hints.slice(), reassure:inf.reassure || '', path:path, raw:s };
  }
  /* Thư mục không dùng được để ĐỒNG BỘ (không phải lỗi gói / lỗi tên tệp): dùng để báo cho người dùng và để lịch ghi nhớ lý do */
  function isFolderProblem(kindOrErr){
    var k = typeof kindOrErr === 'string' && INFO[kindOrErr] ? kindOrErr : classify(kindOrErr).kind;
    return k !== 'other' && k !== 'ok';
  }
  /* một dòng ngắn cho thông báo nổi / dòng trạng thái: tiêu đề + gợi ý đầu tiên */
  function brief(err){ var c = classify(err); return c.kind === 'other' ? c.raw : c.title + '. ' + c.hints[0]; }

  return { classify:classify, isFolderProblem:isFolderProblem, brief:brief, raw:raw, PREFIX:PREFIX, NONE:NONE, INFO:INFO, KINDS:Object.keys(INFO) };
});
