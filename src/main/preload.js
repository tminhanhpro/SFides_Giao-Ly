/* SFides — cầu nối trang ↔ tiến trình chính (6.2). */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
function sync(ch, arg) { const r = ipcRenderer.sendSync(ch, arg); if (r && r.error) throw new Error(r.error); return r && r.value; }
contextBridge.exposeInMainWorld('sfDisk', {
  load: () => sync('db:load'),
  save: text => sync('db:save', text),
  backup: () => sync('db:backup'),
  write: (key, bytes) => ipcRenderer.invoke('file:write', key, bytes),
  read: key => ipcRenderer.invoke('file:read', key),
  remove: key => ipcRenderer.invoke('file:remove', key),
  exists: key => ipcRenderer.invoke('file:exists', key)
});
/* Số phiên bản app (hiện ở góc dưới trái menu) */
contextBridge.exposeInMainWorld('sfApp', {
  version: () => sync('app:version'),
  /* đóng cửa sổ: tiến trình chính báo trước, trang ghi gói đồng bộ xong thì gọi closeReady() */
  onBeforeClose: cb => { ipcRenderer.on('app:before-close', () => { try { cb(); } catch (_) { ipcRenderer.send('app:close-ready'); } }); },
  closeReady: () => ipcRenderer.send('app:close-ready')
});
contextBridge.exposeInMainWorld('sfSyncDir', {
  get: () => ipcRenderer.invoke('syncdir:get'),
  choose: () => ipcRenderer.invoke('syncdir:choose'),
  clear: () => ipcRenderer.invoke('syncdir:clear'),
  status: () => ipcRenderer.invoke('syncdir:status'),
  list: () => ipcRenderer.invoke('syncdir:list'),
  read: name => ipcRenderer.invoke('syncdir:read', name),
  write: (name, bytes) => ipcRenderer.invoke('syncdir:write', name, bytes),
  remove: name => ipcRenderer.invoke('syncdir:remove', name),
  open: () => ipcRenderer.invoke('syncdir:open')
});
/* Gởi báo lỗi — lưu file lỗi / mở nhóm hỗ trợ (địa chỉ nhóm nằm trong main, trang chỉ gửi khóa 'zalo' | 'face') */
contextBridge.exposeInMainWorld('sfBug', {
  save: extra => ipcRenderer.invoke('baoloi:save', extra),
  open: key => ipcRenderer.invoke('baoloi:open', key)
});
/* 4.6.3 — báo cho tiến trình chính biết ngôn ngữ đang dùng để menu và hộp thoại hệ thống đổi theo */
contextBridge.exposeInMainWorld('sfLang', { set: lang => ipcRenderer.send('ui:lang', lang) });
/* 8.8.6 — nút nổi "Thoát toàn màn hình" (chỉ hiện khi cửa sổ đang toàn màn hình; trong chế độ này thanh menu tự ẩn nên không có nút nào để thoát).
 * Chữ nút do tiến trình chính gửi sang (đã theo ngôn ngữ đang dùng). */
ipcRenderer.on('win:fullscreen', (_e, on, label) => {
  document.documentElement.style.setProperty('--sf-mb-h', on ? '0px' : '44px'); document.documentElement.classList.toggle('sf-mb-off', !!on);
  let b = document.getElementById('sfExitFullscreen');
  if (!on) { if (b) b.remove(); return; }
  if (!b) {
    b = document.createElement('button'); b.id = 'sfExitFullscreen'; b.type = 'button'; b.setAttribute('data-no-i18n', '');
    b.style.cssText = 'position:fixed;top:10px;right:10px;z-index:2147483647;padding:8px 14px;border-radius:8px;border:1px solid rgba(255,255,255,.55);background:rgba(15,23,42,.92);color:#fff;font:600 14px/1.2 system-ui,Segoe UI,sans-serif;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.4)';
    b.addEventListener('click', () => ipcRenderer.send('win:exit-fullscreen'));
    (document.body || document.documentElement).appendChild(b);
  }
  b.textContent = '⤡ ' + label; b.title = label;
});

/* Thanh menu chữ to cho Windows/Linux (menu hệ thống của Windows không chỉnh được cỡ chữ).
 * Nội dung menu do tiến trình chính gửi sang (đã theo ngôn ngữ); bấm mục nào thì báo lại để chạy mục đó. macOS dùng menu hệ thống nên bỏ qua. */
