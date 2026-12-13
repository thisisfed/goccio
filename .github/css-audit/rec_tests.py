"""(12/12/2026) the chat tests with the CSS recorder on: every page they open is recorded at most every 0.6 s while the test talks to it.
python3 .github/css-audit/rec_tests.py t_name t_name ..."""
import sys, os, time
sys.path.insert(0, "scripts"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rec
import test_chat as T
_init, _js = T.Page.__init__, T.Page.js
def init(self, *a, **k):
    _init(self, *a, **k)
    self._rec = rec.Rec(self.pg); self._rec.snap()
def js(self, code, arg=None):
    r = getattr(self, "_rec", None)
    if r is not None: r.maybe()
    return _js(self, code, arg)
T.Page.__init__ = init; T.Page.js = js
_slide = T.Page.slide
def slide(self):
    _slide(self); r = getattr(self, "_rec", None)
    if r: self.pg.wait_for_timeout(1200); r.snap()
T.Page.slide = slide
sys.argv = [sys.argv[0], "--jobs=1"] + sys.argv[1:]
try: T.main()
except SystemExit: pass
rec.dump()
print("recorded", rec.STORE["snaps"], "snapshots,", rec.STORE["nodes"], "elements,", len(rec.STORE["lists"]), "property lists")
