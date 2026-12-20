#!/usr/bin/env node
/* Mở app trong Chromium, đi qua 3 tab, bấm thử mọi nút và gom lỗi.
 *   NODE_PATH=<noi-co-playwright> node tools/smoke.js [thu-muc-anh]
 * Thư viện chưa có trong vendor/ thì được thay bằng bản giả (chỉ để dò lỗi mã). */
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), r = path.join(root, 'src', 'renderer');
const STUB = `window.lucide=window.lucide||{createIcons(){}};
window.XLSX=window.XLSX||{utils:{book_new:()=>({}),aoa_to_sheet:()=>({}),json_to_sheet:()=>({}),book_append_sheet(){}},writeFile(){}};
window.QRCode=window.QRCode||Object.assign(function(){},{CorrectLevel:{L:1,M:0,Q:3,H:2}});`;

(async () => {
  const shots = process.argv[2];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = new Set(); let where = 'khởi động';
  page.on('pageerror', e => errors.add('[' + where + '] ' + e.message));
  page.on('console', m => { if (/error|warning/.test(m.type()) && !/ERR_FILE_NOT_FOUND|Failed to load resource/.test(m.text())) errors.add('[' + where + '] console: ' + m.text().slice(0, 200)); });
  page.on('dialog', d => d.dismiss());
  await page.addInitScript(STUB);
  const url = 'file://' + path.join(r, 'index.html');
  await page.goto(url); await page.waitForTimeout(600);

  // lần chạy đầu: điền form cài đặt (kiểm luôn giao diện 3.1)
  where = 'cài đặt lần đầu';
  if (!(await page.locator('#sfSetup').count())) errors.add('[cài đặt lần đầu] không hiện màn hình chạy lần đầu');
  else {
    await page.click('#sfSetup button[type=submit]'); await page.waitForTimeout(200);
    if (!(await page.locator('#sfSetup [data-err]:visible').count())) errors.add('[cài đặt lần đầu] form trống mà không báo lỗi');
    const f = (n, v) => page.fill('#sfSetup [name=' + n + ']', v);
    await f('parish_name', 'Giáo xứ Thử'); await f('full_name', 'Quản Trị'); await f('username', 'quantri');
    await f('password', 'matkhau1'); await f('password2', 'matkhau1');
    await page.click('#sfSetup button[type=submit]'); await page.waitForTimeout(1500);
    if (await page.locator('#sfSetup').count()) errors.add('[cài đặt lần đầu] điền đủ mà form vẫn còn');
    if (!(await page.locator('#sfKey').count())) errors.add('[khóa khôi phục] sau cài đặt không hiện màn hình khóa');
    else {
      global.RKEY = (await page.locator('#sfKey [data-key]').innerText()).trim();
      if (!(await page.locator('#sfKey [data-go]').isDisabled())) errors.add('[khóa khôi phục] đi tiếp được khi chưa xác nhận đã lưu');
      await page.check('#sfKey [data-ok]'); await page.click('#sfKey [data-go]'); await page.waitForTimeout(600);
    }
  }

  // dữ liệu mẫu: 1 lớp, 2 học viên, 1 sự kiện
  await page.evaluate(async () => {
    const c = SFIDES.db.client;
    const lop = (await c.from('giao_ly_lop').insert({ ten_lop: 'Rước Lễ 1', thu_tu: 1 }).select().single()).data;
    await c.from('giao_ly_hoc_vien').insert([{ ho_ten: 'Nguyễn Văn A', lop_id: lop.id }, { ho_ten: 'Trần Thị B', lop_id: lop.id }]);
    await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp B (không phân công)', thu_tu: 2 });
    await c.from('giao_ly_su_kien').insert({ ten: 'Trại hè' });
    await c.from('pastoral_registrations').insert({ type: 'giao_ly', status: 'approved', full_name: 'Lê Văn C', class_level: 'Rước Lễ 1' });
    SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(800);

  // đăng xuất → đăng nhập sai/đúng (kiểm 3.2)
  where = 'đăng nhập';
  await page.click('[data-shell-user]'); await page.click('[data-shell-act="logout"]'); await page.waitForTimeout(600);
  if (!(await page.locator('#sfLogin').count())) errors.add('[đăng nhập] sau đăng xuất không hiện màn hình đăng nhập');
  else {
    await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'sai');
    await page.click('#sfLogin button[type=submit]'); await page.waitForTimeout(500);
    if (!(await page.locator('#sfLoginMsg:visible').count())) errors.add('[đăng nhập] sai mật khẩu mà không báo lỗi');
    await page.fill('#sfLogin [name=password]', 'matkhau1');
    await page.click('#sfLogin button[type=submit]'); await page.waitForTimeout(1500);
    if (await page.locator('#sfLogin').count()) errors.add('[đăng nhập] đúng mật khẩu mà vẫn kẹt ở màn hình đăng nhập');
  }

  // khôi phục khẩn cấp (3.5): khóa sai bị từ chối; khóa đúng đặt lại mật khẩu và cấp khóa mới
  where = 'khôi phục';
  await page.click('[data-shell-user]'); await page.click('[data-shell-act="logout"]'); await page.waitForTimeout(600);
  await page.click('#sfRecoverLink'); await page.waitForTimeout(200);
  const rf = n => '#sfRecover form [name=' + n + ']';
  await page.fill(rf('key'), 'SFID-AAAAA-AAAAA-AAAAA-AAAAA-AAAAA'); await page.fill(rf('username'), 'quantri');
  await page.fill(rf('password'), 'matkhau1'); await page.fill(rf('password2'), 'matkhau1');
  await page.click('#sfRecover button[type=submit]'); await page.waitForTimeout(500);
  if (!(await page.locator('#sfRecover [data-msg]:visible').count())) errors.add('[khôi phục] khóa sai mà không báo lỗi');
  await page.fill(rf('key'), global.RKEY);
  await page.click('#sfRecover button[type=submit]'); await page.waitForTimeout(1500);
  if (!(await page.locator('#sfKey').count())) errors.add('[khôi phục] đúng khóa mà không cấp khóa mới');
  else {
    const k2 = (await page.locator('#sfKey [data-key]').innerText()).trim();
    if (k2 === global.RKEY) errors.add('[khôi phục] khóa mới trùng khóa cũ');
    await page.check('#sfKey [data-ok]'); await page.click('#sfKey [data-go]'); await page.waitForTimeout(400);
  }
  await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau1');
  await page.click('#sfLogin button[type=submit]'); await page.waitForTimeout(1200);
  if (await page.locator('#sfLogin').count()) errors.add('[khôi phục] không đăng nhập được sau khi khôi phục');

  // tài khoản (3.3): thêm GLV bằng giao diện, đăng nhập bằng MK tạm → bị buộc đổi MK
  where = 'tài khoản';
  await page.click('[data-nav="taikhoan"]'); await page.waitForTimeout(300);
  await page.click('#sfAcc [data-act=add]'); await page.waitForTimeout(200);
  const af = n => '#sfAcc form [name=' + n + ']';
  await page.fill(af('full_name'), 'GLV Thử'); await page.fill(af('username'), 'glvthu'); await page.fill(af('password'), 'tam12345');
  await page.click('#sfAcc form button[type=submit]'); await page.waitForTimeout(300);
  if (!(await page.locator('#sfAcc td:has-text("glvthu")').count())) errors.add('[tài khoản] thêm xong không thấy trong danh sách');
  await page.click('#sfAcc [data-act=close]'); await page.click('[data-shell-user]'); await page.click('[data-shell-act="logout"]'); await page.waitForTimeout(600);
  await page.fill('#sfLogin [name=username]', 'glvthu'); await page.fill('#sfLogin [name=password]', 'tam12345');
  await page.click('#sfLogin button[type=submit]'); await page.waitForTimeout(1200);
  if (!(await page.locator('#sfPwd').count())) errors.add('[tài khoản] đăng nhập MK tạm mà không bị buộc đổi MK');
  else {
    await page.fill('#sfPwd [name=old]', 'tam12345'); await page.fill('#sfPwd [name=new]', 'rieng12345'); await page.fill('#sfPwd [name=new2]', 'rieng12345');
    await page.click('#sfPwd button[type=submit]'); await page.waitForTimeout(800);
    if (await page.locator('#sfPwd').count()) errors.add('[tài khoản] đổi MK bắt buộc xong mà hộp thoại còn');
  }
  if (await page.locator('[data-nav="taikhoan"]:visible').count()) errors.add('[tài khoản] GLV lại thấy nút Tài khoản');
  // phân quyền theo lớp (3.4): GLV chỉ thấy lớp được phân công
  where = 'phân quyền lớp';
  await page.evaluate(() => { const d = SFIDES.db, lop = d.table('giao_ly_lop').find(l => l.ten_lop === 'Rước Lễ 1'), u = d.table('profiles').find(p => p.username === 'glvthu');
    d.table('giao_ly_phan_cong').push({ id: d.uuid(), lop_id: lop.id, user_id: u.id, vai_tro: 'chinh', active: true }); d.flush(); });
  await page.reload(); await page.waitForTimeout(800);
  await page.click('[data-nav="lop"]'); await page.waitForTimeout(500);
  const txt = await page.locator('main').innerText();
  if (!/Rước Lễ 1/.test(txt)) errors.add('[phân quyền lớp] GLV không thấy lớp được phân công');
  if (/Lớp B/.test(txt)) errors.add('[phân quyền lớp] GLV thấy lớp không được phân công');
  await page.click('[data-shell-user]'); await page.click('[data-shell-act="logout"]'); await page.waitForTimeout(600);
  await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau1');
  await page.click('#sfLogin button[type=submit]'); await page.waitForTimeout(1200);

  let clicked = 0; const counts = {}, rec = []; /* 9.3: ghi từng nút đã thử → REPORT=tệp.json */
  const label = async (b, i) => ((await b.innerText()).trim().replace(/\s+/g, ' ') || (await b.getAttribute('title')) || 'nút ' + i);
  /* 5.3: Lớp Giáo Lý có 6 tab con — mỗi tab được mở rồi bấm thử mọi nút nhìn thấy trong đó (tab đầu = mặc định) */
  const AREAS = [['lop', ''], ['lop', 'lesson'], ['lop', 'student'], ['lop', 'grade'], ['lop', 'exam'], ['lop', 'schedule'], ['sukien', ''], ['dangky', '']];
  /* SMOKE_ONLY="0,1,2" (chỉ số vùng trong AREAS) hoặc "sk" (chi tiết sự kiện): chạy từng phần để mỗi lệnh bash ≤ 300 giây; kết quả gộp vào REPORT. */
  const ONLY = process.env.SMOKE_ONLY ? process.env.SMOKE_ONLY.split(',') : null;
  for (const [ai, [tabBase, sub]] of AREAS.entries()) {
    if (ONLY && !ONLY.includes(String(ai))) continue;
    const tab = sub ? tabBase + '/' + sub : tabBase;
    const open = async () => {
      await page.reload(); await page.waitForTimeout(350);
      await page.click('[data-nav="' + tabBase + '"]'); await page.waitForTimeout(350);
      if (sub) { await page.click('[data-gl-subtab="' + sub + '"]'); await page.waitForTimeout(250); }
    };
    where = tab; await open();
    if (shots) await page.screenshot({ path: path.join(shots, tab + '.png'), fullPage: true });
    const sel = 'main button:visible:not([data-gl-section])';
    const n = await page.locator(sel).count(); counts[tab] = n;
    for (let i = 0; i < n; i++) {
      await open();
      const b = page.locator(sel).nth(i);
      if (!(await b.count())) continue;
      const lb = await label(b, i);
      if (!(await b.isEnabled())) { rec.push({ area: tab, label: lb, state: 'tắt' }); continue; }
      where = tab + ' › ' + lb;
      try { await b.click({ timeout: 1500 }); clicked++; rec.push({ area: tab, label: lb, state: 'ok' }); await page.waitForTimeout(250); } catch (e) { rec.push({ area: tab, label: lb, state: 'lỗi' }); errors.add('[' + where + '] không bấm được'); }
    }
  }
  // chi tiết sự kiện: mở từng tab con và bấm thử mọi nút trong đó
  const openSk = async key => {
    await page.reload(); await page.waitForTimeout(350);
    await page.click('[data-nav="sukien"]'); await page.waitForTimeout(350);
    await page.getByText('Chi tiết', { exact: false }).first().click(); await page.waitForTimeout(450);
    if (key) { await page.click('[data-sk-tab="' + key + '"]'); await page.waitForTimeout(350); }
  };
  if (!ONLY || ONLY.includes('sk')) {
  where = 'chi tiết sự kiện'; await openSk();
  const keys = await page.locator('[data-sk-tab]').evaluateAll(a => a.map(x => x.getAttribute('data-sk-tab')));
  for (const key of keys) {
    where = 'sự kiện/' + key; await openSk(key);
    if (shots) await page.screenshot({ path: path.join(shots, 'sk-' + key + '.png'), fullPage: true });
    const sel = '#skDetailView button:visible:not([data-sk-tab])';
    const n = await page.locator(sel).count(); counts['sk/' + key] = n;
    for (let i = 0; i < n; i++) {
      await openSk(key);
      const b = page.locator(sel).nth(i);
      if (!(await b.count())) continue;
      const lb = await label(b, i), area = 'sk/' + key;
      if (!(await b.isEnabled())) { rec.push({ area, label: lb, state: 'tắt' }); continue; }
      where = 'sự kiện/' + key + ' › ' + lb;
      try { await b.click({ timeout: 1500 }); clicked++; rec.push({ area, label: lb, state: 'ok' }); await page.waitForTimeout(250); } catch (e) { rec.push({ area, label: lb, state: 'lỗi' }); errors.add('[' + where + '] không bấm được'); }
    }
  }
  }
  if (process.env.REPORT) {
    let before = { loi: [], nut: [] };
    if (ONLY) try { before = JSON.parse(fs.readFileSync(process.env.REPORT, 'utf8')); } catch (e) {}
    fs.writeFileSync(process.env.REPORT, JSON.stringify({ ngay: new Date().toISOString().slice(0, 10), loi: [...new Set([...(before.loi || []), ...errors])], nut: [...(before.nut || []), ...rec] }, null, 1));
  }
  console.log('Số nút mỗi tab:', JSON.stringify(counts), '· đã bấm', clicked);
  console.log(errors.size ? 'LỖI (' + errors.size + '):\n' + [...errors].join('\n') : 'Không có lỗi.');
  await browser.close();
  process.exitCode = errors.size ? 1 : 0;
})();
