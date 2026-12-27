"""One list of shops read as the daily scan reads them, nothing added: what each sells, for a look before it joins the list."""
import json, sys, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor, wait
sys.path.insert(0, "scripts")
import scan, world, discover, tidy_roasters, towns
k, n = map(int, sys.argv[1].split("/"))
scan.PAGE_FETCHES_PER_ROASTER = 30
def root(u):
    p = urllib.parse.urlsplit(u); return f"{'https' if 'squarespace' not in p.netloc else p.scheme}://{p.netloc}"
gone = discover.removed()
SHOPS = [root(u.strip()) for u in open("list_shops.txt") if u.strip() and discover.host(u.strip()) not in gone][k::n]
KEEP = ("name", "origin", "process", "variety", "notes", "price", "bag_g", "blend", "roast_level", "maker", "url")
def one(shop):
    out = {"shop": shop}
    r = {"name": discover.host(shop).split(".")[0], "shop": shop, "_old": {}}
    try:
        t = tidy_roasters.read(r); out.update({x: t.get(x) for x in ("name", "city", "country")})
        r["name"], r["country"] = t.get("name") or r["name"], t.get("country") or world.country({}, shop)
        out["country"] = r["country"]
        if not out.get("city"):
            out["city"], cc = towns.one(r); out["country"] = out["country"] or cc
    except Exception as e: out["who"] = repr(e)[:120]
    try:
        kind, items, err = scan.scan_roaster(r)
    except Exception as e:
        out["error"] = repr(e)[:200]; return out
    out["kind"], out["err"], out["items"] = kind, str(err or "")[:200], len(items or [])
    pairs = []
    for it in items or []:
        try: rec = scan.classify(it, r)
        except Exception as e: rec = None; out["slip"] = repr(e)[:120]
        if rec: pairs.append((it, rec))
    recs = [x for _, x in pairs]
    try: scan.add_page_details(recs, r, {})
    except Exception as e: out["pages"] = repr(e)[:120]
    h = discover.host(shop); no = next((scan._no_ai[x] for x in (h, "www." + h, urllib.parse.urlsplit(shop).netloc) if x in scan._no_ai), "")
    c = {"name": r["name"], "shop": shop}
    out["n"], out["origins"] = len(recs), sum(1 for x in recs if x.get("origin"))
    s = lambda f: round(sum(1 for x in recs if f(x)) / max(1, len(recs)), 2)
    out["share"] = {x: s(lambda y: y.get(x)) for x in ("process", "variety", "notes", "blend", "roast_level")}
    try:
        out["gate"], out["special"], out["listed"] = (scan.new_roaster_gate(recs, r["name"]), scan.specialty_gate(recs, r["name"]), scan.listed_gate(recs, r["name"])) if recs else ("no coffees",) * 3
        out["resell"] = world.reseller(c, pairs) if recs else None
    except Exception as e: out["gate_err"] = repr(e)[:160]
    if no: out["no_ai"] = 1; [out.pop(x, None) for x in ("gate", "resell", "special", "listed")]; out["pass"] = not (scan.new_roaster_gate(recs, r["name"]) if recs else 1) and not world.reseller(c, pairs)
    else: out["coffees"] = [{x: y.get(x) for x in KEEP if y.get(x)} for y in recs][:60]; out["dropped"] = [str((i or {}).get("title"))[:60] for i in (items or [])][:25] if not recs else []
    return out
res, t0 = [], time.time()
pool = ThreadPoolExecutor(12); fs = {pool.submit(one, s): s for s in SHOPS}
done, late = wait(fs, timeout=80 * 60)
for f in done:
    try: res.append(f.result())
    except Exception as e: res.append({"shop": fs[f], "error": repr(e)[:200]})
res += [{"shop": fs[f], "error": "too slow"} for f in late]
json.dump(res, open("list_read.json", "w"), ensure_ascii=False)
print(len(res), "read,", sum(1 for r in res if r.get("n")), "with coffees", int(time.time() - t0), "s", flush=True)
import os; os._exit(0)
