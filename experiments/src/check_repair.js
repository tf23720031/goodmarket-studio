// repair model against brute force: every split of sound/damaged pieces per spec, all outcomes
const fs=require('fs');const {TY,cost,choose,best,rule,path,fixes,FX,cover,cases}=new Function(fs.readFileSync(__dirname+'/engine.js','utf8')+';return{TY,cost,choose,best,rule,path,fixes,FX,cover,cases}')();
let sd=7;const R=n=>(sd=sd*16807%2147483647)%n,SP=['a｜1','a｜2','b｜1'];let bad=0,worst=0,mono=0,N=0;
for(let c=0;c<200;c++){const spec=c%2,h=[180,600,1800][R(3)],W=8+R(14);TY.forEach((T,k)=>{T.G=null;T.R=0;if(k){T.I=0;return}const good=R(6),b=R(6);T.I=good+b;T.R=b;T.b=[3000,1100,700][R(3)];if(spec){const m={};for(let i=0;i<good;i++){const s=SP[R(3)]+'#0';m[s]=(m[s]||0)+1}for(let i=0;i<b;i++){const s=SP[R(3)]+'#1';m[s]=(m[s]||0)+1}T.G=Object.entries(m).map(([s,I])=>({s:s.slice(0,-2),I,f:+s.slice(-1)}))}});
 const ev=[0,0,1,1].map(t=>({t,p:(1+R(9))/10,st:'maybe',d:[R(6),0,0],rq:[spec?SP[R(3)]:'','','']}));if(!TY[0].I)continue;N++;
 const P=spec?TY[0].G:[{s:'',I:TY[0].I-TY[0].R,f:0},{s:'',I:TY[0].R,f:1}];let mn=1e18;const cs=[...cases(ev,0,0),...cases(ev,1,0)],conv=Math.min(FX[0],TY[0].b);
 (function go(i,x){if(i===P.length){const n=x.reduce((a,b)=>a+b,0);if(n>W)return;let v=h*n+x.reduce((a,q,j)=>a+(P[j].f?q*FX[0]:0),0);for(const[q,f,m]of cs){const D=f+Object.values(m).reduce((a,b)=>a+b,0),[u,w]=cover(P,x,f,m);v+=q*((D-u-w)*TY[0].b+w*conv)}mn=Math.min(mn,v);return}for(let q=0;q<=P[i].I;q++)go(i+1,[...x,q])})(0,[]);
 const b=cost(ev,h,best(ev,h,W));if(Math.abs(b-mn)>.5){bad++;worst=Math.max(worst,b/mn-1)}const g=path(ev,0).g;for(let i=1;i<g.length;i++)if(g[i]>g[i-1]+1e-6)mono++}
console.log('repair cases',N,'mismatch',bad,'worst gap',(worst*100).toFixed(2)+'%','non-monotone',mono);
