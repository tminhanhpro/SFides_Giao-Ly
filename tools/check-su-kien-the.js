#!/usr/bin/env node
/* 7.1b — Sự Kiện: thẻ hoạt động (sf-card + sf-badge): huy hiệu loại/trạng thái, vạch màu theo loại, bấm/Enter/Space mở chi tiết, hover, tối, English, 900 px.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-the.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  const LOAI = ['cam_trai', 'van_nghe', 'bac_ai', 'hoc_thuat', 'do_vui', 'khac'], TT = ['lap_ke_hoach', 'mo_dang_ky', 'dang_dien_ra', 'hoan_thanh'];
  await page.evaluate(async ([LOAI, TT]) => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(23, 59, 0, 0); const iso = t.toISOString();
    const nho = ['Cắm trại hè', 'Văn nghệ Giáng Sinh', 'Bác ái mùa Vọng', 'Hội thi Kinh Thánh', 'Đố vui Giáo lý', 'Sáng'];
    for (let i = 0; i < 6; i++) await c.from('giao_ly_su_kien').insert({ ten: nho[i], loai: LOAI[i], trang_thai: TT[i % 4], dia_diem: i === 0 ? 'Núi Dinh' : null, thoi_gian_bat_dau: iso, si_so_du_kien: i === 0 ? 40 : null });
    SFIDES.db.flush();
  }, [LOAI, TT]);
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const cards = page.locator('#skListBody article.sk-card');
  const n = await cards.count();
  ok(n === 7, 'có 7 thẻ (1 mẫu + 6) ' + n);
  ok(await page.locator('#skListBody .sk-grid').count() === 1, 'lưới .sk-grid');
  const bd = await page.evaluate(() => [...document.querySelectorAll('#skListBody article.sk-card')].map(a => [...a.querySelectorAll('.sf-badge')].map(b => b.className.replace(/sf-badge ?/, '').trim() + ':' + b.textContent.trim())));
  ok(bd.every(x => x.length === 2), 'mỗi thẻ có đúng 2 huy hiệu (loại + trạng thái)');
  const cam = bd.find(x => /Cắm Trại/.test(x[0])), vn = bd.find(x => /Văn Nghệ/.test(x[0]));
  ok(cam && /sf-badge--warning/.test('sf-badge ' + cam[0]) || /warning/.test(cam[0]), 'Cắm Trại → huy hiệu warning ' + JSON.stringify(cam));
  ok(vn && /info/.test(vn[0]) && /Lập Kế Hoạch|Đang Mở/.test(vn[1]), 'Văn Nghệ → info ' + JSON.stringify(vn));
  ok(bd.some(x => /dot/.test(x[1])), 'huy hiệu trạng thái có chấm màu (--dot)');
  ok(await page.locator('#skListBody article.sk-card .sf-badge--dot').count() === n, 'mọi thẻ có chấm trạng thái');
  const mau = await page.evaluate(() => [...document.querySelectorAll('#skListBody article.sk-card')].map(a => getComputedStyle(a).borderLeftColor));
  ok(new Set(mau).size >= 5 && mau.every(Boolean), 'vạch trái đổi màu theo loại: ' + new Set(mau).size + ' màu khác nhau');
  const th = await page.evaluate(() => ({ w: getComputedStyle(document.querySelector('article.sk-card')).borderLeftWidth, fs: getComputedStyle(document.querySelector('.sk-card__title')).fontSize }));
  ok(th.w === '4px' && parseFloat(th.fs) >= 15, 'vạch 4px; tên cỡ ≥ 15px (' + th.fs + ')');
  ok(await page.locator('.sk-card__go').first().textContent().then(t => /Chi tiết/.test(t)), 'chân thẻ có "Chi tiết →"');
  ok(/Sĩ số: 0\/40 em/.test(await page.textContent('#skListBody')), 'chân thẻ: "Sĩ số: 0/40 em" (có sĩ số dự kiến)');
  ok(/Đã đăng ký: 0 em/.test(await page.textContent('#skListBody')) && /Đã điểm danh: 0\/0 em/.test(await page.textContent('#skListBody')), 'chân thẻ theo trạng thái: Đã đăng ký / Đã điểm danh');
  ok(await page.locator('article.sk-card[tabindex="0"][role="button"]').count() === n, 'mọi thẻ focus được, role=button');
  ok(await page.locator('article.sk-card h3[data-no-i18n]').count() === n, 'tên hoạt động có data-no-i18n');

  /* hover */
  const s0 = await page.evaluate(() => getComputedStyle(document.querySelector('article.sk-card')).boxShadow);
  await cards.first().hover(); await w(250);
  const s1 = await page.evaluate(() => getComputedStyle(document.querySelector('article.sk-card')).boxShadow);
  ok(s0 !== s1, 'rê chuột: bóng thẻ nổi lên');

  /* bàn phím */
  await page.focus('#skBtnCalToggle'); await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement.classList.contains('sk-card')), 'Tab từ nút lịch → vào thẻ đầu tiên');
  const fo = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineWidth; });
  ok(!/none/.test(fo), 'thẻ có viền focus nhìn thấy (' + fo + ')');
  await page.keyboard.press('Enter'); await w(900);
  ok(await page.locator('#skBtnBack').count() === 1, 'Enter trên thẻ → mở chi tiết');
  await page.click('#skBtnBack'); await w(900);
  await cards.nth(1).focus(); await page.keyboard.press('Space'); await w(900);
  ok(await page.locator('#skBtnBack').count() === 1 && !(await page.evaluate(() => document.getElementById('skDetailView').classList.contains('hidden'))), 'Space trên thẻ → mở chi tiết');
  await page.click('#skBtnBack'); await w(900);
  await cards.nth(2).click(); await w(900);
  ok(await page.locator('#skBtnBack').count() === 1, 'bấm chuột vào thẻ → mở chi tiết');
  await page.click('#skBtnBack'); await w(900);
  ok(await page.locator('#skListBody article.sk-card').count() === n, 'quay lại: đủ thẻ');

  /* lịch: chip .sk-card không bị kiểu thẻ */
  await page.click('#skBtnCalToggle'); await w(300);
  const chip = await page.evaluate(() => { const e = document.querySelector('#skListBody div.sk-card'); return e && { bl: getComputedStyle(e).borderLeftWidth, art: document.querySelectorAll('#skListBody article.sk-card').length }; });
  ok(chip && chip.bl === '0px' && chip.art === 0, 'dạng lịch: chip hoạt động giữ kiểu cũ ' + JSON.stringify(chip));
  await page.click('#skBtnCalToggle'); await w(300);

  /* 900 px: lưới co cột, không tràn */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  const l = await page.evaluate(() => { const g = document.querySelector('.sk-grid'), e = document.getElementById('skListView'); return { sw: e.scrollWidth, cw: e.clientWidth, cols: getComputedStyle(g).gridTemplateColumns.split(' ').length }; });
  ok(l.sw <= l.cw + 1 && l.cols >= 2, '900px: không tràn, ' + l.cols + ' cột');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const l2 = await page.evaluate(() => getComputedStyle(document.querySelector('.sk-grid')).gridTemplateColumns.split(' ').length);
  ok(l2 >= 3, '1280px: ' + l2 + ' cột');

  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const d = await page.evaluate(() => { const a = document.querySelector('article.sk-card'), b = a.querySelector('.sf-badge'); return { bg: getComputedStyle(a).backgroundColor, tt: getComputedStyle(a.querySelector('.sk-card__title')).color, bb: getComputedStyle(b).backgroundColor }; });
  ok(d.bg !== 'rgb(255, 255, 255)' && d.tt !== 'rgb(30, 41, 59)' && d.bb !== 'rgb(255, 255, 255)', 'chế độ tối: nền thẻ, tên, huy hiệu đổi màu ' + JSON.stringify(d));
  await page.click('[data-theme-now]'); await w(300);

  /* English */
  await page.click('[data-shell-lang]'); await w(500);
  const en = await page.evaluate(() => ({ bd: [...document.querySelectorAll('#skListBody .sf-badge')].map(b => b.textContent.trim()), go: document.querySelector('.sk-card__go').textContent.trim(), ten: [...document.querySelectorAll('.sk-card__title')].map(h => h.textContent.trim()), txt: document.getElementById('skListBody').innerText }));
  ok(en.bd.includes('Camping') || en.bd.some(x => /Camp/.test(x)), 'English: huy hiệu loại đã dịch ' + JSON.stringify(en.bd.slice(0, 4)));
  ok(/Details/.test(en.go), 'English: "Chi tiết →" → ' + en.go);
  ok(en.ten.includes('Sáng') && en.ten.includes('Cắm trại hè'), 'English: tên hoạt động (kể cả "Sáng") giữ nguyên');
  const viet = en.txt.split('\n').filter(x => /[ăâđêôơư]/i.test(x) && !en.ten.includes(x.trim()) && !/Núi Dinh/.test(x));
  ok(!viet.length, 'English: thẻ không còn chữ Việt ngoài dữ liệu ' + JSON.stringify(viet));
  await page.click('[data-shell-lang]'); await w(400);

  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
