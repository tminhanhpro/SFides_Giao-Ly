/* SFides — accounts-ui.js : hộp thoại Tài khoản (quản trị) + Đổi mật khẩu (3.3). */
(function(){
  'use strict';
  var A = function(){ return SfidesAccounts; };
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function showErr(m, text){ var e = m.querySelector('[data-msg]'); e.textContent = text; e.classList.remove('hidden'); e.hidden = false; }

  /* ── Đổi mật khẩu của chính mình. force=true: bắt buộc (sau khi được đặt lại), không đóng được ──
     [7.6c] Hộp #sfPwd dùng hộp thoại chung SfidesModal (6.1), cỡ nhỏ (420 px), là một <form> (trước đây là hộp Tailwind `fixed inset-0`):
     đầu hộp (tiêu đề + ✕), thân (ghi chú bản bắt buộc + 3 ô có nhãn thật), chân cố định (Hủy · Lưu). Lỗi hiện ngay dưới ô (aria-invalid, tiêu điểm vào ô lỗi),
     lỗi khác ở cuối thân [data-msg]; bấm Lưu nhiều lần cùng nhịp chỉ ghi một lần. Bản bắt buộc (force): `locked` — không ✕, không Hủy, Esc và nền mờ không đóng.
     Giữ nguyên: #sfPwd, tên ô old / new / new2, [data-close], [data-msg], A().changeOwnPassword, mọi câu chữ cũ. */
  function pwdField(name, label){
    var id = 'pwd_'+name, d = id+'Err';
    return '<div class="sf-field"><label class="sf-label sf-label--req" for="'+id+'">'+label+'</label>'
      + '<input id="'+id+'" name="'+name+'" type="password" class="sf-input" autocomplete="'+(name==='old'?'current-password':'new-password')+'" aria-required="true" aria-describedby="'+d+'">'
      + '<p class="sf-field__error" id="'+d+'" role="alert" hidden></p></div>';
  }
  function pwdFieldOf(msg){
    if(/hiện tại/.test(msg)) return 'old';
    if(/^Mật khẩu nhập lại/.test(msg)) return 'new2';
    if(/^Mật khẩu/.test(msg)) return 'new';
    return null;
  }
  function changePassword(db, force){
    return new Promise(function(resolve){
      if(document.getElementById('sfPwd')) return resolve(false);   // đang mở rồi: không nhân đôi hộp
      var m = document.createElement('form'), h, busy = false, closed = false, settled = false;
      m.id = 'sfPwd'; m.className = 'sf-modal__box sf-modal--sm pwd'; m.noValidate = true;
      m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-labelledby','sfPwdTitle');
      m.innerHTML = '<header class="sf-modal__header"><h2 id="sfPwdTitle" class="sf-modal__title">Đổi mật khẩu</h2>'
        + (force ? '' : '<button type="button" data-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button>') + '</header>'
        + '<div class="sf-modal__body pwd__body">'
        + (force ? '<p class="sf-field__hint pwd__note">Mật khẩu của bạn do quản trị viên đặt. Hãy đổi sang mật khẩu riêng để tiếp tục.</p>' : '')
        + pwdField('old','Mật khẩu hiện tại') + pwdField('new','Mật khẩu mới (tối thiểu '+A().MIN_PASS+' ký tự)') + pwdField('new2','Nhập lại mật khẩu mới')
        + '<p data-msg class="sf-field__error pwd__msg" role="alert" hidden></p></div>'
        + '<footer class="sf-modal__footer">' + (force ? '' : '<button type="button" data-close class="sf-btn sf-btn--secondary">Hủy</button>')
        + '<button type="submit" class="sf-btn sf-btn--primary">Lưu</button></footer>';
      function finish(v){ if(settled) return; settled = true; resolve(v); }
      function gErr(t){ var e = m.querySelector('[data-msg]'); e.textContent = t || ''; e.hidden = !t; }
      function fErr(name, t){
        var e = m.querySelector('#pwd_'+name+'Err'), i = m.elements[name]; if(!e || !i) return false;
        e.textContent = t || ''; e.hidden = !t;
        if(t) i.setAttribute('aria-invalid','true'); else i.removeAttribute('aria-invalid');
        return true;
      }
      function setBusy(on){ busy = !!on; if(on) m.setAttribute('aria-busy','true'); else m.removeAttribute('aria-busy'); m.querySelectorAll('button').forEach(function(b){ b.disabled = !!on; }); }
      m.addEventListener('input', function(ev){ if(ev.target && ev.target.name) fErr(ev.target.name, ''); gErr(''); });
      m.addEventListener('click', function(ev){ if(ev.target.closest('[data-close]') && !busy) h.close('cancel'); });
      m.addEventListener('submit', async function(ev){
        ev.preventDefault();
        if(busy || closed) return;
        var bad = null; gErr('');
        ['old','new','new2'].forEach(function(n){ fErr(n, ''); if(!m.elements[n].value){ fErr(n, 'Vui lòng điền ô này.'); bad = bad || n; } });
        if(!bad && m.elements.new.value!==m.elements.new2.value){ fErr('new2', 'Mật khẩu nhập lại không khớp.'); bad = 'new2'; }
        if(bad){ m.elements[bad].focus(); return; }
        setBusy(true);
        try{ await A().changeOwnPassword(db, m.elements.old.value, m.elements.new.value); }
        catch(e){
          if(closed) return;
          setBusy(false);
          var msg = (e && e.message) || String(e), n = pwdFieldOf(msg);
          if(n && fErr(n, msg)) m.elements[n].focus(); else gErr(msg);
          return;
        }
        toast('Đã đổi mật khẩu.');
        finish(true);
        if(!closed) h.close('done');
      });
      h = window.SfidesModal.open(m, { focus:'[name=old]', locked: !!force, onClose: function(){ closed = true; finish(false); } });
    });
  }
  function toast(t){ if(typeof window.toast==='function') try{ return window.toast(t,'success'); }catch(_){} }

  /* ── Danh sách tài khoản + thêm/sửa/khóa/đặt lại ──
     [7.6a] Hộp #sfAcc dùng hộp thoại chung SfidesModal (6.1), cỡ lớn (800 px), dựng lúc mở và gỡ lúc đóng (trước đây là hộp Tailwind `fixed inset-0`):
     đầu hộp (tiêu đề + ✕), thân cuộn [data-body] (thanh nút + bảng chung + lỗi chung + vùng biểu mẫu [data-form]), chân cố định (Đóng).
     Vai trò và trạng thái là huy hiệu; nút dòng dùng nút chung. Giữ nguyên: #sfAcc, [data-act=close|add|edit|reset|lock|unlock|recovery|cancel], [data-id], [data-msg], [data-form],
     tên ô của biểu mẫu, A().list / create / update / setActive / resetPassword, mọi câu chữ cũ. Hộp Đổi mật khẩu đã đổi ở 7.6c. */
  var ROLE_BADGE = { admin:'primary', truong_ban_giao_ly:'info', pho_ban_giao_ly:'info', giao_ly_vien:'neutral', huynh_truong:'accent', bhg:'neutral' };
  var B2 = 'sf-btn sf-btn--secondary sf-btn--sm';
  function manage(db){
    if(document.getElementById('sfAcc')) return;           // bấm hai lần không nhân đôi hộp
    var m = document.createElement('div');
    m.id = 'sfAcc'; m.className = 'sf-modal__box sf-modal--lg';
    m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-labelledby','sfAccTitle');
    m.innerHTML = '<header class="sf-modal__header"><h2 id="sfAccTitle" class="sf-modal__title">Tài khoản</h2>'
      + '<button type="button" data-act="close" class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      + '<div class="sf-modal__body" data-body></div>'
      + '<footer class="sf-modal__footer"><button type="button" data-act="close" class="sf-btn sf-btn--secondary">Đóng</button></footer>';
    var body = m.querySelector('[data-body]'), h, closed = false;
    function focusOn(sel){ var e = m.querySelector(sel); if(e) e.focus(); }
    function msgOff(){ var e = m.querySelector('[data-msg]'); if(e){ e.textContent = ''; e.hidden = true; } }
    function render(){
      var rows = A().list(db), ROLES = A().ROLES, me = db.getUser();
      var t = '<div class="acc__bar"><button type="button" data-act="add" class="sf-btn sf-btn--primary">+ Thêm tài khoản</button>'
        + (A().roleOf(me)==='admin' ? '<button type="button" data-act="recovery" class="sf-btn sf-btn--secondary">Khóa khôi phục</button>' : '') + '</div>'
        + '<div class="sf-table-wrap acc__wrap"><table class="sf-table sf-table--striped sf-table--compact sf-table--sticky"><thead><tr><th>Họ tên</th><th>Tên đăng nhập</th><th>Vai trò</th><th>Trạng thái</th><th class="sf-actions">Thao Tác</th></tr></thead><tbody>';
      rows.forEach(function(r){
        var self = r.id===me.id, st = !r.active ? 'danger' : r.must_change_password ? 'warning' : 'success';
        t += '<tr><td class="acc__name"><span data-no-i18n>'+esc(r.full_name)+'</span>'+(self?' <span class="acc__self">(bạn)</span>':'')+'</td><td data-no-i18n>'+esc(r.username)+'</td>'
          + '<td><span class="sf-badge sf-badge--sm sf-badge--'+(ROLE_BADGE[r.role]||'neutral')+'">'+esc(ROLES[r.role])+'</span></td>'
          + '<td><span class="sf-badge sf-badge--sm sf-badge--dot sf-badge--'+st+'">'+(r.active?'Đang hoạt động':'Đã khóa')+(r.must_change_password?' · chờ đổi mật khẩu':'')+'</span></td><td class="sf-actions">';
        if(r.editable){
          t += '<div class="acc__acts"><button type="button" data-act="edit" data-id="'+r.id+'" class="'+B2+'">Sửa</button><button type="button" data-act="reset" data-id="'+r.id+'" class="'+B2+'">Đặt lại MK</button>';
          if(!self) t += r.active ? '<button type="button" data-act="lock" data-id="'+r.id+'" class="'+B2+' sf-btn--danger-soft">Khóa</button>' : '<button type="button" data-act="unlock" data-id="'+r.id+'" class="'+B2+'">Mở khóa</button>';
          t += '</div>';
        }
        t += '</td></tr>';
      });
      t += '</tbody></table></div><p data-msg class="sf-field__error acc__msg" role="alert" hidden></p><div data-form class="acc__form"></div>';
      body.innerHTML = t;
    }
    /* [7.6b] Biểu mẫu Thêm / Sửa / Đặt lại mật khẩu: mục .sf-form-section, lưới 2 cột (1 cột dưới 640 px), mỗi ô có nhãn thật (label for/id acc_<tên>), ô bắt buộc đánh dấu .sf-label--req,
       lỗi hiện ngay dưới ô (aria-invalid + tiêu điểm vào ô lỗi đầu), lỗi khác (quyền…) ở cuối biểu mẫu [data-ferr]; bấm Lưu nhiều lần cùng nhịp chỉ ghi một lần (busy, aria-busy). */
    function fld(name, label, o){
      o = o || {};
      var id = 'acc_'+name, d = id+'Err', ctl;
      ctl = o.select ? '<select id="'+id+'" name="'+name+'" class="sf-select" aria-describedby="'+d+'">'+o.select+'</select>'
        : '<input id="'+id+'" name="'+name+'" type="'+(o.type||'text')+'" value="'+esc(o.val)+'" class="sf-input" autocomplete="off" spellcheck="false"'+(o.req?' aria-required="true"':'')+(o.ro?' readonly aria-readonly="true"':'')+' aria-describedby="'+d+'">';
      return '<div class="sf-field'+(o.wide?' sf-field--wide':'')+'"><label class="sf-label'+(o.req?' sf-label--req':'')+'" for="'+id+'">'+label+'</label>'+ctl+'<p class="sf-field__error" id="'+d+'" role="alert" hidden></p></div>';
    }
    function roleOpts(sel){
      return A().manageableRoles(db).map(function(k){ return '<option value="'+k+'"'+(k===sel?' selected':'')+'>'+esc(A().ROLES[k])+'</option>'; }).join('');
    }
    /* thông báo của accounts.js → ô tương ứng (không khớp thì là lỗi chung) */
    function fieldOf(msg){
      if(/^Nhập họ tên/.test(msg)) return 'full_name';
      if(/^Tên đăng nhập/.test(msg)) return 'username';
      if(/^Mật khẩu/.test(msg)) return 'password';
      if(/vai trò|quản trị viên/.test(msg)) return 'role';
      return null;
    }
    function form(kind, id){
      var p = id ? db.table('profiles').filter(function(r){ return r.id===id; })[0] : {}, me = db.getUser(), self = !!id && String(id)===String(me.id);
      var box = m.querySelector('[data-form]'), title = kind==='add'?'Thêm tài khoản':kind==='edit'?'Sửa tài khoản':'Đặt lại mật khẩu cho <span data-no-i18n>'+esc(p.full_name)+'</span>';
      var fields = kind==='reset' ? fld('password','Mật khẩu tạm (người dùng sẽ phải đổi khi đăng nhập)',{ type:'text', req:true, wide:true })
        : fld('full_name','Họ tên',{ val:p.full_name, req:true })+fld('username','Tên đăng nhập',{ val:p.username, req:true, ro:self })+fld('phone','Điện thoại',{ type:'tel', val:p.phone })
          +fld('role','Vai trò',{ select:roleOpts(A().roleOf(p)||'giao_ly_vien') })+(kind==='add'?fld('password','Mật khẩu tạm',{ type:'text', req:true, wide:true }):'');
      box.innerHTML = '<section class="sf-form-section acc__sec" aria-labelledby="accFT"><h3 class="sf-form-section__title" id="accFT">'+title+'</h3>'
        + '<form class="sf-form-grid acc__f" novalidate>'+fields
        + '<div class="sf-field sf-field--wide acc__facts"><button type="submit" class="sf-btn sf-btn--primary">Lưu</button><button type="button" data-act="cancel" class="sf-btn sf-btn--secondary">Hủy</button></div></form>'
        + '<p data-ferr class="sf-field__error acc__ferr" role="alert" hidden></p></section>';
      var f = box.querySelector('form'), ferr = box.querySelector('[data-ferr]'), busy = false;
      function gErr(t){ ferr.textContent = t || ''; ferr.hidden = !t; }
      function fErr(name, t){
        var e = f.querySelector('#acc_'+name+'Err'), i = f.elements[name]; if(!e || !i) return false;
        e.textContent = t || ''; e.hidden = !t;
        if(t) i.setAttribute('aria-invalid','true'); else i.removeAttribute('aria-invalid');
        return true;
      }
      function setBusy(on){ busy = !!on; if(on) f.setAttribute('aria-busy','true'); else f.removeAttribute('aria-busy'); f.querySelectorAll('button').forEach(function(b){ b.disabled = !!on; }); }
      f.elements[0].focus();
      f.addEventListener('input', function(ev){ if(ev.target && ev.target.name) fErr(ev.target.name, ''); gErr(''); });
      f.addEventListener('submit', async function(ev){
        ev.preventDefault();
        if(busy || closed) return;
        var v = {}, bad = null; gErr('');
        Array.prototype.forEach.call(f.elements, function(e){ if(e.name){ v[e.name] = e.value; fErr(e.name, ''); } });
        (kind==='reset' ? ['password'] : kind==='add' ? ['full_name','username','password'] : ['full_name','username']).forEach(function(n){
          if(n==='password' ? !v[n] : !String(v[n]||'').trim()){ fErr(n, 'Vui lòng điền ô này.'); bad = bad || n; }
        });
        if(bad){ f.elements[bad].focus(); return; }
        setBusy(true);
        try{
          if(kind==='add') await A().create(db, v);
          else if(kind==='edit') A().update(db, id, v);
          else await A().resetPassword(db, id, v.password);
        }catch(e){
          if(closed) return;
          setBusy(false);
          var msg = (e && e.message) || String(e), n = fieldOf(msg);
          if(n && fErr(n, msg)) f.elements[n].focus(); else gErr(msg);
          return;
        }
        toast(kind==='reset'?'Đã đặt lại mật khẩu.':'Đã lưu.');
        if(closed) return;
        render();
        focusOn(kind==='add' ? '[data-act=add]' : '[data-act='+kind+'][data-id="'+id+'"]');
      });
    }
    m.addEventListener('click', function(ev){
      var b = ev.target.closest('[data-act]'); if(!b) return;
      var act = b.dataset.act, id = b.dataset.id;
      msgOff();
      try{
        if(act==='close') h.close('x');
        else if(act==='cancel'){ m.querySelector('[data-form]').innerHTML = ''; focusOn('[data-act=add]'); }
        else if(act==='recovery') SfidesRecoveryUI.regenerate(db);
        else if(act==='add'||act==='edit'||act==='reset') form(act, id);
        else if(act==='lock'||act==='unlock'){ A().setActive(db, id, act==='unlock'); render(); focusOn('[data-act='+(act==='lock'?'unlock':'lock')+'][data-id="'+id+'"]'); }
      }catch(e){ showErr(m, e.message); }
    });
    render();
    h = window.SfidesModal.open(m, { focus:'[data-act=add]', onClose: function(){ closed = true; } });
  }
  window.SfidesAccountsUI = { changePassword:changePassword, manage:manage };
})();
