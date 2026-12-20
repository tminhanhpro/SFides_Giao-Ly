/* SFides — bao-loi.js : nút "Gởi báo lỗi" ở menu trái (làm theo nút "Gửi báo lỗi" của SMass).
 * Hộp thoại nêu các trường hợp cần lưu file lỗi để gửi kèm, có nút "Lưu file lỗi", "Mở nhóm Zalo", "Mở nhóm Facebook".
 * Bấm "Mở nhóm Zalo" thì trước hết hiện lời nhắc: nhắn rõ lỗi thế nào và gửi kèm hình chụp màn hình, rồi mới mở nhóm.
 * Lưu file và mở nhóm do tiến trình chính làm (window.sfBug); khi chạy bằng trình duyệt thì tải file về và mở liên kết ở thẻ mới.
 * SfidesBugReport.open() / close() */
(function(){
  'use strict';
  var D = document, modal = null, root = null, saved = false;
  var LINK = { zalo:'https://zalo.me/g/g72qhzch04dsj2r3jimy', face:'https://m.me/cm/KlmVGzh_yn_jODdU/?send_source=cm:copy_invite_link', hoptodesk:'https://www.hoptodesk.com/vi' };
  var CASES = [
    'App bị treo, đơ, tự tắt, hoặc hiện bảng báo lỗi màu đỏ.',
    'Không đăng nhập được, hoặc màn hình bị trắng.',
    'Lớp, học viên, điểm danh hoặc sự kiện bị mất, bị sai.',
    'Lưu, in, xuất Excel hoặc lưu PDF giấy chứng nhận không được.',
    'Đồng bộ giữa các máy bị lỗi, hoặc quét mã QR không được.',
    'Bất cứ lỗi nào mà bạn không rõ vì sao.'
  ];
  function q(sel){ return root && root.querySelector(sel); }
  function alertHtml(kind, text){ var d = D.createElement('div'); d.className = 'sf-alert sf-alert--' + kind; d.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    d.innerHTML = '<span class="sf-alert__icon" aria-hidden="true"></span><div class="sf-alert__body"></div>'; d.lastChild.textContent = text; return d; }
  function say(kind, text){ var n = q('[data-bug-view]:not([hidden]) [data-status]'); if(!n) return; n.textContent = ''; if(text) n.appendChild(alertHtml(kind, text)); }
  function view(name){ ['main', 'notice', 'remote'].forEach(function(v){ var e = q('[data-bug-view="' + v + '"]'); if(e) e.hidden = v !== name; });
    var w = q('[data-warn]'); if(w) w.hidden = saved; var f = q(name === 'main' ? '[data-save]' : name === 'notice' ? '[data-go-zalo]' : '[data-hop]'); if(f) f.focus(); }
  function results(){ try{ return JSON.parse(localStorage.getItem('sfides_maytest')) || {}; }catch(_){ return {}; } }

  function save(btn){
    btn.disabled = true; say('info', '');
    var done = function(){ btn.disabled = false; };
    if(window.sfBug){
      window.sfBug.save({ maytest: results() }).then(function(r){
        if(r && r.canceled) return;
        if(!r || r.error) throw new Error((r && r.error) || '?');
        saved = true; say('success', 'Đã lưu file lỗi. Bấm MỞ NHÓM ZALO rồi gửi file này vào nhóm.');
      }).catch(function(e){ say('error', 'Không tạo được file báo lỗi: ' + ((e && e.message) || e)); }).then(done);
      return;
    }
    try{
      var t = ['SFides - bao loi', new Date().toLocaleString('vi-VN'), navigator.platform || '?', navigator.userAgent].join('\r\n');
      var a = D.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type:'text/plain' })); a.download = 'SFides-bao-loi.txt';
      D.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
      saved = true; say('success', 'Đã lưu file lỗi. Bấm MỞ NHÓM ZALO rồi gửi file này vào nhóm.');
    }catch(e){ say('error', 'Không tạo được file báo lỗi: ' + ((e && e.message) || e)); }
    done();
  }
  function openLink(key, thenClose){
    var fail = function(){ say('error', 'Không mở được. Hãy tự mở địa chỉ này: ' + LINK[key]); };
    if(window.sfBug) window.sfBug.open(key).then(function(r){ if(r && r.error) fail(); else if(thenClose) close(); }).catch(fail);
    else { var w = window.open(LINK[key], '_blank'); if(!w) fail(); else if(thenClose) close(); }
  }

  function close(){ if(modal){ var m = modal; modal = null; m.close('close'); } root = null; }
  function open(){
    close(); saved = false;
    root = D.createElement('div'); root.id = 'sfBugReport'; root.className = 'sf-modal__box sf-modal--md';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'sfBugTitle');
    root.innerHTML = '<header class="sf-modal__header"><h2 id="sfBugTitle" class="sf-modal__title">🐞 Gởi báo lỗi</h2>'
      + '<button type="button" data-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      + '<div class="sf-modal__body bug__body">'
      + '<div data-bug-view="main"><p class="bug__lead">Khi app gặp sự cố, hãy báo cho nhóm hỗ trợ để được sửa nhanh.</p>'
      + '<p class="bug__sub">Các trường hợp CẦN lưu file lỗi để gửi kèm:</p>'
      + '<ul class="bug__list">' + CASES.map(function(c){ return '<li>' + c + '</li>'; }).join('') + '</ul>'
      + '<p class="bug__muted">File lỗi chỉ gồm nhật ký hoạt động và thông tin máy. Không có mật khẩu, danh sách học viên hay dữ liệu lớp của bạn.</p>'
      + '<div class="bug__acts"><button type="button" data-save class="bug__btn bug__btn--save">💾  LƯU FILE LỖI</button>'
      + '<button type="button" data-zalo class="bug__btn bug__btn--zalo">💬  MỞ NHÓM ZALO</button>'
      + '<button type="button" data-remote class="bug__btn bug__btn--remote">🖥  HỖ TRỢ TỪ XA</button>'
      + '<button type="button" data-face class="bug__btn bug__btn--face">👥  MỞ NHÓM FACEBOOK</button></div>'
      + '<div data-status class="bug__status" role="status" aria-live="polite"></div></div>'
      + '<div data-bug-view="notice" hidden><h3 class="bug__h3">TRƯỚC KHI VÀO NHÓM ZALO</h3>'
      + '<p class="bug__lead">Xin bạn nhắn thật rõ cho mọi người biết bạn gặp lỗi gì, để được giúp nhanh. Bạn cứ kể ngắn gọn các ý sau:</p>'
      + '<ol class="bug__list bug__list--num"><li>Bạn đang làm gì thì bị lỗi (ví dụ: đang bấm Lưu ở phần Điểm danh).</li>'
      + '<li>App bị sao (ví dụ: đứng hình, hiện chữ đỏ, màn hình trắng, không bấm được).</li>'
      + '<li>Lỗi xảy ra mỗi lần hay thỉnh thoảng, và là lần đầu hay đã bị nhiều lần.</li></ol>'
      + '<p class="bug__lead bug__lead--b">📷 Nếu được, hãy chụp hình màn hình chỗ bị lỗi (bấm phím Windows + Shift + S, hoặc chụp màn hình bằng điện thoại) rồi gửi kèm vào nhóm. Càng nhiều hình càng dễ tìm ra lỗi.</p>'
      + '<p class="bug__lead">📎 Nhớ gửi kèm file lỗi đã lưu vào nhóm.</p>'
      + '<p data-warn class="bug__warn" hidden>Bạn chưa lưu file lỗi. Hãy bấm QUAY LẠI, chọn LƯU FILE LỖI trước rồi mới mở nhóm Zalo.</p>'
      + '<div class="bug__acts bug__acts--2"><button type="button" data-back class="bug__btn bug__btn--grey">QUAY LẠI</button>'
      + '<button type="button" data-go-zalo class="bug__btn bug__btn--zalo">ĐÃ HIỂU, MỞ ZALO</button></div></div>'
      + '<div data-bug-view="remote" hidden><h3 class="bug__h3">🖥 HỖ TRỢ TỪ XA</h3>'
      + '<ol class="bug__list bug__list--num"><li>Bấm TẢI HOPTODESK. Ở trang vừa mở, chọn Windows (64-bit) để tải file về.</li>'
      + '<li>Mở file vừa tải (thường nằm trong thư mục Downloads). Nếu Windows hỏi có cho chạy không, chọn Yes (Có).</li>'
      + '<li>Có thể dùng ngay, không bắt buộc cài. Muốn cài hẳn vào máy thì bấm nút Cài đặt (Install) trong cửa sổ HopToDesk.</li>'
      + '<li>Trên cửa sổ HopToDesk có ID và Mật khẩu của máy này. Chụp hình hoặc chép lại cả hai.</li>'
      + '<li>Gửi ID và Mật khẩu vào nhóm hỗ trợ (Zalo hoặc Facebook), rồi để máy bật, chờ người hỗ trợ kết nối.</li></ol>'
      + '<p class="bug__lead bug__lead--b">⚠ Ai có ID và Mật khẩu đều điều khiển được máy. Chỉ cho người quản trị nhóm hỗ trợ kết nối, và tắt HopToDesk ngay khi hỗ trợ xong.</p>'
      + '<div class="bug__acts"><button type="button" data-hop class="bug__btn bug__btn--remote bug__btn--wide">⬇  TẢI HOPTODESK</button>'
      + '<button type="button" data-zalo2 class="bug__btn bug__btn--zalo">💬  MỞ NHÓM ZALO</button>'
      + '<button type="button" data-face class="bug__btn bug__btn--face">👥  MỞ NHÓM FACEBOOK</button>'
      + '<button type="button" data-back class="bug__btn bug__btn--grey bug__btn--wide">QUAY LẠI</button></div>'
      + '<div data-status class="bug__status" role="status" aria-live="polite"></div></div>'
      + '</div>'
      + '<footer class="sf-modal__footer"><button type="button" data-close class="sf-btn sf-btn--secondary">Đóng</button></footer>';
    var self = root;
    modal = window.SfidesModal.open(root, { focus:'[data-save]', onClose:function(){ if(root === self) root = null; modal = null; } });
    root.addEventListener('click', function(ev){
      var t = ev.target.closest('button'); if(!t) return;
      if(t.hasAttribute('data-close')) return close();
      if(t.hasAttribute('data-save')) return save(t);
      if(t.hasAttribute('data-zalo')) return view('notice');
      if(t.hasAttribute('data-remote')) return view('remote');
      if(t.hasAttribute('data-hop')) return openLink('hoptodesk', false);
      if(t.hasAttribute('data-zalo2')) return openLink('zalo', false);
      if(t.hasAttribute('data-face')) return openLink('face', false);
      if(t.hasAttribute('data-back')) return view('main');
      if(t.hasAttribute('data-go-zalo')) return openLink('zalo', true);
    });
  }
  window.SfidesBugReport = { open:open, close:close, LINK:LINK };
})();
