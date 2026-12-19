#!/usr/bin/env node
/* 4.4.1 — quét chữ Việt còn sót ở Sự Kiện (danh sách, lịch, tạo/sửa, chi tiết, tổng quan, chương trình) khi chọn English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-sukien1.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(600);
  /* tên hoạt động cố tình trùng từ trong từ điển: phải giữ nguyên */
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0); const iso = t.toISOString();
    const ev = (await c.from('giao_ly_su_kien').insert({ ten: 'Cắm Trại', loai: 'cam_trai', trang_thai: 'mo_dang_ky', dia_diem: 'Hoàn Thành', thoi_gian_bat_dau: iso, mo_ta: 'Khẩn' }).select().single()).data;
    await c.from('giao_ly_su_kien_bang_tin').insert({ su_kien_id: ev.id, noi_dung: 'Gửi' });
    await c.from('giao_ly_su_kien_chuong_trinh').insert({ su_kien_id: ev.id, gio_bat_dau: iso, noi_dung: 'Sáng', thu_tu: 1 });
    SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) { await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau1'); await page.click('#sfLogin button[type=submit]'); await cho(); }
  await page.click('[data-nav="sukien"], [data-gl-section="sukien"]').catch(() => {}); await cho();
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await cho(); }
  const quet = async (sel, ten, giu) => {
    await cho();
    const r = await page.evaluate(([sel, giu]) => {
      const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
      const BO = /^(E\.g\. Confirmation|Giáo xứ Thử|Quản Trị)/;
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
  await quet('#skListView', 'sk-danh-sach', ['Cắm Trại', 'Hoàn Thành']);
  await page.click('#skBtnCalToggle'); await quet('#skListView', 'sk-lich-thang', ['Cắm Trại']); await page.click('#skBtnCalToggle');
  await page.click('#skBtnCreate'); await quet('#skEventModal', 'sk-tao');
  await page.click('#skEventModal [data-sk-close]');
  await page.locator('.sk-card').first().click(); await cho();
  await quet('#skDetailView', 'sk-tong-quan', ['Cắm Trại', 'Hoàn Thành', 'Khẩn', 'Gửi']);
  await page.click('#skBtnEditCore'); await quet('#skEventModal', 'sk-sua'); await page.click('#skEventModal [data-sk-close]');
  await page.click('#skBtnSendNotice'); await quet('#skNoticeModal', 'sk-thong-bao'); await page.click('#skNoticeModal [data-sk-close]');
  await page.click('[data-sk-tab="agenda"]'); await quet('#skDetailView', 'sk-chuong-trinh', ['Sáng']);
  await page.click('#skAgendaAdd'); await quet('#skAgendaModal', 'sk-muc-chuong-trinh'); await page.click('#skAgendaModal [data-sk-close]');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
