'use strict';
/* 8.8.7 — cập nhật tự động: so phiên bản, chọn chế độ, luồng hỏi/tải/cài (Windows bản cài) và báo/mở trang tải (portable, macOS). */
const assert = require('assert'), fs = require('fs'), path = require('path');
const CN = require('../src/main/capnhat'), NN = require('../src/main/ngon-ngu');
assert(CN.newer('0.2.0', '0.1.0') && CN.newer('v1.0.0', '0.9.9') && CN.newer('0.1.10', '0.1.9') && !CN.newer('0.1.0', '0.1.0') && !CN.newer('0.1.0', '0.2.0') && !CN.newer('abc', '0.1.0'), 'so phiên bản theo từng số');
assert.strictEqual(CN.mode({ packaged: false, platform: 'win32', env: {} }), 'off');
assert.strictEqual(CN.mode({ packaged: true, platform: 'win32', env: {} }), 'auto');
assert.strictEqual(CN.mode({ packaged: true, platform: 'win32', env: { PORTABLE_EXECUTABLE_DIR: 'D:\\x' } }), 'notify');
assert.strictEqual(CN.mode({ packaged: true, platform: 'darwin', env: {} }), 'notify');
const t = NN.create('vi').t;
const mk = (extra, answers) => { const log = { ask: [], info: [], error: [], open: [], calls: [] }, ans = [...(answers || [])];
  const o = { t, version: '0.1.0', platform: 'win32', packaged: true, env: {}, ask: (m, d, b) => { log.ask.push(m); return ans.shift(); }, info: m => log.info.push(m), error: (m, d) => log.error.push(m + '|' + d),
    openExternal: u => log.open.push(u), progress: p => log.calls.push('progress' + p), beforeInstall: () => log.calls.push('backup'), ...extra }; return { log, c: CN.create(o) }; };
const upd = (ver, avail = true) => ({ checkForUpdates: async () => ({ isUpdateAvailable: avail, updateInfo: { version: ver } }), downloadUpdate: async function () { this.d = 1; }, quitAndInstall(...a) { this.q = a; }, on() { } });
(async () => {
  /* auto: có bản mới → Cập nhật → Khởi động lại */
  let u = upd('0.2.0'), { log, c } = mk({ getUpdater: () => u }, [0, 0]); await c.check(false);
  assert.strictEqual(u.d, 1, 'đã tải'); assert.deepStrictEqual(u.q, [true, true], 'cài lặng lẽ rồi chạy lại'); assert.deepStrictEqual(log.calls.filter(x => x === 'backup'), ['backup'], 'sao lưu trước khi cài'); assert(log.ask[0].includes('0.2.0'));
  /* auto: chọn "Để sau" → không tải */
  u = upd('0.2.0'); ({ log, c } = mk({ getUpdater: () => u }, [1])); await c.check(false); assert(!u.d && !u.q, 'Để sau: không tải');
  /* auto: không có bản mới — im lặng khi tự kiểm tra, báo khi bấm tay */
  u = upd('0.1.0', false); ({ log, c } = mk({ getUpdater: () => u })); await c.check(false); assert.strictEqual(log.info.length + log.ask.length, 0, 'tự kiểm tra: im lặng'); await c.check(true); assert.strictEqual(log.info.length, 1, 'bấm tay: báo đang dùng bản mới nhất');
  /* lỗi mạng: im lặng khi tự kiểm tra, báo khi bấm tay */
  u = { checkForUpdates: async () => { throw new Error('net::ERR'); }, on() { } }; ({ log, c } = mk({ getUpdater: () => u })); await c.check(false); assert.strictEqual(log.error.length, 0); await c.check(true); assert(log.error[0].includes('net::ERR'));
  /* notify (macOS): có bản mới → mở trang tải */
  const f = (v, ok = true) => async () => ({ ok, status: ok ? 200 : 403, json: async () => ({ tag_name: 'v' + v, html_url: 'https://github.com/tminhanhpro/SFides_Giao-Ly/releases/tag/v' + v }) });
  ({ log, c } = mk({ platform: 'darwin', fetch: f('0.3.0') }, [0])); await c.check(false); assert.deepStrictEqual(log.open, ['https://github.com/tminhanhpro/SFides_Giao-Ly/releases/tag/v0.3.0']);
  ({ log, c } = mk({ platform: 'darwin', fetch: f('0.1.0') }, [])); await c.check(false); assert.strictEqual(log.ask.length, 0, 'cùng phiên bản: không hỏi');
  ({ log, c } = mk({ platform: 'darwin', fetch: f('0.1.0', false) })); await c.check(true); assert(log.error[0].includes('403'), 'bấm tay + GitHub lỗi → báo lỗi');
  /* cấu hình đóng gói + quy trình phát hành */
  const pkg = require('../package.json'), root = path.join(__dirname, '..');
  assert(pkg.dependencies && pkg.dependencies['electron-updater'], 'electron-updater là dependencies (chạy lúc dùng)');
  assert.deepStrictEqual([pkg.build.publish[0].provider, pkg.build.publish[0].owner, pkg.build.publish[0].repo, pkg.build.publish[0].releaseType], ['github', 'tminhanhpro', 'SFides_Giao-Ly', 'release']);
  const rel = fs.readFileSync(path.join(root, '.github/workflows/release.yml'), 'utf8');
  assert(/tags: \['v\*'\]/.test(rel) && /contents: write/.test(rel) && /gh release upload/.test(rel) && /--clobber/.test(rel), 'workflow phát hành theo tag');
  assert(/Menu|Kiểm tra bản cập nhật/.test(fs.readFileSync(path.join(root, 'src/main/menu.js'), 'utf8')), 'menu Trợ giúp có "Kiểm tra bản cập nhật"');
  console.log('cap-nhat: tất cả test đạt');
})().catch(e => { console.error(e); process.exit(1); });
