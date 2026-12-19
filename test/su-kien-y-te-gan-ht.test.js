'use strict';
/* 7.3d3a — Sự Kiện › hộp Y Tế Khẩn Cấp + hộp Gán Huynh Trưởng (một em): .sf-modal qua SfidesModal; giữ id / logic. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const sk = fs.readFileSync(path.join(__dirname, '..', 'src/renderer/js/giaoly/15-su-kien.js'), 'utf8');
const y = sk.slice(sk.indexOf('async function openYteModal('), sk.indexOf('async function openAssignHtModal('));
const g = sk.slice(sk.indexOf('async function openAssignHtModal('), sk.indexOf('GÁN HUYNH TRƯỞNG HÀNG LOẠT'));
for (const [n, m, ids] of [['Y tế', y, ['skYteModal', 'skYteForm', 'skYteDiUng', 'skYteBenhLy', 'skYteThuoc', 'skYteSdt']], ['Gán HT', g, ['skHtModal', 'skHtSelect', 'skHtSave']]]) {
  for (const id of ids) assert(m.includes('"' + id + '"') || m.includes("'" + id + "'") || m.includes("id=" + '"' + id), n + ': giữ id #' + id);
  assert(/SfidesModal\.open\(box/.test(m) && /aria-modal/.test(m) && /aria-labelledby/.test(m), n + ': SfidesModal + role dialog');
  assert(/sf-modal__header/.test(m) && /sf-modal__body/.test(m) && /sf-modal__footer/.test(m), n + ': đầu/thân/chân');
  assert(/data-sk-close/.test(m) && /_saving/.test(m) && /aria-busy/.test(m), n + ': nút đóng + chặn bấm đôi');
  assert(!/bg-parish-|bg-black\/50|z-\[9500\]|text-\[1[0-9]px\]/.test(m), n + ': không còn Tailwind cũ');
}
assert(/giao_ly_su_kien_y_te/.test(y) && /upsert\(payload, \{onConflict:'thanh_vien_id'\}\)/.test(y) && /thong_tin_y_te/.test(y) && /sdt_khan_cap/.test(y), 'Y tế: giữ truy vấn upsert');
assert(/type="submit" form="skYteForm"/.test(y) && /catch\(ex\)/.test(y), 'Y tế: nút Lưu ở chân (form=), bắt lỗi bất ngờ');
assert(/huynh_truong_phu_trach_id: htId/.test(g) && /eq\('id', tvId\)/.test(g) && /role','huynh_truong'/.test(g), 'Gán HT: giữ truy vấn');
assert(/skHtErr/.test(g) && /aria-invalid/.test(g) && /sf-select/.test(g), 'Gán HT: lỗi dưới ô + sf-select');
assert(/\.skBtnAssignHT\[data-tv=/.test(g), 'Gán HT: trả tiêu điểm sau khi vẽ lại');
console.log('OK su-kien-y-te-gan-ht');
