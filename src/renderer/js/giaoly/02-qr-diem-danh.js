/* [MỚI] Quét mã QR điểm danh trong "Lớp Giáo Lý & Khảo Thí" — tái dùng ĐÚNG kỹ thuật đã có sẵn
   ở module "Sự Kiện & Ngoại Khóa" (printAllQr/startQrCamera ở đó, qrcodejs để in + jsQR để quét
   qua camera thật) — viết thành 2 hàm dùng chung ở đây vì cần gọi từ CẢ 2 IIFE độc lập của cụm
   "Học Viên" (nút "In Thẻ QR") và cụm "Điểm Danh" (nút "Quét QR Điểm Danh"). Cả qrcodejs lẫn jsQR
   đã được nhúng KHÔNG-lazy ngay đầu file (xem 2 thẻ script CDN) nên không cần tự tải lại. Luồng
   dữ liệu giống hệt "Điểm Danh Hôm Nay": quét ra đúng học viên rồi gọi callback onHit(id) do
   module gọi tự cung cấp — module đó tự ghi bảng giao_ly_diem_danh (giữ đúng 1 nguồn ghi dữ liệu,
   không tự ghi CSDL ở đây). Mỗi thẻ QR mã hoá thẳng giao_ly_hoc_vien.id (bảng này không có cột
   lookup_code riêng như thanh_vien_id bên Sự Kiện). */
