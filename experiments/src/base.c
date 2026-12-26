// all money in NTD; stdin: "seed d[4][3]" lines ; argv[1]=output
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
static const int CAP[3]={40,40,20},V[3]={1,1,2};static const double B[3]={3000,4800,6600};
static int d[4][3],D[16][2][3];static double h;static int W,sub;
static void prior(double p,int corr,double*P){for(int m=0;m<16;m++){double q=1;for(int k=0;k<4;k++)q*=(m>>k&1)?p:1-p;if(corr)q=.5*q+(m==15?.5*p:m==0?.5*(1-p):0);P[m]=q;}}
static void setD(){for(int m=0;m<16;m++)for(int t=0;t<2;t++)for(int i=0;i<3;i++){D[m][t][i]=0;for(int k=0;k<2;k++)if(m>>(2*t+k)&1)D[m][t][i]+=d[2*t+k][i];}}
static double cost(const double*P,const int*s){double c=0;for(int m=0;m<16;m++)if(P[m]>0)for(int t=0;t<2;t++){int*q=D[m][t];int a=q[0]-s[0],b=q[1]-s[1],e=q[2]-s[2];double x=0;if(a<0)a=0;if(sub){int z=b<0?-b:0;if(z>a)z=a;x+=600*z;a-=z;}if(b<0)b=0;if(e<0)e=0;c+=P[m]*(x+a*3000.+b*4800.+e*6600.);}return c+h*(s[0]+s[1]+s[2]);}
typedef struct{int i,j;double n,r;}U;
static int cmp(const void*x,const void*y){const U*a=x,*b=y;if(fabs(a->r-b->r)>1e-9)return a->r<b->r?-1:1;if(fabs(a->n-b->n)>1e-9)return a->n<b->n?-1:1;if(V[a->i]!=V[b->i])return V[b->i]-V[a->i];if(a->i!=b->i)return b->i-a->i;return b->j-a->j;}
static void rule(const double*P,int*s){U u[100];int n=0,v=0;s[0]=s[1]=s[2]=0;for(int i=0;i<3;i++)for(int j=1;j<=CAP[i];j++){double g=0;for(int m=0;m<16;m++)for(int t=0;t<2;t++)if(D[m][t][i]>=j)g+=P[m];g=g*B[i]-h;if(g>1e-9){u[n++]=(U){i,j,g,g/V[i]};v+=V[i];}}
 qsort(u,n,sizeof(U),cmp);int a=0;while(v>W)v-=V[u[a++].i];for(;a<n;a++)s[u[a].i]++;}
static void opt(const double*P,int*s){double F[41][41],G[21];int z[3];for(int x=0;x<=40;x++)for(int y=0;y<=40;y++){double c=h*(x+y);for(int t=0;t<2;t++){for(int m=0;m<16;m++){if(P[m]<=0)continue;int a=D[m][t][0]-x,b=D[m][t][1]-y;double q=0;if(a<0)a=0;if(sub){int w=b<0?-b:0;if(w>a)w=a;q=600*w;a-=w;}if(b<0)b=0;c+=P[m]*(q+a*3000.+b*4800.);}}F[x][y]=c;}
 for(int e=0;e<=20;e++){G[e]=h*e;for(int t=0;t<2;t++)for(int m=0;m<16;m++){int a=D[m][t][2]-e;if(a>0)G[e]+=P[m]*a*6600.;}}
 double best=1e18;for(int e=0;e<=20;e++)for(int x=0;x<=40;x++)for(int y=0;y<=40&&x+y+2*e<=W;y++){double c=F[x][y]+G[e];if(c<best-1e-9){best=c;s[0]=x;s[1]=y;s[2]=e;}}(void)z;}

static void rulecap(const double*P,int*s,const int*H){U u[100];int n=0,v=0;s[0]=s[1]=s[2]=0;for(int i=0;i<3;i++)for(int j=1;j<=H[i];j++){double g=0;for(int m=0;m<16;m++)for(int t=0;t<2;t++)if(D[m][t][i]>=j)g+=P[m];g=g*B[i]-h;if(g>1e-9){u[n++]=(U){i,j,g,g/V[i]};v+=V[i];}}
 qsort(u,n,sizeof(U),cmp);int a=0;while(v>W)v-=V[u[a++].i];for(;a<n;a++)s[u[a].i]++;}
