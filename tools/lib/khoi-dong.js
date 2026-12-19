/* Dùng chung cho các công cụ kiểm (ui-lock, chụp ảnh…): mở app trong Chromium, đi qua cài đặt lần đầu → khóa khôi phục
 * → nạp dữ liệu mẫu → đăng nhập quản trị. Gọi onState(tên, page) khi màn hình đó đang hiện (setup, key, login).
 *   NODE_PATH=<nơi-có-playwright> */
'use strict';
const path = require('path');
const STUB = `window.lucide=window.lucide||{createIcons(){}};
window.XLSX=window.XLSX||{utils:{book_new:()=>({}),aoa_to_sheet:()=>({}),json_to_sheet:()=>({}),book_append_sheet(){}},writeFile(){}};
window.QRCode=window.QRCode||Object.assign(function(){},{CorrectLevel:{L:1,M:0,Q:3,H:2}});`;
const ROOT = path.join(__dirname, '..', '..'), INDEX = path.join(ROOT, 'src', 'renderer', 'index.html');

async function khoiDong(o) {
  o = o || {};
  const { chromium } = require('playwright'), on = o.onState || (async () => {});
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: o.viewport || { width: 1280, height: 900 }, colorScheme: o.colorScheme || 'light', deviceScaleFactor: o.deviceScaleFactor || 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', d => d.dismiss());
  await page.addInitScript(STUB);
  await page.goto('file://' + INDEX); await page.waitForTimeout(600);
  await on('setup', page);
  const f = (n, v) => page.fill('#sfSetup [name=' + n + ']', v);
  await f('parish_name', 'Giáo xứ Thử'); await f('full_name', 'Quản Trị'); await f('username', 'quantri');
  await f('password', 'matkhau1'); await f('password2', 'matkhau1');
  await page.click('#sfSetup button[type=submit]'); await page.waitForTimeout(1500);
  await on('key', page);
  await page.check('#sfKey [data-ok]'); await page.click('#sfKey [data-go]'); await page.waitForTimeout(600);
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
  if (o.onLogin) { await page.click('[data-shell-user]'); await page.click('[data-shell-act="logout"]'); await page.waitForTimeout(600); await on('login', page); await dangNhap(page); }
  else if (await page.locator('#sfLogin').count()) await dangNhap(page);
  return { browser, page, errors };
}
async function dangNhap(page) {
  await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau1');
  await page.click('#sfLogin button[type=submit]'); await page.waitForTimeout(1200);
}
module.exports = { khoiDong, dangNhap, ROOT, INDEX };
