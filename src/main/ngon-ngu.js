/* SFides — ngon-ngu.js (bước 4.6.3): ngôn ngữ Việt/Anh cho tiến trình chính (menu, hộp thoại hệ thống). Chỉ dùng Node, dễ kiểm thử.
 * Ngôn ngữ nằm trong dữ liệu app (meta.ui.lang, bước 1.3). Main đọc khi khởi động; trang báo lại khi người dùng bấm 🌐 (IPC 'ui:lang').
 *  · t('Khóa tiếng Việt {0}', a)  — chuỗi cố định của main.js / menu.js; khóa chính là câu tiếng Việt; "#ngữ-cảnh" cuối khóa chỉ để phân biệt hai chữ trùng nhau.
 *  · tr(thông báo)               — thông báo dựng sẵn ở nơi khác (datadir.js, store.js, syncdir.js): khớp nguyên câu hoặc theo mẫu, từng dòng.
 * Ở tiếng Việt cả hai trả lại nguyên văn. Lỗi gửi về trang (returnValue.error, IPC) KHÔNG dịch ở đây: từ điển của trang (i18n-tu-dien.js) đã có mẫu. */
'use strict';
const fs = require('fs');
const VALID = ['vi', 'en'];
const valid = l => VALID.indexOf(l) >= 0;

const EN = {
  /* lỗi trả về trang + thông báo của store/syncdir (cũng dùng cho tr) */
  'Tên tệp không hợp lệ.': 'Invalid file name.',
  'Nguồn không hợp lệ.': 'Invalid source.',
  'Dữ liệu cần lưu không hợp lệ.': 'The data to save is not valid.',
  'Chưa chọn thư mục chung.': 'No shared folder chosen.',
  'Không phải thư mục.': 'That is not a folder.',
  'Tệp quá lớn.': 'The file is too large.',
  'Chỉ được xóa tệp thử.': 'Only test files can be deleted.',
  /* hộp thoại hệ thống */
  'Không lưu được dữ liệu': 'Could not save the data',
  'Kiểm tra ổ đĩa còn chỗ trống và quyền ghi.': 'Check that the disk has free space and that you have write permission.',
  'Chọn thư mục chung (Google Drive / OneDrive / Dropbox)': 'Choose the shared folder (Google Drive / OneDrive / Dropbox)',
  'SFides không mở được dữ liệu': 'SFides could not open its data',
  'SFides chưa được dùng camera.': 'SFides is not allowed to use the camera yet.',
  'Mở Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Camera, bật SFides, rồi mở lại SFides.': 'Open System Settings → Privacy & Security → Camera, turn on SFides, then reopen SFides.',
  'Đóng': 'Close',
  'Lưu file báo lỗi': 'Save the error report',
  'Tệp văn bản': 'Text file',
  'Giới thiệu': 'About',
  'Quản lý lớp giáo lý, chạy ngoại tuyến.': 'Catechism class management, works offline.',
  'Đã sao lưu: {0}': 'Backed up: {0}',
  'Chưa có dữ liệu để sao lưu.': 'There is no data to back up yet.',
  'Không sao lưu được': 'Could not back up',
  /* menu */
  'Giới thiệu SFides': 'About SFides', 'Ẩn SFides': 'Hide SFides', 'Ẩn các ứng dụng khác': 'Hide Others', 'Hiện tất cả': 'Show All', 'Thoát SFides': 'Quit SFides',
  'Tệp': 'File', 'Sao lưu ngay': 'Back up now', 'Mở thư mục sao lưu': 'Open backup folder', 'Mở thư mục dữ liệu': 'Open data folder', 'Đóng cửa sổ': 'Close window', 'Thoát': 'Quit',
  'Sửa': 'Edit', 'Hoàn tác': 'Undo', 'Làm lại': 'Redo', 'Cắt': 'Cut', 'Sao chép': 'Copy', 'Dán': 'Paste', 'Chọn tất cả': 'Select all',
  'Xem': 'View', 'Tải lại': 'Reload', 'Phóng to': 'Zoom in', 'Thu nhỏ#xem': 'Zoom out', 'Cỡ gốc': 'Actual size', 'Toàn màn hình': 'Full screen', 'Thoát toàn màn hình': 'Exit full screen', 'Công cụ gỡ lỗi': 'Developer tools',
  'Cửa sổ': 'Window', 'Thu nhỏ#cua-so': 'Minimize', 'Phóng cửa sổ': 'Zoom', 'Đưa tất cả lên trước': 'Bring all to front',
  'Trợ giúp': 'Help',
  /* 8.8.7 — cập nhật tự động (capnhat.js) */
  'Kiểm tra bản cập nhật': 'Check for updates', 'Bạn đang dùng bản mới nhất ({0}).': 'You are using the latest version ({0}).',
  'Có bản mới {0}': 'A new version {0} is available',
  'Bạn đang dùng bản {0}. Tải về và cài đặt bây giờ? Dữ liệu của bạn được giữ nguyên.': 'You are using version {0}. Download and install it now? Your data is kept.',
  'Bạn đang dùng bản {0}. Mở trang tải để lấy bản mới?': 'You are using version {0}. Open the download page to get the new version?',
  'Cập nhật': 'Update', 'Để sau': 'Later', 'Mở trang tải': 'Open download page',
  'Đã tải xong bản {0}.': 'Version {0} has been downloaded.',
  'Khởi động lại SFides để cài đặt bản mới? Dữ liệu được sao lưu trước khi cài.': 'Restart SFides to install the new version? Your data is backed up before installing.',
  'Khởi động lại và cài': 'Restart and install', 'Cài khi thoát': 'Install on exit',
  'Không kiểm tra được bản cập nhật': 'Could not check for updates', 'Chưa có bản phát hành nào trên GitHub (hoặc kho đang để riêng tư).': 'No release has been published on GitHub yet (or the repository is private).', 'Bản chạy từ mã nguồn không tự cập nhật.': 'A development build does not update automatically.',
  /* câu dựng sẵn của datadir.js */
  'Hãy giải nén SFides ra một thư mục thường (ví dụ ổ D) rồi chạy từ đó; dữ liệu đã nhập sẽ tự chuyển sang.': 'Please extract SFides to a normal folder (for example drive D) and run it from there; the data you have entered will be moved over automatically.',
  'Hãy cài lại vào thư mục bạn có quyền ghi (ví dụ ổ D) hoặc chép tệp .exe sang thư mục khác.': 'Please reinstall into a folder you have write access to (for example drive D), or copy the .exe file to another folder.',
  'Bản cũ được giữ nguyên; chỉ xóa khi bạn chắc chắn không cần nữa.': 'The old copy is kept; delete it only when you are sure you no longer need it.'
};

