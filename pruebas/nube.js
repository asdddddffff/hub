// PC (Electron) e iPhone (navegador) unidos por un GitHub de mentira: xvfb-run node nube.js
const {_electron,chromium,devices}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path');
const w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(n,c)=>{console.log(c?'ok   ':'FALLA',n);if(!c)process.exitCode=1},listo=async(f,t=12000)=>{for(const i=Date.now();Date.now()-i<t;await w(150))if(await f().catch(()=>0))return true;return false};
const R=path.join(__dirname,'..'),EL=R+'/pc/node_modules/electron/dist/electron',D=fs.mkdtempSync(os.tmpdir()+'/hub-');
require('../web/sinc.js');(async()=>{const g=await require('./github.js')(()=>R+'/docs');
const pc=async()=>{const a=await _electron.launch({executablePath:EL,args:['--no-sandbox','--lang=es',process.env.HUB_APP||R+'/pc'],env:{...process.env,HUB_DATOS:D,HUB_API:g.url,HUB_SITIO:g.url+'/hub/'}}),p=await a.firstWindow();p.on('pageerror',e=>console.log('ERROR PC',e.message));p.on('console',m=>/error|warn/.test(m.type())&&console.log('consola PC',m.text()));await p.waitForSelector('.he');return[a,p]};
let[a,p]=await pc();const va=(q,h)=>q.evaluate(h=>{location.hash=h},h);
await a.evaluate(({shell})=>{globalThis.abiertos=[];shell.openExternal=u=>{globalThis.abiertos.push(u)}});
await p.locator('[data-f=flista] input').fill('De la PC');await p.locator('[data-f=flista] input').press('Enter');await va(p,'yo');
await p.click('[data-id=datos]');await p.click('[data-id=permiso]');await w(200);const ab=await a.evaluate(()=>globalThis.abiertos);ok('abre las páginas de GitHub',ab.length==2&&ab.every(u=>u.startsWith('https://github.com/')));
await p.screenshot({path:'/tmp/n-pc-1.png',fullPage:true});
const con=async t=>{await p.fill('#tok',t);await p.click('#ftok .p.a')},av=q=>q.textContent('#toast');
await con('hola');ok('permiso con otra forma avisa',/github_pat_/.test(await av(p)));
await con('github_pat_'+'b'.repeat(82));ok('permiso equivocado avisa',await listo(async()=>/no reconoce/.test(await av(p))));
g.privado=false;await con(g.tok);ok('exige que sea privado',await listo(async()=>/privado/.test(await av(p))));g.privado=true;
g.existe=false;await con(g.tok);ok('sin hub-datos avisa',await listo(async()=>/no llega/.test(await av(p))));g.existe=true;
await con(g.tok);ok('conecta y sube',await listo(async()=>g.puts==1&&/Última vez/.test(await p.textContent('#nube'))));
ok('lo guardado no se puede leer',!Buffer.from(g.archivo.content,'base64').toString('latin1').includes('De la PC'));
const nj=JSON.parse(fs.readFileSync(D+'/nube.json'));console.log('     permiso en la PC:',nj.c?'cifrado':'sin cifrado del sistema (Linux de prueba)');
await p.click('[data-a=verQr]');await w(200);await p.screenshot({path:'/tmp/n-pc-2.png',fullPage:true});await p.locator('.qr').screenshot({path:'/tmp/qr.png'});
await p.click('[data-a=copiaCod]');await w(400);const cod=await a.evaluate(({clipboard})=>clipboard.readText());ok('copia el código',/^H1\./.test(cod));
// iPhone: primero Safari con el enlace, después la app del ícono
const b=await chromium.launch(),tel=async(inst)=>{const c=await b.newContext({locale:'es-AR',...devices['iPhone 14'],permissions:['clipboard-read','clipboard-write'],serviceWorkers:'block'});if(inst)await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{value:true})});await c.route('https://api.github.com/**',async r=>{try{const q=r.request(),x=await fetch(g.url+new URL(q.url()).pathname,{method:q.method(),headers:{...(await q.allHeaders()),host:undefined}.authorization?Object.fromEntries(Object.entries(await q.allHeaders()).filter(([k])=>/^(authorization|if-none-match|content-type)$/.test(k))):{},body:q.postData()||undefined});await r.fulfill({status:x.status,headers:Object.fromEntries(x.headers),body:Buffer.from(await x.arrayBuffer())})}catch{await r.abort()}});const m=await c.newPage();m.on('pageerror',e=>console.log('ERROR CEL',e.message));m.on('console',x=>/error|warn/.test(x.type())&&!/40[149]|ERR_FAILED|422/.test(x.text())&&console.log('consola CEL',x.text()));return m};
let m=await tel(false);await m.goto(g.url+'/hub/#unir='+cod);await m.waitForSelector('[data-a=copiaUnir]');ok('Safari muestra los pasos y limpia la dirección',!/unir/.test(m.url()));await m.click('[data-a=copiaUnir]');ok('copia el mismo código',await m.evaluate(()=>navigator.clipboard.readText())==cod);await m.screenshot({path:'/tmp/n-cel-1.png'});
m=await tel(true);await m.goto(g.url+'/hub/');await m.waitForSelector('#codn');ok('la app nueva abre en Yo',/#yo/.test(m.url()));await m.screenshot({path:'/tmp/n-cel-2.png'});
await m.fill('#codn','H1.corto');await m.click('#fcod .p.a');ok('código incompleto avisa',/no está completo/.test(await av(m)));
await m.fill('#codn',' '+cod+' ');await m.click('#fcod .p.a');
const S=async q=>q==p?JSON.parse(fs.readFileSync(D+'/datos.json')):JSON.parse(await m.evaluate(()=>localStorage['hub27-datos']||'null'));
ok('el iPhone trae los datos',await listo(async()=>(await S(m)).lista[0].t=='De la PC'));await m.screenshot({path:'/tmp/n-cel-3.png'});
const agua=o=>Object.values(o.dias)[0]?.agua||0,ya=async q=>{await va(q,'yo');await q.click('[data-a=ahoraN]')};
await va(m,'hoy');await m.click('[data-a=agua][data-n="1"]');await m.click('[data-a=agua][data-n="1"]');await ya(m);await listo(async()=>g.puts==2);await ya(p);ok('del iPhone a la PC',await listo(async()=>agua(await S(p))==2));
// los dos sin internet
g.red=false;await va(p,'hoy');await va(m,'hoy');await p.click('[data-a=agua][data-n="1"]');await m.click('[data-a=agua][data-n="1"]');await m.click('[data-a=agua][data-n="1"]');await m.locator('[data-f=flista] input').fill('Del iPhone');await m.locator('[data-f=flista] input').press('Enter');await ya(p);ok('sin internet avisa',await listo(async()=>/Sin internet/.test(await p.textContent('#nube'))));
g.red=true;await Promise.all([ya(p),ya(m)]);ok('cambios a la vez se unen (2+1+2=5)',await listo(async()=>{const[x,y]=[await S(p),await S(m)];if(agua(x)==5&&agua(y)==5&&x.lista.length==2&&y.lista.length==2)return 1;await w(1500);await ya(p);await ya(m)},20000));
// GitHub contesta con una copia vieja
await w(500);await va(p,'hoy');await p.click('[data-a=agua][data-n="1"]');const n0=g.puts;await ya(p);await listo(async()=>g.puts>n0);g.viejo=true;await ya(p);await w(1200);ok('una respuesta atrasada no pisa nada',agua(await S(p))==6);g.viejo=false;
await ya(m);ok('y sigue',await listo(async()=>agua(await S(m))==6));
// se corta después de guardar: no se cuenta dos veces
await va(m,'hoy');g.comeRespuesta=true;await m.click('[data-a=agua][data-n="1"]');await ya(m);await listo(async()=>!g.comeRespuesta);await w(600);await ya(m);await listo(async()=>/Última vez: recién\. $/.test(await m.textContent('#nube')));await ya(p);await listo(async()=>agua(await S(p))>=7);await w(500);ok('corte al guardar: cuenta una sola vez',agua(await S(p))==7&&agua(await S(m))==7);
console.log('     reabriendo');await a.close();[a,p]=await pc();await va(p,'yo');ok('la PC reabre conectada',await listo(async()=>/Última vez/.test(await p.textContent('#nube'))));
ok('conectada queda en una línea, al final',await p.locator('.unido').evaluate(e=>e.offsetHeight<80&&!e.nextElementSibling)&&!await p.locator('[data-a=enlazar]').count());await p.click('[data-a=verN]');ok('con Opciones se despliega',await p.locator('[data-a=verQr]').count()==1&&await p.locator('[data-a=enlazar]').count()==1);
await p.click('[data-a=olvidarN]');await p.click('dialog .p.a');await w(200);ok('desconectar borra el permiso',!fs.existsSync(D+'/nube.json')&&await p.locator('#tok').count()==1);
const nube=q=>q.textContent('#nube'),bien=q=>listo(async()=>/recién\.\s*$/.test(await nube(q)));
// reconectar la PC conserva el código: el iPhone sigue andando
await p.fill('#tok',g.tok);await p.click('#ftok .p.a');ok('reconectar la PC no pregunta ni cambia el código',await bien(p)&&!await p.locator('dialog[open]').count());await ya(m);ok('y el iPhone sigue conectado',await bien(m)&&!await m.locator('#llaveMal').count());
// alguien subió con otro código
const otro=async()=>{const k=Sinc.nuevaLlave();g.anterior=g.archivo;g.archivo={content:await Sinc.empacar(k,{n:99,id:'z',s:{}}),sha:'f'.repeat(40)}};
await otro();await ya(p);ok('primero duda, sin alarmar',await listo(async()=>/Revisando/.test(await nube(p)))&&!await p.locator('#llaveMal').count());
for(const q of[p,m])await q.evaluate(()=>{HUB.paso=.02});await ya(p);await ya(m);
ok('la PC ofrece arreglarlo',await listo(async()=>await p.locator('#llaveMal [data-a=arreglaN]').count()==1,15000));ok('el iPhone pide el código ahí mismo',await listo(async()=>await m.locator('#llaveMal #codn').count()==1,15000));
await p.screenshot({path:'/tmp/n-pc-3.png'});await m.screenshot({path:'/tmp/n-cel-4.png'});
const copia=q=>q.evaluate(()=>{HUB.paso=.02;const b=document.createElement('button');b.dataset.a='copiaCod';document.querySelector('#v').append(b);b.click();b.remove()});
for(const[n,q]of[['PC',p],['iPhone',m]]){await copia(q);ok('no deja copiar un código que no sirve: '+n,await q.locator('dialog[open]').count()==1&&/ya no sirve/.test(await q.textContent('dialog[open]')));await q.click('dialog .p.a');await w(250)}
// arreglar mientras GitHub contesta con lo anterior
const n1=g.puts;await p.click('[data-a=arreglaN]');await p.click('dialog .p.a');await listo(async()=>g.puts>n1);g.viejo=true;await ya(p);await w(1500);ok('la copia atrasada no se toma por código viejo',!/otro código|Revisando/.test(await nube(p))&&!await p.locator('#llaveMal').count());g.viejo=false;
await ya(p);ok('la PC queda al día',await bien(p));await ya(m);{await copia(m);await w(900);{const h=q=>q.evaluate(()=>document.querySelector('#hue')?.textContent);if(!await m.locator('#hue').count())await m.click('[data-a=verN]');if(!await p.locator('#hue').count())await p.click('[data-a=verN]');await w(200);ok('PC e iPhone muestran las mismas cuatro letras',/^[0-9A-F]{4}$/.test(await h(m))&&await h(m)==await h(p));await m.click('[data-a=verN]');await p.click('[data-a=verN]')}
 ok('un código bueno se copia sin molestar',!await m.locator('dialog[open]').count()&&await m.evaluate(()=>navigator.clipboard.readText())==cod);
 const bueno=g.archivo;await otro();await copia(m);ok('si Hub todavía no se enteró, lo comprueba y avisa',await listo(async()=>/ya no sirve/.test(await m.textContent('dialog[open]')),6000));await m.click('dialog .p.a');g.archivo=bueno;await ya(m)}
ok('el iPhone vuelve con el mismo código',await bien(m)&&!await m.locator('#llaveMal').count());
// lo que subieron las versiones de antes (binario): GitHub lo devuelve cambiado; la PC lo reconoce por su huella y lo vuelve a subir
await a.close();const N=JSON.parse(fs.readFileSync(D+'/nube.json')),nn=JSON.parse(N.p);g.archivo={content:atob(g.archivo.content).slice(5),sha:nn.sha};nn.et='';fs.writeFileSync(D+'/nube.json',JSON.stringify({p:JSON.stringify(nn)}));
await ya(m);[a,p]=await pc();await va(p,'yo');ok('la PC rescata sola lo subido por la versión de antes',await listo(async()=>Buffer.from(g.archivo.content,'base64').toString().startsWith('HUB1:'))&&await bien(p)&&!await p.locator('#llaveMal').count());await ya(m);ok('y el iPhone se recupera sin poner el código',await bien(m)&&!await m.locator('#llaveMal').count());
if(!await m.locator('[data-a=olvidarN]').count())await m.click('[data-a=verN]');await m.click('[data-a=olvidarN]');await m.click('dialog .p.a');await m.fill('#codn',cod);await m.click('#fcod .p.a');ok('el código de antes sigue sirviendo',await bien(m));
await a.close();await b.close();g.cierra()})().catch(e=>{console.log('ROTO',e.message.slice(0,600));process.exit(1)});
