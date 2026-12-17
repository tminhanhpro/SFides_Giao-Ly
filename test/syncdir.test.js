/* 7.3 — thư mục chung: chỉ đụng tới tệp .sfides, ghi nguyên tử, chặn tên lạ. */
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), SD = require('../src/main/syncdir.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sfd-')), cfg = path.join(tmp, 'cfg', 'sync-folder.json'), shared = path.join(tmp, 'Drive');
fs.mkdirSync(shared);
let s = SD.create(cfg);
assert.strictEqual(s.get(), ''); assert.throws(() => s.list(), /Chưa chọn/);
assert.throws(() => s.set(path.join(tmp, 'khong-co')));
s.set(shared); assert.strictEqual(SD.create(cfg).get(), shared, 'nhớ thư mục sau khi mở lại');
assert.strictEqual(s.write('sfides-a.sfides', new Uint8Array([1, 2, 3])), 3);
fs.writeFileSync(path.join(shared, 'ghi-chu.txt'), 'x'); fs.writeFileSync(path.join(shared, 'sfides-rong.sfides'), '');
fs.writeFileSync(path.join(shared, 'sfides-b.sfides.tmp-1'), 'dở');
assert.deepStrictEqual(s.list().map(x => x.name), ['sfides-a.sfides'], 'bỏ qua tệp lạ, tệp rỗng, tệp tạm');
assert.deepStrictEqual(Array.from(s.read('sfides-a.sfides')), [1, 2, 3]);
for (const bad of ['../x.sfides', 'a/b.sfides', 'x.txt', '', '..\\x.sfides', '.sfides']) { assert.throws(() => s.read(bad), /không hợp lệ/); assert.throws(() => s.write(bad, new Uint8Array(1)), /không hợp lệ/); }
s.write('sfides-a.sfides', new Uint8Array([9])); assert.deepStrictEqual(Array.from(s.read('sfides-a.sfides')), [9]);
assert(!fs.readdirSync(shared).some(n => n.includes('.tmp-') && n.startsWith('sfides-a')), 'không để lại tệp tạm');
/* remove: chỉ xóa được tệp thử của "Kiểm tra máy", không đụng tới gói đồng bộ thật */
s.write('kiem-tra-may-abc.sfides', new Uint8Array([1]));
assert.throws(() => s.remove('sfides-a.sfides'), /Chỉ được xóa tệp thử/); assert(fs.existsSync(path.join(shared, 'sfides-a.sfides')));
assert.throws(() => s.remove('kiem-tra-may-../x.sfides'), /không hợp lệ/);
s.remove('kiem-tra-may-abc.sfides'); assert(!fs.existsSync(path.join(shared, 'kiem-tra-may-abc.sfides'))); s.remove('kiem-tra-may-abc.sfides');
fs.rmSync(shared, { recursive: true }); assert.throws(() => s.list(), /không còn tồn tại/);
s.clear(); assert.strictEqual(SD.create(cfg).get(), '');
console.log('syncdir: tất cả test đạt'); process.exit(0);
