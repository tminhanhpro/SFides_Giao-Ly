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
      box.className = 'fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-background p-4';
      box.innerHTML = '<form id="sfLoginForm" class="w-full max-w-sm rounded-xl border-2 border-parish-border bg-parish-surface p-6 shadow-2xl">'
        + '<div class="mb-3 flex flex-col items-center"><img src="img/logo.png" alt="" class="h-24 w-24"><img src="img/logo-chu.png" alt="SFides — Quản lý giáo lý" class="mt-1 h-14 w-auto"></div>'
        + '<p class="mb-4 mt-1 text-center text-sm text-muted-foreground">'+esc(cfg.parish_name||'Quản lý lớp giáo lý')+'</p>'
        + '<label class="mb-3 block text-sm font-bold">Tên đăng nhập<input name="username" autocomplete="username" class="mt-1 h-11 w-full rounded-md border-2 border-parish-border bg-parish-surface px-3 font-normal outline-none focus:border-parish-blue"></label>'
        + '<label class="mb-3 block text-sm font-bold">Mật khẩu<input name="password" type="password" autocomplete="current-password" class="mt-1 h-11 w-full rounded-md border-2 border-parish-border bg-parish-surface px-3 font-normal outline-none focus:border-parish-blue"></label>'
        + '<div id="sfLoginMsg" class="mb-3 hidden text-sm font-bold text-parish-danger"></div>'
        + '<button type="submit" class="h-12 w-full rounded-md bg-parish-blue font-bold text-white">Đăng nhập</button>'
        + '<p class="mt-3 text-center text-xs text-muted-foreground">Quên mật khẩu? Nhờ quản trị viên đặt lại.<br><button type="button" id="sfRecoverLink" class="mt-1 font-bold text-parish-blue underline">Mất mật khẩu quản trị?</button></p></form>';
      document.body.appendChild(box);
      var form = box.querySelector('form'); form.elements.username.focus();
      box.querySelector('#sfRecoverLink').onclick = function(){ SfidesRecoveryUI.dialog(db); };
      form.addEventListener('submit', async function(ev){
        ev.preventDefault();
        var msg = box.querySelector('#sfLoginMsg'), btn = form.querySelector('button'); btn.disabled = true; msg.classList.add('hidden');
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
      + '<button type="button" id="sfDevBtn" class="rounded-md border border-parish-border px-3 py-1 font-bold">Kiểm tra máy</button>'
      + '<button type="button" id="sfPwdBtn" class="rounded-md border border-parish-border px-3 py-1 font-bold">Đổi mật khẩu</button>'
      + '<button type="button" id="sfLogout" class="rounded-md border border-parish-border px-3 py-1 font-bold">Đăng xuất</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    var ab = bar.querySelector('#sfAccBtn'); if(ab) ab.addEventListener('click', function(){ SfidesAccountsUI.manage(db); });
    var sb = bar.querySelector('#sfSyncBtn'); if(sb) sb.addEventListener('click', function(){ SfidesSyncUI.open(); });
    bar.querySelector('#sfDevBtn').addEventListener('click', function(){ SfidesDeviceTest.open(); });
    bar.querySelector('#sfPwdBtn').addEventListener('click', function(){ SfidesAccountsUI.changePassword(db, false); });
    bar.querySelector('#sfLogout').addEventListener('click', function(){ forget(); location.reload(); });
  }
  window.SfidesLoginUI = { show:show, mountBar:mountBar, forget:forget, remember:remember };
})();
