/* SFides — i18n.js (bước 4.1): bộ dịch Việt → Anh áp lên giao diện đang hiện.
 * Mã gốc vẫn viết tiếng Việt; khi chọn English thì thay chữ trên màn hình theo từ điển, chọn lại Việt thì trả chữ gốc.
 * Chỉ dịch khi KHỚP NGUYÊN chuỗi (hoặc theo mẫu), nên dữ liệu người dùng nhập không bị dịch từng phần.
 * Vùng không dịch: thêm data-no-i18n. Bản in luôn tiếng Việt. alert/confirm/prompt được bọc để dịch câu hỏi (4.6.1); menu/hộp thoại của main.js đổi theo qua window.sfLang (4.6.3).
 * Thêm từ: SfidesI18n.add({ 'Lưu':'Save' }, [[/^Còn (\d+) giây$/, '$1 seconds left']]) */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesI18n = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var dict = Object.create(null), patterns = [];
  var ATTRS = ['placeholder','title','aria-label','alt'];
  var SKIP = 'script,style,textarea,[data-no-i18n],[contenteditable="true"]';

  function add(words, pats){
    Object.keys(words||{}).forEach(function(k){ dict[k.normalize('NFC')] = words[k]; });
    (pats||[]).forEach(function(p){ patterns.push(p); });
  }
  function find(s){
    if(s in dict) return dict[s];
    for(var i=0;i<patterns.length;i++) if(patterns[i][0].test(s)){
      var pt = patterns[i];
      /* quy tắc có cờ thứ ba (4.8.6): nhóm bắt được là TÊN CÓ SẴN TRONG TỪ ĐIỂN (vd. tên bí tích) thì dịch luôn; quy tắc khác giữ nguyên nhóm */
      if(pt[2]) return s.replace(pt[0], pt[1].replace(/\$(\d)/g, function(_, n){ var g = s.match(pt[0])[n]; return (g in dict) ? dict[g] : g; }));
      return s.replace(pt[0], pt[1]);
    }
    return null;
  }
  /* Giữ khoảng trắng hai đầu và biểu tượng đứng trước ("🌙 Tối", "+ Tạo lớp") */
  function translate(text){
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(String(text)), core = m[2].normalize('NFC').replace(/\s+/g,' ');
    if(!core) return text;
    var hit = find(core);
    if(hit===null){
      var p = /^([^\p{L}\p{N}]+)([\s\S]+)$/u.exec(core);
      if(p){ var t = find(p[2]); if(t!==null) hit = p[1] + t; }
    }
    return hit===null ? text : m[1] + hit + m[3];
  }

  function attach(ui, win){
    var doc = win.document, memo = new WeakMap(), touched = new Set(), observer = null, printing = false, subs = [];
    function lang(){ return ui.get().lang; }
    /* 4.6.1 — alert/confirm/prompt của trình duyệt không phải chữ trên trang nên bộ theo dõi không thấy: bọc lại để dịch câu hỏi khi đang ở English */
    ['alert','confirm','prompt'].forEach(function(name){
      var orig = win[name]; if(typeof orig!=='function' || orig.sfI18n) return;
      var wrapped = function(msg){
        var args = Array.prototype.slice.call(arguments);
        if(lang()==='en' && !printing && typeof msg==='string') args[0] = translate(msg);
        return orig.apply(win, args);
      };
      wrapped.sfI18n = true; win[name] = wrapped;
    });

    function slot(node, key){
      var m = memo.get(node); if(!m){ m = {}; memo.set(node, m); }
      return m[key] || (m[key] = {});
    }
    function swap(node, key, current, write){
      var s = slot(node, key);
      if(s.en !== undefined && current === s.en) return;   /* chính mình vừa ghi */
      var en = translate(current);
      if(en === current){ s.en = undefined; return; }
      s.vi = current; s.en = en; touched.add(node); write(en);
    }
    function skipped(el){ return !el || !!(el.closest && el.closest(SKIP)); }
    function textNode(n){
      var p = n.parentNode; if(skipped(p)) return;
      /* <option> không có value thì chữ CHÍNH LÀ giá trị → giữ giá trị gốc trước khi dịch */
      if(p.tagName==='OPTION' && !p.hasAttribute('value') && translate(n.nodeValue)!==n.nodeValue) p.setAttribute('value', p.value);
      swap(n, 'text', n.nodeValue, function(v){ n.nodeValue = v; });
    }
    function element(el){
      if(el.closest('[data-no-i18n]')) return;
      ATTRS.forEach(function(a){
        var v = el.getAttribute(a); if(v) swap(el, a, v, function(x){ el.setAttribute(a, x); });
      });
    }
    function walk(node){
      if(node.nodeType===3) return textNode(node);
      if(node.nodeType!==1) return;
      element(node);
      for(var c = node.firstChild; c; c = c.nextSibling) walk(c);
    }
    function restore(){
      touched.forEach(function(node){
        var m = memo.get(node); if(!m) return;
        Object.keys(m).forEach(function(k){
          var s = m[k]; if(s.en===undefined) return;
          if(k==='text'){ if(node.nodeValue===s.en) node.nodeValue = s.vi; }
          else if(node.getAttribute(k)===s.en) node.setAttribute(k, s.vi);
          s.en = undefined;
        });
      });
      touched.clear();
    }
    function onMutate(list){
      list.forEach(function(r){
        if(r.type==='characterData') textNode(r.target);
        else if(r.type==='attributes') element(r.target);
        else Array.prototype.forEach.call(r.addedNodes, walk);
      });
      touched.forEach(function(n){ if(!n.isConnected) touched.delete(n); });
    }
    function apply(){
      var en = lang()==='en' && !printing;
      doc.documentElement.lang = en ? 'en' : 'vi';
      /* 4.6.3 — menu và hộp thoại hệ thống (tiến trình chính của Electron) đổi theo; trên trình duyệt không có cầu nối thì bỏ qua */
      if(win.sfLang && typeof win.sfLang.set==='function'){ try{ win.sfLang.set(lang()); }catch(_){} }
      if(observer){ observer.disconnect(); observer = null; }
      if(en){
        walk(doc.body);
        observer = new win.MutationObserver(onMutate);
        observer.observe(doc.body, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:ATTRS });
      } else restore();
      subs.slice().forEach(function(f){ try{ f(lang()); }catch(_){} });
    }
    function toggle(){ ui.set({ lang: lang()==='en' ? 'vi' : 'en' }); }
    function bindButton(btn){
      function paint(){
        if(btn.isConnected===false){ subs = subs.filter(function(f){ return f!==paint; }); return; }
        var en = lang()==='en';
        btn.textContent = en ? 'EN' : 'VIE'; /* viết tắt ngôn ngữ ĐANG DÙNG, bấm để đổi sang ngôn ngữ kia; viên thuốc do CSS [data-lang-pill] */
        btn.setAttribute('aria-label', en ? 'Chuyển sang tiếng Việt' : 'Switch to English');
      }
      btn.setAttribute('data-no-i18n', ''); btn.setAttribute('data-lang-pill', '');
      btn.hidden = false;
      btn.addEventListener('click', toggle);
      paint(); subs.push(paint);
    }
    ui.onChange(function(next, before){ if(next.lang!==before.lang) apply(); });
    win.addEventListener('beforeprint', function(){ printing = true; apply(); });
    win.addEventListener('afterprint', function(){ printing = false; apply(); });
    apply();
    return { apply:apply, toggle:toggle, bindButton:bindButton, lang:lang };
  }
  return { add:add, translate:translate, attach:attach };
});
