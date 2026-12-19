#!/usr/bin/env node
/* 4.3.6 — đi qua các màn Khảo thí khi chọn English, liệt kê chữ Việt còn sót.  NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-khaothi.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(600);
  await page.evaluate(async () => {
    const q = { nganh: 'Thiếu Nhi', khoi: 'Lớp 1', bai: 'Bài 1', loai: 'tn', muc_do: 'de', noi_dung: 'Đúng', dap_an_a: 'Sai', dap_an_b: 'b', dap_an_dung: 'A', thang_diem: 1, giai_thich: 'Dễ' };
    await SFIDES.db.client.from('giao_ly_cau_hoi').insert([q]); SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(900);
  await page.click('[data-nav="lop"]').catch(() => {}); await cho(); await page.click('[data-gl-subtab="exam"]').catch(() => {}); await cho(); /* 5.3: Khảo Thí là tab con */
  await page.click('[data-shell-lang]'); await cho();
  const quet = async (sel, ten) => {
    await cho();
    const r = await page.evaluate(sel => {
      const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
      /* tên ngành, tên lớp (rà ở 4.7) và mẫu cú pháp nhập hàng loạt phải giữ tiếng Việt */
      const BO = /^E\.g\. (Thiếu Nhi|Lớp 1)$|^(Chiên Con|Ấu Nhi|Thiếu Nhi|Nghĩa Sĩ|Hiệp Sĩ|Dự Tòng|Hôn Nhân|Lớp \d|Bài \d)$|Đáp án: B|Đúng và Sai|Khối \| Lớp|Kiểm tra Giáo lý|Cêcilia|^Câu \d/;
      const roots = document.querySelectorAll(sel);
      roots.forEach(root => [root, ...root.querySelectorAll('*')].forEach(e => {
        if (e.closest('[data-no-i18n],script,style,datalist,textarea') || !e.getClientRects().length && e.tagName !== 'OPTION') return;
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
  await quet('#glExamCard', 'ngan-hang');
  await page.check('#qbSelAll'); await quet('#glExamCard', 'da-chon'); await page.uncheck('#qbSelAll');
  await page.click('#qbBtnOpen'); await quet('#questionBankModal', 'nhap-tung-cau');
  await page.click('[data-qb-tab="bulk"]'); await quet('#questionBankModal', 'nhap-hang-loat');
  await page.click('#qbParse'); await quet('#questionBankModal', 'phan-tich-rong');
  await page.fill('#qbBulkText', 'Câu 1: Thử?\nA. Một\n\nCâu 2: Thử?\nA. Một\nB. Hai'); await page.click('#qbParse'); await quet('#questionBankModal', 'phan-tich-loi');
  await page.evaluate(() => qbCloseModal());
  await page.locator('[data-qb-copy]').first().click(); await quet('body > div:last-of-type', 'sao-chep');
  await page.click('#qbCpCancel');
  await page.locator('[data-qb-edit]').first().click(); await quet('#questionBankModal', 'sua-cau'); await page.evaluate(() => qbCloseModal());
  await page.click('#gxBtnExamGen'); await quet('#egClose, #egStat, #egStat2, #egWarn, #egRun, #egPdfDe, #egPdfDa', 'sinh-de-canh-bao');
  const hop = await page.evaluate(() => { const m = document.getElementById('egClose').parentElement.parentElement.parentElement; m.id = m.id || 'egHop'; return '#' + m.id; });
  await quet(hop, 'sinh-de');
  await page.fill('#egNTN', '1'); await page.fill('#egNTL', '0'); await page.fill('#egPde', '100'); await page.fill('#egPtb', '0'); await page.fill('#egPkho', '0');
  await page.click('#egRun'); await quet(hop, 'xem-truoc');
  await page.click('#egClose');
  await page.evaluate(() => { gxAskPassword('Xoá 2 câu hỏi khỏi ngân hàng. Nhập mật khẩu Admin để xác nhận.', 'Xoá hàng loạt câu hỏi'); }); await quet('body > div:last-of-type', 'mat-khau');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
