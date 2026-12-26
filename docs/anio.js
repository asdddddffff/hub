/* El año en números, para «Tu año». Solo suma lo que ya está guardado; no cambia nada. */
(raiz=>{
const dia=s=>{const[a,m,d]=s.split('-');return Date.UTC(a,m-1,d)/864e5},meses=()=>Array(12).fill(0),r1=n=>Math.round(n*10)/10;
const anios=(S,h)=>[...new Set([...Object.keys(S.dias).filter(d=>d<=h&&conAlgo(S.dias[d])).map(d=>d.slice(0,4)),...(S.anios||[]).map(x=>x.id)])].sort().reverse();
const conAlgo=x=>!!x&&!!(x.agua||x.mov||x.sueno||x.pag||x.animo||x.energia||x.linea||(x.top||[]).some(t=>t.t));
function calcula(S,y,h,punt=()=>0){
  const de=d=>d.slice(0,4)==y&&d<=h,ds=Object.keys(S.dias).filter(d=>de(d)&&conAlgo(S.dias[d])).sort(),mes=d=>+d.slice(5,7)-1;
  const total=k=>{const m=meses(),o={t:0,m,d:'',n:0};for(const d of ds){const v=+S.dias[d][k]||0;o.t+=v;m[mes(d)]+=v;if(v>o.n){o.n=v;o.d=d}}return o};
  const media=k=>{const m=meses(),c=meses(),o={p:0,c:0,m,d:'',n:0};let t=0;for(const d of ds){const v=+S.dias[d][k]||0;if(!v)continue;t+=v;o.c++;m[mes(d)]+=v;c[mes(d)]++;if(v>o.n){o.n=v;o.d=d}}o.p=o.c?r1(t/o.c):0;o.m=m.map((v,i)=>c[i]?r1(v/c[i]):0);return o};
  const habitos=S.habitos.map(x=>{const l=Object.keys(x.hecho||{}).filter(de).sort();let mx=0,n=0,a=null;for(const d of l){n=a!==null&&dia(d)-a==1?n+1:1;a=dia(d);mx=Math.max(mx,n)}return{t:x.t,n:l.length,mx}}).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,3);
  const fin=h<y+'-12-31'?h:y+'-12-31',sin=S.rachas.map(x=>({t:x.t,n:x.desde?dia(fin)-dia(x.desde>y+'-01-01'?x.desde:y+'-01-01'):0})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n)[0]||null;
  let mejor=null;const dm=meses();for(const d of ds){const n=punt(d);dm[mes(d)]++;if(!mejor||n>mejor.n)mejor={d,n}}
  const an=media('animo');an.b=ds.filter(d=>S.dias[d].animo>=4).length;
  const pasos=h.slice(0,4)==y?S.metas.flatMap(m=>m.pasos):[];
  return{v:1,y,dias:ds.length,dm,agua:total('agua'),mov:total('mov'),pag:total('pag'),sueno:media('sueno'),animo:an,energia:media('energia'),habitos,sin,mejor,planes:S.plan.reduce((n,x)=>n+Object.keys(x.hecho||{}).filter(de).length,0),ideas:S.dicho.filter(x=>new Date(x.f).getFullYear()==y).length,pasos:[pasos.filter(p=>p.ok).length,pasos.length],palabra:h.slice(0,4)==y?S.ajustes.palabra||'':''}}
raiz.Anio={calcula,anios};
})(globalThis);
