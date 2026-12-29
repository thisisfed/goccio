import sys,json,re,html; sys.path.insert(0,"scripts"); sys.argv=["x"]; import scan
from concurrent.futures import ThreadPoolExecutor
S=[s.strip() for s in open("list_shops.txt") if s.strip()]
CO=lambda i: not scan.EXCLUDE.search(i["title"]) and not re.search(r"(?i)equip|merch|gift|subscri|tea|brew|accessor|syrup",i.get("type") or "")
def one(s):
    keep=scan.no_wholesale; scan_no=[]
    try:
        items=scan._fetch_shopify(s,s+"/products.json")
    except Exception as e: return s,{"err":repr(e)[:80]}
    tag=lambda i: scan.WHOLESALE_TAG.match(i.get("type") or "") or any(scan.WHOLESALE_TAG.match(str(t).strip()) for t in i.get("tags") or [])
    W=[i for i in items if tag(i) and CO(i)]; U=[i for i in items if not tag(i) and CO(i)]
    pg=[]
    for i in [x for x in W if x["available"]][:3]:
        try:
            t=scan.get_text(i["url"],tries=1,limit=900000); ld=re.search(r'"@type"\s*:\s*"Product"',t); cart=bool(re.search(r'(?i)add[ _-]?to[ _-]?(?:cart|bag|basket)|/cart/add',t)); no=bool(re.search(r'(?i)noindex',t[:60000])); vis=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",re.sub(r"(?is)<(script|style|header|nav|footer)\b.*?</\1>"," ",t)))); m=re.search(r"(?i).{0,40}(?:wholesale (?:only|account|customers?)|log ?in to (?:see|view)|trade (?:only|account)).{0,40}",vis)
            pg.append([cart,no,m.group(0) if m else ""])
        except Exception as e: pg.append(repr(e)[:50])
    f=lambda i:[i["title"][:60],i.get("type"),[str(t)[:18] for t in i["tags"]][:9],i.get("price"),i.get("available"),i["variants"][:50]]
    return s,{"w":len(W),"wa":sum(bool(i["available"]) for i in W),"u":len(U),"ua":sum(bool(i["available"]) for i in U),"pg":pg,"W":[f(i) for i in W],"U":[f(i) for i in U]}
for s,o in ThreadPoolExecutor(24).map(one,S): print("ROW "+json.dumps([s,o],ensure_ascii=False),flush=True)
