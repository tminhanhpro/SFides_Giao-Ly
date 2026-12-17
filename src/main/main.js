/* SFides — tiến trình chính của Electron (6.1): cửa sổ, menu tiếng Việt, chống mở trùng.
 * 6.2: sao lưu hằng ngày. Dữ liệu: Windows bản cài → <thư mục cài>\data · bản chạy ngay → <thư mục chứa .exe>\SFides-data (datadir.js)
 * · macOS ~/Library/Application Support/SFides. */
'use strict';
const { app, BrowserWindow, Menu, dialog, session, shell, ipcMain, protocol, net, systemPreferences } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const Store = require('./store');
const SyncDir = require('./syncdir');
const Perm = require('./perm');
const DataDir = require('./datadir');
const Files = require('../renderer/js/files');

app.setName('SFides');
/* Phải đặt trước khóa chống mở trùng (khóa nằm trong thư mục dữ liệu). */
const dataDir = DataDir.pick({ platform: process.platform, packaged: app.isPackaged, env: process.env, execPath: process.execPath, defaultDir: app.getPath('userData') });
if (dataDir.dir !== app.getPath('userData')) app.setPath('userData', dataDir.dir);
const INDEX = path.join(__dirname, '..', 'renderer', 'index.html');
const INDEX_URL = pathToFileURL(INDEX).href;
/* So URL không phân biệt cách mã hóa ký tự (dấu, khoảng trắng, [ ] ' ^) hay hoa/thường ổ đĩa. */
function normUrl(u) { u = String(u).split('#')[0]; try { u = decodeURIComponent(u); } catch (_) {} return u.replace(/\\/g, '/').toLowerCase(); }
function sameIndex(u) { return normUrl(u) === normUrl(INDEX_URL); }
let win = null, store = null, files = null, syncDir = null, saveWarned = false, pending = '';
protocol.registerSchemesAsPrivileged([{ scheme: 'sfides-file', privileges: { stream: true, supportFetchAPI: true } }]);

/* sfides-file://<bucket>/<đường dẫn> → tệp trong thư mục dữ liệu */
function fileKey(url) {
  const rest = String(url).replace(/^sfides-file:\/\//, '').split(/[?#]/)[0].split('/').map(decodeURIComponent);
  return Files.cleanKey(rest[0], rest.slice(1).join('/'));
}
function checkKey(key) {
  const s = String(key), i = s.indexOf('/'), ok = Files.cleanKey(s.slice(0, i), s.slice(i + 1));
  if (i < 1 || ok !== s) throw new Error('Tên tệp không hợp lệ.');
  return ok;
}
function storage() {
  const dir = app.getPath('userData'), fileDir = path.join(dir, 'files');
  store = Store.create(dir);
  files = Files.fsAdapter(fileDir);
  syncDir = SyncDir.create(path.join(dir, 'sync-folder.json'));
  protocol.handle('sfides-file', req => {
    const key = fileKey(req.url);
    return key ? net.fetch(pathToFileURL(path.join(fileDir, ...key.split('/'))).href) : new Response('', { status: 404 });
  });
  const trusted = e => { if (win && e.sender === win.webContents) return; if (!e.senderFrame || !sameIndex(e.senderFrame.url)) throw new Error('Nguồn không hợp lệ.'); };
  const sync = (ch, fn) => ipcMain.on(ch, (e, arg) => {
    try { trusted(e); e.returnValue = { value: fn(arg) }; }
    catch (err) {
      e.returnValue = { error: err.message };
      if (ch === 'db:save' && !saveWarned) { saveWarned = true; dialog.showErrorBox('Không lưu được dữ liệu', err.message + '\nKiểm tra ổ đĩa còn chỗ trống và quyền ghi.'); }
    }
  });
  sync('db:load', () => {
    const r = store.load();
    const warn = r.warning || pending; pending = '';
    if (warn) dialog.showMessageBoxSync({ type: 'warning', title: 'SFides', message: warn });
    return r.text;
  });
  sync('db:save', text => { store.save(text); saveWarned = false; });
  sync('db:backup', () => store.backupNow());
  ipcMain.handle('syncdir:choose', async e => {
    trusted(e);
    const r = await dialog.showOpenDialog(win, { title: 'Chọn thư mục chung (Google Drive / OneDrive / Dropbox)', properties: ['openDirectory', 'createDirectory'] });
    return r.canceled || !r.filePaths[0] ? syncDir.get() : syncDir.set(r.filePaths[0]);
  });
  for (const op of ['get', 'clear', 'list', 'read', 'write', 'remove'])
    ipcMain.handle('syncdir:' + op, (e, a, b) => { trusted(e); return syncDir[op](a, b); });
  for (const op of ['write', 'read', 'remove', 'exists'])
    ipcMain.handle('file:' + op, (e, key, bytes) => { trusted(e); return files[op](checkKey(key), bytes); });
}

/* Hai cửa sổ cùng ghi một kho dữ liệu sẽ đè mất của nhau → chỉ cho chạy một bản. */
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); });
  app.whenReady().then(() => {
    try {
      const moved = DataDir.migrate(dataDir);
      storage(); pending = [dataDir.warning, moved, store.load().warning].filter(Boolean).join('\n\n');
    }
    catch (e) { dialog.showErrorBox('SFides không mở được dữ liệu', e.message); return app.exit(1); }
    if (process.platform === 'darwin' && app.dock) app.dock.setIcon(path.join(__dirname, '..', '..', 'assets', 'logo.png'));
    permissions(); Menu.setApplicationMenu(menu()); createWindow();
  });
  app.on('activate', () => { if (app.isReady() && !BrowserWindow.getAllWindows().length) createWindow(); });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}

