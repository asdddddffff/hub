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
function foto(v,nav){if(quieto()||!reciente())return null;const a=nav.querySelector('[aria-current]');
  return{nav:a?.getBoundingClientRect(),num:new Map(cada(v,'.n',cifra).map(([k,,t])=>[k,t])),txt:new Map(cada(v,'.arco .pc,.media path~text:first-of-type',e=>e.textContent).map(([k,,t])=>[k,t])),
    si:new Set([...v.querySelectorAll('.o[aria-checked=true],.niv [aria-pressed=true],.tubos .s')].map(llave)),fil:new Set(filas(v).map(x=>x[0])),bar:new Map(cada(v,'.barra i,.cols i',ancho).map(([k,,t])=>[k,t]))}}
/* número: las cifras que cambian salen y entran; el texto de verdad queda entero para lectores de pantalla */
function numero(e,antes){const t=e.firstChild,nuevo=t.data,g=document.createElement('span');g.className='t-num';let n=0;
  const viejo=antes.padStart(nuevo.length,' ').slice(-nuevo.length);[...nuevo].forEach((c,i)=>{const s=document.createElement('span');s.textContent=c;if(c!=viejo[i]){s.className='t-cif';s.dataset.v=viejo[i].trim();s.style.setProperty('--i',n++)}g.append(s)});
  t.replaceWith(g);setTimeout(()=>{if(g.isConnected)g.replaceWith(nuevo)},900)}
/* que: 'seccion' o 'dia' desliza la pantalla hacia dir; si no, se busca qué cambió adentro */
function sigue(v,nav,f,que,dir){if(!f)return;const a=nav.querySelector('[aria-current]');
  if(que=='seccion'&&a){const r=a.getBoundingClientRect(),o=f.nav;va(a,o?[{transform:`translate(${o.left-r.left}px,${o.top-r.top}px)`},{transform:'none'}]:[{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:250,pseudoElement:'::before'})}
  if(que)return void va(v,[{opacity:0,transform:`translateX(${8*dir}px)`},{opacity:1,transform:'none'}],{duration:250});
  for(const[k,e,t]of cada(v,'.n',cifra)){const o=f.num.get(k);if(t&&o&&o!=t)numero(e,o)}
  for(const[k,e,t]of cada(v,'.arco .pc,.media path~text:first-of-type',x=>x.textContent))if(f.txt.has(k)&&f.txt.get(k)!=t)va(e,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:250});
  for(const[k,e,t]of cada(v,'.barra i,.cols i',ancho)){const o=f.bar.get(k),p=e.style.height?'height':'width';if(o&&t&&o!=t)va(e,[{[p]:o},{[p]:t}],{duration:400})}
  for(const e of v.querySelectorAll('.o[aria-checked=true]'))if(!f.si.has(llave(e)))e.classList.add('t-marca');
  for(const e of v.querySelectorAll('.niv [aria-pressed=true]'))if(!f.si.has(llave(e)))va(e.querySelector('i'),[{transform:'scale(.6)'},{transform:'none'}],{duration:350,easing:REBOTE});
  let n=0;for(const e of v.querySelectorAll('.tubos .s'))if(!f.si.has(llave(e)))va(e,[{backgroundColor:getComputedStyle(e).getPropertyValue('--card2')},{}],{duration:250,delay:40*n++});
  const nu=filas(v).filter(([k])=>k&&!f.fil.has(k));if(nu.length<4)for(const[,e]of nu){const h=e.offsetHeight,o={overflow:'hidden'};va(e,[{...o,opacity:0,height:'0px',minHeight:'0px',paddingBlock:'0px'},{...o,opacity:1,height:h+'px',minHeight:'0px'}],{duration:250})}}
const sacude=e=>{if(!e||quieto())return;e.getAnimations?.().forEach(a=>a.cancel());va(e,[0,6,-8,6,-3,0].map(x=>({transform:`translateX(${x}px)`})),{duration:320,easing:'ease-in-out'})};
raiz.Mov={foto,sigue,sacude,quieto};
})(globalThis);
