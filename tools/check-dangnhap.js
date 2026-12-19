#!/usr/bin/env node
/* 3.4 — kiểm hành vi màn đăng nhập mới.  NODE_PATH=<nơi-có-playwright> node tools/check-dangnhap.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong({ onLogin: true, onState: async (n, p) => {
    if (n !== 'login') return;
    ok(await p.evaluate(() => document.activeElement.name === 'username'), 'con trỏ ở ô tên đăng nhập');
    await p.fill('#sfLogin [name=password]', 'x'); await p.click('#sfShowPw');
    ok(await p.getAttribute('#sfPass', 'type') === 'text', 'nút Hiện cho xem mật khẩu');
    await p.click('#sfShowPw'); ok(await p.getAttribute('#sfPass', 'type') === 'password', 'bấm lại thì ẩn');
    await p.fill('#sfLogin [name=username]', 'quantri'); await p.fill('#sfLogin [name=password]', 'sai'); await p.press('#sfPass', 'Enter'); await p.waitForTimeout(800);
    ok((await p.textContent('#sfLoginMsg')).includes('Sai tên'), 'Enter gửi biểu mẫu, sai mật khẩu báo lỗi');
    const dark = () => p.evaluate(() => document.documentElement.classList.contains('dark'));
    const truoc = await dark(); await p.click('#sfLoginTheme'); ok(await dark() !== truoc, 'đổi sáng/tối ngay ở màn đăng nhập');
    if (dir) await p.waitForTimeout(500); if (dir) await p.screenshot({ path: dir + '/dangnhap-toi.png' });
    await p.click('#sfLoginTheme'); if (dir) await p.waitForTimeout(500); if (dir) await p.screenshot({ path: dir + '/dangnhap-sang.png' });
    await p.click('#sfRecoverLink'); ok(await p.locator('#sfRecover').isVisible(), 'mở được hộp khôi phục'); await p.click('#sfRecover [data-close]');
  } });
  ok(await page.locator('#sfLogin').count() === 0, 'đăng nhập đúng thì vào app');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
