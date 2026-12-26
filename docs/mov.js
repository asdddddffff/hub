/* Movimiento de Hub. Tiempos, curvas y patrones de transitions.dev (Jakub Antalik), adaptados: Hub vuelve a dibujar la pantalla
   entera en cada cambio, así que acá se compara antes y después y se anima solo lo que cambió por algo que tocó la persona. */
(raiz=>{
const SUAVE='cubic-bezier(.22,1,.36,1)',REBOTE='cubic-bezier(.34,1.36,.64,1)',mq=raiz.matchMedia?.('(prefers-reduced-motion:reduce)'),quieto=()=>!mq||mq.matches||document.hidden;
let toque=-1e9;for(const e of['pointerdown','keydown','submit'])addEventListener(e,()=>toque=performance.now(),true);
const reciente=()=>performance.now()-toque<1500,va=(e,k,o)=>e?.animate?.(k,{easing:SUAVE,fill:'backwards',...o});
const cada=(v,q,f)=>{const n={};return[...v.querySelectorAll(q)].map(e=>{const c=e.closest('.c')?.className||'',i=n[c]=(n[c]??-1)+1;return[c+'|'+i,e,f(e)]})};
const cifra=e=>{const t=e.firstChild;return t?.nodeType==3&&/^[\d.,–]+$/.test(t.data)?t.data:null},llave=e=>[e.dataset.a,e.dataset.id,e.dataset.n].join(':');
const filas=v=>[...v.querySelectorAll('.it,.racha,.nota,.rec')].map(e=>{const b=e.matches('[data-a]')?e:e.querySelector('[data-a]');return[b?llave(b):'',e]});
const ancho=e=>e.style.height||e.style.width;
/* recuadro del día: nombre, fecha, temperatura, porcentaje y hasta dónde llegó el sol */
const heroe=v=>{const h=v.querySelector('.he');if(!h)return null;const s=h.querySelector('.arco .ya');return{dn:h.querySelector('h1 small').textContent,fe:h.querySelector('h1').lastChild.textContent,t:h.querySelector('#clima b')?.textContent,pc:parseInt(h.querySelector('.arco .pc').textContent),sol:s?s.getTotalLength():null}};
function foto(v,nav){if(quieto()||!reciente())return null;const a=nav.querySelector('[aria-current]');
  return{he:heroe(v),nav:a?.getBoundingClientRect(),num:new Map(cada(v,'.n',cifra).map(([k,,t])=>[k,t])),txt:new Map(cada(v,'.arco .pc,.media path~text:first-of-type',e=>e.textContent).map(([k,,t])=>[k,t])),
    si:new Set([...v.querySelectorAll('.o[aria-checked=true],.niv [aria-pressed=true],.tubos .s')].map(llave)),fil:new Set(filas(v).map(x=>x[0])),bar:new Map(cada(v,'.barra i,.cols i',ancho).map(([k,,t])=>[k,t]))}}
/* número: las cifras que cambian salen y entran; el texto de verdad queda entero para lectores de pantalla */
function numero(t,antes,dir=1,entera){if(!t||t.nodeType!=3||antes==null)return;const nuevo=t.data,g=document.createElement('span');let n=0,igual='';if(nuevo==antes)return;g.className='t-num';g.style.setProperty('--s',dir);
  /* las cifras cambian una por una; las palabras, enteras */
  const pone=(c,v)=>{if(c==v){igual+=c;return}if(igual)g.append(igual);igual='';const p=document.createElement('span'),s=document.createElement('span');p.className='t-par';p.dataset.v=v.trim();p.style.setProperty('--i',n++);s.className='t-cif';s.textContent=c;p.append(s);g.append(p)};
  const a=entera?[antes]:antes.split(' '),b=entera?[nuevo]:nuevo.split(' ');
  b.forEach((c,i)=>{const v=a[a.length-b.length+i]??'';if(i)igual+=' ';if(/\d|–/.test(c)){const w=v.padStart(c.length,' ').slice(-c.length);[...c].forEach((x,k)=>pone(x,w[k]))}else pone(c,v)});if(igual)g.append(igual);
  t.replaceWith(g);setTimeout(()=>{if(g.isConnected)g.replaceWith(nuevo)},900)}
/* cambio de día: el sol recorre el arco hacia adelante o hacia atrás, y la fecha y la temperatura cambian en el mismo sentido */
const RAYOS=[0,1,2,3,4,5,6,7].map(k=>{const a=k*Math.PI/4,p=r=>(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1);return`<path class="ry" d="M${p(31)}L${p(39)}"/>`}).join('')+'<circle class="sl" r="21"/>';
function sol(ar,antes,dir){const via=ar.querySelector('path'),ya=ar.querySelector('.ya'),T=via.getTotalLength(),llega=ya?ya.getTotalLength():null,a=antes??(dir>0?0:T),b=llega??(dir>0?T:0),o={duration:600},NS='http://www.w3.org/2000/svg',g=document.createElementNS(NS,'g');
  g.setAttribute('class','t-fan');g.innerHTML=(ya||antes!=null?`<path class="ya" d="${via.getAttribute('d')}"/>`:'')+`<g>${RAYOS}</g>`;ar.append(g);
  if(ya)for(const e of ar.querySelectorAll('.ya:not(.t-fan *),.ry:not(.t-fan *),.sl:not(.t-fan *)'))va(e,[{opacity:0},{opacity:0}],o);
  const linea=g.querySelector('.ya');if(linea)va(linea,[{strokeDasharray:`${a}px 9999px`},{strokeDasharray:`${b}px 9999px`}],o);
  va(g,[{opacity:antes==null?0:1},{opacity:1,offset:.12},{opacity:1,offset:ya?1:.6},{opacity:ya?1:0}],{...o,easing:'linear'});
  const an=va(g.lastChild,Array.from({length:25},(_,i)=>{const p=via.getPointAtLength(a+(b-a)*i/24);return{transform:`translate(${p.x}px,${p.y}px)`}}),{...o,fill:'both'});
  an.onfinish=an.oncancel=()=>g.remove()}
function cuenta(e,a){const b=parseInt(e.textContent);if(a===b||isNaN(a))return;const t0=performance.now(),paso=t=>{if(!e.isConnected)return;const p=Math.min(1,Math.max(0,(t-t0)/500));e.textContent=Math.round(a+(b-a)*(1-(1-p)**3))+'%';if(p<1)requestAnimationFrame(paso)};paso(t0)}
function dia(v,f,dir){const h=v.querySelector('.he');if(!h||!f)return;const lado=[{opacity:0,transform:`translateX(${8*dir}px)`},{opacity:1,transform:'none'}],o={duration:300};
  numero(h.querySelector('h1 small').firstChild,f.dn,dir,1);numero(h.querySelector('h1').lastChild,f.fe,dir);numero(h.querySelector('#clima b')?.firstChild,f.t,dir);
  va(h.querySelector('#clima span'),lado,o);va(h.querySelector('.saludo')?.parentNode,lado,{...o,delay:40});if(f.sol!=null)va(h.querySelector('[data-a=dia][data-n="0"]'),[{opacity:0,scale:.96},{opacity:1,scale:1}],{duration:250});
  sol(h.querySelector('.arco'),f.sol,dir);cuenta(h.querySelector('.arco .pc'),f.pc)}
const aparece=e=>{if(!quieto())va(e?.querySelector('button'),[{opacity:0,filter:'blur(2px)'},{opacity:1,filter:'blur(0)'}],{duration:400,easing:'ease-in-out'})};
/* que: 'seccion' o 'dia' desliza la pantalla hacia dir; si no, se busca qué cambió adentro */
function sigue(v,nav,f,que,dir){if(!f)return;const a=nav.querySelector('[aria-current]');
  if(que=='seccion'&&a){const r=a.getBoundingClientRect(),o=f.nav;va(a,o?[{transform:`translate(${o.left-r.left}px,${o.top-r.top}px)`},{transform:'none'}]:[{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:250,pseudoElement:'::before'})}
  if(que=='dia')dia(v,f.he,dir);else if(que)return void va(v,[{opacity:0,transform:`translateX(${8*dir}px)`},{opacity:1,transform:'none'}],{duration:250});
  for(const[k,e,t]of cada(v,'.n',cifra)){const o=f.num.get(k);if(t&&o&&o!=t)numero(e.firstChild,o,que?dir:parseFloat(t.replace(',','.'))<parseFloat(o.replace(',','.'))?-1:1)}
  for(const[k,e,t]of cada(v,'.arco .pc,.media path~text:first-of-type',x=>x.textContent))if(!(que&&e.matches('.pc'))&&f.txt.has(k)&&f.txt.get(k)!=t)va(e,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:250});
  for(const[k,e,t]of cada(v,'.barra i,.cols i',ancho)){const o=f.bar.get(k),p=e.style.height?'height':'width';if(o&&t&&o!=t)va(e,[{[p]:o},{[p]:t}],{duration:400})}
  if(que)return;
  for(const e of v.querySelectorAll('.o[aria-checked=true]'))if(!f.si.has(llave(e)))e.classList.add('t-marca');
  for(const e of v.querySelectorAll('.niv [aria-pressed=true]'))if(!f.si.has(llave(e)))va(e.querySelector('i'),[{transform:'scale(.6)'},{transform:'none'}],{duration:350,easing:REBOTE});
  let n=0;for(const e of v.querySelectorAll('.tubos .s'))if(!f.si.has(llave(e)))va(e,[{backgroundColor:getComputedStyle(e).getPropertyValue('--card2')},{}],{duration:250,delay:40*n++});
  const nu=filas(v).filter(([k])=>k&&!f.fil.has(k));if(nu.length<4)for(const[,e]of nu){const h=e.offsetHeight,o={overflow:'hidden'};va(e,[{...o,opacity:0,height:'0px',minHeight:'0px',paddingBlock:'0px'},{...o,opacity:1,height:h+'px',minHeight:'0px'}],{duration:250})}}
const sacude=e=>{if(!e||quieto())return;e.getAnimations?.().forEach(a=>a.cancel());va(e,[0,6,-8,6,-3,0].map(x=>({transform:`translateX(${x}px)`})),{duration:320,easing:'ease-in-out'})};
raiz.Mov={foto,sigue,sacude,quieto,aparece};
})(globalThis);
