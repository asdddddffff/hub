const {contextBridge:c,ipcRenderer:i}=require('electron');
c.exposeInMainWorld('nativo',{
  leer:()=>i.sendSync('leer'),guardar:s=>i.send('guardar',String(s)),
  enlazar:()=>i.send('enlace','abrir'),nuevo:()=>i.send('enlace','nuevo'),cortar:()=>i.send('enlace','cortar'),
  nubeLee:()=>i.sendSync('nube-lee'),nubeGuarda:s=>i.send('nube-guarda',String(s)),github:o=>i.invoke('github',o),abre:k=>i.send('abre',String(k)),
  claudeTiene:()=>i.sendSync('claude-tiene'),claudeClave:s=>i.send('claude-clave',String(s)),claudePide:(n,o)=>i.send('claude-pide',n,o),claudeCorta:n=>i.send('claude-corta',n),alClaude:f=>i.on('claude',(_,...a)=>f(...a)),pcHace:(n,x)=>i.invoke('pc-hace',n,x),abreUrl:u=>i.send('abre-url',String(u)),
  avisos:l=>i.send('avisos',l),avisosQueda:b=>i.send('avisos-queda',!!b),avisosEstado:()=>i.sendSync('avisos-estado'),alAviso:f=>i.on('aviso',(_,x)=>f(x)),
  dictar:()=>i.invoke('dictar'),lugar:()=>i.invoke('lugar'),clima:(a,o,q)=>i.invoke('clima',a,o,q),
  buscaVersion:()=>i.send('version','busca'),actualizar:()=>i.send('version','usa'),aspecto:a=>i.send('aspecto',a),anda:()=>i.send('anda'),alNovedad:f=>{i.on('novedad',(_,e)=>f(e));i.send('version','estado')},
  alCambiar:f=>{i.on('enlace',(_,e)=>f(e));i.send('enlace','estado')},
  alPedir:f=>i.on('pedido',async(_,n,q)=>{let r;try{r=await f(q)}catch{r={error:1}}i.send('respuesta',n,r)})
});
