import csv, json, re, random, MeCab, ipadic, sys
random.seed(11)
D=json.load(open('/home/claude/build/data.json',encoding='utf-8'))
W=D['words']; n3=W['n3']
vu=dict(x.split(':') for x in open('/home/claude/gem/vu.txt').read().split())
# authored words
src=open('/home/claude/gem/app/c_ja.js',encoding='utf-8').read()
arr=src.split('const JA_WORDS = ')[1].split('];')[0]+']'
auth=json.loads(arr)
authW=set(a[0] for a in auth); authR=set((a[1],a[3]) for a in auth)
queue=[]  # [w,r,m(en),src]
u=[];v=[]
for i,s in vu.items():
    w=n3[int(i)]; e=[w[0], w[1] or w[0], w[2], s]
    if w[0] in authW: continue
    if s=='v' and (e[1],'v') in authR and w[0] in ('知合い',): continue
    (u if s=='u' else v).append(e)
random.shuffle(u); random.shuffle(v)
rest=[]
while u or v:
    for _ in range(2):
        if u: rest.append(u.pop())
    if v: rest.append(v.pop())
known=[w[0] for l in ['n5','n4'] for w in W[l]]+[n3[i][0] for i in range(len(n3)) if str(i) not in vu]
# N2 catalog
seen=set(w[0] for l in W for w in W[l])
n2=[];s2=set()
for r in csv.DictReader(open('/home/claude/dl/n2.csv',encoding='utf-8')):
    e=r['expression'].strip()
    if e in seen or e in s2: continue
    s2.add(e); rd=r['reading'].strip(); m=re.split(r'[;,]',r['meaning'])[0].strip()[:40]
    n2.append([e, rd if rd!=e else '', m])
allx=set()
for l in ['n1','n2','n3','n4','n5']:
    for r in csv.DictReader(open(f'/home/claude/dl/{l}.csv',encoding='utf-8')): allx.add(r['expression'])
tag=MeCab.Tagger(ipadic.MECAB_ARGS+' -Owakati')
kan=re.compile(r'^[一-鿿]{2}$')
c=[w[0][::-1] for w in n2 if kan.match(w[0])]; random.shuffle(c); fk=[]
for x in c:
    if x in allx or x in fk or len(tag.parse(x).split())==1: continue
    fk.append(x)
    if len(fk)>=60: break
out={'jaQueue':rest,'jaKnown':known,'n2':n2,'n2fake':fk}
open('/home/claude/gem/app/data.js','w',encoding='utf-8').write('const DATA='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(auth),len(rest),len(known),len(n2),len(fk))
