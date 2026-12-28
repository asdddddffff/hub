/* Windows junta el ícono fijado y la ventana solo si los dos llevan el mismo nombre interno.
   Los accesos directos se crean sin él: acá se les agrega, sin tocar los de otros programas. */
const fs=require('fs'),path=require('path');
/* El nombre y el logo que Windows muestra arriba de cada aviso. Sin esto puede poner el del motor, que no es el de Hub. */
module.exports.logo=({execFile,id,clsid,png,carpeta})=>{const f=path.join(carpeta,'logo-avisos.png');try{const b=fs.readFileSync(png);if(!fs.existsSync(f)||!fs.readFileSync(f).equals(b))fs.writeFileSync(f,b)}catch(e){return console.error(e)}
  const k='HKCU\\Software\\Classes\\AppUserModelId\\'+id,l=[['DisplayName','Hub'],['IconUri',f],['IconBackgroundColor','FF210E15'],['CustomActivator',clsid]];
  const sigue=()=>{const x=l.shift();if(x)execFile('reg.exe',['add',k,'/v',x[0],'/t','REG_SZ','/d',x[1],'/f'],{windowsHide:true,timeout:10000},e=>{if(e)console.error('logo:',e.message);sigue()})};sigue()};
module.exports.une=({shell,id,exe,escritorio,appdata,clsid})=>{const igual=t=>String(t||'').toLowerCase()==exe.toLowerCase(),r=[];
  const barra=path.join(appdata,'Microsoft','Internet Explorer','Quick Launch','User Pinned','TaskBar'),l=[path.join(escritorio,'Hub.lnk'),path.join(appdata,'Microsoft','Windows','Start Menu','Programs','Hub.lnk')];
  try{for(const f of fs.readdirSync(barra))if(/\.lnk$/i.test(f))l.push(path.join(barra,f))}catch{}
  for(const f of l)try{if(!fs.existsSync(f))continue;const a=shell.readShortcutLink(f);const avisa=clsid&&/Start Menu.Programs.Hub\.lnk$/.test(f),falta=avisa&&String(a.toastActivatorClsid||'').toLowerCase()!=clsid.toLowerCase(); /* el del menú Inicio es el que Windows usa para los avisos */
    if(igual(a.target)&&(a.appUserModelId!=id||falta)&&shell.writeShortcutLink(f,'update',{target:a.target,appUserModelId:id,...(avisa?{toastActivatorClsid:clsid}:{})}))r.push(f)}catch(e){console.error(e)}
  return r};
