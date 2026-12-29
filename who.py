import json,re,urllib.request,time
UA={'User-Agent':'Mozilla/5.0 (compatible; GoccioBot; +https://www.goccio.co.uk)'}
def g(u):
    r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=25); return r.read()
P=re.compile(r"(?i)<meta[^>]+robots[^>]+noindex|<meta[^>]+noindex[^>]+robots|page is for approved|trade account required|wholesale (?:only|product for)|log ?in to (?:see|view) (?:the )?price")
for s in ["https://georgehowellcoffee.com","https://lovelesscoffees.coffee","https://elmcoffeeroasters.com"]:
    n=0
    for p in json.loads(g(s+'/products.json?limit=250'))['products']:
        if any(re.match(r'(?i)^(wholesale|b2b|trade)$',t) for t in p['tags']) and any(v['available'] for v in p['variants']):
            n+=1
            if n>4: break
            time.sleep(2)
            try:
                b=g(s+'/products/'+p['handle']); h=b.decode('utf8','replace'); print('ZZ',s,p['title'][:40],p['product_type'],len(b),[h[max(0,m.start()-120):m.end()+80].replace('\n',' ') for m in P.finditer(h)][:3])
            except Exception as e: print('ZZ',s,p['title'],e)
