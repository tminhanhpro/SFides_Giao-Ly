#!/usr/bin/env node
/* 6.6b1 — form Loại Chứng Nhận: .sf-modal (SfidesModal) cỡ vừa, 3 nhóm, lỗi dưới từng ô bắt buộc, chân Hủy/Lưu luôn thấy, Lưu chỉ chạy 1 lần dù bấm đôi,
 * lưu thật vào certificate_types (thêm + sửa), lỗi lưu hiện ở chân hộp, Esc/✕/Hủy + trả focus, bấm nền mờ không đóng, English, tối, 600 px.
 * Màn Cấu Hình chưa có trong khung app mới nên bài kiểm tự dựng chỗ chứa <section data-view="config"> để thẻ quản trị tự chèn (như bản gốc). Cần playwright:
 *   NODE_PATH=<nơi-có-playwright> node tools/check-hop-thoai-chungnhan-loai.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong(); const w = ms => page.waitForTimeout(ms);
  const M = '#gxCertTypeFormModal', ROWS = () => page.evaluate(() => SFIDES.db.table('certificate_types').map(x => ({ code: x.code, name: x.display_name, title: x.print_title, en: x.subtitle_en, comp: x.completion_text, sp: x.show_sponsor, sec: x.show_second_person, act: x.active, sort: x.sort_order, def: x.is_default })));
  await page.evaluate(() => { const s = document.createElement('section'); s.setAttribute('data-view', 'config'); s.style.cssText = 'display:block;position:relative;z-index:1'; s.innerHTML = '<div class="mx-auto"></div>'; document.body.appendChild(s); });
  await page.waitForSelector('#gxCertAddTypeBtn', { timeout: 6000 }); await w(800);
  const n0 = (await ROWS()).length;
  ok(n0 >= 3 && await page.locator('[data-cert-edit]').count() === n0, 'thẻ quản trị tự chèn và liệt kê ' + n0 + ' loại có sẵn');

  /* ---- mở form Thêm ---- */
  const add = page.locator('#gxCertAddTypeBtn'); await add.focus(); await add.click(); await w(400);
  ok(await page.locator('.sf-modal.is-open > ' + M + '.sf-modal__box.sf-modal--md').count() === 1, 'form là .sf-modal cỡ vừa');
  ok(await page.locator(M).getAttribute('role') === 'dialog' && await page.locator(M).getAttribute('aria-modal') === 'true' && /Thêm Loại Chứng Nhận/.test(await page.locator('#gxCertFormTitle').textContent()), 'role=dialog, aria-modal, tiêu đề "Thêm"');
  ok(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'nền khóa cuộn');
  ok(await page.locator(M + ' .sf-modal__header #gxCertFormCloseBtn[data-x]').count() === 1 && await page.locator(M + ' .sf-modal__footer #ctfCancelBtn.sf-btn--secondary').count() === 1 && await page.locator(M + ' .sf-modal__footer #ctfSaveBtn.sf-btn--primary[type=submit]').count() === 1, 'đầu hộp ✕; chân hộp: Hủy + Lưu (chính)');
  ok(await page.locator('form#gxCertTypeForm.sf-modal__body').count() === 1 && await page.getAttribute('#ctfSaveBtn', 'form') === 'gxCertTypeForm', 'thân hộp là form; nút Lưu ở chân gắn bằng form=');
  ok(await page.locator(M + ' .sf-form-section').count() === 3, '3 nhóm (Nội dung trên giấy · Tùy chọn in · Hiển thị)');
  ok(await page.locator(M + ' .sf-label--req').count() === 3 && await page.locator(M + ' input[required], ' + M + ' textarea[required]').count() === 0, '3 nhãn có dấu *, form không dùng bong bóng của trình duyệt');
  ok(await page.evaluate(() => [...document.querySelectorAll('#gxCertTypeFormModal .sf-label')].every(l => l.htmlFor && document.getElementById(l.htmlFor))), 'nhãn gắn đúng ô (for → id)');
  ok(await page.locator('#ctfSponsor').isChecked() && !await page.locator('#ctfSecond').isChecked() && await page.locator('#ctfActive').isChecked() && await page.inputValue('#ctfSort') === String(n0 + 1) && await page.inputValue('#ctfName') === '', 'mặc định: tick Cha mẹ đỡ đầu + Đang bật; thứ tự = số loại + 1');
  ok(await page.locator(M + ' [class*="parish"], ' + M + ' [class*="bg-black"], ' + M + ' [class*="text-["], ' + M + ' [class*="max-w"]').count() === 0, 'không còn class Tailwind cũ');
  ok(await page.evaluate(() => document.activeElement.id === 'ctfName'), 'focus vào ô Tên hiển thị');

  /* ---- nền mờ / Tab ---- */
  await page.mouse.click(5, 5); await w(300);
  ok(await page.locator(M).count() === 1, 'bấm nền mờ KHÔNG đóng hộp');
  for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement.closest('#gxCertTypeFormModal') !== null), 'Tab xoay vòng trong hộp');

  /* ---- lỗi bắt buộc dưới từng ô ---- */
  await page.fill('#ctfName', '   '); await page.click('#ctfSaveBtn'); await w(300);
  const vis = id => page.locator(id).isVisible();
  ok(await vis('#ctfErr_name') && await vis('#ctfErr_title') && await vis('#ctfErr_completion'), 'bỏ trống: 3 lỗi hiện ngay dưới 3 ô');
  ok(await page.getAttribute('#ctfName', 'aria-invalid') === 'true' && await page.getAttribute('#ctfTitle', 'aria-invalid') === 'true' && await page.getAttribute('#ctfCompletion', 'aria-invalid') === 'true', 'cả 3 ô aria-invalid (viền đỏ)');
  ok(await page.evaluate(() => document.activeElement.id === 'ctfName') && /Cần nhập tên hiển thị/.test(await page.textContent('#ctfErr_name')), 'con trỏ nhảy tới ô sai đầu tiên; câu lỗi đúng');
  ok((await ROWS()).length === n0, 'chưa lưu gì khi thiếu ô');
  await page.fill('#ctfName', 'Giấy Thử Nghiệm'); await w(100);
  ok(!await vis('#ctfErr_name') && await page.getAttribute('#ctfName', 'aria-invalid') === null && await vis('#ctfErr_title'), 'gõ vào ô nào thì lỗi ô đó mất, ô khác vẫn còn');
  await page.keyboard.press('Escape'); await w(400);
  ok(await page.locator(M).count() === 0 && await page.evaluate(() => !document.documentElement.classList.contains('sf-modal-open')) && await page.evaluate(() => document.activeElement.id === 'gxCertAddTypeBtn'), 'Esc đóng, mở khóa cuộn, trả focus về nút Thêm');
  await add.click(); await w(300);
  ok(await page.inputValue('#ctfName') === '' && !await vis('#ctfErr_name'), 'mở lại: ô trống, không còn lỗi cũ (hộp dựng mới)');
  await page.click('#ctfCancelBtn'); await w(300);
  ok(await page.locator(M).count() === 0, 'nút Hủy đóng hộp');
  await add.click(); await w(300); await page.click('#gxCertFormCloseBtn'); await w(300);
  ok(await page.locator(M).count() === 0, 'nút ✕ đóng hộp');
  await page.evaluate(() => { const b = document.querySelector('#gxCertAddTypeBtn'); b.click(); b.click(); }); await w(400);
  ok(await page.locator(M).count() === 1 && await page.locator('.sf-modal.is-open').count() === 1, 'mở hai lần liên tiếp: chỉ 1 hộp');

  /* ---- lưu thêm mới: bấm đôi chỉ 1 lần ---- */
  await page.fill('#ctfName', 'Giấy Thử Nghiệm'); await page.fill('#ctfTitle', 'GIẤY CHỨNG NHẬN THỬ'); await page.fill('#ctfEn', 'Test Certificate');
  await page.fill('#ctfCompletion', 'Đã hoàn thành lớp thử'); await page.check('#ctfSecond'); await page.uncheck('#ctfSponsor'); await page.fill('#ctfSort', '42');
  await page.evaluate(() => { /* làm chậm lần thêm 500 ms để thấy trạng thái bận; đếm số lần gọi insert */
    window.__gs0 = window.getSupabase; window.__ins = 0; const real = window.getSupabase;
    window.getSupabase = () => { const c = real(); return { from: t => { const q = c.from(t); return new Proxy(q, { get: (o, k) => k === 'insert' ? (...a) => { window.__ins++; return new Promise(r => setTimeout(() => r(o.insert(...a)), 500)); } : (typeof o[k] === 'function' ? o[k].bind(o) : o[k]) }); } }; };
    const b = document.querySelector('#ctfSaveBtn'); b.click(); b.click(); });
  await w(150);
  ok(await page.locator('#ctfSaveBtn').isDisabled() && await page.getAttribute(M, 'aria-busy') === 'true', 'đang lưu: nút Lưu tắt, hộp báo bận');
  await w(1100); await page.evaluate(() => { window.getSupabase = window.__gs0; });
  const rows = await ROWS(), moi = rows.filter(r => r.name === 'Giấy Thử Nghiệm');
  ok(moi.length === 1 && rows.length === n0 + 1 && await page.evaluate(() => window.__ins) === 1, 'bấm đôi chỉ gọi insert 1 lần, lưu 1 dòng');
  ok(moi[0] && moi[0].code === 'giay_thu_nghiem' && moi[0].def === false && moi[0].title === 'GIẤY CHỨNG NHẬN THỬ' && moi[0].en === 'Test Certificate' && moi[0].comp === 'Đã hoàn thành lớp thử' && moi[0].sp === false && moi[0].sec === true && moi[0].act === true && moi[0].sort === 42, 'lưu đủ trường: mã tự sinh, không mặc định, tick, thứ tự ' + JSON.stringify(moi[0]));
  ok(await page.locator(M).count() === 0 && await page.locator('[data-cert-edit]').count() === n0 + 1 && /Giấy Thử Nghiệm/.test(await page.textContent('#gxCertAdminList')), 'hộp đóng, danh sách quản trị vẽ lại có loại mới');
  ok(await page.evaluate(() => document.activeElement.id === 'gxCertAddTypeBtn'), 'lưu xong trả focus về nút Thêm');

  /* ---- sửa ---- */
  const edit = page.locator('[data-cert-edit]').nth(n0); await edit.focus(); await edit.click(); await w(300);
  ok(/Sửa Loại Chứng Nhận/.test(await page.textContent('#gxCertFormTitle')) && await page.inputValue('#ctfName') === 'Giấy Thử Nghiệm' && await page.inputValue('#ctfTitle') === 'GIẤY CHỨNG NHẬN THỬ' && await page.inputValue('#ctfEn') === 'Test Certificate' && await page.inputValue('#ctfCompletion') === 'Đã hoàn thành lớp thử' && await page.inputValue('#ctfSort') === '42' && await page.locator('#ctfSecond').isChecked() && !await page.locator('#ctfSponsor').isChecked(), 'form Sửa: nạp đủ giá trị đang có');
  await page.fill('#ctfTitle', 'GIẤY ĐÃ SỬA'); await page.uncheck('#ctfActive'); await page.fill('#ctfEn', ''); await page.click('#ctfSaveBtn'); await w(900);
  const sua = (await ROWS()).filter(r => r.name === 'Giấy Thử Nghiệm');
  ok(sua.length === 1 && sua[0].title === 'GIẤY ĐÃ SỬA' && sua[0].act === false && sua[0].en === null && sua[0].code === 'giay_thu_nghiem', 'sửa: cập nhật đúng dòng (không tạo dòng mới), mã giữ nguyên, dòng phụ để trống thành null');
  ok(await page.evaluate(() => document.activeElement.hasAttribute('data-cert-edit')) && /đang ẩn/.test(await page.textContent('#gxCertAdminList')), 'sửa xong: danh sách vẽ lại và focus về nút Sửa; loại bị tắt ghi "(đang ẩn)"');

  /* ---- lỗi lưu: hộp còn mở, nút bật lại, báo ở chân hộp ---- */
  await page.locator('[data-cert-edit]').first().click(); await w(300);
  await page.evaluate(() => { window.__gs = window.getSupabase; window.getSupabase = () => ({ from: () => ({ update: () => ({ eq: () => Promise.resolve({ error: { message: 'hỏng thử' } }) }) }) }); });
  await page.click('#ctfSaveBtn'); await w(400);
  ok(await page.locator(M).count() === 1 && await page.locator('#ctfSaveBtn').isEnabled() && await vis('#ctfSaveErr') && /Lưu thất bại: hỏng thử/.test(await page.textContent('#ctfSaveErr')) && await page.getAttribute(M, 'aria-busy') === null, 'lỗi lưu: hộp còn mở, nút Lưu bật lại, lỗi hiện ở chân hộp');
  await page.fill('#ctfEn', 'x'); await w(100);
  ok(!await vis('#ctfSaveErr'), 'gõ lại thì lỗi chung mất');
  /* ---- đóng giữa chừng khi đang lưu chậm ---- */
  await page.evaluate(() => { const real = window.__gs; window.getSupabase = () => { const c = real(); return { from: t => new Proxy(c.from(t), { get: (o, k) => k === 'update' ? () => ({ eq: () => new Promise(r => setTimeout(() => r({ error: null }), 500)) }) : (typeof o[k] === 'function' ? o[k].bind(o) : o[k]) }) }; }; });
  await page.click('#ctfSaveBtn'); await w(100); await page.keyboard.press('Escape'); await w(1200);
  ok(await page.locator(M).count() === 0, 'Esc giữa lúc đang lưu: hộp đóng, không lỗi vẽ tiếp');
  await page.evaluate(() => { window.getSupabase = window.__gs; });

  /* ---- English / tối / 600 px ---- */
  await page.click('[data-shell-lang]'); await w(700); if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  await add.click(); await w(500);
  const txt = () => page.evaluate(() => { const k = document.querySelector('#gxCertTypeFormModal').cloneNode(true); k.querySelectorAll('[hidden]').forEach(e => e.remove()); return k.textContent + ' ' + [...k.querySelectorAll('[placeholder],[aria-label]')].map(e => (e.getAttribute('placeholder') || '') + ' ' + (e.getAttribute('aria-label') || '')).join(' '); });
  let t1 = await txt();
  ok(/Add certificate type/.test(t1) && /Content on the certificate/.test(t1) && /Print options/.test(t1) && /Display order/.test(t1) && /Cancel/.test(t1) && /Save/.test(t1), 'English: tiêu đề, nhóm, nút bằng tiếng Anh');
  ok(!/[À-ỹ]/.test(t1.replace(/Rửa Tội Trẻ Sơ Sinh|GIẤY CHỨNG NHẬN BÍ TÍCH RỬA TỘI|Đã lãnh nhận Bí Tích Rửa Tội|Cha mẹ đỡ đầu|Người phối ngẫu|Hôn Phối/g, '')), 'English: không còn chữ Việt (trừ ví dụ trong ô và tên bí tích) ' + (t1.replace(/Rửa Tội Trẻ Sơ Sinh|GIẤY CHỨNG NHẬN BÍ TÍCH RỬA TỘI|Đã lãnh nhận Bí Tích Rửa Tội|Cha mẹ đỡ đầu|Người phối ngẫu|Hôn Phối/g, '').match(/[^\s]*[À-ỹ][^\s]*/) || [''])[0]);
  await page.click('#ctfSaveBtn'); await w(300);
  ok(/Enter a display name\./.test(await page.textContent('#ctfErr_name')) && /Enter the completion sentence\./.test(await page.textContent('#ctfErr_completion')), 'English: lỗi dưới ô bằng tiếng Anh');
  await page.evaluate(() => document.querySelector('[data-theme-now]').click()); await w(400);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('#gxCertTypeFormModal')).backgroundColor.match(/\d+/g).map(Number));
  const inp = await page.evaluate(() => getComputedStyle(document.querySelector('#ctfName')).backgroundColor.match(/\d+/g).map(Number));
  ok(bg[0] < 90 && inp[0] < 120, 'chế độ tối: nền hộp và ô nhập tối ' + bg + ' / ' + inp);
  await page.setViewportSize({ width: 600, height: 520 }); await w(300);
  ok(await page.evaluate(() => { const b = document.querySelector('#gxCertTypeForm'); return b.scrollWidth <= b.clientWidth + 1; }), '600px: không tràn ngang');
  ok(await page.evaluate(() => { const r = document.querySelector('#ctfSaveBtn').getBoundingClientRect(); return r.bottom <= window.innerHeight && r.top >= 0; }), 'thấp 520px: nút Lưu vẫn thấy ở chân hộp (thân cuộn)');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(300);
  await page.keyboard.press('Escape'); await w(300);
  await page.evaluate(() => document.querySelector('[data-theme-now]').click());
  await page.click('[data-shell-lang]'); await w(600); if ((await page.evaluate(() => document.documentElement.lang)) !== 'vi') { await page.click('[data-shell-lang]'); await w(600); }

  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
