import random,numpy as np
from scipy.optimize import milp,LinearConstraint,Bounds
from scipy.sparse import lil_matrix
V=[1,1,2];B=[500,800,1100];F=[150,250,600];T=[1,1,2]
def gen(s):
    r=random.Random(s);g=[r.randint(0,30) for _ in range(3)];b=[r.randint(0,20) for _ in range(3)];a=r.randint(0,15);R=r.randint(3,6);U=[]
    for _ in range(R):
        d=r.randint(1,30);q=[r.randint(0,12) for _ in range(3)];U.append((d,q,r.randint(8,24),r.choice([20,80,200,400]),r.random()<.3))
    return g,b,a,U,r.randint(5,30)
def run(s,L):
    g,b,a,U,H=gen(s);U=[(d,q,C if 1 in L else 10**6,t if 3 in L else 80,al and 4 in L) for d,q,C,t,al in U]
    if 2 not in L:H=10**6
    st=[g,b];R=len(U)
    sv=lambda r,k,i:B[i]-U[r][3]-(F[i] if k else 0)
    ok=lambda r,k,i:a+5*k<=U[r][0] and sv(r,k,i)>0
    # by date
    S=[g[:],b[:]];h=H;v1=n1=0
    for r in sorted(range(R),key=lambda r:(U[r][0],r)):
        S0=[S[0][:],S[1][:]];h0=h;c=U[r][2];q=U[r][1][:];v=n=0
        for k in(0,1):
            for i in sorted(range(3),key=lambda i:(-round(sv(r,k,i)/V[i],9),i)):
                if ok(r,k,i):
                    m=min(S[k][i],q[i],c//V[i],h//T[i] if k else 10**6);S[k][i]-=m;q[i]-=m;c-=m*V[i];h-=k*m*T[i];v+=m*sv(r,k,i);n+=m
        if U[r][4] and any(q):S,h=S0,h0
        else:v1+=v;n1+=n
    S=[g[:],b[:]];h=H;q=[u[1][:] for u in U];c=[u[2] for u in U];v=[0]*R;n=[0]*R
    for r,k,i in sorted(((r,k,i) for r in range(R) for k in(0,1) for i in range(3) if ok(r,k,i)),key=lambda x:(-round(sv(*x)/V[x[2]],9),U[x[0]][0],x[0],x[1],x[2])):
        m=min(S[k][i],q[r][i],c[r]//V[i],h//T[i] if k else 10**6);S[k][i]-=m;q[r][i]-=m;c[r]-=m*V[i];h-=k*m*T[i];v[r]+=m*sv(r,k,i);n[r]+=m
    v2=sum(v[r] for r in range(R) if not(U[r][4] and any(q[r])));
    N=6*R+R;ix=lambda r,k,i:6*r+3*k+i;A=[];lo=[];hi=[]
    def add(t,l,u):
        w=np.zeros(N)
        for j,x in t:w[j]+=x
        A.append(w);lo.append(l);hi.append(u)
    for k in(0,1):
        for i in range(3):add([(ix(r,k,i),1) for r in range(R)],0,st[k][i])
    add([(ix(r,1,i),T[i]) for r in range(R) for i in range(3)],0,H)
    ub=np.zeros(N);co=np.zeros(N)
    for r in range(R):
        add([(ix(r,k,i),V[i]) for k in(0,1) for i in range(3)],0,U[r][2]);ub[6*R+r]=1
        for i in range(3):
            q_=U[r][1][i]
            add([(ix(r,k,i),1) for k in(0,1)]+([(6*R+r,-q_)] if U[r][4] else []),0 if U[r][4] else 0,0 if U[r][4] else q_)
            for k in(0,1):
                if ok(r,k,i):ub[ix(r,k,i)]=q_;co[ix(r,k,i)]=-sv(r,k,i)
    x=milp(co,constraints=LinearConstraint(np.array(A),lo,hi),bounds=Bounds(0,ub),integrality=np.ones(N),options={'mip_rel_gap':0});assert x.status==0
    return v1,v2,round(-x.fun)
for L in([1],[2],[3],[4],[1,2,3,4]):
    X=np.array([run(s,L) for s in range(5000,5500)],float);Y=X[X[:,2]>0];g1=1-Y[:,0]/Y[:,2];g2=1-Y[:,1]/Y[:,2]
    print(L,len(Y),X.sum(0),*['%.2f%% ge5 %d max %.2f |'%(100*g.mean(),(g>=.05-1e-12).sum(),100*g.max()) for g in(g1,g2)],flush=True)
