#!/usr/bin/env node
/* 8.1 — Co giãn theo cửa sổ: ở cỡ nhỏ nhất của app (900 × 600), cỡ thường (1280 × 850) và màn rộng (1920 × 1000), mọi màn hình không tràn ngang
 * (Lớp Giáo Lý + 6 tab con, Sự Kiện, Đăng Ký), mọi hộp thoại lớn nằm trọn trong cửa sổ (đầu, thân cuộn, chân thấy được; Đồng bộ, Tài khoản, Kiểm tra máy, Hồ sơ học viên),
 * thanh đầu trang chịu được tên giáo xứ / tên người dùng rất dài (cắt bằng …, nút sáng/tối · ngôn ngữ · người dùng vẫn nằm trong cửa sổ), menu trái giữ nguyên bề rộng.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-co-gian.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
const SIZES = [[900, 600], [1280, 850], [1920, 1000]], TABS = ['attendance', 'lesson', 'student', 'grade', 'exam', 'schedule'];
(async () => {
  const { browser, page, errors } = await khoiDong({ viewport: { width: 1280, height: 850 } });
  const w = ms => page.waitForTimeout(ms);
  const tran = () => page.evaluate(() => {
    const m = document.querySelector('.sf-main'), mr = m.getBoundingClientRect(), bad = [];
    const cat = e => { for (let p = e.parentElement; p && p !== m; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true; } return false; };
    m.querySelectorAll('*').forEach(e => { if (!e.offsetWidth || e.closest('.hidden')) return; const r = e.getBoundingClientRect(); if (r.right > mr.right + 1 && !cat(e)) bad.push(e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]); });
    return { main: m.scrollWidth - m.clientWidth, doc: document.documentElement.scrollWidth - innerWidth, bad: [...new Set(bad)].slice(0, 5) };
  });
  const hop = () => page.evaluate(() => {
    const b = document.querySelector('.sf-modal.is-open .sf-modal__box'); if (!b) return null;
    const r = b.getBoundingClientRect(), f = b.querySelector('.sf-modal__footer'), fr = f && f.getBoundingClientRect(), bo = b.querySelector('.sf-modal__body'), h = b.querySelector('.sf-modal__header'), hr = h && h.getBoundingClientRect();
    return { trong: r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1, chan: !fr || (fr.bottom <= innerHeight + 1 && fr.height > 0), dau: !hr || hr.top >= 0, ngang: bo ? bo.scrollWidth - bo.clientWidth : 0 };
  });
  const dongHop = async () => { await page.keyboard.press('Escape'); await w(350); };
  for (const [W, H] of SIZES) {
    await page.setViewportSize({ width: W, height: H }); await w(300);
    const tag = W + '×' + H;
    for (const k of ['lop', 'sukien', 'dangky']) {
      await page.click('[data-nav=' + k + ']'); await w(500); const t = await tran();
      ok(t.main <= 0 && t.doc <= 0 && !t.bad.length, tag + ': ' + k + ' không tràn ngang' + (t.bad.length ? ' ' + JSON.stringify(t) : ''));
    }
    await page.click('[data-nav=lop]'); await w(400);
    const bad = [];
    for (const tb of TABS) { await page.click('[data-gl-subtab="' + tb + '"]'); await w(300); const t = await tran(); if (t.main > 0 || t.doc > 0 || t.bad.length) bad.push(tb + ' ' + JSON.stringify(t)); }
    ok(!bad.length, tag + ': 6 tab con của Lớp Giáo Lý không tràn ngang' + (bad.length ? ' ' + bad.join(' | ') : ''));
    const sw = await page.evaluate(() => Math.round(document.querySelector('.sf-side').getBoundingClientRect().width)), mw = await page.evaluate(() => document.querySelector('.sf-main').clientWidth);
    ok(sw >= 150 && sw <= 300 && mw >= W - sw - 1, tag + ': menu trái ' + sw + ' px, vùng nội dung ' + mw + ' px (không bị ép)');
    for (const [k, lb] of [['dongbo', 'Đồng bộ'], ['taikhoan', 'Tài khoản'], ['maytest', 'Kiểm tra máy']]) {
      if (!(await page.locator('[data-nav=' + k + ']').isVisible())) { ok(false, tag + ': thiếu mục ' + lb); continue; }
      await page.click('[data-nav=' + k + ']'); await w(500); const h = await hop();
      ok(h && h.trong && h.chan && h.dau && h.ngang <= 0, tag + ': hộp ' + lb + ' nằm trọn trong cửa sổ, chân thấy được, thân không tràn ngang' + (h ? ' ' + JSON.stringify(h) : ' (không mở)')); await dongHop();
    }
    await page.click('[data-nav=lop]'); await w(300); await page.click('[data-gl-subtab=student]'); await w(400);
    const hang = page.locator('#glStudentCard tbody tr').first();
    if (await hang.count()) { await hang.click(); await w(600); const h = await hop(); ok(h && h.trong && h.chan && h.dau && h.ngang <= 0, tag + ': hộp hồ sơ học viên nằm trọn, chân thấy được' + (h ? ' ' + JSON.stringify(h) : ' (không mở)')); await dongHop(); }
    else ok(false, tag + ': không có hàng học viên để mở hồ sơ');
  }
  /* ---- thanh đầu trang: chữ rất dài ---- */
  await page.setViewportSize({ width: 900, height: 600 }); await w(300);
  await page.evaluate(() => { const s = window.SfidesShellApp.shell; s.setTitle('Giáo xứ Thánh Giuse Nguyễn Văn Rất Rất Rất Dài Trực Thuộc Giáo Phận Mẫu ' + 'dài '.repeat(25)); s.setUser('Nguyễn Thị Rất Dài Họ Tên ' + 'Rất '.repeat(20)); });
  await w(300);
  const tb = await page.evaluate(() => { const t = document.querySelector('.sf-top'), r = t.getBoundingClientRect(), vis = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return b.width > 0 && b.left >= 0 && b.right <= innerWidth + 1; }; const ti = document.querySelector('.sf-top__title'); return { ngang: t.scrollWidth - t.clientWidth, doc: document.documentElement.scrollWidth - innerWidth, cat: ti.scrollWidth > ti.clientWidth, theme: vis('[data-shell-act=theme]'), user: vis('[data-shell-user]'), lang: vis('[data-shell-lang]'), cao: Math.round(r.height) }; });
  ok(tb.ngang <= 0 && tb.doc <= 0 && tb.theme && tb.user, 'thanh đầu trang với tên giáo xứ + tên người dùng rất dài: không tràn, nút sáng/tối và người dùng vẫn trong cửa sổ' + (tb.ngang > 0 || tb.doc > 0 ? ' ' + JSON.stringify(tb) : ''));
  ok(tb.cat && tb.cao < 90, 'tên giáo xứ dài bị cắt bằng … (không xuống dòng làm cao thanh đầu: ' + tb.cao + ' px)');
  await page.click('[data-shell-user]'); await w(250);
  const mn = await page.evaluate(() => { const m = document.querySelector('.sf-top__menu, [data-shell-menu]'); if (!m) return null; const r = m.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight; });
  ok(mn === true, 'menu người dùng (khi tên rất dài) mở trọn trong cửa sổ'); await page.keyboard.press('Escape'); await w(200);
  /* ---- tối + English ở cỡ nhỏ nhất ---- */
  await page.click('[data-theme-now]').catch(() => {}); await page.click('[data-shell-act=theme]').catch(() => {}); await w(300);
  await page.click('[data-shell-lang]'); await w(700);
  for (const k of ['lop', 'sukien', 'dangky']) { await page.click('[data-nav=' + k + ']'); await w(500); const t = await tran(); ok(t.main <= 0 && t.doc <= 0 && !t.bad.length, '900×600, English + chế độ đổi: ' + k + ' không tràn ngang' + (t.bad.length ? ' ' + JSON.stringify(t) : '')); }
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})();
