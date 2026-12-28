/* Movimiento de Hub. Tiempos, curvas y patrones de transitions.dev (Jakub Antalik), adaptados: Hub vuelve a dibujar la pantalla
   entera en cada cambio, así que acá se compara antes y después y se anima solo lo que cambió por algo que tocó la persona. */
(raiz=>{
const SUAVE='cubic-bezier(.22,1,.36,1)',REBOTE='cubic-bezier(.34,1.36,.64,1)',mq=raiz.matchMedia?.('(prefers-reduced-motion:reduce)'),quieto=()=>!mq||mq.matches||document.hidden;
let toque=-1e9,filtra=false,fijas=false;for(const e of['pointerdown','keydown','submit'])addEventListener(e,()=>{toque=performance.now();filtra=false},true);
/* mientras se escribe en un buscador no se anima nada */
addEventListener('input',e=>{filtra=e.target.type=='search'},true);
const reciente=()=>performance.now()-toque<1500,va=(e,k,o)=>e?.animate?.(k,{easing:SUAVE,fill:'backwards',...o});
const cada=(v,q,f)=>{const n={};return[...v.querySelectorAll(q)].map(e=>{const c=e.closest('.c')?.className||'',i=n[c]=(n[c]??-1)+1;return[c+'|'+i,e,f(e)]})};
const cifra=e=>{const t=e.firstChild;return t?.nodeType==3&&/^[\d.,–\/]+( h)?$/.test(t.data)?t.data:null},llave=e=>[e.dataset.a,e.dataset.id,e.dataset.n].join(':');
const filas=v=>[...v.querySelectorAll('.it,.racha,.nf,.rec,.rcd')].map(e=>{const b=e.matches('[data-a]')?e:e.querySelector('[data-a]');return[b?llave(b):'',e]});
const ancho=e=>e.style.height||e.style.width;
/* recuadro del día: nombre, fecha, temperatura, porcentaje y hasta dónde llegó el sol */
const heroe=v=>{const h=v.querySelector('.he');if(!h)return null;const s=h.querySelector('.arco .ya');return{dn:h.querySelector('h1 small').textContent,fe:h.querySelector('h1').lastChild.textContent,t:h.querySelector('#clima b')?.textContent,pc:parseInt(h.querySelector('.arco .pc').textContent),sol:s?s.getTotalLength():null}};
/* piezas que se mueven de lugar: planes de la semana, tarjetas de metas y burbujas del mapa */
const clavePlan=e=>e.dataset.id+(e.matches('.rep')?'|'+e.dataset.d:''),caja=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top}},lugar=e=>({x:parseFloat(e.style.left),y:parseFloat(e.style.top)}),GRUPOS=['.tabs','.idio .fila'];
const sueltos=v=>[...v.querySelectorAll('h2 small')].map(e=>e.childNodes.length==1&&e.firstChild.nodeType==3?e.firstChild:null);
const extra=v=>{const q=s=>v.querySelector(s),l=q('#lienzo'),cab=q('#cabeza'),m=q('.msjs');return{
  fin:new Set([...v.querySelectorAll('[data-fin]')].map(e=>e.className)),tit:sueltos(v).map(t=>t?.data),lis:filas(v).filter(([k])=>k&&!/^top:/.test(k)).map(([k,e])=>({k,e,h:e.offsetHeight,p:e.parentNode,y:caja(e).y-caja(e.parentNode).y})),
  rac:new Map(filas(v).map(([k,e])=>[k,e.querySelector('.puntos b')?.textContent])),ev:new Map([...v.querySelectorAll('.ev')].map(e=>[clavePlan(e),{...caja(e),e,d:e.closest('.col')?.dataset.dia}])),dh:[...v.querySelectorAll('.dh b')].map(e=>e.textContent),
  met:new Map([...v.querySelectorAll('.meta')].map(e=>[llave(e.querySelector('[data-a]')),caja(e)])),map:l&&{id:l.dataset.mapa,t:q('#mundo').style.transform,n:new Map([...l.querySelectorAll('.bu,.no')].map(e=>[e.dataset.id||'',lugar(e)]))},
  nota:q('.ed')?.dataset.nota,cha:m&&{id:m.dataset.cha,n:m.querySelectorAll('.msj').length},lado:q('.cla')?.classList.contains('abierta'),yo:q('[data-v=aj]')?[...v.querySelectorAll('.g>.c')].map(e=>e.offsetHeight):null,anio:q('[data-a=anioV][aria-pressed=true]')?.textContent,pal:q('.palabra')?.textContent,
  pil:GRUPOS.map(g=>{const e=q(g+' [aria-pressed=true]');return e&&{...caja(e),w:e.offsetWidth}}),cab:cab?.value.trim()&&{t:cab.value,r:cab.getBoundingClientRect()}}};
