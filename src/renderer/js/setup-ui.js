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
      box.className = 'fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-background p-4';
      var h = '<form id="sfSetupForm" autocomplete="off" class="my-6 w-full max-w-lg rounded-xl border-2 border-parish-border bg-parish-surface p-6 shadow-2xl">'
        + '<div class="mb-3 flex flex-col items-center"><img src="img/logo.png" alt="" class="h-24 w-24"><img src="img/logo-chu.png" alt="SFides" class="mt-1 h-12 w-auto"></div>'
        + '<h1 class="text-center text-xl font-extrabold text-parish-blue">Chào mừng đến với SFides</h1>'
        + '<p class="mt-1 text-sm text-muted-foreground">Lần chạy đầu tiên: nhập thông tin giáo xứ và tạo tài khoản quản trị viên. Mọi dữ liệu được lưu ngay trên máy này.</p>';
      FIELDS.forEach(function(g){
        h += '<h2 class="mt-5 mb-2 text-sm font-bold uppercase tracking-wide text-parish-gold">'+g[0]+'</h2>';
        g[1].forEach(function(f){
          h += '<label class="mb-3 block text-sm font-bold">'+f[1]
            + '<input name="'+f[0]+'" type="'+f[2]+'" placeholder="'+esc(f[3])+'" class="mt-1 h-11 w-full rounded-md border-2 border-parish-border bg-parish-surface px-3 font-normal outline-none focus:border-parish-blue">'
            + '<span data-err="'+f[0]+'" class="mt-1 hidden text-xs font-bold text-parish-danger"></span></label>';
        });
      });
      h += '<div id="sfSetupMsg" class="mb-3 hidden text-sm font-bold text-parish-danger"></div>'
        + '<button type="submit" class="h-12 w-full rounded-md bg-parish-blue font-bold text-white">Bắt đầu sử dụng</button></form>';
      box.innerHTML = h;
      document.body.appendChild(box);
      var form = box.querySelector('form');
      form.elements.parish_name.focus();

      form.addEventListener('submit', async function(ev){
        ev.preventDefault();
        var v = {}; Object.keys(form.elements).forEach(function(k){ if(isNaN(k) && form.elements[k] && form.elements[k].name) v[k] = form.elements[k].value; });
        var input = { parish:{}, admin:{} };
        Object.keys(v).forEach(function(k){ (PARISH[k]?input.parish:input.admin)[k] = v[k]; });
        box.querySelectorAll('[data-err]').forEach(function(s){ s.classList.add('hidden'); s.textContent=''; });
        var msg = box.querySelector('#sfSetupMsg'); msg.classList.add('hidden');
        var btn = form.querySelector('button'); btn.disabled = true;
        try{
          var prof = await SfidesSetup.createFirstRun(db, input);
          box.remove(); resolve(prof);
        }catch(e){
          btn.disabled = false;
          var fe = e.fields || {};
          Object.keys(fe).forEach(function(k){ var s = box.querySelector('[data-err="'+k+'"]'); if(s){ s.textContent = fe[k]; s.classList.remove('hidden'); } });
          if(!Object.keys(fe).length){ msg.textContent = e.message || 'Không lưu được.'; msg.classList.remove('hidden'); }
        }
      });
    });
  }
  window.SfidesSetupUI = { show:show };
})();
