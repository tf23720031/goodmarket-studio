
const TY=[{n:'展板',I:40,w:1,b:3000},{n:'展示台',I:40,w:1,b:4800},{n:'燈箱',I:20,w:2,b:6600}],FX=[900,1500,3600];
let FIT=1;const fit=k=>Math.round(TY[k].I*FIT);
const prob=e=>e.st==='yes'?1:e.st==='no'?0:e.p,sum=a=>a.reduce((x,y)=>x+y,0);
// probability-weighted demand totals for one period and one item type
function dist(ev,t,k){let o=[[0,1]];ev.filter(e=>e.t===t).forEach(e=>{const p=prob(e);o=o.flatMap(([d,q])=>[[d,q*(1-p)],[d+e.d[k],q*p]])});return o}
// TY[k].R counts pieces that need repair; keeping one means repairing it once (FX). In G such a pool has f:1
// a show may ask for one spec "size｜joint" per item type; TY[k].G lists the stock by spec
const asks=(ev,k)=>ev.some(e=>e.rq&&e.rq[k]),pools=(ev,k)=>asks(ev,k)&&TY[k].G?TY[k].G:[{s:'',I:TY[k].I}],dim=s=>s.split('｜')[0];
// every outcome of one period: [chance, demand with no spec, {spec: demand}]
function cases(ev,t,k){let o=[[1,0,{}]];ev.filter(e=>e.t===t).forEach(e=>{const p=prob(e),r=e.rq&&e.rq[k];o=o.flatMap(([q,a,m])=>[[q*(1-p),a,m],r?[q*p,a,{...m,[r]:(m[r]||0)+e.d[k]}]:[q*p,a+e.d[k],m]])});return o.filter(x=>x[0]>1e-12)}
// how x pieces per pool cover one outcome: used as they are, used after changing the joint (same size only)
function cover(P,x,free,m){const L=x.slice(),un={};let as=0;for(const r in m){let left=m[r];P.forEach((p,g)=>{if(p.s!==r)return;const v=Math.min(left,L[g]);L[g]-=v;left-=v;as+=v});un[dim(r)]=(un[dim(r)]||0)+left}
  let C=0;for(const z in un)C+=Math.min(un[z],sum(L.map((l,g)=>dim(P[g].s)===z?l:0)));const F=Math.min(free,sum(L)),spare=sum(L)-C;return[as+F,C-Math.max(0,F-spare)]}
// order in which pieces of one type are worth keeping: gain and pool of the 1st, 2nd, 3rd...
const memo=new Map();
function path(ev,k,cap){const P=pools(ev,k),T=TY[k],lim=P.map((p,g)=>cap?Math.min(cap[k][g],p.I):p.I),rp=Math.min(T.R||0,T.I),key=JSON.stringify([k,T.b,FX[k],rp,P,lim,ev.map(e=>[e.t,prob(e),e.d[k],e.rq?e.rq[k]:''])]);let o=memo.get(key);if(o)return o;const N=sum(lim),g=[],pick=[];
  if(P.length===1&&!asks(ev,k)){const D=[dist(ev,0,k),dist(ev,1,k)];for(let j=1;j<=N;j++){let v=0;for(const a of D)for(const[d,q]of a)if(d>=j)v+=q;g.push(v*T.b-(j>N-rp?FX[k]:0));pick.push(0)}}
  else{const A=[...cases(ev,0,k),...cases(ev,1,k)],fix=Math.max(0,T.b-FX[k]),val=x=>{let v=0;for(const[q,a,m]of A){const[u,c]=cover(P,x,a,m);v+=q*(u*T.b+c*fix)}return v},x=P.map(()=>0);let v=0;
    for(let j=0;j<N;j++){let b=-1,bv=-1e18,nv=0;x.forEach((n,i)=>{if(n>=lim[i])return;x[i]++;const w=val(x);x[i]--;const z=Math.max(0,w-v)-(P[i].f?FX[k]:0);if(z>bv+1e-7){bv=z;b=i;nv=w}});x[b]++;g.push(bv);pick.push(b);v=nv}}
  o={g,pick,n:P.length};if(memo.size>4000)memo.clear();memo.set(key,o);return o}
const split=(ev,k,n,cap)=>{const p=path(ev,k,cap),x=Array(p.n).fill(0);for(let j=0;j<n&&j<p.pick.length;j++)x[p.pick[j]]++;return x};
const gain=(ev,k,j)=>path(ev,k).g[j-1]||0,want=(ev,k)=>{let c=0;for(const t of[0,1])for(const[d,q]of dist(ev,t,k))c+=d*q;return c};
// expected pieces covered as they are, and after changing the joint, when n are kept
function served(ev,k,n){const P=pools(ev,k),x=split(ev,k,n);let a=0,b=0;for(const t of[0,1])for(const[q,f,m]of cases(ev,t,k)){const[u,c]=cover(P,x,f,m);a+=q*u;b+=q*c}return[a,b]}
// units a confirmed show needs; lock=true drops them last when space runs out
function need(ev,k){const yes=ev.filter(e=>e.st==='yes');if(!asks(ev,k))return Math.min(fit(k),path(ev,k).g.filter(x=>x>1e-9).length,Math.max(...[0,1].map(t=>sum(yes.filter(e=>e.t===t).map(e=>e.d[k])))));
  const P=pools(ev,k),f=x=>sum([0,1].map(t=>sum(cases(yes,t,k).map(([q,a,m])=>sum(cover(P,x,a,m)))))),N=Math.min(fit(k),path(ev,k).g.filter(x=>x>1e-9).length),top=f(split(ev,k,N));let n=0;while(n<N&&f(split(ev,k,n))<top)n++;return n}
