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
    set("time", n.lo === n.hi ? mmss(n.lo) : mmss(n.lo) + " – " + mmss(n.hi));
    var dl = q(".sec.why dl", cp);
    if (dl && R.why && R.why.length) dl.innerHTML = R.why.map(function (w) { return "<div><dt>" + esc(w[0]) + "</dt><dd>" + esc(w[1]) + "</dd></div>"; }).join("");
    var how = q(".sec.pour .how", cp); if (how) { how.textContent = R.how || ""; how.hidden = !R.how; }
    var tb = q(".sec.pour tbody", cp);
    if (tb && R.pours && R.pours.length) tb.innerHTML = R.pours.map(function (p) { return '<tr><td class="at">' + esc(p[0]) + '</td><td class="to">' + esc(p[1]) + "</td><td>" + esc(p[p.length - 1]) + "</td></tr>"; }).join("");
    rows(smooth); brewLink(); try { kitSet(); } catch (e) {}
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

  /* (06/12/2026) "show it to me on one coffee": with ?try, Brew plays the brew here, under the coffee, from the page's own pours: no trip
     home, no wait for the list. The recipe folds away while it runs; Stop brings it back */
  if (/[?&]try\b/.test(location.search)) (function () {
    var bar = (q(".cp-acts a.sb") || q(".bar a.sb")), h1 = q("h1.nm", cp); if (!bar || !h1) return;
    var st = document.createElement("style");
    st.textContent = ".cpb{margin-top:8px}.cpb .acts button{align-self:center}.cpb .k{margin:0 0 2px;color:var(--muted);font-size:var(--fs-s)}.cpb .big{margin:0;font:500 38px/.98 var(--sans,inherit);letter-spacing:-.01em}"
      + ".cpb .ln{margin:8px 0 0;color:var(--muted);font-size:var(--fs-s);line-height:1.35}.cpb .segs{display:flex;gap:4px;margin:18px 0 8px}.cpb .segs i{flex:1;height:6px;border-radius:3px;background:color-mix(in srgb,var(--ink) 14%,transparent);overflow:hidden}"
      + ".cpb .segs i b{display:block;height:100%;width:0;background:var(--hl);border-radius:3px}.cpb .clk{display:flex;justify-content:space-between;color:var(--muted);font-size:var(--fs-s)}.cpb .clk b{color:var(--ink);font-weight:500;font-variant-numeric:tabular-nums}"
      + ".cpb .acts{display:flex;gap:8px;margin:18px 0 0;flex-wrap:wrap}.cpb .acts button{height:43px;padding:0 18px;border:0;border-radius:50px;font:500 var(--fs-s)/1 var(--sans,inherit);color:var(--ink);background:color-mix(in srgb,var(--pill) 88%,transparent);cursor:pointer}"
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
    bar.addEventListener("click", function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (!box) open(); else stop(); }, true);   /* Brew opens the timer; the red × it becomes closes it, as on the list */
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
  /* (06/12/2026) "your kit" for someone who has used Goccio here before (shown with ?try for now): Brewer and Grinder fold into one pill,
     "Hario V60, C40", the recipe's numbers straight under it; a tap opens the two lines, as the kit pill does in the app */
  var kitPill = null;
  function kitName() { var B = brewer(cur.brewer), M = null; for (var i = 0; O && i < O.mills.length; i++) if (O.mills[i][0] === cur.mill) M = O.mills[i];
    var m = M ? String(M[1]).replace(/^Comandante\s+/, "") : ""; return (B ? B[1] : "") + (m ? ", " + m : ""); }
  function kitSet() { if (kitPill) kitPill.querySelector("span").textContent = kitName(); }
  if (/[?&]try\b/.test(location.search)) (function () {
    var known = false; try { for (var i = 0; i < localStorage.length; i++) if (/^(v60|goccio)\./.test(localStorage.key(i) || "")) { known = true; break; } } catch (e) {}
    if (!known && !/[?&]kit\b/.test(location.search)) return;
    var br = q('[data-k="brewer"]', cp); if (!br) return;
    var st = document.createElement("style");
    st.textContent = ".cp-kit{display:flex;align-items:center;justify-content:space-between;width:100%;height:43px;margin:0 0 18px;padding:0 15.5px 0 18px;border:0;border-radius:50px;background:color-mix(in srgb,var(--pill) 88%,transparent);color:var(--ink);font:500 var(--fs-s)/1 var(--sans,inherit);cursor:pointer}"
      + ".cp-kit::after{content:\"\";width:12px;height:12px;background:currentColor;-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='%23000' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2.5 4.5 6 8l3.5-3.5'/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='%23000' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2.5 4.5 6 8l3.5-3.5'/%3E%3C/svg%3E\") center/contain no-repeat;transition:transform .2s}"
      + ".cp-kit.open::after{transform:rotate(180deg)}.cpr.kit-shut [data-k=brewer],.cpr.kit-shut [data-k=mill]{display:none!important}";
    document.head.appendChild(st);
    kitPill = document.createElement("button"); kitPill.type = "button"; kitPill.className = "cp-kit"; kitPill.innerHTML = "<span></span>";
    br.before(kitPill); rec.classList.add("kit-shut");
    kitPill.addEventListener("click", function () { var shut = rec.classList.toggle("kit-shut"); kitPill.classList.toggle("open", !shut); if (!shut) [].forEach.call(cp.querySelectorAll(".opt"), function (b) { place(b, false); }); });
    kitSet();
  })();
  // (06/12/2026) the pickers' lists come with the page (window.__CPO, written at publish): the lines look whole before the app is loaded
  if (window.__CPO && !O) try { O = window.__CPO; rows(false); } catch (e) { O = null; }
  try { kitSet(); } catch (e) {}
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
