/* SFides — tiến trình chính của Electron (6.1): cửa sổ, menu tiếng Việt, chống mở trùng.
 * 6.2: sao lưu hằng ngày. Dữ liệu: Windows bản cài → <thư mục cài>\data · bản chạy ngay → <thư mục chứa .exe>\SFides-data (datadir.js)
 * · macOS ~/Library/Application Support/SFides. */
'use strict';
const { app, BrowserWindow, Menu, dialog, session, shell, ipcMain, protocol, net, systemPreferences } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const Store = require('./store');
const SyncDir = require('./syncdir');
const Perm = require('./perm');
const DataDir = require('./datadir');
const Files = require('../renderer/js/files');
const NgonNgu = require('./ngon-ngu');
const MenuMau = require('./menu');
const CapNhat = require('./capnhat');
const BaoLoi = require('./baoloi');

app.setName('SFides');
/* Phải đặt trước khóa chống mở trùng (khóa nằm trong thư mục dữ liệu). */
const dataDir = DataDir.pick({ platform: process.platform, packaged: app.isPackaged, env: process.env, execPath: process.execPath, defaultDir: app.getPath('userData') });
if (dataDir.dir !== app.getPath('userData')) app.setPath('userData', dataDir.dir);
const INDEX = path.join(__dirname, '..', 'renderer', 'index.html');
const INDEX_URL = pathToFileURL(INDEX).href;
/* So URL không phân biệt cách mã hóa ký tự (dấu, khoảng trắng, [ ] ' ^) hay hoa/thường ổ đĩa. */
function normUrl(u) { u = String(u).split('#')[0]; try { u = decodeURIComponent(u); } catch (_) {} return u.replace(/\\/g, '/').toLowerCase(); }
function sameIndex(u) { return normUrl(u) === normUrl(INDEX_URL); }
let mainLog = [], curMenu = null, capNhat = null, win = null, store = null, files = null, syncDir = null, saveWarned = false, pending = '';
/* 4.6.3 — ngôn ngữ của menu và hộp thoại hệ thống (đọc từ dữ liệu khi mở; trang báo lại khi đổi bằng nút 🌐) */
const L = NgonNgu.create('vi');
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
      if (ch === 'db:save' && !saveWarned) { saveWarned = true; dialog.showErrorBox(L.t('Không lưu được dữ liệu'), L.tr(err.message) + '\n' + L.t('Kiểm tra ổ đĩa còn chỗ trống và quyền ghi.')); }
    }
  });
  sync('db:load', () => {
    const r = store.load();
    const warn = r.warning || pending; pending = '';
    if (warn) dialog.showMessageBoxSync({ type: 'warning', title: 'SFides', message: L.tr(warn) });
    return r.text;
  });
  sync('app:version', () => app.getVersion());
  sync('db:save', text => { store.save(text); saveWarned = false; });
  sync('db:backup', () => store.backupNow());
  ipcMain.handle('syncdir:choose', async e => {
    trusted(e);
    const r = await dialog.showOpenDialog(win, { title: L.t('Chọn thư mục chung (Google Drive / OneDrive / Dropbox)'), properties: ['openDirectory', 'createDirectory'] });
    return r.canceled || !r.filePaths[0] ? syncDir.get() : syncDir.set(r.filePaths[0]);
  });
  /* 8.8.6 — toàn màn hình: thanh menu tự ẩn nên trang hiện nút nổi "Thoát toàn màn hình"; bấm nút → thoát (cùng tác dụng F11) */
  ipcMain.on('win:exit-fullscreen', e => { try { trusted(e); if (win) win.setFullScreen(false); } catch (_) { } });
  /* 4.6.3 — trang báo ngôn ngữ đang dùng (vi | en) → dựng lại menu */
  ipcMain.on('ui:lang', (e, lang) => { try { trusted(e); if (L.set(lang)) { Menu.setApplicationMenu(menu()); giauMenuHeThong(); if (win && !win.isDestroyed()) win.webContents.send('menu:changed'); } } catch (_) { } });
  /* Windows/Linux: thanh menu vẽ trong cửa sổ (chữ to, dễ bấm) — trang xin nội dung menu và báo mục được bấm; mục chạy bằng chính MenuItem của menu thật */
  ipcMain.handle('menu:get', e => {
    trusted(e);
    const acc = it => { try { const a = it.accelerator || (it.getDefaultRoleAccelerator && it.getDefaultRoleAccelerator()) || ''; return String(a).replace(/CommandOrControl|CmdOrCtrl|Control/g, 'Ctrl'); } catch (_) { return ''; } };
    return curMenu ? curMenu.items.map(top => ({ label: top.label, items: (top.submenu ? top.submenu.items : []).map(it => ({ label: it.label, sep: it.type === 'separator', accel: acc(it), enabled: it.enabled !== false })) })) : [];
  });
  ipcMain.on('menu:run', (e, i, j) => {
    try {
      trusted(e); if (!curMenu || !win || win.isDestroyed() || !Number.isInteger(i) || !Number.isInteger(j)) return;
      const top = curMenu.items[i], it = top && top.submenu && top.submenu.items[j];
      if (it && it.type !== 'separator' && it.enabled !== false) it.click(undefined, win, win.webContents);
    } catch (_) { }
  });
  /* Gởi báo lỗi: trang xin lưu file lỗi (thông tin máy + nhật ký lỗi gần đây) hoặc mở nhóm Zalo / Facebook; địa chỉ nhóm cố định trong baoloi.js, trang chỉ gửi khóa 'zalo' | 'face' */
  ipcMain.handle('baoloi:save', async (e, extra) => {
    trusted(e);
    try {
      const x = extra && typeof extra === 'object' ? extra : {};
      const text = BaoLoi.build({ time: new Date(), version: app.getVersion(), electron: process.versions.electron, chrome: process.versions.chrome, node: process.versions.node,
        platform: process.platform, arch: process.arch, os: require('os').release(), lang: L.lang && L.lang(), memMb: Math.round(process.memoryUsage().rss / 1048576),
        mainLog, pageLog: x.pageLog, maytest: x.maytest });
      const r = await dialog.showSaveDialog(win, { title: L.t('Lưu file báo lỗi'), defaultPath: BaoLoi.suggestedName(new Date()), filters: [{ name: L.t('Tệp văn bản'), extensions: ['txt'] }] });
      if (r.canceled || !r.filePath) return { canceled: true };
      fs.writeFileSync(r.filePath, '\ufeff' + text, 'utf8');
      return { ok: true, lines: mainLog.length };
    } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle('baoloi:open', async (e, key) => {
    trusted(e);
    const url = Object.prototype.hasOwnProperty.call(BaoLoi.LINKS, key) ? BaoLoi.LINKS[key] : '';
    if (!url) return { error: 'Nguồn không hợp lệ.' };
    try { await shell.openExternal(url); return { ok: true }; } catch (err) { return { error: err.message }; }
  });
  for (const op of ['get', 'clear', 'status', 'list', 'read', 'write', 'remove'])
    ipcMain.handle('syncdir:' + op, (e, a, b) => { trusted(e); return syncDir[op](a, b); });
  /* 8.9.10.3a — mở thư mục chung trong File Explorer / Finder (trang không gửi đường dẫn; main chỉ mở đúng thư mục đã chọn) */
  ipcMain.handle('syncdir:open', e => { trusted(e); return syncDir.open(p => shell.openPath(p)); });
  for (const op of ['write', 'read', 'remove', 'exists'])
    ipcMain.handle('file:' + op, (e, key, bytes) => { trusted(e); return files[op](checkKey(key), bytes); });
}

/* Hai cửa sổ cùng ghi một kho dữ liệu sẽ đè mất của nhau → chỉ cho chạy một bản. */
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); });
  app.whenReady().then(() => {
    L.set(NgonNgu.fromFile(path.join(app.getPath('userData'), 'data.json')));
    try {
      const moved = DataDir.migrate(dataDir);
      storage(); pending = [dataDir.warning, moved, store.load().warning].filter(Boolean).join('\n\n');
    }
    catch (e) { dialog.showErrorBox(L.t('SFides không mở được dữ liệu'), L.tr(e.message)); return app.exit(1); }
    if (process.platform === 'darwin' && app.dock) app.dock.setIcon(path.join(__dirname, '..', '..', 'assets', 'logo.png'));
    permissions(); Menu.setApplicationMenu(menu()); createWindow();
    /* 8.8.7 — tự kiểm tra bản mới sau khi mở app (im lặng nếu không có / không có mạng) */
    setTimeout(() => { try { capNhatTao().check(false); } catch (_) { } }, 8000);
  });
  app.on('activate', () => { if (app.isReady() && !BrowserWindow.getAllWindows().length) createWindow(); });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}

