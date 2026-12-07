  // (07/12/2026) "If I search Christmas make it snow on the results, from the bottom of the search bar to the bottom of the screen"
  { const H = document.documentElement, RX = /\b(christmas|xmas|natale|natalizi[oa]?|jul(e|ekaffe)?|noel|navidad|weihnacht\w*)\b/i;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cv = null, ctx = null, flakes = [], raf = 0, on = false, top = 0;
    const q = () => ((document.getElementById("shelfQ") || {}).value || "").trim();
    const dark = () => H.dataset.theme === "dark" || (H.dataset.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    const size = () => { const b = document.getElementById("askIn"), r = b && b.getBoundingClientRect(); top = r && r.height ? Math.max(0, Math.round(r.bottom)) : 0;
      const d = devicePixelRatio || 1, w = innerWidth, h = Math.max(0, innerHeight - top);
      cv.style.top = top + "px"; cv.style.height = h + "px"; cv.style.width = w + "px"; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); return [w, h]; };
    const make = (w, h, y) => ({ x: Math.random() * w, y: y == null ? Math.random() * h : y, r: .8 + Math.random() * 2.2, v: 18 + Math.random() * 34, s: Math.random() * 6.28, a: .35 + Math.random() * .55 });
    let last = 0, W = 0, Hh = 0;
    const tick = (t) => { if (!on) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      const b = document.getElementById("askIn"), r = b && b.getBoundingClientRect(); if (r && Math.abs(Math.round(r.bottom) - top) > 1) [W, Hh] = size();
      ctx.clearRect(0, 0, W, Hh); const col = dark() ? "255,255,255" : "150,143,132";
      for (const f of flakes) { f.y += f.v * dt; f.s += dt * .9; f.x += Math.sin(f.s) * .35;
        if (f.y > Hh + 4) Object.assign(f, make(W, Hh, -4)); ctx.beginPath(); ctx.fillStyle = `rgba(${col},${f.a})`; ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill(); }
      raf = requestAnimationFrame(tick); };
    const start = () => { if (on) return; on = true; if (!cv) { cv = document.createElement("canvas"); cv.className = "xmas-snow"; cv.setAttribute("aria-hidden", "true");
        cv.style.cssText = "position:fixed;left:0;z-index:900;pointer-events:none;opacity:0;transition:opacity .6s ease"; document.body.appendChild(cv); ctx = cv.getContext("2d"); }
      [W, Hh] = size(); const n = Math.round(Math.min(140, W * Hh / 5200) * (still ? .4 : 1)); flakes = Array.from({ length: n }, () => make(W, Hh));
      if (still) flakes.forEach((f) => { f.v *= .25; }); requestAnimationFrame(() => { cv.style.opacity = "1"; }); last = 0; raf = requestAnimationFrame(tick); };
    const stop = () => { if (!on) return; on = false; cancelAnimationFrame(raf); if (cv) { cv.style.opacity = "0"; setTimeout(() => { if (!on && ctx) ctx.clearRect(0, 0, cv.width, cv.height); }, 650); } };
    const check = () => { const want = H.classList.contains("has-q") && !H.classList.contains("mini-home") && RX.test(q()); if (want) start(); else stop(); };
    setInterval(check, 400); addEventListener("resize", () => { if (on) [W, Hh] = size(); }); }
  // (07/12/2026) "the journal pill like small Goccio, next to it": on results the Journal pill joins the bar's own row, just before Goccio's
  // round pill, so it lines up with it and slides with it; anywhere else it goes back to its place in the top bar
  { const H = document.documentElement; let home = null;
    const place = () => { const j = document.getElementById("journalTop"), g = document.getElementById("askGoccio"); if (!j || !g) return;
      const on = j.classList.contains("on") && H.classList.contains("has-q") && !H.classList.contains("lv-page");
      if (H.classList.contains("jr-on") !== on) H.classList.toggle("jr-on", on);
      if (on && j.nextElementSibling !== g) { if (!home) home = { p: j.parentNode, n: j.nextSibling }; g.parentNode.insertBefore(j, g); }
      else if (!on && home && j.parentNode !== home.p) { home.p.insertBefore(j, home.n && home.n.parentNode === home.p ? home.n : null); } };
    setInterval(place, 300); place(); }
  // (07/12/2026) "a one-line reason on each recipe": over the kettle note, why these numbers in a line, from the reasons the recipe was built on
  // ("Washed coffee: 98 °C and a medium grind, to come out sweet, not sour."); the full story stays behind Why this recipe
  { const line = () => { const w = window.__gbWhy; if (!Array.isArray(w) || !w.length) return "";
      const it = LANG === "it", fit = w.find((x) => /best fit for an? (\w[\w -]*?) coffee|adatt[ao] a un caffè (\w+)/i.test(x)), g = w.find((x) => /^(Grind|Macinatura):/i.test(x)), h = w.find((x) => /^(Water at|Acqua a) \d+/i.test(x));
      const kind = fit && (fit.match(/best fit for an? ([\w -]+?) coffee/i) || [])[1], gw = g && (g.match(/\((\w+)[,)]/) || [])[1], deg = h && (h.match(/(\d+)\s*°C/) || [])[1];
      if (!deg || !gw) return ""; const aim = h && (h.match(/to come out ([^;.,]+(?:, not [^;.,]+)?)/i) || [])[1];
      const K = kind ? kind.charAt(0).toUpperCase() + kind.slice(1) + " coffee" : "This coffee";
      return it ? "" : `${K}: ${deg} °C and a ${gw} grind${aim ? `, to come out ${aim}` : ""}.`; };
    const put = () => { document.querySelectorAll("#shelf .gd-brew .gp-setup").forEach((s) => { const t = line(); let p = s.previousElementSibling && s.previousElementSibling.classList.contains("gp-why") ? s.previousElementSibling : null;
        if (!t) { if (p) p.remove(); return; } if (!p) { p = document.createElement("div"); p.className = "gp-r gp-why"; s.before(p); } if (p.textContent !== t) p.textContent = t; }); };
    new MutationObserver(() => { clearTimeout(put.t); put.t = setTimeout(put, 60); }).observe(document.getElementById("shelves") || document.body, { childList: true, subtree: true }); }
  // (07/12/2026) "is the pinch zoom fixable, else block it": the home page is pinned pieces (the bar, the lines, the links) round Goccio, and a pinch
  // grew them apart. On the home page only, a pinch does nothing; the results and every other page still zoom, for anyone who needs it
  { const H = document.documentElement, home = () => H.classList.contains("mini-home") && !H.classList.contains("gd-open");
    ["gesturestart", "gesturechange"].forEach((ev) => document.addEventListener(ev, (e) => { if (home()) e.preventDefault(); }, { passive: false }));
    document.addEventListener("touchmove", (e) => { if (home() && e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false }); }
