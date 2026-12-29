import sys,json,re,html,time,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'scripts')
import scan,towns
S=json.load(open('nocity.json'))
host=lambda u:urllib.parse.urlsplit(u if '//' in u else 'https://'+u).netloc.lower().removeprefix('www.')
def over(q):
    for ep in ("https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"):
        for k in range(2):
            try:
                r=urllib.request.Request(ep,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'GoccioBot (+https://www.goccio.co.uk)'})
                return json.loads(urllib.request.urlopen(r,timeout=600).read())['elements']
            except Exception as e: print('ZO',ep,str(e)[:100],flush=True); time.sleep(20)
    return []
want={host(s[1]):s[0] for s in S}
for q in ('nwr["craft"="coffee_roaster"]','nwr["shop"="coffee"]','nwr["amenity"="cafe"]["website"]["cuisine"~"coffee"]','nwr["amenity"="cafe"]["contact:website"]'):
    E=over(f'[out:json][timeout:550];{q};out tags center;'); n=0
    for e in E:
        t=e.get('tags',{}); w=t.get('website') or t.get('contact:website') or t.get('url') or ''
        if w and host(w) in want:
            n+=1; c=e.get('center') or e; print('ZM\t'+'\t'.join([want[host(w)],t.get('name',''),t.get('addr:city') or t.get('addr:suburb') or '',t.get('addr:country',''),f"{c.get('lat')},{c.get('lon')}"]),flush=True)
    print('ZO',q,len(E),n,flush=True)
KEY=re.compile(r"(?i)(?:roast(?:ed|ery|ing)[^.\n]{0,30}\b(?:in|at)\b|based (?:in|out of)|located (?:in|at)|\baddress\b|visit us|our (?:shop|caf[eé]|roastery) (?:in|is)|direcci[oó]n|endere[cç]o|adresse?|indirizzo|adres\b|adresa|c[ií]m:|διεύθυνση|주소|소재지|所在地|住所|地址|العنوان|כתובת|địa chỉ|адреса|ubicad[oa]s? en|tostado en|situ[eé]e? [aà]|torr[eé]fi[eé][^.\n]{0,30}\b[aà]\b|registered office|laws of|jurisdiction|courts? of|tribunal)")
MORE=("/policies/contact-information","/policies/terms-of-service","/policies/privacy-policy","/pages/about","/pages/about-us","/pages/our-story","/about","/contact")
def one(s):
    n,shop,cc,_=s; shop=shop.rstrip('/'); out=[]; seen=set()
    def get(u):
        try: return towns.its_own(scan.get_text(u,tries=1,limit=700_000) or '')
        except Exception: return ''
    home=get(shop); pages=towns.its_pages(home,shop); urls=[None]+pages+[shop+m for m in MORE if shop+m not in pages]
    for u in urls[:10]:
        h=home if u is None else get(u)
        if u: time.sleep(1.5)
        if not h: continue
        for m in re.finditer(r'"(?:addressLocality|addressRegion|streetAddress)"\s*:\s*"([^"]{2,60})"',h): out.append('LD '+m.group(1))
        t=re.sub(r"(?is)<(script|style|noscript)\b.*?</\1>"," ",h); t=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",t)))
        for m in list(KEY.finditer(t))[:6]:
            x=t[max(0,m.start()-25):m.end()+75]
            if x[:60] not in seen: seen.add(x[:60]); out.append(x)
        if u is None: out.append('FOOT '+t[-170:])
        for m in list(re.finditer(r"\+\d[\d ()-]{7,16}",t))[:1]:
            if m.group(0) not in seen: seen.add(m.group(0)); out.append('TEL '+m.group(0))
        if len(out)>16: break
    return s,out
with ThreadPoolExecutor(24) as ex:
    for s,o in ex.map(one,S): print('ZC\t'+'\t'.join([s[0],s[1],s[2] or '','¦'.join(dict.fromkeys(o))[:1500]]),flush=True)
