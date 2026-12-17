/* SFides — sync-ui.js : hộp "Đồng bộ" (quản trị viên và trưởng ban). */
(function(){
  'use strict';
  var BTN = 'rounded-md border border-parish-border px-3 py-2 text-[13px] font-bold';
  function canSync(user){ return SfidesRpc.isManager(user); }

  async function exportPkg(changedOnly){
    var db = SFIDES.db;
    var pkg = await SfidesSync.build(db.state, { changedOnly:changedOnly }, SFIDES.readFile);
    if(changedOnly && !pkg.rows.length){ toast('Không có gì thay đổi từ lần xuất trước.','info'); return; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([await SfidesSync.pack(pkg)]));
    a.download = 'sfides-' + pkg.createdAt.slice(0,16).replace(/[:T]/g,'-') + (changedOnly?'-phan-doi':'-toan-bo') + '.sfides';
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 60000);
    SfidesSync.markExported(db.state, pkg); db.persist();
    toast('Đã tạo gói: '+pkg.rows.length+' bản ghi, '+pkg.files.length+' tệp.','success');
  }

  function open(){
    var box = document.createElement('div');
    box.id = 'sfSync';
    box.className = 'fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4';
    box.innerHTML = '<div class="my-8 w-full max-w-lg rounded-lg bg-parish-surface p-5 shadow-lg">'
      + '<div class="mb-3 flex items-center justify-between"><h3 class="text-[16px] font-bold text-parish-blue">Đồng bộ thủ công</h3><button type="button" data-x class="'+BTN+'">Đóng</button></div>'
      + '<p class="mb-3 text-[13px] text-muted-foreground">Gói .sfides chứa thông tin học viên và tài khoản. Chỉ gửi cho người được phép.</p>'
      + '<div class="flex flex-wrap gap-2"><button type="button" data-full class="'+BTN+'">Xuất toàn bộ</button><button type="button" data-part class="'+BTN+'">Xuất phần đã đổi</button></div>'
      + '<div data-more class="mt-4"></div></div>';
    box.querySelector('[data-x]').onclick = function(){ box.remove(); };
    function run(part){ return function(){ exportPkg(part).catch(function(e){ toast('Không xuất được: '+e.message,'error'); }); }; }
    box.querySelector('[data-full]').onclick = run(false);
    box.querySelector('[data-part]').onclick = run(true);
    document.body.appendChild(box);
    if(window.SfidesSyncUI.extend) window.SfidesSyncUI.extend(box.querySelector('[data-more]'), box);
  }
  window.SfidesSyncUI = { open:open, canSync:canSync };
})();
