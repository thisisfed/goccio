/* A coffee's own page (03/12/2026): the recipe changes here as it does on the recipe page. Brewer, Grinder, Coffee, Cup and
   Method are lines that scroll sideways, the one in use first and in ink, < and > beside the name; a tap works the recipe out
   again with the app itself, loaded once in a hidden frame (/?engine, which saves nothing and loads no list), so the numbers
   are the app's to the gram. Brew opens the app's timer with what's picked. */
(function () {
  "use strict";
  var rec = document.getElementById("cpRec"); if (!rec) return;
  var cp = rec.closest(".cp") || document.body, X;
  try { X = JSON.parse(rec.getAttribute("data-c")); } catch (e) { return; }
  var q = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var mmss = function (s) { s = Math.round(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  var b64 = function (o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  var dose0 = q('[data-k="dose"] .on', cp);
  var cur = { brewer: "v60", mill: "c40", dose: Number(dose0 && dose0.getAttribute("data-v")) || 15, goal: "light", method: "" };
  var picked = {}, O = null, ready = null, seq = 0, methods = [], cups = [];

  function engine() {
    if (ready) return ready;
    ready = new Promise(function (res, rej) {
      var f = document.createElement("iframe"), t0 = Date.now();
      f.src = "/?engine&wide"; f.title = "Goccio"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
      f.style.cssText = "position:fixed;left:-10000px;top:0;width:390px;height:844px;border:0;visibility:hidden;pointer-events:none";
      (function wait() {
        var w = null; try { w = f.contentWindow; } catch (e) {}
        if (w && typeof w.bagPage === "function" && typeof w.pageOpts === "function") return res(w);
        if (Date.now() - t0 > 45000) return rej(new Error("engine"));
        setTimeout(wait, 150);
      })();
      document.body.appendChild(f);
    });
    ready.catch(function () { ready = null; cp.classList.remove("busy"); });
    return ready;
  }

  // the one in use sits first on its line, as on the recipe page; the fade at the right goes once the line is at its end
  function fade(b) { var ls = b.querySelectorAll("span[data-v]"), l = ls[ls.length - 1]; b.classList.toggle("end", !l || l.getBoundingClientRect().right <= b.getBoundingClientRect().right + 1); }   // no fade once the last word is in full view
  function place(b, smooth) {
    var on = q(".on", b); if (!on) return;
    var x = b.scrollLeft + on.getBoundingClientRect().left - b.getBoundingClientRect().left;
    if (!smooth) b.scrollLeft = x; else try { b.scrollTo({ left: x, behavior: "smooth" }); } catch (e) { b.scrollLeft = x; }
    fade(b); unit(b); setTimeout(function () { fade(b); unit(b); }, 450);
  }
  // the g of the dose stays put just after the dose in use, as on the recipe page: the numbers scroll under it, it doesn't move
  function unit(b) {
    var w = b.closest(".dw"), u = w && q(".du", w), on = q(".on", b); if (!u || !on) return;
    u.style.left = on.getBoundingClientRect().width + "px";   // the dose in use always sits first, so the g sits at its width
  }
  function navs(b) {
    var r = b.closest("[data-k]"), on = q(".on", b), pv = q(".pv", r), nx = q(".nx", r);
    if (pv) pv.disabled = !on || !on.previousElementSibling;
    if (nx) nx.disabled = !on || !on.nextElementSibling || on.nextElementSibling.tagName !== "SPAN";
  }
  function row(k, items, smooth) {   // items: [value, words]; the same words again: only the one in ink changes
    var b = q('[data-k="' + k + '"] .opt', cp); if (!b) return;
    var key = items.map(function (it) { return it[0]; }).join("|");
    if (b.getAttribute("data-key") !== key) {
      // an empty end as wide as the line, so even the last one can sit first (Safari leaves a ::after out of the scroll width)
      b.innerHTML = items.map(function (it) { return '<span role="option" data-v="' + esc(it[0]) + '">' + it[1] + "</span>"; }).join("") + '<i class="end-sp" aria-hidden="true"></i>';
      b.setAttribute("data-key", key); smooth = false;
    }
    [].forEach.call(b.children, function (s) {
      var on = s.getAttribute("data-v") === String(cur[k]); s.classList.toggle("on", on); s.setAttribute("aria-selected", on ? "true" : "false");
    });
    navs(b); place(b, smooth);
  }
  function brewer(k) { for (var i = 0; O && i < O.brewers.length; i++) if (O.brewers[i][0] === k) return O.brewers[i]; return null; }
  function rows(smooth) {
    if (!O) return;
    row("brewer", O.brewers.map(function (b) { return [b[0], esc(b[1])]; }), smooth);
    row("mill", O.mills.map(function (m) { return [m[0], esc(m[1])]; }), smooth);
    var B = brewer(cur.brewer); row("dose", (B ? B[2] : [cur.dose]).map(function (d) { return [d, String(d)]; }), smooth);
    // the cups that suit this coffee, as the recipe page offers them: Tea-like only for a light roast it suits, with its Beta
    var gr0 = q('[data-k="goal"]', cp), ok = cups.length ? cups : ["light", "balanced", "syrupy"];
    if (gr0) gr0.hidden = ok.length < 2;
    row("goal", O.goals.filter(function (g) { return ok.indexOf(g[0]) >= 0; }).map(function (g) { return [g[0], esc(g[1]) + (g[0] === "tea" ? '<span class="beta">Beta</span>' : "")]; }), smooth);
    var mr = q('[data-k="method"]', cp), gr = q('[data-k="goal"]', cp);
    if (methods.length) {
      if (!mr && gr) { mr = gr.cloneNode(true); mr.setAttribute("data-k", "method"); q(".k", mr).firstChild.nodeValue = "Method";
        q(".opt", mr).setAttribute("aria-label", "Method"); q(".opt", mr).removeAttribute("data-key"); gr.after(mr);
        q(".opt", mr).addEventListener("scroll", function () { fade(q(".opt", mr)); }, { passive: true }); }
      if (mr) { mr.hidden = false; row("method", methods.map(function (m) { return [m[0], esc(m[1]) + (m[2] ? '<span class="beta">Best</span>' : "")]; }), smooth); }
    } else if (mr) mr.hidden = true;
  }
  function set(n, v) { var el = q('[data-n="' + n + '"]', cp); if (el && v != null) el.textContent = v; }
  function brewLink() {
    var a = q(".bar a.sb"); if (!a) return;
    var m = (a.getAttribute("href") || "").match(/^\/#brew=([^&]+)/); if (!m) return;
    var o = { v: 1, b: cur.brewer, d: cur.dose, g: cur.goal, s: "hot" };
    if (picked.mill || picked.mine) o.m = cur.mill;   // the grinder goes with it only when it's the visitor's own or picked here
    if (picked.method && cur.method) o.me = cur.method;
    a.setAttribute("href", "/#brew=" + m[1] + "&b=" + cur.brewer + "&r=" + b64(o) + "&go");
    if (!a.__go) { a.__go = 1; a.addEventListener("click", function () { try { sessionStorage.setItem("goccio.goR", JSON.stringify(X)); } catch (e) {} }); }   /* (06/12/2026) the coffee goes with it: the brew opens on it at once */
  }
  function show(R, smooth) {
    var n = R && R.num; if (!n) return;
    cur = { brewer: n.brewer, mill: n.mill, dose: n.dose, goal: n.goal, method: n.method || "" }; methods = n.methods || []; cups = n.cups || [];
    set("temp", n.temp); set("grind", n.gval || n.grind); set("glbl", n.glbl); set("water", n.water);
    set("time", n.lo === n.hi ? mmss(n.lo) : mmss(n.lo) + " – " + mmss(n.hi));
    var dl = q(".sec.why dl", cp);
    if (dl && R.why && R.why.length) dl.innerHTML = R.why.map(function (w) { return "<div><dt>" + esc(w[0]) + "</dt><dd>" + esc(w[1]) + "</dd></div>"; }).join("");
    var how = q(".sec.pour .how", cp); if (how) { how.textContent = R.how || ""; how.hidden = !R.how; }
    var tb = q(".sec.pour tbody", cp);
    if (tb && R.pours && R.pours.length) tb.innerHTML = R.pours.map(function (p) { return '<tr><td class="at">' + esc(p[0]) + '</td><td class="to">' + esc(p[1]) + "</td><td>" + esc(p[p.length - 1]) + "</td></tr>"; }).join("");
    rows(smooth); brewLink();
  }
  function work(next, smooth) {
    var my = ++seq; cp.classList.add("busy");
    return engine().then(function (w) {
      if (!O) O = w.pageOpts();
      return new Promise(function (res) { setTimeout(function () {
        if (my !== seq) return res();
        var R = null; try { R = w.bagPage(X, next); } catch (e) {}
        if (R) show(R, smooth); cp.classList.remove("busy"); res();
      }, 0); });
    }).catch(function () { cp.classList.remove("busy"); });
  }
  function pick(k, v) {
    var next = { brewer: cur.brewer, mill: cur.mill, dose: cur.dose, goal: cur.goal, method: picked.method ? cur.method : "" };
    next[k] = k === "dose" ? Number(v) : v; picked[k] = true;
    if (k === "brewer") { var B = brewer(v); if (B && B[2].indexOf(next.dose) < 0) next.dose = B[3]; }
    if (k === "method" && methods.length && methods[0][0] === v) { next.method = ""; picked.method = false; }   // the best one again: the recipe's own choice
    var b = q('[data-k="' + k + '"] .opt', cp), s = null;
    [].forEach.call(b ? b.children : [], function (x) { if (x.getAttribute("data-v") === String(v)) s = x; });
    if (s) { var on = q(".on", b); if (on) on.classList.remove("on"); s.classList.add("on"); navs(b); place(b, true); }
    work(next, true);
  }

  // a tap on a word, or on < and >: it lights at once, the numbers follow
  cp.addEventListener("click", function (ev) {
    var t = ev.target.closest && ev.target.closest(".opt span[data-v], .nav button"); if (!t) return;
    var r = t.closest("[data-k]"), k = r.getAttribute("data-k");
    if (t.tagName === "BUTTON") {
      if (t.disabled) return;
      var on = q(".opt .on", r), to = on && (t.classList.contains("pv") ? on.previousElementSibling : on.nextElementSibling); if (to && to.tagName !== "SPAN") to = null;
      if (to) pick(k, to.getAttribute("data-v"));
      return;
    }
    if (!t.classList.contains("on")) pick(k, t.getAttribute("data-v"));
  });
  [].forEach.call(cp.querySelectorAll(".opt"), function (b) { b.addEventListener("scroll", function () { fade(b); }, { passive: true }); });
  // the type arriving late, or the window turning, moves the words: each line puts the one in use first again
  var again = function () { [].forEach.call(cp.querySelectorAll(".opt"), function (b) { place(b, false); }); };
  try { document.fonts.ready.then(again); } catch (e) {}
  addEventListener("resize", function () { requestAnimationFrame(again); });

  brewLink();
  // the app is asked once the recipe is in sight; the visitor's own brewer, grinder, dose and cup, when they have them, come with it
  var start = function () {
    engine().then(function (w) {
      O = w.pageOpts(); var me = O.mine || {}, next = { brewer: cur.brewer, mill: cur.mill, dose: cur.dose, goal: cur.goal, method: "" };
      if (brewer(me.brewer)) next.brewer = me.brewer;
      var B = brewer(next.brewer);
      if (B && B[2].indexOf(Number(me.dose)) >= 0) next.dose = Number(me.dose); else if (B && B[2].indexOf(next.dose) < 0) next.dose = B[3];
      if (O.mills.some(function (m) { return m[0] === me.mill; })) { picked.mine = true; next.mill = me.mill; }
      if (O.goals.some(function (g) { return g[0] === me.goal; })) next.goal = me.goal;
      work(next, false);
    }).catch(function () {});
  };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); setTimeout(start, 200); } }, { rootMargin: "300px 0px" });
    io.observe(rec);
  } else setTimeout(start, 1500);
})();
