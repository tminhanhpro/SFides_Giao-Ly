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
