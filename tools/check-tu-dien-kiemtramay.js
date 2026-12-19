#!/usr/bin/env node
/* 4.5.5 — quét chữ Việt còn sót ở "Kiểm tra máy" khi chọn English: đi qua cả 5 bài, cả đường lỗi lẫn đường thành công
 * (camera giả lập, thư mục chung giả lập, hàm lưu PDF giả lập), rồi bấm lại 🌐 để chắc chắn chữ Việt trở lại.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-kiemtramay.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
const BO = ['Lỗi lạ Sáng', 'Camera Sáng', 'Hết bộ nhớ Sáng']; /* dữ liệu giả (tên camera, lỗi hệ thống) — được phép còn nguyên */
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(500);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await cho(); }
  const quet = async (sel, ten, giu) => {
    await cho();
    const r = await page.evaluate(([sel, giu, BO]) => {
      const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
      const roots = document.querySelectorAll(sel);
      roots.forEach(root => [root, ...root.querySelectorAll('*')].forEach(e => {
        if (e.closest('[data-no-i18n],script,style,textarea') || (!e.getClientRects().length && e.tagName !== 'OPTION')) return;
        const them = v => { v = BO.reduce((x, b) => x.split(b).join(''), v).trim(); if (VI.test(v.normalize('NFC'))) out.add(v); };
        e.childNodes.forEach(n => { if (n.nodeType === 3) them(n.nodeValue); });
        for (const a of ['placeholder', 'title', 'aria-label']) if (e.getAttribute(a)) them(e.getAttribute(a));
      }));
      const txt = document.body.innerText.toLowerCase(), sai = (giu || []).filter(g => !txt.includes(g.toLowerCase()));
      return { n: roots.length, con: [...out], sai };
    }, [sel, giu, BO]);
    const hong = !r.n || r.con.length || r.sai.length;
    if (hong) loi++;
    console.log((hong ? 'LỖI ' : 'OK  ') + ten + (r.con.length ? ' còn: ' + JSON.stringify(r.con) : '') + (r.sai.length ? ' bị dịch nhầm dữ liệu / thiếu: ' + JSON.stringify(r.sai) : '') + (!r.n ? ' (không thấy vùng ' + sel + ')' : ''));
    if (dir) await page.screenshot({ path: dir + '/en-' + ten + '.png' });
  };
  const R = '#sfDevTest', nut = s => page.click(R + ' ' + s);
  const moLai = () => page.evaluate(() => { SfidesDeviceTest.open(); });
  const camera = (mode) => page.evaluate((mode) => {
    const md = { enumerateDevices: async () => [{ kind: 'videoinput', label: 'Camera Sáng' }] };
    if (mode === 'none') { Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true }); return; }
    if (mode === 'ok') { md.getUserMedia = async () => { const c = document.createElement('canvas'); c.width = 64; c.height = 48; const x = c.getContext('2d'); setInterval(() => { x.fillStyle = '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); }, 50); return c.captureStream(15); }; }
    else md.getUserMedia = async () => { const e = new Error(mode === 'other' ? 'Lỗi lạ Sáng' : mode); e.name = mode === 'other' ? 'AbortError' : mode; throw e; };
    Object.defineProperty(navigator, 'mediaDevices', { value: md, configurable: true });
  }, mode);

  /* ---- bản trình duyệt (không có thư mục chung) ---- */
  await moLai(); await quet(R, 'may-mo');
  await nut('[data-mark="camera:ok"]'); await nut('[data-mark="drive:fail"]'); await nut('[data-mark="print:skip"]'); await quet(R, 'may-danh-dau');

  /* ---- 1. camera ---- */
  for (const m of ['NotAllowedError', 'NotFoundError', 'NotReadableError', 'other']) {
    await camera(m); await nut('[data-cam-go]'); await quet(R, 'cam-' + m, m === 'other' ? ['Lỗi lạ Sáng'] : []);
  }
  await camera('none'); await nut('[data-cam-go]'); await quet(R, 'cam-khong-ho-tro');
  await camera('ok'); await page.evaluate(() => { window.__jsqr = window.jsQR; window.jsQR = undefined; }); await nut('[data-cam-go]'); await quet(R, 'cam-thieu-jsqr');
  await page.evaluate(() => { window.jsQR = window.__jsqr; }); await nut('[data-cam-go]'); await page.waitForFunction(() => /Camera Sáng/.test(document.querySelector('#sfDevTest [data-note=camera]').textContent), null, { timeout: 8000 }); await quet(R, 'cam-da-mo', ['Camera Sáng']);
  await nut('[data-cam-stop]'); await quet(R, 'cam-tat'); await nut('[data-cam-qr]'); await quet(R, 'cam-qr-thu');
  await page.evaluate(() => { window.QRCode = undefined; }); await nut('[data-cam-qr]'); await quet(R, 'cam-thieu-qrcode');

  /* ---- 4. kéo-thả ---- */
  await page.dragAndDrop(R + ' [data-dcard=t1]', R + ' [data-dcol=dang_lam]'); await quet(R, 'keo-tha-1', []);
  await page.dragAndDrop(R + ' [data-dcard=t1]', R + ' [data-dcol=hoan_thanh]'); await quet(R, 'keo-tha-2');
  const noteDrag = await page.evaluate(() => document.querySelector('#sfDevTest [data-note=drag]').textContent);
  if (!/Dropped into column "Done"/.test(noteDrag)) { loi++; console.log('LỖI ghi chú kéo-thả không đúng: ' + noteDrag); }

  /* ---- 5. PDF ---- */
  await page.evaluate(() => { window.__pdf = window.gxCertSavePdf; window.gxCertSavePdf = async () => {}; });
  await nut('[data-pdf-go]'); await quet(R, 'pdf-xong');
  await page.evaluate(() => { window.gxCertSavePdf = async () => { throw new Error('Hết bộ nhớ Sáng'); }; });
  await nut('[data-pdf-go]'); await quet(R, 'pdf-loi', ['Hết bộ nhớ Sáng']);
  await page.evaluate(() => { window.gxCertSavePdf = undefined; }); await nut('[data-pdf-go]'); await quet(R, 'pdf-thieu-ham');
  await page.evaluate(() => { window.gxCertSavePdf = window.__pdf; });

  /* ---- 3. in giấy ---- */
  await page.evaluate(() => { window.__op = window.openPrintView; window.openPrintView = undefined; }); await nut('[data-print="0"]'); await quet(R, 'in-thieu-ham');
  await page.evaluate(() => { window.openPrintView = window.__op; });
  await nut('[data-print="1"]'); await cho();
  const inVN = await page.evaluate(() => { const p = document.querySelector('#gxPrintView'); return !!p && /Trang in thử của SFides/.test(p.textContent) && /ĂÂÊÔƠƯĐ/.test(p.textContent); });
  if (!inVN) { loi++; console.log('LỖI trang in thử phải giữ tiếng Việt'); } else console.log('OK  trang in thử giữ tiếng Việt');
  await page.evaluate(() => window.closePrintView()); await quet(R, 'in-ghi-chu');

  /* ---- sao chép báo cáo, xóa kết quả ---- */
  await nut('[data-copy]'); await cho(); await quet('#toastContainer', 'toast-sao-chep');
  const bc = await page.evaluate(() => SfidesDeviceTest.report());
  if (!/báo cáo Kiểm tra máy/.test(bc) || !/Chưa thử|Đạt|Lỗi|Bỏ qua/.test(bc)) { loi++; console.log('LỖI báo cáo phải giữ tiếng Việt'); } else console.log('OK  báo cáo giữ tiếng Việt');
  await nut('[data-reset]'); await quet(R, 'xoa-ket-qua');

  /* ---- 2. thư mục chung (bản Electron giả lập) ---- */
  await page.evaluate(() => {
    window.__kho = {}; window.__chon = null; window.__sai = null; window.__khong = false;
    window.sfSyncDir = {
      get: async () => window.__chon, choose: async () => { window.__chon = window.__duong || '/Drive/Sáng'; return window.__chon; },
      list: async () => Object.keys(window.__kho).map(n => ({ name: n, size: window.__khong ? 1 : window.__kho[n].length })),
      read: async n => window.__sai ? new TextEncoder().encode('khác') : window.__kho[n],
      write: async (n, b) => { if (window.__ghi) throw new Error(window.__ghi); window.__kho[n] = b; },
      remove: async n => { delete window.__kho[n]; }
    };
  });
  await moLai(); await quet(R, 'tm-mo');
  await nut('[data-drive-write]'); await quet(R, 'tm-chua-chon');
  await nut('[data-drive-find]'); await quet(R, 'tm-tim-chua-chon');
  await nut('[data-drive-pick]'); await quet(R, 'tm-da-chon', ['Sáng']);
  await nut('[data-drive-write]'); await quet(R, 'tm-ghi-doc', ['kiem-tra-may-']);
  await nut('[data-drive-find]'); await quet(R, 'tm-chua-thay-may-khac');
  await page.evaluate(() => { window.__kho['kiem-tra-may-maykhac.sfides'] = new TextEncoder().encode(JSON.stringify({ at: new Date(Date.now() - 180000).toISOString() })); });
  await nut('[data-drive-find]'); await quet(R, 'tm-thay-may-khac', ['kiem-tra-may-maykhac.sfides']);
  await page.evaluate(() => { window.__duong = '/Users/Sáng'; window.__chon = null; }); await nut('[data-drive-pick]'); await quet(R, 'tm-khong-giong-drive', ['Sáng']);
  await page.evaluate(() => { window.__ghi = 'Chưa chọn thư mục chung.'; }); await nut('[data-drive-write]'); await quet(R, 'tm-loi-ghi');
  await page.evaluate(() => { window.__ghi = null; window.__khong = true; }); await nut('[data-drive-write]'); await quet(R, 'tm-sai-kich-thuoc');
  await page.evaluate(() => { window.__khong = false; window.__sai = true; }); await nut('[data-drive-write]'); await quet(R, 'tm-doc-khac');
  await page.evaluate(() => { window.__sai = false; }); await nut('[data-drive-clean]'); await quet(R, 'tm-xoa-thu');
  await nut('[data-open-board]'); await quet('#toastContainer', 'toast-mo-bang');

  /* ---- trả lại tiếng Việt: chữ gốc phải quay về ---- */
  await moLai(); await nut('[data-mark="camera:fail"]'); await page.evaluate(() => document.querySelector('[data-shell-lang]').click()); await cho();
  const vi = await page.evaluate(() => document.querySelector('#sfDevTest').innerText);
  const phaiCo = ['Kiểm tra máy', 'Đạt', 'Lỗi', 'Sao chép báo cáo', '1. Camera thật — quét QR', 'Kéo-thả thẻ việc'];
  const thieu = phaiCo.filter(t => !vi.includes(t));
  if (thieu.length || /Pass|Copy report|Not tried/.test(vi)) { loi++; console.log('LỖI chuyển lại Việt chưa trả chữ gốc: ' + JSON.stringify(thieu)); } else console.log('OK  chuyển lại tiếng Việt trả đủ chữ gốc');

  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
