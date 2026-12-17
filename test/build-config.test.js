/* 8.1 — cấu hình đóng gói macOS: .dmg cho cả Intel (x64) và Apple Silicon (arm64), ký ad-hoc, workflow riêng. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), pkg = require('../package.json'), b = pkg.build;
const t = b.mac.target[0];
assert.strictEqual(t.target, 'dmg'); assert.deepStrictEqual(t.arch.sort(), ['arm64', 'x64']);
assert.strictEqual(b.mac.identity, null, 'chưa có chứng chỉ Apple → không ký thật');
assert(/arch/.test(b.dmg.artifactName), 'tên .dmg phải có ${arch} để hai bản không đè nhau');
assert.strictEqual(pkg.scripts['dist:mac'], 'electron-builder --mac --publish never');
assert(fs.existsSync(path.join(root, b.afterPack)), 'thiếu tệp afterPack');
const hook = require(path.join(root, b.afterPack)); assert.strictEqual(typeof hook.default, 'function');
(async () => { await hook.default({ electronPlatformName: 'win32' }); /* không làm gì trên Windows/Linux */
  const w = fs.readFileSync(path.join(root, '.github/workflows/build-mac.yml'), 'utf8');
  assert(/macos-latest/.test(w) && /npm run dist:mac/.test(w) && /dist\/\*\.dmg/.test(w) && /CSC_IDENTITY_AUTO_DISCOVERY/.test(w));
  assert(/windows-latest/.test(fs.readFileSync(path.join(root, '.github/workflows/build.yml'), 'utf8')), 'workflow Windows giữ nguyên');
  assert(b.files.includes('assets/logo.png') && b.icon === 'assets/logo.png');
  console.log('build-config: tất cả test đạt'); process.exit(0); })().catch(e => { console.error(e); process.exit(1); });
