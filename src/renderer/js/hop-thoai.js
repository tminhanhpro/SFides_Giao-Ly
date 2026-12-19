/* SFides — 6.1: trình mở hộp thoại .sf-modal dùng chung cho các biểu mẫu lớn (hồ sơ, nhập Excel, QR, sinh đề, lên lớp, chứng nhận, in).
 * Việc của nó: gắn hộp vào trang, khóa cuộn nền (html.sf-modal-open), đưa focus vào hộp, giữ Tab trong hộp, Esc đóng hộp trên cùng,
 * trả focus về nút đã mở. Không đụng bộ xử lý cũ; hộp cũ (gxBigDialog…) vẫn chạy nguyên.
 *   var h = SfidesModal.open(boxElement, { focus:'[name=full_name]', backdrop:false, onClose:function(why){} });  h.close();
 * opts.locked:true = hộp bắt buộc (Esc và nền mờ không đóng được; chỉ h.close() bằng mã mới đóng).
 * boxElement là phần tử .sf-modal__box (div hoặc form). backdrop:true = bấm nền mờ để đóng (mặc định KHÔNG, để khỏi mất dữ liệu đang nhập). */
(function(root){
  'use strict';
  var stack = [], bound = false;
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function visible(e){ return !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length); }
  function sync(){ document.documentElement.classList.toggle('sf-modal-open', stack.length > 0); }
  function onKey(ev){
    var top = stack[stack.length - 1]; if(!top) return;
    /* 6.3: hộp nhập một dòng (sfPrompt) mở TRÊN hộp này tự xử lý Esc/Tab của nó, không để hộp bên dưới chặn */
    if(ev.target && ev.target.closest && ev.target.closest('#sfPrompt')) return;
    /* 7.6a: hộp xác thực (.sf-auth-modal: Tạo lại khóa khôi phục…) mở TRÊN hộp này tự giữ Tab và Esc của nó (recovery-ui.js), hộp bên dưới đứng yên */
    if(document.querySelector('.sf-auth-modal')) return;
    /* 7.6c: hộp khóa (opts.locked — vd. buộc đổi mật khẩu) không đóng bằng Esc; Tab vẫn giữ trong hộp */
    if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); if(!top.locked) top.close('esc'); return; }
    if(ev.key !== 'Tab') return;
    var list = [].filter.call(top.box.querySelectorAll(FOCUSABLE), visible); if(!list.length){ ev.preventDefault(); return; }
    var a = document.activeElement, first = list[0], last = list[list.length - 1], inside = top.box.contains(a);
    if(ev.shiftKey && (a === first || !inside)){ ev.preventDefault(); last.focus(); }
    else if(!ev.shiftKey && (a === last || !inside)){ ev.preventDefault(); first.focus(); }
  }
  function open(box, opts){
    opts = opts || {};
    if(!bound){ document.addEventListener('keydown', onKey, true); bound = true; }
    var ov = document.createElement('div'), prev = document.activeElement, done = false;
    ov.className = 'sf-modal is-open'; ov.appendChild(box); if(!box.hasAttribute('tabindex')) box.setAttribute('tabindex', '-1');
    var h = { el: ov, box: box, locked: !!opts.locked, close: function(why){
      if(done) return; done = true;
      var i = stack.indexOf(h); if(i >= 0) stack.splice(i, 1);
      ov.remove(); sync();
      if(prev && prev.focus && document.contains(prev)){ try{ prev.focus(); }catch(e){} }
      if(opts.onClose) opts.onClose(why || 'close');
    } };
    if(opts.backdrop && !opts.locked) ov.addEventListener('mousedown', function(ev){ if(ev.target === ov) h.close('backdrop'); });
    stack.push(h); document.body.appendChild(ov); sync();
    var f = typeof opts.focus === 'string' ? box.querySelector(opts.focus) : opts.focus;
    (f || box.querySelector(FOCUSABLE) || box).focus();
    return h;
  }
  var api = { open: open, depth: function(){ return stack.length; } };
  if(typeof module !== 'undefined') module.exports = api; else root.SfidesModal = api;
})(typeof window !== 'undefined' ? window : globalThis);
