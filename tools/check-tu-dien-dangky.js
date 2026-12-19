#!/usr/bin/env node
/* 4.5.1 — quét chữ Việt còn sót ở Đăng Ký Học Giáo Lý khi chọn English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-dangky.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(600);
  /* Dữ liệu cố tình đặt trùng chữ trong từ điển (Sáng, Tối, Cao, Giáo lý, Dự tòng) để chắc chắn dữ liệu người dùng KHÔNG bị dịch */
  await page.evaluate(async () => {
    const c = SFIDES.db.client;
    await c.from('pastoral_registrations').insert([
      { type: 'giao_ly', status: 'approved', full_name: 'Sáng', phone: '0901234567', zone: 'Tối', class_level: 'Dự tòng', saint_name: 'Giuse', birth_date: '2015-04-02', note: 'Cao', lookup_code: 'DKX1' },
      { type: 'giao_ly', status: 'approved', full_name: 'Tối', phone: '0907654321', zone: 'Giáo lý', class_level: '' },
      { type: 'du_tong', status: 'approved', full_name: 'Cao', phone: '0911111111', zone: 'Sáng' }]);
    SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) { await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau1'); await page.click('#sfLogin button[type=submit]'); await cho(); }
  await page.click('[data-nav="dangky"], [data-gl-section="dangky"]').catch(() => {}); await cho();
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
  const dong = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(200); };
  await quet('#dkglSection', 'dk-danh-sach', ['Sáng', 'Tối', 'Cao', 'Dự tòng', 'Giáo lý']);
  await page.locator('#dkglClusters button', { hasText: 'View details' }).first().click(); await quet('#dkglModal', 'dk-chi-tiet', ['Cao', 'Sáng']); await dong();
  await page.locator('#dkglClusters button', { hasText: 'Move to class' }).first().click(); await quet('#dkglModal', 'dk-chon-lop', ['Rước Lễ 1']); await dong();
  await page.click('#dkBtnNhap'); await quet('#dkNhap', 'dk-nhap-don'); await dong();
  /* danh sách trống */
  await page.evaluate(async () => { await SFIDES.db.client.from('pastoral_registrations').delete().neq('id', ''); SFIDES.db.flush(); window.dkglLoad(); });
  await quet('#dkglSection', 'dk-trong');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
