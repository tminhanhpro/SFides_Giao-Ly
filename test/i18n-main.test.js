'use strict';
/* 4.6.3 — menu và hộp thoại hệ thống của main.js: có bản Anh, tiếng Việt giữ nguyên văn, đổi ngôn ngữ qua IPC 'ui:lang'. */
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), acorn = require('acorn');
const NN = require('../src/main/ngon-ngu'), Menu = require('../src/main/menu'), DD = require('../src/main/datadir'), Store = require('../src/main/store'), SyncDir = require('../src/main/syncdir');
const src = f => path.join(__dirname, '..', 'src', 'main', f);
const VI = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;

/* 1) mọi chuỗi tiếng Việt trong main.js và menu.js là khóa của từ điển (kể cả khóa có "#ngữ-cảnh") */
function literals(file) {
  const out = [];
  (function walk(n) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Literal' && typeof n.value === 'string' && VI.test(n.value)) out.push(n.value);
    if (n.type === 'TemplateElement' && VI.test(n.value.cooked)) out.push(n.value.cooked);
    for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v); }
  })(acorn.parse(fs.readFileSync(src(file), 'utf8'), { ecmaVersion: 2022, sourceType: 'script' }));
  return out;
}
let dem = 0;
for (const f of ['main.js', 'menu.js', 'capnhat.js']) for (const s of literals(f)) { dem++; assert(Object.prototype.hasOwnProperty.call(NN.EN, s), f + ': chuỗi chưa có bản Anh: ' + JSON.stringify(s)); }
assert(dem >= 40, 'quét được quá ít chuỗi (' + dem + ')');
for (const [vi, en] of Object.entries(NN.EN)) { assert(!VI.test(en.replace(/→|Cài đặt Hệ thống/g, '')), 'bản Anh còn chữ Việt: ' + en); assert.notStrictEqual(en.trim(), '', vi); }

/* 2) tiếng Việt: nguyên văn (bỏ phần #ngữ-cảnh, thay {0}) */
const vi = NN.create('vi'), en = NN.create('en');
assert.strictEqual(vi.t('Thu nhỏ#xem'), 'Thu nhỏ'); assert.strictEqual(vi.t('Thu nhỏ#cua-so'), 'Thu nhỏ');
assert.strictEqual(vi.t('Đã sao lưu: {0}', 'thu-cong-1.json'), 'Đã sao lưu: thu-cong-1.json');
assert.strictEqual(vi.tr('Tệp quá lớn.'), 'Tệp quá lớn.');
assert.strictEqual(en.t('Thu nhỏ#xem'), 'Zoom out'); assert.strictEqual(en.t('Thu nhỏ#cua-so'), 'Minimize');
assert.strictEqual(en.t('Đã sao lưu: {0}', 'a.json'), 'Backed up: a.json');
assert.strictEqual(en.t('Câu chưa có'), 'Câu chưa có', 'không có bản Anh thì giữ tiếng Việt, không lỗi');
assert.strictEqual(en.t('Không sao lưu được'), 'Could not back up');

/* 3) menu: cùng cấu trúc ở hai ngôn ngữ, Anh không còn chữ Việt, Việt giữ đúng nhãn cũ */
const noop = () => { };
const build = (L, mac) => Menu.build({ t: L.t, mac, about: noop, backup: noop, openBackup: noop, openData: noop });
const flat = m => m.map(i => [i.label || '', i.role || i.type || '', ...(i.submenu ? flat(i.submenu) : [])]).flat(Infinity);
for (const mac of [false, true]) {
  const a = build(vi, mac), b = build(en, mac);
  const roles = t => JSON.stringify(t.map(function r(i) { return { role: i.role, type: i.type, click: !!i.click, sub: i.submenu && i.submenu.map(r) }; }));
  assert.strictEqual(roles(a), roles(b), 'cấu trúc menu phải y hệt ở hai ngôn ngữ (mac=' + mac + ')');
  for (const l of flat(b)) assert(!VI.test(l), 'menu English còn chữ Việt: ' + l);
  assert.deepStrictEqual(b.map(i => i.label), mac ? ['SFides', 'File', 'Edit', 'View', 'Window', 'Help'] : ['File', 'Edit', 'View', 'Help']);
  assert.deepStrictEqual(a.map(i => i.label), mac ? ['SFides', 'Tệp', 'Sửa', 'Xem', 'Cửa sổ', 'Trợ giúp'] : ['Tệp', 'Sửa', 'Xem', 'Trợ giúp']);
}
const w = build(vi, false), file = w[0].submenu;
assert.deepStrictEqual(file.filter(i => i.label).map(i => i.label), ['Sao lưu ngay', 'Mở thư mục sao lưu', 'Mở thư mục dữ liệu', 'Thoát']);
assert.strictEqual(w[2].submenu.find(i => i.role === 'zoomOut').label, 'Thu nhỏ');
assert.strictEqual(build(en, false)[2].submenu.find(i => i.role === 'zoomOut').label, 'Zoom out');
assert.strictEqual(build(en, true)[4].submenu.find(i => i.role === 'minimize').label, 'Minimize');

