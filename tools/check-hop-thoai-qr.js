#!/usr/bin/env node
/* 6.3 — hộp quét QR điểm danh: .sf-modal cỡ nhỏ (SfidesModal), khung camera, trạng thái, nhật ký xanh/đỏ, "Nhập mã tay" mở hộp sfPrompt
 * (Esc chỉ đóng hộp nhập, không đóng hộp QR), camera tắt khi Esc / ✕ / Đóng / mở lại, camera bị từ chối → ẩn khung + báo, chân hộp luôn thấy,
 * focus về nút đã mở, English, tối, 600 px. Camera giả phát ảnh mã QR thật. Cần playwright:
 *   NODE_PATH=<nơi-có-playwright> node tools/check-hop-thoai-qr.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong(); const w = ms => page.waitForTimeout(ms);
  await page.evaluate(() => {
    window.__tracks = []; window.__deny = false;
    navigator.mediaDevices.getUserMedia = async () => {
      if (window.__deny) throw new Error('denied');
      const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d');
      setInterval(() => { g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 400); if (window.__qr) g.drawImage(window.__qr, 50, 50, 300, 300); }, 100);
      const s = c.captureStream(10); s.getTracks().forEach(t => window.__tracks.push(t)); return s;
    };
  });
  const DD = () => page.evaluate(() => SFIDES.db.table('giao_ly_diem_danh').length);
  const code = i => page.evaluate(async i => (await SFIDES.db.client.rpc('gl_sign_checkin_code', { p_hoc_vien_id: SFIDES.db.table('giao_ly_hoc_vien')[i].id })).data, i);
  const camOff = () => page.evaluate(() => window.__tracks.length > 0 && window.__tracks.every(t => t.readyState === 'ended'));
  const manual = async txt => { await page.click('#glQrManualBtn'); await w(250); await page.fill('#sfPrompt input', txt); await page.press('#sfPrompt input', 'Enter'); await w(900); };
  const M = '#glQrScanModal';
  await page.click('[data-nav="lop"]'); await w(1200); await page.click('[data-gl-subtab="attendance"]'); await w(500);

  await page.click('#glBtnQrScan'); await w(1500);
  ok(await page.locator('.sf-modal.is-open > ' + M + '.sf-modal--sm').count() === 1, 'hộp .sf-modal cỡ nhỏ đã mở');
  ok(await page.locator(M).getAttribute('role') === 'dialog' && await page.locator(M).getAttribute('aria-modal') === 'true' && /Quét QR/.test(await page.locator('#glQrTitle').textContent()), 'role=dialog, aria-modal, có tiêu đề');
  ok(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'nền khóa cuộn');
  ok(await page.evaluate(() => document.activeElement.id === 'glQrManualBtn'), 'focus vào "Nhập mã tay" khi mở');
  ok(await page.locator('.sf-qr__view video#glQrVideo').isVisible() && /Đưa mã QR/.test(await page.locator('#glQrStatus').textContent()), 'khung camera hiện, trạng thái "Đưa mã QR…"');
  ok(await page.locator(M + ' .sf-modal__footer .sf-btn--primary[data-x]').count() === 1 && await page.locator(M + ' #glQrCloseBtn').count() === 1, 'có nút Đóng ở chân và ✕ ở đầu (#glQrCloseBtn)');

  /* quét thật bằng camera giả */
  const c0 = await code(0);
  await page.evaluate(c => { const d = document.createElement('div'); new QRCode(d, { text: c, width: 300, height: 300, correctLevel: QRCode.CorrectLevel.M }); window.__qr = d.querySelector('canvas'); }, c0);
  await w(3000);
  ok(await page.locator('#glQrLog .sf-qr__item--ok').count() === 1 && /Đã điểm danh: Nguyễn Văn A/.test(await page.locator('#glQrLog').innerText()), 'quét camera: nhật ký xanh "Đã điểm danh: Nguyễn Văn A"');
  ok(await DD() === 1, 'quét camera ghi 1 điểm danh vào dữ liệu');
  await page.evaluate(() => { window.__qr = null; });

  /* nhập mã tay: sfPrompt nằm trên hộp, Esc chỉ đóng hộp nhập */
  await page.click('#glQrManualBtn'); await w(300);
  ok(await page.locator('#sfPrompt').isVisible(), 'sfPrompt hiện trên hộp QR');
  await page.keyboard.press('Escape'); await w(300);
  ok(!(await page.locator('#sfPrompt').count()) && await page.locator(M).count() === 1, 'Esc trong hộp nhập chỉ đóng hộp nhập, hộp QR còn');
  ok(await page.evaluate(() => document.activeElement.id === 'glQrManualBtn'), 'focus trở về "Nhập mã tay"');
  const dd = await DD(); await manual(c0.slice(0, -1) + (c0.endsWith('0') ? '1' : '0'));
  ok(await page.locator('#glQrLog .sf-qr__item--err').count() >= 1 && await DD() === dd, 'mã giả: dòng đỏ, không ghi điểm danh');
  await manual(await code(1));
  ok(await page.locator('#glQrLog .sf-qr__item--ok').count() === 2 && await DD() === 2, 'mã đúng nhập tay: thêm dòng xanh, ghi điểm danh (2)');

  /* chân hộp luôn thấy khi cửa sổ thấp */
  await page.setViewportSize({ width: 1280, height: 420 }); await w(300);
  const bb = await page.locator(M + ' .sf-modal__footer').boundingBox();
  ok(bb && bb.y + bb.height <= 420 + 1, 'cửa sổ cao 420 px: chân hộp vẫn thấy hết');
  await page.setViewportSize({ width: 1280, height: 900 });

  /* tắt camera: Esc, ✕, Đóng */
  await page.keyboard.press('Escape'); await w(400);
  ok(!(await page.locator(M).count()) && await camOff(), 'Esc đóng hộp và tắt camera');
  ok(await page.evaluate(() => document.activeElement.id === 'glBtnQrScan') && !(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open'))), 'focus về nút "Quét QR Điểm Danh", mở khóa cuộn nền');
  await page.click('#glBtnQrScan'); await w(1200); await page.click('#glQrCloseBtn'); await w(300);
  ok(!(await page.locator(M).count()) && await camOff(), '✕ đóng hộp và tắt camera');
  await page.click('#glBtnQrScan'); await w(1200); await page.click(M + ' [data-x]'); await w(300);
  ok(!(await page.locator(M).count()) && await camOff(), 'nút Đóng đóng hộp và tắt camera');
  await page.evaluate(() => { window.gxGlOpenQrScanModal([], () => {}); window.gxGlOpenQrScanModal([], () => {}); }); await w(1200);
  ok(await page.locator(M).count() === 1 && await page.locator('.sf-modal.is-open').count() === 1 && await page.evaluate(() => window.__tracks.filter(t => t.readyState !== 'ended').length === 1), 'mở lại khi đang mở: chỉ 1 hộp, camera cũ đã tắt (còn đúng 1 camera chạy)');
  await page.keyboard.press('Escape'); await w(300);

  /* camera bị từ chối */
  await page.evaluate(() => { window.__deny = true; }); await page.click('#glBtnQrScan'); await w(900);
  ok(/Không mở được camera/.test(await page.locator('#glQrStatus').textContent()) && await page.locator('[data-qr-view]').isHidden(), 'camera bị từ chối: báo lỗi và ẩn khung camera');
  await manual(await code(0));
  ok(await page.locator('#glQrLog .sf-qr__item--ok').count() === 1, 'vẫn nhập mã tay được khi không có camera');
  await page.evaluate(() => { window.__deny = false; });

  /* English */
  await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-shell-lang]'); await w(700); if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  await page.click('#glBtnQrScan'); await w(1500); await manual(await code(1));
  const txt = await page.evaluate(() => { const b = document.querySelector('#glQrScanModal'); const k = b.cloneNode(true); k.querySelectorAll('[data-no-i18n]').forEach(e => e.remove()); return k.innerText; });
  ok(!/[À-ỹ]/.test(txt) && /Marked present/.test(txt), 'English: không còn chữ Việt trong hộp, nhật ký "Marked present" ' + (txt.match(/[^\s]*[À-ỹ][^\s]*/) || [''])[0]);
  ok(/Nguyễn|Trần/.test(await page.locator('#glQrLog').innerText()), 'tên học viên trong nhật ký giữ nguyên');

  /* tối + hẹp */
  await page.evaluate(() => document.querySelector('[data-theme-now]').click()); await w(400);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('#glQrScanModal')).backgroundColor.match(/\d+/g).map(Number));
  ok(bg[0] < 90 && bg[1] < 90, 'chế độ tối: nền hộp tối ' + bg);
  await page.setViewportSize({ width: 600, height: 700 }); await w(300);
  ok(await page.evaluate(() => { const b = document.querySelector('#glQrScanModal .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '600px: không tràn ngang');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
