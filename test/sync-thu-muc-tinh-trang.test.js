/* 8.9.7.4c — khung tình trạng thư mục chung trong khung Đồng bộ: Drive ngắt / không còn / hết chỗ / không quyền hiện thanh báo có cách xử lý + nút Kiểm tra lại;
 * ghi gói không được thì vẫn báo phần đã nhận; escape; English; CSS chỉ dùng token; nối dây. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const E = require('../src/renderer/js/sync-loi-thu-muc.js'), SD = require('../src/main/syncdir.js');
const VI = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
const strip = h => h.replace(/<b data-no-i18n>[\s\S]*?<\/b>/g, '|').split(/<[^>]+>/).map(t => t.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()).filter(t => VI.test(t));

function load(extra) {
  const win = Object.assign({ SfidesSyncUI: {}, SfidesSyncDirError: E, document: {} }, extra || {});
  vm.runInNewContext(rd('src/renderer/js/sync-folder-ui.js'), { window: win, SFIDES: win.SFIDES, SfidesSync: win.SfidesSync });
  return win;
}
const U = load().SfidesSyncUI, H = U.folderHealthHtml;
assert(typeof H === 'function' && typeof U.folderSection === 'function');

/* 1) thư mục tốt / chưa chọn → không hiện gì; kiểm tra lại thành công → dòng "sẵn sàng" */
assert.strictEqual(H({ ok: true, writable: true, kind: 'ok', message: '' }), '');
assert.strictEqual(H({ ok: false, kind: 'none', message: 'Chưa chọn thư mục chung.' }), '');
assert.strictEqual(H(null), '');
const okc = H({ ok: true, writable: true, kind: 'ok' }, { confirm: true }); assert(okc.includes('sf-alert--success') && okc.includes('Thư mục chung sẵn sàng'));

