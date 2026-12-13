"""(12/12/2026) CSS audit: the states the chat tests don't open, for one screen set-up (python3 flows.py <config>): home and its boxes,
search hints, recipe in a card, chat, alerts, list card, roaster page, in-app pages, the brew card in the chat sheet ready and running,
:hover/:focus forced on what such rules can reach, and screenshots of each state (seeded random, no animation) for the pixel check."""
import sys, os, time, re, glob, json
sys.path.insert(0, "scripts"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rec
from playwright.sync_api import sync_playwright
B = "http://127.0.0.1:8765"
CONF = [(390, "light", None), (390, "dark", "it"), (700, "dark", None), (820, "light", "it"), (950, "dark", None), (1100, "light", "it"), (1440, "dark", None), (360, "light", None),
        (390, "light", None), (390, "dark", "it")]
# (13/12/2026) 8 and 9: a phone (iPhone, touch, no hover), so what only phones see (the home-screen nudge, coarse-pointer rules) is in the record too
MOBILE = int(sys.argv[1]) >= 8
w, cs, lang = CONF[int(sys.argv[1])]; TAGC = f"{w}{cs}{lang or ''}" + ("m" if MOBILE else "")
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
SHOTS = os.path.join(rec.OUT, "shots"); os.makedirs(SHOTS, exist_ok=True)
SEED = "(()=>{let s=42;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};})();"
FREEZE = "(()=>{const st=document.createElement('style');st.id='__frz';st.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}.fd-snow,.xmas-snow,canvas{visibility:hidden!important}';document.head.appendChild(st)})()"
def shot(pg, name):
    try:
        pg.evaluate(FREEZE); pg.wait_for_timeout(250); pg.screenshot(path=f"{SHOTS}/{TAGC}_{name}.png", full_page=True)
    except Exception: pass
    finally:
        try: pg.evaluate("document.getElementById('__frz')&&document.getElementById('__frz').remove()")
        except Exception: pass
# hover/focus pass: every element a :hover/:focus-type rule could reach (the pseudo-classes taken out of its selector), forced on it and its ancestors
DYNP = r':(hover|focus|focus-visible|focus-within|active)\b'
def split(sel):
    parts = []; d = 0; cur = ''
    for ch in sel:
        if ch == '(': d += 1
        if ch == ')': d -= 1
        if ch == ',' and d == 0: parts.append(cur.strip()); cur = ''
        else: cur += ch
    parts.append(cur.strip()); return parts
HSEL = set()
for f, t in rec.FILES:
    for m in re.finditer(r'([^{}]+)\{', re.sub(r'/\*.*?\*/', '', t, flags=re.S)):
        sel = m.group(1).strip()
        if sel.startswith('@') or not re.search(DYNP, sel): continue
        for part in split(sel):
            if not re.search(DYNP, part): continue
            q = re.sub(r':not\([^()]*\)', '', part); q = re.sub(DYNP, '', q); q = re.sub(r'::[\w-]+(\([^()]*\))?', '', q).strip()
            if q and not q.endswith(('>', '+', '~')): HSEL.add(q)
def forced(r):
    r.reg = {}
    try: ns = r.nodes()
    except Exception: return
    import hashlib
    sig = {nid: hashlib.md5((ch + "{" + "|".join(k) + "}").encode()).hexdigest()[:20] for nid, ch, k in ns}
    root = r.cdp.send("DOM.getDocument", {"depth": 0})["root"]["nodeId"]
    # querySelectorAll needs the full tree loaded under the session: getDocument(depth -1) above did that, so ids still hold
    root = r.cdp.send("DOM.getDocument", {"depth": -1})["root"]["nodeId"]
    ns = r.nodes(); parent = {}
    tree = r.cdp.send("DOM.getDocument", {"depth": -1})["root"]
    def walk(n):
        for k in n.get("children") or []: parent[k["nodeId"]] = n["nodeId"]; walk(k)
    walk(tree)
    import hashlib as h
    sig = {}
    for nid, ch, k in r.nodes(): sig[nid] = h.md5((ch + "{" + "|".join(k) + "}").encode()).hexdigest()[:20]
    rootid = tree["nodeId"]; targets = []
    for q in HSEL:
        try: targets += r.cdp.send("DOM.querySelectorAll", {"nodeId": rootid, "selector": q})["nodeIds"][:6]
        except Exception: pass
    for nid in dict.fromkeys(targets):
        if nid not in sig or (sig[nid] + "H") in rec.SEEN: continue
        chain = []; x = nid
        while x in parent: chain.append(x); x = parent[x]
        for c in chain:
            try: r.cdp.send("CSS.forcePseudoState", {"nodeId": c, "forcedPseudoClasses": ["hover", "focus", "focus-within", "focus-visible", "active"]})
            except Exception: pass
        try:
            m = r.cdp.send("CSS.getMatchedStylesForNode", {"nodeId": nid}); rec.SEEN.add(sig[nid] + "H")
            r.resolve(sig[nid] + "H", m.get("inlineStyle"), m.get("matchedCSSRules", []))
            for pe in m.get("pseudoElements", []) or []: r.resolve(sig[nid] + "H", None, pe.get("matches", []), pe.get("pseudoType"))
        except Exception: pass
        for c in chain:
            try: r.cdp.send("CSS.forcePseudoState", {"nodeId": c, "forcedPseudoClasses": []})
            except Exception: pass
def main():
    import test_chat as T
    with sync_playwright() as p:
        br = p.chromium.launch()
        def ctx_page(extra=""):
            ctx = br.new_context(viewport={"width": w, "height": 900}, color_scheme=cs, **({"is_mobile": True, "has_touch": True, "user_agent": UA, "device_scale_factor": 3} if MOBILE else {}))
            ctx.add_init_script(SEED + "try{localStorage.setItem('goccio.splash','" + time.strftime("%Y-%m-%d") + "')}catch(e){}" + ("try{localStorage.setItem('v60.lang','it')}catch(e){}" if lang else "") + extra)
            return ctx, ctx.new_page()
        def go(pg, u, wait=4000): pg.goto(B + u, wait_until="load"); pg.wait_for_timeout(wait)
        def step(pg, r, name, f, hover=False):
            try: f()
            except Exception as e: print("skip", name, str(e)[:60], flush=True)
            r.snap()
            if hover: forced(r); r.snap()
            shot(pg, name); print(TAGC, name, rec.STORE["nodes"], flush=True)
        ctx, pg = ctx_page(); r = rec.Rec(pg)
        step(pg, r, "home", lambda: go(pg, "/?nocount"), True)
        step(pg, r, "scrolled", lambda: (pg.evaluate("scrollTo(0,1600)"), pg.wait_for_timeout(500)))
        step(pg, r, "hints", lambda: (go(pg, "/?nocount"), pg.click("#askIn"), pg.keyboard.type("eth"), pg.wait_for_timeout(900)), True)
        step(pg, r, "recipe", lambda: (go(pg, "/?nocount"), pg.locator("#fdCards .item .fd-rec").first.click(), pg.wait_for_timeout(3000)), True)
        step(pg, r, "kit", lambda: (pg.locator(".gb-sum").first.click(), pg.wait_for_timeout(800)), True)
        step(pg, r, "chat", lambda: (go(pg, "/?nocount", 3500), pg.click(".fd-g"), pg.wait_for_timeout(2500)), True)
        step(pg, r, "alerts", lambda: (go(pg, "/?nocount", 3500), pg.click("#fdJoin"), pg.wait_for_timeout(1500)), True)
        step(pg, r, "search", lambda: go(pg, "/?nocount&q=Ethiopia", 4500), True)
        step(pg, r, "listcard", lambda: ((lambda it: pg.mouse.click(it["x"] + it["width"] - 40, it["y"] + it["height"] - 25))(pg.locator("#shelf > .item").first.bounding_box()), pg.wait_for_timeout(2500)), True)
        step(pg, r, "empty", lambda: go(pg, "/?nocount&q=zzzzqqqq", 3500))
        step(pg, r, "christmas", lambda: go(pg, "/?nocount&q=Christmas&where=uk", 3500))
        step(pg, r, "roaster", lambda: go(pg, "/?nocount#roaster=Cafealtro"), True)
        for h in ("journal", "bags", "roasters", "about", "privacy"):
            step(pg, r, h, lambda h=h: go(pg, "/?nocount#" + h, 3000), True)
        step(pg, r, "engine", lambda: go(pg, "/?engine", 3000))
        if MOBILE: step(pg, r, "homescreen", lambda: go(pg, "/?nocount&hs", 4000), True)
        step(pg, r, "splash", lambda: (pg.evaluate("localStorage.removeItem('goccio.splash')"), go(pg, "/?splash", 900)))
        ctx.close()
        ctx, pg = ctx_page("try{localStorage.setItem('goccio.fold','[\"rare\",\"ro\",\"ex\"]')}catch(e){}"); r = rec.Rec(pg)
        step(pg, r, "folds", lambda: go(pg, "/?nocount"), True)
        ctx.close()
        # the brew card in the chat sheet, ready and running (as the tests open it)
        try:
            q = T.Page(br, w=w, h=900, lang=lang); q.pg.emulate_media(color_scheme=cs); r = rec.Rec(q.pg)
            q.pick(); q.js("window.__brewChat(window.__t_r)"); q.wait("() => !!document.querySelector('.gb-pause')", 15); q.kit_apply(["Comandante"])
            q.wait("() => !!document.querySelector('#gdSay .gd-brew.gb-wait .gb-pause')", 10); q.pg.wait_for_timeout(900)
            step(q.pg, r, "brewcard", lambda: None, True)
            step(q.pg, r, "brewing", lambda: (q.slide(), q.pg.wait_for_timeout(5000)), True)
            q.pg.close()
        except Exception as e: print("skip brew", str(e)[:80], flush=True)
        br.close()
    rec.dump(); print("recorded", rec.STORE["snaps"], "snapshots,", rec.STORE["nodes"], "elements")
main()
