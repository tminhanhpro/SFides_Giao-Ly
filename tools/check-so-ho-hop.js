#!/usr/bin/env node
/* 7.5 — Sổ Hộ: hộp #sohoModal dùng hộp thoại chung: role/aria, tiêu điểm, khóa cuộn, bảng, nhãn thật, lỗi dưới ô, trùng mã, chống bấm đôi,
 * lỗi ghi giả lập, thêm/sửa/bỏ thành viên, Esc/✕/Đóng, 900×420, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-so-ho-hop.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), M = '#sohoModal';
  await ev(async () => {
    const c = SFIDES.db.client;
    const h = (await c.from('households').insert({ household_code: 'H01', head_name: 'Sáng <b>x</b>', zone: 'Tối', group_unit: 'Cao', status: 'active' }).select().single()).data;
    await c.from('household_members').insert([
      { household_id: h.id, household_code: 'H01', full_name: 'Sáng', relationship: 'Chủ hộ', gender: 'Nam', status: 'active', is_head: true },
      { household_id: h.id, household_code: 'H01', full_name: 'Tối', saint_name: 'Maria', relationship: 'Con', gender: 'Nữ', dob: '2015-03-05', status: 'active' }]);
    await c.from('households').insert({ household_code: 'H02', head_name: 'Hộ Trống', zone: 'Khu 2', status: 'active' });
    SFIDES.db.flush();
    const o = c.from; window.__m = { table: null, mode: null, delay: 0, n: 0 };
    c.from = function (t) {
      const x = o.apply(c, arguments);
      if (t === 'households' || t === 'household_members') {
        for (const k of ['insert', 'update']) {
          const ri = x[k];
          x[k] = function () {
            const m = window.__m; if (m.table !== t) return ri.apply(x, arguments);
            m.n++;
            if (m.mode === 'throw') throw new Error('ngoại lệ giả');
            if (m.mode === 'err') { const e = Promise.resolve({ data: null, error: { message: 'lỗi giả ' + t } }); e.select = () => e; e.eq = () => e; return e; }
            const r = ri.apply(x, arguments);
            if (!m.delay) return r;
            const d = () => new Promise(res => setTimeout(res, m.delay));
            const wrap = p => ({ then: (f, g) => d().then(() => p).then(f, g), select: () => wrap(p.select ? p.select() : p), eq: (...a) => wrap(p.eq ? p.eq(...a) : p) });
            return wrap(r);
          };
        }
      }
      return x;
    };
  });
  const mock = (table, mode, delay) => ev(([t, m, d]) => { window.__m = { table: t, mode: m, delay: d || 0, n: 0 }; }, [table, mode, delay]);
  const T = n => ev(n => SFIDES.db.table(n), n);
  await page.reload(); await w(900);
  if (await q('#sfLogin')) { await page.fill('#sfLogin [name=username]', 'quantri'); await page.fill('#sfLogin [name=password]', 'matkhau1'); await page.click('#sfLogin button[type=submit]'); await w(600); }
  /* các hàm mock phải gắn lại sau reload */
  await ev(() => { const c = SFIDES.db.client, o = c.from; window.__m = { table: null, mode: null, delay: 0, n: 0 };
    c.from = function (t) { const x = o.apply(c, arguments);
      if (t === 'households' || t === 'household_members') for (const k of ['insert', 'update']) { const ri = x[k];
        x[k] = function () { const m = window.__m; if (m.table !== t) return ri.apply(x, arguments); m.n++;
          if (m.mode === 'throw') throw new Error('ngoại lệ giả');
          if (m.mode === 'err') { const e = Promise.resolve({ data: null, error: { message: 'lỗi giả ' + t } }); e.select = () => e; e.eq = () => e; return e; }
          const r = ri.apply(x, arguments); if (!m.delay) return r;
          const d = () => new Promise(res => setTimeout(res, m.delay));
          const wrap = p => ({ then: (f, g) => d().then(() => p).then(f, g), select: () => wrap(p.select ? p.select() : p), eq: (...a) => wrap(p.eq ? p.eq(...a) : p) });
          return wrap(r); }; }
      return x; }; });
  await page.click('[data-nav="lop"]'); await w(500); await page.click('[data-gl-subtab="student"]'); await w(400);
  await ev(() => { const b = document.querySelector('[data-soho]'); window.__op = b; b.focus(); });
  await page.keyboard.press('Enter'); await w(500);
  ok(await q('.sf-modal.is-open ' + M + '.sf-modal--lg[role=dialog][aria-modal=true]') === 1 && await ev(() => document.getElementById('sohoModal').getAttribute('aria-labelledby') === 'sohoTitle'), 'hộp: role=dialog, aria-modal, aria-labelledby, cỡ lớn');
  ok(await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => !!document.activeElement.closest('#sohoModal')), 'khóa cuộn nền + tiêu điểm trong hộp');
  ok(await q(M + ' [data-body]') === 1 && await q(M + ' .sf-modal__footer [data-x]') === 1, 'giữ [data-body]; nút Đóng ở chân hộp');
  ok(await q(M + ' table.sf-table tbody tr') === 2 && await q(M + ' th') === 4, 'danh sách hộ: bảng chung 2 dòng, 3 cột + Thao Tác');
  ok(await q(M + ' td[data-no-i18n]') === 6 && await q(M + ' td b') === 0 && (await page.textContent(M)).includes('Sáng <b>x</b>'), 'dữ liệu có data-no-i18n, tên không chèn HTML');
  ok(await q(M + ' [data-open]') === 2 && await q(M + ' [data-edit]') === 2, 'nút Thành viên / Sửa từng hộ');
  ok(await ev(() => { const f = document.querySelector('#sohoModal form'); const c = [...f.querySelectorAll('input,select')]; return c.length === 6 && c.every(e => { const l = f.querySelector('label[for="' + e.id + '"]'); return l && l.textContent.trim() && !l.textContent.includes('*'); }); }), '6 ô, mỗi ô có nhãn thật, không còn dấu * trong chữ');
  ok(await q(M + ' label.sf-label--req') === 3, '3 ô bắt buộc đánh dấu bằng sf-label--req');
  /* lỗi dưới ô */
  await page.click(M + ' form [type=submit]'); await w(200);
  ok(await ev(() => ['household_code', 'head_name', 'zone'].every(n => { const e = document.getElementById('soho_' + n + 'Err'); return !e.hidden && e.textContent === 'Vui lòng điền ô này.' && document.getElementById('soho_' + n).getAttribute('aria-invalid') === 'true'; }) && document.activeElement.id === 'soho_household_code'), 'để trống: lỗi ngay dưới 3 ô, aria-invalid, tiêu điểm vào ô đầu');
  await page.fill(M + ' [name=household_code]', 'H01'); await w(100);
  ok(await ev(() => document.getElementById('soho_household_codeErr').hidden), 'gõ vào ô: lỗi ô đó tự mất');
  await page.fill(M + ' [name=head_name]', 'Z'); await page.fill(M + ' [name=zone]', 'Z');
  await page.click(M + ' form [type=submit]'); await w(200);
  ok(await ev(() => document.getElementById('soho_household_codeErr').textContent === 'Mã hộ đã tồn tại.') && (await T('households')).length === 2, 'trùng mã hộ: lỗi dưới ô Mã hộ, không ghi');
  /* lỗi ghi */
  await page.fill(M + ' [name=household_code]', 'H03');
  await mock('households', 'err'); await page.click(M + ' form [type=submit]'); await w(300);
  ok(await ev(() => { const e = document.getElementById('sohoErr'); return !e.hidden && /lỗi giả households/.test(e.textContent); }) && await ev(() => !document.querySelector('#sohoModal form [type=submit]').disabled && !document.getElementById('sohoModal').hasAttribute('aria-busy')), 'lỗi ghi: báo dưới biểu mẫu, nút Lưu bật lại');
  await mock('households', 'throw'); await page.click(M + ' form [type=submit]'); await w(300);
  ok(await ev(() => /ngoại lệ giả/.test(document.getElementById('sohoErr').textContent) && !document.querySelector('#sohoModal form [type=submit]').disabled), 'ngoại lệ: báo trong hộp, nút bật lại (không kẹt)');
  /* bấm đôi */
  await mock('households', 'cham', 500);
  await ev(() => { const f = document.querySelector('#sohoModal form'); f.requestSubmit(); f.requestSubmit(); f.requestSubmit(); }); await w(100);
  ok(await ev(() => document.getElementById('sohoModal').getAttribute('aria-busy') === 'true'), 'đang ghi: aria-busy');
  await w(1200);
  const hs = await T('households');
  ok(hs.filter(x => x.household_code === 'H03').length === 1 && await ev(() => window.__m.n) === 1, 'bấm Lưu 3 lần cùng nhịp chỉ thêm 1 hộ');
  ok(await q(M + ' tbody tr') === 3 && await ev(() => document.activeElement.id === 'soho_household_code'), 'danh sách có hộ mới, tiêu điểm về ô đầu để nhập tiếp, form được xóa');
  await mock(null, null);
  /* thành viên */
  await page.click(M + ' [data-open="0"]'); await w(500);
  ok(await q(M + ' [data-back]') === 1 && await q(M + ' tbody tr') === 2 && await q(M + ' th') === 5 && /Hộ H01/.test(await page.textContent(M + ' .soho__ho')), 'thành viên: nút quay lại, bảng 2 người, tiêu đề hộ');
  ok((await page.textContent(M + ' tbody')).includes('Maria Tối') && (await page.textContent(M + ' tbody')).includes('2015-03-05'), 'tên thánh + họ tên, ngày sinh hiện đủ');
  ok(await ev(() => document.activeElement === document.querySelector('#sohoModal [data-body]')), 'đổi màn: tiêu điểm về đầu thân hộp');
  await page.click(M + ' form [type=submit]'); await w(150);
  ok(await ev(() => document.getElementById('soho_full_nameErr').textContent === 'Vui lòng điền ô này.') && await q(M + ' label.sf-label--req') === 1, 'thành viên: Họ và tên bắt buộc, lỗi dưới ô');
  await page.fill(M + ' [name=full_name]', 'Bé Ba'); await page.selectOption(M + ' [name=relationship]', 'Con'); await page.fill(M + ' [name=dob]', '2018-01-02');
  await page.click(M + ' form [type=submit]'); await w(400);
  const tv = (await T('household_members')).find(x => x.full_name === 'Bé Ba');
  ok(tv && tv.status === 'active' && tv.is_head === false && tv.household_code === 'H01' && tv.birth_date === '2018-01-02', 'thêm thành viên: ghi đúng (active, is_head, mã hộ, birth_date)');
  ok(await q(M + ' tbody tr') === 3, 'bảng cập nhật 3 người');
  await page.click(M + ' [data-edit="0"]'); await w(300);
  ok(await ev(() => !document.querySelector('#sohoModal [data-cancel]').hidden && document.getElementById('soho_full_name').value.length > 0) && /Sửa thành viên/.test(await page.textContent('#sohoFT')), 'sửa: form điền sẵn, có nút Huỷ, tiêu đề Sửa thành viên');
  await page.click(M + ' [data-cancel]'); await w(300);
  ok(await ev(() => document.getElementById('soho_full_name').value === '') && await ev(() => document.querySelector('#sohoModal [data-cancel]').hidden), 'Huỷ sửa: về form thêm trống');
  await page.fill(M + ' [name=full_name]', 'X'); await mock('household_members', 'err');
  await page.click(M + ' [data-del="2"]'); await w(300);
  ok(await ev(() => /lỗi giả household_members/.test(document.getElementById('sohoErr').textContent)) && (await T('household_members')).filter(x => x.status === 'active').length === 3, 'Bỏ lỗi: báo lỗi, chưa bỏ ai');
  await mock('household_members', 'cham', 400);
  await ev(() => { const b = document.querySelector('#sohoModal [data-del="2"]'); b.click(); b.click(); }); await w(1100);
  ok((await T('household_members')).filter(x => x.status === 'active').length === 2 && await q(M + ' tbody tr') === 2 && await ev(() => window.__m.n) === 1, 'Bỏ bấm 2 lần cùng nhịp chỉ bỏ 1 người');
  await mock(null, null);
  await page.click(M + ' [data-back]'); await w(300);
  await page.click(M + ' [data-open="1"]'); await w(400);
  ok(await q(M + ' .sf-state--compact[role=status]') === 1 && await q(M + ' table') === 0, 'hộ không có thành viên: trạng thái rỗng, không vẽ bảng');
  await page.click(M + ' [data-back]'); await w(300);
  /* đóng */
  await page.keyboard.press('Escape'); await w(250);
  ok(await q(M) === 0 && await q('.sf-modal') === 0 && !await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => document.activeElement === window.__op), 'Esc đóng hộp, mở khóa cuộn, tiêu điểm về nút Sổ hộ');
  await page.click('[data-soho]'); await w(300); await page.click(M + ' .sf-modal__header [data-x]'); await w(200);
  ok(await q(M) === 0, '✕ đóng');
  await page.click('[data-soho]'); await w(300); await page.click(M + ' .sf-modal__footer [data-x]'); await w(200);
  ok(await q(M) === 0, 'nút Đóng đóng');
  await page.click('[data-soho]'); await w(300); await page.evaluate(() => document.querySelector('[data-soho]').click()); await w(150);
  ok(await q(M) === 1 && await q('.sf-modal') === 1, 'bấm Sổ hộ hai lần không nhân đôi hộp');
  /* kích thước */
  await page.setViewportSize({ width: 900, height: 420 }); await w(300);
  ok(await ev(() => { const b = document.getElementById('sohoModal').getBoundingClientRect(), f = document.querySelector('#sohoModal .sf-modal__footer').getBoundingClientRect(); return b.height <= innerHeight + 1 && f.bottom <= innerHeight + 1; }) && await ev(() => { const b = document.querySelector('#sohoModal .sf-modal__body'); return b.scrollHeight > b.clientHeight; }), '900×420: hộp vừa màn hình, thân tự cuộn, chân hộp luôn thấy');
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sohoModal .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1 && getComputedStyle(document.querySelector('#sohoModal .sf-form-grid')).gridTemplateColumns.split(' ').length === 1; }), '480 px: không tràn ngang, ô xếp 1 cột');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  const sang = await ev(() => getComputedStyle(document.getElementById('sohoModal')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await page.click('[data-soho]'); await w(300);
  const toi = await ev(() => getComputedStyle(document.getElementById('sohoModal')).backgroundColor);
  ok(sang !== toi, 'tối: nền hộp đổi ' + sang + ' → ' + toi);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700); await page.click('[data-soho]'); await w(400);
  const th = await ev(() => [...document.querySelectorAll('#sohoModal th')].map(x => x.textContent.trim()));
  ok(th.join('|') === 'Household code|Head of household|Parish zone|Actions', 'English: đầu bảng (' + th.join(' · ') + ')');
  ok(await ev(() => [...document.querySelectorAll('#sohoModal td[data-no-i18n]')].map(x => x.textContent).join('|').includes('Sáng <b>x</b>|Tối')), 'English: dữ liệu người nhập giữ nguyên');
  await page.fill(M + ' [name=household_code]', ''); await page.click(M + ' form [type=submit]'); await w(200);
  ok((await page.textContent('#soho_household_codeErr')).trim() === 'Please fill in this field.', 'English: lỗi dưới ô');
  await page.fill(M + ' [name=household_code]', 'H01'); await page.fill(M + ' [name=head_name]', 'a'); await page.fill(M + ' [name=zone]', 'b'); await page.click(M + ' form [type=submit]'); await w(200);
  ok((await page.textContent('#soho_household_codeErr')).trim() === 'This household code already exists.', 'English: trùng mã');
  const lb = await ev(() => [...document.querySelectorAll('#sohoModal label')].map(x => x.textContent.trim()));
  ok(lb.includes('Household code') && lb.includes('Head of household') && !lb.some(x => /[à-ỹ]/i.test(x)), 'English: nhãn (' + lb.join(' · ') + ')');
  await page.click(M + ' [data-open="1"]'); await w(300); await page.click(M + ' [data-back]'); await w(200);
  await page.click(M + ' [data-open="1"]'); await w(300);
  ok(/This household has no members yet\./.test(await page.textContent(M + ' .sf-state')) && /^Add member$/.test((await page.textContent('#sohoFT')).trim()), 'English: rỗng + tiêu đề biểu mẫu');
  await page.keyboard.press('Escape'); await w(200); await page.click('[data-shell-lang]'); await w(400);
  ok(errors.length === 0, 'không có lỗi JS/console: ' + JSON.stringify(errors.slice(0, 3)));
  await browser.close();
  console.log(loi ? '\n' + loi + ' LỖI' : '\nTẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
