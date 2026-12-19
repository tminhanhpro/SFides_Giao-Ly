#!/usr/bin/env node
/* 4.6.2 — toast và hộp thoại DOM dùng chung phải hiện bằng ngôn ngữ đang chọn: toast các loại, hộp xác nhận (gxBigDialog), cảnh báo đỏ (showRedAlert),
 * xoá an toàn (startGenericDelete → hộp mật khẩu → cảnh báo đỏ), bảng thao tác, hộp nhập sfPrompt, khung xem trước in (thanh công cụ được dịch, tờ giấy giữ tiếng Việt).
 * Ở English quét chữ Việt còn sót, rồi bấm lại 🌐 để chắc chắn chữ Việt trở về nguyên vẹn.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-hopthoai-dom.js [thu-muc-anh] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
const dir = process.argv[2]; let loi = 0;
const DATA = ['Rước Lễ Sáng', 'Lê Văn Sáng', 'lỗi mạng']; /* tên lớp / người và lỗi hệ thống là dữ liệu, được phép còn nguyên */
(async () => {
  const { browser, page, errors } = await khoiDong();
  const cho = (ms) => page.waitForTimeout(ms || 450);
  const lang = () => page.evaluate(() => document.documentElement.lang);
  if ((await lang()) !== 'en') { await page.click('[data-shell-lang]'); await cho(); }

  const quet = async (sel, ten, phaiCo) => {
    await cho();
    const r = await page.evaluate(([sel, DATA, phaiCo]) => {
      const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set();
      const roots = document.querySelectorAll(sel);
      roots.forEach(root => [root, ...root.querySelectorAll('*')].forEach(e => {
        if (e.closest('[data-no-i18n],script,style,textarea') || !e.getClientRects().length) return;
        const them = v => { v = DATA.reduce((x, d) => x.split(d).join(''), v).trim(); if (VI.test(v.normalize('NFC'))) out.add(v); };
        e.childNodes.forEach(n => { if (n.nodeType === 3) them(n.nodeValue); });
        for (const a of ['placeholder', 'title', 'aria-label']) if (e.getAttribute(a)) them(e.getAttribute(a));
      }));
      const txt = [...roots].map(r => r.innerText).join('\n'), thieu = (phaiCo || []).filter(g => !txt.includes(g));
      return { n: roots.length, con: [...out], thieu };
    }, [sel, DATA, phaiCo]);
    const hong = !r.n || r.con.length || r.thieu.length;
    if (hong) loi++;
    console.log((hong ? 'LỖI ' : 'OK  ') + ten + (r.con.length ? ' còn: ' + JSON.stringify(r.con) : '') + (r.thieu.length ? ' thiếu chữ Anh: ' + JSON.stringify(r.thieu) : '') + (!r.n ? ' (không thấy vùng ' + sel + ')' : ''));
    if (dir) await page.screenshot({ path: dir + '/en-' + ten + '.png' });
  };
  const dongTat = () => page.evaluate(() => {
    document.querySelectorAll('#gxBigDialogCancel,#gxPwCancel,#gxActionSheet [data-x],#sfPrompt [data-no]').forEach(b => { try { b.click(); } catch (_) {} });
    if (window.closePrintView) window.closePrintView();
    document.getElementById('toastContainer') && (document.getElementById('toastContainer').innerHTML = '');
  });

  /* 1) toast đủ 4 loại + câu ghép có dữ liệu */
  await page.evaluate(() => {
    toast('Đã tạo lớp', 'success'); toast('Bạn không có quyền xoá lớp.', 'warning'); toast('Xoá lớp thất bại: lỗi mạng', 'error');
    toast('Đã xoá lớp Rước Lễ Sáng', 'info'); toast('Đã gán 3 em — 1 em lỗi.', 'success');
  });
  await quet('#toastContainer', 'toast', ['Class created', 'You do not have permission to delete classes.', 'Could not delete the class: lỗi mạng', 'Class Rước Lễ Sáng deleted', 'Assigned 3 child(ren) — 1 failed.']);
  const nutDong = await page.evaluate(() => document.querySelector('#toastContainer button').getAttribute('aria-label'));
  if (nutDong !== 'Close') { loi++; console.log('LỖI nút đóng toast: ' + nutDong); } else console.log('OK  nút đóng toast = Close');
  await dongTat();

  /* 2) hộp xác nhận lớn + cảnh báo đỏ */
  await page.evaluate(() => gxBigDialog({ html: 'Xoá câu hỏi này?' })); await quet('#gxBigDialogModal', 'xac-nhan', ['Confirm', 'Cancel']); await dongTat();
  await page.evaluate(() => showRedAlert('Xoá <b>VĨNH VIỄN</b> đăng ký học giáo lý của "Lê Văn Sáng"?', function () {}));
  await quet('#gxBigDialogModal', 'canh-bao-do', ['CANCEL', 'CONFIRM PERMANENT DELETION', 'Confirm deletion warning', 'PERMANENTLY', 'the catechism registration of "Lê Văn Sáng"?']); await dongTat();
  await page.evaluate(() => showRedAlert()); await quet('#gxBigDialogModal', 'canh-bao-mac-dinh', ['This action', 'CANNOT BE UNDONE']); await dongTat();

  /* 3) xoá an toàn: hộp mật khẩu → cảnh báo đỏ (nhãn lớp là dữ liệu trong dấu nháy) */
  await page.evaluate(() => { window.startGenericDelete({ label: 'lớp giáo lý "Rước Lễ Sáng"', perform: async () => {}, onDone: () => {} }); });
  await quet('#gxPwConfirmModal', 'xoa-an-toan-mat-khau', ['Confirm data deletion', 'Enter your password to delete the catechism class "Rước Lễ Sáng".']);
  await page.evaluate(() => { const o = document.getElementById('gxPwOk'); document.getElementById('gxPwInput').value = 'matkhau1'; o.click(); }); await cho(900);
  await quet('#gxBigDialogModal', 'xoa-an-toan-canh-bao', ['Are you sure you want to', 'PERMANENTLY DELETE', 'the catechism class "Rước Lễ Sáng"?', 'CANNOT BE UNDONE']); await dongTat();
  await page.evaluate(() => { window.startGenericDelete({ perform: async () => {} }); }); await quet('#gxPwConfirmModal', 'xoa-an-toan-mac-dinh', ['Enter your password to delete the record.']); await dongTat();

  /* 4) bảng thao tác, hộp nhập, khung xem trước in */
  await page.evaluate(() => gxOpenActionSheet({ title: 'Thao tác', items: [] })); await quet('#gxActionSheet', 'bang-thao-tac-rong', ['Actions', 'No actions available.']); await dongTat();
  await page.evaluate(() => { window.__sfp = sfPrompt('Dán/nhập mã QR vừa quét (hoặc dán nguyên chuỗi in trên thẻ):'); });
  await quet('#sfPrompt', 'hop-nhap', ['Cancel', 'OK', 'Paste or type the QR code you just scanned']); await dongTat();
  await page.evaluate(() => openPrintView({ title: 'DANH SÁCH LỚP', subtitle: 'Ngày in: 18/12/2026', bodyHtml: '<table><thead><tr><th>Họ tên</th><th>Lớp</th></tr></thead><tbody><tr><td>Lê Văn Sáng</td><td>Rước Lễ Sáng</td></tr></tbody></table>' }));
  await quet('#gxPrintView .no-print', 'in-thanh-cong-cu', ['Back', 'Print now']);
  const giay = await page.evaluate(() => document.querySelector('#gxPrintView .gx-paper').innerText);
  const giayOk = ['DANH SÁCH LỚP', 'Ngày in: 18/12/2026', 'Họ tên', 'Lê Văn Sáng'].every(c => giay.includes(c)) && !/Full name|Class list/.test(giay);
  if (!giayOk) loi++; console.log((giayOk ? 'OK  ' : 'LỖI ') + 'tờ giấy xem trước giữ tiếng Việt (giống bản in)');
  if (dir) await page.screenshot({ path: dir + '/en-in-xem-truoc.png' });
  await dongTat();
  await page.evaluate(() => openPrintView({ title: 'X', bodyHtml: '' }));
  const rong = await page.evaluate(() => document.querySelector('#gxPrintView .gx-empty').innerText);
  if (rong !== 'Không có dữ liệu để in.') { loi++; console.log('LỖI bản in rỗng: ' + rong); } else console.log('OK  bản in rỗng giữ tiếng Việt'); await dongTat();

  /* 5) trả lại tiếng Việt: câu mới mở ra phải là chữ gốc */
  await page.click('[data-shell-lang]'); await cho();
  await page.evaluate(() => { toast('Đã tạo lớp', 'success'); showRedAlert(); openPrintView({ title: 'Z', bodyHtml: '<p>x</p>' }); });
  await cho();
  const vn = await page.evaluate(() => [document.querySelector('#toastContainer p').innerText, document.getElementById('gxBigDialogConfirm').innerText, document.querySelector('#gxPrintView .no-print button').innerText.trim()]);
  const vnOk = vn[0] === 'Đã tạo lớp' && vn[1] === 'XÁC NHẬN XÓA HOÀN TOÀN' && /Quay lại/.test(vn[2]);
  if (!vnOk) loi++; console.log((vnOk ? 'OK  ' : 'LỖI ') + 'tiếng Việt giữ nguyên chữ gốc ' + JSON.stringify(vn));
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
