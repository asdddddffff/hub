const {app,BrowserWindow,ipcMain,protocol,net,Menu,nativeTheme,session,screen,shell,safeStorage,dialog,Notification,Tray,nativeImage}=require('electron');
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),https=require('https'),{execFile}=require('child_process'),{pathToFileURL}=require('url');
const DEV=fs.existsSync(path.join(__dirname,'web'))?__dirname:path.join(__dirname,'..'),WEB=path.join(DEV,'web');
require(path.join(WEB,'version.js'));const V=globalThis.Version,HUB=globalThis.HUB;
require('./sinc.js');const S=globalThis.Sinc;
let win=null,escondida=false,maxi=false;
/* Hub ya estaba abierto. El arranque de las instaladas viejas contó este toque como un intento fallido: se devuelve, o a los dos toques descarta la versión nueva */
const unica=app.requestSingleInstanceLock();if(!unica){try{const f=V?.lee();if(f&&f.v==V.en&&f.intentos)V.escribe({...f,intentos:f.intentos-1})}catch(e){console.error(e)}app.quit()}
const muestra=()=>{if(!win)return abrir();if(win.isMinimized())win.restore();win.show();if(maxi)win.maximize();maxi=escondida=false;win.focus()};
app.on('second-instance',(_,a)=>{if(a.includes('--oculto'))return;if(win)muestra();else escondida=false});
app.commandLine.appendSwitch('no-proxy-server');app.commandLine.appendSwitch('host-resolver-rules','MAP * ~NOTFOUND');app.commandLine.appendSwitch('disable-component-update');app.commandLine.appendSwitch('disable-background-networking');app.commandLine.appendSwitch('disable-features','OptimizationHints,MediaRouter');
const IDW='com.hub.planificador';app.setAppUserModelId(IDW);const CLSID='{7C1E5B0A-3D42-4F6B-9A57-2E8D41C60B93}';if(process.platform=='win32')try{app.setToastActivatorCLSID(CLSID)}catch(e){console.error(e)}
protocol.registerSchemesAsPrivileged([{scheme:'hub',privileges:{standard:true,secure:true}}]);

/* ---- archivos: escritura completa o nada, y una copia por día (últimas 14) ---- */
const dir=()=>app.getPath('userData'),F=n=>path.join(dir(),n);
const lee=n=>{try{const s=fs.readFileSync(F(n),'utf8');JSON.parse(s);return s}catch{return null}};
const escribe=(n,s)=>{const t=F(n+'.tmp'),d=fs.openSync(t,'w');try{fs.writeSync(d,s);fs.fsyncSync(d)}finally{fs.closeSync(d)}fs.renameSync(t,F(n))};
const copias=()=>{try{return fs.readdirSync(F('copias')).filter(x=>/^\d{4}-\d\d-\d\d\.json$/.test(x)).sort()}catch{return[]}};
function leerDatos(){const s=lee('datos.json');if(s)return s;for(const c of copias().reverse()){const r=lee('copias/'+c);if(r)return r}return null}
function copiaDelDia(){const s=lee('datos.json');if(!s)return;try{fs.mkdirSync(F('copias'),{recursive:true});const d=new Date(),n=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;if(!fs.existsSync(F('copias/'+n)))escribe('copias/'+n,s);copias().slice(0,-14).forEach(x=>fs.unlinkSync(F('copias/'+x)))}catch(e){console.error(e)}}
const mia=e=>win&&e.sender===win.webContents;
ipcMain.on('leer',e=>{e.returnValue=mia(e)?leerDatos():null});
ipcMain.on('guardar',(e,s)=>{if(!mia(e))return;try{JSON.parse(s);escribe('datos.json',s)}catch(x){console.error(x)}});

