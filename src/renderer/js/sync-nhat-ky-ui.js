/* SFides — sync-nhat-ky-ui.js (8.9.7.2): mục "Nhật ký đồng bộ" trong khung Đồng bộ qua thư mục chung (chỉ có khi chạy bằng Electron và đã đăng nhập).
 * Dữ liệu từ SfidesSyncLog.build (8.9.7.1): các lần nhận gói (lúc nào, ai gửi, bao nhiêu dòng, bị chặn) và các quyết định tự động theo quy tắc 8.9.4.
 * Chỉ xem, không sửa dữ liệu. Mỗi câu hiển thị là một khối văn bản đầy đủ để bộ dịch Việt/Anh khớp được. Tên người, nhãn dòng và giờ để data-no-i18n. */
(function(){
  'use strict';
  var SHOW = 50;
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function p2(n){ return (n<10?'0':'')+n; }
  function fmt(iso){ var d = new Date(iso); return isNaN(d) ? '?' : d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes()); }
  function chip(kind, text){ return '<span class="sync__sched-chip sync__sched-chip--'+kind+'">'+esc(text)+'</span>'; }
  function who(x){ return x.who ? '<b data-no-i18n>'+esc(x.who)+'</b>' : '<span>Không rõ người gửi</span>'; }

  function runItem(r){
    var h = '<li class="sync__log-item"><div class="sync__sched-row"><b data-no-i18n>'+esc(fmt(r.t))+'</b>'+who(r)+chip(r.source==='auto' ? 'muted' : 'ok', r.sourceText)+'</div>';
    h += '<div class="sync__sched-row"><span>'+esc('Thêm '+r.add+', sửa '+r.update+', xóa '+r.del+', xung đột '+r.conflict+', tệp '+r.files+'.')+'</span>';
    if(r.auto) h += chip('muted', 'Đã tự xử lý '+r.auto+' xung đột theo quy tắc.');
    if(r.denied) h += chip('warn', 'Đã chặn '+r.denied+' dòng ngoài quyền người gửi.');
    return h + '</div></li>';
  }
  function decisionItem(d){
    var h = '<li class="sync__log-item"><div class="sync__sched-row"><b data-no-i18n>'+esc(fmt(d.t))+'</b>'+who(d)+chip('muted', d.tableName)+(d.label ? '<span data-no-i18n>'+esc(d.label)+'</span>' : '')+'</div>';
    h += '<div class="sync__sched-row">'+(d.ruleText ? '<span>'+esc(d.ruleText)+'</span>' : '')+(d.pickText ? chip('ok', d.pickText) : '')+'</div></li>';
    return h;
  }
  function listBlock(id, title, items, empty, render){
    var h = '<h4 class="sync__log-sub" id="'+id+'">'+esc(title)+'</h4>';
    if(!items.length) return h + '<p class="sync__hint">'+esc(empty)+'</p>';
    h += '<ul class="sync__log-list" aria-labelledby="'+id+'">'+items.slice(0, SHOW).map(render).join('')+'</ul>';
    if(items.length>SHOW) h += '<p class="sync__hint">'+esc('Hiển thị '+SHOW+' mục gần nhất.')+'</p>';
    return h;
  }

  /* HTML của phần thân (tách riêng để test không cần DOM) */
  function html(R){
    return listBlock('sfLogRuns', 'Các lần nhận gói', R.runs, 'Chưa có lần nhận gói nào.', runItem)
      + listBlock('sfLogRules', 'Quyết định tự động', R.decisions, 'Chưa có quyết định tự động nào.', decisionItem);
  }

  function section(host){
    if(!window.SfidesSyncLog || !window.SFIDES || !window.SFIDES.db) return;
    host.innerHTML = '<section class="sync__log" aria-labelledby="sfLogTitle"><h3 id="sfLogTitle" class="sync__dirtitle">Nhật ký đồng bộ</h3>'
      + '<p class="sync__hint">Xem lại những lần máy này nhận thay đổi từ máy khác: lúc nào, ai gửi, bao nhiêu dòng, dòng nào bị chặn và dòng nào được tự xử lý theo quy tắc.</p>'
      + '<div class="sync__acts"><button type="button" class="sf-btn sf-btn--secondary" data-log-toggle aria-expanded="false" aria-controls="sfLogBody">Xem nhật ký</button></div>'
      + '<div id="sfLogBody" class="sync__log-body" data-log-body hidden></div></section>';
    var btn = host.querySelector('[data-log-toggle]'), body = host.querySelector('[data-log-body]');
    function render(){
      var R = window.SfidesSyncLog.build(window.SFIDES.db.state, { limit:200 });
      body.innerHTML = html(R);
    }
    function open(on){
      body.hidden = !on; btn.setAttribute('aria-expanded', on ? 'true' : 'false'); btn.textContent = on ? 'Ẩn nhật ký' : 'Xem nhật ký';
      if(on) render();
    }
    btn.onclick = function(){ open(body.hidden); };
    document.addEventListener('sfides:data-changed', function(){ if(!body.hidden && document.body.contains(host)) render(); });
  }
  window.SfidesSyncUI.logSection = section; window.SfidesSyncUI.logHtml = html;
})();