const room0=(ev,k,cap)=>Math.min(path(ev,k,cap).g.length,fit(k));
function rule(ev,h,W,lock,cap){const u=[];TY.forEach((T,k)=>{const m=lock?need(ev,k):0,g=path(ev,k,cap).g,M=room0(ev,k,cap);for(let j=1;j<=M;j++){const n=g[j-1]-h;if(n>1e-9||j<=m)u.push({k,j,n,l:+(j<=m),r:n/T.w})}});
  const z=x=>Math.abs(x)<1e-7?0:x;u.sort((a,b)=>a.l-b.l||z(a.r-b.r)||z(a.n-b.n)||TY[b.k].w-TY[a.k].w||b.k-a.k||b.j-a.j);
  let v=u.reduce((t,x)=>t+TY[x.k].w,0),i=0;while(v>W)v-=TY[u[i++].k].w;const s=[0,0,0];for(;i<u.length;i++)s[u[i].k]++;return s}
function cost(ev,h,s,cap){let c=h*sum(s);TY.forEach((T,k)=>{c+=T.b*want(ev,k);const g=path(ev,k,cap).g;for(let j=0;j<s[k]&&j<g.length;j++)c-=g[j]});return Math.abs(c)<1e-6?0:c}
// true optimum by checking every combination that fits
function best(ev,h,W,lock,cap){const F=TY.map((T,k)=>{const g=path(ev,k,cap).g,a=[T.b*want(ev,k)];for(const v of g)a.push(a[a.length-1]+h-v);return a}),X=TY.map((T,k)=>room0(ev,k,cap)),m=lock?TY.map((_,k)=>need(ev,k)):[0,0,0];
  if(m[0]+m[1]+2*m[2]>W||m.some((x,k)=>x>X[k]))return rule(ev,h,W,lock,cap);let b=1e18,s=m;
  for(let z=m[2];z<=X[2];z++)for(let x=m[0];x<=X[0];x++)for(let y=m[1];y<=X[1]&&x+y+2*z<=W;y++){const c=F[0][x]+F[1][y]+F[2][z];if(c<b-1e-9){b=c;s=[x,y,z]}}return s}
// the one decision every screen uses: simple rule, unless checking everything is at least 5% cheaper
function choose(ev,h,W,lock,cap){const a=rule(ev,h,W,lock,cap),b=best(ev,h,W,lock,cap),x=cost(ev,h,a,cap);return x>0&&(x-cost(ev,h,b,cap))/x>=.05?b:a}
const vol=s=>s.reduce((a,x,k)=>a+x*TY[k].w,0);
// asking about event i. o: ac answer accuracy, days, fee per slot-day, spare extra temporary slots
function option(ev,h,W,i,o,lock,pick=choose){const e=ev[i],s=pick(ev,h,W,lock),now=cost(ev,h,s),ac=o.ac??1;
  if(e.st!=='maybe')return{gross:0,fee:0,plans:[s,s],H:s,lo:s,need:vol(s),tight:false,kept:sum(s)};
  const A=[1,0].map(y=>{const hit=y?ac:1-ac,q=e.p*hit+(1-e.p)*(1-hit),p=q<1e-12?0:e.p*hit/q;return{q,ev:ev.map((x,j)=>j===i?{...x,p}:x)}}).filter(a=>a.q>1e-12);
  const run=(f,cap)=>{const P=A.map(a=>f(a.ev,h,W,lock,cap));return{P,cap,c:A.reduce((t,a,n)=>t+a.q*cost(a.ev,h,P[n],cap),0)}};
  // most and fewest pieces of each spec over the possible answers
  const span=(R,f)=>TY.map((_,k)=>{const X=A.map((a,n)=>split(a.ev,k,R.P[n][k],R.cap));return X[0].map((_,g)=>f(...X.map(x=>x[g])))}),flat=H=>H.map(sum);
  let R=run(pick),H=span(R,Math.max);const need=vol(flat(H)),lim=W+(o.spare||0),tight=o.days>0&&need>lim;
  if(tight){while(vol(flat(H))>lim){let z=1e18,b=null;const base=run(rule,H).c;H.forEach((x,k)=>x.forEach((n,g)=>{if(!n)return;const c=H.map(a=>a.slice());c[k][g]--;const l=(run(rule,c).c-base)/TY[k].w;if(l<z-1e-9){z=l;b=[k,g]}}));H[b[0]][b[1]]--}R=run(pick,H)}
  const lo=flat(span(R,Math.min));H=flat(span(R,Math.max));
  return{gross:Math.max(0,now-R.c),fee:(vol(H)-vol(lo))*(o.days||0)*(o.fee||0),plans:R.P,H,lo,need,tight,kept:A.reduce((t,a,n)=>t+a.q*sum(R.P[n]),0)}}
const ask=(ev,h,W,i,ac,lock)=>option(ev,h,W,i,{ac,days:0},lock).gross;
// kept pieces of type k that need repair, when n are kept (sound pieces go first)
const fixes=(ev,k,n)=>{const P=pools(ev,k);if(P.length===1&&!asks(ev,k))return Math.max(0,n-(TY[k].I-Math.min(TY[k].R||0,TY[k].I)));return sum(split(ev,k,n).map((x,i)=>P[i].f?x:0))};
