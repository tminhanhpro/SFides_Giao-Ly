#!/usr/bin/env node
/* 4.4.3 — quét chữ Việt còn sót ở Sự Kiện › Phân Công, Kết Quả & Thu Chi, Thư Viện Ảnh, Khảo Sát khi chọn English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-sukien3.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = () => page.waitForTimeout(600);
  /* Dữ liệu cố tình đặt trùng chữ trong từ điển (Sáng, Chiều, Trưa, Tối, Cao) để chắc chắn dữ liệu người dùng KHÔNG bị dịch */
  await page.evaluate(async () => {
    const c = SFIDES.db.client, iso = new Date().toISOString(), qua = new Date(Date.now() - 3 * 864e5).toISOString();
    const ev = (await c.from('giao_ly_su_kien').insert({ ten: 'Cắm Trại', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: iso, phi_tham_gia: 100000 }).select().single()).data;
    await c.from('giao_ly_su_kien').insert({ ten: 'Hoạt Động Trống', loai: 'khac', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: iso });
    const p1 = SFIDES.db.uuid(); SFIDES.db.table('profiles').push({ id: p1, username: 'ht9', full_name: 'Sáng Huynh Trưởng', role: 'huynh_truong', roles: ['huynh_truong'], is_active: true, status: 'active' });
    const mk = async (ten, tt, pri, han, cha) => (await c.from('giao_ly_su_kien_task').insert({ su_kien_id: ev.id, ten, trang_thai: tt, do_uu_tien: pri, han_chot: han, task_cha_id: cha || null }).select().single()).data;
    const t1 = await mk('Sáng', 'chua_nhan', 'khan', qua), t2 = await mk('Chiều', 'dang_lam', 'cao', iso), t3 = await mk('Trưa', 'cho_duyet', 'thap', null), t4 = await mk('Tối', 'hoan_thanh', 'trung_binh', null);
    await mk('Việc nhỏ', 'chua_nhan', 'thap', null, t1.id);
    await c.from('giao_ly_su_kien_task_nguoi_nhan').insert({ task_id: t1.id, profile_id: p1, la_truong_nhom: true });
    await c.from('giao_ly_su_kien_thu_chi').insert([{ su_kien_id: ev.id, loai: 'thu', noi_dung: 'Chiều', so_tien: 500000 }, { su_kien_id: ev.id, loai: 'chi', noi_dung: 'Trưa', so_tien: 120000 }]);
    await c.from('giao_ly_su_kien_thu_vien').insert([{ su_kien_id: ev.id, url: 'x/a.jpg', loai: 'anh' }, { su_kien_id: ev.id, url: 'x/b.mp4', loai: 'video' }]);
    const ks = (await c.from('giao_ly_su_kien_khao_sat').insert({ su_kien_id: ev.id, loai_su_kien: 'cam_trai', ten: 'Tối', active: true }).select().single()).data;
    const qs = (await c.from('giao_ly_su_kien_khao_sat_cau_hoi').insert([
      { khao_sat_id: ks.id, noi_dung: 'Sáng', loai: 'sao', thu_tu: 0 }, { khao_sat_id: ks.id, noi_dung: 'Chiều', loai: 'trac_nghiem_don', lua_chon: ['Cao', 'Thấp'], thu_tu: 1 },
      { khao_sat_id: ks.id, noi_dung: 'Trưa', loai: 'trac_nghiem_da', lua_chon: ['Cao', 'Khẩn'], thu_tu: 2 }, { khao_sat_id: ks.id, noi_dung: 'Tối', loai: 'mo', thu_tu: 3 }]).select()).data;
    const q = k => qs.find(x => x.noi_dung === k).id;
    await c.from('giao_ly_su_kien_khao_sat_tra_loi').insert([{ cau_hoi_id: q('Sáng'), su_kien_id: ev.id, an_danh: true, gia_tri: '5' }, { cau_hoi_id: q('Chiều'), su_kien_id: ev.id, an_danh: true, gia_tri: 'Cao' }, { cau_hoi_id: q('Trưa'), su_kien_id: ev.id, an_danh: true, gia_tri: ['Cao', 'Khẩn'] }, { cau_hoi_id: q('Tối'), su_kien_id: ev.id, an_danh: true, gia_tri: 'Khẩn' }]);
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
      /* số tiền có đơn vị "đ" là dữ liệu, không phải chữ còn sót */
      const BO = /^-?[\d.,\s]+đ$/;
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
  const dong = sel => page.click(sel + ' [data-sk-close]').catch(() => {});
  await page.locator('.sk-card', { hasText: 'Cắm Trại' }).first().click(); await cho();
  /* Phân công */
  await page.click('[data-sk-tab="kanban"]'); await cho();
  await quet('#skDetailPane', 'sk3-phan-cong', ['Sáng', 'Chiều', 'Trưa', 'Tối', 'Sáng Huynh Trưởng']);
  await page.click('#skTaskAdd'); await cho(); await quet('#skTaskModal', 'sk3-giao-viec'); await dong('#skTaskModal');
  await page.locator('.sk-task-card', { hasText: 'Sáng' }).first().click(); await cho(); await quet('#skTaskModal', 'sk3-chi-tiet-viec', ['Việc nhỏ', 'Sáng Huynh Trưởng']); await dong('#skTaskModal');
  /* Kết quả & thu chi (+ thư viện ảnh + khảo sát) */
  await page.click('[data-sk-tab="budget"]'); await cho(); await cho();
  await quet('#skDetailPane', 'sk3-thu-chi', ['Chiều', 'Trưa', 'Tối', 'Sáng']);
  await page.click('#skTcAdd'); await cho(); await quet('#skTcModal', 'sk3-ghi-khoan'); await dong('#skTcModal');
  await page.click('#skSurveyEdit'); await cho(); await quet('#skSurveyBuildModal', 'sk3-sua-khao-sat', ['Sáng']); await dong('#skSurveyBuildModal');
  await page.click('#skSurveyResults'); await cho(); await quet('#skSurveyResultModal', 'sk3-ket-qua-khao-sat', ['Sáng', 'Cao', 'Khẩn']); await dong('#skSurveyResultModal');
  /* Hoạt động chưa có dữ liệu: sổ trống, chưa có ảnh, chưa có khảo sát */
  await page.click('[data-sk-back], #skBackList, [data-sk-close-detail]').catch(() => {});
  await page.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find(x => /Back to events|Quay lại danh sách sự kiện/.test(x.textContent)); if (b) b.click(); }); await cho();
  await page.locator('.sk-card', { hasText: 'Hoạt Động Trống' }).first().click(); await cho();
  await page.click('[data-sk-tab="kanban"]'); await cho(); await quet('#skDetailPane', 'sk3-phan-cong-trong');
  await page.click('[data-sk-tab="budget"]'); await cho(); await cho(); await quet('#skDetailPane', 'sk3-thu-chi-trong');
  await page.click('#skSurveyCreate'); await cho(); await quet('#skSurveyBuildModal', 'sk3-tao-khao-sat'); await dong('#skSurveyBuildModal');
  /* phụ huynh: không xem được sổ thu chi, nhưng thấy khảo sát để trả lời */
  await page.evaluate(() => { window.__cuGoc = window.currentUser; window.currentUser = Object.assign({}, window.currentUser, { household_id: 'h-thu', roles: ['parent'], role: 'parent' }); });
  await page.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find(x => /Back to events/.test(x.textContent)); if (b) b.click(); }); await cho();
  await page.locator('.sk-card', { hasText: 'Cắm Trại' }).first().click(); await cho();
  await page.click('[data-sk-tab="budget"]'); await cho(); await cho(); await quet('#skDetailPane', 'sk3-phu-huynh', ['Sáng', 'Chiều', 'Trưa']);
  await page.evaluate(() => { window.currentUser = window.__cuGoc; });
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
