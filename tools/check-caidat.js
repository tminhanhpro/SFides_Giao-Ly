#!/usr/bin/env node
/* 3.5 — kiểm màn cài đặt lần đầu.  NODE_PATH=<nơi-có-playwright> node tools/check-caidat.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, errors } = await khoiDong({ onState: async (n, p) => {
    if (n !== 'setup') return;
    ok(await p.evaluate(() => document.activeElement.name === 'parish_name'), 'con trỏ ở tên giáo xứ');
    await p.click('#sfSetup button[type=submit]'); await p.waitForTimeout(400);
    ok(await p.locator('#sfSetup [data-err]:visible').count() > 0, 'để trống thì báo lỗi dưới từng ô');
    ok(await p.evaluate(() => document.activeElement.getAttribute('aria-invalid') === 'true'), 'con trỏ nhảy tới ô lỗi đầu tiên');
    if (dir) { await p.screenshot({ path: dir + '/caidat-sang.png', fullPage: true }); }
    await p.fill('#sfSetup [name=parish_name]', 'x');
    ok(!(await p.locator('[data-err=parish_name]').isVisible()), 'gõ lại thì lỗi ô đó mất');
    await p.check('#sfSetupShowPw'); ok(await p.getAttribute('#sfs_password2', 'type') === 'text', 'Hiện mật khẩu áp cho cả hai ô');
    await p.uncheck('#sfSetupShowPw'); ok(await p.getAttribute('#sfs_password', 'type') === 'password', 'bỏ tick thì ẩn');
    await p.click('#sfSetupTheme'); await p.waitForTimeout(500); if (dir) await p.screenshot({ path: dir + '/caidat-toi.png' }); await p.click('#sfSetupTheme');
  } });
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
