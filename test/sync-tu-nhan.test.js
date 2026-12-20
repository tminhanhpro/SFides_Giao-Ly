/* 8.9.5 — nhận tự động: áp dụng theo quy tắc 8.9.4, không chạy khi đang nhập liệu, không tự áp dụng xung đột cần chọn, sao lưu trước, bỏ qua tệp không đổi. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js'), P = require('../src/renderer/js/policy.js'), R = require('../src/renderer/js/sync-tu-nhan.js');
const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => { } }, beforeSave: S.stamp });
const T = n => '2026-12-' + String(n).padStart(2, '0') + 'T08:00:00.000Z';
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function fakeDir(files, hasDir = true) {
  const d = { reads: 0, lists: 0, get: async () => hasDir ? '/drive' : '', list: async () => { d.lists++; return Object.keys(files).map(n => ({ name: n, size: files[n].bytes.length, mtime: files[n].mtime })); }, read: async n => { d.reads++; if (files[n].bad) throw new Error('hỏng'); return files[n].bytes; } };
  return d;
}
const put = async (files, name, pkg, mtime = 1) => { files[name] = { bytes: await S.pack(pkg), mtime }; };
(async () => {
  /* máy quản trị + máy GLV A */
  const ad = mk(); ad.setPolicy(P.create(ad)); ad.setUser({ id: 'ad', role: 'admin', roles: ['admin'] }); const c = ad.client;
  const l1 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp 2' }).select().single()).data;
  await c.from('profiles').insert([{ id: 'ad', username: 'ad', role: 'admin', roles: ['admin'] }, { id: 'A', username: 'a', role: 'giao_ly_vien', roles: ['giao_ly_vien'] }, { id: 'B', username: 'b', role: 'giao_ly_vien', roles: ['giao_ly_vien'] }]);
  await c.from('giao_ly_phan_cong').insert([{ lop_id: l1.id, user_id: 'A' }, { lop_id: l2.id, user_id: 'B' }]);
  const hv = (await c.from('giao_ly_hoc_vien').insert([{ ho_ten: 'HV1', lop_id: l1.id }, { ho_ten: 'HV2', lop_id: l1.id }]).select()).data;
  S.stamp(ad.state, T(1));
  const boxA = S.outbox(ad, P).find(x => x.to === 'A'), nameA = 'sfides-' + S.meta(ad.state).dbId + '-cho-A.sfides';

  /* ---- máy GLV A nhận tự động gói riêng của quản trị (lần đầu, chưa có gì) ---- */
  const mA = mk(); mA.setPolicy(P.create(mA)); mA.setUser({ id: 'A', role: 'giao_ly_vien', roles: ['giao_ly_vien'] });
  const filesA = {}; const toA = await S.build(ad.state, boxA.opts); toA.to = 'A';
  await put(filesA, nameA, toA);
  await put(filesA, 'sfides-' + S.meta(ad.state).dbId + '-cho-B.sfides', Object.assign(await S.build(ad.state, S.outbox(ad, P).find(x => x.to === 'B').opts), { to: 'B' })); /* gói của B: A không được đọc */
  await put(filesA, 'sfides-' + S.meta(ad.state).dbId + '.sfides', await S.build(ad.state, {}));                                              /* gói đầy đủ của quản trị: GLV không đọc */
  let backups = 0, notes = [], changes = [], dirA = fakeDir(filesA);
  const rxA = R.create({ db: mA, dir: dirA, Sync: S, Policy: P, backup: () => { backups++; }, writeFile: async () => { }, isBusy: () => false, onChange: i => changes.push(i), notify: m => notes.push(m) });
  let r = await rxA.receive();
  assert.strictEqual(r.packs, 1); assert(r.rows >= 4, 'có dòng mới: ' + r.rows); assert.deepStrictEqual(r.errors, []);
  assert.strictEqual(dirA.reads, 1, 'chỉ đọc đúng gói đề tên A');
  assert.deepStrictEqual(mA.state.tables.giao_ly_lop.map(x => x.ten_lop), ['Lớp 1']);
  assert.strictEqual(backups, 1); assert.strictEqual(changes.length, 1); assert.strictEqual(notes.length, 1); assert(/^Đã nhận \d+ thay đổi từ máy khác\.$/.test(notes[0]));
  /* nhận lần nữa: tệp không đổi → không đọc lại, không sao lưu, không báo */
  r = await rxA.receive(); assert.strictEqual(r.packs, 0); assert.strictEqual(dirA.reads, 1); assert.strictEqual(backups, 1); assert.strictEqual(notes.length, 1);
  /* tệp đổi (mtime mới) nhưng không có gì mới → đọc lại, không áp dụng, không báo */
  filesA[nameA].mtime = 2; r = await rxA.receive(); assert.strictEqual(dirA.reads, 2); assert.strictEqual(r.packs, 0); assert.strictEqual(notes.length, 1);

  /* ---- máy quản trị nhận gói của GLV A ---- */
  S.scopeFor(mA, P); /* nhớ máy GLV */
  const dKey = id => ad.state.tables.giao_ly_hoc_vien.find(x => x.id === id);
  mA.state.tables.giao_ly_hoc_vien.find(x => x.id === hv[0].id).ho_ten = 'HV1 (GLV)'; S.stamp(mA.state, T(5));
  dKey(hv[0].id).ho_ten = 'HV1 (QT)'; S.stamp(ad.state, T(9));                          /* xung đột có quy tắc: GLV thắng */
  const pkgA = await S.build(mA.state, { scope: S.scopeFor(mA, P) });
  const filesD = {}; await put(filesD, 'sfides-' + S.meta(mA.state).dbId + '.sfides', pkgA);
  backups = 0; notes = []; changes = [];
  const mkD = (o = {}) => R.create(Object.assign({ db: ad, dir: fakeDir(filesD), Sync: S, Policy: P, backup: () => { backups++; }, writeFile: async () => { }, isBusy: () => false, onChange: i => changes.push(i), notify: m => notes.push(m) }, o));

  /* đang nhập liệu → không chạy, không đụng dữ liệu */
  let busyDir = fakeDir(filesD); r = await mkD({ dir: busyDir, isBusy: () => true }).receive();
  assert.strictEqual(r.skipped, 'busy'); assert.strictEqual(busyDir.lists, 0, 'bận → không đọc thư mục'); assert.strictEqual(dKey(hv[0].id).ho_ten, 'HV1 (QT)'); assert.strictEqual(backups, 0);
  /* mở hộp thoại ngay trong lúc đọc tệp → bỏ, không áp dụng */
  let calls = 0; r = await mkD({ isBusy: () => ++calls >= 2 }).receive();
  assert.strictEqual(r.skipped, 'busy'); assert.strictEqual(dKey(hv[0].id).ho_ten, 'HV1 (QT)'); assert.strictEqual(backups, 0);
  /* chưa chọn thư mục */
  r = await mkD({ dir: fakeDir(filesD, false) }).receive(); assert.strictEqual(r.skipped, 'no-dir');
  /* chạy chồng */
  const rxD = mkD(); const [r1, r2] = await Promise.all([rxD.receive(), rxD.receive()]);
  assert.deepStrictEqual([r1.skipped, r2.skipped].sort(), ['running', null].sort());
  /* kết quả của lần chạy thật: bản GLV thắng, nhật ký ghi, có sao lưu */
  assert.strictEqual(dKey(hv[0].id).ho_ten, 'HV1 (GLV)'); assert.strictEqual(backups, 1);
  assert.deepStrictEqual(S.meta(ad.state).log.map(x => x.rule), ['glv-lop']); assert.strictEqual(changes.length, 1);

  /* ---- gói có dòng ngoài quyền người gửi: bị chặn, vẫn nhận phần hợp lệ ---- */
  const bad = JSON.parse(JSON.stringify(await S.build(mA.state, { scope: S.scopeFor(mA, P) })));
  const fake = { ho_ten: 'Giả', lop_id: l2.id, id: 'zz1' }; bad.rows.push({ k: 'giao_ly_hoc_vien|zz1', h: S.hash(fake), t: T(30), p: [], row: fake });
  const files3 = {}; await put(files3, 'sfides-x-glv.sfides', bad);
  r = await mkD({ dir: fakeDir(files3) }).receive(); assert.strictEqual(r.denied, 1); assert(!ad.state.tables.giao_ly_hoc_vien.some(x => x.id === 'zz1'));

  /* ---- hai máy cùng vai cùng sửa → không tự áp dụng, báo số gói cần chọn ---- */
  const x1 = mk(), x2 = mk(); await x1.client.from('giao_ly_lop').insert({ id: 'L', ten_lop: 'Chung' }); S.stamp(x1.state, T(1));
  const f = S.plan(x2.state, await S.build(x1.state, {}), {}); await S.apply(x2.state, f, {}, {});
  x1.state.tables.giao_ly_lop[0].ten_lop = 'X1'; S.stamp(x1.state, T(3)); x2.state.tables.giao_ly_lop[0].ten_lop = 'X2'; S.stamp(x2.state, T(4));
  const files4 = {}; await put(files4, 'sfides-' + S.meta(x1.state).dbId + '.sfides', await S.build(x1.state, {}));
  backups = 0; r = await R.create({ db: x2, dir: fakeDir(files4), Sync: S, Policy: P, backup: () => { backups++; }, isBusy: () => false }).receive();
  assert.strictEqual(r.manual, 1); assert.strictEqual(r.packs, 0); assert.strictEqual(x2.state.tables.giao_ly_lop[0].ten_lop, 'X2'); assert.strictEqual(backups, 0);

  /* ---- tệp hỏng không làm hỏng các tệp khác ---- */
  const files5 = {}; await put(files5, 'sfides-a-hong.sfides', {}); files5['sfides-a-hong.sfides'].bad = true;
  await put(files5, 'sfides-' + S.meta(mA.state).dbId + '.sfides', await S.build(mA.state, { scope: S.scopeFor(mA, P) }));
  mA.state.tables.giao_ly_hoc_vien.find(x => x.id === hv[1].id).ho_ten = 'HV2 (GLV)'; S.stamp(mA.state, T(40));
  files5['sfides-' + S.meta(mA.state).dbId + '.sfides'] = { bytes: await S.pack(await S.build(mA.state, { scope: S.scopeFor(mA, P) })), mtime: 5 };
  r = await mkD({ dir: fakeDir(files5) }).receive(); assert.strictEqual(r.errors.length, 1); assert(/^sfides-a-hong\.sfides: hỏng$/.test(r.errors[0])); assert.strictEqual(r.packs, 1);
  assert.strictEqual(dKey(hv[1].id).ho_ten, 'HV2 (GLV)');

  /* ---- nối dây: SfidesAutoSync.receive, build-index, không tự chạy khi chưa có hàm ---- */
  const ghi = rd('src/renderer/js/sync-tu-ghi.js');
  assert(/receive: receive/.test(ghi) && /SfidesAutoReceive\.create/.test(ghi) && /sfides:data-changed/.test(ghi));
  const bi = rd('tools/build-index.js'); assert(bi.indexOf("'js/sync-tu-ghi.js', 'js/sync-tu-nhan.js'") > 0, 'sync-tu-nhan.js nằm trong index');
  assert(/sync-tu-nhan\.js/.test(rd('src/renderer/index.html')), 'index.html đã ghép lại');
  const root = {}; new Function('globalThis', 'window', ghi.replace("typeof window !== 'undefined' ? window : globalThis", 'globalThis'))(root, undefined);
  assert.strictEqual((await root.SfidesAutoSync.receive()).skipped, 'not-ready');
  console.log('sync-tu-nhan OK');
})().catch(e => { console.error(e); process.exit(1); });
