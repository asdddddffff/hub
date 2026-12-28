/* Unir y cifrar datos entre la PC y el celular. Lo usan las dos aplicaciones. */
(raiz=>{
const PUERTO=47823,C=raiz.crypto,te=new TextEncoder,td=new TextDecoder;
/* texto igual para datos iguales, sin importar el orden de las claves */
const orden=v=>Array.isArray(v)?'['+v.map(orden).join()+']':v&&typeof v=='object'?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+orden(v[k])).join()+'}':JSON.stringify(v)??'null';
const igual=(a,b)=>a===b||orden(a)==orden(b)&&(a===undefined)==(b===undefined);
const esObj=v=>v&&typeof v=='object'&&!Array.isArray(v),conId=l=>Array.isArray(l)&&l.length>0&&l.every(x=>esObj(x)&&x.id!=null);
const SUMA=['agua','mov','pag'],TEXTO=['x','linea'];
/* unión de tres partes: lo último en común, lo mío y lo del otro */
function fusion(base,a,b,k){
  if(igual(a,b))return a;if(igual(a,base))return b;if(igual(b,base))return a;
  if(a===undefined)return b;if(b===undefined)return a; /* editar le gana a borrar */
  if([a,b].every(l=>Array.isArray(l)&&(conId(l)||!l.length))&&(conId(a)||conId(b))){
    const m=l=>new Map((Array.isArray(l)?l:[]).filter(esObj).map(x=>[x.id,x])),B=m(base),X=m(a),Y=m(b),r=[],ya=new Set,
      va=id=>{if(ya.has(id))return;ya.add(id);const v=fusion(B.get(id),X.get(id),Y.get(id));if(v!==undefined)r.push(v)};
    /* el orden: el de quien lo cambió; si lo cambiaron los dos, el mío */
    const en=l=>l.filter(x=>B.has(x.id)&&X.has(x.id)&&Y.has(x.id)).map(x=>x.id).join(),o=Array.isArray(base)?en(base):'',[p,q]=o&&en(a)==o&&en(b)!=o?[b,a]:[a,b];
    p.forEach(x=>{va(x.id)});q.forEach((y,i)=>{if(ya.has(y.id))return;const prev=q[i-1]&&r.findIndex(z=>z.id==q[i-1].id),n=r.length;va(y.id);if(r.length>n){const z=r.pop();r.splice(prev===undefined?0:prev<0?r.length:prev+1,0,z)}});
    return r}
  if(Array.isArray(a)&&Array.isArray(b)&&a.length==b.length&&(a.length==8&&typeof a[0]=='number'||esObj(a[0])))return a.map((x,i)=>fusion(base?.[i],x,b[i]));
  if(esObj(a)&&esObj(b)&&a.p&&b.p&&a.c!=b.c&&a.c!=base?.c&&b.c!=base?.c)return(b.f||0)>(a.f||0)?b:a; /* con contraseña no se puede unir por dentro: queda lo último */
  if(esObj(a)&&esObj(b)){const o={},z=esObj(base)?base:{};for(const c of new Set([...Object.keys(a),...Object.keys(b)])){const v=fusion(z[c],a[c],b[c],c);if(v!==undefined)o[c]=v}return o}
  if(SUMA.includes(k)&&typeof a=='number'&&typeof b=='number')return Math.max(0,a+b-(+base||0));
  if(TEXTO.includes(k)&&typeof a=='string'&&typeof b=='string')return a.includes(b)?a:b.includes(a)?b:a+(k=='x'?'\n\n':' ')+b;
  if(k=='f'||k=='rec')return Math.max(a,b);
  return a}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codigo=()=>{const s=[...C.getRandomValues(new Uint8Array(10))].map(n=>LETRAS[n%32]).join('');return s.slice(0,5)+'-'+s.slice(5)};
const limpio=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const clave=async c=>C.subtle.deriveKey({name:'PBKDF2',salt:te.encode('hub-enlace-1'),iterations:200000,hash:'SHA-256'},await C.subtle.importKey('raw',te.encode(limpio(c)),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const cifrar=async(k,o)=>{const iv=C.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await C.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(JSON.stringify(o)))),r=new Uint8Array(12+d.length);r.set(iv);r.set(d,12);return b64(r)};
const abrir=async(k,s)=>{const r=de64(s);return JSON.parse(td.decode(await C.subtle.decrypt({name:'AES-GCM',iv:r.subarray(0,12)},k,r.subarray(12))))};
const huella=async s=>[...new Uint8Array(await C.subtle.digest('SHA-256',te.encode(s)))].slice(0,12).map(n=>n.toString(16).padStart(2,'0')).join('');
/* paquete para GitHub: comprimido y después cifrado con una llave al azar de 256 bits */
const pasa=async(u,t)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
const nuevaLlave=()=>b64(C.getRandomValues(new Uint8Array(32))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const llaveDe=k=>C.subtle.importKey('raw',de64(k.replace(/-/g,'+').replace(/_/g,'/')+'='),'AES-GCM',false,['encrypt','decrypt']);
/* cuatro letras que identifican la llave sin mostrarla, para comparar equipos (las calcula igual el widget) */
const huellaLlave=async k=>{const q=await C.subtle.importKey('raw',de64(k.replace(/-/g,'+').replace(/_/g,'/')+'='),'AES-CTR',false,['encrypt']),r=new Uint8Array(await C.subtle.encrypt({name:'AES-CTR',counter:te.encode('huella de hub  1'),length:32},q,new Uint8Array(16)));return[r[0],r[1]].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()};
/* GitHub puede confundir un archivo binario con texto UTF-16 y devolverlo cambiado: por eso va escrito en base64, con esta marca adelante */
const MARCA='HUB1:',enTexto=s=>{try{return atob(String(s).replace(/\s/g,'').slice(0,8)).startsWith(MARCA)}catch{return false}};
const empacar=async(k,o)=>{const z=await pasa(te.encode(JSON.stringify(o)),new CompressionStream('deflate-raw')),iv=C.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await C.subtle.encrypt({name:'AES-GCM',iv},await llaveDe(k),z)),r=new Uint8Array(12+d.length);r.set(iv);r.set(d,12);return btoa(MARCA+b64(r))};
const desempacar=async(k,s)=>{s=s.replace(/\s/g,'');const r=de64(enTexto(s)?atob(s).slice(MARCA.length):s),z=new Uint8Array(await C.subtle.decrypt({name:'AES-GCM',iv:r.subarray(0,12)},await llaveDe(k),r.subarray(12)));return JSON.parse(td.decode(await pasa(z,new DecompressionStream('deflate-raw'))))};
raiz.Sinc={PUERTO,orden,igual,fusion,codigo,limpio,clave,cifrar,abrir,huella,nuevaLlave,huellaLlave,empacar,desempacar,enTexto};
})(globalThis);
