const fs=require('fs');const E=new Function(fs.readFileSync(__dirname+'/engine.js','utf8')+';return{TY,rule,best,choose,cost,option,vol}')();
const {TY,rule,best,choose,option,vol}=E,B=TY.map(t=>t.b),I=TY.map(t=>t.I);
const L=fs.readFileSync(__dirname+'/../data/demand_seeds.txt','utf8').trim().split(/\s+/).map(Number),seeds=[];for(let i=0;i<L.length;i+=13)seeds.push([0,1,2,3].map(k=>L.slice(i+1+3*k,i+4+3*k)));
const trim=(s,W)=>{s=s.slice();while(vol(s)>W){let b=0;for(let i=1;i<3;i++)if(s[i]>s[b])b=i;s[b]--}return s};
const fifo=(ev,h,W)=>{const s=[0,0,0],c=[[0,0,0],[0,0,0]];for(const e of ev){if(e.st==='no')continue;for(let k=0;k<3;k++){c[e.t][k]+=e.d[k];while(s[k]<Math.min(I[k],c[e.t][k])&&vol(s)+TY[k].w<=W)s[k]++}}return s};
const expd=(ev,h,W)=>trim([0,1,2].map(k=>Math.min(I[k],Math.floor(Math.max(...[0,1].map(t=>ev.filter(e=>e.t===t&&e.st!=='no').reduce((a,e)=>a+e.p*e.d[k],0)))+.5+1e-9))),W);
const sure=(ev,h,W)=>choose(ev.map(e=>e.st==='no'?e:{...e,p:1}),h,W);
const plain=f=>(ev,h,W)=>({plans:[f(ev,h,W)],fee:0,i:-1});
const asking=(pick,sp)=>(ev,h,W)=>{let b=null,bn=.5;ev.forEach((e,i)=>{const o=option(ev,h,W,i,{ac:1,days:1,fee:15,spare:sp},false,pick),n=o.gross-o.fee-300;if(n>bn){bn=n;b={plans:o.plans,fee:300+o.fee,i}}});return b||{plans:[pick(ev,h,W)],fee:0,i:-1}};
const M={'全部重做':[plain(()=>[0,0,0]),()=>[0,0,0]],'能留就留':[plain((e,h,W)=>trim(I,W)),(e,h,W)=>trim(I,W)],'先到先用':[plain(fifo),fifo],'各留一半':[plain((e,h,W)=>trim([20,20,10],W)),(e,h,W)=>trim([20,20,10],W)],'依預期需求量':[plain(expd),expd],'簡單規則':[plain(rule),rule],'完整列舉':[plain(best),best],'GoodMarket':[asking(choose,4),choose],
 '拿掉：先問':[plain(choose),choose],'拿掉：自動挑算法':[asking(rule,4),rule],'拿掉：額外暫存':[asking(choose,0),choose],'拿掉：看機率':[plain(sure),sure]};
const out=[['name','h','W','p','seed','avg','worst','remake','reuse','use','change','asked','ms'].join()];
for(const h of[180,600,1800])for(const W of[36,72,120])for(const p of[.5,.7,.9])seeds.forEach((d,sd)=>{const ev=d.map((x,i)=>({t:i>>1,p,st:'maybe',d:x}));
 for(const n in M){const[f,g]=M[n],t0=process.hrtime.bigint(),r=f(ev,h,W),ms=Number(process.hrtime.bigint()-t0)/1e6;let avg=0,worst=0,un=0,dm=0,us=0;
  for(let m=0;m<16;m++){let q=1;for(let k=0;k<4;k++)q*=m>>k&1?p:1-p;const s=r.i<0?r.plans[0]:r.plans[m>>r.i&1?0:1];let c=h*(s[0]+s[1]+s[2])+r.fee;for(const t of[0,1])for(let k=0;k<3;k++){let D=0;for(const j of[2*t,2*t+1])if(m>>j&1)D+=d[j][k];const x=Math.max(0,D-s[k]);c+=x*B[k];un+=q*x;dm+=q*D}avg+=q*c;worst=Math.max(worst,c);us+=q*vol(s)/W}
  let ch=0;const s0=g(ev,h,W);for(let i=0;i<4;i++){const z=g(ev.map((e,j)=>j===i?{...e,st:'no'}:e),h,W);ch+=z.reduce((a,x,k)=>a+Math.abs(x-s0[k]),0)/4}
  out.push([n,h,W,p,sd,avg.toFixed(3),worst.toFixed(1),un.toFixed(4),(1-un/dm).toFixed(5),us.toFixed(4),ch,+(r.i>=0),ms.toFixed(4)].join())}});
fs.writeFileSync(__dirname+'/../results/methods.csv',out.join('\n'));
