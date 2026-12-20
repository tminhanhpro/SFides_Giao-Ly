#!/usr/bin/env node
/* Ghép index.html từ khung + view đã tách + danh sách mã; sinh js/schema.js */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), r = path.join(root, 'src', 'renderer');
const read = p => fs.readFileSync(p, 'utf8');
const vendor = ['lucide.js', 'xlsx.full.min.js', 'qrcode.min.js', 'jsQR.js', 'html2canvas.min.js', 'jspdf.umd.min.js', 'html2pdf.bundle.min.js'].map(f => 'vendor/' + f);
const scripts = vendor
  .concat(['js/schema.js', 'js/localdb.js', 'js/sync.js', 'js/files.js', 'js/ui-settings.js', 'js/theme.js', 'js/i18n.js', 'js/i18n-tu-dien.js', 'js/rpc.js', 'js/auth.js', 'js/policy.js', 'js/setup.js', 'js/setup-nhan.js', 'js/recovery.js', 'js/recovery-ui.js', 'js/accounts.js', 'js/accounts-ui.js', 'js/setup-ui.js', 'js/login-ui.js', 'js/core.js', 'js/hop-thoai.js'])
  .concat(JSON.parse(read(path.join(r, 'js/giaoly/order.json'))).map(f => 'js/giaoly/' + f))
  .concat(['js/hocvien-hoso.js', 'js/hocvien-excel.js', 'js/so-ho.js', 'js/dang-ky-nhap.js', 'js/sua-loi.js', 'js/sync-ui.js', 'js/sync-loi-thu-muc.js', 'js/sync-folder-ui.js', 'js/sync-import-ui.js', 'js/sync-tu-ghi.js', 'js/sync-tu-nhan.js', 'js/sync-lich.js', 'js/sync-lich-ui.js', 'js/sync-nhat-ky.js', 'js/sync-nhat-ky-ui.js', 'js/sync-huong-dan-ui.js', 'js/may-test.js', 'js/bao-loi.js', 'js/khung.js', 'js/khung-app.js', 'js/app.js']);
fs.writeFileSync(path.join(r, 'js/schema.js'), 'window.SFIDES_SCHEMA = ' + JSON.stringify(JSON.parse(read(path.join(root, 'schema.json')))) + ';\n');
const html = read(path.join(__dirname, 'index.template.html'))
  .replace('<!--VIEW-->', () => read(path.join(r, 'views/giaoly.html')).trim())
  .replace('<!--SCRIPTS-->', () => scripts.map(s => '<script src="' + s + '"></script>').join('\n'));
fs.writeFileSync(path.join(r, 'index.html'), html);
console.log('Đã ghép index.html (' + scripts.length + ' script)');