static void autop(const double*P,int*s){int o[3];rule(P,s);opt(P,o);double c=cost(P,s),b=cost(P,o);if(c>0&&(c-b)/c>=.05)memcpy(s,o,12);}
typedef void(*F)(const double*,int*);
static double plan(F f,const double*P){int s[3];f(P,s);return cost(P,s);}
static double post(const double*P,int k,int a,double r,double*Q){double z=0;for(int m=0;m<16;m++){Q[m]=P[m]*(((m>>k&1)==a)?r:1-r);z+=Q[m];}if(z>0)for(int m=0;m<16;m++)Q[m]/=z;return z;}
static double askc(F f,const double*P,int k,double r){double c=0,Q[16];for(int a=0;a<2;a++){double z=post(P,k,a,r,Q);if(z>0)c+=z*plan(f,Q);}return c;}
static double fee;static double greedy(const double*P,int open,double*n){double c0=plan(rule,P),b=0;int bk=-1;for(int k=0;k<4;k++)if(open>>k&1){double v=c0-askc(rule,P,k,1);if(v>b){b=v;bk=k;}}if(bk<0||b<=fee+1e-9)return c0;double c=fee,Q[16];*n+=1;for(int a=0;a<2;a++){double z=post(P,bk,a,1,Q);if(z>0){double nn=0;c+=z*greedy(Q,open&~(1<<bk),&nn);*n+=z*nn;}}return c;}

static double held(const double*P,int k,const int*H){double c=0,Q[16];int s[3];for(int a=0;a<2;a++){double z=post(P,k,a,1,Q);if(z>0){rulecap(Q,s,H);c+=z*cost(Q,s);}}return c;}
int main(){double HS[3]={180,600,1800},PS[3]={.5,.7,.9};int WS[3]={36,72,120},seed;
 puts("h,W,p,corr,sub,seed,rule,opt,auto,best,bestauto,hivol,wait0,need");
 while(scanf("%d",&seed)==1){for(int k=0;k<4;k++)for(int i=0;i<3;i++)if(scanf("%d",&d[k][i])!=1)return 1;setD();
 for(int a=0;a<3;a++)for(int b=0;b<3;b++)for(int c=0;c<3;c++)for(int co=0;co<2;co++)for(sub=0;sub<2;sub++){h=HS[a];W=WS[b];double P[16],Q[16];prior(PS[c],co,P);
  double c0=plan(rule,P),o=plan(opt,P),au=plan(autop,P),bs=1e18,ba=1e18;int bk=0;
  for(int k=0;k<4;k++){double x=askc(rule,P,k,1),y=askc(autop,P,k,1);if(x<bs-1e-9){bs=x;bk=k;}if(y<ba)ba=y;}
  int s1[3],s2[3],H[3];post(P,bk,1,1,Q);rule(Q,s1);post(P,bk,0,1,Q);rule(Q,s2);int hv=0,wv=0;for(int i=0;i<3;i++){H[i]=s1[i]>s2[i]?s1[i]:s2[i];hv+=V[i]*H[i];wv+=V[i]*abs(s1[i]-s2[i]);}
  int v=hv;while(v>W){double z=1e18;int bi=0;for(int i=0;i<3;i++)if(H[i]){H[i]--;double x=(held(P,bk,H)-1e-9)/1;x+=0;H[i]++;double loss=(x-held(P,bk,H))/V[i];if(loss<z){z=loss;bi=i;}}H[bi]--;v-=V[bi];}
  double w0=held(P,bk,H);
  printf("%g,%d,%g,%d,%d,%d,%.4f,%.4f,%.4f,%.4f,%.4f,%d,%.4f,%d\n",h,W,PS[c],co,sub,seed,c0,o,au,bs<c0?bs:c0,ba<au?ba:au,hv,w0<c0?w0:c0,wv);}}}
