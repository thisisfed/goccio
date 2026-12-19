  // ---------- appearance: Dark (the default), Light (a pale crema) or Auto (light by day, dark from sunset, where you are) ----------
  const THEMES = ["dark", "light", "auto"], THEME_LBL = { light: "Light", dark: "Dark", auto: "Auto" };
  // one icon each: half-filled circle for Auto (follows the sun), a sun for Light, a moon for Dark
  const IC = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const THEME_IC = {   // (30/11/2026) every pictogram in the bar drawn 1.5 px wide, in ink: the +, Scan a bag, the moon, the bookmark
    auto: IC('<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>'),
    light: IC('<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    dark: IC('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
  };
  const sysDark = matchMedia("(prefers-color-scheme: dark)");
  // Auto follows the sun where you are: light from sunrise, dark from sunset, switching by itself at the moment it happens.
  // Where you are is the rough town Cloudflare already knows (/api/where, asked once a day, kept on this device); until it's
  // known, Auto follows daylight worked out from the time zone (29/11/2026; it followed the phone's setting, dark at 10am)
  const sunPlace = () => { try { const p = JSON.parse(localStorage.getItem("v60.sun") || "null"); return p && p.la != null && p.lo != null ? p : null; } catch (e) { return null; } };
  // (29/11/2026) until the town is known, daylight is worked out from the time zone (window.__autoDark), not the phone's own dark setting
  // (06/12/2026) "follow the user's phone or laptop settings": Auto is the device's own light or dark setting again, not sunrise and sunset
  const autoDark = () => sysDark.matches;
  let sunT = 0;
  const sunWatch = () => { clearTimeout(sunT); if (theme !== "auto") return; const p = sunPlace(), s0 = p && window.__sun ? window.__sun(p.la, p.lo) : null;
    const mins = s0 && s0.next != null ? Math.min(s0.next + 0.5, 30) : 10; sunT = setTimeout(() => { if (theme === "auto") applyTheme("auto"); sunWatch(); }, mins * 60000); };   // looked at again at sunrise or sunset, and every half hour anyway
  const sunFetch = () => { const p = sunPlace(); if (p && Date.now() - (p.at || 0) < 864e5) return;
    fetch("/api/where", { cache: "no-store" }).then((r) => r.json()).then((w) => { if (w && w.la != null && w.lo != null) { try { localStorage.setItem("v60.sun", JSON.stringify({ la: w.la, lo: w.lo, at: Date.now() })); } catch (e) {} if (theme === "auto") { applyTheme("auto"); sunWatch(); } } }).catch(() => {}); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && theme === "auto") applyTheme("auto"); });
  function applyTheme(t) {
    const root = document.documentElement;
    // Auto sets the same light/dark mark as picking it by hand (from the phone's setting, and again when that changes), so every rule for one look applies
    const dark = t === "auto" ? autoDark() : t !== "light";   /* (11/12/2026) dark and light again, after a morning of dark only */
    // (01/12/2026) a swap of look is one instant for the whole page: no fade anywhere for two frames, so the hero (and anything else
    // with a colour transition: Safari kept one on the hero) never trails behind
    const want = dark ? "dark" : "light", change = root.getAttribute("data-theme") !== want;
    /* (02/12/2026) "Can the switch from dark to light and light to dark happen in realtime real slow real beautifully?": once the page is
       up, a change of look (sunset or sunrise where you are, the phone's own setting, a tap) is one slow cross-fade of the whole screen,
       the old look dissolving into the new over 2.4 s, as one picture so nothing trails. Reduce Motion, or a browser without it: at once */
    if (change && !root.classList.contains("hero-fade") && document.startViewTransition && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("theme-slow");
      try { const vt = document.startViewTransition(() => { root.setAttribute("data-theme", want); });
        vt.finished.finally(() => root.classList.remove("theme-slow")); } catch (e) { root.setAttribute("data-theme", want); root.classList.remove("theme-slow"); }
    } else {
      if (change && !root.classList.contains("hero-fade")) { root.classList.add("theme-swap"); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-swap"))); }
      root.setAttribute("data-theme", want); }
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", dark ? "#000000" : "#ffffff"));
    // the button shows the look you're in (a moon, a sun, or the half circle for Auto); a tap moves on to the next
    const nx = THEMES[(THEMES.indexOf(t) + 1) % THEMES.length];
    if ($("themeBtn")) { $("themeBtn").innerHTML = THEME_IC[t] || THEME_IC.dark; $("themeBtn").setAttribute("aria-label", `Appearance: ${THEME_LBL[t]}. Tap for ${THEME_LBL[nx]}.`); }
  }
  let theme = "auto";
  try { sysDark.addEventListener("change", () => { if (theme === "auto") applyTheme("auto"); }); } catch (e) {}   // the device switches (by hand, or its own sunset schedule): the page follows at once
  window.__theme = { get: () => theme, set: (t) => { theme = t; try { localStorage.setItem("v60.theme", t); } catch (e) {} applyTheme(t); } };   // Goccio's laser flips the look and puts it back
  // IT / EN: kept on this device, and the page reloads in the other language
  /* (19/12/2026) "the /it links stay Italian": in Italian the G, About, Get listed and Privacy keep to /it/ (Methods and the coffee pages are English only) */
  if (LANG === "it") { const toIt = (e) => { const x = e.target.closest && e.target.closest('a[href="/"], a[href^="/#"]'); if (x && x.id !== "langLink") x.setAttribute("href", "/it" + x.getAttribute("href")); };   /* as they are tapped: cards drawn later have them too */
    document.addEventListener("pointerdown", toIt, true); document.addEventListener("click", toIt, true); document.addEventListener("focusin", toIt, true); }
  if ($("langLink")) { const a = $("langLink"); if (LANG === "it") { a.textContent = "English"; a.lang = "en"; a.href = "/"; a.setAttribute("aria-label", "English"); a.title = "English"; }   /* (05/12/2026) the other language as its flag, in one pill */
    a.onclick = (e) => { e.preventDefault(); try { localStorage.setItem("v60.lang", LANG === "it" ? "en" : "it"); } catch (x) {} location.href = (LANG === "it" ? "/" : "/it/") + location.search; }; }
  if ($("langBtn")) { const b = $("langBtn"); if (LANG === "it") { b.textContent = "EN"; b.lang = "en"; b.setAttribute("aria-label", "English"); }
    const langT = b.textContent, langL = b.getAttribute("aria-label");
    b.onclick = () => { if (b.classList.contains("as-scan")) { if (window.__openBagScan) window.__openBagScan(); else { const w = $("wmBag"); if (w) w.click(); } return; }
      try { localStorage.setItem("v60.lang", LANG === "it" ? "en" : "it"); } catch (e) {}
      location.href = (LANG === "it" ? "/" : "/it/") + location.search + location.hash; };   // each language at its own address
    // (30/11/2026) once the hero's Scan a bag has scrolled away, the language pill becomes Scan a bag, so the camera is one tap away anywhere
    const plus = $("toolsBtn"), still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector(".top").classList.contains("tools-open") || document.documentElement.classList.contains("wait");
    const liquid = (k) => { if (!plus) return; plus.classList.remove("spit", "gulp"); void plus.offsetWidth; plus.classList.add(k); };
    // (30/11/2026) every time the big Scan a bag has gone up behind the top bar (or isn't on the page at all), the small one is in the bar:
    // worked out from where things are, on every scroll, resize and change of view, not only when an observer happens to fire
    const wb = $("wmBag"); if (wb) { const scanPast = () => { const r = wb.getBoundingClientRect(), t = document.querySelector(".top"), tb = t ? t.getBoundingClientRect().bottom : 56;
        const dy = window.__landY != null ? Math.max(0, window.__landY - scrollY) : 0;   /* (02/12/2026) on a refresh: as it will be once the page is back where you were */
        return !r.height || !wb.offsetParent || r.bottom - dy <= tb + 1; };
      const scanSet = (past) => {
      if (past === (b.classList.contains("as-scan") && !b.classList.contains("sc-in"))) return;
      if (!past && !still()) { try { const pr = plus.getBoundingClientRect(), br = b.getBoundingClientRect(); b.style.setProperty("--to-plus", (pr.left + pr.width / 2 - (br.left + br.width / 2)) + "px"); } catch (e) {}
        try { const H = document.documentElement, cs = getComputedStyle(H), cur = parseFloat(cs.getPropertyValue("--nav-w")) || 0, g = parseFloat(cs.getPropertyValue("--nav-gap")) || 8;
          if (cur && b.offsetWidth) H.style.setProperty("--nav-w", Math.max(0, cur - b.offsetWidth - g) + "px"); } catch (e) {}   /* (30/11/2026) the search box grows into the room as the pill leaves, at once, not after */
        b.classList.remove("sc-out"); b.classList.add("sc-in"); setTimeout(() => liquid("gulp"), 300);
        const done = () => { b.removeEventListener("animationend", done); if (!b.classList.contains("sc-in")) return; b.classList.remove("sc-in", "as-scan"); b.textContent = langT; b.lang = LANG === "it" ? "en" : "it"; b.setAttribute("aria-label", langL); window.__setTop && window.__setTop(); };
        b.addEventListener("animationend", done); setTimeout(done, 640); return; }
      b.classList.remove("sc-in"); b.classList.toggle("as-scan", past);
      if (past && !still()) { b.classList.remove("sc-out"); void b.offsetWidth; b.classList.add("sc-out"); liquid("spit"); setTimeout(() => b.classList.remove("sc-out"), 900); }
      if (past) { b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/></svg>`; b.removeAttribute("lang"); b.setAttribute("aria-label", LANG === "it" ? "Leggi un sacchetto" : "Scan a bag"); }
      else { b.textContent = langT; b.lang = LANG === "it" ? "en" : "it"; b.setAttribute("aria-label", langL); }
      requestAnimationFrame(() => window.__setTop && window.__setTop()); };
      let raf = 0; const chk = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const ps = scanPast(); scanSet(false);   /* (06/12/2026) "Remove bag scan from top bar": Scan a bag is still a beta, so it stays in the hero only */ window.__scanPast = ps; document.dispatchEvent(new CustomEvent("scanpast", { detail: ps })); }); };
      addEventListener("scroll", chk, { passive: true }); addEventListener("resize", chk); setInterval(chk, 700);
      new MutationObserver(chk).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); chk(); } }
  if ($("themeBtn")) $("themeBtn").onclick = () => { theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]; try { localStorage.setItem("v60.theme", theme); } catch (e) {} applyTheme(theme); if (theme === "auto") { sunFetch(); sunWatch(); } };


  // (30/11/2026) with a mouse, every sideways row (the menu under the search, Brewer, Grinder, Coffee, Cup…) can be grabbed and dragged
  // left and right, as a finger does on a phone; a drag never counts as a click on what's under it
  { let dr = null;
    const scroller = (el) => { for (let x = el; x && x !== document.body; x = x.parentElement) { if (x.scrollWidth > x.clientWidth + 2) { const o = getComputedStyle(x).overflowX; if (o === "auto" || o === "scroll") return x; } } return null; };
    addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("input, textarea, select")) return; const sc = scroller(e.target); if (!sc) return;
      dr = { sc, x: e.clientX, y0: scrollY, l: sc.scrollLeft, t: sc.scrollTop, moved: false, snap: sc.style.scrollSnapType, beh: sc.style.scrollBehavior }; }, true);
    addEventListener("pointermove", (e) => { if (!dr) return; const dx = e.clientX - dr.x;
      if (!dr.moved) { if (Math.abs(dx) < 6) return; dr.moved = true; dr.sc.style.scrollSnapType = "none"; dr.sc.style.scrollBehavior = "auto"; document.documentElement.classList.add("dragging-x"); }
      dr.sc.scrollLeft = dr.l - dx; if (dr.sc.scrollTop !== dr.t) dr.sc.scrollTop = dr.t; if (scrollY !== dr.y0) scrollTo(scrollX, dr.y0); e.preventDefault(); }, { passive: false });   /* sideways only: the page and the row never move up or down */
    addEventListener("selectstart", (e) => { if (dr) e.preventDefault(); }, true);
    addEventListener("scroll", () => { if (dr && dr.moved && scrollY !== dr.y0) scrollTo(scrollX, dr.y0); }, { passive: true });
    const end = () => { if (!dr) return; const d = dr; dr = null; if (!d.moved) return;
      document.documentElement.classList.remove("dragging-x");
      // let it settle on the nearest stop as a swipe does, then the click that ends the drag is swallowed
      requestAnimationFrame(() => { d.sc.style.scrollSnapType = d.snap; d.sc.style.scrollBehavior = d.beh; const l = d.sc.scrollLeft; d.sc.scrollLeft = l + 1; d.sc.scrollLeft = l; d.sc.dispatchEvent(new Event("scroll")); });
      const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); removeEventListener("click", eat, true); }; addEventListener("click", eat, true); setTimeout(() => removeEventListener("click", eat, true), 50); };
    addEventListener("pointerup", end, true); addEventListener("pointercancel", end, true);
    addEventListener("dragstart", (e) => { if (dr) e.preventDefault(); }, true); }
  // ---------- stay current: a tab left open for days picks up a new version when you come back to it ----------
  // (phones keep tabs alive, so a new grinder or fix would otherwise not show until a manual refresh).
  // Never while brewing, and only when the page itself changed.
  const pageTag = (r) => r.headers.get("etag") || r.headers.get("last-modified") || "";
  let loadedTag = "", lastCheck = Date.now();
  fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then((r) => { loadedTag = pageTag(r); }).catch(() => {});
  /* (19/12/2026) the installed app on a slow start: after 4 seconds the copy kept on the phone opens (scripts/sw.js), and that old page took the live one's tag for
     its own, so it never caught up. A page that took that long asks which code is live and, if it isn't its own and nothing is open yet, loads it */
  { const nav = (performance.getEntriesByType("navigation") || [])[0], own = document.querySelector('script[src*="/assets/app."]');
    if (nav && own && nav.responseStart - nav.fetchStart > 3800) fetch(location.pathname, { cache: "no-store" }).then((r) => r.text()).then((t) => { const live = /\/assets\/app\.\w+\.js/.exec(t), H = document.documentElement;
      if (live && !own.src.endsWith(live[0]) && !/\b(brew-here|gd-open|has-q|lv-page)\b/.test(H.className) && $("camView").hidden && !/INPUT/.test((document.activeElement || {}).tagName || "")) location.reload(); }).catch(() => {}); }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || !loadedTag || Date.now() - lastCheck < 20 * 60000) return;
    lastCheck = Date.now();
    fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then((r) => {
      const tag = pageTag(r);
      if (tag && tag !== loadedTag) location.reload();
    }).catch(() => {});
  });
  // (16/12/2026) the home page with no signal: today's coffees, the one you brewed last and its timer (goccio-private, scripts/sw.js)
  if (navigator.serviceWorker && window.top === window) addEventListener("load", () => setTimeout(() => navigator.serviceWorker.register("/sw.js").catch(() => {}), 3000));
  applyTheme(theme);

  // a Remove or Delete waiting for its Sure?: scrolling the page instead of confirming puts it back as it was
  { const disarm = () => document.querySelectorAll("[data-armed]").forEach((x) => { delete x.dataset.armed; x.classList.remove("armed"); if (x.dataset.was) { x.textContent = x.dataset.was; delete x.dataset.was; } });
    addEventListener("touchmove", disarm, { passive: true }); addEventListener("wheel", disarm, { passive: true });
    addEventListener("keydown", (e) => { if (/^(PageDown|PageUp|ArrowDown|ArrowUp|Home|End| )$/.test(e.key)) disarm(); }); }
  document.addEventListener("touchstart", () => {}, { passive: true });   // iOS: lets :active (the pills' squish) show under a finger
