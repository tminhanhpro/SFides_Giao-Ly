#!/usr/bin/env python3
"""8.9.6 — thử mục "Lịch tự đồng bộ" trên Chromium thật (trang thử dựng từ đúng các tệp của app, không cần Electron).
Chạy: python3 tools/check-dong-bo-lich.py   (cần playwright cho Python và Chromium)"""
import os, sys, tempfile
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); r = os.path.join(root, 'src', 'renderer')
html = f'''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="file://{r}/css/tokens.css"><link rel="stylesheet" href="file://{r}/css/components.css"></head>
<body><div id="host" style="max-width:640px"></div>
<script src="file://{r}/js/i18n.js"></script><script src="file://{r}/js/i18n-tu-dien.js"></script><script src="file://{r}/js/sync-lich.js"></script>
<script>
window.__toasts = []; window.toast = function(m, k){{ window.__toasts.push(m); }};
window.SfidesSyncUI = {{}}; var meta = {{}}, jobs = [];
window.SFIDES = {{ sched: SfidesSyncSchedule.create({{ meta: function(){{ return meta; }}, persist: function(){{}}, isBusy: function(){{ return false; }},
  job: function(f){{ jobs.push(f); return new Promise(function(ok){{ setTimeout(function(){{ ok({{ receive:{{ packs:2, rows:7, manual:1, denied:0, errors:[] }}, wrote:true }}); }}, 120); }}); }} }}) }};
window.__jobs = jobs;
</script><script src="file://{r}/js/sync-lich-ui.js"></script></body></html>'''
fails = []
def ok(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False, encoding='utf-8') as f: f.write(html); page_path = f.name
with sync_playwright() as p:
    b = p.chromium.launch()
    for scheme in ('light', 'dark'):
        pg = b.new_page(viewport={'width': 900, 'height': 700}, color_scheme=scheme); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto('file://' + page_path)
        pg.evaluate("SfidesSyncUI.scheduleSection(document.getElementById('host'))")
        vis = lambda s: pg.locator(s).first.is_visible()
        ok(vis('[data-sched-save]') and vis('[data-sched-run]') and vis('[data-sched-on]'), f'{scheme}: có công tắc, Lưu lịch, Chạy thử ngay')
        ok(pg.input_value('[data-sched-times]') == '08:00' and vis('[data-sched-times]') and not vis('[data-sched-every]') and not vis('[data-sched-w=days]'), f'{scheme}: kiểu Mỗi ngày chỉ hiện ô giờ')
        ok('Lịch đang tắt' in pg.inner_text('[data-sched-stat]'), f'{scheme}: tắt → "Lịch đang tắt"')
        pg.select_option('[data-sched-mode]', 'weekly')
        ok(vis('[data-sched-w=days]') and vis('[data-sched-times]') and not vis('[data-sched-every]'), f'{scheme}: kiểu thứ trong tuần hiện 7 ô thứ + giờ')
        ok(pg.locator('[data-sched-day]').count() == 7 and pg.locator('[data-sched-day]:checked').count() == 5, f'{scheme}: mặc định Thứ Hai–Thứ Sáu')
        pg.evaluate("document.querySelectorAll('[data-sched-day]').forEach(function(e){ e.checked = false; })")
        pg.click('[data-sched-save]'); ok('Chọn ít nhất một ngày' in pg.inner_text('[data-sched-err]'), f'{scheme}: không chọn thứ nào → báo lỗi')
        pg.locator('label.sf-check', has_text='Thứ Hai').click(); ok(pg.locator('[data-sched-day]:checked').count() == 1, f'{scheme}: bấm nhãn Thứ Hai tick được ô'); pg.fill('[data-sched-times]', '8:00, 25:00'); pg.click('[data-sched-save]')
        ok('Giờ không hợp lệ: 25:00' in pg.inner_text('[data-sched-err]'), f'{scheme}: giờ sai → báo lỗi dưới mục')
        pg.fill('[data-sched-times]', '8:00, 17:30'); pg.check('[data-sched-on]'); pg.click('[data-sched-save]')
        ok(pg.inner_text('[data-sched-err]') == '' and pg.input_value('[data-sched-times]') == '08:00, 17:30', f'{scheme}: lưu được, giờ chuẩn hóa 08:00, 17:30')
        ok('Lịch đang tắt' not in pg.inner_text('[data-sched-stat]') and 'Lần tới' in pg.inner_text('[data-sched-stat]'), f'{scheme}: bật → có "Lần tới"')
        ok(pg.evaluate('window.__toasts.length') == 1, f'{scheme}: có thông báo đã lưu')
        pg.select_option('[data-sched-mode]', 'interval'); ok(vis('[data-sched-every]') and not vis('[data-sched-times]'), f'{scheme}: kiểu mỗi N phút chỉ hiện ô số phút')
        pg.fill('[data-sched-every]', '3'); pg.click('[data-sched-save]'); ok('từ 5 đến 1440' in pg.inner_text('[data-sched-err]'), f'{scheme}: 3 phút → báo lỗi')
        pg.fill('[data-sched-every]', '15'); pg.click('[data-sched-save]'); ok(pg.inner_text('[data-sched-err]') == '', f'{scheme}: 15 phút lưu được')
        pg.click('[data-sched-run]')
        ok(pg.locator('.sync__sched').get_attribute('aria-busy') == 'true' and pg.is_disabled('[data-sched-run]') and pg.is_disabled('[data-sched-save]'), f'{scheme}: đang chạy → khóa nút, aria-busy')
        pg.wait_for_function("!document.querySelector('.sync__sched').hasAttribute('aria-busy')")
        t = pg.inner_text('[data-sched-stat]')
        ok('Đã nhận 7 thay đổi từ 2 gói.' in t and 'Đã ghi gói của máy này.' in t and '1 gói cần bạn chọn' in t, f'{scheme}: kết quả lần chạy hiện đủ')
        ok(pg.evaluate('window.__jobs') == [True], f'{scheme}: Chạy thử ngay gọi job với force=true')
        ok(pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), f'{scheme}: không tràn ngang')
        pg.set_viewport_size({'width': 420, 'height': 800})
        ok(pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), f'{scheme}: 420 px không tràn ngang')
        ok(not errs, f'{scheme}: không lỗi JS {errs}')
        if scheme == 'dark': pg.screenshot(path=os.path.join(tempfile.gettempdir(), 'lich-dark.png'))
        pg.close()
    b.close()
os.unlink(page_path)
print('\nTất cả đạt' if not fails else f'\n{len(fails)} mục lỗi'); sys.exit(1 if fails else 0)
