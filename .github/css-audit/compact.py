"""(13/12/2026) the rewrite's recordings, merged and made small: every declaration seen (cands) and every distinct list of declarations
competing for one property of one element (lists, deduplicated, with how many elements had it). python3 compact.py out.json.gz dir..."""
import sys, json, gzip, glob, collections
C = {}; L = collections.Counter(); H = collections.defaultdict(set)
for d in sys.argv[2:]:
    for f in sorted(glob.glob(f"{d}/**/*.json.gz", recursive=True)):
        try: s = json.load(gzip.open(f, "rt"))
        except Exception as e: print("unreadable", f, e); continue
        C.update(s["cands"])
        for k, v in s["lists"].items():
            sig, pseudo, prop = k.split("|", 2)
            L[prop + "|" + pseudo + "\t" + v] += 1
with gzip.open(sys.argv[1], "wt") as f: json.dump({"cands": C, "lists": L}, f)
print("cands", len(C), "lists", len(L))
