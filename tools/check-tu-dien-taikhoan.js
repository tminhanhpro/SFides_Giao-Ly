#!/usr/bin/env node
/* 4.5.3 — quét chữ Việt còn sót ở Tài khoản (danh sách, thêm/sửa/đặt lại, đổi mật khẩu) khi chọn English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-taikhoan.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(500);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await cho(); }
  const quet = async (sel, ten, giu) => {
    await cho();
    const r = await page.evaluate(([sel, giu]) => {
      const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
      const roots = document.querySelectorAll(sel);
      roots.forEach(root => [root, ...root.querySelectorAll('*')].forEach(e => {
        if (e.closest('[data-no-i18n],script,style,textarea') || (!e.getClientRects().length && e.tagName !== 'OPTION')) return;
        const them = v => { v = v.trim(); if (VI.test(v.normalize('NFC'))) out.add(v); };
        e.childNodes.forEach(n => { if (n.nodeType === 3) them(n.nodeValue); });
        for (const a of ['placeholder', 'title', 'aria-label']) if (e.getAttribute(a)) them(e.getAttribute(a));
      }));
      const txt = document.body.innerText.toLowerCase(), sai = (giu || []).filter(g => !txt.includes(g.toLowerCase()));
      return { n: roots.length, con: [...out], sai };
    }, [sel, giu]);
    const hong = !r.n || r.con.length || r.sai.length;
    if (hong) loi++;
    console.log((hong ? 'LỖI ' : 'OK  ') + ten + (r.con.length ? ' còn: ' + JSON.stringify(r.con) : '') + (r.sai.length ? ' bị dịch nhầm dữ liệu: ' + JSON.stringify(r.sai) : '') + (!r.n ? ' (không thấy vùng ' + sel + ')' : ''));
    if (dir) await page.screenshot({ path: dir + '/en-' + ten + '.png' });
  };
  /* dữ liệu cố tình trùng chữ trong từ điển (Khóa, Sáng, Sửa) */
  await page.evaluate(async () => {
    const A = SfidesAccounts, db = SFIDES.db;
    await A.create(db, { full_name: 'Khóa', username: 'khoa1', phone: '0900000001', role: 'giao_ly_vien', password: 'tam12345' });
    await A.create(db, { full_name: 'Sáng', username: 'sang1', phone: '0900000002', role: 'truong_ban_giao_ly', password: 'tam12345' });
    const u = db.table('profiles').find(p => p.username === 'sang1'); A.setActive(db, u.id, false);
    db.flush();
  });
  await page.evaluate(() => SfidesAccountsUI.manage(SFIDES.db));
  await quet('#sfAcc', 'tk-danh-sach', ['Khóa', 'Sáng']);
  for (const [act, ten] of [['add', 'tk-them'], ['edit', 'tk-sua'], ['reset', 'tk-dat-lai']]) {
    await page.locator('#sfAcc [data-act=' + act + ']').first().click(); await quet('#sfAcc', ten);
    await page.click('#sfAcc form [type=submit]'); await quet('#sfAcc', ten + '-loi');
    if (await page.locator('#sfAcc [data-act=cancel]').count()) await page.click('#sfAcc [data-act=cancel]');
  }
  await page.keyboard.press('Escape'); await cho();
  await page.evaluate(() => { SfidesAccountsUI.changePassword(SFIDES.db, false); });
  await quet('#sfPwd', 'tk-doi-mat-khau');
  await page.fill('#sfPwd [name=new]', 'abc'); await page.fill('#sfPwd [name=new2]', 'xyz'); await page.click('#sfPwd [type=submit]'); await quet('#sfPwd', 'tk-doi-mk-khong-khop');
  await page.fill('#sfPwd [name=new2]', 'abc'); await page.fill('#sfPwd [name=old]', 'sai'); await page.click('#sfPwd [type=submit]'); await quet('#sfPwd', 'tk-doi-mk-ngan');
  await page.keyboard.press('Escape'); await cho();
  await page.evaluate(() => { SfidesAccountsUI.changePassword(SFIDES.db, true); });
  await quet('#sfPwd', 'tk-bat-buoc');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
