/* SFides — sync-lich-ui.js (8.9.6): mục "Lịch tự đồng bộ" trong khung Đồng bộ qua thư mục chung (chỉ có khi chạy bằng Electron và đã đăng nhập).
 * Dùng SFIDES.sched (SfidesSyncSchedule). Ba kiểu lịch: mỗi ngày (một hoặc nhiều mốc giờ), các thứ trong tuần (+ mốc giờ), cứ mỗi N phút.
 * Hiện "Lần chạy gần nhất / Lần tới" và nút "Chạy thử ngay". Mỗi câu hiển thị là một nút văn bản đầy đủ để bộ dịch Việt/Anh khớp được. */
(function(){
  'use strict';
  var DAYS = [[1,'Thứ Hai'],[2,'Thứ Ba'],[3,'Thứ Tư'],[4,'Thứ Năm'],[5,'Thứ Sáu'],[6,'Thứ Bảy'],[0,'Chúa Nhật']];
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function p2(n){ return (n<10?'0':'')+n; }
  function fmt(d){ d = d instanceof Date ? d : new Date(d); return isNaN(d) ? '?' : d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes()); }
  function chip(kind, text){ return '<span class="sync__sched-chip sync__sched-chip--'+kind+'">'+esc(text)+'</span>'; }

  /* kết quả lần chạy gần nhất → các câu ngắn, mỗi câu một thẻ */
  function resultChips(l){
    if(!l) return '';
    var h = '';
    if(l.skipped==='no-dir') return chip('warn', 'Chưa chọn thư mục chung.');
    if(l.skipped==='not-ready') return chip('warn', 'Đồng bộ chưa sẵn sàng.');
    h += l.packs ? chip('ok', 'Đã nhận '+l.rows+' thay đổi từ '+l.packs+' gói.') : chip('muted', 'Không có gì mới để nhận.');
    h += l.wrote ? chip('ok', 'Đã ghi gói của máy này.') : chip('muted', 'Gói của máy này không đổi.');
    if(l.manual) h += chip('warn', l.manual+' gói cần bạn chọn — hãy bấm Đồng bộ ngay.');
    if(l.denied) h += chip('warn', 'Đã chặn '+l.denied+' dòng ngoài quyền người gửi.');
    /* 8.9.7.4d: lỗi do thư mục chung (Drive ngắt, hết chỗ, không quyền…) → nói rõ lý do + bước đầu tiên; lỗi khác giữ câu cũ */
    var E = window.SfidesSyncDirError, info = l.reason && E && E.INFO[l.reason];
    if(l.errors && info){ h += chip('error', info.title) + chip('muted', info.hints[0]); }
    else if(l.errors) h += chip('error', 'Có '+l.errors+' lỗi (thư mục không truy cập được, Drive ngắt…).');
    return h;
  }

  function section(host){
    var S = window.SFIDES && window.SFIDES.sched;
    if(!S) return;
    var days = DAYS.map(function(d){ return '<label class="sf-check"><input type="checkbox" class="sf-check__input" data-sched-day value="'+d[0]+'"><span>'+d[1]+'</span></label>'; }).join('');
    host.innerHTML = '<section class="sync__sched" aria-labelledby="sfSchedTitle"><h3 id="sfSchedTitle" class="sync__dirtitle">Lịch tự đồng bộ</h3>'
      + '<p class="sync__hint">Đến giờ hẹn, app tự nhận gói của máy khác rồi ghi gói của máy này. Chỉ chạy khi app đang mở; mở muộn hơn giờ hẹn thì chạy bù một lần. Không chạy khi bạn đang nhập liệu.</p>'
      + '<label class="sf-check"><input type="checkbox" class="sf-check__input" data-sched-on><span>Bật lịch tự đồng bộ</span></label>'
      + '<div class="sync__sched-grid">'
      + '<div class="sync__sched-f"><label class="sf-label" for="sfSchedMode">Kiểu lịch</label><select id="sfSchedMode" class="sf-select" data-sched-mode><option value="daily">Mỗi ngày</option><option value="weekly">Các thứ trong tuần</option><option value="interval">Cứ mỗi N phút</option></select></div>'
      + '<div class="sync__sched-f" data-sched-w="days"><span class="sf-label" id="sfSchedDaysL">Các thứ</span><div class="sync__sched-days" role="group" aria-labelledby="sfSchedDaysL">'+days+'</div></div>'
      + '<div class="sync__sched-f" data-sched-w="times"><label class="sf-label" for="sfSchedTimes">Giờ (cách nhau bằng dấu phẩy)</label><input id="sfSchedTimes" class="sf-input" data-sched-times type="text" inputmode="numeric" placeholder="08:00, 17:30" autocomplete="off"></div>'
      + '<div class="sync__sched-f" data-sched-w="every"><label class="sf-label" for="sfSchedEvery">Số phút giữa hai lần</label><input id="sfSchedEvery" class="sf-input" data-sched-every type="number" min="5" max="1440" step="1"></div>'
      + '</div>'
      + '<p class="sync__sched-err" data-sched-err role="alert"></p>'
      + '<div class="sync__sched-stat" data-sched-stat role="status" aria-live="polite"></div>'
      + '<div class="sync__acts"><button type="button" class="sf-btn sf-btn--primary" data-sched-save>Lưu lịch</button><button type="button" class="sf-btn sf-btn--secondary" data-sched-run>Chạy thử ngay</button></div></section>';
    var sec = host.querySelector('.sync__sched'), q = function(s){ return sec.querySelector(s); };
    var on = q('[data-sched-on]'), mode = q('[data-sched-mode]'), times = q('[data-sched-times]'), every = q('[data-sched-every]'), err = q('[data-sched-err]'), stat = q('[data-sched-stat]'), save = q('[data-sched-save]'), run = q('[data-sched-run]');
    var dayEls = [].slice.call(sec.querySelectorAll('[data-sched-day]'));

    function layout(){
      var m = mode.value;
      q('[data-sched-w=days]').hidden = m!=='weekly'; q('[data-sched-w=times]').hidden = m==='interval'; q('[data-sched-w=every]').hidden = m!=='interval';
    }
    function fill(){
      var c = S.get(); on.checked = c.enabled; mode.value = c.mode; times.value = c.times.join(', '); every.value = c.every;
      dayEls.forEach(function(el){ el.checked = c.days.indexOf(Number(el.value))>=0; });
      layout();
    }
    function status(){
      var s = S.status(), h = '';
      h += '<div class="sync__sched-row"><span>Lần chạy gần nhất</span>: <b data-no-i18n>'+(s.lastRunAt ? esc(fmt(s.lastRunAt)) : '—')+'</b>'+(s.last ? ' '+chip(s.last.ok ? 'ok' : 'warn', s.last.ok ? 'Xong' : 'Có vấn đề') : '')+'</div>';
      if(s.last) h += '<div class="sync__sched-row">'+resultChips(s.last)+'</div>';
      h += '<div class="sync__sched-row"><span>Lần tới</span>: '+(s.enabled && s.next ? '<b data-no-i18n>'+esc(fmt(s.next))+'</b>' : '<span>Lịch đang tắt</span>')+'</div>';
      stat.innerHTML = h;
    }
    function fail(msg){ err.textContent = msg || ''; }
    mode.onchange = function(){ layout(); fail(''); };
    save.onclick = function(){
      fail('');
      try{
        var patch = { enabled:on.checked, mode:mode.value };
        if(mode.value==='interval') patch.every = Number(every.value);
        else patch.times = times.value.split(/[,;\s]+/).filter(Boolean);
        if(mode.value==='weekly') patch.days = dayEls.filter(function(el){ return el.checked; }).map(function(el){ return Number(el.value); });
        S.set(patch); fill(); status();
        if(window.toast) window.toast('Đã lưu lịch tự đồng bộ.', 'success');
      }catch(e){ fail(e.message); }
    };
    run.onclick = async function(){
      if(run.disabled) return; fail(''); run.disabled = true; save.disabled = true; sec.setAttribute('aria-busy','true');
      try{
        var r = await S.runNow();
        if(r.skipped==='running') fail('Đang có một lượt đồng bộ chạy.');
      }catch(e){ fail('Không chạy được: '+e.message); }
      run.disabled = false; save.disabled = false; sec.removeAttribute('aria-busy'); status();
      try{ document.dispatchEvent(new window.CustomEvent('sfides:folder-recheck')); }catch(_){ }   /* khung Thư mục chung ở trên kiểm lại tình trạng */
    };
    fill(); status();
  }
  window.SfidesSyncUI.scheduleSection = section; window.SfidesSyncUI.scheduleResultChips = resultChips;
})();
