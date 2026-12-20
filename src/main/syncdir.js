/* SFides — syncdir.js (7.3): thư mục chung (Google Drive / OneDrive / Dropbox) chứa các gói .sfides.
 * Mỗi máy ghi gói của mình thành sfides-<mã máy>.sfides; máy khác đọc các gói còn lại. Chỉ làm việc với tệp .sfides.
 * 8.9.7.4a: lỗi của hệ điều hành (ENOENT, EIO, EACCES…) được đổi thành câu tiếng Việt rõ nguyên nhân (Drive ngắt, hết chỗ, không có quyền…).
 * Chỉ có câu chữ đi qua IPC (mã lỗi bị mất), nên mỗi loại có MỘT câu mở đầu cố định — phía giao diện (sync-loi-thu-muc.js) nhận ra loại lỗi theo câu mở đầu đó. */
'use strict';
const fs0 = require('fs'), path = require('path');
const NAME = /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,100}\.sfides$/;
const MAX = 200 * 1024 * 1024;

/* loại lỗi → câu mở đầu (phần sau là đường dẫn thư mục hoặc tên tệp) */
const MSG = {
  gone: 'Thư mục chung không còn tồn tại: ',
  offline: 'Không truy cập được thư mục chung — ổ đĩa hoặc Google Drive / OneDrive / Dropbox có thể đang ngắt kết nối hoặc chưa sẵn sàng: ',
  denied: 'Không có quyền truy cập thư mục chung: ',
  readonly: 'Thư mục chung chỉ cho đọc, không ghi được: ',
  full: 'Ổ đĩa chứa thư mục chung đã hết chỗ trống: ',
  busy: 'Thư mục chung đang bận hoặc bị khóa, hãy thử lại sau ít phút: ',
  notdir: 'Đường dẫn thư mục chung không còn là một thư mục: ',
  nofile: 'Tệp không còn trong thư mục chung (Drive có thể đang đồng bộ): '
};
/* 8.9.10.3a: câu mở đầu khi hệ điều hành không mở được thư mục (không phải lỗi của thư mục nên không nằm trong MSG) */
const OPEN_FAIL = 'Không mở được thư mục chung bằng File Explorer / Finder: ';
/* mã lỗi của Node/hệ điều hành → loại lỗi */
const CODES = {
  ENOENT: 'gone', ENOTDIR: 'notdir', EACCES: 'denied', EPERM: 'denied', EROFS: 'readonly', ENOSPC: 'full', EDQUOT: 'full',
  EBUSY: 'busy', EMFILE: 'busy', ENFILE: 'busy', ETXTBSY: 'busy', EAGAIN: 'busy',
  EIO: 'offline', ENXIO: 'offline', ENODEV: 'offline', ENOTCONN: 'offline', ETIMEDOUT: 'offline', ENETDOWN: 'offline', ENETUNREACH: 'offline',
  EHOSTUNREACH: 'offline', ECONNRESET: 'offline', ECONNABORTED: 'offline', ESTALE: 'offline', EREMOTEIO: 'offline', UNKNOWN: 'offline'
};

function kindOf(e) { return e && CODES[e.code] ? CODES[e.code] : null; }
function fail(kind, what) { const e = new Error(MSG[kind] + what); e.sfKind = kind; return e; }

