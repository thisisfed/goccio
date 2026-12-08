  // (08/12/2026) the hero film is gone (it played only with ?film): what stays is the page's "scrolled" mark
  { const sc = () => document.documentElement.classList.toggle("scrolled", scrollY > 2); sc(); addEventListener("scroll", sc, { passive: true }); }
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
  /* (08/12/2026) Deep clean: the drop that talked, at the foot of the old page (#gdrop), was never on screen any more: its moves (dance,
     backflip, hypnosis, laser eyes, the phone it texted on...) are gone, about 100 KB. The chat still speaks to a buddy, so it gets one
     that does nothing: busy() is false, landed() is true, every move is a no-op. What the live Goccios use stays: the eye outline
     (window.__eyeD) and the blink patterns (window.__gdBlinks) */
  {
    // Goccio's eyes (29/11/2026): longer than an oval and a little curved, their ends leaning in as his sides do. One outline, drawn
    // from the eye's half width and half height, so a blink (a small height) is still a short flat line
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
  }
  const makeBuddy = (el, opt = {}) => { if (!el) return null; el.addEventListener("click", () => { if (opt.tap) opt.tap(); });   /* a tap still opens the chat (the tests use it) */ const noop = () => {}, fixed = { busy: () => false, landed: () => true, S: {} }, cache = {};
    return new Proxy({}, { get: (t, k) => (k in fixed ? fixed[k] : typeof k === "string" && k !== "then" ? (cache[k] = cache[k] || noop) : undefined), has: () => true }); };
/* (06/12/2026) the tabs are stuck when they sit at their pinned place with the page scrolled: html.tabs-stuck lifts them (css/14-old-look.css) */
(() => { const t = document.getElementById("coTabs"); if (!t) return; let q = 0;
  const set = () => { q = 0; const top = parseFloat(getComputedStyle(t).top) || 0, r = t.getBoundingClientRect();
    document.documentElement.classList.toggle("tabs-stuck", !!r.height && scrollY > 2 && r.top <= top + 0.5); };
  addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(set); }, { passive: true }); addEventListener("resize", set); set(); })();