function foto(v,nav){if(quieto()||!reciente()||filtra)return null;const a=nav.querySelector('[aria-current]');
  return{...extra(v),he:heroe(v),nav:a?.getBoundingClientRect(),num:new Map(cada(v,'.n',cifra).map(([k,,t])=>[k,t])),txt:new Map(cada(v,'.arco .pc,.media path~text:first-of-type',e=>e.textContent).map(([k,,t])=>[k,t])),
    si:new Set([...v.querySelectorAll('.o[aria-checked=true],.niv [aria-pressed=true],.tms [aria-pressed=true],.tubos .s')].map(llave)),fil:new Set(filas(v).map(x=>x[0])),bar:new Map(cada(v,'.barra i,.cols i',ancho).map(([k,,t])=>[k,t]))}}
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
const ENTRA=(x,y=0)=>[{opacity:0,transform:`translate(${x}px,${y}px)`},{opacity:1,transform:'none'}],APARECE=[{opacity:0,scale:.96},{opacity:1,scale:1}];
const texto=e=>{if(!quieto())va(e,ENTRA(0,4),{duration:250})};
/* lo que se fue: queda un instante, se apaga y cierra su lugar. No se puede tocar ni leer */
const fantasma=e=>{e.classList.add('t-fan');e.inert=true;e.ariaHidden='true';for(const x of[e,...e.querySelectorAll('[id]')])x.removeAttribute('id');for(const x of[e,...e.querySelectorAll('[data-a]')])x.removeAttribute('data-a');return e},
  seVa=(e,k,o)=>{const a=va(e,k,{fill:'both',...o});a?a.onfinish=a.oncancel=()=>e.remove():e.remove()};
function salen(v,f){const ahora=new Map(filas(v)),idas=f.lis.filter(x=>!ahora.has(x.k));if(!idas.length||idas.length>6)return;
  for(const x of idas){const i=f.lis.indexOf(x);let p,n;for(let j=i-1;j>=0&&f.lis[j].p==x.p&&!p;j--)p=ahora.get(f.lis[j].k)||idas.includes(f.lis[j])&&f.lis[j].e.isConnected&&f.lis[j].e;for(let j=i+1;j<f.lis.length&&f.lis[j].p==x.p&&!n;j++)n=ahora.get(f.lis[j].k);
    if(!p&&!n)continue;const e=fantasma(x.e);p?p.after(e):n.before(e);seVa(e,[{opacity:1,height:x.h+'px',minHeight:'0px',overflow:'hidden'},{opacity:0,height:x.h+'px',minHeight:'0px',overflow:'hidden',offset:.4},{opacity:0,height:'0px',minHeight:'0px',paddingBlock:'0px',overflow:'hidden'}],{duration:280})}}
