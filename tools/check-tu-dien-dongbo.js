#!/usr/bin/env node
/* 4.5.4 — quét chữ Việt còn sót ở Đồng bộ (hộp xuất/nhập, xem trước gói, xung đột) khi chọn English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-dongbo.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(500);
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
  /* Máy A (đang mở) và máy B (gói giả lập) sửa cùng một học viên mang tên trùng chữ trong từ điển ("Sáng") để thử xung đột + dữ liệu không bị dịch */
  const goi = await page.evaluate(async () => {
    const db = SFIDES.db, c = db.client;
    const lop = db.table('giao_ly_lop')[0];
    const hv = (await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'Sáng', lop_id: lop.id, ghi_chu: 'Cao' }).select().single()).data;
    db.flush();
    const pkgA = await SfidesSync.build(db.state, {}, SFIDES.readFile);
    return { id: hv.id };
  });
  await page.evaluate(() => SfidesSyncUI.open());
  await quet('#sfSync', 'db-hop-xuat');
  await page.click('#sfSync [data-part]'); await cho();
  await quet('#sfSync', 'db-hop-xuat-sau-xuat');
  /* xem trước gói: dựng bản xem trước từ gói giả lập có thêm / sửa / xóa / xung đột */
  await page.evaluate(async (id) => {
    const db = SFIDES.db, host = document.querySelector('#sfSync [data-more]');
    const base = await SfidesSync.build(db.state, {}, SFIDES.readFile);
    const k = JSON.parse(JSON.stringify(base)); k.dbId = 'may-khac'; k.createdAt = new Date().toISOString();
    const lop = db.table('giao_ly_lop')[0];
    const sua = k.rows.find(r => r.k === 'giao_ly_hoc_vien|' + id);            /* cả hai máy cùng sửa → xung đột */
    sua.row = Object.assign({}, sua.row, { ho_ten: 'Tối' }); sua.h = 'h-khac'; sua.t = new Date(Date.now() + 5000).toISOString();
    const moi = { id: 'moi-1', ho_ten: 'Cao', lop_id: lop.id };                  /* dòng mới */
    k.rows.push({ k: 'giao_ly_hoc_vien|moi-1', h: 'h-moi', t: new Date().toISOString(), p: [], row: moi });
    const xoa = k.rows.find(r => r.k.startsWith('giao_ly_hoc_vien|') && r.k !== 'giao_ly_hoc_vien|' + id && r.row);   /* xóa ở máy gửi */
    if (xoa) { xoa.row = null; xoa.h = null; xoa.t = new Date(Date.now() + 9000).toISOString(); }
    const P = SfidesSync.plan(db.state, k, { checkUnique: () => null });
    window.__tong = [P.add.length, P.update.length, P.del.length, P.conflicts.length].join('/');
    SfidesSyncUI.review(host, P, { title: 'Từ tệp sfides-abc.sfides', skipLabel: 'Bỏ qua gói này' });
  }, goi.id);
  console.log('gói giả lập (thêm/cập nhật/xóa/xung đột): ' + await page.evaluate(() => window.__tong));
  if (await page.locator('#sfSync [data-go]').count()) await quet('#sfSync', 'db-xem-truoc', ['Nguyễn Văn A']);
  else console.log('(không dựng được xem trước từ gói giả lập — kiểm tay)');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
