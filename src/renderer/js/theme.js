/* SFides — theme.js (bước 1.4): áp chế độ sáng/tối lên toàn app + nút đổi.
 * Nguồn sự thật là SFIDES.ui (bước 1.3): theme = 'system' | 'light' | 'dark'.
 *   system → theo máy (prefers-color-scheme), tự đổi khi Windows/macOS đổi chế độ.
 *   light/dark → người dùng đã chọn bằng nút, được nhớ trong dữ liệu app.
 * Áp bằng cách gắn/gỡ class "dark" trên <html> (bộ màu ở tokens.css + goc.css đã dùng sẵn html.dark).
 * Khi in / xuất PDF luôn về nền sáng rồi trả lại chế độ cũ. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesTheme = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';

  /* env: { root: <html>, mql: MediaQueryList|null, win: window|null } — truyền vào để test được không cần trình duyệt */
  function create(ui, env){
    env = env || {};
    var html = env.root, mql = env.mql || null, printing = false, subs = [];

    function effective(){
      var t = ui.get().theme;
      if(t==='system') return (mql && mql.matches) ? 'dark' : 'light';
      return t;
    }
    function apply(){
      var mode = printing ? 'light' : effective();
      if(html){
        if(mode==='dark') html.classList.add('dark'); else html.classList.remove('dark');
        html.setAttribute('data-theme', mode);
      }
      subs.slice().forEach(function(f){ try{ f(mode); }catch(_){} });
      return mode;
    }
    function toggle(){ return ui.set({ theme: effective()==='dark' ? 'light' : 'dark' }); }
    function useSystem(){ return ui.set({ theme:'system' }); }
    function onApply(f){ subs.push(f); return function(){ subs = subs.filter(function(x){ return x!==f; }); }; }

    /* Nút đổi: bấm = đổi sáng↔tối; Shift+bấm = quay về "theo máy". Nút hiện chế độ đang dùng (icon, không chữ); tên việc sẽ làm nằm ở title/aria-label. */
    function bindButton(btn){
      function paint(mode){
        var toDark = mode!=='dark';
        btn.textContent = toDark ? '☀️' : '🌙'; /* chỉ icon, không chữ: hiện chế độ ĐANG DÙNG, bấm để đổi sang chế độ kia; viên thuốc do CSS [data-theme-now] */
        btn.title = (toDark ? 'Chuyển sang chế độ tối' : 'Chuyển sang chế độ sáng') + ' (giữ Shift khi bấm: theo máy)';
        btn.setAttribute('aria-label', toDark ? 'Chuyển sang chế độ tối' : 'Chuyển sang chế độ sáng');
        btn.setAttribute('data-theme-now', mode);
      }
      btn.addEventListener('click', function(e){ if(e && e.shiftKey) useSystem(); else toggle(); });
      var off = onApply(function(mode){
        if(btn.isConnected===false){ off(); return; }
        paint(mode);
      });
      paint(effective());
      return off;
    }

    ui.onChange(apply);
    if(mql){
      var h = function(){ apply(); };
      if(mql.addEventListener) mql.addEventListener('change', h); else if(mql.addListener) mql.addListener(h);
    }
    if(env.win && env.win.addEventListener){
      env.win.addEventListener('beforeprint', function(){ printing = true; apply(); });
      env.win.addEventListener('afterprint', function(){ printing = false; apply(); });
    }
    apply();
    return { effective:effective, apply:apply, toggle:toggle, useSystem:useSystem, bindButton:bindButton, onApply:onApply };
  }

  function attach(ui, win){
    var mql = null;
    try{ mql = win.matchMedia ? win.matchMedia('(prefers-color-scheme: dark)') : null; }catch(_){}
    return create(ui, { root: win.document.documentElement, mql: mql, win: win });
  }
  return { create:create, attach:attach };
});
