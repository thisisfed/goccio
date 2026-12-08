  // ---- brewing inside the list: Brew on a coffee opens its choices and its recipe right there, under it ----
  // The page has one set of choices and one recipe. For a coffee from the list they move into its row; a scanned or typed coffee
  // (no row to open) keeps them in their own sections, as before
  var brewIn = false, BREW_MOVE = ["detected", "kit", "adjOpts", "recipe"], BREW_AT = {};
  // the recipe's figures flip like a split-flap board when the coffee amount changes: each character that changed drops away and the new one falls in
  const flapText = (b) => [...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("");
  
  
  // Back to top only when there is a top to go back to: a list that fits on one screen (a short search) has none
  function fitsCheck() { requestAnimationFrame(() => { const m = $("shelfMore"); if (!m) return;
    const end = m.dataset.top === "1" && !m.dataset.clear && !m.dataset.unfilter;
    let fits = false;
    if (end) { const sec = $("shelf").closest("section") || $("shelf"), top = sec.getBoundingClientRect().top, bot = $("shelf").getBoundingClientRect().bottom;
      const bar = (document.querySelector(".top") || {}).offsetHeight || 49, bn = document.querySelector(".botnav"), bh = bn && !document.documentElement.classList.contains("nav-off") ? bn.offsetHeight : 0;
      fits = bot - top <= innerHeight - bar - bh + innerHeight * 0.6; }   /* a list only a little longer than the screen has no real top to go back to (07/12/2026) */
    m.classList.toggle("fits", fits); }); }
  addEventListener("resize", () => fitsCheck());
  /* (07/12/2026) "Back to top when I haven't scrolled at all": checked again whenever the list changes height (a recipe opening or shutting) */
  { let fT = 0; const sh0 = $("shelf"); if (sh0 && "ResizeObserver" in window) new ResizeObserver(() => { clearTimeout(fT); fT = setTimeout(fitsCheck, 120); }).observe(sh0); }
  function brewRow() { if (!brewIn || !state.bag) return null;
    const b = [...$("shelf").querySelectorAll("button[data-i]")].find((x) => { const r = shelf[+x.dataset.i]; return r && (state.bag.url ? r.url === state.bag.url : r.roaster === state.bag.roaster && r.name === state.bag.name); });
    return b ? b.closest(".item") : null; }
  function brewHome() { const html = document.documentElement; if (!html.classList.contains("brew-in")) return;
    try { brewKeep = { y: scrollY, m: $("shelves").style.getPropertyValue("margin-top") }; } catch (e) {}
    [...BREW_MOVE].reverse().forEach((id) => { const el = $(id), at = BREW_AT[id]; if (!el || !at) return; at.p.insertBefore(el, at.n && at.n.parentNode === at.p ? at.n : null); });
    html.classList.remove("brew-in"); try { $("shelves").style.removeProperty("margin-top"); } catch (e) {} document.querySelectorAll(".brew-above").forEach((x) => x.classList.remove("brew-above")); document.querySelectorAll(".item.brewing").forEach((x) => { x.classList.remove("brewing"); const h = x.querySelector(".brew-host"); if (h) h.remove();
      const bb = x.querySelector("button[data-i]"); if (bb) { bb.removeAttribute("aria-pressed"); bb.textContent = "Brew"; if (bb.dataset.al) { bb.setAttribute("aria-label", bb.dataset.al); delete bb.dataset.al; } } }); }
  // closing the open coffee puts it away for good: no "What's brewing?" with its name left further down the page. That section is for a scanned or typed bag
  // (01/12/2026) Close puts the page back where it was when Brew was tapped: the same coffee at the same height on the screen
  /* (01/12/2026) "Do not show this page ever again": a recipe opened under the chat for a chat brew is put away when the chat closes,
     and the list is where it was. Soft while the brew or its taste is still to come: the coffee stays chosen so the taste still logs to it */
  window.__chatShut = (soft) => { try { if (!document.documentElement.classList.contains("brew-in")) return; if (soft) { brewIn = false; brewHome(); brewKeep = null; } else brewShut(); brewBack(); } catch (e) {} };
  function brewBack() { const f = window.__brewFrom; window.__brewFrom = null; if (!f) return;
    const go = () => { const it = [...document.querySelectorAll("#shelf .item")].find((x) => { const b = x.querySelector("button[data-i]"); return b && shelf[+b.dataset.i] && rowKey(shelf[+b.dataset.i]) === f.key; });
      if (it && f.top != null) window.scrollTo({ top: Math.max(0, scrollY + it.getBoundingClientRect().top - f.top), behavior: "instant" }); else window.scrollTo({ top: f.y, behavior: "instant" }); };
    requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(go, 250); }
  function brewShut() { { const k = shelf.findIndex((x) => x._visit); if (k >= 0) { shelf.splice(k, 1); shelf._byRo = null; setTimeout(() => { try { renderShelf(); } catch (e) {} }, 0); } } try { if (/^#brew=/.test(location.hash)) history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {} brewIn = false; brewHome(); brewKeep = null; state.text = ""; state.bag = null; state.roastPhoto = null; try { $("coffeeIn").value = ""; wbOpen = false; } catch (e) {} saveState(); renderAllOpts(); render();
    if (window.__shelfStale) { window.__shelfStale = false; try { renderShelfV(); renderShelf(); } catch (e) {} } }   // the brewer changed while it was open
  let brewFresh = false, brewKeep = null;   // brewKeep: where the page stood when an open coffee was last put away, for when it is only being re-drawn
  function placeBrew() { const row = $("recipe").hidden ? null : brewRow();
    if (!row) return brewHome();
    if (row.classList.contains("brewing") && row.contains($("recipe"))) return;
    // the list was re-drawn under an open coffee (another brewer, another grinder): put it back as it was, without moving the page
    brewHome(); const again = !brewFresh && brewKeep ? brewKeep : null; brewFresh = false;
    BREW_MOVE.forEach((id) => { const el = $(id); if (el && !BREW_AT[id]) BREW_AT[id] = { p: el.parentNode, n: el.nextSibling }; });
    const host = document.createElement("div"); host.className = "brew-host" + (again ? "" : " fresh"); row.appendChild(host);   /* the slide up is for opening a coffee, not for every re-draw of it */ BREW_MOVE.forEach((id) => { const el = $(id); if (el) host.appendChild(el); });
    const shut = document.createElement("button"); shut.type = "button"; shut.className = "chip brew-shut"; shut.textContent = LANG === "it" ? "Chiudi" : "Close"; shut.onclick = () => { brewShut(); if (window.__brewFrom) brewBack(); else jumpTo(row); }; host.appendChild(shut);
    row.classList.add("brewing"); const bb = row.querySelector("button[data-i]"); if (bb) { bb.setAttribute("aria-pressed", "true"); bb.textContent = LANG === "it" ? "Chiudi" : "Close"; bb.dataset.al = bb.getAttribute("aria-label") || ""; bb.setAttribute("aria-label", (LANG === "it" ? "Chiudi la ricetta di " : "Close the recipe for ") + bb.dataset.al.replace(/^(?:Brew|Prepara)\s+/, "")); }   // the open coffee's Brew is its Close
    const y0 = row.getBoundingClientRect().top;
    document.documentElement.classList.add("brew-in"); try { window.recGrid && recGrid(); } catch (e) {}
    // the page's address says which coffee is open, so a refresh opens it again (28/11/2026)
    // (29/11/2026) opening it is a step of its own in the browser's history, so the browser's back closes it (and Back can go)
    try { sessionStorage.removeItem("v60.doneBrew"); } catch (e) {}
    try { if (state.bag && state.bag.url) { const u = location.pathname + location.search + "#brew=" + encodeURIComponent(state.bag.url); if (/^#brew=/.test(location.hash)) history.replaceState(history.state, "", u); else history.pushState({ gbrew: 1 }, "", u); } } catch (e) {}   // Recipe for … on its line before the first frame, not after (28/11/2026: it sat on the notes, then dropped)
    // nothing above the open coffee either: the page starts at it, so there is no scrolling up past it
    for (let el = row; el && el !== document.body; el = el.parentElement) for (let p = el.previousElementSibling; p; p = p.previousElementSibling) {
      if (/^(SCRIPT|STYLE|LINK)$/.test(p.tagName) || /fixed|sticky/.test(getComputedStyle(p).position)) continue; p.classList.add("brew-above"); }
    if (again) { if (again.m) $("shelves").style.setProperty("margin-top", again.m, "important"); scrollTo(0, again.y); return; }
    try { scrollTo({ top: 0, left: 0, behavior: "instant" }); } catch (e) { scrollTo(0, 0); }
    /* measured in the page's own coordinates, not the screen's: on an iPhone still gliding from a flick, scrollTo has not landed yet, and a
       measure taken from the screen pushed the coffee a third of a screen down. Checked again once the page has settled */
    const top0 = () => { try { scrollTo({ top: 0, left: 0, behavior: "instant" }); } catch (e) { scrollTo(0, 0); } };
    const fit = (first) => { try { if (!row.isConnected || !row.classList.contains("brewing")) return;
      if (!first && row.getAnimations && row.getAnimations().some((a) => a.playState === "running")) return;   /* never measured mid-travel: the travel moves the coffee, and a measure taken then set the wrong margin three times over */ const sh = $("shelves"), cw = row.querySelector(".tags") || row.querySelector(".c-where") || row, tp = document.querySelector(".top"); if (first) sh.style.removeProperty("margin-top");
      // the tags as far under the top bar's line as they sit under a coffee's line in the list (28/11/2026): the coffee's own top padding
      const side = cw.getBoundingClientRect().top - row.getBoundingClientRect().top, gap = cw.getBoundingClientRect().top + scrollY - tp.getBoundingClientRect().bottom;
      if (Math.abs(gap - side) > .5) sh.style.setProperty("margin-top", (parseFloat(getComputedStyle(sh).marginTop) + side - gap) + "px", "important"); if (first || scrollY < 0) top0(); } catch (e) {} };
    fit(true); requestAnimationFrame(() => fit(false)); setTimeout(() => fit(false), 350); setTimeout(() => fit(false), 1000);
    // measured again when the chat sets a coffee up out of sight and then shows it (the list may have drawn the coffee anew by then)
    window.__brewFit = () => { try { const rw = document.querySelector(".item.brewing"), sh = $("shelves"), tp = document.querySelector(".top"); if (!rw || !sh || !tp) return; const cw = rw.querySelector(".tags") || rw.querySelector(".c-where") || rw;
      top0(); const side = cw.getBoundingClientRect().top - rw.getBoundingClientRect().top, gap = cw.getBoundingClientRect().top + scrollY - tp.getBoundingClientRect().bottom;
      if (Math.abs(gap - side) > .5) sh.style.setProperty("margin-top", (parseFloat(getComputedStyle(sh).marginTop) + side - gap) + "px", "important"); top0(); } catch (e) {} };
    // the coffee travels from where it was tapped to the top of the page, unhurried: no jump cut
    try { const dy = y0 - row.getBoundingClientRect().top; if (Math.abs(dy) > 2 && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const dur = Math.min(900, 420 + Math.abs(dy) * .6), an = row.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: dur, easing: "cubic-bezier(.3,.7,.2,1)" });
        setTimeout(() => { try { if (an.playState !== "finished") an.finish(); } catch (e) {} }, dur + 150); an.finished.then(() => fit(false)).catch(() => {}); } } catch (e) {} }   /* a travel that stalls (a phone saving power) is ended: the coffee never rests part-way down */
  // where a visit came from (02/12/2026): the other site's name only, once per visit, one number a day per site (functions/api/count.js)
  try { const rh = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
    if (rh && !/(^|\.)goccio\.co\.uk$|(^|\.)thisisfed\.xyz$|pages\.dev$|^localhost$/.test(rh) && !sessionStorage.getItem("v60.ref")) { sessionStorage.setItem("v60.ref", "1");
      const body = JSON.stringify({ k: "ref", r: rh }); if (!(navigator.sendBeacon && navigator.sendBeacon("/api/count", body))) fetch("/api/count", { method: "POST", keepalive: true, body }).catch(() => {}); } } catch (e) {}
  // how often a recipe is opened, by brewer (28/11/2026): one number a day per brewer, nothing about the coffee or the person (functions/api/count.js)
  const countUse = (kind) => { try { if (/[?&]scantest\b/.test(location.search) || !/goccio\.co\.uk$/.test(location.hostname)) return; const b = brewerOf(state);
      const body = JSON.stringify({ b, k: kind }); if (!(navigator.sendBeacon && navigator.sendBeacon("/api/count", body))) fetch("/api/count", { method: "POST", keepalive: true, body }).catch(() => {});
      // brewers this week (06/12/2026): the first brew of a week adds one to that week's count, as "new" or "back" (brewed in an earlier week).
      // The phone keeps only the Monday of its first and last brewing week; nothing else is sent: no id, no coffee
      if (kind === "brew") { const t = new Date(), mon = new Date(t.getFullYear(), t.getMonth(), t.getDate() - (t.getDay() + 6) % 7), wk = `${mon.getFullYear()}-${String(mon.getMonth() + 1).padStart(2, "0")}-${String(mon.getDate()).padStart(2, "0")}`;
        let w = {}; try { w = JSON.parse(localStorage.getItem("v60.wk") || "{}") || {}; } catch (e) {}
        if (w.l !== wk) { const back = !!w.f && w.f < wk; localStorage.setItem("v60.wk", JSON.stringify({ f: w.f || wk, l: wk }));
          const wb = JSON.stringify({ k: "week", r: back ? "back" : "new" }); if (!(navigator.sendBeacon && navigator.sendBeacon("/api/count", wb))) fetch("/api/count", { method: "POST", keepalive: true, body: wb }).catch(() => {}); } } } catch (e) {} };
  // how often Buy sends someone to a roaster's shop (29/11/2026): one number a day per roaster, nothing about the coffee or the
  // person. Counted when the link really opens (a first tap that only arms the pill isn't one)
  window.addEventListener("click", (e) => { try { if (e.defaultPrevented) return; const a = e.target.closest && e.target.closest("a.buy-pill, a.buy-p:not(.ro-all), a#buyBtn, a[data-buy]"); if (!a || !/^https?:/.test(a.href || "")) return;
      if (/[?&]scantest\b/.test(location.search) || !/goccio\.co\.uk$/.test(location.hostname)) return;
      const row = a.closest(".item"), rn = row && row.querySelector("a[data-ro]"), ro = (rn && rn.dataset.ro) || (a.id === "buyBtn" && state.bag && state.bag.roaster) || new URL(a.href).hostname.replace(/^www\./, "");
      const body = JSON.stringify({ k: "buy", r: String(ro).slice(0, 80) }); if (!(navigator.sendBeacon && navigator.sendBeacon("/api/count", body))) fetch("/api/count", { method: "POST", keepalive: true, body }).catch(() => {}); } catch (x) {} });
  // a coffee found by a scan or a link: opened in its own row of the list, as Brew there does; one that isn't on today's list, as its own recipe
  function openListed(r) { let i = shelf.indexOf(r);
    // one that has left the list (sold out, still in the past coffees): set in the list for as long as it's open, the same card and recipe
    if (i < 0 && r && r.name && r.roaster) { shelf.forEach((x, k) => { if (x._visit) shelf.splice(k, 1); }); r._visit = true; shelf.unshift(r); shelf._byRo = null; i = 0; window.__pinCo = { url: r.url, q: ($("shelfQ").value || "").trim() }; try { renderShelf(); } catch (e) {} }
    if (i < 0) { brewThis(r, false); jumpTo($("coffee")); return; }
    document.documentElement.classList.remove("mine", "bag-review", "bag-read");
    let btn = $("shelf").querySelector(`button[data-i="${i}"]`);
    if (!btn) { window.__pinCo = { url: r.url, q: ($("shelfQ").value || "").trim() }; try { renderShelf(); } catch (e) {} btn = $("shelf").querySelector(`button[data-i="${i}"]`); }
    if (!btn) { try { $("shelfQ").value = ""; $("shelfQx").hidden = true; window.__pinCo = { url: r.url, q: "" }; renderShelf(); } catch (e) {} btn = $("shelf").querySelector(`button[data-i="${i}"]`); }
    if (btn) brewThis(r, true, true); else { brewThis(r, false); jumpTo($("coffee")); } }
  function brewThis(r, jump = true, inRow = false) {
    /* (04/12/2026) "Why is there a recipe after the map list? It's at the end of every page": the old recipe page is never shown. Whatever
       used to open it (a coffee's name, a bag, the journal's Brew again, a scan) opens the chat brew on that coffee instead; the page still
       works the recipe out, out of sight, when the chat asks it to (window.__pageBrew) */
    if (!window.__engineOnly && !window.__pageBrew && window.__brewChat && r) { try { window.__brewChat(r); return; } catch (e) {} }
    brewIn = !!inRow; bagAskShow = false; brewFresh = !!inRow; roPickRecipe = false;
    if (jump) surprisePick = null;
    Object.assign(state, listState(r)); state.roastPhoto = null; state.goal = "light";   // every coffee opens on the cup the recipe is built for
    // and on the same kit every time (Federico, 30/11/2026): Hario V60 and grinder Other, whatever was picked last
    state.brewer = "v60"; prefs.mill = "words"; try { savePrefs(); $("millSel").value = "words"; syncMill(); } catch (e) {}
    // a roast or process you said for this coffee is kept for it (28/11/2026): a refresh, or opening it again, doesn't ask twice
    try { const pk = r && r.url && (JSON.parse(localStorage.getItem("v60.picks") || "{}") || {})[r.url]; if (pk) { if (pk.roast && !r.roast) state.roast = pk.roast; if (pk.process && !r.process) state.process = pk.process;   /* the roaster's own word wins, when there is one */ } } catch (e) {}
    // (30/11/2026) the roast level picked for this coffee on My bags (or brought by the bag) is the recipe's too: never asked again
    try { const bg = (bags || []).find((x) => x.id === bagId(r)), rk = (bg && bg.roast && ROAST[bg.roast] ? bg.roast : null) || (r && r.roast && ROAST[r.roast] ? r.roast : null);
      state.roastBag = false; if (rk && (!state.roast || state.roast === "auto" || state.roast === "unsure")) { state.roast = rk; state.roastBag = true; } } catch (e) {}
    try { const L = r && r.url ? shelf.find((x) => x.url === r.url) || r : r;   /* a bag keeps less than its listing: the notes come from the list */
      state.card = r && r.roaster ? { t: state.text, roaster: r.roaster, name: listName(r), origin: r.origin || L.origin, region: r.region || L.region, process: r.process || L.process, variety: r.variety || L.variety, notes: noteList(r).length ? noteList(r) : noteList(L) } : null; } catch (e) { state.card = null; }
    $("coffeeIn").value = state.text; saveState(); renderAllOpts(); render();
    if (jump && r && r.url) store.set("v60.last", { url: r.url, roaster: r.roaster || "", name: r.name || "" });
    if (jump && r && r.url) countUse("open");
    placeBrew();
    if (jump && brewIn && document.querySelector(".item.brewing")) return;   // placeBrew has put it at the top of the page already
    if (jump) landBrewing();
  }
  // the coffee in the recipe: Surprise me's pick, a coffee from the list or your bags, or what's typed ("Intermission, Sundial, …")
  const cityOf = (n) => (shelf.find((r) => r.roaster === n) || {}).roaster_city || "";
  // the coffee's name as the list shows it (M26, not M26 Aquiares Estate): the same in the list, the recipe and My bags
  const listName = (x) => { const s = x && x.roaster ? shelf.find((r) => r.roaster === x.roaster && r.name === x.name) : null;
    try { return (s ? coffeeName(s) ?? shortName(s) : x.roaster ? coffeeName(x) ?? shortName(x) : x.name) || x.name; } catch (e) { return x.name; } };
  function recipeCoffee() {
    if (surprisePick) return { roaster: surprisePick.roaster, place: surprisePick.place || cityOf(surprisePick.roaster), name: listName(surprisePick) };
    const b = state.bag; if (b && b.name) return { roaster: b.roaster || "", place: b.place || cityOf(b.roaster), name: listName(b) };
    const t = String(state.text || "").replace(/\.\s*Notes:.*$/i, "").trim(); if (!t) return null;
    const nt = norm(t), ro = (knownRoasters || []).filter((n) => { const k = norm(n); return k && (nt === k || nt.startsWith(k + " ")); }).sort((a, z) => z.length - a.length)[0];
    if (ro) { const rest = t.split(/,\s*/).slice(1); return { roaster: ro, place: cityOf(ro), name: rest[0] || "" }; }
    return { roaster: "", place: "", name: t.split(/,\s*/)[0] };
  }
  // land on What’s brewing?, with the coffee filled in and nothing selected: no text highlighted, no field or button holding focus
  let bagLand = false;   // Brew from My bags: the page lands on What's brewing? (the coffee, its choices, then the recipe), not halfway down the choices
  function landBrewing() {
    try { const a = document.activeElement; if (a && a !== document.body) a.blur(); const sel = getSelection(); if (sel) sel.removeAllRanges(); } catch (e) {}
    // no brewer saved yet: ask what you brew with first (once a visit), then on to the recipe
    // on the choices, not past them: the roast question when there is one, then brewer, cup, grinder and water. The recipe is right under them
    if ($("recipe").hidden) return goRecipe();
    if (document.documentElement.classList.contains("bag-read") && $("bagCard") && $("bagCard").offsetParent) return jumpTo($("bagCard"));   // a scanned bag lands on its card, like a coffee from the list (29/11/2026)
    if (bagLand && $("askLbl") && $("askLbl").offsetParent) return jumpTo($("coffee"));   // the section, so What’s brewing? keeps the usual room over it
    const d = $("detected"), t = d && d.textContent.trim() && d.offsetParent ? d : $("moreOpts") && $("moreOpts").offsetParent ? $("moreOpts") : $("kit");
    jumpTo(t && t.offsetParent ? t : $("recipe"));
  }

  /* (05/12/2026) "This is gorgeous. Can you put it online?": each coffee is a card of its own (on every screen since "Do it on desktop too"), folded to its tags, its name and
     its roaster, with Brew. A tap on the card (its name too) opens it: where the roaster is, what it tastes like, Buy and Save, and Brew
     turns orange. One card open at a time; the card tapped stays where it was on the screen. Styles at the end of css/14-old-look.css */
  document.addEventListener("click", (e) => { try { if (!e.target.closest) return;
    const card = e.target.closest("#shelf > .item"); if (!card || e.target.closest(".r, #gdTalk")) return;   /* (06/12/2026) "if I click Hario V60, C40 nothing happens": a tap in a brew inside the card is the brew's, never the card's */
    if (e.target.closest(".c-buy, .c-pr")) return;   /* (07/12/2026) the price on the card is a link to the shop (08/12: on its last line, .c-pr) */
    /* (07/12/2026) with no Close pill under an open coffee, a tap on its top (the arrow, the tags, the name) closes its recipe */
    if (card.classList.contains("it-brewing") && !e.target.closest("a")) { const x = card.querySelector(".r > .btn.it-x, .r > .btn[data-i]"); if (x) { e.preventDefault(); e.stopPropagation(); x.click(); /* (07/12/2026) "closing a recipe doesn't really close it": the card folds back too */ const fold = () => { if (!card.classList.contains("it-brewing")) card.classList.remove("it-open"); }; fold(); setTimeout(fold, 60); setTimeout(fold, 400); return; } }
    const open = card.classList.contains("it-open") && !card._shut; if (open && e.target.closest("a, button")) return;
    /* (07/12/2026) "when you click Recipe, open the recipe straight away": a folded card opens its recipe (Save and the price are with it there),
       not a row of Save, Buy and Brew to tap Brew from; the roaster's name still goes to the roaster */
    /* (07/12/2026) "tapping a coffee shows its tasting notes; only Recipe opens the recipe": a tap on the word Recipe (top right of the card,
       open or folded) opens the recipe; anywhere else the card unfolds to its notes, as before */
    /* (07/12/2026) "show the tasting notes, and a tap is the recipe straight away": the notes are always on the card, so a tap anywhere on a
       folded card (but the roaster's name and the price, which are links) opens its recipe */
    if (!e.target.closest("a")) { const bi0 = card.querySelector(".r > .btn[data-i]"); if (bi0) { e.preventDefault(); e.stopPropagation(); bi0.click(); return; } }
    e.preventDefault(); e.stopPropagation(); const y0 = card.getBoundingClientRect().top;
    /* (05/12/2026) "Make the opening and closing of every coffee widget smooth like footer sections": the card's height glides between
       folded and open, with the footer's own timing. Closing keeps it open until the glide ends, so nothing vanishes before it slides shut.
       Another open card above the one tapped folds at once (the one tapped must not move); one below glides shut too */
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glide = (el, opening) => { if (el._gl) { el._gl.cancel(); el._gl = null; }
      const h0 = el.offsetHeight; el.classList.toggle("it-open", opening); const h1 = el.offsetHeight;
      if (calm || !el.animate || Math.abs(h1 - h0) < 2) return; if (!opening) el.classList.add("it-open");
      el._shut = !opening; el.style.overflow = "hidden"; const a = el.animate({ height: [h0 + "px", h1 + "px"] }, { duration: Math.min(420, 180 + Math.abs(h1 - h0) * 0.6), easing: "cubic-bezier(.2,.7,.2,1)" });
      el._gl = a; const end = () => { if (el._gl !== a) return; el._gl = null; el._shut = false; el.style.overflow = ""; if (!opening) el.classList.remove("it-open"); };
      a.onfinish = end; a.oncancel = () => { el._shut = false; el.style.overflow = ""; }; };
    document.querySelectorAll("#shelf > .item.it-open").forEach((x) => { if (x === card) return;
      if (x.getBoundingClientRect().top < y0) { if (x._gl) { x._gl.cancel(); x._gl = null; } x.classList.remove("it-open"); } else glide(x, false); });
    const dy = card.getBoundingClientRect().top - y0; if (dy) window.scrollBy(0, dy);
    /* (06/12/2026) first-visit pass: the first coffee sits at the foot of the first screen, so its pills (Brew, Buy, Save, Follow) opened just
       under the edge and a first tap looked like it did nothing. When the open card would run past the foot of the screen, the page slides up
       by just what is missing, never so far that the card's top goes under the pills stuck at the top */
    let h1 = 0; if (!open) { card.classList.add("it-open"); h1 = card.offsetHeight; card.classList.remove("it-open"); }
    glide(card, !open);
    if (!open) try { const bi = card.querySelector(".r > .btn[data-i]"); if (bi && window.__tapCoffee) window.__tapCoffee(shelf[+bi.dataset.i]); } catch (er) {}   /* (06/12/2026) an opened coffee is remembered for what it is: see interleave (js/13-list.js) */
    if (h1) { const bar = document.querySelector(".top-in"), tabs = $("coTabs"), floor = (bar ? bar.getBoundingClientRect().bottom : 56) + (tabs ? tabs.offsetHeight : 44) + 16;
      const by = Math.min(y0 + h1 + 12 - innerHeight, y0 - floor); if (by > 1) window.scrollBy({ top: by, behavior: calm ? "auto" : "smooth" }); } } catch (err) {} }, true);
  /* (05/12/2026) "First coffee in the list always toggled open": whenever the list is drawn (a kind of coffee, a search, the next day), its first
     coffee comes open; the others folded. Closing it keeps it closed until the list is drawn again */
  { const sh = $("shelf"); let first = null; const openFirst = () => { const it = sh && sh.querySelector(":scope > .item"); if (!it || it === first) return; first = it;
      if (!sh.querySelector(":scope > .item.it-open")) it.classList.add("it-open"); };
    if (sh && false) { new MutationObserver(openFirst).observe(sh, { childList: true }); openFirst(); } }   /* (06/12/2026) "Do not show this on first coffee": the first coffee comes folded like the rest, its pills only once tapped */
/* (05/12/2026) "Don't show the cut pill in the row below Ask Goccio and Scan a bag, so you can actually see the arrow; as soon as I scroll
   or tap the arrow, that pill appears at the right distance from For you": until the row is first moved, a pill that would run under the
   arrow is left out (its room kept, so nothing shifts when it comes back) */
(() => { const nav = document.getElementById("coTabs"), row = nav && nav.querySelector(".co-in"); if (!row) return;
  /* (05/12/2026) "When I click the arrow or scroll right, the arrow disappears: after that people know the row scrolls". For good: remembered */
  let known = false; try { known = localStorage.getItem("goccio.rowKnown2") === "1"; } catch (e) {}
  if (known) nav.classList.add("co-known");
  let fresh = !known;
  const fit = () => { if (!fresh) return; const ar = nav.querySelector(".co-more:not(.co-less)"), sv = ar && ar.querySelector("svg"), lim = (sv && ar.offsetParent !== null ? sv.getBoundingClientRect().left - 4 : nav.getBoundingClientRect().right);
    for (const b of row.children) b.classList.toggle("co-hid", b.getBoundingClientRect().right > lim + .5); };
  const wake = () => { setTimeout(() => nav.classList.add("co-known"), 450);   /* after the tap has moved the row */ try { localStorage.setItem("goccio.rowKnown2", "1"); } catch (e) {} if (!fresh) return; fresh = false; for (const b of row.querySelectorAll(".co-hid")) b.classList.remove("co-hid"); };
  row.addEventListener("scroll", () => { if (row.scrollLeft > 2) wake(); }, { passive: true });
  /* (05/12/2026) not on any touch: a finger scrolling the page up or down over the row made the arrow go before the row was ever moved */
  nav.addEventListener("pointerdown", (e) => { if (e.target.closest(".co-more")) wake(); }, true);
  addEventListener("resize", fit); new MutationObserver(fit).observe(row, { childList: true, subtree: true, characterData: true });
  fit(); requestAnimationFrame(fit); if (document.fonts) document.fonts.ready.then(fit); })();
/* (05/12/2026) "The top of the phone is pure black behind the brew page: can it look like the blurred page carries on?" While the chat sheet
   is open the page names no colour for the browser's bar (theme-color), so Safari tints it from what is under it, the blurred page, not black */
(() => { const H = document.documentElement; let kept = null;
  const sync = () => { const on = H.classList.contains("gd-full");
    if (on && !kept) { kept = [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => [m, m.parentNode, m.nextSibling]); kept.forEach(([m]) => m.remove()); }
    else if (!on && kept) { kept.forEach(([m, p, n]) => { try { p.insertBefore(m, n && n.parentNode === p ? n : null); } catch (e) { p.appendChild(m); } }); kept = null; } };
  new MutationObserver(sync).observe(H, { attributes: true, attributeFilter: ["class"] }); sync(); })();
/* (05/12/2026) "On big screens every coffee widget should fill every hole, so the whole list is spaced exactly the same": a masonry list.
   The grid's rows are 1 px; each card spans as many as it is tall plus the 8 px gap, so a short card no longer leaves a hole under it.
   The order still reads left to right. Re-measured whenever a card changes height (opened, closed, a font in) or the list is redrawn */
(() => { const sh = document.getElementById("shelf"); if (!sh || !("ResizeObserver" in window)) return; const H = document.documentElement, mq = matchMedia("(min-width: 900px)");
  let raf = 0; const lay = () => { raf = 0; const on = mq.matches; H.classList.toggle("masonry", on);
    for (const el of sh.children) { if (!on) { el.style.gridRowEnd = ""; continue; } if (!el.offsetHeight) { el.style.gridRowEnd = ""; continue; }
      const mb = parseFloat(getComputedStyle(el).marginBottom) || 0, n = Math.max(1, Math.round(el.getBoundingClientRect().height + mb)), v = "span " + n; if (el.style.gridRowEnd !== v) el.style.gridRowEnd = v; } };
  const soon = () => { if (!raf) raf = requestAnimationFrame(lay); };
  const ro = new ResizeObserver(soon); const watch = () => { ro.disconnect(); for (const el of sh.children) ro.observe(el); soon(); };
  new MutationObserver(watch).observe(sh, { childList: true }); mq.addEventListener ? mq.addEventListener("change", soon) : mq.addListener(soon); watch(); })();
  /* (05/12/2026) "All horizontal scrolling things add again a gradient left and right": every row that slides sideways fades out at
     the side where there's more to see, and stops fading once you reach that end; a row that fits has no fade. One watcher for all of
     them (the kinds row, the notes under it, the top menu, the brew card's kit, the chat's chips, the recipe's pickers, the bags) */
  (() => { const SEL = ".co-tabs .co-in, #askNote .nb-in, .nb-band .nb-in, .sec-list-in, .gd-pick, .big-row, .bag-tiles, .gb-kit > .gb-menu, .rl-row, .w-row, .roast-ask, .qt-btns, #tasteChips, #gdChips, .gb-chips, .chips, .gb-big .gb-bo";   /* (06/12/2026) the brew card's big lines too: at the end the last word reads in full */
    const F = "8px", set = (el) => { const m = el.scrollWidth - el.clientWidth, x = Math.abs(el.scrollLeft);
      const l = m > 2 && x > 1 ? F : "0px", r = m > 2 && m - x > 1 ? F : "0px";
      if (el.style.getPropertyValue("--fl") !== l) el.style.setProperty("--fl", l); if (el.style.getPropertyValue("--fr") !== r) el.style.setProperty("--fr", r); };
    /* (05/12/2026) "Horizontal menu pills still too transparent, like the search one": a mask on the row cut the pills' glass off from
       what's behind it (a masked row blurs nothing). A row of glass pills keeps no mask: two edges laid over it, in the page's colour, fade it instead */
    const edges = (el) => { const p = el.parentElement; if (!p || p.querySelector(":scope > .hf-e")) return; if (getComputedStyle(p).position === "static") p.style.position = "relative";
      for (const k of ["l", "r"]) { const i = document.createElement("i"); i.className = "hf-e hf-" + k; i.setAttribute("aria-hidden", "true"); p.appendChild(i); } };
    const sync = (el) => { if (!el.classList.contains("hf-g")) return; const p = el.parentElement, r = el.getBoundingClientRect(), pr = p.getBoundingClientRect();
      p.style.setProperty("--fl", el.style.getPropertyValue("--fl")); p.style.setProperty("--fr", el.style.getPropertyValue("--fr"));
      p.style.setProperty("--hfl", (r.left - pr.left) + "px"); p.style.setProperty("--hfr", (pr.right - r.right) + "px"); };
    let q = 0; const scan = () => { q = 0; document.querySelectorAll(SEL).forEach((el) => { const o = getComputedStyle(el).overflowX; if (o !== "auto" && o !== "scroll") return; el.classList.add("hf");
      if (!el.classList.contains("hf-g") && [...el.children].some((c) => getComputedStyle(c).backdropFilter !== "none")) { el.classList.add("hf-g"); edges(el); }
      set(el); sync(el); }); };
    const soon = () => { if (!q) q = requestAnimationFrame(scan); };   /* (07/12/2026) "when I click kit, the gradient to the right appears too late": the next frame, not 150 ms later */
    document.addEventListener("scroll", (e) => { const t = e.target; if (t && t.classList && t.classList.contains("hf")) { set(t); sync(t); } }, true);
    addEventListener("resize", soon); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); document.addEventListener("click", () => requestAnimationFrame(() => requestAnimationFrame(soon)), true);   /* a click that only opens something (the kit) adds no nodes: look again once it has drawn */ [0, 600, 2000].forEach((t) => setTimeout(scan, t)); })();
  /* (05/12/2026) "Make the horizontal menu go when the pills meet the Load 20 pill": stuck under the search bar, the kinds row (and a
     line stuck under it) is pushed up and away by Load more as it comes up, 8 px apart, instead of lying over it */
  (() => { let q = 0; const run = () => { q = 0; const t = $("coTabs"), m = $("shelfMore"); if (!t) return;
      const stuck = [t, ...["askNote", "fyNote", "followNote"].map($).filter((x) => x && !x.hidden && x.offsetHeight && getComputedStyle(x).position === "sticky")];
      let push = 0; if (m && m.offsetHeight && !m.hidden) { const top0 = parseFloat(getComputedStyle(t).top) || 0, low = Math.max(...stuck.map((x) => (parseFloat(getComputedStyle(x).top) || 0) + x.offsetHeight));
        const r = t.getBoundingClientRect(), y = r.top + (t._push || 0); if (y <= top0 + 1) push = Math.min(low + 8, Math.max(0, low - m.getBoundingClientRect().top)); }   /* (05/12/2026) "goes too far: make it go when exactly on top of Load more": it moves from the moment they touch, no sooner, no further than out of sight */
      if (push !== (t._push || 0)) { t._push = push; stuck.forEach((x) => { x.style.translate = push ? `0 ${-push}px` : ""; }); } };
    /* (06/12/2026) the browser does this now, fluidly (css/14-old-look.css: the shelf ends at Load more) */ void run; })();

/* (07/12/2026) a coffee whose recipe closes for any reason (Stop, Done, another coffee opened) folds back to its card */
(() => { const sh = document.getElementById("shelf"); if (!sh) return;
  new MutationObserver((ms) => { for (const m of ms) { const el = m.target; if (m.attributeName === "class" && el.matches && el.matches("#shelf > .item") && m.oldValue && /\bit-brewing\b/.test(m.oldValue) && !el.classList.contains("it-brewing")) el.classList.remove("it-open"); } })
    .observe(sh, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true }); })();