/* ---- conexión con el celular ---- */
let enl={activo:false,codigo:'',ult:0,de:'',error:false},srv=null,llave=null,fallos=[];
const ips=()=>Object.entries(os.networkInterfaces()).flatMap(([n,l])=>/vEthernet|VirtualBox|VMware|WSL|docker/i.test(n)?[]:l.filter(x=>x.family=='IPv4'&&!x.internal).map(x=>x.address));
const avisa=()=>{if(win&&!win.isDestroyed())win.webContents.send('enlace',{...enl,ips:ips()})};
const anota=()=>{try{escribe('enlace.json',JSON.stringify({activo:enl.activo,codigo:enl.codigo,ult:enl.ult,de:enl.de}))}catch(e){console.error(e)}};
const espera=new Map;let nP=0;
ipcMain.on('respuesta',(e,n,r)=>{if(mia(e)){espera.get(n)?.(r);espera.delete(n)}});
const alHub=q=>new Promise((ok,mal)=>{if(!win||win.isDestroyed())return mal(Error('sin ventana'));const n=++nP;espera.set(n,ok);setTimeout(()=>{if(espera.delete(n))mal(Error('tarde'))},6000);win.webContents.send('pedido',n,q)});
async function atiende(req,res){
  const fin=(c,t='')=>{res.writeHead(c,{'Content-Type':'text/plain','Cache-Control':'no-store'});res.end(t)};
  if(req.method!='POST'||req.url!='/hub')return fin(404);
  const a=Date.now();fallos=fallos.filter(t=>a-t<60000);if(fallos.length>30)return fin(429);
  const p=[];let l=0;for await(const c of req){l+=c.length;if(l>3e7)return fin(413);p.push(c)}
  const k=llave;let q;try{q=await S.abrir(k,Buffer.concat(p).toString())}catch{fallos.push(a);return fin(403)}
  try{const r=await alHub({op:q.op,si:q.si,espera:q.espera,s:q.s});enl.ult=Date.now();const de=String(q.de||'Celular').slice(0,40),nuevo=enl.de!=de;enl.de=de;if(nuevo)anota();avisa();fin(200,await S.cifrar(k,{...r,n:q.n}))}catch(e){fin(503)}}
async function abre(){if(srv)return;llave=await S.clave(enl.codigo);enl.error=false;
  srv=http.createServer((q,r)=>atiende(q,r).catch(()=>r.destroy()));srv.requestTimeout=20000;
  srv.on('error',e=>{console.error(e);srv=null;enl.error=true;avisa()});srv.listen(S.PUERTO,'0.0.0.0',avisa)}
ipcMain.on('enlace',async(e,q)=>{if(!mia(e))return;
  if(q=='abrir'){enl.activo=true;enl.codigo||=S.codigo();anota();await abre()}
  if(q=='nuevo'){enl.codigo=S.codigo();enl.ult=0;enl.de='';llave=await S.clave(enl.codigo);anota()}
  if(q=='cortar'){srv?.close();srv?.closeAllConnections();srv=null;enl={activo:false,codigo:'',ult:0,de:'',error:false};anota()}
  avisa()});

/* ---- internet: solo GitHub, para los datos cifrados y para las versiones nuevas ---- */
const API=process.env.HUB_API||'https://api.github.com',SITIO=process.env.HUB_SITIO||HUB.sitio;
const pide=(url,{m='GET',cab={},cuerpo,tope=3e7,ms=20000}={})=>new Promise((ok,mal)=>{
  const q=(url.startsWith('https:')?https:http).request(url,{method:m,headers:{'User-Agent':'Hub',...cab}},r=>{const p=[];let l=0;r.on('data',c=>{l+=c.length;if(l>tope)return q.destroy(Error('grande'));p.push(c)});r.on('end',()=>{clearTimeout(t);ok({s:r.statusCode,h:r.headers,b:Buffer.concat(p)})});r.on('error',mal)});
  const t=setTimeout(()=>q.destroy(Error('tarde')),ms);q.on('error',e=>{clearTimeout(t);mal(e)});q.end(cuerpo)});
ipcMain.handle('github',async(e,o)=>{if(!mia(e)||!/^(GET|PUT)$/.test(o?.m)||!/^\/(user|repos\/[\w.-]+\/hub-datos(\/contents\/(hub|marcas)\.txt)?)$/.test(o.ruta))return{s:0};
  try{const c=o.cuerpo?Buffer.from(String(o.cuerpo)):undefined,r=await pide(API+o.ruta,{m:o.m,cuerpo:c,cab:{Authorization:'Bearer '+String(o.tok).replace(/\W/g,''),Accept:'application/vnd.github+json',...(o.et?{'If-None-Match':String(o.et)}:{}),...(c?{'Content-Type':'application/json','Content-Length':c.length}:{})}});
    return{s:r.s,et:r.h.etag||'',lim:r.h['x-ratelimit-remaining']=='0',t:r.b.toString()}}catch{return{s:0}}});
