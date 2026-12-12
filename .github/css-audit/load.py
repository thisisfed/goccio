import json, gzip, glob
def load(d):
    """(12/12/2026) lists keyed by the recording's stream (its TAG, the same in every run) and the element: two streams can meet the same
    element at different screen widths, so one must not overwrite the other"""
    import os, re
    C={}; L={}
    for f in sorted(glob.glob(f"{d}/**/*.json.gz", recursive=True)):
        try: s=json.load(gzip.open(f,"rt"))
        except Exception as e: print("unreadable",f,e); continue
        tag=re.sub(r'-\d+\.json\.gz$','',os.path.basename(f))
        m=re.fullmatch(r'f(\d+)',tag)
        if m and int(m.group(1))>=12: tag=f"f{int(m.group(1))-12}"   # the first page walks ran on machines 12-19, the later ones on 0-7
        C.update(s["cands"])
        for k,v in s["lists"].items(): L[tag+"#"+k]=v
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
