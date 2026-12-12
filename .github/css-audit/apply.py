# writes the plan into css/*.css; /tmp/a2/map.json: old declaration key -> new key (or null if deleted)
import json, glob, sys, re, os, bisect
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import prune
def decl_end(t,i):
    d=0; q=None; j=i
    while j<len(t):
        ch=t[j]
        if q:
            if ch=='\\': j+=2; continue
            if ch==q: q=None
        elif t.startswith('/*',j): j=t.find('*/',j+2)+2; continue
        elif ch in '"\'': q=ch
        elif ch in '([': d+=1
        elif ch in ')]': d-=1
        elif d==0 and ch==';': return j+1
        elif d==0 and ch=='}': return j
        j+=1
    return j

P=json.load(open(sys.argv[1]))
TEXT={f:open(f).read() for f in sorted(glob.glob('css/*.css'))}
edits={f:[] for f in TEXT}
PUMPRE=re.compile(r':is\(\s*([^,()]*?)\s*,\s*(?:#n0)+\s*\)')
def split(sel):
    parts=[]; d=0; cur=''
    for ch in sel:
        if ch=='(': d+=1
        if ch==')': d-=1
        if ch==',' and d==0: parts.append(cur); cur=''
        else: cur+=ch
    parts.append(cur); return parts
def fix(part,k):
    pump=':is(*, '+'#n0'*k+')' if k else ''
    done=[False]
    def rep(m):
        x=m.group(1).strip(); pre=part[:m.start()]
        alone=(not pre) or pre[-1] in ' \t\n>+~,('
        core=('*' if alone else '') if x=='*' else f':is({x})'
        if not done[0]:
            done[0]=True
            if pump: return pump if core=='*' else core+pump
        return core
    return PUMPRE.sub(rep, part)
def span(f,off):
    sp=SP[f]; i=bisect.bisect_right([s for s,e in sp],off)-1; return sp[i]
SP={f:prune.scan(t) for f,t in TEXT.items()}
for d in P["STRIP"]:
    f,off=d.rsplit(':',1)
    if f not in TEXT: continue
    off=int(off); t=TEXT[f]; e=decl_end(t,off); m=re.search(r'\s*!\s*important',t[off:e])
    if m: edits[f].append((off+m.start(), off+m.end(), ""))
done_rules=set()
for rk_,k in P["K"].items():
    f,off=rk_.rsplit(':',1)
    if f not in TEXT: continue
    s,e=span(f,int(off))
    if (f,s) in done_rules: continue
    done_rules.add((f,s)); t=TEXT[f]; b=t.index('{',s)
    edits[f].append((s,b,','.join(fix(p,k) for p in split(t[s:b]))))
dead=0; kept={"prefix":0,"fallback":0}
for d in P["DEAD"]:
    f,off=d.rsplit(':',1)
    if f not in TEXT: continue
    off=int(off); t=TEXT[f]; e=decl_end(t,off); seg=t[off:e]
    name=re.match(r'\s*(-?-?[\w-]+)',seg).group(1)
    if (name.startswith('-') and not name.startswith('--')) or re.search(r'-(webkit|moz|ms|apple)-', seg): kept["prefix"]+=1; continue
    s,e2=span(f,off)
    if re.search(r'(^|[;{\s])'+re.escape(name)+r'\s*:', t[e:e2]): kept["fallback"]+=1; continue
    e3=e
    while e3<len(t) and t[e3] in ' \t': e3+=1
    edits[f].append((off,e3,"")); dead+=1
# one edit per place: the strip of a declaration that is deleted anyway drops out
SHIFT={}
for f in edits:
    ed=sorted(set(edits[f])); keep=[]
    for x in ed:
        if keep and x[0]<keep[-1][1]:
            if x[1]<=keep[-1][1] and x[2]=="" : continue   # inside a deletion
            if keep[-1][2]=="" and keep[-1][1]<=x[1] and x[0]>=keep[-1][0]: continue
            raise SystemExit(f"overlap in {f}: {keep[-1][:2]} {x[:2]}")
        keep.append(x)
    t=TEXT[f]; out=[]; last=0
    for s,e,r in keep: out.append(t[last:s]); out.append(r); last=e
    out.append(t[last:]); nt=''.join(out)
    SHIFT[f]=keep; TEXT[f]=nt
def newoff(f,off):
    d=0
    for s,e,r in SHIFT.get(f,[]):
        if e<=off: d+=len(r)-(e-s)
        elif s<=off<e: return None if r=="" else off+d
        else: break
    return off+d
# rules left with nothing inside go, and the declarations' new places shift with them
EMPTY={}
for f,t in TEXT.items():
    sp=prune.scan(t); o=[]; last=0; cut=[]
    for s,e in sp:
        inner=t[t.index('{',s)+1:e-1]
        if not re.sub(r'/\*.*?\*/','',inner,flags=re.S).strip():
            e2=e
            while e2<len(t) and t[e2] in ' \t': e2+=1
            if e2<len(t) and t[e2]=='\n' and (s==0 or t[s-1]=='\n'): e2+=1
            cut.append((s,e2))
    for s,e in cut: o.append(t[last:s]); last=e
    o.append(t[last:]); EMPTY[f]=cut; TEXT[f]=''.join(o)
def newoff2(f,off):
    n=newoff(f,off)
    if n is None: return None
    d=0
    for s,e in EMPTY.get(f,[]):
        if e<=n: d+=e-s
        elif s<=n<e: return None
    return n-d
for f,t in TEXT.items():
    for _ in range(3): t=re.sub(r'@media[^{;]*\{\s*\}\n?','',t)
    if t!=open(f).read(): open(f,'w').write(t)
    TEXT[f]=t
print("selectors changed",len(done_rules),"!important stripped",len(P["STRIP"]),"declarations deleted",dead,"kept",kept,"empty rules",sum(len(v) for v in EMPTY.values()))
