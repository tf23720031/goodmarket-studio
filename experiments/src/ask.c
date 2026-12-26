// all money in NTD; stdin: "seed d[4][3]" lines ; argv[1]=output
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
static const int CAP[3]={40,40,20},V[3]={1,1,2};static const double B[3]={500,800,1100};
static int d[4][3],D[16][2][3];static double h;static int W,sub;
static void prior(double p,int corr,double*P){for(int m=0;m<16;m++){double q=1;for(int k=0;k<4;k++)q*=(m>>k&1)?p:1-p;if(corr)q=.5*q+(m==15?.5*p:m==0?.5*(1-p):0);P[m]=q;}}
static void setD(){for(int m=0;m<16;m++)for(int t=0;t<2;t++)for(int i=0;i<3;i++){D[m][t][i]=0;for(int k=0;k<2;k++)if(m>>(2*t+k)&1)D[m][t][i]+=d[2*t+k][i];}}
static double cost(const double*P,const int*s){double c=0;for(int m=0;m<16;m++)if(P[m]>0)for(int t=0;t<2;t++){int*q=D[m][t];int a=q[0]-s[0],b=q[1]-s[1],e=q[2]-s[2];double x=0;if(a<0)a=0;if(sub){int z=b<0?-b:0;if(z>a)z=a;x+=100*z;a-=z;}if(b<0)b=0;if(e<0)e=0;c+=P[m]*(x+a*500.+b*800.+e*1100.);}return c+h*(s[0]+s[1]+s[2]);}
typedef struct{int i,j;double n,r;}U;
static int cmp(const void*x,const void*y){const U*a=x,*b=y;if(fabs(a->r-b->r)>1e-9)return a->r<b->r?-1:1;if(fabs(a->n-b->n)>1e-9)return a->n<b->n?-1:1;if(V[a->i]!=V[b->i])return V[b->i]-V[a->i];if(a->i!=b->i)return b->i-a->i;return b->j-a->j;}
static void rule(const double*P,int*s){U u[100];int n=0,v=0;s[0]=s[1]=s[2]=0;for(int i=0;i<3;i++)for(int j=1;j<=CAP[i];j++){double g=0;for(int m=0;m<16;m++)for(int t=0;t<2;t++)if(D[m][t][i]>=j)g+=P[m];g=g*B[i]-h;if(g>1e-9){u[n++]=(U){i,j,g,g/V[i]};v+=V[i];}}
 qsort(u,n,sizeof(U),cmp);int a=0;while(v>W)v-=V[u[a++].i];for(;a<n;a++)s[u[a].i]++;}
static void opt(const double*P,int*s){double F[41][41],G[21];int z[3];for(int x=0;x<=40;x++)for(int y=0;y<=40;y++){double c=h*(x+y);for(int t=0;t<2;t++){for(int m=0;m<16;m++){if(P[m]<=0)continue;int a=D[m][t][0]-x,b=D[m][t][1]-y;double q=0;if(a<0)a=0;if(sub){int w=b<0?-b:0;if(w>a)w=a;q=100*w;a-=w;}if(b<0)b=0;c+=P[m]*(q+a*500.+b*800.);}}F[x][y]=c;}
 for(int e=0;e<=20;e++){G[e]=h*e;for(int t=0;t<2;t++)for(int m=0;m<16;m++){int a=D[m][t][2]-e;if(a>0)G[e]+=P[m]*a*1100.;}}
 double best=1e18;for(int e=0;e<=20;e++)for(int x=0;x<=40;x++)for(int y=0;y<=40&&x+y+2*e<=W;y++){double c=F[x][y]+G[e];if(c<best-1e-9){best=c;s[0]=x;s[1]=y;s[2]=e;}}(void)z;}
