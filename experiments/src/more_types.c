#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <time.h>
#include <string.h>
int n,m,B[12],V[12],d[8][12],W,CAP;double h,p;static int D[2][16][12];static double P[16];int ns;
typedef struct{int i,j;double n,r;}U;
int cmp(const void*x,const void*y){const U*a=x,*b=y;if(fabs(a->r-b->r)>1e-9)return a->r<b->r?-1:1;if(fabs(a->n-b->n)>1e-9)return a->n<b->n?-1:1;if(V[a->i]!=V[b->i])return V[b->i]-V[a->i];if(a->i!=b->i)return b->i-a->i;return b->j-a->j;}
double pc(int a,int x,int y){double c=h*(x+(a+1<n?y:0));for(int t=0;t<2;t++)for(int k=0;k<ns;k++){int s=D[t][k][a]-x;if(s<0)s=0;double q=0;if(a+1<n){int o=D[t][k][a+1]-y;if(o<0){int z=-o<s?-o:s;q=100.*z;s-=z;}else q=(double)o*B[a+1];}c+=P[k]*(q+(double)s*B[a]);}return c;}
double now(){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec*1e3+t.tv_nsec/1e6;}
int main(){int lab,sd;puts("lab,seed,rule,opt,nosub_opt,msr,mso");while(scanf("%d%d%d%d",&lab,&sd,&n,&m)==4){for(int i=0;i<n;i++)scanf("%d",B+i);int tv=0;for(int i=0;i<n;i++){scanf("%d",V+i);tv+=V[i];}scanf("%lf%lf",&h,&p);for(int k=0;k<m;k++)for(int i=0;i<n;i++)scanf("%d",&d[k][i]);CAP=10*m;W=2*tv*CAP/5;ns=1<<(m/2);
double t0=now();
for(int k=0;k<ns;k++){P[k]=1;for(int e=0;e<m/2;e++)P[k]*=(k>>e&1)?p:1-p;for(int t=0;t<2;t++)for(int i=0;i<n;i++){D[t][k][i]=0;for(int e=0;e<m/2;e++)if(k>>e&1)D[t][k][i]+=d[t*m/2+e][i];}}
static U u[1200];int N=0,v=0,s[13]={0};for(int i=0;i<n;i++)for(int j=1;j<=CAP;j++){double g=0;for(int t=0;t<2;t++)for(int k=0;k<ns;k++)if(D[t][k][i]>=j)g+=P[k];g=g*B[i]-h;if(g>1e-9){u[N++]=(U){i,j,g,g/V[i]};v+=V[i];}}qsort(u,N,sizeof(U),cmp);int a=0;while(v>W)v-=V[u[a++].i];for(;a<N;a++)s[u[a].i]++;double c=0;for(int i=0;i<n;i+=2)c+=pc(i,s[i],s[i+1]);
double t1=now();
static double G[400],F[1000],E[1000];for(int w=0;w<=W;w++)F[w]=0;
for(int i=0;i<n;i+=2){int two=i+1<n,M=CAP*(V[i]+(two?V[i+1]:0));for(int w=0;w<=M;w++)G[w]=1e18;for(int x=0;x<=CAP;x++)for(int y=0;y<=(two?CAP:0);y++){int w=x*V[i]+(two?y*V[i+1]:0);if(w>W)continue;double q=pc(i,x,y);if(q<G[w])G[w]=q;}
for(int w=0;w<=W;w++){E[w]=1e18;for(int z=0;z<=w&&z<=M;z++)if(F[w-z]+G[z]<E[w])E[w]=F[w-z]+G[z];}memcpy(F,E,sizeof F);}
double b=1e18;for(int w=0;w<=W;w++)if(F[w]<b)b=F[w];double t2=now();
printf("%d,%d,%.6f,%.6f,0,%.4f,%.4f\n",lab,sd,c,b,t1-t0,t2-t1);}}
