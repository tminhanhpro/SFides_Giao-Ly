/* Vá lỗi nằm trong mã gốc; extract.js gọi lại để tách lại không bị mất bản vá. */
const PATCHES={'js/giaoly/15-su-kien.js':[
  /* 5.2c: "+ Việc con" bị coi là sửa việc và mất liên kết với việc cha */
  ["var isEdit = !!task; task = task || {};","var isEdit = !!(task && task.id); task = task || {};\n    STATE.__pendingParentTask = task.task_cha_id || null;"]
]};
module.exports=(name,src)=>(PATCHES[name]||[]).reduce((s,[a,b])=>{
  if(s.includes(b)) return s; if(!s.includes(a)) throw new Error('Không áp được bản vá: '+name); return s.replace(a,()=>b); },src);
/* 5.2d: tên tệp Excel mất chữ có dấu (Trại Hè -> Tr-i-H-) */
PATCHES['js/giaoly/15-su-kien.js'].push(["(STATE.current.ten||'hoat-dong').replace(","(STATE.current.ten||'hoat-dong').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace("]);
/* 5.2e: tiêu đề kết quả khảo sát đếm số câu trả lời, không phải số người */
PATCHES['js/giaoly/15-su-kien.js'].push([" phản hồi)"," câu trả lời)"]);
/* 5.2f: bản offline không gửi được cho phụ huynh, chỉ ghi nhật ký (mặc định 2 đã duyệt) */
PATCHES['js/giaoly/15-su-kien.js'].push(["T('Đã gửi thông báo tới phụ huynh.','success');","T('Đã ghi vào nhật ký thông báo (app chưa gửi đến phụ huynh).','success');"],
 ["Gửi tới toàn bộ phụ huynh có con đã đăng ký hoạt động này.","Chỉ ghi vào nhật ký trong app; vui lòng tự chuyển nội dung đến phụ huynh."]);
/* 5.5 */
PATCHES["js/giaoly/15-su-kien.js"]=(PATCHES["js/giaoly/15-su-kien.js"]||[]).concat([["var over = loai==='chi' && soTien > (window.__skThreshold||2000000) && !isPlainAdmin();", "var over = false; /* 6: bỏ duyệt chi, một người tự quản lý thu chi */"], ["if(!isPlainAdmin()) html += '  <p class=\"text-[11px] text-muted-foreground\">⚠️ Khoản CHI vượt '+money(threshold)+' sẽ tự động gửi Admin duyệt trước khi vào sổ.</p>';", "/* không còn ngưỡng duyệt chi */"], [" — người đó sẽ ghi/sửa/xoá được Sổ Thu Chi của ĐÚNG hoạt động này trong hạn mức duyệt chi hiện hành; khoản chi VƯỢT ngưỡng vẫn phải gửi Admin duyệt qua Trung Tâm Phê Duyệt, giống Ban Tổ Chức.", " Ghi khoản chi trực tiếp vào sổ, không cần duyệt."]]);
PATCHES["js/giaoly/07-diem-danh.js"]=(PATCHES["js/giaoly/07-diem-danh.js"]||[]).concat([["(!u.household_id\n            ? 'Tài khoản của bạn chưa được gắn với hộ gia đình trong Sổ Gia Đình. Vui lòng vào mục <b>Sổ Gia Đình</b> để gửi yêu cầu nhập hộ, Ban Hành Giáo sẽ duyệt và liên kết giúp bạn.'\n            : 'Hiện chưa có con nào trong hộ gia đình của bạn được ghi danh lớp giáo lý. Vui lòng liên hệ Ban Giáo Lý để ghi danh.')", "'Hiện chưa có học viên nào được ghi danh lớp giáo lý. Vui lòng liên hệ Ban Giáo Lý.'"]]);
/* 5.5: đổi tên "Sổ Gia Đình" thành "Sổ Hộ" ở mọi tệp tách */
const patch=module.exports;
module.exports=(name,src)=>patch(name,src).split('Sổ Gia Đình').join('Sổ Hộ');
/* 5.1: ngày sinh trong Sổ Hộ là cột dob, ghi sang Sổ Bộ bị trống */
const patch2=module.exports;
module.exports=(name,src)=>{ const s=patch2(name,src); return name==='js/giaoly/12-len-lop.js'?s.split('birth_date: x.mem.birth_date||null').join('birth_date: x.mem.birth_date||x.mem.dob||null'):s; };
/* 5.1: "Nhập mã tay" đóng hộp quét trước khi xác minh nên không hiện kết quả */
const patch3=module.exports;
module.exports=(name,src)=>{ let s=patch3(name,src); if(name==='js/giaoly/02-qr-diem-danh.js') s=s.replace(/if\(seenRecently\(code\)\)\{ close\(\); return; \}\s*close\(\);\s*decode\(code\);/,'if(seenRecently(code)) return;\n      decode(code);'); return s; };
/* 6.1: Electron không có prompt() → dùng sfPrompt (core.js) */
const patch4=module.exports;
module.exports=(name,src)=>{ let s=patch4(name,src);
  if(name==='js/giaoly/02-qr-diem-danh.js') s=s.split("onclick = function(){\n      var code = prompt(").join("onclick = async function(){\n      var code = await window.sfPrompt(");
  if(name==='js/giaoly/15-su-kien.js') s=s.split("var code = prompt(").join("var code = await window.sfPrompt(");
  return s; };
