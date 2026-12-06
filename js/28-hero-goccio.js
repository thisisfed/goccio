  // the film reaches from the top of the screen to the foot of the hero, and steps behind the top bar once the page scrolls
  // the film is a video, as sharp as it was. A phone that refuses to start one by itself (Low Power Mode) would leave a still or show a
  // play button, so there the same film is drawn frame by frame on a canvas instead, from eight small sheets of stills (95 frames, 12 a
  // second) that nothing can block. Either way it plays once when the page shows and rests on its last frame
  let filmOnCanvas = false;
  const canvasFilm = () => { if (filmOnCanvas) return; filmOnCanvas = true; const c = $("wmFilm"), v = $("wmVideo"), g = c && c.getContext && c.getContext("2d"); if (!g) return;
    const N = 96, LOOP = 71, FPS = 12, COLS = 4, PER = 12, W = 640, H = 360, sheets = [];   /* frames 0-70 the whole drop, the second drop included, until the surface settles; 71-95 the ripples, looped */
    const draw = (k) => { const im = sheets[Math.floor(k / PER)]; if (!im || !im.ok) return false; const n = k % PER; g.drawImage(im, (n % COLS) * W, Math.floor(n / COLS) * H, W, H, 0, 0, W, H);
      const old = Math.floor(k / PER) - 1; if (n === 0 && old >= 0 && (old + 1) * PER <= LOOP && sheets[old]) { sheets[old] = null; }   // a sheet that has played is let go
      return true; };
    const load = (i) => { const im = new Image(); im.decoding = "async"; im.onload = () => { im.ok = true; if (i === 0) { draw(0); c.hidden = false; c.style.height = v ? v.style.height : ""; if (v) v.style.display = "none"; } if (i < 7) load(i + 1); }; im.src = `/img/goccio-film${i + 1}.jpg?v=7`; sheets[i] = im; };
    load(0); let k = 0, last = 0;
    const tick = (t) => { if (document.documentElement.classList.contains("wait")) return requestAnimationFrame(tick);
      if (window.__heroOff) { last = t; return requestAnimationFrame(tick); }   // off screen: the ripples wait
      if (t - last >= 1000 / FPS - 2) { if (draw(k)) { k++; last = t; if (k < LOOP) window.__filmT = k / FPS; else if (window.__filmT != null) { window.__filmT = null; dispatchEvent(new Event("goccio-film-end")); } if (k >= N) k = LOOP; } }   // where the drop is, for the little Goccio watching it   // a sheet still on its way: hold the frame, don't skip
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick); };
  { const v = $("wmVideo"), h = document.querySelector(".wm-screen"); if (v && h) { const fit = () => {
        // the film reaches down to the first rule under the hero (the line over Coffees.), not just to the foot of the first screen.
        // It is pulled up by a share of its own height, so its foot is found by measuring once and scaling
        // measured on the page's own layout (offsets), never against the screen: on an iPhone the screen resizes while you scroll
        // (the address bar folds away) and a measure taken mid-scroll stretched the film down after you, zoomed in (Nov 2026)
        const docTop = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
        const rule = document.querySelector(".hero-sec ~ .sec .sec-head, .sec-head"), want = rule ? docTop(rule) : docTop(h) + h.offsetHeight;
        let H = Math.round(docTop(h) + h.offsetHeight); v.style.height = H + "px";
        const foot = docTop(v) + v.offsetHeight; if (foot > 0 && want > 0) { H = Math.round(H * want / foot); v.style.height = H + "px"; } const lp = $("wmLoop"); if (lp) lp.style.height = v.style.height; const c = $("wmFilm"); if (c) c.style.height = v.style.height; };
      window.__filmFit = fit; let fw = innerWidth; fit(); addEventListener("resize", () => { if (innerWidth !== fw) { fw = innerWidth; fit(); } });   // only a new width re-fits: a phone's address bar folding away is not one
      setTimeout(fit, 400); setTimeout(fit, 2000); if (document.fonts) document.fonts.ready.then(fit);
      const sc = () => document.documentElement.classList.toggle("scrolled", scrollY > 2); sc(); addEventListener("scroll", sc, { passive: true });
      // while the drop is in the air it stays in front of the bar, scrolled or not (on a phone the film often starts with the first scroll)
      const air = () => document.documentElement.classList.toggle("dropping", !v.paused && !v.ended && v.currentTime < 1.5);
      ["playing", "timeupdate", "ended", "pause"].forEach((ev) => v.addEventListener(ev, air)); } }
  // ---- the drop over Brew something good. ----
  // Physics, slowed to be seen (see the droplet research): a pill-sized drop really rings at ~28 Hz; here its shape mode rings with
  // a 240 ms period and damping 0.3 (2 to 3 visible swings), its volume is kept (taller is narrower), it falls as a round drop
  // (small drops are spheres, never tear shapes), lands flat and recoils, and sits as a drop on a surface: a dome on a pinned base,
  // whose top lags behind when the page moves (the contact line holds, the body sways)
  // one character, made twice: the drop (it talks) and a coffee bean beside it (it doesn't): the same liquid physics, the same faces
  // Goccio, at the end of the page, keeps the same distance from whatever section is above him (the list's Load more, or the last of
  // My bags): measured once from the list, then the sign moves down or up to match when another section is the one above
  { const sign = document.querySelector("#coffee > .wb-sign"), sec = $("coffee"); let K = null, raf0 = 0;
    let padded = null;   // the section given extra room at its foot, if any
    const leafBottom = (el) => { let b = -Infinity; el.querySelectorAll("button, a, p, span, h2, h3, input, label, img, .item").forEach((x) => { if (x.closest("[hidden]") || !x.offsetHeight) return; const cs = getComputedStyle(x); if (cs.position === "fixed" || cs.position === "sticky") return; const r = x.getBoundingClientRect(); if (r.bottom > b) b = r.bottom; }); return b; };
    const fit = () => { raf0 = 0; const g = $("gdrop"); if (!sign || !sec || !g || !sign.offsetHeight) return;
      // the scan screen (nothing brewing yet): Goccio sits at the foot of the screen, and what's above him in his own section (a scan's
      // review sheet, 28/11/2026) can grow down to him. He keeps the list's distance from it: his line moves down when it has to, never up past the foot
      let cb0 = -Infinity; if (document.documentElement.classList.contains("no-recipe")) [...sec.children].forEach((c) => { if (c !== sign && c.offsetHeight && !c.hidden) cb0 = Math.max(cb0, leafBottom(c)); });
      if (isFinite(cb0)) { if (padded) { padded.style.paddingBottom = ""; padded = null; }   // only on the scan screen: on the home page his section shows nothing but him
        const cb = cb0, tg = sign.querySelector(".gd-beta"), want = 43, gt = ((g.querySelector(".gd-b") || g).getBoundingClientRect().top);   /* (01/12/2026) to the tip of the drop itself, not the box around him */   // 43 px clear, as the sign-off is from Load more
        const d = Math.max(want - (gt - cb), tg && tg.offsetHeight ? 16 - (tg.getBoundingClientRect().top - cb) : -Infinity);   /* his tag, up by his shoulder, keeps 16 px clear too */
        const m = parseFloat(getComputedStyle(sign).marginTop) || 0;
        if (d > 1) { sign.style.marginTop = (m + d) + "px"; sign.dataset.extra = "1"; }   // pushed down by what it takes (the foot-of-screen margin is 0 by now)
        else if (sign.dataset.extra && d < -1) { sign.style.marginTop = ""; sign.dataset.extra = ""; fitSoon(); }   // room again: back to the foot of the screen
        return; }
      if (sign.dataset.extra) { sign.style.marginTop = ""; sign.dataset.extra = ""; }
      let prev = sec.previousElementSibling; while (prev && (prev.hidden || !prev.offsetHeight)) prev = prev.previousElementSibling; if (!prev) return;
      if (padded && padded !== prev) { padded.style.paddingBottom = ""; padded = null; return fitSoon(); }
      const cb = leafBottom(prev); if (!isFinite(cb)) return; const was = prev === padded ? parseFloat(prev.style.paddingBottom) || 0 : 0, gt = g.getBoundingClientRect().top;
      if (prev.id === "shelves") { if (was) { prev.style.paddingBottom = ""; padded = null; return fitSoon(); } K = gt - cb; return; }   // the list sets the distance
      const want = K === null ? 0 : K; const d = Math.max(-was, want - (gt - cb)); if (Math.abs(d) > 1) { prev.style.paddingBottom = Math.round(was + d) + "px"; padded = prev; } };
    const fitSoon = () => { if (!raf0) raf0 = requestAnimationFrame(fit); };
    // (01/12/2026) the same 43 px over the tip of the drop on every page he stands on (the list, a roaster, a recipe, the roasters' A to Z,
    // privacy, the listing form), whatever his size. The room is made above his section (the section before it gets the extra at its
    // foot), never by pushing him down inside his own: his section has a set height and his line then sat on the footer's rule
    { const H = document.documentElement, WANT = 67; let t0 = 0   /* (02/12/2026) "the avatar further from Load more": 67 px over the tip of the drop, was 43 */
      , n = 0, padEl = null;
      const vis = (x) => { if (!x.offsetHeight || x.closest("[hidden]")) return false; const dt = x.closest("details:not([open])"); if (dt && !x.closest("summary")) return false; const cs = getComputedStyle(x); return cs.visibility !== "hidden" && +cs.opacity > 0.05 && cs.position !== "fixed" && cs.position !== "sticky" && x.getBoundingClientRect().width > 4; };
      const bottomOf = (el) => { let b = -Infinity; el.querySelectorAll("button, a, p, span, h2, h3, li, td, label, input, img, .hs-nudge").forEach((x) => { if (!vis(x)) return; const r = x.getBoundingClientRect(); if (r.bottom > b) b = r.bottom; }); return b; };
      const clear = (w) => { if (padEl) { padEl.style.removeProperty("padding-bottom"); padEl.dataset.add = ""; padEl = null; } if (w && w.dataset.room) { w.style.removeProperty("margin-top"); w.dataset.room = ""; } };
      const room = () => { t0 = 0; const w = document.querySelector(".wb-sign"), g = $("gdrop"), body = g && (g.querySelector(".gd-b") || g); if (!w || !body || !w.offsetHeight || H.classList.contains("gd-open")) return;
        const sec = w.parentElement; if (!sec) return;
        if ([...sec.children].some((c) => c !== w && c.offsetHeight && !c.hidden && getComputedStyle(c).display !== "none")) return clear(w);   // the scan screen looks after itself (above)
        let prev = sec.previousElementSibling; while (prev && (prev.hidden || !prev.offsetHeight)) prev = prev.previousElementSibling; if (!prev) return;
        if (padEl && padEl !== prev) { clear(w); return soon(); }
        const cb = bottomOf(prev); if (!isFinite(cb)) return; const gap = body.getBoundingClientRect().top - cb;
        const pad = padEl ? +padEl.dataset.add || 0 : 0, up = w.dataset.room ? parseFloat(w.style.marginTop) || 0 : 0, cur = pad + up;   // what's been added so far
        if (!padEl && !w.dataset.room && gap > 150) return;   // an almost empty page (no bags yet): he stays at the foot of the screen
        const want = Math.round(Math.max(-300, Math.min(300, cur + WANT - gap))); if (Math.abs(want - cur) < 1.5) { n = 0; return; }
        /* (06/12/2026) "This brew something good with mascot needs to ALWAYS sit at 8px from example bar": with too much room (Daily rare, one
           coffee) he was lifted by a margin of his own and Example stayed where it was, 163 px under his line. The room above him is taken
           from the section before his own, so the footer comes up with him; only past that section's own space does he move alone */
        const base0 = padEl ? +padEl.dataset.base : parseFloat(getComputedStyle(prev).paddingBottom) || 0;
        if (want >= 0 || base0 + want >= 0) { if (w.dataset.room) { w.style.removeProperty("margin-top"); w.dataset.room = ""; }
          if (!padEl) { padEl = prev; padEl.dataset.base = base0; }
          padEl.dataset.add = want; padEl.style.setProperty("padding-bottom", (+padEl.dataset.base + want) + "px", "important"); }
        else { if (padEl) { padEl.style.removeProperty("padding-bottom"); padEl = null; } w.style.setProperty("margin-top", want + "px", "important"); w.dataset.room = "1"; }   // too much room: he moves up, his line with him
        if (++n < 5) soon(); else n = 0; };
      const soon = () => { if (!t0) t0 = requestAnimationFrame(() => requestAnimationFrame(room)); };
      let last = ""; const KEY = /^(mine|lv-page|brew-in|ro-page|no-recipe|bag-review|bag-read)$/;
      // (01/12/2026) only a change of page, never the bar hiding as you scroll: every scroll cleared his room and set it again, the page
      // changed height under the finger and he shook
      new MutationObserver(() => { const k = [...H.classList].filter((c) => KEY.test(c)).sort().join(" "); if (k === last) return; last = k; n = 0; soon(); [700, 1800].forEach((t) => setTimeout(() => { n = 0; soon(); }, t)); }).observe(H, { attributes: true, attributeFilter: ["class"] });
      if ("ResizeObserver" in window) { const ro = new ResizeObserver(() => { soon(); }); const mn = document.querySelector("main"); if (mn) ro.observe(mn); }
      addEventListener("resize", () => { n = 0; soon(); }); addEventListener("hashchange", () => { n = 0; setTimeout(soon, 150); }); [400, 1200, 2800, 4200].forEach((t) => setTimeout(() => { n = 0; soon(); }, t)); }
    if (sign && "ResizeObserver" in window) { const ro = new ResizeObserver(fitSoon); ["shelves", "bags", "journal", "coffee"].forEach((id) => { const e = $(id); if (e) ro.observe(e); });
      document.querySelectorAll("#coffee > :not(.wb-sign)").forEach((e) => ro.observe(e)); }   // what's above him in his own section (the scan's review) grows inside a section of fixed height
    addEventListener("resize", fitSoon, { passive: true }); setTimeout(fitSoon, 1500); }
  // a day heading pinned under the top bar fills the strip above it (the 12 px that match the space under its text)
  // and it stays only as long as its own coffees: when its line meets the bottom of the last one's buttons, they go up together
  // (rather than holding on until the end of the whole list and then jumping away)
  { let q0 = 0; const mark = () => { q0 = 0; const hs = document.querySelectorAll(".shelf .grp.day-g");
        if (!hs.length) return; const t0 = parseFloat(getComputedStyle(hs[0]).top) || 61;
      hs.forEach((h) => { const was = parseFloat(h.dataset.dy || "0"), t = h.getBoundingClientRect().top - was;   // where it would be without the push
        // it goes away with the day's last coffee: the list runs on into older ones with no heading of their own, so it stops where the day changes
        let last = null; for (let n = h.nextElementSibling; n && !n.classList.contains("day-g"); n = n.nextElementSibling) if (n.classList.contains("item")) { last = n; }   /* one line for the whole list now: it goes up only with the last coffee */
        const r0 = last && last.querySelector(":scope > .r"), row = last && (r0 && r0.offsetHeight ? r0 : last), lim = row ? row.getBoundingClientRect().bottom : Infinity;   /* its line meets the bottom of the buttons, then they go up together */
        const dy = Math.min(0, lim - (t + h.offsetHeight));
        if (Math.abs(dy - was) > 0.25) { h.dataset.dy = dy.toFixed(1); h.style.transform = dy ? `translateY(${dy.toFixed(1)}px)` : ""; }
        { const was0 = h.classList.contains("stuck"); h.classList.toggle("stuck", t <= t0 + 1.5); if (was0 !== h.classList.contains("stuck") && window.__searchHint) window.__searchHint(); }   // the box's hint becomes "Search" while this line is pinned
        // its words follow the coffee under it: "25 coffees added today", then "170 coffees added yesterday" once yesterday's come up (no line in the list itself)
        { const dt = window.__dayT || {}, edge = h.getBoundingClientRect().bottom; let d = h.dataset.day;
          if (h.classList.contains("stuck")) for (const n of document.querySelectorAll(".shelf .item[data-day]")) { if (!n.dataset.day) continue; if (n.getBoundingClientRect().bottom > edge + 1) { d = n.dataset.day; break; } }
          if (d && dt[d] && h.dataset.shown !== d && !(window.__swHintOn && window.__swHintOn())) { const sp = h.querySelector(".day-t"); if (sp) sp.innerHTML = dt[d]; h.dataset.shown = d; } } });
      // "230 coffees added today" once the Coffees title is out of view: decided by where the title is, so the words don't flicker as the heading pins
      { const ttl = document.getElementById("sh"), bar = document.querySelector(".top"), off = !!(ttl && bar && ttl.getBoundingClientRect().bottom < bar.getBoundingClientRect().bottom + 4);
        hs.forEach((h) => h.classList.toggle("say-what", off)); } };   /* pinned (or held there by the list) and on its way out: the strip over it stays filled, so nothing peeks between it and the bar */
    addEventListener("scroll", () => { if (!q0) q0 = requestAnimationFrame(mark); }, { passive: true });
    addEventListener("resize", () => { if (!q0) q0 = requestAnimationFrame(mark); }, { passive: true });
    // also when the page opens part-way down (a refresh keeps the scroll) and when the list changes (Load more, a filter): no scroll
    // happens then, and an unmarked heading pinned under the bar let the coffees show through above and behind it
    addEventListener("pageshow", () => requestAnimationFrame(mark)); addEventListener("load", () => { mark(); setTimeout(mark, 400); setTimeout(mark, 1500); });
    { const sh0 = document.getElementById("shelf"); if (sh0 && "MutationObserver" in window) new MutationObserver(() => { if (!q0) q0 = requestAnimationFrame(mark); }).observe(sh0, { childList: true }); } }
  const makeBuddy = (el, opt = {}) => { const body = el && el.querySelector(".gd-b"), eyes = el && el.querySelector(".gd-e"), all = el && el.querySelector(".gd-all"); if (!el || !body || !all) return null;
    // big Goccio's shadow on the floor (28/11/2026): soft, under him, smaller and fainter the higher he goes, so a hop reads as a hop
    let shd = null; if (el.id === "gdrop") { const NS = "http://www.w3.org/2000/svg", sv = all.ownerSVGElement;
      if (sv && !sv.querySelector("#gdShG")) { const df = sv.querySelector("defs") || sv.insertBefore(document.createElementNS(NS, "defs"), sv.firstChild);
        df.insertAdjacentHTML("beforeend", '<radialGradient id="gdShG"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".6" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'); }
      shd = document.createElementNS(NS, "ellipse"); shd.setAttribute("class", "gd-shadow"); shd.setAttribute("fill", "url(#gdShG)"); shd.setAttribute("pointer-events", "none"); all.parentNode.insertBefore(shd, all); }
    const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    // his eyes are painted on him: cut to the body's own outline, so however far they slide (rolling back in a leap, big and wriggling) they never leave it
    try { const NS0 = "http://www.w3.org/2000/svg", sv = body.ownerSVGElement, uid = Math.random().toString(36).slice(2, 7); if (sv && eyes && eyes.parentNode) {
        if (!body.id) body.id = "gdBody" + uid; let df = sv.querySelector("defs"); if (!df) { df = document.createElementNS(NS0, "defs"); sv.prepend(df); }
        const cp = document.createElementNS(NS0, "clipPath"), u = document.createElementNS(NS0, "path"); cp.id = "gdEyeClip" + uid; u.setAttribute("class", "gd-clipb"); u.setAttribute("d", body.getAttribute("d") || ""); cp.appendChild(u); df.appendChild(cp); el.__clipB = u;   /* (01/12/2026) its own copy of his outline, redrawn with him: Safari never redrew a <use> clip as he moved, so the shine and eyes were cut to where he had been */
        const wrap = document.createElementNS(NS0, "g"); wrap.setAttribute("clip-path", `url(#${cp.id})`); eyes.parentNode.insertBefore(wrap, eyes); wrap.appendChild(eyes); const hl0 = el.querySelector(".gd-h"); if (hl0) wrap.appendChild(hl0); } } catch (e) {}
    // cold: a blue layer of the same shape over the body (a fill, not a filter: Safari won't filter parts of an SVG)
    // cold and hot: a layer of the same shape over the body, a cold blue or a hot red (a fill, not a filter: Safari won't filter parts of an SVG)
    const tintLayer = (name, stops, flat) => { try { const NS0 = "http://www.w3.org/2000/svg", svg0 = body.ownerSVGElement, gid = name + Math.random().toString(36).slice(2, 7);
        if (svg0) { let df = svg0.querySelector("defs"); if (!df) { df = document.createElementNS(NS0, "defs"); svg0.prepend(df); }
          const gr = document.createElementNS(NS0, "radialGradient"); gr.id = gid; gr.setAttribute("cx", ".45"); gr.setAttribute("cy", ".6"); gr.setAttribute("r", ".62");
          stops.forEach(([o, c0]) => { const st = document.createElementNS(NS0, "stop"); st.setAttribute("offset", o); st.setAttribute("stop-color", c0); gr.appendChild(st); }); df.appendChild(gr); }
        const c = document.createElementNS(NS0, "path"); c.setAttribute("class", "gd-" + name); c.setAttribute("fill", svg0 ? `url(#${gid})` : flat); c.style.opacity = "0"; c.style.pointerEvents = "none"; body.after(c); return c; } catch (e) { return null; } };
    const coldP = tintLayer("cold", [[0, "#d8ecfc"], [0.45, "#86bdf0"], [0.85, "#3f78b8"], [1, "#1f3f6a"]], "#86bdf0");
    const hotP = tintLayer("hot", [[0, "#ffb08a"], [0.45, "#f0563a"], [0.85, "#b5201a"], [1, "#6a0d0b"]], "#f0563a");
    // a mouth: the whole lower third of the body, a wide grin that opens with joy and shuts tight when sad
    const W0 = 36, H0 = 24, R0 = 15.5;   // at rest: a dome 36 wide, 24 high; falling: a round drop of about the same volume
    const wS = 2 * Math.PI / 0.24, zS = 0.3, wL = 2 * Math.PI / 0.42, zL = 0.45, G = 2600;
    let foldOut = false;   // the folding phone is out: drawn squarer from the moment it appears; every other phone is the normal one
    // Goccio's eyes (29/11/2026): longer than an oval and a little curved, their ends leaning in as his sides do. One outline, drawn
    // from the eye's half width and half height, so a blink (a small height) is still a short flat line; round for the hypnosis
    window.__eyeD = (cx, cy, rx, ry, side, round = 0) => { const H = ry * (1 + 0.4 * (1 - round)), W = rx * (1 - 0.08 * (1 - round)), bend = (1 - round) * H * H / 26, A = [], B = [], P = [];
      // a capsule (round ends, straight sides) bent along a gentle arc; shorter than it is wide (a blink) it is a flat oval.
      // Smooth at any size (29/11/2026): the round ends are stepped by angle, so they stay round where they turn fastest (stepped by
      // height they came out as corners once he was big on the screen), and there are enough steps that no flat shows
      const CAP = 18, MID = 14, f = (v) => v.toFixed(3);
      if (H <= W) { for (let i = 0; i <= 2 * CAP; i++) { const an = -Math.PI / 2 + Math.PI * i / (2 * CAP); P.push([H * Math.sin(an), W * Math.cos(an)]); } }
      else { const st = H - W;
        for (let i = 0; i < CAP; i++) { const an = Math.PI / 2 * (1 - i / CAP); P.push([-st - W * Math.sin(an), W * Math.cos(an)]); }
        for (let i = 0; i <= MID; i++) P.push([-st + 2 * st * i / MID, W]);
        for (let i = 1; i <= CAP; i++) { const an = Math.PI / 2 * i / CAP; P.push([st + W * Math.sin(an), W * Math.cos(an)]); } }
      for (const [y, w] of P) { const t = y / H, xc = cx - side * bend * t * t; A.push(`${f(xc + w)} ${f(cy + y)}`); B.unshift(`${f(xc - w)} ${f(cy + y)}`); }
      return "M " + A.join(" L ") + " L " + B.join(" L ") + " Z"; };
    const eyeShapes = (L, R) => { const RB = 15.5, X0 = 7.4, f0 = Math.asin(X0 / RB), th = Math.max(-3, Math.min(3, gX)) / 3 * 0.4, ps = Math.max(-2.2, Math.min(2.2, gY)) / 2.2 * 0.24;   // further apart, and on a ball: turned aside, the far eye narrows and bends, the near one straightens
      // turning right round (the spin, a profile; 29/11/2026): the same ball. Each eye rides round it by itself: the one nearing the edge thins to a
      // sliver, bends with the edge and fades out before it gets there, the other opens as it comes to the middle. (The face used to be
      // squashed flat as one piece, both eyes thin and bent away from each other.) The group is still squashed and slid by the turn, so
      // each eye is drawn against that
      const TA = S.turn * Math.PI, tcT = Math.cos(TA), turning = Math.abs(S.turn) > 0.004 && tcT > 0, tq = Math.max(0.2, tcT);
      [[L, -1, -X0], [R, 1, X0]].forEach(([e0, side, cx]) => { let a = side * f0 + th, kx = Math.max(0.35, Math.cos(a) / Math.cos(f0)), bendK = Math.sin(a) / Math.sin(f0), fadeT = 1; cx = cx + RB * (Math.sin(a) - Math.sin(side * f0)) - RB * Math.sin(th) * Math.cos(f0);
        if (turning) { const at = a + TA, c = Math.cos(at); fadeT = Math.max(0, Math.min(1, (c - 0.16) / 0.3));
          cx = (RB * Math.sin(at) - RB * Math.sin(th) * Math.cos(f0) - 14.26 * Math.sin(TA)) / tq; kx = Math.max(0.12, c / Math.cos(f0)) / tq; bendK = Math.max(-1.7, Math.min(1.7, Math.sin(at) / Math.sin(f0))) / tq; }
        e0.__fadeT = fadeT; if (e0.getAttribute("cx") !== String(side * X0)) e0.setAttribute("cx", side * X0); let p = e0.nextElementSibling; if (!p || !p.classList.contains("gd-eye")) { p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("class", "gd-eye"); p.setAttribute("pointer-events", "none"); e0.after(p); }
      p.setAttribute("d", window.__eyeD(cx, -12, (parseFloat(e0.getAttribute("rx")) || 2.4) * kx, (parseFloat(e0.getAttribute("ry")) || 0.32) * Math.cos(ps), bendK, S.rnd || 0)); const tf = e0.getAttribute("transform"); if (tf) p.setAttribute("transform", tf); else p.removeAttribute("transform");
      p.style.cssText = e0.style.cssText; if (e0.__fadeT < 1) p.style.opacity = e0.__fadeT.toFixed(2);
      // its glint goes with it: on the eye wherever the eye is, and gone when the eye is
      const g = e0.parentNode.getElementsByClassName("re-glint")[side < 0 ? 0 : 1]; if (g) { if (g.__cx == null) g.__cx = +g.getAttribute("cx"); const rxE = (parseFloat(e0.getAttribute("rx")) || 2.4) * kx;
        g.setAttribute("cx", (turning ? cx - rxE * 0.3 : g.__cx + (cx - side * X0)).toFixed(2)); g.setAttribute("opacity", (0.75 * (e0.__fadeT < 1 ? e0.__fadeT : 1) * (kx * (turning ? tq : 1) < 0.5 ? 0.5 : 1)).toFixed(2)); } }); };
    const S = { grin: 0, aRest: 0, eyeL: 1, eyeR: 1, mouth: 0, smile: 0, happy: 0, eyeSL: 1, eyeSR: 1, fone: 0, umb: 0, scroll: 0, jx: 0, blush: 0, turn: 0, armL: 0, armR: 0, armLa: 0, armRa: 0, flip: 0, cold: 0, hot: 0, tumble: 0, cross: 0, float: 0, land: 0, duo: 0, rnd: 0, near: 0 }; let gFast = 0, eSX = 1, eSY = 1, eyesOff = false;   /* near: eyes drawn in towards each other (hypnosis) */ let rigid = false, rollU = 0, gX = 0, gY = 0, inStep = false, jy = 0, jv = 0, ptrX = 0, ptrY = 0, ptrT = 0; let tws = [], a = 0, va = 0, lean = 0, vl = 0, leanTo = 0, y = 0, vy = 0, phase = "rest", round = 0, lookX = 0, lookY = 0, blink = 1, raf = 0, last = 0, quiet = 0;
    let glareLoop = 0; const glS = { x: 0, y: 0, t: 0, off: 0 };   // the shine's eased place, and the loop that redraws it while he moves
    const draw = () => {
      // the shape it has just before it falls: round. Squashed or stretched it keeps its volume (taller is narrower); its top
      // sways with the page; it sits on its lowest point
      const k = rigid ? 1 : Math.max(0.3, 1 + a), ry = R0 * k, tc = Math.cos(S.turn * Math.PI), rx = R0 / Math.sqrt(k), w = rx * 2, ts = Math.sin(S.turn * Math.PI),   /* turning round: it narrows to its side, then widens showing its back */ cx = rigid ? 0 : lean * 0.6, bot = y, mid = bot - ry, top = bot - 2 * ry, sh = 0.552;
      // a proper drop: a tiny point on top (26/11/2026), the shoulders running up into it; it squashes, stretches and sways with him
      const tip = top - ry * 0.168, t1 = top - ry * 0.065, sh2 = 0.774;
      // his body goes where his eyes go (28/11/2026): the top leans after the gaze, as a head turns with its eyes, and bows a little
      // when he looks down; the bottom stays put, so he sways from where he sits. It follows the same eased gaze the eyes do
      // (28/11/2026, take two: bending only the top made him a chestnut) the whole drop tilts a few degrees on the point he sits on, its
      // shape untouched, and squats a hair when he looks down; the face tilts with him
      const gl = rigid ? 0 : Math.max(-3.5, Math.min(3.5, gX * 1.4)), gv = rigid ? 0 : Math.max(-1.6, Math.min(1.6, gY * 0.5));
      const tA = gl * 1.6 * Math.PI / 180, tc0 = Math.cos(tA), ts0 = Math.sin(tA), sq = 1 - Math.max(0, gv) * 0.012;
      const P = (x, y) => { const yy = bot - (bot - y) * sq, dx = x, dy = yy - bot; return `${(dx * tc0 - dy * ts0).toFixed(2)} ${(bot + dx * ts0 + dy * tc0).toFixed(2)}`; };
      const d = `M ${P(-rx, mid)} C ${P(-rx, mid - ry * sh2)} ${P(cx - rx * 0.142, t1)} ${P(cx, tip)} C ${P(cx + rx * 0.142, t1)} ${P(rx, mid - ry * sh2)} ${P(rx, mid)} C ${P(rx, mid + ry * sh)} ${P(rx * sh, bot)} ${P(0, bot)} C ${P(-rx * sh, bot)} ${P(-rx, mid + ry * sh)} ${P(-rx, mid)} Z`;
      // arms: liquid pushed out of its sides, wide where they leave the body, rounded at the tip, a little curve as if poured
      const arm = (side, ext, ang) => { ext *= Math.abs(tc); if (ext < 0.03) return ""; const A = ang * Math.PI / 180, dx = side * Math.cos(A), dy = -Math.sin(A), nx = -dy, ny = dx;
        const ox = side * rx * 0.78 + cx * 0.3, oy = mid - ry * 0.05, L = 4 + 15 * ext, wb = 4.4, rt = 2.1 + 0.4 * ext, bend = 2.2 * side * Math.sin(A + 0.6);
        const tx = ox + dx * (rx * 0.22 + L), ty = oy + dy * (rx * 0.22 + L), f = (v) => v.toFixed(2);
        return ` M ${f(ox + nx * wb)} ${f(oy + ny * wb)} C ${f(ox + dx * L * 0.55 + nx * (wb * 0.55 + bend))} ${f(oy + dy * L * 0.55 + ny * (wb * 0.55 + bend))} ${f(tx - dx * rt + nx * rt)} ${f(ty - dy * rt + ny * rt)} ${f(tx + nx * rt)} ${f(ty + ny * rt)}`
          + ` Q ${f(tx + dx * rt * 1.5)} ${f(ty + dy * rt * 1.5)} ${f(tx - nx * rt)} ${f(ty - ny * rt)} C ${f(tx - dx * rt - nx * rt)} ${f(ty - dy * rt - ny * rt)} ${f(ox + dx * L * 0.55 - nx * (wb * 0.55 - bend))} ${f(oy + dy * L * 0.55 - ny * (wb * 0.55 - bend))} ${f(ox - nx * wb)} ${f(oy - ny * wb)} Z`; };
      body.setAttribute("d", d); if (el.__clipB) el.__clipB.setAttribute("d", d); if (coldP) { coldP.setAttribute("d", d); coldP.style.opacity = (S.cold * 0.86).toFixed(2); } if (hotP) { hotP.setAttribute("d", d); hotP.style.opacity = (S.hot * 0.8).toFixed(2); } const AR = el.querySelectorAll(".gd-arm"); if (AR.length === 2) { AR[0].setAttribute("d", arm(-1, S.armL, S.armLa)); AR[1].setAttribute("d", arm(1, S.armR, S.armRa)); }   /* behind the body, so they flow out of it */
      const hl = el.querySelector(".gd-h"), unspin = S.flip ? `rotate(${(-S.flip).toFixed(1)} 0 ${(-R0).toFixed(1)}) ` : "";   /* the light comes from above: when it rolls or flips, the shine stays up top */
      // the window light is one fixed place, up on the screen's top left: when he leaves his spot (leaping out at you, rushing up close), the shine slides
      // across him to where that light would now catch him (a highlight halfway between the light's direction and yours), and comes back as he returns
      // (01/12/2026) the shine is painted on him: its place on the drop is fixed to the drop, so wherever he jumps, squashes or rolls it goes
      // with him in the same frame (it used to be eased as a whole, a tenth of a second behind, and looked stuck in the air as he hopped).
      // Only the slide that comes from the window light reaching him from a new angle is eased. It squashes and stretches with him.
      // Two layers, as on a real glossy drop: the wide soft glare, and inside it a small sharp reflection of the window, which slides
      // further than the glare as the angle changes (a mirror image moves more than a glow)
      const bx = 0, by = top + ry * 0.34; let ox = 0, oy = 0;
      if (el.style.scale && el._b) { const br0 = body.getBoundingClientRect(), sc0 = el._b.width ? br0.width / el._b.width : 1;   /* how big he is right now, mid-transition, not where he's headed */
        const hv = (r, k) => { const cx0 = r.left + r.width / 2, cy0 = r.top + r.height / 2, lx = 0.5 * innerWidth - cx0, ly = -0.3 * innerHeight - cy0, lz = 520 / Math.max(0.5, k), n = Math.hypot(lx, ly, lz), hx = lx / n, hy = ly / n, hz = lz / n + 1, m = Math.hypot(hx, hy, hz); return [hx / m, hy / m]; };
        const a0 = hv(el._b, 1), b0 = hv(br0, sc0); ox = (b0[0] - a0[0]) * R0 * 1.4; oy = (b0[1] - a0[1]) * R0 * 1.4; }
      { const nw = performance.now(); if (glS.t && nw - glS.t < 400) { const f = 1 - Math.exp(-(nw - glS.t) / 110); glS.x += (ox - glS.x) * f; glS.y += (oy - glS.y) * f; } else { glS.x = ox; glS.y = oy; } glS.t = nw; glS.off = Math.hypot(ox - glS.x, oy - glS.y); ox = glS.x; oy = glS.y; }
      const sxH = rx / R0, syH = ry / R0, lim = (px, py, m) => { const dx0 = px, dy0 = py - mid, rr = Math.hypot(dx0 / rx, dy0 / ry); return rr > m ? [dx0 / rr * m, mid + dy0 / rr * m] : [px, py]; };   // never off his edge
      const [gx, gy] = lim(bx + ox, by + oy, 0.78), [qx, qy] = lim(bx - 1.7 * sxH + ox * 1.6, by - 1.5 * syH + oy * 1.6, 0.8);
      if (hl) hl.setAttribute("transform", `${unspin}translate(${gx.toFixed(2)} ${gy.toFixed(2)}) scale(${sxH.toFixed(3)} ${syH.toFixed(3)})`);
      { let sp = el.__spec; if (!sp && hl && hl.parentNode) { const NS1 = "http://www.w3.org/2000/svg", sv1 = hl.ownerSVGElement, df1 = sv1 && sv1.querySelector("defs");
          if (df1 && !sv1.querySelector("#gdSpec")) df1.insertAdjacentHTML("beforeend", '<radialGradient id="gdSpec"><stop offset="0" stop-color="#fff8f0" stop-opacity=".9"/><stop offset=".35" stop-color="#fbe9d8" stop-opacity=".62"/><stop offset=".7" stop-color="#f1d2b8" stop-opacity=".16"/><stop offset="1" stop-color="#e9c8ae" stop-opacity="0"/></radialGradient>');
          sp = el.__spec = document.createElementNS(NS1, "ellipse"); sp.setAttribute("class", "gd-spec"); sp.setAttribute("rx", "3.6"); sp.setAttribute("ry", "1.9"); sp.setAttribute("fill", "url(#gdSpec)"); sp.setAttribute("pointer-events", "none"); hl.after(sp); }
        if (sp) { sp.setAttribute("transform", `${unspin}translate(${qx.toFixed(2)} ${qy.toFixed(2)}) scale(${sxH.toFixed(3)} ${syH.toFixed(3)}) rotate(-14)`); if (hl) sp.style.cssText = hl.style.cssText; } }   /* hidden or faded whenever the glare is */
      // (01/12/2026) the real-drop light (rim shade, amber foot, the strip light's reflection over his crown) is drawn for him standing still:
      // here it is carried onto him as he is now, sat on his foot, squashed or stretched, tilted with him; the light from above stays
      // above when he flips, and the reflection slides with the angle of the light as the shine does
      { if (!el.__reS || !el.__reS.isConnected) { el.__reS = el.querySelector(".re-shade"); el.__reP = el.querySelector(".re-spec"); }
        if (el.__reS) { const deg = (tA * 180 / Math.PI).toFixed(2), base = `rotate(${deg} 0 ${bot.toFixed(2)}) translate(0 ${mid.toFixed(2)}) scale(${(rx / R0).toFixed(3)} ${(ry / R0).toFixed(3)}) translate(0 ${R0})`;
          el.__reS.setAttribute("transform", unspin + base); if (el.__reP) el.__reP.setAttribute("transform", `translate(${(ox * 1.6).toFixed(2)} ${(oy * 1.6).toFixed(2)}) ${unspin}${base}`); } }
      const tm = ((S.turn % 2) + 2) % 2, back = tm > 0.5 && tm < 1.5, tbA = S.tumble * Math.PI * 2, tv = Math.cos(tbA), tw = Math.sin(tbA); const zf = Math.min(tc, tv); eyes.style.opacity = eyesOff || (back && tv >= 0) ? "0" : Math.max(0, Math.min(1, (zf - 0.03) / 0.22)).toFixed(3);   /* how much they face you: a soft fade at the rim, not a blink out */   /* a roly-poly: the face rolls down and under, round the back, and comes back over the top */   /* turn 0→1 shows its back, 0→2 is a whole spin */
      const bt = el.querySelector(".gd-butt"); if (bt) { bt.style.opacity = back ? "1" : "0"; bt.setAttribute("d", `M ${cx * 0.2} ${(bot - ry * 0.62).toFixed(2)} Q ${(cx * 0.2 + 1.2).toFixed(2)} ${(bot - ry * 0.3).toFixed(2)} 0 ${(bot - 1.2).toFixed(2)}`); }   /* its back: no face, just a little crease */

      if (!inStep && !raf && Math.abs(gX - lookX) + Math.abs(gY - lookY) > 0.01) requestAnimationFrame(() => go());   /* a new place to look: the loop eases the eyes there */
      const ey0 = mid - 1, ex0 = cx * 0.55 + gX + ts * rx * 0.92, edy = (ey0 - bot) * sq, ex = ex0 * tc0 - edy * ts0, ey = bot + ex0 * ts0 + edy * tc0;   /* the face tilts with the body: on the tilted drop its centre line leans the same few degrees */   /* turning round, it stays a round drop: the face slides round to its side and out of sight, as on a ball */
      eSX = Math.min(1.25, w / 31) * Math.max(0.06, Math.abs(tc)); eSY = Math.min(1.3, k) * Math.max(0.06, Math.abs(tv));   // how the face is stretched, so perfectly round eyes can undo it
      eyes.setAttribute("transform", `translate(${ex.toFixed(2)} ${(ey + 12 + gY + tw * ry * 0.92).toFixed(2)}) scale(${(Math.min(1.25, w / 31) * Math.max(0.06, Math.abs(tc))).toFixed(3)} ${Math.min(1.3, k).toFixed(3)}) translate(0 -12) scale(1 ${Math.max(0.06, Math.abs(tv)).toFixed(3)}) translate(0 12)`);
      // the face: two eyes (each can open wider or close on its own), happy eyes (^ ^), cheeks that blush. No mouth: the eyes say it all
      // happy: no more ^ ^ arches. The eyes stay round, grow a touch, lift a little and light up with two sparkles each
      const L = el.querySelector(".gd-l"), R = el.querySelector(".gd-r"), op = 1 - 0.12 * S.happy, big = 1 + 0.14 * S.happy;
      L.setAttribute("rx", (2.4 * S.eyeSL * big).toFixed(2)); L.setAttribute("ry", Math.max(0, 3.4 * blink * Math.max(1, S.eyeL) * S.eyeSL * big).toFixed(2));   /* only a blink closes his eyes: no squints, no sleepy lids (27/11/2026) */
      R.setAttribute("rx", (2.4 * S.eyeSR * big).toFixed(2)); R.setAttribute("ry", Math.max(0, 3.4 * blink * Math.max(1, S.eyeR) * S.eyeSR * big).toFixed(2));

      // no mouth, ever (27/11/2026): a smile is in the eyes alone, the lower lids lifting into happy arcs
      // no mouth: a smile lifts the lower lids (smiling eyes); a frown tips the eyes down at the outer corners (sad); a yawn squeezes them
      const c = Math.max(-1, Math.min(1, S.smile)), lift = c > 0 ? c : 0, sad = c < 0 ? -c : 0;
      /* (a smile no longer lifts the lower lids: his eyes stay open, a smile is a little lift and a brightening) */
      // shut eyes leave a short black line, never nothing: an eye nearly closed stays a thin slit (Nov 2026: was hidden)
      [L, R].forEach((e0) => { if (parseFloat(e0.getAttribute("ry")) < 0.32) e0.setAttribute("ry", "0.32"); e0.style.visibility = ""; });   // a blink closes them to a hairline (27/11/2026: was a third open)
      // perfectly round eyes (hypnosis): each eye's height matches its width as it shows on screen, whatever stretch the face has; a blink still shuts them
      if (S.rnd > 0) [L, R].forEach((e0) => { const rx0 = parseFloat(e0.getAttribute("rx")), ry0 = parseFloat(e0.getAttribute("ry")), to = Math.max(0.9, rx0 * eSX / Math.max(0.06, eSY) * blink); e0.setAttribute("ry", (ry0 + (to - ry0) * S.rnd).toFixed(2)); });
      L.setAttribute("transform", `translate(${(1.6 * S.cross + S.near).toFixed(2)} ${(-1.1 * lift + 1.4 * sad - 0.6 * S.happy + 0.25 * S.cross).toFixed(2)}) rotate(${(-28 * sad + 9 * S.cross).toFixed(1)} -6 -12)`); R.setAttribute("transform", `translate(${(-1.6 * S.cross - S.near).toFixed(2)} ${(-1.1 * lift + 1.4 * sad - 0.6 * S.happy + 0.25 * S.cross).toFixed(2)}) rotate(${(28 * sad - 9 * S.cross).toFixed(1)} 6 -12)`);   /* cross-eyed: both drift a little towards each other and tip in slightly */   /* sad: tipped and a little lower */
      try { eyeShapes(L, R); } catch (e) {}   // the eyes as drawn: the two ovals above stay as their measure, unseen
      // (no cheeks: the shy blush was taken out, 25/11/2026)
      // its phone: held low in front, screen lit; the light tints its eyes and lights its face from below
      { const fo = el.querySelector(".gd-fone"), gl = el.querySelector(".gd-glow"); if (fo) { fo.style.opacity = S.fone.toFixed(2); fo.setAttribute("transform", `translate(${(lean * 0.4 - 4.15 * S.duo).toFixed(2)} ${(y - 3.5 + (1 - S.fone) * 9).toFixed(2)}) rotate(${(90 * S.land).toFixed(2)} 0 0.25)`);
            { const sq = foldOut ? 1 : 0; fo.querySelectorAll(".gd-fone-b").forEach((rc) => { rc.setAttribute("y", (-6 + 1.4 * sq).toFixed(2)); rc.setAttribute("height", (12.5 - 2.8 * sq).toFixed(2)); rc.setAttribute("rx", (1.6 + 0.6 * sq).toFixed(2)); }); }   /* the folding one is squarer: each half about 8 by 9.7, rounder corners; open, it's a little tablet */
            { const f2 = fo.querySelector(".gd-fone-2"); if (f2) { f2.setAttribute("opacity", S.duo > 0.02 ? "1" : "0"); f2.setAttribute("transform", `translate(4.3 0) scale(${Math.max(0.001, S.duo).toFixed(3)} 1) translate(-4.3 0)`); } }   /* the folding phone: a second screen swings open beside the first */   /* held straight up, or turned on its side to watch something */
          }   /* its back faces you, all black: you only see it light up the face */
        if (gl) { if (S.fone > 0.01) { if (!tvRaf) tvRaf = requestAnimationFrame(tvTick); } else gl.style.opacity = "0"; }
        eyes.style.fill = ""; }
      if (rollU) el.style.translate = `${(S.jx * rollU).toFixed(1)}px 0`;   /* rolling across the screen: the whole drop travels, so nothing of him is ever outside his own box (Safari cut him off on the right) */
      all.setAttribute("transform", `translate(${(rollU ? 0 : S.jx).toFixed(2)} ${(jy - S.float).toFixed(2)})${S.flip ? ` rotate(${S.flip.toFixed(1)} 0 ${(-R0).toFixed(1)})` : ""}`);
      if (shd) { const up = Math.max(0, -(jy - S.float) - Math.min(0, y)), f = Math.max(0.25, 1 - up / 40);   // up: how far above the floor he is
        shd.setAttribute("cx", (rollU ? 0 : S.jx).toFixed(2)); shd.setAttribute("cy", "1.2"); shd.setAttribute("rx", (R0 * 1.05 * (0.55 + 0.45 * f) * Math.min(1.3, 1 / Math.sqrt(Math.max(0.3, rigid ? 1 : 1 + a)))).toFixed(2)); shd.setAttribute("ry", (2.1 * (0.6 + 0.4 * f)).toFixed(2)); shd.style.opacity = (0.5 * f).toFixed(2); }
      };   /* a backflip turns it about its middle */
    // small timed changes (a lid closing, an eye opening wide), eased in and out, run in the same frame loop as the physics
    const ease = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    const tween = (key, to, ms, delay = 0, ez) => new Promise((res) => setTimeout(() => { tws = tws.filter((t) => { if (t.key !== key) return true; t.res(); return false; });   /* a change taken over still settles its promise */
      tws.push({ key, from: S[key], to, t0: performance.now(), ms, res, ez }); go(); }, delay));
    const setK = (key, v) => { S[key] = v; };
    // one move at a time: when a new move takes over (a tap, a chat reply), the one still running is cut at its next step, and what it left behind is tidied
    let fxStop = null;   // a running effect's own off switch (the hypno eyes)
    let curRun = 0, abort = false, freeReq = false, pending = null; const CUT = { cut: true };   // curRun: a move is running; abort: it is being cut for the next one
    const face = (o, ms) => { const g = curRun; return Promise.all(Object.entries(o).map(([k, v]) => tween(k, v, ms))).then(() => { if (g && abort) throw CUT; }); };
    const REST = { grin: 0, eyeL: 1, eyeR: 1, smile: 0, happy: 0, eyeSL: 1, eyeSR: 1, blush: 0, cross: 0 };
    const wait = (ms) => { const g = curRun; return new Promise((r, j) => setTimeout(() => g && abort ? j(CUT) : r(), ms)); };
    let acting = false, solo = false, texT = 0, texting = false;   // one expression at a time; a "solo" (laser eyes, hypnosis, coming up close) can't be cut short by anything
    let wantText = false;   // typing an answer: the phone comes out, but a trick puts it away first and it comes back after
    let runN = 0, pageDent = null;
    const tidyUp = () => { try { foldOut = false; if (el.style.scale || el.style.translate) nearDone();   /* a folding phone cut short: the next phone is the normal one */ el.style.filter = ""; rigid = false; gazeLock = false; S.rnd = 0; S.near = 0; el.querySelectorAll(".gd-l, .gd-r").forEach((e0) => { e0.style.opacity = ""; }); el.querySelectorAll(".gd-hyp").forEach((g0) => g0.remove()); document.querySelectorAll(".gd-hypov").forEach((g0) => g0.remove()); eyesOff = false; if (pageDent) { pageDent.cancel(); pageDent = null; }
        el.querySelectorAll(".gd-hyp").forEach((n) => n.remove()); S.flip = 0; S.tumble = 0; if (S.fone) tween("fone", 0, 140); dancing = false; } catch (e) {} };
    // never two moves at once: a move asked for while another runs (after free(): a tap, a chat reply) waits for that one to be cut at its next step, then plays
    const act = async (fn, alone) => { if (acting) { if (freeReq && !solo) { pending = [fn, alone]; if (curRun) abort = true; } return; }
      acting = true; solo = !!alone; freeReq = false; curRun = ++runN; if (texting) { texting = false; clearInterval(texT); tween("fone", 0, 140); }
      try { await fn(); } catch (e) { if (e !== CUT) console.error(e); }
      curRun = 0; const wasCut = abort; abort = false;
      if (wasCut) { tidyUp(); acting = false; solo = false; const nx = pending; pending = null; if (nx) act(nx[0], nx[1]); return; }
      try { await face(REST, 260); } catch (e) {} acting = false; solo = false; abort = false;
      { const nx = pending; pending = null; if (nx) return act(nx[0], nx[1]); } if (wantText && !texting) text(true); };
    const step = (t) => { raf = 0; inStep = true; const dt = Math.min(0.032, last ? (t - last) / 1000 : 0.016); last = t;
      tws = tws.filter((tw) => { const x = Math.min(1, (performance.now() - tw.t0) / tw.ms); setK(tw.key, tw.from + (tw.to - tw.from) * (tw.ez || ease)(x)); if (x >= 1) { tw.res(); return false; } return true; });
      if (phase === "fall") { vy += G * dt; y += vy * dt; if (y >= 0) { y = 0; phase = "rest"; round = 0; va = -Math.min(14, vy / 90); vy = 0; if (!landedOnce) { landedOnce = true; setTimeout(showOff, 1600); } } }   // lands: flattens with the speed it had, then rings
      if (jv || jy) { const dh = dt / 1.45; jv += G * 0.75 * dh; jy += jv * dh; if (jy >= 0) { jy = 0; if (jv > 50) va -= Math.min(4.5, jv / 80); jv = 0; } }   // a hop: up, then down with a little splat
      va += (-wS * wS * (a - S.aRest) - 2 * zS * wS * va) * dt; a += va * dt;
      vl += (-wL * wL * (lean - leanTo) - 2 * zL * wL * vl) * dt; lean += vl * dt; leanTo *= Math.pow(0.02, dt);
      { const f = 1 - Math.exp(-dt / (performance.now() < gFast ? 0.085 : 0.24)); gX += (lookX - gX) * f; gY += (lookY - gY) * f; }   // at rest his eyes jump as eyes do (gFast, 29/11/2026); in a move they glide   // his eyes glide to where he looks, never snap
      draw();
      const moving = jv !== 0 || jy !== 0 || tws.length > 0 || phase === "fall" || Math.abs(a - S.aRest) > 0.002 || Math.abs(a) > 0.002 || Math.abs(va) > 0.01 || Math.abs(lean) > 0.05 || Math.abs(vl) > 0.05 || Math.abs(leanTo) > 0.05 || Math.abs(gX - lookX) + Math.abs(gY - lookY) > 0.01;
      inStep = false; if (moving) raf = requestAnimationFrame(step); else { last = 0; a = S.aRest; va = 0; gX = lookX; gY = lookY; draw(); } };
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    const poke = (amt) => { if (still()) return; va += amt; go(); };
    draw();
    let lastAct = 0; ["scroll", "pointerdown", "keydown"].forEach((t) => addEventListener(t, () => { lastAct = performance.now(); }, { passive: true, capture: true }));
    // just landed for the first time: he checks his phone first, before the rest of his life begins
    let landedOnce = false;
    const showOff = () => { return; /* kept simple: no show on landing */ if (still() || (opt.paused && opt.paused()) || solo) return; freeReq = true;   /* the hello's smile gives way to the show */ const r0 = el.getBoundingClientRect(); if (r0.bottom < 0 || r0.top > innerHeight) return;
      onPhone(); };   /* the first thing he does is check his phone (sometimes turned sideways for a video, sometimes the folding one); then his usual random life */
    // the first time it comes into view it's simply there (it used to drop in from above): a moment later, its first show
    let fell = false;
    const fall = () => { if (fell || still()) return; fell = true; if (!landedOnce) { landedOnce = true; setTimeout(showOff, (opt.delay || 0) + 1600); } };
    if (!opt.manualFall && "IntersectionObserver" in window) new IntersectionObserver((es) => { if (es[0].isIntersecting && es[0].intersectionRatio > 0.6) fall(); }, { threshold: [0, 0.6, 1] }).observe(el);
    // the page moving: a fast lift. It squashes as the page speeds up (it feels heavier), stretches tall as it slows (lighter),
    // and rings in between. Scrolling down carries it up the screen, like a lift going up
    let lastY = scrollY, lastT = performance.now(), lastV = 0, stopT = 0;
    const lift = () => { return; /* kept simple: the page scrolls, he stays put */ const now = performance.now(), v = (scrollY - lastY) / Math.max(8, now - lastT); lastY = scrollY; lastT = now;
      if (still() || phase === "fall") return; const r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) { lastV = v; return; }
      const dv = Math.max(-3, Math.min(3, v - lastV)); lastV = v; va -= dv * 2.4; a = Math.max(-0.35, Math.min(0.45, a)); go();
      clearTimeout(stopT); stopT = setTimeout(() => { if (Math.abs(lastV) > 0.05) { va += Math.max(-3, Math.min(3, lastV)) * 2.4; lastV = 0; go(); } }, 90); };   // the page stops: it stretches
    addEventListener("scroll", lift, { passive: true });
    // touched: a squeeze, then it rings (6 to 9% of its size, as a real drop pushed gently)
    // kept simple: no squeeze when touched or hovered
    // blink patterns (27/11/2026): never the same twice running. How many, how fast, how deep and how long shut all change:
    // one, a slow sleepy one, a flutter of three or four quick ones, a pair, slow-then-quick, a half blink, one held shut, a quick one…
    // each step: C ms to close, H shut, O to open, k how far (0.1 shut, 0.5 half), gap before the next
    window.__gdBlinks = window.__gdBlinks || (() => { let last = ""; const R = Math.random;
      const b = (sp, o = {}) => { const j = sp * (0.85 + R() * 0.3); return { C: 80 * j, H: 35 * j, O: 150 * j, k: 0.1, gap: 90 + R() * 140, ...o }; };
      const P = [["one", 18, () => [b(1)]], ["quick", 10, () => [b(0.6)]], ["slow", 9, () => [b(1.9, { H: 190 })]],
        ["pair", 14, () => [b(1, { gap: 110 + R() * 90 }), b(1)]], ["flutter", 8, () => Array.from({ length: 3 + (R() < 0.5 ? 1 : 0) }, () => b(0.55, { gap: 45 + R() * 45 }))],
        ["slow-quick", 7, () => [b(1.7, { gap: 170 + R() * 80 }), b(0.6)]], ["quick-slow", 6, () => [b(0.6, { gap: 120 }), b(1.6, { H: 150 })]],
        ["half", 8, () => [b(1, { k: 0.5 })]], ["half-full", 6, () => [b(0.8, { k: 0.55, gap: 80 + R() * 60 }), b(1)]],
        ["hold", 7, () => [b(1.2, { H: 380 + R() * 300 })]], ["three", 7, () => [b(0.9, { gap: 140 + R() * 60 }), b(0.9, { gap: 140 + R() * 60 }), b(0.9)]]];
      return () => { const pool = P.filter((x) => x[0] !== last); let r = R() * pool.reduce((t, x) => t + x[1], 0); const pk = pool.find((x) => (r -= x[1]) < 0) || pool[0]; last = pk[0];
        const st = pk[2](); st.ms = st.reduce((t, x, i) => t + x.C + x.H + x.O + (i < st.length - 1 ? x.gap : 0), 0); return st; }; })();
    // a blink that closes over 110 ms, holds a moment and opens over 170 ms (a snap shut and open looked mechanical); a pattern's step sets its own speeds
    const blinkSoft = (k = 0.1, sp = null) => new Promise((done) => { const t0 = performance.now(), C = sp ? sp.C : 110, H = sp ? sp.H : 70, O = sp ? sp.O : 170; if (sp) k = sp.k;
      const step = (now) => { const t = now - t0, e = (x) => x * x * (3 - 2 * x); blink = t < C ? 1 - (1 - k) * e(t / C) : t < C + H ? k : t < C + H + O ? k + (1 - k) * e((t - C - H) / O) : 1; draw();
        if (t < C + H + O) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
    // its life at rest: a blink now and then, a look round, a small breath. Never on a beat
    // a wink: one lid down and up, a little lean towards that side
    const wink = () => act(async () => { const right = Math.random() < 0.6, k = right ? "eyeR" : "eyeL"; leanTo = right ? 1.5 : -1.5; await tween(k, 0.08, 110); tween("smile", 0.6, 160); await wait(260); await tween(k, 1, 160); await wait(200); });
    // a yawn: it stretches up, eyes squeezed shut, holds, then lets go with a small shake
    // the phone's light on his face flickers like a video: every half second or so a new "shot" (its own colour and brightness),
    // with a quick shimmer inside each. Drawn on its own while the phone is up, so it keeps going between his moves
    let tvRaf = 0, tvShot = -1, tvCol = [191, 227, 255], tvTo = [191, 227, 255], tvLvl = 0.8, tvLvlTo = 0.8, tvX = 0;
    const TV = [[191, 227, 255], [255, 214, 168], [200, 255, 214], [255, 186, 200], [232, 232, 255], [150, 196, 255], [255, 240, 200], [180, 255, 240]];
    const tvTick = (now) => { tvRaf = 0; const gl = el.querySelector(".gd-glow"), st = el.querySelectorAll("radialGradient[id^='gdGlow'] stop"); if (!gl) return;
      if (S.fone <= 0.01) { gl.style.opacity = "0"; return; }
      const shot = Math.floor(now / 520 + Math.sin(now / 1700) * 0.6); if (shot !== tvShot) { tvShot = shot; tvTo = TV[Math.floor(Math.random() * TV.length)]; tvLvlTo = 0.45 + Math.random() * 0.55; tvX = (Math.random() - 0.5) * 3; }
      tvCol = tvCol.map((c, i) => c + (tvTo[i] - c) * 0.35); tvLvl += (tvLvlTo - tvLvl) * 0.3;
      const fl = tvLvl * (0.9 + 0.1 * Math.sin(now / 37) * Math.sin(now / 91)), col = `rgb(${tvCol.map((c) => Math.round(c)).join(",")})`;
      st.forEach((x) => x.setAttribute("stop-color", col)); gl.style.opacity = (S.fone * fl).toFixed(3); gl.setAttribute("cx", tvX.toFixed(2));
      tvRaf = requestAnimationFrame(tvTick); };
    // now and then he turns the phone on its side and watches something: eyes fixed on it, the screen's light flickering on his face, a laugh or a wow
    const watchPhone = async () => { lookY = 1.6; lookX = 0; draw(); await tween("land", 1, 520); await face({ eyeL: 0.9, eyeR: 0.9, eyeSL: 1.08, eyeSR: 1.08 }, 300);
      const end = performance.now() + 4500 + Math.random() * 2500;
      while (performance.now() < end) { await wait(900 + Math.random() * 900); const r0 = Math.random();
        if (r0 < 0.25) { await face({ smile: 1, happy: 1, eyeL: 0.7, eyeR: 0.7 }, 160); for (let i = 0; i < 3; i++) { poke(i % 2 ? 1.2 : -1.4); await wait(180); } await face({ smile: 0, happy: 0, eyeL: 0.9, eyeR: 0.9 }, 260); }
        else if (r0 < 0.4) { await face({ eyeSL: 1.35, eyeSR: 1.35 }, 140); poke(-1.2); await wait(700); await face({ eyeSL: 1.08, eyeSR: 1.08 }, 300); }
        else if (r0 < 0.55) await blinkSoft(); }
      await face({ eyeSL: 1, eyeSR: 1 }, 200); await tween("land", 0, 420); };
    // the folding phone is the same size shut and open (26/11/2026): when it's the folding one it comes out already squarer, and
    // opening it only swings the second screen out beside the first; nothing else grows or shrinks
    const onPhone = () => act(async () => { const fold = Math.random() < 0.18; S.scroll = 0; S.land = 0; S.duo = 0; try { if (S.fone > 0.05) await face({ fone: 0 }, 160); foldOut = fold; await onPhone0(fold); } finally { foldOut = false; } });   /* a phone still out from a move cut short goes away first: no phone ever changes size in his hand */
    const onPhone0 = async (fold) => { await face({ fone: 1 }, 380);
      // now and then it's a folding phone: it opens out to two screens, he scrolls, a wow, and folds it shut again
      if (fold) { lookY = 2.2; draw(); await face({ eyeL: 0.8, eyeR: 0.8 }, 200); await wait(300); await tween("duo", 1, 650); await face({ eyeSL: 1.3, eyeSR: 1.3 }, 160); poke(-1.2); await wait(700); await face({ eyeSL: 1, eyeSR: 1 }, 300);
        for (let i = 0; i < 3; i++) { lookX = i % 2 ? 1.6 : -1.6; draw(); await wait(700 + Math.random() * 400); await tween("scroll", S.scroll + 1, 260); }
        lookX = 0; draw(); await face({ smile: 0.8, happy: 0.6 }, 200); await wait(600); await tween("duo", 0, 450); await wait(250); lookY = 0; draw(); await face({ fone: 0, eyeL: 1, eyeR: 1, smile: 0, happy: 0 }, 320); S.scroll = 0; return; }
      if (Math.random() < 0.35) { lookY = 2.2; draw(); await face({ eyeL: 0.8, eyeR: 0.8 }, 200); await wait(500); await watchPhone(); await wait(300); lookY = 0; draw(); await face({ fone: 0, eyeL: 1, eyeR: 1, smile: 0, happy: 0 }, 320); S.scroll = 0; return; }
      lookY = 2.2; lookX = 0; draw(); await face({ eyeL: 0.8, eyeR: 0.8 }, 200);
      // what he reads gets a face: a laugh, a fright, boredom, dozing off over it, a wow, a sad face. One or two per look at the phone
      const REACT = {
        laugh: async () => { await face({ smile: 1, happy: 1, eyeL: 0.7, eyeR: 0.7 }, 160); for (let i = 0; i < 4; i++) { poke(i % 2 ? 1.4 : -1.6); jv = -70; go(); await wait(190); } await wait(350); await face({ smile: 0, happy: 0, eyeL: 0.8, eyeR: 0.8 }, 260); },
        scared: async () => { tween("aRest", 0.12, 120); leanTo = -2.6; lookY = 1.2; draw(); go(); await face({ eyeSL: 1.45, eyeSR: 1.45, eyeL: 1.2, eyeR: 1.2, smile: -0.6 }, 110); jv = -150; go();
          for (let i = 0; i < 6; i++) { leanTo = i % 2 ? -2.2 : -3; go(); await wait(70); } await wait(700); tween("aRest", 0, 400); leanTo = 0; lookY = 2.2; draw(); await face({ eyeSL: 1, eyeSR: 1, eyeL: 0.8, eyeR: 0.8, smile: 0 }, 420); },
        bored: async () => { await face({ eyeL: 0.4, eyeR: 0.4, smile: -0.25 }, 600); leanTo = 1.6; go(); for (let i = 0; i < 2; i++) { await wait(900); await tween("scroll", S.scroll + 1, 700); } leanTo = 0; go(); await face({ eyeL: 0.8, eyeR: 0.8, smile: 0 }, 300); },
        sleepy: async () => { await face({ eyeL: 0.35, eyeR: 0.35 }, 900); tween("aRest", 0.1, 900); leanTo = 1.8; go(); await face({ eyeL: 0, eyeR: 0, fone: 0.75 }, 900); await wait(900);
          poke(1.6); tween("aRest", 0, 160); leanTo = 0; go(); await face({ eyeL: 1.25, eyeR: 1.25, eyeSL: 1.2, eyeSR: 1.2, fone: 1 }, 120); await wait(500); await face({ eyeL: 0.8, eyeR: 0.8, eyeSL: 1, eyeSR: 1 }, 300); },
        wow: async () => { await face({ eyeSL: 1.35, eyeSR: 1.35, eyeL: 1.1, eyeR: 1.1 }, 140); poke(-1.4); await wait(1100); await face({ eyeSL: 1, eyeSR: 1, eyeL: 0.8, eyeR: 0.8 }, 300); },
        sad: async () => { await face({ smile: -1, eyeL: 0.7, eyeR: 0.7 }, 500); tween("aRest", 0.06, 500); await wait(1300); tween("aRest", 0, 400); await face({ smile: 0, eyeL: 0.8, eyeR: 0.8 }, 400); } };
      const keys = Object.keys(REACT), first = keys[Math.floor(Math.random() * keys.length)];
      for (let i = 0; i < 3; i++) { await wait(500 + Math.random() * 400); await tween("scroll", S.scroll + 1, 260); }
      await REACT[first]();
      if (Math.random() < 0.5) { const nx = keys.filter((k) => k !== first)[Math.floor(Math.random() * (keys.length - 1))]; await wait(400); await tween("scroll", S.scroll + 1, 260); await wait(500); await REACT[nx](); }
      await tween("scroll", S.scroll + 1, 260); await wait(500); lookY = 0; draw(); await face({ fone: 0, eyeL: 1, eyeR: 1, smile: 0, happy: 0 }, 320); S.scroll = 0; };
    const yawn = () => grin();   // no yawning any more (27/11/2026): a happy look instead
    const smile = () => act(async () => { await face({ smile: 1, eyeL: 0.8, eyeR: 0.8 }, 260); await wait(1400 + Math.random() * 800); });
    // happy: eyes curve up (^ ^), a big smile, a little bounce
    const happy = () => act(async () => { await face({ happy: 1, smile: 1 }, 200); poke(-1.8); await wait(1300); });
    // surprised: eyes wide, a small O, it stretches up
    // boo! it swells up fast with huge eyes, holds it, then shrinks back and giggles at its own joke
    const boo = () => act(async () => { if (still()) return; el.style.transformOrigin = "50% 100%"; el.style.transition = "scale .22s cubic-bezier(.2,1.8,.4,1)"; el.style.zIndex = "45";
      await face({ eyeSL: 1.7, eyeSR: 1.7, eyeL: 1.2, eyeR: 1.2 }, 90); el.style.scale = "2.6"; poke(2.6); await wait(260); poke(-2.2); await wait(700);
      el.style.transition = "scale .45s cubic-bezier(.4,0,.2,1)"; el.style.scale = "1"; await face({ eyeSL: 1, eyeSR: 1, eyeL: 1, eyeR: 1, happy: 1, blush: 0.6 }, 300); await wait(450);
      for (let i = 0; i < 3; i++) { jv = -140; go(); await wait(250); } await wait(500); await face({ happy: 0, blush: 0 }, 300); el.style.zIndex = ""; el.style.transition = ""; });
    // thinking: the eyes drift up and to one side, then the other, with a slow half-blink and a little lean, for as long as the thought takes
    const think = (ms) => act(async () => { const end = performance.now() + (ms || 1500); let side = Math.random() < 0.5 ? -1 : 1;
      await face({ eyeL: 0.8, eyeR: 0.8 }, 200);
      while (performance.now() < end - 250) { lookX = side * 2.6; lookY = -2.2; leanTo = side * 0.8; draw(); await wait(Math.min(650, end - performance.now() - 250)); side = -side; if (Math.random() < 0.35) { blink = 0.35; draw(); await wait(160); blink = 1; draw(); } }
      lookX = 0; lookY = 0; leanTo = 0; draw(); await face({ eyeL: 1, eyeR: 1 }, 150); });
    const surprised = () => act(async () => { tween("aRest", 0.1, 140); await face({ eyeSL: 1.4, eyeSR: 1.4 }, 140); await wait(900); tween("aRest", 0, 300); poke(-0.8); });
    // sleepy: lids droop slowly, it leans and nods off, then wakes with a start
    const sleepy = () => act(async () => { await face({ eyeL: 0.35, eyeR: 0.35 }, 900); leanTo = 2; await wait(700); await face({ eyeL: 0.12, eyeR: 0.12 }, 600); leanTo = 3; await wait(900);
      leanTo = 0; poke(-1.6); await face({ eyeL: 1, eyeR: 1, eyeSL: 1.3, eyeSR: 1.3 }, 120); await wait(500); });
    // curious: one eye opens wider, it tilts and looks to one side
    // bored: heavy lids, a slow look away to one side, then the other, a little slump
    const bored = () => act(async () => { const s = Math.random() < 0.5 ? -1 : 1; await face({ eyeL: 0.42, eyeR: 0.42 }, 600); lookX = s * 2.6; lookY = 1.6; leanTo = s * 1.4; draw(); await wait(1900);
      lookX = -s * 2.6; leanTo = -s * 1.4; draw(); await wait(1700); lookX = 0; lookY = 0; leanTo = 0; draw(); });
    const curious = () => act(async () => { const s = Math.random() < 0.5 ? -1 : 1; lookX = s * 3; leanTo = s * 2.5; draw(); await face({ eyeSL: 1.15, eyeSR: 1.15 }, 220);   /* both eyes alike, always: never one big and one small */ await wait(1300); lookX = 0; leanTo = 0; draw(); });
    // hmm: looks up to one side, both eyes narrowed a little
    const hmm = () => act(async () => { lookX = 2.5; lookY = -2; draw(); await face({ eyeL: 0.7, eyeR: 0.7 }, 240); await wait(1300); lookX = 0; lookY = 0; draw(); });
    const moon = () => act(async () => { await tween("turn", 1, 420); for (let i = 0; i < 4; i++) { leanTo = i % 2 ? 2.4 : -2.4; poke(-0.8); draw(); await wait(170); } leanTo = 0; await wait(500);
      await tween("turn", 0, 380); await face({ blush: 1, happy: 1 }, 200); await wait(1100); });
    // a backflip: it crouches, springs up, turns right over backwards in the air, and lands with a splat and happy eyes
    const backflip = () => act(async () => { tween("aRest", -0.18, 170); await face({ eyeL: 0.6, eyeR: 0.6 }, 170);
      tween("aRest", 0.14, 120); jv = -400; go(); await tween("flip", -360, 620); S.flip = 0; tween("aRest", 0, 200); poke(-3.4); await face({ happy: 1, eyeL: 1, eyeR: 1 }, 140); await wait(900); });
    // roll: like a ball, it turns as it goes (the distance matches the turn, so it doesn't skid), off to one side, all the way across to the other, and home
    const roll = () => act(async () => { const s0 = Math.random() < 0.5 ? -1 : 1, deg = 200, d = deg * Math.PI / 180 * R0;
      // first, furtive: head still and a touch low, eyes narrowed to slits, darting one way, the other, back again, as if
      // making sure nobody is watching; then wide open and off
      leanTo = 0; lookY = 0.4; tween("aRest", -0.05, 260); await face({ eyeL: 0.5, eyeR: 0.5, smile: -0.1 }, 220);
      for (const [x, ms] of [[-3.8, 460], [3.8, 460], [-3.8, 260], [3.8, 300]]) { lookX = x * s0; draw(); await wait(ms); }
      lookX = 0; lookY = 0; draw(); await wait(160); tween("aRest", 0, 200);
      await face({ eyeL: 1, eyeR: 1, smile: 0, eyeSL: 1.1, eyeSR: 1.1 }, 150); rigid = true; a = S.aRest = 0; va = 0; lean = 0; vl = 0; leanTo = 0;
      // all the way to one edge of the screen, across to the other, then home to the middle: how far, in his own units, measured
      // from where he sits; the turn matches the distance, so he rolls rather than slides
      const sv = el.querySelector("svg"), sr = sv && sv.getBoundingClientRect(), bb = body.getBoundingClientRect(), u = sr && sr.width ? sr.width / 64 : 3, half = bb.width / 2 / u, pad = 20 / u;   /* a little off the edge: his rolling outline is wider than at rest */
      const toL = Math.max(8, (bb.left + bb.width / 2) / u - half - pad), toR = Math.max(8, (innerWidth - (bb.left + bb.width / 2)) / u - half - pad);
      rollU = u; const far1 = s0 < 0 ? toL : toR, far2 = s0 < 0 ? toR : toL, spin = (x) => x / R0 * 180 / Math.PI, ms = (x) => Math.max(600, Math.min(1900, x * 15));
      await Promise.all([tween("flip", s0 * spin(far1), ms(far1)), tween("jx", s0 * far1, ms(far1))]); poke(-1.2); await wait(220);
      await Promise.all([tween("flip", -s0 * spin(far2), ms(far1 + far2)), tween("jx", -s0 * far2, ms(far1 + far2))]); poke(-1.2); await wait(220);
      await Promise.all([tween("flip", 0, ms(far2)), tween("jx", 0, ms(far2))]); S.flip = 0; S.jx = 0; rollU = 0; el.style.translate = ""; rigid = false; poke(-2); await face({ happy: 1 }, 140); await wait(700); });
    // roly-poly: a crouch, then forward roly-polies in place, the face rolling under and coming back over the top; a splat and happy eyes
    const rolypoly = () => act(async () => { tween("aRest", -0.16, 180); await face({ eyeL: 0.7, eyeR: 0.7 }, 180); rigid = true; a = S.aRest = 0; va = 0; lean = 0; vl = 0; leanTo = 0;
      // each roll brings it towards you: it grows and comes a little down the screen, as if nearer
      const near = !still(); if (near) nearTo(3.4, 1, 1300);   // each roll brings it towards you, to the middle of the screen
      // two roly-polies in one go, no stop between, coming much closer as it rolls
      jv = -150; go(); setTimeout(() => { jv = -150; go(); }, 650); await tween("tumble", 2, 1300);
      S.tumble = 0; rigid = false; poke(-3); await face({ happy: 1, eyeL: 1, eyeR: 1 }, 140); await wait(450);
      // then hops back to its place: two hops, shrinking back
      if (near) { const H = "cubic-bezier(.3,.7,.4,1)"; jv = -260; go(); nearTo(2, 0.5, 380, H); await wait(420); jv = -240; go(); nearTo(1.35, 0.18, 380, H); await wait(420); jv = -200; go(); await nearTo(1, 0, 400, H); poke(-1.8); nearDone(); }
      await wait(300); }, true);
    // cross-eyed: both eyes slide in and meet in the middle, a little wobble, then back with a blink
    // he glances up at his own "Beta 0.69.420-λ" tag (up on his right), holds it a moment, then has a good laugh: happy eyes, a little blush,
    // shaking side to side and bouncing, then he settles
    const betaLaugh = () => act(async () => { lookX = 3.4; lookY = -2.9; leanTo = 1.4; tween("aRest", -0.05, 260); draw(); go(); await face({ eyeL: 1.1, eyeR: 1.1 }, 220); await wait(950);
      await face({ eyeL: 0.85, eyeR: 0.85 }, 140); await wait(260); lookX = 0.8; lookY = 0; draw();
      await face({ happy: 1, smile: 1, blush: 0.55 }, 200);
      for (let i = 0; i < 8; i++) { tween("aRest", i % 2 ? -0.11 : 0.09, 110); leanTo = i % 2 ? 1.6 : -1.6; if (i % 3 === 0) poke(-1.3); go(); await wait(125); }
      tween("aRest", 0, 200); leanTo = 0; lookX = 0; draw(); go(); await wait(300); await face({ happy: 0, smile: 0, blush: 0, eyeL: 1, eyeR: 1 }, 380); });
    // laser eyes: he stares at his Beta tag, his eyes go red, two beams run round its border and burn it away: sparks while they
    // cut, then a flash, a scorch and smoke where it was. A few seconds later the tag is back, as if nothing happened
    // the target: his Beta tag, or (half the time, or when asked for "anything") something else near him on screen: a button, a pill,
    // a heading. Never part of him, the bars or the chat. It all comes back
    const zapPick = (any) => { const host = el.parentElement, tag = host && host.querySelector(".gd-beta"), b0 = el.getBoundingClientRect(), cx0 = b0.left + b0.width / 2, cy0 = b0.top + b0.height / 2;
      const ok = (e) => { if (!e.offsetWidth || e.contains(el) || el.contains(e) || e.closest(".top, .botnav, .gd-talk, .gd-dock, [hidden], .burnt") || e.classList.contains("burnt")) return false;
        const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (cs.visibility === "hidden" || +cs.opacity < 0.5 || cs.position === "fixed") return false;
        return r.width > 14 && r.height > 10 && r.width < innerWidth * 0.7 && r.height < 120 && r.top > 60 && r.bottom < innerHeight - 70 && Math.hypot(r.left + r.width / 2 - cx0, r.top + r.height / 2 - cy0) < 430; };
      const others = [...document.querySelectorAll("button, a.pill, .pill, .chip, .btn, h2, h3, .cap, .wm-tagline, .c-notes")].filter((e) => e !== tag && ok(e));
      const tagOk = tag && tag.offsetWidth && !tag.classList.contains("burnt") && getComputedStyle(tag).opacity !== "0";
      if (others.length && (any || !tagOk || Math.random() < 0.5)) return others[Math.floor(Math.random() * others.length)];
      return tagOk ? tag : null; };
    let zapN = 0;   // every other zap goes to the top bar, so the + (or −) and little Goccio get their turn
    const laserPoke = () => act(async () => { const host = el.parentElement; if (!host || still()) return;
      const plus = document.getElementById("toolsBtn"), ask = document.getElementById("askGoccio"), arrows = [...document.querySelectorAll("footer details > summary")].filter((x) => !x.classList.contains("arrow-burnt"));
      const inView = (e) => { if (!e || !e.offsetWidth) return false; const r = e.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight - 24 && r.width > 0; };
      // the footer arrows on screen (Disclaimer, Methods, Sources…), one after another, most of the time; the + (or −) in the top bar now and then
      const seen = arrows.filter(inView), themeB = document.getElementById("themeBtn"), tops = [plus, ask, themeB].filter((x) => { if (!x || !x.offsetWidth || x.classList.contains("ag-gone")) return false; const r = x.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < 120; })   /* in the top bar: always on screen (the old check wanted it 60 px down, so the + was never picked) */, topTurn = zapN++ % 2 === 0 || !seen.length;
      const pick = topTurn && tops.length ? [tops[Math.floor(Math.random() * tops.length)]] : seen;
      if (!pick.length) return; const hitSet = new Set(); let first = true;   /* after each one the footer shifts as it folds or opens: the next arrow is picked from what is on screen then */
      for (let n = 0; n < 3; n++) { const tg = n === 0 ? pick[0] : tops.includes(pick[0]) ? null :   /* one thing in the top bar a go: the + and the look button are never hit one straight after the other */ null;   /* one target a go */ if (!tg) break; hitSet.add(tg); const disc = tops.includes(tg) ? null : tg;
      const NS = "http://www.w3.org/2000/svg", mk = (n, a, p0) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); (p0 || fx).appendChild(e); return e; };
      const aimAt = () => { const r = tg === disc ? (() => { const q = disc.getBoundingClientRect(), cs = getComputedStyle(disc, "::after"); return { left: q.right - 16, top: q.top, width: 16, height: q.height }; })() : tg.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const look = (px, py) => { const b0 = body.getBoundingClientRect(), dx = px - (b0.left + b0.width / 2), dy = py - (b0.top + b0.height * 0.42), dd = Math.hypot(dx, dy) || 1; lookX = 4.4 * dx / dd; lookY = 4.4 * dy / dd; draw(); };
      look(...aimAt()); if (first) { await face({ eyeL: 0.75, eyeR: 0.75, smile: 0.3 }, 220); await wait(320); } else await wait(420); el.classList.add("laser"); await wait(first ? 380 : 200); first = false;
      const fx = document.createElementNS(NS, "svg"); fx.setAttribute("class", "gd-fx"); fx.setAttribute("aria-hidden", "true"); host.appendChild(fx);
      const H0 = () => host.getBoundingClientRect(), eyeAt = (c) => { const r = el.querySelector(c).getBoundingClientRect(), h = H0(); return [r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top, Math.max(1, Math.min(r.width, r.height) / 2)]; };
      const cone = (e0, ex, ey, r0, px, py, r1) => { const dx = px - ex, dy = py - ey, dd = Math.hypot(dx, dy) || 1, nx = -dy / dd, ny = dx / dd;
        e0.setAttribute("points", [[ex + nx * r0, ey + ny * r0], [px + nx * r1, py + ny * r1], [px - nx * r1, py - ny * r1], [ex - nx * r0, ey - ny * r0]].map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ")); };
      const beams = [0, 1].map(() => [mk("polygon", { class: "fx-beam-glow" }), mk("polygon", { class: "fx-beam" })]), hot = mk("circle", { class: "fx-hot", r: "3" });
      const T0 = performance.now(), DUR = 650; let hit = false;
      await new Promise((done) => { const step = (now) => { const k = Math.min(1, (now - T0) / DUR), [gx, gy] = aimAt(), h = H0(), px = gx - h.left, py = gy - h.top;
          [".gd-l", ".gd-r"].forEach((c, i) => { const [ex, ey, er] = eyeAt(c); cone(beams[i][0], ex, ey, er * 1.25, px, py, 2.4); cone(beams[i][1], ex, ey, er * 0.55, px, py, 0.7); });
          hot.setAttribute("cx", px.toFixed(1)); hot.setAttribute("cy", py.toFixed(1)); hot.setAttribute("r", (2.4 + Math.random() * 1.6).toFixed(1)); look(gx, gy);
          if (!hit && k > 0.35) { hit = true;   // the hit: the + flips to − and back, the Disclaimer folds or opens
            if (tg === plus || tg === themeB) { tg.animate([{ rotate: "0deg", scale: "1" }, { rotate: "-12deg", scale: "1.12", offset: 0.3 }, { rotate: "8deg", scale: "0.95", offset: 0.6 }, { rotate: "0deg", scale: "1" }], { duration: 700, easing: "ease-out" }); }   // zapped, it just jolts: the laser never opens a menu or flips the look (26/11/2026)
            else if (tg === ask) { if (ask.hop) { ask.hop(); setTimeout(() => ask.hop(), 420); } ask.animate([{ rotate: "0deg" }, { rotate: "-14deg", offset: 0.25 }, { rotate: "10deg", offset: 0.55 }, { rotate: "0deg" }], { duration: 800, easing: "ease-out" }); }   // little Goccio, zapped: he jumps
            else { const ar = aimAt(), h1 = H0(); disc.classList.add("arrow-burnt");   /* the section stays as it was */   // the arrow burns away: a scorch and a wisp where it was, back a few seconds later
              const sc = mk("circle", { class: "fx-scorch-dot", cx: (ar[0] - h1.left).toFixed(1), cy: (ar[1] - h1.top).toFixed(1), r: "7" }, host.querySelector(".gd-fx")); sc.animate([{ opacity: 0.9 }, { opacity: 0.9, offset: 0.6 }, { opacity: 0 }], { duration: 3200, fill: "forwards" });
              const wisp = document.createElement("i"); wisp.className = "arrow-smoke"; wisp.style.left = ar[0] + "px"; wisp.style.top = ar[1] + "px"; document.body.appendChild(wisp); setTimeout(() => wisp.remove(), 2400);
              setTimeout(() => disc.classList.add("arrow-ash"), 1800);   // then it crumbles away
              setTimeout(() => { disc.classList.remove("arrow-burnt", "arrow-ash"); disc.classList.add("arrow-back"); setTimeout(() => disc.classList.remove("arrow-back"), 700); }, 3400); } }
          if (k < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
      beams.flat().forEach((b) => b.remove()); hot.remove(); el.classList.remove("laser"); setTimeout(() => fx.remove(), 3400); }
      lookX = 0; lookY = 0; draw(); await face({ eyeL: 1, eyeR: 1, smile: 0.7, happy: 0.5 }, 260); await wait(900); }, true);
    const laserBeta = (any) => act(async () => { const host = el.parentElement, tag = zapPick(any);
      if (!host || !tag || still()) return;
      const NS = "http://www.w3.org/2000/svg", mk = (n, a, p0) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); (p0 || fx).appendChild(e); return e; };
      // his eyes on the tag itself, wherever it sits: aimed at it, then following the cut as it goes round
      const aim = (px, py) => { const b0 = body.getBoundingClientRect(), dx = px - (b0.left + b0.width / 2), dy = py - (b0.top + b0.height * 0.42), d = Math.hypot(dx, dy) || 1; lookX = 4.4 * dx / d; lookY = 4.4 * dy / d; draw(); };
      { const tr = tag.getBoundingClientRect(); aim(tr.left + tr.width / 2, tr.top + tr.height / 2); } leanTo = 1.2; tween("aRest", -0.06, 240); go();
      await face({ eyeL: 0.72, eyeR: 0.72, smile: -0.25 }, 240); await wait(420);   // eyes narrowed on it
      el.classList.add("laser"); await wait(420);   // they glow red
      const fx = document.createElementNS(NS, "svg"); fx.setAttribute("class", "gd-fx"); fx.setAttribute("aria-hidden", "true"); host.appendChild(fx);
      const H0 = () => host.getBoundingClientRect(), rel = (r) => { const h = H0(); return { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height }; };
      const eyeAt = (c) => { const r = el.querySelector(c).getBoundingClientRect(), h = H0(); return [r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top, Math.max(1, Math.min(r.width, r.height) / 2)]; };
      // a beam is a cone: as wide as the eye where it leaves it, narrowing to a point of light where it cuts
      const cone = (e0, ex, ey, r0, px, py, r1) => { const dx = px - ex, dy = py - ey, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
        e0.setAttribute("points", [[ex + nx * r0, ey + ny * r0], [px + nx * r1, py + ny * r1], [px - nx * r1, py - ny * r1], [ex - nx * r0, ey - ny * r0]].map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ")); };
      const t0 = rel(tag.getBoundingClientRect()), rad = Math.min(parseFloat(getComputedStyle(tag).borderTopLeftRadius) || 4, t0.h / 2);
      // the tag's border as a path, walked from its top left corner, clockwise
      const { x, y, w, h } = t0, edge = mk("path", { d: `M ${x + rad} ${y} H ${x + w - rad} A ${rad} ${rad} 0 0 1 ${x + w} ${y + rad} V ${y + h - rad} A ${rad} ${rad} 0 0 1 ${x + w - rad} ${y + h} H ${x + rad} A ${rad} ${rad} 0 0 1 ${x} ${y + h - rad} V ${y + rad} A ${rad} ${rad} 0 0 1 ${x + rad} ${y} Z`, fill: "none", stroke: "none" });
      const len = edge.getTotalLength();
      const trail = mk("path", { class: "fx-trail", d: "" }), beams = [0, 1].map(() => [mk("polygon", { class: "fx-beam-glow" }), mk("polygon", { class: "fx-beam" })]), hot = mk("circle", { class: "fx-hot", r: "3.2" });
      const sparks = []; let pts = [], last = performance.now();
      const T0 = performance.now(), DUR = 1500;
      await new Promise((done) => { const step = (now) => { const k = Math.min(1, (now - T0) / DUR), pt = edge.getPointAtLength(k * len), dt = Math.min(50, now - last) / 1000; last = now;
          pts.push(`${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`); trail.setAttribute("d", "M " + pts.join(" L "));
          [".gd-l", ".gd-r"].forEach((c, i) => { const [ex, ey, er] = eyeAt(c); cone(beams[i][0], ex, ey, er * 1.25, pt.x, pt.y, 2.6); cone(beams[i][1], ex, ey, er * 0.55, pt.x, pt.y, 0.7); });
          { const h1 = H0(); aim(h1.left + pt.x, h1.top + pt.y); }
          hot.setAttribute("cx", pt.x.toFixed(1)); hot.setAttribute("cy", pt.y.toFixed(1)); hot.setAttribute("r", (2.6 + Math.random() * 1.4).toFixed(1));
          for (let i = 0; i < 2; i++) { const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 90; sparks.push({ x: pt.x, y: pt.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 0.35 + Math.random() * 0.3, e: mk("circle", { class: "fx-spark", r: (0.6 + Math.random() * 0.9).toFixed(1) }) }); }
          sparks.forEach((p0) => { p0.life -= dt; p0.vy += 260 * dt; p0.x += p0.vx * dt; p0.y += p0.vy * dt; p0.e.setAttribute("cx", p0.x.toFixed(1)); p0.e.setAttribute("cy", p0.y.toFixed(1)); p0.e.style.opacity = Math.max(0, p0.life * 2.4).toFixed(2); if (p0.life <= 0) p0.e.remove(); });
          for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].life <= 0) sparks.splice(i, 1);
          if (Math.random() < 0.3) poke(0.12);   // a little shudder from the effort
          if (k < 1) requestAnimationFrame(step); else done(); };
        requestAnimationFrame(step); });
      // cut all round: beams off, the tag goes in a flash, a scorch and smoke stay behind
      beams.flat().forEach((b) => b.remove()); hot.remove(); sparks.forEach((p0) => p0.e.remove()); el.classList.remove("laser");
      const flash = mk("rect", { class: "fx-flash", x: x - 4, y: y - 4, width: w + 8, height: h + 8, rx: rad + 4 });
      flash.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 420, easing: "ease-out", fill: "forwards" });
      tag.classList.add("burnt", "gd-charred"); tag.style.setProperty("--tw", ((Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random() * 1.4)).toFixed(1) + "deg"); trail.classList.add("cold");
      const scorch = mk("rect", { class: "fx-scorch", x: x - 3, y: y - 3, width: w + 6, height: h + 6, rx: rad + 3 });   // a soot halo round it on the page
      scorch.animate([{ opacity: 0 }, { opacity: 0.55 }], { duration: 300, fill: "forwards" });
      const ashes = () => { for (let i = 0; i < 16; i++) { const ax = x + w * Math.random(), ay = y + h * (0.4 + 0.6 * Math.random()), fl = mk("rect", { class: "fx-ash", x: ax.toFixed(1), y: ay.toFixed(1), width: (1 + Math.random() * 1.6).toFixed(1), height: (1 + Math.random() * 1.6).toFixed(1) });
          fl.animate([{ transform: "translate(0,0) rotate(0deg)", opacity: 0.9 }, { transform: `translate(${((Math.random() - 0.5) * 14).toFixed(1)}px,${(16 + Math.random() * 26).toFixed(1)}px) rotate(${(Math.random() * 360).toFixed(0)}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 700, delay: Math.random() * 300, easing: "ease-in", fill: "forwards" }); } };
      const smokeId = "fxs" + Math.random().toString(36).slice(2, 6), sg = mk("radialGradient", { id: smokeId }, mk("defs", {}));   // soft puffs: grey in the middle, gone at the edge
      [[0, 0.75], [0.55, 0.35], [1, 0]].forEach(([o, a]) => mk("stop", { offset: o, "stop-color": "#9a948e", "stop-opacity": a }, sg));
      for (let i = 0; i < 14; i++) { const sx = x + w * (0.1 + 0.8 * Math.random()), sy = y + h * (0.2 + 0.6 * Math.random()), dx = (Math.random() - 0.5) * 18, rise = 26 + Math.random() * 34;
        const pf = mk("circle", { class: "fx-smoke", cx: sx.toFixed(1), cy: sy.toFixed(1), r: (3 + Math.random() * 2.5).toFixed(1), fill: `url(#${smokeId})` });
        pf.animate([{ transform: "translate(0,0) scale(1)", opacity: 0 }, { opacity: 0.55, offset: 0.15 }, { transform: `translate(${dx.toFixed(1)}px,${(-rise).toFixed(1)}px) scale(${(3 + Math.random() * 2).toFixed(1)})`, opacity: 0 }],
          { duration: 1800 + Math.random() * 1400, delay: i * 90, easing: "ease-out", fill: "forwards" }); }
      lookX = 0.8; lookY = -0.6; tween("aRest", 0, 240); draw(); await face({ eyeL: 1, eyeR: 1, smile: 0.6, happy: 0.6 }, 260); leanTo = 0; go(); await wait(900);
      await face({ happy: 0, smile: 0 }, 300); lookX = 0; lookY = 0; draw(); go();
      // a little later the charred thing crumbles to ash and falls away, the soot fades, and the tag is back; he does nothing else until it is
      await wait(900); tag.classList.add("gd-crumble"); ashes(); [scorch, trail].forEach((e) => e.animate([{ opacity: e === scorch ? 0.55 : 1 }, { opacity: 0 }], { duration: 1200, fill: "forwards" }));
      await wait(1400); fx.remove(); const bk = tag.classList.contains("gd-beta") ? "back" : "gd-unzap"; tag.classList.remove("burnt", "gd-zapped", "gd-charred", "gd-crumble"); tag.style.removeProperty("--tw"); tag.classList.add(bk);
      await wait(700); tag.classList.remove(bk); }, true);
    // he burns a word letter by letter: the beams walk along it, each letter glows hot as they reach it and turns to ash, a wisp of
    // smoke rises, then the word comes back. The word is one on screen near him: a coffee's name, a heading, or "good" under him
    const laserWord = () => act(async () => { const host = el.parentElement; if (!host || still()) return;
      const b0 = el.getBoundingClientRect(), near = (e) => { const r = e.getBoundingClientRect(); return r.top > 70 && r.bottom < innerHeight - 70 && r.width > 20 && Math.hypot(r.left + r.width / 2 - (b0.left + b0.width / 2), r.top - b0.top) < 460; };
      const cands = [...document.querySelectorAll("#shelf .item .name, .sec-head h2, .wm-lead")].filter((e) => e.offsetWidth && !e.closest("[hidden]") && near(e));
      // a text node with a word of 4 to 12 letters in it
      let node = null, m = null; const tryEl = (e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const x = /[A-Za-zÀ-ÿ]{4,12}/.exec(n.textContent); if (x) { node = n; m = x; return true; } } return false; };
      if (!(cands.length && tryEl(cands[Math.floor(Math.random() * cands.length)]))) { const w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.parentElement.closest("svg, .gd-beta, .gd-say, .gd-tip")) continue; const x = /\b(good|buono)\b/i.exec(n.textContent); if (x) { node = n; m = x; break; } } }
      if (!node) return;
      // the word, one span a letter, put back exactly as it was afterwards
      const parent = node.parentNode, before = node.textContent.slice(0, m.index), after = node.textContent.slice(m.index + m[0].length), wrap = document.createElement("span");
      [...m[0]].forEach((ch) => { const sp = document.createElement("span"); sp.className = "gd-burnl"; sp.textContent = ch; wrap.appendChild(sp); });
      const frag = document.createDocumentFragment(); if (before) frag.appendChild(document.createTextNode(before)); frag.appendChild(wrap); if (after) frag.appendChild(document.createTextNode(after));
      parent.replaceChild(frag, node); const restore = () => { try { const t = document.createTextNode(before + m[0] + after); const first = before ? wrap.previousSibling : wrap, last = after ? wrap.nextSibling : wrap; parent.insertBefore(t, first); [first, wrap, last].forEach((x) => { if (x && x.parentNode === parent && x !== t) parent.removeChild(x); }); } catch (e) {} };
      const letters = [...wrap.children], NS = "http://www.w3.org/2000/svg", mk = (n, a, p0) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); (p0 || fx).appendChild(e); return e; };
      const look = (px, py) => { const bb = body.getBoundingClientRect(), dx = px - (bb.left + bb.width / 2), dy = py - (bb.top + bb.height * 0.42), dd = Math.hypot(dx, dy) || 1; lookX = 4.4 * dx / dd; lookY = 4.4 * dy / dd; draw(); };
      { const r = wrap.getBoundingClientRect(); look(r.left, r.top + r.height / 2); } tween("aRest", -0.05, 240); await face({ eyeL: 0.72, eyeR: 0.72, smile: -0.2 }, 240); await wait(380);
      el.classList.add("laser"); await wait(380);
      const fx = document.createElementNS(NS, "svg"); fx.setAttribute("class", "gd-fx"); fx.setAttribute("aria-hidden", "true"); host.appendChild(fx);
      const H0 = () => host.getBoundingClientRect(), eyeAt = (c) => { const r = el.querySelector(c).getBoundingClientRect(), h = H0(); return [r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top, Math.max(1, Math.min(r.width, r.height) / 2)]; };
      const cone = (e0, ex, ey, r0, px, py, r1) => { const dx = px - ex, dy = py - ey, dd = Math.hypot(dx, dy) || 1, nx = -dy / dd, ny = dx / dd;
        e0.setAttribute("points", [[ex + nx * r0, ey + ny * r0], [px + nx * r1, py + ny * r1], [px - nx * r1, py - ny * r1], [ex - nx * r0, ey - ny * r0]].map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ")); };
      const beams = [0, 1].map(() => [mk("polygon", { class: "fx-beam-glow" }), mk("polygon", { class: "fx-beam" })]), hot = mk("circle", { class: "fx-hot", r: "3" }), sparks = [];
      const per = Math.max(150, Math.min(260, 1800 / letters.length)), T0 = performance.now(), DUR = per * letters.length; let last = T0;
      await new Promise((done) => { const step = (now) => { const t = now - T0, k = Math.min(1, t / DUR), i = Math.min(letters.length - 1, Math.floor(t / per)), f = (t % per) / per, dt = Math.min(50, now - last) / 1000; last = now;
          const r = letters[i].getBoundingClientRect(), h = H0(), px = r.left + r.width * (0.2 + 0.6 * f) - h.left, py = r.top + r.height * (0.25 + 0.5 * ((i + f) % 1 < 0.5 ? (i + f) % 1 * 2 : 2 - (i + f) % 1 * 2)) - h.top;
          letters.forEach((l, j) => { if (j < i) { l.classList.remove("hot"); l.classList.add("ash"); } else if (j === i) l.classList.add("hot"); });
          [".gd-l", ".gd-r"].forEach((c, j) => { const [ex, ey, er] = eyeAt(c); cone(beams[j][0], ex, ey, er * 1.25, px, py, 2.4); cone(beams[j][1], ex, ey, er * 0.55, px, py, 0.7); });
          hot.setAttribute("cx", px.toFixed(1)); hot.setAttribute("cy", py.toFixed(1)); hot.setAttribute("r", (2.4 + Math.random() * 1.4).toFixed(1)); look(px + h.left, py + h.top);
          if (Math.random() < 0.6) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 70; sparks.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, life: 0.3 + Math.random() * 0.25, e: mk("circle", { class: "fx-spark", r: (0.5 + Math.random() * 0.8).toFixed(1) }) }); }
          sparks.forEach((p0) => { p0.life -= dt; p0.vy += 240 * dt; p0.x += p0.vx * dt; p0.y += p0.vy * dt; p0.e.setAttribute("cx", p0.x.toFixed(1)); p0.e.setAttribute("cy", p0.y.toFixed(1)); p0.e.style.opacity = Math.max(0, p0.life * 2.6).toFixed(2); if (p0.life <= 0) p0.e.remove(); });
          for (let j = sparks.length - 1; j >= 0; j--) if (sparks[j].life <= 0) sparks.splice(j, 1);
          if (Math.random() < 0.3) poke(0.1);
          if (k < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
      beams.flat().forEach((b) => b.remove()); hot.remove(); sparks.forEach((p0) => p0.e.remove()); el.classList.remove("laser"); letters.forEach((l) => { l.classList.remove("hot"); l.classList.add("ash"); });
      { const r = wrap.getBoundingClientRect(); for (let j = 0; j < 4; j++) { const wsp = document.createElement("i"); wsp.className = "arrow-smoke"; wsp.style.left = (r.left + r.width * (0.2 + 0.2 * j)) + "px"; wsp.style.top = (r.top + r.height / 2) + "px"; wsp.style.animationDelay = j * 120 + "ms"; document.body.appendChild(wsp); setTimeout(() => wsp.remove(), 2800); } }
      lookX = 0.8; lookY = -0.6; tween("aRest", 0, 240); draw(); await face({ eyeL: 1, eyeR: 1, smile: 0.6, happy: 0.6 }, 260); await wait(1100); await face({ happy: 0, smile: 0 }, 300); lookX = 0; lookY = 0; draw(); fx.remove();
      // a moment later the word is back, letter by letter
      await wait(1200); for (const l of letters) { l.classList.remove("ash"); await wait(60); } await wait(400); restore(); }, true);
    // his laser only ever draws (never burns): he picks something near him and draws on the page round it, a heart round "good",
    // a ring round his Beta tag, a star by a coffee's name, a wavy line under a heading, or a little smiley in a free spot. The line
    // glows red once done, he smiles, and it fades
    const laserDraw = (want) => act(async () => { const host = el.parentElement; if (!host || still()) return;
      const h0 = host.getBoundingClientRect(), b0 = el.getBoundingClientRect(), vis = (r) => r && r.width > 4 && r.top > 70 && r.bottom < innerHeight - 70;
      const rel = (r) => ({ x: r.left - h0.left, y: r.top - h0.top, w: r.width, h: r.height });
      let good = null; { const w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n && !good; n = w.nextNode()) { if (n.parentElement.closest("svg, .gd-beta, .gd-say, .gd-tip")) continue; const m = /\b(good|buono)\b/i.exec(n.textContent); if (m) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); good = rg.getBoundingClientRect(); } } }
      const tag = host.querySelector(".gd-beta"), tagR = tag && tag.offsetWidth ? tag.getBoundingClientRect() : null;
      const near = (e) => { const r = e.getBoundingClientRect(); return vis(r) && Math.hypot(r.left + r.width / 2 - (b0.left + b0.width / 2), r.top - b0.top) < 460; };
      const names = [...document.querySelectorAll("#shelf .item .name, .sec-head .cap")].filter((e) => e.offsetWidth && !e.closest("[hidden]") && near(e));
      const nameR = names.length ? (() => { const e = names[Math.floor(Math.random() * names.length)], rg = document.createRange(); rg.selectNodeContents(e); return rg.getBoundingClientRect(); })() : null;
      // the shapes, as strokes of points relative to the host
      // a heart round himself: drawn from the dip at the top, down one side to the point and up the other, big enough to hold him
      const heartMe = () => { const bb = body.getBoundingClientRect(), c = rel(bb), sx = Math.max(c.w, 40) * 2.9 / 32, sy = sx * 0.86, cx = c.x + c.w / 2, cy = c.y + c.h * 0.5 + c.w * 0.06, pts = [];   /* sized so all of him sits inside it */
        for (let i = 0; i <= 110; i++) { const t = (i / 110) * Math.PI * 2; pts.push([cx + sx * 16 * Math.pow(Math.sin(t), 3), cy - sy * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 1.5)]); } return [pts]; };
      const opts = [["heartme", heartMe]];   // 26/11/2026: the heart round himself is his only drawing (no more hearts round words, rings, stars, waves or smileys)
      const pickd = opts.find((o) => o[0] === want) || opts[Math.floor(Math.random() * opts.length)]; const strokes = pickd[1]();
      const flat = strokes.flat(), first = flat[0];
      const look = (px, py) => { const bb = body.getBoundingClientRect(), dx = px - (bb.left + bb.width / 2), dy = py - (bb.top + bb.height * 0.42), dd = Math.hypot(dx, dy) || 1; lookX = 4.4 * dx / dd; lookY = 4.4 * dy / dd; draw(); };
      look(first[0] + h0.left, first[1] + h0.top); tween("aRest", 0.04, 240); go(); await face({ eyeL: 0.85, eyeR: 0.85, smile: 0.4 }, 260); await wait(360);
      el.classList.add("laser"); await wait(380);
      const NS = "http://www.w3.org/2000/svg", fx = document.createElementNS(NS, "svg"); fx.setAttribute("class", "gd-fx"); fx.setAttribute("aria-hidden", "true"); host.appendChild(fx);
      const mk = (n, a) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); fx.appendChild(e); return e; };
      const H0 = () => host.getBoundingClientRect(), eyeAt = (c) => { const r = el.querySelector(c).getBoundingClientRect(), h = H0(); return [r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top, Math.max(1, Math.min(r.width, r.height) / 2)]; };
      const cone = (e0, ex, ey, r0, px, py, r1) => { const dx = px - ex, dy = py - ey, dd = Math.hypot(dx, dy) || 1, nx = -dy / dd, ny = dx / dd;
        e0.setAttribute("points", [[ex + nx * r0, ey + ny * r0], [px + nx * r1, py + ny * r1], [px - nx * r1, py - ny * r1], [ex - nx * r0, ey - ny * r0]].map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ")); };
      const lines = strokes.map(() => mk("path", { class: "fx-trail fx-draw", d: "" })), beams = [0, 1].map(() => [mk("polygon", { class: "fx-beam-glow" }), mk("polygon", { class: "fx-beam" })]), hot = mk("circle", { class: "fx-hot", r: "3" }), sparks = [];
      const lens = strokes.map((st) => st.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - st[i - 1][0], p[1] - st[i - 1][1]) : 0), 0)), total = lens.reduce((a, b) => a + b, 0) || 1;
      const T0 = performance.now(), DUR = Math.max(1200, Math.min(2600, total * 6)); let last = T0;
      await new Promise((done) => { const step = (now) => { const k = Math.min(1, (now - T0) / DUR), dt = Math.min(50, now - last) / 1000; last = now; let left = k * total, pt = first;
          strokes.forEach((st, si) => { if (left <= 0) { return; } const drawn = [st[0]]; let ln = 0; for (let i = 1; i < st.length; i++) { const sl = Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); if (ln + sl <= left) { drawn.push(st[i]); ln += sl; } else { const f = (left - ln) / (sl || 1); drawn.push([st[i - 1][0] + (st[i][0] - st[i - 1][0]) * f, st[i - 1][1] + (st[i][1] - st[i - 1][1]) * f]); ln = left; break; } }
            lines[si].setAttribute("d", "M " + drawn.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" L ")); pt = drawn[drawn.length - 1]; left -= lens[si]; });
          [".gd-l", ".gd-r"].forEach((c, j) => { const [ex, ey, er] = eyeAt(c); cone(beams[j][0], ex, ey, er * 1.25, pt[0], pt[1], 2.4); cone(beams[j][1], ex, ey, er * 0.55, pt[0], pt[1], 0.7); });
          hot.setAttribute("cx", pt[0].toFixed(1)); hot.setAttribute("cy", pt[1].toFixed(1)); { const h1 = H0(); look(pt[0] + h1.left, pt[1] + h1.top); }
          if (Math.random() < 0.6) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 60; sparks.push({ x: pt[0], y: pt[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 0.3 + Math.random() * 0.25, e: mk("circle", { class: "fx-spark", r: (0.5 + Math.random() * 0.8).toFixed(1) }) }); }
          sparks.forEach((p0) => { p0.life -= dt; p0.vy += 240 * dt; p0.x += p0.vx * dt; p0.y += p0.vy * dt; p0.e.setAttribute("cx", p0.x.toFixed(1)); p0.e.setAttribute("cy", p0.y.toFixed(1)); p0.e.style.opacity = Math.max(0, p0.life * 2.6).toFixed(2); if (p0.life <= 0) p0.e.remove(); });
          for (let j = sparks.length - 1; j >= 0; j--) if (sparks[j].life <= 0) sparks.splice(j, 1);
          if (k < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
      beams.flat().forEach((b) => b.remove()); hot.remove(); sparks.forEach((p0) => p0.e.remove()); el.classList.remove("laser"); lines.forEach((l) => l.classList.add("done"));
      lookX = 0; lookY = 0; tween("aRest", 0, 240); draw(); await face({ eyeL: 1, eyeR: 1, smile: 1, happy: 1 }, 320); go(); await wait(1500);
      lines.forEach((l) => l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, fill: "forwards" })); await face({ happy: 0, smile: 0 }, 400); await wait(800); fx.remove(); }, true);
    // he looks at his Beta tag, then at you, then at the tag again, as if asking you what it's about; the last look at you
    // with both eyes a little wider
    const betaAsk = () => act(async () => {
      for (let i = 0; i < 3; i++) { lookX = 3.4; lookY = -2.9; leanTo = 1.2; tween("aRest", -0.06, 220); draw(); go(); await face({ eyeL: 1.05, eyeR: 1.05 }, 160); await wait(560 - i * 60);
        lookX = 0; lookY = 0.4; leanTo = -0.5; tween("aRest", 0.07, 240); draw(); go(); await face(i === 2 ? { eyeL: 1.2, eyeR: 1.2 } : { eyeL: 1.1, eyeR: 1.1 }, 160); await wait(i === 2 ? 1000 : 640); }
      leanTo = 0; tween("aRest", 0, 260); draw(); go(); await face({ eyeL: 1, eyeR: 1 }, 260); });
    const crossEyes = (ms) => act(async () => { tween("eyeSL", 0.88, 300); tween("eyeSR", 0.88, 300); await tween("cross", 1, 420);
      const t0 = performance.now(), D = ms || 1600; await new Promise((done) => { const step = (now) => { const k = Math.min(1, (now - t0) / D); leanTo = Math.sin(k * Math.PI * 2) * 1.2 * Math.sin(k * Math.PI); tween("aRest", Math.sin(k * Math.PI * 2) * 0.05, 60); go(); if (k < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
      leanTo = 0; tween("aRest", 0, 240); tween("eyeSL", 1, 360); tween("eyeSR", 1, 360); await tween("cross", 0, 360); await blinkSoft(); });
    // coming up to you: it grows from its base as if nearer and travels to the middle of the screen, in front of everything.
    // In front of everything means its own stacking: every box it sits in is lifted above the page for as long as it's out
    let lifted = [];
    const liftUp = () => { if (lifted.length) return; for (let p = el; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.position !== "static" || cs.zIndex !== "auto") { lifted.push([p, p.style.zIndex, p.style.position]); if (cs.position === "static") p.style.position = "relative"; p.style.zIndex = "2147483000"; } } };
    const liftDown = () => { lifted.forEach(([p, z, pos]) => { p.style.zIndex = z; p.style.position = pos; }); lifted = []; };
    const nearTo = (sc, f, ms, ez, fill) => {   /* f: how much of the way to the middle (1 unless given less); fill: how much of the screen he may take (0.7 high, 0.9 wide unless given) */
      if (!el.style.scale || !el._r) { el._r = el.getBoundingClientRect(); el._b = body.getBoundingClientRect(); }   /* the drop itself, not its box */ const r = el._r, bb = el._b; liftUp();
      sc = Math.max(1, Math.min(sc, innerHeight * (fill || 0.7) / bb.height, innerWidth * Math.max(0.9, fill || 0) / bb.width)); const k = sc === 1 ? 0 : Math.max(0, Math.min(1, f == null || f > 1 ? 1 : f));
      // it grows about the foot of its box; where the middle of the drop then lands, and how far to move it onto the middle of the screen
      const ox = r.left + r.width / 2, oy = r.bottom, bx = bb.left + bb.width / 2, by = bb.top + bb.height / 2;
      const dx = k * (innerWidth / 2 - ox - (bx - ox) * sc), dy = k * (innerHeight / 2 - oy - (by - oy) * sc);
      const e = ez || "cubic-bezier(.45,0,.55,1)"; if (!glareLoop) { const lp = () => { draw(); glareLoop = el.style.scale || glS.off > 0.02 ? requestAnimationFrame(lp) : 0; }; glareLoop = requestAnimationFrame(lp); }   /* redrawn every frame on the way, so the shine follows the light */ el.style.transformOrigin = "50% 100%"; el.style.transition = `scale ${ms}ms ${e}, translate ${ms}ms ${e}`; el.style.scale = String(sc); el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; return wait(ms); };
    const nearDone = () => { el.style.transition = ""; el.style.scale = ""; el.style.translate = ""; el._r = null; liftDown(); };
    // a close look: it leans right in to study you, eyes narrowed, head tilting one way and the other, blinks, and backs off
    const closeLook = () => act(async () => { if (still()) return; lookX = 0; lookY = 0; draw(); await face({ eyeL: 0.55, eyeR: 0.55 }, 300); await nearTo(2.6, 60, 1300);
      for (const s1 of [-1, 1, 0]) { tween("flip", s1 * 9, 380); await wait(650); }
      await blinkSoft(); await face({ eyeL: 1.1, eyeR: 1.1, eyeSL: 1.15, eyeSR: 1.15 }, 160); await wait(350);
      await nearTo(1, 0, 900, "cubic-bezier(.3,.7,.4,1)"); S.flip = 0; poke(-1.4); nearDone(); }, true);
    // hypnosis: he goes still and stares straight at you while his eyes open wide and fill with slowly widening coloured rings ("you are getting
    // sleepy…"); then a blink and they're gone. The rings follow his eyes' shape, so a blink closes them too
    let gazeLock = false;   // while he hypnotises, his eyes stay on you, whatever the pointer does
    const hypno = () => act(async () => { if (still()) return; gazeLock = true; lookX = 0; lookY = 0; draw();
      const NS = "http://www.w3.org/2000/svg", L = el.querySelector(".gd-l"), R = el.querySelector(".gd-r"); if (!L || !R) return;
      // his eyes only, drawn like an old cartoon's hypno eyes (26/11/2026): two big ovals, a little egg-shaped, leaning apart at the top and
      // close together, each with a thin dark line round it. Inside, nested rings, each with its own thin dark green line: small ones round,
      // bigger ones taking on the eye's oval. Like the classic cartoon hypno eyes (from the clip Federico sent, 26/11/2026): every ring is
      // born as a dot in the middle and grows outwards, slowly at first and faster towards the edge, a new
      // one every half second or so, always in the same order (yellow, blue, green, mint, white). They start all yellow; the two eyes are out of step
      const PAL = ["#dedf86", "#6cbfdc", "#a6d896", "#8ed0bf", "#e8e6ec"], LINE = "#1f4d36", EDGE = "#0b0503", PER = 1000, K = 0.1, GAP = 0.55, TRAVEL = 2.6, EASE = 1.6;   // GAP: the average time between rings (each comes a little early or late, so the widths differ); TRAVEL: seconds from dot to edge
      // an egg: half-width a, half-height b, wider at the bottom by k, centred at (x, y)
      const egg = (a, b, k, x, y) => { let d = ""; for (let i = 0; i < 40; i++) { const t = (i / 40) * Math.PI * 2; d += (i ? "L" : "M") + (x + a * Math.cos(t) * (1 + k * Math.sin(t))).toFixed(3) + " " + (y + b * Math.sin(t)).toFixed(3); } return d + "Z"; };
      // the eyes are drawn in their own full-screen layer, not inside the drop: the drop grows by a CSS scale, which phones draw as a
      // blown-up picture (soft, blurry lines), while this layer is drawn at real size, so every line stays sharp however close he comes.
      // Each frame it is lined up with the drop's eyes from where the drop is on screen
      const ovS = document.createElementNS(NS, "svg"), ov = document.createElementNS(NS, "g"); ovS.setAttribute("class", "gd-hypov"); ovS.setAttribute("aria-hidden", "true");
      ovS.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;overflow:visible;pointer-events:none;z-index:2147483001"; ovS.appendChild(ov); document.body.appendChild(ovS);
      const svg0 = el.querySelector("svg"), vb = (svg0.getAttribute("viewBox") || "-32 -56 64 60").split(/[\s,]+/).map(Number);
      const lineUp = () => { const r0 = svg0.getBoundingClientRect(), k = Math.min(r0.width / vb[2], r0.height / vb[3]), px = r0.left + (r0.width - vb[2] * k) / 2 - vb[0] * k, py = r0.top + (r0.height - vb[3] * k) / 2 - vb[1] * k;
        ov.setAttribute("transform", `translate(${px.toFixed(2)} ${py.toFixed(2)}) scale(${k.toFixed(4)}) ${all.getAttribute("transform") || ""} ${eyes.getAttribute("transform") || ""}`); };
      const sp = [L, R].map((e0, side) => { const g = document.createElementNS(NS, "g"), cp = document.createElementNS(NS, "clipPath"), ce = document.createElementNS(NS, "path"), cl = document.createElementNS(NS, "g"), rim = document.createElementNS(NS, "path");
        cp.id = "hypc" + Math.random().toString(36).slice(2, 6); cp.appendChild(ce); g.appendChild(cp); g.setAttribute("class", "gd-hyp"); cl.setAttribute("clip-path", `url(#${cp.id})`); g.appendChild(cl);
        rim.style.fill = "none"; rim.style.stroke = EDGE; rim.style.strokeWidth = "0.07"; g.appendChild(rim); ov.appendChild(g);
        // the rings: a yellow ground, then new ones born at the middle; never the same colour twice in a row, and the two eyes choose apart
        const live = [{ b: -99, el: (() => { const p0 = document.createElementNS(NS, "path"); p0.style.fill = PAL[0]; p0.style.stroke = "none"; cl.appendChild(p0); return p0; })() }];
        let nextAt = 0.05 + side * GAP * 0.5, ci = side ? 2 : 0;
        const step = (t, A, B) => { const ox = side ? -0.75 : 0.75, oy = side ? -0.35 : 0.45;
          while (t >= nextAt) { ci = (ci + 1) % PAL.length;
            const p0 = document.createElementNS(NS, "path"); p0.style.fill = PAL[ci]; p0.style.stroke = LINE; p0.style.strokeWidth = "0.055"; cl.appendChild(p0); live.push({ b: nextAt, el: p0 });
            nextAt += GAP * (0.6 + Math.random() * 0.8); }
          const size = (d) => d.b < -50 ? 3 : Math.pow(Math.max(0, t - d.b) / TRAVEL, EASE);   // from a dot: slow at first, lingering small in the middle, then gathering pace to the edge, as in the clip
          while (live.length > 1 && size(live[1]) > 1.3) live.shift().el.remove();   // covered by the next one: gone
          live.forEach((d) => { const u = size(d), m = Math.min(1, u);
            d.el.setAttribute("d", egg(u * A, u * (A + (B - A) * m), K * m, ox * (1 - m), oy * (1 - m))); }); };
        return { e0, g, ce, rim, step, side }; });
      let run = false;
      const t0 = performance.now(); let tPh = 0, tLast = t0;
      let on = true; fxStop = () => { on = false; ovS.remove(); }; const follow = () => { if (!on) return; const now = performance.now(), dt = Math.min(80, now - tLast); tLast = now; if (run) tPh += dt / PER;   // seconds, from the moment the eyes are all yellow
        place(); requestAnimationFrame(follow); };
      const place = () => { lineUp(); sp.forEach(({ e0, g, ce, rim, step, side }) => { const rx = parseFloat(e0.getAttribute("rx")) || 2.4, ry = parseFloat(e0.getAttribute("ry")) || 3.4, s0 = rx / 2.4, q = eSX / Math.max(0.06, eSY);
          // round rings stay round on screen, whatever stretch the face has; each eye leans out at the top
          g.setAttribute("transform", `${e0.getAttribute("transform") || ""} translate(${e0.getAttribute("cx")} ${e0.getAttribute("cy")}) scale(${s0.toFixed(3)} ${(s0 * q).toFixed(3)}) rotate(${side ? 11 : -11})`);
          const B = ry / (s0 * q), shape = egg(2.4, B, K, 0, 0); ce.setAttribute("d", shape); rim.setAttribute("d", shape); step(tPh, 2.4, B); }); };
      follow();
      sp.forEach(({ g }) => g.classList.add("in")); setTimeout(() => { if (on) sp.forEach(({ e0 }) => { e0.style.opacity = "0"; }); }, 420);   // his own eyes give way to the cartoon ones
      // right up to the glass, centred, his eyes grown big (close but never overlapping) and just wide enough that their outer sides meet
      // the page's own side margins: worked out before he moves, by drawing the end pose for a moment (never painted) and measuring it
      // the outline's true left and right on screen (a tilted shape's box is wider than the shape itself, so its points are measured)
      const tight = (pth) => { try { const m = pth.getScreenCTM(), n = pth.getTotalLength(); let l = 1e9, r = -1e9; const sv = pth.ownerSVGElement;
        for (let i = 0; i < 120; i++) { const pt = pth.getPointAtLength((i / 120) * n), q0 = sv.createSVGPoint(); q0.x = pt.x; q0.y = pt.y; const o = q0.matrixTransform(m); l = Math.min(l, o.x); r = Math.max(r, o.x); }
        return { left: l, right: r }; } catch (e) { return pth.getBoundingClientRect(); } };
      const EYES = { eyeSL: 2.2, eyeSR: 2.2, near: 0.4 }, was = {}; Object.keys(EYES).forEach((k) => { was[k] = S[k]; S[k] = EYES[k]; }); draw(); place();
      const rr = sp.map(({ rim }) => tight(rim)),   /* the eye's own outline: the rings inside reach far past it, hidden by the clip */ span = Math.max(...rr.map((x) => x.right)) - Math.min(...rr.map((x) => x.left));
      Object.assign(S, was); draw(); place();
      const pg0 = document.querySelector("main.page"), mg = pg0 ? parseFloat(getComputedStyle(pg0).paddingLeft) || 12 : 12, scTo = span > 0 ? (innerWidth - mg * 2) / span : 5;
      await Promise.all([face(EYES, 900), nearTo(scTo, 1, 1800, null, 99)]); run = true;
      { const r2 = sp.map(({ rim }) => tight(rim)), fix = innerWidth / 2 - (Math.max(...r2.map((x) => x.right)) + Math.min(...r2.map((x) => x.left))) / 2;   // the last few px, so they sit exactly in the middle
        if (Math.abs(fix) > 0.5) { const tr = (el.style.translate || "0px 0px").split(/\s+/).map(parseFloat); el.style.transition = "translate .35s ease-out"; el.style.translate = `${((tr[0] || 0) + fix).toFixed(1)}px ${(tr[1] || 0).toFixed(1)}px`; } }
      await wait(7000 + Math.random() * 2000);   // he stays still, close, straight at you (a little shorter: was 11 to 14 s)
      // a smooth way out, no snap: the rings fade as his own eyes fade back in, while he shrinks back to his place
      sp.forEach(({ g, e0 }) => { g.style.transition = "opacity .7s ease"; g.classList.remove("in"); e0.style.transition = "opacity .7s ease"; e0.style.opacity = ""; });
      await Promise.all([face({ eyeSL: 1, eyeSR: 1, near: 0 }, 1300), nearTo(1, 0, 1600, "cubic-bezier(.45,0,.25,1)")]);
      on = false; fxStop = null; sp.forEach(({ g, e0 }) => { g.remove(); e0.style.transition = ""; }); ovS.remove(); nearDone(); gazeLock = false; }, true);
    // boop: it rushes up and squashes its face against your screen like glass, holds, then peels off and falls back with a wobble
    const boop = () => act(async () => { if (still()) return; await face({ eyeSL: 1.2, eyeSR: 1.2 }, 150); await nearTo(3, 80, 520, "cubic-bezier(.5,0,.9,.6)");
      el.style.transition = "scale .12s ease-out"; el.style.scale = "3.6 3.25"; rigid = true; await face({ eyeL: 0.45, eyeR: 0.45, eyeSL: 1.45, eyeSR: 1.45, blush: 0.8 }, 120); await wait(900);
      rigid = false; face({ eyeL: 1, eyeR: 1, eyeSL: 1, eyeSR: 1 }, 300);
      await nearTo(1, 0, 900, "cubic-bezier(.3,.7,.4,1)"); /* back home in one move, no stop on the way */ poke(-2.4); await face({ happy: 1, blush: 0 }, 160); await wait(600); nearDone(); }, true);
    // a big leap: a quick crouch, then he jumps high, out towards you (growing as he comes), hangs a moment, falls back onto the page,
    // and the landing shakes the whole page for a moment
    const wobblePage = () => { const pg = document.querySelector("main.page"); if (!pg || !pg.animate || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("gd-full")) return;
      pg.animate([{ transform: "translateY(0) rotate(0deg)" }, { transform: "translateY(9px) rotate(-.6deg)", offset: 0.16 }, { transform: "translateY(-5px) rotate(.4deg)", offset: 0.4 }, { transform: "translateY(2.5px) rotate(-.18deg)", offset: 0.64 }, { transform: "translateY(-1px) rotate(.06deg)", offset: 0.84 }, { transform: "translateY(0) rotate(0deg)" }], { duration: 760, easing: "ease-out" }); };
    // the page sags under him like a trampoline: it dips around where he sits, then springs back up as he takes off
    const sinkPage = (on) => { const pg = document.querySelector("main.page"); if (!pg || !pg.animate || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("gd-full")) return null;
      const pr = pg.getBoundingClientRect(), br = body.getBoundingClientRect(); pg.style.transformOrigin = `${(br.left + br.width / 2 - pr.left).toFixed(0)}px ${(br.bottom - pr.top).toFixed(0)}px`;
      // pushed in from behind: the page caves in towards him, as if he were pressing on the screen from the back of the phone; then it bulges out as he breaks through
      const DN = "scale(.94)";
      if (on) return (pageDent = pg.animate([{ transform: "none" }, { transform: DN }], { duration: 620, easing: "cubic-bezier(.35,0,.55,1)", fill: "forwards" }));
      return pg.animate([{ transform: DN }, { transform: "scale(1.045)", offset: 0.22 }, { transform: "scale(.985)", offset: 0.5 }, { transform: "scale(1.008)", offset: 0.76 }, { transform: "none" }], { duration: 760, easing: "ease-out" }); };
    // a burst of little drops flying out from him, ink and one orange, then gone
    const joyBurst = () => { if (still()) return; const br = body.getBoundingClientRect(), cx = br.left + br.width / 2, cy = br.top + br.height / 2, R = Math.max(br.width, br.height) * 0.62;
      for (let k = 0; k < 16; k++) { const d = document.createElement("i"), a = (k / 16) * Math.PI * 2 + Math.random() * 0.3, r1 = R * (1.35 + Math.random() * 0.45), sz = 10 + Math.random() * 10;
        d.style.cssText = `position:fixed;left:${cx}px;top:${cy}px;width:${sz}px;height:${sz}px;margin:${-sz / 2}px 0 0 ${-sz / 2}px;border-radius:50% 50% 50% 0;rotate:${(a * 180 / Math.PI + 135).toFixed(0)}deg;background:${k % 3 ? "var(--ink)" : "var(--hl)"};z-index:2147482990;pointer-events:none`;
        document.body.appendChild(d);
        const an = d.animate([{ transform: `translate(${(Math.cos(a) * R * 0.9).toFixed(0)}px,${(Math.sin(a) * R * 0.9).toFixed(0)}px) scale(.3)`, opacity: 0 }, { transform: `translate(${(Math.cos(a) * R * 1.05).toFixed(0)}px,${(Math.sin(a) * R * 1.05).toFixed(0)}px) scale(1)`, opacity: 1, offset: 0.25 }, { transform: `translate(${(Math.cos(a) * r1).toFixed(0)}px,${(Math.sin(a) * r1 + 40).toFixed(0)}px) scale(.6)`, opacity: 0 }], { duration: 900 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.4,1)" });
        an.onfinish = () => d.remove(); } };
    const leap = () => act(async () => { if (still()) return; lookX = 0; lookY = 0; draw();
      // he sinks into the page, squashing down and dragging the design with him, eyes screwed shut with glee
      tween("fone", 0, 160); tween("duo", 0, 160); await wait(170);   // phone away first
      el._r = el.getBoundingClientRect(); el._b = body.getBoundingClientRect();
      await face({ eyeSL: 1.1, eyeSR: 1.1, smile: 0.8 }, 160);
      // he sinks back, away from you, into the page (smaller and deeper, not squashed), and strains against the glass from behind, shaking
      const dent = sinkPage(true); el.style.transformOrigin = "50% 50%"; el.style.transition = "scale .62s cubic-bezier(.35,0,.55,1), translate .62s cubic-bezier(.35,0,.55,1), filter .62s"; el.style.scale = "0.66"; el.style.translate = "0 4px"; el.style.filter = "brightness(.82)";
      face({ eyeL: 0.6, eyeR: 0.6, eyeSL: 1.15, eyeSR: 1.15, smile: 0.6 }, 400); await wait(560);
      const strain = el.animate ? el.animate([{ transform: "translate(0,0)" }, { transform: "translate(-1.5px,.5px)" }, { transform: "translate(1.5px,-.5px)" }, { transform: "translate(-1px,-.5px)" }, { transform: "translate(1px,.5px)" }, { transform: "translate(0,0)" }], { duration: 180, iterations: 3 }) : null;
      await wait(540); if (strain) strain.cancel();
      // and breaks through: the page bulges out and he bursts up towards you, nearly filling the screen, beaming
      if (dent) dent.cancel(); pageDent = null; sinkPage(false); el.style.filter = "";
      face({ eyeL: 1, eyeR: 1, eyeSL: 1.4, eyeSR: 1.4, happy: 1, smile: 0.4 }, 220);
      tween("tumble", -0.08, 640);   // flung up, he rolls back almost onto his back: his face slides up over the top while the window light stays on his top left
      await nearTo(9, 1, 640, "cubic-bezier(.15,.8,.3,1)", 0.9);   // up and out towards you, as big as the screen allows, slowing at the top
      joyBurst(); face({ eyeSL: 1.45, eyeSR: 1.45, smile: 0.35 }, 140);   // beaming: eyes huge, a burst of little drops splashing out from behind him
      for (const s1 of [-1, 1, -1, 1, 0]) { tween("flip", s1 * 11, 140); await wait(150); }   // wriggling with joy at the top
      await wait(160);
      tween("tumble", 0, 480); await nearTo(1, 0, 520, "cubic-bezier(.62,0,1,.55)"); nearDone(); S.flip = 0; S.tumble = 0;   // falls back, faster and faster, rolling upright
      poke(-3.6); wobblePage(); await face({ happy: 0, smile: 0, eyeSL: 1, eyeSR: 1 }, 380); await wait(600); }, true);
    // dozing: so tired its head drops to one side as the eyes close, then it jerks back up wide awake. Twice, the second time deeper
    // meditating: eyes closed, a small calm smile, he rises off the ground and floats slowly up and down, then comes back down and opens his eyes
    const meditate = (ms) => act(async () => { lookX = 0; lookY = 0; draw(); await face({ eyeL: 0.05, eyeR: 0.05, smile: 0.3 }, 900); await wait(300);
      await tween("float", 7, 1800); const end = performance.now() + (ms || 7000);
      while (performance.now() < end) { await tween("float", 10, 2200); await tween("float", 6, 2200); }
      await tween("float", 0, 1600); await face({ smile: 0.2 }, 300); await wait(250); await face({ eyeL: 1, eyeR: 1, smile: 0.2 }, 700); await blinkSoft(); }, true);
    const doze = () => act(async () => { const s1 = Math.random() < 0.5 ? -1 : 1;
      for (let i = 0; i < 2; i++) { const deep = i === 1, ms = deep ? 1700 : 1300;
        lookY = 2.4; draw(); tween("flip", s1 * (deep ? 11 : 7), ms); tween("aRest", deep ? -0.14 : -0.08, ms); await face({ eyeL: deep ? 0.04 : 0.14, eyeR: deep ? 0.04 : 0.14 }, ms);
        await wait(deep ? 650 : 300);
        lookY = -0.8; draw(); tween("flip", 0, 120); tween("aRest", 0.08, 120); await face({ eyeL: 1, eyeR: 1, eyeSL: 1.3, eyeSR: 1.3 }, 120); poke(-1.4);
        await wait(220); tween("aRest", 0, 320); await face({ eyeSL: 1, eyeSR: 1 }, 380); lookY = 0; draw(); await wait(deep ? 300 : 1100); } S.flip = 0; });
    // the chat steers its eyes: they glide to where they're asked to look, never jump (a frame loop of its own, eased)
    let lkX = 0, lkY = 0, lkRaf = 0;
    const look = (x, y) => { lkX = x; lkY = y; if (lkRaf) return; const tick = () => { lookX += (lkX - lookX) * 0.14; lookY += (lkY - lookY) * 0.14; draw();
      if (Math.abs(lkX - lookX) + Math.abs(lkY - lookY) > 0.02) lkRaf = requestAnimationFrame(tick); else { lookX = lkX; lookY = lkY; draw(); lkRaf = 0; } }; lkRaf = requestAnimationFrame(tick); };
    // left alone, he looks around (27/11/2026): now and then his eyes wander to one, two or three spots (a side, up, down, a quick
    // dart), rest a moment on each, and come back to you; never while he's busy, talking, on his phone, or off the screen
    (function around() { setTimeout(async () => { around(); if (document.hidden || still() || acting || texting || lkRaf) return; const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      const spots = [[-3, 0], [3, 0], [-2.4, -1.2], [2.4, -1.2], [0, -1.4], [-2.2, 1.1], [2.2, 1.1], [0, 1.5]], n = 1 + Math.floor(Math.random() * 3); let last = -1;
      for (let i = 0; i < n; i++) { let k; do k = Math.floor(Math.random() * spots.length); while (k === last); last = k; const f = 0.6 + Math.random() * 0.4;
        look(spots[k][0] * f, spots[k][1] * f); await new Promise((r) => setTimeout(r, 450 + Math.random() * 1200)); if (acting || texting) return; }
      look(0, 0); }, 3000 + Math.random() * 6000); })();
    const hop = (v, dx, ms) => { ms *= 1.45; jv = -v; tween("jx", dx, ms); go(); return wait(ms + 60); };   // matches the slower hop clock
    // typing its answer: on its phone, eyes down at the screen, the screen flickering as it taps
    const text = (on) => { if (still()) return; wantText = !!on; if (on) { if (texting || acting) return; texting = true; tween("fone", 1, 260); look(0, 2.4); clearInterval(texT); texT = setInterval(() => tween("scroll", S.scroll + 0.35, 110), 260); }
      else { if (!texting) return; texting = false; clearInterval(texT); tween("fone", 0, 320).then(() => { S.scroll = 0; }); look(0, 0); } };
    // jumps: to one side, to the other, and home
    // the whole width of the screen to play in (26/11/2026): how far he can go each way, in his own units, from where he sits; the
    // whole drop travels (as when he rolls), so nothing of him is cut off at his box's edge
    const room = () => { const sv = el.querySelector("svg"), sr = sv && sv.getBoundingClientRect(), bb = body.getBoundingClientRect(), u = sr && sr.width ? sr.width / 64 : 3, half = bb.width / 2 / u, pad = 16 / u;
      return { u, L: Math.max(8, (bb.left + bb.width / 2) / u - half - pad), R: Math.max(8, (innerWidth - (bb.left + bb.width / 2)) / u - half - pad) }; };
    // one jump all the way over, in the same time as his little hops: further means higher, not longer (26/11/2026)
    const hopTo = (x, v, ms) => { const d = Math.abs(x - S.jx); return hop(v * (1 + Math.min(1, d / 50) * 0.6), x, ms); };
    const roam = async (fn) => { const r0 = room(); rollU = r0.u; try { await fn(r0); } finally { S.jx = 0; rollU = 0; el.style.translate = ""; draw(); } };
    const jumps = () => act(async () => { const s0 = Math.random() < 0.5 ? -1 : 1; await face({ smile: 0.7 }, 150);
      await roam(async (r0) => { await hopTo(s0 < 0 ? -r0.L : r0.R, 240, 330); await wait(160); await hopTo(s0 < 0 ? r0.R : -r0.L, 260, 330); await wait(160); await hopTo(0, 200, 300); }); await wait(200); });
    // yes: two nods, eyes down and up with the body; no: two shakes of the head, eyes side to side
    const yes = () => act(async () => { await face({ smile: 0.8 }, 150); for (let i = 0; i < 2; i++) { lookY = 2; tween("aRest", -0.08, 120); draw(); await wait(150); lookY = -0.5; tween("aRest", 0.03, 130); draw(); await wait(170); } lookY = 0; tween("aRest", 0, 150); draw(); await wait(500); });
    // no: a slow, smooth shake of the head, side to side two and a bit times, easing in and out (not a jerk from side to side)
    const no = () => act(async () => { await face({ smile: -0.4 }, 220); const t0 = performance.now(), DUR = 1900;
      await new Promise((done) => { const step = (now) => { const k = Math.min(1, (now - t0) / DUR), env = Math.pow(Math.sin(Math.PI * k), 0.7), v = Math.sin(Math.PI * 2 * 2.25 * k) * env;
          lookX = v * 2.8; leanTo = v * 2.1; draw(); go(); if (k < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
      lookX = 0; leanTo = 0; draw(); go(); await wait(450); });
    // dancing: the headphones drop on, it bobs to the beat (two a second), sways and hops, eyes happy, notes float up; then they come off
    const NS = "http://www.w3.org/2000/svg", notes = el.querySelector(".gd-n");
    let dancing = false;
    // dancing: no notes, just moves, on a 120 bpm beat. A bounce, a spin, side steps, a spin the other way, pumps, a jump with a double spin
    const spin = (turns, ms) => { const to = S.turn + 2 * turns; return tween("turn", to, ms).then(() => { S.turn = 0; draw(); }); };
    const dance = () => act(async () => { dancing = true; for (let b = 0; b < 2; b++) { tween("aRest", 0.1, 160); await wait(250); tween("aRest", -0.06, 160); await wait(250); } tween("aRest", 0, 120);
      await face({ happy: 1, smile: 1 }, 160); const B = 500;
      for (let b = 0; b < 2; b++) { poke(-2.4); leanTo = b ? 3.5 : -3.5; draw(); await wait(B); }   // bounce, bounce
      jv = -170; go(); await spin(1, B); poke(-2);   // a spin with a little hop
      await roam(async (r0) => { await hopTo(-r0.L, 200, 260); poke(-1.6); await wait(B - 320); await hopTo(r0.R, 200, 260); poke(-1.6); await wait(B - 320); await hopTo(0, 150, 220); }); poke(-1.2);   // side steps, all the way to each side of the screen and back
      await spin(-1, B); poke(-2);   // and back the other way
      for (let b = 0; b < 4; b++) { tween("aRest", b % 2 ? -0.14 : 0.16, 200); leanTo = b % 2 ? -2.5 : 2.5; lookX = b % 2 ? -1.5 : 1.5; draw(); await wait(B / 2); }   // pumps, up and down
      tween("aRest", 0, 160); lookX = 0; jv = -300; go(); await spin(2, 640); poke(-3.2);   // the big finish: a jump with a double spin
      leanTo = 0; await wait(350); await face({ happy: 0 }, 200); dancing = false; });
    // follows the pointer with its eyes, wherever it is on the page, no tap needed
    let ptrRaf = 0;
    addEventListener("pointermove", (e) => { if (still() || gazeLock) return; ptrX = e.clientX; ptrY = e.clientY; ptrT = performance.now();
      if (ptrRaf) return; ptrRaf = requestAnimationFrame(() => { ptrRaf = 0; const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const dx = ptrX - (r.left + r.width / 2), dy = ptrY - (r.top + r.height * 0.6), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
        lookX = dx / d * 3.2 * k; lookY = dy / d * 2 * k; draw();
      }); }, { passive: true });
    // the phone moving: tilt it and the drop leans and slides its eyes downhill, like liquid in a glass; shake it and it sloshes and looks startled.
    // iPhones ask permission first (on the first tap of a Goccio); other phones just start
    let g0 = null, tiltT = 0, shakeT = 0;
    const onTilt = (e) => { if (still() || e.gamma == null) return; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      if (g0 === null) g0 = e.gamma; g0 += (e.gamma - g0) * 0.003;   // the way you normally hold it, slowly learnt, counts as level
      const dx = e.gamma - g0; if (performance.now() - ptrT < 2500 || acting) return;   // a mouse or a finger moving wins
      if (Math.abs(dx) < 4) { if (tiltT) { tiltT = 0; leanTo = 0; lookX = 0; draw(); } return; }
      tiltT = 1; const k = Math.max(-1, Math.min(1, dx / 30)); leanTo = k * 3; lookX = k * 3.2; draw(); };
    const onShake = (e) => { const a = e.acceleration || {}; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); if (still() || m < 14) return;
      const now = performance.now(); if (now - shakeT < 1500) return; shakeT = now; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      poke((a.x || 1) > 0 ? 2.4 : -2.4); setTimeout(() => poke(-1.8), 120); setTimeout(() => poke(1.2), 260); if (!acting) surprised(); };
    const motionOn = () => { addEventListener("deviceorientation", onTilt, { passive: true }); addEventListener("devicemotion", onShake, { passive: true }); };
    // listen from the start (Android sends at once); an iPhone only starts sending once the first tap on a Goccio has asked for permission
    motionOn(); let motionAsked = false, motionLive = false;
    addEventListener("deviceorientation", (e) => { if (e.gamma != null) { motionLive = true; window.__gdMotionOn = true; } }, { passive: true });
    // an iPhone forgets this between visits, and a site can't keep it: so never ask if the tilt already comes through (Safari still allows it),
    // and never again once you've said no (the hello's own Allow motion button still asks)
    window.gdMotion = (force) => { if (motionAsked || motionLive) return; let no = false; try { no = localStorage.getItem("v60.motion") === "no"; } catch (e) {} if (no && !force) return; motionAsked = true; const D0 = window.DeviceOrientationEvent, M0 = window.DeviceMotionEvent;
      const keep = (r) => { try { localStorage.setItem("v60.motion", r === "granted" ? "yes" : "no"); } catch (e) {} };
      try { if (D0 && typeof D0.requestPermission === "function") D0.requestPermission().then(keep).catch(() => {}); if (M0 && typeof M0.requestPermission === "function") M0.requestPermission().catch(() => {}); } catch (e) {} };
    // (the motion permission is no longer asked on a tap: Goccio offers it in the chat, "shake your phone", and asks only on a yes)
    // its life at rest: something every few seconds, never on a beat. Mostly happy: smiles, happy eyes, yawns, a dance, a jump now and then
    // kept simple (26/11/2026): at rest he only blinks, now and then. No moves of his own, no shows, no reacting to the scroll;
    // what he does in the chat, he does because you asked
    // blinks come at random: mostly one, sometimes two together, now and then three, then a pause of 1.5 to 9 s
    // looking happy (27/11/2026): eyes a touch bigger and a little higher, a small lift of the body; never narrowed
    const grin = () => act(async () => { await face({ happy: 1, eyeSL: 1.12, eyeSR: 1.12 }, 260); jv = -40; go(); await wait(1500 + Math.random() * 900); await face({ happy: 0, eyeSL: 1, eyeSR: 1 }, 320); });
    const stretch = () => grin();   // no stretching any more (27/11/2026)
    const blinks = () => { const r = Math.random(); return r < 0.55 ? 1 : r < 0.85 ? 2 : 3; };
    // a spin round his own upright axis (29/11/2026): see the spring below
    const windSpin = () => act(async () => { const dir = Math.random() < 0.5 ? 1 : -1; // a spring (29/11/2026): wound slowly, each bit harder than the last, so he slows as he tightens and quivers at the end of the wind;
      // let go, he is at full speed at once and loses it over three turns, runs past, and rings back and forth to a stop
      const wind = (x) => 1 - Math.pow(1 - x, 3), free = (x) => 1 - Math.pow(1 - x, 2.3), ring = (x) => x >= 1 ? 1 : 1 - Math.exp(-4.2 * x) * Math.cos(Math.PI * 3.5 * x);
      await tween("turn", -0.36 * dir, 1250, 0, wind);
      for (const q of [0.022, -0.016, 0.012, -0.008]) await tween("turn", (-0.36 + q) * dir, 55);
      await tween("turn", 6.16 * dir, 1150, 0, free); await tween("turn", 6 * dir, 720, 0, ring); S.turn = 0; draw(); });
    window.__gdSpin = windSpin;
    // his eyes at rest, as eyes move (29/11/2026): a jump to somewhere and a rest there, tiny twitches while resting; mostly at you, a glance
    // aside and back, up for a thought, down; and towards your finger or pointer when it moves
    { const RR = (a, b) => a + Math.random() * (b - a); let plan = [], ptr = null, ptrAt = 0;
      const to = (x, y) => { lookX = Math.max(-2.8, Math.min(2.8, x)); lookY = Math.max(-2, Math.min(2.2, y)); gFast = performance.now() + 450; draw(); };
      const gaze = () => { let hold = RR(400, 900); const rr = el.getBoundingClientRect();
        if (!(document.hidden || still() || phase !== "rest" || acting || (opt.paused && opt.paused()) || rr.bottom < 0 || rr.top > innerHeight)) { const now = performance.now();
          if (plan.length) { const [x, y, h] = plan.shift(); to(x, y); hold = h; }
          else if (ptr && now - ptrAt < 1500) { const vx = ptr[0] - (rr.left + rr.width / 2), vy = ptr[1] - (rr.top + rr.height / 2), k = 3 / (Math.hypot(vx, vy) + 110); to(vx * k, vy * k * 0.8); hold = RR(450, 800); }
          else { const q = Math.random();
            if (q < 0.34) { to(RR(-0.25, 0.25), RR(-0.15, 0.15)); hold = RR(900, 2600); }
            else if (q < 0.6) { hold = RR(600, 1400); }   // just resting
            else if (q < 0.82) { const sg = Math.random() < 0.5 ? -1 : 1; to(sg * RR(1.6, 2.7), RR(-0.5, 0.5)); hold = RR(500, 1400); if (Math.random() < 0.6) plan.push([RR(-0.2, 0.2), RR(-0.1, 0.1), RR(700, 1800)]); }
            else if (q < 0.91) { to(RR(-0.8, 0.8), RR(-1.8, -1.1)); hold = RR(500, 1100); plan.push([RR(-0.2, 0.2), 0, RR(600, 1500)]); }
            else { to(RR(-1.2, 1.2), RR(1.1, 1.9)); hold = RR(400, 900); plan.push([RR(-0.2, 0.2), 0, RR(600, 1500)]); } } }
        else plan = [];
        setTimeout(gaze, hold); };
      setTimeout(gaze, 3500);
      const at = (e) => { const t = e.touches && e.touches[0] ? e.touches[0] : e; if (t && t.clientX != null) { ptr = [t.clientX, t.clientY]; ptrAt = performance.now(); } };
      addEventListener("pointermove", at, { passive: true }); addEventListener("touchmove", at, { passive: true }); }
    const idle = () => { const pat = window.__gdBlinks(); setTimeout(idle, 1500 + Math.random() * 7500 + pat.ms); if (document.hidden || still() || phase !== "rest" || acting || (opt.paused && opt.paused())) return;
      const rr = el.getBoundingClientRect(); if (rr.bottom < 0 || rr.top > innerHeight) return;
      // now and then, instead of a blink, a small smile or a slow stretch (27/11/2026): tall and thin, a held breath, then back with a soft settle
      const r1 = Math.random();
      if (r1 < 0.16) return void grin();
      if (r1 < 0.29) return void windSpin();
      (async () => { for (let i = 0; i < pat.length; i++) { await blinkSoft(0.1, pat[i]); if (i < pat.length - 1) await wait(pat[i].gap); } })().catch(() => {}); };
    setTimeout(idle, 6000);
    
    el.addEventListener("contextmenu", (e) => e.preventDefault());   // a long press on a phone is the drop's, not the menu's
    // touched: it dances (or, already busy, just looks happy)
    // it glances at where you tap
    addEventListener("pointerdown", (e) => { if (still() || e.pointerType === "mouse") return; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1; lookX = dx / d * 3; lookY = dy / d * 1.5; draw();
      setTimeout(() => { lookX = 0; lookY = 0; draw(); }, 900); }, { passive: true });
    // a tap always reaches him: whatever he's in the middle of (even a big move that nothing else cuts short) stops at once and tidies
    // itself away, so the chat opens straight away and in front, never behind a drop that's come up close (26/11/2026)
    const stopNow = () => { if (!acting) return; abort = true; pending = null; freeReq = false; if (fxStop) { try { fxStop(); } catch (e) {} fxStop = null; } tidyUp(); Object.entries(REST).forEach(([k, v]) => tween(k, v, 260)); };
    el.addEventListener("click", () => { stopNow(); if (opt.tap) opt.tap(); else if (!acting) happy(); });
    return { S, grin, stretch, busy: () => acting, free: () => { if (!solo) freeReq = true; }, betaLaugh, betaAsk, laserBeta, laserWord, laserPoke, laserDraw, hypno, meditate, doze, text, rolypoly, crossEyes, closeLook, boop, leap, look, tilt: (v) => tween("aRest", v, 320), onPhone, roll, landed: () => phase !== "fall", bored, moon, boo, think, backflip, mj: () => dance(), yawn, wink, poke, smile, happy, surprised, sleepy, curious, hmm, yes, no, jumps, dance, draw,
      bob: () => { poke(-0.7 - Math.random() * 0.6); if (Math.random() < 0.3) { jv = -90; go(); } } }; };
/* (06/12/2026) the tabs are stuck when they sit at their pinned place with the page scrolled: html.tabs-stuck lifts them (css/14-old-look.css) */
(() => { const t = document.getElementById("coTabs"); if (!t) return; let q = 0;
  const set = () => { q = 0; const top = parseFloat(getComputedStyle(t).top) || 0, r = t.getBoundingClientRect();
    document.documentElement.classList.toggle("tabs-stuck", !!r.height && scrollY > 2 && r.top <= top + 0.5); };
  addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(set); }, { passive: true }); addEventListener("resize", set); set(); })();
