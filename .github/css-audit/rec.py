"""(12/12/2026) CSS audit recorder: at every step it is called, which declarations compete for each property of each element, per element.
One store per process; each page gets its own DevTools session. Written to $OUT as gzip json."""
import json, re, hashlib, os, glob, gzip, time, atexit
HERE = os.path.dirname(os.path.abspath(__file__))
SHORT = json.load(open(os.path.join(HERE, "short.json")))
PUMP = re.compile(r'^:is\(\s*([^,()]*?)\s*,\s*(?:#n0)+\s*\)$')
DYN = re.compile(r':(hover|focus|focus-visible|focus-within|active|target|visited|checked)\b')
FILES = [(f, open(f).read()) for f in sorted(glob.glob('css/*.css'))]
OUT = os.environ.get("OUT", "/tmp/audit-out"); TAG = os.environ.get("TAG", "x")
STORE = {"cands": {}, "lists": {}, "snaps": 0, "nodes": 0, "used": []}
COVER = bool(os.environ.get("COVER"))   # (13/12/2026) only which rules ever match (Chrome's rule usage): cheap, for deleting the unused ones
USED = set()
SEEN = set()
def xspec(x):
    if x in ('*', ''): return (0, 0, 0)
    a = len(re.findall(r'#[\w-]+', x)); b = len(re.findall(r'\.[\w-]+|\[[^\]]*\]|:(?!:)[\w-]+', x)); c = 1 if re.match(r'^[a-zA-Z]', x) else 0
    return (a, b, c)
def dump():
    os.makedirs(OUT, exist_ok=True); STORE["used"] = sorted(USED)
    tmp = f"{OUT}/{TAG}-{os.getpid()}.json.gz.tmp"
    with gzip.open(tmp, "wt") as f: json.dump(STORE, f)
    os.replace(tmp, tmp[:-4])
