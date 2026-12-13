  // Goccio over the name (29/11/2026): a copy of the top bar's drop, hovering in the space above "Goccio"; tap it to talk
  // (13/12/2026) "remove old hero and avatar from engine page": the hidden ?engine frame only works recipes out, so it draws no mascot
  if (!window.__engineOnly) { const tb = $("askGoccio"), scr = document.querySelector(".wm-screen"), wm = document.querySelector(".wordmark");
    if (tb && scr && wm && tb.querySelector("svg")) { const d = $("heroDrop") || document.createElement("button"); d.type = "button"; d.id = "heroDrop"; d.className = "hero-drop"; d.tabIndex = -1; d.setAttribute("aria-hidden", "true");   /* part of the logo (02/12/2026) */
      { const cl = tb.querySelector("svg").cloneNode(true);   // its own names for its gradients and outline: two of the same name and Safari can draw one with the other's, or none (29/11/2026)
        cl.querySelectorAll("[id]").forEach((e) => { const o = e.id, nw = "hd" + o; e.id = nw; cl.querySelectorAll("*").forEach((x) => [...x.attributes].forEach((at) => { if (at.value.includes("#" + o + ")")) x.setAttribute(at.name, at.value.split("#" + o + ")").join("#" + nw + ")")); })); });
        d.appendChild(cl); } const sh = document.createElement("i"); sh.className = "hd-sh"; d.appendChild(sh); if (d.parentNode !== scr) scr.appendChild(d);
      // (30/11/2026) the Goccio at the foot of the page is this one, copied: the same drawing, size, glow and bob, and no moves of his own.
      // His old drawing stays underneath, hidden, so talking to him works as before; a tap still opens the chat
      { const g = $("gdrop"); if (g && !g.querySelector(".fd-wrap")) { const w = document.createElement("span"); w.className = "hero-drop fd-wrap"; w.setAttribute("aria-hidden", "true"); g.appendChild(w);
          // copied from the hero's own drawing once it is finished (glints, glare and glow are added to it after it is made), and again if it grows
          let n0 = -1; const copy = () => { const src = d.querySelector("svg"); if (!src) return; const n = src.querySelectorAll("*").length; if (n === n0) return; n0 = n;
            const c2 = src.cloneNode(true); c2.removeAttribute("style"); c2.querySelectorAll("[style]").forEach((e) => { if (/transform/.test(e.getAttribute("style"))) e.style.transform = ""; });
            c2.querySelectorAll("[id]").forEach((e) => { const o = e.id, nw = "fd" + o; e.id = nw; c2.querySelectorAll("*").forEach((x) => [...x.attributes].forEach((at) => { if (at.value.includes("#" + o + ")") || at.value === "#" + o) x.setAttribute(at.name, at.value.split("#" + o + ")").join("#" + nw + ")").replace(new RegExp("^#" + o + "$"), "#" + nw)); })); });
            w.replaceChildren(c2); };
          copy(); [300, 1000, 2500, 5000].forEach((ms) => setTimeout(copy, ms));
          // (30/11/2026) and every move the hero makes (blinks, looks, squashes), frame by frame, while the copy is on screen
          let vis = false; d.__copyEl = w; try { new IntersectionObserver(([e]) => { vis = e.isIntersecting; d.__copySeen = vis; if (vis && d.__eyes) d.__eyes(); }).observe(w); } catch (e) { vis = true; d.__copySeen = true; }   /* (30/11/2026) his eyes keep moving while only the copy is on screen */
          const mirror = () => { requestAnimationFrame(mirror); if (!vis) return; const a = d.querySelector("svg"), b = w.querySelector("svg"); if (!a || !b) return;
            const A = a.querySelectorAll("*"), B = b.querySelectorAll("*"); if (A.length !== B.length) return copy();
            // (30/11/2026) the bob in step with his too, and any squash or hop he's given by class: the two move as one
            try { const ha = a.getAnimations().find((x) => x.animationName === "hd-bob"), ca = b.getAnimations().find((x) => x.animationName === "hd-bob");
              if (ha && ca && ha.currentTime != null && Math.abs((ca.currentTime || 0) - ha.currentTime) > 16) ca.currentTime = ha.currentTime; } catch (e) {}
            if ((d.getAttribute("class") || "") !== ("hero-drop " + (w.dataset.k || ""))) { const k = (d.getAttribute("class") || "").replace(/\bhero-drop\b/, "").trim(); w.dataset.k = k; w.className = "hero-drop fd-wrap" + (k ? " " + k : ""); }
            for (let i = 0; i < A.length; i++) { const x = A[i], y = B[i]; const cx = x.getAttribute("class"); if (cx !== y.getAttribute("class")) { if (cx == null) y.removeAttribute("class"); else y.setAttribute("class", cx); } }
            for (let i = 0; i < A.length; i++) { const x = A[i], y = B[i]; const st = x.getAttribute("style") || "", sy = y.getAttribute("style") || ""; if (st !== sy) { if (st) y.setAttribute("style", st); else y.removeAttribute("style"); }
              const tr = x.getAttribute("transform"); if (tr !== y.getAttribute("transform")) { if (tr == null) y.removeAttribute("transform"); else y.setAttribute("transform", tr); }
              for (const at of ["cx", "cy", "rx", "ry", "d", "opacity"]) { const v = x.getAttribute(at); if (v != null && v !== y.getAttribute(at)) y.setAttribute(at, v); } } };
          requestAnimationFrame(mirror);
          const sync = () => { const v = d.style.getPropertyValue("--hd"); if (v) w.style.setProperty("--hd", v); }; sync(); new MutationObserver(sync).observe(d, { attributes: true, attributeFilter: ["style"] }); } }
      d.onclick = () => tb.click();
      // as big as the big Goccio at the foot of the page (the drop itself, not its box), and just over the name (29/11/2026)
      const body = (sv) => { const q = [...sv.querySelectorAll("path,ellipse,circle")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
        return q.length ? { w: Math.max(...q.map((r) => r.right)) - Math.min(...q.map((r) => r.left)), h: Math.max(...q.map((r) => r.bottom)) - Math.min(...q.map((r) => r.top)), b: Math.max(...q.map((r) => r.bottom)) } : null; };
      // a phone (29/11/2026): his round body in the very middle of the screen, sitting on the letters, the name and buttons hanging under
      // him. Worked out once, from where things are laid out (never from the drawing, which bobs, so each measure came out a few pixels
      // different and the whole hero twitched after loading), once the name's own font is in; the hero is shown only then
      const phone = () => true;   /* (02/12/2026) every width is laid out by the page now, a computer's too: nothing below measures or moves the hero */
      /* (30/11/2026) a phone's hero is laid out in CSS alone; all that's left here is to clear what older placing left behind and
         tell the big Goccio at the foot of the page how big this one is */
      const placePhone = () => { scr.style.removeProperty("--hero-lift"); scr.style.removeProperty("--hero-h"); scr.style.removeProperty("min-height"); d.style.top = "";
        const fs = parseFloat(getComputedStyle(wm).fontSize) || 102; d.style.setProperty("--hd", Math.round(fs * 1.480) + "px"); document.documentElement.classList.add("hero-set"); };
      let heroFit = 0, fitLast = null, fitStart = 0;
    // the buttons sit as far over the tabs' rule as the rule sits over the top of the tab words (29/11/2026): measured from the first
    // tab's own letters, so it holds whatever the font; 17 if the tabs aren't drawn yet
    const heroGap = () => { try { const tb = document.querySelector(".co-tabs button"), rule = document.querySelector(".sec-head"), tn = tb && [...tb.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
      if (!tn || !rule || !tb.offsetHeight) return 17;
      const rg = document.createRange(); rg.selectNodeContents(tn); const box = rg.getBoundingClientRect(), bs = getComputedStyle(tb), cv = document.createElement("canvas").getContext("2d");
      cv.font = `${bs.fontWeight} ${bs.fontSize} ${bs.fontFamily}`; const m = cv.measureText(tn.textContent.trim());
      const g = box.top + (m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) - tb.getBoundingClientRect().top + parseFloat(getComputedStyle(rule).borderTopWidth || 0) / 2;   // from the tab's own top, as the tabs sit lower until the list has loaded; the rule ends right over them
      return g > 6 && g < 40 ? g : 17; } catch (e) { return 17; } };
      const place0 = () => { if (phone()) return placePhone(); scr.style.removeProperty("--hero-lift"); scr.style.removeProperty("--hero-h"); scr.style.removeProperty("min-height");   /* (30/11/2026) a phone's placing never carried into a wider window */ const st = scr.getBoundingClientRect(), wt = wm.getBoundingClientRect(), big = document.querySelector(".wb-sign .gdrop svg"), mine = d.querySelector("svg");
        // his round body (not the tip) as tall as the wordmark's G (29/11/2026)
        const cap0 = wm.querySelector("#wm") || wm, cs0 = getComputedStyle(cap0), cx = document.createElement("canvas").getContext("2d"); cx.font = `${cs0.fontStyle} ${cs0.fontWeight} ${cs0.fontSize} ${cs0.fontFamily}`;
        const gm = cx.measureText("G"), gH = gm.actualBoundingBoxAscent + gm.actualBoundingBoxDescent, mb = body(mine), box = mine.getBoundingClientRect().width; const bp = mine.querySelector(".ag-b > path"), bw = bp ? bp.getBoundingClientRect().width : 0; if (!gH || !mb || !box || !bw) return;
        const size = Math.round(d.getBoundingClientRect().width * gH / bw * 1.04 * 1.456);   /* (01/12/2026) 1.618 times (the golden ratio) the G's height (was about 1.1) */ d.style.setProperty("--hd", size + "px");   // from his own box (the drawing is a little smaller than it); 4% over, as his edge fades into the dark and reads smaller (29/11/2026)
        requestAnimationFrame(() => { const m2 = body(mine), r2 = mine.getBoundingClientRect(); if (!m2) return; const under = r2.bottom - m2.b;   // the box's empty foot under the drop
          const cap = wm.querySelector("#wm") || wm, ct = cap.getBoundingClientRect().top, ink = parseFloat(getComputedStyle(cap).fontSize) * .22;   // the letters' top, not the line's
          let top = Math.round(ct + ink - st.top - size + under + 2 + gH * .14) + 10;   /* (04/12/2026) "is he covering too much?": over the top 14% of the letters (was 40%), so the name reads whole */   /* 10 px lower (02/12/2026) */   // (01/12/2026) he sits in front of the name, over the top 40% of its letters
          const need = 10 - top;
          if (need > 0) { scr.style.setProperty("min-height", Math.ceil(st.height + need) + "px", "important"); top += need; }   /* (01/12/2026) a short window: the hero grows taller and Goccio keeps his size (he was shrunk to 56 px, tiny over the name) */
          d.style.top = top + "px";
          }); };
      // placed once the name's font has arrived, and again only when the screen's width changes (turning the phone): a height change
      // is the browser's bars folding away, and nothing should move for that
      /* (30/11/2026) once settled, the hero is locked: Goccio, the name and the buttons are put back exactly where they were and nothing is
         measured again (opening a coffee, a page in the page, the list re-drawing, the bars folding), until the window's width changes */
      let lockW = 0, lockUntil = performance.now() + 1500, lock = null;   /* (02/12/2026) "Weird hero move": on a short computer window the placing and the name's fitting fed each other for 8 s; locked once settled, after 1.5 s */
      const wmEl = () => wm.querySelector("#wm") || wm;
      const snap = () => { if (!scr.getClientRects().length || !scr.offsetHeight || !document.documentElement.classList.contains("hero-set")) return; lock = { css: scr.style.cssText, d: d.style.cssText, wm: wmEl().style.transform }; lockW = innerWidth; lockH = innerHeight; document.documentElement.classList.add("hero-shown"); };
      setTimeout(() => document.documentElement.classList.add("hero-shown"), 2600);   /* never left hidden */
      let lockH = 0; const locked = () => !phone() && !!lock && lockW === innerWidth && (lockH === innerHeight || matchMedia("(pointer:coarse)").matches) && performance.now() > lockUntil;   /* a computer's window changing height is laid out again; a phone needs no lock at all */
      window.__heroLocked = () => locked();
  const place = () => { if (locked()) { if (scr.style.cssText !== lock.css) scr.style.cssText = lock.css; if (d.style.cssText !== lock.d) d.style.cssText = lock.d; if (wmEl().style.transform !== lock.wm) wmEl().style.transform = lock.wm; document.documentElement.classList.add("hero-set"); return; }
        if (lockW && (lockW !== innerWidth || lockH !== innerHeight)) { lock = null; lockUntil = performance.now() + 4000; } place0(); setTimeout(snap, 700); };
      setTimeout(snap, 1400); setInterval(() => { if (performance.now() < lockUntil + 1000 && !locked()) snap(); }, 1000);
      let lastW = innerWidth; const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      ready.then(() => requestAnimationFrame(place)).catch(() => place());
  /* (30/11/2026) a big horizontal menu always shows its picked item at the start of the line: on first showing at once, after a
     tap gliding there from where the line was */
  { const ROWS = '.w-row:is([aria-label="Cup"],.pk-big), #detected .roast-ask.ro-levels, #bagList .bag-rorow.rl .rl-row, #journal #quickTaste .qt-btns', last = new Map();
    const keyOf = (row) => (row.getAttribute("aria-label") || row.className) + "|" + ((row.closest(".item") || {}).dataset || {}).id;
    const sel = (row) => row.querySelector('[aria-selected="true"], [aria-pressed="true"], button.on, button.sel');
    const go = window.__selStart = (row, smooth) => { const o = sel(row); if (!o || !row.clientWidth) return; const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
      const x = Math.max(0, Math.round(row.scrollLeft + o.getBoundingClientRect().left - row.getBoundingClientRect().left - pad)); const k = keyOf(row);
      if (smooth && last.has(k) && Math.abs(last.get(k) - x) > 1) { row.scrollLeft = last.get(k); row.scrollTo({ left: x, behavior: "smooth" }); } else row.scrollLeft = x; last.set(k, x); };
    let tap = 0; document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(ROWS)) tap = performance.now(); }, true);
    /* (08/12/2026) "make this fluider and faster": this ran on every change anywhere in the page (dozens while a coffee opens), measuring
       every row each time; now at most once a frame */
    let allQ = 0; const all = () => { if (!allQ) allQ = requestAnimationFrame(() => { allQ = 0; all0(); }); };
    const all0 = () => document.querySelectorAll(ROWS).forEach((r) => { if (!r.clientWidth) return; if (r.__sel0 && r.__sel0 === (sel(r) || {}).textContent) return; r.__sel0 = (sel(r) || {}).textContent; go(r, performance.now() - tap < 800); });
    new MutationObserver(all).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "aria-pressed", "class", "hidden"] }); all0(); }
  /* (01/12/2026) a roast row pulled past its last level stops there: Dark, the last, sits at the row's start and no further (the k of Dark was cut at the screen's edge) */
  document.addEventListener("scroll", (e) => { const row = e.target; if (!row || !row.matches || !row.matches("#detected .roast-ask.ro-levels, .bag-rorow.rl .rl-row") || !row.clientWidth) return;
    const os = row.querySelectorAll(":scope > .w-opt, :scope > button"), last = os[os.length - 1]; if (!last) return;
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0, cap = Math.max(0, Math.round(row.scrollLeft + last.getBoundingClientRect().left - row.getBoundingClientRect().left - pad));
    if (row.scrollLeft > cap + 1) row.scrollLeft = cap; }, true);
  { let rzT = 0; addEventListener("resize", () => { document.documentElement.classList.add("rz"); clearTimeout(rzT); rzT = setTimeout(() => document.documentElement.classList.remove("rz"), 900); }, { passive: true }); }
  /* (30/11/2026) the big Goccio at the foot of the page on screen: the little one in the bar steps aside */
  try { const big = document.getElementById("gdrop"); if (big && "IntersectionObserver" in window) { const sv = big.querySelector("svg") || big, H = document.documentElement;
      /* (02/12/2026) on a refresh while scrolled the page passes by the big Goccio on its way back to where you were: only where you land counts */
      const bigOn = () => { const r = sv.getBoundingClientRect(), dy = window.__landY != null ? Math.max(0, window.__landY - scrollY) : 0, t = r.top - dy, b = r.bottom - dy, vis = Math.min(b, innerHeight) - Math.max(t, 0); return r.height > 0 && vis >= r.height * 0.15; };
      const apply = (on) => { if (H.classList.contains("gd-big-on") === on) return; H.classList.toggle("gd-big-on", on); try { window.__setTop && window.__setTop(); } catch (e) {} };
      new IntersectionObserver((es) => apply(window.__landY != null ? bigOn() : es.some((e) => e.isIntersecting)), { threshold: 0.15 }).observe(sv);
      new MutationObserver(() => { if (!H.classList.contains("landing")) apply(bigOn()); }).observe(H, { attributes: true, attributeFilter: ["class"] }); } } catch (e) {}
      window.__heroPlace = () => { heroFit = 0; place(); };
      /* (30/11/2026) checked again for a few seconds after it's placed (the list loading under it moves the tabs): the buttons off their
         spot over the tabs' rule means everything is placed again, so Goccio, the name and the buttons always sit together */
      const heal = () => { try { if (!phone() || !scr.getClientRects().length || !scr.offsetHeight || !document.documentElement.classList.contains("hero-set") || scrollY > scr.offsetHeight) return;
          const c = wm.parentNode.querySelector(".wm-ctas"); if (!c || !c.offsetHeight) return; const over = scr.getBoundingClientRect().bottom - c.getBoundingClientRect().bottom - heroGap();
          const dt = d.style.top; heroFit = 0; fitLast = null; place(); void over; void dt; } catch (e) {} };
      let heroSaved = null; const heals = () => [1800, 3500, 7000].forEach((t) => setTimeout(heal, t));
      heals(); window.__heroHeal = heals;   /* (30/11/2026) placed again the moment the hero is back on screen */
      let wasLv = document.documentElement.classList.contains("lv-page"); new MutationObserver(() => { const lv = document.documentElement.classList.contains("lv-page"); if (!wasLv && lv && document.documentElement.classList.contains("hero-set")) heroSaved = { w: innerWidth, h: innerHeight, css: scr.style.cssText, top: d.style.top, hd: d.style.getPropertyValue("--hd") };
        /* (30/11/2026) back from a page in the page with the window as it was: the hero exactly as it was left, nothing measured while the page
           is still settling (that measure came out 90 px too tall); a new window size is placed afresh. Checked again once all has settled */
        if (wasLv && !lv) { const sv = heroSaved; heroSaved = null; try { if (window.__wmFit) window.__wmFit(); } catch (e) {}
          if (!phone() && sv && sv.w === innerWidth && sv.h === innerHeight) { scr.style.cssText = sv.css; d.style.top = sv.top; if (sv.hd) d.style.setProperty("--hd", sv.hd); }
          else { heroFit = 0; place(); }
          heals(); }   /* (30/11/2026) placed before the first paint, and kept hidden until it is: no flicker back from a page in the page */ wasLv = lv; }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      // (30/11/2026) only a touch phone's bars fold away: a narrow desktop window that changes height is placed again, or the hero kept
      // its old height and the tagline and buttons sat below the window. And placed again once the list and fonts have settled: a
      // first measure taken too early left the same tall hero
      const touch = matchMedia("(pointer:coarse)").matches; let lastH = innerHeight;
      let rzT = 0; addEventListener("resize", () => { if (phone() && innerWidth === lastW && (touch || innerHeight === lastH)) return; lastW = innerWidth; lastH = innerHeight; heroFit = 0;
        try { window.__wmFit && window.__wmFit(); window.__wmW && window.__wmW(); } catch (e) {} place(); requestAnimationFrame(() => { try { window.__pull && window.__pull(); } catch (e) {} });   /* (01/12/2026) in order, on the same frame: the name's size, the buttons' width, Goccio, then the list under them */
        clearTimeout(rzT); rzT = setTimeout(() => { heroFit = 0; fitLast = null; try { window.__wmFit && window.__wmFit(); } catch (e) {} place(); setTimeout(() => { heroFit = 0; place(); }, 250); }, 180); });   /* (30/11/2026) and once more when the window has stopped changing: a drag of the edge left Goccio sized for a width it had passed */
      if (!phone()) { place(); [400, 1200, 3000].forEach((t) => setTimeout(place, t)); }
      else [800, 2000, 4000].forEach((t) => setTimeout(() => { if (scrollY < 40) { heroFit = 0; place(); } }, t));
      // every Goccio as a real drop of coffee (29/11/2026): darker towards its edge, amber light coming through its foot, a strip light's
      // reflection curved over its crown (soft, with a sharp core), a faint window down its side, light bounced back under it, and a glint in each eye
      const NS = "http://www.w3.org/2000/svg", mk = (h) => { const g = document.createElementNS(NS, "g"); g.innerHTML = h; g.setAttribute("pointer-events", "none"); return g; };
      const real = (sv, o) => { if (!sv || sv.dataset.real || !o.body) return; sv.dataset.real = "1"; const u = Math.random().toString(36).slice(2, 7), R = o.R, X = (x) => (o.cx + x * R).toFixed(2), Y = (y) => (o.cy + y * R).toFixed(2), n = (v) => (v * R).toFixed(2);
        let df = sv.querySelector("defs"); if (!df) { df = document.createElementNS(NS, "defs"); sv.prepend(df); }
        df.appendChild(mk(`<radialGradient id="re${u}" gradientUnits="userSpaceOnUse" cx="${X(0)}" cy="${Y(0)}" r="${n(1.04)}"><stop offset="0" stop-opacity="0"/><stop offset=".52" stop-opacity="0"/><stop offset=".82" stop-opacity=".34"/><stop offset="1" stop-opacity=".78"/></radialGradient>
          <radialGradient id="rs${u}"><stop offset="0" stop-color="#cc3626" stop-opacity=".22"/><stop offset=".2" stop-color="#c63424" stop-opacity=".19"/><stop offset=".4" stop-color="#bc2e20" stop-opacity=".13"/><stop offset=".6" stop-color="#b0281c" stop-opacity=".07"/><stop offset=".8" stop-color="#b0281c" stop-opacity=".025"/><stop offset="1" stop-color="#b0281c" stop-opacity="0"/></radialGradient>
          <linearGradient id="rh${u}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff" stop-opacity=".95"/><stop offset=".8" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
          <filter id="rb${u}" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="${n(.045)}"/></filter><filter id="rc${u}" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="${n(.014)}"/></filter>
          <radialGradient id="rk${u}"><stop offset="0" stop-color="#e09468" stop-opacity=".55"/><stop offset=".45" stop-color="#c0703f" stop-opacity=".17"/><stop offset="1" stop-color="#c0703f" stop-opacity="0"/></radialGradient>
          <radialGradient id="rd${u}"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".6" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
          <radialGradient id="rv${u}"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`));   /* the side window is a soft-edged ellipse, drawn with a gradient and no blur filter: Safari cut a tall thin blur off in a straight line (29/11/2026) */
        // the shade is drawn in the drop's own outline where it has one, so it can never show as a square if Safari drops the clip (29/11/2026)
        const shade = mk(`${o.clip && o.body.getAttribute("d") ? `<path d="${o.body.getAttribute("d")}" fill="url(#re${u})"/>` : `<rect x="${X(-1.6)}" y="${Y(-1.6)}" width="${n(3.2)}" height="${n(3.2)}" fill="url(#re${u})"/>`}
          <ellipse cx="${X(.03)}" cy="${Y(.62)}" rx="${n(1.5)}" ry="${n(1.25)}" fill="url(#rs${u})"/>`);   /* (04/12/2026) the pin-point dot on his shoulder is gone again: it stayed put and blurred while his eyes moved. The sparkle he has is the glint in each eye, which moves with them */
        // (07/12/2026) "without the neon reflection on his head, still very three-dimensional": no strip light over the crown; a soft warm
        // (07/12/2026, later: "remove that yellow hint": back to the warm light he had) light falls on his upper left, his right side turns away into shade, and the light bounced back under him stays
        const spec = mk(`<ellipse cx="${X(-.36)}" cy="${Y(-.36)}" rx="${n(.72)}" ry="${n(.66)}" fill="url(#rk${u})"/>
          <ellipse cx="${X(.74)}" cy="${Y(.12)}" rx="${n(.34)}" ry="${n(.9)}" fill="url(#rd${u})"/>
          <path d="M ${X(-.56)} ${Y(.68)} Q ${X(.05)} ${Y(1.06)} ${X(.66)} ${Y(.62)} Q ${X(.05)} ${Y(.93)} ${X(-.56)} ${Y(.68)} Z" fill="#ff9a86" opacity=".34" filter="url(#rb${u})"/>
`);   /* the pin-point glint on his right shoulder is gone (29/11/2026: it sat on top of the eye when he looked that way) */
        if (o.clip) { shade.setAttribute("clip-path", `url(#${o.clip})`); spec.setAttribute("clip-path", `url(#${o.clip})`); }
        if (o.track) { shade.setAttribute("class", "re-shade"); spec.setAttribute("class", "re-spec"); }   /* (01/12/2026) the big Goccio's light rides on him: his own drawing loop moves, squashes and tilts these with his body (they were painted once where he stands still, and stayed there in the air when he hopped, leaned or squashed) */
        if (o.track && o.clipAll) { const cw = document.createElementNS(NS, "g"); cw.setAttribute("clip-path", `url(#${o.clipAll})`); cw.setAttribute("pointer-events", "none"); o.eyes.parentNode.insertBefore(cw, o.eyes); cw.appendChild(shade); cw.appendChild(spec); }   /* cut to his outline as it is now, the cut itself left unmoved */
        else { o.eyes.parentNode.insertBefore(shade, o.eyes); o.eyes.parentNode.insertBefore(spec, o.eyes); }   // the shine under the eyes: an eye is never covered by it
        if (o.clip) o.eyes.querySelectorAll("ellipse").forEach((e) => { const pth = document.createElementNS(NS, "path"); let ex = +e.getAttribute("cx");   // the little ones' eyes: the same long, leaning shape
          ex = ex < 0 ? -7.2 : 7.2;   // a touch further apart (29/11/2026)
          pth.setAttribute("d", window.__eyeD(ex, +e.getAttribute("cy"), +e.getAttribute("rx"), +e.getAttribute("ry"), ex < 0 ? -1 : 1)); pth.dataset.cx = ex; pth.dataset.cy = e.getAttribute("cy"); pth.dataset.ry = e.getAttribute("ry"); e.replaceWith(pth); });
        o.eyes.querySelectorAll(o.clip ? "path" : "ellipse:not(.re-glint)").forEach((e) => { const g = document.createElementNS(NS, "ellipse"), ex = +(e.dataset.cx || e.getAttribute("cx")), ey = +(e.dataset.cy || e.getAttribute("cy")), ry = 1.25 * +(e.dataset.ry || e.getAttribute("ry"));
          g.setAttribute("cx", (ex - ry * .2).toFixed(2)); g.setAttribute("cy", (ey - ry * .45).toFixed(2)); g.setAttribute("rx", (ry * .17).toFixed(2)); g.setAttribute("ry", (ry * .22).toFixed(2)); g.setAttribute("fill", "#fff1c9"); g.setAttribute("opacity", ".85"); g.setAttribute("class", "re-glint"); g.setAttribute("pointer-events", "none"); o.eyes.appendChild(g); });
        (o.hide || []).forEach((h) => h && h.style.setProperty("display", "none", "important")); };
      const realAg = (sv) => sv && real(sv, { body: sv.querySelector(".ag-b > path"), eyes: sv.querySelector(".ag-e"), cx: 0, cy: 0, R: 15, clip: (sv.querySelector("clipPath") || {}).id || "agClip", hide: [sv.querySelector(".ag-shw")] });
      const realAll = () => { try { realAg(d.querySelector("svg")); realAg(tb.querySelector("svg"));
        const bs = document.querySelector(".wb-sign .gdrop svg"); if (bs && bs.querySelector(".gd-e")) real(bs, { body: bs.querySelector(".gd-b"), eyes: bs.querySelector(".gd-e"), cx: 0, cy: -15.5, R: 15.5, clip: null, hide: [bs.querySelector(".gd-h"), bs.querySelector(".gd-spec")], track: true, clipAll: (bs.querySelector('clipPath[id^="gdEyeClip"]') || {}).id || null }); } catch (e) {} };
      realAll(); [600, 2000].forEach((t) => setTimeout(realAll, t));
      // the big Goccio at the foot of the page, the same size as this one (29/11/2026)
      const bodyH = (sv) => { const b = sv && (sv.querySelector(".gd-b") || sv.querySelector(".ag-b > path") || sv.querySelector("path")); return b ? b.getBoundingClientRect().height : 0; };   // the drop itself, not its shadow or props
      const sameBig = () => { const gd = document.querySelector(".wb-sign .gdrop"), bs = gd && gd.querySelector("svg"), hh = bodyH(d.querySelector("svg")), bh = bodyH(bs); if (!hh || !bh) return;
        const gs = parseFloat(getComputedStyle(gd).getPropertyValue("--gs")) || 1; if (Math.abs(hh / bh - 1) > .01) { const v = (gs * hh / bh).toFixed(3); gd.style.setProperty("--gs", v); const sg = gd.closest(".wb-sign"), sc = sg && sg.parentElement; if (sg) sg.style.setProperty("--gs", v); if (sc) sc.style.setProperty("--gs", v); document.documentElement.style.setProperty("--gs-foot", v);   /* (01/12/2026) his tag and the room over him follow his size, so he never sits on Load more */ try { dispatchEvent(new Event("resize")); } catch (e) {} } };
      [900, 2500].forEach((t) => setTimeout(sameBig, t)); addEventListener("resize", () => setTimeout(sameBig, 300));
      let seen = true; const H = document.documentElement;
      // its eyes, as eyes move (29/11/2026): they jump from one thing to the next in a few hundredths of a second and rest there, never glide;
      // while resting they drift and twitch a little; a blink shuts fast and opens slower, comes every few seconds, sometimes twice, and
      // often with a big change of gaze. They follow your finger or pointer when it moves, look at you, glance away, and read the name
      // under them in short hops from G to o with the odd look back
      { const eg = d.querySelector(".ag-e"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (eg && !calm) { const P = [...eg.querySelectorAll("path")], bodyG = d.querySelector(".ag-b"), gl = eg.getElementsByClassName("re-glint"), R = (a, b) => a + Math.random() * (b - a);
          let gx = 0, gy = 0, fx = 0, fy = 0, tx = 0, ty = 0, s0 = 0, sd = 0, nextFix = 0, plan = [], lid = 0, b0 = -1, bN = 1, nextBlink = performance.now() + R(1500, 3500), ptr = null, ptrAt = 0, raf = 0, lastRead = performance.now() - 15000;
          const look = (x, y, now) => { x = Math.max(-2.7, Math.min(2.7, x)); y = Math.max(-1.7, Math.min(2.5, y)); const dist = Math.hypot(x - gx, y - gy); if (dist < .05) return;
            fx = gx; fy = gy; tx = x; ty = y; s0 = now; sd = 150 + dist * 55;   // his eyes are on his face: to look somewhere he turns, as a head does, in a fifth to a half of a second
            if (dist > 2.4 && b0 < 0 && Math.random() < .4) { b0 = now + 40; bN = 1; } };
          /* (07/12/2026) "keep the blinking rhythm totally random": the wait to the next blink is drawn afresh each time from an exponential
             spread (as unplanned events come), anything from a quarter of a second to about twelve, and a double blink now and then, at random too */
          const blink = (now) => { b0 = now; bN = Math.random() < R(.05, .3) ? 2 : 1; nextBlink = now + Math.min(12000, 250 + -Math.log(1 - Math.random()) * R(2200, 4600)); };
          /* (07/12/2026) "eyes that follow the search": a tap in the bar and he looks down at it; as you type he follows the caret along
             the words, and a little after you stop he goes back to his own looking about */
          const qi = document.getElementById("askIn"); let qAt = 0; const cv = document.createElement("canvas").getContext("2d");
          const caret = () => { if (!qi) return null; const r = qi.getBoundingClientRect(); if (!r.width) return null; const cs = getComputedStyle(qi); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
            const w = cv.measureText((qi.value || "").slice(0, qi.selectionStart ?? (qi.value || "").length)).width, x = r.left + (parseFloat(cs.paddingLeft) || 0) + Math.min(w - qi.scrollLeft, r.width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0));
            return [qi.value ? x : r.left + r.width * .35, r.top + r.height / 2]; };
          const onQ = () => { if (document.activeElement !== qi) return; qAt = performance.now(); const c = caret(); if (c) { ptr = c; ptrAt = qAt; } if (qAt + 80 < nextFix) nextFix = qAt + R(40, 120); };
          if (qi) ["focus", "input", "keyup", "click", "select"].forEach((ev) => qi.addEventListener(ev, onQ)); document.addEventListener("selectionchange", onQ);
          const choose = (now) => { if (qi && document.activeElement === qi && now - qAt < 4000) { const c = caret(); if (c) { ptr = c; ptrAt = now; } }
            if (plan.length) { const [x, y, hold] = plan.shift(); look(x, y, now); nextFix = now + hold; return; }
            if (ptr && now - ptrAt < 1600) { const r = (!seen && d.__copySeen && d.__copyEl ? d.__copyEl : d).getBoundingClientRect(), vx = ptr[0] - (r.left + r.width / 2), vy = ptr[1] - (r.top + r.height * .5), k = 2.9 / (Math.hypot(vx, vy) + 110); look(vx * k, vy * k, now); nextFix = now + R(450, 800); return; }
            const p = Math.random();
            if (p < .42) { look(R(-.25, .25), R(-.15, .2), now); nextFix = now + R(900, 2800); }   // at you
            else if (p < .64) { const sgn = Math.random() < .5 ? -1 : 1; look(sgn * R(1.6, 2.6), R(-.5, .5), now); nextFix = now + R(500, 1400); if (Math.random() < .5) plan.push([R(-.2, .2), R(-.1, .2), R(700, 1800)]); }   // a glance aside, and often back
            else if (p < .84) { const ux = R(-1.6, 1.6); look(ux, R(-1.7, -1.1), now); nextFix = now + R(700, 1600);   // up: a thought, and now and then his eyes wander along up there before coming back
              if (Math.random() < .4) plan.push([ux + (ux > 0 ? -1 : 1) * R(.9, 1.6), R(-1.7, -1.2), R(600, 1200)]); if (Math.random() < .6) plan.push([R(-.2, .2), R(-.1, .2), R(800, 1800)]); }
            else if (p < .9 || now - lastRead < 25000) { look(R(-1.2, 1.2), R(1, 1.8), now); nextFix = now + R(400, 900); }   // down
            else { lastRead = now; let x = -2.5; plan = []; while (x < 2.5) { plan.push([x, 2.3 + R(-.05, .05), R(420, 620)]); if (Math.random() < .12 && x > -1.5) plan.push([x - R(.6, 1), 2.3, R(380, 520)]); x += R(1.1, 1.6); }   // reading the name: hops, pauses, a look back now and then
              plan.push([2.5, 2.3, R(260, 420)], [R(-.2, .2), R(-.1, .1), R(900, 2000)]); choose(now); } };
          const frame = (now) => { raf = 0; if (!(seen || d.__copySeen) || document.hidden) return;
            if (now >= nextFix && now - s0 > sd + 60) choose(now);
            const u = sd ? Math.min(1, (now - s0) / sd) : 1, e = u * u * u * (u * (u * 6 - 15) + 10);   // eased out and in: no snap, no overshoot
            gx = fx + (tx - fx) * e + (u >= 1 ? Math.sin(now / 1700) * .03 : 0); gy = fy + (ty - fy) * e + (u >= 1 ? Math.cos(now / 2300) * .02 : 0);
            if (b0 < 0 && now > nextBlink) blink(now);
            if (b0 >= 0 && now >= b0) { const t = now - b0, C = 70, Hd = 30, O = 150;   // shut in 70 ms, held 30, open in 150
              lid = t < C ? Math.pow(t / C, 1.6) : t < C + Hd ? 1 : t < C + Hd + O ? 1 - Math.pow((t - C - Hd) / O, .6) : 0;
              if (t >= C + Hd + O) { lid = 0; if (--bN > 0) b0 = now + R(60, 130); else b0 = -1; } } else if (b0 > now) lid = 0;
            // the eyes sit on a ball (29/11/2026): as he turns, each slides round it. The one going towards the edge narrows and bends more,
            // the one coming to the middle widens and straightens; looking up or down they shorten the same way. His body leans a little with the turn
            const RB = 15, X0 = 7.2, Y0 = -0.97, f0 = Math.asin(X0 / RB), l0 = Math.asin(Y0 / RB), th = gx / 2.7 * .4, ps = gy / 2.5 * .27, lat = l0 + ps;
            P.forEach((el, i) => { const sdn = i ? 1 : -1, a = sdn * f0 + th, x = RB * Math.sin(a), y = RB * Math.sin(lat) + lid * .5, rx = 2.32 * Math.max(.35, Math.cos(a) / Math.cos(f0)), ry = Math.max(.24, 3.29 * Math.cos(lat) / Math.cos(l0) * (1 - lid * .95));
              el.setAttribute("d", window.__eyeD(x, y, rx, ry, Math.sin(a) / Math.sin(f0)));
              const g = gl[i]; if (g) { g.setAttribute("cx", (x - rx * .28).toFixed(2)); g.setAttribute("cy", (y - ry * 1.4 * .5).toFixed(2)); g.setAttribute("rx", (.56 * rx / 2.32).toFixed(2)); g.style.opacity = lid > .4 ? 0 : .75; } });
            if (bodyG) bodyG.style.transform = `rotate(${(th * 9).toFixed(2)}deg) translateX(${(th * .9).toFixed(2)}px)`;
            raf = requestAnimationFrame(frame); };
          const kick = () => { if (!raf && (seen || d.__copySeen) && !document.hidden) raf = requestAnimationFrame(frame); }; d.__eyes = kick; kick();
          document.addEventListener("visibilitychange", kick);
          const at = (e) => { const t = e.touches && e.touches[0] ? e.touches[0] : e; if (t && t.clientX != null) { ptr = [t.clientX, t.clientY]; ptrAt = performance.now(); if (performance.now() + 200 < nextFix) nextFix = performance.now() + R(60, 220); } };   // it notices, a beat later
          addEventListener("pointermove", at, { passive: true }); addEventListener("touchstart", at, { passive: true }); addEventListener("touchmove", at, { passive: true }); } }
      const upd = () => { let s = seen; if (window.__landY != null) { const r = d.getBoundingClientRect(); s = r.height > 0 && r.bottom - Math.max(0, window.__landY - scrollY) > 56; }   /* (02/12/2026) on a refresh: as it will be once the page is back where you were */
        tb.classList.toggle("ag-hero", s && H.matches(".film-off, .hero-done") && !H.classList.contains("gd-full")); };
      if ("IntersectionObserver" in window) new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; upd(); if (d.__agChk) d.__agChk();   /* (02/12/2026) "If I refresh when scrolled down the small Goccio at the top doesn't appear": the newest entry, not the oldest (a refresh restores the scroll in jumps, and a stale "in view" kept him hidden) */
        if (seen && d.__eyes) d.__eyes(); }, { rootMargin: "-56px 0px 0px 0px" }).observe(d);
      /* (04/12/2026) "make little Goccio appear as soon as big Goccio has scrolled behind the search bar": his drawn body, not the box
         round him (14px of empty room under him), against the top bar's real bottom, read on every scroll */
      { let qd = 0; const body = () => d.querySelector(".ag-b > path") || d.querySelector("svg"), bar = () => document.querySelector("header.top") || document.querySelector(".top");
        const chk = () => { qd = 0; if (window.__landY != null) return; const b = body(), t = bar(); if (!b || !t) return; const r = b.getBoundingClientRect(); if (!r.height) return;
          // (06/12/2026) on the search-first home page the bar sits in the middle, under him: he is in view whenever he is on screen
          const s = document.documentElement.classList.contains("mini-home") ? r.bottom > 0 && r.top < innerHeight : r.bottom > t.getBoundingClientRect().bottom + 1; if (s !== seen) { seen = s; upd(); if (s && d.__eyes) d.__eyes(); } };
        d.__agChk = chk; addEventListener("scroll", () => { if (!qd) qd = requestAnimationFrame(chk); }, { passive: true }); addEventListener("resize", () => { if (!qd) qd = requestAnimationFrame(chk); }, { passive: true }); }
      new MutationObserver(upd).observe(H, { attributes: true, attributeFilter: ["class"] }); upd(); } }
  { const ai = $("askIn"), top = document.querySelector(".top"); let offT = 0, raf = 0;
    // the necks: the box's round end to the little Goccio's pill, and that pill to the +, drawn with the same metaball bridge as the + uses
    const NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg"); sv.setAttribute("class", "drop-br ask-br"); sv.setAttribute("aria-hidden", "true");
    const P = [document.createElementNS(NS, "path"), document.createElementNS(NS, "path")]; P.forEach((x) => sv.appendChild(x)); if (top) top.prepend(sv);
    const necks = (merging) => { cancelAnimationFrame(raf); if (!window.__bridge || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const t0 = performance.now(), G = 3.5, gone = [false, false];   /* the + pills snap at 3.5 px too */
      const step = (now) => { const t = now - t0, o = sv.getBoundingClientRect(), box = top.querySelector(".ask-box"), g = $("askGoccio"), pl = $("toolsBtn"); if (!box || !pl) return;
        const pills = [box, g && g.offsetWidth && !g.classList.contains("ag-gone") ? g : null, pl].filter(Boolean);
        [0, 1].forEach((i) => { let d = ""; const A0 = pills[i], B0 = pills[i + 1];
          if (A0 && B0 && !gone[i]) { const A = A0.getBoundingClientRect(), B = B0.getBoundingClientRect(), r = Math.min(A.height, B.height) / 2, gap = B.left - A.right;
            // a gap closing fattens the neck; between two pills that don't move it swells in over time (merging) or thins and snaps (parting)
            const v = gap <= 0 ? 0.5 : gap >= G ? 0 : Math.max(0.06, 0.5 * Math.pow(1 - gap / G, 2 / 3));
            if (!merging && gap >= G && t > 160) gone[i] = true;   // parted: the neck has snapped and stays gone
            if (v > 0 && !gone[i]) d = window.__bridge([A.right - r - o.left, A.top + A.height / 2 - o.top], r, [B.left + B.width / 2 - o.left, B.top + B.height / 2 - o.top], B.height / 2, v); }
          P[i].setAttribute("d", d); });
        if (t < 1300) raf = requestAnimationFrame(step); else P.forEach((x) => x.setAttribute("d", "")); };
      raf = requestAnimationFrame(step); };
    if (ai && top) { ai.addEventListener("focus", () => { clearTimeout(offT); top.classList.remove("ask-off"); top.classList.add("ask-on"); necks(true); });
      ai.addEventListener("blur", () => { if (!top.classList.contains("ask-on")) return; top.classList.remove("ask-on"); top.classList.add("ask-off"); necks(false); clearTimeout(offT); offT = setTimeout(() => top.classList.remove("ask-off"), 1150); }); } }
  // Goccio interrupts at most once a visit (the first-visit fly-in, the big one's hello, its show on landing, the brew offer): the coffee comes first
  window.gdOnce = (k) => { const key = "v60.gdOnce" + (k ? "." + k : ""); try { if (sessionStorage.getItem(key)) return false; sessionStorage.setItem(key, "1"); } catch (e) {} return true; };   // one of each kind a visit: the hello, the brew offer
  window.__v60 = { shelfMatch: (f) => { try { return shelfMatch(f); } catch (e) { return { err: String(e) }; } }, listFind: (f) => { try { return listFind(f); } catch (e) { return { err: String(e) }; } }, shelfMatch0: (f) => { try { return shelfMatch0(f); } catch (e) { return { err: String(e) }; } }, showReview, analyseBeans, decafGuard, parseCoffee, engine, suggest, cupNotes, cardImage, risks, recipeText, BASE, get recipe() { return recipe; }, get shelf() { return shelf; } };

/* (06/12/2026) "Brew something good 8 px to the bottom pill. ALWAYS": the margins above the footer collapse differently in every state
   (list, your bags, a brew open, a search), so the gap is measured and the footer set 8 px under the line, whenever anything moves */
(function () {
  const foot = document.querySelector("footer"); if (!foot) return;
  let base = null, busy = false;
  const fit = () => { busy = false;
    const s = document.querySelector("#coffee > .wb-sign"), f = foot.querySelector(".fcol, details, summary");
    if (base === null) base = parseFloat(getComputedStyle(foot).marginTop) || 0;
    if (!s || !f || !s.offsetHeight || !f.offsetHeight) { foot.style.removeProperty("margin-top"); return; }
    const cur = parseFloat(getComputedStyle(foot).marginTop) || 0, gap = f.getBoundingClientRect().top - s.getBoundingClientRect().bottom;
    if (Math.abs(gap - 8) > 0.5) foot.style.setProperty("margin-top", (cur - (gap - 8)) + "px", "important"); };
  const later = () => { if (!busy) { busy = true; requestAnimationFrame(fit); } };
  try { new ResizeObserver(later).observe(document.body); } catch (e) {}
  try { new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); } catch (e) {}
  addEventListener("resize", later); addEventListener("load", later); try { document.fonts.ready.then(later); } catch (e) {}
  later();
})();
// (06/12/2026) "make the big mascot clickable and take it to the chat": a tap on the big Goccio over the name opens the chat, as Ask Goccio does
document.addEventListener("click", (e) => { const d = e.target.closest && e.target.closest("#heroDrop"); if (!d) return; e.preventDefault(); e.stopPropagation(); const go = document.getElementById("wmFind"); if (go) setTimeout(() => go.click(), 0); }, true);   // capture, and after this click is done: the chat's own tap-outside close must not see it
// (06/12/2026) "Use it as a Google of coffees": the home page is Goccio, Ask Goccio and Scan a bag, and under them one search bar. The coffees
// are all still scanned and added daily; the list shows only once someone searches. html.mini-home is the home page with nothing searched
(() => {
  const H = document.documentElement, inp = document.getElementById("askIn"), hd = document.querySelector("header.top"), ctas = document.querySelector(".wm-ctas");
  if (!inp || !hd || !ctas) return;
  const full = (() => { try { return /[?&](list|engine)\b/.test(location.search) || localStorage.getItem("v60.fullList") === "1"; } catch (e) { return false; } })();   // ?list, or the tests: the whole list as before
  const sq = () => (document.getElementById("shelfQ") || {}).value || "";
  const home = () => !full && !sq().trim() && !H.classList.contains("lv-page") && !H.classList.contains("ro-page") &&   /* (07/12/2026) a roaster's page is its coffees, laid out as results */   // (06/12/2026) a page such as Privacy is a page: it scrolls
    !/^\/(coffee|new|health)\//.test(location.pathname);
  // (06/12/2026) "Keep the search bar right in the middle of the page, always": the bar is fixed at the middle of the screen, the hero (Goccio,
  // his name and line) slides so it ends 16 px over the bar, and Ask Goccio lives in the footer, pinned at the bottom
  let hsY = 0, mhDy = 0, dropK = null;
  /* (07/12/2026) "This must never happen" (Goccio over the search bar): however he was placed, every 300 ms the home page checks where he is
     actually drawn, at rest, against the line under him, and moves him by the difference: his body ends 9.5 px over the line. Never while the
     bar travels or you type; never by more than the page allows */
  setInterval(() => { try { const H2 = document.documentElement; if (!H2.classList.contains("mini-home") || H2.classList.contains("mh-mov") || H2.classList.contains("mh-typing") || document.hidden) return;
    const bx = document.getElementById("heroDrop"), tg = document.querySelector(".wm-tagline"); if (!bx || !tg || !tg.offsetHeight || dropK == null) return;
    const cs = getComputedStyle(bx); if (cs.transitionDuration.split(",").some((d) => parseFloat(d) > 0) && bx.getAnimations && bx.getAnimations().some((a) => a.playState === "running")) return;
    const br = bx.getBoundingClientRect(); if (!br.height) return; const nat = br.bottom - dropK * br.height, d = Math.round(tg.getBoundingClientRect().top - 9.5 - nat);
    if (Math.abs(d) > 2) { mhDy = Math.max(-320, Math.min(200, mhDy + d)); H2.style.setProperty("--mh-dy", mhDy + "px"); } } catch (e) {} }, 300);
  let svP = null; const svhH = () => { if (!svP) { svP = document.createElement("div"); svP.style.cssText = "position:absolute;left:-9px;top:0;width:1px;height:100svh;visibility:hidden;pointer-events:none"; document.body.appendChild(svP); } return svP.offsetHeight || innerHeight; };
  const place = () => { if (H.classList.contains("mh-typing") || (window.__mhMove && performance.now() - window.__mhMove < 700)) return;   /* (07/12/2026) nothing is measured while the bar is away or on its way: Goccio travels with it */
    const hs = document.querySelector(".hero-sec"), w = Math.min(600, innerWidth - 16), top = Math.round(svhH() / 2 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pill-h")) || 50) / 2);
    H.style.setProperty("--mh-top", top + "px"); H.style.setProperty("--mh-left", Math.round((innerWidth - w) / 2) + "px"); H.style.setProperty("--mh-w", w + "px");
    if (hs) { const tl = [...hs.querySelectorAll(".wm-screen p, .wm-screen h1, .wm-screen svg")].filter((e) => e.offsetParent && !e.closest(".wm-ctas")).reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
      // (06/12/2026) "it shouldn't be moving up and down": only ever moved by what is off by more than a pixel, never reset and re-measured
      // (06/12/2026) "the website gets stuck" (iPhone): measured with no shift on, in the same frame (nothing is painted in between), then
      // shifted once, so no guess is ever built on a guess and nothing can run away
      hs.style.transform = "none"; hsY = 0; }   // (06/12/2026) the name is gone from the home page: the hero no longer moves, Goccio alone is placed
    // (06/12/2026) "Goccio higher, on top of the name": his drawn body ends 4 px over the top of the letters (the name's box less its
    // empty room over the capitals, about a sixth of the font size)
    { const wmE = document.getElementById("wm"), bd = document.querySelector("#heroDrop .ag-b > path");
      if (wmE && bd) { const fs = parseFloat(getComputedStyle(wmE).fontSize) || 0, lt = wmE.getBoundingClientRect().top + fs * .17, off = lt - 4 - bd.getBoundingClientRect().bottom;
        // measured on his box, which does not bob (his drawing does): the room under his drawing inside the box is read once, as a share of it
        // (06/12/2026) he no longer floats on the home page, so his drawing is measured as it is: it ends 8 px over the bar
        const g = bd, bx = document.getElementById("heroDrop"), sv = bx.querySelector("svg"); H.style.setProperty("--mh-dy", "0px");
        // the room under his drawing inside his box (his body outline, not the group: the light around him reaches past it), read once with the float stopped (the float lifts the drawing, never the box)
        if (dropK == null) { const a0 = sv.style.animation; sv.style.animation = "none"; const br0 = bx.getBoundingClientRect(); if (br0.height) dropK = (br0.bottom - g.getBoundingClientRect().bottom) / br0.height; sv.style.animation = a0; }
        const br = bx.getBoundingClientRect(), nat = br.bottom - (dropK || 0) * br.height, th0 = (document.querySelector(".wm-tagline") || {}).offsetHeight || 0, th = th0 || window.__mhTagH || 0, want = Math.round(top - 9.5 - nat - th - 9.5); if (th0) window.__mhTagH = th0;   /* (07/12/2026) "back arrow: Goccio mispositioned": coming back, the line under him was still hidden (0 px tall) when he was placed, so he sat a line lower, over it. Its last real height is used */   /* 8 px to the letters, the line moved 2 px up over the bar */   /* (07/12/2026) the line now sits between him and the bar, 8 px each side */   // 8 px at the low point of his float (the squash adds a pixel or two)
        mhDy = Math.max(-320, Math.min(200, want)); H.style.setProperty("--mh-dy", mhDy + "px"); } }
    if (!H.classList.contains("mh-ready") && document.fonts && document.fonts.status === "loaded") requestAnimationFrame(() => H.classList.add("mh-ready")); };
  // (07/12/2026) "search results 8 px from the top bar" and "the line 8 px from the bar's bottom line": both measured from the bar as drawn,
  // not worked out from numbers that differ from screen to screen
  const gaps = () => { const bar = inp.getBoundingClientRect(); if (!bar.height) return;
    if (H.classList.contains("has-q") && scrollY < 2) { const sh = document.getElementById("shelves"), f = sh && [...sh.children].find((e) => !e.hidden && e.getBoundingClientRect().height > 0);
      if (f) { const d = bar.bottom + 8 - f.getBoundingClientRect().top; if (Math.abs(d) > .5) { const v = Math.max(0, (parseFloat(getComputedStyle(sh).paddingTop) || 0) + d) + "px"; H.style.setProperty("--q-pad", v); try { const o = JSON.parse(localStorage.getItem("v60.qPad") || "{}"); o[innerWidth >= 700 ? "w" : "n"] = v; localStorage.setItem("v60.qPad", JSON.stringify(o)); } catch (e) {} } } }
    if (H.classList.contains("mini-home") && !H.classList.contains("mh-typing") && performance.now() - (window.__mhMove || 0) > 600) { const hs = document.querySelector(".hero-sec"), t = Math.round((bar.bottom - (hs ? hs.getBoundingClientRect().top : 0) + 16) * 2) / 2 + "px"; if (H.style.getPropertyValue("--mh-tag") !== t) H.style.setProperty("--mh-tag", t); } };
  // (07/12/2026) "the last coffee, no need to scroll this far": a page that scrolls ends with just the room the pinned links take, plus 8 px
  const linksRoom = () => { if (H.classList.contains("mini-home")) return; const l = document.querySelector("footer p.foot-links"); if (!l || !l.offsetHeight) return;
    const rm = Math.round(innerHeight - l.getBoundingClientRect().top - 16 + 8) + "px"; if (H.style.getPropertyValue("--links-room") !== rm) H.style.setProperty("--links-room", rm); };
  const check = () => { try { gaps(); linksRoom(); } catch (e) {} H.classList.toggle("has-q", !full && (!!sq().trim() || H.classList.contains("ro-page")) && !/^\/(coffee|new|health)\//.test(location.pathname)); const m = home(); if (m !== H.classList.contains("mini-home")) { H.classList.toggle("mini-home", m); { const hd = document.getElementById("heroDrop"); if (hd && hd.__agChk) requestAnimationFrame(hd.__agChk); } if (!m) { H.classList.add("mini-was"); const hs = document.querySelector(".hero-sec"); if (hs) hs.style.transform = ""; hsY = 0; }
      /* (08/12/2026) "I just went back home with the back arrow and I saw this" (Goccio over the search bar): the window had changed size while the
         results were up, so he was sized and placed while hidden (nothing to measure). Back home, he is sized and placed afresh, now that he
         can be measured, and once more when the page has settled */
      else { const again = () => { try { if (!H.classList.contains("mini-home")) return; window.__wmFit && window.__wmFit(); window.__wmW && window.__wmW(); window.__heroPlace && window.__heroPlace(); } catch (e) {} place(); }; again(); requestAnimationFrame(again); setTimeout(again, 350); setTimeout(again, 900); } } if (m) place(); };
  { const fl = document.querySelector("footer .foot-links"); if (fl && !document.getElementById("footAsk")) {   /* (12/12/2026) "Remove Ask Goccio from the footer": the G at the top asks */ const b = document.createElement("button"); b.type = "button"; b.id = "footAsk"; b.className = "foot-ask"; b.style.setProperty("color", "var(--hl-t)", "important");   /* (06/12/2026) "Ask Goccio in the accent colour" */ b.textContent = "Ask Goccio";
      b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); const g = document.getElementById("wmFind"); if (g) setTimeout(() => g.click(), 0); }); b.hidden = true; b.style.setProperty("display", "none", "important"); fl.append(b);   /* (12/12/2026) "Remove Ask Goccio from the footer": kept out of sight (other code looks for #footAsk); the G at the top asks */
      // (06/12/2026) "New this week": the coffees the daily scan added in the last seven days, as the results page; first in the footer
      if (!document.getElementById("footWeek")) { const it = (document.documentElement.lang || "").startsWith("it"), a = document.createElement("a"); a.href = "#"; a.id = "footWeek"; a.textContent = it ? "Nuovi questa settimana" : "New this week";
        a.addEventListener("click", (e) => { e.preventDefault(); window.__noRecent = true; inp.value = it ? "Questa settimana" : "New this week"; inp.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("askForm").requestSubmit(); inp.blur(); }); fl.prepend(a); }
      /* (09/12/2026) "Journal still needs to be visible somewhere": off the home page's bar, it is a link in the footer, after New this week,
         once there is a brew in it */
      if (!document.getElementById("footJr")) { const it = (document.documentElement.lang || "").startsWith("it"), j = document.createElement("a"); j.href = "#journal"; j.id = "footJr"; j.textContent = it ? "Diario" : "Journal";
        const wk = document.getElementById("footWeek"); if (wk) wk.after(j); else fl.prepend(j);
        const show = () => { let n = 0; try { n = typeof journal !== "undefined" && Array.isArray(journal) ? journal.length : 0; } catch (e) {} if (j.hidden !== !n) j.hidden = !n; }; show(); setInterval(show, 1000); } } }
  let rzT = 0, rzR = 0; const follow = () => { check(); if (performance.now() < rzT) rzR = requestAnimationFrame(follow); else rzR = 0; };
  // (07/12/2026) the first coffee lands 8 px under the bar from the first frame, not a beat later: the gap is set as the results are drawn
  { const now = () => { check(); requestAnimationFrame(() => { check(); requestAnimationFrame(check); }); }; document.getElementById("askForm").addEventListener("submit", () => setTimeout(now, 0));
    const sh0 = document.getElementById("shelf"); if (sh0) new MutationObserver(now).observe(sh0, { childList: true }); }
  inp.addEventListener("input", check); addEventListener("resize", () => { rzT = performance.now() + 700; if (!rzR) rzR = requestAnimationFrame(follow); }); addEventListener("load", check); setInterval(check, 400); check();   // (06/12/2026) "smooth resizing": placed on every frame while the window changes, and a little after
  try { document.fonts.ready.then(() => { check(); setTimeout(() => H.classList.add("mh-ready"), 60); }); } catch (e) {} setTimeout(() => H.classList.add("mh-ready"), 2500);   // shown once in place, at the latest after 2.5 s
})();