/* 4) thông báo dựng sẵn ở datadir / store / syncdir: dịch hết, giữ nguyên đường dẫn và tên tệp */
/* Không dùng os.tmpdir(): trên Windows đó là ...\AppData\Local\Temp nên DD.pick() trả về chế độ 'temp' thay vì 'fallback'. */
const sandbox = path.join(__dirname, '..', 'test-output'); fs.mkdirSync(sandbox, { recursive: true });
const tmp = fs.mkdtempSync(path.join(sandbox, 'sfmain-')), mk = n => { const d = path.join(tmp, n); fs.mkdirSync(d, { recursive: true }); return d; };
const defaultDir = mk('appdata/SFides'), base = { platform: 'win32', packaged: true, env: {}, defaultDir };
const warnTemp = DD.pick({ ...base, env: { PORTABLE_EXECUTABLE_DIR: 'C:\\Users\\An\\AppData\\Local\\Temp\\Rar$EXa1.2' }, execPath: 'C:\\x\\SFides.exe' }).warning;
const file0 = path.join(tmp, 'la-tep'); fs.writeFileSync(file0, 'x');
const warnFallback = DD.pick({ ...base, execPath: path.join(file0, 'SFides.exe') }).warning;
const oldDir = mk('old'), newDir = mk('new'); fs.writeFileSync(path.join(oldDir, 'data.json'), '{"tables":{}}');
const warnMoved = DD.migrate({ dir: newDir, legacy: oldDir });
const sd = mk('store'), st = Store.create(sd, () => new Date(2026, 11, 17));
fs.writeFileSync(path.join(sd, 'data.json'), '{"tables":{}}'); st.load(); st.save('{"tables":{"a":1}}');
fs.writeFileSync(path.join(sd, 'data.json'), 'hỏng{'); const warnBad = st.load().warning;
fs.rmSync(path.join(sd, 'data.json')); const warnLost = st.load().warning;
const sd2 = mk('store2'), st2 = Store.create(sd2); fs.writeFileSync(path.join(sd2, 'data.json'), 'xx');
let errNoBackup = ''; try { st2.load(); } catch (e) { errNoBackup = e.message; }
let errSave = ''; try { st.save('không phải json'); } catch (e) { errSave = e.message; }
const sy = SyncDir.create(path.join(tmp, 'sync-folder.json')); let errSync = ''; try { sy.list(); } catch (e) { errSync = e.message; }
const gone = path.join(tmp, 'da-xoa'); fs.writeFileSync(path.join(tmp, 'sync-folder.json'), JSON.stringify({ dir: gone }));
let errGone = ''; try { SyncDir.create(path.join(tmp, 'sync-folder.json')).list(); } catch (e) { errGone = e.message; }
const mau = { warnTemp, warnFallback, warnMoved, warnBad, warnLost, errNoBackup, errSave, errSync, errGone };
for (const [k, v] of Object.entries(mau)) { assert(VI.test(v), k + ': mẫu thử phải là tiếng Việt, được ' + JSON.stringify(v)); assert.strictEqual(vi.tr(v), v, k + ': tiếng Việt giữ nguyên văn'); const e = en.tr(v); assert(!VI.test(e), k + ': còn chữ Việt: ' + e); }
assert(en.tr(warnTemp).includes('Rar$EXa1.2') && en.tr(warnTemp).includes(defaultDir) && /WinRAR/.test(en.tr(warnTemp)));
assert(en.tr(warnFallback).startsWith('SFides cannot write to the folder ') && en.tr(warnFallback).includes(defaultDir));
assert(en.tr(warnMoved).includes(oldDir) && en.tr(warnMoved).includes(newDir) && /^Old data was copied from /.test(en.tr(warnMoved)));
assert(/^The data file was corrupted\. It was restored from the backup sfides-2026-12-17\.json\. The corrupted file was kept as: data\.hong-\d+\.json$/.test(en.tr(warnBad)), en.tr(warnBad));
assert(/^The data file was missing\. It was restored from the backup sfides-2026-12-17\.json\.$/.test(en.tr(warnLost)), en.tr(warnLost));
assert.strictEqual(en.tr(errNoBackup), 'The data file is corrupted and there is no usable backup. Folder: ' + sd2);
assert.strictEqual(en.tr(errSave), 'The data to save is not valid.');
assert.strictEqual(en.tr(errSync), 'No shared folder chosen.');
assert.strictEqual(en.tr(errGone), 'The shared folder no longer exists: ' + gone);
assert.strictEqual(en.tr('Tệp dữ liệu bị mất. Đã khôi phục từ bản sao lưu a.b.json.'), 'The data file was missing. It was restored from the backup a.b.json.');
assert.strictEqual(en.tr('ENOSPC: no space left on device'), 'ENOSPC: no space left on device', 'lỗi hệ thống giữ nguyên');
/* thông báo ghép nhiều đoạn (pending = cảnh báo thư mục + chép dữ liệu + khôi phục) dịch từng đoạn */
assert(!VI.test(en.tr([warnTemp, warnMoved, warnLost].join('\n\n'))));

