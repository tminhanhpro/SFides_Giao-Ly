#!/usr/bin/env node
/* 3.6 — kiểm ba hộp khóa khôi phục.  NODE_PATH=<nơi-có-playwright> node tools/check-khoa.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0, khoa = '';
const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong({ onState: async (n, p) => {
    if (n !== 'key') return;
    khoa = (await p.textContent('#sfKey [data-key]')).trim();
    ok(await p.isDisabled('#sfKey [data-go]'), 'chưa xác nhận thì không đi tiếp được');
    await p.keyboard.press('Escape'); ok(await p.locator('#sfKey').count() === 1, 'Esc không bỏ qua được màn khóa');
    await p.click('#sfKey [data-dl]'); ok((await p.textContent('#sfKey [data-note]')).includes('Đã tạo file'), 'tải file có thông báo');
    if (dir) await p.screenshot({ path: dir + '/khoa.png' });
  } });
  await page.click('[data-shell-user]'); await page.click('[data-shell-act="logout"]'); await page.waitForTimeout(600);
  await page.click('#sfRecoverLink'); await page.waitForTimeout(600); if (dir) await page.screenshot({ path: dir + '/khoi-phuc.png' });
  await page.keyboard.press('Escape'); ok(await page.locator('#sfRecover').count() === 0, 'Esc đóng hộp khôi phục');
  await page.click('#sfRecoverLink');
  const dien = async (k, a, b) => { for (const [n, v] of Object.entries({ key: k, username: 'quantri', password: a, password2: b })) await page.fill('#sfRecover [name=' + n + ']', v); await page.click('#sfRecover button[type=submit]'); };
  await dien(khoa, 'matkhau2', 'khac'); ok((await page.textContent('#sfRecover [data-msg]')).includes('không khớp'), 'mật khẩu lệch thì báo lỗi');
  await dien(khoa, 'matkhau2', 'matkhau2'); await page.waitForSelector('#sfKey', { timeout: 8000 });
  ok((await page.textContent('#sfKey [data-key]')).trim() !== khoa, 'đặt lại xong cấp khóa mới');
  await page.check('#sfKey [data-ok]'); await page.click('#sfKey [data-go]');
  await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau2'); await page.click('#sfLogin button[type=submit]'); await page.waitForTimeout(1200);
  ok(await page.locator('#sfLogin').count() === 0, 'mật khẩu mới đăng nhập được');
  await page.evaluate(() => SfidesRecoveryUI.regenerate(SFIDES.db));
  await page.fill('#sfRegen [name=password]', 'sai'); await page.click('#sfRegen button[type=submit]'); await page.waitForTimeout(800);
  ok(await page.locator('#sfRegen [data-msg]').isVisible() && await page.isEnabled('#sfRegen button[type=submit]'), 'tạo lại khóa: sai mật khẩu báo lỗi, bấm lại được');
  await page.fill('#sfRegen [name=password]', 'matkhau2'); await page.click('#sfRegen button[type=submit]'); await page.waitForSelector('#sfKey', { timeout: 8000 });
  ok(true, 'tạo lại khóa thành công');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
