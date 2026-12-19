#!/usr/bin/env node
/* Quét chữ tiếng Việt còn sót khi chọn English (theo khu vực đã có từ điển).  NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien.js [thu-muc-anh] */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
const quet = async (p, sel, ten) => {
  await p.waitForTimeout(350);
  const sot = await p.evaluate(sel => {
    const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
    const bo = e => e.closest('[data-no-i18n],script,style');
    document.querySelectorAll(sel).forEach(root => [root, ...root.querySelectorAll('*')].forEach(e => {
      if (bo(e) || !e.getClientRects().length) return;
      e.childNodes.forEach(n => { if (n.nodeType === 3 && VI.test(n.nodeValue.normalize('NFC'))) out.add(n.nodeValue.trim()); });
      for (const a of ['placeholder', 'title', 'aria-label', 'alt']) { const v = e.getAttribute(a); if (v && VI.test(v.normalize('NFC')) && !/Long Kiên/.test(v)) out.add(a + ': ' + v); }
    }));
    return [...out];
  }, sel);
  if (sot.length) loi++;
  console.log((sot.length ? 'LỖI ' : 'OK  ') + ten + (sot.length ? ' còn: ' + JSON.stringify(sot) : ''));
  if (dir) await p.screenshot({ path: dir + '/en-' + ten + '.png' });
};
(async () => {
  const { browser, page, errors } = await khoiDong({ onLogin: true, onState: async (n, p) => {
    if (n === 'setup') { await p.click('#sfSetupLang'); await p.click('#sfSetup button[type=submit]'); await quet(p, '#sfSetup', 'caidat'); }
    if (n === 'key') { await p.click('#sfKey [data-dl]'); await quet(p, '#sfKey', 'khoa'); }
    if (n === 'login') {
      await p.fill('#sfLogin [name=username]', 'quantri'); await p.fill('#sfLogin [name=password]', 'sai'); await p.click('#sfLogin button[type=submit]'); await p.waitForTimeout(600);
      await quet(p, '#sfLogin', 'dangnhap');
      await p.click('#sfRecoverLink'); await p.click('#sfRecover button[type=submit]'); await quet(p, '#sfRecover', 'khoiphuc'); await p.click('#sfRecover [data-close]');
    }
  } });
  await quet(page, '.sf-side, .sf-top', 'khung');
  await page.click('[data-shell-user]'); await quet(page, '.sf-menu', 'menu-nguoi-dung'); await page.keyboard.press('Escape');
  await page.evaluate(() => SfidesRecoveryUI.regenerate(SFIDES.db)); await quet(page, '#sfRegen', 'taokhoa');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