/* el permiso y la llave se guardan cifrados con la cuenta de Windows */
ipcMain.on('nube-lee',e=>{let r='';if(mia(e))try{const o=JSON.parse(lee('nube.json'));r=o.c?safeStorage.decryptString(Buffer.from(o.c,'base64')):o.p||''}catch{}e.returnValue=r});
ipcMain.on('nube-guarda',(e,s)=>{if(!mia(e))return;try{if(!s)fs.rmSync(F('nube.json'),{force:true});else escribe('nube.json',JSON.stringify(safeStorage.isEncryptionAvailable()?{c:safeStorage.encryptString(s).toString('base64')}:{p:s}))}catch(x){console.error(x)}});
const PAG={datos:'https://github.com/new?name=hub-datos&visibility=private&description=Datos+cifrados+de+Hub',permiso:'https://github.com/settings/personal-access-tokens/new?name=Hub&description=Une+los+datos+de+Hub&expires_in=none&contents=write',descarga:HUB.sitio+'pc/Hub-PC.zip'};
ipcMain.on('abre',(e,k)=>{if(mia(e)&&Object.hasOwn(PAG,k))shell.openExternal(PAG[k])});

/* ---- Claude: la clave queda cifrada en esta PC y se agrega acá; la ventana nunca la vuelve a ver ---- */
const CLA=process.env.HUB_CLAUDE||'https://api.anthropic.com',pedidos=new Map;
const claveC=()=>{try{const o=JSON.parse(lee('claude.json'));return o.c?safeStorage.decryptString(Buffer.from(o.c,'base64')):o.p||''}catch{return''}};
ipcMain.on('claude-tiene',e=>{e.returnValue=mia(e)&&!!claveC()});
ipcMain.on('claude-clave',(e,s)=>{if(!mia(e))return;try{if(!s)fs.rmSync(F('claude.json'),{force:true});else if(/^sk-ant-[\w-]{20,300}$/.test(s))escribe('claude.json',JSON.stringify(safeStorage.isEncryptionAvailable()?{c:safeStorage.encryptString(s).toString('base64')}:{p:s}))}catch(x){console.error(x)}});
ipcMain.on('claude-pide',(e,id,o)=>{if(!mia(e))return;const di=(...a)=>{if(!e.sender.isDestroyed())e.sender.send('claude',id,...a)},k=claveC();
  if(!k||!/^(POST \/v1\/messages(\?beta=true)?|GET \/v1\/models\/[\w-]+)$/.test(o?.m+' '+o?.ruta))return di('error');
  const c=o.cuerpo?Buffer.from(String(o.cuerpo)):null,cab={'User-Agent':'Hub','x-api-key':k};for(const h of['anthropic-version','anthropic-beta','content-type','accept'])if(o.cab?.[h])cab[h]=String(o.cab[h]).replace(/[^\x20-\x7e]/g,'');if(c)cab['Content-Length']=c.length;
  const q=(CLA.startsWith('https:')?https:http).request(CLA+o.ruta,{method:o.m,headers:cab},r=>{di('cabeza',r.statusCode,Object.fromEntries(Object.entries(r.headers).filter(([h])=>/^(content-type|retry-after|x-should-retry|request-id)$/.test(h))));r.on('data',d=>di('trozo',new Uint8Array(d)));r.on('end',()=>{pedidos.delete(id);di('fin')});r.on('error',()=>{pedidos.delete(id);di('error')})});
  q.setTimeout(180000,()=>q.destroy(Error('tarde')));q.on('error',()=>{pedidos.delete(id);di('error')});pedidos.set(id,q);q.end(c)});
ipcMain.on('claude-corta',(e,id)=>{if(mia(e)){pedidos.get(id)?.destroy();pedidos.delete(id)}});
ipcMain.on('abre-url',(e,u)=>{if(mia(e)&&/^(https:\/\/|mailto:|tel:|sms:|whatsapp:)/i.test(u)&&u.length<8000)shell.openExternal(u).catch(()=>{})});

