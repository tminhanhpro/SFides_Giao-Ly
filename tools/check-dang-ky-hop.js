#!/usr/bin/env node
/* 7.4b — Đăng Ký Học Giáo Lý › 3 hộp (Chi Tiết, Chuyển Vào Lớp, Nhập Đơn): role/aria, tiêu điểm, khóa cuộn, nhãn thật, lỗi dưới ô,
 * chống bấm đôi, lỗi giả lập (hộp còn, nút bật lại), Esc/✕/Huỷ, 900×420, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-dang-ky-hop.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a);
  await ev(async () => {
    const c = SFIDES.db.client;
    await c.from('pastoral_registrations').delete().neq('id', '');
    await c.from('pastoral_registrations').insert([
      { type: 'giao_ly', status: 'approved', full_name: 'Lê Văn C', phone: '0901234567', zone: 'Tối', class_level: 'Rước Lễ 1', birth_date: '2016-03-02', note: 'Ghi <b>chú</b>', lookup_code: 'DKA1' },
      { type: 'du_tong', status: 'approved', full_name: 'Cao Dự', lookup_code: 'DKB2' }]);
    SFIDES.db.flush();
    const o = c.from; window.__m = { table: null, mode: null, delay: 0, n: 0 };
    c.from = function (t) {
      const x = o.apply(c, arguments);
      if (t === 'giao_ly_hoc_vien' || t === 'pastoral_registrations') {
        const ri = x.insert;
        x.insert = function () {
          const m = window.__m; if (m.table !== t) return ri.apply(x, arguments);
          m.n++;
          if (m.mode === 'throw') throw new Error('ngoại lệ giả');
          if (m.mode === 'err') return Promise.resolve({ data: null, error: { message: 'lỗi giả ' + t } });
          const r = ri.apply(x, arguments);
          return m.delay ? new Promise(res => setTimeout(() => res(r), m.delay)) : r;
        };
      }
      return x;
    };
  });
  const mock = (table, mode, delay) => ev(([t, m, d]) => { window.__m = { table: t, mode: m, delay: d || 0, n: 0 }; }, [table, mode, delay]);
  const DB = () => ev(() => ({ don: SFIDES.db.table('pastoral_registrations').map(x => x.full_name + '|' + x.status), hv: SFIDES.db.table('giao_ly_hoc_vien').map(h => h.ho_ten) }));
  const vao = async () => { await page.click('[data-nav="dangky"]'); await w(900); };
  const trong = sel => ev(s => !!(document.activeElement && document.activeElement.closest(s)), sel);
  await vao();

  /* ===== Chi Tiết ===== */
  await ev(() => { const b = [...document.querySelectorAll('#dkglClusters button')].find(x => /Xem chi tiết/.test(x.textContent) && x.closest('tr').textContent.includes('Lê Văn C')); window.__op = b; b.focus(); });
  await page.keyboard.press('Enter'); await w(300);
  const M = '#dkglModal';
  ok(await q('.sf-modal.is-open ' + M + '.sf-modal__box[role=dialog][aria-modal=true]') === 1 && await ev(() => document.querySelector('#dkglModal').getAttribute('aria-labelledby') === 'dkDtTitle' && !!document.getElementById('dkDtTitle')), 'Chi Tiết: role=dialog, aria-modal, aria-labelledby trỏ đúng tiêu đề');
  ok(await ev(() => document.documentElement.classList.contains('sf-modal-open')), 'khóa cuộn nền khi hộp mở');
  ok(await trong(M), 'tiêu điểm nằm trong hộp');
  ok(await q(M + ' dl.dk-dl dt') === 8 && await q(M + ' dl.dk-dl dd[data-no-i18n]') === 8, 'đủ 8 dòng (họ tên, SĐT, giáo khu, lớp, ngày sinh, ghi chú, mã tra cứu, ngày gửi), dữ liệu có data-no-i18n');
  ok((await page.textContent(M)).includes('Ghi <b>chú</b>') && await q(M + ' dd b') === 0, 'ghi chú người nhập không chèn HTML');
  ok(await q(M + ' .sf-modal__footer .sf-btn--primary') === 1 && !/fixed inset-0/.test(await ev(() => document.querySelector('.sf-modal').outerHTML.slice(0, 200))), 'nút Đóng nằm ở chân hộp; không còn hộp Tailwind cũ');
  await page.keyboard.press('Escape'); await w(250);
  ok(await q(M) === 0 && await q('.sf-modal') === 0 && !await ev(() => document.documentElement.classList.contains('sf-modal-open')), 'Esc đóng hộp, mở khóa cuộn');
  ok(await ev(() => document.activeElement === window.__op), 'tiêu điểm trả về đúng nút Xem chi tiết');
  await page.locator('#dkglClusters button', { hasText: 'Xem chi tiết' }).first().click(); await w(250);
  await page.click(M + ' [data-dk-close].sf-btn--ghost'); await w(200);
  ok(await q(M) === 0, '✕ đóng hộp');
  await page.locator('#dkglClusters button', { hasText: 'Xem chi tiết' }).first().click(); await w(250);
  await page.click(M + ' .sf-modal__footer .sf-btn'); await w(200);
  ok(await q(M) === 0, 'nút Đóng đóng hộp');
  await page.locator('#dkglClusters button', { hasText: 'Xem chi tiết' }).first().click(); await w(250);
  await page.evaluate(() => window.dkglCloseModal()); await w(200);
  ok(await q(M) === 0 && await q('.sf-modal') === 0, 'window.dkglCloseModal() vẫn đóng được');

  /* ===== Chuyển Vào Lớp ===== */
  await page.locator('#dkglClusters tr', { hasText: 'Lê Văn C' }).locator('[onclick^=dkglOpenAssign]').click(); await w(500);
  ok(await q(M + '[role=dialog]') === 1 && /Chuyển "Lê Văn C" Vào Lớp/.test(await page.textContent('#dkAsTitle')), 'Chuyển lớp: hộp mở, tiêu đề có tên người');
  ok(await q(M + ' .dk-as__opt') === 2 && await q(M + ' .dk-as__list[aria-describedby=dkAsHint]') === 1 && await q('#dkAsHint') === 1, '2 lớp để chọn, có câu hướng dẫn');
  ok(await ev(() => document.activeElement.classList.contains('dk-as__opt')), 'tiêu điểm vào lớp đầu tiên');
  ok((await page.textContent(M + ' .dk-as__opt')).includes('Rước Lễ 1') && await q(M + ' .dk-as__opt[onclick^=dkglConfirmAssign]') === 2, 'tên lớp hiện đúng, giữ onclick dkglConfirmAssign');
  /* lỗi ghi: hộp còn */
  await mock('giao_ly_hoc_vien', 'err');
  await page.locator(M + ' .dk-as__opt', { hasText: 'Rước Lễ 1' }).click(); await w(400);
  ok(await q(M) === 1 && await ev(() => { const e = document.getElementById('dkAsErr'); return !e.hidden && /Xếp lớp thất bại \(bảng giao_ly_hoc_vien\): lỗi giả giao_ly_hoc_vien/.test(e.textContent); }), 'lỗi ghi: báo ngay trong hộp, hộp còn');
  ok(await ev(() => [...document.querySelectorAll('.dk-as__opt')].every(b => !b.disabled) && !document.getElementById('dkglModal').hasAttribute('aria-busy')), 'lỗi ghi: các nút lớp bật lại, hết aria-busy');
  ok(!(await DB()).don.includes('Lê Văn C|assigned') && !(await DB()).hv.includes('Lê Văn C'), 'lỗi ghi: chưa xếp lớp, chưa có học viên');
  /* ngoại lệ */
  await mock('giao_ly_hoc_vien', 'throw');
  await page.locator(M + ' .dk-as__opt', { hasText: 'Rước Lễ 1' }).click(); await w(400);
  ok(await q(M) === 1 && await ev(() => /ngoại lệ giả/.test(document.getElementById('dkAsErr').textContent)), 'ngoại lệ bất ngờ: báo trong hộp, không kẹt');
  /* bấm đôi */
  await mock('giao_ly_hoc_vien', null, 0); await mock('giao_ly_hoc_vien', 'cham', 500);
  await ev(() => { const b = [...document.querySelectorAll('.dk-as__opt')].find(x => x.textContent.includes('Rước Lễ 1')); b.click(); b.click(); b.click(); });
  await w(100);
  ok(await ev(() => document.getElementById('dkglModal').getAttribute('aria-busy') === 'true' && [...document.querySelectorAll('.dk-as__opt')].every(b => b.disabled)), 'đang ghi: aria-busy + khóa các nút lớp');
  await w(1200);
  const d1 = await DB(), n1 = await ev(() => window.__m.n);
  ok(n1 === 1 && d1.hv.filter(x => x === 'Lê Văn C').length === 1, 'bấm 3 lần cùng nhịp chỉ thêm 1 học viên (số lần ghi = ' + n1 + ')');
  ok(d1.don.includes('Lê Văn C|assigned') && await q(M) === 0 && await q('.sf-modal') === 0, 'đơn chuyển sang assigned, hộp đóng');
  ok(await q('#dkglClusters tr', { hasText: 'Lê Văn C' }) === 0 || (await page.locator('#dkglClusters tr', { hasText: 'Lê Văn C' }).count()) === 0, 'đơn đã xếp lớp biến khỏi danh sách');
  await mock(null, null);

  /* ===== Nhập Đơn ===== */
  await ev(() => { const b = document.getElementById('dkBtnNhap'); window.__op = b; b.focus(); });
  await page.keyboard.press('Enter'); await w(300);
  const N = '#dkNhap';
  ok(await q('.sf-modal.is-open ' + N + '[role=dialog][aria-modal=true]') === 1 && await ev(() => document.getElementById('dkNhap').getAttribute('aria-labelledby') === 'dkNhapTitle'), 'Nhập Đơn: role=dialog, aria-modal, aria-labelledby');
  ok(await ev(() => document.activeElement.id === 'dkNhap_full_name'), 'tiêu điểm vào ô Họ tên');
  ok(await ev(() => { const f = document.getElementById('dkNhapForm'); const ctr = [...f.querySelectorAll('input,select,textarea')]; return ctr.length === 8 && ctr.every(e => { const l = f.querySelector('label[for="' + e.id + '"]'); return l && l.textContent.trim().length > 0; }); }), '8 ô, mỗi ô có nhãn thật (label for=id)');
  ok(await q(N + ' label.sf-label--req[for=dkNhap_full_name]') === 1 && !(await page.textContent(N + ' label[for=dkNhap_full_name]')).includes('*'), 'Họ tên: dấu * bằng sf-label--req, không dính trong chữ');
  ok(await q(N + ' select[name=type]') === 1 && await q(N + ' input[name=birth_date][type=date]') === 1 && await q(N + ' input[name=phone][type=tel]') === 1 && await q(N + ' textarea[name=note]') === 1, 'giữ tên ô và kiểu (type, birth_date, phone, note)');
  ok(await q(N + ' .sf-modal__footer [type=submit][form=dkNhapForm]') === 1, 'nút Lưu đơn nằm ở chân hộp');
  /* lỗi dưới ô */
  const truoc = (await DB()).don.length;
  await page.click(N + ' [type=submit]'); await w(200);
  ok(await ev(() => { const e = document.getElementById('dkNhapTenErr'), i = document.getElementById('dkNhap_full_name'); return !e.hidden && e.textContent === 'Vui lòng nhập họ tên.' && i.getAttribute('aria-invalid') === 'true' && document.activeElement === i; }), 'để trống Họ tên: lỗi ngay dưới ô, aria-invalid, tiêu điểm về ô');
  ok((await DB()).don.length === truoc && await q(N) === 1, 'để trống: không ghi, hộp còn');
  await page.fill(N + ' [name=full_name]', '  '); await page.click(N + ' [type=submit]'); await w(150);
  ok(await ev(() => !document.getElementById('dkNhapTenErr').hidden), 'chỉ toàn dấu cách cũng bị chặn');
  await page.fill(N + ' [name=full_name]', 'Đỗ Thử'); await w(100);
  ok(await ev(() => document.getElementById('dkNhapTenErr').hidden && !document.getElementById('dkNhap_full_name').hasAttribute('aria-invalid')), 'gõ vào ô: lỗi tự mất');
  /* lỗi ghi */
  await mock('pastoral_registrations', 'err');
  await page.click(N + ' [type=submit]'); await w(300);
  ok(await q(N) === 1 && await ev(() => { const e = document.getElementById('dkNhapErr'); return !e.hidden && /Lưu thất bại: lỗi giả pastoral_registrations/.test(e.textContent); }) && await ev(() => !document.querySelector('#dkNhap [type=submit]').disabled), 'lỗi ghi: báo ở chân hộp, hộp còn, nút Lưu bật lại');
  await mock('pastoral_registrations', 'throw');
  await page.click(N + ' [type=submit]'); await w(300);
  ok(await q(N) === 1 && await ev(() => /ngoại lệ giả/.test(document.getElementById('dkNhapErr').textContent) && !document.querySelector('#dkNhap [type=submit]').disabled && !document.getElementById('dkNhap').hasAttribute('aria-busy')), 'ngoại lệ: báo trong hộp, nút bật lại (trước đây kẹt)');
  /* bấm đôi */
  await mock('pastoral_registrations', 'cham', 500);
  await page.fill(N + ' [name=class_level]', 'Khai Tâm'); await page.fill(N + ' [name=birth_date]', '2016-03-02');
  await ev(() => { const f = document.getElementById('dkNhapForm'); f.requestSubmit(); f.requestSubmit(); f.requestSubmit(); });
  await w(100);
  ok(await ev(() => document.getElementById('dkNhap').getAttribute('aria-busy') === 'true' && document.querySelector('#dkNhap [type=submit]').disabled), 'đang ghi: aria-busy + nút Lưu bị khóa');
  await w(1200);
  const d2 = await DB();
  ok(await ev(() => window.__m.n) === 1 && d2.don.filter(x => x === 'Đỗ Thử|approved').length === 1, 'bấm 3 lần cùng nhịp chỉ ghi 1 đơn');
  ok(await q(N) === 0 && await q('.sf-modal') === 0 && (await page.textContent('#dkglClusters')).includes('Đỗ Thử'), 'lưu xong: hộp đóng, danh sách có đơn mới');
  ok(await ev(() => document.activeElement === window.__op), 'tiêu điểm trả về nút + Nhập Đơn');
  await mock(null, null);
  const dong = await ev(() => SFIDES.db.table('pastoral_registrations').find(x => x.full_name === 'Đỗ Thử'));
  ok(dong && dong.type === 'giao_ly' && dong.class_level === 'Khai Tâm' && dong.birth_date === '2016-03-02' && /^DK/.test(dong.lookup_code) && dong.phone === null, 'đơn ghi đúng: type, lớp, ngày sinh, mã DK…, ô trống là null');
  /* đóng: Esc, Huỷ, ✕ */
  await page.click('#dkBtnNhap'); await w(250); await page.keyboard.press('Escape'); await w(200);
  ok(await q(N) === 0 && await q('.sf-modal') === 0, 'Nhập Đơn: Esc đóng');
  await page.click('#dkBtnNhap'); await w(250); await page.click(N + ' .sf-modal__footer [data-x]'); await w(200);
  ok(await q(N) === 0, 'Huỷ đóng');
  await page.click('#dkBtnNhap'); await w(250); await page.click(N + ' .sf-modal__header [data-x]'); await w(200);
  ok(await q(N) === 0, '✕ đóng');
  await page.click('#dkBtnNhap'); await w(250); await page.click('#dkBtnNhap', { force: true }).catch(() => {}); await w(150);
  ok(await q(N) === 1 && await q('.sf-modal') === 1, 'mở lại không nhân đôi hộp');
  await page.keyboard.press('Escape'); await w(200);

  /* ===== Kích thước ===== */
  await page.click('#dkBtnNhap'); await w(250);
  await page.setViewportSize({ width: 900, height: 420 }); await w(300);
  ok(await ev(() => { const b = document.getElementById('dkNhap').getBoundingClientRect(), f = document.querySelector('#dkNhap .sf-modal__footer').getBoundingClientRect(); return b.height <= innerHeight + 1 && f.bottom <= innerHeight + 1 && f.top >= 0; }), '900×420: hộp vừa màn hình, chân hộp (nút Lưu) luôn thấy');
  ok(await ev(() => { const b = document.querySelector('#dkNhap .sf-modal__body'); return b.scrollHeight > b.clientHeight && getComputedStyle(b).overflowY !== 'visible'; }), '900×420: thân hộp tự cuộn');
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#dkNhap .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1 && getComputedStyle(document.querySelector('#dkNhap .sf-form-grid')).gridTemplateColumns.split(' ').length === 1; }), '480 px: không tràn ngang, ô xếp 1 cột');
  await page.keyboard.press('Escape'); await w(200);
  await page.locator('#dkglClusters button', { hasText: 'Xem chi tiết' }).first().click(); await w(250);
  ok(await ev(() => { const b = document.querySelector('#dkglModal .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '480 px: hộp Chi Tiết không tràn ngang');
  await page.keyboard.press('Escape'); await w(200);
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);

  /* ===== Tối ===== */
  await page.click('#dkBtnNhap'); await w(250);
  const sang = await ev(() => getComputedStyle(document.getElementById('dkNhap')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150);
  await page.click('[data-theme-now]'); await w(400);
  await page.click('#dkBtnNhap'); await w(250);
  const toi = await ev(() => getComputedStyle(document.getElementById('dkNhap')).backgroundColor);
  ok(sang !== toi, 'tối: nền hộp đổi ' + sang + ' → ' + toi);
  await page.keyboard.press('Escape'); await w(150);
  await page.click('[data-theme-now]'); await w(300);

  /* ===== English ===== */
  await page.click('[data-shell-lang]'); await w(700);
  await page.click('#dkBtnNhap'); await w(400);
  const lbl = await ev(() => [...document.querySelectorAll('#dkNhap label')].map(l => l.textContent.trim()));
  ok(lbl.includes('Form type') && lbl.includes('Full name') && lbl.includes('Phone number') && lbl.includes('Notes') && !lbl.some(x => /[à-ỹ]/i.test(x)), 'English: nhãn các ô (' + lbl.join(' · ') + ')');
  await page.click('#dkNhap [type=submit]'); await w(250);
  ok(/^Please enter the full name\.$/.test((await page.textContent('#dkNhapTenErr')).trim()), 'English: lỗi dưới ô Họ tên');
  ok(await ev(() => [...document.querySelectorAll('#dkNhap option')].map(o => o.textContent.trim()).join('|') === 'Catechism|Catechumen'), 'English: ô Loại đơn');
  await mock('pastoral_registrations', 'err'); await page.fill('#dkNhap [name=full_name]', 'Sáng'); await page.click('#dkNhap [type=submit]'); await w(300);
  ok(/^Could not save: lỗi giả pastoral_registrations$/.test((await page.textContent('#dkNhapErr')).trim()), 'English: lỗi lưu');
  await mock(null, null); await page.keyboard.press('Escape'); await w(200);
  await page.locator('#dkglClusters button', { hasText: 'View details' }).first().click(); await w(300);
  const dt = await ev(() => [...document.querySelectorAll('#dkglModal dt')].map(x => x.textContent.trim()));
  ok(dt.includes('Lookup code') && dt.includes('Submitted') && dt.includes('Full name') && !dt.some(x => /[à-ỹ]/i.test(x)), 'English: nhãn hộp Chi Tiết (' + dt.join(' · ') + ')');
  ok(await ev(() => { const dd = [...document.querySelectorAll('#dkglModal dd')].map(x => x.textContent); return dd.some(x => x === 'Cao Dự' || x === 'Lê Văn C'); }), 'English: tên người nhập giữ nguyên');
  ok(/^Catechism registration details$/.test((await page.textContent('#dkDtTitle')).trim()), 'English: tiêu đề');
  await page.keyboard.press('Escape'); await w(200);
  await ev(() => { window.__m = { table: null }; });
  await ev(async () => { await SFIDES.db.client.from('giao_ly_lop').insert({ ten_lop: 'Lớp C', thu_tu: 3 }); });
  await page.locator('#dkglClusters button', { hasText: 'Move to class' }).first().click(); await w(500);
  ok(/Choose the class to place this student in\./.test(await page.textContent('#dkglModal .dk-as__hint')) && /^Move "Cao Dự" to class$/.test((await page.textContent('#dkAsTitle')).trim()), 'English: hộp Chuyển Vào Lớp (tiêu đề + hướng dẫn)');
  ok(/^Cancel$/.test((await page.textContent('#dkglModal .sf-modal__footer .sf-btn')).trim()), 'English: nút Huỷ');
  await page.keyboard.press('Escape'); await w(200);
  await page.click('[data-shell-lang]'); await w(500);
  ok(errors.length === 0, 'không có lỗi JS/console: ' + JSON.stringify(errors.slice(0, 3)));
  await browser.close();
  console.log(loi ? '\n' + loi + ' LỖI' : '\nTẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
