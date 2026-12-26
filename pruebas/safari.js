// La página en WebKit, el motor de Safari, por WebDriver, con cambio de versión y sin servidor: xvfb-run node safari.js
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(n,c)=>{console.log(c?'ok   ':'FALLA',n);if(!c)process.exitCode=1},listo=async(f,t=9000)=>{for(const i=Date.now();Date.now()-i<t;await w(200))if(await f().catch(()=>0))return true;return false};
(async()=>{const S=fs.mkdtempSync(os.tmpdir()+'/saf-');fs.cpSync(path.join(__dirname,'../docs'),S,{recursive:true});
const g=await require('./github.js')(()=>S);for(const f of['index.html'])fs.writeFileSync(S+'/'+f,fs.readFileSync(S+'/'+f,'utf8').replaceAll('https://api.github.com',g.url));
const d=spawn('WebKitWebDriver',['--port=4477'],{stdio:'ignore'});await w(800);const q=async(m,r,b)=>{const x=await(await fetch('http://127.0.0.1:4477'+r,{method:m,body:b&&JSON.stringify(b)})).json();if(x.value?.error)throw Error(x.value.message||x.value.error);return x.value};
let s;try{s='/session/'+(await q('POST','/session',{capabilities:{alwaysMatch:{'webkitgtk:browserOptions':{binary:'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',args:['--automation']}}}})).sessionId;
const js=(f,...a)=>q('POST',s+'/execute/sync',{script:`return (${f})(...arguments)`,args:a}),ajs=(f)=>q('POST',s+'/execute/async',{script:`const d=arguments[arguments.length-1];(${f})().then(d,e=>d('E '+e))`,args:[]}),ve=u=>q('POST',s+'/url',{url:u});
await q('POST',s+'/window/rect',{width:500,height:900});await ve(g.url+'/hub/');console.log('     motor:',await js(()=>navigator.userAgent));
ok('abre',await listo(()=>js(()=>!!document.querySelector('.he'))));
await js(()=>{location.hash='yo'});await w(300);await js(()=>document.querySelector('[data-a=idioma][data-id=es]').click());await w(300);
for(const t of['hoy','semana','anio','mapas','ideas','notas','claude','yo']){await js(t=>{location.hash=t},t);await w(350);const r=await js(()=>[document.querySelectorAll('#v *').length,document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('#v input:not([type=checkbox]):not([type=range]),#v textarea')].filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).length]);ok(`${t}: con contenido, sin desborde, letra de campos ≥16`,r[0]>8&&r[1]<=0&&r[2]==0);if(r[1]>0||r[2])console.log('    ',r);fs.writeFileSync(`/tmp/w-${t}.png`,Buffer.from(await q('GET',s+'/screenshot'),'base64'))}
const cod='H1.'+await js(()=>Sinc.nuevaLlave())+'.asdddddffff.'+g.tok;
ok('comprime y cifra ida y vuelta',await ajs(`async()=>{const k=Sinc.nuevaLlave(),o={a:'ñandú',b:[1,2]};return JSON.stringify(await Sinc.desempacar(k,await Sinc.empacar(k,o)))==JSON.stringify(o)}`)===true);
await js(c=>{const i=document.querySelector('#codn');i.value=c;i.form.requestSubmit()},cod);ok('conecta y guarda en GitHub',await listo(async()=>g.puts==1&&/Última vez/.test(await js(()=>document.querySelector('#nube').textContent))));
ok('queda guardada para usar sin internet',await listo(()=>ajs(`async()=>{await navigator.serviceWorker.ready;const k=await caches.keys();return k.length==1&&(await(await caches.open(k[0])).keys()).length>=9&&!!navigator.serviceWorker.controller}`)));
await js(()=>{location.hash='hoy'});await w(300);await js(()=>document.querySelector('[data-a=agua][data-n="1"]').click());
g.red=false;fs.renameSync(S+'/index.html',S+'/x.html');await ve(g.url+'/hub/?1');ok('sin internet abre con los datos',await listo(()=>js(()=>/^1/.test(document.querySelector('.ag .n').innerText))));fs.renameSync(S+'/x.html',S+'/index.html');g.red=true;
for(const f of['version.js','sw.js'])fs.writeFileSync(S+'/'+f,fs.readFileSync(S+'/'+f,'utf8').replace(/\d+\.\d+\.\d+/g,'1.9.0'));
await ve(g.url+'/hub/?2');ok('se actualiza sola a la nueva',await listo(()=>js(()=>HUB.v=='1.9.0'&&/^1/.test(document.querySelector('.ag .n').innerText)),12000));
}catch(e){console.log('ROTO',e.message);process.exitCode=1}finally{if(s)await q('DELETE',s).catch(()=>{});d.kill();g.cierra()}})();
