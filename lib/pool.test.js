// node lib/pool.test.js：隨機產生物資與借還，確認三套計算讀到的數量彼此一致
const fs=require('fs'),path=require('path'),P=require('./pool.js'),assert=require('assert');
let s=7;const R=n=>{s=(s*1103515245+12345)%2147483648;return Math.floor(s/2147483648*n)},iso=d=>new Date(Date.UTC(2027,2,1)+d*864e5).toISOString().slice(0,10);
const sum=(L,f=x=>x.q)=>L.reduce((a,x)=>a+f(x),0);let loans=0;
for(let t=0;t<5000;t++){const items=[...Array(1+R(6))].map((_,i)=>{const qty=R(30),unusable=R(qty+1)>>1,repair=R(qty-unusable+1)>>1;return{id:i+1,kind:P.POOL_KIND[R(6)],name:'x'+i,size:'90×180',qty,repair,unusable,repairCost:R(3)?100+R(400):null,truck:!R(4)}});
  const shows=[...Array(1+R(5))].map((_,i)=>({id:i+1,name:'s'+i,start:iso(i*9),end:iso(i*9+3),flat:R(30),solid:R(8),solidSize:40}));let o=P.poolTidy({items,shows,loans:[]});
  for(let j=0,d=0;j<R(14);j++){const x=o.items[R(o.items.length)],st=P.poolStat(o,x),h=shows[R(shows.length)].id,r={item:x.id,show:h,date:iso(d++)};const owe=sum(o.loans.filter(y=>y.item===x.id&&y.show===h),y=>y.type==='out'?y.good:y.type==='in'?-(y.good+y.repair+y.unusable):0);
    if(owe>0&&R(2)){const a=R(owe+1),b=R(owe-a+1),c=R(owe-a-b+1);if(!(a+b+c))continue;Object.assign(r,{type:'in',good:a,repair:b,unusable:c})}else if(st.fix&&!R(3))Object.assign(r,{type:'fix',good:1+R(st.fix)});else if(st.home)Object.assign(r,{type:'out',good:1+R(st.home)});else continue;o=P.poolTidy({...o,loans:[...o.loans,r]});loans++}
  assert(P.poolOk(o));for(const x of o.items){const z=P.poolStat(o,x);assert.equal(z.home+z.out+z.fix+z.bad,x.qty)}
  const of=k=>o.items.filter(x=>x.kind===k),st=(k,f)=>sum(of(k),x=>f(P.poolStat(o,x),x));const fit=P.poolToFit(o),sh=P.poolToShare(o),kp=P.poolToKeep(o);
  P.POOL_KIND.slice(0,4).forEach((k,i)=>{assert.equal(sum(fit.filter(x=>x.k===i&&!x.f)),st(k,z=>z.home));assert.equal(sum(fit.filter(x=>x.k===i&&x.f)),st(k,(z,x)=>x.repairCost?z.fix:0))});
  ['panel','stand'].forEach((k,i)=>assert.equal(sum(sh.B.filter(x=>x.k===i)),sum(of(k),x=>x.qty)));
  let all=0;['panel','stand','lightbox'].forEach((k,i)=>{const n=st(k,z=>z.home+z.out+z.fix),g=sum(kp.L.filter(x=>x.k===i));assert.equal(g,Math.min(60,n));all+=n-g});assert.equal(all,kp.left);
  assert.deepEqual(P.poolTidy(JSON.parse(JSON.stringify(o))),o);assert.deepEqual(P.poolFromShare({...o,loans:[]},{...sh,R:sh.R}).shows,o.shows)}
for(const bad of[null,[],'x',{items:[null,{id:1,qty:-5,repair:9}]},{items:[{id:1},{id:1}],loans:[{type:'out',item:9}]}]){const o=P.poolTidy(bad);assert(P.poolOk(o)&&!o.loans.length)}
console.log(`5,000 組、${loans} 筆借還，全部一致`);
