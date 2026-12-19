#!/usr/bin/env node
/* 7.3f3 — Sự Kiện › Thư Viện Ảnh/Video: thẻ, lưới, mở ô ảnh bằng chuột + bàn phím, tải lên (kể cả lỗi/ngoại lệ), xoá (bấm dồn, Huỷ, lỗi, ngoại lệ), rỗng, lỗi tải, 900/600 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-thu-vien-anh.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Trại Ảnh A', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien').insert({ ten: 'Lễ Trống B', loai: 'khac', trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: t.toISOString() });
    await c.from('giao_ly_su_kien_thu_vien').insert([{ su_kien_id: a.id, url: a.id + '/album-1-a.png', loai: 'anh' }, { su_kien_id: a.id, url: a.id + '/album-2-b.mp4', loai: 'video' }]);
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  const toast = () => page.locator('body').innerText();
  await page.locator('article.sk-card', { hasText: 'Trại Ảnh A' }).click(); await w(1200);
  await page.click('[data-sk-tab="budget"]'); await w(1000);
  ok(await q('#skDetailPane section.sf-card.sk-al') === 1 && await q('#skAlbumGrid.sk-al__grid') === 1, 'thẻ thư viện + lưới #skAlbumGrid');
  ok(/Thư Viện Ảnh \/ Video/.test(await page.textContent('.sk-al .sf-card__title')) && (await page.textContent('.sk-al__count')).trim() === '2', 'tiêu đề + huy hiệu số lượng 2');
  ok(await q('label.sf-btn--primary.sk-al__up input#skAlbumFile[type=file]') === 1 && /Tải Lên/.test(await page.textContent('#skAlbumUp')), 'nút Tải Lên là sf-btn, giữ #skAlbumFile');
  ok(await q('.skAlbumThumb') === 2 && await q('.skAlbumThumb[data-loai="anh"][data-url]') === 1 && await q('.skAlbumThumb[data-loai="video"][data-url]') === 1, '2 ô ảnh giữ data-url / data-loai');
  ok(await page.evaluate(() => [...document.querySelectorAll('.sk-al__open')].map(b => b.getAttribute('aria-label')).sort().join() === 'Mở video,Mở ảnh' || [...document.querySelectorAll('.sk-al__open')].map(b => b.getAttribute('aria-label')).sort().join() === 'Mở ảnh,Mở video'), 'nút mở có aria-label Mở ảnh / Mở video');
  ok(await q('.skAlbumDel') === 2 && await page.evaluate(() => [...document.querySelectorAll('.skAlbumDel')].every(b => b.getAttribute('aria-label') === 'Xoá ảnh/video này' && b.dataset.id && b.dataset.url)), 'nút xoá có aria-label, giữ data-id / data-url');
  const sz = await page.evaluate(() => { const r = document.querySelector('.skAlbumDel').getBoundingClientRect(); return [r.width, r.height]; });
  ok(sz[0] >= 28 && sz[1] >= 28, 'nút xoá ≥28 px ' + sz);
  ok(await page.evaluate(() => !document.querySelector('.skAlbumThumb').className.match(/rounded|bg-black|aspect-square/) && !document.querySelector('.sk-al').className.match(/bg-parish|rounded-lg/)), 'không còn class Tailwind cũ');
  /* mở ô ảnh */
  await page.evaluate(() => { window.__opened = []; window.gxOpenSignedUrl = async (c, b, p) => { window.__opened.push(p); }; });
  await page.locator('.skAlbumThumb[data-loai="anh"] .sk-al__open').focus(); await page.keyboard.press('Enter'); await w(300);
  ok((await page.evaluate(() => window.__opened)).length === 1 && /album-1-a\.png$/.test((await page.evaluate(() => window.__opened))[0]), 'Enter trên ô ảnh mở đúng tệp');
  await page.locator('.skAlbumThumb[data-loai="video"] .sk-al__open').click(); await w(300);
  ok((await page.evaluate(() => window.__opened)).length === 2, 'bấm chuột mở tệp');
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
  const ring = await page.evaluate(() => { const b = document.activeElement.classList.contains('sk-al__open') ? document.activeElement : (document.querySelector('.sk-al__open').focus(), document.activeElement); const cs = getComputedStyle(b); return document.activeElement === b && cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; });
  ok(ring, 'ô ảnh nhận tiêu điểm bàn phím, có viền rõ');
  /* tải lên */
  await page.evaluate(() => { window.__up = []; const c = SFIDES.db.client, o = c.storage.from; window.__stFrom = o; c.storage.from = function (b) { const x = o.apply(c.storage, arguments); x.upload = (p, f) => { window.__up.push(p); return Promise.resolve({ data: {}, error: null }); }; return x; }; });
  const png = n => ({ name: n, mimeType: 'image/png', buffer: Buffer.from('89504e470d0a1a0a', 'hex') });
  await page.setInputFiles('#skAlbumFile', [png('một.png'), png('hai.png')]); await w(1200);
  ok(await q('.skAlbumThumb') === 4 && (await page.textContent('.sk-al__count')).trim() === '4' && /Đã tải lên 2 tệp/.test(await toast()), 'tải lên 2 ảnh → 4 ô, huy hiệu 4, toast');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.id === 'skAlbumFile'), 'tải xong tiêu điểm về ô chọn tệp');
  await page.setInputFiles('#skAlbumFile', [{ name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') }]); await w(800);
  ok(await q('.skAlbumThumb') === 4 && /Tải lên thất bại/.test(await toast()), 'định dạng sai → báo lỗi, không thêm');
  await page.evaluate(() => { SFIDES.db.client.storage.from = function () { return { upload() { return Promise.reject(new Error('kho giả lỗi')); }, remove() { return Promise.resolve({}); } }; }; });
  await page.setInputFiles('#skAlbumFile', [png('ba.png'), png('bon.png')]); await w(1000);
  ok(await q('.skAlbumThumb') === 4 && /Tải lên thất bại/.test(await toast()) && await q('#skAlbumFile:not([disabled])') === 1, 'ngoại lệ khi tải → báo lỗi, không đứng, ô chọn tệp dùng lại được');
  await page.evaluate(() => { SFIDES.db.client.storage.from = window.__stFrom; });
  /* xoá */
  await page.evaluate(() => { window.__conf = 0; window.confirm = () => { window.__conf++; return true; }; });
  await page.evaluate(() => { const b = document.querySelector('.skAlbumDel'); b.click(); b.click(); b.click(); }); await w(1200);
  ok(await q('.skAlbumThumb') === 3 && await page.evaluate(() => window.__conf) === 1, 'bấm xoá 3 lần cùng nhịp: hỏi 1 lần, xoá 1 ô');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.id === 'skAlbumFile'), 'xoá xong tiêu điểm về ô chọn tệp');
  await page.evaluate(() => { window.confirm = () => false; }); await page.click('.skAlbumDel'); await w(400);
  ok(await q('.skAlbumThumb') === 3, 'Huỷ ở hộp xác nhận → không xoá');
  await page.evaluate(() => { window.confirm = () => true; const c = SFIDES.db.client, o = c.from; window.__from = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_thu_vien') x.delete = () => ({ eq: () => Promise.resolve({ error: { message: 'xoá giả lỗi' } }) }); return x; }; });
  await page.click('.skAlbumDel'); await w(700);
  ok(await q('.skAlbumThumb') === 3 && /xoá giả lỗi/.test(await toast()) && await page.evaluate(() => !document.querySelector('.skAlbumDel').disabled), 'lỗi xoá → báo lỗi, ô còn, nút dùng lại được');
  await page.evaluate(() => { SFIDES.db.client.from = function (t) { const x = window.__from.apply(SFIDES.db.client, arguments); if (t === 'giao_ly_su_kien_thu_vien') x.delete = () => ({ eq: () => Promise.reject(new Error('ngoại lệ giả')) }); return x; }; });
  await page.click('.skAlbumDel'); await w(700);
  ok(await q('.skAlbumThumb') === 3 && await page.evaluate(() => !document.querySelector('.skAlbumDel').disabled), 'ngoại lệ khi xoá → nút không bị tắt mãi');
  await page.evaluate(() => { SFIDES.db.client.from = window.__from; });
  /* 900 / 600 px */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  let l = await page.evaluate(() => { const e = document.getElementById('skDetailView'); return { sw: e.scrollWidth <= e.clientWidth + 1, cols: getComputedStyle(document.getElementById('skAlbumGrid')).gridTemplateColumns.split(' ').length }; });
  ok(l.sw && l.cols >= 3, '900px: không tràn ngang, lưới ≥3 cột ' + JSON.stringify(l));
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  l = await page.evaluate(() => { const e = document.getElementById('skDetailView'); return { sw: e.scrollWidth <= e.clientWidth + 1, cols: getComputedStyle(document.getElementById('skAlbumGrid')).gridTemplateColumns.split(' ').length }; });
  ok(l.sw && l.cols >= 2, '600px: không tràn ngang ' + JSON.stringify(l));
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const sq = await page.evaluate(() => { const r = document.querySelector('.sk-al__item').getBoundingClientRect(); return Math.abs(r.width - r.height) < 2; }); ok(sq, 'ô ảnh vuông');
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const dk = await page.evaluate(() => ({ c: getComputedStyle(document.querySelector('.sk-al')).backgroundColor, i: getComputedStyle(document.querySelector('.sk-al__item')).backgroundColor }));
  ok(dk.c !== 'rgb(255, 255, 255)' && dk.i !== 'rgb(241, 245, 249)', 'chế độ tối đổi màu ' + JSON.stringify(dk));
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700);
  const en = await page.evaluate(() => ({ h: document.querySelector('.sk-al .sf-card__title').textContent.trim(), up: document.getElementById('skAlbumUp').textContent.trim(), op: [...document.querySelectorAll('.sk-al__open')].map(b => b.getAttribute('aria-label')), del: document.querySelector('.skAlbumDel').getAttribute('aria-label'), k: [...document.querySelectorAll('.sk-al__kind')].map(e => e.textContent.trim()) }));
  ok(/gallery/i.test(en.h) && /Upload/.test(en.up) && en.op.every(x => /^Open (photo|video)$/.test(x)) && en.del === 'Delete this photo/video', 'English: tiêu đề, nút, nhãn ' + JSON.stringify(en));
  ok(!/[ăâđêôơưáàạảãéèẹẻẽíìịỉĩóòọỏõúùụủũýỳỵỷỹ]/i.test(en.h + en.up + en.op.join() + en.del + en.k.join()), 'English: không còn chữ Việt trong thẻ');
  await page.click('[data-shell-lang]'); await w(400);
  /* rỗng */
  await page.click('#skBtnBack'); await w(900);
  await page.locator('article.sk-card', { hasText: 'Lễ Trống B' }).click(); await w(1200);
  await page.click('[data-sk-tab="budget"]'); await w(900);
  ok(await q('#skAlbumGrid .sf-state--compact') === 1 && /Chưa có ảnh\/video/.test(await page.textContent('#skAlbumGrid')) && await q('.skAlbumThumb') === 0 && await q('.sk-al__count') === 0 && await q('#skAlbumFile') === 1, 'rỗng: sf-state, không huy hiệu, vẫn có nút Tải Lên');
  /* lỗi tải */
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__from = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_thu_vien') { const s = x.select; x.select = function () { const y = s.apply(x, arguments); y.eq = () => ({ order: () => ({ limit: () => Promise.resolve({ error: { message: 'mạng giả lỗi' } }) }) }); return y; }; } return x; }; });
  await page.click('[data-sk-tab="overview"]'); await w(500); await page.click('[data-sk-tab="budget"]'); await w(900);
  ok(await q('#skAlbumGrid .sf-state--error[role=alert]') === 1 && /mạng giả lỗi/.test(await page.textContent('#skAlbumGrid')) && !/Chưa có ảnh\/video/.test(await page.textContent('#skAlbumGrid')), 'lỗi tải → sf-state--error, không giả làm "chưa có ảnh"');
  await page.evaluate(() => { SFIDES.db.client.from = window.__from; });
  await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
