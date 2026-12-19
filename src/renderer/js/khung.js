/* SFides — khung.js (bước 3.1): dựng khung app (menu trái + thanh đầu trang + vùng nội dung).
 * CHƯA nối chức năng: bước này chỉ tạo giao diện và báo "người dùng chọn mục nào" qua onNavigate().
 * Bước 3.2 sẽ gọi onNavigate → .click() lên nút cũ (data-gl-section, sfSyncBtn, sfAccBtn, sfDevBtn…) mà không đổi bộ xử lý cũ.
 *
 *   var shell = SfidesShell.create(document, { parish:'Giáo xứ …', user:'Nguyễn Văn A', logo:'img/logo.png' });
 *   document.body.appendChild(shell.el);   shell.main  = vùng nội dung để đặt màn hình vào
 *   shell.onNavigate(function(key){ … });  shell.setActive('lop');  shell.setCollapsed(true);
 *   shell.top.tools = chỗ đặt nút sáng/tối, ngôn ngữ (3.3);  shell.setBadge('dangky', 3);  shell.setVisible('taikhoan', false);
 * Mọi chữ hiển thị nằm ở ITEMS / GROUPS (chỗ duy nhất) để bước 4 dịch Việt/Anh. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesShell = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';

  /* Thứ tự theo plan_UX: Lớp Giáo Lý · Sự Kiện · Đăng Ký · Sổ Hộ | Đồng bộ · Tài khoản · Kiểm tra máy · Gởi báo lỗi */
  var GROUPS = [
    { key:'main',  title:'Giáo lý' },
    { key:'tools', title:'Hệ thống' }
  ];
  var ITEMS = [
    { key:'lop',      group:'main',  icon:'book-open',      label:'Lớp Giáo Lý' },
    { key:'sukien',   group:'main',  icon:'flag',           label:'Sự Kiện' },
    { key:'dangky',   group:'main',  icon:'clipboard-list', label:'Đăng Ký' },
    { key:'soho',     group:'main',  icon:'house',          label:'Sổ Hộ' },
    { key:'dongbo',   group:'tools', icon:'refresh-cw',     label:'Đồng bộ' },
    { key:'taikhoan', group:'tools', icon:'users',          label:'Tài khoản' },
    { key:'maytest',  group:'tools', icon:'monitor-check',  label:'Kiểm tra máy' },
    { key:'baoloi',   group:'tools', icon:'bug',            label:'Gởi báo lỗi' }
  ];

  /* Menu người dùng (bấm vào tên ở đầu trang). Chữ hiển thị nằm ở đây để bước 4 dịch. */
  var USER_MENU = [
    { key:'password', icon:'key-round', label:'Đổi mật khẩu' },
    { key:'logout',   icon:'log-out',   label:'Đăng xuất', danger:true }
  ];

  function el(doc, tag, cls, attrs){
    var e = doc.createElement(tag); if(cls) e.className = cls;
    if(attrs) Object.keys(attrs).forEach(function(k){ e.setAttribute(k, attrs[k]); });
    return e;
  }
  function icon(doc, name){ var i = el(doc, 'i', '', { 'data-lucide':name, 'aria-hidden':'true' }); return i; }
  function initials(name){
    var p = String(name||'').trim().split(/\s+/).filter(Boolean);
    if(!p.length) return '?';
    return (p.length===1 ? p[0].slice(0,2) : p[0][0] + p[p.length-1][0]).toUpperCase();
  }

  function create(doc, opts){
    opts = opts || {};
    var items = opts.items || ITEMS, groups = opts.groups || GROUPS;
    var navSubs = [], active = null, buttons = {};

    var shell = el(doc, 'div', 'sf-shell', { id:'sfShell' });

    /* Menu trái */
    var side = el(doc, 'aside', 'sf-side');
    var brand = el(doc, 'div', 'sf-side__brand');
    if(opts.logo){ var lg = el(doc, 'img', 'sf-side__logo', { src:opts.logo, alt:'' }); brand.appendChild(lg); }
    var nm = el(doc, 'span', 'sf-side__name'); nm.textContent = opts.appName || 'SFides'; brand.appendChild(nm);
    side.appendChild(brand);

    var nav = el(doc, 'nav', 'sf-nav', { 'aria-label':'Menu chính' });
    groups.forEach(function(g){
      var gi = items.filter(function(it){ return it.group===g.key; }); if(!gi.length) return;
      var box = el(doc, 'div', 'sf-nav__group', { 'data-nav-group':g.key });
      var t = el(doc, 'p', 'sf-nav__title'); t.textContent = g.title; box.appendChild(t);
      gi.forEach(function(it){
        var b = el(doc, 'button', 'sf-nav__item', { type:'button', 'data-nav':it.key, title:it.label });
        b.appendChild(icon(doc, it.icon));
        var sp = el(doc, 'span', 'sf-nav__label'); sp.textContent = it.label; b.appendChild(sp);
        b.addEventListener('click', function(){ select(it.key, true); });
        buttons[it.key] = b; box.appendChild(b);
      });
      nav.appendChild(box);
    });
    nav.addEventListener('keydown', function(e){
      var k = e.key; if(k!=='ArrowDown' && k!=='ArrowUp' && k!=='Home' && k!=='End') return;
      var list = Array.prototype.filter.call(nav.querySelectorAll('.sf-nav__item'), function(b){ return !b.hidden; });
      if(!list.length) return;
      var i = list.indexOf(doc.activeElement);
      if(k==='Home') i = 0; else if(k==='End') i = list.length-1;
      else if(k==='ArrowDown') i = (i+1) % list.length; else i = (i<=0 ? list.length : i) - 1;
      list[i].focus(); e.preventDefault();
    });
    side.appendChild(nav);
    if(opts.foot){ var ft = el(doc, 'div', 'sf-side__foot'); ft.textContent = opts.foot; side.appendChild(ft); }

    /* Thanh đầu trang */
    var top = el(doc, 'header', 'sf-top');
    var menuBtn = el(doc, 'button', 'sf-btn sf-btn--ghost sf-btn--icon sf-top__menu', { type:'button', 'aria-label':'Thu gọn / mở menu', 'aria-expanded':'true', 'data-shell-toggle':'' });
    menuBtn.appendChild(icon(doc, 'panel-left'));
    var title = el(doc, 'h1', 'sf-top__title');
    var spacer = el(doc, 'div', 'sf-top__spacer');
    var tools = el(doc, 'div', 'sf-top__tools', { 'data-shell-tools':'' });
    /* Chỗ đặt nút ngôn ngữ: có sẵn nhưng ẩn tới bước 4.1 (hệ thống Việt/Anh) */
    var lang = el(doc, 'button', 'sf-btn sf-btn--secondary sf-btn--sm', { type:'button', 'data-shell-lang':'', 'aria-label':'Ngôn ngữ' });
    lang.hidden = true; lang.textContent = '🌐'; tools.appendChild(lang);
    /* Người dùng: bấm mở menu nhỏ */
    var userWrap = el(doc, 'div', 'sf-top__userwrap');
    var user = el(doc, 'button', 'sf-top__user', { type:'button', 'data-shell-user':'', 'aria-haspopup':'menu', 'aria-expanded':'false' });
    var avatar = el(doc, 'span', 'sf-top__avatar', { 'aria-hidden':'true', 'data-no-i18n':'' }), uname = el(doc, 'span', 'sf-top__uname', { 'data-no-i18n':'' });
    var chev = icon(doc, 'chevron-down'); chev.className = 'sf-top__chev';
    user.appendChild(avatar); user.appendChild(uname); user.appendChild(chev);
    var menu = el(doc, 'div', 'sf-menu', { role:'menu', 'aria-label':'Tài khoản' }); menu.hidden = true;
    var menuItems = opts.userMenu || USER_MENU, actSubs = [];
    menuItems.forEach(function(m){
      var b = el(doc, 'button', 'sf-menu__item' + (m.danger ? ' sf-menu__item--danger' : ''), { type:'button', role:'menuitem', 'data-shell-act':m.key });
      b.appendChild(icon(doc, m.icon));
      var s = el(doc, 'span'); s.textContent = m.label; b.appendChild(s);
      b.addEventListener('click', function(){ closeMenu(); actSubs.slice().forEach(function(f){ try{ f(m.key); }catch(_){} }); });
      menu.appendChild(b);
    });
    userWrap.appendChild(user); userWrap.appendChild(menu);
    function openMenu(focusFirst){
      menu.hidden = false; user.setAttribute('aria-expanded', 'true');
      if(focusFirst){ var f = menu.querySelector('.sf-menu__item'); if(f) f.focus(); }
    }
    function closeMenu(back){
      if(menu.hidden) return; menu.hidden = true; user.setAttribute('aria-expanded', 'false'); if(back) user.focus();
    }
    user.addEventListener('click', function(){ if(menu.hidden) openMenu(false); else closeMenu(); });
    user.addEventListener('keydown', function(e){ if(e.key==='ArrowDown'){ openMenu(true); e.preventDefault(); } });
    menu.addEventListener('keydown', function(e){
      var list = Array.prototype.slice.call(menu.querySelectorAll('.sf-menu__item')), i = list.indexOf(doc.activeElement);
      if(e.key==='Escape'){ closeMenu(true); e.preventDefault(); }
      else if(e.key==='ArrowDown'){ list[(i+1) % list.length].focus(); e.preventDefault(); }
      else if(e.key==='ArrowUp'){ list[(i<=0 ? list.length : i) - 1].focus(); e.preventDefault(); }
      else if(e.key==='Tab'){ closeMenu(); }
    });
    doc.addEventListener('click', function(e){ if(!menu.hidden && !userWrap.contains(e.target)) closeMenu(); });
    function onUserAction(f){ actSubs.push(f); return function(){ actSubs = actSubs.filter(function(x){ return x!==f; }); }; }
    [menuBtn, title, spacer, tools, userWrap].forEach(function(n){ top.appendChild(n); });

    /* Vùng nội dung */
    var main = el(doc, 'main', 'sf-main', { id:'sfMain' });
    var content = el(doc, 'div', 'sf-content'); main.appendChild(content);

    /* 8.3 — bàn phím: liên kết "Chuyển tới nội dung chính" (hiện khi nhấn Tab đầu tiên) + Alt+1…Alt+7 mở các mục menu theo thứ tự đang hiện */
    var skip = el(doc, 'a', 'sf-skip', { href:'#sfMain' }); skip.textContent = 'Chuyển tới nội dung chính';
    skip.addEventListener('click', function(e){ e.preventDefault(); main.setAttribute('tabindex', '-1'); main.focus(); });
    main.addEventListener('blur', function(){ main.removeAttribute('tabindex'); });
    shell.appendChild(skip); shell.appendChild(side); shell.appendChild(top); shell.appendChild(main);
    function visibleItems(){ return items.filter(function(it){ return buttons[it.key] && !buttons[it.key].hidden; }); }
    function markShortcuts(){ visibleItems().forEach(function(it, i){ buttons[it.key].setAttribute('aria-keyshortcuts', 'Alt+' + (i+1)); }); }
    doc.addEventListener('keydown', function(e){
      if(!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var m = /^Digit([1-9])$/.exec(e.code || ''); if(!m || !shell.isConnected) return;
      if(doc.querySelector('.sf-modal.is-open')) return;
      var it = visibleItems()[parseInt(m[1], 10) - 1]; if(!it) return;
      e.preventDefault(); select(it.key, true); buttons[it.key].focus();
    });

    function setTitle(main, sub){
      title.textContent = main || '';
      if(sub){ var s = el(doc, 'span', 'sf-top__sub', { 'data-no-i18n':'' }); s.textContent = ' · ' + sub; title.appendChild(s); }
    }
    function setParish(name){ setTitle(name || ''); }
    function setUser(name){ uname.textContent = name || ''; avatar.textContent = initials(name); userWrap.hidden = !name; }
    function setCollapsed(on){
      shell.classList.toggle('sf-shell--rail', !!on);
      menuBtn.setAttribute('aria-expanded', on ? 'false' : 'true');
    }
    function isCollapsed(){ return shell.classList.contains('sf-shell--rail'); }
    menuBtn.addEventListener('click', function(){ setCollapsed(!isCollapsed()); });

    function setActive(key){
      if(!buttons[key]) return false;
      Object.keys(buttons).forEach(function(k){
        if(k===key) buttons[k].setAttribute('aria-current','page'); else buttons[k].removeAttribute('aria-current');
      });
      active = key; return true;
    }
    function select(key, fromUser){
      if(!setActive(key)) return false;
      if(fromUser){ content.classList.remove('sf-view-in'); void content.offsetWidth; content.classList.add('sf-view-in'); } /* 8.5: hiện dần vùng nội dung */
      navSubs.slice().forEach(function(f){ try{ f(key, !!fromUser); }catch(_){} });
      return true;
    }
    function onNavigate(f){ navSubs.push(f); return function(){ navSubs = navSubs.filter(function(x){ return x!==f; }); }; }
    function setVisible(key, on){ if(buttons[key]) buttons[key].hidden = !on; markShortcuts(); }
    function setBadge(key, n){
      var b = buttons[key]; if(!b) return;
      var old = b.querySelector('.sf-nav__badge'); if(old) old.remove();
      if(n){ var s = el(doc, 'span', 'sf-nav__badge'); s.textContent = String(n); b.appendChild(s); }
    }

    try{ /* 8.5: máy yếu (≤ 2 nhân CPU hoặc ≤ 2 GB RAM) → tắt chuyển động */
      var nv = doc.defaultView && doc.defaultView.navigator;
      if(nv && ((nv.hardwareConcurrency && nv.hardwareConcurrency <= 2) || (nv.deviceMemory && nv.deviceMemory <= 2))) doc.documentElement.classList.add('sf-lite');
    }catch(_){}
    markShortcuts();
    setParish(opts.parish); setUser(opts.user);
    if(opts.active) setActive(opts.active);
    if(opts.collapsed) setCollapsed(true);

    return {
      el: shell, side: side, nav: nav, main: content, scroller: main,
      top: { el: top, title: title, tools: tools, user: user, menu: menu, lang: lang, menuButton: menuBtn },
      buttons: buttons, setActive: setActive, getActive: function(){ return active; }, select: select,
      onNavigate: onNavigate, onUserAction: onUserAction, openUserMenu: openMenu, closeUserMenu: closeMenu, setVisible: setVisible, setBadge: setBadge,
      setTitle: setTitle, setParish: setParish, setUser: setUser, setCollapsed: setCollapsed, isCollapsed: isCollapsed
    };
  }

  return { create: create, ITEMS: ITEMS, GROUPS: GROUPS, USER_MENU: USER_MENU, initials: initials };
});
