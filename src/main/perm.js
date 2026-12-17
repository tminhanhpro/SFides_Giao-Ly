/* SFides — perm.js (8.2): quyền camera (quét QR). Windows chỉ cần đúng trang của app;
 * macOS còn hỏi người dùng qua hộp thoại của hệ thống (và báo cách bật nếu đã từ chối). */
'use strict';
const ours = url => String(url || '').startsWith('file://');
/* mac = { status(): 'granted'|'denied'|'not-determined'|'restricted', ask(): Promise<boolean>, onDenied() } (chỉ truyền trên macOS) */
async function allowMedia(perm, url, mediaTypes, mac) {
  if (perm !== 'media' || !ours(url) || (mediaTypes || []).includes('audio')) return false;
  if (!mac) return true;
  const s = mac.status();
  if (s === 'granted') return true;
  if (s === 'not-determined') return !!(await mac.ask());
  if (mac.onDenied) mac.onDenied();
  return false;
}
module.exports = { allowMedia, ours };