atexit.register(dump)
_last_dump = [time.time()]
SKIP_ATTR = {"style", "id", "class", "href", "src", "srcset", "title", "aria-label", "alt", "value", "placeholder", "content", "datetime", "width", "height", "d", "viewBox", "points", "transform"}
class Rec:
    def __init__(s, pg, suffix=""):
        s.pg = pg; s.cdp = pg.context.new_cdp_session(pg); s.cdp.send("DOM.enable"); s.cdp.send("CSS.enable"); s.last = 0; s.suffix = suffix; s.sheets = {}
        if COVER: s.cdp.send("CSS.startRuleUsageTracking")
    def cover(s):
        try: cov = s.cdp.send("CSS.takeCoverageDelta")["coverage"]
        except Exception:
            try: s.cdp.send("CSS.enable"); s.cdp.send("CSS.startRuleUsageTracking")
            except Exception: pass
            return
        for r in cov:
            if not r.get("used"): continue
            sid = r["styleSheetId"]
            if sid not in s.sheets:
                try: s.sheets[sid] = s.cdp.send("CSS.getStyleSheetText", {"styleSheetId": sid})["text"]
                except Exception: s.sheets[sid] = ""
            t = s.sheets[sid][int(r["startOffset"]):int(r["endOffset"])]
            if t: USED.add(hashlib.md5(" ".join(t.split()).encode()).hexdigest())
        STORE["snaps"] += 1
        if time.time() - _last_dump[0] > 30: dump(); _last_dump[0] = time.time()
    def maybe(s, gap=0.6):
        if time.time() - s.last >= gap: s.snap()
    def regions(s, sid):
        if sid in s.reg: return s.reg[sid]
        try: t = s.cdp.send("CSS.getStyleSheetText", {"styleSheetId": sid})["text"]
        except Exception: s.reg[sid] = None; return None
        lo = [0]
        for i, ch in enumerate(t):
            if ch == "\n": lo.append(i + 1)
        regs = []
        for fi, (f, ft) in enumerate(FILES):
            i = t.find(ft)
            if i >= 0: regs.append((i, i + len(ft), f, fi))
        s.reg[sid] = (lo, regs); return s.reg[sid]
    def loc(s, sid, l, c):
        R = s.regions(sid)
        if not R: return None
        lo, regs = R; off = lo[l] + c
        for a, b, f, fi in regs:
            if a <= off < b: return f, off - a, fi
        return None
    def nodes(s):
        root = s.cdp.send("DOM.getDocument", {"depth": -1})["root"]; out = []
        def own(n):
            a = n.get("attributes", []); at = dict(zip(a[::2], a[1::2]))
            st = at.get("style", "")
            props = ",".join(sorted(set(re.findall(r'(?:^|;)\s*([-\w]+)\s*:', st))))
            return n["nodeName"] + "#" + at.get("id", "") + "." + " ".join(sorted(at.get("class", "").split())) + "|" + "|".join(f"{k}={v[:40]}" for k, v in sorted(at.items()) if k not in SKIP_ATTR) + "|s:" + props
        def walk(n, chain):
            kids = [k for k in (n.get("children") or []) if k.get("nodeType") == 1]
            if n.get("nodeType") == 1:
                nm = n["nodeName"]
                if nm in ("SCRIPT", "STYLE", "HEAD", "META", "LINK", "TITLE", "TEMPLATE", "NOSCRIPT"): return
                ch = chain + "/" + own(n); out.append((n["nodeId"], ch, [own(k) for k in kids]))
            else: ch = chain
            for i, k in enumerate(kids):
                walk(k, ch + ("^" if i == 0 else "") + ("$" if i == len(kids) - 1 else "") + ("<" + own(kids[i - 1]) if i else "") )
            for k in (n.get("children") or []):
                if k.get("nodeType") != 1: walk(k, ch)
        walk(root, ""); return out
    def snap(s, extra_key=""):
        if COVER: s.last = time.time(); s.cover(); return
        s.last = time.time(); s.reg = {}
        try: ns = s.nodes()
        except Exception: return
        STORE["snaps"] += 1
        for nid, ch, kids in ns:
            sig = hashlib.md5((ch + "{" + "|".join(kids) + "}" + s.suffix + extra_key).encode()).hexdigest()[:20]
            if sig in SEEN: continue
            try: m = s.cdp.send("CSS.getMatchedStylesForNode", {"nodeId": nid})
            except Exception: continue
            SEEN.add(sig); STORE["nodes"] += 1
            s.resolve(sig, m.get("inlineStyle"), m.get("matchedCSSRules", []))
            for pe in m.get("pseudoElements", []) or []: s.resolve(sig, None, pe.get("matches", []), pe.get("pseudoType"))
        s.last = time.time()
        if time.time() - _last_dump[0] > 30: dump(); _last_dump[0] = time.time()
    def resolve(s, sig, inline, matches, pseudo=None):
        if COVER: return
        per = {}; C = STORE["cands"]
        for rm in matches:
            r = rm["rule"]
            if r.get("origin") == "user-agent":
                for p in r["style"].get("cssProperties", []):
                    for L in ([l["name"] for l in p.get("longhandProperties", [])] or SHORT.get(p["name"]) or [p["name"]]): per.setdefault(L, []).append("UA")
                continue
            sid = r.get("styleSheetId"); sels = r["selectorList"]["selectors"]; best = None
            for i in rm.get("matchingSelectors", []):
                sp = sels[i].get("specificity")
                if not sp: continue
                tot = (sp["a"], sp["b"], sp["c"]); base = [0, 0, 0]; pumped = False
                for comp in sp.get("components", []):
                    mm = PUMP.match(comp["text"])
                    if mm: pumped = True; x = xspec(mm.group(1)); base = [base[0] + x[0], base[1] + x[1], base[2] + x[2]]
                    else: base = [base[0] + comp["a"], base[1] + comp["b"], base[2] + comp["c"]]
                cand = (tot, tuple(base) if pumped else tot)
                if best is None or cand[0] > best[0]: best = cand
            if best is None: continue
            dyn = bool(DYN.search(r["selectorList"]["text"]))
            rr = r["style"].get("range"); rl = s.loc(sid, rr["startLine"], rr["startColumn"]) if rr else None
            foreign = rl is None
            rulekey = (f"{rl[0]}:{rl[1]}" if rl else "F:" + r["selectorList"]["text"][:200])
            for p in r["style"].get("cssProperties", []):
                rg = p.get("range")
                if not rg or p.get("disabled") or p.get("parsedOk") is False: continue
                if foreign: dk = rulekey + "|" + p["name"]; ordv = 10**9
                else:
                    dl = s.loc(sid, rg["startLine"], rg["startColumn"])
                    if not dl: continue
                    dk = f"{dl[0]}:{dl[1]}"; ordv = dl[2] * 10**7 + dl[1]
                cid = f"{dk}|{best[0]}"
                if cid not in C:
                    C[cid] = {"d": dk, "r": rulekey, "imp": bool(p.get("important")), "spec": best[0], "base": best[1], "ord": ordv, "dyn": dyn or foreign,
                              "media": bool(r.get("media")) or bool(r.get("supports")), "v": p.get("value", "")[:80]}
                for L in ([l["name"] for l in p.get("longhandProperties", [])] or SHORT.get(p["name"]) or [p["name"]]): per.setdefault(L, []).append(cid)
        if inline:
            for p in inline.get("cssProperties", []):
                if p.get("disabled") or not p.get("range"): continue
                for L in ([l["name"] for l in p.get("longhandProperties", [])] or SHORT.get(p["name"]) or [p["name"]]): per.setdefault(L, []).append("INLINE!" if p.get("important") else "INLINE")
        for L, lst in per.items():
            STORE["lists"][f"{sig}|{pseudo or ''}|{L}"] = "\t".join(lst)