/* lo que Claude hace en esta PC: siempre pregunta esta ventana de Windows, que la página no puede tocar */
const TX={es:{si:'Permitir',no:'No',ver:'Claude quiere ver qué hay en esta carpeta:',leer:'Claude quiere leer este archivo:',crea:'Claude quiere crear este archivo:',pisa:'Claude quiere reemplazar este archivo (se guarda una copia):',abrir:'Claude quiere abrir:',cmd:'Claude quiere ejecutar este comando en tu PC:',para:'Para qué: ',ojo:'Aceptá solo si entendés qué hace y se lo pediste.',env:'Lo que lea se manda a Anthropic para poder contestarte.',rec:'No volver a preguntar por esta carpeta hasta cerrar Hub',nego:'La persona no dio permiso.'},
en:{si:'Allow',no:'No',ver:'Claude wants to see what is in this folder:',leer:'Claude wants to read this file:',crea:'Claude wants to create this file:',pisa:'Claude wants to replace this file (a copy is kept):',abrir:'Claude wants to open:',cmd:'Claude wants to run this command on your PC:',para:'What for: ',ojo:'Allow it only if you understand what it does and asked for it.',env:'What it reads is sent to Anthropic so it can answer you.',rec:'Don’t ask again for this folder until Hub closes',nego:'The person did not allow it.'},
pt:{si:'Permitir',no:'Não',ver:'O Claude quer ver o que há nesta pasta:',leer:'O Claude quer ler este arquivo:',crea:'O Claude quer criar este arquivo:',pisa:'O Claude quer substituir este arquivo (uma cópia fica guardada):',abrir:'O Claude quer abrir:',cmd:'O Claude quer executar este comando no seu PC:',para:'Para quê: ',ojo:'Permita só se você entende o que faz e pediu isso.',env:'O que ele ler é enviado à Anthropic para poder responder.',rec:'Não perguntar de novo por esta pasta até fechar o Hub',nego:'A pessoa não deu permissão.'}};
const libres=new Set,PRIV=/[\\/](\.ssh|\.aws|\.gnupg|\.config|AppData|Library)([\\/]|$)/i;
const dentro=(a,b)=>{const r=path.relative(b,a);return!r||!r.startsWith('..')&&!path.isAbsolute(r)};
function ruta(x){x=String(x).trim().replace(/^~(?=$|[\\/])/,()=>os.homedir());if(/[\0\r\n]/.test(x)||/^[\\/]{2}/.test(x)||!path.isAbsolute(x))throw Error('Hace falta la ruta completa, o una que empiece con ~');x=path.resolve(x);
  let r=x,cola='';while(!fs.existsSync(r)&&path.dirname(r)!=r){cola=path.join(path.basename(r),cola);r=path.dirname(r)}r=path.join(fs.realpathSync(r),cola); /* sigue los accesos directos para mostrar el lugar verdadero */
  if(dentro(r,fs.realpathSync(dir())))throw Error('Esa carpeta es de Hub y no se puede tocar');return r}
async function permiso(msg,det,carpeta){const t=TX[asp.idi]||TX.es,rec=carpeta&&!PRIV.test(carpeta)&&carpeta!=os.homedir()&&path.dirname(carpeta)!=carpeta;
  if(rec&&[...libres].some(l=>dentro(carpeta,l)))return;if(!win)throw Error(t.nego);
  const r=await dialog.showMessageBox(win,{type:'question',title:'Hub',message:t[msg],detail:det,buttons:[t.no,t.si],defaultId:0,cancelId:0,noLink:true,...(rec?{checkboxLabel:t.rec}:{})});
  if(r.response!=1)throw Error(t.nego);if(rec&&r.checkboxChecked)libres.add(carpeta)}