/* Chỉ cấp quyền camera (quét QR) cho trang của app. */
function permissions() {
  const mac = process.platform === 'darwin' ? {
    status: () => systemPreferences.getMediaAccessStatus('camera'),
    ask: () => systemPreferences.askForMediaAccess('camera'),
    onDenied: () => dialog.showMessageBox(win, { type: 'info', title: 'SFides', message: 'SFides chưa được dùng camera.',
      detail: 'Mở Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Camera, bật SFides, rồi mở lại SFides.', buttons: ['Đóng'] })
  } : null;
  session.defaultSession.setPermissionRequestHandler((wc, perm, ok, d) => {
    Perm.allowMedia(perm, d.requestingUrl, d.mediaTypes, mac).then(ok, () => ok(false));
  });
  session.defaultSession.setPermissionCheckHandler((wc, perm, origin) => perm === 'media' && Perm.ours(origin));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 850, minWidth: 900, minHeight: 600, show: false, title: 'SFides', icon: path.join(__dirname, '..', '..', 'assets', 'logo.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.on('closed', () => { win = null; });
  /* Không rời khỏi trang app; liên kết web mở bằng trình duyệt của máy. */
  const external = url => { if (/^https?:\/\//i.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url === 'about:blank' || url === '' || url.startsWith('blob:') || url.startsWith('sfides-file:')) return { action: 'allow' };
    external(url); return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => { if (!sameIndex(url)) { e.preventDefault(); external(url); } });
  win.loadFile(INDEX);
}

function about() {
  dialog.showMessageBox(win, { type: 'info', title: 'Giới thiệu', message: 'SFides ' + app.getVersion(), detail: 'Quản lý lớp giáo lý, chạy ngoại tuyến.', buttons: ['Đóng'] });
}

function menu() {
  const sep = { type: 'separator' };
  const mac = process.platform === 'darwin';
  return Menu.buildFromTemplate([
    ...(mac ? [{ label: 'SFides', submenu: [
      { label: 'Giới thiệu SFides', click: about }, sep,
      { role: 'hide', label: 'Ẩn SFides' }, { role: 'hideOthers', label: 'Ẩn các ứng dụng khác' }, { role: 'unhide', label: 'Hiện tất cả' }, sep,
      { role: 'quit', label: 'Thoát SFides' }] }] : []),
    { label: 'Tệp', submenu: [
      { label: 'Sao lưu ngay', click: () => {
        try { const n = store.backupNow(); dialog.showMessageBox(win, { type: 'info', message: n ? 'Đã sao lưu: ' + n : 'Chưa có dữ liệu để sao lưu.', buttons: ['Đóng'] }); }
        catch (e) { dialog.showErrorBox('Không sao lưu được', e.message); }
      } },
      { label: 'Mở thư mục sao lưu', click: () => shell.openPath(store.backupDir) },
      { label: 'Mở thư mục dữ liệu', click: () => shell.openPath(store.dataDir) }, sep,
      mac ? { role: 'close', label: 'Đóng cửa sổ' } : { role: 'quit', label: 'Thoát' }] },
    { label: 'Sửa', submenu: [
      { role: 'undo', label: 'Hoàn tác' }, { role: 'redo', label: 'Làm lại' }, sep,
      { role: 'cut', label: 'Cắt' }, { role: 'copy', label: 'Sao chép' }, { role: 'paste', label: 'Dán' }, { role: 'selectAll', label: 'Chọn tất cả' }] },
    { label: 'Xem', submenu: [
      { role: 'reload', label: 'Tải lại' }, sep,
      { role: 'zoomIn', label: 'Phóng to' }, { role: 'zoomOut', label: 'Thu nhỏ' }, { role: 'resetZoom', label: 'Cỡ gốc' }, sep,
      { role: 'togglefullscreen', label: 'Toàn màn hình' }, { role: 'toggleDevTools', label: 'Công cụ gỡ lỗi' }] },
    ...(mac ? [{ label: 'Cửa sổ', submenu: [{ role: 'minimize', label: 'Thu nhỏ' }, { role: 'zoom', label: 'Phóng cửa sổ' }, sep, { role: 'front', label: 'Đưa tất cả lên trước' }] }] : []),
    { label: 'Trợ giúp', submenu: mac ? [{ label: 'Mở thư mục dữ liệu', click: () => shell.openPath(store.dataDir) }] : [{ label: 'Giới thiệu SFides', click: about }] }
  ]);
}
