#!/usr/bin/env node
/* 4.8.6 — quét thật CHỐT: ở English, đi qua mọi màn (menu, tab con Lớp Giáo Lý, tab chi tiết Sự Kiện), bấm thử từng nút
 * rồi quét toàn trang (gồm hộp thoại và toast mở ra) tìm chữ tiếng Việt còn sót ngoài vùng data-no-i18n.
 * Cuối cùng mở một bản in ở English: giấy in phải còn tiếng Việt, khung xem trước (Quay lại / In ngay) phải là tiếng Anh.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-chot.js
 * Dữ liệu mẫu do người dùng nhập (tên lớp, học viên, sự kiện…) không tính là lỗi: liệt kê trong DU_LIEU. */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
/* Ví dụ gợi ý trong ô nhập vẫn là tiếng Việt có chủ ý (người dùng gõ tiếng Việt, như "E.g. Rửa Tội Trẻ Sơ Sinh" ở 4.7b); tên đề mặc định và tên loại chứng nhận là dữ liệu. */
const DU_LIEU = ['Thiếu Nhi 1A', 'E.g. Thiếu Nhi', 'Lớp 1', 'Kiểm tra Giáo lý học kỳ I', 'Phòng số 1 — Nhà Giáo Lý', 'Sau Thánh Lễ thiếu nhi', 'toàn_giao_xu', 'Rước Lễ Lần Đầu', 'Rước Lễ 1', 'Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C', 'Trại hè', 'Lớp B (không phân công)', 'Giáo xứ Thử', 'Quản Trị', 'quantri'];
const VI_NODE = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
const gop = new Map(); /* mảnh còn sót → nơi gặp */

async function quet(page, noi) {
  const sot = await page.evaluate(du => {
    const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
    const bo = e => e.closest('[data-no-i18n],script,style,#gxPrintView .gx-paper');
    const la = s => du.some(d => s.includes(d)) || /^[\d.,\s]+đ$/.test(s); /* số tiền VND: đơn vị, không phải chữ cần dịch */
    [document.body, ...document.body.querySelectorAll('*')].forEach(e => {
      if (bo(e)) return;
      const hien = e.getClientRects().length > 0;
      e.childNodes.forEach(n => { if (hien && n.nodeType === 3) { const t = n.nodeValue.normalize('NFC').trim(); if (t && VI.test(t) && !la(t)) out.add(t); } });
      for (const a of ['placeholder', 'title', 'aria-label', 'alt']) {
        const v = e.getAttribute && e.getAttribute(a);
        if (v && hien && VI.test(v.normalize('NFC')) && !la(v)) out.add(a + ': ' + v);
      }
    });
    return [...out];
  }, DU_LIEU);
  for (const s of sot) if (!gop.has(s)) gop.set(s, noi);
  return sot.length;
}
const dangEN = p => p.evaluate(() => document.documentElement.lang === 'en' || /^(EN|English)/i.test((document.querySelector('[data-shell-lang]') || {}).textContent || ''));

