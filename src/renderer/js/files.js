/* SFides — files.js : kho tệp offline (thay Supabase Storage).
 * create(db, adapter) → đối tượng truyền vào localdb qua opts.files
 * adapter: { write(key,bytes), read(key), remove(key), exists(key), url(key) }  — key dạng "bucket/duong/dan.ext"
 *  - fsAdapter(dir): dùng Node fs (tiến trình chính Electron / test)
 *  - Bản renderer sẽ gọi qua IPC tới cùng fsAdapter (bước 6.1)
 * Chỉ mục tệp (mime, kích thước) lưu trong db.state.meta.files để đồng bộ/sao lưu biết.
 */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports = factory();
  else root.SfidesFiles = factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  var MAX_BYTES = 25*1024*1024;

  function err(message, code){ return { message:message, code:code||'XX000', statusCode:code==='409'?'409':'400' }; }

  function cleanKey(bucket, path){
    var b = String(bucket||'').trim(), p = String(path||'').replace(/\\/g,'/').replace(/^\/+/,'');
    if(!/^[A-Za-z0-9_-]+$/.test(b)) return null;
    var segs = p.split('/');
    if(!p || segs.some(function(s){ return s==='' || s==='.' || s==='..'; })) return null;
    if(/[\x00-\x1f<>:"|?*]/.test(p)) return null;
    return b+'/'+segs.join('/');
  }
  async function toBytes(file){
    if(file==null) throw new Error('Không có dữ liệu tệp.');
    if(file instanceof Uint8Array) return file;
    if(typeof ArrayBuffer!=='undefined' && file instanceof ArrayBuffer) return new Uint8Array(file);
    if(typeof file.arrayBuffer==='function') return new Uint8Array(await file.arrayBuffer());
    if(typeof file==='string') return new TextEncoder().encode(file);
    throw new Error('Kiểu tệp không hỗ trợ.');
  }

  function create(db, adapter){
    function idx(){ var m=db.state.meta; if(!m.files) m.files={}; return m.files; }
    return {
      async put(bucket, path, file, o){
        o = o || {};
        var key = cleanKey(bucket,path); if(!key) return { data:null, error:err('Tên tệp không hợp lệ.') };
        try{
          var bytes = await toBytes(file);
          if(bytes.length>MAX_BYTES) return { data:null, error:err('Tệp quá lớn (tối đa 25 MB).') };
          if(!o.upsert && (idx()[key] || await adapter.exists(key))) return { data:null, error:err('The resource already exists','409') };
          await adapter.write(key, bytes);
          idx()[key] = { mime:o.contentType||(file&&file.type)||'application/octet-stream', size:bytes.length, updated_at:db.nowISO() };
          db.persist();
          return { data:{ path:String(path).replace(/^\/+/,''), fullPath:key }, error:null };
        }catch(e){ return { data:null, error:err(String(e&&e.message||e)) }; }
      },
      async remove(bucket, paths){
        var out=[];
        for(var i=0;i<(paths||[]).length;i++){
          var key = cleanKey(bucket,paths[i]); if(!key) continue;
          try{ await adapter.remove(key); }catch(_){ }
          if(idx()[key]){ delete idx()[key]; out.push({ name:paths[i] }); }
        }
        db.persist();
        return { data:out, error:null };
      },
      url(bucket, path){
        var key = cleanKey(bucket,path); return key ? adapter.url(key) : '';
      },
      async get(bucket, path){
        var key = cleanKey(bucket,path); if(!key) return { data:null, error:err('Tên tệp không hợp lệ.') };
        try{
          if(!idx()[key]) return { data:null, error:err('Object not found','404') };
          var bytes = await adapter.read(key);
          var mime = idx()[key].mime;
          var blob = (typeof Blob!=='undefined') ? new Blob([bytes],{type:mime}) : bytes;
          return { data:blob, error:null };
        }catch(e){ return { data:null, error:err(String(e&&e.message||e),'404') }; }
      },
      list:function(){ return Object.keys(idx()); }
    };
  }

  /* Bộ lưu bằng thư mục thật (Node) */
  function fsAdapter(dir, fs, nodePath){
    fs = fs || require('fs'); nodePath = nodePath || require('path');
    function full(key){
      var p = nodePath.join(dir, key.split('/').join(nodePath.sep));
      if(p.indexOf(nodePath.resolve(dir))!==0) throw new Error('Đường dẫn ngoài thư mục dữ liệu.');
      return p;
    }
    return {
      async write(key,bytes){ var p=full(key); await fs.promises.mkdir(nodePath.dirname(p),{recursive:true}); var tmp=p+'.tmp'; await fs.promises.writeFile(tmp,Buffer.from(bytes)); await fs.promises.rename(tmp,p); },
      async read(key){ return new Uint8Array(await fs.promises.readFile(full(key))); },
      async remove(key){ try{ await fs.promises.unlink(full(key)); }catch(e){ if(e.code!=='ENOENT') throw e; } },
      async exists(key){ try{ await fs.promises.access(full(key)); return true; }catch(_){ return false; } },
      url(key){ return 'sfides-file://'+key.split('/').map(encodeURIComponent).join('/'); }
    };
  }

  return { create:create, fsAdapter:fsAdapter, cleanKey:cleanKey };
});
