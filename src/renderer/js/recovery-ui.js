/* SFides — recovery-ui.js : giao diện khóa khôi phục (3.5). */
(function(){
  'use strict';
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  /* parts: { title, body, foot, form } — form=true thì thân + đáy nằm trong <form> */
  function modal(id, parts, onEsc){
    var old = document.getElementById(id); if(old) old.remove();
    var m = document.createElement('div'); m.id = id;
    m.className = 'sf-modal sf-auth-modal is-open';
    var inner = '<div class="sf-modal__body">'+parts.body+'</div><footer class="sf-modal__footer">'+parts.foot+'</footer>';
    m.innerHTML = '<div class="sf-modal__box sf-modal--md" role="dialog" aria-modal="true" aria-labelledby="'+id+'Title">'
      + '<header class="sf-modal__header"><h2 id="'+id+'Title" class="sf-modal__title">'+parts.title+'</h2></header>'
      + (parts.form ? '<form novalidate>'+inner+'</form>' : inner) + '</div>';
    if(onEsc) m.addEventListener('keydown', function(e){ if(e.key==='Escape'){ e.preventDefault(); onEsc(); } });
    /* 7.6a: giữ Tab trong hộp (aria-modal); bấm vào chữ trong hộp thì tiêu điểm ở lại trong hộp (tabindex -1), không rơi ra nền */
    var box = m.firstChild; box.setAttribute('tabindex', '-1');
    m.addEventListener('keydown', function(e){
      if(e.key!=='Tab') return;
      var list = [].filter.call(m.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'), function(x){ return !!(x.offsetWidth || x.offsetHeight || x.getClientRects().length); });
      if(!list.length){ e.preventDefault(); return; }
      var a = document.activeElement, first = list[0], last = list[list.length-1], inside = box.contains(a);
      if(e.shiftKey && (a===first || !inside || a===box)){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && (a===last || !inside)){ e.preventDefault(); first.focus(); }
    });
    document.body.appendChild(m); return m;
  }
  function err(m, t){ var e = m.querySelector('[data-msg]'); e.textContent = t; e.classList.remove('hidden'); }
  function field(label, attrs, cls){
    var id = 'sfr_' + (++seq);
    return '<div class="sf-field"><label class="sf-label" for="'+id+'">'+label+'</label><input id="'+id+'" class="sf-input'+(cls?' '+cls:'')+'" '+attrs+'></div>';
  }
  var seq = 0;
  var MSG_BOX = '<p data-msg class="sf-field__error hidden" role="alert"></p>';
  var CANCEL = '<button type="button" data-close class="sf-btn sf-btn--secondary">Hủy</button>';
  function submitBtn(t){ return '<button type="submit" class="sf-btn sf-btn--primary">'+t+'</button>'; }
  /* chặn bấm hai lần trong lúc đang băm mật khẩu */
  function busy(m, on){ var b = m.querySelector('button[type=submit]'); if(b) b.disabled = on; }

  function download(name, text){
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type:'text/plain;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* Hiện khóa 1 lần; chỉ cho đi tiếp khi người dùng xác nhận đã lưu file. */
  function showKey(db, key, why){
    return new Promise(function(resolve){
      var m = modal('sfKey', {
        title:'Khóa khôi phục khẩn cấp',
        body:'<p>'+esc(why||'Nếu quên mật khẩu quản trị, file này là cách duy nhất để vào lại app.')+' Hãy lưu file vào USB hoặc nơi an toàn (không gửi cho người khác).</p>'
          + '<div data-key class="sf-auth__key">'+esc(key)+'</div>'
          + '<div class="sf-auth__row"><button type="button" data-dl class="sf-btn sf-btn--primary">Tải file khóa</button>'
          + '<button type="button" data-copy class="sf-btn sf-btn--secondary">Sao chép</button><span data-note class="sf-field__hint" role="status"></span></div>'
          + '<label class="sf-check"><input type="checkbox" data-ok class="sf-check__input"><span>Tôi đã lưu file khóa ở nơi an toàn</span></label>',
        foot:'<button type="button" data-go disabled class="sf-btn sf-btn--primary">Tiếp tục</button>'
      });
      var note = m.querySelector('[data-note]'), go = m.querySelector('[data-go]'), ok = m.querySelector('[data-ok]');
      m.querySelector('[data-dl]').onclick = function(){ download('SFides-khoa-khoi-phuc.txt', SfidesRecovery.fileText(db, key)); note.textContent = 'Đã tạo file SFides-khoa-khoi-phuc.txt.'; };
      m.querySelector('[data-copy]').onclick = function(){
        var fail = function(){ note.textContent = 'Không sao chép được. Hãy bôi đen khóa rồi bấm Ctrl+C.'; };
        try{ navigator.clipboard.writeText(key).then(function(){ note.textContent = 'Đã sao chép khóa.'; }, fail); }catch(_){ fail(); }
      };
      ok.onchange = function(){ go.disabled = !ok.checked; };
      go.onclick = function(){ m.remove(); resolve(true); };
      m.querySelector('[data-dl]').focus();
    });
  }

  /* Từ màn hình đăng nhập: đặt lại mật khẩu quản trị bằng khóa */
  function dialog(db){
    return new Promise(function(resolve){
      var close = function(){ m.remove(); resolve(false); };
      var m = modal('sfRecover', {
        title:'Mất mật khẩu quản trị', form:true,
        body:'<p>Chọn file khóa khôi phục đã lưu lúc cài đặt (hoặc dán khóa), rồi đặt mật khẩu mới cho tài khoản quản trị.</p>'
          + field('File khóa', 'name="file" type="file" accept=".txt,text/plain"', 'sf-auth__file')
          + field('Hoặc dán khóa', 'name="key" placeholder="SFID-XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" spellcheck="false"')
          + field('Tên đăng nhập quản trị', 'name="username" autocomplete="username" spellcheck="false"')
          + field('Mật khẩu mới (tối thiểu 6 ký tự)', 'name="password" type="password" autocomplete="new-password"')
          + field('Nhập lại mật khẩu mới', 'name="password2" type="password" autocomplete="new-password"')
          + MSG_BOX,
        foot:CANCEL + submitBtn('Đặt lại mật khẩu')
      }, close);
      var f = m.querySelector('form');
      f.elements.file.addEventListener('change', function(){
        var file = f.elements.file.files[0]; if(!file) return;
        var rd = new FileReader(); rd.onload = function(){ f.elements.key.value = SfidesRecovery.extractKey(String(rd.result)); }; rd.readAsText(file);
      });
      m.querySelector('[data-close]').onclick = close;
      f.elements.file.focus();
      f.addEventListener('submit', async function(ev){
        ev.preventDefault();
        if(f.elements.password.value !== f.elements.password2.value) return err(m, 'Mật khẩu nhập lại không khớp.');
        busy(m, true);
        try{
          var r = await SfidesRecovery.recover(db, { key:f.elements.key.value, username:f.elements.username.value, password:f.elements.password.value });
          m.remove();
          await showKey(db, r.newKey, 'Khóa cũ đã được dùng và hết hiệu lực. Đây là khóa mới.');
          resolve(true);
        }catch(e){ busy(m, false); err(m, e.message); }
      });
    });
  }

  /* Quản trị tạo lại khóa (cần nhập mật khẩu hiện tại) */
  function regenerate(db){
    var close = function(){ m.remove(); };
    var m = modal('sfRegen', {
      title:'Tạo lại khóa khôi phục', form:true,
      body:'<p>Khóa cũ sẽ hết hiệu lực ngay. Nhập mật khẩu của bạn để xác nhận.</p>'
        + field('Mật khẩu hiện tại', 'name="password" type="password" autocomplete="current-password"')
        + MSG_BOX,
      foot:CANCEL + submitBtn('Tạo khóa mới')
    }, close);
    var f = m.querySelector('form'); f.elements.password.focus();
    m.querySelector('[data-close]').onclick = close;
    f.addEventListener('submit', async function(ev){
      ev.preventDefault();
      busy(m, true);
      try{ var key = await SfidesRecovery.regenerate(db, f.elements.password.value); m.remove(); await showKey(db, key); }
      catch(e){ busy(m, false); err(m, e.message); }
    });
  }
  window.SfidesRecoveryUI = { showKey:showKey, dialog:dialog, regenerate:regenerate };
})();
