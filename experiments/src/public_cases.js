// 公開資料案例：數量與尺寸取自公開文件，重製費與保管費為本專題設定
const fs=require('fs');const E=new Function(fs.readFileSync(__dirname+'/engine.js','utf8')+';return{TY,choose,cost,split}')();const{TY,choose,cost,split}=E;
const [head,...L]=fs.readFileSync(__dirname+'/../data/public_titas_stands.csv','utf8').trim().split('\n').map(l=>l.split(','));
const S=L.map(r=>r[1]),Y={2019:L.map(r=>+r[2]),2020:L.map(r=>+r[3]),2022:L.map(r=>+r[4])},sum=a=>a.reduce((x,y)=>x+y,0),B=4800,H=600;
const share=(n,I)=>{const T=sum(I),x=I.map(i=>Math.floor(n*i/T));let r=n-sum(x);for(let i=0;r;i=(i+1)%I.length)if(x[i]<I[i]){x[i]++;r--}return x};
for(const[a,b]of[[2019,2020],[2020,2022]]){const I=Y[a],D=Y[b],hit=x=>sum(x.map((q,i)=>Math.min(q,D[i]))),row=(n,x)=>console.log(`  ${n}：留 ${sum(x)}，合用 ${hit(x)}，用不到 ${sum(x)-hit(x)}，補做 ${sum(D)-hit(x)}，保管＋重製 ${(sum(x)*H+(sum(D)-hit(x))*B).toLocaleString()} 元`);
 console.log(`${a} 年用 ${sum(I)} 座 → ${b} 年用 ${sum(D)} 座；規格相同的 ${hit(I)} 座`);
 row('只看總數',share(Math.min(sum(I),sum(D)),I));row('全部留下',I);row('全部重做',I.map(()=>0));
 // the website's engine, one show per spec, demand known
 TY[1].I=sum(I);TY[1].G=S.map((s,i)=>({s:s+'｜固定',I:I[i]}));TY[0].I=TY[2].I=0;
 const ev=S.map((s,i)=>({t:0,st:'yes',p:1,d:[0,D[i],0],rq:['',s+'｜固定','']})).filter(e=>e.d[1]),n=choose(ev,H,999);row('GoodMarket（核對規格）',split(ev,1,n[1]));console.log('  程式算出的成本',cost(ev,H,n))}
const RENT={'100×50×100':600,'100×50×75':500,'50×50×100':500,'100×100×100':850};
{const m=S.map((s,i)=>[s,Math.min(Y[2019][i],Y[2020][i])]).filter(x=>x[1]);console.log('合用的 23 座：保管一年',sum(m.map(x=>x[1]))*H,'元；改用租的（2019 創新技術博覽會價目，未稅）',sum(m.map(([s,q])=>q*RENT[s])),'元')}
// NCKU CSIE: one board size, 72 groups then 90 groups
TY[0].I=72;TY[0].G=null;TY[1].I=0;TY[0].b=1080-720;for(const p of[.5,1]){const ev=[{t:0,p,st:p===1?'yes':'maybe',d:[90,0,0]}];console.log('成大資工 72 → 90 組，機率',p,'保管費 0：留',choose(ev,0,999)[0],'片，補',90-72)}
