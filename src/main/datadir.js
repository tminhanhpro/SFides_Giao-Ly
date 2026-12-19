/* SFides — datadir.js: chọn nơi lưu dữ liệu người dùng (chỉ Node, dễ kiểm thử).
 *  · Windows, bản cài đặt        → <thư mục cài>\data
 *  · Windows, bản chạy ngay      → <thư mục chứa tệp .exe>\SFides-data
 *  · macOS / chạy khi phát triển → thư mục mặc định của Electron (không đổi)
 * Không ghi được vào thư mục đó (vd. cài vào nơi cần quyền quản trị, .exe nằm trên đĩa chỉ-đọc) → dùng tạm thư mục mặc định và báo.
 * Thư mục đó là thư mục TẠM (mở thẳng .exe từ trong WinRAR / 7-Zip / Explorer-zip: tệp được bung vào %TEMP% rồi bị xóa) → lưu vào
 * thư mục mặc định (AppData) để dữ liệu không mất, và báo người dùng nên giải nén ra thư mục thường. */
'use strict';
const fs = require('fs'), path = require('path');

function canWrite(dir) {
  try {
    fs.mkdirSync(dir, { recursive: true });
    const t = path.join(dir, '.ghi-thu-' + process.pid);
    fs.writeFileSync(t, 'x'); fs.unlinkSync(t); return true;
  } catch (_) { return false; }
}

/* Đường dẫn Windows có nằm trong thư mục tạm không? (so không phân biệt hoa/thường, / hay \\) */
function isTemp(p, env, tmpdir) {
  const n = x => String(x || '').replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase(), q = n(p);
  if (!q) return false;
  env = env || {};
  const roots = [tmpdir, env.TEMP, env.TMP, env.TMPDIR, env.LOCALAPPDATA && env.LOCALAPPDATA + '\\Temp'].map(n).filter(Boolean);
  if (roots.some(r => q === r || q.startsWith(r + '\\'))) return true;
  return /\\appdata\\local\\temp(\\|$)/.test(q)          /* %TEMP% mặc định */
    || /\\rar\$[a-z]*\d/.test(q)                           /* WinRAR: Rar$EXa12345.678 / Rar$DIa... */
    || /\\temp\d*_[^\\]*\.(zip|rar|7z)(\\|$)/.test(q)    /* Explorer mở tệp nén: Temp1_SFides.zip */
    || /\\7z[a-z0-9]{1,3}[0-9a-f]{6,}(\\|$)/.test(q);       /* 7-Zip: 7zOA1B2C3D4 */
}

/* → { dir, mode: 'mac' | 'installed' | 'portable' | 'temp' | 'fallback', legacy, warning } */
function pick(o) {
  const def = o.defaultDir, check = o.canWrite || canWrite;
  if (o.platform !== 'win32' || !o.packaged) return { dir: def, mode: 'mac', legacy: '', warning: '' };
  const env = o.env || {}, portable = !!env.PORTABLE_EXECUTABLE_DIR;
  const want = portable ? path.join(env.PORTABLE_EXECUTABLE_DIR, 'SFides-data') : path.join(path.dirname(o.execPath), 'data');
  if (isTemp(want, env, o.tmpdir)) return { dir: def, mode: 'temp', legacy: '',
    warning: 'SFides đang chạy từ thư mục tạm (' + want + '), thường do mở thẳng tệp .exe từ trong WinRAR/7-Zip.\nThư mục tạm sẽ bị xóa nên dữ liệu được lưu ở ' + def + ' để không bị mất.\nHãy giải nén SFides ra một thư mục thường (ví dụ ổ D) rồi chạy từ đó; dữ liệu đã nhập sẽ tự chuyển sang.' };
  if (check(want)) return { dir: want, mode: portable ? 'portable' : 'installed', legacy: def, warning: '' };
  return { dir: def, mode: 'fallback', legacy: '',
    warning: 'SFides không ghi được vào thư mục ' + want + '.\nDữ liệu tạm thời được lưu ở ' + def + '.\nHãy cài lại vào thư mục bạn có quyền ghi (ví dụ ổ D) hoặc chép tệp .exe sang thư mục khác.' };
}

/* Lần đầu dùng thư mục mới mà thư mục cũ (%APPDATA%\SFides) có dữ liệu → chép sang (không xóa bản cũ, không đè dữ liệu có sẵn). → chuỗi thông báo hoặc '' */
function migrate(r) {
  if (!r.legacy || path.resolve(r.legacy) === path.resolve(r.dir)) return '';
  const has = d => fs.existsSync(path.join(d, 'data.json'));
  if (has(r.dir) || !has(r.legacy)) return '';
  for (const n of ['data.json', 'files', 'backups', 'sync-folder.json']) {
    const from = path.join(r.legacy, n);
    if (fs.existsSync(from)) fs.cpSync(from, path.join(r.dir, n), { recursive: true });
  }
  return 'Đã chép dữ liệu cũ từ ' + r.legacy + '\nsang ' + r.dir + '.\nBản cũ được giữ nguyên; chỉ xóa khi bạn chắc chắn không cần nữa.';
}
module.exports = { pick, migrate, canWrite, isTemp };
