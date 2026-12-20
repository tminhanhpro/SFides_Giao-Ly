/* SFides — sync-tu-ghi.js (8.8.16): tự ghi gói đồng bộ của MÁY NÀY vào thư mục chung (Google Drive / OneDrive / Dropbox).
 * - Chỉ ghi tệp của máy mình (sfides-<mã máy>.sfides, và máy quản trị còn ghi sfides-<mã máy>-cho-<id GLV>.sfides cho từng GLV), không đọc / không nhận gói máy khác, không hỏi gì → không đụng dữ liệu đang xem.
 * - Ghi vào thư mục TRÊN MÁY (không cần mạng); Drive trên máy tự tải lên khi có internet.
 * - Khi nào ghi: (1) sau lần lưu cuối khoảng 30 giây, cách lần ghi trước tối thiểu 2 phút; (2) khi đóng app (nếu có thay đổi trong phiên).
 * - Chỉ chạy khi đã chọn thư mục chung (sfSyncDir có thư mục). Lỗi (Drive ngắt, hết chỗ…) không làm phiền người dùng: ghi console + nhớ lý do (lastWriteError) để lịch / khung Đồng bộ báo lại. */
(function(root){
  'use strict';
  var DELAY = 30000, GAP = 120000, timer = null, busy = null, dirty = false, lastAt = 0, lastSeq = null, lastErr = '';  /* lastErr (8.9.7.4d): lý do lần ghi gần nhất hỏng (Drive ngắt, hết chỗ…), '' nếu ổn */

  function ready(){ return !!(root.sfSyncDir && root.SFIDES && root.SFIDES.db && root.SfidesSync); }

  /* force = true khi đóng app: bỏ qua khoảng cách tối thiểu. Trả về true nếu đã ghi. */
  async function run(force){
    if(!ready() || busy) return busy ? busy.then(function(){ return false; }) : false;
    busy = (async function(){
      try{
        lastErr = '';
        var dir = await root.sfSyncDir.get(); if(!dir) return false;
        if(!dirty && !force) return false;
        if(!force && Date.now() - lastAt < GAP){ schedule(GAP - (Date.now() - lastAt)); return false; }
        var db = root.SFIDES.db, S = root.SfidesSync;
        var box = S.outbox(db, root.SfidesPolicy);
        var pkg = await S.build(db.state, box[0].opts, root.SFIDES.readFile);
        if(pkg.seq === lastSeq){ dirty = false; return false; } /* không có dòng nào đổi từ lần ghi trước → khỏi ghi lại */
        await root.sfSyncDir.write(box[0].name, await S.pack(pkg));
        for(var i=1;i<box.length;i++){ /* máy quản trị: thêm gói riêng cho từng giáo lý viên */
          var one = await S.build(db.state, box[i].opts, root.SFIDES.readFile); one.to = box[i].to;
          await root.sfSyncDir.write(box[i].name, await S.pack(one));
        }
        lastSeq = pkg.seq; lastAt = Date.now(); dirty = false;
        return true;
      }catch(e){ lastErr = String(e && e.message != null ? e.message : e); try{ console.warn('Auto-write to the shared folder failed: ' + lastErr); }catch(_){ } return false; }
      finally{ busy = null; }
    })();
    return busy;
  }
  function schedule(ms){
    if(!ready()) return;
    if(timer) clearTimeout(timer);
    timer = setTimeout(function(){ timer = null; run(false); }, ms == null ? DELAY : ms);
  }
  function touch(){ dirty = true; schedule(); }

  /* touch() được gọi từ beforeSave của db (app.js) mỗi lần dữ liệu được lưu */
  /* khi đóng app: tiến trình chính báo, ghi xong mới báo "sẵn sàng đóng" */
  function onClose(){
    var app = root.sfApp; if(!app || !app.onBeforeClose) return;
    app.onBeforeClose(async function(){
      try{ var coDoi = dirty; if(root.SFIDES && root.SFIDES.db) root.SFIDES.db.flush(); dirty = coDoi; if(coDoi) await run(true); }
      catch(_){ }
      finally{ app.closeReady(); }
    });
  }
  /* 8.9.5: nhận tự động. Người dùng đang nhập liệu thì không chạy (xem sync-tu-nhan.js). */
  var rx = null;
  function busyNow(){
    var d = root.document; if(!d) return false;
    if(root.SfidesModal && root.SfidesModal.depth && root.SfidesModal.depth() > 0) return true;
    if(d.querySelector('.sf-modal.is-open, .sf-auth-modal, dialog[open], [aria-busy="true"]')) return true;
    var a = d.activeElement, tag = a && a.tagName ? a.tagName.toLowerCase() : '';
    return tag==='input' || tag==='textarea' || tag==='select' || !!(a && a.isContentEditable);
  }
  /* làm mới nhẹ: không tải lại app, chỉ báo cho các màn đang mở tự đọc lại (nếu có hàm làm mới) */
  function softRefresh(info){
    var d = root.document; if(!d) return;
    try{ d.dispatchEvent(new root.CustomEvent('sfides:data-changed', { detail:{ source:'auto-receive', packs:info.packs, rows:info.rows } })); }catch(_){ }
    ['glStatsRefresh','glAttendanceRefresh'].forEach(function(fn){ try{ if(typeof root[fn]==='function') root[fn](); }catch(_){ } });
  }
  async function receive(o){
    if(!ready() || !root.SfidesAutoReceive) return { received:0, skipped:'not-ready', errors:[] };
    if(!rx) rx = root.SfidesAutoReceive.create({
      db: root.SFIDES.db, dir: root.sfSyncDir, Sync: root.SfidesSync, Policy: root.SfidesPolicy,
      backup: root.SFIDES.backup, writeFile: root.SFIDES.writeFile, isBusy: busyNow, onChange: softRefresh,
      notify: function(m){ try{ if(typeof root.toast==='function') root.toast(m, 'info'); }catch(_){ } }
    });
    return rx.receive(o);
  }
  /* 8.9.6: một lượt theo lịch = nhận gói máy khác rồi ghi gói của máy này. force = true khi bấm "Chạy thử ngay". */
  async function scheduled(force){
    var r = await receive({ force: !!force });
    if(r.skipped==='busy' || r.skipped==='no-dir' || r.skipped==='not-ready') return { receive:r, wrote:false };
    var wrote = await run(true);
    return { receive:r, wrote:wrote, writeError:lastErr };   /* writeError: lý do ghi hỏng (8.9.7.4d) để lịch ghi nhớ */
  }
  root.SfidesAutoSync = { lastWriteError: function(){ return lastErr; }, run: run, schedule: schedule, touch: touch, isDirty: function(){ return dirty; }, receive: receive, scheduled: scheduled, isBusy: busyNow };
  if(root.document){
    onClose();
  }
})(typeof window !== 'undefined' ? window : globalThis);
