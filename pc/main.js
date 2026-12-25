const {app,BrowserWindow,ipcMain,protocol,net,Menu,nativeTheme,session,screen,shell,safeStorage}=require('electron');
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),https=require('https'),{pathToFileURL}=require('url');
const DEV=fs.existsSync(path.join(__dirname,'web'))?__dirname:path.join(__dirname,'..'),WEB=path.join(DEV,'web');
require(path.join(WEB,'version.js'));const V=globalThis.Version,HUB=globalThis.HUB;
require('./sinc.js');const S=globalThis.Sinc;
let win=null;
if(!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.commandLine.appendSwitch('no-proxy-server');app.commandLine.appendSwitch('host-resolver-rules','MAP * ~NOTFOUND');app.commandLine.appendSwitch('disable-component-update');app.commandLine.appendSwitch('disable-background-networking');app.commandLine.appendSwitch('disable-features','OptimizationHints,MediaRouter');
app.setAppUserModelId('com.hub.planificador');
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
ipcMain.handle('github',async(e,o)=>{if(!mia(e)||!/^(GET|PUT)$/.test(o?.m)||!/^\/(user|repos\/[\w.-]+\/hub-datos(\/contents\/hub\.txt)?)$/.test(o.ruta))return{s:0};
  try{const c=o.cuerpo?Buffer.from(String(o.cuerpo)):undefined,r=await pide(API+o.ruta,{m:o.m,cuerpo:c,cab:{Authorization:'Bearer '+String(o.tok).replace(/\W/g,''),Accept:'application/vnd.github+json',...(o.et?{'If-None-Match':String(o.et)}:{}),...(c?{'Content-Type':'application/json','Content-Length':c.length}:{})}});
    return{s:r.s,et:r.h.etag||'',lim:r.h['x-ratelimit-remaining']=='0',t:r.b.toString()}}catch{return{s:0}}});
/* el permiso y la llave se guardan cifrados con la cuenta de Windows */
ipcMain.on('nube-lee',e=>{let r='';if(mia(e))try{const o=JSON.parse(lee('nube.json'));r=o.c?safeStorage.decryptString(Buffer.from(o.c,'base64')):o.p||''}catch{}e.returnValue=r});
ipcMain.on('nube-guarda',(e,s)=>{if(!mia(e))return;try{if(!s)fs.rmSync(F('nube.json'),{force:true});else escribe('nube.json',JSON.stringify(safeStorage.isEncryptionAvailable()?{c:safeStorage.encryptString(s).toString('base64')}:{p:s}))}catch(x){console.error(x)}});
const PAG={datos:'https://github.com/new?name=hub-datos&visibility=private&description=Datos+cifrados+de+Hub',permiso:'https://github.com/settings/personal-access-tokens/new?name=Hub&description=Une+los+datos+de+Hub&expires_in=none&contents=write',descarga:HUB.sitio+'pc/Hub-PC.zip'};
ipcMain.on('abre',(e,k)=>{if(mia(e)&&Object.hasOwn(PAG,k))shell.openExternal(PAG[k])});

/* ---- versiones nuevas: se bajan aparte, se comprueban y se usan al reabrir ---- */
let nov={estado:''},buscando=false;
const novedad=o=>{nov=o;if(win&&!win.isDestroyed())win.webContents.send('novedad',nov)};
async function busca(){if(buscando||!V||nov.estado=='lista')return;buscando=true;
  try{novedad({estado:'buscando'});const r=await pide(SITIO+'pc/version.json?t='+Date.now(),{tope:1e5});if(r.s!=200)throw Error('sitio '+r.s);
    const m=JSON.parse(r.b),f=V.lee();if(!/^\d+\.\d+\.\d+$/.test(m.v)||!/^[0-9a-f]{64}$/.test(m.sha256))throw Error('ficha');
    if(!V.mayor(m.v,V.en)||f&&f.v==m.v&&f.sha256==m.sha256&&(f.intentos||0)>=2)return novedad({estado:'aldia'});
    if(+m.motor>+process.versions.electron.split('.')[0])return novedad({estado:'motor',v:m.v});
    novedad({estado:'bajando',v:m.v});const a=await pide(`${SITIO}pc/hub-${m.v}.asar?t=${m.sha256.slice(0,8)}`,{ms:180000});
    if(a.s!=200||V.suma(a.b)!=m.sha256)throw Error('descarga');
    V.fs.mkdirSync(V.dir,{recursive:true});const d=V.archivo(m.v);V.fs.writeFileSync(d+'.tmp',a.b);V.fs.renameSync(d+'.tmp',d);V.escribe({v:m.v,sha256:m.sha256,intentos:0});novedad({estado:'lista',v:m.v})}
  catch(e){console.error('versión:',e.message);novedad({estado:'error'})}finally{buscando=false}}
function versionBien(){if(!V)return;const f=V.lee();if(f&&f.v==V.en&&f.intentos)V.escribe({...f,intentos:0});
  try{for(const x of V.fs.readdirSync(V.dir))if(/\.asar(\.tmp)?$/.test(x)&&x!=`hub-${f?.v}.asar`&&x!=`hub-${V.en}.asar`)V.fs.rmSync(path.join(V.dir,x),{force:true})}catch{}}
ipcMain.on('version',(e,q)=>{if(!mia(e))return;if(q=='busca')busca();if(q=='estado')e.sender.send('novedad',nov);if(q=='usa'&&nov.estado=='lista'){app.relaunch();app.quit()}});
ipcMain.once('anda',()=>{versionBien();setTimeout(busca,process.env.HUB_SITIO?500:6000);setInterval(busca,3*36e5)});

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
  if(b.max)win.maximize();
  win.once('ready-to-show',()=>win.show());const v=win;setTimeout(()=>{if(!v.isDestroyed()&&!v.isVisible())v.show()},5000);
  win.on('close',()=>{try{escribe('ventana.json',JSON.stringify({...win.getNormalBounds(),max:win.isMaximized()}))}catch{}});
  win.on('closed',()=>win=null);
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('hub://app/'))e.preventDefault()});
  win.webContents.on('context-menu',(_,p)=>{if(p.isEditable||p.selectionText)Menu.buildFromTemplate([{label:MENU[asp.idi][0],role:'cut',enabled:p.editFlags.canCut},{label:MENU[asp.idi][1],role:'copy',enabled:p.editFlags.canCopy},{label:MENU[asp.idi][2],role:'paste',enabled:p.editFlags.canPaste}]).popup()});
  win.loadURL('hub://app/index.html')}
app.whenReady().then(()=>{
  try{asp=aspOk(JSON.parse(lee('aspecto.json')))||asp}catch{}nativeTheme.themeSource=asp.claro?'light':'dark';Menu.setApplicationMenu(null);
  protocol.handle('hub',q=>{const u=new URL(q.url),f=path.normalize(path.join(WEB,decodeURIComponent(u.pathname)));if(u.host!='app'||!f.startsWith(WEB+path.sep))return new Response('',{status:404});return net.fetch(pathToFileURL(f).href)});
  session.defaultSession.setSpellCheckerLanguages([]);session.defaultSession.setSpellCheckerEnabled(false);
  session.defaultSession.webRequest.onBeforeRequest((d,ok)=>ok({cancel:!/^(hub|file|devtools|data|blob):/.test(d.url)}));
  session.defaultSession.setPermissionRequestHandler((w,p,ok)=>ok(p=='clipboard-sanitized-write'));
  try{enl={...enl,...JSON.parse(lee('enlace.json'))}}catch{}
  copiaDelDia();setInterval(copiaDelDia,36e5);if(enl.activo&&enl.codigo)abre();
  abrir()});
app.on('window-all-closed',()=>app.quit());
