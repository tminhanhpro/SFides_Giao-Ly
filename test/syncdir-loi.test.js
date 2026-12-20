/* 8.9.7.4a — thư mục chung ngắt / không truy cập được: mỗi lỗi của hệ điều hành thành một câu tiếng Việt rõ nguyên nhân (đi qua IPC chỉ còn câu chữ),
 * status() không bao giờ ném lỗi, ghi hỏng thì dọn tệp tạm, tệp biến mất giữa chừng không làm hỏng list(). */
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), SD = require('../src/main/syncdir.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sfdl-')), cfg = path.join(tmp, 'sync-folder.json'), shared = path.join(tmp, 'Drive');
fs.mkdirSync(shared);
fs.writeFileSync(cfg, JSON.stringify({ dir: shared }));

/* 1) fs giả: mọi lệnh đụng tới thư mục chung ném lỗi có mã cho trước */
function broken(code, only) {
  const f = Object.assign({}, fs);
  const boom = () => { const e = new Error(code + ': giả lập'); e.code = code; throw e; };
  for (const op of only || ['statSync', 'readdirSync', 'readFileSync', 'writeFileSync', 'renameSync']) f[op] = (p, ...a) => (String(p).indexOf(shared) === 0 ? boom() : fs[op](p, ...a));
  return f;
}
const KIND = { ENOENT: 'gone', ENOTDIR: 'notdir', EACCES: 'denied', EPERM: 'denied', EROFS: 'readonly', ENOSPC: 'full', EDQUOT: 'full', EBUSY: 'busy', EMFILE: 'busy',
  EIO: 'offline', ENXIO: 'offline', ENODEV: 'offline', ENOTCONN: 'offline', ETIMEDOUT: 'offline', ENETUNREACH: 'offline', ESTALE: 'offline', UNKNOWN: 'offline' };
for (const [code, kind] of Object.entries(KIND)) {
  const s = SD.create(cfg, broken(code, ['statSync']));
  let err = null; try { s.list(); } catch (e) { err = e; }
  assert(err, code + ': phải ném lỗi');
  assert.strictEqual(err.sfKind, kind, code + ' → ' + kind);
  assert(err.message.startsWith(SD.MSG[kind]) && err.message.endsWith(shared), code + ': câu mở đầu cố định + đường dẫn: ' + err.message);
  assert(!/ENOENT|EIO|EACCES|UNKNOWN|giả lập/.test(err.message), code + ': không lộ mã kỹ thuật');
  const st = s.status();
  assert.strictEqual(st.ok, false); assert.strictEqual(st.kind, kind); assert.strictEqual(st.dir, shared); assert.strictEqual(st.message, err.message);
}
assert.deepStrictEqual(new Set(Object.values(SD.CODES)), new Set(Object.keys(SD.MSG).filter(k => k !== 'nofile')), 'mỗi loại lỗi có đủ câu, không câu thừa');

/* 2) đọc thư mục hỏng dù stat còn qua (Drive treo nửa chừng) */
{ const s = SD.create(cfg, broken('EIO', ['readdirSync'])); assert.throws(() => s.list(), /Không truy cập được thư mục chung/); assert.strictEqual(s.status().kind, 'offline'); }

/* 3) ENOENT mà ổ đĩa gốc cũng không còn → Drive ngắt (offline), không phải "đã xóa" */
{
  const real = fs.statSync, root = path.parse(shared).root, f = Object.assign({}, fs);
  f.statSync = (p, ...a) => { if (String(p) === root || String(p).indexOf(shared) === 0) { const e = new Error('ENOENT'); e.code = 'ENOENT'; throw e; } return real(p, ...a); };
  const s = SD.create(cfg, f); assert.strictEqual(s.status().kind, 'offline');
}
/* ENOENT thư mục chung còn gốc → "không còn tồn tại" */
{ const g = path.join(tmp, 'da-xoa'); fs.writeFileSync(path.join(tmp, 'c2.json'), JSON.stringify({ dir: g })); const s = SD.create(path.join(tmp, 'c2.json')); assert.strictEqual(s.status().kind, 'gone'); assert.throws(() => s.list(), /không còn tồn tại/); }
/* thư mục bị thay bằng một tệp */
{ const g = path.join(tmp, 'la-tep'); fs.writeFileSync(g, 'x'); fs.writeFileSync(path.join(tmp, 'c3.json'), JSON.stringify({ dir: g })); const s = SD.create(path.join(tmp, 'c3.json')); assert.strictEqual(s.status().kind, 'notdir'); assert.throws(() => s.write('sfides-a.sfides', new Uint8Array(1)), /không còn là một thư mục/); }

