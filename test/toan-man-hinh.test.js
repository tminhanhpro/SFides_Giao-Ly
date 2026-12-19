'use strict';
/* 8.8.6 — toàn màn hình: có nút nổi "Thoát toàn màn hình" (preload) + IPC thoát (main), vì thanh menu tự ẩn nên không còn nút nào để thoát. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', 'src', 'main', f), 'utf8');
const main = rd('main.js'), pre = rd('preload.js'), NN = require('../src/main/ngon-ngu');
assert(/win\.on\('enter-full-screen'/.test(main) && /win\.on\('leave-full-screen'/.test(main), 'main báo vào/ra toàn màn hình');
assert(/did-finish-load/.test(main), 'tải lại trang khi đang toàn màn hình vẫn hiện nút');
assert(/ipcMain\.on\('win:exit-fullscreen'[\s\S]*trusted\(e\)[\s\S]*setFullScreen\(false\)/.test(main), 'IPC thoát toàn màn hình có kiểm tra nguồn');
assert(/ipcRenderer\.on\('win:fullscreen'/.test(pre) && /sfExitFullscreen/.test(pre) && /ipcRenderer\.send\('win:exit-fullscreen'\)/.test(pre), 'preload vẽ nút và gửi lệnh thoát');
assert(/z-index:2147483647/.test(pre) && /position:fixed/.test(pre), 'nút nổi nằm trên cùng');
assert.strictEqual(NN.create('en').t('Thoát toàn màn hình'), 'Exit full screen'); assert.strictEqual(NN.create('vi').t('Thoát toàn màn hình'), 'Thoát toàn màn hình');
console.log('toan-man-hinh: tất cả test đạt');