(async () => {
  const { browser, page, errors } = await khoiDong({ onLogin: true });
  /* thêm dữ liệu cho các tab con có nội dung: bài học, sự kiện có thành viên… (vẫn là dữ liệu mẫu tiếng Việt) */
  await page.click('[data-shell-lang]'); await page.waitForTimeout(600);
  if (!(await dangEN(page))) { await page.click('[data-shell-lang]'); await page.waitForTimeout(600); }
  ok(await dangEN(page), 'đã chuyển sang English');
  page.setDefaultTimeout(4000);

  const SOLO = (process.env.ONLY || '').split(',').filter(Boolean), chay = k => !SOLO.length || SOLO.includes(k);
  const NAV = ['lop', 'sukien', 'dangky', 'dongbo', 'taikhoan', 'maytest'].filter(chay); /* Sổ Hộ là hộp thoại mở từ nút [data-soho], quét riêng bên dưới */
  let nutDaBam = 0, manDaQuet = 0;
  const mo = async nav => { await page.reload(); await page.waitForTimeout(450); await page.click('[data-nav="' + nav + '"]'); await page.waitForTimeout(400); };

  for (const nav of NAV) {
    console.log('… màn ' + nav); await mo(nav); manDaQuet++;
    await quet(page, nav);
    /* Lớp Giáo Lý: chọn lớp rồi quét từng tab con */
    if (nav === 'lop') {
      await page.waitForTimeout(700); /* lớp đầu được chọn sẵn; ô chọn lớp thay cho thanh nút (5.1) */
      const tabs = await page.locator('[data-gl-section]:not([data-gl-section="lop"]):not([data-gl-section="sukien"]):not([data-gl-section="dangky"]), #glTabsBar ~ * [role=tab], [data-gl-subtab]').evaluateAll(a => a.map(x => x.getAttribute('data-gl-section') || x.getAttribute('data-gl-subtab') || x.textContent.trim())).catch(() => []);
      for (const t of tabs) {
        const sel = '[data-gl-section="' + t + '"], [data-gl-subtab="' + t + '"]';
        if (await page.locator(sel).count()) { await page.locator(sel).first().click().catch(() => {}); await page.waitForTimeout(350); manDaQuet++; await quet(page, 'lop › ' + t); }
      }
    }
    /* bấm thử từng nút của màn (như smoke.js) rồi quét hộp thoại / toast sinh ra */
    const sel = ['lop', 'sukien', 'dangky'].includes(nav) ? 'main button:visible:not([data-gl-section]):not([data-gl-tab])' : '.fixed button:visible, .sf-modal.is-open button:visible'; /* Đồng bộ/Tài khoản/Kiểm tra máy là hộp thoại */
    const n = await page.locator(sel).count(); console.log('   ' + n + ' nút');
    for (let i = 0; i < n; i++) {
      await mo(nav);
      if (nav === 'lop') await page.waitForTimeout(500);
      const b = page.locator(sel).nth(i);
      if (!(await b.count()) || !(await b.isEnabled())) continue;
      const lb = ((await b.innerText().catch(() => '')).trim().replace(/\s+/g, ' ') || (await b.getAttribute('title')) || 'nút ' + i).slice(0, 40);
      try { await b.click({ timeout: 1500 }); nutDaBam++; await page.waitForTimeout(300); await quet(page, nav + ' › ' + lb); } catch (e) { /* nút bị che: smoke.js đã bắt */ }
    }
  }

  /* Sổ Hộ: hộp thoại danh sách hộ → thành viên */
  let thayNutSoHo = !chay('extra');
  if (chay('extra')) for (const nav of ['lop', 'dangky']) {
    await mo(nav);
    if (nav === 'lop' && await page.locator('[data-gl-subtab="student"]').count()) { await page.click('[data-gl-subtab="student"]'); await page.waitForTimeout(400); }
    if (!(await page.locator('[data-soho]:visible').count())) continue;
    thayNutSoHo = true;
    await page.click('[data-soho]'); await page.waitForTimeout(500); manDaQuet++; await quet(page, 'soho');
    if (await page.locator('#sohoModal [data-open="0"]').count()) { await page.click('#sohoModal [data-open="0"]'); await page.waitForTimeout(400); manDaQuet++; await quet(page, 'soho › thành viên'); }
    break;
  }
  ok(thayNutSoHo, 'tìm thấy nút mở Sổ Hộ');

  /* chi tiết Sự Kiện: từng tab con */
  if (chay('extra')) {
  await mo('sukien');
  await page.getByText('Details', { exact: false }).first().click().catch(() => {}); await page.waitForTimeout(500);
  const keys = await page.locator('[data-sk-tab]').evaluateAll(a => a.map(x => x.getAttribute('data-sk-tab')));
  ok(keys.length >= 5, 'đủ tab chi tiết Sự Kiện (' + keys.length + ')');
  for (const k of keys) { await page.click('[data-sk-tab="' + k + '"]').catch(() => {}); await page.waitForTimeout(350); manDaQuet++; await quet(page, 'sukien/' + k); }

  }
  console.log('Đã quét ' + manDaQuet + ' màn/tab, bấm thử ' + nutDaBam + ' nút.');
  if (!SOLO.length) ok(manDaQuet >= 12 && nutDaBam >= 40, 'độ phủ đủ (≥12 màn, ≥40 nút)');
  ok(gop.size === 0, 'English: không còn chữ tiếng Việt ngoài vùng dữ liệu/bản in' + (gop.size ? '\n' + [...gop].map(([s, w]) => '   · [' + w + '] ' + JSON.stringify(s)).join('\n') : ''));

  /* bản in giữ tiếng Việt, khung xem trước dịch */
  if (chay('extra')) {
  await mo('lop');
  await page.evaluate(() => {
    window.openPrintView({ title: 'Danh sách lớp', bodyHtml: '<table><thead><tr><th>Họ và tên</th><th>Ngày sinh</th></tr></thead><tbody></tbody></table>' });
    return true;
  });
  await page.waitForTimeout(500); /* bộ dịch chạy bất đồng bộ sau khi DOM đổi */
  const inRes = await page.evaluate(() => {
    const v = document.getElementById('gxPrintView'); if (!v) return null;
    return { giay: v.querySelector('.gx-paper') ? v.querySelector('.gx-paper').innerText : '', khung: [...v.querySelectorAll('button')].map(b => b.innerText.trim()) };
  });
  console.log(JSON.stringify(inRes));
  ok(inRes && /Họ và tên/.test(inRes.giay) && /Không có dữ liệu để in/.test(inRes.giay), 'giấy in ở English vẫn là tiếng Việt');
  ok(inRes && !/Full name|No data to print/i.test(inRes.giay), 'giấy in không bị dịch sang Anh');
  ok(inRes && inRes.khung.length > 0 && inRes.khung.every(t => !VI_NODE.test(t)), 'nút khung xem trước bản in là tiếng Anh: ' + (inRes ? inRes.khung.join(' | ') : ''));

  }
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
