#!/usr/bin/env node
/* 4.6.1 — alert/confirm/prompt của trình duyệt phải hiện bằng ngôn ngữ đang chọn (câu gốc trong mã vẫn tiếng Việt).
 * Gọi đúng các câu có trong mã, ở English rồi ở Việt; dữ liệu (tên) giữ nguyên.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-hopthoai-goc.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0;
const CAU = [
  ['alert', 'Không tải được học viên.'],
  ['confirm', 'Lớp đã có học viên cùng họ tên và ngày sinh. Vẫn thêm?'],
  ['confirm', 'Xoá mục "Ăn Sáng"?'],
  ['confirm', '🚨 XÁC NHẬN BÁO THIẾU cho em "Lê Văn Sáng" — sẽ gửi cảnh báo khẩn ngay cho Ban Tổ Chức. Tiếp tục?'],
  ['confirm', 'Xoá việc "Dọn Sáng"?'],
  ['confirm', 'Xoá dòng "Mua nước Sáng" (50.000đ)? Không thể hoàn tác.'],
  ['confirm', 'Xoá vĩnh viễn ảnh/video này khỏi thư viện?'],
  ['confirm', 'Ngưng khảo sát "Khảo sát Sáng"? Kết quả cũ vẫn được giữ để xem — có thể tạo khảo sát mới sau khi ngưng.'],
  ['confirm', 'Xoá lịch học Thứ Hai lúc 08:00 ?'],
  ['confirm', 'Xoá vĩnh viễn 3 câu hỏi đã chọn?'],
  ['confirm', 'Xoá câu hỏi này?'],
  ['confirm', 'Xoá loại chứng nhận "Rước Lễ Sáng"?'],
  ['confirm', 'Xoá Trần Sáng khỏi lớp? Toàn bộ điểm danh và điểm sẽ mất.'],
  ['confirm', 'Khoá sổ điểm HK1? Sau khi khoá sẽ không nhập/sửa điểm kỳ này được nữa.'],
  ['confirm', 'Mở khoá sổ điểm HK2 để tiếp tục nhập điểm?'],
  ['prompt', 'Không tải được học viên.']
];
const DATA = ['50.000đ', 'Ăn Sáng', 'Lê Văn Sáng', 'Dọn Sáng', 'Mua nước Sáng', 'Khảo sát Sáng', 'Rước Lễ Sáng', 'Trần Sáng'];
(async () => {
  const { browser, page, errors } = await khoiDong();
  const got = [];
  page.on('dialog', d => got.push(d.message()));
  const chay = () => page.evaluate(c => { for (const [k, m] of c) window[k](m); }, CAU);
  const cho = () => page.waitForTimeout(400);
  const lang = () => page.evaluate(() => document.documentElement.lang);
  if ((await lang()) !== 'en') { await page.click('[data-shell-lang]'); await cho(); }
  got.length = 0; await chay();
  const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
  if (got.length !== CAU.length) { loi++; console.log('LỖI số hộp thoại ' + got.length + ' ≠ ' + CAU.length); }
  got.forEach((m, i) => {
    const sach = DATA.reduce((x, d) => x.split(d).join(''), m);
    const hong = VI.test(sach) || m === CAU[i][1];
    if (hong) loi++;
    console.log((hong ? 'LỖI ' : 'OK  ') + CAU[i][0] + ': ' + m);
  });
  const giu = got.filter((m, i) => DATA.some(d => CAU[i][1].includes(d) && !m.includes(d)));
  if (giu.length) { loi++; console.log('LỖI dữ liệu bị dịch/mất: ' + JSON.stringify(giu)); }
  await page.click('[data-shell-lang]'); await cho();
  got.length = 0; await chay();
  const vnOk = got.length === CAU.length && got.every((m, i) => m === CAU[i][1]);
  if (!vnOk) { loi++; console.log('LỖI ở tiếng Việt câu hỏi phải giữ nguyên'); } else console.log('OK  tiếng Việt giữ nguyên câu gốc');
  if (errors.length) { loi++; console.log('LỖI trang ' + errors.join(' | ')); }
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
