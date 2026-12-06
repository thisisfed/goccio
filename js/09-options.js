  // ---------- options ----------
  // switching brewer keeps each brewer's own last dose
  function setBrewer(v) {
    try { if (state.bag && state.bag.url && BREWERS[v] && v !== brewerOf(state)) setTimeout(() => countUse("open"), 0); } catch (e) {}   // the recipe now open is this brewer's
    const old = brewerOf(state);
    // the brewers you've used come first in the Brewer row next time; the rest sit behind the +
    try { let ch = false; [old, v].forEach((k) => { if (k && k !== "cold" && BREWERS[k] && !BREWERS[k].cup && !gear.brewers.includes(k)) { gear.brewers.push(k); ch = true; } }); if (ch) localStorage.setItem(GEAR_KEY, JSON.stringify(gear)); } catch (e) {}
    state.doses = { ...(state.doses || {}), [old]: state.dose };
    state.brewer = v;
    const B = BREWERS[v], d = state.doses[v];
    state.dose = window.doseFits(B, d) ? d : B.dose;
    // a coffee open in the list: the list waits until it's closed, or its re-sort for the new brewer takes the open coffee away (28/11/2026)
    if (brewIn && document.querySelector(".item.brewing")) { window.__shelfStale = true; return; }
    if (state.goal === "tea" && !TEA_OK.has(v) && !TEA_DIL.has(v)) state.goal = "light";
    renderShelfV(); renderShelf();
  }
  // Cup is the choice people have a view on, so it sits in the open; the dose is set on the recipe itself, with − and +
  // Hot or Iced is a summer question: May to September, or November to March south of the equator (told by the time zone). The rest of the year the recipe is hot
  // (03/12/2026: was March to August, and March is early for ice in London)
  const SUMMER = (() => { const m = new Date().getMonth(); let south = false;
    try { south = /^(?:Australia|Antarctica)\/|^Pacific\/(?:Auckland|Chatham|Fiji)|^America\/(?:Sao_Paulo|Argentina|Buenos_Aires|Santiago|Montevideo|Asuncion|La_Paz|Lima)|^Africa\/(?:Johannesburg|Maputo|Windhoek|Harare|Gaborone|Lusaka|Maseru|Mbabane)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) {}
    return south ? m >= 10 || m <= 2 : m >= 4 && m <= 8; })();
  /* (03/12/2026) "Expose Rao, Onyx, CAFEC, Winton and Hedrick": the V60 and the NEO have a Method row again. The method that is best for this
     coffee comes first with a Best tag and is what you get until you pick another; a method you pick holds for that coffee on that brewer and
     goes back to the best one with the next coffee */
  const optsMain = (cupOnly) => {
    methodGuard();
    const b = brewerOf(state), B = BREWERS[b], teaOn = state.goal === "tea" && teaAvail(b);
    return [
      /* (03/12/2026) Hot or Iced and the Method are lines in the recipe itself now, under the Cup (see pickLine): as rows here they sat on top of
         the "Recipe" title, which is pulled up under the coffee's name, and a coffee opened from the list never showed them at all */
      /* no Hot / Cold brew choice on the French press (29/11/2026): the press is the press */
      (() => { if (brewerOf(state) !== "aero" && state.aeroWay !== "standard") state.aeroWay = "standard"; if (!cupsFor(state).includes(state.goal)) state.goal = "light";   /* the cup is yours to pick again (28/11/2026), among those that suit this coffee */ if (!SUMMER && state.serve === "iced" && !document.documentElement.classList.contains("gd-set")) state.serve = "hot";   /* (02/12/2026) an iced brew asked for in the chat is brewed in any month */ return null; })(),
    ].filter(Boolean).filter((o) => (o.key === "goal") === !!cupOnly);
  };
  const OPTS_MORE = [
    { key: "process", label: "Process", items: [["washed", "Washed"], ["natural", "Natural"], ["honey", "Honey"], ["anaerobic", "Anaerobic"], ["cofer", "Co-ferment / Infused"], ["decaf", "Decaf"], ["unsure", "Unknown"]] },
    { key: "roast", label: "Roast level", items: [["vlight", "Very light"], ["light", "Light"], ["medium", "Medium"], ["mdark", "Medium-dark"], ["dark", "Dark"], ["unsure", "Unknown"]] },
  ];
  // process and roast chips: your pick, else what the bag says, else Unknown. Re-marked on every render, so typing a coffee picks them
  // Tea-like is offered only for brewers with paper and coffees it suits (see teaFits); otherwise the cup falls back to Light & sweet
  const teaAvail = (b) => (TEA_OK.has(b) || TEA_DIL.has(b)) && teaFits({ roast: pickedOf("roast"), process: pickedOf("process") });
  const pickedOf = (k) => state[k] !== "auto" ? state[k] : (resolved(state)[k] || "unsure");
  function markPicked() {
    if (state.goal === "tea" && !teaAvail(brewerOf(state))) { state.goal = "light"; saveState(); renderAllOpts(); } ["process", "roast"].forEach((k) => { const v = pickedOf(k);
    document.querySelectorAll(`[id^="o-${k}-"]`).forEach((b) => { if (!b.classList.contains("rp-go")) b.setAttribute("aria-pressed", String(b.id === `o-${k}-${v}`)); }); });
    const rr = $("lab-roast"), sc = rr && rr.parentNode.querySelector(".rp-go"); if (sc) sc.classList.toggle("off", pickedOf("roast") !== "unsure"); }
  function renderOpts(boxId, list) {
    const box = $(boxId); box.innerHTML = "";
    list.forEach((o) => {
      const row = document.createElement("div"); row.className = "opt";
      const lab = document.createElement("span"); lab.textContent = o.label; lab.id = "lab-" + o.key;
      const g = document.createElement("div"); g.className = "chips"; g.setAttribute("role", "group"); g.setAttribute("aria-labelledby", lab.id);
      o.items.forEach(([v, t]) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = t; b.id = `o-${o.key}-${v}`;
        // process and roast: what the bag says is picked for you; nothing stated, Unknown
        b.setAttribute("aria-pressed", String((o.cur ? o.cur() : o.key === "process" || o.key === "roast" ? pickedOf(o.key) : state[o.key]) === v));
        b.onclick = () => { if (o.on) o.on(v); else state[o.key] = v; if (o.key === "roast") state.roastPhoto = null; saveState(); renderAllOpts(); render(); };
        if (o.key === "goal" && v === "tea") b.insertAdjacentHTML("beforeend", `<span class="beta">Beta</span>`);
        if (o.key === "method" && v === "g:tea") b.insertAdjacentHTML("beforeend", `<span class="beta">Beta</span>`);
        if (o.key === "method" && v === o.best) b.insertAdjacentHTML("beforeend", `<span class="beta">${LANG === "it" ? "Migliore" : "Best"}</span>`);   // kept because it looks good, not because it's unfinished
        g.appendChild(b);
      });
      if (o.key === "brewer" && (brewAll || brewerHidden())) {   // + for every brewer, − to fold back, like My equipment's See all
        g.insertAdjacentHTML("beforeend", `<button type="button" class="chip gear-more" aria-expanded="${brewAll}" aria-label="${brewAll ? "Fewer brewers" : "See all brewers"}">${brewAll ? `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>` : `${plusN(Object.keys(BREWERS).filter((k) => k !== "cold").length - brewerItems().length)}`}</button>`);
        g.lastElementChild.onclick = () => { brewAll = !brewAll; renderAllOpts(); }; }
      if (o.key === "roast") { g.insertAdjacentHTML("beforeend", PHOTO_CHIP); const sc = g.querySelector(".rp-go"); sc.onclick = () => beanScan("rpMsgOpts"); sc.classList.toggle("off", pickedOf("roast") !== "unsure"); }   // Scan the beans only while the roast is Unknown
      row.append(lab, g); box.appendChild(row);
      if (o.key === "roast") { const m = document.createElement("div"); m.id = "rpMsgOpts"; m.className = "rp-msg"; row.appendChild(m); paintPhoto(m); }   // in the row, under its pills
    });
  }
  // the Brewer row: Cupping (everyone can cup) and the brewers in My equipment, plus the one in use; every brewer while My equipment has none
  const ownBrewers = () => { try { return gear.brewers; } catch (e) { return []; } };
  // with My equipment empty, the common ones (V60, AeroPress, French Press, Espresso, Moka) and the one in use; + shows every brewer
  const BREW_SHORT = ["v60", "aero", "press", "espresso", "moka"];
  var brewAll = false;
  const brewerItems = () => { const own = ownBrewers(), cur = brewerOf(state) === "cold" ? "press" : brewerOf(state), few = own.length ? own : BREW_SHORT;
    const all = Object.entries(BREWERS).filter(([k]) => k !== "cold");
    const short = all.filter(([k, x]) => x.cup || few.includes(k) || k === cur);
    return (brewAll || short.length === all.length ? all : short).slice().sort((a, b) => (a[1].cup ? 1 : 0) - (b[1].cup ? 1 : 0)).map(([k, x]) => [k, x.name]); };   // cupping last: few people cup at home
  const brewerHidden = () => Object.keys(BREWERS).filter((k) => k !== "cold").length > brewerItems().length;
  // Adjust: Serve, Cup, Method and Water folded away, the line beside it saying what's set
  function adjSum() { const box = $("adjOpts"), out = $("adjSum"); if (!box || !out) return;
    const picks = [...box.querySelectorAll(".opts .chip[aria-pressed=true]")].map((b) => b.textContent.replace(/Beta$/, "").trim());
    const SHORT = { "Best for this coffee": "Best fit", "Il migliore per questo caffè": "Il migliore" };
    out.innerHTML = sumBits(picks.map((t) => SHORT[t] || t)); }
  // what a fold is set to, beside its title: each choice starts with a capital and stands apart from the next by a space, no commas
  function sumBits(list) { return list.filter(Boolean).map((t) => `<span class="sum-b">${esc(String(t).charAt(0).toUpperCase() + String(t).slice(1))}</span>`).join(" "); }
  const renderAllOpts = () => { renderOpts("opts-kit", [{ key: "brewer", label: "Brewer", items: brewerItems(), on: setBrewer, cur: () => { try { if (suAfter) return ""; } catch (e) {} return brewerOf(state) === "cold" ? "press" : brewerOf(state); } }]); renderOpts("opts-main", optsMain()); { const b = brewerOf(state), B = BREWERS[b]; renderOpts("opts-dose", optsMain(true)); } adjSum(); renderOpts("opts-more", OPTS_MORE);
    { const box = $("adjOpts"); if (box) box.hidden = !$("opts-main").querySelector(".chip, select, input"); if (box) box.open = true; } };   // nothing to adjust (cupping): no Adjust line

  // the recipe section only exists once there's a full recipe; until then go to the questions
  // jumping to a section: straight there, its top rule just under the top bar, then checked again while the page settles
  // (the coffee list's filter bar changes height as it sticks or unsticks, which used to leave a smooth scroll short or long).
  // Touching, scrolling or a key press stops the checks, so it never fights you
  let jumpGen = 0;
  // while a jump glides, the coffee list's filter bar stays put: it doesn't stick under the top bar or fold to the
  // small selects on the way past, so nothing pops in and out under the bar. It takes its real state again on landing
  const endJump = () => { const html = document.documentElement; if (!html.classList.contains("jumping")) return; html.classList.remove("jumping"); if (window.syncShelfBar) syncShelfBar(); };
  ["wheel", "touchstart", "keydown"].forEach((ev) => addEventListener(ev, () => { jumpGen++; endJump(); }, { passive: true }));
  // a smooth glide that aims at where the section is on every frame, not where it was when you tapped,
  // so the filter bar changing height halfway through only bends the path and the landing stays exact
  var wbOpen = false;
  function jumpTo(el, center) {
    if (el && el.id === "coffee" && el.hidden) { wbOpen = true; el.hidden = false; try { window.syncSecs && syncSecs(); } catch (e) {} }   // asked for: there from now on
    if (el && document.documentElement.classList.contains("brew-in") && el.offsetParent === null && !el.closest(".item.brewing")) { if (brewDone) { brewIn = false; brewHome(); brewKeep = null; softShut = true; } else brewShut(); }   // it's behind the open coffee: fold that first. A brew just ended (to the Journal): the coffee stays chosen until it's logged, so the log adjusts this coffee's recipe
    if (!el) return; const gen = ++jumpGen, html = document.documentElement;
    try { window.__holdSec && el.id && window.__holdSec(el.id); } catch (e) {}   // the menus show where you're going from the tap, not once you're there
    // the coffee filter bar keeps one shape for the whole jump, so nothing changes size on the way and the target stays put.
    // Passing through the list it stays stuck under the top bar with its dropdowns, as when you scroll; it opens up again on landing
    const tools = document.querySelector(".shelf-tools"), list = $("shelf");
    if (tools && list) {
      html.classList.add("jumping");
      const lt = list.getBoundingClientRect().top, fold = !!tools._always;
      if (tools.classList.contains("compact") !== fold) {
        tools.classList.toggle("compact", fold);
        const d = list.getBoundingClientRect().top - lt;   // the list moved: if that happened above the screen, hold the page still
        if (d && lt < 0) { const sb = html.style.scrollBehavior; html.style.scrollBehavior = "auto"; window.scrollTo(0, scrollY + d); html.style.scrollBehavior = sb; }
      }
    }
    const aim = () => { const top = document.querySelector(".top"), h = top ? top.getBoundingClientRect().height : 49, r = el.getBoundingClientRect();
      // a target can ask for room under the bar (scroll-margin-top). Not a section: its margin is the top bar itself (for the
      // browser's own anchor jumps), which the line below already allows for, so counting it twice landed a bar's height short
      const gap = el.matches("section.sec") ? 0 : parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      // the coffee list (27/11/2026): it lands exactly as it looks when you scroll there yourself. The day's heading sits stuck under
      // the top bar, its line where it always is, and the first coffee starts right on that line, nothing half hidden, not a pixel off
      /* (05/12/2026) "Space under the horizontal menu always the same, and no overlapping": with the kinds row there, the list lands with the row
         stuck at the top and its first thing (a note, the count or the first coffee) 8 px under it, as it sits when the page is at the top */
      /* (06/12/2026) "Gap on top of world title too big, 8 px": the map lands with its title 8 px under the stuck kinds row, as a list's first coffee */
      if (el.id === "shelves" && !center && html.classList.contains("map-on")) { const ct = $("coTabs"), ms = document.querySelector(".map-view .mp-say"); if (ct && ct.offsetHeight && ms && ms.offsetHeight && getComputedStyle(ct).position === "sticky")
        return Math.max(0, Math.min(html.scrollHeight - innerHeight, Math.round(ms.getBoundingClientRect().top + scrollY - ((parseFloat(getComputedStyle(ct).top) || 0) + ct.offsetHeight + 8)))); }
      if (el.id === "shelves" && !center && !html.classList.contains("ro-page")) { const ct = $("coTabs"); if (ct && ct.offsetHeight && getComputedStyle(ct).position === "sticky") {
        const n = ["askNote", "fyNote", "followNote", "shelfMeta"].map($).find((e) => e && !e.hidden && e.offsetHeight), f = [...document.querySelectorAll("#shelf article.item")].find((e) => e.offsetHeight);   // measured from the first coffee: a note can be stuck itself
        if (f) return Math.max(0, Math.min(html.scrollHeight - innerHeight, Math.round(f.getBoundingClientRect().top + scrollY - ((parseFloat(getComputedStyle(ct).top) || 0) + ct.offsetHeight + (n ? 8 + n.offsetHeight + 8 : 8))))); } }
      if (el.id === "shelves" && !center) { const it = document.querySelector("#shelf .item"); if (it) {
        let g = [...document.querySelectorAll("#shelf .day-g")].filter((x) => x.compareDocumentPosition(it) & Node.DOCUMENT_POSITION_FOLLOWING).pop();   // a search's results have no day heading: their note at the top shows, as before
        let base = h; const tl = document.querySelector(".shelf-tools"); if (tl && tl.offsetHeight && getComputedStyle(tl).position === "sticky") base = Math.max(base, (parseFloat(getComputedStyle(tl).top) || h) + tl.offsetHeight);
        if (g && g.offsetHeight && getComputedStyle(g).position === "sticky") base = (parseFloat(getComputedStyle(g).top) || base) + g.offsetHeight; else g = null;
        // a search's results: the list's top line lands on the top bar's own line, so the two read as one and the note sits under it
        if (!g || html.classList.contains("ro-page")) { g = null; const sh = document.querySelector("#shelves > .sec-head"); if (sh && sh.getBoundingClientRect().height) { const pl = document.querySelector(".hero .wm-more"), pb = pl && pl.getBoundingClientRect().height ? Math.ceil(pl.getBoundingClientRect().bottom + scrollY - h) + 1 : 0;   /* (04/12/2026) "a pixel of the top pills still shows on the roaster page": the hero's pills end half a pixel under the bar: scrolled till they are under it */
          return Math.max(0, Math.min(html.scrollHeight - innerHeight, Math.max(pb, Math.round(sh.getBoundingClientRect().top + scrollY - (html.classList.contains("ro-page") && document.querySelector("#askForm .ask-box") ? document.querySelector("#askForm .ask-box").getBoundingClientRect().bottom + 8 : h - 1))))); } }
        if (g) return Math.max(0, Math.min(html.scrollHeight - innerHeight, Math.round(it.getBoundingClientRect().top + scrollY - base))); } }
      return Math.max(0, Math.min(html.scrollHeight - innerHeight, Math.round(center ? r.top + scrollY - (innerHeight - r.height) / 2 : r.top + scrollY - (h - 3) - gap))); };
    const put = (y) => { const sb = html.style.scrollBehavior; html.style.scrollBehavior = "auto"; window.scrollTo(0, y); html.style.scrollBehavior = sb; };
    const land = () => { if (gen !== jumpGen) return; endJump(); if (Math.abs(aim() - scrollY) > 1) put(aim());
      setTimeout(() => { if (gen === jumpGen && Math.abs(aim() - scrollY) > 1) put(aim()); }, 250); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(aim() - scrollY) < 2) { put(aim()); land(); return; }
    // the browser's own smooth scroll does the glide (the top bar stays rock still on iPhone, which a scripted glide can't promise).
    // Nothing changes size on the way, so the target set now is still right on arrival; one check once the page has stopped
    window.scrollTo({ top: aim(), behavior: "smooth" });
    let last = scrollY, still = 0; const t0 = performance.now();
    const watch = () => { if (gen !== jumpGen) return;
      still = Math.abs(scrollY - last) < 0.5 ? still + 1 : 0; last = scrollY;
      if ((still >= 6 && performance.now() - t0 > 150) || performance.now() - t0 > 2500) land(); else requestAnimationFrame(watch); };
    requestAnimationFrame(watch); }
  function goRecipe() { const t = !$("recipe").hidden ? $("recipe") : !$("need").hidden ? $("need") : $("coffee"); jumpTo(t, t.id === "need"); }
  function build(scroll) {
    const t = $("coffeeIn").value.trim();
    const fresh = t !== state.text;
    if (fresh) { beanCard = null; state.bag = null; state.process = "auto"; state.roast = "auto"; state.roastPhoto = null; state.listProc = null; }   // new coffee: forget old answers
    state.text = t; if (fresh) renderAllOpts(); saveState(); render(); markPicked();
    if (t && fresh) store.set("v60.last", { text: t });
    if (scroll !== false) goRecipe();
  }

  // ---------- your own numbers ("custom"): change any number, kept on this device for this coffee, brewer and method ----------
  // Stored absolute (clicks in C40 clicks, °C, water as a ratio to the dose, pours as time + share of the water) so the
  // dose pills still scale it. The site's roast, process and journal tweaks don't touch it; the journal only suggests.
  prefs.mine = prefs.mine && typeof prefs.mine === "object" ? prefs.mine : {};
  let editing = false;
  // keyed by the method you picked ("Best for this coffee" can switch method with the dose); pours only carry over on the same method
  const mOf = (r) => r.brewer === "aero" ? "aero-" + (state.aeroWay || "standard") : r.m;
  const mineKey = (r) => r && r.key ? r.key + "|" + (r.brewer === "v60" || r.brewer === "neo" ? (state.method || "best") : mOf(r)) : null;
  const clicksFor = (v) => { const G = mill(); if (isC40()) return v; if (v < G.a && G.es != null) return 10 + (v - G.es) * 5 / (G.a - G.es);
    return v <= G.b || G.fp == null ? 15 + (v - G.a) * 10 / (G.b - G.a) : 25 + (v - G.b) * 15 / (G.fp - G.b); };
  function withMine(r) {
    const k = mineKey(r), M = k && prefs.mine[k];
    if (!M) return r;
    const x = { ...r, mine: true, auto: { clicks: r.clicks, temp: r.temp, water: r.water, lo: r.lo, hi: r.hi }, pc: { clicks: 0, temp: 0, ratio: 0 }, learn: null };
    if (M.clicks != null) x.clicks = isC40() ? Math.round(M.clicks) : M.clicks;
    if (M.temp != null && r.temp != null) x.temp = M.temp;
    if (M.ratio != null && r.brewer !== "moka") { x.water = r.kind === "shot" ? Math.round(r.dose * M.ratio) : g5(r.dose * M.ratio); x.ratio = Math.round(M.ratio * 10) / 10; }
    const f = x.water / r.water, r10 = (v) => Math.round(v * 10) / 10;
    const same = !M.m || M.m === mOf(r);
    if (same && Array.isArray(M.steps) && M.steps.length) {   // your own list of steps: added, removed, your words
      x.pours = M.steps.map((q, i) => q.act ? { t: r.kind === "steps" ? i : q.t || 0, act: true, lbl: q.lbl || "Step", note: q.note || "", dur: q.dur || 10 }
        : { t: q.t || 0, x: r10((q.f || 0) * x.water), to: Math.round((q.f || 0) * x.water), note: q.note || "", dur: q.dur || 10 });
    } else {
      const P = same ? M.pours || [] : [];
      x.pours = r.pours.map((p, i) => { const q = P[i] || {}, n = { ...p };
        if (q.t != null && r.kind !== "steps") n.t = q.t;
        if (!p.act) { n.x = r10(q.f != null ? q.f * x.water : p.x * f); n.to = Math.round(n.x); }
        return n; });
    }
    const last = [...x.pours].reverse().find((p) => !p.act); if (last) { last.x = x.water; last.to = x.water; }
    x.pours.forEach((p, i) => { const nx = x.pours[i + 1]; if (nx && nx.t > p.t) p.dur = Math.max(3, Math.min(p.dur, nx.t - p.t)); });
    if (M.lo != null && M.hi != null && (r.kind === "pour" || r.kind === "shot")) { x.lo = M.lo; x.hi = M.hi; }
    if (r.bev != null) { x.bev = r.kind === "shot" ? x.water : x.water - x.dose * 2.1; x.yieldG = Math.round(x.bev); if (r.ey) x.tds = r.ey.map((e) => (e / 100) * x.dose / x.bev * 100); }
    return x;
  }
  /* (03/12/2026) "If the roaster offers their recipe give it as an option in chat… follow exact inputs by roaster": picked in the chat
     (state.useRo, the coffee's address), the roaster's numbers replace Goccio's: their dose (set before), their water or ratio, their
     temperature, their grind (C40 clicks as written when no other grinder is named, or their microns, or their words) and their time.
     The pours keep Goccio's shape, scaled to their water. Another coffee, or a brewer their recipe isn't for: Goccio's again */
  function roTime(t) { const s = String(t || ""), sec = (x) => { const m = /(\d+):(\d{2})/.exec(x); if (m) return +m[1] * 60 + +m[2]; const n = /(\d+(?:\.\d+)?)\s*(min|m\b|s|sec)/i.exec(x); return n ? Math.round(+n[1] * (/^m/i.test(n[2]) ? 60 : 1)) : null; };
    const parts = s.split(/\s*[–-]\s*|\s+to\s+/).map(sec).filter((x) => x != null); return parts.length ? [Math.min(...parts), Math.max(...parts)] : null; }
  function withRo(r) {
    const u = state.useRo, b = state.bag; if (!u || !r || !b || b.url !== u) return r;
    const row = (typeof shelf !== "undefined" ? shelf : []).find((x) => x.url === u), rr = row && roRecMatch(row, r.brewer); if (!rr) return r;
    const x = { ...r, ro: true, auto: { clicks: r.clicks, temp: r.temp, water: r.water, lo: r.lo, hi: r.hi } };
    const ratio = rr.dose && rr.water ? rr.water / rr.dose : rr.ratio || (rr.per_l ? 1000 / rr.per_l : null);
    if (ratio && r.brewer !== "moka") { x.water = rr.dose === r.dose && rr.water ? rr.water : Math.round(r.dose * ratio); x.ratio = Math.round(ratio * 10) / 10; }
    if (rr.temp && r.temp != null) x.temp = rr.temp;
    const GW = { "extra-fine": 8, fine: 14, "medium-fine": 19, medium: 23, "medium-coarse": 28, coarse: 34 };
    const c40 = rr.clicks && (!rr.grinder || /comm?and?ante|c40/i.test(rr.grinder)) ? rr.clicks : rr.grind_um ? Math.round(rr.grind_um / 30) : rr.grind && GW[rr.grind] && r.kind !== "shot" ? GW[rr.grind] : null;
    if (c40 && r.clicks != null) x.clicks = c40;
    const tt = roTime(rr.time); if (tt && (r.kind === "pour" || r.kind === "shot")) { x.lo = tt[0] === tt[1] ? Math.max(0, tt[0] - 10) : tt[0]; x.hi = tt[0] === tt[1] ? tt[1] + 10 : tt[1]; }
    if (x.water !== r.water && Array.isArray(r.pours)) { const f = x.water / r.water, r10 = (v) => Math.round(v * 10) / 10;
      x.pours = r.pours.map((p) => p.act ? { ...p } : { ...p, x: r10(p.x * f), to: Math.round(p.x * f) });
      const last = [...x.pours].reverse().find((p) => !p.act); if (last) { last.x = x.water; last.to = x.water; }
      if (r.bev != null) { x.bev = r.kind === "shot" ? x.water : x.water - x.dose * 2.1; x.yieldG = Math.round(x.bev); if (r.ey) x.tds = r.ey.map((e) => (e / 100) * x.dose / x.bev * 100); } }
    return x; }
  function applyToMine(r, d) {
    const k = mineKey(r), M = k && prefs.mine[k]; if (!M) return;
    if (d.clicks) M.clicks = (M.clicks ?? r.clicks) + d.clicks;
    if (d.temp && r.temp != null) M.temp = clamp((M.temp ?? r.temp) + d.temp, 60, 100);
    if (d.ratio && r.brewer !== "moka") M.ratio = r.kind === "shot" ? clamp((M.ratio ?? r.water / r.dose) + d.ratio * 0.5, 1.2, 4) : clamp((M.ratio ?? r.water / r.dose) + d.ratio, 2, 25);
    savePrefs(); render();
  }
  function renderMine(r) {
    const bar = $("mineBar"), ed = $("mineEd"), k = mineKey(r);
    $("whyBox").hidden = !!k && (editing || !!r.mine);   // your own numbers: the reasons were for the suggested recipe
    if (!k) { bar.innerHTML = ""; ed.hidden = true; if ($("mUse")) $("mUse").hidden = true; return; }
    bar.innerHTML = editing ? "" : r.mine
      ? `<span class="mine-tag">Custom numbers</span><button type="button" class="chip" id="mEdit">Edit</button><button type="button" class="chip" id="mReset">Use the suggested recipe</button>`
      : "";
    { const sh = document.querySelector("#recipe .share"); let ub = $("mUse");   // not customised: the way in sits with Copy recipe and Share link
      if (!ub && sh) { sh.insertAdjacentHTML("afterbegin", `<button class="btn" id="mUse" type="button">Use my own recipe</button>`); ub = $("mUse"); }
      if (ub) { ub.hidden = editing || !!r.mine; ub.onclick = () => { editing = true; render(); requestAnimationFrame(() => { const top = document.querySelector(".top"), h = top ? top.getBoundingClientRect().height : 0;
        window.scrollTo({ top: $("mineEd").getBoundingClientRect().top + scrollY - h - 12, behavior: "smooth" }); }); }; } }
    if ($("mEdit")) $("mEdit").onclick = () => { editing = true; render(); requestAnimationFrame(() => { const top = document.querySelector(".top"), h = top ? top.getBoundingClientRect().height : 0;
      window.scrollTo({ top: $("mineEd").getBoundingClientRect().top + scrollY - h - 12, behavior: "smooth" }); }); };
    if ($("mReset")) $("mReset").onclick = () => { delete prefs.mine[k]; savePrefs(); render(); };
    ["specs", "tech", "startBrew"].forEach((id) => $(id).hidden = editing || (id === "startBrew" && r.kind === "steps"));
    $("pourRows").closest("table").hidden = editing; $("pourNote").hidden = editing || r.kind === "steps";
    if (editing) { $("zeroRow").hidden = true; $("clkHow").hidden = true; }
    ed.hidden = !editing; if (!editing) { ed.innerHTML = ""; return; }

    const G = mill(), c40 = isC40();
    let gv = c40 ? r.clicks : onMill(r.clicks).v;
    const gq = c40 ? 1 : G.q, gmin = c40 ? 5 : G.min, gmax = c40 ? 60 : G.max;
    const showG = (v) => c40 ? String(v) : G.show(v);
    const timed = r.kind !== "steps", moka = r.brewer === "moka";
    // the steps you edit: pours have a scale target, steps (Swirl, Stir, Press…) have a name; every one has your own words
    let rows = r.pours.map((p) => ({ t: p.t, g: p.act ? null : p.to, act: !!p.act, lbl: p.lbl || "", note: p.note || "", dur: p.dur }));
    const hasPours = r.kind !== "steps";
    ed.innerHTML = `<div class="ed-grid">
        <div class="ed-f"><span>Grind, ${esc(G.lbl)}</span><div class="step"><button type="button" id="eG-">−</button><span id="eGv">${esc(showG(gv))}</span><button type="button" id="eG+">+</button></div></div>
        ${r.temp != null ? `<label class="ed-f"><span>${r.kind === "shot" ? "Machine" : "Kettle"}, °C</span><input class="ed-in" id="eT" inputmode="numeric" value="${r.temp}"></label>` : ""}
        ${moka ? "" : `<label class="ed-f"><span>${r.kind === "shot" ? "Out" : "Water"}, g <i class="muted" id="eR">1:${r.ratio}</i></span><input class="ed-in" id="eW" inputmode="numeric" value="${r.water}"></label>`}
        ${r.kind === "pour" || r.kind === "shot" ? `<div class="ed-f"><span>Done between</span><div class="ed-two"><input class="ed-in" id="eLo" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${fmt(r.lo)}" aria-label="Drawdown from"><input class="ed-in" id="eHi" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${fmt(r.hi)}" aria-label="Drawdown to"></div></div>` : ""}
      </div>
      <div class="ed-steps" id="eSteps"></div>
      <div class="ed-add">${hasPours ? '<button type="button" class="chip" id="eAddP">Add a pour</button>' : ""}<button type="button" class="chip" id="eAddS">Add a step</button></div>
      <p class="ed-err" id="eErr" hidden></p>
      <div class="share"><button class="btn" id="eSave" type="button">Save my numbers</button><button class="btn ghost" id="eCancel" type="button">Cancel</button></div>
      <p class="muted ed-note">Write each step your way: swirl or no swirl, stir, spin, where to pour. Kept on this device for this coffee, brewer and method, and they follow the dose you pick. The site won’t change them; after a brew the journal suggests a change you can apply. Share link sends them to a friend.</p>`;
    const step = (d) => { gv = clamp(Math.round((gv + d * gq) / gq) * gq, gmin, gmax); $("eGv").textContent = showG(gv); };
    $("eG-").onclick = () => step(-1); $("eG+").onclick = () => step(1);
    const water0 = () => $("eW") ? Number($("eW").value) || r.water : r.water;
    const lastPourIdx = () => { for (let i = rows.length - 1; i >= 0; i--) if (!rows[i].act) return i; return -1; };
    const sync = () => $("eSteps").querySelectorAll(".ed-step").forEach((el, i) => { const R = rows[i]; if (!R) return;
      const q = (k) => el.querySelector(`[data-k="${k}"]`);
      if (q("t")) R.tTxt = q("t").value; if (q("g")) R.g = q("g").value; if (q("lbl")) R.lbl = q("lbl").value; R.note = q("note").value; });
    const paint = () => {
      const li = lastPourIdx();
      $("eSteps").innerHTML = rows.map((R, i) => `<div class="ed-step${R.act ? " act" : ""}">
        ${timed ? `<input class="ed-in" data-k="t" value="${esc(R.tTxt ?? fmt(R.t))}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Step ${i + 1} starts at">` : `<span class="ed-n">${i + 1}</span>`}
        ${R.act ? `<input class="ed-in" data-k="lbl" value="${esc(R.lbl)}" maxlength="24" placeholder="Swirl" aria-label="Step ${i + 1} name">`
          : `<span class="ed-g"><input class="ed-in" data-k="g" value="${i === li ? Math.round(water0()) : esc(String(R.g))}" inputmode="decimal" aria-label="Pour ${i + 1}, scale to"${i === li ? " readonly" : ""}> g</span>`}
        <button type="button" class="chip ed-x" data-x="${i}" aria-label="Remove step ${i + 1}">Remove</button>
        <input class="ed-in ed-how" data-k="note" value="${esc(R.note)}" maxlength="140" placeholder="${R.act ? "e.g. one gentle swirl" : "e.g. centre out, no swirl"}" aria-label="Step ${i + 1}, how"></div>`).join("");
      $("eSteps").querySelectorAll("[data-x]").forEach((bt) => bt.onclick = () => { sync(); const i = +bt.dataset.x;
        if (rows.length <= 1 || (hasPours && !rows[i].act && rows.filter((x) => !x.act).length <= 1)) { $("eErr").hidden = false; $("eErr").textContent = hasPours ? "Keep at least one pour." : "Keep at least one step."; return; }
        rows.splice(i, 1); paint(); });
    };
    const lastT = () => { for (let i = rows.length - 1; i >= 0; i--) { const t = parseMS(rows[i].tTxt ?? fmt(rows[i].t)); if (t != null) return t; } return 0; };
    if ($("eAddP")) $("eAddP").onclick = () => { sync(); const li = lastPourIdx(), w = water0();
      if (li >= 0) { let prev = 0; for (let i = li - 1; i >= 0; i--) if (!rows[i].act) { prev = Number(rows[i].g) || 0; break; } rows[li].g = Math.round((prev + w) / 2); }
      rows.push({ t: lastT() + 20, g: Math.round(w), act: false, note: "", dur: 10 }); paint(); };
    $("eAddS").onclick = () => { sync(); rows.push({ t: lastT() + 10, g: null, act: true, lbl: "Swirl", note: "", dur: 5 }); paint(); };
    paint();
    if ($("eW")) { let prevW = r.water; $("eW").oninput = () => { const w = Number($("eW").value); if (!(w > 0)) return; sync();
      const li = lastPourIdx(); rows.forEach((R, i) => { if (R.act) return; R.g = i === li ? Math.round(w) : Math.round((Number(R.g) || 0) * w / prevW); });
      prevW = w; $("eR").textContent = "1:" + Math.round((w / r.dose) * 10) / 10; paint(); }; }
    $("eCancel").onclick = () => { editing = false; render(); };
    $("eSave").onclick = () => {
      const err = (t) => { $("eErr").hidden = false; $("eErr").textContent = t; };
      const temp = $("eT") ? Number($("eT").value) : null;
      if ($("eT") && !(temp >= 60 && temp <= 100)) return err("Kettle between 60 and 100°C.");
      const water = $("eW") ? Number($("eW").value) : r.water;
      if (!(water >= r.dose * 2 && water <= r.dose * 25)) return err(`Water between ${r.dose * 2} and ${r.dose * 25} g for ${r.dose} g of coffee.`);
      sync();
      const li = lastPourIdx(), steps = [];
      for (let i = 0; i < rows.length; i++) {
        const R = rows[i], tx = (R.tTxt ?? fmt(R.t)).trim();
        const t = timed ? parseMS(tx.includes(":") ? tx : tx.length <= 2 ? "0:" + tx : tx) : i;
        if (t == null) return err(`Step ${i + 1}: time as m:ss, like 0:45.`);
        if (R.act) { if (!(R.lbl || "").trim()) return err(`Step ${i + 1} needs a name, like Swirl or Stir.`); steps.push({ t, act: true, lbl: R.lbl.trim().slice(0, 24), note: R.note.trim().slice(0, 140), dur: R.dur || 5 }); }
        else { const g = i === li ? water : Number(R.g); if (!(g > 0)) return err(`Pour ${i + 1}: grams as a number.`); steps.push({ t, f: g / water, note: R.note.trim().slice(0, 140), dur: R.dur || 10 }); }
      }
      for (let i = 1; i < steps.length; i++) if (timed && steps[i].t < steps[i - 1].t) return err("Each step needs to start at or after the one before.");
      const fs = steps.filter((p) => !p.act).map((p) => p.f);
      for (let i = 1; i < fs.length; i++) if (fs[i] <= fs[i - 1]) return err("Each pour needs to reach a higher number on the scale than the last.");
      if (fs.some((f) => f > 1.001)) return err("A pour goes past the total water.");
      let lo = null, hi = null;
      if ($("eLo")) { lo = parseMS($("eLo").value); hi = parseMS($("eHi").value); if (lo == null || hi == null || hi < lo) return err("Done between: two times, like 2:45 and 3:15."); }
      prefs.mine[mineKey(r)] = { clicks: clicksFor(gv), temp: temp, ratio: $("eW") ? water / r.dose : null,
        steps, lo, hi, m: mOf(r), at: new Date().toISOString() };
      savePrefs(); editing = false; render(); jumpTo($("recipe"));
    };
  }

  // ---------- share link: the coffee, the choices and any custom numbers, packed into the URL (nothing stored anywhere) ----------
  const b64e = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const b64d = (t) => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/")))));
  function shareURL() {
    const r = recipe, b = state.bag, M = r && r.mine ? prefs.mine[mineKey(r)] : null;
    const o = { v: 1, t: state.text, b: brewerOf(state), d: state.dose, g: state.goal, s: state.serve, me: state.method, aw: state.aeroWay, p: state.process, ro: state.roast,
      bag: b ? { roaster: b.roaster, name: b.name, origin: b.origin, variety: b.variety, url: b.url } : null, mine: M ? { ...M, at: undefined } : null };
    // a coffee from the list: the link opens it as the list does (its row, its tags, Buy beside Copy and Share), with the choices on top (29/11/2026)
    if (b && b.url) return location.origin + "/#brew=" + encodeURIComponent(b.url) + "&b=" + brewerOf(state) + "&r=" + b64e(o);
    return location.origin + "/#r=" + b64e(o);
  }
  function readShared() {
    if (!location.hash.startsWith("#r=")) return false;
    let o; try { o = b64d(location.hash.slice(3)); } catch (e) { return false; }
    // a link made the old way for a coffee from the list: opened the new way, in its row, as the sender saw it (29/11/2026)
    if (o && o.bag && /^https:\/\/[^\s"'<>]+$/.test(o.bag.url || "")) { history.replaceState(null, "", location.pathname + location.search + "#brew=" + encodeURIComponent(o.bag.url) + (BREWERS[o.b] ? "&b=" + o.b : "") + "&r=" + location.hash.slice(3)); return false; }
    history.replaceState(null, "", location.pathname + location.search);
    return applyShared(o, false);
  }
  // the choices a shared link carries; keep: the coffee is already open (from the list), so only its numbers are set
  function applyShared(o, keep) {
    if (!o || typeof o !== "object") return false;
    const str = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
    const num = (v, a, b) => { const x = Number(v); return Number.isFinite(x) ? clamp(x, a, b) : null; };
    if (!keep) state.text = str(o.t, 400);
    if (BREWERS[o.b] && o.b !== brewerOf(state)) setBrewer(o.b);
    const B = BREWERS[brewerOf(state)];
    if (window.doseFits(B, o.d)) state.dose = Number(o.d);
    if (GOAL[o.g]) state.goal = o.g;
    if (o.m && GRINDERS[o.m] && o.m !== prefs.mill) { prefs.mill = o.m; savePrefs(); }   // (03/12/2026) the grinder picked on a coffee's own page
    if (o.s === "hot" || o.s === "iced") state.serve = o.s;   // an iced recipe used to open hot on the other phone: the link never said which
    if (["best", "hoffmann", "fourSix", "ten", "rao", "onyx", "cafec", "winton", "hedrick"].includes(o.me)) state.method = o.me;
    if (["standard", "inverted", "wendelboe"].includes(o.aw)) state.aeroWay = o.aw;
    state.process = PROCESS[o.p] || o.p === "auto" ? o.p : "auto";
    state.roast = ROAST[o.ro] || o.ro === "auto" ? o.ro : "auto";
    state.roastPhoto = null; state.listProc = null;
    const bag = o.bag && typeof o.bag === "object" ? o.bag : null;
    if (!keep) state.bag = bag ? { roaster: str(bag.roaster, 80), name: str(bag.name, 120), origin: str(bag.origin, 80), variety: str(bag.variety, 120),
      url: /^https:\/\/[^\s"'<>]+$/.test(bag.url || "") ? bag.url.slice(0, 300) : "" } : null;
    if (state.method !== "best") state.methodFor = cofKey();   // (03/12/2026) the method in the link is for the coffee in the link
    saveState();
    const M = o.mine && typeof o.mine === "object" ? o.mine : null, k = mineKey(engine(state));
    if (M && k) {
      prefs.mine[k] = { clicks: num(M.clicks, 0, 60), temp: num(M.temp, 60, 100), ratio: num(M.ratio, 2, 25),
        pours: Array.isArray(M.pours) ? M.pours.slice(0, 20).map((p) => ({ t: p && p.t != null ? num(p.t, 0, 172800) : undefined, f: p && p.f != null ? num(p.f, 0, 1) : undefined })) : [],
        steps: Array.isArray(M.steps) ? M.steps.slice(0, 20).filter((p) => p && typeof p === "object").map((p) => p.act
          ? { t: num(p.t, 0, 172800) || 0, act: true, lbl: str(p.lbl, 24) || "Step", note: str(p.note, 140), dur: num(p.dur, 1, 600) || 5 }
          : { t: num(p.t, 0, 172800) || 0, f: num(p.f, 0, 1) || 0, note: str(p.note, 140), dur: num(p.dur, 1, 600) || 10 }) : undefined,
        lo: num(M.lo, 0, 7200), hi: num(M.hi, 0, 7200), m: typeof M.m === "string" ? M.m.slice(0, 12) : undefined, at: new Date().toISOString(), shared: true };
      savePrefs();
    }
    return true;
  }
  // Copy and Share are icons: a tick in the pill and a line over the bottom bar say it worked
  function icoDone(b, msg) { if (!b) return; if (!b.dataset.ico) b.dataset.ico = b.innerHTML;
    b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    clearTimeout(b._t); b._t = setTimeout(() => { b.innerHTML = b.dataset.ico; }, 1500); try { toast(tr(msg)); } catch (e) {} }
  $("linkBtn").onclick = async () => {
    const url = shareURL(), lbl = (t) => icoDone($("linkBtn"), t);
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title: coffeeTitle(state, recipe) + ", Goccio", url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); lbl("Link copied"); } catch (e) { prompt(tr("Copy this link"), url); }
  };

