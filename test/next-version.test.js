/* Phiên bản tự tăng sau mỗi lần phát hành: tools/next-version.js + release.yml + tên tệp Install/Portable */
const assert = require('assert'), fs = require('fs'), path = require('path');
const { next } = require('../tools/next-version.js'), rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
assert.strictEqual(next('0.1.0', []), '0.1.0', 'chưa có tag → dùng package.json');
assert.strictEqual(next('0.1.0', ['v0.1.0']), '0.1.1', 'đã có tag → tăng patch');
assert.strictEqual(next('0.1.0', ['v0.1.0', 'v0.1.9', 'v0.1.10', 'v0.0.3']), '0.1.11', 'so số, không so chuỗi');
assert.strictEqual(next('0.2.0', ['v0.1.7']), '0.2.0', 'package.json cao hơn → giữ (tự nâng bản nhỏ/lớn)');
assert.strictEqual(next('0.2.0', ['v0.2.0', 'junk', 'v1', 'v0.2.0-beta']), '0.2.1', 'bỏ qua tag không đúng dạng');
const rel = rd('.github/workflows/release.yml'), pk = JSON.parse(rd('package.json')).build;
assert(rel.includes('tools/next-version.js') && (rel.match(/npm version /g) || []).length >= 2, 'release.yml tự tính + gán version cho cả Windows và macOS');
assert(pk.nsis.artifactName === 'SFides-Install-${version}.${ext}' && pk.portable.artifactName === 'SFides-Portable-${version}.${ext}', 'tên tệp Install / Portable');
assert(/SFides-Install-\*\.exe/.test(rel) && /SFides-Portable-\*\.exe/.test(rel) && !/CaiDat|ChayNgay/.test(rel), 'release.yml đăng đúng tên mới');
console.log('next-version: tất cả test đạt');
