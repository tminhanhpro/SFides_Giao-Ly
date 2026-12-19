/* SFides — baoloi.js: nút "Gởi báo lỗi". Dựng nội dung file lỗi (thông tin máy + nhật ký lỗi gần đây + kết quả Kiểm tra máy) và giữ địa chỉ hai nhóm hỗ trợ.
 * Chỉ dùng Node thuần để dễ kiểm thử. KHÔNG kèm mật khẩu, danh sách học viên hay dữ liệu lớp; trong nhật ký, chuỗi giống mật khẩu / khóa / mã dài bị thay bằng ***. */
'use strict';
const ZALO = 'https://zalo.me/g/g72qhzch04dsj2r3jimy';
const FACEBOOK = 'https://m.me/cm/KlmVGzh_yn_jODdU/?send_source=cm:copy_invite_link';
const HOPTODESK = 'https://www.hoptodesk.com/vi';
const LINKS = { zalo: ZALO, face: FACEBOOK, hoptodesk: HOPTODESK };
const MAX_LINES = 200, MAX_LEN = 600;

const REDACT = [
  [/(token|key|password|passwd|pin|mật khẩu|mat khau|khoá|khoa|khóa|secret)\s*[=:]\s*\S+/gi, '$1=***'],
  [/([?&](?:t|k|s|token|key)=)[^&\s]+/gi, '$1***'],
  [/\b[0-9a-fA-F]{24,}\b/g, '***']
];

/** Thay các chuỗi nhạy cảm trong một dòng nhật ký và cắt dòng quá dài. */
function clean(line) {
  let s = String(line == null ? '' : line);
  for (const [rx, to] of REDACT) s = s.replace(rx, to);
  return s.length > MAX_LEN ? s.slice(0, MAX_LEN) + '…' : s;
}
function cleanLines(a) { return (Array.isArray(a) ? a : []).slice(-MAX_LINES).map(clean); }
function pad(n) { return String(n).padStart(2, '0'); }
function suggestedName(d) { return 'SFides-bao-loi-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + '.txt'; }

/** Kết quả Kiểm tra máy do trang gửi sang: { camera: { st:'ok'|'fail'|'skip', why }, … } → các dòng chữ. */
function testLines(r) {
  const LB = { ok: 'Đạt', fail: 'Lỗi', skip: 'Bỏ qua' }, out = [];
  if (r && typeof r === 'object') for (const k of Object.keys(r).slice(0, 20)) {
    const v = r[k]; if (!v || typeof v !== 'object' || !LB[v.st]) continue;
    out.push(clean(k) + ': ' + LB[v.st] + (v.why ? ' (' + clean(v.why) + ')' : ''));
  }
  return out;
}

/** o = { time:Date, version, electron, chrome, node, platform, arch, os, lang, memMb, mainLog:[…], pageLog:[…], maytest:{…} } */
function build(o) {
  const L = [];
  L.push('SFides - báo lỗi');
  L.push('Thời gian: ' + o.time.toLocaleString('vi-VN') + ' (múi giờ UTC' + (o.time.getTimezoneOffset() <= 0 ? '+' : '-') + Math.abs(o.time.getTimezoneOffset() / 60) + ')');
  L.push('Phiên bản app: ' + o.version);
  L.push('Hệ điều hành: ' + o.platform + ' ' + (o.os || '') + ' · ' + o.arch);
  L.push('Electron: ' + o.electron + ' · Chrome: ' + o.chrome + ' · Node: ' + o.node);
  L.push('Ngôn ngữ app: ' + (o.lang === 'en' ? 'English' : 'Tiếng Việt'));
  if (o.memMb != null) L.push('Bộ nhớ app đang dùng: ' + o.memMb + ' MB');
  const t = testLines(o.maytest);
  L.push('', 'Kết quả Kiểm tra máy:');
  L.push(...(t.length ? t.map(x => '  ' + x) : ['  (chưa thử)']));
  const m = cleanLines(o.mainLog), p = cleanLines(o.pageLog);
  L.push('', 'Nhật ký lỗi của app (' + m.length + ' dòng gần nhất):');
  L.push(...(m.length ? m : ['(không có)']));
  if (p.length) { L.push('', 'Ghi chú từ trang (' + p.length + ' dòng):'); L.push(...p); }
  L.push('', 'File này KHÔNG kèm mật khẩu, danh sách học viên hay dữ liệu lớp của bạn.', 'Nhật ký có thể ghi tên tệp và đường dẫn thư mục trên máy.');
  return L.join('\r\n') + '\r\n';
}
module.exports = { ZALO, FACEBOOK, HOPTODESK, LINKS, clean, cleanLines, suggestedName, testLines, build };
