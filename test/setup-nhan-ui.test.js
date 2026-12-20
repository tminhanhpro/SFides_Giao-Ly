// 8.9.3b.2: màn khởi tạo có nút "Nhận dữ liệu từ máy quản trị…"; chọn đúng gói thì sang màn đăng nhập, chọn sai thì báo lỗi và ở lại
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js'), P = require('../src/renderer/js/policy.js');
const Setup = require('../src/renderer/js/setup.js'), Nhan = require('../src/renderer/js/setup-nhan.js');
const rd = f => fs.readFileSync(path.join(__dirname, '../src/renderer/js', f), 'utf8');
const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} }, beforeSave: S.stamp });

// nguồn: app.js phải xử lý p rỗng, setup-ui.js có nút
assert(/if\(p\) SfidesLoginUI\.remember\(p\)/.test(rd('app.js')), 'app.js: không nhớ hồ sơ khi nhận dữ liệu');
assert(/sfSetupRecv/.test(rd('setup-ui.js')) && /accept="\.sfides"/.test(rd('setup-ui.js')));

function fakeDom() {
  const reg = {};
  const el = () => ({ classes: new Set(), classList: { add() {}, remove() {}, toggle() {} }, attrs: {}, style: {}, files: [], value: '', textContent: '',
    addEventListener() {}, focus() {}, remove() { this.removed = true; }, click() { this.clicked = true; }, setAttribute() {}, removeAttribute() {},
    querySelectorAll() { return []; }, querySelector(sel) { return reg[sel] || (reg[sel] = el()); } });
  const box = el(); box.querySelector = sel => reg[sel] || (reg[sel] = el());
  reg.form = el(); reg.form.elements = { parish_name: el(), password: el(), password2: el() };
  return { reg, box, document: { createElement: () => box, body: { appendChild() {} } } };
}
async function chay(db, bytes) {
  const d = fakeDom(), win = { SFIDES: { writeFile: async () => {}, backup() {} } };
  const ctx = { window: win, SFIDES: win.SFIDES, document: d.document, SfidesSetup: Setup, SfidesSetupNhan: Nhan, console, Uint8Array, setTimeout: f => { f(); return 0; } };
  win.window = win; vm.createContext(ctx); vm.runInContext(rd('setup-ui.js'), ctx);
  let done, val = 'chưa'; const p = win.SfidesSetupUI.show(db).then(v => { done = true; val = v; }); p.catch(e => { console.error('show lỗi:', e); });
  const file = d.reg['#sfSetupFile'], recv = d.reg['#sfSetupRecv'], msg = d.reg['#sfSetupRecvMsg'];
  recv.onclick(); assert(file.clicked, 'bấm nút thì mở hộp chọn tệp');
  file.files = [{ arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }];
  await file.onchange(); await new Promise(r => setImmediate(r));
  return { done: !!done, val, msg: msg.textContent, recvDisabled: recv.disabled, boxRemoved: !!d.box.removed };
}
(async () => {
  const ad = mk(); ad.setPolicy(P.create(ad)); ad.setUser({ id: 'ad', role: 'admin', roles: ['admin'] });
  const l1 = (await ad.client.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  await ad.client.from('profiles').insert([{ id: 'ad', username: 'ad', role: 'admin', roles: ['admin'], password_hash: 'H' }, { id: 'A', username: 'glv1', role: 'giao_ly_vien', roles: ['giao_ly_vien'], password_hash: 'H-A' }]);
  await ad.client.from('giao_ly_phan_cong').insert({ lop_id: l1.id, user_id: 'A' });
  const pA = await S.pack(await S.build(ad.state, S.outbox(ad, P)[1].opts));

  // đúng gói: nhận, báo tài khoản, sang màn đăng nhập (resolve null)
  const m = mk(), ok = await chay(m, pA);
  assert(ok.done && ok.val === null && ok.boxRemoved, 'nhận xong thì đóng màn khởi tạo, resolve(null)');
  assert(/glv1/.test(ok.msg), 'báo tài khoản đăng nhập: ' + ok.msg);
  assert(!Setup.needsSetup(m) && m.state.tables.giao_ly_lop.length === 1);

  // sai gói: báo lỗi, ở lại màn khởi tạo, nút bấm lại được, không ghi gì
  const m2 = mk(), bad = await chay(m2, new Uint8Array([1, 2, 3]));
  assert(!bad.done && !bad.recvDisabled && /không đọc được|không phải gói/.test(bad.msg), 'lỗi: ' + bad.msg);
  assert(Setup.needsSetup(m2) && m2.state.tables.profiles.length === 0);
  console.log('setup-nhan-ui: tất cả test đạt');
})().catch(e => { console.error(e); process.exit(1); });
