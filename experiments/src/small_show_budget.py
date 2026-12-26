# 小型展覽設備預算對照：費用來源見 rules/7_small_show_budget.md
from itertools import product
N,CAR,TRIP,FIX,RENT,RT,NEW=(2,4,6),(1500,2500,4000),(1,2),(0,500,1500),(600,1050,2000),(0,1),4800
rows=[]
for n,c,t,f,r,x in product(N,CAR,TRIP,FIX,RENT,RT):
    rows.append(dict(n=n,c=c,t=t,f=f,r=r,x=x,reuse=c*t+n*f,rent=n*r+x*2*c,new=n*NEW))
pc=lambda v:f'{100*sum(v)/len(v):.0f}%'
print(f'共 {len(rows)} 種組合')
print('規格與期限都符合時，沿用是最便宜選項的比例')
for r in RENT:
    R=[q for q in rows if q['r']==r];d=[min(q['rent'],q['new'])-q['reuse'] for q in R]
    print(f"  租價每座 {r} 元：{pc([x>0 for x in d])}（租金不另計運費 {pc([min(q['rent'],q['new'])>q['reuse'] for q in R if not q['x']])}，另付運費 {pc([min(q['rent'],q['new'])>q['reuse'] for q in R if q['x']])}）；差額 {min(d)} 到 {max(d)} 元")
for n in N:print(f"  需要 {n} 座：{pc([min(q['rent'],q['new'])>q['reuse'] for q in rows if q['n']==n])}")
print('設備預算內能完成的比例（只能租或重做 → 多一個沿用選項）')
for b in(2000,4000,6000,8000,10000):
    a=[min(q['rent'],q['new'])<=b for q in rows];w=[min(q['rent'],q['new'],q['reuse'])<=b for q in rows];print(f'  {b} 元：{pc(a)} → {pc(w)}')
print('規格不合或來不及：沿用不可選，比例與「只能租或重做」相同')
print('兩座展示台，租 2 日共 4,000 元（不另計運費）：')
for c,t,f in((1500,1,0),(2500,1,0),(2500,1,500),(2500,2,0),(4000,2,0)):print(f"  貨車 {c} 元 × {t} 趟，每座整理 {f} 元：沿用 {c*t+2*f} 元，{'省' if c*t+2*f<4000 else '多花'} {abs(4000-c*t-2*f)} 元")
print('兩座展示台，專業展租價共 1,200 元：貨車一趟 1,500 元就已較貴')