/* meta cumplida: el ícono de la tarjeta suelta sus rayos, como el sol */
function festeja(c){const i=c.querySelector('h2 svg');if(!i)return;const r=i.getBoundingClientRect(),b=c.getBoundingClientRect(),g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('viewBox','-38 -38 76 76');g.setAttribute('class','t-rayos t-fan');g.ariaHidden='true';
  g.style.left=r.left-b.left+r.width/2+'px';g.style.top=r.top-b.top+r.height/2+'px';g.innerHTML=[0,1,2,3,4,5,6,7].map(k=>`<path d="M0-13V-17" transform="rotate(${k*45})"/>`).join('');c.style.position='relative';c.append(g);
  va(i,[{scale:1},{scale:1.35,offset:.35},{scale:1}],{duration:600,easing:REBOTE});seVa(g,[{opacity:0,scale:.5},{opacity:1,scale:1,offset:.45},{opacity:0,scale:1.12}],{duration:700})}
/* mapa: las burbujas salen del centro; las que ya estaban van a su nuevo lugar */
function mapa(v,f,entra){const l=v.querySelector('#lienzo');if(!l)return;const n=[...l.querySelectorAll('.bu,.no')],o={duration:350},igual=!entra&&f.map?.id==l.dataset.mapa,m=v.querySelector('#mundo');let cambia=!igual;
  n.forEach((e,i)=>{const p=lugar(e),a=igual&&f.map.n.get(e.dataset.id||'');if(!igual)va(e,[{opacity:0,translate:`${-p.x*.2}px ${-p.y*.2}px`,scale:.9},{opacity:1,translate:'0px 0px',scale:1}],{...o,delay:Math.min(i,8)*30});
    else if(!a){cambia=true;va(e,[{opacity:0,scale:.8},{opacity:1,scale:1}],{...o,easing:REBOTE})}else if(a.x!=p.x||a.y!=p.y){cambia=true;va(e,[{translate:`${a.x-p.x}px ${a.y-p.y}px`},{translate:'0px 0px'}],o)}});
  if(cambia)for(const e of l.querySelectorAll('#mundo>svg,.mas'))va(e,[{opacity:0},{opacity:1}],{duration:350,delay:80});
  if(igual&&f.map.t&&f.map.t!=m.style.transform)va(m,[{transform:f.map.t},{transform:m.style.transform}],o)}
