import sys,json; sys.path.insert(0,"scripts"); sys.argv=["x"]; import scan
R={r["name"]:r for r in scan.load_roasters()}
for n in ("Fandango Coffee Roasters","Elm Coffee Roasters","George Howell"):
    r=dict(R[n],_old={}); k,items,err=scan.scan_roaster(r); print("WHO",n,k,len(items),err,r.get("coffee_only"),{a:b for a,b in r.items() if not a.startswith("_")})
    for it in items[:60]:
        last=[]
        def tr(f,e,a):
            if f.f_code.co_name=="classify" and e=="return": last.append((f.f_lineno,a is None))
            return tr
        if len(items)<20 or it["title"].startswith(("Daterra","Alchemy","Kanzu","Dota")):
            sys.settrace(tr); x=scan.classify(it,r); sys.settrace(None)
            print("WHO  ",it["title"][:40],"|",it.get("type"),it.get("tags")[:6],it.get("available"),it.get("price"),"->",x and x.get("name"),last[-1:], json.dumps(scan.DROPS.get(n))[:0])
    print("WHO DROPS",json.dumps(scan.DROPS.get(n),ensure_ascii=False)[:600])