/* 2) mỗi loại lỗi: thanh báo đúng mức, tiêu đề, đường dẫn (không dịch, được escape), các bước, nút Kiểm tra lại */
const P = 'G:\\My Drive\\<SFides> & "x"';
for (const k of Object.keys(SD.MSG)) {
  const h = H({ ok: k === 'readonly', writable: false, kind: k, dir: P, message: SD.MSG[k] + P });
  const lv = k === 'readonly' ? 'warning' : 'error';
  assert(h.includes('sf-alert--' + lv), k + ' mức ' + lv);
  assert(h.includes('role="' + (k === 'readonly' ? 'note' : 'alert') + '"'), k + ' vai trò');
  assert(h.includes('<strong>' + E.INFO[k].title + '</strong>'), k + ' tiêu đề');
  assert(E.INFO[k].hints.every(x => h.includes('<li>' + x.replace(/"/g, '&quot;') + '</li>')), k + ' đủ các bước');
  assert(h.includes('<b data-no-i18n>G:\\My Drive\\&lt;SFides&gt; &amp; &quot;x&quot;</b>') && !h.includes('<SFides>'), k + ': đường dẫn escape + không dịch');
  assert(/data-recheck class="sf-btn sf-btn--secondary sf-btn--sm">Kiểm tra lại</.test(h), k + ' nút Kiểm tra lại');
  if (E.INFO[k].reassure) assert(h.includes('sync__health-safe'), k + ' có câu trấn an');
}
/* Drive ngắt: đúng lời khuyên */
const off = H({ ok: false, kind: 'offline', message: SD.MSG.offline + P }); assert(off.includes('Drive có thể đang ngắt') && off.includes('ứng dụng Google Drive') && off.includes('USB') && off.includes('vẫn an toàn'));
/* lỗi không rõ loại: vẫn có khung, không vỡ */
assert(H({ ok: false, kind: 'other', message: 'lạ' }).includes('Không đồng bộ được'));

/* 3) English: mọi chữ trong khung đều dịch được (trừ phần dữ liệu) */
for (const k of Object.keys(SD.MSG).concat(['other'])) for (const t of strip(H({ ok: k === 'readonly', writable: false, kind: k, message: (SD.MSG[k] || 'lạ') + P }), { confirm: true }).concat(strip(okc))) {
  const en = I.translate(t); assert(en !== t && !VI.test(en), 'chưa dịch: ' + t);
}

/* 4) syncNow: ghi gói hỏng (Drive ngắt giữa chừng) thì vẫn trả phần đã nhận + lý do, không ném lỗi */
(async () => {
  const made = []; let wrote = 0;
  const S = {
    meta: () => ({ dbId: 'me' }), scopeFor: () => null, inboxOk: () => true,
    unpack: async () => { throw new Error('Tệp không phải gói đồng bộ SFides.'); },
    outbox: () => [{ name: 'sfides-me.sfides', opts: {}, to: null }], build: async () => ({}), pack: async () => new Uint8Array(1)
  };
  const mkDir = failWrite => ({
    list: async () => [{ name: 'sfides-b.sfides', size: 3, mtime: 1 }], read: async () => new Uint8Array(1),
    write: async () => { if (failWrite) throw new Error(SD.MSG.full + 'D:\\Drive'); wrote++; }
  });
  const run = dir => load({ sfSyncDir: dir, SfidesSync: S, SFIDES: { db: { state: {} }, readFile() { } } }).SfidesSyncUI.folderSyncNow(async () => ({}), t => made.push(t));
  const bad = await run(mkDir(true));
  assert.strictEqual(bad.wrote, false, 'ghi hỏng → wrote=false');
  assert(bad.errors.some(e => e.startsWith('sfides-me.sfides: ') && e.includes(SD.MSG.full + 'D:\\Drive')), 'lý do ghi hỏng nằm trong errors: ' + bad.errors);
  assert(bad.errors.some(e => e.startsWith('sfides-b.sfides: ')), 'lỗi đọc gói vẫn được giữ');
  const good = await run(mkDir(false)); assert.strictEqual(good.wrote, true); assert.strictEqual(wrote, 1);
  /* câu kết quả (khi ghi không được) có bản English, tên tệp và đường dẫn giữ nguyên */
  const en = I.translate('Chưa thấy gói của máy khác trong thư mục. Chưa ghi được gói của máy này. Lỗi: sfides-me.sfides: ' + SD.MSG.full + 'D:\\Drive');
  assert.strictEqual(en, 'No packages from other devices found in the folder yet. This device’s package could not be written yet. Error: sfides-me.sfides: The drive holding the shared folder is out of free space: D:\\Drive');
  assert.strictEqual(I.translate('Đã nhận 2 gói, bỏ qua 1. Chưa ghi được gói của máy này.'), 'Received 2 package(s), skipped 1. This device’s package could not be written yet.');

  /* 5) mã nguồn: kiểm trước khi đồng bộ, nút Kiểm tra lại, khóa, CSS, nối dây */
  const f = rd('src/renderer/js/sync-folder-ui.js'), css = rd('src/renderer/css/components.css');
  assert(/data-health class="sync__health" aria-live="polite"/.test(f), 'vùng [data-health] aria-live');
  assert(/var pre = await check\(false\);[\s\S]*?if\(!pre\.ok && pre\.kind!=='none'\)[\s\S]*?lock\(false\)/.test(f), 'kiểm tra thư mục TRƯỚC khi đồng bộ; hỏng thì nhả khóa và dừng');
  assert(/sfSyncDir\.status \? await sfSyncDir\.status\(\)/.test(f), 'status() của main (có dự phòng khi bản cũ)');
  assert(/function folderError\(e\)/.test(f) && /folderError\(e\)\) toast\(/.test(f), 'lỗi thư mục lúc đồng bộ → khung giải thích, thông báo ngắn');
  assert(/if\(busy\) return; rc\.disabled = true/.test(f), 'nút Kiểm tra lại không chạy khi đang đồng bộ');
  const c = css.slice(css.indexOf('8.9.7.4c')); assert(/\.sync__health\b/.test(c) && /\.sync__health-list/.test(c) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(c), 'CSS 8.9.7.4c chỉ dùng token');
  assert(/data-no-i18n>'\+esc\(d\)/.test(f), 'đường dẫn thư mục vẫn không dịch');
  assert(/status: \(\) => ipcRenderer\.invoke\('syncdir:status'\)/.test(rd('src/main/preload.js')) && /'status', 'list'/.test(rd('src/main/main.js')), 'IPC syncdir:status đã nối');
  console.log('sync-thu-muc-tinh-trang: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