// (06/12/2026) "When I search, give me hints before changing page": as on Google, typing shows hints under the box (roasters whose name starts
// as typed, then coffees), and the page changes only on Enter or a tap on a hint. Built from the coffee list the page already holds
(() => {
  const inp = document.getElementById("askIn"), bx = inp && inp.closest(".ask-box"); if (!bx) return;
  const el = document.createElement("div"); el.className = "ask-hints"; el.hidden = true; el.setAttribute("role", "listbox"); bx.appendChild(el);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const fold = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  /* (07/12/2026) folded words kept, so a keystroke never folds 33,000 roasters, names and notes again */
  const foldC = new Map(); const fz = (t) => { const k = String(t || ""); let v = foldC.get(k); if (v === undefined) { v = fold(k); if (foldC.size < 200000) foldC.set(k, v); } return v; };
  const bold = (t, q) => { const f = fold(t), i = f.search(new RegExp("(^|[^a-z0-9])" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))); if (i < 0) return esc(t); const j = i + (f[i] === q[0] ? 0 : 1);
    return esc(t.slice(0, j)) + "<b>" + esc(t.slice(j, j + q.length)) + "</b>" + esc(t.slice(j + q.length)); };
  let cur = -1;
  const nmC = new WeakMap(); let nmSrc = null, nmI = 0;
  /* (08/12/2026) "the menu feels not smooth at all": this ran without end. Working out 33,000 shown names takes a slow computer the best
     part of a minute, in slices of up to 50 ms, and it started over each time the list was read again, so the page was busy two thirds of
     the time, whatever you were doing. The names are only for the search bar's hints, so they are worked out only while the bar is in use,
     in slices of 6 ms at most, picked up where they were left */
  let nmOn = false;
  const nmFill = (all) => { if (nmSrc !== all) { nmSrc = all; nmI = 0; } if (nmOn || nmI >= all.length) return; nmOn = true;
    const step = (dl) => { if (nmSrc !== all || document.activeElement !== inp) { nmOn = false; return; } const end = performance.now() + 6;
      while (nmI < all.length && performance.now() < end && (!dl || dl.timeRemaining() > 1)) { const r = all[nmI++];
        if (!nmC.has(r)) { let n = null; try { n = typeof shownName === "function" ? shownName(r) : null; } catch (e) {} nmC.set(r, n || r.name); } }
      if (nmI < all.length) (window.requestIdleCallback ? requestIdleCallback(step, { timeout: 300 }) : setTimeout(step, 16)); else nmOn = false; };
    (window.requestIdleCallback ? requestIdleCallback(step, { timeout: 300 }) : setTimeout(step, 16)); };
  /* (09/12/2026) "if I click the search bar in New today the text disappears and it works like it's virgin": New today, This week and For you
     are a view, not a search. Tapped, the words stay, selected, so typing replaces them; the hints are the box's own, never "Nothing for New today" */
  const KIND = /^(?:new (?:today|yesterday)|(?:new )?this week|for you|nuovi (?:oggi|ieri)|questa settimana|per te)$/i;
  inp.addEventListener("focus", () => { if (KIND.test(inp.value.trim())) setTimeout(() => { try { if (document.activeElement === inp) inp.select(); } catch (e) {} }, 0); });
  const draw = () => { const q = KIND.test(inp.value.trim()) ? "" : fold(inp.value.trim()); cur = -1;
    /* (09/12/2026) type first: what a bag says ("Natural Ethiopia, light roast") goes to Goccio on Enter, so no coffee hints pull it to the list */
    if (window.__bagLike && window.__bagLike(inp.value.trim())) { el.hidden = true; return; }
    const all = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [];
    if (!document.documentElement.classList.contains("mini-home") && !document.documentElement.classList.contains("has-q")) { el.hidden = true; return; }   /* (07/12/2026) the hints on the results page too, typing again after x */
    // (06/12/2026) "remember what I searched": with the box empty, the last searches, each with an x to forget it
    if (!q) { const rc = (() => { try { return JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); } catch (e) { return []; } })().filter((t) => t && t.trim() && !/^(?:new )?this week$|^questa settimana$/i.test(t.trim())).slice(0, 6);
      /* (07/12/2026) "add For you and Rare": with the box empty, today's rare pick and (once it knows your taste) your top pick sit over your
         searches, each a coffee with its roaster under it, in the same rows and pictograms as the typed hints */
      const it0 = LANG === "it", IC0 = (d) => `<svg class="ah-ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
      const nmE = (r) => { try { return (typeof shownName === "function" && shownName(r)) || r.name; } catch (e) { return r.name; } };
      let fy = null, rare = null;
      try { if (typeof fyReady === "function" && fyReady() && typeof forYou === "function") { const m = forYou(); if (m && m.size) fy = [...m.keys()][0]; } } catch (e) {}
      try { if (typeof goccioDrop === "function") { const d = goccioDrop(); rare = d && d.r; } } catch (e) {}
      if (rare && fy && rare === fy) fy = null;
      /* (07/12/2026) "number 2": with nothing learned yet (a first visit), three of today's new coffees come under Rare today, so the first tap shows real coffees */
      let fresh = [];
      if (!fy) { try { const sh = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [], c = new Date(), dd = (k) => { const x = new Date(c); x.setDate(x.getDate() - k); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
          for (let k = 0; k < 7 && !fresh.length; k++) { const day = dd(k), seenR = new Set(); for (const r of sh) { if (fresh.length >= 3) break; if (r.found !== day || r === rare || seenR.has(r.roaster) || !r.notes || !r.notes.length) continue; seenR.add(r.roaster); fresh.push(r); } }
        } catch (e) {} }
      const row = (r, ic, qq) => `<button type="button" class="ah ah-g ah-co" data-q="${esc(qq)}"${qq === r.roaster + " " + nmE(r) && r.url ? ` data-one="${esc(r.url)}"` : ""}>${ic}<span class="ah-2"><span class="ah-t">${esc(nmE(r))}</span><span class="ah-r">${esc(r.roaster)}</span></span></button>`;
      /* (07/12/2026) "Brew again": the coffee you brewed last (in the last two weeks, still on the list) is the first row; one tap opens its recipe */
      let again = null; try { const e = (JSON.parse(localStorage.getItem("v60.log") || "[]") || []).find((x) => x && x.bag && x.bag.name); const sh = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [];
        if (e && Date.now() - Date.parse(e.at || 0) < 14 * 864e5) again = sh.find((r) => (e.bag.url && r.url === e.bag.url) || (r.roaster === e.bag.roaster && r.name === e.bag.name)) || null; } catch (e) {}
      const againH = again ? `<div class="ah-h">${it0 ? "Prepara di nuovo" : "Brew again"}</div>` + `<button type="button" class="ah ah-g ah-co" data-q="${esc(again.roaster + " " + nmE(again))}" data-brew="${esc(again.url || "")}">${IC0('<path d="M13 8a5 5 0 1 1-1.5-3.5"/><path d="M13 2.5v3h-3"/>')}<span class="ah-2"><span class="ah-t">${esc(nmE(again))}</span><span class="ah-r">${esc(again.roaster)}</span></span></button>` : "";
      /* (07/12/2026) "no dead ends": before it knows your taste, For you says how it learns instead of being missing */
      const fyTeach = !fy ? `<div class="ah-h">${it0 ? "Per te" : "For you"}</div><div class="ah-teach">${(() => { const n = Math.min(2, ((window.__fyInfo && window.__fyInfo()) || {}).n || 0);   /* (09/12/2026) what teaches it now: buying, brewing, coming back */
        return it0 ? `Compra, prepara o riapri 3 caffè e Goccio impara i tuoi gusti${n ? ` (${n} su 3 finora)` : ""}.` : `Buy, brew or come back to 3 coffees and Goccio learns your taste${n ? ` (${n} of 3 so far)` : ""}.`; })()}</div>` : "";
      const top = againH + fyTeach + (fy ? `<div class="ah-h">${it0 ? "Per te" : "For you"}</div>` + row(fy, IC0('<path d="M8 2.2l1.7 3.6 3.9.5-2.9 2.7.8 3.9L8 11l-3.5 1.9.8-3.9-2.9-2.7 3.9-.5z"/>'), fy.roaster + " " + nmE(fy)) : "")
        + (rare ? `<div class="ah-h">${it0 ? "Raro di oggi" : "Rare today"}</div>` + row(rare, IC0('<path d="M4.5 2.5h7L14 6l-6 7.5L2 6z"/><path d="M2 6h12M6.5 2.5 5.5 6 8 13.5 10.5 6l-1-3.5"/>'), it0 ? "Raro di oggi" : "Rare today") : "")
        + (fresh.length ? `<div class="ah-h">${it0 ? "Nuovi oggi" : "New today"}</div>` + fresh.map((r) => row(r, IC0('<path d="M8 2v4M8 10v4M2 8h4M10 8h4"/>'), r.roaster + " " + nmE(r))).join("") : "");
      /* (08/12/2026) "when I am in the roaster page make hints relative to that roaster": on a roaster's page the box shows that roaster's
         coffees, then searches made of its own words (its most used notes, its origins, its processes), each of which finds something there */
      if (typeof shelfRo !== "undefined" && shelfRo && typeof shelf !== "undefined" && Array.isArray(shelf)) {
        const mine = shelf.filter((r) => r.roaster === shelfRo);
        if (mine.length) {
          const cnt = (arr) => { const m = new Map(); arr.forEach((x) => { const k = String(x || "").trim(); if (k && k.length < 28) m.set(k, (m.get(k) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]); };
          const VAGUE = /^(fruity|fruit|sweet|floral|nutty|chocolatey|chocolaty|spicy|juicy|clean|balanced|bright|smooth|complex|rich|round|delicate|vibrant|silky|creamy|light|medium|dark)$/i;
          const tr = [...cnt(mine.flatMap((r) => (r.notes || []).slice(0, 3))).filter((n) => !VAGUE.test(n)).slice(0, 4), ...cnt(mine.map((r) => String(r.origin || "").split(/,|\//)[0])).slice(0, 2), ...cnt(mine.map((r) => r.process)).slice(0, 2)]
            .filter((t, i, A) => t && A.findIndex((x) => fold(x) === fold(t)) === i).slice(0, 8);
          const I_TRY0 = IC0('<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/>'), I_BEAN = IC0('<ellipse cx="8" cy="8" rx="4.2" ry="6" transform="rotate(35 8 8)"/><path d="M6 12.5c1.5-2 1-4.5 2-6s2-2.5 2.2-3.5"/>');
          el.innerHTML = `<div class="ah-h">${it0 ? `Caffè di ${esc(shelfRo)}` : `${esc(shelfRo)} coffees`}</div>` + mine.slice(0, 5).map((r) => `<button type="button" class="ah ah-g ah-co" data-q="${esc(nmE(r))}">${I_BEAN}<span class="ah-2"><span class="ah-t">${esc(nmE(r))}</span><span class="ah-r">${esc([String(r.origin || "").split(/,|\//)[0].trim(), r.process].filter(Boolean).join(", "))}</span></span></button>`).join("")   /* under each, where it is from and how it was processed: the roaster is already the page */
            + (tr.length ? `<div class="ah-h">${it0 ? "Prova" : "Try"}</div>` + tr.map((t) => `<button type="button" class="ah ah-g" data-q="${esc(t)}">${I_TRY0}<span class="ah-t">${esc(t)}</span></button>`).join("") : "");
          el.hidden = false; fitH(); return; } }
      const TRY = it0 ? ["Fruttato, sotto £15", "Floreale ed etiope", "Gesha", "Naturale dall'Etiopia", "Decaffeinato", "Torrefatto a Londra", "Anaerobico", "Cioccolatoso e nocciolato", "Kenya lavato", "Novità della settimana"]
        : ["Fruity, under £15", "Floral and Ethiopian", "Gesha", "Natural Ethiopia", "Decaf", "Roasted in London", "Anaerobic", "Chocolatey and nutty", "Washed Kenya", "New this week"];
      const TRY1 = new Date().getMonth() === 11 ? [it0 ? "Natale" : "Christmas", ...TRY] : TRY;   /* (07/12/2026) the seasonal try moved here from the bar, first in December */
      const seenT = new Set(rc.map((t) => fold(t))), tries = TRY1.filter((t) => !seenT.has(fold(t))).slice(0, Math.max(4, 10 - rc.length));
      const I_TRY = IC0('<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/>');
      const tryH = `<div class="ah-h">${it0 ? "Prova" : "Try"}</div>` + tries.map((t) => `<button type="button" class="ah ah-g" data-q="${esc(t)}">${I_TRY}<span class="ah-t">${esc(t)}</span></button>`).join("");
      el.innerHTML = top + (rc.length && top ? `<div class="ah-h">${it0 ? "Recenti" : "Recent"}</div>` : "") + rc.map((t) => `<button type="button" class="ah ah-rc" data-q="${esc(t)}"><svg class="ah-clock ah-ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 4.8V8l2.2 1.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="ah-t">${esc(t)}</span><span class="ah-x" role="button" data-forget="${esc(t)}" aria-label="Forget this search"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span></button>`).join("") + tryH;
      el.hidden = false; fitH(); return; }
    if (q.length < 2 || !all.length) { el.hidden = true; return; }
    const at = new RegExp("(^|[^a-z0-9])" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    /* (07/12/2026) the list folded once (roasters counted, each coffee's notes in one line), so a keystroke only runs the pattern over it */
    if (draw.ixSrc !== all) { draw.ixSrc = all; const rc0 = new Map(); draw.nt = new Array(all.length); draw.nf = new Array(all.length); draw.nn = new Array(all.length);
      all.forEach((r, i) => { const k = r.roaster || ""; const e = rc0.get(k); if (e) e[1]++; else rc0.set(k, [fold(k), 1]); draw.nt[i] = (Array.isArray(r.notes) ? r.notes : []).map((t) => fold(t || "")).join(" | "); }); draw.ro = [...rc0]; }
    const ros = new Map(); for (const [name, [f, c]] of draw.ro) if (at.test(f)) ros.set(name, c);
    /* (08/12/2026) "add these research features to the homepage search bar and delete the A/Z page": a town or a country typed shows the
       roasters there, A to Z as the old list had them, and a last row for every coffee roasted there */
    if (draw.plSrc !== all) { draw.plSrc = all; const pm = new Map();
      let dnL = null, dnE = null; try { dnL = new Intl.DisplayNames([LANG === "it" ? "it" : "en"], { type: "region" }); dnE = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
      const cn = new Map(), ccName = (cc) => { if (!cn.has(cc)) { let a = [], d = ""; try { d = dnL ? dnL.of(cc) : ""; a = [d, dnE ? dnE.of(cc) : ""]; } catch (e) {} if (cc === "GB") a.push("UK"); if (cc === "US") a.push("USA"); cn.set(cc, [d || cc, a.filter(Boolean)]); } return cn.get(cc); };
      for (const r of all) { if (r.sponsored) continue; const cc = /^[A-Z]{2}$/.test(String(r.roaster_country || "")) ? ccName(r.roaster_country) : null;
        const pls = [[r.roaster_city, r.roaster_city], [r.roaster_nation, r.roaster_nation], ...(cc ? cc[1].map((x) => [x, cc[0]]) : [])];
        const sk = new Set(); for (const [key, pl] of pls) { if (!key) continue; const k = fold(key); if (sk.has(k)) continue; sk.add(k); let e = pm.get(k); if (!e) pm.set(k, e = { n: String(pl), ro: new Map() }); if (!e.ro.has(r.roaster)) e.ro.set(r.roaster, 0); e.ro.set(r.roaster, e.ro.get(r.roaster) + 1); } }
      draw.pl = pm; }
    const plc = (() => { if (q.length < 3) return null; let best = null; for (const [k, e] of draw.pl) { if (!(k === q || k.startsWith(q))) continue; if (!best || (k === q) > (best.k === q) || ((k === q) === (best.k === q) && e.ro.size > best.e.ro.size)) best = { k, e }; } return best && best.e; })();
    const rs = [...ros].sort((a, b) => (fold(a[0]).startsWith(q) ? 0 : 1) - (fold(b[0]).startsWith(q) ? 0 : 1) || b[1] - a[1]).slice(0, 3);   // (06/12/2026) hints: 10 at most, roasters (up to 3) then coffees
    // (06/12/2026) "hints match the names that appear on the website, nothing else": a coffee's name as its card shows it (shownName), not the shop's full title
    // (06/12/2026) "type one letter and get stuck": the shown names are worked out once, a few hundred at a time when the phone is idle,
    // never 33,000 on a keystroke; until a coffee's is ready its own name stands in
    const nm = (r) => nmC.get(r) ?? r.name; nmFill(all);
    const seen = new Set(), cs = [];
    const nf = (i, n) => { if (draw.nn[i] !== n) { draw.nn[i] = n; draw.nf[i] = fold(n); } return draw.nf[i]; };
    for (let i = 0; i < all.length; i++) { if (rs.length + cs.length >= 10) break; const r = all[i], n = nm(r);
      if (!(at.test(nf(i, n)) || (ros.has(r.roaster) && rs.some((x) => x[0] === r.roaster)))) continue; const k = r.roaster + "|" + n; if (seen.has(k)) continue; seen.add(k); cs.push(r); }
    /* (07/12/2026) "shouldn't the hints suggest a note too?": a tasting note that starts as typed comes first, with how many coffees have it */
    const note = (() => { if (q.length < 3) return null; const nw = q.replace(/[^a-z0-9 ]/g, ""); if (!nw) return null; const rx = new RegExp("(?:^|[^a-z])(" + nw + "[a-z]*)"); let n = 0, word = "";   /* (07/12/2026) one pattern for all, not one built per note: that alone was most of a keystroke */
      for (let i = 0; i < all.length; i++) { const m = rx.exec(draw.nt[i]); if (m) { n++; if (!word || m[1].length < word.length) word = m[1]; } }
      return n >= 3 ? { w: word, n } : null; })();
    /* (07/12/2026) "not clear which is a roastery and which a coffee": the hints in groups, each under its own small label and each kind with
       its own pictogram (all drawn alike: 16 px box, 1.8 stroke, as the clock and the magnifying glass); a coffee has its roaster under its
       name; a roaster's own coffees come under "Coffees from …". Everything in one type size. Searches made before that match come first */
    const it = LANG === "it", IC = (d) => `<svg class="ah-ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const I_CLOCK = IC('<circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2.2 1.6"/>'), I_RO = IC('<path d="M2.5 7 8 2.5 13.500 7v6.500h-11z"/><path d="M6.500 13.500V10h3v3.500"/>'), I_CO = IC('<path d="M8 2c2.600 2.800 4.200 4.900 4.200 7.100a4.200 4.200 0 0 1-8.400 0C3.800 6.900 5.400 4.800 8 2z"/>'), I_NOTE = IC('<circle cx="5" cy="11" r="2.500"/><circle cx="11.200" cy="10.200" r="2.500"/><path d="M5.600 8.600C6.200 5.600 8 3.600 11 2.500c.3 2-.1 3.800.1 5.200"/>');
    const head = (t) => `<div class="ah-h">${esc(t)}</div>`;
    const rcM = (() => { try { return JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); } catch (e) { return []; } })().filter((t) => t && at.test(fold(t)) && !rs.some((x) => fold(x[0]) === fold(t))).slice(0, 2);
    /* (07/12/2026) "the dead-end hint inside the hint box": when nothing matches as you type, the box says so and offers the nearest things
       the list has (a roaster, origin, variety or note spelled close to it), Google's "did you mean", before you even search */
    if (!rs.length && !cs.length && !note && !rcM.length && !plc) {
      if (q.length < 3) { el.hidden = true; return; }
      /* worked out only once typing pauses (it reads the whole list): never on each key */
      clearTimeout(draw.nT); const q1 = inp.value; draw.nT = setTimeout(() => { if (inp.value !== q1 || document.activeElement !== inp) return;
        /* (07/12/2026) a coffee no longer sold, from the archive, before "did you mean" */
        if (window.__archiveFind) window.__archiveFind(q1).then((old) => { if (inp.value !== q1 || document.activeElement !== inp) return; if (old.length) { el.innerHTML = oldH(old, q); el.hidden = false; fitH(); } else near0(); }).catch(near0); else near0(); }, 280); return; }
    function near0() { const q = fold(inp.value.trim()), all = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [], it = LANG === "it", IC = (d) => `<svg class="ah-ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
      if (draw.tSrc !== all) { draw.tSrc = all; draw.terms = new Map(); for (const r of all) [r.roaster, ...String(r.origin || "").split(/\s*\/\s*/), r.variety && String(r.variety).split(",")[0], ...(Array.isArray(r.notes) ? r.notes.slice(0, 3) : [])].forEach((t) => { if (!t) return; const k = fold(String(t)); if (k.length >= 3 && k.length <= 28 && !draw.terms.has(k)) draw.terms.set(k, String(t).trim()); }); }
      const lev = (a, b) => { if (Math.abs(a.length - b.length) > 3) return 9; const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let pr = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, pr + (a[i - 1] === b[j - 1] ? 0 : 1)); pr = t; } } return d[b.length]; };
      const ws = q.split(/\s+/).filter((w) => w.length >= 3), lim = Math.max(1, Math.min(3, Math.round((ws[0] || "").length / 3))), near = [];
      for (const [k, t] of draw.terms) { let best = 9; for (const w of ws) for (const kw of k.split(/\s+/)) { const dd = lev(w, kw.slice(0, w.length + 2)); if (dd < best) best = dd; } if (best <= lim) near.push([best, t]); }
      near.sort((a, b) => a[0] - b[0] || a[1].length - b[1].length); const pick = [...new Set(near.map((x) => x[1]))].slice(0, 4);
      const I_TRY0 = IC('<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/>');
      el.innerHTML = `<div class="ah-h">${it ? `Niente per “${esc(inp.value.trim())}”.` : `Nothing for “${esc(inp.value.trim())}”.`}${pick.length ? (it ? " Forse cercavi:" : " Did you mean:") : ""}</div>` + pick.map((t) => `<button type="button" class="ah ah-g" data-q="${esc(t)}">${I_TRY0}<span class="ah-t">${esc(t)}</span></button>`).join("");
      el.hidden = false; fitH(); return; }
    const top = rs[0] && rs[0][0], own = top ? cs.filter((r) => r.roaster === top && !at.test(fold(nm(r)))) : [], named = cs.filter((r) => at.test(fold(nm(r))));
    const plR = plc ? [...plc.ro.keys()].filter((n) => !rs.some((x) => x[0] === n)).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })).slice(0, 4) : [];
    let room = 8 - rcM.length - rs.length - (note ? 1 : 0) - (plc ? plR.length + 1 : 0); const nA = named.slice(0, Math.max(0, Math.min(5, own.length ? Math.ceil(room * .5) : room))); room -= nA.length; const oA = own.slice(0, Math.max(0, Math.min(4, room)));   /* eight rows at most: what fits over a phone's keyboard */
    el.innerHTML = (rcM.length ? head(it ? "Recenti" : "Recent") + rcM.map((t) => `<button type="button" class="ah ah-g" data-q="${esc(t)}">${I_CLOCK}<span class="ah-t">${bold(t, q)}</span></button>`).join("") : "")
      + (rs.length ? head(it ? (rs.length > 1 ? "Torrefazioni" : "Torrefazione") : rs.length > 1 ? "Roasters" : "Roaster") + rs.map(([n, c]) => `<button type="button" class="ah ah-g ah-ro" data-q="${esc(n)}">${I_RO}<span class="ah-t">${bold(n, q)}</span><span class="ah-s">${c} ${it ? "caffè" : c === 1 ? "coffee" : "coffees"} ›</span></button>`).join("") : "")
      + (plc ? head(it ? `Torrefazioni a ${plc.n}` : `Roasters in ${plc.n}`) + plR.map((n) => `<button type="button" class="ah ah-g ah-ro" data-q="${esc(n)}">${I_RO}<span class="ah-t">${esc(n)}</span><span class="ah-s">${plc.ro.get(n)} ${it ? "caffè" : plc.ro.get(n) === 1 ? "coffee" : "coffees"}</span></button>`).join("")
        + `<button type="button" class="ah ah-g" data-q="${esc((it ? "Torrefatto a " : "Roasted in ") + plc.n)}">${I_CO}<span class="ah-t">${it ? `Tutti i caffè torrefatti a ${esc(plc.n)}` : `Every coffee roasted in ${esc(plc.n)}`}</span><span class="ah-s">${plc.ro.size} ${it ? "torrefazioni" : plc.ro.size === 1 ? "roaster" : "roasters"}</span></button>` : "")
      + (note ? head(it ? "Sa di" : "Tastes like") + `<button type="button" class="ah ah-g ah-note" data-q="${esc(note.w)} notes">${I_NOTE}<span class="ah-t">${bold(note.w.charAt(0).toUpperCase() + note.w.slice(1), q)}</span><span class="ah-s">${note.n.toLocaleString("en-GB")} ${it ? "caffè" : "coffees"}</span></button>` : "")
      + (nA.length ? head(it ? "Caffè" : "Coffees") + nA.map((r) => `<button type="button" class="ah ah-g ah-co" data-q="${esc(r.roaster + " " + nm(r))}">${I_CO}<span class="ah-2"><span class="ah-t">${bold(nm(r), q)}</span><span class="ah-r">${esc(r.roaster)}</span></span></button>`).join("") : "")
      + (oA.length ? head((it ? "Caffè di " : "Coffees from ") + top) + oA.map((r) => `<button type="button" class="ah ah-g" data-q="${esc(r.roaster + " " + nm(r))}">${I_CO}<span class="ah-t">${esc(nm(r))}</span></button>`).join("") : "");
    el.hidden = false; fitH();
    /* (07/12/2026) "people type a coffee they have that isn't online any more": with few coffees on sale by that name, the archive's under them */
    if (nA.length < 3 && q.length >= 3 && window.__archiveFind) { const q1 = inp.value; clearTimeout(draw.oT); draw.oT = setTimeout(() => window.__archiveFind(q1).then((old) => {
      if (inp.value !== q1 || el.hidden) return; const seenO = new Set(cs.map((r) => (r.roaster + "|" + nm(r)).toLowerCase())); old = old.filter((x) => !seenO.has((x.roaster + "|" + x.name).toLowerCase()));
      if (old.length) { el.insertAdjacentHTML("beforeend", oldH(old.slice(0, Math.max(2, 8 - el.querySelectorAll(".ah").length)), q)); fitH(); } }).catch(() => {}), 160); } };
  /* the archive's coffees in the hints: name, then its roaster and the day it was last sold. A tap opens its recipe */
  let OLD = [];
  const oldH = (list, q) => { const it = LANG === "it"; OLD = list; const I_OLD = `<svg class="ah-ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5h11v2h-11z"/><path d="M3.5 6.5v7h9v-7M6.5 9h3"/></svg>`;
    return `<div class="ah-h">${it ? "Non più in vendita" : "No longer sold"}</div>` + list.map((x, i) => { const d = window.__archiveUntil ? window.__archiveUntil(x) : "";
      const sub = x.roaster + (d ? (it ? `, in vendita fino al ${d}` : `, sold until ${d}`) : "") + (x.earlier ? (it ? " (lotto precedente)" : " (an earlier lot)") : "");
      return `<button type="button" class="ah ah-g ah-co ah-old" data-arch="${i}">${I_OLD}<span class="ah-2"><span class="ah-t">${bold(x.name, q)}</span><span class="ah-r">${esc(sub)}</span></span></button>`; }).join(""); };
  // (06/12/2026) "hints in the chat while I type, like on the home page": the same finder, for the chat's box
  window.__coHints = (raw, max) => { const q = fold(String(raw || "").trim()), all = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [];
    if (q.length < 2 || !all.length || /^[\d\s.,:gml°cx×-]+$/i.test(q)) return []; nmFill(all); const nm = (r) => nmC.get(r) ?? r.name;
    const at = new RegExp("(^|[^a-z0-9])" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const ros = new Map(); all.forEach((r) => { if (at.test(fz(r.roaster))) ros.set(r.roaster, (ros.get(r.roaster) || 0) + 1); });
    const rs = [...ros].sort((a, b) => (fold(a[0]).startsWith(q) ? 0 : 1) - (fold(b[0]).startsWith(q) ? 0 : 1) || b[1] - a[1]).slice(0, 2);
    const seen = new Set(), out = rs.map(([n, c]) => ({ t: n, s: c + (c === 1 ? " coffee" : " coffees"), q: n, html: bold(n, q), ro: true }));
    for (const r of all) { if (out.length >= (max || 5)) break; const n = nm(r), k = r.roaster + "|" + n; if (seen.has(k) || !at.test(fz(n))) continue;
      seen.add(k); out.push({ t: n, s: r.roaster, q: n + " " + r.roaster, html: bold(n, q) }); }
    return out; };
  window.__coHintEsc = esc;
  // (06/12/2026) "the hints box no taller than to 8 px over the top footer pill, so the footer is always in view": as many hints as fit, the rest scroll
  const fitH = () => { if (el.hidden) return; const ft = [...document.querySelectorAll("footer .foot-links > *")].filter((e) => e.offsetParent).reduce((m, e) => Math.min(m, e.getBoundingClientRect().top), Infinity);
    // (06/12/2026) "on the phone, tapping the bar is a mess": with the keyboard up, the hints also stop 8 px over the keyboard
    const vv = window.visualViewport, kb = vv ? vv.offsetTop + vv.height : Infinity, lim = Math.min(ft, kb);
    const top = el.getBoundingClientRect().top; el.style.maxHeight = isFinite(lim) ? Math.max(86, Math.floor(lim - 8 - top)) + "px" : ""; };
  addEventListener("resize", fitH); if (window.visualViewport) visualViewport.addEventListener("resize", fitH);
  const go = (b) => { if (b.dataset.arch != null && OLD[+b.dataset.arch] && window.__archiveOpen) { const x = OLD[+b.dataset.arch]; el.hidden = true; inp.blur(); window.__archiveOpen(x); return; }   /* (07/12/2026) a coffee no longer sold: its recipe */
    if (b.classList.contains("ah-ro") && typeof window.openRoaster === "function") { /* (07/12/2026) "a roastery hint shows the roastery's page" */
      el.hidden = true; inp.value = ""; inp.blur(); try { const sq0 = document.getElementById("shelfQ"); if (sq0 && sq0.value) { sq0.value = ""; sq0.dispatchEvent(new Event("input")); } } catch (e) {}
      window.openRoaster(b.dataset.q); try { const rc = JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); localStorage.setItem("v60.askRecent", JSON.stringify([b.dataset.q, ...rc.filter((t) => t !== b.dataset.q)].slice(0, 10))); } catch (e) {} return; }
    /* (11/12/2026) "All the try hints should take directly to search results, not a chat about brewing something" */
    /* (11/12/2026) "it's a For you coffee and it shows two": a hint that names one coffee (For you, New today, Brew again) shows that coffee
       alone, not every coffee its words match */
    window.__onlyUrl = b.dataset.one || b.dataset.brew || null; window.__onlyQ = window.__onlyUrl ? b.dataset.q : null;
    inp.value = b.dataset.q; inp.dispatchEvent(new Event("input", { bubbles: true })); el.hidden = true; window.__hintGo = true; document.getElementById("askForm").requestSubmit(); window.__hintGo = false; inp.blur();
    /* Brew again: once the coffee is on the page, its recipe opens */
    if (b.dataset.brew) { const url = b.dataset.brew, t0 = Date.now(); const tryOpen = () => { const sh = typeof shelf !== "undefined" ? shelf : [], bt = [...document.querySelectorAll("#shelf > .item .r > .btn[data-i]")].find((x) => sh[+x.dataset.i] && sh[+x.dataset.i].url === url);
        if (bt) { bt.click(); return; } if (Date.now() - t0 < 5000) setTimeout(tryOpen, 150); }; setTimeout(tryOpen, 200); } };
  inp.addEventListener("input", draw); inp.addEventListener("focus", draw); inp.addEventListener("focus", () => { setTimeout(fitH, 180); setTimeout(fitH, 420); });   /* (07/12/2026) the hints sized again once the bar has moved to the top */
  /* (11/12/2026) "a little delay in the hints disappearing, make them go faster": they went 150 ms after the box let go, so a click on a hint
     could land first. A press on a hint (mouse, pen or touch) is noted as it starts, so the hints can go on the very next frame */
  el.addEventListener("pointerdown", () => { window.__hintPress = Date.now(); }, true);
  inp.addEventListener("blur", () => setTimeout(() => { if (Date.now() - (window.__hintPress || 0) < 700) return; el.hidden = true; }, 0));
  el.addEventListener("pointerdown", (e) => e.preventDefault());
  el.addEventListener("click", (e) => { const fx = e.target.closest("[data-forget]");
    if (fx) { e.preventDefault(); e.stopPropagation(); try { const rc = JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); localStorage.setItem("v60.askRecent", JSON.stringify(rc.filter((t) => t !== fx.dataset.forget))); } catch (err) {} draw(); inp.focus();
      /* (07/12/2026) "when I remove a recent search, don't highlight the one that moves up under my finger": no hover look until the pointer really moves */
      el.classList.add("ah-still"); const x0 = e.clientX, y0 = e.clientY; if (el.__still) el.removeEventListener("pointermove", el.__still);
      el.__still = (ev) => { if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 6) return; el.classList.remove("ah-still"); el.removeEventListener("pointermove", el.__still); el.__still = null; };
      el.addEventListener("pointermove", el.__still); return; }
    const b = e.target.closest(".ah"); if (b) go(b); });
  inp.addEventListener("click", draw);
  inp.addEventListener("keydown", (e) => { if (el.hidden) return; const bs = [...el.querySelectorAll(".ah")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cur = (cur + (e.key === "ArrowDown" ? 1 : -1) + bs.length + 1) % (bs.length + 1) - (cur === -1 && e.key === "ArrowUp" ? 0 : 0); bs.forEach((b, i) => b.classList.toggle("on", i === cur)); }
    else if (e.key === "Enter" && cur >= 0 && bs[cur]) { e.preventDefault(); go(bs[cur]); }
    else if (e.key === "Escape") el.hidden = true; });
  document.getElementById("askForm").addEventListener("submit", () => { el.hidden = true; });
})();
// (06/12/2026) "No bar at the top: scroll down to close": on a phone, with the chat full screen and its messages at the top, pulling down moves
// the chat with your finger, and letting go past 90 px closes it (as the X does); less, and it springs back
(() => {
  const H = document.documentElement; let y0 = null, dy = 0, t = null;
  const box = () => document.getElementById("gdTalk"), say = () => document.getElementById("gdSay");
  document.addEventListener("touchstart", (e) => { const b = box(); if (!H.classList.contains("gd-full") || !b || !b.contains(e.target) || e.target.closest("input, textarea, .gd-ask, button.gd-x")) { y0 = null; return; }
    const s = say(); if (s && s.scrollTop > 0) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; t = b; }, { passive: true });
  document.addEventListener("touchmove", (e) => { if (y0 == null || !t) return; dy = e.touches[0].clientY - y0;
    if (dy <= 0) { t.style.transform = ""; return; } t.style.transition = "none"; t.style.transform = `translateY(${Math.round(dy * .6)}px)`; }, { passive: true });
  document.addEventListener("touchend", () => { if (y0 == null || !t) return; const b = t; y0 = null; t = null;
    b.style.transition = "transform .25s cubic-bezier(.2,.8,.2,1)"; b.style.transform = "";
    setTimeout(() => { b.style.transition = ""; }, 300);
    if (dy > 90) { const x = document.getElementById("gdX"); if (x) x.click(); } dy = 0; }, { passive: true });
})();
// (06/12/2026) "if I click outside the chat, close it": on a big screen a click anywhere outside the open chat closes it, as its X does
document.addEventListener("pointerdown", (e) => { const H = document.documentElement; if (!H.classList.contains("gd-open") || H.classList.contains("gd-full")) return;
  const t = document.getElementById("gdTalk"); if (!t || !t.closest(".gd-dock") || t.contains(e.target) || e.target.closest("#heroDrop, #footAsk, #wmFind, #askGoccio, .gd-hint")) return;
  const x = document.getElementById("gdX"); if (x) x.click(); }, true);

