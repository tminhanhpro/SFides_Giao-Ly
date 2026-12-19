/* 8.6 — Bài kiểm cũ (viết trước Bước 5) thao tác thẳng lên nút của thẻ Lớp Giáo Lý. Từ Bước 5 mỗi thẻ nằm trong một tab con
 * nên chỉ nút của tab đang mở mới bấm được. Hàm này bọc page.click/check/fill/selectOption và page.locator(...).click/check/fill/selectOption:
 * nếu điều khiển (chọn bằng CSS thuần) nằm trong thẻ của tab con đang ẩn thì bấm tab con đó trước — đúng như người dùng làm.
 *   require('./lib/tab-tu-dong.js')(page); */
'use strict';
const PANE = { glAttendanceArea: 'attendance', glLessonCard: 'lesson', glStudentCard: 'student', glGradeCard: 'grade', glExamCard: 'exam', glScheduleCard: 'schedule' };
const ACT = ['click', 'dblclick', 'check', 'uncheck', 'fill', 'selectOption', 'hover'];
module.exports = function (page) {
  const hien = async sel => {
    if (typeof sel !== 'string' || />>|text=|:has-text|:visible|:text|\bgetBy/.test(sel)) return;
    try {
      const k = await page.evaluate(([s, P]) => {
        let e; try { e = document.querySelector(s); } catch (_) { return null; }
        if (!e) return null;
        for (const id of Object.keys(P)) { const c = document.getElementById(id); if (c && c.contains(e)) return c.offsetParent === null ? P[id] : null; }
        return null;
      }, [sel, PANE]);
      if (k && await page.locator('[data-gl-subtab="' + k + '"]').count()) { await page.evaluate(x => document.querySelector('[data-gl-subtab="' + x + '"]').click(), k); await page.waitForTimeout(350); }
    } catch (_) { /* để bước kiểm tự báo lỗi nếu thật sự không bấm được */ }
  };
  for (const m of ACT) { const o = page[m].bind(page); page[m] = async (sel, ...r) => { await hien(sel); return o(sel, ...r); }; }
  const goc = page.locator.bind(page);
  const boc = (loc, sel) => new Proxy(loc, {
    get(t, p) {
      if (ACT.includes(p)) return async (...a) => { await hien(sel); return t[p](...a); };
      if (['first', 'last', 'nth', 'filter', 'locator'].includes(p)) return (...a) => boc(t[p](...a), p === 'locator' ? undefined : sel);
      const v = t[p]; return typeof v === 'function' ? v.bind(t) : v;
    }
  });
  page.locator = (sel, ...r) => boc(goc(sel, ...r), sel);
  return page;
};