/* Chỉ cấp quyền camera (quét QR) cho trang của app. */
function permissions() {
  const mac = process.platform === 'darwin' ? {
    status: () => systemPreferences.getMediaAccessStatus('camera'),
    ask: () => systemPreferences.askForMediaAccess('camera'),
    onDenied: () => dialog.showMessageBox(win, { type: 'info', title: 'SFides', message: L.t('SFides chưa được dùng camera.'),
      detail: L.t('Mở Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Camera, bật SFides, rồi mở lại SFides.'), buttons: [L.t('Đóng')] })
  } : null;
  session.defaultSession.setPermissionRequestHandler((wc, perm, ok, d) => {
    Perm.allowMedia(perm, d.requestingUrl, d.mediaTypes, mac).then(ok, () => ok(false));
  });
  session.defaultSession.setPermissionCheckHandler((wc, perm, origin) => perm === 'media' && Perm.ours(origin));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 850, minWidth: 900, minHeight: 480, show: false, title: 'SFides', icon: path.join(__dirname, '..', '..', 'assets', 'logo.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  giauMenuHeThong();
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  const baoToanManHinh = () => { if (win && !win.isDestroyed()) win.webContents.send('win:fullscreen', win.isFullScreen(), L.t('Thoát toàn màn hình') + (process.platform === 'darwin' ? '' : ' (F11)')); };
  win.on('enter-full-screen', baoToanManHinh); win.on('leave-full-screen', baoToanManHinh); win.webContents.on('did-finish-load', baoToanManHinh);
  /* nhật ký lỗi để đưa vào file báo lỗi: chỉ giữ cảnh báo / lỗi của trang, 200 dòng gần nhất */
  win.webContents.on('console-message', (e, ...a) => {
    const d = e && typeof e.message === 'string' ? e : { level: a[0], message: a[1], lineNumber: a[2], sourceId: a[3] };
    if (!(d.level === 'warning' || d.level === 'error' || d.level === 2 || d.level === 3)) return;
    mainLog.push(new Date().toISOString().slice(11, 23) + ' [' + (d.level === 'warning' || d.level === 2 ? 'WARN' : 'ERROR') + '] ' + String(d.message).replace(/\s+/g, ' ') + (d.sourceId ? ' (' + String(d.sourceId).split('/').pop() + ':' + d.lineNumber + ')' : ''));
    if (mainLog.length > 200) mainLog.shift();
  });
  win.webContents.on('render-process-gone', (e, d) => { mainLog.push(new Date().toISOString().slice(11, 23) + ' [FATAL] renderer process gone: ' + (d && d.reason)); });
  win.on('unresponsive', () => { mainLog.push(new Date().toISOString().slice(11, 23) + ' [WARN] window unresponsive'); });
  /* 8.8.16 — đã chọn thư mục chung: cho trang tự ghi gói đồng bộ của máy này trước khi đóng (tối đa 10 giây, không bao giờ kẹt) */
  let dangDong = false;
  win.on('close', e => {
    if (dangDong || !win || win.isDestroyed()) return;
    let dir = ''; try { dir = syncDir.get(); } catch (_) { }
    if (!dir) return;
    e.preventDefault(); dangDong = true;
    const w = win; let xong = false;
    const dong = () => { if (xong) return; xong = true; ipcMain.removeListener('app:close-ready', onReady); try { if (!w.isDestroyed()) w.destroy(); } catch (_) { } };
    const onReady = ev => { if (ev.sender === w.webContents) dong(); };
    ipcMain.on('app:close-ready', onReady);
    try { w.webContents.send('app:before-close'); } catch (_) { return dong(); }
    setTimeout(dong, 10000);
  });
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
  dialog.showMessageBox(win, { type: 'info', title: L.t('Giới thiệu'), message: 'SFides ' + app.getVersion(), detail: L.t('Quản lý lớp giáo lý, chạy ngoại tuyến.'), buttons: [L.t('Đóng')] });
}

function backup() {
  try { const n = store.backupNow(); dialog.showMessageBox(win, { type: 'info', message: n ? L.t('Đã sao lưu: {0}', n) : L.t('Chưa có dữ liệu để sao lưu.'), buttons: [L.t('Đóng')] }); }
  catch (e) { dialog.showErrorBox(L.t('Không sao lưu được'), L.tr(e.message)); }
}

/* 8.8.7 — cập nhật tự động / báo bản mới (capnhat.js). electron-updater chỉ nạp khi dùng (bản cài Windows). */
function capNhatTao() {
  if (capNhat) return capNhat;
  const box = (type, message, detail, buttons) => dialog.showMessageBoxSync(win, { type, title: 'SFides', message, detail: detail || '', buttons: buttons || [L.t('Đóng')], defaultId: 0, cancelId: (buttons || [1]).length - 1 });
  capNhat = CapNhat.create({
    t: L.t, version: app.getVersion(), platform: process.platform, packaged: app.isPackaged, env: process.env, fetch: (u, opt) => net.fetch(u, opt),
    getUpdater: () => require('electron-updater').autoUpdater,
    ask: (m, d, b) => box('question', m, d, b), info: m => box('info', m), error: (m, d) => box('warning', m, d),
    openExternal: url => { if (/^https:\/\/github\.com\//i.test(url)) shell.openExternal(url); },
    progress: p => { if (win && !win.isDestroyed()) win.setProgressBar(p); },
    beforeInstall: () => store.backupNow()
  });
  return capNhat;
}

/* Windows/Linux: ẩn thanh menu hệ thống (phím tắt vẫn dùng được); trang tự vẽ thanh menu chữ to. macOS giữ menu trên cùng màn hình. */
function giauMenuHeThong() { if (process.platform !== 'darwin' && win && !win.isDestroyed()) { win.setAutoHideMenuBar(false); win.setMenuBarVisibility(false); } }

function menu() {
  return curMenu = Menu.buildFromTemplate(MenuMau.build({
    t: L.t, mac: process.platform === 'darwin', about, backup, checkUpdate: () => { try { capNhatTao().check(true); } catch (_) { } },
    openBackup: () => shell.openPath(store.backupDir), openData: () => shell.openPath(store.dataDir)
  }));
}
