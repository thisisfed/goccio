# bottom-up: no pumps, no !important (except where a :hover-type or foreign rule is), then give back the least strength that keeps every winner;
# then the declarations that never win anywhere go. Writes plan.json
import json, sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from load import load, winner, rank_orig, INF
C, LK = load(sys.argv[1])
print("cands",len(C),"keyed lists",len(LK))
L=[l.split("\t") for l in set(LK.values()) if "\t" in l]
print("distinct competitions",len(L))
LOCK={c["r"] for c in C.values() if c["dyn"]}
OK0={}; KS={}
for c in C.values(): OK0[c["r"]]=max(OK0.get(c["r"],0), c["spec"][0]-c["base"][0]); KS.setdefault(c["r"],set()).add(c["spec"][0]-c["base"][0])
LOCK|={r for r,v in KS.items() if len(v)>1}
# (12/12/2026) the comparison's leftovers: every rule in a competition whose winner changed in the check run stays exactly as it was
FP=os.path.join(os.path.dirname(os.path.abspath(__file__)),"force.json")
if os.path.exists(FP):
    FO=json.load(open(FP)); n0=len(LOCK)
    LOCK|=set(FO["rules"])
    want=set(k.split("#",1)[-1] for k in FO["keys"])
    for k,v in LK.items():
        if k.split("#",1)[1] in want:
            for cid in v.split("\t"):
                if cid in C: LOCK.add(C[cid]["r"])
    for r in FO["rules"]: OK0.setdefault(r,0)
    print("rules kept as they are (comparison):",len(LOCK)-n0)
K={r:OK0[r] for r in LOCK}; IMP={c["d"] for c in C.values() if c["r"] in LOCK and c["imp"]}
def rk(cid,k=None):
    if cid=="UA": return (-1,(0,0,0),0)
    if cid=="INLINE": return (0,INF,10**12)
    if cid=="INLINE!": return (2,INF,10**12)
    c=C[cid]; r=c["r"]
    if r in LOCK: return (1 if c["imp"] else 0, c["spec"], c["ord"])
    kk=K.get(r,0) if k is None else k; ii=c["d"] in IMP
    if kk>=OK0.get(r,0): return (1 if ii else 0, c["spec"], c["ord"])
    return (1 if ii else 0,(c["base"][0]+kk,c["base"][1],c["base"][2]),c["ord"])
def d_of(x): return C[x]["d"] if x in C else x
BASE=[winner(C,l) for l in L]
FROZEN=set()
def fix_round():
    for rnd in range(80):
        br=[i for i,l in enumerate(L) if d_of(max(l,key=rk))!=BASE[i]]
        if not br: return 0
        for i in br:
            l=L[i]; wc=max((x for x in l if d_of(x)==BASE[i]), key=rk)
            if wc not in C or C[wc]["r"] in LOCK or C[wc]["r"] in FROZEN: continue
            c=C[wc]; top=max((x for x in l if d_of(x)!=BASE[i]), key=rk); t=rk(top)
            if (t[0]>=1 or top=="INLINE") and c["d"] not in IMP and c["imp"]: IMP.add(c["d"]); t=rk(top)
            k=K.get(c["r"],0)
            while rk(wc,k=k)<=t and k<OK0.get(c["r"],0): k+=1
            K[c["r"]]=k
    return 1
for outer in range(40):
    fix_round()
    br=[i for i,l in enumerate(L) if d_of(max(l,key=rk))!=BASE[i]]
    print("outer",outer,"broken",len(br),flush=True)
    if not br: break
    for i in br:
        for x in L[i]:
            if x in C:
                c=C[x]; FROZEN.add(c["r"]); K[c["r"]]=OK0[c["r"]]
                if c["imp"]: IMP.add(c["d"])
assert all(d_of(max(l,key=rk))==BASE[i] for i,l in enumerate(L)), "winners changed"
# every keyed list (per element) must keep its winner too
bad=sum(1 for v in LK.values() if winner(C,v.split("\t"))!=d_of(max(v.split("\t"),key=rk)))
print("per-element winners changed:",bad)
assert bad==0
# declarations that never win anywhere they compete
won=set(); seen=set()
for v in set(LK.values()):
    l=v.split("\t"); won.add(d_of(max(l,key=rk)))
    for x in l:
        if x in C: seen.add(C[x]["d"])
DEAD=sorted(d for d in seen-won if not any(C[x]["r"] in LOCK for x in C if False))
lockd={c["d"] for c in C.values() if c["r"] in LOCK}
DEAD=[d for d in DEAD if d not in lockd]
before_k=sum(OK0[r] for r in OK0); after_k=sum(min(K.get(r,0),OK0[r]) for r in OK0)
imp_before=len({c["d"] for c in C.values() if c["imp"]})
print("pump total",before_k,"->",after_k,"; !important",imp_before,"->",len(IMP),"; never-winning declarations",len(DEAD))
json.dump({"K":{r:K.get(r,0) for r in OK0 if K.get(r,0)<OK0[r]},"OK0":OK0,"IMP":sorted(IMP),"STRIP":sorted({c["d"] for c in C.values() if c["imp"] and c["d"] not in IMP}),"DEAD":DEAD},open('plan.json','w'))
