/* SFides — store.js (6.2): ghi dữ liệu ra đĩa an toàn, sao lưu hằng ngày (giữ 14 bản). Chỉ dùng Node. */
'use strict';
const fs = require('fs'), path = require('path');
const KEEP = 14, DAILY = /^sfides-\d{4}-\d{2}-\d{2}\.json$/;
const pad = n => String(n).padStart(2, '0');
const day = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

function good(text) { try { const s = JSON.parse(text); return !!s && typeof s === 'object' && !!s.tables; } catch (_) { return false; } }
function read(file) { try { return fs.readFileSync(file, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } }

/* Ghi tệp tạm, đẩy xuống đĩa rồi mới đổi tên: mất điện giữa chừng không làm hỏng tệp chính. */
function writeSafe(file, text) {
  const tmp = file + '.tmp', fd = fs.openSync(tmp, 'w');
  try { fs.writeFileSync(fd, text, 'utf8'); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, file);
}

function create(dir, now) {
  now = now || (() => new Date());
  const data = path.join(dir, 'data.json'), backups = path.join(dir, 'backups');
  fs.mkdirSync(backups, { recursive: true });
  const dailies = () => fs.readdirSync(backups).filter(f => DAILY.test(f)).sort();

  /* Mỗi ngày một bản: chụp dữ liệu đang có trước lần ghi đầu tiên trong ngày. */
  function backupToday() {
    const to = path.join(backups, 'sfides-' + day(now()) + '.json');
    if (fs.existsSync(to)) return;
    const text = read(data);
    if (text === null || !good(text)) return;
    writeSafe(to, text);
    dailies().slice(0, -KEEP).forEach(f => fs.unlinkSync(path.join(backups, f)));
  }

  return {
    dataDir: dir, backupDir: backups,
    /* → { text, warning }. Dữ liệu hỏng/mất thì lấy bản sao lưu mới nhất; không có bản nào thì báo lỗi. */
    load() {
      const text = read(data);
      if (text !== null && good(text)) { backupToday(); return { text, warning: '' }; }
      const names = fs.readdirSync(backups).filter(f => f.endsWith('.json'))
        .map(f => ({ f, t: fs.statSync(path.join(backups, f)).mtimeMs })).sort((a, b) => b.t - a.t);
      if (text === null && !names.length) return { text: null, warning: '' };
      let kept = '';
      if (text !== null) { kept = 'data.hong-' + now().getTime() + '.json'; fs.copyFileSync(data, path.join(dir, kept)); }
      for (const n of names) {
        const old = read(path.join(backups, n.f));
        if (!good(old)) continue;
        writeSafe(data, old);
        return { text: old, warning: 'Tệp dữ liệu bị ' + (kept ? 'hỏng' : 'mất') + '. Đã khôi phục từ bản sao lưu ' + n.f + '.' + (kept ? ' Tệp hỏng được giữ lại: ' + kept : '') };
      }
      throw new Error('Tệp dữ liệu bị hỏng và không có bản sao lưu dùng được. Thư mục: ' + dir);
    },
    save(text) {
      if (!good(text)) throw new Error('Dữ liệu cần lưu không hợp lệ.');
      backupToday();
      writeSafe(data, text);
    },
    backupNow() {
      const text = read(data);
      if (text === null) return '';
      const d = now(), name = 'thu-cong-' + day(d) + '_' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '.json';
      writeSafe(path.join(backups, name), text);
      return name;
    }
  };
}
module.exports = { create, KEEP };
