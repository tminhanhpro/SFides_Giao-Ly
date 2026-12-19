/* SFides — ui-settings.js (bước 1.3): cài đặt giao diện của MÁY này (chế độ sáng/tối, ngôn ngữ).
 * Lưu trong dữ liệu app (db.state.meta.ui → data.json), KHÔNG dùng localStorage và KHÔNG đi vào bảng dữ liệu
 * nên không bị đồng bộ sang máy khác. Dùng: SFIDES.ui.get() / .set({theme:'dark'}) / .onChange(fn). */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesUiSettings = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var DEFAULTS = { theme:'system', lang:'vi' };
  var VALID = { theme:['system','light','dark'], lang:['vi','en'] };

  function clean(o){
    var out = {}; o = (o && typeof o==='object') ? o : {};
    Object.keys(DEFAULTS).forEach(function(k){ out[k] = VALID[k].indexOf(o[k])>=0 ? o[k] : DEFAULTS[k]; });
    return out;
  }
  function create(db){
    var subs = [];
    function meta(){ return db.state.meta; }
    function get(){ return clean(meta().ui); }
    function set(patch){
      if(!patch || typeof patch!=='object') throw new Error('Cài đặt giao diện không hợp lệ.');
      Object.keys(patch).forEach(function(k){
        if(!(k in DEFAULTS)) throw new Error('Không có cài đặt giao diện: '+k);
        if(VALID[k].indexOf(patch[k])<0) throw new Error('Giá trị không hợp lệ cho '+k+': '+patch[k]);
      });
      var before = get(), next = clean(Object.assign({}, before, patch));
      if(JSON.stringify(before)===JSON.stringify(next) && meta().ui) return next;
      meta().ui = next; db.persist();
      subs.slice().forEach(function(f){ try{ f(next, before); }catch(_){} });
      return next;
    }
    function onChange(f){ subs.push(f); return function(){ subs = subs.filter(function(x){ return x!==f; }); }; }
    return { get:get, set:set, onChange:onChange, DEFAULTS:DEFAULTS };
  }
  return { create:create, clean:clean, DEFAULTS:DEFAULTS, VALID:VALID };
});
