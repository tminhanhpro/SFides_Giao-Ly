#!/usr/bin/env node
/* 4.4.2 — quét chữ Việt còn sót ở Sự Kiện › Thành Viên & Điểm Danh khi chọn English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-sukien2.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(600);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(), iso = t.toISOString();
    const ev = (await c.from('giao_ly_su_kien').insert({ ten: 'Cắm Trại', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: iso, phi_tham_gia: 100000, si_so_du_kien: 10 }).select().single()).data;
    const hv = SFIDES.db.table('giao_ly_hoc_vien')[0];
    await c.from('giao_ly_su_kien_thanh_vien').insert({ su_kien_id: ev.id, hoc_vien_id: hv.id, ngay_dang_ky: iso, phi_da_nop: 0 });
    window.__ev = ev; SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) { await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau1'); await page.click('#sfLogin button[type=submit]'); await cho(); }
  await page.click('[data-nav="sukien"], [data-gl-section="sukien"]').catch(() => {}); await cho();
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await cho(); }
  const quet = async (sel, ten, giu) => {
    await cho();
    const r = await page.evaluate(([sel, giu]) => {
      const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
      /* đơn vị tiền "đ" và tên em trong tiêu đề là dữ liệu, không phải chữ còn sót */
      const BO = /^(Nguyễn Văn A|Trần Thị B|Rước Lễ 1)|^💰 Camp fee — |^Required fee: [\d.,]+đ — Already paid: [\d.,]+đ$/;
      const roots = document.querySelectorAll(sel);
      roots.forEach(root => [root, ...root.querySelectorAll('*')].forEach(e => {
        if (e.closest('[data-no-i18n],script,style,textarea') || (!e.getClientRects().length && e.tagName !== 'OPTION')) return;
        const them = v => { v = v.trim(); if (VI.test(v.normalize('NFC')) && !BO.test(v)) out.add(v); };
        e.childNodes.forEach(n => { if (n.nodeType === 3) them(n.nodeValue); });
        for (const a of ['placeholder', 'title', 'aria-label']) if (e.getAttribute(a)) them(e.getAttribute(a));
      }));
      const sai = (giu || []).filter(g => !document.body.innerText.includes(g));
      return { n: roots.length, con: [...out], sai };
    }, [sel, giu]);
    const hong = !r.n || r.con.length || r.sai.length;
    if (hong) loi++;
    console.log((hong ? 'LỖI ' : 'OK  ') + ten + (r.con.length ? ' còn: ' + JSON.stringify(r.con) : '') + (r.sai.length ? ' bị dịch nhầm dữ liệu: ' + JSON.stringify(r.sai) : '') + (!r.n ? ' (không thấy vùng ' + sel + ')' : ''));
    if (dir) await page.screenshot({ path: dir + '/en-' + ten + '.png' });
  };
  await page.locator('.sk-card').first().click(); await cho();
  await page.click('[data-sk-tab="roster"]'); await cho();
  await quet('#skDetailPane', 'sk2-roster', ['Nguyễn Văn A']);
  await page.click('#skBtnQR'); await quet('#skQrScanModal', 'sk2-quet-qr'); await page.click('#skQrCloseBtn').catch(() => {});
  await page.click('#skBtnAddMember'); await page.fill('#skAmSearch', 'Trần'); await cho(); await quet('#skAddMemberModal', 'sk2-them-hoc-vien', ['Trần Thị B']);
  await page.click('#skAmManualToggle'); await quet('#skAddMemberModal', 'sk2-nhap-tay'); await page.click('#skAddMemberModal [data-sk-close]');
  await page.locator('.skBtnYte').first().click(); await quet('#skYteModal', 'sk2-y-te'); await page.click('#skYteModal [data-sk-close]');
  await page.locator('.skBtnAssignHT').first().click(); await quet('#skHtModal', 'sk2-gan-ht'); await page.click('#skHtModal [data-sk-close]');
  await page.locator('.skBtnThuPhi').first().click(); await quet('#skThuPhiModal', 'sk2-thu-phi'); await page.click('#skThuPhiModal [data-sk-close]');
  /* cổng phụ huynh: tài khoản có household_id, không phải ban tổ chức */
  await page.evaluate(() => { window.__cuGoc = window.currentUser; window.currentUser = Object.assign({}, window.currentUser, { household_id: 'h-thu', roles: ['parent'], role: 'parent' }); });
  await page.click('[data-sk-tab="agenda"]'); await cho(); await page.click('[data-sk-tab="roster"]'); await quet('#skDetailPane', 'sk2-phu-huynh', ['Register your children']);
  await page.evaluate(() => { window.currentUser = window.__cuGoc; });
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
