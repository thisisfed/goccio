import sys,re,html; sys.path.insert(0,"scripts"); import scan,json
from concurrent.futures import ThreadPoolExecutor
scan.PAGE_FETCHES_PER_ROASTER=6
W="""Brave Roasters|Obscure Coffee|Ovni Coffee Roasters|Curate Coffee Roasters|Needmore Coffee Roasters|Inuit Coffee Roaster|Cypher Urban Roastery|Magellan Coffee|Coffee Department|Ilmiio Roastery Lab|Koeslan|Yanaka Coffee|W Coffee Works|Torréfaction Lagarde|Zingerman's Coffee Company|Géogène|Tower Roasting Co|Okoffee Roaster|Wavy Coffee Roasters|Vela Ethan|Moxxa Caffe|Box Café|Molu Coffee Roasters|Tall Order|DropTheBean|Untitled Coffee|Artifacts Coffee Roastery|Random's Coffee|Portola Coffee|Casino Mocca|Faith Brew Coffee|Spot On Coffees|Leve Cafeína|Publik Coffee Roasters|Time|Cafépoiesis|Fukusuke Coffee""".split("|")
R={r["name"]:r for r in scan.load_roasters()}
RX=re.compile(r"(?i)(?:[$€£¥₩฿₺₱]|\b(?:RM|Rp|R\$|MX\$|NT\$|TL|Ft|HUF|kr|DKK|zł|USD|EUR|MYR|IDR|KRW|TWD|JPY|ZAR|R)\b|円|원|元)\s?\d[\d.,]*|\d[\d.,]*\s?(?:€|₺|円|원|元|TL|Ft|kr|zł|DKK)|\"(?:price|amount|lowPrice|sale_price|priceAmount)\"\s*:\s*\"?[\d.]+|product:price:amount\"[^>]{0,40}")
def one(n):
    r=dict(R.get(n) or {}); 
    if not r: return n,"not on list"
    r["_old"]={}
    try:
        k,items,err=scan.scan_roaster(r); rec=[x for x in (scan.classify(i,r) for i in items or []) if x]
        scan.add_page_details(rec,r,{}); scan.add_page_prices(rec,r,{})
    except Exception as e: return n,"CRASH "+repr(e)[:200]
    un=[x for x in rec if not x.get("price")]
    o=f"{k} read {len(rec)} no price {len(un)} ccy {r.get('_ccy')} "
    for x in un[:1]:
        try: t=scan.get_text(x["url"],tries=1,limit=2_500_000) or ""
        except Exception as e: o+=f"| {x['url']} {repr(e)[:80]}"; continue
        v=re.sub(r"(?is)<(script|style)\b.*?</\1>"," ",t); vis=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",v)))
        o+=f"| {x['url']} {len(t)}B name={x['name'][:30]!r} VISIBLE "+str([vis[max(0,m.start()-35):m.end()+12] for m in RX.finditer(vis)][:5])+" CODE "+str(list(dict.fromkeys(re.sub(r'\s+',' ',t[max(0,m.start()-45):m.end()+25]) for m in RX.finditer(t)))[:6])
    return n,o
for n,o in ThreadPoolExecutor(12).map(one,W): print("WHO",n,"|",o[:1900],flush=True)
print("DIAG",json.dumps(scan.PRICE_DIAG,ensure_ascii=False)[:6000])
