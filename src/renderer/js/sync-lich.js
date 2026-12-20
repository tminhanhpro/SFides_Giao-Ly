/* SFides — sync-lich.js (8.9.6): LỊCH tự đồng bộ do người dùng đặt (nhận + ghi gói qua thư mục chung).
 * Cài đặt của MÁY này, lưu ở db.state.meta.syncSchedule (không phải bảng dữ liệu → không bị đồng bộ sang máy khác, như meta.ui).
 *   { enabled, mode:'daily'|'weekly'|'interval', times:['HH:MM'…], days:[0..6] (0 = Chủ nhật; chỉ mode weekly), every:phút (mode interval),
 *     enabledAt, lastRunAt, last:{ at, ok, packs, rows, manual, denied, errors, wrote, skipped, reason? } }  (reason = loại lỗi thư mục chung — xem sync-loi-thu-muc.js; chỉ có khi lỗi là do thư mục)
 * - daily: mỗi ngày vào các mốc giờ; weekly: các thứ đã chọn vào các mốc giờ; interval: cứ mỗi N phút (5–1440) kể từ lần chạy trước.
 * - Bộ hẹn giờ kiểm mỗi 30 giây. Tới mốc thì chạy; mở app muộn hơn mốc đã lỡ → chạy bù MỘT lần (không chạy bù mốc từ trước lúc bật lịch).
 * - Đang bận (hộp thoại / đang nhập liệu) thì hoãn, không tính là đã chạy, 30 giây sau thử lại.
 * deps: { meta(), persist(), job(force) → { receive:{…}, wrote, writeError? }, kindOf(câu lỗi) → loại lỗi thư mục | null (không bắt buộc), now(), isBusy(), setInterval, clearInterval, setTimeout } */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesSyncSchedule = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var TICK = 30000, MIN_EVERY = 5, MAX_EVERY = 1440, MAX_TIMES = 12, HHMM = /^([01]?\d|2[0-3]):([0-5]\d)$/;
  var DEFAULTS = { enabled:false, mode:'daily', times:['08:00'], days:[1,2,3,4,5], every:60 };

  function normTime(t){ var m = HHMM.exec(String(t==null?'':t).trim()); return m ? (m[1].length<2?'0':'')+m[1]+':'+m[2] : null; }
  function normTimes(a){
    var out = [];
    (Array.isArray(a) ? a : []).forEach(function(t){ var n = normTime(t); if(n && out.indexOf(n)<0) out.push(n); });
    return out.sort().slice(0, MAX_TIMES);
  }
  function normDays(a){
    var out = [];
    (Array.isArray(a) ? a : []).forEach(function(d){ d = Number(d); if(d===Math.floor(d) && d>=0 && d<=6 && out.indexOf(d)<0) out.push(d); });
    return out.sort(function(x, y){ return x-y; });
  }
  function clean(o){
    o = (o && typeof o==='object') ? o : {};
    var times = normTimes(o.times), days = normDays(o.days), every = Math.round(Number(o.every));
    var c = {
      enabled: o.enabled===true, mode: ['daily','weekly','interval'].indexOf(o.mode)>=0 ? o.mode : DEFAULTS.mode,
      times: times.length ? times : DEFAULTS.times.slice(), days: days.length ? days : DEFAULTS.days.slice(),
      every: every>=MIN_EVERY && every<=MAX_EVERY ? every : DEFAULTS.every
    };
    if(o.enabledAt) c.enabledAt = String(o.enabledAt);
    if(o.lastRunAt) c.lastRunAt = String(o.lastRunAt);
    if(o.last && typeof o.last==='object') c.last = o.last;
    return c;
  }

  function at(day, hhmm){ var p = hhmm.split(':'); return new Date(day.getFullYear(), day.getMonth(), day.getDate(), Number(p[0]), Number(p[1]), 0, 0); }
  function slotsOn(cfg, day){
    if(cfg.mode==='weekly' && cfg.days.indexOf(day.getDay())<0) return [];
    return cfg.times.map(function(t){ return at(day, t); });
  }
  function shift(d, n){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()+n, 12, 0, 0, 0); }
  /* mốc gần nhất ≤ now (daily / weekly) */
  function prevSlot(cfg, now){
    for(var b=0; b<=8; b++){
      var s = slotsOn(cfg, shift(now, -b)).filter(function(x){ return x.getTime() <= now.getTime(); }).sort(function(x, y){ return y-x; });
      if(s.length) return s[0];
    }
    return null;
  }
  /* mốc sớm nhất > now */
  function nextSlot(cfg, now){
    for(var a=0; a<=8; a++){
      var s = slotsOn(cfg, shift(now, a)).filter(function(x){ return x.getTime() > now.getTime(); }).sort(function(x, y){ return x-y; });
      if(s.length) return s[0];
    }
    return null;
  }
  function base(cfg){ var t = Date.parse(cfg.lastRunAt || cfg.enabledAt || ''); return isNaN(t) ? null : t; }
  /* đến hạn chưa? */
  function isDue(cfg, now){
    if(!cfg.enabled) return false;
    var b = base(cfg); if(b===null) return false;
    if(cfg.mode==='interval') return now.getTime() - b >= cfg.every*60000;
    var s = prevSlot(cfg, now); return !!s && s.getTime() > b;
  }
  /* lần chạy tới (null nếu tắt) */
  function nextRun(cfg, now){
    if(!cfg.enabled) return null;
    if(isDue(cfg, now)) return now;
    if(cfg.mode==='interval'){ var b = base(cfg); return new Date((b===null ? now.getTime() : b) + cfg.every*60000); }
    return nextSlot(cfg, now);
  }

  function validate(patch, cur){
    var o = Object.assign({}, patch);
    if('mode' in o && ['daily','weekly','interval'].indexOf(o.mode)<0) throw new Error('Kiểu lịch không hợp lệ.');
    if('times' in o){
      var list = Array.isArray(o.times) ? o.times : [];
      list.forEach(function(t){ if(!normTime(t)) throw new Error('Giờ không hợp lệ: '+t); });
      if(!normTimes(list).length) throw new Error('Nhập ít nhất một giờ.');
      o.times = normTimes(list);
    }
    if('days' in o){ if(!normDays(o.days).length) throw new Error('Chọn ít nhất một ngày trong tuần.'); o.days = normDays(o.days); }
    if('every' in o){ var e = Number(o.every); if(!(e===Math.floor(e) && e>=MIN_EVERY && e<=MAX_EVERY)) throw new Error('Số phút phải từ '+MIN_EVERY+' đến '+MAX_EVERY+'.'); o.every = e; }
    return o;
  }

  function create(d){
    var timer = null, first = null, running = false;
    function holder(){ var m = d.meta(); return m; }
    function now(){ return d.now ? d.now() : new Date(); }
    function get(){ return clean(holder().syncSchedule); }
    function save(cfg){ holder().syncSchedule = cfg; if(d.persist) d.persist(); return cfg; }
    function set(patch){
      var cur = get(), o = validate(patch || {}, cur), next = clean(Object.assign({}, cur, o));
      if(o.enabled===true && !cur.enabled) next.enabledAt = now().toISOString();   /* chỉ chạy bù các mốc SAU lúc bật */
      if(o.enabled===false) next.enabledAt = cur.enabledAt;
      return save(next);
    }
    function status(){ var c = get(); return { enabled:c.enabled, lastRunAt:c.lastRunAt||null, last:c.last||null, next:nextRun(c, now()), running:running }; }

    /* force = true: "Chạy thử ngay" — bỏ qua giờ hẹn và việc đang bận */
    async function exec(force){
      if(running) return { skipped:'running' };
      running = true;
      try{
        var r, err = null;
        try{ r = await d.job(!!force); }catch(e){ err = e; }
        var rc = (r && r.receive) || {};
        if(!force && rc.skipped==='busy') return { skipped:'busy' };      /* chưa tính là đã chạy: 30 giây sau thử lại */
        var wErr = (r && r.writeError) || '';                       /* ghi gói của máy này hỏng (8.9.7.4d) cũng là một lỗi */
        var errors = (rc.errors ? rc.errors.length : 0) + (err ? 1 : 0) + (wErr ? 1 : 0), t = now().toISOString();
        var reason = null;                                          /* lý do là vấn đề của thư mục chung (Drive ngắt, hết chỗ, không quyền…) → loại lỗi; null nếu không phải */
        if(d.kindOf){
          var msgs = (rc.errors || []).concat(err ? [err.message] : [], wErr ? [wErr] : []);
          for(var mi=0; mi<msgs.length && !reason; mi++){ try{ reason = d.kindOf(String(msgs[mi])) || null; }catch(_){ } }
        }
        var cfg = get();
        cfg.lastRunAt = t;
        cfg.last = { at:t, ok: errors===0 && rc.skipped!=='no-dir' && rc.skipped!=='not-ready', packs:rc.packs||0, rows:rc.rows||0, manual:rc.manual||0, denied:rc.denied||0, errors:errors, wrote:!!(r && r.wrote), skipped:rc.skipped||null };
        if(reason) cfg.last.reason = reason;
        save(cfg);
        return { ran:true, last:cfg.last };
      } finally { running = false; }
    }
    async function tick(){
      var c = get(); if(!c.enabled || running) return { skipped:'idle' };
      if(!isDue(c, now())) return { skipped:'not-due' };
      if(d.isBusy && d.isBusy()) return { skipped:'busy' };
      return exec(false);
    }
    function start(){
      if(timer) return;
      var si = d.setInterval || (typeof setInterval==='function' ? setInterval : null), st = d.setTimeout || (typeof setTimeout==='function' ? setTimeout : null);
      if(!si) return;
      timer = si(function(){ tick().catch(function(){ }); }, TICK);
      if(st) first = st(function(){ tick().catch(function(){ }); }, 5000);   /* mở app muộn: chạy bù sớm */
    }
    function stop(){
      if(timer){ (d.clearInterval || clearInterval)(timer); timer = null; }
      if(first){ (d.clearTimeout || clearTimeout)(first); first = null; }
    }
    return { get:get, set:set, status:status, tick:tick, runNow:function(){ return exec(true); }, start:start, stop:stop };
  }
  return { create:create, clean:clean, isDue:isDue, nextRun:nextRun, prevSlot:prevSlot, nextSlot:nextSlot, normTime:normTime, DEFAULTS:DEFAULTS, TICK:TICK };
});
