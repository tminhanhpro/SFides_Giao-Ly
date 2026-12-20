#!/usr/bin/env node
/* In ra số phiên bản của lần phát hành tới (dùng trong .github/workflows/release.yml).
 * Lấy số lớn nhất giữa "version" trong package.json và các tag vX.Y.Z đã có:
 *  · package.json lớn hơn mọi tag (bạn tự nâng bản lớn/nhỏ)  → dùng đúng số đó;
 *  · ngược lại → tag lớn nhất, tăng số cuối (patch) thêm 1.
 * Dùng được cả khi chạy tay: node tools/next-version.js */
'use strict';
const { execSync } = require('child_process'), path = require('path');
const parse = s => String(s).replace(/^v/, '').split('.').map(Number);
const cmp = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
function next(pkgVersion, tagList) {
  const tags = tagList.filter(t => /^v\d+\.\d+\.\d+$/.test(t)).map(parse).sort(cmp);
  const pkg = parse(pkgVersion), top = tags[tags.length - 1];
  const n = (!top || cmp(pkg, top) > 0) ? pkg : [top[0], top[1], top[2] + 1];
  return n.join('.');
}
module.exports = { next };
if (require.main === module) {
  let tags = []; try { tags = execSync('git tag -l "v*"', { cwd: path.join(__dirname, '..'), encoding: 'utf8' }).split(/\r?\n/).map(s => s.trim()).filter(Boolean); } catch (_) {}
  process.stdout.write(next(require('../package.json').version, tags) + '\n');
}
