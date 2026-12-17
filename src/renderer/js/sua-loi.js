/* SFides — vá lỗi của mã gốc, để riêng cho script tách không ghi đè. */
(function(root){
  'use strict';
  /* 5.1: form tạo lớp ghi cứng năm học 2025-2026. Niên khóa mới tính từ tháng 7. */
  function namHoc(d){ var y = d.getFullYear() - (d.getMonth() < 6 ? 1 : 0); return y+'-'+(y+1); }
  if(typeof document !== 'undefined') document.addEventListener('click', function(ev){
    if(ev.target.closest && ev.target.closest('#glBtnCreateClass')) setTimeout(function(){
      var e = document.getElementById('ccNienKhoa'); if(e) e.value = namHoc(new Date());
    }, 0);
  }, true);
  if(typeof module !== 'undefined') module.exports = { namHoc:namHoc };
})(typeof window !== 'undefined' ? window : globalThis);