/* dentro de la misma pantalla */
function detalles(v,f){const q=s=>v.querySelector(s);
  sueltos(v).forEach((t,i,l)=>{if(t&&l.length==f.tit.length&&f.tit[i]&&f.tit[i]!=t.data)numero(t,f.tit[i])});
  for(const c of v.querySelectorAll('[data-fin]'))if(!f.fin.has(c.className)&&f.he)festeja(c);
  for(const[k,e]of filas(v)){const b=e.querySelector('.puntos b'),a=f.rac.get(k);if(b&&a&&a!=b.textContent){numero(b.firstChild,a);const u=[...e.querySelectorAll('.puntos i')].pop();if(u.matches('.s'))va(u,[{transform:'scaleY(.3)'},{transform:'none'}],{duration:400,easing:REBOTE})}}
  if(f.he&&q('.arco .pc'))cuenta(q('.arco .pc'),f.he.pc);
  if(f.cab&&q('#cabeza')?.value===''){const t=q('#cabeza'),s=getComputedStyle(t),g=document.createElement('div');g.className='t-texto t-fan';g.ariaHidden='true';g.textContent=f.cab.t;Object.assign(g.style,{left:f.cab.r.left+'px',top:f.cab.r.top+'px',width:f.cab.r.width+'px',height:f.cab.r.height+'px',font:s.font,padding:s.padding,color:s.color});document.body.append(g);seVa(g,[{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'translateY(-14px)',filter:'blur(3px)'}],{duration:250})}
  if(f.pal&&q('.palabra')&&q('.palabra').textContent!=f.pal)numero(q('.palabra').firstChild,f.pal,1,1);
  salen(v,f);
  /* mismas filas en otro orden (una marcada que baja): cada una va a su lugar nuevo */
  if(!fijas){const ah=filas(v).filter(([k])=>k&&!/^top:/.test(k)),an=new Map(f.lis.map(x=>[x.k,x.y]));if(ah.length==f.lis.length&&ah.every(([k])=>an.has(k))&&ah.some(([k],i)=>k!=f.lis[i].k))for(const[k,e]of ah){const d=an.get(k)-(caja(e).y-caja(e.parentNode).y);if(e.matches('.it,.nf')&&Math.abs(d)>2)va(e,[{translate:`0px ${d}px`},{translate:'0px 0px'}],{duration:300})}}fijas=false;
  const ev=new Set;for(const e of v.querySelectorAll('.ev')){const k=clavePlan(e),a=f.ev.get(k),p=caja(e);ev.add(k);if(!a)va(e,APARECE,{duration:250});else if(Math.abs(a.x-p.x)+Math.abs(a.y-p.y)>2)va(e,[{translate:`${a.x-p.x}px ${a.y-p.y}px`},{translate:'0px 0px'}],{duration:250})}
  for(const[k,a]of f.ev)if(!ev.has(k)&&a.d){const c=q(`.col[data-dia="${a.d}"]`);if(c){c.append(fantasma(a.e));seVa(a.e,[{opacity:1,scale:1},{opacity:0,scale:.96}],{duration:150})}}
  for(const e of v.querySelectorAll('.meta')){const a=f.met.get(llave(e.querySelector('[data-a]'))),p=caja(e);if(!a)va(e,APARECE,{duration:250});else if(Math.abs(a.x-p.x)+Math.abs(a.y-p.y)>40)va(e,[{translate:`${a.x-p.x}px ${a.y-p.y}px`},{translate:'0px 0px'}],{duration:300})}
  mapa(v,f);
  const ed=q('.ed');if(ed&&f.nota!=ed.dataset.nota){const n=ed.dataset.nota,z=innerWidth<=640&&!n?q('.lista-n'):ed;va(z,ENTRA(n?12:-12),{duration:250})}
  const m=q('.msjs');if(m&&f.cha){if(f.cha.n&&m.dataset.cha!=f.cha.id)va(m,ENTRA(0,8),{duration:250});else[...m.querySelectorAll('.msj')].slice(f.cha.n).forEach(e=>e.matches('.u')&&va(e,ENTRA(0,12),{duration:300}))}
  const cl=q('.cla');if(cl&&f.lado!=null&&f.lado!=cl.classList.contains('abierta'))va(q(f.lado?'.chat':'.lado'),ENTRA(f.lado?-12:12),{duration:250});
  if(f.yo){const c=[...v.querySelectorAll('.g>.c')];if(c.length==f.yo.length)c.forEach((e,i)=>{const h=e.offsetHeight;if(Math.abs(h-f.yo[i])>12)va(e,[{height:f.yo[i]+'px',overflow:'hidden',boxSizing:'border-box'},{height:h+'px',overflow:'hidden',boxSizing:'border-box'}],{duration:300})})}
  if(f.anio&&q('.calor')&&f.anio!=q('[data-a=anioV][aria-pressed=true]')?.textContent)va(q('.calor'),ENTRA(8),{duration:250});
  GRUPOS.forEach((g,i)=>{const e=q(g+' [aria-pressed=true]'),a=f.pil[i];if(!e||!a)return;const p=caja(e);if(Math.abs(a.x-p.x)>2&&Math.abs(a.y-p.y)<9){va(e,[{color:'var(--f)'},{}],{duration:200});va(e,[{transform:`translateX(${a.x-p.x}px)`,width:a.w+'px'},{transform:'none',width:e.offsetWidth+'px'}],{duration:250,pseudoElement:'::before'})}})}
