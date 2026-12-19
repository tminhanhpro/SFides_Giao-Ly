#!/usr/bin/env node
/* 4.3.7 — quét chữ Việt còn sót ở tab Lịch học khi chọn English.  NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-lichhoc.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(600);
  await page.click('[data-nav="lop"]').catch(() => {}); await cho();
  await page.click('[data-shell-lang]'); await cho();
  await page.locator('#glBtnPrintSched').waitFor({ state: 'attached' }).catch(() => {});
  const quet = async (sel, ten) => {
    await cho();
    const r = await page.evaluate(sel => {
      const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
      const BO = /^(Example: Phòng số 1|Example: Sau Thánh Lễ|Rước Lễ 1|Lớp B|Ví dụ: Phòng số 1 — Nhà Giáo Lý|Ví dụ: Sau Thánh Lễ thiếu nhi|Phòng số 1)/;
      const roots = document.querySelectorAll(sel);
      roots.forEach(root => [root, ...root.querySelectorAll('*')].forEach(e => {
        if (e.closest('[data-no-i18n],script,style') || (!e.getClientRects().length && e.tagName !== 'OPTION')) return;
        const them = v => { v = v.trim(); if (VI.test(v.normalize('NFC')) && !BO.test(v)) out.add(v); };
        e.childNodes.forEach(n => { if (n.nodeType === 3) them(n.nodeValue); });
        for (const a of ['placeholder', 'title', 'aria-label']) if (e.getAttribute(a)) them(e.getAttribute(a));
      }));
      return { n: roots.length, con: [...out] };
    }, sel);
    if (!r.n || r.con.length) loi++;
    console.log((!r.n || r.con.length ? 'LỖI ' : 'OK  ') + ten + (r.con.length ? ' còn: ' + JSON.stringify(r.con) : ''));
    if (dir) await page.screenshot({ path: dir + '/en-' + ten + '.png' });
  };
  await page.locator('[data-class-id], #glClassList >> text=Rước Lễ 1').first().click().catch(() => {});
  await quet('#glSchedBody', 'lich-rong');
  await page.evaluate(async () => {
    const lop = window.__glLop || (SFIDES.db.table('giao_ly_lop')[0]);
    await SFIDES.db.client.from('giao_ly_lich_hoc').insert([{ lop_id: lop.id, thu: 0, gio_bat_dau: '08:00', gio_ket_thuc: '09:30', dia_diem: 'Phòng số 1', ghi_chu: 'Thêm vào', ap_dung_ca_nam: true }, { lop_id: lop.id, thu: 6, gio_bat_dau: '19:00', ap_dung_ca_nam: false }]);
    SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) { await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau1'); await page.click('#sfLogin button[type=submit]'); await cho(); }
  await page.click('[data-nav="lop"]').catch(() => {}); await cho();
  const en = await page.evaluate(() => document.documentElement.lang); if (en !== 'en') { await page.click('[data-shell-lang]'); await cho(); }
  await page.locator('#glClassList >> text=Rước Lễ 1').first().click().catch(() => {}); await cho();
  await page.click('[data-gl-subtab="schedule"]'); await cho();
  await quet('#glSchedBody', 'lich-co-du-lieu');
  await page.locator('[data-sched-edit]').first().click(); await quet('#schedModal', 'sua-lich');
  await page.fill('#schStart', '10:00'); await page.fill('#schEnd', '09:00'); await page.click('#schSubmit'); await quet('#schedModal', 'loi-gio');
  await page.evaluate(() => glSchedClose());
  await page.click('#glBtnCopySched, [id*=CopySched]').catch(() => {}); await quet('#glCopySchedModal', 'sao-chep-lich');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
