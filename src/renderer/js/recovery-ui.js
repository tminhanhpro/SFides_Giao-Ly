/* SFides — recovery-ui.js : giao diện khóa khôi phục (3.5). */
(function(){
  'use strict';
  var INPUT = 'mt-1 h-10 w-full rounded-md border-2 border-parish-border bg-parish-surface px-3 font-normal outline-none focus:border-parish-blue';
  var BTN = 'rounded-md border border-parish-border px-3 py-1.5 text-sm font-bold';
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function modal(id, inner){
    var old = document.getElementById(id); if(old) old.remove();
    var m = document.createElement('div'); m.id = id;
    m.className = 'fixed inset-0 z-[10050] flex items-start justify-center overflow-y-auto bg-black/50 p-4';
    m.innerHTML = '<div class="my-6 w-full max-w-lg rounded-xl border-2 border-parish-border bg-parish-surface p-5 shadow-2xl">'+inner+'</div>';
    document.body.appendChild(m); return m;
  }
  function err(m, t){ var e = m.querySelector('[data-msg]'); e.textContent = t; e.classList.remove('hidden'); }

  function download(name, text){
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type:'text/plain;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* Hiện khóa 1 lần; chỉ cho đi tiếp khi người dùng xác nhận đã lưu file. */
  function showKey(db, key, why){
    return new Promise(function(resolve){
      var m = modal('sfKey',
        '<h2 class="text-xl font-extrabold text-parish-blue">Khóa khôi phục khẩn cấp</h2>'
        + '<p class="mt-1 text-sm text-muted-foreground">'+esc(why||'Nếu quên mật khẩu quản trị, file này là cách duy nhất để vào lại app.')+' Hãy lưu file vào USB hoặc nơi an toàn (không gửi cho người khác).</p>'
        + '<div data-key class="my-4 select-all rounded-md border-2 border-parish-gold bg-background p-3 text-center font-mono text-lg font-bold tracking-wider">'+esc(key)+'</div>'
        + '<div class="mb-3 flex gap-2"><button type="button" data-dl class="rounded-md bg-parish-blue px-4 py-1.5 text-sm font-bold text-white">Tải file khóa</button>'
        + '<button type="button" data-copy class="'+BTN+'">Sao chép</button></div>'
        + '<label class="mb-3 flex items-center gap-2 text-sm font-bold"><input type="checkbox" data-ok class="h-4 w-4"> Tôi đã lưu file khóa ở nơi an toàn</label>'
        + '<div class="flex justify-end"><button type="button" data-go disabled class="rounded-md bg-parish-blue px-4 py-1.5 text-sm font-bold text-white disabled:opacity-40">Tiếp tục</button></div>');
      var saved = false, go = m.querySelector('[data-go]'), ok = m.querySelector('[data-ok]');
      m.querySelector('[data-dl]').onclick = function(){ download('SFides-khoa-khoi-phuc.txt', SfidesRecovery.fileText(db, key)); saved = true; };
      m.querySelector('[data-copy]').onclick = function(){ try{ navigator.clipboard.writeText(key); saved = true; }catch(_){} };
      ok.onchange = function(){ go.disabled = !ok.checked; };
      go.onclick = function(){ m.remove(); resolve(true); };
    });
  }

  /* Từ màn hình đăng nhập: đặt lại mật khẩu quản trị bằng khóa */
  function dialog(db){
    return new Promise(function(resolve){
      var m = modal('sfRecover',
        '<h2 class="text-xl font-extrabold text-parish-blue">Mất mật khẩu quản trị</h2>'
        + '<p class="mb-3 mt-1 text-sm text-muted-foreground">Chọn file khóa khôi phục đã lưu lúc cài đặt (hoặc dán khóa), rồi đặt mật khẩu mới cho tài khoản quản trị.</p>'
        + '<form><label class="mb-2 block text-sm font-bold">File khóa<input name="file" type="file" accept=".txt,text/plain" class="'+INPUT+' pt-1.5"></label>'
        + '<label class="mb-2 block text-sm font-bold">Hoặc dán khóa<input name="key" placeholder="SFID-XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" class="'+INPUT+' font-mono"></label>'
        + '<label class="mb-2 block text-sm font-bold">Tên đăng nhập quản trị<input name="username" class="'+INPUT+'"></label>'
        + '<label class="mb-2 block text-sm font-bold">Mật khẩu mới (tối thiểu 6 ký tự)<input name="password" type="password" class="'+INPUT+'"></label>'
        + '<label class="mb-2 block text-sm font-bold">Nhập lại mật khẩu mới<input name="password2" type="password" class="'+INPUT+'"></label>'
        + '<div data-msg class="mb-2 hidden text-sm font-bold text-parish-danger"></div>'
        + '<div class="flex justify-end gap-2"><button type="button" data-close class="'+BTN+'">Hủy</button><button type="submit" class="rounded-md bg-parish-blue px-4 py-1.5 text-sm font-bold text-white">Đặt lại mật khẩu</button></div></form>');
      var f = m.querySelector('form');
      f.elements.file.addEventListener('change', function(){
        var file = f.elements.file.files[0]; if(!file) return;
        var rd = new FileReader(); rd.onload = function(){ f.elements.key.value = SfidesRecovery.extractKey(String(rd.result)); }; rd.readAsText(file);
      });
      m.querySelector('[data-close]').onclick = function(){ m.remove(); resolve(false); };
      f.addEventListener('submit', async function(ev){
        ev.preventDefault();
        if(f.elements.password.value !== f.elements.password2.value) return err(m, 'Mật khẩu nhập lại không khớp.');
        try{
          var r = await SfidesRecovery.recover(db, { key:f.elements.key.value, username:f.elements.username.value, password:f.elements.password.value });
          m.remove();
          await showKey(db, r.newKey, 'Khóa cũ đã được dùng và hết hiệu lực. Đây là khóa mới.');
          resolve(true);
        }catch(e){ err(m, e.message); }
      });
    });
  }

  /* Quản trị tạo lại khóa (cần nhập mật khẩu hiện tại) */
  function regenerate(db){
    var m = modal('sfRegen',
      '<h2 class="text-xl font-extrabold text-parish-blue">Tạo lại khóa khôi phục</h2>'
      + '<p class="mb-3 mt-1 text-sm text-muted-foreground">Khóa cũ sẽ hết hiệu lực ngay. Nhập mật khẩu của bạn để xác nhận.</p>'
      + '<form><label class="mb-2 block text-sm font-bold">Mật khẩu hiện tại<input name="password" type="password" class="'+INPUT+'"></label>'
      + '<div data-msg class="mb-2 hidden text-sm font-bold text-parish-danger"></div>'
      + '<div class="flex justify-end gap-2"><button type="button" data-close class="'+BTN+'">Hủy</button><button type="submit" class="rounded-md bg-parish-blue px-4 py-1.5 text-sm font-bold text-white">Tạo khóa mới</button></div></form>');
    var f = m.querySelector('form'); f.elements.password.focus();
    m.querySelector('[data-close]').onclick = function(){ m.remove(); };
    f.addEventListener('submit', async function(ev){
      ev.preventDefault();
      try{ var key = await SfidesRecovery.regenerate(db, f.elements.password.value); m.remove(); await showKey(db, key); }
      catch(e){ err(m, e.message); }
    });
  }
  window.SfidesRecoveryUI = { showKey:showKey, dialog:dialog, regenerate:regenerate };
})();
