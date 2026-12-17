// Test script tách bằng file HTML giả nhỏ + kiểm cú pháp mã đã tách
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const { extract } = require('../tools/extract.js');

const html = `<style>.a{}</style><script>tailwind.config = { x:1 }</script>
<!-- <section data-view="giaoly"> giả --><section data-view="giaoly"><section>con</section></section><section data-view="x"></section>
<script>window.b = 1; var s = '<section>';</script><script>window.a = 1;</script>`;
const mf = () => ({ view: 'giaoly', scripts: [{ out: 'a', def: 'a' }, { out: 'b', def: 'b' }], forbidden: ['\\.supabase\\.co'] });
const r = extract(html, mf());
assert.deepStrictEqual(r.report.scripts.map(s => s.file), ['b.js', 'a.js'], 'giữ thứ tự nguồn');
assert.strictEqual(r.files['views/giaoly.html'], '<section data-view="giaoly"><section>con</section></section>\n');
assert.throws(() => extract(html, { ...mf(), scripts: [{ out: 'z', def: '\\w+' }] }), /khớp 2 khối/);
assert.throws(() => extract(html.replace('window.a = 1;', 'window.a = "x.supabase.co";'), mf()), /máy chủ/);

const dir = path.join(__dirname, '..', 'src', 'renderer', 'js', 'giaoly');
for (const f of JSON.parse(fs.readFileSync(path.join(dir, 'order.json'), 'utf8')))
  new vm.Script(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: f });
console.log('extract: tất cả test đạt');
