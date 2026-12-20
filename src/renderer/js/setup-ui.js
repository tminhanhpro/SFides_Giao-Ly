/* SFides — setup-ui.js : màn hình chạy lần đầu (3.1). SfidesSetupUI.show(db) → Promise<hồ sơ quản trị> */
(function(){
  'use strict';
  var FIELDS = [
    ['Thông tin giáo xứ', [
      ['parish_name','Tên giáo xứ *','text','Ví dụ: Giáo xứ Long Kiên'],
      ['diocese_name','Giáo phận','text',''],
      ['address','Địa chỉ','text',''],
      ['phone','Điện thoại giáo xứ','tel','']
    ]],
    ['Tài khoản quản trị viên', [
      ['full_name','Họ tên *','text',''],
      ['username','Tên đăng nhập *','text','chữ không dấu, số, . _ -'],
      ['password','Mật khẩu * (tối thiểu 6 ký tự)','password',''],
      ['password2','Nhập lại mật khẩu *','password','']
    ]]
  ];
  var PARISH = { parish_name:1, diocese_name:1, address:1, phone:1 };

  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function show(db){
    return new Promise(function(resolve){
      var box = document.createElement('div');
      box.id = 'sfSetup';
      box.className = 'sf-auth';
      var h = '<div class="sf-auth__tools"><button type="button" id="sfSetupLang" class="sf-btn sf-btn--ghost sf-btn--sm" hidden></button><button type="button" id="sfSetupTheme" class="sf-btn sf-btn--ghost sf-btn--sm"></button></div>'
        + '<div class="sf-auth__card sf-auth__card--wide">'
        + '<div class="sf-auth__brand"><div class="sf-auth__brandin"><div class="sf-auth__arch"><img src="img/logo.png" alt=""><img src="img/logo-chu.png" alt="SFides"></div>'
        + '<p class="sf-auth__parish">Mọi dữ liệu được lưu ngay trên máy này.</p></div></div>'
        + '<form id="sfSetupForm" class="sf-auth__main" autocomplete="off" novalidate>'
        + '<div><h1 class="sf-auth__title">Chào mừng đến với SFides</h1>'
        + '<p class="sf-auth__lead">Lần chạy đầu tiên: nhập thông tin giáo xứ và tạo tài khoản quản trị viên.</p></div>';
      FIELDS.forEach(function(g){
        h += '<fieldset class="sf-auth__group"><legend>'+g[0]+'</legend>';
        g[1].forEach(function(f){
          var n = f[0], full = (n==='parish_name' || n==='address') ? ' sf-auth__full' : '';
          h += '<div class="sf-field'+full+'"><label class="sf-label" for="sfs_'+n+'">'+f[1]+'</label>'
            + '<input id="sfs_'+n+'" name="'+n+'" type="'+f[2]+'" placeholder="'+esc(f[3])+'" spellcheck="false" aria-describedby="sfe_'+n+'" class="sf-input">'
            + '<span id="sfe_'+n+'" data-err="'+n+'" class="sf-field__error hidden"></span></div>';
        });
        if(g[1].some(function(f){ return f[2]==='password'; }))
          h += '<label class="sf-check sf-auth__full"><input type="checkbox" id="sfSetupShowPw" class="sf-check__input"><span>Hiện mật khẩu</span></label>';
        h += '</fieldset>';
      });
      h += '<p id="sfSetupMsg" class="sf-field__error hidden" role="alert"></p>'
        + '<button type="submit" class="sf-btn sf-btn--primary sf-btn--lg sf-btn--block">Bắt đầu sử dụng</button>'
        /* 8.9.3b.2: máy mới (giáo lý viên hoặc máy quản trị thứ hai) nhận dữ liệu từ máy quản trị, không cần tạo quản trị tạm */
        + '<div class="sf-auth__alt"><p class="sf-auth__althint">Máy này của giáo lý viên, hoặc là máy thứ hai của quản trị? Nhận dữ liệu từ máy quản trị thay vì tạo tài khoản mới.</p>'
        /* 8.9.3b.3b: chỉ bản Electron (có sfSyncDir): nhập tên đăng nhập rồi chọn thư mục chung, tìm gói "…-cho-<id>" của mình */
        + (window.sfSyncDir ? '<div class="sf-field"><label class="sf-label" for="sfSetupRecvUser">Tên đăng nhập của bạn (do quản trị cấp)</label>'
          + '<input id="sfSetupRecvUser" type="text" class="sf-input" autocomplete="off" spellcheck="false"></div>'
          + '<button type="button" id="sfSetupRecvDir" class="sf-btn sf-btn--secondary sf-btn--block">Nhận từ thư mục chung…</button>' : '')
        + '<button type="button" id="sfSetupRecv" class="sf-btn sf-btn--secondary sf-btn--block">Nhận dữ liệu từ máy quản trị…</button>'
        + '<input type="file" id="sfSetupFile" accept=".sfides" hidden>'
        + '<p id="sfSetupRecvMsg" class="sf-auth__altmsg hidden" role="status" aria-live="polite"></p></div></form></div>';
      box.innerHTML = h;
      document.body.appendChild(box);
      var form = box.querySelector('form');
      form.elements.parish_name.focus();
      var tb = box.querySelector('#sfSetupTheme'); if(window.SFIDES && SFIDES.theme) SFIDES.theme.bindButton(tb); else tb.remove();
      if(window.SFIDES && SFIDES.i18n) SFIDES.i18n.bindButton(box.querySelector('#sfSetupLang'));
      box.querySelector('#sfSetupShowPw').onchange = function(){
        var t = this.checked ? 'text' : 'password';
        form.elements.password.type = t; form.elements.password2.type = t;
      };
      /* 8.9.3b.2: chọn tệp .sfides do máy quản trị xuất → nhập → sang màn đăng nhập (resolve(null): không có hồ sơ mới để nhớ) */
      var recv = box.querySelector('#sfSetupRecv'), file = box.querySelector('#sfSetupFile'), rmsg = box.querySelector('#sfSetupRecvMsg');
      var dBtn = box.querySelector('#sfSetupRecvDir'), uIn = box.querySelector('#sfSetupRecvUser');
      function say(t, bad){ rmsg.textContent = t; rmsg.classList.remove('hidden'); rmsg.classList.toggle('sf-field__error', !!bad); }
      function busy(b){ recv.disabled = b; if(dBtn) dBtn.disabled = b; }
      function done(r){
        say('Đã nhận dữ liệu. Tài khoản đăng nhập: ' + r.users.join(', ') + '.');
        setTimeout(function(){ box.remove(); resolve(null); }, 1500);
      }
      function opts(){ return { writeFile: window.SFIDES && SFIDES.writeFile, backup: window.SFIDES && SFIDES.backup }; }
      recv.onclick = function(){ file.click(); };
      file.onchange = async function(){
        var f = file.files[0]; file.value = ''; if(!f) return;
        busy(true); say('Đang đọc gói…');
        try{
          var bytes = new Uint8Array(await f.arrayBuffer());
          var r = await SfidesSetupNhan.importFirstRun(db, bytes, opts());
          db.flush(); done(r);
        }catch(e){ busy(false); say(e.message || 'Không nhận được dữ liệu.', true); }
      };
      /* 8.9.3b.3b: nhận từ thư mục chung (Electron). Thiếu tên đăng nhập thì báo ngay, chưa mở hộp chọn thư mục; Enter ở ô tên không được gửi biểu mẫu tạo quản trị */
      if(dBtn && uIn){
        dBtn.onclick = async function(){
          var un = String(uIn.value || '').trim();
          if(!un){ say('Hãy nhập tên đăng nhập của bạn (do quản trị cấp).', true); uIn.focus(); return; }
          busy(true);
          try{
            var dir = await window.sfSyncDir.choose();
            if(!dir) throw new Error('Chưa chọn thư mục chung.');
            say('Đang tìm gói trong thư mục chung…');
            var r = await SfidesSetupNhan.importFromFolder(db, window.sfSyncDir, un, opts());
            db.flush(); done(r);
          }catch(e){ busy(false); say(e.message || 'Không nhận được dữ liệu.', true); }
        };
        uIn.onkeydown = function(e){ if(e.key==='Enter'){ e.preventDefault(); dBtn.click(); } };
      }
      /* gõ lại ô nào thì xóa báo lỗi của ô đó */
      form.addEventListener('input', function(e){
        var s = box.querySelector('[data-err="'+e.target.name+'"]');
        if(s){ s.textContent = ''; s.classList.add('hidden'); e.target.removeAttribute('aria-invalid'); }
      });

      form.addEventListener('submit', async function(ev){
        ev.preventDefault();
        var v = {}; Object.keys(form.elements).forEach(function(k){ if(isNaN(k) && form.elements[k] && form.elements[k].name) v[k] = form.elements[k].value; });
        var input = { parish:{}, admin:{} };
        Object.keys(v).forEach(function(k){ (PARISH[k]?input.parish:input.admin)[k] = v[k]; });
        box.querySelectorAll('[data-err]').forEach(function(s){ s.classList.add('hidden'); s.textContent=''; });
        form.querySelectorAll('[aria-invalid]').forEach(function(i){ i.removeAttribute('aria-invalid'); });
        var msg = box.querySelector('#sfSetupMsg'); msg.classList.add('hidden');
        var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
        try{
          var prof = await SfidesSetup.createFirstRun(db, input);
          box.remove(); resolve(prof);
        }catch(e){
          btn.disabled = false;
          var fe = e.fields || {};
          Object.keys(fe).forEach(function(k){ var s = box.querySelector('[data-err="'+k+'"]'); if(s){ s.textContent = fe[k]; s.classList.remove('hidden'); form.elements[k].setAttribute('aria-invalid','true'); } });
          var first = form.querySelector('[aria-invalid]'); if(first) first.focus();
          if(!Object.keys(fe).length){ msg.textContent = e.message || 'Không lưu được.'; msg.classList.remove('hidden'); }
        }
      });
    });
  }
  window.SfidesSetupUI = { show:show };
})();
