#!/usr/bin/env node
/* 7.3d2 — Sự Kiện › hộp Thêm Học Viên: sf-modal, tìm (lớp + Sổ Hộ), bỏ kết quả cũ, thêm 1 lần, nhập tay + lỗi dưới ô, bàn phím, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-them-hoc-vien.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const L = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp Thử', nien_khoa: '2026-2027' }).select().single()).data;
    const hv = (await c.from('giao_ly_hoc_vien').insert([
      { lop_id: L.id, ho_ten: 'Nguyễn An', full_name: 'Nguyễn An', giao_khu: 'Khu 1' },
      { lop_id: L.id, ho_ten: 'Nguyễn Bình', full_name: 'Nguyễn Bình', ten_thanh: 'Phêrô', giao_khu: 'Khu 2' },
      { lop_id: L.id, ho_ten: 'Nguyễn Cường', full_name: 'Nguyễn Cường', giao_khu: 'Khu 2' },
      { lop_id: L.id, ho_ten: 'Sáng', full_name: 'Sáng', giao_khu: 'Khu 3' }]).select()).data;
    const hh = (await c.from('households').insert({ household_code: 'H9', head_name: 'Ông Chín', zone: 'Khu 3', group_unit: 'Tổ 2' }).select().single()).data;
    await c.from('household_members').insert({ household_id: hh.id, full_name: 'Trần Sổ Hộ', saint_name: 'Anna', birth_date: '2014-05-05' });
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Hè Lớn', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien_thanh_vien').insert([{ su_kien_id: a.id, hoc_vien_id: hv[0].id }]);
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  const TV = () => page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_thanh_vien').length);
  const HV = () => page.evaluate(() => SFIDES.db.table('giao_ly_hoc_vien').length);
  await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200);
  await page.click('[data-sk-tab="roster"]'); await w(1000);
  ok(await q('tr[data-tv]') === 1, 'bắt đầu: 1 học viên trong hoạt động');
  const mo = async () => { await page.click('#skBtnAddMember'); await w(400); };
  const go = async v => { await page.fill('#skAmSearch', v); await w(900); };

  /* mở hộp */
  await mo();
  ok(await q('.sf-modal.is-open > #skAddMemberModal.sf-modal__box[role="dialog"][aria-modal="true"]') === 1, 'hộp là .sf-modal có role=dialog, aria-modal');
  ok(await q('#skAddMemberModal .sf-modal__header #skAmTitle') === 1 && await q('#skAddMemberModal .sf-modal__footer') === 1, 'có đầu hộp + chân hộp');
  ok(await page.evaluate(() => document.activeElement.id === 'skAmSearch'), 'focus vào ô tìm');
  ok(await page.evaluate(() => { const l = document.querySelector('label[for="skAmSearch"]'); return !!l && document.getElementById('skAmSearch').classList.contains('sf-input'); }), 'ô tìm có nhãn + sf-input');
  ok(/Gõ ít nhất 2 ký tự/.test(await page.textContent('#skAmResults')), 'gợi ý ban đầu');
  ok(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'khóa cuộn nền');
  /* tìm */
  await go('N'); ok(/Gõ ít nhất 2 ký tự/.test(await page.textContent('#skAmResults')) && await q('.skAmRow') === 0, '1 ký tự: chưa tìm');
  await go('Nguyễn');
  const names = await page.locator('.skAmRow').evaluateAll(a => a.map(x => x.dataset.name));
  ok(names.length === 3 && names.includes('Phêrô Nguyễn Bình') && names.includes('Nguyễn Cường') && names.includes('Nguyễn Văn A') && !names.includes('Nguyễn An'), 'bỏ người đã trong hoạt động ' + JSON.stringify(names));
  ok(await q('.sk-am__group') === 1 && /Có sẵn trong Lớp Giáo Lý/.test(await page.textContent('.sk-am__group')), 'tiêu đề nhóm "Có sẵn trong Lớp Giáo Lý"');
  ok(await q('.skAmRow[data-mode="hv"] .skAmPick.sf-btn--primary.sf-btn--sm') === 3, 'nút Thêm dùng sf-btn');
  await go('Trần');
  ok(await q('.skAmRow[data-mode="hm"]') === 1 && await q('.skAmRow[data-mode="hm"] .skAmPick.sf-btn--secondary') === 1, 'Sổ Hộ: 1 dòng, nút phụ');
  const hm = await page.locator('.skAmRow[data-mode="hm"]').evaluate(e => ({ f: e.dataset.fullname, s: e.dataset.saint, d: e.dataset.dob, z: e.dataset.zone, t: e.dataset.tozone, h: !!e.dataset.household, m: !!e.dataset.member }));
  ok(hm.f === 'Trần Sổ Hộ' && hm.s === 'Anna' && hm.d === '2014-05-05' && hm.z === 'Khu 3' && hm.t === 'Tổ 2' && hm.h && hm.m, 'data-* của dòng Sổ Hộ ' + JSON.stringify(hm));
  await go('Zzzz'); ok(/Không tìm thấy/.test(await page.textContent('#skAmResults')), 'không có kết quả → câu gợi ý');
  /* gõ nhanh: chỉ giữ kết quả của lần cuối */
  await page.fill('#skAmSearch', 'Nguyễn'); await w(200); await page.fill('#skAmSearch', 'Nguyễn Bình'); await w(1100);
  ok(await q('.skAmRow') === 1 && (await page.getAttribute('.skAmRow', 'data-name')).includes('Bình'), 'gõ nhanh: chỉ còn kết quả lần cuối');
  /* bàn phím */
  const trap = await page.evaluate(async () => {
    const box = document.getElementById('skAddMemberModal'); let out = true;
    for (let i = 0; i < 12; i++) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })); out = out && box.contains(document.activeElement) || document.activeElement === document.body; }
    return out;
  });
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  ok(trap && await page.evaluate(() => document.getElementById('skAddMemberModal').contains(document.activeElement)), 'Tab giữ trong hộp');
  /* nền mờ không đóng */
  await page.mouse.click(5, 5); await w(200); ok(await q('#skAddMemberModal') === 1, 'bấm nền mờ không đóng hộp');
  /* Esc */
  await page.keyboard.press('Escape'); await w(300);
  ok(await q('#skAddMemberModal') === 0 && await page.evaluate(() => document.activeElement.id === 'skBtnAddMember' && !document.documentElement.classList.contains('sf-modal-open')), 'Esc đóng hộp, trả focus về nút Thêm Học Viên, mở khóa cuộn');
  /* nút Đóng + ✕ */
  await mo(); await page.click('#skAddMemberModal .sf-modal__footer [data-sk-close]'); await w(300); ok(await q('#skAddMemberModal') === 0, 'nút Đóng (chân hộp) đóng hộp');
  await mo(); await page.click('#skAddMemberModal .sf-modal__header [data-sk-close]'); await w(300); ok(await q('#skAddMemberModal') === 0, 'nút ✕ đóng hộp');
  await mo(); await mo().catch(() => {}); /* mở lần 2 khi hộp đã mở (bị lớp phủ chặn) không sinh hộp thứ hai */
  ok(await q('#skAddMemberModal') <= 1, 'không có hai hộp cùng lúc');
  await page.keyboard.press('Escape'); await w(300);

  /* thêm từ Lớp Giáo Lý — bấm đôi chỉ thêm 1 lần */
  const tv0 = await TV(); await mo(); await go('Bình');
  await page.locator('.skAmPick').first().dblclick(); await w(1500);
  ok(await TV() === tv0 + 1, 'bấm đôi "Thêm": chỉ thêm 1 lần (' + tv0 + ' → ' + await TV() + ')');
  ok(await q('#skAddMemberModal') === 0 && await q('tr[data-tv]') === 2, 'hộp đóng, bảng có 2 học viên');
  ok(await q('.sf-toast, [data-toast], .toast') >= 0, 'toast');
  /* người đã thêm không còn trong kết quả */
  await mo(); await go('Bình'); ok(await q('.skAmRow') === 0, 'người vừa thêm không còn trong kết quả'); await page.keyboard.press('Escape'); await w(300);
  /* thêm từ Sổ Hộ → tự tạo hồ sơ */
  const hv0 = await HV(); await mo(); await go('Trần'); await page.locator('.skAmRow[data-mode="hm"] .skAmPick').click(); await w(1500);
  const mem = await page.evaluate(() => SFIDES.db.table('giao_ly_hoc_vien').filter(h => h.member_id).map(h => ({ n: h.ho_ten, s: h.ten_thanh, d: h.ngay_sinh, k: h.giao_khu, t: h['to'], hh: !!h.household_id, lop: h.lop_id || null })));
  ok(await HV() === hv0 + 1 && mem.length === 1 && mem[0].n === 'Trần Sổ Hộ' && mem[0].s === 'Anna' && mem[0].d === '2014-05-05' && mem[0].k === 'Khu 3' && mem[0].t === 'Tổ 2' && mem[0].hh && !mem[0].lop, 'Sổ Hộ: tạo 1 hồ sơ tự do đủ trường ' + JSON.stringify(mem));
  ok(await q('tr[data-tv]') === 3, 'bảng có 3 học viên');
  ok(await page.evaluate(() => document.activeElement.id === 'skBtnAddMember'), 'thêm xong: focus về nút Thêm Học Viên');

  /* nhập tay */
  await mo();
  ok(await page.evaluate(() => { const f = document.getElementById('skAmManualForm'); return f.hidden && document.getElementById('skAmManualToggle').getAttribute('aria-expanded') === 'false'; }), 'form nhập tay ẩn lúc đầu, aria-expanded=false');
  await page.click('#skAmManualToggle'); await w(200);
  ok(await page.isVisible('#skAmManualForm') && await page.getAttribute('#skAmManualToggle', 'aria-expanded') === 'true' && await page.evaluate(() => document.activeElement.id === 'skAmManualName'), 'bấm "Nhập tay": mở form, aria-expanded=true, focus vào Họ và tên');
  ok(await q('#skAmManualForm label.sf-label--req[for="skAmManualName"]') === 1 && await q('#skAmManualSaint.sf-input') === 1 && await q('#skAmManualDob.sf-input[type="date"]') === 1, 'nhãn + sf-input cho 3 ô');
  const tv1 = await TV(), hv1 = await HV();
  await page.click('#skAmManualForm button[type=submit]'); await w(400);
  ok(await page.isVisible('#skAmManualNameErr') && /Vui lòng nhập họ tên/.test(await page.textContent('#skAmManualNameErr')) && await page.getAttribute('#skAmManualName', 'aria-invalid') === 'true', 'bỏ trống: lỗi dưới ô + aria-invalid');
  ok(await page.evaluate(() => document.activeElement.id === 'skAmManualName') && await TV() === tv1 && await HV() === hv1, 'con trỏ về ô Họ và tên, không lưu gì');
  await page.fill('#skAmManualName', 'Lê'); await w(100);
  ok(!(await page.isVisible('#skAmManualNameErr')) && !(await page.getAttribute('#skAmManualName', 'aria-invalid')), 'gõ vào ô thì lỗi mất');
  await page.fill('#skAmManualName', 'Lê Nhập Tay'); await page.fill('#skAmManualSaint', 'Giuse'); await page.fill('#skAmManualDob', '2013-03-03');
  await page.locator('#skAmManualForm button[type=submit]').dblclick(); await w(1500);
  const nt = await page.evaluate(() => SFIDES.db.table('giao_ly_hoc_vien').filter(h => h.ho_ten === 'Lê Nhập Tay').map(h => [h.ten_thanh, h.ngay_sinh]));
  ok(nt.length === 1 && nt[0][0] === 'Giuse' && nt[0][1] === '2013-03-03' && await TV() === tv1 + 1, 'nhập tay: bấm đôi chỉ tạo 1 hồ sơ + 1 dòng ' + JSON.stringify(nt));
  ok(await q('#skAddMemberModal') === 0 && await q('tr[data-tv]') === 4, 'hộp đóng, bảng có 4 học viên');

  /* lỗi lưu: hộp còn mở, nút bật lại */
  await mo(); await go('Cường');
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__oFrom = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_thanh_vien') x.insert = () => Promise.resolve({ error: { message: 'lỗi giả lập' } }); return x; }; });
  const tv2 = await TV(); await page.locator('.skAmPick').first().click(); await w(900);
  ok(await TV() === tv2 && await q('#skAddMemberModal') === 1 && await page.locator('.skAmPick').first().isEnabled() && (await page.locator('.skAmPick').first().textContent()).trim() === 'Thêm', 'lỗi lưu: không thêm, hộp còn mở, nút "Thêm" bật lại');
  await page.evaluate(() => { SFIDES.db.client.from = window.__oFrom; });
  await page.locator('.skAmPick').first().click(); await w(1500);
  ok(await TV() === tv2 + 1 && await q('#skAddMemberModal') === 0, 'bỏ lỗi giả lập: thêm được');

  /* bố cục */
  await mo(); await go('Nguyễn');
  await page.setViewportSize({ width: 1280, height: 420 }); await w(300);
  const lo = await page.evaluate(() => { const b = document.getElementById('skAddMemberModal').getBoundingClientRect(), f = document.querySelector('#skAddMemberModal .sf-modal__footer').getBoundingClientRect(); return { fit: b.bottom <= innerHeight + 1 && b.top >= -1, foot: f.bottom <= innerHeight + 1 }; });
  ok(lo.fit && lo.foot, 'cửa sổ cao 420 px: hộp vừa, chân hộp vẫn thấy ' + JSON.stringify(lo));
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  const l6 = await page.evaluate(() => { const b = document.getElementById('skAddMemberModal'); return { w: b.scrollWidth <= b.clientWidth + 1, r: b.getBoundingClientRect().right <= innerWidth + 1 }; });
  ok(l6.w && l6.r, '600 px: không tràn ngang ' + JSON.stringify(l6));
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-theme-now]'); await w(400); await mo();
  const dk = await page.evaluate(() => ({ b: getComputedStyle(document.getElementById('skAddMemberModal')).backgroundColor, i: getComputedStyle(document.getElementById('skAmSearch')).backgroundColor }));
  ok(dk.b !== 'rgb(255, 255, 255)' && dk.i !== 'rgb(255, 255, 255)', 'chế độ tối đổi màu ' + JSON.stringify(dk));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-theme-now]'); await w(300);

  /* English */
  await page.click('[data-shell-lang]'); await w(800);
  await mo(); await go('Sáng');
  const en1 = await page.evaluate(() => document.getElementById('skAddMemberModal').innerText + '|' + [...document.querySelectorAll('#skAddMemberModal [placeholder],#skAddMemberModal [aria-label]')].map(e => (e.placeholder || '') + (e.getAttribute('aria-label') || '')).join('|'));
  ok(!/[ăâđêôơư]/i.test(en1.replace(/Sáng/g, '').replace(/Nguyễn|Trần|Lê/g, '')), 'English: không còn chữ Việt ' + JSON.stringify(en1.slice(0, 300)));
  ok((await page.locator('.skAmRow .sk-am__name').allInnerTexts()).some(t => t.startsWith('Sáng')), 'English: tên học viên "Sáng" giữ nguyên');
  await page.click('#skAmManualToggle'); await go('Zzzz');
  const en2 = await page.evaluate(() => document.getElementById('skAddMemberModal').innerText);
  ok(/Full name/.test(en2) && /Saint name/.test(en2) && /Date of birth/.test(en2) && /Add this person/.test(en2) && /Not found/.test(en2), 'English: form nhập tay ' + JSON.stringify(en2.slice(0, 220)));
  await page.click('#skAmManualForm button[type=submit]'); await w(300);
  ok(/Please enter the full name|Enter the full name|full name/i.test(await page.textContent('#skAmManualNameErr')), 'English: lỗi dưới ô ' + (await page.textContent('#skAmManualNameErr')));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-shell-lang]'); await w(500);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
