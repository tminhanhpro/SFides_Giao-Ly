/* 8.9.6 — lịch tự đồng bộ: tính mốc (mỗi ngày / các thứ / mỗi N phút), chạy bù một lần, hoãn khi bận, lưu cài đặt, nối dây. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const J = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f), rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const SL = require(J('sync-lich.js')), S = require(J('sync.js')), R = require(J('sync-tu-nhan.js')), L = require(J('localdb.js'));
const D = (d, h = 0, m = 0) => new Date(2026, 11, d, h, m, 0, 0); /* tháng 12/2026: 20 = Chủ nhật, 21 = Thứ hai */
const iso = d => d.toISOString();
(async () => {
  /* ---- chuẩn hóa ---- */
  const c = SL.clean({ enabled: true, mode: 'x', times: ['8:00', '08:00', '17:30', '25:00', 'abc', '07:5'], days: [1, 1, 9, 'a', 0], every: 3 });
  assert.deepStrictEqual([c.enabled, c.mode, c.times, c.days, c.every], [true, 'daily', ['08:00', '17:30'], [0, 1], 60]);
  assert.deepStrictEqual(SL.clean(null).times, ['08:00']); assert.strictEqual(SL.clean({ enabled: 'true' }).enabled, false);

  /* ---- mỗi ngày: mốc 08:00 và 17:30, bật lúc 07:00 ---- */
  let cfg = SL.clean({ enabled: true, mode: 'daily', times: ['08:00', '17:30'], enabledAt: iso(D(20, 7)) });
  assert.strictEqual(SL.isDue(cfg, D(20, 7, 59)), false); assert.strictEqual(SL.isDue(cfg, D(20, 8, 0)), true);
  assert.strictEqual(+SL.nextRun(cfg, D(20, 7, 30)), +D(20, 8));
  cfg.lastRunAt = iso(D(20, 8, 1)); assert.strictEqual(SL.isDue(cfg, D(20, 17, 29)), false); assert.strictEqual(+SL.nextRun(cfg, D(20, 9)), +D(20, 17, 30));
  assert.strictEqual(SL.isDue(cfg, D(20, 17, 30)), true);
  cfg.lastRunAt = iso(D(20, 17, 31)); assert.strictEqual(+SL.nextRun(cfg, D(20, 18)), +D(21, 8), 'qua ngày hôm sau');
  /* mở app muộn: lỡ mốc 08:00 và 17:30 hôm qua → chỉ chạy bù MỘT lần */
  cfg.lastRunAt = iso(D(19, 8, 1)); assert.strictEqual(SL.isDue(cfg, D(20, 19)), true);
  cfg.lastRunAt = iso(D(20, 19, 0)); assert.strictEqual(SL.isDue(cfg, D(20, 19, 1)), false, 'sau khi chạy bù thì không chạy lại ngay');
  /* mốc trước lúc bật lịch không bị chạy bù */
  cfg = SL.clean({ enabled: true, times: ['08:00'], enabledAt: iso(D(20, 9)) }); assert.strictEqual(SL.isDue(cfg, D(20, 9, 1)), false); assert.strictEqual(+SL.nextRun(cfg, D(20, 9, 1)), +D(21, 8));
  /* tắt */
  assert.strictEqual(SL.isDue(Object.assign({}, cfg, { enabled: false }), D(22)), false); assert.strictEqual(SL.nextRun(Object.assign({}, cfg, { enabled: false }), D(22)), null);

  /* ---- các thứ trong tuần (Thứ hai + Thứ tư) ---- */
  cfg = SL.clean({ enabled: true, mode: 'weekly', days: [1, 3], times: ['08:00'], enabledAt: iso(D(20, 0)) });
  assert.strictEqual(SL.isDue(cfg, D(20, 12)), false, 'Chủ nhật không có trong lịch'); assert.strictEqual(+SL.nextRun(cfg, D(20, 12)), +D(21, 8));
  assert.strictEqual(SL.isDue(cfg, D(21, 8, 0)), true); cfg.lastRunAt = iso(D(21, 8, 1));
  assert.strictEqual(+SL.nextRun(cfg, D(21, 9)), +D(23, 8), 'Thứ tư 23/12');
  cfg.lastRunAt = iso(D(23, 8, 1)); assert.strictEqual(+SL.nextRun(cfg, D(23, 9)), +D(28, 8), 'sang tuần sau (Thứ hai 28/12)');

  /* ---- mỗi N phút ---- */
  cfg = SL.clean({ enabled: true, mode: 'interval', every: 15, enabledAt: iso(D(20, 10)) });
  assert.strictEqual(SL.isDue(cfg, D(20, 10, 14)), false); assert.strictEqual(SL.isDue(cfg, D(20, 10, 15)), true);
  cfg.lastRunAt = iso(D(20, 10, 15)); assert.strictEqual(+SL.nextRun(cfg, D(20, 10, 16)), +D(20, 10, 30)); assert.strictEqual(SL.isDue(cfg, D(20, 10, 29)), false);

  /* ---- kiểm tra giá trị nhập ---- */
  const mkSched = (o = {}) => {
    const meta = {}; let now = D(20, 7), persists = 0, jobs = [], busy = false, timers = [];
    const s = SL.create(Object.assign({ meta: () => meta, persist: () => { persists++; }, now: () => now, isBusy: () => busy,
      job: async f => { jobs.push(f); if (o.throws) throw new Error('Drive ngắt'); return o.result || { receive: { packs: 2, rows: 5, errors: [], manual: 0, denied: 0 }, wrote: true }; },
      setInterval: (fn, ms) => { timers.push(['i', ms]); return 1; }, setTimeout: (fn, ms) => { timers.push(['t', ms]); return 2; }, clearInterval: () => timers.push(['ci']), clearTimeout: () => timers.push(['ct']) }, o.deps));
    return { s, meta, jobs, timers, get persists() { return persists; }, setNow: d => { now = d; }, setBusy: b => { busy = b; } };
  };
  let m = mkSched();
  assert.throws(() => m.s.set({ times: ['25:00'] }), /^Error: Giờ không hợp lệ: 25:00$/); assert.throws(() => m.s.set({ times: [] }), /Nhập ít nhất một giờ\./);
  assert.throws(() => m.s.set({ days: [] }), /Chọn ít nhất một ngày trong tuần\./); assert.throws(() => m.s.set({ every: 4 }), /Số phút phải từ 5 đến 1440\./); assert.throws(() => m.s.set({ every: 1.5 }), /Số phút phải/);
  assert.throws(() => m.s.set({ mode: 'hourly' }), /Kiểu lịch không hợp lệ\./); assert.strictEqual(m.persists, 0, 'giá trị sai không lưu gì');
  m.s.set({ enabled: true, mode: 'daily', times: ['8:00', '17:30'] });
  assert.deepStrictEqual(m.meta.syncSchedule.times, ['08:00', '17:30']); assert.strictEqual(m.meta.syncSchedule.enabledAt, iso(D(20, 7))); assert.strictEqual(m.persists, 1);
  m.s.set({ every: 30 }); assert.strictEqual(m.meta.syncSchedule.enabledAt, iso(D(20, 7)), 'sửa lịch không đổi mốc bật'); assert.strictEqual(m.s.get().every, 30);
  assert(!/syncSchedule|08:00/.test(JSON.stringify(await S.build({ tables: { t: [{ id: '1' }] }, meta: { syncSchedule: m.meta.syncSchedule } }, {}))), 'lịch không nằm trong gói đồng bộ');

  /* ---- bộ hẹn giờ: tick ---- */
  assert.deepStrictEqual(await m.s.tick(), { skipped: 'not-due' }); assert.strictEqual(m.jobs.length, 0);
  m.setNow(D(20, 8, 0)); m.setBusy(true);
  assert.deepStrictEqual(await m.s.tick(), { skipped: 'busy' }); assert.strictEqual(m.jobs.length, 0); assert.strictEqual(m.s.get().lastRunAt, undefined, 'bận → chưa tính là đã chạy');
  m.setBusy(false); let r = await m.s.tick();
  assert.strictEqual(r.ran, true); assert.deepStrictEqual(m.jobs, [false]);
  assert.deepStrictEqual(m.s.get().last, { at: iso(D(20, 8)), ok: true, packs: 2, rows: 5, manual: 0, denied: 0, errors: 0, wrote: true, skipped: null }); assert.strictEqual(m.s.get().lastRunAt, iso(D(20, 8)));
  assert.deepStrictEqual(await m.s.tick(), { skipped: 'not-due' }); assert.strictEqual(+m.s.status().next, +D(20, 17, 30));
  /* tắt lịch → không chạy */
  m.s.set({ enabled: false }); m.setNow(D(20, 18)); assert.deepStrictEqual(await m.s.tick(), { skipped: 'idle' });
  /* chạy thử ngay: bỏ qua giờ hẹn, lịch tắt và việc bận; truyền force=true */
  m.setBusy(true); r = await m.s.runNow(); assert.strictEqual(r.ran, true); assert.strictEqual(m.jobs[m.jobs.length - 1], true); assert.strictEqual(m.s.get().lastRunAt, iso(D(20, 18)));
  /* job báo bận (tranh chấp) khi không ép → không tính là đã chạy */
  m = mkSched({ result: { receive: { skipped: 'busy', errors: [] }, wrote: false } }); m.s.set({ enabled: true, mode: 'interval', every: 5 }); m.setNow(D(20, 7, 6));
  assert.deepStrictEqual(await m.s.tick(), { skipped: 'busy' }); assert.strictEqual(m.s.get().lastRunAt, undefined);
  /* thư mục chưa chọn / lỗi: ghi nhận, ok=false, vẫn tính là đã chạy (không lặp mỗi 30 giây) */
  m = mkSched({ result: { receive: { skipped: 'no-dir', errors: [] }, wrote: false } }); m.s.set({ enabled: true, mode: 'interval', every: 5 }); m.setNow(D(20, 7, 6)); await m.s.tick();
  assert.strictEqual(m.s.get().last.ok, false); assert.strictEqual(m.s.get().last.skipped, 'no-dir'); assert(m.s.get().lastRunAt);
  m = mkSched({ throws: true }); m.s.set({ enabled: true, mode: 'interval', every: 5 }); m.setNow(D(20, 7, 6)); await m.s.tick();
  assert.deepStrictEqual([m.s.get().last.ok, m.s.get().last.errors], [false, 1]);
  m = mkSched({ result: { receive: { packs: 1, rows: 1, errors: ['a: hỏng'], manual: 1, denied: 2 }, wrote: true } }); m.s.set({ enabled: true, mode: 'interval', every: 5 }); m.setNow(D(20, 7, 6)); await m.s.tick();
  assert.deepStrictEqual([m.s.get().last.ok, m.s.get().last.errors, m.s.get().last.manual, m.s.get().last.denied], [false, 1, 1, 2]);
  /* chạy chồng */
  let rel; m = mkSched({ deps: { job: () => new Promise(ok => { rel = () => ok({ receive: { errors: [] }, wrote: false }); }) } });
  const p1 = m.s.runNow(); assert.deepStrictEqual(await m.s.runNow(), { skipped: 'running' }); assert.strictEqual(m.s.status().running, true); rel(); await p1; assert.strictEqual(m.s.status().running, false);
  /* start / stop */
  m = mkSched(); m.s.start(); m.s.start(); assert.deepStrictEqual(m.timers, [['i', 30000], ['t', 5000]]); m.s.stop(); assert.deepStrictEqual(m.timers.slice(2), [['ci'], ['ct']]);

  /* ---- nhận tự động có force: bỏ qua việc bận khi người dùng bấm Chạy thử ngay ---- */
  const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => { } }, beforeSave: S.stamp });
  const x1 = mk(), x2 = mk(); await x1.client.from('giao_ly_lop').insert({ ten_lop: 'L' }); S.stamp(x1.state, '2026-12-01T00:00:00.000Z');
  const files = { ['sfides-' + S.meta(x1.state).dbId + '.sfides']: { bytes: await S.pack(await S.build(x1.state, {})), mtime: 1 } };
  const dir = { get: async () => '/d', list: async () => Object.keys(files).map(n => ({ name: n, size: files[n].bytes.length, mtime: 1 })), read: async n => files[n].bytes };
  const rx = R.create({ db: x2, dir, Sync: S, Policy: null, backup() { }, writeFile: async () => { }, isBusy: () => true });
  assert.strictEqual((await rx.receive()).skipped, 'busy'); assert.strictEqual(x2.state.tables.giao_ly_lop.length, 0);
  assert.strictEqual((await rx.receive({ force: true })).packs, 1); assert.strictEqual(x2.state.tables.giao_ly_lop.length, 1);

  /* ---- SfidesAutoSync.scheduled: nhận (force theo tham số) rồi ghi; không ghi khi chưa có thư mục ---- */
  const ghi = rd('src/renderer/js/sync-tu-ghi.js');
  function root(rcv) {
    const writes = [], calls = [], r = { SfidesSync: S, SfidesAutoReceive: { create: () => ({ receive: async o => { calls.push(o); return rcv; } }) }, sfSyncDir: { get: async () => '/d', write: async n => writes.push(n) } };
    r.SFIDES = { db: { state: { tables: { t: [{ id: '1' }] }, meta: {} }, flush() { } }, readFile: async () => null };
    new Function('globalThis', 'window', ghi.replace("typeof window !== 'undefined' ? window : globalThis", 'globalThis'))(r, undefined); return { r, writes, calls };
  }
  let t = root({ packs: 0, errors: [] }); let o = await t.r.SfidesAutoSync.scheduled(true);
  assert.deepStrictEqual(t.calls, [{ force: true }]); assert.strictEqual(o.wrote, true); assert.strictEqual(t.writes.length, 1);
  t = root({ packs: 0, errors: [] }); await t.r.SfidesAutoSync.scheduled(false); assert.deepStrictEqual(t.calls, [{ force: false }]);
  t = root({ skipped: 'no-dir', errors: [] }); o = await t.r.SfidesAutoSync.scheduled(false); assert.strictEqual(o.wrote, false); assert.strictEqual(t.writes.length, 0);
  t = root({ skipped: 'busy', errors: [] }); o = await t.r.SfidesAutoSync.scheduled(false); assert.strictEqual(t.writes.length, 0);

  /* ---- nối dây ---- */
  const app = rd('src/renderer/js/app.js'); assert(/SfidesSyncSchedule\.create\(/.test(app) && /SfidesAutoSync\.scheduled\(f\)/.test(app) && /sched\.start\(\)/.test(app) && /window\.sfSyncDir/.test(app));
  const html = rd('src/renderer/index.html'), pos = n => html.indexOf('js/' + n + '.js');
  assert(pos('sync-folder-ui') < pos('sync-lich') && pos('sync-lich') < pos('sync-lich-ui') && pos('sync-lich-ui') < pos('app'), 'thứ tự script');
  assert(/scheduleSection/.test(rd('src/renderer/js/sync-folder-ui.js')));
  assert(/data-sched-on/.test(rd('src/renderer/js/sync-lich-ui.js')) && /data-sched-run/.test(rd('src/renderer/js/sync-lich-ui.js')));

  /* ---- chữ tiếng Anh ---- */
  const I = require(J('i18n.js')); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
  ['Lịch tự đồng bộ', 'Bật lịch tự đồng bộ', 'Kiểu lịch', 'Mỗi ngày', 'Các thứ trong tuần', 'Cứ mỗi N phút', 'Giờ (cách nhau bằng dấu phẩy)', 'Số phút giữa hai lần', 'Lưu lịch', 'Chạy thử ngay', 'Lần chạy gần nhất', 'Lần tới', 'Lịch đang tắt', 'Xong', 'Có vấn đề',
    'Không có gì mới để nhận.', 'Đã ghi gói của máy này.', 'Gói của máy này không đổi.', 'Đã lưu lịch tự đồng bộ.', 'Đang có một lượt đồng bộ chạy.', 'Kiểu lịch không hợp lệ.', 'Nhập ít nhất một giờ.', 'Chọn ít nhất một ngày trong tuần.', 'Thứ Hai', 'Chúa Nhật',
    'Giờ không hợp lệ: 25:00', 'Số phút phải từ 5 đến 1440.', 'Đã nhận 5 thay đổi từ 2 gói.', '3 gói cần bạn chọn — hãy bấm Đồng bộ ngay.', 'Đã chặn 2 dòng ngoài quyền người gửi.', 'Có 1 lỗi (thư mục không truy cập được, Drive ngắt…).', 'Không chạy được: x', 'Đã nhận 4 thay đổi từ máy khác.',
    'Chưa chọn thư mục chung.', 'Đồng bộ chưa sẵn sàng.'].forEach(k => assert.notStrictEqual(I.translate(k), k, 'thiếu bản Anh: ' + k));
  assert.strictEqual(I.translate('Đã nhận 5 thay đổi từ 2 gói.'), 'Received 5 changes from 2 packages.');
  console.log('sync-lich OK');
})().catch(e => { console.error(e); process.exit(1); });
