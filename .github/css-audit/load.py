import json, gzip, glob
def load(d):
    C={}; L={}
    for f in sorted(glob.glob(f"{d}/**/*.json.gz", recursive=True)):
        try: s=json.load(gzip.open(f,"rt"))
        except Exception as e: print("unreadable",f,e); continue
        C.update(s["cands"]); L.update(s["lists"])
    for c in C.values(): c["spec"]=tuple(c["spec"]); c["base"]=tuple(c["base"])
    return C, L
INF=(10**6,0,0)
def rank_orig(C,cid):
    if cid=="UA": return (-1,(0,0,0),0)
    if cid=="INLINE": return (0,INF,10**12)
    if cid=="INLINE!": return (2,INF,10**12)
    c=C[cid]; return (1 if c["imp"] else 0, c["spec"], c["ord"])
def winner(C,lst,rank=None):
    rank=rank or (lambda x: rank_orig(C,x))
    w=max(lst,key=rank); return C[w]["d"] if w in C else w
