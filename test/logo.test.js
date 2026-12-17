// Logo phải là PNG vuông, tối thiểu 512px (electron-builder mới tạo được biểu tượng Windows/macOS)
const assert = require('assert'), fs = require('fs'), path = require('path');
const b = fs.readFileSync(path.join(__dirname, '../assets/logo.png'));
assert.strictEqual(b.slice(1, 4).toString(), 'PNG', 'assets/logo.png phải là tệp PNG');
const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
assert(w === h && w >= 512, 'assets/logo.png phải vuông và từ 512px, hiện là ' + w + 'x' + h);
console.log('logo: tất cả test đạt');
