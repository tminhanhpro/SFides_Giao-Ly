/* SFides — may-test.js : "Kiểm tra máy" — hướng dẫn thử tay 5 việc chỉ làm được trên máy thật
 * (mục C của docs/BANG-KIEM-CUOI.md): camera thật · thư mục chung (Google Drive…) · in giấy · kéo-thả thẻ việc · Lưu PDF chứng nhận.
 * Mỗi bài tự dò lỗi khi có thể, rồi người thử bấm Đạt / Lỗi; có nút sao chép báo cáo để gửi lại cho người làm app.
 * SfidesDeviceTest.open() */
(function(){
  'use strict';
  var D = document, KEY = 'sfides_maytest', PREFIX = 'kiem-tra-may-';
  var BTN = 'rounded-md border border-parish-border px-3 py-2 text-[13px] font-bold';
  var BLUE = BTN + ' bg-parish-blue text-white';
  var TESTS = [
    { id:'camera', title:'1. Camera thật — quét QR' },
    { id:'drive',  title:'2. Thư mục chung (Google Drive / OneDrive / Dropbox)' },
    { id:'print',  title:'3. In giấy A4' },
    { id:'drag',   title:'4. Kéo-thả thẻ việc' },
    { id:'pdf',    title:'5. Lưu PDF giấy chứng nhận' }
  ];
  var LABEL = { ok:'Đạt', fail:'Lỗi', skip:'Bỏ qua' };
  var res = load(), stream = null, timer = null, root = null;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(_){ return {}; } }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(res)); }catch(_){ } }
  function say(t, m, v){ try{ (window.toast || function(){})(m, v || 'info'); }catch(_){ } }
  function q(sel){ return root && root.querySelector(sel); }
  function note(id, html){ var n = q('[data-note="'+id+'"]'); if(n) n.innerHTML = html; }
  function mark(id, st, why){
    res[id] = { st:st, at:new Date().toISOString(), why:why || '' }; save(); paint(id);
  }
  function paint(id){
    var b = q('[data-badge="'+id+'"]'); if(!b) return;
    var r = res[id];
    b.textContent = r ? LABEL[r.st] : 'Chưa thử';
    b.className = 'rounded-full px-2 py-0.5 text-[12px] font-bold ' + (!r ? 'bg-foreground/10' : r.st==='ok' ? 'bg-parish-green text-white' : r.st==='fail' ? 'bg-parish-danger text-white' : 'bg-parish-gold text-white');
  }
  function sec(t){ return '<section data-sec="'+t.id+'" class="mb-3 rounded-lg border border-parish-border p-3">'
    + '<div class="mb-2 flex items-center justify-between gap-2"><h3 class="text-[14px] font-bold">'+t.title+'</h3><span data-badge="'+t.id+'"></span></div>'
    + '<div data-body="'+t.id+'"></div><div data-note="'+t.id+'" class="mt-2 text-[13px]"></div>'
    + '<div class="mt-2 flex flex-wrap gap-2 border-t border-parish-border pt-2"><span class="mr-1 self-center text-[12px] text-muted-foreground">Kết quả:</span>'
    + '<button type="button" data-mark="'+t.id+':ok" class="'+BTN+'">Đạt</button><button type="button" data-mark="'+t.id+':fail" class="'+BTN+'">Lỗi</button><button type="button" data-mark="'+t.id+':skip" class="'+BTN+'">Bỏ qua</button></div></section>'; }

  /* ---------- 1. camera ---------- */
  function stopCam(){
    if(timer){ clearInterval(timer); timer = null; }
    if(stream){ stream.getTracks().forEach(function(t){ t.stop(); }); stream = null; }
    var v = q('[data-cam-video]'); if(v){ v.srcObject = null; v.classList.add('hidden'); }
  }
  var CAM_ERR = {
    NotAllowedError:'Camera chưa được cho phép. Windows: Cài đặt → Quyền riêng tư & bảo mật → Camera → bật cho ứng dụng trên máy tính. macOS: Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Camera → bật SFides, rồi mở lại SFides.',
    NotFoundError:'Không tìm thấy camera nào trên máy này.',
    NotReadableError:'Camera đang bị ứng dụng khác dùng (Zoom, Teams…). Tắt ứng dụng đó rồi thử lại.'
  };
  async function startCam(){
    stopCam();
    var host = q('[data-body="camera"]'), v = q('[data-cam-video]');
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ note('camera','<b class="text-parish-danger">Máy/bản chạy này không hỗ trợ camera.</b>'); return mark('camera','fail','không có mediaDevices'); }
    if(typeof window.jsQR !== 'function'){ note('camera','<b class="text-parish-danger">Thiếu thư viện quét QR (jsQR).</b>'); return mark('camera','fail','thiếu jsQR'); }
    try{
      stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'environment' } }); /* đúng như nút quét QR thật */
    }catch(e){
      var m = CAM_ERR[e && e.name] || ('Không mở được camera: ' + (e && e.message));
      note('camera','<b class="text-parish-danger">'+esc(m)+'</b>'); return mark('camera','fail', (e&&e.name)||'getUserMedia');
    }
    var dev = '';
    try{ dev = (await navigator.mediaDevices.enumerateDevices()).filter(function(d){ return d.kind==='videoinput'; }).map(function(d){ return d.label || 'camera'; }).join('; '); }catch(_){ }
    v.srcObject = stream; v.classList.remove('hidden'); try{ await v.play(); }catch(_){ }
    note('camera','Camera đã mở'+(dev?' ('+esc(dev)+')':'')+'. Đưa mã QR vào khung — dùng mã bên dưới (chụp bằng điện thoại rồi đưa màn hình điện thoại ra trước camera) hoặc thẻ QR/trang in thử.');
    var cv = D.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently:true });
    timer = setInterval(function(){
      if(!v.videoWidth) return;
      cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0);
      var img = cx.getImageData(0, 0, cv.width, cv.height);
      var c = window.jsQR(img.data, img.width, img.height, { inversionAttempts:'dontInvert' });
      if(c && c.data){ stopCam(); note('camera','<b class="text-parish-green">Đọc được mã: '+esc(c.data)+'</b>'); mark('camera','ok','đọc: '+c.data); }
    }, 150);
  }
  function showTestQr(){
    var box = q('[data-qr-out]'); box.innerHTML = '';
    if(typeof window.QRCode !== 'function'){ box.textContent = 'Thiếu thư viện tạo QR.'; return; }
    new window.QRCode(box, { text:'SFIDES-THU-' + Math.random().toString(36).slice(2, 8).toUpperCase(), width:200, height:200, correctLevel:window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : undefined });
  }

  /* ---------- 2. thư mục chung ---------- */
  var DRIVE_HINT = /google|drive|onedrive|dropbox|gdrive|icloud|cloud/i;
  function ownTestName(){ var id; try{ id = SfidesSync.meta(SFIDES.db.state).dbId; }catch(_){ id = 'may'; } return PREFIX + String(id).replace(/[^A-Za-z0-9]/g, '').slice(0, 12) + '.sfides'; }
  async function driveShow(){
    var d = await sfSyncDir.get(), el = q('[data-drive-path]');
    el.innerHTML = d ? 'Thư mục: <b>'+esc(d)+'</b>' + (DRIVE_HINT.test(d) ? '' : '<br><span class="text-parish-danger">Đường dẫn này không giống thư mục của Google Drive / OneDrive / Dropbox — đúng thư mục chưa?</span>') : '<i>Chưa chọn thư mục.</i>';
    return d;
  }
  async function driveWrite(){
    var out = [], name = ownTestName();
    try{
      if(!(await driveShow())) return note('drive','<b class="text-parish-danger">Hãy chọn thư mục trước.</b>');
      var body = new TextEncoder().encode(JSON.stringify({ from:name, at:new Date().toISOString() }));
      var t0 = Date.now(); await sfSyncDir.write(name, body); out.push('Ghi tệp '+name+' ('+body.length+' byte): xong sau '+(Date.now()-t0)+' ms');
      var ls = await sfSyncDir.list(), me = ls.filter(function(x){ return x.name===name; })[0];
      if(!me || me.size!==body.length) throw new Error('ghi xong nhưng không thấy tệp (hoặc sai kích thước) khi liệt kê thư mục');
      out.push('Liệt kê thư mục: thấy tệp, đúng kích thước');
      var back = await sfSyncDir.read(name);
      if(new TextDecoder().decode(back) !== new TextDecoder().decode(body)) throw new Error('đọc lại ra nội dung khác');
      out.push('Đọc lại: khớp từng byte');
      out.push('<b>Bây giờ chờ Google Drive tải lên, rồi mở "Kiểm tra máy" ở máy kia → "Tìm tệp của máy khác".</b>');
      note('drive', out.map(function(x){ return '✓ '+x; }).join('<br>'));
    }catch(e){ note('drive', out.map(function(x){ return '✓ '+x; }).join('<br>') + '<br><b class="text-parish-danger">✗ '+esc(e.message)+'</b>'); mark('drive','fail',e.message); }
  }
  async function driveFind(){
    try{
      if(!(await driveShow())) return note('drive','<b class="text-parish-danger">Hãy chọn thư mục trước.</b>');
      var mine = ownTestName(), ls = (await sfSyncDir.list()).filter(function(x){ return x.name.indexOf(PREFIX)===0 && x.name!==mine; });
      if(!ls.length) return note('drive','Chưa thấy tệp thử của máy khác. Máy kia đã bấm "Ghi và đọc thử" chưa? Drive có thể cần vài giây đến vài phút để đồng bộ; thử lại sau.');
      var rows = [];
      for(var i=0;i<ls.length;i++){
        var j = {}; try{ j = JSON.parse(new TextDecoder().decode(await sfSyncDir.read(ls[i].name))); }catch(_){ }
        var mins = j.at ? Math.max(0, Math.round((Date.now()-Date.parse(j.at))/60000)) : '?';
        rows.push('✓ Thấy tệp từ máy khác: '+esc(ls[i].name)+' — ghi cách đây ~'+mins+' phút');
      }
      note('drive', rows.join('<br>')); mark('drive','ok','thấy tệp máy khác');
    }catch(e){ note('drive','<b class="text-parish-danger">✗ '+esc(e.message)+'</b>'); mark('drive','fail',e.message); }
  }
  async function driveClean(){
    try{
      var ls = (await sfSyncDir.list()).filter(function(x){ return x.name.indexOf(PREFIX)===0; });
      for(var i=0;i<ls.length;i++) await sfSyncDir.remove(ls[i].name);
      note('drive','Đã xóa '+ls.length+' tệp thử trong thư mục chung.');
    }catch(e){ note('drive','<b class="text-parish-danger">✗ '+esc(e.message)+'</b>'); }
  }

  /* ---------- 3. in giấy ---------- */
  function printBody(landscape){
    var w = landscape ? 267 : 186;
    return '<p style="font-size:12px">Trang in thử của SFides. Hãy kiểm tra trên giấy:</p>'
      + '<ol style="font-size:12px;margin:4px 0 10px 18px;list-style:decimal"><li>Đúng khổ A4 và <b>không</b> bị cắt mép; đường kẻ đậm dưới đây đo đúng <b>100 mm</b>.</li>'
      + '<li>Chữ tiếng Việt có dấu rõ ràng, không vỡ chữ.</li><li>Ô viền ngoài cùng nằm trọn trong trang, không sang trang thứ hai.</li><li>Mã QR bên dưới quét được bằng camera (bài 1).</li></ol>'
      + '<div style="width:100mm;border-top:3px solid #000;font-size:10px;text-align:center;margin-bottom:10px">100 mm</div>'
      + '<div style="width:'+w+'mm;max-width:100%;border:2px solid #000;padding:3mm;margin-bottom:10px;font-size:13px;box-sizing:border-box">Ô viền ngoài — rộng '+w+' mm.<br><span style="font-size:10px">Cỡ 10: Ăn quả nhớ kẻ trồng cây.</span> <span style="font-size:12px">Cỡ 12: Ăn quả nhớ kẻ trồng cây.</span> <span style="font-size:15px">Cỡ 15: Ăn quả nhớ kẻ trồng cây.</span><br>ĂÂÊÔƠƯĐ ăâêôơưđ — Ạ Ả Ấ Ầ Ẩ Ẫ Ậ Ắ Ằ Ẳ Ẵ Ặ — Ỳ Ỷ Ỹ Ỵ</div>'
      + '<table><thead><tr><th>STT</th><th>Họ và tên</th><th>Lớp</th><th>Ghi chú</th></tr></thead><tbody>'
      + '<tr><td class="ctr">1</td><td>Nguyễn Văn Ân</td><td>Rước Lễ 1</td><td>Mẫu</td></tr><tr><td class="ctr">2</td><td>Trần Thị Ngọc Hạnh</td><td>Thêm Sức 2</td><td>Mẫu</td></tr></tbody></table>'
      + '<div id="sfPrintQr" style="margin-top:10px"></div>';
  }
  function printTest(landscape){
    if(typeof window.openPrintView !== 'function') return note('print','<b class="text-parish-danger">Thiếu hàm in (openPrintView).</b>');
    window.openPrintView({ title:landscape?'TRANG IN THỬ — A4 NGANG':'TRANG IN THỬ — A4 DỌC', subtitle:'SFides · '+new Date().toLocaleString('vi-VN'), pageSize:landscape?'A4 landscape':'', bodyHtml:printBody(landscape) });
    try{ new window.QRCode(D.getElementById('sfPrintQr'), { text:'SFIDES-IN-THU', width:110, height:110 }); }catch(_){ }
    note('print','Đã mở bản xem trước. Bấm "In ngay", in ra giấy thật, rồi quay lại đây chọn Đạt/Lỗi. (Không có máy in: chọn "Lưu thành PDF" trong hộp thoại in để xem thử bố cục.)');
  }

  /* ---------- 4. kéo-thả ---------- */
  function dragInit(){
    var cols = [['chua_nhan','Chưa nhận'],['dang_lam','Đang làm'],['hoan_thanh','Hoàn thành']], moves = 0;
    var host = q('[data-body="drag"]');
    host.innerHTML = '<p class="mb-2 text-[13px]">Dùng chuột/bàn di chuột/màn hình cảm ứng kéo thẻ sang cột khác (cách làm giống bảng công việc thật).</p>'
      + '<div class="grid grid-cols-3 gap-2">' + cols.map(function(c, i){
        return '<div data-dcol="'+c[0]+'" class="min-h-[90px] rounded-md border border-dashed border-parish-border p-2"><div class="mb-1 text-[12px] font-bold">'+c[1]+'</div>'
          + (i===0 ? '<div data-dcard="t1" draggable="true" class="cursor-grab rounded border border-parish-border bg-parish-surface p-2 text-[13px]">Thẻ thử — kéo tôi</div>' : '') + '</div>'; }).join('')
      + '</div><div class="mt-2"><button type="button" data-open-board class="'+BTN+'">Mở bảng công việc thật (tab Sự Kiện)</button></div>';
    host.querySelectorAll('[data-dcard]').forEach(function(el){
      el.addEventListener('dragstart', function(ev){ ev.dataTransfer.setData('text/plain', el.getAttribute('data-dcard')); });
    });
    host.querySelectorAll('[data-dcol]').forEach(function(col){
      col.addEventListener('dragover', function(ev){ ev.preventDefault(); col.classList.add('ring-2','ring-parish-blue'); });
      col.addEventListener('dragleave', function(){ col.classList.remove('ring-2','ring-parish-blue'); });
      col.addEventListener('drop', function(ev){
        ev.preventDefault(); col.classList.remove('ring-2','ring-parish-blue');
        var card = host.querySelector('[data-dcard="'+ev.dataTransfer.getData('text/plain')+'"]'); if(!card || card.parentNode===col) return;
        col.appendChild(card); moves++;
        note('drag','✓ Đã thả sang cột "'+esc(col.firstChild.textContent)+'" ('+moves+' lần).');
        if(col.getAttribute('data-dcol')==='hoan_thanh') mark('drag','ok','thả được sang cột Hoàn thành');
      });
    });
    host.querySelector('[data-open-board]').onclick = function(){
      close(); var b = D.querySelector('[data-gl-section="sukien"]'); if(b) b.click();
      say('', 'Mở một hoạt động → tab Công việc → kéo thẻ sang cột khác. Tài khoản không phải quản trị và không được giao việc thì không kéo được — đúng thiết kế.', 'info');
    };
  }

  /* ---------- 5. Lưu PDF ---------- */
  function sampleCert(){
    return '<div class="gxCertPage" style="box-sizing:border-box;width:100%;background:#fff;border:10px double #1e3a8a;padding:28px;text-align:center;font-family:Lora,Georgia,serif;color:#1e3a8a;display:flex;flex-direction:column;align-items:center;justify-content:center">'
      + '<img src="img/logo.png" style="height:120px;width:120px" alt="">'
      + '<div style="font-size:22px;margin-top:8px">GIÁO XỨ MẪU — GIÁO PHẬN MẪU</div>'
      + '<div style="font-size:40px;font-weight:700;margin:14px 0">GIẤY CHỨNG NHẬN (MẪU THỬ)</div>'
      + '<div style="font-size:22px">Em <b>Nguyễn Văn Ân</b> — sinh ngày 01/02/2015</div>'
      + '<div style="font-size:20px;margin-top:10px">Đã hoàn thành Lớp Giáo Lý · ĂÂÊÔƠƯĐ ăâêôơưđ</div>'
      + '<div style="font-size:16px;margin-top:22px;color:#555">Đây chỉ là trang thử, không phải giấy chứng nhận thật.</div></div>';
  }
  async function pdfTest(){
    var btn = q('[data-pdf-go]');
    if(typeof window.gxCertSavePdf !== 'function') return note('pdf','<b class="text-parish-danger">Thiếu hàm lưu PDF chứng nhận.</b>');
    btn.disabled = true; note('pdf','Đang tạo PDF…');
    try{
      var t0 = Date.now(); await window.gxCertSavePdf([sampleCert()]);
      note('pdf','✓ Đã tạo PDF sau '+(Date.now()-t0)+' ms. Chọn nơi lưu (nếu hộp thoại hiện ra), mở tệp <b>giay-chung-nhan-….pdf</b> và kiểm tra: 1 trang A4 <b>ngang</b>, có <b>logo SFides</b> ở trên, tiếng Việt có dấu rõ, viền xanh không bị cắt. Rồi chọn Đạt/Lỗi.');
    }catch(e){ note('pdf','<b class="text-parish-danger">✗ Không tạo được PDF: '+esc(e.message)+'</b>'); mark('pdf','fail',e.message); }
    btn.disabled = false;
  }

  /* ---------- khung ---------- */
  function report(){
    var L = ['SFides — báo cáo Kiểm tra máy', new Date().toLocaleString('vi-VN'),
      'Nền tảng: ' + (navigator.platform||'?') + ' · ' + (window.sfSyncDir ? 'bản cài đặt (Electron)' : 'trình duyệt'), navigator.userAgent, ''];
    TESTS.forEach(function(t){ var r = res[t.id]; L.push(t.title + ': ' + (r ? LABEL[r.st] + (r.why ? ' ('+r.why+')' : '') : 'Chưa thử')); });
    return L.join('\n');
  }
  function copy(text){
    var done = function(){ say('', 'Đã sao chép báo cáo. Dán vào tin nhắn để gửi lại.', 'success'); };
    if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(done, fallback);
    fallback();
    function fallback(){ var a = D.createElement('textarea'); a.value = text; D.body.appendChild(a); a.select(); try{ D.execCommand('copy'); done(); }catch(_){ say('', 'Không sao chép được.', 'error'); } a.remove(); }
  }
  function close(){ stopCam(); if(root){ root.remove(); root = null; } }
  function open(){
    close(); res = load();
    root = D.createElement('div'); root.id = 'sfDevTest';
    root.className = 'fixed inset-0 z-[9600] flex items-start justify-center overflow-y-auto bg-black/60 p-3';
    root.innerHTML = '<div class="my-4 w-full max-w-2xl rounded-xl border-2 border-parish-border bg-parish-surface p-5 shadow-2xl">'
      + '<div class="mb-1 flex items-center justify-between"><h2 class="text-[17px] font-extrabold text-parish-blue">Kiểm tra máy</h2><button type="button" data-close class="rounded-full p-1 text-[18px] hover:bg-foreground/10" aria-label="Đóng">✕</button></div>'
      + '<p class="mb-3 text-[13px] text-muted-foreground">Năm việc chỉ thử được trên máy thật. Làm lần lượt từng bài, bấm Đạt hoặc Lỗi, cuối cùng bấm "Sao chép báo cáo" và gửi lại.</p>'
      + TESTS.map(sec).join('')
      + '<div class="flex flex-wrap justify-end gap-2"><button type="button" data-copy class="'+BLUE+'">Sao chép báo cáo</button><button type="button" data-reset class="'+BTN+'">Xóa kết quả</button><button type="button" data-close class="'+BTN+'">Đóng</button></div></div>';
    D.body.appendChild(root);
    q('[data-body="camera"]').innerHTML = '<div class="flex flex-wrap items-start gap-3"><div><video data-cam-video playsinline muted class="hidden h-40 w-56 rounded-md bg-black object-cover"></video>'
      + '<div class="flex flex-wrap gap-2"><button type="button" data-cam-go class="'+BLUE+'">Bật camera</button><button type="button" data-cam-stop class="'+BTN+'">Tắt</button><button type="button" data-cam-qr class="'+BTN+'">Hiện mã QR thử</button></div></div><div class="bg-white p-1"><div data-qr-out></div></div></div>';
    q('[data-body="drive"]').innerHTML = window.sfSyncDir
      ? '<p class="mb-2 text-[13px]">Cần <b>hai máy</b> cùng chọn <b>một thư mục Drive</b>. Máy A: chọn thư mục → Ghi và đọc thử. Máy B (sau khi Drive đồng bộ): chọn thư mục → Tìm tệp của máy khác.</p><div data-drive-path class="mb-2 break-all text-[13px]"></div>'
        + '<div class="flex flex-wrap gap-2"><button type="button" data-drive-pick class="'+BTN+'">Chọn thư mục…</button><button type="button" data-drive-write class="'+BLUE+'">Ghi và đọc thử</button><button type="button" data-drive-find class="'+BTN+'">Tìm tệp của máy khác</button><button type="button" data-drive-clean class="'+BTN+'">Xóa tệp thử</button></div>'
      : '<p class="text-[13px] text-muted-foreground">Bài này chỉ có trong bản cài đặt trên máy tính (Windows/macOS), không có khi mở bằng trình duyệt.</p>';
    q('[data-body="print"]').innerHTML = '<div class="flex flex-wrap gap-2"><button type="button" data-print="0" class="'+BLUE+'">In thử A4 dọc</button><button type="button" data-print="1" class="'+BTN+'">In thử A4 ngang (như giấy chứng nhận)</button></div>';
    q('[data-body="pdf"]').innerHTML = '<p class="mb-2 text-[13px]">Tạo một giấy chứng nhận mẫu bằng đúng hàm của nút "💾 Lưu PDF".</p><button type="button" data-pdf-go class="'+BLUE+'">Lưu PDF mẫu</button>';
    dragInit();
    TESTS.forEach(function(t){ paint(t.id); });
    root.addEventListener('click', function(ev){
      var t = ev.target.closest('button'); if(!t) return;
      if(t.hasAttribute('data-close')) return close();
      if(t.hasAttribute('data-copy')) return copy(report());
      if(t.hasAttribute('data-reset')){ res = {}; save(); TESTS.forEach(function(x){ paint(x.id); note(x.id,''); }); return; }
      var m = t.getAttribute('data-mark'); if(m){ var p = m.split(':'); return mark(p[0], p[1]); }
      if(t.hasAttribute('data-cam-go')) return startCam();
      if(t.hasAttribute('data-cam-stop')){ stopCam(); return note('camera','Đã tắt camera.'); }
      if(t.hasAttribute('data-cam-qr')) return showTestQr();
      if(t.hasAttribute('data-drive-pick')) return sfSyncDir.choose().then(driveShow).catch(function(e){ note('drive','<b class="text-parish-danger">'+esc(e.message)+'</b>'); });
      if(t.hasAttribute('data-drive-write')) return driveWrite();
      if(t.hasAttribute('data-drive-find')) return driveFind();
      if(t.hasAttribute('data-drive-clean')) return driveClean();
      if(t.hasAttribute('data-print')) return printTest(t.getAttribute('data-print')==='1');
      if(t.hasAttribute('data-pdf-go')) return pdfTest();
    });
    if(window.sfSyncDir) driveShow().catch(function(){ });
  }
  window.SfidesDeviceTest = { open:open, close:close, report:report };
})();
