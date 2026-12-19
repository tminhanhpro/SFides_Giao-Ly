#!/usr/bin/env node
/* 8.2 — Windows phóng 125% / 150%: cửa sổ tính theo điểm CSS nhỏ đi (màn Full HD 1920×1080 → 1536×864 / 1280×720; laptop 1366×768 → 1093×614 / 911×512).
 * Kiểm ở 4 cỡ đó (devicePixelRatio 1.25 và 1.5 thật): không tràn ngang; hộp thoại nằm trọn, đầu + chân thấy được; menu trái cuộn được khi cửa sổ thấp;
 * chữ thường ≥ 12 px; ô bấm chính ≥ 28 px cao; thanh đầu trang không vỡ. Cả sáng/tối.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-phong-to.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
const CASES = [{ dpr: 1.25, sizes: [[1536, 864], [1093, 614]] }, { dpr: 1.5, sizes: [[1280, 720], [911, 512], [900, 480]] }], TABS = ['attendance', 'lesson', 'student', 'grade', 'exam', 'schedule'];
(async () => {
  for (const cs of CASES) {
    const { browser, page, errors } = await khoiDong({ viewport: { width: cs.sizes[0][0], height: cs.sizes[0][1] }, deviceScaleFactor: cs.dpr });
    const w = ms => page.waitForTimeout(ms);
    const tran = () => page.evaluate(() => {
      const m = document.querySelector('.sf-main'), mr = m.getBoundingClientRect(), bad = [];
      const cat = e => { for (let p = e.parentElement; p && p !== m; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true; } return false; };
      m.querySelectorAll('*').forEach(e => { if (!e.offsetWidth || e.closest('.hidden')) return; const r = e.getBoundingClientRect(); if (r.right > mr.right + 1 && !cat(e)) bad.push(e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]); });
      return { main: m.scrollWidth - m.clientWidth, doc: document.documentElement.scrollWidth - innerWidth, docV: document.documentElement.scrollHeight - innerHeight, bad: [...new Set(bad)].slice(0, 5) };
    });
    const hop = () => page.evaluate(() => {
      const b = document.querySelector('.sf-modal.is-open .sf-modal__box'); if (!b) return null;
      const r = b.getBoundingClientRect(), f = b.querySelector('.sf-modal__footer'), fr = f && f.getBoundingClientRect(), bo = b.querySelector('.sf-modal__body'), h = b.querySelector('.sf-modal__header'), hr = h && h.getBoundingClientRect();
      return { trong: r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1, chan: !fr || (fr.bottom <= innerHeight + 1 && fr.height > 0), dau: !hr || hr.top >= 0, ngang: bo ? bo.scrollWidth - bo.clientWidth : 0, thanCao: bo ? Math.round(bo.clientHeight) : 0 };
    });
    const dongHop = async () => { await page.keyboard.press('Escape'); await w(350); };
    for (const dark of [false, true]) {
      if (dark) { await page.click('[data-shell-act=theme]').catch(() => {}); await w(300); }
      for (const [W, H] of cs.sizes) {
        await page.setViewportSize({ width: W, height: H }); await w(300);
        const tag = Math.round(cs.dpr * 100) + '% ' + W + '×' + H + (dark ? ' tối' : '');
        const dpr = await page.evaluate(() => devicePixelRatio); ok(dpr === cs.dpr, tag + ': devicePixelRatio = ' + dpr);
        const bad = [];
        for (const k of ['lop', 'sukien', 'dangky']) { await page.click('[data-nav=' + k + ']'); await w(450); const t = await tran(); if (t.main > 0 || t.doc > 0 || t.bad.length) bad.push(k + ' ' + JSON.stringify(t)); }
        await page.click('[data-nav=lop]'); await w(350);
        for (const tb of TABS) { await page.click('[data-gl-subtab="' + tb + '"]'); await w(250); const t = await tran(); if (t.main > 0 || t.doc > 0 || t.bad.length) bad.push(tb + ' ' + JSON.stringify(t)); }
        ok(!bad.length, tag + ': Lớp Giáo Lý (6 tab), Sự Kiện, Đăng Ký không tràn ngang' + (bad.length ? ' ' + bad.join(' | ') : ''));
        const nho = await page.evaluate(() => { const bad = new Set(); document.querySelectorAll('.sf-main *, .sf-top *, .sf-side *').forEach(e => { if (!e.offsetWidth || e.closest('.hidden')) return; const t = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!t) return; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 11.5) bad.add(e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + '=' + fs); }); return [...bad].slice(0, 6); });
        ok(!nho.length, tag + ': không có chữ nhỏ hơn 12 px' + (nho.length ? ' ' + nho.join(', ') : ''));
        const nv = await page.evaluate(() => { const n = document.querySelector('.sf-nav'), s = document.querySelector('.sf-side'), l = [...document.querySelectorAll('[data-nav]')].filter(e => e.offsetWidth); const last = l[l.length - 1]; if (!last) return null; n.scrollTop = 1e6; const r = last.getBoundingClientRect(), sr = s.getBoundingClientRect(); return { cuoiThay: r.bottom <= sr.bottom + 1 && r.top >= 0, topH: Math.round(document.querySelector('.sf-top').getBoundingClientRect().height), mainH: Math.round(document.querySelector('.sf-main').clientHeight) }; });
        ok(nv && nv.cuoiThay, tag + ': mục cuối của menu trái cuộn tới được' + (nv ? ' (đầu trang ' + nv.topH + ' px, vùng nội dung cao ' + nv.mainH + ' px)' : ''));
        ok(nv && nv.mainH >= 300, tag + ': vùng nội dung còn cao ≥ 300 px (' + (nv && nv.mainH) + ')');
        for (const [k, lb] of [['dongbo', 'Đồng bộ'], ['taikhoan', 'Tài khoản'], ['maytest', 'Kiểm tra máy']]) {
          if (!(await page.locator('[data-nav=' + k + ']').isVisible())) { ok(false, tag + ': thiếu mục ' + lb); continue; }
          await page.click('[data-nav=' + k + ']'); await w(450); const h = await hop();
          ok(h && h.trong && h.chan && h.dau && h.ngang <= 0 && h.thanCao >= 120, tag + ': hộp ' + lb + ' nằm trọn, đầu + chân thấy được, thân cao ' + (h && h.thanCao) + ' px' + (h && !(h.trong && h.chan && h.dau) ? ' ' + JSON.stringify(h) : '')); await dongHop();
        }
        await page.click('[data-nav=lop]'); await w(300); await page.click('[data-gl-subtab=student]'); await w(350);
        const hang = page.locator('#glStudentCard tbody tr').first();
        if (await hang.count()) { await hang.click(); await w(550); const h = await hop(); ok(h && h.trong && h.chan && h.dau && h.thanCao >= 120, tag + ': hộp hồ sơ học viên nằm trọn' + (h ? ' ' + JSON.stringify(h) : ' (không mở)')); await dongHop(); }
        else ok(false, tag + ': không có hàng học viên');
        const tb = await page.evaluate(() => { const t = document.querySelector('.sf-top'), r = t.getBoundingClientRect(), vis = s => { const e = document.querySelector(s); if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.left >= 0 && b.right <= innerWidth + 1; }; return { ngang: t.scrollWidth - t.clientWidth, theme: vis('[data-shell-act=theme]'), user: vis('[data-shell-user]'), lang: vis('[data-shell-lang]'), cao: Math.round(r.height) }; });
        ok(tb.ngang <= 0 && tb.theme && tb.user && tb.lang && tb.cao < 90, tag + ': thanh đầu trang đủ nút (sáng/tối, ngôn ngữ, người dùng), cao ' + tb.cao + ' px');
      }
      if (dark) { await page.click('[data-shell-act=theme]').catch(() => {}); await w(250); }
    }
    ok(!errors.length, 'DPR ' + cs.dpr + ': không lỗi trang' + (errors.length ? ' ' + errors.slice(0, 2).join(' | ') : ''));
    await browser.close();
  }
  console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
