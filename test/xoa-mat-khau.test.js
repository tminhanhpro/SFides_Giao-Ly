// 8.9.9.4c: thao tác xóa của GLV / Huynh trưởng phải qua gxGuardDestructive (mật khẩu của chính mình)
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const G = f => fs.readFileSync(path.join(__dirname, '../src/renderer/js/giaoly', f), 'utf8');

// 1. chạy thật gxGuardDestructive với DOM giả
const src = G('11-sinh-de-mat-khau.js');
function chay(roles, coAsk, matKhauDung) {
  const asked = [], toasts = [];
  const el = { classList: { add() {}, remove() {}, contains() { return false; } }, addEventListener() {}, appendChild() {}, querySelector() { return null; } };
  const win = { currentUser: { roles } };
  const ctx = { window: win, document: { addEventListener() {}, getElementById() { return null; }, createElement() { return el; }, body: el }, toast: (m, v) => toasts.push(v + ':' + m), console, setTimeout, setInterval: () => 0, clearInterval() {} };
  win.window = win; vm.createContext(ctx); vm.runInContext(src, ctx);
  if (coAsk) win.gxAskPassword = async (d, t) => { asked.push([d, t]); return matKhauDung; }; else delete win.gxAskPassword;
  return win.gxGuardDestructive('mô tả', 'tiêu đề').then(r => ({ r, asked, toasts }));
}
(async () => {
  for (const vt of ['admin', 'bhg_admin', 'truong_ban_giao_ly', 'pho_ban_giao_ly']) {
    const o = await chay([vt], true, false);
    assert.strictEqual(o.r, true, vt + ' không bị hỏi thêm'); assert.strictEqual(o.asked.length, 0, vt + ' không được hiện hộp mật khẩu');
  }
  for (const vt of ['giao_ly_vien', 'huynh_truong']) {
    const dung = await chay([vt], true, true), sai = await chay([vt], true, false);
    assert.strictEqual(dung.r, true); assert.strictEqual(dung.asked.length, 1, vt + ' phải bị hỏi');
    assert.deepStrictEqual(dung.asked[0], ['mô tả', 'tiêu đề']);
    assert.strictEqual(sai.r, false, vt + ': sai mật khẩu thì không xóa');
    const chua = await chay([vt], false, true);
    assert.strictEqual(chua.r, false, vt + ': hộp chưa nạp thì chặn'); assert(chua.toasts.some(t => /^error:/.test(t)), 'phải báo lỗi');
  }
  assert.strictEqual((await chay(['pho_ban_giao_ly', 'giao_ly_vien'], true, false)).r, true, 'có vai trò Ban Giáo Lý thì không hỏi');
  assert.strictEqual((await chay([], true, true)).asked.length, 1, 'không rõ vai trò thì phải hỏi');

  // 2. nối mã nguồn: mỗi nút gọi cổng TRƯỚC lệnh xóa, và có nhánh chặn khi hàm chưa nạp
  function truoc(file, tenHam, lenhXoa) {
    const s = G(file), i = s.indexOf(tenHam); assert(i >= 0, file + ': không thấy ' + tenHam);
    const cuoi = s.indexOf('\n  }\n', i) > 0 ? s.indexOf('\n  }\n', i) : s.length, body = s.slice(i, cuoi);
    const g = body.indexOf('gxGuardDestructive('), x = body.indexOf(lenhXoa);
    assert(g >= 0 && x >= 0 && g < x, file + ' ' + tenHam + ': cổng mật khẩu phải đứng trước lệnh xóa');
    assert(/typeof window\.gxGuardDestructive\s*!==\s*'function'/.test(body), file + ' ' + tenHam + ': thiếu nhánh chặn khi chưa nạp');
  }
  truoc('04-bai-hoc.js', "data-ls-yes]').onclick", ".delete()");
  truoc('08-lich-hoc.js', 'async function doDelete', ".delete()");
  truoc('08-lich-hoc.js', 'async function doCopySched', ".delete()");
  truoc('10-de-thi.js', 'async function delRow', ".delete()");
  // xóa hàng loạt: ai cũng hỏi, chặn khi chưa nạp, không còn chữ "Admin"
  const dt = G('10-de-thi.js'), bi = dt.indexOf('async function bulkDelete'), bd = dt.slice(bi, dt.indexOf('async function load', bi));
  assert(/typeof window\.gxAskPassword\s*!==\s*'function'[^\n]*return/.test(bd), 'xóa hàng loạt: hộp chưa nạp phải chặn');
  assert(bd.indexOf('gxAskPassword(') < bd.indexOf('.delete()') && !/Admin/.test(bd), 'xóa hàng loạt: hỏi trước khi xóa, không ghi "Admin"');
  // hàm nằm trong tập mã được nạp
  assert(JSON.parse(fs.readFileSync(path.join(__dirname, '../src/renderer/js/giaoly/order.json'), 'utf8')).includes('11-sinh-de-mat-khau.js'));

  // 3. English cho các câu mới
  global.window = global.window || {};
  const dict = fs.readFileSync(path.join(__dirname, '../src/renderer/js/i18n-tu-dien.js'), 'utf8');
  for (const k of ['Nhập mật khẩu của bạn để xác nhận xoá bài học này.', 'Nhập mật khẩu của bạn để xác nhận xoá dòng lịch học này.', 'Ghi đè lịch học', 'Nhập mật khẩu của bạn để xác nhận xoá câu hỏi này.', 'Chưa nạp được hộp xác nhận mật khẩu, nên chưa thể xoá.'])
    assert(dict.includes("'" + k + "'"), 'thiếu English: ' + k);

  // 4. hướng dẫn nhắc đúng
  for (const f of ['HUONG-DAN-SU-DUNG.md', 'HUONG-DAN-SU-DUNG.en.md']) {
    const d = fs.readFileSync(path.join(__dirname, '../docs', f), 'utf8');
    assert(/Xóa cần mật khẩu|Deleting needs a password/.test(d), f + ' thiếu đoạn xóa cần mật khẩu');
    assert(!/mật khẩu quản trị; lệnh|administrator password; commands/.test(d), f + ' còn câu sai về xóa lớp');
  }
  console.log('xoa-mat-khau: tất cả test đạt');
})().catch(e => { console.error(e); process.exit(1); });
