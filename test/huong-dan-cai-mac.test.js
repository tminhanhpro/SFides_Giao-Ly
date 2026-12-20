// Hướng dẫn cài và chạy trên Mac phải khớp cấu hình build và menu thật
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const d = rd('docs/HUONG-DAN-CAI-MAC.md'), pk = require('../package.json').build;
assert(/SFides-macOS-\$\{version\}-\$\{arch\}\.\$\{ext\}/.test(pk.dmg.artifactName), 'tên tệp .dmg đổi: sửa hướng dẫn');
assert.deepStrictEqual(pk.mac.target[0].arch, ['x64', 'arm64']);
for (const k of ['SFides-macOS-<số phiên bản>-arm64.dmg', 'SFides-macOS-<số phiên bản>-x64.dmg', 'Giới thiệu về máy Mac này', 'Applications', 'Vẫn mở', 'Quyền riêng tư & Bảo mật',
  'xattr -dr com.apple.quarantine /Applications/SFides.app', '~/Library/Application Support/SFides', 'Tệp → Sao lưu ngay', 'Tệp → Mở thư mục dữ liệu', 'Trợ giúp → Kiểm tra bản cập nhật',
  'Thay thế', 'Option', 'Camera', 'CloudStorage', 'npm run dist:mac', 'xcode-select --install', 'Sự cố thường gặp', 'github.com/tminhanhpro/SFides_Giao-Ly/releases', 'Dong goi macOS'])
  assert(d.includes(k), 'hướng dẫn Mac thiếu: ' + k);
const repo = pk.publish[0]; assert(d.includes(repo.owner + '/' + repo.repo), 'địa chỉ GitHub phải khớp package.json');
const menu = rd('src/main/menu.js'); for (const l of ['Sao lưu ngay', 'Mở thư mục dữ liệu', 'Kiểm tra bản cập nhật', 'Thoát SFides']) assert(menu.includes("'" + l + "'"), 'menu không còn: ' + l);
assert(/xattr/.test(rd('docs/HUONG-DAN-MO-APP-LAN-DAU.md')) && rd('docs/HUONG-DAN-MO-APP-LAN-DAU.md').includes('HUONG-DAN-CAI-MAC.md'));
assert(rd('README.md').includes('HUONG-DAN-CAI-MAC.md'), 'README phải trỏ tới hướng dẫn Mac');
assert(/Alt\+|altKey/.test(rd('src/renderer/js/khung.js')) && /Digit/.test(rd('src/renderer/js/khung.js')), 'phím tắt Option+số dựa vào e.code');
console.log('huong-dan-cai-mac: tất cả test đạt');
