/* electron-builder afterPack: macOS chưa có chứng chỉ Apple Developer → ký "ad-hoc" để bản Apple Silicon (arm64) mở được.
 * (Bản không ký hoàn toàn trên arm64 bị macOS báo "đã hỏng"; ký ad-hoc thì chỉ cần bấm chuột phải → Mở ở lần đầu.) */
'use strict';
const { execFileSync } = require('child_process'), path = require('path');
exports.default = async function (ctx) {
  if (ctx.electronPlatformName !== 'darwin') return;
  const app = path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + '.app');
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
  console.log('Đã ký ad-hoc:', app);
};
