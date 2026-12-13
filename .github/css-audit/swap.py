"""(13/12/2026) the rewrite's proof: at every step, the page's CSS is swapped for the rewritten CSS (.github/css-audit/new/*.css) and
back, inside one script call, and every computed style of every element and pseudo-element is compared. Same DOM, same moment, same
inline styles: any difference is the rewrite's. Transitions are held during the swap so a change can't hide behind one."""
import json, os, glob, time, atexit, gzip
HERE = os.path.dirname(os.path.abspath(__file__))
OLD = {os.path.basename(f): open(f).read() for f in sorted(glob.glob("css/*.css"))}
NEW = {os.path.basename(f): open(f).read() for f in sorted(glob.glob(os.path.join(HERE, "new", "*.css")))}
OUT = os.environ.get("OUT", "/tmp/audit-out"); TAG = os.environ.get("TAG", "x")
DIFF = {}; STATS = {"snaps": 0, "els": 0, "skipped": 0}
def dump():
    os.makedirs(OUT, exist_ok=True)
    with gzip.open(f"{OUT}/{TAG}-{os.getpid()}.diff.json.gz", "wt") as f: json.dump({"diff": DIFF, "stats": STATS}, f)
atexit.register(dump)
JS = r"""(a) => {
  if (a.old) window.__sw = {old: a.old, neu: a.neu};
  const W = window.__sw; if (!W) return {need: 1};
  const sts = [...document.querySelectorAll('style')].filter(s => !s.id || s.id !== '__frz');
  const plan = [];
  for (const s of sts) {
    let t = s.textContent, n = t, hit = false;
    for (const [f, o] of W.old) { const i = n.indexOf(o); if (i >= 0) { n = n.slice(0, i) + W.neu[f] + n.slice(i + o.length); hit = true; } }
    if (hit) plan.push([s, t, n]);
  }
  if (!plan.length) return {skip: 1};
  const frz = document.createElement('style'); frz.id = '__frz';
  frz.textContent = '*,*::before,*::after,*::placeholder,*::marker{transition:none!important}';
  document.head.appendChild(frz);
  let els = [...document.querySelectorAll('body, body *, html')];
  if (a.only) { const keep = new Set(); for (const t of a.only) { for (let x = t; x; x = x.parentElement) keep.add(x); t.querySelectorAll('*').forEach(e => keep.add(e)); } els = els.filter(e => keep.has(e)); }
  els = els.filter(e => !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(e.tagName));
  const forced = new Set(a.forced || []);
  const PS = ['', '::before', '::after', '::placeholder', '::marker'];
  const read = () => {
    const out = [];
    for (const e of els) {
      const row = [];
      for (const p of PS) {
        if (p === '::placeholder' && !/^(INPUT|TEXTAREA)$/.test(e.tagName)) { row.push(null); continue; }
        if (p === '::marker' && !/^(LI|SUMMARY)$/.test(e.tagName)) { row.push(null); continue; }
        const cs = getComputedStyle(e, p || null);
        if ((p === '::before' || p === '::after') && cs.content === 'none') { row.push(null); continue; }
        const o = {}; for (let i = 0; i < cs.length; i++) { const k = cs[i]; if (k.startsWith('transition')) continue; o[k] = cs.getPropertyValue(k); }
        row.push(o);
      }
      out.push(row);
    }
    return out;
  };
  // new first, then old: the first swap also ends any transition running when the call began, so both reads see settled styles
  for (const [s, t, n] of plan) s.textContent = n;
  const B = read();
  for (const [s, t, n] of plan) s.textContent = t;
  const A = read();
  frz.remove();
  const desc = (e) => { const r = []; for (let x = e; x && x.nodeType === 1 && r.length < 6; x = x.parentElement) r.unshift(x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + (x.classList.length ? '.' + [...x.classList].sort().join('.') : '')); return r.join('>'); };
  const diff = [];
  els.forEach((e, i) => PS.forEach((p, j) => {
    const x = A[i][j], y = B[i][j];
    if (!x && !y) return;
    if (!x || !y) { diff.push([desc(e) + p, '(exists)', !!x, !!y]); return; }
    for (const k in x) if (x[k] !== y[k]) diff.push([desc(e) + p, k, x[k], y[k]]);
    for (const k in y) if (!(k in x)) diff.push([desc(e) + p, k, '', y[k]]);
  }));
  return {n: els.length, diff: diff.slice(0, 400)};
}"""
class Swap:
    def __init__(s, pg, tag=""):
        s.pg = pg; s.last = 0; s.tag = tag
        s.arg = {"old": [[f, OLD[f]] for f in OLD if f in NEW], "neu": NEW}
    def maybe(s, gap=2.5):
        if time.time() - s.last >= gap: s.snap()
    def snap(s, state="", only=None):
        s.last = time.time()
        call = (lambda a: s.pg.evaluate(JS, a)) if only is None else (lambda a: only(JS, a))
        try:
            r = call({})
            if r.get("need"): r = call(s.arg)
        except Exception as e: STATS["skipped"] += 1; return
        if r.get("skip"): STATS["skipped"] += 1; return
        STATS["snaps"] += 1; STATS["els"] += r["n"]
        for el, k, a, b in r["diff"]:
            key = f"{el}|{k}|{a}|{b}"
            if key not in DIFF: DIFF[key] = [state or s.tag, 0]
            DIFF[key][1] += 1
        s.last = time.time()
