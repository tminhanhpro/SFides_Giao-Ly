/* 8.9.7.2 — giao diện Nhật ký đồng bộ: HTML các lần nhận gói + quyết định tự động, rỗng, giới hạn 50, escape, bản English đủ, nối vào khung thư mục chung, CSS chỉ dùng token. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const K = require('../src/renderer/js/sync-nhat-ky.js');
const win = { SfidesSyncUI: {}, SfidesSyncLog: K, SFIDES: { db: { state: {} } }, document: {} };
vm.runInNewContext(rd('src/renderer/js/sync-nhat-ky-ui.js'), { window: win });
const U = win.SfidesSyncUI; assert(typeof U.logSection === 'function' && typeof U.logHtml === 'function');
const T = n => new Date(2026, 11, n, 8, 5).toISOString();
const state = { tables: { profiles: [{ id: 'A', full_name: 'Cô <Lan>' }] }, meta: { sync: {
  runs: [{ t: T(6), from: 'db-x', by: 'A', source: 'auto', add: 2, update: 1, del: 0, conflict: 1, auto: 1, files: 0, denied: 3 }, { t: T(9), by: 'A', source: 'manual', add: 0, update: 4, del: 1, conflict: 0, auto: 0, files: 2, denied: 0 }],
  log: [{ t: T(6), from: 'db-x', table: 'giao_ly_hoc_vien', key: '1', label: 'HV <b>hai</b>', rule: 'glv-lop', pick: 'remote' }], peers: { 'db-x': { userId: 'A' } } } } };
const h = U.logHtml(K.build(state));
assert(h.indexOf('Các lần nhận gói') < h.indexOf('Quyết định tự động'));
assert(h.indexOf('2026-12-09') < h.indexOf('2026-12-06'), 'mới nhất trước'); assert(/2026-12-09 08:05/.test(h), 'giờ địa phương YYYY-MM-DD HH:MM');
assert(h.includes('Thêm 2, sửa 1, xóa 0, xung đột 1, tệp 0.') && h.includes('Thêm 0, sửa 4, xóa 1, xung đột 0, tệp 2.'));
assert(h.includes('Đã chặn 3 dòng ngoài quyền người gửi.') && h.includes('Đã tự xử lý 1 xung đột theo quy tắc.'));
assert(h.includes('Tự động') && h.includes('Bấm tay'));
assert(h.includes('Cô &lt;Lan&gt;') && !h.includes('Cô <Lan>') && h.includes('HV &lt;b&gt;hai&lt;/b&gt;') && !h.includes('<b>hai</b>'), 'tên và nhãn được escape');
assert(h.includes('<b data-no-i18n>Cô &lt;Lan&gt;</b>') && /<b data-no-i18n>2026-12-0\d 08:05<\/b>/.test(h), 'tên người và giờ không dịch');
assert(h.includes('Học viên') && h.includes('Dòng của lớp: bản của giáo lý viên được phân công') && h.includes('Lấy bản từ máy gửi'));
assert(!h.includes('Chưa có lần nhận gói nào.') && !h.includes('Chưa có quyết định tự động nào.'));
/* rỗng, người gửi không rõ, quá 50 */
const e = U.logHtml(K.build({ tables: {}, meta: {} })); assert(e.includes('Chưa có lần nhận gói nào.') && e.includes('Chưa có quyết định tự động nào.') && !e.includes('<ul'));
assert(U.logHtml(K.build({ tables: {}, meta: { sync: { runs: [{ t: T(3), add: 1 }] } } })).includes('Không rõ người gửi'));
const many = { tables: {}, meta: { sync: { runs: Array.from({ length: 60 }, (_, i) => ({ t: new Date(2026, 10, 1, 0, i).toISOString(), add: 1 })) } } };
const mh = U.logHtml(K.build(many, { limit: 200 })); assert.strictEqual((mh.match(/sync__log-item/g) || []).length, 50); assert(mh.includes('Hiển thị 50 mục gần nhất.'));
/* bản English: mọi câu hiển thị đều dịch được */
const strip = s => s.replace(/<b data-no-i18n>[\s\S]*?<\/b>|<span data-no-i18n>[\s\S]*?<\/span>/g, '|');
const texts = [...new Set([h, e, mh, U.logHtml(K.build({ tables: {}, meta: { sync: { runs: [{ t: T(3), add: 1 }] } } }))].flatMap(x => strip(x).split(/<[^>]+>/).map(t => t.replace(/&amp;|&lt;|&gt;/g, '').trim()).filter(Boolean)))].filter(t => t !== '|' && !/^[|\s]+$/.test(t));
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, miss = texts.filter(t => VI.test(t) && I.translate(t) === t);
assert.deepStrictEqual(miss, [], 'thiếu bản English: ' + miss.join(' | '));
const src = rd('src/renderer/js/sync-nhat-ky-ui.js'), btn = ['Xem nhật ký', 'Ẩn nhật ký', 'Nhật ký đồng bộ', 'Các lần nhận gói', 'Quyết định tự động'];
for (const t of btn.concat(['Xem lại những lần máy này nhận thay đổi từ máy khác: lúc nào, ai gửi, bao nhiêu dòng, dòng nào bị chặn và dòng nào được tự xử lý theo quy tắc.'])) { assert(src.includes(t), 'có chữ ' + t); assert.notStrictEqual(I.translate(t), t, 'dịch ' + t); }
for (const [vi, en] of [['Xem nhật ký', 'View log'], ['Ẩn nhật ký', 'Hide log'], ['Nhật ký đồng bộ', 'Sync log'], ['Thêm 1, sửa 2, xóa 0, xung đột 1, tệp 0.', 'Added 1, edited 2, deleted 0, conflicts 1, files 0.']]) assert.strictEqual(I.translate(vi), en);
/* nối dây + CSS */
const fol = rd('src/renderer/js/sync-folder-ui.js'), idx = rd('tools/build-index.js'), css = rd('src/renderer/css/components.css');
assert(/SfidesSyncUI\.logSection\(lg\)/.test(fol) && fol.indexOf('scheduleSection(sch)') < fol.indexOf('logSection(lg)'), 'Nhật ký nằm dưới Lịch');
const pos = n => idx.indexOf("'js/" + n + ".js'"); assert(pos('sync-lich-ui') < pos('sync-nhat-ky') && pos('sync-nhat-ky') < pos('sync-nhat-ky-ui') && pos('sync-nhat-ky-ui') < pos('app'), 'thứ tự script');
assert(rd('src/renderer/index.html').includes('js/sync-nhat-ky-ui.js'), 'index.html đã dựng lại');
assert(/aria-expanded/.test(src) && /aria-controls="sfLogBody"/.test(src) && /aria-labelledby/.test(src), 'nút mở/đóng có aria-expanded; danh sách có nhãn');
const c = css.slice(css.indexOf('8.9.7.2')); assert(/\.sync__log\b/.test(c) && /\.sync__log-list/.test(c) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(c), 'CSS 8.9.7.2 chỉ dùng token');
assert(rd('package.json').includes('node test/sync-nhat-ky-ui.test.js'), 'có trong npm test');
console.log('sync-nhat-ky-ui OK');