/* que: 'seccion' o 'dia' desliza la pantalla hacia dir; si no, se busca qué cambió adentro */
function sigue(v,nav,f,que,dir){if(!f)return;const a=nav.querySelector('[aria-current]');
  if(que=='seccion'&&a){const r=a.getBoundingClientRect(),o=f.nav;va(a,o?[{transform:`translate(${o.left-r.left}px,${o.top-r.top}px)`},{transform:'none'}]:[{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:250,pseudoElement:'::before'})}
  if(que=='seccion'){mapa(v,f,1);v.querySelectorAll('#radar .z').forEach((e,i)=>va(e,[{transform:'scale(0)'},{transform:'scale(1)'}],{duration:500,delay:100+30*i}));v.querySelectorAll('#radar .k').forEach(e=>va(e,[{opacity:0},{opacity:1}],{duration:250,delay:450}))}
  if(que=='semana'){v.querySelectorAll('.dh b').forEach((e,i)=>numero(e.firstChild,f.dh[i],dir));for(const e of v.querySelectorAll('.sem .col>*,.sem .td>*'))va(e,[{opacity:0,translate:12*dir+'px'},{opacity:1,translate:'0px'}],{duration:300});va(v.querySelector('.fila>b'),ENTRA(8*dir),{duration:250})}
  else if(que=='dia')dia(v,f.he,dir);else if(que)return void va(v,[{opacity:0,transform:`translateX(${8*dir}px)`},{opacity:1,transform:'none'}],{duration:250});
  for(const[k,e,t]of cada(v,'.n',cifra)){const o=f.num.get(k);if(t&&o&&o!=t)numero(e.firstChild,o,que?dir:parseFloat(t.replace(',','.'))<parseFloat(o.replace(',','.'))?-1:1)}
  for(const[k,e,t]of cada(v,'.arco .pc,.media path~text:first-of-type',x=>x.textContent))if(!e.matches('.pc')&&f.txt.has(k)&&f.txt.get(k)!=t)va(e,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:250});
  for(const[k,e,t]of cada(v,'.barra i,.cols i',ancho)){const o=f.bar.get(k),p=e.style.height?'height':'width';if(o&&t&&o!=t)va(e,[{[p]:o},{[p]:t}],{duration:400})}
  if(que)return;
  detalles(v,f);
  for(const e of v.querySelectorAll('.o[aria-checked=true]'))if(!f.si.has(llave(e))){e.classList.add('t-marca');va(e.closest('.it.si')?.querySelector('.t'),[{textDecorationColor:'transparent',color:'var(--f)'},{}],{duration:350})}
  for(const e of v.querySelectorAll('.niv [aria-pressed=true]'))if(!f.si.has(llave(e)))va(e.querySelector('i'),[{transform:'scale(.6)'},{transform:'none'}],{duration:350,easing:REBOTE});
  for(const e of v.querySelectorAll('.tms [aria-pressed=true]'))if(!f.si.has(llave(e)))va(e,[{transform:'scale(.92)'},{transform:'none'}],{duration:350,easing:REBOTE});
  let n=0;for(const e of v.querySelectorAll('.tubos .s'))if(!f.si.has(llave(e)))va(e,[{backgroundColor:getComputedStyle(e).getPropertyValue('--card2')},{}],{duration:250,delay:40*n++});
  const nu=filas(v).filter(([k])=>k&&!f.fil.has(k));if(nu.length<4)for(const[,e]of nu){const h=e.offsetHeight,o={overflow:'hidden'};va(e,[{...o,opacity:0,height:'0px',minHeight:'0px',paddingBlock:'0px'},{...o,opacity:1,height:h+'px',minHeight:'0px'}],{duration:250})}}
const sacude=e=>{if(!e||quieto())return;e.getAnimations?.().forEach(a=>a.cancel());va(e,[0,6,-8,6,-3,0].map(x=>({transform:`translateX(${x}px)`})),{duration:320,easing:'ease-in-out'})};
/* acercar el mapa con los botones */
const desliza=(e,f)=>{const a=e&&getComputedStyle(e).transform;f();if(e&&!quieto())va(e,[{transform:a},{transform:e.style.transform}],{duration:250})};
/* cambio de colores: un solo fundido de toda la pantalla */
const funde=f=>{if(quieto()||!document.startViewTransition)return f();document.startViewTransition(f).ready?.catch(()=>{})};
raiz.Mov={yaEstan:()=>{fijas=true},foto,sigue,sacude,quieto,aparece,texto,desliza,funde};
})(globalThis);
