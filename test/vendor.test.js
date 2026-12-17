// Kiểm logic chép thư viện bằng node_modules giả (không cần mạng)
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const { copyAll, JS, FONTS } = require('../tools/vendor.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sf-')), nm = path.join(tmp, 'nm'), out = path.join(tmp, 'out');
const put = (p, t) => { const f = path.join(nm, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
assert.throws(() => copyAll(nm, out), /Thiếu tệp thư viện/);
JS.forEach(([from]) => put(from, '//'));
for (const [f, ws] of Object.entries(FONTS)) for (const w of ws) {
  put('@fontsource/' + f + '/' + w + '.css', '@font-face{src:url(./files/' + f + w + '.woff2)}');
  put('@fontsource/' + f + '/files/' + f + w + '.woff2', 'x');
}
copyAll(nm, out);
JS.forEach(([, to]) => assert(fs.existsSync(path.join(out, to)), to));
assert.strictEqual(fs.readdirSync(path.join(out, 'fonts', 'files')).length, 8);
fs.rmSync(tmp, { recursive: true, force: true });
console.log('vendor: tất cả test đạt');
