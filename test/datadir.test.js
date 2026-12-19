/* Nơi lưu dữ liệu (Windows): bản cài → <thư mục cài>\data · bản chạy ngay → cạnh tệp .exe · macOS/phát triển → mặc định.
 * Cộng với tập lệnh NSIS: mặc định cài ổ D.. (không phải C), gỡ cài đặt không xóa thư mục data. */
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const DD = require('../src/main/datadir.js');
/* Không dùng os.tmpdir(): trên Windows (GitHub runner, máy người dùng) đó là ...\AppData\Local\Temp nên isTemp() coi mọi thư mục thử là thư mục tạm. */
const sandbox = path.join(__dirname, '..', 'test-output'); fs.mkdirSync(sandbox, { recursive: true });
const tmp = fs.mkdtempSync(path.join(sandbox, 'sfdd-')), mk = n => { const d = path.join(tmp, n); fs.mkdirSync(d, { recursive: true }); return d; };
const base = { platform: 'win32', packaged: true, env: {}, defaultDir: mk('appdata/SFides') };

/* bản cài đặt */
const inst = mk('D/SFides'), a = DD.pick({ ...base, execPath: path.join(inst, 'SFides.exe') });
assert.strictEqual(a.mode, 'installed'); assert.strictEqual(a.dir, path.join(inst, 'data')); assert(fs.existsSync(a.dir));
/* bản chạy ngay: electron-builder đặt PORTABLE_EXECUTABLE_DIR = thư mục chứa .exe (chương trình chạy từ thư mục tạm) */
const usb = mk('USB'), b = DD.pick({ ...base, env: { PORTABLE_EXECUTABLE_DIR: usb }, execPath: path.join(tmp, 'Temp/x/SFides.exe') });
assert.strictEqual(b.mode, 'portable'); assert.strictEqual(b.dir, path.join(usb, 'SFides-data'));
/* 0.4 — chạy từ thư mục tạm (WinRAR/7-Zip/Explorer): lưu vào AppData + báo, không ghi vào thư mục tạm */
for (const t of ['C:\\Users\\An\\AppData\\Local\\Temp\\Rar$EXa12345.678', 'C:\\Users\\An\\AppData\\Local\\Temp\\7zOA1B2C3D4', 'C:\\Users\\An\\AppData\\Local\\Temp\\Temp1_SFides.zip\\SFides', 'D:\\Rar$DIa123.45\\SFides', 'c:/users/an/appdata/local/temp/x']) {
  const w = DD.pick({ ...base, env: { PORTABLE_EXECUTABLE_DIR: t }, execPath: 'C:\\x\\SFides.exe', canWrite: () => { throw new Error('không được ghi thử vào thư mục tạm'); } });
  assert.strictEqual(w.mode, 'temp', t); assert.strictEqual(w.dir, base.defaultDir); assert.strictEqual(w.legacy, ''); assert(w.warning.includes('WinRAR') && w.warning.includes(base.defaultDir) && w.warning.includes(path.join(t, 'SFides-data')), 'cảnh báo phải nêu nguyên nhân + nơi lưu');
  assert.strictEqual(DD.migrate(w), '', 'chế độ tạm không chép dữ liệu');
}
assert.strictEqual(DD.pick({ ...base, env: {}, execPath: 'C:/Users/An/AppData/Local/Temp/Rar$EXa1.2/SFides.exe' }).mode, 'temp', 'bản cài chạy trong thư mục tạm');
assert.strictEqual(DD.pick({ ...base, env: { TEMP: 'E:\\Tam' }, execPath: 'E:/Tam/a/SFides.exe' }).mode, 'temp', 'theo biến môi trường TEMP');
assert.strictEqual(DD.pick({ ...base, env: { PORTABLE_EXECUTABLE_DIR: usb, TEMP: 'C:\\Users\\An\\AppData\\Local\\Temp' }, execPath: 'C:\\Users\\An\\AppData\\Local\\Temp\\1234\\SFides.exe' }).mode, 'portable', 'bản chạy ngay thật: .exe tạm nhưng thư mục chứa nó bình thường');
for (const ok of ['D:\\SFides', 'E:\\Tai Lieu\\Temperature\\SFides', 'C:\\Users\\An\\Desktop\\SFides', 'C:\\Rarity\\SFides']) assert(!DD.isTemp(ok, {}, ''), 'không phải thư mục tạm: ' + ok);
/* macOS, Linux, chạy khi phát triển: không đổi */
for (const o of [{ platform: 'darwin' }, { platform: 'linux' }, { packaged: false }]) {
  const c = DD.pick({ ...base, ...o, execPath: path.join(inst, 'SFides.exe') }); assert.strictEqual(c.dir, base.defaultDir); assert.strictEqual(c.mode, 'mac');
}
/* không ghi được → dùng tạm thư mục mặc định + cảnh báo nêu rõ đường dẫn */
const file = path.join(tmp, 'la-tep'); fs.writeFileSync(file, 'x');
const d = DD.pick({ ...base, execPath: path.join(file, 'SFides.exe') });
assert.strictEqual(d.mode, 'fallback'); assert.strictEqual(d.dir, base.defaultDir); assert(d.warning.includes(path.join(file, 'data')));
/* chuyển dữ liệu cũ: chép, không xóa bản cũ, không đè dữ liệu đã có */
fs.mkdirSync(path.join(base.defaultDir, 'files/lop'), { recursive: true }); fs.mkdirSync(path.join(base.defaultDir, 'backups'));
fs.writeFileSync(path.join(base.defaultDir, 'data.json'), '{"tables":{}}'); fs.writeFileSync(path.join(base.defaultDir, 'files/lop/a.png'), 'png'); fs.writeFileSync(path.join(base.defaultDir, 'backups/sfides-2026-12-01.json'), '{}');
assert(DD.migrate(a).includes('Đã chép dữ liệu cũ'));
for (const f of ['data.json', 'files/lop/a.png', 'backups/sfides-2026-12-01.json']) assert(fs.existsSync(path.join(a.dir, f)) && fs.existsSync(path.join(base.defaultDir, f)), f);
fs.writeFileSync(path.join(a.dir, 'data.json'), '{"moi":1}'); assert.strictEqual(DD.migrate(a), '', 'lần sau không chép nữa'); assert.strictEqual(fs.readFileSync(path.join(a.dir, 'data.json'), 'utf8'), '{"moi":1}');
assert.strictEqual(DD.migrate(DD.pick({ ...base, platform: 'darwin', execPath: '' })), '', 'cùng thư mục thì thôi');
assert.strictEqual(DD.migrate(DD.pick({ ...base, env: { PORTABLE_EXECUTABLE_DIR: mk('USB2') }, execPath: '', defaultDir: mk('trong/SFides') })), '', 'thư mục cũ không có dữ liệu thì thôi');

/* tập lệnh cài đặt */
const root = path.join(__dirname, '..'), pkg = require('../package.json'), nsh = fs.readFileSync(path.join(root, 'build/installer.nsh'), 'utf8');
assert.strictEqual(pkg.build.nsis.include, 'build/installer.nsh');
assert(nsh.includes('GetDriveTypeW') && /"DEFGHIJKLMNOPQRSTUVWXYZ"/.test(nsh) && !/"[A-Z]*C[A-Z]*" 1 \$1/.test(nsh), 'quét ổ từ D, bỏ ổ C');
assert(/IntCmp \$0 3/.test(nsh), 'chỉ lấy ổ cố định (loại ổ USB/CD/mạng)');
assert(/hasPerUserInstallation == "0"/.test(nsh) && /hasPerMachineInstallation == "0"/.test(nsh), 'nâng cấp phải giữ thư mục cũ');
assert(/StrCmp \$1 "data" /.test(nsh) && nsh.includes('customRemoveFiles'), 'gỡ cài đặt phải giữ thư mục data');
assert.strictEqual(pkg.build.nsis.deleteAppDataOnUninstall, false);
console.log('datadir: tất cả test đạt'); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(0);
