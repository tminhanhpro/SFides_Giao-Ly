/* SFides — may-test.js : "Kiểm tra máy" — hướng dẫn thử tay 5 việc chỉ làm được trên máy thật
 * (mục C của docs/BANG-KIEM-CUOI.md): camera thật · thư mục chung (Google Drive…) · in giấy · kéo-thả thẻ việc · Lưu PDF chứng nhận.
 * Mỗi bài tự dò lỗi khi có thể, rồi người thử bấm Đạt / Lỗi; có nút sao chép báo cáo để gửi lại cho người làm app.
 * SfidesDeviceTest.open() */
(function(){
  'use strict';
  var D = document, KEY = 'sfides_maytest', PREFIX = 'kiem-tra-may-';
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
  /* [7.8b] Việc bất đồng bộ của hộp cũ (camera đang mở, ghi thư mục…) không được ghi vào hộp mới hay chạy tiếp khi hộp đã đóng: mỗi lần mở / đóng hộp tăng `gen`. */
  var gen = 0;
  function live(g){ return g === gen && !!root; }
  function alertHtml(kind, inner){ return '<div class="sf-alert sf-alert--'+kind+'"><span class="sf-alert__icon" aria-hidden="true"></span><div class="sf-alert__body">'+inner+'</div></div>'; }
  function noteMsg(id, kind, text){ note(id, alertHtml(kind, esc(text))); }
  function noteBusy(id, text){ note(id, '<div class="dev__busy"><span class="sf-spinner sf-spinner--sm" aria-hidden="true"></span><span>'+esc(text)+'</span></div>'); }
  function logHtml(lines, err){
    var li = function(c, ic, t){ return '<li class="'+c+'"><span class="dev__log-ic" aria-hidden="true">'+ic+'</span><span>'+esc(t)+'</span></li>'; };
    if(!lines.length && !err) return '';
    return '<ul class="dev__log">' + lines.map(function(x){ return li('dev__log-ok', '✓', x); }).join('') + (err ? li('dev__log-err', '✗', err) : '') + '</ul>';
  }
  /* Đang làm: thẻ bài có aria-busy, các nút có [data-lock] bị khóa. */
  function busy(id, on){
    var card = q('[data-sec="'+id+'"]'); if(!card) return;
    if(on) card.setAttribute('aria-busy','true'); else card.removeAttribute('aria-busy');
    card.querySelectorAll('[data-lock]').forEach(function(b){ b.disabled = !!on; });
  }
  function mark(id, st, why){
    res[id] = { st:st, at:new Date().toISOString(), why:why || '' }; save(); paint(id);
  }
  /* [7.8a] Khung hộp Kiểm tra máy: huy hiệu kết quả .sf-badge (Chưa thử = neutral · Đạt = success · Lỗi = danger · Bỏ qua = warning), thẻ bài .sf-card có vạch màu theo kết quả. */
  var BADGE = { ok:'success', fail:'danger', skip:'warning' };
  function paint(id){
    var b = q('[data-badge="'+id+'"]'); if(!b) return;
    var r = res[id], card = q('[data-sec="'+id+'"]');
    b.textContent = r ? LABEL[r.st] : 'Chưa thử';
    b.className = 'sf-badge sf-badge--' + (r ? BADGE[r.st] : 'neutral');
    if(card) card.className = 'sf-card sf-card--flat dev__card' + (r ? ' dev__card--' + r.st : '');
  }
  function sec(t){ return '<section data-sec="'+t.id+'" class="sf-card sf-card--flat dev__card" aria-labelledby="sfDevH'+t.id+'">'
    + '<div class="sf-card__header"><h3 id="sfDevH'+t.id+'" class="sf-card__title">'+t.title+'</h3><span data-badge="'+t.id+'"></span></div>'
    + '<div class="sf-card__body"><div data-body="'+t.id+'"></div><div data-note="'+t.id+'" class="dev__note" role="status" aria-live="polite"></div></div>'
    + '<div class="sf-card__footer dev__mark"><span class="dev__marklbl">Kết quả:</span>'
    + '<button type="button" data-mark="'+t.id+':ok" class="sf-btn sf-btn--secondary sf-btn--sm">Đạt</button><button type="button" data-mark="'+t.id+':fail" class="sf-btn sf-btn--secondary sf-btn--sm">Lỗi</button><button type="button" data-mark="'+t.id+':skip" class="sf-btn sf-btn--secondary sf-btn--sm">Bỏ qua</button></div></section>'; }

  /* ---------- 1. camera ---------- */
  /* [7.8b] Bài 1: khung hình camera (.dev__camview) + mã QR thử (.dev__qr, nền trắng cả ở chế độ tối để camera đọc được) + nút chung; kết quả là thanh báo .sf-alert, đang mở là vòng quay.
     Sửa kèm (lỗi thật): (1) đóng hộp / bấm Tắt khi camera còn đang xin quyền → trước đây camera vẫn bật sau đó (đèn camera sáng, vòng quét chạy mãi), nay luồng đến muộn bị tắt ngay (camSeq, gen);
     (2) bấm Bật camera nhiều lần cùng nhịp mở nhiều luồng, luồng cũ bị bỏ quên → nay nút khóa khi đang mở và chỉ giữ lần cuối. */
  var camSeq = 0;
  function camView(on){
    var v = q('[data-cam-video]'), f = q('[data-camview]');
    if(v) v.classList.toggle('hidden', !on); if(f) f.classList.toggle('dev__camview--on', !!on);
  }
  function stopCam(){
    camSeq++;
    if(timer){ clearInterval(timer); timer = null; }
    if(stream){ stream.getTracks().forEach(function(t){ t.stop(); }); stream = null; }
    var v = q('[data-cam-video]'); if(v) v.srcObject = null;
    camView(false); busy('camera', false);
  }
  var CAM_ERR = {
    NotAllowedError:'Camera chưa được cho phép. Windows: Cài đặt → Quyền riêng tư & bảo mật → Camera → bật cho ứng dụng trên máy tính. macOS: Cài đặt Hệ thống → Quyền riêng tư & Bảo mật → Camera → bật SFides, rồi mở lại SFides.',
    NotFoundError:'Không tìm thấy camera nào trên máy này.',
    NotReadableError:'Camera đang bị ứng dụng khác dùng (Zoom, Teams…). Tắt ứng dụng đó rồi thử lại.'
  };
  async function startCam(){
    stopCam();
    var my = camSeq, g = gen, v = q('[data-cam-video]');
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ noteMsg('camera','error','Máy/bản chạy này không hỗ trợ camera.'); return mark('camera','fail','không có mediaDevices'); }
    if(typeof window.jsQR !== 'function'){ noteMsg('camera','error','Thiếu thư viện quét QR (jsQR).'); return mark('camera','fail','thiếu jsQR'); }
    busy('camera', true); noteBusy('camera','Đang mở camera…');
    var s;
    try{
      s = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'environment' } }); /* đúng như nút quét QR thật */
    }catch(e){
      if(my !== camSeq || !live(g)) return;
      busy('camera', false);
      noteMsg('camera','error', CAM_ERR[e && e.name] || ('Không mở được camera: ' + (e && e.message))); return mark('camera','fail', (e&&e.name)||'getUserMedia');
    }
    if(my !== camSeq || !live(g)){ s.getTracks().forEach(function(t){ t.stop(); }); return; } /* hộp đã đóng / bấm Tắt / bấm Bật lần nữa trong lúc chờ */
    stream = s;
    var dev = '';
    try{ dev = (await navigator.mediaDevices.enumerateDevices()).filter(function(d){ return d.kind==='videoinput'; }).map(function(d){ return d.label || 'camera'; }).join('; '); }catch(_){ }
    if(my !== camSeq || !live(g)) return;
    v.srcObject = stream; camView(true); try{ await v.play(); }catch(_){ }
    if(my !== camSeq || !live(g)) return;
    busy('camera', false);
    noteMsg('camera','info','Camera đã mở'+(dev?' ('+dev+')':'')+'. Đưa mã QR vào khung — dùng mã bên dưới (chụp bằng điện thoại rồi đưa màn hình điện thoại ra trước camera) hoặc thẻ QR/trang in thử.');
    var cv = D.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently:true });
    timer = setInterval(function(){
      if(!v.videoWidth) return;
      cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0);
      var img = cx.getImageData(0, 0, cv.width, cv.height);
      var c = window.jsQR(img.data, img.width, img.height, { inversionAttempts:'dontInvert' });
      if(c && c.data){ stopCam(); noteMsg('camera','success','Đọc được mã: '+c.data); mark('camera','ok','đọc: '+c.data); }
    }, 150);
  }
  function showTestQr(){
    var box = q('[data-qr-out]'); if(!box) return;
    box.innerHTML = '';
    if(typeof window.QRCode !== 'function'){ noteMsg('camera','error','Thiếu thư viện tạo QR.'); return; }
    box.parentNode.classList.add('dev__qr--on');
    new window.QRCode(box, { text:'SFIDES-THU-' + Math.random().toString(36).slice(2, 8).toUpperCase(), width:200, height:200, correctLevel:window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : undefined });
  }

  /* ---------- 2. thư mục chung ---------- */
  /* [7.8b] Bài 2: lời nhắc · ô đường dẫn (.sync__path như khung Đồng bộ) · cảnh báo đường dẫn lạ (.sf-alert--warning) · nút chung · kết quả là danh sách ✓ / ✗ (.dev__log) và thanh báo.
     Đang làm (ghi / tìm / xóa / chọn thư mục): vòng quay + chữ, thẻ bài aria-busy, bốn nút khóa — bấm đôi trước đây ghi hai lần. Việc chạy tiếp sau khi đóng hộp không ghi vào hộp nữa (trước đây báo lỗi TypeError ngầm). */
  var DRIVE_HINT = /google|drive|onedrive|dropbox|gdrive|icloud|cloud/i, driveBusy = 0;
  function ownTestName(){ var id; try{ id = SfidesSync.meta(SFIDES.db.state).dbId; }catch(_){ id = 'may'; } return PREFIX + String(id).replace(/[^A-Za-z0-9]/g, '').slice(0, 12) + '.sfides'; }
  async function driveShow(g){
    var d = await sfSyncDir.get();
    if(!live(g)) return d;
    var el = q('[data-drive-path]'), hint = q('[data-drive-hint]'); if(!el) return d;
    el.innerHTML = d ? 'Thư mục: <b data-no-i18n>'+esc(d)+'</b>' : '<i>Chưa chọn thư mục.</i>';
    el.classList.toggle('sync__path--none', !d);
    if(hint) hint.innerHTML = (d && !DRIVE_HINT.test(d)) ? alertHtml('warning', esc('Đường dẫn này không giống thư mục của Google Drive / OneDrive / Dropbox — đúng thư mục chưa?')) : '';
    return d;
  }
  async function driveRun(busyText, fn){
    var g = gen; if(driveBusy === g) return;
    driveBusy = g; busy('drive', true); noteBusy('drive', busyText);
    try{ await fn(g); }finally{ if(driveBusy === g) driveBusy = 0; if(live(g)) busy('drive', false); }
  }
  async function drivePick(g){
    try{ await sfSyncDir.choose(); await driveShow(g); if(live(g)) note('drive',''); }
    catch(e){ if(live(g)) noteMsg('drive','error', e && e.message); }
  }
  async function driveWrite(g){
    var out = [], name = ownTestName();
    try{
      if(!(await driveShow(g))) return live(g) && noteMsg('drive','warning','Hãy chọn thư mục trước.');
      var body = new TextEncoder().encode(JSON.stringify({ from:name, at:new Date().toISOString() }));
      var t0 = Date.now(); await sfSyncDir.write(name, body); out.push('Ghi tệp '+name+' ('+body.length+' byte): xong sau '+(Date.now()-t0)+' ms');
      var ls = await sfSyncDir.list(), me = ls.filter(function(x){ return x.name===name; })[0];
      if(!me || me.size!==body.length) throw new Error('ghi xong nhưng không thấy tệp (hoặc sai kích thước) khi liệt kê thư mục');
      out.push('Liệt kê thư mục: thấy tệp, đúng kích thước');
      var back = await sfSyncDir.read(name);
      if(new TextDecoder().decode(back) !== new TextDecoder().decode(body)) throw new Error('đọc lại ra nội dung khác');
      out.push('Đọc lại: khớp từng byte');
      if(live(g)) note('drive', logHtml(out) + alertHtml('info', esc('Bây giờ chờ Google Drive tải lên, rồi mở "Kiểm tra máy" ở máy kia → "Tìm tệp của máy khác".')));
    }catch(e){ if(live(g)) note('drive', logHtml(out, e && e.message)); mark('drive','fail', e && e.message); }
  }
  async function driveFind(g){
    try{
      if(!(await driveShow(g))) return live(g) && noteMsg('drive','warning','Hãy chọn thư mục trước.');
      var mine = ownTestName(), ls = (await sfSyncDir.list()).filter(function(x){ return x.name.indexOf(PREFIX)===0 && x.name!==mine; });
      if(!ls.length) return live(g) && noteMsg('drive','info','Chưa thấy tệp thử của máy khác. Máy kia đã bấm "Ghi và đọc thử" chưa? Drive có thể cần vài giây đến vài phút để đồng bộ; thử lại sau.');
      var rows = [];
      for(var i=0;i<ls.length;i++){
        var j = {}; try{ j = JSON.parse(new TextDecoder().decode(await sfSyncDir.read(ls[i].name))); }catch(_){ }
        var mins = j.at ? Math.max(0, Math.round((Date.now()-Date.parse(j.at))/60000)) : '?';
        rows.push('Thấy tệp từ máy khác: '+ls[i].name+' — ghi cách đây ~'+mins+' phút');
      }
      if(live(g)) note('drive', logHtml(rows)); mark('drive','ok','thấy tệp máy khác');
    }catch(e){ if(live(g)) noteMsg('drive','error', e && e.message); mark('drive','fail', e && e.message); }
  }
  async function driveClean(g){
    try{
      var ls = (await sfSyncDir.list()).filter(function(x){ return x.name.indexOf(PREFIX)===0; });
      for(var i=0;i<ls.length;i++) await sfSyncDir.remove(ls[i].name);
      if(live(g)) noteMsg('drive','success','Đã xóa '+ls.length+' tệp thử trong thư mục chung.');
    }catch(e){ if(live(g)) noteMsg('drive','error', e && e.message); }
  }

  /* ---------- 3. in giấy ---------- */
  function printBody(landscape){
    var w = landscape ? 267 : 186;
    return '<div data-no-i18n><p style="font-size:12px">Trang in thử của SFides. Hãy kiểm tra trên giấy:</p>'
      + '<ol style="font-size:12px;margin:4px 0 10px 18px;list-style:decimal"><li>Đúng khổ A4 và <b>không</b> bị cắt mép; đường kẻ đậm dưới đây đo đúng <b>100 mm</b>.</li>'
      + '<li>Chữ tiếng Việt có dấu rõ ràng, không vỡ chữ.</li><li>Ô viền ngoài cùng nằm trọn trong trang, không sang trang thứ hai.</li><li>Mã QR bên dưới quét được bằng camera (bài 1).</li></ol>'
      + '<div style="width:100mm;border-top:3px solid #000;font-size:10px;text-align:center;margin-bottom:10px">100 mm</div>'
      + '<div style="width:'+w+'mm;max-width:100%;border:2px solid #000;padding:3mm;margin-bottom:10px;font-size:13px;box-sizing:border-box">Ô viền ngoài — rộng '+w+' mm.<br><span style="font-size:10px">Cỡ 10: Ăn quả nhớ kẻ trồng cây.</span> <span style="font-size:12px">Cỡ 12: Ăn quả nhớ kẻ trồng cây.</span> <span style="font-size:15px">Cỡ 15: Ăn quả nhớ kẻ trồng cây.</span><br>ĂÂÊÔƠƯĐ ăâêôơưđ — Ạ Ả Ấ Ầ Ẩ Ẫ Ậ Ắ Ằ Ẳ Ẵ Ặ — Ỳ Ỷ Ỹ Ỵ</div>'
      + '<table><thead><tr><th>STT</th><th>Họ và tên</th><th>Lớp</th><th>Ghi chú</th></tr></thead><tbody>'
      + '<tr><td class="ctr">1</td><td>Nguyễn Văn Ân</td><td>Rước Lễ 1</td><td>Mẫu</td></tr><tr><td class="ctr">2</td><td>Trần Thị Ngọc Hạnh</td><td>Thêm Sức 2</td><td>Mẫu</td></tr></tbody></table>'
      + '<div id="sfPrintQr" style="margin-top:10px"></div></div>';
  }
  /* [7.8c1] Bài 3: nút .sf-btn; thông báo bằng thanh .sf-alert (info = đã mở, error = thiếu hàm / không mở được, warning = thiếu thư viện QR); lỗi khi dựng trang in không làm hộp đứng. */
  function printTest(landscape){
    if(typeof window.openPrintView !== 'function') return noteMsg('print','error','Thiếu hàm in (openPrintView).');
    try{
      window.openPrintView({ title:landscape?'TRANG IN THỬ — A4 NGANG':'TRANG IN THỬ — A4 DỌC', subtitle:'SFides · '+new Date().toLocaleString('vi-VN'), pageSize:landscape?'A4 landscape':'', bodyHtml:printBody(landscape) });
    }catch(e){ return noteMsg('print','error','Không mở được bản xem trước: '+(e && e.message || e)); }
    var qrOk = true;
    try{ new window.QRCode(D.getElementById('sfPrintQr'), { text:'SFIDES-IN-THU', width:110, height:110 }); }catch(_){ qrOk = false; }
    note('print', alertHtml('info', esc('Đã mở bản xem trước. Bấm "In ngay", in ra giấy thật, rồi quay lại đây chọn Đạt/Lỗi. (Không có máy in: chọn "Lưu thành PDF" trong hộp thoại in để xem thử bố cục.)'))
      + (qrOk ? '' : alertHtml('warning', esc('Thiếu thư viện tạo QR.'))));
  }

  /* ---------- 4. kéo-thả ---------- */
  /* [7.8c2] Bài 4: lời dẫn .dev__lead · bảng 3 cột .dev__board (mỗi cột .dev__col, tiêu đề .dev__col-title; cột đang được kéo tới có .dev__col--over) · thẻ thử .dev__task (đang kéo: .dev__task--drag) · nút .sf-btn · báo bằng thanh .sf-alert--success.
     Sửa: kéo qua phần tử con của cột không làm mất viền sáng (dragleave kiểm relatedTarget); thả ra ngoài / hủy kéo thì gỡ hết viền; "Xóa kết quả" đưa thẻ về cột đầu. */
  function dragInit(){
    var cols = [['chua_nhan','Chưa nhận'],['dang_lam','Đang làm'],['hoan_thanh','Hoàn thành']], moves = 0;
    function colName(k){ for(var i=0;i<cols.length;i++) if(cols[i][0]===k) return cols[i][1]; return k; }
    var host = q('[data-body="drag"]');
    host.innerHTML = '<p class="dev__lead">Dùng chuột/bàn di chuột/màn hình cảm ứng kéo thẻ sang cột khác (cách làm giống bảng công việc thật).</p>'
      + '<div class="dev__board">' + cols.map(function(c, i){
        return '<div data-dcol="'+c[0]+'" class="dev__col"><div class="dev__col-title">'+c[1]+'</div>'
          + (i===0 ? '<div data-dcard="t1" draggable="true" class="dev__task">Thẻ thử — kéo tôi</div>' : '') + '</div>'; }).join('')
      + '</div><div class="dev__acts"><button type="button" data-open-board class="sf-btn sf-btn--secondary">Mở bảng công việc thật (tab Sự Kiện)</button></div>';
    function clearOver(){ host.querySelectorAll('.dev__col--over').forEach(function(c){ c.classList.remove('dev__col--over'); }); }
    host.querySelectorAll('[data-dcard]').forEach(function(el){
      el.addEventListener('dragstart', function(ev){ ev.dataTransfer.setData('text/plain', el.getAttribute('data-dcard')); el.classList.add('dev__task--drag'); });
      el.addEventListener('dragend', function(){ el.classList.remove('dev__task--drag'); clearOver(); });
    });
    host.querySelectorAll('[data-dcol]').forEach(function(col){
      col.addEventListener('dragover', function(ev){ ev.preventDefault(); col.classList.add('dev__col--over'); });
      col.addEventListener('dragleave', function(ev){ if(!ev.relatedTarget || !col.contains(ev.relatedTarget)) col.classList.remove('dev__col--over'); });
      col.addEventListener('drop', function(ev){
        ev.preventDefault(); clearOver();
        var card = host.querySelector('[data-dcard="'+ev.dataTransfer.getData('text/plain')+'"]'); if(!card || card.parentNode===col) return;
        col.appendChild(card); moves++;
        noteMsg('drag','success','Đã thả sang cột "'+colName(col.getAttribute('data-dcol'))+'" ('+moves+' lần).');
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
    return '<div class="gxCertPage" data-no-i18n style="box-sizing:border-box;width:100%;background:#fff;border:10px double #1e3a8a;padding:28px;text-align:center;font-family:Lora,Georgia,serif;color:#1e3a8a;display:flex;flex-direction:column;align-items:center;justify-content:center">'
      + '<img src="img/logo.png" style="height:120px;width:120px" alt="">'
      + '<div style="font-size:22px;margin-top:8px">GIÁO XỨ MẪU — GIÁO PHẬN MẪU</div>'
      + '<div style="font-size:40px;font-weight:700;margin:14px 0">GIẤY CHỨNG NHẬN (MẪU THỬ)</div>'
      + '<div style="font-size:22px">Em <b>Nguyễn Văn Ân</b> — sinh ngày 01/02/2015</div>'
      + '<div style="font-size:20px;margin-top:10px">Đã hoàn thành Lớp Giáo Lý · ĂÂÊÔƠƯĐ ăâêôơưđ</div>'
      + '<div style="font-size:16px;margin-top:22px;color:#555">Đây chỉ là trang thử, không phải giấy chứng nhận thật.</div></div>';
  }
  /* [7.8c3] Bài 5: nút .sf-btn khóa khi đang tạo (aria-busy + vòng quay); kết quả bằng thanh .sf-alert (success / error); việc dở của hộp cũ không ghi vào hộp mới (gen / live); bấm nhiều lần chỉ tạo 1 PDF. */
  var pdfBusy = -1;
  async function pdfTest(){
    if(typeof window.gxCertSavePdf !== 'function') return noteMsg('pdf','error','Thiếu hàm lưu PDF chứng nhận.');
    var g = gen; if(pdfBusy === g) return;
    pdfBusy = g; busy('pdf', true); noteBusy('pdf','Đang tạo PDF…');
    try{
      var t0 = Date.now(); await window.gxCertSavePdf([sampleCert()]);
      if(live(g)) note('pdf', alertHtml('success', 'Đã tạo PDF sau '+(Date.now()-t0)+' ms. Chọn nơi lưu (nếu hộp thoại hiện ra), mở tệp <b data-no-i18n>giay-chung-nhan-….pdf</b> và kiểm tra: 1 trang A4 <b>ngang</b>, có <b>logo SFides</b> ở trên, tiếng Việt có dấu rõ, viền xanh không bị cắt. Rồi chọn Đạt/Lỗi.'));
    }catch(e){
      var why = (e && e.message) || String(e);
      if(live(g)) noteMsg('pdf','error','Không tạo được PDF: '+why);
      mark('pdf','fail',why);
    }
    if(pdfBusy === g) pdfBusy = -1;
    if(live(g)) busy('pdf', false);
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
  /* [7.8a] Hộp #sfDevTest dùng hộp thoại chung SfidesModal (6.1), cỡ lớn (800 px), dựng lúc mở và gỡ lúc đóng (trước đây là lớp phủ Tailwind `fixed inset-0`):
     đầu hộp (tiêu đề + ✕) · thân cuộn (lời giới thiệu + 5 thẻ bài) · chân cố định (Sao chép báo cáo · Xóa kết quả · Đóng). Đóng bằng cách nào cũng tắt camera.
     Giữ nguyên: #sfDevTest, [data-sec], [data-badge], [data-body], [data-note], [data-mark], [data-close], [data-copy], [data-reset], SfidesDeviceTest.open / close / report. Bài 1 và 2: 7.8b (camera, thư mục chung); bài 3–5: 7.8c. */
  var modal = null;
  function close(){ stopCam(); gen++; if(modal){ var m = modal; modal = null; m.close('close'); } root = null; }
  function open(){
    close(); res = load();
    root = D.createElement('div'); root.id = 'sfDevTest'; root.className = 'sf-modal__box sf-modal--lg';
    root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-labelledby','sfDevTestTitle');
    root.innerHTML = '<header class="sf-modal__header"><h2 id="sfDevTestTitle" class="sf-modal__title">Kiểm tra máy</h2>'
      + '<button type="button" data-close class="sf-btn sf-btn--ghost sf-btn--icon sf-btn--sm" aria-label="Đóng">✕</button></header>'
      + '<div class="sf-modal__body dev__body" tabindex="-1"><p class="dev__intro">Năm việc chỉ thử được trên máy thật. Làm lần lượt từng bài, bấm Đạt hoặc Lỗi, cuối cùng bấm "Sao chép báo cáo" và gửi lại.</p>'
      + TESTS.map(sec).join('') + '</div>'
      + '<footer class="sf-modal__footer"><button type="button" data-copy class="sf-btn sf-btn--primary">Sao chép báo cáo</button><button type="button" data-reset class="sf-btn sf-btn--secondary">Xóa kết quả</button><button type="button" data-close class="sf-btn sf-btn--secondary">Đóng</button></footer>';
    q('[data-body="camera"]').innerHTML = '<div class="dev__cam"><div class="dev__camview" data-camview><video data-cam-video playsinline muted class="hidden dev__video"></video><p class="dev__camph">Khung hình camera sẽ hiện ở đây.</p></div>'
      + '<div class="dev__qr"><div data-qr-out></div></div></div>'
      + '<div class="dev__acts"><button type="button" data-cam-go data-lock class="sf-btn sf-btn--primary">Bật camera</button><button type="button" data-cam-stop class="sf-btn sf-btn--secondary">Tắt</button><button type="button" data-cam-qr class="sf-btn sf-btn--secondary">Hiện mã QR thử</button></div>';
    q('[data-body="drive"]').innerHTML = window.sfSyncDir
      ? '<p class="dev__lead">Cần <b>hai máy</b> cùng chọn <b>một thư mục Drive</b>. Máy A: chọn thư mục → Ghi và đọc thử. Máy B (sau khi Drive đồng bộ): chọn thư mục → Tìm tệp của máy khác.</p><div data-drive-path class="sync__path dev__path"></div><div data-drive-hint class="dev__hint"></div>'
        + '<div class="dev__acts"><button type="button" data-drive-pick data-lock class="sf-btn sf-btn--secondary">Chọn thư mục…</button><button type="button" data-drive-write data-lock class="sf-btn sf-btn--primary">Ghi và đọc thử</button><button type="button" data-drive-find data-lock class="sf-btn sf-btn--secondary">Tìm tệp của máy khác</button><button type="button" data-drive-clean data-lock class="sf-btn sf-btn--secondary">Xóa tệp thử</button></div>'
      : '<div class="sf-state sf-state--compact"><p class="sf-state__text">Bài này chỉ có trong bản cài đặt trên máy tính (Windows/macOS), không có khi mở bằng trình duyệt.</p></div>';
    q('[data-body="print"]').innerHTML = '<div class="dev__acts"><button type="button" data-print="0" class="sf-btn sf-btn--primary">In thử A4 dọc</button><button type="button" data-print="1" class="sf-btn sf-btn--secondary">In thử A4 ngang (như giấy chứng nhận)</button></div>';
    q('[data-body="pdf"]').innerHTML = '<p class="dev__lead">Tạo một giấy chứng nhận mẫu bằng đúng hàm của nút "💾 Lưu PDF".</p><div class="dev__acts"><button type="button" data-pdf-go data-lock class="sf-btn sf-btn--primary">Lưu PDF mẫu</button></div>';
    dragInit();
    TESTS.forEach(function(t){ paint(t.id); });
    var self = root; modal = window.SfidesModal.open(root, { focus:'.sf-modal__body', onClose:function(){ if(root === self){ gen++; stopCam(); root = null; } modal = null; } });
    root.addEventListener('click', function(ev){
      var t = ev.target.closest('button'); if(!t) return;
      if(t.hasAttribute('data-close')) return close();
      if(t.hasAttribute('data-copy')) return copy(report());
      if(t.hasAttribute('data-reset')){ res = {}; save(); TESTS.forEach(function(x){ paint(x.id); note(x.id,''); }); dragInit(); return; }
      var m = t.getAttribute('data-mark'); if(m){ var p = m.split(':'); return mark(p[0], p[1]); }
      if(t.hasAttribute('data-cam-go')) return startCam();
      if(t.hasAttribute('data-cam-stop')){ stopCam(); return noteMsg('camera','info','Đã tắt camera.'); }
      if(t.hasAttribute('data-cam-qr')) return showTestQr();
      if(t.hasAttribute('data-drive-pick')) return driveRun('Đang chọn thư mục…', drivePick);
      if(t.hasAttribute('data-drive-write')) return driveRun('Đang ghi và đọc thử…', driveWrite);
      if(t.hasAttribute('data-drive-find')) return driveRun('Đang tìm tệp của máy khác…', driveFind);
      if(t.hasAttribute('data-drive-clean')) return driveRun('Đang xóa tệp thử…', driveClean);
      if(t.hasAttribute('data-print')) return printTest(t.getAttribute('data-print')==='1');
      if(t.hasAttribute('data-pdf-go')) return pdfTest();
    });
    if(window.sfSyncDir) driveShow(gen).catch(function(){ });
  }
  window.SfidesDeviceTest = { open:open, close:close, report:report };
})();
