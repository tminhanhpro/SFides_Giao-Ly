// 8.9.3b.3b: màn khởi tạo (bản Electron) có ô tên đăng nhập + nút "Nhận từ thư mục chung…"
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js'), P = require('../src/renderer/js/policy.js');
const Setup = require('../src/renderer/js/setup.js'), Nhan = require('../src/renderer/js/setup-nhan.js');
const rd = f => fs.readFileSync(path.join(__dirname, '../src/renderer/js', f), 'utf8');
const mk = () => L.create({ schema: require('../schema.json'), backend: { load: () => null, save: () => {} }, beforeSave: S.stamp });

function fakeDom() {
  const reg = {};
  const el = () => ({ classList: { add() {}, remove() {}, toggle() {} }, style: {}, files: [], value: '', textContent: '', innerHTML: '',
    addEventListener() {}, focus() { this.focused = true; }, remove() { this.removed = true; }, click() { this.clicked = true; }, setAttribute() {}, removeAttribute() {},
    querySelectorAll() { return []; }, querySelector(sel) { return reg[sel] || (reg[sel] = el()); } });
  const box = el(); box.querySelector = sel => reg[sel] || (reg[sel] = el());
  reg.form = el(); reg.form.elements = { parish_name: el(), password: el(), password2: el() };
  return { reg, box, document: { createElement: () => box, body: { appendChild() {} } } };
}
// chạy show(); trả về các phần tử giả + lời gọi sfSyncDir
function start(db, sfSyncDir) {
  const d = fakeDom(), win = { SFIDES: { writeFile: async () => {}, backup() {} } };
  if (sfSyncDir) win.sfSyncDir = sfSyncDir;
  const ctx = { window: win, SFIDES: win.SFIDES, document: d.document, SfidesSetup: Setup, SfidesSetupNhan: Nhan, console, Uint8Array, setTimeout: f => { f(); return 0; } };
  win.window = win; vm.createContext(ctx); vm.runInContext(rd('setup-ui.js'), ctx);
  const st = { done: false, val: 'chưa' };
  win.SfidesSetupUI.show(db).then(v => { st.done = true; st.val = v; }).catch(e => { console.error('show lỗi:', e); });
  return { d, st, btn: d.reg['#sfSetupRecvDir'], user: d.reg['#sfSetupRecvUser'], msg: d.reg['#sfSetupRecvMsg'], file: d.reg['#sfSetupRecv'] };
}
const tick = () => new Promise(r => setImmediate(r));

// nguồn: ô tên đăng nhập, nút, chặn Enter gửi biểu mẫu
const src = rd('setup-ui.js');
assert(/sfSetupRecvDir/.test(src) && /sfSetupRecvUser/.test(src) && /window\.sfSyncDir \?/.test(src), 'chỉ hiện khi có sfSyncDir');
assert(/e\.key==='Enter'\)\{ e\.preventDefault\(\)/.test(src), 'Enter ở ô tên không gửi biểu mẫu tạo quản trị');
assert(!/name="sfSetupRecvUser"|name=\\"sfSetupRecvUser/.test(src), 'ô tên không có thuộc tính name (không lẫn vào dữ liệu biểu mẫu)');

(async () => {
  const ad = mk(); ad.setPolicy(P.create(ad)); ad.setUser({ id: 'ad', role: 'admin', roles: ['admin'] });
  const l1 = (await ad.client.from('giao_ly_lop').insert({ ten_lop: 'Lớp 1' }).select().single()).data;
  await ad.client.from('profiles').insert([{ id: 'ad', username: 'ad', role: 'admin', roles: ['admin'], password_hash: 'H' }, { id: 'A', username: 'glv1', role: 'giao_ly_vien', roles: ['giao_ly_vien'], password_hash: 'H-A' }]);
  await ad.client.from('giao_ly_phan_cong').insert({ lop_id: l1.id, user_id: 'A' });
  const box = S.outbox(ad, P)[1], fA = { name: box.name, bytes: await S.pack(await S.build(ad.state, box.opts)) };
  const mkDir = (chosen = 'D:\\Drive\\SFides') => { const x = { chose: 0, choose: async () => { x.chose++; return chosen; }, get: async () => chosen, list: async () => chosen ? [{ name: fA.name, size: fA.bytes.length, mtime: 1 }] : [], read: async () => fA.bytes }; return x; };

  // 1. bản trình duyệt (không có sfSyncDir): không có ô / nút thư mục
  const web = start(mk(), null);
  assert(!/sfSetupRecvDir/.test(web.d.box.innerHTML), 'không có sfSyncDir thì không vẽ nút thư mục');

  // 2. có sfSyncDir: có ô + nút; Enter ở ô tên bấm nút thay vì gửi biểu mẫu
  const dir = mkDir(), m = mk(), t = start(m, dir);
  assert(/sfSetupRecvDir/.test(t.d.box.innerHTML) && /sfSetupRecvUser/.test(t.d.box.innerHTML));
  let prevented = false; t.user.onkeydown({ key: 'Enter', preventDefault() { prevented = true; } });
  assert(prevented && t.btn.clicked, 'Enter → bấm nút Nhận từ thư mục chung');

  // 3. chưa nhập tên: báo ngay, chưa mở hộp chọn thư mục
  t.user.value = '   '; await t.btn.onclick(); await tick();
  assert(/nhập tên đăng nhập/.test(t.msg.textContent) && dir.chose === 0 && t.user.focused && !t.btn.disabled);

  // 4. tên không có trong thư mục: báo lỗi, ở lại màn khởi tạo, nút bấm lại được, không ghi gì
  t.user.value = 'ai-do'; await t.btn.onclick(); await tick();
  assert(dir.chose === 1 && /Không tìm thấy gói dành cho "ai-do"/.test(t.msg.textContent), t.msg.textContent);
  assert(!t.st.done && !t.btn.disabled && !t.file.disabled && Setup.needsSetup(m) && m.state.tables.profiles.length === 0);

  // 5. đúng tên: nhận xong, báo tài khoản, đóng màn khởi tạo, resolve(null)
  t.user.value = 'GLV1'; await t.btn.onclick(); await tick();
  assert(t.st.done && t.st.val === null && t.d.box.removed, 'sang màn đăng nhập');
  assert(/glv1/.test(t.msg.textContent) && !Setup.needsSetup(m) && S.meta(m.state).scopeUser === 'A');
  assert(m.state.meta.syncSchedule && m.state.meta.syncSchedule.enabled === true, 'máy GLV có sẵn lịch tự đồng bộ (8.9.3b.4a)');
  assert.deepStrictEqual(m.state.tables.giao_ly_lop.map(x => x.ten_lop), ['Lớp 1']);

  // 6. hủy hộp chọn thư mục (không có thư mục nào): báo chưa chọn, không đọc gì
  const m6 = mk(), t6 = start(m6, mkDir('')); t6.user.value = 'glv1'; await t6.btn.onclick(); await tick();
  assert(/Chưa chọn thư mục chung/.test(t6.msg.textContent) && !t6.st.done && !t6.btn.disabled && Setup.needsSetup(m6));

  console.log('setup-nhan-thu-muc-ui: tất cả test đạt');
})().catch(e => { console.error(e); process.exit(1); });
