/* SFides — khung-app.js (bước 3.2): gắn khung mới (khung.js) vào app thật sau khi đăng nhập.
 * Nguyên tắc: KHÔNG sửa bộ xử lý cũ. Nút cũ (#glTopTabs [data-gl-section], #sfSyncBtn, #sfAccBtn, #sfDevBtn, #sfPwdBtn, #sfLogout)
 * vẫn còn trong trang, chỉ ẩn bằng class .sf-legacy; menu mới gọi .click() lên chúng.
 * Mục đang chọn được đồng bộ theo MỌI cú bấm vào [data-gl-section] (kể cả mã khác gọi .click(), vd. may-test.js). */
(function(){
  'use strict';
  var D = document, SECTIONS = ['lop', 'sukien', 'dangky'];
  var ACTIONS = { dongbo:'#sfSyncBtn', taikhoan:'#sfAccBtn', maytest:'#sfDevBtn' };
  var mounted = null;

  /* " v0.1.0" — số phiên bản lấy từ app (Electron); chạy ngoài Electron (kiểm thử) thì chỉ hiện "SFides" */
  function version(){ try{ var v = window.sfApp && window.sfApp.version(); return v ? ' v' + v : ''; }catch(_){ return ''; } }
  /* Tiêu đề cửa sổ: "SFides - Quản Lý Lớp Giáo Lý" (English: "SFides - Catechism Class Management"), đổi theo ngôn ngữ */
  var TITLE = 'SFides - Quản Lý Lớp Giáo Lý';
  function appTitle(){
    function paint(){
      var en = window.SFIDES && SFIDES.ui && SFIDES.ui.get().lang === 'en' && window.SfidesI18n;
      D.title = en ? SfidesI18n.translate(TITLE) : TITLE;
    }
    paint();
    if(window.SFIDES && SFIDES.ui && SFIDES.ui.onChange) SFIDES.ui.onChange(function(n, b){ if(n.lang !== b.lang) paint(); });
  }
  function legacy(sel){ return D.querySelector(sel); }
  function mkBtn(cls, text, attrs){
    var b = D.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text;
    Object.keys(attrs||{}).forEach(function(k){ b.setAttribute(k, attrs[k]); }); return b;
  }

  function mount(user, db){
    if(mounted) return mounted;
    var Shell = window.SfidesShell; if(!Shell) return null;
    var cfg = (db.table('parish_configs').filter(function(r){ return String(r.id)==='1'; })[0]) || {};
    var shell = Shell.create(D, { parish: cfg.parish_name || '', user: user.full_name || user.username, logo: 'img/logo.png', foot: 'SFides' + version(), active: 'lop' });
    appTitle();
    var label = {}; Shell.ITEMS.forEach(function(i){ label[i.key] = i.label; });
    function title(key){ shell.setTitle(label[key] || '', cfg.parish_name || ''); }
    title('lop');

    /* 1. chuyển nội dung cũ vào vùng nội dung mới (giữ nguyên phần tử, id, bộ xử lý) */
    var oldMain = D.querySelector('body > main');
    if(oldMain){ while(oldMain.firstChild) shell.main.appendChild(oldMain.firstChild); oldMain.remove(); }
    D.body.insertBefore(shell.el, D.body.firstChild);

    /* 2. ẩn thanh người dùng cũ, tiêu đề cũ và hàng tab cũ (nút vẫn còn để gọi .click()) */
    var bar = D.getElementById('sfUserBar'); if(bar) bar.classList.add('sf-legacy');
    var tabs = D.getElementById('glTopTabs');
    if(tabs){ tabs.classList.add('sf-legacy'); var head = tabs.previousElementSibling; if(head && head.querySelector('h1')) head.classList.add('sf-legacy'); }

    /* 3. mục menu → nút cũ */
    function press(sel){ var b = legacy(sel); if(b) b.click(); }
    shell.onNavigate(function(key){
      if(SECTIONS.indexOf(key) >= 0){ press('#glTopTabs [data-gl-section="' + key + '"]'); return; }
      /* hành động mở hộp thoại: mục đang xem giữ nguyên */
      var keep = current; shell.setActive(keep);
      if(key === 'baoloi'){ if(window.SfidesBugReport) window.SfidesBugReport.open(); return; }
      if(ACTIONS[key]) press(ACTIONS[key]);
    });
    var current = 'lop';
    D.addEventListener('click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('#glTopTabs [data-gl-section]') : null; if(!b) return;
      var k = b.getAttribute('data-gl-section'); if(SECTIONS.indexOf(k) < 0) return;
      current = k; shell.setActive(k); title(k);
    });

    /* 4. mục chỉ hiện khi nút cũ có (theo vai trò): Đồng bộ, Tài khoản; Đăng Ký theo dkglVisible(); Sổ Hộ chưa có màn hình trong app */
    function sync(){
      Object.keys(ACTIONS).forEach(function(k){ shell.setVisible(k, !!legacy(ACTIONS[k])); });
      var dk = legacy('#glTopTabs [data-gl-section="dangky"]'); shell.setVisible('dangky', !!dk && !dk.classList.contains('hidden'));
      shell.setVisible('soho', false);
    }
    sync(); setInterval(sync, 1500);

    /* 5. đầu trang: nút sáng/tối + menu người dùng (Đổi mật khẩu, Đăng xuất) → nút cũ; nút ngôn ngữ có chỗ sẵn, ẩn tới bước 4.1 */
    var tb = mkBtn('sf-btn sf-btn--secondary sf-btn--sm', '', { 'data-shell-act':'theme' });
    if(window.SFIDES && SFIDES.theme){ SFIDES.theme.bindButton(tb); shell.top.tools.appendChild(tb); }
    if(window.SFIDES && SFIDES.i18n) SFIDES.i18n.bindButton(shell.top.lang);
    shell.onUserAction(function(k){
      if(k==='password') press('#sfPwdBtn'); else if(k==='logout') press('#sfLogout');
    });

    if(window.lucide && lucide.createIcons) lucide.createIcons();
    mounted = shell; window.SfidesShellApp.shell = shell; return shell;
  }
  window.SfidesShellApp = { mount: mount, shell: null };
})();
