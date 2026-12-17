/* SFides — accounts-ui.js : hộp thoại Tài khoản (quản trị) + Đổi mật khẩu (3.3). */
(function(){
  'use strict';
  var A = function(){ return SfidesAccounts; };
  var INPUT = 'mt-1 h-10 w-full rounded-md border-2 border-parish-border bg-parish-surface px-3 font-normal outline-none focus:border-parish-blue';
  var BTN = 'rounded-md border border-parish-border px-3 py-1.5 text-sm font-bold';
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function modal(id, inner, closable){
    var old = document.getElementById(id); if(old) old.remove();
    var m = document.createElement('div'); m.id = id;
    m.className = 'fixed inset-0 z-[9000] flex items-start justify-center overflow-y-auto bg-black/50 p-4';
    m.innerHTML = '<div class="my-6 w-full max-w-2xl rounded-xl border-2 border-parish-border bg-parish-surface p-5 shadow-2xl">'+inner+'</div>';
    document.body.appendChild(m);
    if(closable) m.addEventListener('mousedown', function(e){ if(e.target===m) m.remove(); });
    return m;
  }
  function field(name, label, type, val, extra){
    return '<label class="mb-2 block text-sm font-bold">'+label+'<input name="'+name+'" type="'+(type||'text')+'" value="'+esc(val)+'" class="'+INPUT+'" '+(extra||'')+'></label>';
  }
  function showErr(m, text){ var e = m.querySelector('[data-msg]'); e.textContent = text; e.classList.remove('hidden'); }

  /* ── Đổi mật khẩu của chính mình. force=true: bắt buộc (sau khi được đặt lại), không đóng được ── */
  function changePassword(db, force){
    return new Promise(function(resolve){
      var m = modal('sfPwd',
        '<h2 class="text-xl font-extrabold text-parish-blue">Đổi mật khẩu</h2>'
        + (force ? '<p class="mb-3 mt-1 text-sm text-muted-foreground">Mật khẩu của bạn do quản trị viên đặt. Hãy đổi sang mật khẩu riêng để tiếp tục.</p>' : '<div class="mb-3"></div>')
        + '<form>'+field('old','Mật khẩu hiện tại','password')+field('new','Mật khẩu mới (tối thiểu '+A().MIN_PASS+' ký tự)','password')+field('new2','Nhập lại mật khẩu mới','password')
        + '<div data-msg class="mb-2 hidden text-sm font-bold text-parish-danger"></div>'
        + '<div class="flex justify-end gap-2">'+(force?'':'<button type="button" data-close class="'+BTN+'">Hủy</button>')
        + '<button type="submit" class="rounded-md bg-parish-blue px-4 py-1.5 text-sm font-bold text-white">Lưu</button></div></form>', !force);
      var f = m.querySelector('form'); f.elements.old.focus();
      var c = m.querySelector('[data-close]'); if(c) c.onclick = function(){ m.remove(); resolve(false); };
      f.addEventListener('submit', async function(ev){
        ev.preventDefault();
        if(f.elements.new.value!==f.elements.new2.value) return showErr(m,'Mật khẩu nhập lại không khớp.');
        try{ await A().changeOwnPassword(db, f.elements.old.value, f.elements.new.value); m.remove(); toast('Đã đổi mật khẩu.'); resolve(true); }
        catch(e){ showErr(m, e.message); }
      });
    });
  }
  function toast(t){ if(typeof window.toast==='function') try{ return window.toast(t,'success'); }catch(_){} }

  /* ── Danh sách tài khoản + thêm/sửa/khóa/đặt lại ── */
  function manage(db){
    var m = modal('sfAcc','',true);
    function render(){
      var rows = A().list(db), roles = A().manageableRoles(db), ROLES = A().ROLES, me = db.getUser();
      var h = '<div class="mb-3 flex items-center justify-between"><h2 class="text-xl font-extrabold text-parish-blue">Tài khoản</h2>'
        + '<div class="flex gap-2">'+(A().roleOf(me)==='admin'?'<button type="button" data-act="recovery" class="'+BTN+'">Khóa khôi phục</button>':'')+'<button type="button" data-act="add" class="rounded-md bg-parish-blue px-3 py-1.5 text-sm font-bold text-white">+ Thêm tài khoản</button>'
        + '<button type="button" data-act="close" class="'+BTN+'">Đóng</button></div></div>'
        + '<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="border-b-2 border-parish-border text-left"><th class="p-2">Họ tên</th><th class="p-2">Đăng nhập</th><th class="p-2">Vai trò</th><th class="p-2">Trạng thái</th><th class="p-2"></th></tr></thead><tbody>';
      rows.forEach(function(r){
        var self = r.id===me.id;
        h += '<tr class="border-b border-parish-border"><td class="p-2 font-bold">'+esc(r.full_name)+(self?' <span class="text-xs text-muted-foreground">(bạn)</span>':'')+'</td><td class="p-2">'+esc(r.username)+'</td><td class="p-2">'+esc(ROLES[r.role])+'</td>'
          + '<td class="p-2 '+(r.active?'':'font-bold text-parish-danger')+'">'+(r.active?'Hoạt động':'Đã khóa')+(r.must_change_password?' · chờ đổi mật khẩu':'')+'</td><td class="p-2 text-right whitespace-nowrap">';
        if(r.editable){
          h += '<button type="button" data-act="edit" data-id="'+r.id+'" class="'+BTN+'">Sửa</button> <button type="button" data-act="reset" data-id="'+r.id+'" class="'+BTN+'">Đặt lại MK</button>';
          if(!self) h += ' <button type="button" data-act="'+(r.active?'lock':'unlock')+'" data-id="'+r.id+'" class="'+BTN+'">'+(r.active?'Khóa':'Mở khóa')+'</button>';
        }
        h += '</td></tr>';
      });
      h += '</tbody></table></div><div data-msg class="mt-3 hidden text-sm font-bold text-parish-danger"></div><div data-form class="mt-4"></div>';
      m.firstChild.innerHTML = h;
    }
    function roleSelect(sel){
      return '<label class="mb-2 block text-sm font-bold">Vai trò<select name="role" class="'+INPUT+'">'+A().manageableRoles(db).map(function(k){ return '<option value="'+k+'"'+(k===sel?' selected':'')+'>'+esc(A().ROLES[k])+'</option>'; }).join('')+'</select></label>';
    }
    function form(kind, id){
      var p = id ? db.table('profiles').filter(function(r){ return r.id===id; })[0] : {};
      var box = m.querySelector('[data-form]'), title = kind==='add'?'Thêm tài khoản':kind==='edit'?'Sửa tài khoản':'Đặt lại mật khẩu cho '+esc(p.full_name);
      var body = kind==='reset' ? field('password','Mật khẩu tạm (người dùng sẽ phải đổi khi đăng nhập)','text','')
        : field('full_name','Họ tên','text',p.full_name)+field('username','Tên đăng nhập','text',p.username)+field('phone','Điện thoại','tel',p.phone)+roleSelect(A().roleOf(p)||'giao_ly_vien')+(kind==='add'?field('password','Mật khẩu tạm','text',''):'');
      box.innerHTML = '<form class="rounded-lg border-2 border-parish-border p-4"><h3 class="mb-2 font-bold">'+title+'</h3>'+body
        +'<div class="mt-2 flex justify-end gap-2"><button type="button" data-act="cancel" class="'+BTN+'">Hủy</button><button type="submit" class="rounded-md bg-parish-blue px-4 py-1.5 text-sm font-bold text-white">Lưu</button></div></form>';
      var f = box.querySelector('form'); f.elements[0].focus();
      f.addEventListener('submit', async function(ev){
        ev.preventDefault();
        var v = {}; Array.prototype.forEach.call(f.elements, function(e){ if(e.name) v[e.name] = e.value; });
        try{
          if(kind==='add') await A().create(db, v);
          else if(kind==='edit') A().update(db, id, v);
          else await A().resetPassword(db, id, v.password);
          render(); toast(kind==='reset'?'Đã đặt lại mật khẩu.':'Đã lưu.');
        }catch(e){ showErr(m, e.message); }
      });
    }
    m.addEventListener('click', function(ev){
      var b = ev.target.closest('[data-act]'); if(!b) return;
      var act = b.dataset.act, id = b.dataset.id;
      try{
        if(act==='close') m.remove();
        else if(act==='cancel') m.querySelector('[data-form]').innerHTML = '';
        else if(act==='recovery') SfidesRecoveryUI.regenerate(db);
        else if(act==='add'||act==='edit'||act==='reset') form(act, id);
        else if(act==='lock'||act==='unlock'){ A().setActive(db, id, act==='unlock'); render(); }
      }catch(e){ showErr(m, e.message); }
    });
    render();
  }
  window.SfidesAccountsUI = { changePassword:changePassword, manage:manage };
})();
