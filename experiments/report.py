# 由 results/ 的原始結果，算出網站上的數字（只用 Python 內建套件）
import csv,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'results')
rd=lambda n:list(csv.DictReader(open(os.path.join(D,n),encoding='utf8')))
F=float;mean=lambda x:sum(x)/len(x)
def show(t,v,u='%'):print(f'  {t}：{v:.2f}{u}')
A=rd('ask.csv');pc=lambda c:mean([(F(r['rule'])-F(r[c]))/F(r['rule'])*100 for r in A])
print(f'【詢問是否有效】{len(A)} 次，平均少花')
for c,t in(('opt','不詢問，改用完整列舉'),('random','隨機詢問一場'),('best','優先詢問最有價值的場次'),('r90','同上，回答正確率 90%'),('all','事前完全知道四場結果')):show(t,pc(c))
for p in('0.5','0.7','0.9'):show(f'成立機率 {p}',mean([(F(r['rule'])-F(r['best']))/F(r['rule'])*100 for r in A if F(r['p'])==F(p)]))
v=[F(r['rule'])-F(r['best']) for r in A];print(f'  詢問費 3,000 元時值得問的案例：{mean([x>500 for x in v])*100:.0f}%（程式金額單位為網站的 1/6）')
C=rd('algo_choice.csv');n=sum((F(r['rule'])-F(r['opt']))>=.05*F(r['rule'])-1e-12 and F(r['rule'])>0 for r in C);print(f'【1】應使用完整列舉的案例：{n}／{len(C)}')
print('【2】種類增加時，簡單規則與最佳解的差距');G={}
for r in rd('more_types.csv'):G.setdefault(r['lab'],[]).append((F(r['rule'])-F(r['opt']))/F(r['rule'])*100 if F(r['rule']) else 0)
for k,x in G.items():print(f'  情況 {k}：{mean(x):.2f}%')
M={}
for r in rd('methods.csv'):M.setdefault(r['name'],[]).append(r)
g=mean([F(r['avg']) for r in M['GoodMarket']]);print('【4、7、8】各做法與拆解（多花%｜平均成本萬元｜最差｜重製件數）')
for k,x in M.items():a=mean([F(r['avg']) for r in x]);print(f"  {k}：{(a/g-1)*100:.2f}%｜{a/1e4:.1f}｜{mean([F(r['worst']) for r in x])/1e4:.1f}｜{mean([F(r['remake']) for r in x]):.1f}")
B=rd('misestimate_b.csv');print('【5】成立機率估錯，平均多花')
for e in'123':
    x=[(F(r['use'])-F(r['base']))/F(r['base'])*100 for r in B if r['err']==e];print(f'  相差 {e}0 個百分點：{mean(x):.2f}%，差 5% 以上 {mean([z>=5 for z in x])*100:.0f}%，最高 {max(x):.0f}%')
c=rd('misestimate_c.csv');print(f"【6】保守算法：最差情況 {mean([F(r['worst0']) for r in c])*100:.2f}% → {mean([F(r['worst1']) for r in c])*100:.2f}%，估對時多花 {mean([(F(r['r0'])-F(r['c0']))/F(r['c0']) for r in c])*100:.2f}%")
S=rd('specs.csv');print('【9】規格情況，與 GoodMarket 總成本相比多花')
for n in'123':
    x=[r for r in S if r['spec']==n];t=lambda k:sum(F(r[k]) for r in x);print(f'  每類 {n} 種規格：'+'，'.join(f"{b} {(t(a)/t('gm')-1)*100:.1f}%" for a,b in(('total_greedy','只看總數的貪婪法'),('spec_hand','看規格的人工法'),('keep_all','能留就留'),('spec_greedy','看規格的貪婪法'),('noask','GoodMarket 不詢問'))))
for f in('allocate_limits.txt','allocate_improved.txt','public_cases.txt','small_show_budget.txt','multi_shows.txt','checks.txt'):print(f'【{f}】');print(open(os.path.join(D,f),encoding='utf8').read().rstrip())
