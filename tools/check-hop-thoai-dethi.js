#!/usr/bin/env node
/* 6.4 — hộp sinh đề thi tự động: .sf-modal cỡ rất lớn (SfidesModal), 3 nhóm biểu mẫu + bảng ngân hàng, báo lỗi/thiếu câu ngay trong hộp,
 * Sinh Đề lưu đúng số mã đề (bấm đôi không lưu hai lần), thẻ mã đề (.sf-tab, phím mũi tên), tờ xem trước nền trắng, 2 file PDF thật,
 * chân hộp luôn thấy, Esc/✕/Đóng + trả focus, mở lại còn đề cũ, English, tối, 600 px. Cần playwright:
 *   NODE_PATH=<nơi-có-playwright> node tools/check-hop-thoai-dethi.js */
'use strict';
const fs = require('fs');
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong(); const w = ms => page.waitForTimeout(ms);
  const M = '#examGeneratorModal';
  const E = () => page.evaluate(() => SFIDES.db.table('giao_ly_de_thi').length);
  const open = async () => { await page.click('#gxBtnExamGen'); await w(900); };
  await page.click('[data-nav="lop"]'); await w(1200); await page.click('[data-gl-subtab="exam"]'); await w(800);
  await page.evaluate(async () => {
    const rows = [];
    for (const m of ['de', 'tb', 'kho']) {
      for (let i = 0; i < 4; i++) rows.push({ nganh: 'Thiếu Nhi', khoi: 'Lớp 1', bai: 'Bài 1', loai: 'tn', muc_do: m, noi_dung: 'TN ' + m + ' ' + i, dap_an_a: 'a', dap_an_b: 'b', dap_an_c: 'c', dap_an_d: 'd', dap_an_dung: 'B', thang_diem: 1 });
      for (let i = 0; i < 2; i++) rows.push({ nganh: 'Thiếu Nhi', khoi: 'Lớp 1', bai: 'Bài 1', loai: 'tl', muc_do: m, noi_dung: 'TL ' + m + ' ' + i, thang_diem: 1 });
    }
    await SFIDES.db.client.from('giao_ly_cau_hoi').insert(rows); SFIDES.db.flush();
  });
  await page.reload(); await w(900); await page.click('[data-nav="lop"]'); await w(1200); await page.click('[data-gl-subtab="exam"]'); await w(1500);

  /* mở */
  ok(await page.locator('#gxBtnExamGen').isVisible(), 'nút "Tạo Đề Thi Tự Động" có ở tab Khảo Thí');
  await open();
  ok(await page.locator('.sf-modal.is-open > ' + M + '.sf-modal--xl').count() === 1, 'hộp .sf-modal cỡ rất lớn đã mở');
  ok(await page.locator(M).getAttribute('role') === 'dialog' && await page.locator(M).getAttribute('aria-modal') === 'true' && /Tạo Đề Thi/.test(await page.locator('#egHeading').textContent()), 'role=dialog, aria-modal, có tiêu đề');
  ok(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'nền khóa cuộn');
  ok(await page.evaluate(() => document.activeElement.id === 'egTitle'), 'focus vào ô "Tên bài thi" khi mở');
  ok(await page.locator(M + ' .sf-form-section').count() === 3 && await page.locator(M + ' .sf-eg__side').count() === 1, '3 nhóm biểu mẫu + bảng ngân hàng');
  ok(await page.locator(M + ' .sf-modal__footer #egRun.sf-btn--primary').count() === 1 && await page.locator(M + ' .sf-modal__footer #egPdfDe').count() === 1 && await page.locator(M + ' .sf-modal__footer #egPdfDa').count() === 1 && await page.locator(M + ' .sf-modal__footer [data-x]').count() === 1 && await page.locator(M + ' #egClose').count() === 1, 'chân hộp: Sinh Đề (chính), 2 PDF, Đóng; đầu hộp: ✕');
  ok(await page.evaluate(() => [...document.querySelectorAll('#examGeneratorModal .sf-label')].every(l => l.htmlFor && document.getElementById(l.htmlFor))), 'mọi nhãn gắn đúng ô (for → id)');
  ok(!(await page.locator('#egResult').isVisible()), 'chưa sinh: chưa hiện khung xem trước');

  /* ngân hàng */
  await page.selectOption('#egNganh', { label: 'Thiếu Nhi' }); await w(300); await page.selectOption('#egKhoi', { label: 'Lớp 1' }); await w(300);
  const bai = await page.locator('#egBai option').allTextContents(); await page.selectOption('#egBai', bai[0]);
  ok(/Dễ 6 \/ TB 6 \/ Khó 6/.test(await page.locator('#egStat').textContent()) && /Trắc nghiệm: 12 câu · Tự luận: 6 câu/.test(await page.locator('#egStat2').textContent()), 'bảng ngân hàng: Dễ 6 / TB 6 / Khó 6 (mỗi mức 4 TN + 2 TL); TN 12, TL 6');
  await page.fill('#egNTN', '3'); await page.fill('#egDTN', '6'); await page.fill('#egNTL', '1'); await page.fill('#egDTL', '4'); await page.fill('#egN', '2');
  await page.fill('#egPde', '34'); await page.fill('#egPtb', '33'); await page.fill('#egPkho', '33'); await w(300);
  ok(await page.locator('#egWarn').isHidden() && await page.locator('#egPctErr').isHidden() && !(await page.locator('#egRun').isDisabled()), 'số liệu hợp lệ: không cảnh báo, Sinh Đề bật');

  /* lỗi tỷ lệ */
  await page.fill('#egPde', '50'); await w(250);
  ok(await page.locator('#egPctErr').isVisible() && await page.locator('#egPde').getAttribute('aria-invalid') === 'true' && await page.locator('#egRun').isDisabled() && /100%/.test(await page.locator('#egWarn').textContent()), 'tổng tỷ lệ ≠ 100%: lỗi dưới ô, ô viền đỏ (aria-invalid), Sinh Đề tắt');
  await page.fill('#egPde', '34'); await w(250);
  ok(await page.locator('#egPctErr').isHidden() && !(await page.locator('#egPde').getAttribute('aria-invalid')), 'sửa lại: lỗi biến mất');

  /* thiếu câu */
  await page.fill('#egNTN', '20'); await w(250);
  ok(await page.locator('#egWarn').isVisible() && /Thiếu \d+ câu mức/.test(await page.locator('#egWarn').textContent()) && await page.locator('#egRun').isDisabled(), 'quá số câu trong ngân hàng: cảnh báo "Thiếu … câu mức …", Sinh Đề tắt');
  await page.fill('#egNTN', '3'); await w(250);

  /* không có câu nào */
  await page.fill('#egNTN', '0'); await page.fill('#egNTL', '0'); await w(250);
  await page.click('#egRun'); await w(400);
  ok(await page.locator('#egCntErr').isVisible() && await page.locator('#egNTN').getAttribute('aria-invalid') === 'true' && await page.evaluate(() => document.activeElement.id === 'egNTN') && await E() === 0, '0 câu: lỗi "Cần ít nhất 1 câu hỏi." dưới ô, focus về ô, chưa lưu đề');
  await page.fill('#egNTN', '3'); await page.fill('#egNTL', '1'); await w(250);
  ok(await page.locator('#egCntErr').isHidden(), 'nhập lại số câu: lỗi biến mất');

  /* sinh đề thật */
  await page.click('#egRun'); await w(1500);
  ok(await E() === 2 && await page.locator('#egTabs [role=tab]').count() === 2, 'Sinh Đề: lưu 2 mã đề, hiện 2 thẻ mã đề');
  ok(await page.locator('#egResult').isVisible() && (await page.locator('#egPreview').innerText()).length > 100, 'khung xem trước hiện, có nội dung đề');
  ok(await page.locator('#egTabs [data-eg-tab="0"]').getAttribute('aria-selected') === 'true' && await page.evaluate(() => document.activeElement.getAttribute('data-eg-tab') === '0'), 'thẻ "Mã đề 101" đang chọn và giữ focus');
  const bgp = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.sf-eg__paper')); return [c.backgroundColor, c.color]; });
  ok(bgp[0] === 'rgb(255, 255, 255)' && bgp[1] === 'rgb(0, 0, 0)', 'tờ xem trước nền trắng chữ đen (như bản in)');
  const t0 = await page.locator('#egPreview').innerText(); await page.keyboard.press('ArrowRight'); await w(300);
  ok(await page.locator('#egTabs [data-eg-tab="1"]').getAttribute('aria-selected') === 'true' && /101|102/.test(await page.locator('#egPreview').innerText()) && (await page.locator('#egPreview').innerText()) !== t0 && await page.evaluate(() => document.activeElement.getAttribute('data-eg-tab') === '1'), 'phím → chuyển sang "Mã đề 102", focus theo thẻ');
  await page.click('#egTabs [data-eg-tab="0"]'); await w(300);
  ok(/Mã đề: 101/.test(await page.locator('#egPreview').innerText()), 'bấm thẻ 101: xem trước đúng mã đề');

  /* bấm đôi */
  await page.evaluate(() => { const b = document.getElementById('egRun'); b.click(); b.click(); }); await w(1500);
  ok(await E() === 4, 'bấm Sinh Đề hai lần liên tiếp chỉ lưu 1 bộ (tổng 4 mã đề, không phải 6) — thật: ' + await E());
  ok(!(await page.locator('#egRun').isDisabled()) && !(await page.locator('#egRun').getAttribute('aria-busy')), 'xong: Sinh Đề bật lại, hết aria-busy');

  /* PDF thật */
  for (const [id, re] of [['egPdfDe', /^DeThi_.*\.pdf$/], ['egPdfDa', /^DapAn_.*\.pdf$/]]) {
    const [d] = await Promise.all([page.waitForEvent('download', { timeout: 40000 }), page.click('#' + id)]); const f = await d.path(), b = fs.readFileSync(f);
    const pages = (b.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    ok(re.test(d.suggestedFilename()) && b.length > 15000 && pages >= 2, id + ': ' + d.suggestedFilename() + ' ' + b.length + ' byte, ' + pages + ' trang (không trắng)');
    await w(600);
  }
  ok(await page.locator(M).count() === 1 && await page.locator('#egPdfDe').isEnabled(), 'sau khi tạo PDF hộp vẫn mở, nút PDF bật lại');

  /* chân hộp luôn thấy */
  await page.setViewportSize({ width: 1280, height: 420 }); await w(300);
  const bb = await page.locator(M + ' .sf-modal__footer').boundingBox();
  ok(bb && bb.y + bb.height <= 420 + 1, 'cửa sổ cao 420 px: chân hộp vẫn thấy hết');
  await page.setViewportSize({ width: 1280, height: 900 });

  /* đóng */
  await page.keyboard.press('Escape'); await w(300);
  ok(!(await page.locator(M).count()) && await page.evaluate(() => document.activeElement.id === 'gxBtnExamGen') && !(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open'))), 'Esc đóng hộp, focus về "Tạo Đề Thi Tự Động", mở khóa cuộn nền');
  await open();
  ok(await page.locator('#egTabs [role=tab]').count() === 2 && await page.locator('#egTitle').inputValue() === '', 'mở lại: còn xem trước đề vừa sinh');
  await page.click('#egClose'); await w(300);
  ok(!(await page.locator(M).count()), '✕ đóng hộp');
  await open(); await page.click(M + ' [data-x]'); await w(300);
  ok(!(await page.locator(M).count()), 'nút Đóng đóng hộp');
  await page.evaluate(() => { window.gxOpenExamGenerator(); window.gxOpenExamGenerator(); }); await w(900);
  ok(await page.locator(M).count() === 1 && await page.locator('.sf-modal.is-open').count() === 1, 'mở lại khi đang mở: chỉ 1 hộp');

  /* English */
  await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-shell-lang]'); await w(700); if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  await open(); await page.fill('#egNTN', '50'); await w(300);
  const txt = await page.evaluate(() => { const k = document.querySelector('#examGeneratorModal').cloneNode(true); k.querySelectorAll('[data-no-i18n]').forEach(e => e.remove()); k.querySelectorAll('#egNganh,#egKhoi,#egBai,#egTitle').forEach(e => e.remove()); /* ô tên bài thi: gợi ý "Kiểm tra Giáo lý học kỳ I" cố ý giữ tiếng Việt (đề in luôn tiếng Việt) */ /* tên khối, lớp, bài là dữ liệu người dùng nhập */ k.querySelectorAll('input,select,textarea').forEach(e => { e.value = ''; }); return k.innerText + ' ' + [...k.querySelectorAll('[placeholder],[aria-label]')].map(e => (e.getAttribute('placeholder') || '') + ' ' + (e.getAttribute('aria-label') || '')).join(' '); });
  ok(!/[À-ỹ]/.test(txt) && /Exam details/.test(txt) && /Generate/.test(txt), 'English: không còn chữ Việt trong hộp ' + (txt.match(/[^\s]*[À-ỹ][^\s]*/) || [''])[0]);
  ok(/Missing \d+/.test(await page.locator('#egWarn').innerText()) || /Missing/.test(await page.locator('#egWarn').textContent()), 'English: câu cảnh báo thiếu câu đã dịch: ' + (await page.locator('#egWarn').textContent()).slice(0, 60));

  /* tối + hẹp */
  await page.fill('#egNTN', '3'); await w(200);
  await page.evaluate(() => document.querySelector('[data-theme-now]').click()); await w(400);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('#examGeneratorModal')).backgroundColor.match(/\d+/g).map(Number));
  ok(bg[0] < 90 && bg[1] < 90, 'chế độ tối: nền hộp tối ' + bg);
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('.sf-eg__paper')).backgroundColor) === 'rgb(255, 255, 255)', 'chế độ tối: tờ xem trước vẫn nền trắng');
  await page.setViewportSize({ width: 600, height: 700 }); await w(300);
  ok(await page.evaluate(() => { const b = document.querySelector('#examGeneratorModal .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }) && await page.evaluate(() => getComputedStyle(document.querySelector('.sf-eg')).gridTemplateColumns.split(' ').length === 1), '600px: không tràn ngang, bố cục 1 cột');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
