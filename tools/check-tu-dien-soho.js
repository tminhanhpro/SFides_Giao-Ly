#!/usr/bin/env node
/* 4.5.2 — quét chữ Việt còn sót ở Sổ Hộ khi chọn English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-soho.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(500);
  /* Dữ liệu cố tình trùng từ trong từ điển (Sáng, Tối, Cao, Con) để chắc chắn dữ liệu người dùng KHÔNG bị dịch */
  await page.evaluate(async () => {
    const c = SFIDES.db.client;
    const h = (await c.from('households').insert({ household_code: 'H01', head_name: 'Sáng', zone: 'Tối', group_unit: 'Cao', status: 'active' }).select().single()).data;
    await c.from('household_members').insert([
      { household_id: h.id, household_code: 'H01', full_name: 'Sáng', relationship: 'Chủ hộ', gender: 'Nam', status: 'active', is_head: true },
      { household_id: h.id, household_code: 'H01', full_name: 'Tối', saint_name: 'Maria', relationship: 'Con', gender: 'Nữ', status: 'active' }]);
    SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) { await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau1'); await page.click('#sfLogin button[type=submit]'); await cho(); }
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
  const M = '#sohoModal';
  await page.click('[data-nav="lop"]'); await cho(); await page.click('[data-gl-subtab="student"]'); await cho();
  await page.click('[data-soho]'); await quet(M, 'soho-danh-sach-ho', ['Sáng', 'Tối']);
  /* gửi form trống → báo lỗi */
  await page.click(M + ' form button[type=submit]'); await quet(M, 'soho-loi-thieu');
  await page.fill(M + ' [name=household_code]', 'H01'); await page.fill(M + ' [name=head_name]', 'Z'); await page.fill(M + ' [name=zone]', 'Z');
  await page.click(M + ' form button[type=submit]'); await quet(M, 'soho-loi-trung-ma');
  await page.click(M + ' [data-open="0"]'); await quet(M, 'soho-thanh-vien', ['Sáng', 'Tối', 'Maria']);
  await page.click(M + ' [data-edit="1"]'); await quet(M, 'soho-sua-thanh-vien');
  await page.click(M + ' [data-back]'); await page.click(M + ' [data-edit="0"]'); await quet(M, 'soho-sua-ho');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
