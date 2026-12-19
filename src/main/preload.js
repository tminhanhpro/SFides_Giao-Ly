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
contextBridge.exposeInMainWorld('sfSyncDir', {
  get: () => ipcRenderer.invoke('syncdir:get'),
  choose: () => ipcRenderer.invoke('syncdir:choose'),
  clear: () => ipcRenderer.invoke('syncdir:clear'),
  list: () => ipcRenderer.invoke('syncdir:list'),
  read: name => ipcRenderer.invoke('syncdir:read', name),
  write: (name, bytes) => ipcRenderer.invoke('syncdir:write', name, bytes),
  remove: name => ipcRenderer.invoke('syncdir:remove', name)
});
/* 4.6.3 — báo cho tiến trình chính biết ngôn ngữ đang dùng để menu và hộp thoại hệ thống đổi theo */
contextBridge.exposeInMainWorld('sfLang', { set: lang => ipcRenderer.send('ui:lang', lang) });
/* 8.8.6 — nút nổi "Thoát toàn màn hình" (chỉ hiện khi cửa sổ đang toàn màn hình; trong chế độ này thanh menu tự ẩn nên không có nút nào để thoát).
 * Chữ nút do tiến trình chính gửi sang (đã theo ngôn ngữ đang dùng). */
ipcRenderer.on('win:fullscreen', (_e, on, label) => {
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
