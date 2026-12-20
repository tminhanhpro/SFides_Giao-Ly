/* 8.9.10.3b — nút "Mở thư mục đã chọn" và "Chép đường dẫn" cạnh ô thư mục chung: chỉ bật khi đã chọn thư mục, khóa khi đang đồng bộ,
 * mở qua sfSyncDir.open() (không gửi đường dẫn), chép bằng clipboard có dự phòng, báo kết quả, lỗi thư mục báo đúng câu, English, CSS token. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const E = require('../src/renderer/js/sync-loi-thu-muc.js'), SD = require('../src/main/syncdir.js');
const src = rd('src/renderer/js/sync-folder-ui.js'), css = rd('src/renderer/css/components.css');

/* nối dây trong mã */
assert(/data-open class="sf-btn sf-btn--secondary sf-btn--sm" disabled>Mở thư mục đã chọn</.test(src) && /data-copy class="sf-btn sf-btn--secondary sf-btn--sm" disabled>Chép đường dẫn</.test(src), 'hai nút, tắt lúc đầu');
assert(src.indexOf('data-path class="sync__path"') < src.indexOf('data-open') && src.indexOf('data-open') < src.indexOf('data-health'), 'hai nút nằm ngay dưới ô đường dẫn');
assert(/sfSyncDir\.open\(\)/.test(src) && !/sfSyncDir\.open\([^)]/.test(src), 'mở bằng sfSyncDir.open() không kèm đường dẫn');

/* DOM giả đủ dùng cho khung */
function el() { const o = { disabled: false, onclick: null, innerHTML: '', textContent: '', className: '', attrs: {}, classList: { toggle() { }, add() { }, remove() { } }, setAttribute(k, v) { o.attrs[k] = v; }, removeAttribute(k) { delete o.attrs[k]; }, querySelector() { return null; }, remove() { } }; return o; }
async function run(dirApi, extra) {
  const els = {}, toasts = [], copied = [];
  const host = { innerHTML: '', isConnected: true, firstChild: null, insertBefore() { }, appendChild() { }, querySelector(sel) { return els[sel] || (els[sel] = el()); } };
  const nav = extra && extra.noClipboard ? {} : { clipboard: { writeText: async t => { if (extra && extra.clipFail) throw new Error('x'); copied.push(t); } } };
  const doc = { createElement: () => { const a = el(); a.select = () => { }; return a; }, body: { appendChild() { } }, execCommand: () => { if (extra && extra.noExec) return false; copied.push('fallback'); return true; }, addEventListener() { }, removeEventListener() { } };
  const win = { SfidesSyncUI: {}, SfidesSyncDirError: E, sfSyncDir: dirApi, document: doc };
  vm.runInNewContext(src, { window: win, document: doc, navigator: nav, sfSyncDir: dirApi, toast: (m, k) => toasts.push([m, k]), SFIDES: { db: { state: {} } }, SfidesSync: {}, setTimeout, Promise });
  win.SfidesSyncUI.folderSection(host);
  await new Promise(r => setTimeout(r, 20));
  return { els, toasts, copied, host };
}
const mk = (dir, over) => Object.assign({ get: async () => dir, status: async () => dir ? { ok: true, writable: true, kind: 'ok', dir } : { ok: false, kind: 'none', message: 'Chưa chọn thư mục chung.' }, choose: async () => dir, open: async () => dir }, over || {});

