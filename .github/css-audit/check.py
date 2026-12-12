# old run vs new run, one recording stream at a time (memory): for every element, pseudo-element and property both met, the winning value must be the same
import sys, json, glob, gzip, os, re, random
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from load import rank_orig
def tagof(f):
    tag = re.sub(r'-\d+\.json\.gz$', '', os.path.basename(f)); m = re.fullmatch(r'f(\d+)', tag)
    return f"f{int(m.group(1))-12}" if m and int(m.group(1)) >= 12 else tag
def files(d):
    g = defaultdict(list)
    for f in sorted(glob.glob(f"{d}/**/*.json.gz", recursive=True)): g[tagof(f)].append(f)
    return g
def val(C, lst):
    w = max(lst, key=lambda x: rank_orig(C, x))
    return (re.sub(r'\s*!\s*important\s*$', '', C[w]["v"]).strip(), C[w]["r"][:60]) if w in C else (w,)
def read(fs):
    C = {}; L = {}
    for f in fs:
        try: s = json.load(gzip.open(f, "rt"))
        except Exception as e: print("unreadable", f, e); continue
        C.update(s["cands"]); L.update(s["lists"])
    for c in C.values(): c["spec"] = tuple(c["spec"])
    return C, L
fo, fn = files(sys.argv[1]), files(sys.argv[2])
bad = []; common = 0; no = nn = 0
for tag in sorted(set(fo) | set(fn)):
    if tag not in fo or tag not in fn: print("only in one run:", tag); continue
    Co, Lo = read(fo[tag]); Cn, Ln = read(fn[tag]); no += len(Lo); nn += len(Ln)
    ks = set(Lo) & set(Ln); common += len(ks)
    for k in ks:
        a = val(Co, Lo[k].split("\t")); b = val(Cn, Ln[k].split("\t"))
        if a[0] != b[0]: bad.append((tag + "#" + k, a, b))
    del Co, Lo, Cn, Ln
print("old keys", no, "new keys", nn, "common", common, "different winning values", len(bad))
print(Counter(k.split("|")[-1] for k, a, b in bad).most_common(15))
print(Counter(k.split("#")[0] for k, a, b in bad).most_common(30))
json.dump(bad[:5000], open('bad.json', 'w'))
random.seed(1)
for k, a, b in random.sample(bad, min(60, len(bad))): print(k, "|", a, "|", b)
