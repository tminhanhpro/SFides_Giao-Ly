#!/usr/bin/env python3
"""Chụp lại ảnh minh họa cho docs/HUONG-DAN-SU-DUNG.md (9.1, cập nhật 8.7.1 cho giao diện menu trái) bằng dữ liệu mẫu.
Cần: pip install playwright && playwright install chromium, và `npm run vendor` (để có CSS/biểu tượng).
Chạy:  python3 tools/chup-anh-huong-dan.py [vi|en]   → ghi đè docs/anh/*.png (vi) hoặc docs/anh/en/*.png (en)
Chỉ dùng dữ liệu giả; không đụng đến dữ liệu thật (mở bằng trình duyệt sạch, không phải Electron)."""
import re
from playwright.sync_api import sync_playwright
import os, sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
URL='file://'+os.path.join(ROOT,'src','renderer','index.html')
LANG=sys.argv[1] if len(sys.argv)>1 else 'vi'   # vi → docs/anh/ ; en → docs/anh/en/ (8.7.3)
assert LANG in ('vi','en'), 'dùng: python3 tools/chup-anh-huong-dan.py [vi|en]'
O=os.path.join(ROOT,'docs','anh')+os.sep+('en'+os.sep if LANG=='en' else '')
os.makedirs(O,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.dismiss())
    pg.goto(URL); pg.wait_for_timeout(800)
    if LANG=='en': pg.evaluate("SFIDES.ui.set({lang:'en'})"); pg.wait_for_timeout(500)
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
     const hv=(await c.from('giao_ly_hoc_vien').select().eq('lop_id',lop.id)).data||[];
     await c.from('giao_ly_bai_hoc').insert([{lop_id:lop.id,ngay_hoc:'2026-12-06',tieu_de:'Bài 5: Mười điều răn',noi_dung:'Học thuộc 10 điều răn.'},{lop_id:lop.id,ngay_hoc:'2026-12-13',tieu_de:'Bài 6: Bí tích Hòa giải'}]);
     await c.from('giao_ly_lich_hoc').insert([{lop_id:lop.id,thu:0,gio_bat_dau:'08:00',gio_ket_thuc:'09:30',dia_diem:'Phòng 1',ap_dung_ca_nam:true},{lop_id:lop.id,thu:6,gio_bat_dau:'19:00',gio_ket_thuc:'20:00',dia_diem:'Hội trường'}]);
     await c.from('giao_ly_bang_diem').insert(hv.map((h,i)=>({lop_id:lop.id,hoc_vien_id:h.id,hk1_mieng:[8,9],hk1_15p:[7+i%3],hk1_giua_ky:7+i%3,hk1_thi:8,hk2_mieng:[8],hk2_15p:[8],hk2_giua_ky:7,hk2_thi:8})));
     await c.from('giao_ly_su_kien').insert({ten:'Trại hè thiếu nhi'});
     await c.from('pastoral_registrations').insert({type:'giao_ly',status:'approved',full_name:'Lê Văn Cường',class_level:'Rước Lễ 1'});
     SFIDES.db.flush();}""")
    pg.click('[data-shell-user]'); pg.click('[data-shell-act=\"logout\"]'); pg.wait_for_timeout(700)
    pg.screenshot(path=O+'03-dang-nhap.png')
    pg.fill('#sfLogin [name=username]','quantri'); pg.fill('#sfLogin [name=password]','matkhau1')
    pg.click('#sfLogin button[type=submit]'); pg.wait_for_timeout(1500)
    pg.screenshot(path=O+'04-man-hinh-chinh.png')
    # Giao diện mới: 6 thẻ nằm trong tab con của Lớp Giáo Lý; bấm tab con rồi chụp đúng thẻ.
    def sec(sub,card,name):
        pg.click(f'[data-gl-subtab="{sub}"]'); pg.wait_for_timeout(500)
        loc=pg.locator(card).first
        loc.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        loc.screenshot(path=O+name)
    sec('student','#glStudentCard','05-hoc-vien.png')
    sec('grade','#glGradeCard','06-bang-diem.png')
    sec('exam','#glExamCard','09-khao-thi.png')
    sec('schedule','#glScheduleCard','10-lich-hoc.png')
    pg.evaluate("window.scrollTo(0,0)")
    pg.click('[data-nav="sukien"]'); pg.wait_for_timeout(700); pg.screenshot(path=O+'11-su-kien.png')
    pg.click('[data-nav="dangky"]'); pg.wait_for_timeout(700); pg.screenshot(path=O+'12-dang-ky.png')
    pg.click('[data-nav="lop"]'); pg.wait_for_timeout(500)
    # tài khoản
    pg.evaluate("window.scrollTo(0,0)")
    pg.click('[data-nav="taikhoan"]'); pg.wait_for_timeout(500); pg.screenshot(path=O+'07-tai-khoan.png'); pg.click('#sfAcc [data-act=close]'); pg.wait_for_timeout(300)
    pg.click('[data-nav="dongbo"]'); pg.wait_for_timeout(600); pg.screenshot(path=O+'08-dong-bo.png')
    pg.keyboard.press('Escape')
    # 8.7.2 — chế độ tối và đổi ngôn ngữ (ảnh tiếng Việt; chụp xong trả về sáng + tiếng Việt)
    pg.click('[data-nav="lop"]'); pg.click('[data-gl-subtab="student"]'); pg.wait_for_timeout(500)
    pg.screenshot(path=O+'14-nut-sang-toi-ngon-ngu.png',clip={'x':232,'y':0,'width':1048,'height':56})
    pg.click('[data-shell-act="theme"]'); pg.wait_for_timeout(600)
    pg.screenshot(path=O+'13-che-do-toi.png')
    pg.click('[data-shell-act="theme"]'); pg.wait_for_timeout(400)
    pg.click('[data-shell-lang]'); pg.wait_for_timeout(700)
    pg.screenshot(path=O+'15-doi-ngon-ngu.png')
    pg.click('[data-shell-lang]'); pg.wait_for_timeout(500)
    print('Lỗi trang:', errs or 'không'); b.close()