(async () => {
  /* chưa chọn thư mục → hai nút tắt */
  let r = await run(mk(''));
  assert(r.els['[data-open]'].disabled && r.els['[data-copy]'].disabled, 'chưa chọn thư mục thì hai nút tắt');
  /* đã chọn → bật; mở gọi open() đúng một lần, không đường dẫn */
  const calls = []; r = await run(mk('G:\\My Drive\\SFides-DongBo', { open: async (...a) => { calls.push(a); return 'x'; } }));
  assert(!r.els['[data-open]'].disabled && !r.els['[data-copy]'].disabled, 'đã chọn thư mục thì hai nút bật');
  await r.els['[data-open]'].onclick(); assert.deepStrictEqual(calls, [[]], 'open() không nhận tham số'); assert.strictEqual(r.toasts.length, 0, 'mở được thì không báo lỗi');
  /* mở lỗi do thư mục mất (Drive ngắt) → báo đúng tiêu đề của loại lỗi */
  r = await run(mk('G:\\Drive', { open: async () => { throw new Error("Error invoking remote method 'syncdir:open': Error: " + SD.MSG.offline + 'G:\\Drive'); } }));
  await r.els['[data-open]'].onclick(); assert.deepStrictEqual(r.toasts, [[E.classify(SD.MSG.offline + 'G:\\Drive').title, 'error']], 'Drive ngắt → báo tiêu đề đúng');
  /* hệ điều hành không mở được → báo nguyên câu lỗi */
  r = await run(mk('/x', { open: async () => { throw new Error(SD.OPEN_FAIL + 'Failed'); } }));
  await r.els['[data-open]'].onclick(); assert.strictEqual(r.toasts[0][0], SD.OPEN_FAIL + 'Failed'); assert.strictEqual(r.toasts[0][1], 'error');
  /* bản main cũ chưa có open() → báo rõ, không vỡ */
  const old = mk('/x'); delete old.open; r = await run(old);
  await r.els['[data-open]'].onclick(); assert.deepStrictEqual(r.toasts, [['Bản app này chưa có chức năng mở thư mục.', 'error']]);
  /* chép: clipboard */
  r = await run(mk('C:\\Users\\An\\OneDrive\\SFides-DongBo')); await r.els['[data-copy]'].onclick();
  assert.deepStrictEqual(r.copied, ['C:\\Users\\An\\OneDrive\\SFides-DongBo'], 'chép đúng đường dẫn, không đổi gì'); assert.deepStrictEqual(r.toasts, [['Đã chép đường dẫn thư mục.', 'success']]);
  /* chép: clipboard hỏng → dự phòng; không có clipboard → dự phòng; cả hai hỏng → báo lỗi */
  r = await run(mk('/d'), { clipFail: true }); await r.els['[data-copy]'].onclick(); assert.deepStrictEqual(r.copied, ['fallback']); assert.strictEqual(r.toasts[0][1], 'success');
  r = await run(mk('/d'), { noClipboard: true }); await r.els['[data-copy]'].onclick(); assert.deepStrictEqual(r.copied, ['fallback']);
  r = await run(mk('/d'), { noClipboard: true, noExec: true }); await r.els['[data-copy]'].onclick(); assert.deepStrictEqual(r.toasts, [['Không chép được đường dẫn.', 'error']]);
  /* khóa khi đang đồng bộ: nút không chạy khi busy (đọc từ mã: cả hai hàm đều thoát sớm) */
  assert(/opn\.onclick = async function\(\)\{\s*if\(busy \|\| !hasDir\) return;/.test(src) && /cpy\.onclick = async function\(\)\{\s*if\(busy \|\| !hasDir\) return;/.test(src), 'khóa khi busy hoặc chưa có thư mục');
  assert(/opn\.disabled = cpy\.disabled = !!on \|\| !hasDir/.test(src) && /opn\.disabled = cpy\.disabled = busy \|\| !d/.test(src), 'lock() và show() cập nhật hai nút');
  /* English */
  for (const [vi, en] of Object.entries({ 'Mở thư mục đã chọn': 'Open selected folder', 'Chép đường dẫn': 'Copy path', 'Đã chép đường dẫn thư mục.': 'Folder path copied.', 'Không chép được đường dẫn.': 'Could not copy the path.', 'Bản app này chưa có chức năng mở thư mục.': 'This version of the app cannot open the folder.' }))
    assert.strictEqual(I.translate(vi), en, vi);
  /* CSS chỉ dùng token */
  const c = css.slice(css.indexOf('8.9.10.3b')); assert(/\.sync__pathacts/.test(c) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(c), 'CSS chỉ dùng token');
  assert(rd('package.json').includes('node test/sync-thu-muc-nut.test.js'), 'có trong npm test');
  console.log('sync-thu-muc-nut: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
