# 用另一套寫法重算兩個新對照組（不使用網站的計算程式）
import json,itertools,sys
B=[3000,4800,6600];X=[900,1500,3600];VOL=[1,1,2]
def outcomes(c,k,t):
    for a,b in itertools.product((0,1),(0,1)):
        d={}
        for on,i in((a,t),(b,t+1)):
            if on:s=c['rq'][i][k];d[s]=d.get(s,0)+c['d'][i][k]
        yield (c['p'] if a else 1-c['p'])*(c['p'] if b else 1-c['p']),d
def price(c,keep):
    tot=c['h']*sum(sum(x.values()) for x in keep)
    for k in range(3):
        for t in(0,2):
            for q,d in outcomes(c,k,t):
                st=dict(keep[k]);d=dict(d);e=0
                for s in d:u=min(st[s],d[s]);st[s]-=u;d[s]-=u
                for s in d:
                    for z in st:
                        if z.split('｜')[0]==s.split('｜')[0]:u=min(st[z],d[s]);st[z]-=u;d[s]-=u;e+=u*X[k]
                    e+=d[s]*B[k]
                tot+=q*e
    return tot
def greedy(c):
    items=[]
    for k in range(3):
        for i,(s,n) in enumerate(c['G'][k]):
            for j in range(1,n+1):
                g=sum(q for t in(0,2) for q,d in outcomes(c,k,t) if d.get(s,0)>=j)*B[k]-c['h']
                if g>1e-9:items.append((-round(g/VOL[k],6),len(items),k,s))
    keep=[{s:0 for s,_ in G} for G in c['G']];v=0
    for _,_,k,s in sorted(items):
        if v+VOL[k]<=c['W']:keep[k][s]+=1;v+=VOL[k]
    return keep
D=json.load(open(sys.argv[1]));bad=0
for c in D:bad+=abs(price(c,greedy(c))-c['C'])>.5
print('看規格的貪婪法：核對',len(D),'題，不一致',bad)
