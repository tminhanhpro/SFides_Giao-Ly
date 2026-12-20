/* SFides — sync-ui.js : hộp "Đồng bộ" (quản trị viên và trưởng ban). */
(function(){
  'use strict';
  function canSync(user){ return SfidesRpc.isManager(user); }

  async function exportPkg(changedOnly){
    var db = SFIDES.db;
    var pkg = await SfidesSync.build(db.state, { changedOnly:changedOnly, scope:SfidesSync.scopeFor(db, window.SfidesPolicy) }, SFIDES.readFile);
    if(changedOnly && !pkg.rows.length){ toast('Không có gì thay đổi từ lần xuất trước.','info'); return; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([await SfidesSync.pack(pkg)]));
    a.download = 'sfides-' + pkg.createdAt.slice(0,16).replace(/[:T]/g,'-') + (changedOnly?'-phan-doi':'-toan-bo') + '.sfides';
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 60000);
    SfidesSync.markExported(db.state, pkg); db.persist();
    toast('Đã tạo gói: '+pkg.rows.length+' bản ghi, '+pkg.files.length+' tệp.','success');
  }

  /* [7.7a] Hộp #sfSync dùng hộp thoại chung SfidesModal (6.1), cỡ lớn (800 px), dựng lúc mở và gỡ lúc đóng (trước đây là hộp Tailwind `fixed inset-0`):
     đầu hộp (tiêu đề + ✕), thân cuộn (cảnh báo .sf-alert · hàng nút xuất · vùng [data-more] cho Nhập gói / Thư mục chung), chân cố định (Đóng).
     Đang tạo gói: aria-busy + khóa hai nút xuất (bấm đôi không tải hai gói). Giữ nguyên: #sfSync, [data-x], [data-full], [data-part], [data-more],
     SfidesSyncUI.open / canSync / extend, exportPkg, mọi câu chữ cũ. Nhập gói (7.7b) và Thư mục chung (7.7c) vẫn là kiểu cũ trong [data-more]. */
  function open(){
    if(document.getElementById('sfSync')) return;           // bấm hai lần không nhân đôi hộp
    var box = document.createElement('div'), h, busy = false;
    box.id = 'sfSync'; box.className = 'sf-modal__box sf-modal--lg';
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','sfSyncTitle');
    box.innerHTML = '<header class="sf-modal__header"><h2 id="sfSyncTitle" class="sf-modal__title">Đồng bộ thủ công</h2>'
      + '<button type="button" data-x class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      + '<div class="sf-modal__body sync__body">'
      + '<div class="sf-alert sf-alert--warning" role="note"><span class="sf-alert__icon" aria-hidden="true"></span><div>Gói .sfides chứa thông tin học viên và tài khoản. Chỉ gửi cho người được phép.</div></div>'
      + '<div class="sync__acts"><button type="button" data-full class="sf-btn sf-btn--primary">Xuất toàn bộ</button><button type="button" data-part class="sf-btn sf-btn--secondary">Xuất phần đã đổi</button></div>'
      + '<div data-more class="sync__more"></div></div>'
      + '<footer class="sf-modal__footer"><button type="button" data-x class="sf-btn sf-btn--secondary">Đóng</button></footer>';
    function setBusy(on){ busy = !!on; if(on) box.setAttribute('aria-busy','true'); else box.removeAttribute('aria-busy'); box.querySelectorAll('[data-full],[data-part]').forEach(function(b){ b.disabled = !!on; }); }
    function run(part){ return function(){
      if(busy) return; setBusy(true);
      exportPkg(part).catch(function(e){ toast('Không xuất được: '+e.message,'error'); }).then(function(){ setBusy(false); });
    }; }
    box.querySelectorAll('[data-x]').forEach(function(b){ b.onclick = function(){ h.close('x'); }; });
    box.querySelector('[data-full]').onclick = run(false);
    box.querySelector('[data-part]').onclick = run(true);
    h = window.SfidesModal.open(box, { focus:'[data-full]' });
    if(window.SfidesSyncUI.extend) window.SfidesSyncUI.extend(box.querySelector('[data-more]'), box);
  }
  window.SfidesSyncUI = { open:open, canSync:canSync };
})();