typedef void(*F)(const double*,int*);
static double plan(F f,const double*P){int s[3];f(P,s);return cost(P,s);}
static double post(const double*P,int k,int a,double r,double*Q){double z=0;for(int m=0;m<16;m++){Q[m]=P[m]*(((m>>k&1)==a)?r:1-r);z+=Q[m];}if(z>0)for(int m=0;m<16;m++)Q[m]/=z;return z;}
static double askc(F f,const double*P,int k,double r){double c=0,Q[16];for(int a=0;a<2;a++){double z=post(P,k,a,r,Q);if(z>0)c+=z*plan(f,Q);}return c;}
static double fee;static double greedy(const double*P,int open,double*n){double c0=plan(rule,P),b=0;int bk=-1;for(int k=0;k<4;k++)if(open>>k&1){double v=c0-askc(rule,P,k,1);if(v>b){b=v;bk=k;}}if(bk<0||b<=fee+1e-9)return c0;double c=fee,Q[16];*n+=1;for(int a=0;a<2;a++){double z=post(P,bk,a,1,Q);if(z>0){double nn=0;c+=z*greedy(Q,open&~(1<<bk),&nn);*n+=z*nn;}}return c;}
int main(){double HS[3]={30,100,300},PS[3]={.5,.7,.9},RR[4]={1,.9,.8,.7},FE[6]={0,100,300,500,1000,2000};int WS[3]={36,72,120},seed;
 printf("h,W,p,corr,sub,seed,rule,opt,random,best,all,optbest,opt_all,r90,r80,r70,bestk,wait_vol,wait_items,switch,s0,s100,s300,s500,s1000,s2000,n0,n100,n300,n500,n1000,n2000\n");
 while(scanf("%d",&seed)==1){for(int k=0;k<4;k++)for(int i=0;i<3;i++)if(scanf("%d",&d[k][i])!=1)return 1;setD();
 for(int a=0;a<3;a++)for(int b=0;b<3;b++)for(int c=0;c<3;c++)for(int co=0;co<2;co++)for(sub=0;sub<2;sub++){h=HS[a];W=WS[b];double P[16],Q[16];prior(PS[c],co,P);
  double c0=plan(rule,P),o=plan(opt,P),rn=0,bs=1e18,ob=1e18,al=0,oa=0,rb[4];int bk=0;
  for(int q=0;q<4;q++){rb[q]=c0;for(int k=0;k<4;k++){double x=askc(rule,P,k,RR[q]);if(q==0){rn+=x/4;if(x<bs-1e-9){bs=x;bk=k;}double y=askc(opt,P,k,1);if(y<ob)ob=y;}if(x<rb[q])rb[q]=x;}}
  for(int m=0;m<16;m++)if(P[m]>0){memset(Q,0,sizeof Q);Q[m]=1;al+=P[m]*plan(rule,Q);oa+=P[m]*plan(opt,Q);}
  int s1[3],s2[3];post(P,bk,1,1,Q);rule(Q,s1);double Q1[16];memcpy(Q1,Q,sizeof Q);post(P,bk,0,1,Q);rule(Q,s2);int wv=0,wi=0;for(int i=0;i<3;i++){wi+=abs(s1[i]-s2[i]);wv+=V[i]*abs(s1[i]-s2[i]);}
  int nk[2];for(int t=0;t<2;t++){double*X=t?Q:Q1,z=1e18;nk[t]=-1;for(int k=0;k<4;k++)if(k!=bk){double x=askc(rule,X,k,1);if(x<z-1e-9){z=x;nk[t]=k;}}}
  printf("%g,%d,%g,%d,%d,%d,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%.4f,%d,%d,%d,%d",h,W,PS[c],co,sub,seed,c0,o,rn,bs<c0?bs:c0,al,ob,oa,rb[1],rb[2],rb[3],bk,wv,wi,nk[0]!=nk[1]);
  double nn[6];for(int f=0;f<6;f++){fee=FE[f];nn[f]=0;printf(",%.4f",greedy(P,15,&nn[f]));}for(int f=0;f<6;f++)printf(",%.4f",nn[f]);puts("");}}}
