/* Elige qué versión abrir: la instalada o una más nueva que se bajó sola. Si la nueva falla dos veces, vuelve a la instalada. */
const {app}=require('electron'),fs=require('original-fs'),path=require('path'),crypto=require('crypto');
if(process.env.HUB_DATOS)app.setPath('userData',process.env.HUB_DATOS);
const dir=path.join(app.getPath('userData'),'version'),ficha=path.join(dir,'actual.json');
const mayor=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!=(y[i]||0))return(x[i]||0)>(y[i]||0);return false};
const suma=b=>crypto.createHash('sha256').update(b).digest('hex');
const lee=()=>{try{const f=JSON.parse(fs.readFileSync(ficha,'utf8'));return/^\d+\.\d+\.\d+$/.test(f.v)?f:null}catch{return null}};
const escribe=o=>{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(ficha+'.tmp',JSON.stringify(o));fs.renameSync(ficha+'.tmp',ficha)};
const archivo=v=>path.join(dir,`hub-${v}.asar`),propia=require('./package.json').version;
globalThis.Version={dir,mayor,suma,lee,escribe,archivo,propia,en:propia,fs};
/* si Hub ya está abierto, esto es solo un toque al ícono: se muestra la ventana y no cuenta como un arranque */
if(!app.requestSingleInstanceLock())app.quit();else{
let f=lee(),usa=null;
if(f&&mayor(f.v,propia)&&(f.intentos||0)<2)try{if(suma(fs.readFileSync(archivo(f.v)))==f.sha256){escribe({...f,intentos:(f.intentos||0)+1});usa=f}}catch(e){console.error(e)}
if(usa)try{globalThis.Version.en=usa.v;require(path.join(archivo(usa.v),'main.js'))}catch(e){console.error(e);escribe({...usa,intentos:9});app.relaunch();app.exit(0)}
else require('./main.js')}
