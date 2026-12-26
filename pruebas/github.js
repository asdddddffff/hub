// Imita lo que Hub usa de la API de GitHub. Uso: const g=await require('./github.js')()
/* Como el GitHub de verdad: si el archivo no es texto simple, lo devuelve pasado de UTF-16 a UTF-8 (visto en producción el 26/12/2026) */
const devuelve=c=>{const d=Buffer.from(c,'base64');if(d.every(x=>x<128))return c;return Buffer.from(Buffer.from(d.subarray(0,d.length&~1)).swap16().toString('utf16le')+(d.length&1?'\ufffd':'')).toString('base64')};
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path');
module.exports=(sitio)=>new Promise(ok=>{const g={tok:'github_pat_'+'a'.repeat(82),archivo:null,puts:0,red:true,privado:true,existe:true,anterior:null,viejo:false,comeRespuesta:false};
 const s=http.createServer(async(q,r)=>{const p=[];for await(const c of q)p.push(c);const H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*, Authorization','Access-Control-Allow-Methods':'*','Access-Control-Expose-Headers':'ETag, X-RateLimit-Remaining','X-RateLimit-Remaining':'4000','Cache-Control':'private, max-age=60'};
  const fin=(c,o,h={})=>{r.writeHead(c,{...H,...h});r.end(c==304||o==null?'':JSON.stringify(o))};
  if(!g.red)return r.destroy();if(q.method=='OPTIONS')return fin(204);const u=q.url.split('?')[0];
  if(sitio&&u.startsWith('/hub/')){try{const f=path.join(sitio(),u.slice(5)||'index.html'),d=fs.readFileSync(f);r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});return r.end(d)}catch{return fin(404,{})}}
  if(q.headers.authorization!='Bearer '+g.tok)return fin(401,{});
  if(u=='/user')return fin(200,{login:'asdddddffff'});if(!g.existe)return fin(404,{});
  if(u=='/repos/asdddddffff/hub-datos')return fin(200,{private:g.privado});
  if(u!='/repos/asdddddffff/hub-datos/contents/hub.txt')return fin(404,{});
  if(q.method=='GET'){const a=g.viejo&&g.anterior||g.archivo;if(!a)return fin(404,{});if(q.headers['if-none-match']==`"${a.sha}"`)return fin(304);return fin(200,{sha:a.sha,content:devuelve(a.content).replace(/.{60}/g,'$&\n')},{ETag:`"${a.sha}"`})}
  const b=JSON.parse(Buffer.concat(p));if((g.archivo?.sha)!==b.sha)return fin(g.archivo&&!b.sha?422:409,{});g.anterior=g.archivo;g.archivo={content:b.content,sha:crypto.randomBytes(20).toString('hex')};g.puts++;if(g.comeRespuesta){g.comeRespuesta=false;return r.destroy()}fin(200,{content:{sha:g.archivo.sha}})});
 s.listen(0,'127.0.0.1',()=>{g.url='http://127.0.0.1:'+s.address().port;g.cierra=()=>{s.close();s.closeAllConnections()};ok(g)})});
