#!/usr/bin/env node
/* 4.3 — chụp và quét chữ Việt còn sót ở tab Lớp Giáo Lý khi chọn English.  NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-lop.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
/* dữ liệu mẫu và tên ngành không dịch */
const BO = /Giáo xứ Thử|Quản Trị|Nguyễn Văn A|Trần Thị B|Rước Lễ|Lớp B|Chiên Con|Ấu Nhi|Thiếu Nhi|Nghĩa Sĩ|Hiệp Sĩ|Dự Tòng|Hôn Nhân|Lớp 1|Tiếng Việt/;
(async () => {
  const { browser, page, errors } = await khoiDong();
  await page.click('[data-shell-lang]'); await page.waitForTimeout(400);
  const quet = async ten => {
    await page.waitForTimeout(500);
    const sot = await page.evaluate(() => {
      const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) { const e = n.parentElement; if (!e.closest('[data-no-i18n],script,style') && e.getClientRects().length && VI.test(n.nodeValue.normalize('NFC'))) out.add(n.nodeValue.trim()); }
      return [...out];
    });
    const con = sot.filter(s => !BO.test(s));
    if (con.length) loi++;
    console.log((con.length ? 'LỖI ' : 'OK  ') + ten + (con.length ? ' còn: ' + JSON.stringify(con) : ''));
    if (dir) await page.screenshot({ path: dir + '/en-' + ten + '.png' });
  };
  await quet('lop');
  await page.locator('[data-class-id], #glClassList >> text=Rước Lễ 1').first().click().catch(() => {});
  await page.click('[data-gl-subtab="grade"]'); await page.waitForTimeout(400);
  await page.click('[data-gd-tab=ca_nam]'); await quet('bang-diem-ca-nam');
  await page.click('[data-gd-tab=hk1]'); await quet('bang-diem-hk1');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
