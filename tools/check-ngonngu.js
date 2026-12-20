#!/usr/bin/env node
/* 4.1 — kiểm bộ dịch và nút 🌐.  NODE_PATH=<nơi-có-playwright> node tools/check-ngonngu.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0;
const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const btn = '[data-shell-lang]', html = () => page.evaluate(() => document.documentElement.lang);
  /* nút dạng viên thuốc: chữ = ngôn ngữ ĐANG DÙNG (VIE / EN); aria-label = ngôn ngữ sẽ đổi sang (i18n.js bindButton) */
  const pill = async () => [await page.textContent(btn), await page.getAttribute(btn, 'aria-label')];
  ok(await page.isVisible(btn) && JSON.stringify(await pill()) === JSON.stringify(['VIE', 'Switch to English']), 'thanh đầu có nút ngôn ngữ "VIE" (nhãn: Switch to English)');
  await page.evaluate(() => {
    SfidesI18n.add({ 'Lưu thử': 'Test save', 'Ô thử': 'Test box' });
    const d = document.createElement('div'); d.id = 'thu';
    d.innerHTML = '<button>Lưu thử</button><input placeholder="Ô thử" value="Lưu thử"><select><option>Lưu thử</option></select><span data-no-i18n>Lưu thử</span>';
    document.body.appendChild(d);
  });
  await page.click(btn); await page.waitForTimeout(300);
  const q = s => page.evaluate(s);
  ok(await html() === 'en' && await q(() => thu.querySelector('button').textContent) === 'Test save' && JSON.stringify(await pill()) === JSON.stringify(['EN', 'Chuyển sang tiếng Việt']), 'bấm thì chữ đổi sang tiếng Anh, nút thành "EN"');
  ok(await q(() => thu.querySelector('input').placeholder === 'Test box' && thu.querySelector('input').value === 'Lưu thử'), 'dịch placeholder, giữ nội dung đang nhập');
  ok(await q(() => thu.querySelector('select').value === 'Lưu thử' && thu.querySelector('option').textContent === 'Test save'), 'ô chọn giữ nguyên giá trị');
  ok(await q(() => thu.querySelector('span').textContent) === 'Lưu thử', 'vùng data-no-i18n không bị dịch');
  await q(() => { const b = document.createElement('b'); b.textContent = 'Lưu thử'; thu.appendChild(b); }); await page.waitForTimeout(100);
  ok(await q(() => thu.querySelector('b').textContent) === 'Test save', 'chữ thêm sau cũng được dịch');
  await q(() => window.dispatchEvent(new Event('beforeprint')));
  ok(await q(() => thu.querySelector('button').textContent) === 'Lưu thử', 'khi in trả về tiếng Việt');
  await q(() => window.dispatchEvent(new Event('afterprint')));
  await q(() => SFIDES.db.flush()); await page.reload(); await page.waitForTimeout(900);
  ok(await html() === 'en', 'tải lại vẫn nhớ English');
  ok(await page.locator('#sfLogin').count() === 0 || (await page.textContent('#sfLogin button[type=submit]')) === 'Sign in', 'màn đăng nhập theo ngôn ngữ đã chọn');
  if (await page.locator('#sfLogin').count()) await require('./lib/khoi-dong.js').dangNhap(page);
  await page.click(btn); await page.waitForTimeout(300);
  ok(await html() === 'vi' && JSON.stringify(await pill()) === JSON.stringify(['VIE', 'Switch to English']), 'bấm lại về tiếng Việt, nút về "VIE"');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
