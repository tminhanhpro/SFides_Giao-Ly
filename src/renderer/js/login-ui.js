/* SFides — login-ui.js : màn hình đăng nhập + thanh người dùng/đăng xuất (3.2).
 * SfidesLoginUI.show(db) → Promise<hồ sơ người dùng đã đăng nhập> */
(function(){
  'use strict';
  var SKEY = 'sfides_session';
  var MSG = { bad:'Sai tên đăng nhập hoặc mật khẩu.', locked:'Tài khoản đã bị khóa. Liên hệ quản trị viên.' };

  function remembered(db){
    try{
      var id = sessionStorage.getItem(SKEY); if(!id) return null;
      var p = db.table('profiles').filter(function(r){ return String(r.id)===id; })[0];
      return p && p.is_active!==false && p.status!=='locked' ? p : null;
    }catch(_){ return null; }
  }
  function remember(u){ try{ sessionStorage.setItem(SKEY, u.id); }catch(_){} }
  function forget(){ try{ sessionStorage.removeItem(SKEY); }catch(_){} }

  function show(db){
    var again = remembered(db);
    if(again) return Promise.resolve(again);
    return new Promise(function(resolve){
      var cfg = db.table('parish_configs').filter(function(r){ return String(r.id)==='1'; })[0] || {};
      var box = document.createElement('div');
      box.id = 'sfLogin';
      box.className = 'sf-auth';
      box.innerHTML = '<div class="sf-auth__tools"><button type="button" id="sfLoginLang" class="sf-btn sf-btn--ghost sf-btn--sm" hidden></button><button type="button" id="sfLoginTheme" class="sf-btn sf-btn--ghost sf-btn--sm"></button></div>'
        + '<div class="sf-auth__card">'
        + '<div class="sf-auth__brand"><div class="sf-auth__arch"><img src="img/logo.png" alt=""><img src="img/logo-chu.png" alt="SFides — Quản lý giáo lý"></div>'
        + '<p class="sf-auth__parish" data-no-i18n>'+esc(cfg.parish_name||'Quản lý lớp giáo lý')+'</p></div>'
        + '<form id="sfLoginForm" class="sf-auth__main" novalidate>'
        + '<div><h1 class="sf-auth__title">Đăng nhập</h1><p class="sf-auth__lead">Dùng tài khoản do quản trị viên cấp.</p></div>'
        + '<div class="sf-field"><label class="sf-label" for="sfUser">Tên đăng nhập</label><input id="sfUser" name="username" autocomplete="username" spellcheck="false" autocapitalize="off" class="sf-input sf-input--lg"></div>'
        + '<div class="sf-field"><label class="sf-label" for="sfPass">Mật khẩu</label><div class="sf-auth__pw"><input id="sfPass" name="password" type="password" autocomplete="current-password" class="sf-input sf-input--lg">'
        + '<button type="button" id="sfShowPw" class="sf-btn sf-btn--secondary sf-btn--lg" aria-pressed="false" aria-controls="sfPass">Hiện</button></div>'
        + '<p id="sfCaps" class="sf-field__hint hidden">Phím Caps Lock đang bật.</p></div>'
        + '<p id="sfLoginMsg" class="sf-field__error hidden" role="alert"></p>'
        + '<button type="submit" class="sf-btn sf-btn--primary sf-btn--lg sf-btn--block">Đăng nhập</button>'
        + '<p class="sf-auth__foot">Quên mật khẩu? Nhờ quản trị viên đặt lại.<br><button type="button" id="sfRecoverLink" class="sf-auth__link">Mất mật khẩu quản trị?</button></p></form></div>';
      document.body.appendChild(box);
      var form = box.querySelector('form'); form.elements.username.focus();
      var tb = box.querySelector('#sfLoginTheme'); if(window.SFIDES && SFIDES.theme) SFIDES.theme.bindButton(tb); else tb.remove();
      if(window.SFIDES && SFIDES.i18n) SFIDES.i18n.bindButton(box.querySelector('#sfLoginLang'));
      var pw = form.elements.password, eye = box.querySelector('#sfShowPw'), caps = box.querySelector('#sfCaps');
      eye.onclick = function(){
        var on = pw.type==='password'; pw.type = on ? 'text' : 'password';
        eye.textContent = on ? 'Ẩn' : 'Hiện'; eye.setAttribute('aria-pressed', String(on));
      };
      pw.addEventListener('keyup', function(e){ if(e.getModifierState) caps.classList.toggle('hidden', !e.getModifierState('CapsLock')); });
      box.querySelector('#sfRecoverLink').onclick = function(){ SfidesRecoveryUI.dialog(db); };
      form.addEventListener('submit', async function(ev){
        ev.preventDefault();
        var msg = box.querySelector('#sfLoginMsg'), btn = form.querySelector('button[type=submit]'); btn.disabled = true; msg.classList.add('hidden');
        var r = await SfidesAuth.login(db, form.elements.username.value, form.elements.password.value);
        btn.disabled = false;
        if(r.ok){
          var prof = db.table('profiles').filter(function(p){ return p.id===r.user.id; })[0];
          remember(r.user); box.remove(); resolve(prof); return;
        }
        msg.textContent = r.reason==='throttled' ? 'Sai quá nhiều lần. Thử lại sau '+r.wait+' giây.' : MSG[r.reason];
        msg.classList.remove('hidden'); form.elements.password.value = ''; form.elements.password.focus();
      });
    });
  }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  /* Thanh trên cùng: tên người dùng + Đăng xuất */
  function mountBar(user, db){
    var old = document.getElementById('sfUserBar'); if(old) old.remove();
    var bar = document.createElement('div');
    bar.id = 'sfUserBar'; bar.className = 'flex items-center justify-end gap-3 border-b border-parish-border bg-parish-surface px-4 py-1.5 text-sm';
    bar.innerHTML = '<img src="img/logo.png" alt="SFides" class="mr-auto h-8 w-8">'
      + '<span class="font-bold">'+esc(user.full_name||user.username)+'</span>'
      + (db && SfidesAccounts.manageableRoles(db).length ? '<button type="button" id="sfAccBtn" class="rounded-md border border-parish-border px-3 py-1 font-bold">Tài khoản</button>' : '')
      + (SfidesSyncUI.canSync(user) ? '<button type="button" id="sfSyncBtn" class="rounded-md border border-parish-border px-3 py-1 font-bold">Đồng bộ</button>' : '')
      + '<button type="button" id="sfThemeBtn" class="rounded-md border border-parish-border px-3 py-1 font-bold"></button>'
      + '<button type="button" id="sfDevBtn" class="rounded-md border border-parish-border px-3 py-1 font-bold">Kiểm tra máy</button>'
      + '<button type="button" id="sfPwdBtn" class="rounded-md border border-parish-border px-3 py-1 font-bold">Đổi mật khẩu</button>'
      + '<button type="button" id="sfLogout" class="rounded-md border border-parish-border px-3 py-1 font-bold">Đăng xuất</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    var ab = bar.querySelector('#sfAccBtn'); if(ab) ab.addEventListener('click', function(){ SfidesAccountsUI.manage(db); });
    var sb = bar.querySelector('#sfSyncBtn'); if(sb) sb.addEventListener('click', function(){ SfidesSyncUI.open(); });
    var tb = bar.querySelector('#sfThemeBtn'); if(window.SFIDES && SFIDES.theme) SFIDES.theme.bindButton(tb); else tb.remove();
    bar.querySelector('#sfDevBtn').addEventListener('click', function(){ SfidesDeviceTest.open(); });
    bar.querySelector('#sfPwdBtn').addEventListener('click', function(){ SfidesAccountsUI.changePassword(db, false); });
    bar.querySelector('#sfLogout').addEventListener('click', function(){ forget(); location.reload(); });
  }
  window.SfidesLoginUI = { show:show, mountBar:mountBar, forget:forget, remember:remember };
})();