const HACE={
  async pc_ver_carpeta({ruta:x}){const r=ruta(x),t=TX[asp.idi];await permiso('ver',r+'\n\n'+t.env,r);const l=fs.readdirSync(r,{withFileTypes:true});return{carpeta:r,cantidad:l.length,archivos:l.slice(0,300).map(f=>{let k=null,d='';try{const s=fs.statSync(path.join(r,f.name));k=s.size;d=s.mtime.toISOString().slice(0,10)}catch{}return f.isDirectory()?f.name+path.sep:`${f.name} (${k} bytes, ${d})`})}},
  async pc_leer({ruta:x}){const r=ruta(x),s=fs.statSync(r);if(!s.isFile())throw Error('No es un archivo');if(s.size>4e5)throw Error('Es muy grande para leerlo');await permiso('leer',r+'\n\n'+TX[asp.idi].env,PRIV.test(r)?null:path.dirname(r));const b=fs.readFileSync(r);if(b.includes(0))throw Error('No es un archivo de texto');return b.toString()},
  async pc_escribir({ruta:x,contenido:c}){const r=ruta(x),hay=fs.existsSync(r);if(hay&&!fs.statSync(r).isFile())throw Error('Ahí hay una carpeta');await permiso(hay?'pisa':'crea',r+'\n\n'+(c.length>700?c.slice(0,700)+`\n… (+${c.length-700})`:c));
    let copia;if(hay){fs.mkdirSync(F('respaldo-claude'),{recursive:true});copia=F(`respaldo-claude/${Date.now()}-${path.basename(r)}`);fs.copyFileSync(r,copia)}fs.mkdirSync(path.dirname(r),{recursive:true});fs.writeFileSync(r,c);return{guardado:r,...(copia?{copia_anterior:copia}:{})}},
  async pc_abrir({ruta:x}){const r=ruta(x);if(!fs.existsSync(r))throw Error('No existe: '+r);await permiso('abrir',r);const e=await shell.openPath(r);if(e)throw Error(e);return'Abierto'},
  async pc_comando({comando:c,para_que:p}){c=c.replace(/\r/g,'');if(c.length>1500||c.split('\n').length>25||/[^\x20-\x7e\n\t\u00a1-\u024f]/.test(c))throw Error('El comando es muy largo o tiene letras raras: hacelo en partes más cortas');
    await permiso('cmd',c+'\n\n'+TX[asp.idi].para+p.replace(/\s+/g,' ').slice(0,200)+'\n'+TX[asp.idi].ojo);const w=process.platform=='win32';
    return new Promise(ok=>execFile(w?'powershell.exe':'/bin/sh',w?['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from('$ProgressPreference="SilentlyContinue";[Console]::OutputEncoding=[Text.Encoding]::UTF8;'+c,'utf16le').toString('base64')]:['-c',c],{cwd:os.homedir(),timeout:120000,maxBuffer:2e6,windowsHide:true},(e,a,b)=>ok({codigo:e?e.killed?'cortado a los 2 minutos':e.code??1:0,salida:String(a).slice(0,20000),...(b?{errores:String(b).slice(0,4000)}:{})})))}};
let turno=Promise.resolve();
ipcMain.handle('pc-hace',(e,n,x)=>{if(!mia(e)||!Object.hasOwn(HACE,n))return{e:'No se puede'};const p=turno.then(()=>HACE[n](x)).then(r=>({r}),x=>({e:x.code=='ENOENT'?'No existe':String(x.message)}));turno=p;return p});

/* ---- temperatura: Windows dice dónde está el equipo y Open-Meteo, cuántos grados hay ---- */
const DONDE=`Add-Type -AssemblyName System.Device;$g=New-Object System.Device.Location.GeoCoordinateWatcher;$g.Start();$n=0
while($n -lt 120 -and $g.Permission -ne 'Denied' -and ($g.Status -ne 'Ready' -or $g.Position.Location.IsUnknown)){Start-Sleep -Milliseconds 100;$n++}
$l=$g.Position.Location;if($g.Permission -eq 'Denied'){'no'}elseif($l.IsUnknown){'falla'}else{$c=[Globalization.CultureInfo]::InvariantCulture;$l.Latitude.ToString('F3',$c)+' '+$l.Longitude.ToString('F3',$c)}`;
ipcMain.handle('lugar',e=>!mia(e)||process.platform!='win32'?{e:'falla'}:new Promise(ok=>execFile('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from('$ProgressPreference="SilentlyContinue";'+DONDE,'utf16le').toString('base64')],{timeout:25000,windowsHide:true},(x,s)=>{const m=/(-?\d+\.\d+) (-?\d+\.\d+)/.exec(s||'');ok(m?{a:+m[1],o:+m[2]}:{e:/^no/.test(s||'')?'no':'falla'})})));
ipcMain.handle('clima',async(e,a,o,q)=>{const f=x=>/^\d{4}-\d\d-\d\d$/.test(x);if(!mia(e)||!(Math.abs(a)<=90&&Math.abs(o)<=180)||q&&!(f(q.desde)&&f(q.hasta)))return null;
  try{const r=await pide(`${process.env.HUB_CLIMA||(q?.viejo?'https://archive-api.open-meteo.com':'https://api.open-meteo.com')}/v1/${q?.viejo?'archive':'forecast'}?latitude=${+a}&longitude=${+o}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&${q?`start_date=${q.desde}&end_date=${q.hasta}`:'current=temperature_2m,weather_code&forecast_days=16'}`,{ms:q?.viejo?60000:20000,tope:1e6});return r.s==200?JSON.parse(r.b.toString()):null}catch{return null}});

/* ---- hablar: abre el dictado de Windows (la tecla Windows y la H) sobre el campo que está elegido ---- */
const TECLAS=`Add-Type -Name K -Namespace Hub -MemberDefinition '[DllImport("user32.dll")]public static extern void keybd_event(byte b,byte s,uint f,System.UIntPtr e);'
$z=[UIntPtr]::Zero;[Hub.K]::keybd_event(0x5B,0,1,$z);[Hub.K]::keybd_event(0x48,0,0,$z);[Hub.K]::keybd_event(0x48,0,2,$z);[Hub.K]::keybd_event(0x5B,0,3,$z)`;
ipcMain.handle('dictar',e=>!mia(e)||!win.isFocused()||process.platform!='win32'?false:new Promise(ok=>execFile('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from('$ProgressPreference="SilentlyContinue";$ErrorActionPreference="Stop";'+TECLAS,'utf16le').toString('base64')],{timeout:15000,windowsHide:true},x=>ok(!x))));

/* ---- versiones nuevas: se bajan aparte, se comprueban y se usan al reabrir ---- */
let nov={estado:''},buscando=false;
const alDia=()=>{if(nov.estado!='lista'||!escondida||pedidos.size)return false;app.relaunch({args:[...process.argv.slice(1).filter(x=>x!='--oculto'),'--oculto']});app.quit();return true}; /* escondida junto al reloj: se actualiza sin molestar */
const novedad=o=>{nov=o;if(alDia())return;
  if(win&&!win.isDestroyed())win.webContents.send('novedad',nov)};
let ultB=0;async function busca(otra){if(buscando||!V||nov.estado=='lista')return;buscando=true;ultB=Date.now();
  try{novedad({estado:'buscando'});const r=await pide(SITIO+'pc/version.json?t='+Date.now(),{tope:1e5});if(r.s!=200)throw Error('sitio '+r.s);
    const m=JSON.parse(r.b),f=V.lee();if(!/^\d+\.\d+\.\d+$/.test(m.v)||!/^[0-9a-f]{64}$/.test(m.sha256))throw Error('ficha');
    if(!V.mayor(m.v,V.en))return novedad({estado:'aldia'});if(!otra&&f&&f.v==m.v&&f.sha256==m.sha256&&(f.intentos||0)>=2)return novedad({estado:'mal',v:m.v});
    if(+m.motor>+process.versions.electron.split('.')[0])return novedad({estado:'motor',v:m.v});
    novedad({estado:'bajando',v:m.v});const a=await pide(`${SITIO}pc/hub-${m.v}.asar?t=${m.sha256.slice(0,8)}`,{ms:180000});
    if(a.s!=200||V.suma(a.b)!=m.sha256)throw Error('descarga');
    V.fs.mkdirSync(V.dir,{recursive:true});const d=V.archivo(m.v);V.fs.writeFileSync(d+'.tmp',a.b);V.fs.renameSync(d+'.tmp',d);V.escribe({v:m.v,sha256:m.sha256,intentos:0});novedad({estado:'lista',v:m.v})}
  catch(e){console.error('versión:',e.message);novedad({estado:'error'})}finally{buscando=false}}
function versionBien(){if(!V)return;const f=V.lee();if(f&&f.v==V.en&&f.intentos)V.escribe({...f,intentos:0});
  try{for(const x of V.fs.readdirSync(V.dir))if(/\.asar(\.tmp)?$/.test(x)&&x!=`hub-${f?.v}.asar`&&x!=`hub-${V.en}.asar`)V.fs.rmSync(path.join(V.dir,x),{force:true})}catch{}}
ipcMain.on('version',(e,q)=>{if(!mia(e))return;if(q=='busca')busca(true);if(q=='estado')e.sender.send('novedad',nov);if(q=='usa'&&nov.estado=='lista'){app.relaunch({args:process.argv.slice(1).filter(x=>x!='--oculto')});app.quit()}});
ipcMain.once('anda',()=>{versionBien();setTimeout(busca,process.env.HUB_SITIO?500:6000);setInterval(busca,3*36e5)});

/* ---- recordatorios: los avisos salen de acá, así suenan aunque la ventana esté escondida ---- */
require(path.join(WEB,'avisos.js'));const AV=globalThis.Avisos;
let recs=[],av={queda:false,dicho:{}},bandeja=null,saliendo=false;const vivos=new Map;globalThis.HubAvisos={vivos,mira:()=>mira()};
try{const o=JSON.parse(lee('avisos.json'));av={queda:!!o.queda,dicho:o.dicho||{},contado:!!o.contado}}catch{}
const anotaAv=()=>{for(const k in av.dicho)if((AV.parte(k)?.d||'')<AV.mas(AV.iso(new Date()),-2))delete av.dicho[k];try{escribe('avisos.json',JSON.stringify(av))}catch(e){console.error(e)}};
escondida=av.queda&&process.argv.includes('--oculto');
const responde=(k,que)=>{const v=vivos.get(k);if(que=='luego'){av.dicho[k]=Date.now()+AV.LUEGO;anotaAv()}else if(que=='hecho'){const p=AV.parte(k),r=p&&recs.find(x=>x.id==p.id);if(r)AV.pone(r,p.d,p.i,Date.now());if(win&&!win.isDestroyed())win.webContents.send('aviso',{k,ts:Date.now()})}if(que=='ver'&&recs.find(x=>x.id==AV.parte(k)?.id)?.dato){responde(k,'hecho');return muestra()} /* el de anotar un dato ya cumplió: se abre Hub para anotarlo */if(que=='ver'){av.dicho[k]=Date.now()+AV.FIJO;anotaAv();vivos.delete(k);v?.close();muestra()} /* abrirlo no es contestar: vuelve a los 5 minutos */ else{vivos.delete(k);v?.close()}};
const dice=r=>r.t+'|'+AV.boton(r,asp.idi)+'|'+r.fijo;
function suena(r,q,callado){if(!Notification.isSupported())return;const k=q.k;av.dicho[k]=r.fijo?Date.now()+AV.FIJO:9e15;anotaAv();
  const n=new Notification({id:k,title:r.t,body:AV.cuerpo(r,q,asp.idi),silent:!!callado,timeoutType:r.fijo?'never':'default',icon:path.join(__dirname,'recursos','icono.png'),actions:[{type:'button',text:AV.boton(r,asp.idi)},{type:'button',text:AV.tx(asp.idi,'luego')}]});
  n.on('action',(e,i)=>responde(k,(e?.actionIndex??i)==0?'hecho':'luego'));n.on('click',()=>responde(k,'ver'));n.on('failed',(_,e)=>{console.error('aviso:',e);win?.flashFrame(true)});
  n.on('close',()=>{n.cerro=1;const v=vivos.get(k);if(v==n&&r.fijo){vivos.delete(k);av.dicho[k]=Date.now()+AV.FIJO;anotaAv()}}); /* los que no se quitan vuelven a los 5 minutos */
  n.dice=dice(r);const otro=vivos.get(k);vivos.set(k,n);otro?.close();n.show()}
function mira(){const ya=new Date(),van=new Set;for(const r of recs)if(r.pc&&r.act)for(const q of[AV.vigente(r,ya)])if(q){van.add(q.k);const v=vivos.get(q.k);if(v?!v.cerro&&v.dice!=dice(r):+ya>=(av.dicho[q.k]||0))suena(r,q,!!v)} /* si sigue en pantalla no manda otro; si lo cerraron sin contestar, vuelve a los 5 minutos; si cambió el recordatorio, lo cambia sin sonar */
  for(const[k,n]of vivos)if(!van.has(k)){vivos.delete(k);n.close()}}
if(process.platform=='win32')try{Notification.handleActivation(d=>{const t=decodeURIComponent(d.arguments||'');for(const k of vivos.keys())if(t.includes(k))return responde(k,d.type=='action'?d.actionIndex?'luego':'hecho':'ver')})}catch(e){console.error(e)}
function acomoda(){const q=av.queda;if(q&&!bandeja)try{bandeja=new Tray(nativeImage.createFromPath(path.join(__dirname,'recursos','icono.png')).resize({width:32,height:32}));bandeja.setToolTip('Hub');bandeja.on('click',muestra)}catch(e){console.error(e)}
  if(!q&&bandeja){bandeja.destroy();bandeja=null}bandeja?.setContextMenu(Menu.buildFromTemplate([{label:AV.tx(asp.idi,'abrir'),click:muestra},{label:AV.tx(asp.idi,'salir'),click:()=>{saliendo=true;app.quit()}}]));
  if(process.platform=='win32'&&app.isPackaged)try{app.setLoginItemSettings({openAtLogin:q,path:process.execPath,args:['--oculto']})}catch(e){console.error(e)}}
ipcMain.on('avisos',(e,l)=>{if(!mia(e)||!Array.isArray(l))return;recs=l.map(AV.sano);mira()});
ipcMain.on('avisos-queda',(e,b)=>{if(!mia(e))return;av.queda=b;anotaAv();acomoda()});
ipcMain.on('avisos-estado',e=>{e.returnValue={queda:av.queda}});
app.on('before-quit',()=>saliendo=true);

/* ---- ventana ---- */
let asp={b:'#210E15',f:'#F5E7DA',claro:false,idi:'es'};
const aspOk=a=>a&&/^#[0-9A-F]{6}$/i.test(a.b)&&/^#[0-9A-F]{6}$/i.test(a.f)&&/^(es|en|pt)$/.test(a.idi)?{b:a.b,f:a.f,claro:!!a.claro,idi:a.idi}:null;
ipcMain.on('aspecto',(e,a)=>{if(!mia(e)||!(a=aspOk(a)))return;asp=a;nativeTheme.themeSource=a.claro?'light':'dark';win.setBackgroundColor(a.b);try{win.setTitleBarOverlay({color:a.b,symbolColor:a.f,height:34})}catch{}try{escribe('aspecto.json',JSON.stringify(a))}catch(x){console.error(x)}});
const MENU={es:['Cortar','Copiar','Pegar'],en:['Cut','Copy','Paste'],pt:['Recortar','Copiar','Colar']};
function abrir(){
  let b={width:1320,height:900};try{const v=JSON.parse(lee('ventana.json')),d=screen.getDisplayMatching(v).workArea;if(v.x<d.x+d.width-80&&v.x+v.width>d.x+80&&v.y>=d.y-10&&v.y<d.y+d.height-60)b=v}catch{}
  win=new BrowserWindow({width:b.width,height:b.height,x:b.x,y:b.y,minWidth:380,minHeight:560,show:false,backgroundColor:asp.b,title:'Hub',icon:path.join(__dirname,'recursos','icono.png'),
    titleBarStyle:'hidden',titleBarOverlay:{color:asp.b,symbolColor:asp.f,height:34},
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,spellcheck:false,backgroundThrottling:false}});
  if(process.platform=='win32')try{const i=path.join(path.dirname(process.execPath),'icono.ico');win.setAppDetails({appId:IDW,appIconPath:fs.existsSync(i)?i:process.execPath,appIconIndex:0,relaunchCommand:`"${process.execPath}"`,relaunchDisplayName:'Hub'})}catch(e){console.error(e)}
  if(b.max)escondida?maxi=true:win.maximize();
  const v=win;if(!escondida){win.once('ready-to-show',()=>win.show());setTimeout(()=>{if(!v.isDestroyed()&&!v.isVisible())v.show()},5000)}
  for(const s of['query-session-end','session-end'])win.on(s,()=>saliendo=true);
  win.on('close',e=>{if(av.queda&&!saliendo){e.preventDefault();escondida=true;win.hide();if(!alDia()&&Date.now()-ultB>6e4)busca();if(!av.contado){av.contado=true;anotaAv();new Notification({title:'Hub',body:AV.tx(asp.idi,'sigue')}).show()}}try{escribe('ventana.json',JSON.stringify({...win.getNormalBounds(),max:win.isMaximized()}))}catch{}});
  win.on('closed',()=>win=null);
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('hub://app/'))e.preventDefault()});
  win.webContents.on('context-menu',(_,p)=>{if(p.isEditable||p.selectionText)Menu.buildFromTemplate([{label:MENU[asp.idi][0],role:'cut',enabled:p.editFlags.canCut},{label:MENU[asp.idi][1],role:'copy',enabled:p.editFlags.canCopy},{label:MENU[asp.idi][2],role:'paste',enabled:p.editFlags.canPaste}]).popup()});
  win.loadURL('hub://app/index.html')}
app.whenReady().then(()=>{
  if(process.platform=='win32')try{const ac=require('./accesos.js');ac.logo({execFile,id:IDW,clsid:CLSID,png:path.join(__dirname,'recursos','icono.png'),carpeta:app.getPath('userData')});ac.une({shell,id:IDW,exe:process.execPath,clsid:CLSID,escritorio:app.getPath('desktop'),appdata:app.getPath('appData')})}catch(e){console.error(e)}
  try{asp=aspOk(JSON.parse(lee('aspecto.json')))||asp}catch{}nativeTheme.themeSource=asp.claro?'light':'dark';Menu.setApplicationMenu(null);
  protocol.handle('hub',q=>{const u=new URL(q.url),f=path.normalize(path.join(WEB,decodeURIComponent(u.pathname)));if(u.host!='app'||!f.startsWith(WEB+path.sep))return new Response('',{status:404});return net.fetch(pathToFileURL(f).href)});
  session.defaultSession.setSpellCheckerLanguages([]);session.defaultSession.setSpellCheckerEnabled(false);
  session.defaultSession.webRequest.onBeforeRequest((d,ok)=>ok({cancel:!/^(hub|file|devtools|data|blob):/.test(d.url)}));
  session.defaultSession.setPermissionRequestHandler((w,p,ok)=>ok(p=='clipboard-sanitized-write'));
  try{enl={...enl,...JSON.parse(lee('enlace.json'))}}catch{}
  copiaDelDia();setInterval(copiaDelDia,36e5);setInterval(mira,+process.env.HUB_AVISOS||10000);if(av.queda)acomoda();if(enl.activo&&enl.codigo)abre();
  abrir()});
app.on('window-all-closed',()=>app.quit());