function create(configFile, fsx) {
  const fs = fsx || fs0;
  let dir = '';
  try { dir = String(JSON.parse(fs.readFileSync(configFile, 'utf8')).dir || ''); } catch (_) { }
  const exists = p => { try { fs.statSync(p); return true; } catch (_) { return false; } };
  /* đổi lỗi của hệ điều hành thành lỗi có câu rõ nghĩa; what = đường dẫn thư mục (mặc định) hoặc tên tệp (khi tệp mất nhưng thư mục còn) */
  function wrap(e, name) {
    if (e && e.sfKind) return e;
    let k = kindOf(e);
    if (!k) return e;
    if (k === 'gone') {
      const root = path.parse(dir).root;
      if (root && !exists(root)) k = 'offline';           /* ổ đĩa (vd G:\ của Google Drive) không còn → Drive ngắt, không phải bị xóa */
      else if (name && exists(dir)) return fail('nofile', name);
    }
    const out = fail(k, dir); out.cause = e; return out;
  }
  function guard(fn, name) { try { return fn(); } catch (e) { throw wrap(e, name); } }
  const need = () => {
    if (!dir) throw new Error('Chưa chọn thư mục chung.');
    const st = guard(() => fs.statSync(dir));
    if (!st.isDirectory()) throw fail('notdir', dir);
    return dir;
  };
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
    /* Thư mục có dùng được không? Không bao giờ ném lỗi: { ok, dir, writable, kind, message } — giao diện dùng để báo "Drive ngắt" trước khi đồng bộ */
    status() {
      if (!dir) return { ok: false, dir: '', writable: false, kind: 'none', message: 'Chưa chọn thư mục chung.' };
      try {
        need(); guard(() => fs.readdirSync(dir));
        let writable = true; try { fs.accessSync(dir, fs.constants.W_OK); } catch (_) { writable = false; }
        return { ok: true, dir, writable, kind: writable ? 'ok' : 'readonly', message: writable ? '' : MSG.readonly + dir };
      } catch (e) {
        return { ok: false, dir, writable: false, kind: e.sfKind || 'other', message: e.message };
      }
    },
    /* 8.9.10.3a: mở thư mục chung bằng trình quản lý tệp của hệ điều hành (File Explorer / Finder). openPath = hàm của Electron (shell.openPath),
       trả về chuỗi rỗng nếu mở được, chuỗi lỗi nếu không. Thư mục đã mất (Drive ngắt…) thì báo đúng câu lỗi của thư mục chung, không mở gì cả. */
    async open(openPath) {
      const d = need();
      const err = await openPath(d);
      if (err) throw new Error(OPEN_FAIL + err);
      return d;
    },
    list() {
      const names = guard(() => fs.readdirSync(need())).filter(n => NAME.test(n));
      const out = [];
      for (const n of names) {
        let st; try { st = fs.statSync(path.join(dir, n)); } catch (_) { continue; }   /* Drive vừa xóa / đổi tên tệp giữa chừng → bỏ qua tệp đó */
        if (st.size > 0) out.push({ name: n, size: st.size, mtime: st.mtimeMs });
      }
      return out.sort((a, b) => a.name.localeCompare(b.name));
    },
    read(name) {
      const p = file(name), st = guard(() => fs.statSync(p), name);
      if (st.size > MAX) throw new Error('Tệp quá lớn.');
      return new Uint8Array(guard(() => fs.readFileSync(p), name));
    },
    /* chỉ xóa tệp thử của "Kiểm tra máy" (kiem-tra-may-*.sfides) — không bao giờ xóa gói đồng bộ thật */
    remove(name) {
      if (String(name).indexOf('kiem-tra-may-') !== 0) throw new Error('Chỉ được xóa tệp thử.');
      const p = file(name); guard(() => { if (fs.existsSync(p)) fs.unlinkSync(p); });
    },
    /* ghi qua tệp tạm rồi đổi tên: máy khác (hoặc phần mềm đồng bộ) không bao giờ thấy tệp ghi dở; ghi hỏng thì dọn tệp tạm */
    write(name, bytes) {
      const p = file(name), tmp = p + '.tmp-' + process.pid;
      try { fs.writeFileSync(tmp, Buffer.from(bytes)); fs.renameSync(tmp, p); }
      catch (e) { try { fs.unlinkSync(tmp); } catch (_) { } throw wrap(e); }
      return guard(() => fs.statSync(p).size);
    }
  };
}
module.exports = { create, NAME, MSG, CODES, OPEN_FAIL };
