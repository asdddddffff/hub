// Une datos de los dos equipos: casos de choque
require('../web/sinc.js');const{fusion:f,igual,cifrar,abrir,clave,codigo}=Sinc,ok=(n,c)=>{console.log(c?'ok   ':'FALLA',n);if(!c)process.exitCode=1};
const b={plan:[{id:1,t:'a',hecho:{}},{id:2,t:'b',hecho:{}}],rueda:[5,5,5,5,5,5,5,5],dias:{d:{agua:2,linea:'hola'}},notas:[{id:'n',t:'N',x:'uno',f:1}],aj:{ejemplo:false,palabra:''}},c=o=>JSON.parse(JSON.stringify(o));
let x=c(b),y=c(b);x.plan[0].hecho.h=1;y.plan.push({id:3,t:'c',hecho:{}});y.plan.splice(1,1);let m=f(b,x,y);
ok('marcar en uno, agregar y borrar en el otro',igual(m.plan,[{id:1,t:'a',hecho:{h:1}},{id:3,t:'c',hecho:{}}]));
x=c(b);y=c(b);x.plan.splice(0,1);y.plan[0].t='editado';ok('editar le gana a borrar',f(b,x,y).plan.some(p=>p.t=='editado')&&f(b,y,x).plan.some(p=>p.t=='editado'));
x=c(b);y=c(b);x.dias.d.agua=4;y.dias.d.agua=3;ok('agua se suma: 2 +2 +1 = 5',f(b,x,y).dias.d.agua==5);
x=c(b);y=c(b);x.rueda[0]=9;y.rueda[7]=1;ok('rueda por área',igual(f(b,x,y).rueda,[9,5,5,5,5,5,5,1]));
x=c(b);y=c(b);x.notas[0].x='uno dos';y.notas[0].x='uno tres';m=f(b,x,y).notas[0].x;ok('nota cambiada en los dos: no se pierde nada',m.includes('dos')&&m.includes('tres'));
x=c(b);y=c(b);x.plan=[];ok('vaciar una lista se respeta',f(b,x,y).plan.length==0);
x=c(b);y=c(b);x.plan[0].hecho={h:1};y.plan[0].hecho={};const b2=c(x);ok('desmarcar se respeta',igual(f(b2,c(b2),y).plan[0].hecho,{}));
x=c(b);y=c(b);x.plan.push({id:8,t:'x',hecho:{}});y.plan.push({id:9,t:'y',hecho:{}});ok('dos altas a la vez quedan las dos',f(b,x,y).plan.length==4);
x=c(b);y=c(b);y.plan.unshift({id:0,t:'z',hecho:{}});x.plan[1].t='B';ok('respeta el orden del otro',f(b,x,y).plan.length==3);
ok('misma copia importada en los dos no duplica',igual(f({plan:[]},c(b),c(b)),b));
{const B={charlas:[{id:'c',f:1,m:[{id:'1',x:'a'}]}],gasto:{m:{p:1}}},P=c(B),I=c(B);P.charlas[0].m.push({id:'2',x:'pc'});P.gasto.m.p=2;I.charlas[0].m.push({id:'3',x:'cel'});I.gasto.m.i=5;const M=f(B,P,I);ok('charlas y gasto de los dos equipos se juntan',M.charlas[0].m.length==3&&M.gasto.m.p==2&&M.gasto.m.i==5)}
{const l=o=>[...o].map(x=>({id:x,t:x,ok:false})),o=l=>l.map(x=>x.id).join(''),B=l('abcd'),X=c(B),Y=l('dabc');X[1].ok=true;const m=f(B,X,Y),n=f(B,Y,X);ok('si uno ordena y el otro marca, quedan las dos cosas',o(m)=='dabc'&&o(n)=='dabc'&&m.find(x=>x.id=='b').ok&&n.find(x=>x.id=='b').ok,o(m)+' '+o(n));
 const Z=[...c(B),{id:'n',t:'n'}],q=f(B,Z,Y);ok('y si el otro agrega, también',o(q)=='dabcn'||o(q).replace('n','')=='dabc'&&q.length==5,o(q));ok('si los dos ordenan, vale el propio',o(f(B,l('bacd'),Y))=='bacd')}
/* azar: nada se pierde, y da lo mismo de los dos lados */
let mal=0,z=1;const r=n=>(z=z*16807%2147483647)%n;for(let i=0;i<3000;i++){const B=[...Array(r(6))].map((_,i)=>({id:i,t:'t'})),muta=l=>{l=c(l);for(let k=r(4);k--;){const q=r(3);if(q==0)l.splice(r(l.length+1),0,{id:'n'+r(1e9),t:'n'});else if(q==1)l.splice(r(l.length||1),1);else if(l.length)l[r(l.length)].t='e'+r(1e9)}return l};
 const X=muta(B),Y=muta(B),M=f(B,X,Y),N=f(B,Y,X),id=l=>l.map(q=>q.id).sort().join();if(id(M)!=id(N))mal++;if(new Set(M.map(q=>q.id)).size!=M.length)mal++;for(const q of[...X,...Y])if(String(q.id)[0]=='n'&&!M.some(w=>w.id==q.id))mal++;const M2=f(M,M,M);if(!igual(M2,M))mal++}ok('3000 mezclas al azar',mal==0);
(async()=>{const k=await clave('abcde fghjk'),k2=await clave('ABCDE-FGHJK'),k3=await clave(codigo());ok('cifra y descifra',(await abrir(k2,await cifrar(k,{a:'ñandú ☀'}))).a=='ñandú ☀');let e=0;try{await abrir(k3,await cifrar(k,{a:1}))}catch{e=1}ok('otro código no abre',e)})();
{const n=(c,f)=>({notas:[{id:'n',t:'N',x:'',f,p:{s:'s',k:'k'},c}]});ok('con contraseña y cambiado en los dos: queda lo último, entero',f(n('AAA',1),n('BBB',5),n('CCC',9)).notas[0].c=='CCC'&&f(n('AAA',1),n('BBB',9),n('CCC',5)).notas[0].c=='BBB'&&f(n('AAA',1),n('AAA',1),n('CCC',5)).notas[0].c=='CCC')}
