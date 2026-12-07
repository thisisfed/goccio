  // ---------- wire up ----------
  $("go").onclick = () => { surprisePick = null; build(); syncGo(); };
  // the arrow in the box: there once something new is typed, so nobody has to guess that Enter builds the recipe; gone once it's built
  const syncGo = () => { const v = $("coffeeIn").value.trim(); $("go").classList.toggle("on", v.length >= 3 && v !== (state.text || "").trim()); };
  ["input", "focus", "blur"].forEach((ev) => $("coffeeIn").addEventListener(ev, () => setTimeout(syncGo, 0)));
  $("coffeeIn").addEventListener("keydown", (e) => { if (e.key === "Enter") setTimeout(syncGo, 0); });
  $("coffeeIn").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); build(); } });
  // no button: the recipe builds itself a moment after you stop typing, on Enter, or when you leave the box
  let buildT = null;
  $("coffeeIn").addEventListener("input", () => { $("detected").textContent = ""; clearTimeout(buildT);
    // on a phone nothing moves while the keyboard is up: the brewer, grinder and recipe come once typing is done (the keyboard's tick, Enter,
    // or a tap elsewhere). With a real keyboard a longer pause still builds it
    if (matchMedia("(pointer: coarse)").matches) return;
    buildT = setTimeout(() => { const n = $("coffeeIn").value.trim().length; if (n >= 3) buildHere(); else if (!n && state.text) clearCoffee(); syncGo(); }, 1500); });   // emptied: back to no coffee picked
  const clearCoffee = () => { surprisePick = null; build(false); };
  // building the recipe from what was typed never moves the box you typed in: wherever it stood on the screen, it still stands
  const buildHere = () => { const f = $("coffeeIn"), y = f.getBoundingClientRect().top; build(false);
    const fix = () => { const d = f.getBoundingClientRect().top - y; if (Math.abs(d) > 1) scrollBy(0, d); }; fix(); requestAnimationFrame(fix); setTimeout(fix, 120); };
  $("coffeeIn").addEventListener("blur", () => { clearTimeout(buildT);
    if (!$("coffeeIn").value.trim() && state.text) { clearCoffee(); return; }   // left empty: no coffee picked, as when you first came
    if ($("coffeeIn").value.trim().length >= 3 && $("coffeeIn").value.trim() !== (state.text || "").trim()) buildHere(); });
  $("ddIn").addEventListener("input", updateSuggest);
  $("saveLog").onclick = saveLog;
  // one tap after the brew: how it tasted, saved at once, and the next recipe for this coffee moves to fix it (the full journal is still there below)
  document.querySelectorAll("#quickTaste [data-qt]").forEach((b) => b.onclick = () => { const k = b.dataset.qt, was = picked.has(k); ["sour", "balanced", "bitter"].forEach((x) => picked.delete(x)); if (!was) picked.add(k); renderTaste(); updateSuggest(); });   /* (30/11/2026) picks; Save to journal saves */
  $("qtMore").onclick = (e) => { e.preventDefault(); $("logBox").classList.remove("quick"); };   // the whole journal form: drain time, more tastes, a note
  // bottom: light the words one by one as the paragraph scrolls up through the screen
  // "one brew away": each visit, the brew is one of the things a brewer asks of you. No animation.
  // the word in the closing line: a different one each visit, and another each tap, all of them things you do brewing coffee
  (function verb() { const box = $("verb"); if (!box) return;
    const V = LANG === "it" ? ["versata", "infusione", "mescolata", "pressata", "fioritura", "macinatura", "pesata", "regolazione", "correzione",
        "prova", "ricetta", "tazza", "assaggio", "sorso", "risciacquo", "rotazione", "filtrata", "spremuta", "colata", "tostatura", "annusata", "carica", "percolazione"]
      : ["pour", "brew", "bloom", "swirl", "steep", "stir", "press", "plunge", "grind", "tweak", "sip", "taste", "rinse", "weigh", "shot", "cup", "dial",
        "drip", "slurp", "sniff", "recipe", "click", "tamp", "pull", "spin", "agitation", "pulse", "decant"];
    box.textContent = V[Math.floor(Math.random() * V.length)];   // a different word on every visit, a plain word of the sentence
  })();
  (function outro() {
    const words = [...document.querySelectorAll("#litext > span:not(.outro-end)")], end = document.querySelector(".outro-end");
    if (!words.length) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { words.forEach((w) => w.classList.add("lit")); return; }
    let ticking = false;
    const paint = () => {
      ticking = false;
      const r = $("litext").getBoundingClientRect(), vh = innerHeight;
      const k = Math.max(0, Math.min(1, (vh * .25 - r.top) / Math.max(120, r.height - vh * .55)));   // stays dim until it is the thing being read: it starts lighting a quarter of the way down the screen, so the field above it is what you see on arriving
      const n = Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle("lit", i < n));
      end.classList.toggle("on", n >= words.length);   // lights up last, straight after "wanted."
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener("resize", paint); paint();
  })();
  // the address is put together only when someone taps, so it never sits in the page for scrapers
  document.addEventListener("click", (e) => {
    const a = e.target.closest(".mail-me"); if (!a) return;
    e.preventDefault();
    if (a.classList.contains("scan-me")) { jumpTo($("coffee")); $("scanBtn").click(); return; }   // nothing found: scan the bag instead
    const at = ["un", "goccio.co.uk"].join(String.fromCharCode(64));
    location.href = "mai" + "lto:" + at + "?subject=" + encodeURIComponent(a.dataset.s || "Goccio");
  });
  // hero: play the scenes in turn like an Apple store attract loop, resting on the headline.
  // Pauses when the hero is off screen or the tab is hidden; reduced motion shows the headline only.
  // the wordmark is set exactly as wide as the page, whatever the font and the screen
  (function markSwap() {
    const w = $("wm"); if (!w || !("IntersectionObserver" in window)) { document.body.classList.add("mark-on"); return; }
    new IntersectionObserver((es) => document.body.classList.toggle("mark-on", !es[0].isIntersecting), { rootMargin: "-48px 0px 0px 0px" }).observe(w);
  })();
  // the two ways in on the first screen: the list, or What's brewing with its box ready for the bag in your hand
  // Find a coffee: to the list, and the search box in the bar glows twice, so you see where to say what you like
  /* (01/12/2026) the hero's first button is Ask Goccio: it opens the chat (the list is right below, and the old Find a coffee only scrolled to it) */
  if ($("wmFind")) $("wmFind").onclick = () => { const g = $("askGoccio"); if (g) g.click(); };
  const findCoffee = () => { jumpTo($("shelves")); const bx = document.querySelector(".ask-line .ask-box"); if (!bx) return;
    bx.classList.remove("nudge"); void bx.offsetWidth; setTimeout(() => { bx.classList.add("nudge"); setTimeout(() => bx.classList.remove("nudge"), 1800); }, 450); };
  { const an = $("askNote"), fn = $("fyNote"); if (an && fn) { fn.after(an); an.classList.add("fy-note", "fy-top"); } }   /* what the search found sits where For you's line does, in the same pill */
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest('.botnav [data-bn^="ro-"]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (b.dataset.bn === "ro-back") $("roBack").click(); else { const a = $("roShop"); if (a && a.href) window.open(a.href, "_blank", "noopener"); } }, true);
  { const sync = () => { const s = document.querySelector('.botnav [data-bn="ro-shop"]'); if (s) s.hidden = true;   // the shop is up by the name now, beside Follow
      const t = $("roShopTop"); if (t) { t.hidden = $("roShop").hidden || !$("roShop").href; if ($("roShop").href) t.href = $("roShop").href; t.textContent = LANG === "it" ? "Negozio" : "Visit shop"; } };
    sync(); new MutationObserver(sync).observe($("roShop"), { attributes: true, attributeFilter: ["hidden", "href"] }); }
  /* a companion to try, only with ?companion in the address: Goccio's own drop, which looks and leans toward the pointer or finger,
     squashes when pressed, blinks, and dips when the page scrolls. Nothing loads or runs without the flag */
  if (/[?&]companion\b/.test(location.search)) { try {
    const c = document.createElement("div"); c.id = "gocc"; c.setAttribute("aria-hidden", "true");
    c.innerHTML = `<svg viewBox="-32 -40 64 76" width="56" height="66"><g class="gb"><path class="gs" d="M0-34C9-20 24-8 24 9A24 24 0 0 1-24 9C-24-8-9-20 0-34Z"/><g class="ge"><ellipse class="gl" cx="-8" cy="8" rx="3.2" ry="4.2"/><ellipse class="gr" cx="8" cy="8" rx="3.2" ry="4.2"/></g></g></svg>`;
    const st = document.createElement("style"); st.textContent = `#gocc{position:fixed;right:14px;bottom:calc(var(--bot-h, 0px) + 14px);z-index:28;width:56px;height:66px;touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent}
      #gocc svg{overflow:visible;display:block}#gocc .gs{fill:var(--ink)}#gocc .gl,#gocc .gr{fill:var(--bg)}#gocc .gb{transform-origin:0 30px}#gocc .ge{transform-box:fill-box;transform-origin:center}`;
    document.head.appendChild(st); document.body.appendChild(c);
    const gb = c.querySelector(".gb"), ge = c.querySelector(".ge"), gs = c.querySelector(".gs");
    let px = innerWidth / 2, py = innerHeight / 2, lean = 0, vl = 0, sq = 0, vs = 0, ex = 0, ey = 0, blink = 0, nextBlink = performance.now() + 1500, press = false, dip = 0, lastY = scrollY, idle = performance.now();
    const at = (e) => { px = e.clientX; py = e.clientY; idle = performance.now(); };
    addEventListener("pointermove", at, { passive: true }); addEventListener("pointerdown", at, { passive: true });
    c.addEventListener("pointerdown", () => { press = true; }); addEventListener("pointerup", () => { if (press) { press = false; vs -= .9; } });
    addEventListener("scroll", () => { dip += Math.max(-1, Math.min(1, (scrollY - lastY) / 60)); lastY = scrollY; idle = performance.now(); }, { passive: true });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (function tick(now) { const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .6;
      let dx = px - cx, dy = py - cy; const d = Math.hypot(dx, dy) || 1;
      if (now - idle > 4000) { dx = Math.sin(now / 1700) * 120; dy = Math.cos(now / 2300) * 60 - 40; }   /* left alone, it looks about on its own */
      const dd = Math.hypot(dx, dy) || 1, k = Math.min(1, dd / 220);
      ex += ((dx / dd) * 4.2 * k - ex) * .18; ey += ((dy / dd) * 3.4 * k - ey) * .18;
      const tl = Math.max(-14, Math.min(14, (dx / dd) * 14 * k)); vl += (tl - lean) * .09; vl *= .78; lean += vl;
      const ts = press ? .22 : 0; vs += (ts - sq) * .22; vs *= .72; sq += vs; dip *= .88;
      if (now > nextBlink) { blink = 1; nextBlink = now + 2200 + Math.random() * 3800; } blink *= .72;
      const breathe = still ? 0 : Math.sin(now / 900) * .012, sy = 1 - sq - breathe + dip * .06, sx = 1 + sq * .7 + breathe - dip * .04;
      gb.style.transform = `rotate(${still ? 0 : lean}deg) scale(${sx},${sy})`;
      gs.setAttribute("d", `M${(lean * .5).toFixed(2)}-34C${(9 + lean * .3).toFixed(2)}-20 24-8 24 9A24 24 0 0 1-24 9C-24-8${(-9 + lean * .3).toFixed(2)}-20 ${(lean * .5).toFixed(2)}-34Z`);   /* the tip bends the way it leans */
      ge.style.transform = `translate(${ex.toFixed(2)}px,${ey.toFixed(2)}px) scaleY(${(1 - Math.min(.9, blink)).toFixed(2)})`;
      requestAnimationFrame(tick); })(performance.now());
  } catch (e) {} }
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest('[data-roast], [data-proc], [id^="o-roast-"], [id^="o-process-"], #roastSkip')) window.__specFlash = performance.now() + 1500; }, true);
  /* the brew is finished: Start brewing has done its work and leaves the bottom bar; what was Cancel reads Done. A new coffee, a reset or a saved entry brings it back */
  { const c0 = document.querySelector('.botnav [data-bn="cancel"]'); if (c0 && LANG === "it") c0.textContent = "Chiudi"; }   /* (01/12/2026) Close, as the pill on the coffee says */   // Back, not Cancel: nothing is undone (28/11/2026)
  // "Recipe for …" two lines of the coffee's notes under them, baseline to baseline, and as much room again under it to the rule (28/11/2026)
  window.recGrid = () => { const t = $("recTitle"), head = t && t.closest(".sec-head"); if (!head || !t.offsetWidth) return;
    // the coffee's last line: the list row being brewed, or the scanned bag's card (30/11/2026: after a scan "Recipe" sat off the grid)
    const it = document.querySelector(".item.brewing"), bc = !it && $("bagCard"), ns = it ? [...it.querySelectorAll(".s-line")].filter((e) => e.offsetHeight) : bc && bc.offsetHeight ? [...bc.querySelectorAll(".name.sent .s-line, .name.sent .s-n")].filter((e) => e.offsetHeight) : [], n = ns[ns.length - 1];
    if (!n || !(n.compareDocumentPosition(head) & Node.DOCUMENT_POSITION_FOLLOWING)) { head.style.marginTop = head.style.paddingTop = head.style.paddingBottom = head.style.marginBottom = ""; return; }   // no coffee over it: as it was
    const probe = (el, atEnd) => { const p = document.createElement("span"); p.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline"; atEnd ? el.append(p) : el.prepend(p); const y = p.getBoundingClientRect().bottom; p.remove(); return y; };
    const lh = parseFloat(getComputedStyle(n).lineHeight) || n.getBoundingClientRect().height, nb = probe(n, true);
    head.style.paddingTop = "0px"; const mt = parseFloat(head.style.marginTop) || 0;   // a margin, so it can also pull the title up
    // the recipe may still be sliding up as it opens (brew-up): measured where it will land, so it never jumps once it's there (28/11/2026)
    const host = t.closest(".brew-host"), tf = host ? getComputedStyle(host).transform : "none", ty = tf && tf !== "none" ? new DOMMatrixReadOnly(tf).m42 : 0;
    // a few rounds: a margin that collapses with its parents' doesn't move the title one for one (28/11/2026: it settled 6 px later)
    // (01/12/2026) and clear of the coffee's Brew / Buy / Save row, back under it on every screen: the title's capitals 16 px under the row
    const cst = getComputedStyle(t), cvt = recGrid.cv || (recGrid.cv = document.createElement("canvas").getContext("2d")); cvt.font = `${cst.fontWeight} ${cst.fontSize} ${cst.fontFamily}`; const capT = cvt.measureText("H").actualBoundingBoxAscent || parseFloat(cst.fontSize) * 0.7;   /* the title's capitals 16 px under the row */
    const rw = it && it.querySelector(":scope > .r"), rb = rw && rw.offsetHeight && getComputedStyle(rw).position !== "absolute" ? () => rw.getBoundingClientRect().bottom : null;
    for (let k = 0, m = mt; k < 4; k++) { const want = Math.max(probe(n, true) + 2 * lh, rb ? rb() + 24 + capT : -Infinity); const d = want - (probe(t, false) - ty); if (Math.abs(d) < 0.5) break; m += d; head.style.marginTop = m + "px"; }
    // under it: from the title's last baseline to the rule, the room there is between the notes' baseline and the title's capitals
    const cs = getComputedStyle(t), cv = recGrid.cv || (recGrid.cv = document.createElement("canvas").getContext("2d")); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const cap = cv.measureText("H").actualBoundingBoxAscent || parseFloat(cs.fontSize) * 0.7;
    // (01/12/2026) under a row of pills: as much room from the title's baseline down to the rule as from the pills down to its capitals
    const gap = rb ? Math.max(16, probe(t, false) - cap - rb()) : 2 * lh - cap;
    const tb = t.getBoundingClientRect().bottom; let r = null;   // the first rule under the title, wherever it lives (now #consTop's)
    for (const e of [$("consTop"), $("specs"), ...head.parentElement.children]) { if (e && e.offsetHeight && parseFloat(getComputedStyle(e).borderTopWidth) > 0 && e.getBoundingClientRect().top >= tb - 1) { r = e; break; } } if (!r) return;
    const pb = parseFloat(head.style.paddingBottom) || parseFloat(getComputedStyle(head).paddingBottom) || 0;
    const mb = parseFloat(head.style.marginBottom) || 0, need = pb + mb + gap - (r.getBoundingClientRect().top - probe(t, true));
    head.style.paddingBottom = Math.max(0, need) + "px"; head.style.marginBottom = rb && need < 0 ? need + "px" : "";   /* (01/12/2026) a margin pulls the rule up when there is more room than wanted */ };
  { let q = 0; const rg = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; try { recGrid(); } catch (e) {} }); };
    addEventListener("resize", rg); document.addEventListener("transitionend", rg); document.addEventListener("animationend", rg); }
  try { document.fonts && document.fonts.ready.then(() => { try { recGrid(); } catch (e) {} }); } catch (e) {}
  // the Buy row ends where Back does below it (28/11/2026): Buy takes the width the two icons leave
  { const fitBuy = () => { const c = document.querySelector('.botnav [data-bn="cancel"]'), bb = $("buyBtn"); if (!c || !bb || bb.hidden || !c.offsetWidth) return;
      const os = [$("copyBtn"), $("linkBtn")].filter((x) => x && x.offsetWidth), g = parseFloat(getComputedStyle(bb.parentNode).columnGap) || 4, ic = os.reduce((t, x) => t + x.getBoundingClientRect().width, 0) + g * os.length;
      // one width for both: Back's own, or the row's with Buy a little roomy, whichever is wider
      c.style.minWidth = ""; bb.style.minWidth = ""; c.style.flex = ""; bb.style.justifyContent = "";
      if (c.parentNode.querySelector(".bn-go:not([hidden]), .bn-ask:not([hidden])")) { bb.style.minWidth = Math.round(bb.getBoundingClientRect().width + 32) + "px"; bb.style.justifyContent = "center";
        c.parentNode.style.setProperty("--buy-w", Math.round(bb.getBoundingClientRect().width) + "px"); return; }   /* (30/11/2026) Back beside Start brewing, exactly as wide as Buy over it */   // Start brewing on the bar: it takes two thirds, Back one (28/11/2026); Buy keeps its roomy width
      const W = Math.round(Math.max(c.getBoundingClientRect().width, bb.getBoundingClientRect().width + 32 + ic));
      c.style.minWidth = W + "px"; c.style.flex = "0 0 auto"; bb.style.minWidth = Math.max(0, W - Math.round(ic)) + "px"; bb.style.justifyContent = "center"; };
    addEventListener("resize", fitBuy); new MutationObserver(() => requestAnimationFrame(fitBuy)).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    if ("ResizeObserver" in window) { const c = document.querySelector('.botnav [data-bn="cancel"]'); if (c) new ResizeObserver(fitBuy).observe(c); } setInterval(fitBuy, 2000); window.__fitBuy = fitBuy; }
  // the dose stepper ends where Back ends below it, or at its cell's edge when Back is wider; never narrower than its own (28/11/2026)
  // the steppers (‹ 18 g ›, ‹ 20 ›) one width (28/11/2026)
  { const fitStep = () => {}; window.__fitStep = fitStep; }   // the width is the CSS's own now (the figure's fixed room), so nothing is measured late and nothing jumps
  // Back as long as the coffee's Brew and Buy together, set the moment Brew is tapped, so it never stretches on the way in (28/11/2026)
  { const rowW = (r) => { const k = r ? [...r.children].filter((c) => c.offsetWidth) : []; if (!k.length) return 0; return Math.round(k[k.length - 1].getBoundingClientRect().right - k[0].getBoundingClientRect().left); };
    // and the steppers' › ends there too: Back, ‹ 15 g › and ‹ 22 › all as long as Brew and Buy (28/11/2026)
    const setBack = (w) => { const nav = document.querySelector(".botnav"); if (!nav || !w) return; nav.style.setProperty("--back-w", w + "px"); nav.classList.add("back-fit"); document.documentElement.style.setProperty("--step-w", w + "px"); };
    document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("#shelf .item > .r button[data-i]"); if (b) setBack(rowW(b.closest(".r"))); }, true);
    // reached another way (a scan, a link, Goccio): the open coffee's row if it shows, otherwise the first coffee's in the list
    const keep = () => { if (!document.documentElement.classList.contains("brew-in")) return; const nav = document.querySelector(".botnav"); if (!nav || nav.classList.contains("back-fit")) return;
      setBack(rowW(document.querySelector(".item.brewing > .r")) || rowW([...document.querySelectorAll("#shelf .item > .r")].find((r) => r.offsetWidth))); };
    new MutationObserver(keep).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); }
  window.brewDoneUI = (on) => { document.documentElement.classList.toggle("brew-done", !!on); const c = document.querySelector('.botnav [data-bn="cancel"]'); if (c) { if (!c.dataset.t) c.dataset.t = c.textContent; c.textContent = on ? (LANG === "it" ? "Fatto" : "Done") : c.dataset.t; } };
  document.addEventListener("click", (e) => { if (document.documentElement.classList.contains("brew-done") && e.target.closest && e.target.closest('.shelf .item .btn[data-i], #bags .btn, #bvReset, #wmBag, .botnav [data-bn="cancel"], #coffeeGo')) brewDoneUI(false); }, true);
  /* a roaster's page and an open coffee are not the search's results: the box does not go on showing the search there. It is put back,
     untouched, on returning to the list (the list itself never stopped being filtered) */
  { const a = $("askIn"), form = a && a.closest("form"), h = document.documentElement, Q = $("shelfQ"); let held = null, wasRo = false, wasBrew = false;
    const poke = () => { try { if (document.activeElement !== a) a.dispatchEvent(new Event("blur")); } catch (e) {} };
    const setQ = (v) => { if (Q.value !== v) { Q.value = v; Q.dispatchEvent(new Event("input")); } };
    const stash = (withQ) => { held = { v: a.value, fy: a.dataset.fy, done: form.classList.contains("is-done"), q: withQ ? Q.value : null }; a.value = ""; delete a.dataset.fy; form.classList.remove("is-done"); poke(); };
    const unstash = () => { const k = held; held = null; if (!k) return; a.value = k.v; if (k.fy) a.dataset.fy = k.fy; form.classList.toggle("is-done", !!k.v.trim() && k.done); poke(); return k; };
    const sync = () => { if (!a || !form) return; const ro = h.classList.contains("ro-page"), brew = h.classList.contains("brew-in");
      /* a roaster's page is its own place: the search that led there is put aside (box and list), so the page shows all that roaster's coffees
         and a search made there looks among them. Leaving drops that search and brings the earlier one back */
      if (ro && !wasRo) { if (!held) stash(true); else if (held.q === null) held.q = Q.value; setQ(""); }
      else if (!ro && wasRo) { const k = unstash(); if (!brew) { a.value = k ? k.v : ""; if (!k || !k.v.trim()) form.classList.remove("is-done"); setQ(k && k.q !== null ? k.q : ""); poke(); } }
      /* an open coffee only empties the box; the list behind it stays as it was */
      else if (brew && !wasBrew && !ro) { if (!held && a.value.trim() && document.activeElement !== a) stash(false); }
      else if (!brew && wasBrew && !ro) { if (held && !a.value.trim() && Q.value.trim()) unstash(); else held = null; }
      wasRo = ro; wasBrew = brew; };
    if (a && form) new MutationObserver(sync).observe(h, { attributes: true, attributeFilter: ["class"] }); }
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest(".ro-back-q"); if (!a) return; e.preventDefault();
    $("roBack").click(); });   /* the way out of a roaster's page offered with its search results */
  new MutationObserver(() => { try { window.__searchHint && window.__searchHint(); } catch (e) {} }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });   // the box's count follows the page it is on
  const mineOn = () => { if (document.documentElement.classList.contains("mine")) return; document.documentElement.classList.add("mine"); };   /* for this visit only: the next one starts without it again */
  /* and away again once back at the list or the opening screen, unless a coffee of your own has its recipe out */
  const mineOff = () => { const h = document.documentElement; if (h.classList.contains("mine") && !h.classList.contains("brew-in") && $("recipe").hidden) h.classList.remove("mine"); };
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest('.botnav [data-bn="shelves"], .botnav [data-bn="cancel"], #suFind')) setTimeout(mineOff, 700); });
  let mineY = 0; addEventListener("scroll", () => { const y = scrollY; if (y < 60 && mineY >= 60) mineOff(); mineY = y; }, { passive: true });   /* scrolled back up to the opening screen */
  try { localStorage.removeItem("mine"); } catch (e) {}
  if (/^#(?:coffee|r=|recipe)/.test(location.hash)) mineOn();
  
  /* the bottom bar is a way between sections: with one section to show there is nowhere to go, and no bar */
  const navSync = () => { const n = document.querySelector(".botnav"); if (!n) return; const on = [...n.querySelectorAll(".chip")].filter((c) => !c.hidden && getComputedStyle(c).display !== "none").length >= 2 || document.documentElement.classList.contains("brew-in") ;
    if (document.documentElement.classList.contains("nav-off") === on) document.documentElement.classList.toggle("nav-off", !on); };
  document.addEventListener("click", () => { setTimeout(navSync, 0); setTimeout(navSync, 400); });   /* and after any tap, should a change slip past the observers */
  // once a frame, before it is painted (28/11/2026): run at every change of the page's classes it made the phone work out all the styles eight times as the page opened
  let navQ = 0; const navSoon = () => { if (!navQ) navQ = requestAnimationFrame(() => { navQ = 0; navSync(); }); };
  navSync(); new MutationObserver(navSoon).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(navSoon).observe(document.querySelector(".botnav"), { attributes: true, subtree: true, attributeFilter: ["hidden", "class"] });
  new MutationObserver(() => setTimeout(() => { if (!$("recipe").hidden && !document.documentElement.classList.contains("brew-in")) mineOn(); }, 60)).observe($("recipe"), { attributes: true, attributeFilter: ["hidden"] });   /* a recipe for your own coffee (a scan, a link, a bag): not for a coffee opened in the list */
  document.addEventListener("click", (e) => { const t = e.target.closest && e.target.closest("#wmBag, #suBag, #bags .btn"); if (t && !(t.id === "wmBag" && e.isTrusted && !DESK && window.__scanBag)) mineOn(); }, true);
  // "Scan a bag" does what it says: on a phone, a tap opens the camera on the bag (27/11/2026: it used to drop you at a text box with
  // the scan button further down). On a computer there's no camera to point, so it goes to the box, where you can type what the
  // bag says (its Scan pill shows the QR code for your phone). The page's own jumps to the box (.click() from code) never open the camera
  // on a computer too (28/11/2026): the bag's scan itself, the QR that opens it on your phone, never a scroll down to a text box
  // (29/11/2026) on a phone, Scan a bag opens the camera straight away: no jump to the typing box first. The box shows up only
  // with something to show (the reading to check, or why it couldn't read)
  const openBag = (scan) => { if (scan && !DESK && window.__scanBag) { try { window.__scanBag(); } catch (e) {} return; } mineOn(); if (scan && DESK && $("scanBtn")) { $("scanBtn").click(); return; } if (!$("coffeeIn").value.trim()) $("coffeeIn").placeholder = LANG === "it" ? "Cosa dice il sacchetto: XYZ Roastery, Etiopia, lavato, tostatura chiara" : "What the bag says: XYZ Roastery, Ethiopia, washed, light roast"; jumpTo($("coffee"));
    if (scan && !DESK && window.__scanBag) { setTimeout(() => { try { window.__scanBag(); } catch (e) {} }, 60); return; }
    setTimeout(() => { try { $("coffeeIn").focus({ preventScroll: true }); } catch (e) {} }, 500); };
  if ($("wmBag")) $("wmBag").onclick = (e) => openBag(!!(e && e.isTrusted));
  window.__openBagScan = () => openBag(true);   // the small Scan a bag pill in the bar: the camera straight away, never a scroll down to the box (30/11/2026)
  // the bag card goes once you type something else, open a coffee from the list or scan again (29/11/2026)
  { const off = () => document.documentElement.classList.remove("bag-read"); const ci = $("coffeeIn"); if (ci) ci.addEventListener("input", (e) => { if (e.isTrusted) off(); });
    document.addEventListener("click", (e) => { if (e.isTrusted && e.target.closest && e.target.closest("#shelf .item .btn[data-i], #bags .btn, #wmBag, #suBag, #scanBtn")) off(); }, true); }
  // the two buttons exactly as far from the count's baseline as from the capitals of the text under the photo, in every browser:
  // measured from the letters themselves (a probe on each baseline, the font's own cap height), not from line boxes
  (function evenCtas() {
    const live = $("wmLive"), ctas = document.querySelector(".wm-more .wm-ctas"), lede = document.querySelector(".wm-screen + .hero-row .lede"), row = document.querySelector(".wm-screen + .hero-row");
    if (!live || !ctas || !lede || !row) return;
    const cv = document.createElement("canvas").getContext("2d");
    const base = (el, end) => { const p = document.createElement("span"); p.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      end ? el.appendChild(p) : el.prepend(p); const y = p.getBoundingClientRect().bottom; p.remove(); return y; };
    const fit = () => { if (ctas.nextElementSibling) { row.style.marginTop = ""; return; }   // the buttons are no longer the last thing on the first screen: the row under it keeps its own margin
      if (live.hidden || !live.offsetHeight) return; row.style.marginTop = "";
      const cs = getComputedStyle(lede); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const cap = cv.measureText("H").actualBoundingBoxAscent;
      const r = ctas.getBoundingClientRect(), above = r.top - base(live.lastElementChild || live, true), below = (base(lede, false) - cap) - r.bottom;
      const d = Math.round((above - below) * 2) / 2; if (Math.abs(d) >= 0.5) row.style.marginTop = (parseFloat(getComputedStyle(row).marginTop) + d) + "px"; };
    fit(); addEventListener("resize", fit); if (document.fonts) document.fonts.ready.then(fit);
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(live);
    [600, 1500, 3000].forEach((t) => setTimeout(fit, t)); })();   // the count arrives late (no observer on it: the probe would set it off)
  (function fitMark() {
    // Goccio is set at a size from the page's golden scale (15, 24, 39, 63, 102, 165, 267, 432): the biggest that fits between the page margins, with its letters' own ink, centred across the photo by that ink and
    // sitting at its foot, as far above the bottom as from either side (the font's spacing and the line box don't count)
    const w = $("wm"), p = w && w.parentElement, scr = p && p.parentElement; if (!scr) return;
    const cv = document.createElement("canvas").getContext("2d");
    const fitNow = () => {
      // measured without the wordmark's own nudge onto the tagline (wmFit's translate, put back at the end): the two used to feed each other,
      // so each one moved Goccio a little more on every load and resize (28/11/2026: the refresh jump)
      const pt0 = p.style.translate; p.style.translate = "";
      try { fit0(); } finally { p.style.translate = pt0; } };
    // the later calls (the list, the count, the fonts, a resize) wait for the next frame and run once there, before it paints (28/11/2026):
    // each call made the phone lay out the whole half-built page on the spot, about 70 ms a time on a slow one
    let fitQ = 0; const fitSoon = () => { if (!fitQ) fitQ = requestAnimationFrame(() => { fitQ = 0; fitNow(); }); };
    const fit0 = () => { if (!scr.getClientRects().length || !scr.offsetHeight) return; if (window.__heroLocked && window.__heroLocked()) return;   /* (30/11/2026) hidden behind a page in the page: left as it is, not wiped (it came back 90 px high for a frame or two) */
      w.style.transform = ""; const cs = getComputedStyle(w), ss = getComputedStyle(scr);
      cv.font = `${cs.fontWeight} 100px ${cs.fontFamily}`; const m = cv.measureText(w.textContent);
      const room = scr.clientWidth - parseFloat(ss.paddingLeft) - parseFloat(ss.paddingRight);
      const ls = parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize) || 0, gaps = w.textContent.length - 1;   // the tracking, as a share of the size
      const ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight + ls * 100 * gaps; if (!ink || !room) return;
      const SC = [39, 63, 102, 165, 267, 432, 699], nm = document.querySelector("#shelf .item .name, .shelf .item .name");
      // never more than two golden steps above the page's biggest words (a coffee's name: 39 on a phone gives 102, 63 on a computer gives 165), as on a phone
      const big = nm ? parseFloat(getComputedStyle(nm).fontSize) : (innerWidth >= 1000 ? 63 : 39), cap = SC[Math.min(SC.length - 1, (SC.findIndex((x) => x >= big - 0.5) + 1 || 1) + 1)];
      const fitS = 100 * room / ink, size = Math.min(cap, SC.filter((x) => x <= fitS).pop() || fitS), k = size / 100; p.style.fontSize = size.toFixed(2) + "px";
      const pr = document.createElement("span"); pr.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline"; w.prepend(pr);
      const o = pr.getBoundingClientRect(); pr.remove();
      const L = o.left - m.actualBoundingBoxLeft * k, R = o.left + (m.actualBoundingBoxRight + ls * 100 * gaps) * k;
      const T = o.bottom - m.actualBoundingBoxAscent * k, B = o.bottom + m.actualBoundingBoxDescent * k, sr = scr.getBoundingClientRect();
      const gap = (sr.width - (R - L)) / 2;   // the room left and right of the letters: the same room under them, at the foot of the photo
      const more = scr.querySelector(".wm-more"), tg = more && more.querySelector(".wm-tagline"), ct = more && more.querySelector(".wm-ctas"), ld = more && more.querySelector(".wm-lead"), far = ct && ld ? ld.getBoundingClientRect().top - ct.getBoundingClientRect().bottom : 0,
        lb = far > 4 ? far : tg ? parseFloat(getComputedStyle(tg).marginBottom) || 14 : 14, foot = more ? more.getBoundingClientRect().top - lb : sr.bottom - gap;   // as far over the tagline as the two buttons are over the text under them (20 px): set in the one place that puts the name, so it is there from the first frame
      w.style.transform = `translate(${(sr.left + sr.width / 2 - (L + R) / 2).toFixed(2)}px, ${(foot - B).toFixed(2)}px)`; };
    const fit = fitSoon; fitNow(); addEventListener("resize", fit); window.__wmFit = fitNow;
    { const sh = document.getElementById("shelf"); if (sh && "MutationObserver" in window) { const mo = new MutationObserver(() => { if (sh.querySelector(".item .name")) { mo.disconnect(); fit(); } }); mo.observe(sh, { childList: true, subtree: true }); } }   // the coffees' names set the cap: fit again once they're in
    { const more = scr.querySelector(".wm-more"); if (more && "ResizeObserver" in window) new ResizeObserver(() => fit()).observe(more); }   // the count arrives late
    if (document.fonts) { document.fonts.load('100px "ALT Riviera Regular"').then(fit).catch(() => {}); document.fonts.ready.then(fit); }
  })();
  // Buy as long as Back under it (28/11/2026), whatever set Back's length: measured from Back itself, whenever it changes
  { const sync = () => { const bk = document.querySelector('.botnav [data-bn="cancel"]'), w = bk && bk.offsetParent ? Math.round(bk.getBoundingClientRect().width) : 0;
      if (w) document.documentElement.style.setProperty("--buy-w", w + "px"); else document.documentElement.style.removeProperty("--buy-w"); };
    const go = () => { const bk = document.querySelector('.botnav [data-bn="cancel"]'); if (!bk) return setTimeout(go, 500); sync(); if ("ResizeObserver" in window) new ResizeObserver(sync).observe(bk); addEventListener("resize", sync, { passive: true }); };
    go(); }
  // the wordmark animation. One animation for the big wordmark and the header's name,
  // the same timing and curve, each to its exact width. The wordmark plays once the page shows and each time you scroll back
  // up to it; the header's name each time it appears in the bar
  const ABC_STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const abcShut = (el) => { if (!el || ABC_STILL) return; clearTimeout(el._abcT); abcChars(el); el.querySelectorAll(".r").forEach((r) => { r.style.transition = "none"; r.style.maxWidth = "0px"; r.style.overflow = "hidden"; r.style.opacity = "1"; }); el.querySelectorAll(".r .ch").forEach((c) => { c.style.transition = "none"; c.style.opacity = "0"; }); };
  // two steps: A, B and C slide apart to where they will sit, then the missing letters fade in, one after another, in reading order
  const abcChars = (el) => el.querySelectorAll(".r").forEach((r) => { if (!r.querySelector(".ch")) r.innerHTML = [...r.textContent].map((c) => `<span class="ch">${c}</span>`).join(""); });
  function abcOpen(el) {
    if (!el || ABC_STILL) return; abcChars(el); const rs = [...el.querySelectorAll(".r")], chs = [...el.querySelectorAll(".r .ch")];
    clearTimeout(el._abcT);
    rs.forEach((r) => { r.style.transition = "none"; r.style.maxWidth = "none"; r.style.overflow = "hidden"; r.style.opacity = "1"; });
    const ws = rs.map((r) => r.getBoundingClientRect().width);
    if (!ws.some(Boolean)) { rs.forEach((r) => { r.style.overflow = "visible"; }); chs.forEach((c) => { c.style.transition = "none"; c.style.opacity = "1"; }); return; }
    rs.forEach((r) => { r.style.maxWidth = "0px"; }); chs.forEach((c) => { c.style.transition = "none"; c.style.opacity = "0"; }); void el.offsetWidth;
    // 1. the gaps open: A, B and C move apart (1 s)
    rs.forEach((r, i) => { r.style.transition = "max-width 1s cubic-bezier(.65,0,.35,1) .45s"; r.style.maxWidth = ws[i] + "px"; });
    // 2. a breath with A, B and C in place (.5 s), then typed, in order: A Bag (long pause) to (short pause) a Cup
    const seq = [...el.querySelectorAll(".i, .k, .r .ch")], at = new Map(); let full = "";
    seq.forEach((n) => { if (n.classList.contains("ch")) at.set(full.length, n); full += n.textContent; });
    // one even typing beat for every letter of a word being typed (a letter already in place, like the C of Cup, still takes its beat)
    const wid = []; let w = 0; for (let k = 0; k < full.length; k++) { if (full[k] === " ") wid[k] = 0; else { if (!k || full[k - 1] === " ") w++; wid[k] = w; } }
    const live = new Set([...at.keys()].map((k) => wid[k]).filter(Boolean));
    const STEP = 0.075, PAUSE = { 2: 0.8 }; let t = 1.95;   // A Bag (a pause) to a Cup
    for (let k = 0; k < full.length; k++) {
      const c = at.get(k);
      if (c) { c.style.transition = `opacity .18s ease ${t.toFixed(3)}s`; c.style.opacity = "1"; t += STEP; }
      else if (live.has(wid[k])) t += STEP;
      if (wid[k] && live.has(wid[k]) && (k + 1 === full.length || full[k + 1] === " ")) t += PAUSE[wid[k]] || 0;
    }
    el._abcT = setTimeout(() => rs.forEach((r) => { r.style.maxWidth = "none"; r.style.overflow = "visible"; }), 1500);   // whole again: nothing clipped (the p of Cup), and a resize keeps it right
  }
  (function abcMark() {
    const w = $("wm"), m = document.querySelector(".mark.abc"); if (!w || ABC_STILL) return;
    abcShut(w); abcShut(m);   // start shut, so the first thing seen is ABC
    const go = () => { if (document.documentElement.classList.contains("wait")) return setTimeout(go, 80); abcOpen(w); };
    go();   // once a visit: back at the top later, the name is simply there in full
    // the header's short name; a tap opens it out. Back when it leaves the bar
    if (m) { m.style.cursor = "pointer"; m.setAttribute("role", "button"); m.tabIndex = 0;
      const tap = () => { if (!m._open) { m._open = true; abcOpen(m); } };
      m.addEventListener("click", tap); m.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
      new MutationObserver(() => { if (!document.body.classList.contains("mark-on")) setTimeout(() => { if (!document.body.classList.contains("mark-on")) { m._open = false; abcShut(m); } }, 260); })
        .observe(document.body, { attributes: true, attributeFilter: ["class"] }); }
  })();
  (function heroLoop() {
    const scenes = [...document.querySelectorAll("#stage .scene")];
    // Nov 2026: the desktop intro no longer cycles (Love coffee?, the count, roasters, brewers, timer, Pour. Taste. Tweak.): it's the one headline, calm like the phone
    if (scenes.length < 2) return;
    const HOLD = [2200, 2400, 2900, 4600, 3400, 2900, 4800, 3400, 5200];
    if (!scenes.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = scenes.length - 1, timer = null, visible = true;
    const prep = (el) => {
      if (el.id === "sceneStat") {
        const n = shelf.length, roasters = new Set(shelf.map((x) => x.roaster)).size;
        $("statS").textContent = roasters ? `From ${roasters} roasters.` : "From near and far.";
        const to = n || 1000, t0 = performance.now();
        const step = (t) => { const k = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - k, 4);
          $("statN").textContent = Math.round(to * e).toLocaleString("en-GB"); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }
      if (el.id === "sceneGrind") {   // the clock runs up to a V60's 3:15, then flips through the other brewers' times
        const T = 195, t0 = performance.now(), mm = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`;
        // the clock's hands follow the time shown: 3:15 puts the long hand at a quarter turn past three full turns
        // always forward, never more than a turn per change, so a jump to 18 h doesn't spin it wildly
        let hs = 0, hm = 0;
        const fwd = (cur, to) => cur + (((to - cur) % 360) + 360) % 360;
        const hands = () => { const x = $("gT").textContent.trim(), h = /h$/.test(x) ? parseFloat(x) * 3600 : x.split(":").reduce((a, v) => a * 60 + Number(v), 0);
          const svg = el.querySelector(".doodle"); if (!svg || !isFinite(h)) return;
          hs = fwd(hs, h * 6); hm = fwd(hm, h / 10); svg.style.setProperty("--s", hs + "deg"); svg.style.setProperty("--m", hm + "deg"); };
        const LAP = [["AeroPress", "3:00"], ["Origami", "2:40"], ["Kalita Wave", "3:30"], ["Clever Dripper", "4:00"], ["Chemex", "4:30"], ["Bialetti Moka Express", "5:00"], ["French Press", "12:00"], ["Cold Brew", "18 h"]];
        const step = (t) => { const b = Math.min(1, Math.max(0, (t - t0 - 250) / 1300)), e = 1 - Math.pow(1 - b, 3);
          if (!el.classList.contains("on")) return;
          if (b < 1) { $("gT").textContent = mm(Math.round(T * e)); hands(); requestAnimationFrame(step); return; }
          const k = Math.floor((t - t0 - 1850) / 450);
          if (k >= 0 && k < LAP.length) { $("gB").textContent = LAP[k][0]; $("gT").textContent = LAP[k][1]; hands(); }
          if (k < LAP.length) requestAnimationFrame(step); };
        $("gB").textContent = "V60"; $("gT").textContent = "0:00"; { const svg = el.querySelector(".doodle"); if (svg) { svg.style.setProperty("--s", "0deg"); svg.style.setProperty("--m", "0deg"); } } requestAnimationFrame(step);
      }
      if (el.id === "sceneJust") {   // only the newest coffee on the list, word by word like the other lines
        // the three newest, one roaster each, each line coming in after the one before
        const seen = new Set(), three = [...shelf].sort((a, b) => (b.published || b.found || "").localeCompare(a.published || a.found || ""))
          .filter((c) => !/\b\d{1,2}:\d{2}\b/.test(c.name) && !seen.has(c.roaster) && seen.add(c.roaster)).slice(0, 3);   // a lot number written as a time ("Auction 16:00") reads like a clock
        $("justLn").innerHTML = (three.length ? three : [{ name: "Fresh every day", roaster: "" }]).map((c, k) =>
          `<span class="ln">${`${calm(c.name)}${c.roaster ? ", " + c.roaster : ""}.`.split(/\s+/).map((w, j) => `<span class="w" style="--i:${4 + k * 6 + j * 0.4}">${esc(w)}</span>`).join(" ")}</span>`).join("");
        // the big desktop size: keep as many of the three as fit the stage, newest first
        { const lns = () => [...$("justLn").querySelectorAll(".ln")]; const over = () => { const l = lns().pop(); if (!l) return false; const b = l.getBoundingClientRect(), e = el.getBoundingClientRect(); return b.bottom > e.bottom + 1 || b.right > e.right + 1; };   // past the foot, or wrapped into a second column
          while (lns().length > 1 && over()) lns().pop().remove(); }
      }
      if (el.id === "sceneIsland") {
        // the five newest, one per roaster so the stack shows five different shops
        const seen = new Set(), newest = [...shelf].sort((a, b) => (b.published || b.found || "").localeCompare(a.published || a.found || ""))
          .filter((c) => !seen.has(c.roaster) && seen.add(c.roaster)).slice(0, 5);
        $("islStack").innerHTML = newest.map((c, k) => { const o = (c.origin || "").split(" / ")[0];
          return `<div class="island k${k}" style="--k:${k}">${k === 0 ? '<span class="isl-lbl">Just in</span>' : ""}<span class="isl-body"><span class="isl-dot" data-o="${esc(o)}"></span><b>${esc([c.name, o].filter(Boolean).join(", "))}</b><span class="isl-who">${esc(c.roaster)}</span></span></div>`; }).join("");
      }
    };
    const show = (k) => scenes.forEach((el, j) => { if (j === k && !el.classList.contains("on")) prep(el); el.classList.toggle("on", j === k); });
    if (window.__noHeroLoop) { window.__heroShow = show; return; }   // screenshot tests step through the scenes by hand
    const next = () => { i = (i + 1) % scenes.length; show(i); timer = setTimeout(tick, HOLD[i]); };
    const tick = () => { if (visible && !document.hidden) next(); else timer = setTimeout(tick, 600); };
    timer = setTimeout(() => { i = -1; tick(); }, 3000);
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe($("stage"));
  })();