(function(){
  'use strict';
  function pick(o,keys){ for(var i=0;i<keys.length;i++){ var v=o&&o[keys[i]]; if(v!=null && v!=='') return v; } return ''; }
  function esc0(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function nameOf0(r){ var saint=pick(r,['saint_name','ten_thanh','holy_name']); return (saint?saint+' ':'')+pick(r,['full_name','ho_ten','name']); }

  /* [FIX_PLAN_2 B11 — JS-47] Trước đây mã hoá THẲNG giao_ly_hoc_vien.id (UUID trần, không hạn, không
     thể thu hồi) làm credential điểm danh duy nhất — 1 thẻ bị chụp lại/photocopy là giả mạo được
     vĩnh viễn. Đổi sang RPC gl_sign_checkin_code() (SQL — ký HMAC-SHA256 bằng khoá bí mật CHỈ server
     đọc được, đúng kỹ thuật ĐÃ CÓ SẴN trong chính file này cho module Sự Kiện & Ngoại Khóa —
     sk_sign_checkin_code/sk_verify_checkin_code) — mỗi thẻ in ra mã "<id>.<chữ ký>", không thể tự
     chế hoặc suy ra từ id trần. Hàm giờ là async (1 lượt gọi RPC/học viên) — toast tiến trình vì có
     độ trễ mạng, khác bản đồng bộ cũ tạo QR tức thời. */
  window.gxGlPrintQrCards = async function(students, title){
    if(!students || !students.length){ try{ toast('Chưa có học viên nào để in thẻ QR.','warning'); }catch(_){ } return; }
    if(typeof window.QRCode !== 'function'){ try{ toast('Chưa tải được thư viện mã QR (kiểm tra kết nối mạng).','error'); }catch(_){ } return; }
    if(typeof window.openPrintView !== 'function'){ try{ toast('Thiếu khung in dùng chung.','error'); }catch(_){ } return; }
    var sb0 = (typeof getSupabase==='function') ? getSupabase() : null;
    if(!sb0){ try{ toast('Chưa kết nối CSDL.','error'); }catch(_){ } return; }
    try{ toast('Đang tạo mã QR cho '+students.length+' học viên…','info'); }catch(_){ }
    var tempWrap = document.createElement('div'); tempWrap.style.cssText='position:fixed;left:-9999px;top:-9999px;';
    document.body.appendChild(tempWrap);
    var cards = [];
    for(var i=0;i<students.length;i++){
      var r = students[i], name = nameOf0(r), signed = null;
      try{
        var rr = await sb0.rpc('gl_sign_checkin_code', { p_hoc_vien_id: r.id });
        if(!rr.error) signed = rr.data;
        else console.error('[gxGlPrintQrCards] gl_sign_checkin_code:', rr.error);
      }catch(exQ){ console.error('[gxGlPrintQrCards]', exQ); }
      if(!signed){
        cards.push('<div style="display:inline-block;width:170px;margin:8px;text-align:center;border:1px solid #ccc;border-radius:8px;padding:8px;vertical-align:top;"><span>(Không ký được mã QR)</span><b style="font-size:12px;display:block;margin-top:4px;">'+esc0(name)+'</b></div>');
        continue;
      }
      var qrHolder = document.createElement('div'); tempWrap.appendChild(qrHolder);
      new window.QRCode(qrHolder, {text: signed, width:140, height:140});
      var canvas = qrHolder.querySelector('canvas');
      var dataUrl = canvas ? canvas.toDataURL('image/png') : '';
      cards.push('<div style="display:inline-block;width:170px;margin:8px;text-align:center;border:1px solid #ccc;border-radius:8px;padding:8px;vertical-align:top;">'
        + (dataUrl ? '<img src="'+dataUrl+'" width="140" height="140" alt="QR" />' : '<span>(Không tạo được QR)</span>')
        + '<b style="font-size:12px;display:block;margin-top:4px;">'+esc0(name)+'</b></div>');
    }
    tempWrap.remove();
    window.openPrintView({ title: 'Thẻ QR Điểm Danh — '+(title||''), bodyHtml: '<div style="text-align:center;">'+cards.join('')+'</div>' });
  };

  var QR_STREAM=null, QR_RAF=null;
  window.gxGlOpenQrScanModal = function(students, onHit){
    var old=document.getElementById('glQrScanModal');
    if(old){
      /* [FIX_PLAN B5 / JS-26] old.remove() một mình KHÔNG dừng camera của lần mở TRƯỚC —
         QR_STREAM/QR_RAF là biến dùng chung ở cấp module, còn close() (dừng đúng camera) là hàm
         CỤC BỘ riêng của từng lần gọi nên không gọi lại được từ đây. Mở lại modal trong khi lần
         trước còn đang mở (chưa bấm ✕) trước đây khiến MediaStream cũ mồ côi — không còn tham
         chiếu nào để dừng — camera + đèn báo vẫn sáng tới khi tải lại trang. Tự dừng đúng ở đây
         trước khi gỡ modal cũ. */
      if(QR_RAF){ cancelAnimationFrame(QR_RAF); QR_RAF=null; }
      if(QR_STREAM){ QR_STREAM.getTracks().forEach(function(t){ t.stop(); }); QR_STREAM=null; }
      old.remove();
    }
    var html='<div id="glQrScanModal" class="modal fixed inset-0 z-[9600] flex items-center justify-center bg-black/70 p-3">'
      +'<div class="w-full max-w-sm rounded-lg bg-parish-surface p-4 shadow-lg">'
      +'<div class="mb-2 flex items-center justify-between"><h3 class="text-[15px] font-bold text-parish-blue">📷 Quét QR Điểm Danh</h3><button type="button" id="glQrCloseBtn" class="rounded-full p-1 hover:bg-foreground/10"><i data-lucide="x" class="h-5 w-5"></i></button></div>'
      +'<div class="relative overflow-hidden rounded-md bg-black"><video id="glQrVideo" class="w-full" playsinline muted></video><canvas id="glQrCanvas" class="hidden"></canvas></div>'
      +'<p id="glQrStatus" class="mt-2 text-center text-[13px] text-muted-foreground">Đang mở camera…</p>'
      +'<div id="glQrLog" class="mt-1 max-h-24 space-y-0.5 overflow-y-auto text-[12px] text-parish-green"></div>'
      +'<button type="button" id="glQrManualBtn" class="mt-2 w-full rounded-md border border-parish-border px-3 py-2 text-[12px] font-semibold">Không dùng được camera? Nhập mã tay</button>'
      +'</div></div>';
    document.body.insertAdjacentHTML('beforeend', html);
    try{ if(window.lucide && window.lucide.createIcons) window.lucide.createIcons(); }catch(_){ }
    function close(){
      if(QR_RAF) cancelAnimationFrame(QR_RAF); QR_RAF=null;
      if(QR_STREAM){ QR_STREAM.getTracks().forEach(function(t){t.stop();}); QR_STREAM=null; }
      var e=document.getElementById('glQrScanModal'); if(e) e.remove();
    }
    document.getElementById('glQrCloseBtn').onclick = close;
    /* [FIX_PLAN_2 B11 — JS-48] "recently" trước đây khai báo BÊN TRONG IIFE camera (dưới), nên nút
       "Nhập mã tay" (ở scope NGOÀI, không nhìn thấy biến đó) không hề chống trùng — gõ lại đúng 1
       mã sau khi tưởng quét lỗi sẽ gọi decode() lần 2, điểm danh trùng. Hoisted lên đây để CẢ camera
       lẫn nhập tay dùng chung đúng 1 bộ nhớ chống trùng trong 4 giây. */
    var recently={};
    function seenRecently(code){
      var now=Date.now();
      if(recently[code] && (now-recently[code])<4000) return true;
      recently[code]=now;
      return false;
    }
    document.getElementById('glQrManualBtn').onclick = async function(){
      var code = await window.sfPrompt('Dán/nhập mã QR vừa quét (hoặc dán nguyên chuỗi in trên thẻ):'); if(!code) return;
      code = code.trim();
      if(seenRecently(code)) return;
      decode(code);
    };
    /* [FIX_PLAN_2 B11 — JS-47] Không còn so khớp trực tiếp code===student.id nữa — phải xác minh
       chữ ký qua gl_verify_checkin_code() (SECURITY DEFINER, biết khoá bí mật) rồi mới nhận lại id
       thật. decode() giờ là async vì cần 1 lượt gọi RPC. */
    async function decode(code){
      var logEl = document.getElementById('glQrLog');
      var sb0 = (typeof getSupabase==='function') ? getSupabase() : null;
      if(!sb0){ if(logEl) logEl.insertAdjacentHTML('afterbegin', '<div class="text-parish-danger">✕ Chưa kết nối CSDL</div>'); return; }
      var vr;
      try{ vr = await sb0.rpc('gl_verify_checkin_code', { p_code: code }); }
      catch(exV){ if(logEl) logEl.insertAdjacentHTML('afterbegin', '<div class="text-parish-danger">✕ Lỗi xác minh mã QR</div>'); console.error('[decode]', exV); return; }
      var hocVienId = (vr && !vr.error) ? vr.data : null;
      if(vr && vr.error) console.error('[gl_verify_checkin_code]', vr.error);
      if(!hocVienId){ if(logEl) logEl.insertAdjacentHTML('afterbegin', '<div class="text-parish-danger">✕ Mã QR không hợp lệ hoặc không phải thẻ đã in từ hệ thống</div>'); return; }
      var st = (students||[]).find(function(x){ return String(x.id)===String(hocVienId); });
      if(!st){ if(logEl) logEl.insertAdjacentHTML('afterbegin', '<div class="text-parish-danger">✕ Mã không khớp học viên nào trong lớp</div>'); return; }
      if(logEl) logEl.insertAdjacentHTML('afterbegin', '<div>✓ Đã điểm danh: '+esc0(nameOf0(st))+'</div>');
      if(typeof onHit==='function') onHit(st.id, st);
    }
    (async function(){
      var statusEl=document.getElementById('glQrStatus');
      if(typeof window.jsQR !== 'function'){ if(statusEl) statusEl.textContent='Chưa tải được thư viện quét QR — dùng "Nhập mã tay" bên dưới.'; return; }
      if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ if(statusEl) statusEl.textContent='Trình duyệt này không hỗ trợ camera — dùng "Nhập mã tay" bên dưới.'; return; }
      try{ QR_STREAM = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}); }
      catch(err){ if(statusEl) statusEl.textContent='Không mở được camera (bị từ chối quyền truy cập?) — dùng "Nhập mã tay" bên dưới.'; return; }
      var video=document.getElementById('glQrVideo'); if(!video){ QR_STREAM.getTracks().forEach(function(t){t.stop();}); return; }
      video.srcObject = QR_STREAM; await video.play().catch(function(){});
      if(statusEl) statusEl.textContent='Đưa mã QR trên thẻ học viên vào giữa khung hình…';
      var canvas=document.getElementById('glQrCanvas'); var ctx=canvas.getContext('2d',{willReadFrequently:true});
      function tick(){
        if(!document.getElementById('glQrScanModal')) return;
        if(video.readyState===video.HAVE_ENOUGH_DATA){
          canvas.width=video.videoWidth; canvas.height=video.videoHeight;
          ctx.drawImage(video,0,0,canvas.width,canvas.height);
          var img=ctx.getImageData(0,0,canvas.width,canvas.height);
          var code=window.jsQR(img.data,img.width,img.height,{inversionAttempts:'dontInvert'});
          if(code && code.data && !seenRecently(code.data)){ decode(code.data.trim()); }
        }
        QR_RAF=requestAnimationFrame(tick);
      }
      QR_RAF=requestAnimationFrame(tick);
    })();
  };
})();
