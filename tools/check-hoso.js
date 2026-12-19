#!/usr/bin/env node
/* 6.1 — hộp thoại Hồ sơ học viên: là .sf-modal cỡ lớn, chia 3 nhóm, ô họ tên có dấu *, báo lỗi NGAY DƯỚI từng ô (không chỉ một dòng chung),
 * lỗi mất khi gõ lại, nút Lưu/Hủy ở chân cố định kể cả khi cuộn (cửa sổ thấp), Esc/✕/Hủy đóng, focus vào ô họ tên và trả về nút đã mở,
 * Tab không thoát khỏi hộp, cảnh báo trùng, điền nhanh từ Sổ Hộ, lưu thật, English, tối, 900px. Cần playwright:
 *   NODE_PATH=<nơi-có-playwright> node tools/check-hoso.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, lop = SFIDES.db.table('giao_ly_lop')[0];
    const ho = (await c.from('households').insert({ household_code: 'H01', head_name: 'Lê Ba', zone: 'Khu 1', group_unit: 'Tổ 2', address: 'Ấp 2' }).select().single()).data;
    await c.from('household_members').insert([
      { household_id: ho.id, full_name: 'Lê Ba', relationship: 'Chủ hộ', gender: 'Nam', phone: '0901234567', status: 'active' },
      { household_id: ho.id, full_name: 'Lê Má', relationship: 'Vợ/Chồng', gender: 'Nữ', status: 'active' },
      { household_id: ho.id, full_name: 'Lê Con', relationship: 'Con', gender: 'Nam', dob: '2015-03-05', status: 'active' }]);
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await w(1200); await page.click('[data-gl-subtab="student"]'); await w(500);
  const F = 'form[aria-labelledby=hsTitle]', hs = () => page.locator(F), errTxt = k => page.locator(F + ' [data-err-for="' + k + '"]').textContent();
  const mo = async () => { await page.locator('button[data-hoso=""]').click(); await w(500); };

  /* mở hồ sơ mới */
  await mo();
  ok(await hs().isVisible() && await page.locator('.sf-modal.is-open > form.sf-modal__box.sf-modal--lg').count() === 1, 'hộp thoại .sf-modal cỡ lớn (800) đã mở');
  ok(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'nền khóa cuộn (html.sf-modal-open)');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.name === 'full_name'), 'focus vào ô Họ và tên khi mở');
  const nhom = await page.locator(F + ' .sf-form-section__title').allTextContents();
  ok(nhom.length === 4 && nhom[0].includes('Sổ Hộ') && nhom.slice(1).join('|') === 'Học viên|Gia đình / phụ huynh|Bí tích & ghi chú', 'chia nhóm: Điền nhanh từ Sổ Hộ + 3 nhóm ' + JSON.stringify(nhom));
  const so = await page.evaluate(() => { const l = document.querySelector('label[for=hs-full_name]'); return { req: getComputedStyle(l, '::after').content, n: document.querySelectorAll('form[aria-labelledby=hsTitle] .sf-field').length, wide: document.querySelectorAll('form[aria-labelledby=hsTitle] .sf-field--wide').length }; });
  ok(/\*/.test(so.req) && so.n === 18 && so.wide === 2, 'Họ và tên có dấu * (CSS), đủ 18 ô, 2 ô rộng cả hàng (Địa chỉ, Ghi chú) ' + JSON.stringify(so));
  const cot = await page.evaluate(() => { const g = document.querySelector('form[aria-labelledby=hsTitle] .sf-form-section:nth-of-type(2) .sf-form-grid'); return getComputedStyle(g).gridTemplateColumns.split(' ').length; });
  ok(cot === 2, 'lưới 2 cột ở cửa sổ rộng');

  /* lỗi dưới từng ô */
  await page.click(F + ' [type=submit]'); await w(200);
  ok((await errTxt('full_name')).includes('Vui lòng nhập họ và tên.') && await page.getAttribute(F + ' [name=full_name]', 'aria-invalid') === 'true', 'để trống → lỗi hiện NGAY DƯỚI ô Họ và tên + viền đỏ (aria-invalid)');
  ok(await page.evaluate(() => document.activeElement.name === 'full_name') && (await page.locator(F + ' [data-err]').textContent()) === '', 'con trỏ nhảy tới ô lỗi; dòng lỗi chung ở chân trống');
  await page.fill(F + ' [name=full_name]', 'Phạm Thử'); await w(100);
  ok((await errTxt('full_name')) === '' && !(await page.getAttribute(F + ' [name=full_name]', 'aria-invalid')), 'gõ lại → lỗi ô đó mất');
  await page.fill(F + ' [name=sdt_me]', 'abc'); await page.fill(F + ' [name=sdt_cha]', '0901234567'); await page.click(F + ' [type=submit]'); await w(200);
  ok((await errTxt('sdt_me')).includes('Số điện thoại không hợp lệ') && (await errTxt('sdt_cha')) === '' && await page.evaluate(() => document.activeElement.name === 'sdt_me'), 'điện thoại sai → báo đúng ô điện thoại mẹ (không phải cha), tự cuộn/focus tới ô đó');
  await page.fill(F + ' [name=sdt_me]', ''); await page.fill(F + ' [name=dob]', '2999-01-01'); await page.click(F + ' [type=submit]'); await w(200);
  ok((await errTxt('dob')).includes('Ngày không hợp lệ'), 'ngày sinh tương lai → lỗi dưới ô Ngày sinh');
  await page.fill(F + ' [name=dob]', '2015-05-05'); await page.fill(F + ' [name=ngay_rua_toi]', '2014-01-01'); await page.click(F + ' [type=submit]'); await w(200);
  ok((await errTxt('ngay_rua_toi')).includes('Ngày rửa tội không thể trước ngày sinh') && (await errTxt('dob')) === '', 'rửa tội trước ngày sinh → lỗi dưới ô Ngày rửa tội');
  ok(await hs().isVisible() && (await page.evaluate(() => SFIDES.db.table('giao_ly_hoc_vien').length)) === 2, 'còn lỗi thì không lưu, hộp vẫn mở');

  /* chân cố định khi cuộn (cửa sổ thấp) */
  await page.setViewportSize({ width: 1280, height: 520 }); await w(300);
  const cd = await page.evaluate(() => {
    const b = document.querySelector('form[aria-labelledby=hsTitle] .sf-modal__body'), f = document.querySelector('form[aria-labelledby=hsTitle] .sf-modal__footer'), h = document.querySelector('form[aria-labelledby=hsTitle] .sf-modal__header');
    b.scrollTop = b.scrollHeight; const fr = f.getBoundingClientRect(), hr = h.getBoundingClientRect();
    return { cuon: b.scrollHeight > b.clientHeight, fb: Math.round(fr.bottom), vh: innerHeight, hTop: Math.round(hr.top), nut: document.querySelector('form[aria-labelledby=hsTitle] [type=submit]').getBoundingClientRect().bottom <= innerHeight };
  });
  ok(cd.cuon && cd.nut && cd.fb <= cd.vh && cd.hTop >= 0, 'cửa sổ cao 520: thân tự cuộn, tiêu đề và nút Lưu vẫn nhìn thấy ở đầu/đáy ' + JSON.stringify(cd));
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);

  /* giữ Tab trong hộp; Esc đóng; focus trả về nút đã mở */
  await page.focus(F + ' [type=submit]'); await page.keyboard.press('Tab'); await w(100);
  ok(await page.evaluate(() => document.querySelector('form[aria-labelledby=hsTitle]').contains(document.activeElement)), 'Tab ở nút cuối → quay về đầu hộp, không thoát ra nền');
  await page.keyboard.press('Escape'); await w(300);
  ok(!(await hs().count()) && await page.evaluate(() => !document.documentElement.classList.contains('sf-modal-open')), 'Esc đóng hộp và mở lại cuộn nền');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-hoso') === ''), 'focus trả về nút \"+ Hồ sơ đầy đủ\"');
  await mo(); await page.click(F + ' [data-x]:has-text("Hủy")'); await w(250); ok(!(await hs().count()), 'nút Hủy đóng hộp');
  await mo(); await page.click(F + ' button[aria-label="Đóng"]'); await w(250); ok(!(await hs().count()), 'nút ✕ đóng hộp');
  ok((await page.evaluate(() => SFIDES.db.table('giao_ly_hoc_vien').length)) === 2, 'đóng không lưu gì');

  /* điền nhanh từ Sổ Hộ + lưu thật */
  await mo();
  await page.locator(F + ' select').nth(0).selectOption({ index: 1 }); await w(400);
  await page.locator(F + ' select').nth(1).selectOption({ label: 'Lê Con' }); await w(200);
  const dien = await page.evaluate(() => { const f = document.querySelector('form[aria-labelledby=hsTitle]'); return ['full_name', 'dob', 'ten_cha', 'sdt_cha', 'ten_me', 'zone', 'dia_chi'].map(k => f.elements[k].value).join('|'); });
  ok(dien === 'Lê Con|2015-03-05|Lê Ba|0901234567|Lê Má|Khu 1|Ấp 2', 'chọn hộ + thành viên → tự điền hồ sơ ' + dien);
  await page.fill(F + ' [name=ghi_chu]', 'Ghi chú thử'); await page.selectOption(F + ' [name=gioi_tinh]', 'Nam');
  await page.click(F + ' [type=submit]'); await w(600);
  const hv = await page.evaluate(() => SFIDES.db.table('giao_ly_hoc_vien').find(x => x.full_name === 'Lê Con'));
  ok(!(await hs().count()) && hv && hv.ten_cha === 'Lê Ba' && hv.ghi_chu === 'Ghi chú thử' && hv.gioi_tinh === 'Nam' && hv.household_id, 'Lưu: hộp đóng, hồ sơ vào dữ liệu đủ cha/mẹ/ghi chú/giới tính/liên kết sổ hộ');

  /* cảnh báo trùng: lần 1 báo dưới ô Họ tên, lần 2 mới lưu */
  await mo(); await page.fill(F + ' [name=full_name]', 'lê  con'); await page.fill(F + ' [name=dob]', '2015-03-05'); await page.click(F + ' [type=submit]'); await w(500);
  ok((await errTxt('full_name')).includes('Lớp đã có học viên cùng họ tên và ngày sinh') && await hs().isVisible(), 'trùng họ tên + ngày sinh → cảnh báo dưới ô Họ và tên, chưa lưu');
  await page.click(F + ' [type=submit]'); await w(600);
  ok(!(await hs().count()) && (await page.evaluate(() => SFIDES.db.table('giao_ly_hoc_vien').filter(x => x.full_name === 'lê con').length)) === 1, 'bấm Lưu lần nữa → lưu');

  /* sửa ở dòng */
  await page.locator('#glStudentBody tbody tr', { hasText: 'Nguyễn Văn A' }).locator('[data-hoso]').click(); await w(500);
  const ten = await page.inputValue(F + ' [name=full_name]');
  ok(ten === 'Nguyễn Văn A', 'mở từ dòng → nạp đúng học viên (' + ten + ') và không hiện nhóm điền nhanh Sổ Hộ khi sửa');
  ok((await page.locator(F + ' .sf-form-section__title').count()) === 3, 'sửa: chỉ 3 nhóm (không có Điền nhanh từ Sổ Hộ)');
  await page.fill(F + ' [name=noi_sinh]', 'Bà Rịa'); await page.click(F + ' [type=submit]'); await w(500);
  ok(await page.evaluate(n => SFIDES.db.table('giao_ly_hoc_vien').some(x => x.noi_sinh === 'Bà Rịa'), ten), 'sửa → lưu nơi sinh');

  /* English + tối + 900px */
  await page.click('[data-shell-lang]'); await w(700);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  await mo();
  const en = await page.evaluate(() => { const f = document.querySelector('form[aria-labelledby=hsTitle]'); return { t: f.querySelector('.sf-modal__title').textContent, g: [...f.querySelectorAll('.sf-form-section__title')].map(e => e.textContent), l: f.querySelector('label[for=hs-full_name]').textContent, b: [...f.querySelectorAll('footer button')].map(e => e.textContent), x: f.querySelector('button[aria-label]').getAttribute('aria-label') }; });
  ok(!/[À-ỹ]/.test([en.t, ...en.g, en.l, ...en.b, en.x].join(' ')), 'English: không còn chữ Việt ở tiêu đề, nhóm, nhãn, nút ' + JSON.stringify(en));
  await page.fill(F + ' [name=full_name]', ''); await page.click(F + ' [type=submit]'); await w(250);
  ok(/Please enter the full name\./.test(await errTxt('full_name')), 'English: lỗi dưới ô \"Please enter the full name.\" ' + (await errTxt('full_name')));
  await page.evaluate(() => document.querySelector('[data-theme-now]').click()); await w(400);
  const toi = await page.evaluate(() => { const f = document.querySelector('form[aria-labelledby=hsTitle]'), s = getComputedStyle(f), i = getComputedStyle(f.elements.full_name); return { bg: s.backgroundColor, tx: i.color, ib: i.backgroundColor }; });
  const lum = s => { const m = s.match(/\d+/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
  ok(lum(toi.bg) < 0.35 && lum(toi.ib) < 0.35 && lum(toi.tx) > 0.6, 'chế độ tối: nền hộp và ô nhập tối, chữ sáng ' + JSON.stringify(toi));
  await page.setViewportSize({ width: 900, height: 700 }); await w(300);
  const r900 = await page.evaluate(() => { const b = document.querySelector('form[aria-labelledby=hsTitle] .sf-modal__body'); return { sw: b.scrollWidth, cw: b.clientWidth }; });
  ok(r900.sw <= r900.cw + 1, '900px: hộp không tràn ngang (' + r900.sw + '/' + r900.cw + ')');
  await page.setViewportSize({ width: 600, height: 700 }); await w(300);
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('form[aria-labelledby=hsTitle] .sf-form-grid')).gridTemplateColumns.split(' ').length) === 1, '600px: lưới còn 1 cột');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