/* Thông báo có phần thay đổi (đường dẫn, tên tệp): khớp từng dòng. */
const PATTERNS = [
  [/^SFides đang chạy từ thư mục tạm \((.*)\), thường do mở thẳng tệp \.exe từ trong WinRAR\/7-Zip\.$/, 'SFides is running from a temporary folder ($1), usually because the .exe file was opened directly from inside WinRAR/7-Zip.'],
  [/^Thư mục tạm sẽ bị xóa nên dữ liệu được lưu ở (.*) để không bị mất\.$/, 'The temporary folder will be deleted, so your data is stored in $1 to keep it safe.'],
  [/^SFides không ghi được vào thư mục (.*)\.$/, 'SFides cannot write to the folder $1.'],
  [/^Dữ liệu tạm thời được lưu ở (.*)\.$/, 'Your data is temporarily stored in $1.'],
  [/^Đã chép dữ liệu cũ từ (.*)$/, 'Old data was copied from $1'],
  [/^sang (.*)\.$/, 'to $1.'],
  [/^Tệp dữ liệu bị (hỏng|mất)\. Đã khôi phục từ bản sao lưu (.+?)\.(?: Tệp hỏng được giữ lại: (.+))?$/,
    (m, why, bak, kept) => 'The data file was ' + (why === 'hỏng' ? 'corrupted' : 'missing') + '. It was restored from the backup ' + bak + '.' + (kept ? ' The corrupted file was kept as: ' + kept : '')],
  [/^Tệp dữ liệu bị hỏng và không có bản sao lưu dùng được\. Thư mục: (.*)$/, 'The data file is corrupted and there is no usable backup. Folder: $1'],
  [/^Thư mục chung không còn tồn tại: (.*)$/, 'The shared folder no longer exists: $1'],
  [/^Không truy cập được thư mục chung — ổ đĩa hoặc Google Drive \/ OneDrive \/ Dropbox có thể đang ngắt kết nối hoặc chưa sẵn sàng: (.*)$/, 'The shared folder cannot be reached — the drive or Google Drive / OneDrive / Dropbox may be disconnected or not ready: $1'],
  [/^Không có quyền truy cập thư mục chung: (.*)$/, 'No permission to access the shared folder: $1'],
  [/^Thư mục chung chỉ cho đọc, không ghi được: (.*)$/, 'The shared folder is read-only and cannot be written to: $1'],
  [/^Ổ đĩa chứa thư mục chung đã hết chỗ trống: (.*)$/, 'The drive holding the shared folder is out of free space: $1'],
  [/^Thư mục chung đang bận hoặc bị khóa, hãy thử lại sau ít phút: (.*)$/, 'The shared folder is busy or locked; try again in a few minutes: $1'],
  [/^Đường dẫn thư mục chung không còn là một thư mục: (.*)$/, 'The shared folder path is no longer a folder: $1'],
  [/^Tệp không còn trong thư mục chung \(Drive có thể đang đồng bộ\): (.*)$/, 'The file is no longer in the shared folder (Drive may still be syncing): $1']
];

const ctxless = k => String(k).replace(/#.*$/, '');
const fmt = (s, a) => s.replace(/\{(\d+)\}/g, (m, i) => (+i < a.length ? String(a[+i]) : m));
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const BY_VI = {};
for (const k of Object.keys(EN)) if (k.indexOf('#') < 0) BY_VI[k] = EN[k];

function fromData(text) {
  try { const l = JSON.parse(text).meta.ui.lang; return valid(l) ? l : 'vi'; } catch (_) { return 'vi'; }
}
function fromFile(file) { try { return fromData(fs.readFileSync(file, 'utf8')); } catch (_) { return 'vi'; } }

function create(initial) {
  let cur = valid(initial) ? initial : 'vi';
  function line(s) {
    if (has(BY_VI, s)) return BY_VI[s];
    for (const [re, to] of PATTERNS) if (re.test(s)) return s.replace(re, to);
    return s;
  }
  return {
    lang: () => cur,
    /* → true nếu ngôn ngữ thật sự đổi */
    set(l) { if (!valid(l) || l === cur) return false; cur = l; return true; },
    t(key, ...args) {
      const vi = fmt(ctxless(key), args);
      return cur === 'en' && has(EN, key) ? fmt(EN[key], args) : vi;
    },
    tr(text) {
      const s = String(text == null ? '' : text);
      return cur === 'en' ? s.split('\n').map(line).join('\n') : s;
    }
  };
}
module.exports = { create, fromData, fromFile, EN, PATTERNS, VALID };
