  // ---------- the top menu: Coffees, My bags, My equipment, What's brewing?, Recipe, Journal. The one in view is the active pill.
  // Where they don't fit on one line (phones), one pill names the section in view and unfolds the rest under the bar, like the
  // filter rows; a pick folds it again. IT and the appearance switch stay at the right
  (function secMenu() {
    const dd = $("secDd"), list = $("secList"), cur = $("secCur"), top = document.querySelector(".top");
    const LBL = { shelves: ["Coffees", "Caffè"], bags: ["My bags", "Le mie buste"], gear: ["My equipment", "La mia attrezzatura"],
      coffee: ["What’s brewing?", "Cosa prepari?"], recipe: ["Recipe", "Ricetta"], journal: ["Journal", "Diario"] };
    const ids = Object.keys(LBL);
    const avail = (id) => { const el = $(id); return el && !el.hidden && !(id === "recipe" && document.querySelector('[data-sec="recipe"]').hidden); };
    let active = "", active0 = null, hold = null;
    // a jump to a section ("I have a coffee", a pill): both menus show that section at once, through the scroll, until it lands
    window.__holdSec = (id) => { if (!LBL[id]) return; hold = { id, until: Date.now() + 1600 }; try { sync(); } catch (e) {} };
    const unhold = () => { hold = null; }; addEventListener("touchstart", unhold, { passive: true }); addEventListener("wheel", unhold, { passive: true });
    const row = document.querySelector("#secList .sec-list-in");
    // the row fades at an edge only where there's more to slide to
    const edges = () => { if (!row) return; const m = row.scrollWidth - row.clientWidth;
      row.style.setProperty("--fl", row.scrollLeft > 1 ? "18px" : "0px"); row.style.setProperty("--fr", m - row.scrollLeft > 1 ? "18px" : "0px"); };
    if (row) row.addEventListener("scroll", edges, { passive: true });
    /* (09/12/2026) once a frame: the recipe asked for it several times a pick, each time laying the page out again */
    let syncQ = 0; window.syncSecs = () => { if (!syncQ) syncQ = requestAnimationFrame(() => { syncQ = 0; sync(); }); };
    const sync = () => {
      ids.forEach((id) => document.querySelectorAll(`[data-sec="${id}"]`).forEach((b) => { if (id === "bags") b.hidden = !avail(id); }));
      const h = top ? top.getBoundingClientRect().bottom : 0, line = h + Math.min(160, innerHeight * 0.3);
      let a = ""; for (const id of ids) { const el = $(id); if (!avail(id)) continue; if (el.getBoundingClientRect().top <= line) a = id; }
      if (hold && Date.now() < hold.until && avail(hold.id)) a = hold.id; else hold = null;
      active = a;
      document.querySelectorAll("[data-sec]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sec === a)));
      // the bottom bar: My bags and Journal only once there's something in them; Brew lights for What's brewing and the recipe both
      let hasGear = false; try { hasGear = !!(gear.brewers.length || gear.grinders.length || (prefs.water || {}).kind); } catch (e) {}   // Equipment once there's something in it
      document.querySelectorAll(".botnav [data-bn]").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.bn === a || (b.dataset.bn === "coffee" && a === "recipe")));
        if (b.dataset.bn === "gear") b.hidden = false;   // always: with nothing in it, it's where the first question is
        if (b.dataset.bn === "coffee") b.hidden = false;   // always: Coffees and Brew are the menu; with nothing to brew yet, Brew opens What's brewing
        if (b.dataset.bn === "bags") b.hidden = !(typeof bags !== "undefined" && bags.length);   // only once a bag is saved
        if (b.dataset.bn === "journal") b.hidden = !(typeof journal !== "undefined" && journal.length); });
      if (a !== active0) { active0 = a; const on = row && row.querySelector(`[data-sec="${a}"]`);
        if (on && row.scrollWidth > row.clientWidth + 1) { const l = on.offsetLeft - row.offsetLeft, r = l + on.offsetWidth;   // the pill in view slides into the row
          if (l < row.scrollLeft + 24 || r > row.scrollLeft + row.clientWidth - 24) row.scrollTo({ left: Math.max(0, l - 24), behavior: "smooth" }); } }
      edges();
      cur.textContent = a ? LBL[a][LANG === "it" ? 1 : 0] : "Menu"; dd.classList.toggle("on", !!a);   // over the photo: no section yet, just Menu
    };
    // opens and folds with one smooth glide (the row's height animates from nothing to its pills); scrolling the page without
    // picking folds it again
    const shut = (now) => { list.classList.toggle("instant", !!now); list.classList.remove("open"); list.inert = true; list.setAttribute("aria-hidden", "true"); dd.setAttribute("aria-expanded", "false"); };
    const close = () => shut(false);
    dd.onclick = (e) => { e.stopPropagation(); if (list.classList.contains("open")) return close(); active0 = null; sync();
      list.classList.remove("instant"); list.inert = false; list.setAttribute("aria-hidden", "false"); list.classList.add("open"); dd.setAttribute("aria-expanded", "true");
      document.documentElement.style.setProperty("--menu-h", (list.firstElementChild ? list.firstElementChild.getBoundingClientRect().height + 1 : 0) + "px"); };
    // your own scrolling folds it: a finger dragging the page or the wheel (the page shifting as the list opens is not you)
    const fold = (e) => { if (list.classList.contains("open") && !(e.target.closest && e.target.closest("#secList, #secDd"))) close(); };
    addEventListener("touchmove", fold, { passive: true }); addEventListener("wheel", fold, { passive: true });
    addEventListener("keydown", (e) => { if (/^(PageDown|PageUp|ArrowDown|ArrowUp|Home|End| )$/.test(e.key) && !e.target.closest("input, textarea, select")) fold(e); });
    // a pick folds the list at once (no slide), so the jump measures the bar at its usual height
    list.addEventListener("click", (e) => { if (e.target.closest("[data-jump]")) shut(true); }, true);
    document.addEventListener("click", (e) => { if (list.classList.contains("open") && !e.target.closest("#secList, #secDd")) close(); }, true);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && list.classList.contains("open")) { close(); dd.focus(); } });
    let raf = 0; addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; sync(); }); }, { passive: true });
    addEventListener("resize", sync); setTimeout(sync, 0); setTimeout(sync, 1500);
  })();
  { const sh = $("shelves"), sync = () => document.documentElement.classList.remove("bn-off");   // the bar is always there: the same places, from the first screen
    sync(); addEventListener("scroll", sync, { passive: true }); addEventListener("resize", sync); }
  // the bottom bar: always four. My bags with nothing saved shows the list, where Save is; Journal before any brew shows What's brewing
  // the Brew pill turns into Start brewing while there's a timed recipe (the brew bar would show); a tap opens brew mode
  /* (08/12/2026) "make this fluider and faster": the bottom bar's pill was worked out (and measured) on every change while a coffee opened; once a frame now */
  let sbpQ = 0; const syncBrewPill = () => { if (!sbpQ) sbpQ = requestAnimationFrame(() => { sbpQ = 0; syncBrewPill0(); }); };
  const syncBrewPill0 = () => { const b = document.querySelector('.botnav [data-bn="coffee"]'); if (!b) return; const go0 = !$("dock").hidden && !$("dockGo").disabled;
    // a recipe of steps (moka, cold brew) has no timer, but the next thing to do is still the orange pill: it goes to the steps (28/11/2026)
    let steps = false; try { steps = !go0 && document.documentElement.classList.contains("brew-in") && !$("recipe").hidden && !!$("pourRows") && $("pourRows").offsetHeight > 0; } catch (e) {}
    const go = go0 || steps; b.classList.toggle("bn-steps", steps);
    b.classList.toggle("bn-go", go); b.textContent = go ? (LANG === "it" ? "Inizia" : "Start brewing") : (LANG === "it" ? "Cosa prepari?" : "What’s brewing?");   // named as the section it opens (was "My coffee", Nov 2026); not "Brew": that is what each coffee's own button says
    let wait = false; try { wait = roastWait && !$("recipe").hidden; } catch (e) {}
    b.classList.toggle("bn-ask", wait); if (wait) { b.textContent = LANG === "it" ? "Che tostatura è?" : "What roast is it?"; return; }
    // too many pills for the words: the orange pill still says it, in one word
    const nav = b.closest(".botnav"); if (go && nav && [...nav.children].some((c) => !c.hidden && c.scrollWidth > c.clientWidth + 1)) b.textContent = LANG === "it" ? "Prepara" : "Brew"; };   // (Start brewing that doesn't fit: one word)
  { const nav = document.querySelector(".botnav"); if (nav) new MutationObserver(syncBrewPill).observe(nav, { subtree: true, attributes: true, attributeFilter: ["hidden"] }); addEventListener("resize", syncBrewPill); }
  new MutationObserver(syncBrewPill).observe($("dock"), { attributes: true, attributeFilter: ["hidden"] }); new MutationObserver(syncBrewPill).observe($("dockGo"), { attributes: true, attributeFilter: ["disabled"] }); syncBrewPill();
  document.querySelectorAll(".botnav [data-bn]").forEach((b) => b.onclick = () => { const id = b.dataset.bn, el = $(id);
    if (id === "cancel" && window.__fromBags) { window.__fromBags = false; brewShut(); location.hash = "#bags"; return; }   /* opened from My bags: Back goes back there */
    if (id === "cancel") { const it = document.querySelector(".item.brewing"); const pinned = !!window.__pinCo || (shelf || []).some((x) => x._visit); brewShut();
      // (30/11/2026) a coffee brought to the top (a scanned bag, Goccio's pick): Back puts the list back as it was, not with that coffee first
      if (pinned) { window.__pinCo = null; for (let k = shelf.length - 1; k >= 0; k--) if (shelf[k]._visit) shelf.splice(k, 1); shelf._byRo = null; try { renderShelf(); } catch (e) {} try { jumpTo($("shelves")); } catch (e) {} return; }
      if (window.__brewFrom) { brewBack(); return; } if (it && it.isConnected) it.scrollIntoView({ block: "center" }); return; }   // a coffee open in the list: Close folds it, back where you were
    if (id === "coffee" && b.classList.contains("bn-ask")) return jumpTo($("detected"));   // the roast first
    if (id === "coffee" && b.classList.contains("bn-steps")) return jumpTo($("pourRows").closest("table") || $("pourRows"));
    if (id === "coffee" && b.classList.contains("bn-go")) return openBrew();
    if (id === "coffee" && window.__useScan && window.__useScan()) return;   // a scan waiting to be checked: Brew is Use these
    if (id === "coffee" && document.querySelector(".item.brewing")) return jumpTo(document.querySelector(".item.brewing"));
    if (id === "coffee" && $("recipe").hidden && $("wmBag")) return $("wmBag").click();   // nothing to brew yet: as "I have a coffee" does
    if (id === "coffee") return jumpTo($("coffee"));
    if (el && !el.hidden) return jumpTo(el);
    jumpTo($(id === "bags" ? "shelves" : "coffee")); });
  document.querySelectorAll("[data-jump]").forEach((b) => b.onclick = () => b.dataset.pick ? jumpTo($("shelves")) : b.dataset.jump === "recipe" ? goRecipe() : jumpTo($(b.dataset.jump)));

  const shared = readShared();
  $("coffeeIn").value = state.text;
  renderAllOpts(); renderTaste(); render();
  if (shared) setTimeout(goRecipe, 400); renderJournal(); renderShelfR(); renderShelfF(); renderShelfV(); try { if (shelfY && !fyProfile()) { shelfY = false; fySave(); } } catch (e) {} renderShelfO(); renderGear(); loadShelf();   // For you kept from last time only if it can work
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
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach((ev) => addEventListener(ev, quit, { once: true, passive: true }));
    const put = () => { if (stop) return; const el = all()[p.i], html = document.documentElement;
      const y = el && !el.hidden && el.offsetHeight ? el.getBoundingClientRect().top + window.scrollY + p.o : p.y;
      const sb = html.style.scrollBehavior; html.style.scrollBehavior = "auto"; window.scrollTo(0, Math.round(y)); html.style.scrollBehavior = sb; };
    [0, 60, 200, 450, 800, 1300, 2000, 2800].forEach((ms) => setTimeout(put, ms));
  })();

  if (/[?&]scantest\b/.test(location.search)) window.__set = (st) => { Object.assign(state, st); if (st && st.method && st.method !== "best") state.methodFor = cofKey(); renderAllOpts(); render(); return recipe; };   // tests: any recipe on screen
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
