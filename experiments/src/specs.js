const fs=require('fs');const E=new Function(fs.readFileSync(__dirname+'/engine.js','utf8')+';return{TY,split,dist,rule,choose,cost,option,vol,cases,cover,pools}')();const{TY,split,dist,rule,choose,cost,option,vol,cases,cover,pools}=E,B=TY.map(t=>t.b),FX=[900,1500,3600],I=TY.map(t=>t.I);
const L=fs.readFileSync(__dirname+'/../data/demand_seeds.txt','utf8').trim().split(/\s+/).map(Number),seeds=[];for(let i=0;i<L.length;i+=13)seeds.push([0,1,2,3].map(k=>L.slice(i+1+3*k,i+4+3*k)));
const SP={1:['a｜1'],2:['a｜1','b｜1'],3:['a｜1','a｜2','b｜1']};let sd=12345;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const share=(n,G)=>{const T=G.reduce((a,g)=>a+g.I,0),x=G.map(g=>Math.floor(n*g.I/T));let r=n-x.reduce((a,b)=>a+b,0);for(let i=0;r>0;i=(i+1)%G.length)if(x[i]<G[i].I){x[i]++;r--}return x};
const real=(ev,h,s,G)=>realx(ev,h,s.map((n,k)=>share(n,G[k])),G);
const realx=(ev,h,X,G)=>{const s=X.map(x=>x.reduce((a,b)=>a+b,0));let c=h*(s[0]+s[1]+s[2]);for(let k=0;k<3;k++){const P=G[k],x=X[k];for(const t of[0,1])for(const[q,f,m]of cases(ev,t,k)){const D=f+Object.values(m).reduce((a,b)=>a+b,0),[u,v]=cover(P,x,f,m);c+=q*((D-u-v)*B[k]+v*FX[k])}}return c};
const trim=(s,W)=>{s=s.slice();while(vol(s)>W){let b=0;for(let i=1;i<3;i++)if(s[i]>s[b])b=i;s[b]--}return s};
// demand for one spec only
const only=(ev,k,s)=>ev.map(e=>({...e,d:e.d.map((q,j)=>j===k&&e.rq[k]===s?q:0)}));
// C: greedy that looks at each spec by itself, exact matches only
const greedy=(ev,h,W,G)=>{const u=[],X=G.map(P=>P.map(()=>0));G.forEach((P,k)=>P.forEach((g,i)=>{const o=only(ev,k,g.s),D=[dist(o,0,k),dist(o,1,k)];for(let j=1;j<=g.I;j++){let v=0;for(const a of D)for(const[d,q]of a)if(d>=j)v+=q;const n=v*B[k]-h;if(n>1e-9)u.push([n/TY[k].w,k,i])}}));
  u.sort((a,b)=>b[0]-a[0]);let v=0;for(const[,k,i]of u)if(v+TY[k].w<=W){X[k][i]++;v+=TY[k].w}return X};
// D: by hand, expected need of the busier half-year for each spec
const hand=(ev,h,W,G)=>{const X=G.map((P,k)=>P.map(g=>{const o=only(ev,k,g.s);return Math.min(g.I,Math.round(Math.max(...[0,1].map(t=>dist(o,t,k).reduce((a,[d,q])=>a+d*q,0)))))}));const vol2=()=>X.reduce((a,x,k)=>a+TY[k].w*x.reduce((p,q)=>p+q,0),0);
  while(vol2()>W){let b=[0,0];X.forEach((x,k)=>x.forEach((n,i)=>{if(n>X[b[0]][b[1]])b=[k,i]}));X[b[0]][b[1]]--}return X};
const out=['spec,h,W,p,seed,gm,noask,total_greedy,keep_all,asked,spec_greedy,spec_hand'];
for(const n of[1,2,3])seeds.forEach((d,q)=>{const rq=d.map(()=>[0,1,2].map(()=>SP[n][Math.floor(R()*n)]));const G=I.map(T=>{const a=share(T,SP[n].map(()=>({I:1e3})));return SP[n].map((s,i)=>({s,I:a[i]}))});
 for(const h of[180,600,1800])for(const W of[36,72,120])for(const p of[.5,.7,.9]){const ev=d.map((x,i)=>({t:i>>1,p,st:'maybe',d:x,rq:rq[i]})),blind=ev.map(e=>({...e,rq:['','','']}));TY.forEach((T,k)=>T.G=G[k]);
  const s=choose(ev,h,W),c=cost(ev,h,s);let g=c,as=0;ev.forEach((_,i)=>{const o=option(ev,h,W,i,{ac:1,days:1,fee:15,spare:4}),v=c-o.gross+o.fee+300;if(v<g-.5){g=v;as=1}});
  out.push([n,h,W,p,q,g.toFixed(2),c.toFixed(2),real(ev,h,rule(blind,h,W),G).toFixed(2),real(ev,h,trim(I,W),G).toFixed(2),as,realx(ev,h,greedy(ev,h,W,G),G).toFixed(2),realx(ev,h,hand(ev,h,W,G),G).toFixed(2)].join())}});
fs.writeFileSync(__dirname+'/../results/specs.csv',out.join('\n')+'\n');