if (process.platform !== 'darwin') window.addEventListener('DOMContentLoaded', () => {
  const H = 44, css = document.createElement('style');
  css.textContent =
    ':root{--sf-mb-h:' + H + 'px}html{padding-top:var(--sf-mb-h);box-sizing:border-box}' +
    '.sf-shell{height:calc(100vh - var(--sf-mb-h))!important}main.min-h-dvh{min-height:calc(100dvh - var(--sf-mb-h))!important}' +
    '#sfMenuBar{position:fixed;top:0;left:0;right:0;z-index:2147483000;height:var(--sf-mb-h);box-sizing:border-box;display:flex;align-items:stretch;gap:2px;padding:0 8px;' +
    'background:var(--surface,#fff);color:var(--text,#1e293b);border-bottom:1px solid var(--border,#e2e8f0);font:600 18px/1 "Segoe UI",system-ui,sans-serif;user-select:none}' +
    '#sfMenuBar .sfmb-top{display:flex;align-items:center;padding:0 16px;margin:5px 0;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;cursor:pointer}' +
    '#sfMenuBar .sfmb-top:hover,#sfMenuBar .sfmb-top[aria-expanded="true"]{background:var(--surface-muted,#f1f5f9)}' +
    '#sfMenuBar .sfmb-top:focus-visible,#sfMenuBar .sfmb-it:focus-visible{outline:2px solid var(--focus-ring,#2563eb);outline-offset:-2px}' +
    '#sfMenuBar .sfmb-pop{position:absolute;top:calc(100% - 3px);min-width:260px;padding:6px;box-sizing:border-box;background:var(--surface,#fff);border:1px solid var(--border,#e2e8f0);border-radius:10px;box-shadow:0 8px 24px rgba(15,23,42,.22)}' +
    '#sfMenuBar .sfmb-pop[hidden]{display:none}' +
    '#sfMenuBar .sfmb-it{display:flex;align-items:center;justify-content:space-between;gap:28px;width:100%;box-sizing:border-box;min-height:40px;padding:0 14px;border:0;border-radius:6px;background:transparent;color:inherit;font:500 15px/1.2 "Segoe UI",system-ui,sans-serif;text-align:left;white-space:nowrap;cursor:pointer}' +
    '#sfMenuBar .sfmb-it:hover:not(:disabled){background:var(--primary-soft,#eff6ff);color:var(--primary-text,#1e3a8a)}#sfMenuBar .sfmb-it:disabled{opacity:.45;cursor:default}' +
    '#sfMenuBar .sfmb-ac{color:var(--text-muted,#566478);font-size:13px;font-weight:400}' +
    '#sfMenuBar .sfmb-sep{height:1px;margin:5px 4px;background:var(--border,#e2e8f0)}' +
    '.sf-mb-off #sfMenuBar{display:none}@media print{#sfMenuBar{display:none!important}html{padding-top:0!important}}';
  document.head.appendChild(css);
  const bar = document.createElement('div'); bar.id = 'sfMenuBar'; bar.setAttribute('data-no-i18n', ''); bar.setAttribute('role', 'menubar');
  document.body.appendChild(bar);
  let data = [], open = -1;
  const tops = () => Array.from(bar.querySelectorAll('.sfmb-top'));
  function close(back) { if (open < 0) return; const t = tops()[open]; bar.querySelectorAll('.sfmb-pop').forEach(p => { p.hidden = true; }); tops().forEach(b => b.setAttribute('aria-expanded', 'false')); open = -1; if (back && t) t.focus(); }
  function show(i, focusFirst) {
    close(false); open = i; const b = tops()[i], p = bar.querySelectorAll('.sfmb-pop')[i]; if (!b || !p) return;
    b.setAttribute('aria-expanded', 'true'); p.hidden = false; p.style.left = b.offsetLeft + 'px';
    if (focusFirst) { const f = p.querySelector('.sfmb-it:not(:disabled)'); if (f) f.focus(); }
  }
  function render() {
    bar.textContent = '';
    data.forEach((m, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sfmb-top'; b.textContent = m.label; b.setAttribute('role', 'menuitem'); b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
      const p = document.createElement('div'); p.className = 'sfmb-pop'; p.setAttribute('role', 'menu'); p.hidden = true;
      m.items.forEach((it, j) => {
        if (it.sep) { const s = document.createElement('div'); s.className = 'sfmb-sep'; s.setAttribute('role', 'separator'); p.appendChild(s); return; }
        const x = document.createElement('button'); x.type = 'button'; x.className = 'sfmb-it'; x.setAttribute('role', 'menuitem'); x.disabled = !it.enabled;
        const l = document.createElement('span'); l.textContent = it.label; x.appendChild(l);
        if (it.accel) { const a = document.createElement('span'); a.className = 'sfmb-ac'; a.textContent = it.accel; x.appendChild(a); }
        x.addEventListener('click', () => { close(false); ipcRenderer.send('menu:run', i, j); });
        p.appendChild(x);
      });
      /* giữ nguyên ô đang gõ / vùng đang chọn để Cắt, Sao chép, Dán hoạt động */
      b.addEventListener('mousedown', e => e.preventDefault()); p.addEventListener('mousedown', e => e.preventDefault());
      b.addEventListener('click', () => { if (open === i) close(false); else show(i, false); });
      b.addEventListener('mouseenter', () => { if (open >= 0 && open !== i) show(i, false); });
      b.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { show(i, true); e.preventDefault(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const t = tops(), k = (i + (e.key === 'ArrowRight' ? 1 : t.length - 1)) % t.length; t[k].focus(); if (open >= 0) show(k, false); e.preventDefault(); } });
      p.addEventListener('keydown', e => {
        const L = Array.from(p.querySelectorAll('.sfmb-it:not(:disabled)')), k = L.indexOf(document.activeElement);
        if (e.key === 'Escape') { close(true); e.preventDefault(); }
        else if (e.key === 'ArrowDown') { L[(k + 1) % L.length].focus(); e.preventDefault(); }
        else if (e.key === 'ArrowUp') { L[(k + L.length - 1) % L.length].focus(); e.preventDefault(); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const t = tops(), n = (i + (e.key === 'ArrowRight' ? 1 : t.length - 1)) % t.length; show(n, true); e.preventDefault(); }
      });
      bar.appendChild(b); bar.appendChild(p);
    });
  }
  const load = () => ipcRenderer.invoke('menu:get').then(d => { data = Array.isArray(d) ? d : []; open = -1; render(); }).catch(() => { });
  document.addEventListener('mousedown', e => { if (open >= 0 && !bar.contains(e.target)) close(false); }, true);
  window.addEventListener('blur', () => close(false));
  ipcRenderer.on('menu:changed', load); load();
});
