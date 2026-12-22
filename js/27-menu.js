  const shared = readShared();
  renderTaste(); fitChoices(); workOut(); renderJournal(); renderShelfR(); renderShelfF(); renderShelfV(); try { if (shelfY && !fyProfile()) { shelfY = false; fySave(); } } catch (e) {} renderShelfO(); loadShelf();   // For you kept from last time only if it can work
  // a refresh lands where you were: the section you were in and how far into it, kept for this tab only.
  // Measured from the section, not the page top, so the coffee list loading in above doesn't push you off
  (function keepPlace() {
    try { history.scrollRestoration = "manual"; } catch (e) {}
    const KEY = "v60.place", all = () => [...document.querySelectorAll("main > section, footer")];
    const save = () => { const y = window.scrollY; let at = null;
      all().forEach((el, i) => { if (el.hidden || !el.offsetHeight) return; const t = el.getBoundingClientRect().top + y; if (t <= y + 1) at = { i, o: y - t }; });
      try { sessionStorage.setItem(KEY, JSON.stringify({ y, ...(at || {}) })); } catch (e) {} };
    let st = 0; addEventListener("scroll", () => { clearTimeout(st); st = setTimeout(save, 150); }, { passive: true });
    addEventListener("pagehide", save);
    const nav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0] || {}).type;
    if (shared || location.hash || (nav !== "reload" && nav !== "back_forward")) return;
    let p; try { p = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!p) return;
    /* (02/12/2026) "Just refreshed the page scrolled down. Little Goccio should be there, not scroll in laterally, appear after a short delay":
       while the page is being put back where you were, the top bar is worked out from where you are going to be, not from the top of the
       page it passes through, and nothing in it slides or fades: it is simply as it will be (html.landing, window.__landY) */
    const HL = document.documentElement, land = (on) => { if (on) { window.__landY = p.y; HL.classList.add("landing"); } else if (window.__landY != null) { window.__landY = null; HL.classList.remove("landing"); requestAnimationFrame(() => { try { window.__setTop && window.__setTop(); } catch (e) {} }); } };
    if (p.y > 0) { land(true); setTimeout(() => land(false), 3200); }
    let stop = false; const quit = () => { stop = true; land(false); };
    ["wheel", "touchstart", "keydown", "pointerdown", "click"].forEach((ev) => addEventListener(ev, quit, { once: true, passive: true, capture: true }));   /* (22/12/2026) a screen reader's tap is a click alone: the page went back to the top from the coffee just picked */
    const put = () => { if (stop) return; const el = all()[p.i], html = document.documentElement;
      const y = el && !el.hidden && el.offsetHeight ? el.getBoundingClientRect().top + window.scrollY + p.o : p.y;
      const sb = html.style.scrollBehavior; html.style.scrollBehavior = "auto"; window.scrollTo(0, Math.round(y)); html.style.scrollBehavior = sb; };
    [0, 60, 200, 450, 800, 1300, 2000, 2800].forEach((ms) => setTimeout(put, ms));
  })();

  if (/[?&]scantest\b/.test(location.search)) window.__words = () => ({ mw: whyMethod(recipe), why: whyNumbers(recipe), warn: notesFor(recipe), how: howTo(recipe), pours: pourLines(recipe), dial: dialLines(recipe), expect: expectCup(recipe), opts: methodOpts() }), window.__set = (st) => { Object.assign(state, st); if (st && st.method && st.method !== "best") state.methodFor = cofKey(); fitChoices(); return workOut(); };   // tests: any recipe
  // the live dot: each ring leaves after a random wait (sometimes two in quick succession), at a random size and speed, so it never repeats
  (function liveRing() { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // the antenna: a ring leaves the dot as the count arrives, then again every now and then (6 to 14 s apart, sometimes two close
    // together, never the same size or speed twice), only while the dot is on screen and the page is in front
    const ring = (d) => { const r = document.createElement("i"); r.className = "lr"; r.style.setProperty("--d", (1.3 + Math.random() * 0.7).toFixed(2) + "s"); r.style.setProperty("--s", (2.8 + Math.random() * 1.2).toFixed(2));
      r.addEventListener("animationend", () => r.remove()); d.appendChild(r); };
    const seen = (d) => { if (!d.offsetParent) return false; const b = d.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
    let first = false, tries = 0;
    const fire = () => { let any = false;
      if (!document.hidden) document.querySelectorAll(".live-dot").forEach((d) => { if (!seen(d)) return; any = true; ring(d); if (first && Math.random() < 0.3) setTimeout(() => ring(d), 420); });
      if (any) first = true;
      if (!first) { if (++tries < 40) setTimeout(fire, 500); return; }   // the count arrives with the list: wait for the dot
      setTimeout(fire, 6000 + Math.random() * 8000); };
    setTimeout(fire, 600); })();
  { const g = $("bagEmptyGo"); if (g) g.onclick = (e) => { e.preventDefault(); if (location.hash === "#bags") location.hash = ""; setTimeout(() => jumpTo($("shelves")), 140); }; }
  // a + that opens the rest of a list says how many are behind it ("+6"); a bare + is kept for adding something
  function plusN(n) { return n > 0 ? `<span class="pn">+ ${n}</span>` : `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2v8M2 6h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`; }
  var PN_PLUS = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2v8M2 6h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      PN_MINUS = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
