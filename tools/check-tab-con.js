#!/usr/bin/env node
/* 5.3 — 6 thẻ cũ thành tab con: mỗi lúc chỉ 1 thẻ hiện, id/nội dung thẻ giữ nguyên, nhớ tab khi đổi lớp/tải lại,
 * bàn phím (←/→/Home/End), thẻ bị "hidden" theo quyền thì tab ẩn theo, English, tối.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tab-con.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
const CARDS = { attendance: 'glAttendanceArea', lesson: 'glLessonCard', student: 'glStudentCard', grade: 'glGradeCard', exam: 'glExamCard', schedule: 'glScheduleCard' };
(async () => {
  const { browser, page, errors } = await khoiDong();
  await page.click('[data-nav="lop"]'); await page.waitForTimeout(1500);
  const trang = () => page.evaluate(C => { const o = {}; for (const k in C) { const e = document.getElementById(C[k]); o[k] = !!e && e.getClientRects().length > 0; } return o; }, CARDS);
  const dem = o => Object.values(o).filter(Boolean).length;

  ok((await page.locator('#glSubTabs [data-gl-subtab]').count()) === 6, 'có đúng 6 nút tab con');
  let o = await trang();
  ok(dem(o) === 1 && o.attendance, 'mặc định chỉ thẻ Điểm Danh hiện');
  ok(await page.evaluate(() => Object.values({ a: 'glAttendanceArea', b: 'glLessonCard', c: 'glStudentCard', d: 'glGradeCard', e: 'glExamCard', f: 'glScheduleCard' }).every(i => !!document.getElementById(i))), '6 thẻ cũ vẫn còn trong DOM với đúng id');
  const noiDung = await page.evaluate(() => ['glLessonCard', 'glStudentCard', 'glGradeCard', 'glExamCard', 'glScheduleCard'].map(i => document.getElementById(i).innerHTML.length));
  ok(noiDung.every(n => n > 50), 'thẻ đang ẩn vẫn được vẽ nội dung (' + noiDung.join(',') + ')');

  for (const k of Object.keys(CARDS)) {
    await page.click('[data-gl-subtab="' + k + '"]'); await page.waitForTimeout(300);
    o = await trang();
    const sel = await page.getAttribute('[data-gl-subtab="' + k + '"]', 'aria-selected');
    ok(dem(o) === 1 && o[k] && sel === 'true', 'bấm "' + k + '" → chỉ thẻ ' + CARDS[k] + ' hiện, aria-selected=true');
  }
  /* nhớ tab khi đổi lớp */
  await page.click('[data-gl-subtab="student"]');
  await page.evaluate(async () => { const c = SFIDES.db.client; await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp Hai', thu_tu: 5 }); SFIDES.db.flush(); });
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await page.waitForTimeout(1500);
  o = await trang(); ok(o.student && dem(o) === 1, 'tải lại trang vẫn nhớ tab Học Viên');
  await page.selectOption('#glClassSelect', { label: 'Lớp Hai' }); await page.waitForTimeout(1200);
  o = await trang(); ok(o.student && dem(o) === 1, 'đổi lớp vẫn giữ tab Học Viên');

  /* bàn phím */
  await page.focus('[data-gl-subtab="student"]');
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200);
  ok((await trang()).grade, '→ sang Bảng Điểm');
  await page.keyboard.press('End'); await page.waitForTimeout(200);
  ok((await trang()).schedule, 'End → Lịch Học');
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200);
  ok((await trang()).attendance, '→ ở tab cuối quay về Điểm Danh');
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(200);
  ok((await trang()).schedule, '← ở tab đầu về Lịch Học');
  await page.keyboard.press('Home'); await page.waitForTimeout(200);
  ok((await trang()).attendance, 'Home → Điểm Danh');

  /* thẻ bị ẩn theo quyền → tab ẩn, tự chuyển sang tab còn lại */
  await page.click('[data-gl-subtab="grade"]'); await page.waitForTimeout(200);
  await page.evaluate(() => document.getElementById('glGradeCard').classList.add('hidden'));
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => ({ an: document.querySelector('[data-gl-subtab="grade"]').hidden, hien: [...document.querySelectorAll('#glSubTabs [data-gl-subtab]')].filter(b => !b.hidden).length }));
  o = await trang();
  ok(t.an && t.hien === 5 && dem(o) === 1, 'thẻ Bảng Điểm bị "hidden" (quyền) → tab ẩn, còn 5 tab, vẫn đúng 1 thẻ hiện');
  await page.evaluate(() => document.getElementById('glGradeCard').classList.remove('hidden')); await page.waitForTimeout(300);
  ok(!(await page.evaluate(() => document.querySelector('[data-gl-subtab="grade"]').hidden)), 'hết bị ẩn → tab hiện lại');

  /* hàm mở tab từ mã khác */
  ok(await page.evaluate(() => window.glOpenSubtab('exam') === true && window.glOpenSubtab('xxx') === false), 'window.glOpenSubtab nhận khóa đúng, từ chối khóa sai');
  ok((await trang()).exam, 'glOpenSubtab("exam") mở Khảo Thí');

  /* English + tối + 900px */
  await page.click('[data-shell-lang]'); await page.waitForTimeout(700);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await page.waitForTimeout(700); }
  const en = await page.evaluate(() => [...document.querySelectorAll('#glSubTabs .sf-tab')].map(b => b.textContent.trim()));
  console.log(JSON.stringify(en));
  ok(en.join('|') === 'Attendance|Lessons|Students|Grades|Exams|Schedule', 'English: 6 nhãn tab đã dịch');
  ok((await page.getAttribute('#glSubTabs', 'aria-label')) === 'Class sections', 'English: aria-label dịch');
  await page.click('[data-theme-now]'); await page.waitForTimeout(400);
  const d = await page.evaluate(() => { const a = getComputedStyle(document.querySelector('#glSubTabs .sf-tab.is-active')), b = getComputedStyle(document.querySelector('#glSubTabs')); return { bg: a.backgroundColor, bar: b.backgroundColor, fg: a.color }; });
  ok(d.bg !== d.bar && d.bg !== d.fg, 'chế độ tối: tab đang chọn khác nền thanh và khác màu chữ ' + JSON.stringify(d));
  await page.setViewportSize({ width: 900, height: 800 }); await page.waitForTimeout(300);
  const lay = await page.evaluate(() => { const g = document.getElementById('glSubTabs'); return { sw: g.scrollWidth, cw: g.clientWidth }; });
  ok(lay.sw <= lay.cw + 1, 'cửa sổ 900px: thanh tab không tràn ngang (' + lay.sw + '/' + lay.cw + ')');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
