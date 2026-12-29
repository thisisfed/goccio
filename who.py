import sys,json,re,random; sys.path.insert(0,"scripts"); sys.argv=["x"]; import scan,towns as T
from concurrent.futures import ThreadPoolExecutor
R=scan.load_roasters(); random.seed(4)
have=[r for r in R if r.get("city") and r.get("country") not in T.ONE_CITY and r.get("country") in T._TOWNS]
S=random.sample(have,420)
def get(u):
    try: return scan.get_text(u,tries=1,limit=600000) or ""
    except Exception: return ""
def one(r):
    s=r["shop"].rstrip("/"); h=get(s); c=T.address_town(h,r["country"]); w=s
    if not c:
        for u in T.its_pages(h,s) or [s+"/pages/contact"]:
            c=T.address_town(get(u),r["country"]); w=u
            if c: break
    return r,c,w
ok=bad=no=0
for r,c,w in ThreadPoolExecutor(40).map(one,S):
    if not c: no+=1
    elif c.lower()==(T.a_town(r["city"]) or r["city"]).lower(): ok+=1
    else: bad+=1; print("DIFF",r["name"],r["country"],"| has",r["city"],"| read",c,"|",w,flush=True)
print("VALID ok",ok,"diff",bad,"none",no,flush=True)
