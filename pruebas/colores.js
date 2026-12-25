// Colores e idioma en la app de PC de verdad: se aplican, se deshacen, se guardan y siguen al reabrir (xvfb-run node colores.js)
const {_electron}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path');
const w=ms=>new Promise(r=>setTimeout(r,ms)),ok=(n,c,x='')=>{console.log(c?'ok   ':'FALLA',n,c?'':x);if(!c)process.exitCode=1};
const R=path.join(__dirname,'..'),EL=R+'/pc/node_modules/electron/dist/electron',D=fs.mkdtempSync(os.tmpdir()+'/hub-');
const pc=async()=>{const a=await _electron.launch({executablePath:EL,args:['--no-sandbox','--lang=es',R+'/pc'],env:{...process.env,HUB_DATOS:D,HUB_SITIO:'http://127.0.0.1:9/hub/'}}),p=await a.firstWindow();p.on('pageerror',e=>ok('sin errores',0,e.message));await p.waitForSelector('.he');await p.evaluate(()=>{location.hash='yo'});await p.waitForSelector('.tema');return[a,p]};
const col=p=>p.evaluate(()=>['--c-base','--c-ink','--c-accent'].map(v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()).join()),fondo=a=>a.evaluate(({BrowserWindow,nativeTheme})=>[BrowserWindow.getAllWindows()[0].getBackgroundColor().toUpperCase(),nativeTheme.themeSource].join());
(async()=>{let a,p;try{[a,p]=await pc();
ok('arranca con los de siempre',await col(p)=='#210E15,#F5E7DA,#FF7657'&&(await p.evaluate(()=>document.documentElement.lang))=='es');
await p.click('.tema:has-text("Cielo")');await w(200);ok('uno listo',await col(p)=='#EEF4FC,#10233F,#1D5DBB'&&await fondo(a)=='#EEF4FC,light',await fondo(a));
await p.click('#toast button');await w(200);ok('se deshace',await col(p)=='#210E15,#F5E7DA,#FF7657'&&await fondo(a)=='#210E15,dark');
const pon=(i,v)=>p.evaluate(([i,v])=>{const e=document.querySelector('#co'+i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[i,v]);
await pon(0,'#ffffff');await w(100);const c=(await col(p)).split(',');ok('a tu gusto: corrige lo que no se lee y avisa',c[0]=='#FFFFFF'&&c[1]!='#F5E7DA'&&/Ajusté la letra/.test(await p.textContent('#notaT')),c.join()+await p.textContent('#notaT'));
await pon(1,'#222244');await pon(2,'#7a1fa2');await w(300);const mio='#FFFFFF,#222244,#7A1FA2';ok('se aplican los tres',await col(p)==mio,await col(p));
await p.evaluate(()=>{location.hash='hoy'});await w(200);await p.evaluate(()=>{location.hash='yo'});await p.waitForSelector('.tema');ok('quedan como «Los míos»',await p.locator('.tema[aria-pressed=true]:has-text("Los míos")').count()==1);
await p.click('.idio [data-id=pt]');await w(300);ok('idioma: portugués',/Você/.test(await p.textContent('#v'))&&/Hoje/.test(await p.textContent('#nav')));
await p.evaluate(()=>{location.hash='anio'});await w(200);ok('las metas de fábrica cambian de nombre',/Academia/.test(await p.textContent('#v')));
await w(900);await a.close();[a,p]=await pc();ok('al reabrir sigue todo',await col(p)==mio&&await fondo(a)=='#FFFFFF,light'&&(await p.evaluate(()=>document.documentElement.lang))=='pt',await col(p)+await fondo(a));
}catch(e){console.log('ROTO',e.message);process.exitCode=1}finally{await a?.close().catch(()=>{})}})();
