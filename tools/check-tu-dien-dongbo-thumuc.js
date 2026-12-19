#!/usr/bin/env node
/* 4.5.4b — quét chữ Việt còn sót ở Đồng bộ qua thư mục chung khi chọn English (giả lập window.sfSyncDir như bản Electron).
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-dongbo-thumuc.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(600);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await cho(); }
  const quet = async (sel, ten, giu) => {
    await cho();
    const r = await page.evaluate(([sel, giu]) => {
      const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
      const roots = document.querySelectorAll(sel);
      roots.forEach(root => [root, ...root.querySelectorAll('*')].forEach(e => {
        if (e.closest('[data-no-i18n],script,style,textarea') || (!e.getClientRects().length && e.tagName !== 'OPTION')) return;
        const them = v => { v = v.trim(); if (VI.test(v.normalize('NFC'))) out.add(v); };
        e.childNodes.forEach(n => { if (n.nodeType === 3) them(n.nodeValue); });
        for (const a of ['placeholder', 'title', 'aria-label']) if (e.getAttribute(a)) them(e.getAttribute(a));
      }));
      const txt = document.body.innerText.toLowerCase(), sai = (giu || []).filter(g => !txt.includes(g.toLowerCase()));
      return { n: roots.length, con: [...out], sai };
    }, [sel, giu]);
    const hong = !r.n || r.con.length || r.sai.length;
    if (hong) loi++;
    console.log((hong ? 'LỖI ' : 'OK  ') + ten + (r.con.length ? ' còn: ' + JSON.stringify(r.con) : '') + (r.sai.length ? ' bị dịch nhầm dữ liệu: ' + JSON.stringify(r.sai) : '') + (!r.n ? ' (không thấy vùng ' + sel + ')' : ''));
    if (dir) await page.screenshot({ path: dir + '/en-' + ten + '.png' });
  };
  /* thư mục giả: đường dẫn mang chữ trùng từ điển ("Sáng") để chắc chắn không bị dịch */
  await page.evaluate(() => {
    window.__kho = {}; window.__chon = null; window.__ds = [];
    window.sfSyncDir = { get: async () => window.__chon, choose: async () => { window.__chon = '/Drive/Sáng'; return window.__chon; },
      list: async () => window.__ds.map(n => ({ name: n })), read: async n => window.__kho[n], write: async (n, b) => { window.__kho[n] = b; } };
  });
  await page.evaluate(() => SfidesSyncUI.open());
  await quet('#sfSync', 'tm-chua-chon');
  await page.click('#sfSync [data-pick]'); await quet('#sfSync', 'tm-da-chon', ['Sáng']);
  await page.click('#sfSync [data-now]'); await quet('#sfSync', 'tm-chua-thay-goi');
  /* một gói từ máy khác (thêm học viên) + một tệp hỏng */
  await page.evaluate(async () => {
    const db = SFIDES.db, base = await SfidesSync.build(db.state, {}, SFIDES.readFile);
    const k = JSON.parse(JSON.stringify(base)); k.dbId = 'may-khac'; k.createdAt = new Date().toISOString();
    const lop = db.table('giao_ly_lop')[0];
    k.rows = k.rows.filter(r => r.k === 'giao_ly_lop|' + lop.id).concat([(() => { const row = { id: 'moi-9', ho_ten: 'Học Viên Mới', lop_id: lop.id, status: 'active' }; return { k: 'giao_ly_hoc_vien|moi-9', h: SfidesSync.hash(row), t: new Date().toISOString(), p: [], row }; })()]);
    window.__kho['sfides-may-khac.sfides'] = await SfidesSync.pack(k);
    window.__kho['sfides-hong.sfides'] = new Uint8Array([1, 2, 3]);
    window.__ds = ['sfides-may-khac.sfides', 'sfides-hong.sfides'];
  });
  await page.click('#sfSync [data-now]'); await cho(); await cho();
  await quet('#sfSync', 'tm-xem-truoc');
  const nut = page.locator('#sfSync [data-rev] [data-cancel]');
  if (await nut.count()) { await nut.click(); await quet('#sfSync', 'tm-ket-qua', ['Sáng']); } else { loi++; console.log('LỖI không thấy bản xem trước gói'); }
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
