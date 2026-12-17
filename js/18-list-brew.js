  // (11/12/2026) "Remove Back to top pill": at the end of the list the button goes (.fits hides it); Clear search and Clear the filters stay
  function fitsCheck() { const m = $("shelfMore"); if (m) m.classList.toggle("fits", m.dataset.top === "1" && !m.dataset.clear && !m.dataset.unfilter); }
  // the chat closed on a brew: unless its taste is still to come, its coffee is done with
  window.__chatShut = (soft) => { if (soft) return; state.text = ""; state.bag = null; state.roastPhoto = null; saveState(); workOut(); };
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
  window.addEventListener("click", (e) => { try { if (e.defaultPrevented) return; const a = e.target.closest && e.target.closest("a.buy-pill, a.buy-p:not(.ro-all), a[data-buy]"); if (!a || !/^https?:/.test(a.href || "")) return;
      if (/[?&]scantest\b/.test(location.search) || !/goccio\.co\.uk$/.test(location.hostname)) return;
      const row = a.closest(".item"), rn = row && row.querySelector("a[data-ro]"), ro = (rn && rn.dataset.ro) || new URL(a.href).hostname.replace(/^www\./, "");
      const body = JSON.stringify({ k: "buy", r: String(ro).slice(0, 80) }); if (!(navigator.sendBeacon && navigator.sendBeacon("/api/count", body))) fetch("/api/count", { method: "POST", keepalive: true, body }).catch(() => {}); } catch (x) {} });
  // a coffee by its name, wherever it was tapped (the list, a bag, a scan, the Journal): the brew opens on it
  const openListed = (r) => window.__brewChat && window.__brewChat(r);
  /* (17/12/2026) the coffee a brew is for: its words, its roast and process, and the usual kit. Nothing on the page moves or is drawn;
     the kit picked for the brew comes next (js/chat/02-brew-setup.js), then the recipe (workOut) */
  function takeCoffee(r) {
    Object.assign(state, listState(r)); state.roastPhoto = null; state.goal = "light";   // every coffee opens on the cup the recipe is built for
    // and on the same kit every time (Federico, 30/11/2026): Hario V60 and grinder Other, whatever was picked last
    state.brewer = "v60"; prefs.mill = "words"; savePrefs();
    // a roast or process you said for this coffee is kept for it (28/11/2026): a refresh, or opening it again, doesn't ask twice
    try { const pk = r && r.url && (JSON.parse(localStorage.getItem("v60.picks") || "{}") || {})[r.url]; if (pk) { if (pk.roast && !r.roast) state.roast = pk.roast; if (pk.process && !r.process) state.process = pk.process;   /* the roaster's own word wins, when there is one */ } } catch (e) {}
    // (30/11/2026) the roast level picked for this coffee on My bags (or brought by the bag) is the recipe's too: never asked again
    try { const bg = (bags || []).find((x) => x.id === bagId(r)), rk = (bg && bg.roast && ROAST[bg.roast] ? bg.roast : null) || (r && r.roast && ROAST[r.roast] ? r.roast : null);
      state.roastBag = false; if (rk && (!state.roast || state.roast === "auto" || state.roast === "unsure")) { state.roast = rk; state.roastBag = true; } } catch (e) {}
    try { const L = r && r.url ? shelf.find((x) => x.url === r.url) || r : r;   /* a bag keeps less than its listing: the notes come from the list */
      state.card = r && r.roaster ? { t: state.text, roaster: r.roaster, name: listName(r), origin: r.origin || L.origin, region: r.region || L.region, process: r.process || L.process, variety: r.variety || L.variety, notes: noteList(r).length ? noteList(r) : noteList(L) } : null; } catch (e) { state.card = null; }
    saveState();
  }
  // the coffee's name as the list shows it (M26, not M26 Aquiares Estate): the same in the list, the recipe and My bags
  const listName = (x) => { const s = x && x.roaster ? shelf.find((r) => r.roaster === x.roaster && r.name === x.name) : null;
    try { return (s ? coffeeName(s) ?? shortName(s) : x.roaster ? coffeeName(x) ?? shortName(x) : x.name) || x.name; } catch (e) { return x.name; } };
  /* (05/12/2026) "This is gorgeous. Can you put it online?": each coffee is a card of its own (on every screen since "Do it on desktop too"), folded to its tags, its name and
     its roaster, with Brew. A tap on the card (its name too) opens it: where the roaster is, what it tastes like, Buy and Save, and Brew
     turns orange. One card open at a time; the card tapped stays where it was on the screen. Styles at the end of css/14-old-look.css */
  document.addEventListener("click", (e) => { try { if (!e.target.closest) return;
    const card = e.target.closest("#shelf > .item"); if (!card || e.target.closest(".r, #gdTalk")) return;   /* (06/12/2026) "if I click Hario V60, C40 nothing happens": a tap in a brew inside the card is the brew's, never the card's */
    if (e.target.closest(".c-buy, .c-pr")) return;   /* (07/12/2026) the price on the card is a link to the shop (08/12: on its last line, .c-pr) */
    /* (07/12/2026) with no Close pill under an open coffee, a tap on its top (the arrow, the tags, the name) closes its recipe */
    /* (09/12/2026) "if I click on another coffee close the current opened recipe": with a recipe open the other coffees are dimmed; a tap on one
       closes the recipe (and opens nothing: the dimmed coffee was not what was being read) */
    { const cur = !card.classList.contains("it-brewing") && document.documentElement.classList.contains("brew-here") && document.querySelector("#shelf > .item.it-brewing");
      if (cur) { const x = cur.querySelector(".r > .btn.it-x, .r > .btn[data-i]"); if (x) { e.preventDefault(); e.stopPropagation(); x.click(); const fold = () => { if (!cur.classList.contains("it-brewing")) cur.classList.remove("it-open"); }; fold(); setTimeout(fold, 60); setTimeout(fold, 400); return; } } }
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
    if (h1) { const bar = document.querySelector(".top-in"), floor = (bar ? bar.getBoundingClientRect().bottom : 56) + 16;
      const by = Math.min(y0 + h1 + 12 - innerHeight, y0 - floor); if (by > 1) window.scrollBy({ top: by, behavior: calm ? "auto" : "smooth" }); } } catch (err) {} }, true);
  /* (05/12/2026) "First coffee in the list always toggled open": whenever the list is drawn (a kind of coffee, a search, the next day), its first
     coffee comes open; the others folded. Closing it keeps it closed until the list is drawn again */
  { const sh = $("shelf"); let first = null; const openFirst = () => { const it = sh && sh.querySelector(":scope > .item"); if (!it || it === first) return; first = it;
      if (!sh.querySelector(":scope > .item.it-open")) it.classList.add("it-open"); };
    if (sh && false) { new MutationObserver(openFirst).observe(sh, { childList: true }); openFirst(); } }   /* (06/12/2026) "Do not show this on first coffee": the first coffee comes folded like the rest, its pills only once tapped */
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
    /* (08/12/2026) each row is looked at once (does it scroll? are its pills glass?): every pick redrew the recipe card and every row on the
       page was looked at again, a fifth of the work of a pick. Rows not on screen (the old page) are left alone */
    const seenRow = new WeakMap();
    let q = 0; const scan = () => { q = 0; document.querySelectorAll(SEL).forEach((el) => { let ok = seenRow.get(el);
      if (ok === undefined) { if (!el.offsetParent) return; const o = getComputedStyle(el).overflowX; ok = o === "auto" || o === "scroll"; seenRow.set(el, ok);
        if (ok) { el.classList.add("hf"); if (!el.classList.contains("hf-g") && [...el.children].some((c) => getComputedStyle(c).backdropFilter !== "none")) { el.classList.add("hf-g"); edges(el); } } }
      if (!ok) return;
      set(el); sync(el); }); };
    const soon = () => { if (!q) q = requestAnimationFrame(scan); };   /* (07/12/2026) "when I click kit, the gradient to the right appears too late": the next frame, not 150 ms later */
    document.addEventListener("scroll", (e) => { const t = e.target; if (t && t.classList && t.classList.contains("hf")) { set(t); sync(t); } }, true);
    addEventListener("resize", soon); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); document.addEventListener("click", () => requestAnimationFrame(() => requestAnimationFrame(soon)), true);   /* a click that only opens something (the kit) adds no nodes: look again once it has drawn */ [0, 600, 2000].forEach((t) => setTimeout(scan, t)); })();

/* (07/12/2026) a coffee whose recipe closes for any reason (Stop, Done, another coffee opened) folds back to its card */
(() => { const sh = document.getElementById("shelf"); if (!sh) return;
  new MutationObserver((ms) => { for (const m of ms) { const el = m.target; if (m.attributeName === "class" && el.matches && el.matches("#shelf > .item") && m.oldValue && /\bit-brewing\b/.test(m.oldValue) && !el.classList.contains("it-brewing")) el.classList.remove("it-open"); } })
    .observe(sh, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true }); })();
