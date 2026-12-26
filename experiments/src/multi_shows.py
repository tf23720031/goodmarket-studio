# 多場展覽共用物資：逐場安排與一起安排的比較，規則見 rules/8_multi_shows.md
import random,time,csv,os
from ortools.sat.python import cp_model
PB=[(60,160),(90,180),(120,240)];ART=[(42,60),(60,85),(85,120)];SB=[30,40,50];BASE=[30,35,45];TURN=2
def hold(b,a):
    n=lambda w,h:((w+3)//(a[0]+3))*((h+3)//(a[1]+3));return max(n(*b),n(b[1],b[0]))
def make(rs,S):
    shows=[]
    for _ in range(S):
        d=rs.randint(3,10);s=rs.randint(0,45-d);shows.append(dict(s=s,e=s+d,w=rs.randint(10,40),a=rs.randrange(3),n=rs.randint(2,10),b=rs.randrange(3)))
    shows.sort(key=lambda x:(x['s'],x['e']))
    inv=lambda n,hi,f:[(i,rs.randint(0,hi),f if rs.random()<.3 else 0) for i in range(n)]
    return shows,[inv(3,20,200),inv(3,8,500)]
# one kind: need per show, cap[type][show], stock batches (type,q,fix), new (type,price), rent price or None
def kind(sh,inv,k):
    if k==0:return [x['w'] for x in sh],[[hold(PB[t],ART[x['a']]) for x in sh] for t in range(3)],inv[0],[(1,360),(2,640)],None
    return [x['n'] for x in sh],[[int(SB[t]>=BASE[x['b']]) for x in sh] for t in range(3)],inv[1],[(1,4800),(2,5500)],2000
def solve(sh,need,cap,stock,new,rent,used=None,fixed=None,buyfree=None):
    m=cp_model.CpModel();n=len(sh);R=range(n);cost=[];pool=[]
    for i,(t,q,f) in enumerate(stock):pool.append((t,q,f,0))
    for t,p in new:pool.append((t,60,p,1))
    ys=[];X=[]
    for t,q,f,isn in pool:
        y=m.NewIntVar(0,q,'');x=[m.NewIntVar(0,q if cap[t][s] else 0,'') for s in R];ys.append((y,isn));X.append(x)
        for s in R:m.Add(sum(x[r] for r in R if sh[r]['s']<=sh[s]['s']<sh[r]['e']+TURN or r==s)<=y)
        cost.append(f*y*1000+(y if isn else 0))
    z=[m.NewIntVar(0,60 if rent else 0,'') for _ in R]
    for s in R:m.Add(sum(cap[pool[i][0]][s]*X[i][s] for i in range(len(pool)))+z[s]>=need[s])
    m.Minimize(sum(cost)+sum((rent or 0)*1000*v for v in z)+0)
    c=cp_model.CpSolver();c.parameters.num_workers=1;c.parameters.max_time_in_seconds=20;st=c.Solve(m)
    N=sum(c.Value(y) for y,i in ys if i);return (round(c.ObjectiveValue())-N)//1000,N,sum(map(c.Value,z)),st==cp_model.OPTIMAL
# show by show; stock units: type, fix still to pay, busy until
def step(sh,need,cap,stock,new,rent,best):
    U=[[t,f,-9] for t,q,f in stock for _ in range(q)];C=N=Z=0
    for s,x in enumerate(sh):
        free=[u for u in U if u[2]<=x['s'] and cap[u[0]][s]];lim=need[s];take=[]
        if best:
            # least cost for this show alone, then fewest, then smallest pieces
            groups={}
            for u in free:groups.setdefault((u[0],u[1]),[]).append(u)
            opt=[(cap[t][s],f*1e4+1+t*.01,len(g),('u',t,f)) for (t,f),g in groups.items()]+[(cap[t][s],p*1e4+2+t*.01,60,('n',t,p)) for t,p in new if cap[t][s]]+([(1,rent*1e4+2,60,('r',0,rent))] if rent else [])
            f=[0]+[1e18]*lim;H=[]
            for c,w,q,_ in opt:
                g=f[:];h=[0]*(lim+1)
                for j in range(1,lim+1):
                    for u in range(1,min(q,-(-j//c))+1):
                        v=f[max(0,j-u*c)]+u*w
                        if v<g[j]:g[j]=v;h[j]=u
                H.append(h);f=g
            j=lim;plan=[]
            for i in range(len(opt)-1,-1,-1):
                u=H[i][j]
                if u:plan.append((opt[i][3],u));j=max(0,j-u*opt[i][0])
        else:
            plan=[];j=lim
            for u in free:
                if j<=0:break
                take.append(u);j-=cap[u[0]][s]
            if j>0:
                o=[(-(-j//cap[t][s])*p,('n',t,p),-(-j//cap[t][s])) for t,p in new if cap[t][s]]+([(j*rent,('r',0,rent),j)] if rent else [])
                b=min(o);plan.append((b[1],b[2]))
        for (kd,t,p),u in plan:
            if kd=='u':take+=[y for y in free if y[0]==t and y[1]==p][:u]
            elif kd=='n':
                C+=p*u;N+=u
                for _ in range(u):U.append([t,0,x['e']+TURN])
            else:C+=rent*u;Z+=u
        for u in take:C+=u[1];u[1]=0;u[2]=x['e']+TURN
    return C,N,Z
if __name__=='__main__':
    rows=[]
    for S in(2,4,6):
        for i in range(300):
            sh,inv=make(random.Random(f'{S}-{i}'),S);tot=[[0,0,0] for _ in range(4)];tm=[0,0];opt=True
            for k in(0,1):
                need,cap,st,new,rent=kind(sh,inv,k)
                r0=[0,0,0]
                for s in range(S):
                    a=step([sh[s]],[need[s]],[[c[s]] for c in cap],[],new,rent,True);r0=[p+q for p,q in zip(r0,a)]
                r1=step(sh,need,cap,st,new,rent,False);t=time.time();r2=step(sh,need,cap,st,new,rent,True);tm[0]+=time.time()-t;t=time.time();*r3,ok=solve(sh,need,cap,st,new,rent);tm[1]+=time.time()-t;opt&=ok
                assert r3[0]<=min(r1[0],r2[0],r0[0]),(S,i,k,r0,r1,r2,r3)
                for T,r in zip(tot,(r0,r1,r2,r3)):
                    for q in range(3):T[q]+=r[q]
            rows.append([S,i]+sum(tot,[])+[int(opt)])
    w=csv.writer(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','results','multi_shows.csv'),'w',newline=''));w.writerow('shows,case,cost_all,new_all,rent_all,cost_first,new_first,rent_first,cost_each,new_each,rent_each,cost_joint,new_joint,rent_joint,optimal'.split(','));w.writerows(rows)
    for S in(2,4,6,0):
        r=[x for x in rows if not S or x[0]==S];n=len(r);m=lambda j:sum(x[j] for x in r)/n
        g=[1-x[11]/x[8] if x[8] else 0 for x in r]
        print(f'{S} 場' if S else '全部','花費 不用現有/先到先用/逐場最省/一起安排',[round(m(j)) for j in(2,5,8,11)],'新做',[round(m(j),1) for j in(3,6,9,12)],'租用',[round(m(j),1) for j in(4,7,10,13)],'一起安排比逐場少花 %.1f%%'%(100*(1-m(11)/m(8))),'少花 5%% 以上的案例 %.0f%%'%(100*sum(q>=.05 for q in g)/n),'花費相同 %.0f%%'%(100*sum(q<1e-9 for q in g)/n),'逐場比先到先用少花 %.1f%%'%(100*(1-m(8)/m(5))),'證明最佳',sum(x[14] for x in r))
