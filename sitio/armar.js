// Arma docs/ (la página que publica GitHub y las versiones de la PC). Uso: node sitio/armar.js [carpeta]
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const R=path.join(__dirname,'..'),D=path.resolve(process.argv[2]||path.join(R,'docs')),W=path.join(R,'web');
require(path.join(W,'version.js'));const v=globalThis.HUB.v,pk=JSON.parse(fs.readFileSync(R+'/pc/package.json'));
if(pk.version!=v)throw Error(`version.js dice ${v} y package.json ${pk.version}`);
fs.mkdirSync(D+'/pc',{recursive:true});fs.copyFileSync(W+'/sinc.js',R+'/pc/sinc.js');fs.writeFileSync(W+'/widget-texto.js','/* Se arma solo desde widget.js */\nglobalThis.WIDGET='+JSON.stringify(`const HUB_W = '${v}';\n`+fs.readFileSync(W+'/avisos.js','utf8')+'\n'+fs.readFileSync(W+'/widget.js','utf8'))+';\n');fs.cpSync(W,D,{recursive:true});
let h=fs.readFileSync(W+'/index.html','utf8');const r=(a,b)=>{if(h.split(a).length!=2)throw Error('no encuentro '+a);h=h.replace(a,()=>b)};
r("connect-src 'none'","connect-src https://api.github.com https://api.anthropic.com https://api.open-meteo.com https://archive-api.open-meteo.com; manifest-src 'self'; worker-src 'self'");
r('content="width=device-width,initial-scale=1">','content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="description" content="Planificador personal"><meta name="theme-color" content="#210E15"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">\n<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Hub"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icono-180.png"><link rel="icon" href="icono-192.png">');
fs.writeFileSync(D+'/index.html',h);for(const f of['manifest.webmanifest','icono-180.png','icono-192.png','icono-512.png'])fs.copyFileSync(path.join(__dirname,f),D+'/'+f);
const L=['./index.html','./version.js','./sinc.js','./qr.js','./idiomas.js','./claude.js','./claude-sdk.js','./anio.js','./mov.js','./avisos.js','./ciudades.js','./widget-texto.js','./manifest.webmanifest','./icono-180.png','./icono-192.png',...fs.readdirSync(W+'/fuentes').map(f=>'./fuentes/'+f)];
fs.writeFileSync(D+'/sw.js',fs.readFileSync(__dirname+'/sw.js','utf8').replace('__V__',v).replace('__L__',JSON.stringify(L)));fs.writeFileSync(D+'/.nojekyll','');
// versión de la PC
const t=fs.mkdtempSync(require('os').tmpdir()+'/hub-asar-');for(const f of['arranque.js','main.js','preload.js','sinc.js','accesos.js'])fs.copyFileSync(R+'/pc/'+f,t+'/'+f);
fs.writeFileSync(t+'/package.json',JSON.stringify({name:pk.name,productName:pk.productName,version:v,description:pk.description,author:pk.author,main:pk.main}));
fs.cpSync(W,t+'/web',{recursive:true});fs.mkdirSync(t+'/recursos');fs.copyFileSync(R+'/pc/recursos/icono.png',t+'/recursos/icono.png');
const a=`${D}/pc/hub-${v}.asar`;execFileSync(R+'/pc/node_modules/.bin/asar',['pack',t,a]);
for(const f of fs.readdirSync(D+'/pc'))if(f.endsWith('.asar')&&f!=`hub-${v}.asar`)fs.rmSync(D+'/pc/'+f);
const motor=+JSON.parse(fs.readFileSync(R+'/pc/node_modules/electron/package.json')).version.split('.')[0];
fs.writeFileSync(D+'/pc/version.json',JSON.stringify({v,sha256:crypto.createHash('sha256').update(fs.readFileSync(a)).digest('hex'),motor})+'\n');
// instalador liviano
const z=fs.mkdtempSync(require('os').tmpdir()+'/hub-zip-');fs.cpSync(R+'/liviano/Hub-PC',z+'/Hub-PC',{recursive:true});fs.copyFileSync(a,z+'/Hub-PC/archivos/app.asar');fs.copyFileSync(a,R+'/liviano/Hub-PC/archivos/app.asar');
fs.rmSync(D+'/pc/Hub-PC.zip',{force:true});execFileSync('zip',['-qrX',D+'/pc/Hub-PC.zip','Hub-PC'],{cwd:z});console.log('Hub',v,'en',D);
