// Mã đã tách không được đòi thêm tên toàn cục ngoài danh sách hợp đồng
const assert = require('assert'), path = require('path');
const { run } = require('../tools/deps.js');
const want = require('../tools/core-contract.json').globals;
const got = run(path.join(__dirname, '..', 'src', 'renderer')).globals.map(g => g.name);
assert.deepStrictEqual(got, want, 'Danh sách phụ thuộc thay đổi — cập nhật core.js và core-contract.json');
console.log('deps: tất cả test đạt (' + got.length + ' tên cần core cung cấp)');
