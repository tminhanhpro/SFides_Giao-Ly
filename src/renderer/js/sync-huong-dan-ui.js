/* SFides — sync-huong-dan-ui.js (8.9.7.3): mục "Hướng dẫn thiết lập đồng bộ (từ A đến Z)" ở đầu khung Đồng bộ.
 * Mỗi bước là MỘT câu văn bản đầy đủ (không thẻ lồng) để bộ dịch Việt/Anh khớp được. Chỉ đọc, không đổi dữ liệu. */
(function(){
  'use strict';
  var KIEM_TRA = 'Kiểm tra: ở hai máy, mở thư mục SFides-DongBo trong File Explorer hoặc Finder, tạo thử một tệp văn bản ở máy này và chờ nó hiện ở máy kia; thấy rồi thì xóa tệp thử và sang phần C.',
      BAO_MAT = 'Chỉ chia sẻ thư mục cho người được phép: ai vào được thư mục đều đọc được các gói dữ liệu.';
  var PARTS = [
    ['A. Hiểu cách đồng bộ hoạt động', [
      'SFides không có máy chủ. Mỗi máy ghi gói dữ liệu của mình vào một thư mục chung trên Google Drive, OneDrive hoặc Dropbox, và đọc gói của các máy khác trong thư mục đó.',
      'Đồng bộ không tức thời: cần cả hai máy mở app và dịch vụ đám mây đã tải xong tệp.',
      'Máy quản trị (hoặc trưởng ban) có đủ dữ liệu. Máy giáo lý viên chỉ có và chỉ sửa các lớp được phân công; thay đổi của giáo lý viên được gửi về máy quản trị.'
    ]],
    ['B. Chuẩn bị thư mục chung bằng Google Drive (làm một lần)', [
      'Trên mọi máy (Windows hoặc Mac), tải Drive cho máy tính (Drive for desktop) từ trang chính thức của Google: vào drive.google.com, bấm biểu tượng bánh răng và chọn mục tải Drive cho máy tính.',
      'Cài đặt, mở Drive for desktop và đăng nhập bằng tài khoản Google; xong, Google Drive xuất hiện trong File Explorer (Windows) hoặc Finder (Mac).',
      'Trên máy quản trị: vào drive.google.com, bấm Mới (New), chọn Thư mục mới (New folder) và đặt tên là SFides-DongBo.',
      'Bấm chuột phải thư mục SFides-DongBo, chọn Chia sẻ (Share), nhập địa chỉ Gmail của từng người cần đồng bộ, đặt quyền Người chỉnh sửa (Editor) rồi bấm Gửi (Send); nếu mọi máy dùng cùng một tài khoản Google thì bỏ qua bước này và bước kế tiếp.',
      'Trên mỗi máy dùng tài khoản Google khác: vào drive.google.com, mở Được chia sẻ với tôi (Shared with me), bấm chuột phải thư mục SFides-DongBo, chọn Sắp xếp (Organize) rồi Thêm lối tắt (Add shortcut), chọn Drive của tôi (My Drive) và bấm Thêm (Add).',
      'Trong Drive for desktop, bấm biểu tượng bánh răng, chọn Tùy chọn (Preferences), mở Thư mục từ Drive (Folders from Drive), ở mục tùy chọn đồng bộ Drive của tôi (My Drive syncing options) chọn Mirror files (sao chép tệp) để tệp luôn có sẵn trên máy; cách này tải về toàn bộ Drive của tôi nên cần đủ dung lượng ổ đĩa.',
      'Nếu giữ chế độ mặc định Stream files (truyền trực tuyến), bấm chuột phải thư mục SFides-DongBo trong File Explorer hoặc Finder, chọn Truy cập ngoại tuyến (Offline access) rồi Có sẵn ngoại tuyến (Available offline) (trên Mac chỉ cần chọn Có sẵn ngoại tuyến), và đợi dấu tích xanh hiện ra; nếu không, SFides có thể không đọc được tệp khi chưa tải về máy.',
      'Để Drive for desktop luôn chạy khi dùng SFides, và đợi nó báo đã đồng bộ xong trước khi bấm Đồng bộ ngay.',
      KIEM_TRA,
      'Khi chọn thư mục trong SFides ở các phần sau, bấm Chọn thư mục… và duyệt tới ổ Google Drive, vào My Drive (Drive của tôi) rồi chọn thư mục SFides-DongBo (hoặc lối tắt của nó).',
      'Ví dụ đường dẫn sau khi chọn (tên ổ đĩa và tên người dùng trên máy bạn sẽ khác): Windows G:\\My Drive\\SFides-DongBo; Mac /Users/tên-của-bạn/Library/CloudStorage/GoogleDrive-email-của-bạn/My Drive/SFides-DongBo. Bấm Mở thư mục đã chọn để xem lại thư mục, hoặc Chép đường dẫn để gửi cho người cùng cài.',
      'Dùng OneDrive hoặc Dropbox thay cho Google Drive: bỏ qua các bước cài Drive ở trên và làm theo phần B2 (OneDrive) hoặc phần B3 (Dropbox) ngay bên dưới.',
      BAO_MAT
    ]],
    ['B2. Chuẩn bị thư mục chung bằng OneDrive thay cho Google Drive (làm một lần)', [
      'Trên mọi máy, Windows thường đã có sẵn OneDrive; nếu chưa có, hoặc trên Mac, tải OneDrive từ trang chính thức của Microsoft: vào onedrive.com, chọn Tải xuống (Download) rồi cài bản cho Windows hoặc Mac.',
      'Mở OneDrive và đăng nhập bằng tài khoản Microsoft; xong, thư mục OneDrive xuất hiện trong File Explorer (Windows) hoặc Finder (Mac).',
      'Trên máy quản trị: vào onedrive.com, bấm Thêm mới (Add new), chọn Thư mục (Folder) và đặt tên là SFides-DongBo.',
      'Chọn thư mục SFides-DongBo, bấm Chia sẻ (Share), nhập địa chỉ email Microsoft của từng người cần đồng bộ, đặt quyền Có thể chỉnh sửa (Can edit) rồi bấm Gửi (Send); nếu mọi máy dùng cùng một tài khoản Microsoft thì bỏ qua bước này và bước kế tiếp.',
      'Trên mỗi máy dùng tài khoản Microsoft khác: vào onedrive.com, mở mục Được chia sẻ (Shared), bấm chuột phải thư mục SFides-DongBo và chọn Thêm lối tắt vào Tệp của tôi (Add shortcut to My files).',
      'Chờ thư mục SFides-DongBo hiện trong thư mục OneDrive ở File Explorer hoặc Finder; nếu nó chỉ hiện như lối tắt internet (mở ra trang web chứ không mở ra thư mục) thì SFides không dùng được, hãy gỡ lối tắt rồi thêm lại, hoặc dùng cùng một tài khoản Microsoft trên các máy.',
      'Bấm chuột phải thư mục SFides-DongBo trong File Explorer hoặc Finder, chọn Luôn giữ trên thiết bị này (Always keep on this device) và đợi dấu tích xanh đặc hiện ra; nếu để chế độ chỉ-trực-tuyến (biểu tượng đám mây), SFides có thể không đọc được tệp khi chưa tải về máy.',
      'Để OneDrive luôn chạy khi dùng SFides (biểu tượng đám mây ở khay hệ thống hoặc thanh menu), và đợi nó báo đã đồng bộ xong trước khi bấm Đồng bộ ngay.',
      KIEM_TRA,
      'Khi chọn thư mục trong SFides ở các phần sau, bấm Chọn thư mục… và duyệt tới thư mục OneDrive của bạn rồi chọn thư mục SFides-DongBo (hoặc lối tắt của nó).',
      'Ví dụ đường dẫn sau khi chọn (tên người dùng trên máy bạn sẽ khác; tài khoản cơ quan hoặc trường có thư mục tên dạng OneDrive - tên-tổ-chức): Windows C:\\Users\\tên-của-bạn\\OneDrive\\SFides-DongBo; Mac /Users/tên-của-bạn/Library/CloudStorage/OneDrive-Personal/SFides-DongBo. Bấm Mở thư mục đã chọn để xem lại thư mục, hoặc Chép đường dẫn để gửi cho người cùng cài.',
      BAO_MAT
    ]],
    ['B3. Chuẩn bị thư mục chung bằng Dropbox thay cho Google Drive (làm một lần)', [
      'Trên mọi máy (Windows hoặc Mac), tải ứng dụng Dropbox từ trang chính thức: vào dropbox.com/install, bấm Tải xuống (Download) rồi cài bản cho Windows hoặc Mac.',
      'Mở Dropbox và đăng nhập bằng tài khoản Dropbox; xong, thư mục Dropbox xuất hiện trong File Explorer (Windows) hoặc Finder (Mac).',
      'Trên máy quản trị: vào dropbox.com, bấm Tạo (Create), chọn Thư mục (Folder) và đặt tên là SFides-DongBo; hoặc tạo thẳng thư mục này trong thư mục Dropbox ở File Explorer hoặc Finder.',
      'Bấm chuột phải thư mục SFides-DongBo trong File Explorer hoặc Finder, chọn Chia sẻ (Share) cạnh biểu tượng Dropbox, nhập địa chỉ email của từng người cần đồng bộ, đặt quyền Có thể chỉnh sửa (Can edit) rồi bấm Chia sẻ (Share); nếu mọi máy dùng cùng một tài khoản Dropbox thì bỏ qua bước này và bước kế tiếp.',
      'Trên mỗi máy dùng tài khoản Dropbox khác: mở email lời mời hoặc vào dropbox.com, mục Thông báo (Notifications) và bấm Tham gia thư mục (Join folder) dưới thư mục SFides-DongBo; tài khoản cần có email đã được xác minh.',
      'Chờ thư mục SFides-DongBo hiện trong thư mục Dropbox ở File Explorer hoặc Finder; thư mục được chia sẻ tự đồng bộ giữa mọi thành viên, không cần thêm lối tắt.',
      'Nếu thư mục SFides-DongBo hiện biểu tượng đám mây (Chỉ trực tuyến, Online-only), bấm chuột phải thư mục, chọn Smart Sync rồi Cục bộ (Local) (Smart Sync chỉ có ở một số gói Dropbox); nếu thư mục không có trên máy vì bị bỏ ra trong Đồng bộ chọn lọc (Selective Sync), hãy bật lại nó ở đó; nếu không, SFides có thể không đọc được tệp.',
      'Để Dropbox luôn chạy khi dùng SFides (biểu tượng Dropbox ở khay hệ thống hoặc thanh menu), và đợi nó báo đã cập nhật xong trước khi bấm Đồng bộ ngay.',
      KIEM_TRA,
      'Khi chọn thư mục trong SFides ở các phần sau, bấm Chọn thư mục… và duyệt tới thư mục Dropbox của bạn rồi chọn thư mục SFides-DongBo.',
      'Ví dụ đường dẫn sau khi chọn (tên người dùng trên máy bạn sẽ khác): Windows C:\\Users\\tên-của-bạn\\Dropbox\\SFides-DongBo; Mac /Users/tên-của-bạn/Dropbox/SFides-DongBo hoặc /Users/tên-của-bạn/Library/CloudStorage/Dropbox/SFides-DongBo tùy phiên bản Dropbox. Bấm Mở thư mục đã chọn để xem lại thư mục, hoặc Chép đường dẫn để gửi cho người cùng cài.',
      BAO_MAT
    ]],
    ['C. Máy quản trị (máy chính)', [
      'Đăng nhập bằng tài khoản quản trị. Vào menu Tài khoản, tạo tài khoản cho từng giáo lý viên, rồi phân công lớp cho họ ở mục Phân công GLV.',
      'Vào menu Đồng bộ, ở khung Đồng bộ qua thư mục chung bấm Chọn thư mục… và chọn thư mục SFides đã chuẩn bị.',
      'Bấm Đồng bộ ngay. App ghi gói của máy này và các gói riêng cho từng giáo lý viên vào thư mục.',
      'Muốn tự chạy theo giờ: ở mục Lịch tự đồng bộ, bật lịch, chọn kiểu lịch (mỗi ngày, các thứ trong tuần hoặc mỗi N phút), nhập giờ rồi bấm Lưu lịch.',
      'Có thể bấm Chạy thử ngay để kiểm tra; kết quả hiện ở Lần chạy gần nhất.'
    ]],
    ['D. Máy giáo lý viên (làm một lần cho mỗi máy)', [
      'Chuẩn bị: máy quản trị đã tạo tài khoản cho giáo lý viên, đã phân công lớp (phần C) và đã bấm Đồng bộ ngay để ghi gói riêng vào thư mục chung. Hãy hỏi quản trị tên đăng nhập và mật khẩu được cấp cho bạn.',
      'Trên máy giáo lý viên, làm các bước cài và chia sẻ thư mục ở phần B, B2 hoặc B3 cho tới bước Kiểm tra, để thấy thư mục chung và các tệp .sfides trong đó; chưa cần chọn thư mục trong SFides.',
      'Cài SFides và mở lần đầu. Ở màn Chào mừng, đừng tạo tài khoản quản trị mới: gõ tên đăng nhập quản trị đã cấp vào ô Tên đăng nhập của bạn (do quản trị cấp), rồi bấm Nhận từ thư mục chung…',
      'Chọn đúng thư mục chung (cùng thư mục máy quản trị đang dùng). App chỉ đọc gói đề tên bạn, nhập dữ liệu rồi báo Đã nhận dữ liệu cùng tài khoản đăng nhập; nếu báo không tìm thấy gói, kiểm tra lại tên đăng nhập hoặc nhờ quản trị bấm Đồng bộ ngay.',
      'App tự sang màn đăng nhập: đăng nhập bằng tài khoản giáo lý viên (lần đầu app có thể yêu cầu đổi mật khẩu).',
      'Từ đây máy này chỉ ghi các lớp được phân công và tự nhận gói riêng của mình mỗi 30 phút khi app đang mở. Giáo lý viên không có menu Đồng bộ nên không cần và không thể chỉnh lịch.',
      'Nếu không dùng được thư mục chung: nhờ quản trị chép cho bạn tệp gói riêng (tên có chữ -cho- và mã của bạn) trong thư mục chung qua USB hoặc Zalo, rồi ở màn Chào mừng bấm Nhận dữ liệu từ máy quản trị… và chọn tệp đó. Cách này chỉ nhận dữ liệu một lần: máy sẽ không tự đồng bộ vì giáo lý viên không có menu Đồng bộ để chọn thư mục.'
    ]],
    ['E. Thêm máy quản trị khác', [
      'Cài app và mở lần đầu. Ở màn Chào mừng, bấm Nhận dữ liệu từ máy quản trị… và chọn tệp gói đầy đủ (trên máy quản trị chính: menu Đồng bộ → Xuất toàn bộ, rồi gửi tệp qua USB hoặc Zalo).',
      'Đăng nhập bằng tài khoản quản trị, vào menu Đồng bộ, bấm Chọn thư mục… và chọn cùng thư mục chung, rồi bấm Đồng bộ ngay.',
      'Nếu hai quản trị cùng sửa một dòng, app sẽ hỏi bạn chọn bản nào khi bấm Đồng bộ ngay; nhận tự động sẽ không áp dụng gói còn xung đột chưa có quy tắc.'
    ]],
    ['F. Kiểm tra đã đồng bộ được chưa', [
      'Trên máy giáo lý viên: sửa một học viên của lớp mình rồi chờ khoảng 30 giây để app ghi gói vào thư mục chung.',
      'Chờ Google Drive / OneDrive / Dropbox tải xong, rồi trên máy quản trị bấm Đồng bộ ngay hoặc chờ đến giờ hẹn.',
      'Mở mục Nhật ký đồng bộ bên dưới: lần nhận gói mới phải hiện đúng giờ, người gửi và số dòng.'
    ]],
    ['G. Khi gặp sự cố', [
      'Chưa thấy gói của máy khác: kiểm tra hai máy chọn đúng cùng một thư mục và dịch vụ đám mây đã tải xong.',
      'Có dòng bị chặn: máy giáo lý viên gửi dòng của lớp không được phân công. Hãy kiểm tra phần phân công lớp ở máy quản trị.',
      'Gói còn xung đột cần chọn: bấm Đồng bộ ngay trên máy đó và chọn bản giữ lại; mọi quyết định tự động đều có trong Nhật ký đồng bộ.',
      'Lịch chỉ chạy khi app đang mở, theo đồng hồ của máy. Mở app muộn hơn giờ hẹn thì app chạy bù một lần.',
      'Mỗi lần nhập gói, app tự sao lưu dữ liệu trước khi áp dụng (menu Tệp → Mở thư mục sao lưu).'
    ]]
  ];
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function html(){
    return PARTS.map(function(p, i){
      return '<h4 class="sync__log-sub" id="sfGuideH'+i+'">'+esc(p[0])+'</h4><ol class="sync__guide-list" aria-labelledby="sfGuideH'+i+'">'
        + p[1].map(function(t){ return '<li>'+esc(t)+'</li>'; }).join('') + '</ol>';
    }).join('');
  }
  function section(host){
    host.innerHTML = '<section class="sync__log sync__guide" aria-labelledby="sfGuideTitle"><h3 id="sfGuideTitle" class="sync__dirtitle">Hướng dẫn thiết lập đồng bộ (từ A đến Z)</h3>'
      + '<p class="sync__hint">Các bước để nhiều máy dùng chung dữ liệu: chuẩn bị thư mục chung, thiết lập máy quản trị, máy giáo lý viên, rồi kiểm tra.</p>'
      + '<div class="sync__acts"><button type="button" class="sf-btn sf-btn--secondary" data-guide-toggle aria-expanded="false" aria-controls="sfGuideBody">Xem hướng dẫn</button></div>'
      + '<div id="sfGuideBody" class="sync__log-body" data-guide-body hidden></div></section>';
    var btn = host.querySelector('[data-guide-toggle]'), body = host.querySelector('[data-guide-body]');
    btn.onclick = function(){
      var on = body.hidden; body.hidden = !on; btn.setAttribute('aria-expanded', on ? 'true' : 'false'); btn.textContent = on ? 'Ẩn hướng dẫn' : 'Xem hướng dẫn';
      if(on && !body.innerHTML) body.innerHTML = html();
    };
  }
  window.SfidesSyncUI.guideSection = section; window.SfidesSyncUI.guideHtml = html; window.SfidesSyncUI.GUIDE_PARTS = PARTS;
})();
