/* 8.9.10.3a — mở thư mục chung bằng trình quản lý tệp: chỉ mở đúng thư mục đã chọn, báo lỗi rõ khi thư mục mất hoặc hệ điều hành không mở được. */
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), SD = require('../src/main/syncdir.js');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sfm-')), shared = path.join(tmp, 'Drive'); fs.mkdirSync(shared);
  const s = SD.create(path.join(tmp, 'cfg', 'sync-folder.json')); let opened = [];
  const ok = async p => { opened.push(p); return ''; };
  await assert.rejects(() => s.open(ok), /Chưa chọn thư mục chung/); assert.strictEqual(opened.length, 0, 'chưa chọn thư mục thì không mở gì');
  s.set(shared);
  assert.strictEqual(await s.open(ok), shared); assert.deepStrictEqual(opened, [shared], 'chỉ mở đúng thư mục đã chọn, không nhận đường dẫn từ ngoài');
  await assert.rejects(() => s.open(async () => 'không có ứng dụng'), e => e.message === SD.OPEN_FAIL + 'không có ứng dụng', 'hệ điều hành báo lỗi → câu lỗi rõ');
  fs.rmSync(shared, { recursive: true }); opened = [];
  await assert.rejects(() => s.open(ok), /không còn tồn tại/); assert.strictEqual(opened.length, 0, 'thư mục đã mất thì báo lỗi thư mục chung, không mở');
  fs.writeFileSync(shared, 'tệp thường');
  await assert.rejects(() => s.open(ok), /không còn là một thư mục/); assert.strictEqual(opened.length, 0, 'đường dẫn thành tệp thì không mở');
  /* nối dây IPC */
  assert(/open: \(\) => ipcRenderer\.invoke\('syncdir:open'\)/.test(rd('src/main/preload.js')), 'preload có sfSyncDir.open() không nhận tham số');
  assert(/ipcMain\.handle\('syncdir:open', e => \{ trusted\(e\); return syncDir\.open\(p => shell\.openPath\(p\)\); \}\)/.test(rd('src/main/main.js')), 'main: kiểm tra trusted, mở bằng shell.openPath');
  assert(!/'syncdir:open', \(e, [a-z]/.test(rd('src/main/main.js')), 'main không nhận đường dẫn từ trang');
  console.log('syncdir-mo: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
