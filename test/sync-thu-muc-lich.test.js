/* 8.9.7.4d — Drive ngắt khi chạy theo lịch / tự ghi: lý do được NHỚ (last.reason) và hiện ở "Lần chạy gần nhất"; tự ghi hỏng không còn mất dấu; khung thư mục kiểm lại sau lượt lịch. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const SL = require('../src/renderer/js/sync-lich.js'), E = require('../src/renderer/js/sync-loi-thu-muc.js'), SD = require('../src/main/syncdir.js');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const kindOf = m => { const c = E.classify(m); return c.kind === 'other' ? null : c.kind; };
const D = (d, h = 0, mi = 0) => new Date(2026, 11, d, h, mi, 0, 0);
const OFF = SD.MSG.offline + 'G:\\My Drive\\SFides', FULL = SD.MSG.full + 'D:\\Drive';

(async () => {
  const mk = (job, withKind = true) => {
    const meta = {}; let now = D(20, 7);
    const s = SL.create({ meta: () => meta, persist() { }, now: () => now, isBusy: () => false, job, kindOf: withKind ? kindOf : undefined });
    s.set({ enabled: true, mode: 'interval', every: 5 }); now = D(20, 7, 6); return { s, meta };
  };
  const ok = { receive: { packs: 1, rows: 2, errors: [], manual: 0, denied: 0 }, wrote: true };

  /* 1) bình thường: không có reason, hình dạng last không đổi */
  let m = mk(async () => ok); await m.s.tick();
  assert.deepStrictEqual(Object.keys(m.s.get().last).sort(), ['at', 'denied', 'errors', 'manual', 'ok', 'packs', 'rows', 'skipped', 'wrote'].sort()); assert.strictEqual(m.s.get().last.ok, true);

  /* 2) Drive ngắt lúc NHẬN (lỗi nằm trong receive.errors, có IPC bọc) */
  m = mk(async () => ({ receive: { packs: 0, rows: 0, errors: ["Error invoking remote method 'syncdir:list': Error: " + OFF], manual: 0, denied: 0 }, wrote: false })); await m.s.tick();
  let l = m.s.get().last; assert.deepStrictEqual([l.ok, l.errors, l.reason, l.wrote], [false, 1, 'offline', false]);
  /* lượt đã tính là chạy (không lặp mỗi 30 giây) */ assert(m.s.get().lastRunAt);

  /* 3) ghi gói hỏng (hết chỗ) dù nhận tốt: tính là 1 lỗi + lý do */
  m = mk(async () => ({ receive: { packs: 1, rows: 3, errors: [], manual: 0, denied: 0 }, wrote: false, writeError: FULL })); await m.s.tick();
  l = m.s.get().last; assert.deepStrictEqual([l.ok, l.errors, l.reason, l.packs, l.wrote], [false, 1, 'full', 1, false]);

  /* 4) job ném lỗi thư mục */
  m = mk(async () => { throw new Error(SD.MSG.gone + 'G:\\SFides'); }); await m.s.tick();
  l = m.s.get().last; assert.deepStrictEqual([l.ok, l.errors, l.reason], [false, 1, 'gone']);

  /* 5) lỗi KHÔNG phải của thư mục (gói hỏng) → không có reason; thiếu kindOf → cũng không */
  m = mk(async () => ({ receive: { packs: 0, errors: ['a.sfides: Tệp không phải gói đồng bộ SFides.'], manual: 0, denied: 0 }, wrote: true })); await m.s.tick();
  l = m.s.get().last; assert.strictEqual(l.errors, 1); assert(!('reason' in l));
  m = mk(async () => ({ receive: { packs: 0, errors: [OFF], manual: 0, denied: 0 }, wrote: false }), false); await m.s.tick(); assert(!('reason' in m.s.get().last), 'không có kindOf thì giữ hành vi cũ');
  /* lượt sau thành công → reason biến mất */
  m = mk(async () => ({ receive: { packs: 0, errors: [OFF], manual: 0, denied: 0 }, wrote: false })); await m.s.tick();
  assert.strictEqual(m.s.get().last.reason, 'offline');
  const meta2 = m.meta; const s2 = SL.create({ meta: () => meta2, persist() { }, now: () => D(20, 8), isBusy: () => false, job: async () => ok, kindOf }); await s2.runNow();
  assert(!('reason' in s2.get().last) && s2.get().last.ok === true);

  /* 6) tự ghi: lỗi ghi được nhớ, lượt sau thành công thì xóa */
  const ghi = rd('src/renderer/js/sync-tu-ghi.js');
  function root(opt) {
    const writes = []; const r = { SfidesSync: { outbox: () => [{ name: 'sfides-x.sfides', opts: {} }], build: async () => ({ seq: Math.random() }), pack: async () => new Uint8Array(1) },
      SfidesAutoReceive: { create: () => ({ receive: async () => ({ packs: 0, errors: [] }) }) },
      sfSyncDir: { get: async () => '/d', write: async n => { if (opt.fail()) throw new Error(FULL); writes.push(n); } } };
    r.SFIDES = { db: { state: { tables: {}, meta: {} }, flush() { } }, readFile: async () => null };
    r.console = { warn() { } };
    new Function('globalThis', 'window', ghi.replace("typeof window !== 'undefined' ? window : globalThis", 'globalThis'))(r, undefined); return { r, writes };
  }
  let fail = true; const t = root({ fail: () => fail });
  assert.strictEqual(t.r.SfidesAutoSync.lastWriteError(), '');
  let o = await t.r.SfidesAutoSync.scheduled(true);
  assert.strictEqual(o.wrote, false); assert.strictEqual(o.writeError, FULL); assert.strictEqual(t.r.SfidesAutoSync.lastWriteError(), FULL);
  fail = false; o = await t.r.SfidesAutoSync.scheduled(true);
  assert.strictEqual(o.wrote, true); assert.strictEqual(o.writeError, ''); assert.strictEqual(t.r.SfidesAutoSync.lastWriteError(), ''); assert.strictEqual(t.writes.length, 1);
  assert(/Lỗi \(Drive ngắt, hết chỗ…\) không làm phiền người dùng/.test(ghi), 'ghi chú đầu tệp cập nhật');

  /* 7) giao diện lịch: chip lý do + bước đầu; lỗi khác giữ câu cũ; có bản English */
  const win = { SfidesSyncUI: {}, SfidesSyncDirError: E, document: {} }; vm.runInNewContext(rd('src/renderer/js/sync-lich-ui.js'), { window: win });
  const chips = win.SfidesSyncUI.scheduleResultChips;
  const base = { ok: false, packs: 0, rows: 0, wrote: false, manual: 0, denied: 0, errors: 1 };
  for (const k of ['offline', 'gone', 'full', 'denied', 'readonly', 'busy', 'notdir', 'nofile']) {
    const h = chips(Object.assign({ reason: k }, base));
    assert(h.includes('sync__sched-chip--error">' + E.INFO[k].title.replace(/"/g, '&quot;') + '<') && h.includes(E.INFO[k].hints[0].replace(/"/g, '&quot;')), k + ': chip lý do + bước đầu');
    assert(!h.includes('Có 1 lỗi'), k + ': không còn câu chung chung');
    for (const tx of [E.INFO[k].title, E.INFO[k].hints[0]]) assert.notStrictEqual(I.translate(tx), tx);
  }
  assert(chips(base).includes('Có 1 lỗi (thư mục không truy cập được, Drive ngắt…).'), 'lỗi khác: câu cũ');
  assert(chips(Object.assign({ reason: 'khong-co' }, base)).includes('Có 1 lỗi'), 'reason lạ không vỡ');
  assert(!chips({ ok: true, packs: 0, wrote: true, errors: 0 }).includes('sync__sched-chip--error'));

  /* 8) nối dây */
  const app = rd('src/renderer/js/app.js'), lui = rd('src/renderer/js/sync-lich-ui.js'), fui = rd('src/renderer/js/sync-folder-ui.js');
  assert(/kindOf:function\(m\)/.test(app) && /SfidesSyncDirError\.classify\(m\)/.test(app), 'app.js truyền kindOf cho lịch');
  assert(/dispatchEvent\(new window\.CustomEvent\('sfides:folder-recheck'\)\)/.test(lui) && /addEventListener\('sfides:folder-recheck', again\)/.test(fui) && /host\.isConnected/.test(fui) && /removeEventListener\('sfides:folder-recheck', again\)/.test(fui), 'lịch báo khung thư mục kiểm lại; tự gỡ khi khung đóng');
  console.log('sync-thu-muc-lich: tất cả test đạt'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
