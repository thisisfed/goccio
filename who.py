import sys,time; sys.path.insert(0,"scripts"); import scan
from concurrent.futures import ThreadPoolExecutor
scan.PAGE_FETCHES_PER_ROASTER=20
S={"Caution Hot":"https://cautionhotcoffee.com","Ruda Cafe":"https://tienda.rudacafe.com","Melody":"https://melodyroastery.sk","Box Café":"https://boxcafe.com.br","Leve Cafeína":"https://levecafeina.com.br","Mathias Rex":"https://rexkave.hu","Lexa coffee":"https://lexacoffee.cz","Tucan Café":"https://shop.tucancafe.cz","Boden Park":"https://bodenparkcoffeeco.com","Snake Bite":"https://snakebitecoffee.co","Ituka":"https://itukacoffee.official.ec","Halu":"https://halucoffee.buyshop.jp","Long & Short":"https://longshortlondon.com","Absolute Coffee":"https://absolute.coffee","Kaef":"https://kaef.shop","S.O.E Coffee":"https://soecoffee.com","Fernie":"https://fernieroasting.ca","Swell Coffee":"https://swellcoffee.com.au","Barrio":"https://barriocollective.com","Pine Flat":"https://pineflatroastery.com"}
def one(kv):
    n,s=kv; r={"name":n,"shop":s,"_old":{}}
    try: k,items,err=scan.scan_roaster(r)
    except Exception as e: return n,"CRASH "+repr(e)[:200]
    rec=[]
    for it in items or []:
        try: x=scan.classify(it,r)
        except Exception as e: x=None
        rec.append((str(it.get("title"))[:45],it.get("available"),it.get("price"),bool(x)))
    return n,f"{k} items {len(items or [])} coffees {sum(a[3] for a in rec)} err {str(err)[:420]} | {rec[:7]}"
for n,o in ThreadPoolExecutor(10).map(one,S.items()): print("WHO",n,"|",o,flush=True)
print([x for x in scan.REJECTED if any(x.startswith(n) for n in S)][:40])
