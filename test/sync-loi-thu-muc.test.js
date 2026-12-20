/* 8.9.7.4b — nhận ra loại lỗi thư mục chung từ câu chữ (kể cả bị bọc IPC / có tên tệp đứng trước) + lời giải thích đủ, câu mở đầu khớp main/syncdir.js. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const E = require('../src/renderer/js/sync-loi-thu-muc.js'), SD = require('../src/main/syncdir.js');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

/* 1) câu mở đầu giống hệt main (nếu main đổi câu mà quên đây → test hỏng) */
assert.deepStrictEqual(E.PREFIX, SD.MSG, 'PREFIX phải trùng main/syncdir.js MSG');
assert.strictEqual(E.NONE, 'Chưa chọn thư mục chung.');

/* 2) mỗi loại: nhận đúng, lấy đúng đường dẫn, có tiêu đề + ít nhất một gợi ý */
const P = 'G:\\My Drive\\SFides';
for (const k of Object.keys(SD.MSG)) {
  for (const wrap of [s => s, s => "Error invoking remote method 'syncdir:list': Error: " + s, s => 'sfides-ab12.sfides: ' + s, s => "Error invoking remote method 'syncdir:read': " + s]) {
    const c = E.classify(new Error(wrap(SD.MSG[k] + P)));
    assert.strictEqual(c.kind, k, k + ' nhận đúng'); assert.strictEqual(c.path, P, k + ' lấy đúng đường dẫn'); assert(c.known);
    assert(c.title && c.hints.length >= 1 && c.hints.every(h => h.length > 10), k + ' có giải thích');
  }
}
assert.strictEqual(E.classify(new Error("Error invoking remote method 'syncdir:list': Error: Chưa chọn thư mục chung.")).kind, 'none');
assert.strictEqual(E.classify('Chưa chọn thư mục chung.').kind, 'none');
/* chuỗi nhiều lỗi nối bằng "; " (kết quả Đồng bộ ngay) → lấy đường dẫn của lỗi đầu */
assert.strictEqual(E.classify('a.sfides: ' + SD.MSG.gone + P + '; b.sfides: ' + SD.MSG.gone + P).path, P);

/* 3) loại Drive ngắt có lời khuyên riêng: kiểm tra mạng / ứng dụng Drive / cắm lại */
const off = E.classify(SD.MSG.offline + P); assert(/Drive/.test(off.title) && /ngắt/.test(off.title)); assert(off.hints.some(h => /ứng dụng Google Drive/.test(h)) && off.hints.some(h => /USB/.test(h)) && /Kiểm tra lại/.test(off.hints.join(' ')));
assert(/an toàn/.test(off.reassure), 'trấn an: dữ liệu trên máy không mất');
assert(E.classify(SD.MSG.gone + P).hints.some(h => /Chọn thư mục/.test(h)), 'gone: hướng dẫn chọn lại thư mục');
assert(/dung lượng/.test(E.classify(SD.MSG.full + P).hints.join(' ')));
assert(/quyền/.test(E.classify(SD.MSG.denied + P).hints.join(' ')));
assert(/quyền chỉnh sửa/.test(E.classify(SD.MSG.readonly + P).hints.join(' ')));

/* 4) mã lỗi hệ điều hành lọt qua (chưa được main bọc) vẫn nhận ra, nhưng known = true chỉ vì nhận được loại */
for (const [raw, k] of [['EIO: i/o error, scandir', 'offline'], ['ENOSPC: no space left on device', 'full'], ['EACCES: permission denied', 'denied'], ['EBUSY: resource busy', 'busy'], ['ENOENT: no such file', 'gone']]) assert.strictEqual(E.classify(new Error(raw)).kind, k, raw);

/* 5) lỗi khác (gói hỏng, tên tệp…) KHÔNG bị coi là lỗi thư mục */
for (const m of ['Tệp không phải gói đồng bộ SFides.', 'Tên tệp không hợp lệ.', 'Tệp quá lớn.', 'Mật khẩu sai', '', null, undefined]) {
  const c = E.classify(m); assert.strictEqual(c.kind, 'other', String(m)); assert.strictEqual(E.isFolderProblem(c.kind), false); assert.strictEqual(E.isFolderProblem(m), false);
}
assert.strictEqual(E.brief('Tệp quá lớn.'), 'Tệp quá lớn.', 'lỗi lạ: giữ nguyên câu gốc');
assert.strictEqual(E.isFolderProblem(new Error(SD.MSG.offline + P)), true); assert.strictEqual(E.isFolderProblem('offline'), true);
assert(E.brief(SD.MSG.offline + P).startsWith(E.INFO.offline.title + '. '));

/* 6) trả bản sao (sửa kết quả không làm hỏng bảng gốc) */
const a = E.classify(SD.MSG.gone + P); a.hints.push('x'); assert.strictEqual(E.classify(SD.MSG.gone + P).hints.length, E.INFO.gone.hints.length);

/* 7) nối dây: có trong index.html và build-index.js, đứng trước sync-folder-ui.js */
const idx = rd('src/renderer/index.html'), bi = rd('tools/build-index.js');
assert(idx.includes('js/sync-loi-thu-muc.js') && bi.includes("'js/sync-loi-thu-muc.js'"), 'đã nối vào index.html và build-index.js');
assert(idx.indexOf('js/sync-loi-thu-muc.js') < idx.indexOf('js/sync-folder-ui.js'), 'nạp trước sync-folder-ui.js');
/* 8) mọi tiêu đề / gợi ý / câu trấn an đều có bản English; câu lỗi của main dịch giữ nguyên đường dẫn và tên tệp (kể cả bị bọc IPC) */
{
  const vm = require('vm'), I = require('../src/renderer/js/i18n.js'), VI = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src/renderer/js/i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
  for (const k of E.KINDS) {
    const inf = E.INFO[k];
    for (const t of [inf.title].concat(inf.hints, inf.reassure ? [inf.reassure] : [])) { const en = I.translate(t); assert.notStrictEqual(en, t, 'chưa dịch: ' + t); assert(!VI.test(en), 'còn chữ Việt: ' + en); }
  }
  for (const k of Object.keys(SD.MSG)) for (const w of [s => s, s => "Error invoking remote method 'syncdir:list': Error: " + s, s => 'a.sfides: ' + s]) {
    const en = I.translate(w(SD.MSG[k] + 'G:\\\\Drive')); assert(!VI.test(en), k + ': ' + en); assert(en.endsWith('G:\\\\Drive'), k + ' giữ đường dẫn: ' + en);
    if (w(' ').startsWith('a.sfides')) assert(en.startsWith('a.sfides: '), k + ' giữ tên tệp: ' + en);
  }
}
console.log('sync-loi-thu-muc: tất cả test đạt'); process.exit(0);
