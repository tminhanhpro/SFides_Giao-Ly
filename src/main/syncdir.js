/* SFides — syncdir.js (7.3): thư mục chung (Google Drive / OneDrive / Dropbox) chứa các gói .sfides.
 * Mỗi máy ghi gói của mình thành sfides-<mã máy>.sfides; máy khác đọc các gói còn lại. Chỉ làm việc với tệp .sfides. */
'use strict';
const fs = require('fs'), path = require('path');
const NAME = /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,100}\.sfides$/;
const MAX = 200 * 1024 * 1024;

function create(configFile) {
  let dir = '';
  try { dir = String(JSON.parse(fs.readFileSync(configFile, 'utf8')).dir || ''); } catch (_) { }
  const need = () => { if (!dir) throw new Error('Chưa chọn thư mục chung.'); if (!fs.existsSync(dir)) throw new Error('Thư mục chung không còn tồn tại: ' + dir); return dir; };
  const file = name => { if (!NAME.test(String(name))) throw new Error('Tên tệp không hợp lệ.'); return path.join(need(), name); };
  return {
    get: () => dir,
    set(d) {
      if (!d || !fs.statSync(d).isDirectory()) throw new Error('Không phải thư mục.');
      dir = d; fs.mkdirSync(path.dirname(configFile), { recursive: true });
      fs.writeFileSync(configFile, JSON.stringify({ dir }));
      return dir;
    },
    clear() { dir = ''; try { fs.unlinkSync(configFile); } catch (_) { } },
    list() {
      return fs.readdirSync(need()).filter(n => NAME.test(n)).map(n => {
        const st = fs.statSync(path.join(dir, n)); return { name: n, size: st.size, mtime: st.mtimeMs };
      }).filter(x => x.size > 0).sort((a, b) => a.name.localeCompare(b.name));
    },
    read(name) {
      const p = file(name), st = fs.statSync(p);
      if (st.size > MAX) throw new Error('Tệp quá lớn.');
      return new Uint8Array(fs.readFileSync(p));
    },
    /* chỉ xóa tệp thử của "Kiểm tra máy" (kiem-tra-may-*.sfides) — không bao giờ xóa gói đồng bộ thật */
    remove(name) {
      if (String(name).indexOf('kiem-tra-may-') !== 0) throw new Error('Chỉ được xóa tệp thử.');
      const p = file(name); if (fs.existsSync(p)) fs.unlinkSync(p);
    },
    /* ghi qua tệp tạm rồi đổi tên: máy khác (hoặc phần mềm đồng bộ) không bao giờ thấy tệp ghi dở */
    write(name, bytes) {
      const p = file(name), tmp = p + '.tmp-' + process.pid;
      fs.writeFileSync(tmp, Buffer.from(bytes)); fs.renameSync(tmp, p);
      return fs.statSync(p).size;
    }
  };
}
module.exports = { create, NAME };
