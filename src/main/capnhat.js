/* SFides — capnhat.js (8.8.7): kiểm tra và cập nhật bản mới từ GitHub Releases của tminhanhpro/SFides_Giao-Ly.
 *  · Windows, bản CÀI ĐẶT  → 'auto'  : electron-updater tải bản mới và cài (dữ liệu ở <thư mục cài>\data được giữ nguyên, xem build/installer.nsh)
 *  · Windows bản CHẠY NGAY (portable) và macOS (chưa ký số nên không tự cài được) → 'notify': hỏi rồi mở trang tải bản mới
 *  · chạy khi phát triển (chưa đóng gói) → 'off'
 * Không gọi Electron trực tiếp (nhận qua tham số) để kiểm thử được. */
'use strict';
const REPO = { owner: 'tminhanhpro', repo: 'SFides_Giao-Ly' };

function parseVer(v) { const m = String(v || '').trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)/); return m ? [+m[1], +m[2], +m[3]] : null; }
/* latest có MỚI HƠN cur không (so từng số; không đọc được số phiên bản thì coi là không) */
function newer(latest, cur) {
  const a = parseVer(latest), b = parseVer(cur); if (!a || !b) return false;
  for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] > b[i]; }
  return false;
}
function mode(o) {
  if (!o.packaged) return 'off';
  if (o.platform === 'win32' && !(o.env || {}).PORTABLE_EXECUTABLE_DIR) return 'auto';
  return 'notify';
}
/* Bản phát hành mới nhất (không tính bản nháp / bản thử) */
async function fetchLatest(fetchFn) {
  const r = await fetchFn('https://api.github.com/repos/' + REPO.owner + '/' + REPO.repo + '/releases/latest', { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'SFides' } });
  if (!r.ok) { const e = new Error('GitHub HTTP ' + r.status); e.status = r.status; throw e; }
  const j = await r.json();
  return { version: String(j.tag_name || '').replace(/^v/i, ''), url: j.html_url || ('https://github.com/' + REPO.owner + '/' + REPO.repo + '/releases/latest') };
}

/* o = { t, version, platform, packaged, env, fetch, getUpdater, ask(message, detail, buttons) → số nút, info(message), error(message, detail),
 *       openExternal(url), progress(0..1 | -1), beforeInstall() } */
function create(o) {
  const t = o.t, m = mode(o); let busy = false, hooked = false;
  function hook(u) {
    if (hooked) return; hooked = true;
    u.autoDownload = false; u.autoInstallOnAppQuit = true;
    if (u.on) { u.on('download-progress', p => o.progress && o.progress((p.percent || 0) / 100)); u.on('error', () => { }); }
  }
  async function checkAuto(manual) {
    const u = o.getUpdater(); hook(u);
    const r = await u.checkForUpdates();
    if (!r || r.isUpdateAvailable === false || !r.updateInfo || !newer(r.updateInfo.version, o.version)) { if (manual) o.info(t('Bạn đang dùng bản mới nhất ({0}).', o.version)); return; }
    const ver = r.updateInfo.version;
    if (o.ask(t('Có bản mới {0}', ver), t('Bạn đang dùng bản {0}. Tải về và cài đặt bây giờ? Dữ liệu của bạn được giữ nguyên.', o.version), [t('Cập nhật'), t('Để sau')]) !== 0) return;
    try { await u.downloadUpdate(); } finally { if (o.progress) o.progress(-1); }
    const c = o.ask(t('Đã tải xong bản {0}.', ver), t('Khởi động lại SFides để cài đặt bản mới? Dữ liệu được sao lưu trước khi cài.'), [t('Khởi động lại và cài'), t('Cài khi thoát')]);
    if (c === 0) { try { if (o.beforeInstall) o.beforeInstall(); } catch (_) { } u.quitAndInstall(true, true); }
  }
  async function checkNotify(manual) {
    const l = await fetchLatest(o.fetch);
    if (!newer(l.version, o.version)) { if (manual) o.info(t('Bạn đang dùng bản mới nhất ({0}).', o.version)); return; }
    if (o.ask(t('Có bản mới {0}', l.version), t('Bạn đang dùng bản {0}. Mở trang tải để lấy bản mới?', o.version), [t('Mở trang tải'), t('Để sau')]) === 0) o.openExternal(l.url);
  }
  /* manual=false: lúc mở app — im lặng nếu không có bản mới hoặc lỗi mạng */
  async function check(manual) {
    if (busy) return; busy = true;
    try {
      if (m === 'off') { if (manual) o.info(t('Bản chạy từ mã nguồn không tự cập nhật.')); return; }
      await (m === 'auto' ? checkAuto : checkNotify)(!!manual);
    } catch (e) {
      const msg = String((e && e.message) || e);
      /* 404 = chưa có bản phát hành nào được ĐĂNG (bản nháp/draft không tính) hoặc kho đang để riêng tư */
      const chuaCo = (e && e.status === 404) || /\b404\b|latest\.yml/i.test(msg);
      if (manual) o.error(t('Không kiểm tra được bản cập nhật'), chuaCo ? t('Chưa có bản phát hành nào trên GitHub (hoặc kho đang để riêng tư).') : msg);
    }
    finally { busy = false; }
  }
  return { check, mode: m };
}
module.exports = { create, newer, mode, parseVer, fetchLatest, REPO };