/* 5) ngôn ngữ ban đầu đọc từ dữ liệu; set() chỉ báo "đổi" khi thật sự đổi và hợp lệ */
assert.strictEqual(NN.fromData('{"tables":{},"meta":{"ui":{"lang":"en"}}}'), 'en');
for (const bad of ['{"tables":{}}', '{"meta":{"ui":{"lang":"fr"}}}', 'không phải json', '', null]) assert.strictEqual(NN.fromData(bad), 'vi');
fs.writeFileSync(path.join(tmp, 'd.json'), '{"tables":{},"meta":{"ui":{"lang":"en"}}}');
assert.strictEqual(NN.fromFile(path.join(tmp, 'd.json')), 'en'); assert.strictEqual(NN.fromFile(path.join(tmp, 'khong-co.json')), 'vi');
const L = NN.create('vi'); assert.strictEqual(L.set('en'), true); assert.strictEqual(L.set('en'), false); assert.strictEqual(L.set('fr'), false); assert.strictEqual(L.set(undefined), false); assert.strictEqual(L.lang(), 'en'); assert.strictEqual(L.set('vi'), true);

/* 6) nối dây: preload gửi 'ui:lang'; main nghe, kiểm nguồn, dựng lại menu; i18n.js báo mỗi lần áp dụng; main đọc ngôn ngữ trước khi mở dữ liệu */
const pre = fs.readFileSync(src('preload.js'), 'utf8'), main = fs.readFileSync(src('main.js'), 'utf8'), i18n = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'js', 'i18n.js'), 'utf8');
assert(/exposeInMainWorld\('sfLang', \{ set: lang => ipcRenderer\.send\('ui:lang', lang\) \}\)/.test(pre), 'preload phải đưa window.sfLang.set');
assert(/ipcMain\.on\('ui:lang'[^\n]*trusted\(e\)[^\n]*L\.set\(lang\)[^\n]*Menu\.setApplicationMenu\(menu\(\)\)/.test(main), 'main phải nghe ui:lang, kiểm nguồn và dựng lại menu');
assert(/L\.set\(NgonNgu\.fromFile\(/.test(main) && main.indexOf('NgonNgu.fromFile') < main.indexOf('DataDir.migrate(dataDir)'), 'main phải đọc ngôn ngữ trước khi mở dữ liệu (để lỗi mở dữ liệu cũng đúng ngôn ngữ)');
assert(/win\.sfLang && typeof win\.sfLang\.set==='function'/.test(i18n) && /win\.sfLang\.set\(lang\(\)\)/.test(i18n));
for (const bo of ['showMessageBox', 'showMessageBoxSync', 'showErrorBox', 'showOpenDialog']) for (const m of main.matchAll(new RegExp(bo + '\\(([^;]*)', 'g'))) assert(!/['"][^'"]*[àáảãạăâèéêìíòóôơùúưỳýđ][^'"]*['"]/i.test(m[1].replace(/L\.t\('[^']*'[^)]*\)/g, '')), bo + ' còn chuỗi Việt chưa qua L.t: ' + m[1].slice(0, 80));
console.log('i18n-main: tất cả test đạt (' + dem + ' chuỗi quét, ' + Object.keys(mau).length + ' thông báo dựng sẵn)');
