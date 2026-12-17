/* SFides — datadir.js: chọn nơi lưu dữ liệu người dùng (chỉ Node, dễ kiểm thử).
 *  · Windows, bản cài đặt        → <thư mục cài>\data
 *  · Windows, bản chạy ngay      → <thư mục chứa tệp .exe>\SFides-data
 *  · macOS / chạy khi phát triển → thư mục mặc định của Electron (không đổi)
 * Không ghi được vào thư mục đó (vd. cài vào nơi cần quyền quản trị, .exe nằm trên đĩa chỉ-đọc) → dùng tạm thư mục mặc định và báo. */
'use strict';
const fs = require('fs'), path = require('path');

function canWrite(dir) {
  try {
    fs.mkdirSync(dir, { recursive: true });
    const t = path.join(dir, '.ghi-thu-' + process.pid);
    fs.writeFileSync(t, 'x'); fs.unlinkSync(t); return true;
  } catch (_) { return false; }
}

/* → { dir, mode: 'mac' | 'installed' | 'portable' | 'fallback', legacy, warning } */
function pick(o) {
  const def = o.defaultDir, check = o.canWrite || canWrite;
  if (o.platform !== 'win32' || !o.packaged) return { dir: def, mode: 'mac', legacy: '', warning: '' };
  const env = o.env || {}, portable = !!env.PORTABLE_EXECUTABLE_DIR;
  const want = portable ? path.join(env.PORTABLE_EXECUTABLE_DIR, 'SFides-data') : path.join(path.dirname(o.execPath), 'data');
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
module.exports = { pick, migrate, canWrite };
