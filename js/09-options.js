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
    if (state.goal === "tea" && !TEA_OK.has(v) && !TEA_DIL.has(v)) state.goal = "light";
  }
  // Hot or Iced is a summer question: May to September, or November to March south of the equator (told by the time zone). The rest of the year the recipe is hot
  // (03/12/2026: was March to August, and March is early for ice in London)
  const SUMMER = (() => { const m = new Date().getMonth(); let south = false;
    try { south = /^(?:Australia|Antarctica)\/|^Pacific\/(?:Auckland|Chatham|Fiji)|^America\/(?:Sao_Paulo|Argentina|Buenos_Aires|Santiago|Montevideo|Asuncion|La_Paz|Lima)|^Africa\/(?:Johannesburg|Maputo|Windhoek|Harare|Gaborone|Lusaka|Maseru|Mbabane)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) {}
    return south ? m >= 10 || m <= 2 : m >= 4 && m <= 8; })();
  // choices that don't fit the brewer, the coffee or the month go back to the usual ones (the method's own rule is methodGuard)
  function fitChoices() { methodGuard();
    if (brewerOf(state) !== "aero" && state.aeroWay !== "standard") state.aeroWay = "standard"; if (brewerOf(state) !== "switch" && state.switchWay !== "kasuya") state.switchWay = "kasuya"; if (!cupsFor(state).includes(state.goal)) state.goal = "light";   /* the cup is yours to pick again (28/11/2026), among those that suit this coffee */ if (!SUMMER && state.serve === "iced" && !document.documentElement.classList.contains("gd-set")) state.serve = "hot";   /* (02/12/2026) an iced brew asked for in the chat is brewed in any month */ }
  // Tea-like is offered only for brewers with paper and coffees it suits (see teaFits); otherwise the cup falls back to Light & sweet
  const teaAvail = (b) => (TEA_OK.has(b) || TEA_DIL.has(b)) && teaFits({ roast: pickedOf("roast"), process: pickedOf("process") });
  const pickedOf = (k) => state[k] !== "auto" ? state[k] : (resolved(state)[k] || "unsure");
  const ownBrewers = () => { try { return gear.brewers; } catch (e) { return []; } };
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
  function jumpTo(el, center) {
    if (!el) return; const gen = ++jumpGen, html = document.documentElement;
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
  // a coffee typed or read off a bag, in words: what you said for the last one is forgotten
  function typeCoffee(t) { t = String(t || "").trim();
    if (t !== state.text) { state.bag = null; state.process = "auto"; state.roast = "auto"; state.roastPhoto = null; state.listProc = null; if (t) store.set("v60.last", { text: t }); }
    state.text = t; fitChoices(); saveState(); return workOut(); }

  // ---------- your own numbers ("custom"): change any number, kept on this device for this coffee, brewer and method ----------
  // Stored absolute (clicks in C40 clicks, °C, water as a ratio to the dose, pours as time + share of the water) so the
  // dose pills still scale it. The site's roast, process and journal tweaks don't touch it; the journal only suggests.
  prefs.mine = prefs.mine && typeof prefs.mine === "object" ? prefs.mine : {};
  // keyed by the method you picked ("Best for this coffee" can switch method with the dose); pours only carry over on the same method
  const mOf = (r) => r.brewer === "aero" ? "aero-" + (state.aeroWay || "standard") : r.m;
  const mineKey = (r) => r && r.key ? r.key + "|" + (r.brewer === "v60" || r.brewer === "neo" ? (state.method || "best") : mOf(r)) : null;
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
    savePrefs(); workOut();
  }
  // ---------- share link: the coffee, the choices and any custom numbers, packed into the URL (nothing stored anywhere) ----------
  const b64e = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const b64d = (t) => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/")))));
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
    if (["best", "hoffmann", "fourSix", "ten", "rao", "onyx", "cafec", "winton", "hedrick", "peng"].includes(o.me)) state.method = o.me;
    if (["standard", "inverted", "wendelboe", "pop"].includes(o.aw)) state.aeroWay = o.aw;
    if (["kasuya", "jaafar", "fukahori"].includes(o.sw)) state.switchWay = o.sw;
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
