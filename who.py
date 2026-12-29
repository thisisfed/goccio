import sys,json; sys.path.insert(0,"scripts"); sys.argv=["x"]; import scan
for s in ("https://georgehowellcoffee.com","https://www.fandangocoffee.com","https://fandangocoffee.com","https://elmcoffeeroasters.com","https://lovelesscoffees.coffee","https://sacred-grounds.coffee"):
    for u in ("/products.json?limit=250&page=1","/products.json?limit=250&page=1&country=US","/collections/all/products.json?limit=250","/collections.json?limit=250"):
        try:
            d=scan.get_json(s+u); p=d.get("products"); c=d.get("collections")
            print("WHO",s,u,len(p) if p is not None else "", [x.get("title","")[:25] for x in (p or [])][:9],[(x["handle"],x.get("products_count")) for x in (c or [])][:30],flush=True)
        except Exception as e: print("WHO",s,u,repr(e)[:120],flush=True)
