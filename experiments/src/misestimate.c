#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define main old_main
#include "base.c"
#undef main
static double pv(const double*p,double*P){for(int m=0;m<16;m++){double q=1;for(int k=0;k<4;k++)q*=(m>>k&1)?p[k]:1-p[k];P[m]=q;}return 0;}
static double cl(double x){return x<.05?.05:x>.95?.95:x;}
static void trim(int*s){while(s[0]+s[1]+2*s[2]>W){int b=0;for(int i=1;i<3;i++)if(s[i]>s[b])b=i;s[b]--;}}
static void expd(const double*P,int*s){for(int i=0;i<3;i++){double a[2]={0,0};for(int m=0;m<16;m++)for(int t=0;t<2;t++)a[t]+=P[m]*D[m][t][i];double x=a[0]>a[1]?a[0]:a[1];s[i]=(int)floor(x+.5+1e-9);if(s[i]>CAP[i])s[i]=CAP[i];}trim(s);}
static float T[16][3][41];static double O[16];
static void tab(const double*P,int c){for(int i=0;i<3;i++)for(int n=0;n<=CAP[i];n++){double x=h*n;for(int m=0;m<16;m++)for(int t=0;t<2;t++)if(D[m][t][i]>n)x+=P[m]*(D[m][t][i]-n)*B[i];T[c][i][n]=x;}}
int main(){double HS[3]={180,600,1800},PS[3]={.5,.7,.9};int WS[3]={36,72,120},seed;FILE*A=fopen("a.csv","w"),*BB=fopen("b.csv","w");
fputs("h,W,p,corr,sub,seed,half,expd,rule,opt\n",A);fputs("h,W,p,seed,err,mode,use,base\n",BB);FILE*C=fopen("c.csv","w");fputs("h,W,p,seed,c0,r0,worst0,worst1,ravg0,ravg1\n",C);
while(scanf("%d",&seed)==1){for(int k=0;k<4;k++)for(int i=0;i<3;i++)if(scanf("%d",&d[k][i])!=1)return 1;setD();
for(int a=0;a<3;a++)for(int b=0;b<3;b++)for(int c=0;c<3;c++){h=HS[a];W=WS[b];double P[16];int s[3];
 for(int co=0;co<2;co++)for(sub=0;sub<2;sub++){prior(PS[c],co,P);int q[3]={20,20,10};trim(q);double x0=cost(P,q);expd(P,s);double x1=cost(P,s);rule(P,s);double x2=cost(P,s);opt(P,s);fprintf(A,"%g,%d,%g,%d,%d,%d,%.4f,%.4f,%.4f,%.4f\n",h,W,PS[c],co,sub,seed,x0,x1,x2,cost(P,s));}
 sub=0;double p0[4]={PS[c],PS[c],PS[c],PS[c]};pv(p0,P);int s0[3];opt(P,s0);double c0=cost(P,s0);
 for(int e=1;e<=3;e++)for(int mo=0;mo<18;mo++){ // 0-15 sign corners
   if(mo>15)break;double q[4],Q[16];for(int k=0;k<4;k++)q[k]=cl(PS[c]+((mo>>k&1)?1:-1)*e*.1);pv(q,Q);int z[3];opt(Q,z);fprintf(BB,"%g,%d,%g,%d,%d,%d,%.4f,%.4f\n",h,W,PS[c],seed,e,mo,cost(Q,s0),cost(Q,z));if(e==2){O[mo]=cost(Q,z);tab(Q,mo);}}
 double bw=1e18;int r[3]={0,0,0};for(int e=0;e<=20;e++)for(int x=0;x<=40;x++)for(int y=0;y<=40&&x+y+2*e<=W;y++){double w=0;for(int m=0;m<16&&w<bw;m++){double g=T[m][0][x]+T[m][1][y]+T[m][2][e]-O[m];if(g>w)w=g;}if(w<bw-1e-2){bw=w;r[0]=x;r[1]=y;r[2]=e;}}
 double w0=0,w1=0,a0=0,a1=0;for(int m=0;m<16;m++){double g0=(T[m][0][s0[0]]+T[m][1][s0[1]]+T[m][2][s0[2]]-O[m])/O[m],g1=(T[m][0][r[0]]+T[m][1][r[1]]+T[m][2][r[2]]-O[m])/O[m];if(g0>w0)w0=g0;if(g1>w1)w1=g1;a0+=g0/16;a1+=g1/16;}
 fprintf(C,"%g,%d,%g,%d,%.4f,%.4f,%.6f,%.6f,%.6f,%.6f\n",h,W,PS[c],seed,c0,cost(P,r),w0,w1,a0,a1);
}}}