/* 4) chưa chọn thư mục */
{ const s = SD.create(path.join(tmp, 'khong-co.json')); const st = s.status(); assert.deepStrictEqual([st.ok, st.kind, st.dir], [false, 'none', '']); assert.strictEqual(st.message, 'Chưa chọn thư mục chung.'); }

/* 5) thư mục tốt: ok, ghi được */
{ const s = SD.create(cfg); const st = s.status(); assert.deepStrictEqual([st.ok, st.writable, st.kind, st.message], [true, true, 'ok', '']); }
/* thư mục chỉ cho đọc: vẫn ok để NHẬN, nhưng báo không ghi được */
{ const f = Object.assign({}, fs); f.accessSync = () => { const e = new Error('EACCES'); e.code = 'EACCES'; throw e; };
  const st = SD.create(cfg, f).status(); assert.deepStrictEqual([st.ok, st.writable, st.kind], [true, false, 'readonly']); assert(st.message.startsWith(SD.MSG.readonly)); }

/* 6) ghi hỏng (hết chỗ): báo hết chỗ và không để lại tệp tạm */
{
  const f = Object.assign({}, fs); let tmpMade = '';
  f.writeFileSync = (p, ...a) => { if (String(p).indexOf('.tmp-') > 0) { tmpMade = String(p); fs.writeFileSync(p, 'dở'); const e = new Error('ENOSPC'); e.code = 'ENOSPC'; throw e; } return fs.writeFileSync(p, ...a); };
  const s = SD.create(cfg, f); assert.throws(() => s.write('sfides-a.sfides', new Uint8Array([1])), e => e.sfKind === 'full' && /hết chỗ trống/.test(e.message));
  assert(tmpMade && !fs.existsSync(tmpMade), 'tệp tạm đã được dọn');
  assert(!fs.existsSync(path.join(shared, 'sfides-a.sfides')), 'không có gói dở');
}
/* ghi không có quyền */
{ const f = Object.assign({}, fs); f.renameSync = () => { const e = new Error('EPERM'); e.code = 'EPERM'; throw e; };
  const s = SD.create(cfg, f); assert.throws(() => s.write('sfides-a.sfides', new Uint8Array([1])), /Không có quyền truy cập/); assert(!fs.readdirSync(shared).some(n => n.includes('.tmp-')), 'dọn tệp tạm'); }

/* 7) tệp biến mất giữa chừng: list() bỏ qua; read() báo "không còn trong thư mục" (thư mục vẫn còn) */
{
  const s = SD.create(cfg); s.write('sfides-m.sfides', new Uint8Array([1, 2])); s.write('sfides-n.sfides', new Uint8Array([3]));
  const f = Object.assign({}, fs), real = fs.statSync;
  f.statSync = (p, ...a) => { if (String(p).endsWith('sfides-m.sfides')) { const e = new Error('ENOENT'); e.code = 'ENOENT'; throw e; } return real(p, ...a); };
  const s2 = SD.create(cfg, f);
  assert.deepStrictEqual(s2.list().map(x => x.name), ['sfides-n.sfides'], 'tệp vừa mất được bỏ qua');
  assert.throws(() => s2.read('sfides-m.sfides'), e => e.sfKind === 'nofile' && e.message === SD.MSG.nofile + 'sfides-m.sfides');
}

/* 8) lỗi không nhận ra giữ nguyên; lỗi tên tệp / tệp quá lớn / chưa chọn không bị đổi */
{ const s = SD.create(cfg); assert.throws(() => s.read('../x.sfides'), /Tên tệp không hợp lệ/); }
{ const f = Object.assign({}, fs); f.statSync = (p, ...a) => { if (String(p).indexOf(shared) === 0) { const e = new Error('lạ'); e.code = 'EXYZ'; throw e; } return fs.statSync(p, ...a); };
  assert.throws(() => SD.create(cfg, f).list(), e => e.message === 'lạ'); assert.strictEqual(SD.create(cfg, f).status().kind, 'other'); }

/* 9) bản English của mọi câu (thông báo dịch ở main qua ngon-ngu.tr) */
{
  const NN = require('../src/main/ngon-ngu'), en = NN.create('en'), vi = NN.create('vi'), VI = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
  for (const [k, m] of Object.entries(SD.MSG)) { const v = m + 'G:\\Drive\\SFides'; assert.strictEqual(vi.tr(v), v); const e = en.tr(v); assert(!VI.test(e), k + ': còn chữ Việt: ' + e); assert(e.endsWith('G:\\Drive\\SFides'), k + ': giữ nguyên đường dẫn'); }
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log('syncdir-loi: tất cả test đạt'); process.exit(0);
