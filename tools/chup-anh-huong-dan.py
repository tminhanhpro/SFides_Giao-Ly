#!/usr/bin/env python3
"""Chụp lại ảnh minh họa cho docs/HUONG-DAN-SU-DUNG.md (9.1) bằng dữ liệu mẫu.
Cần: pip install playwright && playwright install chromium, và `npm run vendor` (để có CSS/biểu tượng).
Chạy:  python3 tools/chup-anh-huong-dan.py   → ghi đè docs/anh/*.png
Chỉ dùng dữ liệu giả; không đụng đến dữ liệu thật (mở bằng trình duyệt sạch, không phải Electron)."""
import re
from playwright.sync_api import sync_playwright
import os
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
URL='file://'+os.path.join(ROOT,'src','renderer','index.html')
O=os.path.join(ROOT,'docs','anh')+os.sep
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.dismiss())
    pg.goto(URL); pg.wait_for_timeout(800)
    pg.screenshot(path=O+'01-lan-dau.png')
    f=lambda n,v: pg.fill(f'#sfSetup [name={n}]',v)
    f('parish_name','Giáo xứ Thánh Tâm (mẫu)'); f('diocese_name','Giáo phận Bà Rịa'); f('address','123 Đường Mẫu'); f('phone','0900 000 000')
    f('full_name','Nguyễn Văn Quản'); f('username','quantri'); f('password','matkhau1'); f('password2','matkhau1')
    pg.click('#sfSetup button[type=submit]'); pg.wait_for_timeout(1500)
    pg.screenshot(path=O+'02-khoa-khoi-phuc.png')
    pg.check('#sfKey [data-ok]'); pg.click('#sfKey [data-go]'); pg.wait_for_timeout(800)
    pg.evaluate("""async()=>{const c=SFIDES.db.client;
     const lop=(await c.from('giao_ly_lop').insert({ten_lop:'Rước Lễ 1',thu_tu:1}).select().single()).data;
     await c.from('giao_ly_lop').insert({ten_lop:'Thêm Sức 1',thu_tu:2});
     const names=['Nguyễn Văn An','Trần Thị Bình','Lê Minh Châu','Phạm Gia Hân','Võ Thanh Tùng'];
     await c.from('giao_ly_hoc_vien').insert(names.map(n=>({ho_ten:n,lop_id:lop.id})));
     await c.from('giao_ly_su_kien').insert({ten:'Trại hè thiếu nhi'});
     await c.from('pastoral_registrations').insert({type:'giao_ly',status:'approved',full_name:'Lê Văn Cường',class_level:'Rước Lễ 1'});
     SFIDES.db.flush();}""")
    pg.click('#sfLogout'); pg.wait_for_timeout(700)
    pg.screenshot(path=O+'03-dang-nhap.png')
    pg.fill('#sfLogin [name=username]','quantri'); pg.fill('#sfLogin [name=password]','matkhau1')
    pg.click('#sfLogin button[type=submit]'); pg.wait_for_timeout(1500)
    pg.screenshot(path=O+'04-man-hinh-chinh.png')
    def sec(title,name):
        loc=pg.locator('div.rounded-lg.bg-parish-surface',has=pg.locator('h2,h3',has_text=title)).first
        loc.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        loc.screenshot(path=O+name)
    sec('Học Viên','05-hoc-vien.png')
    sec('Bảng Điểm','06-bang-diem.png')
    sec('Khảo Thí','09-khao-thi.png')
    sec('Lịch Học','10-lich-hoc.png')
    pg.evaluate("window.scrollTo(0,0)")
    pg.click('[data-gl-section="sukien"]'); pg.wait_for_timeout(700); pg.screenshot(path=O+'11-su-kien.png')
    pg.click('[data-gl-section="dangky"]'); pg.wait_for_timeout(700); pg.screenshot(path=O+'12-dang-ky.png')
    pg.click('[data-gl-section="lop"]'); pg.wait_for_timeout(500)
    # tài khoản
    pg.evaluate("window.scrollTo(0,0)")
    pg.click('#sfAccBtn'); pg.wait_for_timeout(500); pg.screenshot(path=O+'07-tai-khoan.png'); pg.click('#sfAcc [data-act=close]'); pg.wait_for_timeout(300)
    pg.click('#sfSyncBtn'); pg.wait_for_timeout(600); pg.screenshot(path=O+'08-dong-bo.png')
    pg.keyboard.press('Escape')
    print('Lỗi trang:', errs or 'không'); b.close()
