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
  /* (09/12/2026) "they should stop when the last item sits on the left, aligned with the title": the empty end is just wide enough for
     the last one to reach the line's start (it was a whole line wide: a line could be swiped empty) */
  function endFit(b) {
    var sp = q(".end-sp", b), ls = b.querySelectorAll("span[data-v]"), l = ls[ls.length - 1]; if (!sp || !l || !b.clientWidth) return;
    var w = sp.getBoundingClientRect().width, at = b.scrollLeft + l.getBoundingClientRect().left - b.getBoundingClientRect().left;
    var nw = Math.max(0, w + at - (b.scrollWidth - b.clientWidth)); if (Math.abs(nw - w) > 0.5) { sp.style.flex = "0 0 " + nw + "px"; sp.style.width = nw + "px"; sp.style.minWidth = "0"; }
  }
  function place(b, smooth) {
    endFit(b);
    var on = q(".on", b); if (!on) return;
    var x = b.scrollLeft + on.getBoundingClientRect().left - b.getBoundingClientRect().left;
    /* (08/12/2026) "When I select from the horizontal menus they need to sit to the left, under the title": the grams too, as every line
       and as the recipe card in the app */
    if (!smooth) b.scrollLeft = x; else try { b.scrollTo({ left: x, behavior: "smooth" }); } catch (e) { b.scrollLeft = x; }
    fade(b); unit(b); setTimeout(function () { fade(b); unit(b); }, 450);
  }
  // the g of the dose stays put just after the dose in use, as on the recipe page: the numbers scroll under it, it doesn't move
  function unit(b) {
    var w = b.closest(".dw"), u = w && q(".du", w), on = q(".on", b); if (!u || !on) return;
    u.style.left = on.getBoundingClientRect().width + "px";   // the dose in use sits first, so the g sits at its width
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
    var a = (q(".cp-acts a.sb") || q(".bar a.sb")); if (!a) return;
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
    set("time", mmss(n.hi || n.lo));   /* (19/12/2026) "time always in one line": the end of the range, as home and the timer's Done by */
    var dl = q(".sec.why dl", cp);
    if (dl && R.why && R.why.length) dl.innerHTML = R.why.map(function (w) { return "<div><dt>" + esc(w[0]) + "</dt><dd>" + esc(w[1]) + "</dd></div>"; }).join("");
    var how = q(".sec.pour .how", cp); if (how) { how.textContent = R.how || ""; how.hidden = !R.how; }
    var tb = q(".sec.pour tbody", cp);
    if (tb && R.pours && R.pours.length) tb.innerHTML = R.pours.map(function (p) { return '<tr><td class="at">' + esc(p[0]) + '</td><td class="to">' + esc(p[1]) + "</td><td>" + esc(p[p.length - 1]) + "</td></tr>"; }).join("");
    rows(smooth); brewLink(); nw(R);
  }
  function work(next, smooth) {
    var my = ++seq; cp.classList.add("busy");
    return engine().then(function (w) {
      W = w; if (!O) O = w.pageOpts();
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

  /* (06/12/2026) "show it to me on one coffee": with ?try, Brew plays the brew here, under the coffee, from the page's own pours: no trip
     home, no wait for the list. The recipe folds away while it runs; Stop brings it back */
  (function () {   /* (06/12/2026) "put it online for every coffee": no longer behind ?try */
    var bar = (q(".cp-acts a.sb") || q(".bar a.sb")), h1 = q("h1.nm", cp); if (!bar || !h1) return;
    var st = document.createElement("style");
    st.textContent = ".cpb{margin-top:8px}.cpb .acts button{align-self:center}.cpb .k{margin:0 0 2px;color:var(--muted);font-size:var(--fs-s)}.cpb .big{margin:0;font:500 38px/.98 var(--sans,inherit);letter-spacing:-.01em}"
      + ".cpb .ln{margin:8px 0 0;color:var(--muted);font-size:var(--fs-s);line-height:1.35}.cpb .segs{display:flex;gap:4px;margin:18px 0 8px}.cpb .segs i{flex:1;height:6px;border-radius:3px;background:color-mix(in srgb,var(--ink) 14%,transparent);overflow:hidden}"
      + ".cpb .segs i b{display:block;height:100%;width:0;background:var(--hl);border-radius:3px}.cpb .clk{display:flex;justify-content:space-between;color:var(--muted);font-size:var(--fs-s)}.cpb .clk b{color:var(--ink);font-weight:500;font-variant-numeric:tabular-nums}"
      + ".cpb .acts{display:flex;gap:8px;margin:18px 0 0;flex-wrap:wrap}.cpb .acts button{height:50px;padding:0 18px;border:0;border-radius:50px;font:500 var(--fs-s)/1 var(--sans,inherit);color:var(--ink);background:color-mix(in srgb,var(--pill) 88%,transparent);cursor:pointer}"
      + ".cpb .acts button.cpgo{background:var(--hl);color:#000;margin:0 0 0 auto}html.cp-brewing .cp > :not(.tags):not(h1):not(.cpb):not(.cp-acts),html.cp-brewing main > :not(.cp):not(.cpb),html.cp-brewing .bar{display:none!important}";
    document.head.appendChild(st);
    var secs = function (t) { var m = String(t).match(/(\d+):(\d\d)/); return m ? +m[1] * 60 + +m[2] : 0; };
    var steps = function () { return [].map.call(cp.querySelectorAll(".sec.pour tbody tr"), function (tr) { var td = tr.children; return { at: secs(td[0].textContent), to: parseInt(td[1].textContent, 10) || 0, how: (td[2] || td[1]).textContent }; }); };
    var endAt = function (S) { var t = (q('[data-n="time"]', cp) || {}).textContent || "", all = t.match(/\d+:\d\d/g) || []; return all.length ? secs(all[all.length - 1]) : (S.length ? S[S.length - 1].at + 60 : 180); };
    var box = null, S = [], END = 0, t0 = 0, paused = 0, pausedAt = 0, raf = 0;
    var stop = function () { cancelAnimationFrame(raf); raf = 0; if (box) box.remove(); box = null; document.documentElement.classList.remove("cp-brewing"); bar.classList.remove("cp-x"); bar.removeAttribute("aria-label"); };
    var draw = function () {
      var now = t0 ? ((pausedAt || Date.now()) - t0 - paused) / 1000 : 0, i = -1; S.forEach(function (s, k) { if (now >= s.at) i = k; });
      var done = t0 && now >= END, drain = i === S.length - 1 && now >= S[i].at + 20;
      var lab = !t0 ? "Get ready" : done ? "Done" : drain ? "Let it drain" : i === 0 ? "Bloom" : "Pour " + (i + 1) + " of " + S.length;
      var big = !t0 ? "First, pour to " + S[0].to + " g" : done ? "Enjoy." : drain ? mmss(Math.max(0, END - now)) : "Pour to " + S[i].to + " g";
      var ln = !t0 ? ((q(".sec.pour .how", cp) || {}).textContent || "") : done ? "How is it?" : drain ? "Then the paper out. Done when the bed is flat and dry." : S[i].how;
      var nx = !t0 || done || i >= S.length - 1 ? "" : "Next in " + mmss(Math.max(0, S[i + 1].at - now));
      box.querySelector(".k").textContent = lab; box.querySelector(".big").textContent = big; box.querySelector(".ln").textContent = ln;
      box.querySelector(".clk").innerHTML = "<b>" + mmss(Math.max(0, now)) + "</b><span>" + nx + "</span>";
      [].forEach.call(box.querySelectorAll(".segs b"), function (b, k) { var a = S[k].at, z = k + 1 < S.length ? S[k + 1].at : END; b.style.width = Math.max(0, Math.min(1, (now - a) / Math.max(1, z - a))) * 100 + "%"; });
      var acts = box.querySelector(".acts");
      if (done && !acts.classList.contains("end")) { acts.classList.add("end"); acts.innerHTML = '<button type="button" data-a="sour">Sour</button><button type="button" data-a="good">Just right</button><button type="button" data-a="bitter">Bitter</button>'; }
      if (t0 && !done && !pausedAt) raf = requestAnimationFrame(draw);
    };
    var open = function () {
      S = steps(); if (!S.length) return; END = endAt(S); t0 = 0; paused = 0; pausedAt = 0;
      box = document.createElement("div"); box.className = "cpb"; { var rc = getComputedStyle(q(".cpr", cp) || cp); box.style.background = rc.backgroundColor; box.style.borderRadius = "21.5px"; box.style.padding = "18px"; }
      box.innerHTML = '<p class="k"></p><p class="big"></p><p class="ln"></p><div class="segs">' + S.map(function () { return "<i><b></b></i>"; }).join("") + '</div><div class="clk"></div><div class="acts"><button type="button" data-a="stop">Stop</button><button type="button" class="cpgo" data-a="go">Start</button></div>';
      (q(".cp-acts", cp) || h1).after(box); bar.classList.add("cp-x"); bar.setAttribute("aria-label", "Close"); document.documentElement.classList.add("cp-brewing"); draw();
      var y = cp.getBoundingClientRect().top + scrollY - 59; scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    };
    box = null;
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".cpb .acts button"); if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "stop") return stop();
      if (a === "go") { if (!t0) { t0 = Date.now(); b.textContent = "Pause"; } else if (pausedAt) { paused += Date.now() - pausedAt; pausedAt = 0; b.textContent = "Pause"; } else { pausedAt = Date.now(); b.textContent = "Resume"; } cancelAnimationFrame(raf); draw(); return; }
      var say = { sour: "Sour: next time grind 2 clicks finer.", good: "Lovely. Same again next time.", bitter: "Bitter: next time grind 2 clicks coarser." }[a];
      if (say) { box.querySelector(".big").textContent = say; box.querySelector(".ln").textContent = ""; box.querySelector(".acts").innerHTML = '<button type="button" data-a="stop">Close</button>'; }
    });
    bar.addEventListener("click", function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (!box) open(); else stop(); }, true);
    /* (06/12/2026) "fix the instant tap": a tap on Brew before this script was ready was held by the page (window.__cpWant); it opens now */
    window.__cpReady = 1; if (window.__cpWant) { window.__cpWant = 0; if (!box) open(); }   /* Brew opens the timer; the red × it becomes closes it, as on the list */
  })();

  /* (06/12/2026) Save on a coffee's page, as on the list: into the same bags the app keeps (v60.bags on this device). Save saves at once;
     Saved asks first: one tap shows a red Remove?, a second takes it out; back to Saved after 3 s */
  (function () {
    var sv = q(".cp-acts .cp-save"); if (!sv) return;
    var K = "v60.bags", id = X.url ? "u:" + X.url : "t:" + [X.roaster, X.name].join(" ").toLowerCase(), tm = 0;
    var all = function () { try { var b = JSON.parse(localStorage.getItem(K) || "[]"); return Array.isArray(b) ? b : []; } catch (e) { return []; } };
    var put = function (b) { try { localStorage.setItem(K, JSON.stringify(b)); } catch (e) {} };
    var has = function () { return all().some(function (b) { return b && b.id === id; }); };
    var show = function () { var on = has(); sv.classList.toggle("on", on); sv.classList.remove("rm"); sv.textContent = on ? "Saved" : "Save"; };
    sv.addEventListener("click", function () {
      var b = all();
      if (!has()) { b.unshift({ id: id, roaster: X.roaster || "", city: X.roaster_city || "", name: X.name || "", origin: X.origin || "", region: X.region || "", variety: X.variety || "", process: X.process || "",
        roast: X.roast || null, roast_level: X.roast_level || null, url: X.url || null, price: X.price || null, text: null, added: new Date().toISOString().slice(0, 10), roasted: "", left: X.bag_g || 250, size: X.bag_g || null }); put(b); show(); return; }
      if (!sv.classList.contains("rm")) { sv.classList.add("rm"); sv.textContent = "Remove?"; clearTimeout(tm); tm = setTimeout(show, 3000); return; }
      clearTimeout(tm); put(b.filter(function (x) { return !x || x.id !== id; })); show();
    });
    addEventListener("storage", function (e) { if (e.key === K) show(); });
    show();
  })();
  /* (19/12/2026) "Goccio in one card" on a coffee's own page, for everyone: the recipe as one card (the method, Brewer, the grind tile with
     its grinders, the kettle steps, Coffee / Water / Time, Start), then How to pour, Why these numbers and the same grind on other grinders,
     on one six-column grid. Built from the app's own numbers (bagPage); the old lines stay underneath, hidden, and still do the work */
  var NEW = true, W = null, gsix = {}, open = "";
  if (NEW) (function () {
    document.documentElement.classList.add("cp-new");
    var Q = "color-mix(in srgb,var(--ink) 6%,transparent)";
    var st = document.createElement("style");
    st.textContent = "html.cp-new .cp > h2.rt,html.cp-new #cpRec,html.cp-new .cp > .sec.why,html.cp-new .cp > .sec.pour,html.cp-new .cp-acts a.sb{display:none!important}"
      + ".cn,.cn-s{background:var(--wash);border-radius:21.5px;padding:18px;display:flex;flex-direction:column;gap:18px}.cn button,.cn a{font:inherit;color:inherit;border:0;margin:0;cursor:pointer;user-select:none;-webkit-user-select:none;text-align:left;text-decoration:none}"
      + ".cn-mn{text-wrap:balance}"
      + ".cn-w{display:flex;flex-direction:column;gap:8px}.cn-b{background:" + Q + ";border-radius:21.5px;padding:18px;display:flex;flex-direction:column;width:100%}"
      + ".cn-k{display:flex;justify-content:space-between;align-items:center;color:var(--muted);width:100%}.cn-k svg{width:8.25px;height:8.25px;color:var(--ink);flex:none}"
      + ".cn-g{padding:0;overflow:hidden}.cn-g > .cn-b{background:none}"
      + ".cn-pl{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:0 18px 8px}.cn-pl::-webkit-scrollbar{display:none}.cn-pl.all{flex-wrap:wrap}"
      + ".cn-p{flex:none;height:40px;border-radius:20px;padding:0 18px;background:" + Q + ";white-space:nowrap}.cn-p.on{background:var(--ink);color:var(--wash)}"
      + ".cn-t{align-self:flex-start;height:40px;padding:0 18px;border-radius:20px;background:none;display:flex;align-items:center;gap:8px}.cn-g .cn-t{margin:0 0 8px}"
      + ".cn-t svg{width:8.25px;height:8.25px}.cn-t.up svg{transform:rotate(180deg)}"
      + ".cn-ol{margin:0;padding:0;list-style:none;font-size:24.27px;line-height:var(--lh)}"
      + ".cn-amt{display:flex;gap:8px}.cn-amt > *{min-width:0}.cn-amt > :first-child{flex:1 1 0}.cn-amt > :last-child{flex:2 1 0}.cn-amt .cn-24{white-space:nowrap}"
      + ".cn-dz{padding:18px}"
      + ".cn-f{text-align:center}.cn-go{height:40px;border-radius:20px;background:var(--hl);color:#000!important;display:flex;align-items:center;justify-content:center}"
      + ".cn-h{font-size:24.27px;line-height:var(--lh)}.cn-rs{display:flex;flex-direction:column;gap:8px}.cn-r{height:40px;border-radius:20px;padding:0 18px;background:" + Q + ";display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;white-space:nowrap}.cn-r > span:first-child{overflow:hidden;text-overflow:ellipsis}"
      + ".cn-r.on{background:var(--ink);color:var(--wash)}.cn-r .cn-q{color:var(--muted)}.cn-r.on .cn-q{color:inherit;opacity:.7}"
      + ".cn-s{gap:8px}.cn-s h2{margin:0;font-size:var(--fs-s);font-weight:500;color:var(--muted)}"
      + ".cn-6{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.cn-6 li{display:contents}"
      + ".cn-6 .a{color:var(--muted)}.cn-6 .c3{grid-column:3/7}.cn-6 .c2{grid-column:2/7}.cn-6 .c12{grid-column:1/3;color:var(--muted)}.cn-6 dd{margin:0}.cn-6 .c14{grid-column:1/5}.cn-6 .c56{grid-column:5/7;white-space:nowrap}"
      + ".cn.dk{background:#111;color:#fff}.cn.dk .cn-k{color:#a8a8a8}.cn-63{font-size:63.54px;line-height:var(--lh-big);white-space:pre-line}.cn.dk [data-l=to]::first-line{color:#a8a8a8}.cn-24{font-size:24.27px;line-height:var(--lh)}.cn-39{font-size:39.27px;line-height:var(--lh-big)}"
      + ".cn-bar{height:6px;border-radius:3px;background:#333;overflow:hidden}.cn-bar i{display:block;height:6px;width:0;background:#fff}.cn-cl{display:flex;justify-content:space-between;align-items:baseline}.cn-cl b{font-weight:500;font-variant-numeric:tabular-nums}.cn-nx{color:#a8a8a8}"
      + ".cn-two{display:flex;gap:8px}.cn-two > *{flex:1;justify-content:center;text-align:center}.cn .cn-q2{height:40px;border-radius:20px;background:" + "color-mix(in srgb,var(--ink) 6%,transparent)" + ";display:flex;align-items:center;justify-content:center}.cn.dk .cn-q2{background:#2a2a2a;color:#fff}"
      + "html.cp-brewing .cn,html.cp-brewing .cn-s{display:none}html.cp-brewing.cp-new body main .cp > .cn-top.cn-top{display:flex!important}html.cp-new .cn-top > .cpb{align-self:stretch;text-align:left;padding:0!important;margin:36px 0 0}"
      // the coffee card as on the home page: tags, the roaster, the name, the notes, Buy and Save
      + ".cn-top{background:var(--wash);border-radius:21.5px;padding:18px;display:flex;flex-direction:column;align-items:center;text-align:center}"
      + "html body main .cp .cn-top > .tags{background:none!important;padding:0!important;border-radius:0!important;justify-content:center;margin:0!important}html body main .cp .cn-top .tg.rs{display:none!important}"
      + ".cn-ro{margin:36px 0 0;font-size:24.27px;line-height:var(--lh);color:var(--muted)}"
      + "html body main .cp .cn-top > h1.nm.nm{margin:0!important;padding:0!important;background:none!important;border-radius:0!important;font-size:24.27px!important;line-height:var(--lh)!important}"
      + "html body main .cp .cn-top > h1.nm .ss-n{color:var(--ink)!important}html body main .cp .cn-top > h1.nm :is(.ss-f,.ss-t){display:none!important}"
      + ".cn-no{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 18px;margin:36px 0 18px}"
      + "html body main .cp .cn-top > .cp-acts{align-self:stretch;display:flex;gap:8px}html body main .cp .cn-top > .cp-acts > *{flex:1;height:40px;border-radius:20px;padding:0 18px;background:color-mix(in srgb,var(--ink) 6%,transparent);color:var(--ink);box-shadow:none;border:0;-webkit-backdrop-filter:none;backdrop-filter:none;display:flex;align-items:center;justify-content:space-between}"
      + "html body main .cp .cn-top > .cp-acts > .cp-save.on{background:var(--hl);color:#000}.cn-top .buy svg{width:8.25px;height:8.25px;transform:rotate(-90deg)}"
      + ".cn .cn-u{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline dotted;text-decoration-thickness:2px;text-underline-offset:4px}"
      // More from the roaster: a card with its title, open; the footer is the mark and its links only (the words under the page live on About)
      + "html.cp-new body details.more-d > summary.sec-head.sec-head.sec-head.sec-head{background:var(--wash)!important;color:var(--muted)!important;pointer-events:none;min-height:40px;height:40px;padding:0 18px!important;border-radius:20px;margin-bottom:8px!important}"
      + "html.cp-new body details.more-d > summary.sec-head.sec-head.sec-head.sec-head *{font-size:var(--fs-s)!important;line-height:var(--lh)!important}html.cp-new body details.more-d > summary :is(svg,i,b,.chev,.ch){display:none!important}html.cp-new body details.more-d > summary::after{display:none!important}"
      + "html.cp-new body details.more-d .list.rows > li.cr p.ss.ss{font-size:var(--fs-s)!important;line-height:var(--lh)!important}"
      + "html.cp-new body > footer{display:none!important}"
      // (19/12/2026) "I really like the mobile look": a phone-wide column on a computer, two of them side by side from 980 px (Fable)
      + "html.cp-new body > main.page,html.cp-new body > header.top{width:100%;max-width:470px;margin-left:auto;margin-right:auto}.cn-col{display:contents}html.cp-new .cp > .rec-end{display:none}"
      + "@media (min-width:980px){html.cp-new body > main.page,html.cp-new body > header.top{max-width:948px}html.cp-new body main .cp{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:8px}"
      + ".cn-col{display:flex;flex-direction:column;gap:8px;min-width:0}.cn-col > section{margin:0}}";
    document.head.appendChild(st);
  })();
  var CH = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var PAPER = ["v60", "neo", "kalita", "april", "orea", "o1", "z1", "pulsar", "melitta", "chemex", "origami", "switch", "clever", "aero"];
  var SIX = ["c40", "encore", "ode2", "kultra", "opus", "c2", "k6", "c3", "niche"];
  // the page's own words before the app has come: the server wrote them, so nothing jumps when it arrives
  var UNIT = (function () { try { var u = localStorage.getItem("goccio.unit"); if (u === "F" || u === "C") return u; } catch (e) {} return /^en-US$/i.test(navigator.language || "") ? "F" : "C"; })();
  var deg = function (c) { c = Number(c); return UNIT === "F" ? Math.round(c * 9 / 5 + 32) + "\u00a0°F" : c + "\u00a0°C"; };
  var degs = function (t) { t = String(t); if (UNIT === "F") t = t.replace(/(\d+(?:\.\d+)?\s?°C[^.]*)/g, function (m) { return m.replace(/(,\s*)(\d{2,3})(\s+for\b)/g, function (x, a, c, b) { return a + Math.round(c * 9 / 5 + 32) + b; }); });
    return t.replace(/(\d+(?:\.\d+)?)\s?°C/g, function (m, c) { return deg(c); }); };
  function topCard() {
    if (!NEW || q(".cn-top", cp)) return;
    var tags = q(".tags", cp), h1 = q("h1.nm", cp), acts = q(".cp-acts", cp); if (!h1) return;
    var box = document.createElement("div"); box.className = "cn-top"; (tags || h1).before(box);
    var colL = document.createElement("div"), colR = document.createElement("div"); colL.className = "cn-col"; colR.className = "cn-col cn-col-r"; box.before(colL); colL.after(colR); colL.appendChild(box);
    var ro = document.createElement("p"); ro.className = "cn-ro"; ro.textContent = X.roaster || "";
    var tt = q(".ss-t", h1), notes = tt ? tt.textContent.replace(/^Tastes like\s*/i, "").replace(/\.$/, "").split(/,\s*/).filter(Boolean) : [];
    var no = document.createElement("p"); no.className = "cn-no"; no.innerHTML = notes.map(function (x) { return "<span>" + esc(x.charAt(0).toUpperCase() + x.slice(1)) + "</span>"; }).join("");
    if (tags) box.appendChild(tags); box.appendChild(ro); box.appendChild(h1); if (notes.length) box.appendChild(no); else ro.style.marginBottom = "18px";
    if (acts) { box.appendChild(acts); var buy = q(".buy", acts); if (buy) { var pr = (buy.firstChild && buy.firstChild.nodeType === 3 ? buy.firstChild.nodeValue : "").trim(); buy.innerHTML = "<span>Buy" + (pr ? " " + esc(pr) : "") + "</span>" + CH; } }
    var md = document.querySelector("details.more-d"); if (md) { var ms = md.closest("section"); if (ms && !ms.contains(cp)) colR.appendChild(ms); md.open = true; var sm = q("summary span", md); if (sm) sm.textContent = sm.textContent.replace(/\.\s*$/, ""); }
  }
  function fromPage() {
    var t = function (s) { var e = q(s, cp); return e ? e.textContent.trim() : ""; };
    return { num: { brewer: cur.brewer, mill: cur.mill, dose: cur.dose, temp: t('[data-n="temp"]'), gval: t('[data-n="grind"]'), glbl: t('[data-n="glbl"]'), water: t('[data-n="water"]'), time: t('[data-n="time"]'), methods: [], cups: [] },
      bname: t('[data-k="brewer"] .on'), mname: t('[data-k="mill"] .on'),
      why: [].map.call(cp.querySelectorAll(".sec.why dl > div"), function (d) { return [t2(d, "dt"), t2(d, "dd")]; }),
      pours: [].map.call(cp.querySelectorAll(".sec.pour tbody tr"), function (r) { return [].map.call(r.children, function (c) { return c.textContent.trim().replace(/^(\d[\d.,]*)\s*g$/, "$1 g"); }); }) };
    function t2(d, s) { var e = d.querySelector(s); return e ? e.textContent.trim() : ""; }
  }
  /* (19/12/2026) the brew in the card, as the canvas design: dark while pouring (Pour n of m, the grams to pour to in big type, how, a bar,
     the clock and what comes next, Pause and Stop), then How is it? with the fix in this grinder's own setting, then Dialled in */
  var BR = null;
  var secsOf = function (t) { var m = String(t).match(/(\d+):(\d\d)/); return m ? +m[1] * 60 + +m[2] : 0; };
  function tick() { clearTimeout(BR && BR.tm); if (!BR || open !== "brew") return; var c = q("#cpNew", cp); if (c) live(c); if (open === "brew" && !BR.at) BR.tm = setTimeout(tick, 250); }
  function live(c) {
    var P = BR.P, now = ((BR.at || Date.now()) - BR.t0 - BR.paused) / 1000, i = 0;
    P.forEach(function (p, k) { if (now >= p.at) i = k; });
    if (now >= BR.end) { open = "taste"; nw(nw.last || null); return; }
    var nx = P[i + 1], set = function (k, v) { var e = q('[data-l="' + k + '"]', c); if (e && e.textContent !== v) e.textContent = v; };
    set("n", P.length > 1 ? (P.every(function (p) { return /^\d[\d.,]* g$/.test(p.to); }) ? "Pour " : "Step ") + (i + 1) + " of " + P.length : "Brewing");
    set("to", (/^\d/.test(P[i].to) ? "Pour to\n" : "") + P[i].to);   /* "Pour to" over the grams, as on the home card */ set("how", P[i].how); set("clk", mmss(Math.max(0, now)));
    set("nx", nx ? "Next " + mmss(nx.at) + ", " + nx.to : "Done by " + mmss(BR.end));
    var b = q(".cn-bar i", c); if (b) b.style.width = Math.min(100, now / BR.end * 100) + "%";
  }
  function brewView(card, S, n, mname, bn, gv) {
    var clicks = /clicks?/i.test(n.glbl || ""), num = parseFloat(n.gval || n.grind);
    if (open === "brew") {
      if (!BR.P) { BR.P = S.pours.map(function (p) { return { at: secsOf(p[0]), to: /^\d/.test(p[1]) ? p[1] : p[1], how: degs(String(p[p.length - 1]).replace(/^\+\d+ g in about \d+ s\.\s*/, "")) }; });
        BR.end = n.hi || n.lo || secsOf(String(n.time || "").split("–").pop()) || (BR.P[BR.P.length - 1].at + 60); }
      card.className = "cn dk";
      card.innerHTML = '<span class="cn-k" data-l="n"></span><span class="cn-63" data-l="to"></span><span class="cn-24" data-l="how"></span><div class="cn-bar"><i></i></div>'
        + '<div class="cn-cl"><b class="cn-24" data-l="clk"></b><span class="cn-nx" data-l="nx"></span></div>'
        + '<div class="cn-two"><button type="button" class="cn-q2" data-t="pause">' + (BR.at ? "Go on" : "Pause") + '</button><button type="button" class="cn-q2" data-t="stop">Stop</button></div>';
      live(card); return;
    }
    card.className = "cn";
    if (open === "taste") {
      var finer = BR.fix === "sour", fixG = clicks && !isNaN(num) ? (num + (finer ? -2 : 2)) + " clicks on the " + bnShort(n) : (finer ? "a touch finer" : "a touch coarser") + " on your grinder";
      card.innerHTML = '<span class="cn-39">How is it?</span><div class="cn-two"><button type="button" class="cn-q2" data-t="sour">Sour</button><button type="button" class="cn-go" data-t="right">Just right</button><button type="button" class="cn-q2" data-t="bitter">Bitter</button></div>'
        + (BR.fix ? '<p class="cn-24" style="margin:0">Next time: ' + esc(fixG) + ", the kettle " + (finer ? (UNIT === "F" ? "2\u00a0°F" : "1\u00a0°C") + " hotter" : (UNIT === "F" ? "4\u00a0°F" : "2\u00a0°C") + " cooler") + '</p><button type="button" class="cn-q2" data-t="again">Back to the recipe</button>' : "");
      return;
    }
    /* Dialled in, as the app's own end card (js/39-dialled.js): "Dialled in" in grey over the setting in the grinder's own terms, both in
       the biggest type, then what it took, Share the recipe and Back to the recipe */
    card.className = "cn";
    var gnum = String(n.gval || n.grind || ""), big = clicks ? "At " + gnum + " click" + (gnum === "1" ? "" : "s") : /\d/.test(gnum) ? "At " + gnum : (BR.tries ? "On brew " + (BR.tries + 1) : "First time");
    var win = BR.tries ? "Brew " + (BR.tries + 1) + ", after " + (BR.tries === 1 ? "one fix" : BR.tries + " fixes") + "." : "Right first time.";
    card.innerHTML = '<div style="display:flex;flex-direction:column"><span class="cn-63" style="color:var(--muted)">Dialled in</span><span class="cn-63">' + esc(big) + '</span><span style="color:var(--muted);margin-top:18px">' + esc(win) + "</span></div>"
      + '<dl class="cn-6">' + [["Method", mname], ["Brewer", bn], ["Grinder", bnShort(n)], ["Grind", gv]].concat(n.temp != null && n.temp !== "" ? [["Kettle", deg(n.temp)]] : [], [["Coffee", n.dose + " g"], ["Water", n.water + " g"], ["Time", n.lo != null ? (n.lo === n.hi ? mmss(n.lo) : mmss(n.lo) + "–" + mmss(n.hi)) : String(n.time || "")]])
        .map(function (w) { return '<dt class="c12">' + esc(w[0]) + '</dt><dd class="c3">' + esc(w[1]) + "</dd>"; }).join("") + "</dl>"   // the recipe that worked, as a record (Fable, 19/12/2026), in the recipe card's order: method, brewer, grinder, grind, kettle, coffee, water, time
      + '<button type="button" class="cn-go" data-t="share">' + (BR.shared ? "Link copied" : "Share the recipe") + '</button><button type="button" class="cn-q2" data-t="back">Back to the recipe</button>';
  }
  function bnShort(n) { var m = O && O.mills.filter(function (x) { return x[0] === n.mill; })[0]; return m ? m[1] : "grinder"; }
  function nw(R) {
    if (!NEW) return;
    var S = R ? { num: R.num, why: R.why || [], pours: R.pours || [] } : fromPage(), n = S.num; if (!n) return;
    var bn = S.bname || ((O && brewer(n.brewer)) || [0, ""])[1], ml = O && O.mills.filter(function (m) { return m[0] === n.mill; })[0], mn = S.mname || (ml ? ml[1] : "");
    var clicks = /clicks?/i.test(n.glbl || ""), gv = (n.gval || n.grind || "") + (clicks ? " clicks" : "");
    var mrow = (S.why.filter(function (w) { return w[0] === "Method"; })[0] || [])[1] || "", mname = mrow.split(/\.\s/)[0].replace(/\.$/, "") || ((q('[data-k="method"] .on', cp) || {}).firstChild || {}).nodeValue || "";
    var best = !picked.method, tm = n.lo != null ? (n.lo === n.hi ? mmss(n.lo) : mmss(n.lo) + "–" + mmss(n.hi)) : String(n.time || "").replace(/\s*–\s*/, "–");
    var B = O && brewer(n.brewer), doses = B ? B[2] : [n.dose];
    var steps = n.temp == null || n.temp === "" ? ["Add coffee, scale at 0"] : ["Heat the kettle to \u0001"].concat(PAPER.indexOf(n.brewer) >= 0 ? ["Rinse the filter"] : [], ["Add coffee, scale at 0"]);
    var first = S.pours[0] && /^\d[\d.,]* g$/.test(S.pours[0][1]) ? S.pours[0][1] : "";
    var card = q("#cpNew", cp), sec = q("#cpNewS", cp);
    if (!card) { card = document.createElement("div"); card.id = "cpNew"; card.className = "cn"; (q(".cn-top", cp) || q(".cp-acts", cp) || q("h1.nm", cp)).after(card);
      sec = document.createElement("div"); sec.id = "cpNewS"; sec.style.display = "contents"; var cr = q(".cn-col-r", cp); if (cr) cr.prepend(sec); else card.after(sec); }
    var pill = function (v, w, on, a) { return '<button type="button" class="cn-p' + (on ? " on" : "") + '" data-' + a + '="' + esc(v) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(w) + "</button>"; };
    if (open === "brew" || open === "taste" || open === "done") { brewView(card, S, n, mname, bn, gv); sec.style.display = "none"; /* pouring, tasting and Dialled in: the card says it all; Back to the recipe brings the three back (Fable, 19/12/2026) */ nw.last = R; return; }
    sec.style.display = "contents"; card.className = "cn";
    if (open === "change" && O) {
      var all = card.getAttribute("data-all") === "1", ms = R ? (n.methods || []) : [], cs = (n.cups || []).length ? n.cups : [];
      card.innerHTML = '<span class="cn-h">Your brewer</span><div class="cn-pl' + (all ? " all" : "") + '" style="margin:0 -18px">' + O.brewers.map(function (b) { return pill(b[0], b[1], b[0] === n.brewer, "b"); }).join("") + "</div>"
        + '<button type="button" class="cn-t' + (all ? " up" : "") + '" data-t="allb" style="margin-top:-10px">' + (all ? "Fewer" : "All " + O.brewers.length + " brewers") + CH + "</button>"
        + (ms.length > 1 ? '<span class="cn-h">Recipe</span><div class="cn-rs">' + ms.filter(function (m, i) { return card.getAttribute("data-mall") === "1" || i < 3 || m[0] === n.method; }).map(function (m, i) { var on = (n.method || ms[0][0]) === m[0]; return '<button type="button" class="cn-r' + (on ? " on" : "") + '" data-me="' + esc(m[0]) + '"><span>' + esc(m[1]) + '</span><span class="cn-q">' + (m[2] ? "Our pick" : "") + "</span></button>"; }).join("") + "</div>" + (ms.length > 3 && card.getAttribute("data-mall") !== "1" ? '<button type="button" class="cn-t" data-t="allm" style="margin-top:-10px">' + (ms.length - 3) + " more recipes" + CH + "</button>" : "") : "")
        + (cs.length > 1 ? '<span class="cn-h">Cup</span><div class="cn-pl" style="margin:0 -18px">' + O.goals.filter(function (g) { return cs.indexOf(g[0]) >= 0; }).map(function (g) { return pill(g[0], g[1], g[0] === n.goal, "g"); }).join("") + "</div>" : "")
        + '<button type="button" class="cn-go" data-t="done">Done</button>';
    } else {
      var dial = open === "dial", dz = open === "dose", ga = card.getAttribute("data-gall") === "1";
      card.innerHTML = ""   // (21/12/2026) Brewer first, then the recipe as a box, every value one size, as in the app (Fable)
        // (21/12/2026) brewing order, as in the app (Fable): what (the recipe), with what (Brewer), how much (Coffee and Water in one row), how fine
        // (the grinder, alone and big), then the steps and Start, the time it runs to on the line over Start
        + '<div class="cn-w"><button type="button" class="cn-b" data-t="change"><span class="cn-k">Brewer' + CH + '</span><span class="cn-24">' + esc(bn) + "</span></button>"
        + '<div class="cn-b">' + (n.methods && n.methods.length < 2 ? "" : '<span class="cn-k">' + (best ? "Best for this coffee" : "Your pick") + "</span>") + '<span class="cn-24 cn-mn">' + esc(mname || "") + "</span></div>"
        + '<div class="cn-amt"><button type="button" class="cn-b" data-t="dose" aria-expanded="' + dz + '"><span class="cn-k">Coffee' + CH.replace("<svg", '<svg style="transform:rotate(' + (dz ? 180 : 0) + 'deg)"') + '</span><span class="cn-24">' + esc(n.dose) + ' g</span></button>'
        + '<div class="cn-b"><span class="cn-k">Water</span><span class="cn-24">' + esc(n.water) + " g</span></div></div>"
        + (dz ? '<div class="cn-b cn-g"><div class="cn-pl all cn-dz">' + doses.map(function (d) { return pill(d, d + " g", Number(d) === Number(n.dose), "d"); }).join("") + "</div></div>" : "")
        + '<div class="cn-b cn-g"><button type="button" class="cn-b" data-t="dial" aria-expanded="' + dial + '"><span class="cn-k">' + esc(mn) + CH.replace("<svg", '<svg style="transform:rotate(' + (dial ? 180 : 0) + 'deg)"') + '</span><span class="cn-24">' + esc(gv) + "</span></button>"
        + (dial && O ? '<div class="cn-pl' + (ga ? " all" : "") + '">' + O.mills.map(function (m) { return pill(m[0], m[1], m[0] === n.mill, "m"); }).join("") + '</div><button type="button" class="cn-t' + (ga ? " up" : "") + '" data-t="allg" style="margin-left:18px">' + (ga ? "Fewer" : "All " + O.mills.length + " grinders") + CH + "</button>" : "") + "</div></div>"
        + '<ol class="cn-ol">' + steps.map(function (s) { return "<li>" + esc(s).replace("\u0001", '<button type="button" class="cn-u" data-t="unit" aria-label="Switch °C and °F">' + deg(n.temp) + "</button>") + "</li>"; }).join("") + "</ol>"
        + (function () { var dn = n.hi != null ? (n.lo != null && n.lo !== n.hi ? "Done by " : "Time ") + mmss(n.hi) : tm ? "Time " + tm : "", l = [first ? "Starts on your first pour: " + first : "", dn].filter(Boolean).join(". "); return l ? '<span class="cn-f">' + esc(l) + "</span>" : ""; })()
        + '<button type="button" class="cn-go" data-t="start">Start</button>';
    }
    // How to pour, Why these numbers, the same grind on other grinders: one six-column grid
    var g = /^\d[\d.,]* g$/;
    var pour = S.pours.map(function (p) { var to = p[1], how = degs(p[p.length - 1]).replace(/^\+\d+ g in about \d+ s\.\s*/, "");
      return '<li><span class="a">' + esc(p[0]) + "</span>" + (g.test(to) ? "<span>" + esc(to) + '</span><span class="c3">' + esc(how) + "</span>" : '<span class="c2">' + esc(to + (how ? ". " + how : "")) + "</span>") + "</li>"; }).join("");
    var tag = q(".tags .tg.rs", cp), why = (tag ? [["Roast", tag.textContent.trim() + ", " + (X.roaster || "the roaster") + " says. A darker bag wants a cooler kettle and a coarser grind."]] : []).concat(S.why);
    var six = SIX.filter(function (k) { return k !== n.mill && gsix[k]; }).slice(0, 6);
    sec.innerHTML = (pour ? '<section class="cn-s"><h2>How to pour</h2><ol class="cn-6">' + pour + "</ol></section>" : "")
      + (why.length ? '<section class="cn-s"><h2>Why these numbers</h2><dl class="cn-6">' + why.map(function (w) { return '<dt class="c12">' + esc(w[0]) + '</dt><dd class="c3">' + esc(degs(w[1])) + "</dd>"; }).join("") + "</dl></section>" : "")
      + (six.length ? '<section class="cn-s"><h2>The same grind on other grinders</h2><ul class="cn-6">' + six.map(function (k) { return '<li><span class="c14">' + esc(gsix[k][0]) + '</span><span class="c56">' + esc(gsix[k][1]) + "</span></li>"; }).join("") + "</ul></section>" : "");
    if (R && W) {   // the other grinders' numbers for this recipe, worked out by the app once the recipe is set
      var key = [n.brewer, n.dose, n.goal, n.method, n.gval].join("|");
      if (gsix.__k !== key) { gsix = { __k: key }; setTimeout(function () {
        SIX.forEach(function (k) { var m = O.mills.filter(function (x) { return x[0] === k; })[0]; if (!m) return;
          try { var r = W.bagPage(X, { brewer: n.brewer, dose: n.dose, goal: n.goal, method: picked.method ? n.method : "", mill: k }); if (r && r.num) gsix[k] = [m[1], (r.num.gval || r.num.grind) + (/clicks?/i.test(r.num.glbl || "") ? " clicks" : "")]; } catch (e) {} });
        try { W.bagPage(X, { brewer: n.brewer, dose: n.dose, goal: n.goal, method: picked.method ? n.method : "", mill: n.mill }); } catch (e) {}
        if (gsix.__k === key) nw(R); }, 0); }
    }
    nw.last = R;
  }
  if (NEW) {
    cp.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("#cpNew button"); if (!b) return;
      var t = b.getAttribute("data-t"), card = q("#cpNew", cp), view = function () { requestAnimationFrame(function () { var y = card.getBoundingClientRect().top + scrollY - 66; if (y < scrollY || card.getBoundingClientRect().bottom > innerHeight) scrollTo({ top: y, behavior: "smooth" }); }); };
      var redo = function () { nw(nw.last || null); };
      if (t === "change") { open = "change"; go(); redo(); view(); return; }
      if (t === "done") { open = ""; card.removeAttribute("data-all"); card.removeAttribute("data-mall"); redo(); view(); return; }
      if (t === "dial") { open = open === "dial" ? "" : "dial"; go(); redo(); return; }
      if (t === "dose") { open = open === "dose" ? "" : "dose"; go(); redo(); if (open) view(); return; }
      if (t === "allb") { card.setAttribute("data-all", card.getAttribute("data-all") === "1" ? "0" : "1"); redo(); return; }
      if (t === "allm") { card.setAttribute("data-mall", "1"); redo(); return; }
      if (t === "allg") { card.setAttribute("data-gall", card.getAttribute("data-gall") === "1" ? "0" : "1"); redo(); return; }
      if (t === "unit") { UNIT = UNIT === "F" ? "C" : "F"; try { localStorage.setItem("goccio.unit", UNIT); } catch (e) {} redo(); return; }
      if (t === "start") { BR = { t0: Date.now(), paused: 0, at: 0, fix: "", tries: BR ? BR.tries : 0 }; open = "brew"; redo(); view(); tick(); return; }
      if (t === "pause") { if (BR.at) { BR.paused += Date.now() - BR.at; BR.at = 0; tick(); } else BR.at = Date.now(); redo(); return; }
      if (t === "stop") { clearTimeout(BR.tm); open = ""; redo(); view(); return; }
      if (t === "sour" || t === "bitter") { BR.fix = t; redo(); return; }
      if (t === "right") { open = "done"; redo(); return; }
      if (t === "again") { BR.tries++; BR.fix = ""; open = ""; redo(); view(); return; }
      if (t === "share") { var u = location.href.split("#")[0], say = (X.roaster ? X.roaster + ": " : "") + (X.name || "") + ", dialled in on Goccio";
        if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { navigator.share({ title: X.name || "Goccio", text: say, url: u }); } catch (e) {} return; }
        try { navigator.clipboard.writeText(u); } catch (e) {} BR.shared = 1; redo(); return; }
      if (t === "back") { BR = null; open = ""; redo(); view(); return; }
      var v;
      if ((v = b.getAttribute("data-b")) != null) { var B0 = brewer(v); if (B0) cur.dose = B0[3]; return pick("brewer", v); }
      if ((v = b.getAttribute("data-m")) != null) { open = ""; card.removeAttribute("data-gall"); redo(); view(); return pick("mill", v); }
      if ((v = b.getAttribute("data-d")) != null) { view(); return pick("dose", v); }
      if ((v = b.getAttribute("data-g")) != null) return pick("goal", v);
      if ((v = b.getAttribute("data-me")) != null) return pick("method", v);
    });
  }

  // (06/12/2026) the pickers' lists come with the page (window.__CPO, written at publish): the lines look whole before the app is loaded
  if (window.__CPO && !O) try { O = window.__CPO; rows(false); } catch (e) { O = null; }
  brewLink(); if (NEW) { topCard(); nw(null); }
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
  /* (06/12/2026) "speed it up to the max": the recipe is already on the page, so the app (about 1 MB) is fetched only when it's needed: at once
     for someone who has used Goccio here before (their own kit comes with it), otherwise at the first touch on the recipe or a key, or once
     the phone has been idle a few seconds. Someone who reads and leaves never downloads it */
  var started = false, go = function () { if (started) return; started = true; ["pointerdown", "touchstart", "keydown", "mouseover"].forEach(function (ev) { rec.removeEventListener(ev, go, true); }); removeEventListener("keydown", go, true); start(); };
  var known = false; try { for (var i = 0; i < localStorage.length; i++) if (/^(v60|goccio)\./.test(localStorage.key(i) || "")) { known = true; break; } } catch (e) {}
  if (known) go();
  else {
    ["pointerdown", "touchstart", "keydown", "mouseover"].forEach(function (ev) { rec.addEventListener(ev, go, { capture: true, passive: true }); });
    addEventListener("keydown", go, true);
    var idle = function () { if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 2000 }); else go(); };
    if (document.readyState === "complete") setTimeout(idle, 4000); else addEventListener("load", function () { setTimeout(idle, 4000); });
  }
})();