// (06/12/2026) "hints in the chat while I type, like on the home page": coffees and roasters whose names start with what is typed, over the
// chat's box; only while Goccio could be asked for a coffee (not while it waits for grams, a grinder or a name); a tap sends that name
(() => {
  const inp = document.getElementById("gdIn"), box = inp && inp.closest(".gd-ask"); if (!box) return;
  const el = document.createElement("div"); el.className = "gd-hints"; el.hidden = true; el.setAttribute("role", "listbox"); box.appendChild(el);
  let cur = -1;
  const ok = () => { try { return typeof window.__gdHintOk !== "function" || window.__gdHintOk(); } catch (e) { return true; } };
  const draw = () => { cur = -1; const hs = ok() && typeof window.__coHints === "function" ? window.__coHints(inp.value, 5) : [];
    if (!hs.length) { el.hidden = true; return; } const e = window.__coHintEsc || ((t) => t);
    el.innerHTML = hs.map((h) => `<button type="button" class="ah${h.ro ? " ah-ro" : ""}" data-q="${e(h.q)}"><span class="ah-t">${h.html}</span><span class="ah-s">${e(h.s)}</span></button>`).join("");
    el.hidden = false; };
  const go = (b) => { inp.value = b.dataset.q; inp.dispatchEvent(new Event("input", { bubbles: true })); el.hidden = true; const g = document.getElementById("gdGo"); if (g) g.click(); };
  inp.addEventListener("input", draw);
  /* (11/12/2026) "a little delay in the hints disappearing, make them go faster": they went 150 ms after the box let go, so a click on a hint
     could land first. A press on a hint (mouse, pen or touch) is noted as it starts, so the hints can go on the very next frame */
  el.addEventListener("pointerdown", () => { window.__hintPress = Date.now(); }, true);
  inp.addEventListener("blur", () => setTimeout(() => { if (Date.now() - (window.__hintPress || 0) < 700) return; el.hidden = true; }, 0));
  el.addEventListener("pointerdown", (e) => e.preventDefault());
  el.addEventListener("click", (e) => { const b = e.target.closest(".ah"); if (b) go(b); });
  inp.addEventListener("keydown", (e) => { if (el.hidden) return; const bs = [...el.querySelectorAll(".ah")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cur = e.key === "ArrowDown" ? (cur + 1 >= bs.length ? -1 : cur + 1) : (cur <= -1 ? bs.length - 1 : cur - 1);
      bs.forEach((b, i) => b.classList.toggle("on", i === cur)); }
    else if (e.key === "Enter" && cur >= 0) { e.preventDefault(); e.stopImmediatePropagation(); go(bs[cur]); }
    else if (e.key === "Escape") { el.hidden = true; } }, true);
})();
// (06/12/2026) "the footer we had before, worth re-adding?" / "keep these like the ones we had on the home page": the footer's own sections
// (Disclaimer, Methods, Sources, Credits, as they looked) show on the About page only; everywhere else the footer is just its links
(() => {
  const set = () => document.documentElement.classList.toggle("ab-on", location.hash === "#about");
  set(); addEventListener("hashchange", set); addEventListener("popstate", set);
})();
// (07/12/2026) "when I tap the search bar on mobile, go to the top like Google does": on a phone the bar slides to the top of the screen,
// Goccio, his line and the footer step aside, and the hints have the room under it; leaving the box brings the home page back
(() => {
  const inp = document.getElementById("askIn"), H = document.documentElement; if (!inp || !matchMedia("(pointer:coarse)").matches) return;
  // (07/12/2026) "make this move as smooth as Google's, if not better": the bar glides (moved by the graphics layer, not re-laid out each
  // frame) on the keyboard's own curve; the rest fades out at once and comes back only when the bar has landed; nothing is measured mid-flight
  const mov = () => { H.classList.add("mh-mov"); clearTimeout(mov.t); mov.t = setTimeout(() => H.classList.remove("mh-mov"), 800); };
  const on = () => { if (!H.classList.contains("mini-home")) return; window.__mhMove = performance.now(); mov(); H.classList.add("mh-typing"); requestAnimationFrame(() => scrollTo(0, 0)); setTimeout(() => scrollTo(0, 0), 120); setTimeout(() => scrollTo(0, 0), 380); };
  // (07/12/2026) "can't tap the hints in the phone app": tapping a hint takes the focus off the box first, and the bar glided back down under
  // the finger before the tap landed; a tap that starts on the hints keeps search mode until it has done its work
  document.addEventListener("touchstart", (e) => { if (e.target.closest && e.target.closest(".ask-hints")) window.__hintPress = Date.now(); }, { passive: true, capture: true });
  // (07/12/2026) "the way up is perfect, the way down not": the bar slid down while the phone's keyboard was still closing (the screen still
  // short, the page nudged), so it overshot and came back. Now it waits at the top until the keyboard has gone, then glides down once
  // (07/12/2026) "an annoying delay in the box going back": it waited for the keyboard to finish closing, and on a phone that was only known
  // late (most of a second). Now, when the page has not been nudged (the usual case, the box being at the top), it glides down at once,
  // alongside the keyboard, as it does on the way up; the page is held still while it glides. Only a nudged page still waits, and briefly
  const down = () => { if (document.activeElement === inp || !H.classList.contains("mh-typing")) return; scrollTo(0, 0); window.__mhMove = performance.now(); mov(); H.classList.remove("mh-typing");
    const t0 = performance.now(), hold = () => { if (H.classList.contains("mh-typing") || !H.classList.contains("mini-home")) return; if (scrollY) scrollTo(0, 0); if (performance.now() - t0 < 700) requestAnimationFrame(hold); }; requestAnimationFrame(hold); setTimeout(() => { try { dispatchEvent(new Event("resize")); } catch (e) {} }, 760); };
  const off = () => setTimeout(() => { if (Date.now() - (window.__hintPress || 0) < 700) return; if (document.activeElement === inp || !H.classList.contains("mh-typing")) return;
    const vv = window.visualViewport; if (!vv || (!vv.offsetTop && !scrollY)) return down(); const t0 = performance.now();
    const wait = () => { if (document.activeElement === inp) return; if (!vv.offsetTop || performance.now() - t0 > 300) { requestAnimationFrame(down); return; } requestAnimationFrame(wait); };
    wait(); }, 30);
  inp.addEventListener("focus", on); inp.addEventListener("blur", off);
  // (07/12/2026) "the move to the top is still not right": the phone scrolled the page to keep the box above its keyboard while the bar was
  // also gliding up, two moves at once. Now the glide starts at the touch itself, before the keyboard, so the box is already on its way to
  // the top when the phone looks for it and the page itself never scrolls; the keyboard is opened without a scroll of its own
  // (07/12/2026) "sometimes it scrolls up but the keyboard doesn't come": a touch that turns into a scroll, or a focus the phone refuses, left
  // the bar at the top with no keyboard. Now the touch is checked: moved, it is not a tap and the bar comes back; at its end the box is
  // focused in the same touch (the only way a phone opens its keyboard from a script), and if that fails the phone's own tap is let through;
  // if no keyboard has come a moment later, the bar goes back down
  // (07/12/2026) "too often it scrolls up but the keyboard doesn't come": the bar used to start its glide at the touch, so by the time the
  // finger lifted the box had moved from under it and the phone's tap landed elsewhere. Now nothing moves until the box has the focus: at
  // the end of a still tap the box is focused right there (a phone opens its keyboard for a focus made inside the tap), and the glide
  // begins from the focus itself (the "on" above). A touch that turns into a scroll is left to the page
  let tStart = null;
  inp.addEventListener("touchstart", (e) => { if (!H.classList.contains("mini-home") || document.activeElement === inp) { tStart = null; return; } const t = e.touches[0]; tStart = { x: t.clientX, y: t.clientY, at: Date.now() }; }, { passive: true });
  inp.addEventListener("touchmove", (e) => { if (!tStart) return; const t = e.touches[0]; if (Math.abs(t.clientX - tStart.x) > 10 || Math.abs(t.clientY - tStart.y) > 10) tStart = null; }, { passive: true });
  inp.addEventListener("touchcancel", () => { tStart = null; }, { passive: true });
  inp.addEventListener("touchend", (e) => { if (!tStart) return; tStart = null; if (document.activeElement === inp) return;
    try { inp.focus({ preventScroll: true }); } catch (er) { try { inp.focus(); } catch (er2) {} }
    if (document.activeElement === inp) { e.preventDefault(); try { const n = inp.value.length; inp.setSelectionRange(n, n); } catch (er) {} } }, { passive: false });
  if (window.visualViewport) visualViewport.addEventListener("scroll", () => { if (H.classList.contains("mh-typing") && (scrollY || visualViewport.offsetTop)) scrollTo(0, 0); });
  new MutationObserver(() => { if (!H.classList.contains("mini-home") && H.classList.contains("mh-typing")) H.classList.remove("mh-typing"); })   /* only when it is there: removing an absent class still counts as a change, and looped */.observe(H, { attributes: true, attributeFilter: ["class"] });
})();
// (07/12/2026) "if I search a roastery, show me the roastery's page": a search that is exactly a roaster's name (or that name without
// "Coffee", "Roasters" and the like) opens its page instead of a list of results
(() => {
  const f = document.getElementById("askForm"), inp = document.getElementById("askIn"); if (!f || !inp) return;
  const fold = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9& ]/g, " ").replace(/\s+/g, " ").trim();
  const short = (t) => fold(t).replace(/\s+(coffee|coffees|roasters?|roastery|roasting|company|co|ltd)(\s+(coffee|roasters?|roastery|roasting|company|co|ltd))*$/, "").trim();
  f.addEventListener("submit", (e) => { try { const q = fold(inp.value); if (q.length < 3 || typeof shelf === "undefined" || !Array.isArray(shelf) || typeof window.openRoaster !== "function") return;
    let hit = null; for (const r of shelf) { if (!r.roaster) continue; if (fold(r.roaster) === q || (short(r.roaster).length >= 4 && short(r.roaster) === q)) { hit = r.roaster; break; } }
    if (!hit) return; e.preventDefault(); e.stopImmediatePropagation();
    try { const rc = JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); localStorage.setItem("v60.askRecent", JSON.stringify([hit, ...rc.filter((t) => t.toLowerCase() !== hit.toLowerCase())].slice(0, 10))); } catch (er) {}
    inp.value = ""; inp.blur(); const sq = document.getElementById("shelfQ"); if (sq && sq.value) { sq.value = ""; sq.dispatchEvent(new Event("input")); }
    window.openRoaster(hit); } catch (er) {} }, true);
})();
// (07/12/2026) "if I searched for something and refresh, don't take me back to the home page": the search is kept in the address (?q=…), so
// a refresh, a link or the back button lands on the same results; clearing the search takes it out again
(() => {
  const inp = document.getElementById("askIn"), f = document.getElementById("askForm"), sq = document.getElementById("shelfQ"); if (!inp || !f || !sq) return;
  const write = () => { try { const u = new URL(location.href), v = sq.value.trim(); if (v) u.searchParams.set("q", v); else u.searchParams.delete("q");
      if (u.href !== location.href) history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (e) {} };
  sq.addEventListener("input", () => setTimeout(write, 0)); f.addEventListener("submit", () => setTimeout(write, 50));
  const q0 = (() => { try { return new URLSearchParams(location.search).get("q") || ""; } catch (e) { return ""; } })().trim(); if (!q0) return;
  let tries = 0; const go = () => { tries++; if (typeof shelf === "undefined" || !Array.isArray(shelf) || !shelf.length) { if (tries < 100) setTimeout(go, 100); return; }
    if (sq.value.trim() === q0) return; window.__noRecent = true; inp.value = q0; inp.dispatchEvent(new Event("input", { bubbles: true })); window.__gdSearching = true; f.requestSubmit(); window.__gdSearching = false;   /* (11/12/2026) a search opened from a link is a search: /?q=Ethiopia natural started a brew in the chat (type first) */ inp.blur(); };
  go();
})();
/* (07/12/2026) "add the arrow" (as Google does): while you search, a ‹ at the start of the box closes the search; tapping the page still does too */
(() => { const b = document.getElementById("askBack"), inp = document.getElementById("askIn"); if (!b || !inp) return;
  b.addEventListener("pointerdown", (e) => e.preventDefault());
  /* (07/12/2026) "the back arrow should take me back to the home page": on the results (or a roaster's page) it clears the search and goes home;
     on the home page it just closes the search */
  const back = (e) => { e.preventDefault(); e.stopPropagation(); window.__hintPress = 0; const H = document.documentElement;
    if (H.classList.contains("ro-page") && document.getElementById("roBack")) { inp.blur(); document.getElementById("roBack").click(); }
    if (H.classList.contains("has-q") || H.classList.contains("ro-page")) { window.__keepQ = false; inp.value = ""; const sq = document.getElementById("shelfQ"); if (sq) { sq.value = ""; sq.dispatchEvent(new Event("input", { bubbles: true })); }
      try { const u = new URL(location.href); u.searchParams.delete("q"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (er) {} }
    inp.blur(); requestAnimationFrame(() => scrollTo(0, 0)); };
  b.addEventListener("click", back); b.addEventListener("touchend", (e) => { if (e.cancelable) back(e); }, { passive: false }); })();
/* (07/12/2026) "show the living catalogue on the home page": under the bar, how many coffees came in on the last day the scan ran and from how
   many roasters ("212 new today from 96 roasters"); a tap opens New this week */
(() => { const el = document.getElementById("wmToday"); if (!el) return; const it = () => LANG === "it";
  const put = () => { const sh = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : []; if (!sh.length || (sh.length < 1000 && !shelfPart)) return false;   /* (09/12/2026) "appear immediately": the small first file (data/latest.json) holds the last day whole, so its count is already right */
    const d = (k) => { const c = new Date(); c.setDate(c.getDate() - k); return `${c.getFullYear()}-${String(c.getMonth() + 1).padStart(2, "0")}-${String(c.getDate()).padStart(2, "0")}`; };
    const fd = (r) => { try { return typeof shelfDate === "function" ? String(shelfDate(r) || "").slice(0, 10) : r.found; } catch (e) { return r.found; } };   /* the same date the New today list goes by */
    let day = null, k = 0; for (; k < 7; k++) { if (sh.some((r) => fd(r) === d(k))) { day = d(k); break; } } if (!day) return true;
    const rs = sh.filter((r) => fd(r) === day), ro = new Set(rs.map((r) => r.roaster)).size, n = rs.length.toLocaleString(it() ? "it-IT" : "en-GB", { useGrouping: "always" });
    const when = k === 0 ? (it() ? "oggi" : "today") : k === 1 ? (it() ? "ieri" : "yesterday") : `${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(2, 4)}`;
    el.innerHTML = (it() ? `${n} nuovi ${when} da ${ro} torrefazioni` : `${n} new ${k > 1 ? "on " : ""}${when} from ${ro} roasters`) + ' <span class="wt-go" aria-hidden="true">›</span>';   /* the › says it is a link */
    try { localStorage.setItem("v60.todayLine", JSON.stringify({ d: d(0), l: LANG, h: el.innerHTML })); } catch (e) {} el.hidden = false; return true; };
  /* (07/12/2026) "everything lands at the same time on load": today's line as it was last worked out is there from the first paint, then updated */
  try { const c = JSON.parse(localStorage.getItem("v60.todayLine") || "null"), t = new Date(), td = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; if (c && c.d === td && c.l === LANG && c.h) { el.innerHTML = c.h; el.hidden = false; } } catch (e) {}
  /* (10/12/2026) "The total in Load more must be off or the homepage under the search bar is wrong": the first file holds only the coffees
     just in, so the line said 293 while New today, from the whole list, had 436. Worked out again once the whole list is there */
  const full = () => typeof shelf !== "undefined" && Array.isArray(shelf) && shelf.length >= 1000;
  const wait = (n) => { const ok = put(); if ((!ok || !full()) && n < 600) setTimeout(() => wait(n + 1), 100); }; wait(0);
  /* (07/12/2026) "show me New today, not this week": the line opens the day's arrivals */
  el.addEventListener("click", (e) => { e.preventDefault(); const a = document.getElementById("askIn"); if (!a) return; window.__noRecent = true; a.value = LANG === "it" ? "Nuovi oggi" : "New today"; a.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("askForm").requestSubmit(); setTimeout(() => { window.__noRecent = false; }, 800); }); })();
