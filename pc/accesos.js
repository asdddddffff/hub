/* Windows junta el ícono fijado y la ventana solo si los dos llevan el mismo nombre interno.
   Los accesos directos se crean sin él: acá se les agrega, sin tocar los de otros programas. */
const fs=require('fs'),path=require('path');
module.exports=({shell,id,exe,escritorio,appdata,clsid})=>{const igual=t=>String(t||'').toLowerCase()==exe.toLowerCase(),r=[];
  const barra=path.join(appdata,'Microsoft','Internet Explorer','Quick Launch','User Pinned','TaskBar'),l=[path.join(escritorio,'Hub.lnk'),path.join(appdata,'Microsoft','Windows','Start Menu','Programs','Hub.lnk')];
  try{for(const f of fs.readdirSync(barra))if(/\.lnk$/i.test(f))l.push(path.join(barra,f))}catch{}
  for(const f of l)try{if(!fs.existsSync(f))continue;const a=shell.readShortcutLink(f);const avisa=clsid&&/Start Menu.Programs.Hub\.lnk$/.test(f),falta=avisa&&String(a.toastActivatorClsid||'').toLowerCase()!=clsid.toLowerCase(); /* el del menú Inicio es el que Windows usa para los avisos */
    if(igual(a.target)&&(a.appUserModelId!=id||falta)&&shell.writeShortcutLink(f,'update',{target:a.target,appUserModelId:id,...(avisa?{toastActivatorClsid:clsid}:{})}))r.push(f)}catch(e){console.error(e)}
  return r};
