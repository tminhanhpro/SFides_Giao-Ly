/* SFides — menu.js (bước 4.6.3): khung menu Tệp / Sửa / Xem / Cửa sổ / Trợ giúp, dựng thành mảng thuần (không gọi Electron) để kiểm thử.
 * o = { t (từ ngon-ngu.js), mac, about, backup, openBackup, openData, checkUpdate } — main.js đưa hành động thật vào, và dựng lại menu khi đổi ngôn ngữ. */
'use strict';
function build(o) {
  const t = o.t, mac = !!o.mac, sep = { type: 'separator' };
  return [
    ...(mac ? [{ label: 'SFides', submenu: [
      { label: t('Giới thiệu SFides'), click: o.about }, sep,
      { role: 'hide', label: t('Ẩn SFides') }, { role: 'hideOthers', label: t('Ẩn các ứng dụng khác') }, { role: 'unhide', label: t('Hiện tất cả') }, sep,
      { role: 'quit', label: t('Thoát SFides') }] }] : []),
    { label: t('Tệp'), submenu: [
      { label: t('Sao lưu ngay'), click: o.backup },
      { label: t('Mở thư mục sao lưu'), click: o.openBackup },
      { label: t('Mở thư mục dữ liệu'), click: o.openData }, sep,
      mac ? { role: 'close', label: t('Đóng cửa sổ') } : { role: 'quit', label: t('Thoát') }] },
    { label: t('Sửa'), submenu: [
      { role: 'undo', label: t('Hoàn tác') }, { role: 'redo', label: t('Làm lại') }, sep,
      { role: 'cut', label: t('Cắt') }, { role: 'copy', label: t('Sao chép') }, { role: 'paste', label: t('Dán') }, { role: 'selectAll', label: t('Chọn tất cả') }] },
    { label: t('Xem'), submenu: [
      { role: 'reload', label: t('Tải lại') }, sep,
      { role: 'zoomIn', label: t('Phóng to') }, { role: 'zoomOut', label: t('Thu nhỏ#xem') }, { role: 'resetZoom', label: t('Cỡ gốc') }, sep,
      { role: 'togglefullscreen', label: t('Toàn màn hình') }, { role: 'toggleDevTools', label: t('Công cụ gỡ lỗi') }] },
    ...(mac ? [{ label: t('Cửa sổ'), submenu: [{ role: 'minimize', label: t('Thu nhỏ#cua-so') }, { role: 'zoom', label: t('Phóng cửa sổ') }, sep, { role: 'front', label: t('Đưa tất cả lên trước') }] }] : []),
    { label: t('Trợ giúp'), submenu: [...(mac ? [{ label: t('Mở thư mục dữ liệu'), click: o.openData }] : [{ label: t('Giới thiệu SFides'), click: o.about }]), { label: t('Kiểm tra bản cập nhật'), click: o.checkUpdate }] }
  ];
}
module.exports = { build };
