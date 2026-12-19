#!/usr/bin/env node
/* 7.3d4 — Sự Kiện › hộp Quét QR điểm danh (#skQrScanModal). Camera giả bằng canvas.captureStream; jsQR giả.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-quet-qr.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const L = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp Thử', nien_khoa: '2026-2027' }).select().single()).data;
    const hv = (await c.from('giao_ly_hoc_vien').insert([{ lop_id: L.id, ho_ten: 'Nguyễn An', full_name: 'Nguyễn An' }, { lop_id: L.id, ho_ten: 'Sáng Bình', full_name: 'Sáng Bình' }]).select()).data;
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Hè Lớn', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien_thanh_vien').insert(hv.map(h => ({ su_kien_id: a.id, hoc_vien_id: h.id })));
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200);
  await page.click('[data-sk-tab="roster"]'); await w(1000);
  const act = () => page.evaluate(() => document.activeElement.id || document.activeElement.className);
  /* camera giả: đếm track bị dừng */
  await page.evaluate(() => {
    window.__stopped = 0; window.__opened = 0; window.__code = null;
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    setInterval(() => { x.fillStyle = '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); }, 50);
    window.__mk = () => cv.captureStream(15);
    navigator.mediaDevices.getUserMedia = async () => { window.__opened++; const s = cv.captureStream(15); s.getTracks().forEach(t => { const o = t.stop.bind(t); t.stop = () => { window.__stopped++; o(); }; }); return s; };
    window.jsQR = () => { const c = window.__code; window.__code = null; return c ? { data: c } : null; };
  });
  const stopped = () => page.evaluate(() => window.__stopped), opened = () => page.evaluate(() => window.__opened);

  await page.click('#skBtnQR'); await w(1200);
  ok(await q('.sf-modal.is-open > #skQrScanModal.sf-modal__box[role="dialog"][aria-modal="true"]') === 1 && await q('#skQrScanModal #skQrTitle') === 1, 'role=dialog, aria-modal, tiêu đề');
  ok(await q('#skQrScanModal .sf-modal__header') === 1 && await q('#skQrScanModal .sf-modal__footer #skQrManualBtn') === 1 && await q('#skQrVideo') === 1 && await q('#skQrCanvas') === 1, 'đầu / thân (video, canvas) / chân (Nhập mã tay)');
  ok(await opened() === 1 && /Đưa mã QR/.test(await page.textContent('#skQrStatus')), 'camera mở, trạng thái hướng dẫn');
  ok(await page.getAttribute('#skQrStatus', 'role') === 'status' && await page.getAttribute('#skQrLog', 'role') === 'log', 'trạng thái / nhật ký đọc được bằng trình đọc màn hình');
  /* quét mã hợp lệ (UUID trần) + mã sai */
  const id = await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_thanh_vien')[1].id);
  await page.evaluate(c => { window.__code = c; }, 'sai-ma'); await w(700);
  ok(/Mã không hợp lệ/.test(await page.textContent('#skQrLog')) && await page.locator('.sk-qr__err').count() === 1, 'mã sai: báo đỏ trong nhật ký, camera vẫn chạy');
  await page.evaluate(c => { window.__code = c; }, id); await w(1200);
  const st = await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_diem_danh') ? SFIDES.db.table('giao_ly_su_kien_diem_danh').length : -1);
  ok(/Đã điểm danh: Sáng Bình/.test(await page.textContent('#skQrLog')) && await page.locator('.sk-qr__ok').count() === 1, 'mã đúng: nhật ký "✓ Đã điểm danh: Sáng Bình" ' + st);
  /* Esc dừng camera, trả focus */
  await page.keyboard.press('Escape'); await w(400);
  ok(await q('#skQrScanModal') === 0 && await stopped() >= 1 && /skBtnCheckin/.test(await act()), 'Esc đóng, dừng camera; vừa điểm danh nên tiêu điểm ở nút hàng vừa quét (hành vi cũ của doCheckin)');
  /* ✕ */
  const s1 = await stopped(); await page.click('#skBtnQR'); await w(1000); await page.click('#skQrCloseBtn'); await w(400);
  ok(await q('#skQrScanModal') === 0 && await stopped() > s1 && await act() === 'skBtnQR', '✕ đóng, dừng camera, focus về nút Quét QR');
  /* mở lại khi đang mở không bỏ rơi camera: mở, gọi openQr lần 2 qua nút bị chặn nên dùng đóng/mở nhanh */
  const s2 = await stopped(); await page.click('#skBtnQR'); await w(700); await page.keyboard.press('Escape'); await page.click('#skBtnQR'); await w(1000); await page.keyboard.press('Escape'); await w(400);
  ok(await stopped() - s2 >= 2 && await opened() === 4, 'mở–đóng nhanh: mỗi camera mở đều được dừng (' + (await stopped() - s2) + ')');
  /* Nhập mã tay */
  const s3 = await stopped(); await page.click('#skBtnQR'); await w(1000); await page.click('#skQrManualBtn'); await w(500);
  ok(await q('#skQrScanModal') === 0 && await stopped() > s3 && await q('#sfPrompt') === 1, 'Nhập mã tay: đóng hộp quét, dừng camera, mở hộp nhập mã');
  await page.keyboard.press('Escape'); await w(300);
  /* camera bị từ chối */
  await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw new Error('denied'); }; });
  await page.click('#skBtnQR'); await w(800);
  ok(/Không mở được camera/.test(await page.textContent('#skQrStatus')) && await q('#skQrManualBtn') === 1, 'camera bị từ chối: báo ở trạng thái, còn nút Nhập mã tay');
  /* bố cục / tối */
  await page.setViewportSize({ width: 1280, height: 400 }); await w(300);
  ok(await page.evaluate(() => document.querySelector('#skQrScanModal .sf-modal__footer').getBoundingClientRect().bottom <= innerHeight + 1), 'cao 400 px: chân hộp vẫn thấy');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => document.getElementById('skQrScanModal').getBoundingClientRect().right <= innerWidth + 1), '600 px không tràn');
  await page.setViewportSize({ width: 1280, height: 900 }); await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-theme-now]'); await w(400); await page.click('#skBtnQR'); await w(600);
  const dk = await page.evaluate(() => getComputedStyle(document.getElementById('skQrScanModal')).backgroundColor);
  ok(dk !== 'rgb(255, 255, 255)', 'chế độ tối ' + dk);
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(800);
  await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw new Error('denied'); }; });
  await page.click('#skBtnQR'); await w(700);
  const e1 = await page.evaluate(() => document.getElementById('skQrScanModal').innerText);
  ok(/Scan attendance QR|Attendance QR/i.test(e1) && !/[ăâđêôơư]/i.test(e1.replace(/📷/g, '')), 'English: hộp quét ' + JSON.stringify(e1));
  await page.keyboard.press('Escape'); await w(300);
  await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => window.__mk(); });
  await page.click('#skBtnQR'); await w(800);
  await page.evaluate(c => { window.__code = c; }, id); await w(1200);
  const e2 = await page.textContent('#skQrLog');
  ok(/Marked present/.test(e2) && /Sáng Bình/.test(e2) && !/Đã điểm danh/.test(e2), 'English: nhật ký, tên "Sáng Bình" giữ nguyên ' + JSON.stringify(e2));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
