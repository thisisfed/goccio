  // ---------- a pill about to go back or go away: for its last three seconds it shrinks to a circle with the seconds left in it ----------
  // no countdowns any more: pills keep their words until they change (kept as no-ops so their callers stay simple)
  function cdShow(el, n) { return;
    if (!el.classList.contains("cd")) { el._cdHtml = el.innerHTML; el.style.width = el.offsetWidth + "px"; void el.offsetWidth; el.classList.add("cd"); el.style.width = ""; }
    el.textContent = n;
  }
  function cdStop(el) { clearInterval(el._cdT); el._cdT = 0;
    if (el.classList.contains("cd")) { el.classList.remove("cd"); if (el._cdHtml != null) el.innerHTML = el._cdHtml; el._cdHtml = null; } }
  function cdRun(el, ms, end) {   // end() once the time is up; the pill is itself again before it runs
    cdStop(el); const until = performance.now() + ms;
    el._cdT = setInterval(() => { if (!el.isConnected) return cdStop(el);
      const left = Math.ceil((until - performance.now()) / 1000);
      if (left <= 0) { cdStop(el); if (end) end(); } else if (left <= 3) cdShow(el, left); }, 100);
  }
  // an open list that folds back by itself counts down its last three seconds: the one picked pill (Everywhere, All)
  // shrinks to a circle with 3 2 1 in it; where several or none are picked (My equipment, Extras) a circle at the end counts
  function cdRestore(box) { box.querySelectorAll("button.chip.cd").forEach((c) => cdStop(c)); box.querySelectorAll(":scope > .cd-tail").forEach((t) => t.remove()); }
  function cdTail(box, ms) {
    clearInterval(box._cdT); cdRestore(box); return; const until = performance.now() + ms;
    box._cdT = setInterval(() => { const left = Math.ceil((until - performance.now()) / 1000);
      if (left <= 0 || !box.isConnected) { clearInterval(box._cdT); box.querySelectorAll(":scope > .cd-tail").forEach((t) => t.remove()); return; }
      if (left > 3) return;
      const on = [...box.querySelectorAll('button.chip[aria-pressed="true"]:not(.gear-more)')];
      if (on.length === 1) { cdShow(on[0], left); return; }
      let t = box.querySelector(":scope > .cd-tail");
      if (!t) { t = document.createElement("span"); t.className = "chip cd cd-tail"; t.setAttribute("aria-hidden", "true"); box.appendChild(t); } t.textContent = left; }, 100);
  }
  const keepShelfTop = () => { requestAnimationFrame(fitShelf); setTimeout(fitShelf, 120); setTimeout(fitShelf, 350); };
  // the price first; a tap shows Buy?, a second tap goes to the shop
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest(".buy-pill[data-price]"); if (!a || a.classList.contains("armed")) return;
    e.preventDefault(); document.querySelectorAll(".buy-pill.armed").forEach((o) => { cdStop(o); o.classList.remove("armed"); o.textContent = o.dataset.price; });
    a.classList.add("armed"); a.textContent = "Buy?";
    cdRun(a, 5000, () => { a.classList.remove("armed"); a.textContent = a.dataset.price; }); });
  ["shelfR", "shelfF", "shelfX"].forEach((id) => $(id).addEventListener("click", keepShelfTop));
  async function loadShelf() { let early = false; if (window.__engineOnly) return;
    try {
      fetch("/data/promoted.json", { cache: "no-cache" }).then((x) => x.ok ? x.json() : []).then((d) => { promos = Array.isArray(d) ? d : []; if (promosNow().length && shelf.length) renderShelf(); }).catch(() => {});
      // the whole list is big: today's new coffees (a small file made when the site is published) go on screen first,
      // and the full list takes over as soon as it's in. With no small file, it's the full list as before
      // the full list starts once the small first file is in, so the two don't share a slow connection (the first screen comes sooner)
      const getList = (u) => fetch(u, { cache: "no-cache" }).then((res) => { if (!res.ok) throw new Error(res.status); return res.json(); })
        .then((d) => { if (d && Array.isArray(d.releases)) d.releases = d.releases.filter((r) => !r.not_coffee); return d; });   /* (01/12/2026) a brewer or gift card among the coffees never shows, from whichever file */
      const startFull = () => { const f = getList("/data/list.json").catch(() => getList("/data/releases.json")); f.catch(() => {}); return f; };   // list.json: the list without the fields the page never reads (scripts/build.py); releases.json when it isn't there
      let full = null;
      const apply = (d, part) => {
      shelfPart = part ? (d.total || 0) : 0;
      shelfDayN = part && d.day_n ? d.day_n : null; shelfDayRo = part && d.day_ro ? d.day_ro : null; shelfSibs = part && Array.isArray(d.sibs) ? d.sibs.filter((r) => r && r.name && r.roaster) : [];   // the small first file says how many each day holds in the whole list, and brings the coffees that share a name with one on it, so nothing on screen changes when the full list takes over
      shelf = (d.releases || []).filter((r) => r.name && r.roaster); if (LANG === "it" && window.__learnIt) window.__learnIt(shelf);
      /* (30/11/2026) one card per coffee, always: the same roaster, name, process and variety in two bag sizes (or a "-1" copy of the page) shows once,
         the cheaper (smaller) bag kept */
      { const pn = (r) => { const m = /[\d.,]+/.exec(String(r.price || "")); return m ? parseFloat(m[0].replace(/,(?=\d{3}\b)/g, "").replace(",", ".")) : Infinity; };
        const k = (r) => [r.roaster, String(r.name).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim(), String(r.process || "").toLowerCase(), String(r.variety || "").toLowerCase()].join("|");
        const at = new Map(), out = [];
        shelf.forEach((r) => { const key = k(r), i = at.get(key); if (i == null) { at.set(key, out.length); out.push(r); return; }
          const o = out[i]; if (pn(r) < pn(o)) out[i] = { ...r, notes: (r.notes && r.notes.length) ? r.notes : o.notes, found: o.found < r.found ? o.found : r.found }; });
        shelf = out; }
      knownRoasters = (d.roasters || []).map((r) => r && r.name).filter(Boolean);
      roShops = new Map((d.roasters || []).filter((r) => r && r.name && r.shop).map((r) => [r.name, r.shop]));
      /* (03/12/2026) "If shops have no coffees make them not appear anywhere": a roaster counts as joined, in any number shown, only once it has a coffee on the list */
      { const has = new Set(shelf.map((x) => x.roaster)); if (!part) roFirst.clear(); (d.roasters || []).forEach((r) => { if (r && r.name && r.first_seen && (part || has.has(r.name))) roFirst.set(r.name, String(r.first_seen).slice(0, 10)); }); }   // kept from the first file too: the whole list's file has every roaster
      roCcy = new Map((d.roasters || []).filter((r) => r && r.name && r.currency).map((r) => [r.name, r.currency])); priceLots();
      shelfRo = roParam();
      scanDay = (d.updated || "").slice(0, 10);
      { const nR = part && d.roasters_n ? d.roasters_n : new Set(shelf.map((x) => x.roaster)).size, nC = part && d.total ? d.total : shelf.length;   // roasters with at least one coffee on the list today
        if (shelf.length && nR && $("heroLive")) { $("heroLiveT").textContent = `${nR.toLocaleString("en-GB")} roasters, ${nC.toLocaleString("en-GB")} coffees`; $("heroLive").hidden = false;
          // how many coffees the last scan added, and when: "732 roasters, 202 coffees added today."
          const aDay = part && d.added_day ? d.added_day : shelf.reduce((m, x) => (x.found || "") > m ? x.found : m, ""), aN = part && d.added_n != null ? d.added_n : shelf.filter((x) => x.found === aDay).length;
          const ymd0 = (k) => { const t = new Date(); t.setDate(t.getDate() - k); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };
          const it0 = LANG === "it", when = aDay === ymd0(0) ? (it0 ? "oggi" : "today") : aDay === ymd0(1) ? (it0 ? "ieri" : "yesterday") : aDay ? (it0 ? "il " : "on ") + isoDm(aDay) : "";
          // and how many roasters joined that day (the totals are in the search box): "202 coffees and 12 roasters added yesterday."
          const aR = part && d.added_roasters_n != null ? d.added_roasters_n : (() => { const has = new Set(shelf.map((x) => x.roaster)); return (d.roasters || []).filter((x) => x && x.first_seen === aDay && has.has(x.name)).length; })();
          window.__roN = nR; window.__coN = nC; window.__addN = aN; window.__addDay = aDay;   // one count for the whole site: the hero, the search box, the list button and Goccio all say this
          const loc0 = it0 ? "it-IT" : "en-GB", cN = `${aN.toLocaleString(loc0, { useGrouping: "always" })} ${it0 ? "caffè" : "coffee" + (aN === 1 ? "" : "s")}`, rN = aR > 0 ? ` ${it0 ? "e" : "and"} ${aR.toLocaleString(loc0, { useGrouping: "always" })} ${it0 ? (aR === 1 ? "torrefazione" : "torrefazioni") : "roaster" + (aR === 1 ? "" : "s")}` : "";
          // only the roasters now ("24 roasters added yesterday."): the day's coffees are counted over the list, "Added yesterday, 345 coffees"
          const added = aR > 0 && when ? `${aR.toLocaleString(loc0, { useGrouping: "always" })} ${it0 ? (aR === 1 ? "nuova torrefazione" : "nuove torrefazioni") : "new roaster" + (aR === 1 ? "" : "s")} ${when}.` : "";   // "40 new roasters today.": "added" is the list's word
          if (window.__searchHint) try { window.__searchHint(); } catch (e) {}
          // the totals sit on a second line under today's news, now that a phone's search box no longer shows them
          const g0 = { useGrouping: "always" }, tot = it0 ? `${nC.toLocaleString(loc0, g0)} caffè, ${nR.toLocaleString(loc0, g0)} torrefazioni in totale.` : `${nC.toLocaleString(loc0, { useGrouping: "always" })} coffees, ${nR.toLocaleString(loc0, { useGrouping: "always" })} roasters in total.`;
          if ($("wmTot")) $("wmTot").hidden = true;   // the totals live in the search box now (25/11/2026), not under the slogan
          // what a newcomer needs: how many shops are read, and that it happens daily ("792 roasters checked every morning."), not the day's joiners
          // one promise with the scale in it, no dot line under it: "Every new coffee from 792 roasters, with its recipe before you buy."
          { const ld = document.querySelector(".wm-more .wm-tagline"); const lt = ld && (ld.querySelector(".tg-t") || ld); if (lt) lt.textContent = it0 ? "il tuo caffè, preparato bene." : "your coffee, brewed right."; }   /* (06/12/2026) the line for the search-first home page */   /* 26/11/2026: the promise is the line under the name now, "Read the bag" closes the first screen */   // short (26/11/2026): the roaster count is already in the search box above it
          /* (03/12/2026) the big screens' second line counts from the live list, to the thousand below: "2,000+", never stale */
          /* (06/12/2026) "add current numbers": the count itself, as the search box says it ("New coffees from 3,228 roasters"), not "3,000+" */
          { const ld2 = document.querySelector(".wm-more .wm-lead"); if (ld2 && nR >= 100) ld2.textContent = it0 ? `Caffè nuovi da ${nR.toLocaleString(loc0, g0)} torrefazioni, ogni giorno e gratis` : `New coffees from ${nR.toLocaleString(loc0, { useGrouping: "always" })} roasters, daily and free`; }
          if ($("wmLive")) $("wmLive").hidden = true; } }
      renderShelfV();
      renderShelf();
      document.documentElement.classList.remove("wait");
      // ?howwasit: a look at the end of a brew without brewing. Opens the newest coffee and goes straight to its "How was it?"
      // (answers given here are kept on this device only, never counted)
      if (PREVIEW_TASTE && !PREVIEW_TASTE.done && !part) { PREVIEW_TASTE.done = true; setTimeout(() => { const b = $("shelf").querySelector(".item .btn[data-i]"); if (!b) return; b.click();
          setTimeout(() => { snapJ(); brewDone = true; try { brewDoneUI(true); } catch (e) {} $("logBox").classList.remove("saved"); $("logBox").classList.add("quick"); $("suggest").hidden = true; journalOn(); toJournal(); }, 1200); }, 400); }
      $("shelf").classList.remove("loading"); $("shelf").removeAttribute("aria-busy");
      try { renderBags(); } catch (e) {}   // bags saved before the city was kept pick it up from the list
      };
      if (!roParam() && !/^#brew=/.test(location.hash)) try {
        const d0 = await fetch("/data/latest.json").then((x) => x.ok ? x.json() : null).catch(() => null);   // preloaded in the head
        full = startFull();
        if (d0 && Array.isArray(d0.releases) && d0.releases.length >= 5) { apply(d0, true); early = true; } } catch (e) {}
      if (!full) full = startFull();
      /* (06/12/2026) "if I click Start on a coffee's page it should show the timer, now I see a different coffee": the page hands its coffee over,
         so the brew opens on it at once instead of after the whole list (several seconds on a phone, with the home list showing meanwhile) */
      let goR = null; try { const mm = location.hash.match(/^#brew=([^&]+)/), g = JSON.parse(sessionStorage.getItem("goccio.goR") || "null"); sessionStorage.removeItem("goccio.goR");
        if (mm && g && g.url && g.url === decodeURIComponent(mm[1])) goR = g; } catch (e) {}
      if (goR) full.then((d) => { try { apply(d, false); } catch (e) {} }); else apply(await full, false);
      // a coffee's own page links here with #brew=<its shop link>: open its recipe straight away
      { let m = location.hash.match(/^#brew=([^&]+)(?:&b=([a-z0-9]+))?(?:&r=([A-Za-z0-9_-]+))?(&go)?$/); const goT = !!(m && m[4]); if (goT) { document.documentElement.classList.add("go-brew"); setTimeout(() => document.documentElement.classList.remove("go-brew"), 12000); }   /* the recipe isn't shown on the way to the timer */   /* &go: from a coffee's own page, straight to the timer (03/12/2026) */
        if (m) try { if (sessionStorage.getItem("v60.doneBrew") === decodeURIComponent(m[1])) { history.replaceState(history.state, "", location.pathname + location.search); m = null; } } catch (e) {}   /* (01/12/2026) a coffee already brewed and logged: home, not its recipe again */
        /* (02/12/2026) "If I am in the chat setting up a brew and I refresh, I see the page I do not want to see EVER AGAIN": a refresh while the
           chat was open goes back to the chat on that coffee, never the old recipe page */
        { let ch = null; try { ch = JSON.parse(sessionStorage.getItem("v60.chatOpen") || "null"); sessionStorage.removeItem("v60.chatOpen"); } catch (e) {}
          const nav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0] || {}).type;
          if (ch && nav === "reload") { const u = m ? (() => { try { return decodeURIComponent(m[1]); } catch (e) { return ""; } })() : ch.url || "";
            if (m) { history.replaceState(null, "", location.pathname + location.search); m = null; }
            const r = u && shelf.find((x) => x.url === u);
            /* (03/12/2026) the coffee being set up comes back; a brew with no listed coffee starts again; a plain chat just reopens, its messages kept (it was wiped into "Which coffee?") */
            setTimeout(() => { try { if (r && window.__brewChat) window.__brewChat(r); else if (ch.brew !== false && window.__brewChat) window.__brewChat(); else if (window.__chatBack) window.__chatBack(); } catch (e) {} }, 300); } }
        /* (04/12/2026) "If I brew, close the brew and refresh the page I end up here. Nope. I do not want to see this page ever again, keep the
           information but hide it": a #brew= link never opens the old recipe page. The address is tidied; a coffee's own Brew link (or a shared
           recipe) opens the chat brew on that coffee instead; a refresh is just home. The page itself stays, hidden, for the chat to work from */
        if (m) { let u = ""; try { u = decodeURIComponent(m[1]); } catch (e) {} history.replaceState(null, "", location.pathname + location.search);
          const nav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0] || {}).type, r = u && (shelf.find((x) => x.url === u) || (goR && goR.url === u ? goR : null));
          /* (05/12/2026) the choices made on the coffee's own page (&b= the brewer, &r= grinder, grams, cup, hot or iced) come with it into the
             chat brew, said as a line ("AeroPress, Fellow Ode Gen 2, 15 g, balanced"), and a Brew link's &go starts the timer straight away */
          let line = null, cupW = null; try { const so = m[3] ? b64d(m[3]) : null, bk = (so && so.b) || m[2], B = bk && BREWERS[bk], G = so && so.m && GRINDERS[so.m];
            line = [so && so.d ? so.d + " g" : "", B && B.name, G && G.name, so && so.s === "iced" ? "iced" : ""].filter(Boolean).join(", ") || null; cupW = so && so.g || null; } catch (e) {}   /* the grams first: "Ode Gen 2" has a number in it */
          if (r && nav !== "reload") setTimeout(() => { try { window.__brewChat && window.__brewChat(r, null, line || undefined);
            /* the cup picked there, as a tap on the Cup pill; then, for &go, Start once the card has settled (a card takes no tap in its first 0.7 s) */
            const t0 = Date.now(); let seen = 0, cupDone = !cupW; const tick = () => { const c = document.querySelector("#gdSay > .gd-brew.gb-wait:not(.gb-swap)"), b = c && c.querySelector(".gb-pause");
                if (c && !seen) seen = Date.now();
                if (c && !cupDone && Date.now() - seen > 300) { cupDone = true; seen = 0; try { if (window.__gbChoices && window.__gbChoices("cup").some(([, v]) => v === cupW)) window.__gbPick("cup", cupW); } catch (e) {} }
                else if (goT && cupDone && b && b.offsetParent && !c.classList.contains("gb-need") && seen && Date.now() - seen > 900) { b.click(); return; }
                else if (!goT && cupDone) return;
                if (Date.now() - t0 < 15000) setTimeout(tick, 150); }; setTimeout(tick, 500); } catch (e) {} }, 300); m = null; }
        if (m) { let u = ""; try { u = decodeURIComponent(m[1]); } catch (e) {}
          let so = null; if (m[3]) try { so = b64d(m[3]); } catch (e) {}
          // a shared recipe: once the coffee is open, its numbers as they were sent, and the coffee shown from its tags down (29/11/2026)
          const sent = () => { if (!so) return; setTimeout(() => { try { applyShared(so, true); renderAllOpts(); render(); } catch (e) {}
            setTimeout(() => { const it = document.querySelector("#shelf .item.brewing") || document.querySelector(".item.brewing"), tg = it && it.querySelector(".tags"), top = document.querySelector(".top");
              if (tg) window.scrollTo({ top: Math.max(0, tg.getBoundingClientRect().top + scrollY - (top ? top.getBoundingClientRect().bottom : 0) - 14), behavior: "instant" }); }, 450); }, 350); };
          // a link can name the brewer too: #brew=<coffee link>&b=april opens that coffee's recipe for the April Brewer (28/11/2026)
          if (m[2] && BREWERS[m[2]] && m[2] !== brewerOf(state)) try { setBrewer(m[2]); renderAllOpts(); } catch (e) {}
          history.replaceState(null, "", location.pathname + location.search); const r = u && shelf.find((x) => x.url === u);
          // open in the list, where it was, when it's there (a refresh on a coffee's recipe); otherwise as its own recipe
          // not among the rows shown: brought to the top of the list first, so a shared link opens it in its row like any coffee (28/11/2026)
          if (r) { const i = shelf.indexOf(r); let btn = $("shelf").querySelector(`button[data-i="${i}"]`);
            if (!btn) { window.__pinCo = { url: r.url, q: "" }; try { renderShelf(); } catch (e) {} btn = $("shelf").querySelector(`button[data-i="${i}"]`); }
            if (btn) brewThis(r, true, true); else brewThis(r); sent(); if (goT) setTimeout(() => { try { render(); openBrew(); } catch (e) {} document.documentElement.classList.remove("go-brew"); }, 500); }
          // a coffee that has sold out (its own page stays up for a year): opened from the past coffees, as its own recipe (28/11/2026)
          else if (u) loadPast().then((rows) => { const p = rows.find((x) => x.url === u); if (p) { brewThis(p); try { coHead(p, true); } catch (e) {} sent(); if (goT) setTimeout(() => { try { render(); openBrew(); } catch (e) {} document.documentElement.classList.remove("go-brew"); }, 500); } else if (so && applyShared(so, false)) { $("coffeeIn").value = state.text; renderAllOpts(); render(); goRecipe(); try { state.bag && coHead(state.bag, true); } catch (e) {} } }).catch(() => {}); } }
    } catch (e) { if (early) return; $("shelfMeta").textContent = "Couldn’t load the coffee list. Refresh to try again."; $("shelfMeta").hidden = false; document.documentElement.classList.remove("wait"); }
    finally { $("shelf").classList.remove("loading"); $("shelf").removeAttribute("aria-busy"); }
  }


  // ---------- For roasters: Get your roastery listed and Ask to be removed, a page in the page (27/11/2026) ----------
  // the hero's first band (27/11/2026): Goccio's foot 16 px over the tagline's capitals, as every band is 16 + its words + 16
  { const wmFit = () => { const w = document.querySelector(".wm-screen > .wordmark"), sp = $("wm"), tg = document.querySelector(".wm-more .wm-tagline"); if (!w || !sp || !tg || !w.offsetHeight) return;
      const met = (e) => { const cs = getComputedStyle(e), c = document.createElement("canvas").getContext("2d"); c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const m = c.measureText("Hxgy"), h = c.measureText("H"), r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects(); return q.length ? { top: q[0].top + m.fontBoundingBoxAscent - h.actualBoundingBoxAscent, base: q[q.length - 1].top + m.fontBoundingBoxAscent, ink: q[q.length - 1].top + m.fontBoundingBoxAscent + Math.max(0, c.measureText(e.textContent).actualBoundingBoxDescent) } : null; };
      // measured with no transition running: mid-slide, the computed place was the old one, so each fit added its own 3 px (the refresh jump)
      const tr0 = w.style.transition; w.style.transition = "none"; w.style.removeProperty("translate"); void w.offsetHeight;
      const a = met(sp), t = met(tg); if (!a || !t) { w.style.transition = tr0; return; } const base0 = getComputedStyle(w).translate; const y0 = base0 && base0 !== "none" ? parseFloat(base0.split(" ")[1] || "0") : 0;
      let yy = +(y0 + (t.top - 16.5 - a.ink)).toFixed(2);   // (02/12/2026) from the foot of the letters as drawn (the round ones dip under the line), 16.5 px: the line sits in a 44 px band like the kinds row
      // (30/11/2026) a measure taken mid-load (the tagline not laid out yet, a font still coming) once moved the name out of sight, the
      // drop and the tagline on screen with nothing between them: a move bigger than the name itself is never right, so it stays put
      const bad = !isFinite(yy) || Math.abs(yy) > w.offsetHeight * .6; if (bad) yy = 0;
      w.style.translate = `0 ${yy}px`; void w.offsetHeight; w.style.transition = tr0;
      // kept for the next visit, so the wordmark starts where it ends up and never jumps on a refresh (28/11/2026)
      try { if (bad) localStorage.removeItem("v60.wmY"); else if (document.fonts && document.fonts.status === "loaded") localStorage.setItem("v60.wmY", JSON.stringify({ w: innerWidth, h: innerHeight, y: yy })); } catch (e) {} };
    if (document.fonts) document.fonts.ready.then(wmFit); [600, 1500, 4000].forEach((ms) => setTimeout(wmFit, ms));
    // a window made wider or narrower: fitted again once the page has settled into its new width, not mid-resize (28/11/2026:
    // the wordmark kept the old width's place, too high on a phone width, over the tagline when made wide again)
    { let rt2 = 0; addEventListener("resize", () => { clearTimeout(rt2); requestAnimationFrame(wmFit); rt2 = setTimeout(wmFit, 700); }); } }   /* (01/12/2026) fitted on the frame itself, not 120 ms later: the name jumped after every drag */
  // the coffees' rag (28/11/2026): each card's two lines of type broken by hand, the way a typesetter would, not word by word as they
  // fill: no word left alone on a line, no line ending on "and", the last line never a stub, the lines' ends free to vary. Every gap
  // inside a line becomes a non-breaking space and the chosen breaks stay spaces, worked out again when the column changes width
  { const cv = document.createElement("canvas").getContext("2d"), WEAK = /^(?:and|or|&|with|of|the|a|an|to|in|by|e|ed|o|con|di|da|del|della|il|la|lo|le|i|gli|un|una|-|–|—|\/|\|)$/i;
    const nodes = (el, skip) => { const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) if (!skip || !skip.contains(t)) out.push(t); return out; };
    const rag = (el, skip) => { if (!el || !el.isConnected) return; const ts = nodes(el, skip); if (!ts.length) return;
      ts.forEach((t) => { if (t.__rag) t.nodeValue = t.nodeValue.replace(/\u00a0/g, " "); t.nodeValue = t.nodeValue.replace(/ {2,}/g, " "); t.__rag = true; });   // two spaces left one at a line's start ("Mexiko - / ␣Mörkrost")
      const cs = getComputedStyle(el), W = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2; if (W < 80) return;
      cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const ls = parseFloat(cs.letterSpacing) || 0;
      const mw = (s) => cv.measureText(s).width + ls * s.length;
      // the words and the gaps between them, across the spans (a gap is a place in a text node)
      const words = [], gaps = [], at = []; let cur = "", st = null;
      ts.forEach((t) => { const v = t.nodeValue; for (let i = 0; i < v.length; i++) { if (v[i] === " ") { if (cur) { words.push(cur); at.push([st, t, i]); cur = ""; gaps.push({ t, i }); } else if (words.length > gaps.length) gaps.push({ t, i }); }
        else { if (!cur) st = [t, i]; cur += v[i]; } } if (cur) { at.push([st, t, v.length]); words.push(cur); cur = ""; } });
      // a word that ran across two spans was counted twice: then leave the card to the browser
      const n = words.length; if (n < 3 || gaps.length < n - 1) return;
      // each word measured where it stands (its real kerning and spacing), not guessed from the font
      const rg = document.createRange(); const ww = at.map(([[t0, i0], t1, i1]) => { rg.setStart(t0, i0); rg.setEnd(t1, i1); return rg.getBoundingClientRect().width; });
      const sp = mw(" "), BIG = 1e9;
      const len = (i, j) => { let s = 0; for (let k = i; k <= j; k++) s += ww[k]; return s + sp * (j - i); };
      if (len(0, n - 1) <= W) { gaps.forEach((g) => { g.t.nodeValue = g.t.nodeValue.slice(0, g.i) + " " + g.t.nodeValue.slice(g.i + 1); }); return; }   // one line: nothing to choose
      // the roaster's name ("Viento Coffee Company:") stays on one line whenever it fits on one (28/11/2026)
      const rk = words.findIndex((w) => /:$/.test(w)), roFits = rk > 0 && rk < n - 1 && len(0, rk) <= W;
      const best = new Array(n + 1).fill(BIG), from = new Array(n + 1).fill(-1); best[0] = 0;
      for (let j = 1; j <= n; j++) for (let i = j - 1; i >= 0; i--) { const L = len(i, j - 1); if (L > W) break; if (best[i] >= BIG) continue;
        const last = j === n, one = j - 1 === i; let c = last ? (L < W * 0.3 ? W * W * 0.6 : L < W * 0.45 ? W * W * 0.15 : 0) : (W - L) * (W - L);
        if (!last && WEAK.test(words[j - 1].replace(/[.,;:!?]+$/, ""))) c += W * W * 0.5;   // "and" opens the next line, never ends this one
        if (!last && /^[^\p{L}\p{N}]+$/u.test(words[j])) c += BIG;   // a stray ":" never opens a line
        if (!last && roFits && j - 1 < rk) c += W * W * 3;   // not inside the roaster's name
        if (!last && !/[,;:.!?]$/.test(words[j - 1]) && !WEAK.test(words[j])) c += W * W * 0.4;   // a break inside a name or a note ("yellow / peach") only when nothing better fits
        if (one && !(last && n === 1) && !/:$/.test(words[i])) c += W * W * (last ? 1.2 : 0.8);   // a word on its own (the roaster and its colon may stand alone: "September: / Finca Arashi")
        if (best[i] + c < best[j]) { best[j] = best[i] + c; from[j] = i; } }
      if (best[n] >= BIG) return; const brk = new Set(); for (let j = n; j > 0; j = from[j]) if (from[j] > 0) brk.add(from[j] - 1);   // a break after word k
      gaps.forEach((g, k) => { const ch = brk.has(k) ? " " : "\u00a0"; g.t.nodeValue = g.t.nodeValue.slice(0, g.i) + ch + g.t.nodeValue.slice(g.i + 1); });
      // checked as drawn (28/11/2026: "cand / y."): a line the phone's own type made wider than measured got a word broken in two. More lines
      // than planned means a word was split: then every gap goes back to a plain space and the browser wraps between words, as it always can
      { const tops = new Set(), r2 = document.createRange(); ts.forEach((t) => { if (!t.nodeValue.trim()) return; r2.selectNodeContents(t); [...r2.getClientRects()].forEach((q) => { if (q.width > 0.5) tops.add(Math.round(q.top / 4)); }); });
        if (tops.size > brk.size + 1) ts.forEach((t) => { t.nodeValue = t.nodeValue.replace(/\u00a0/g, " "); }); } };
    // the first line (roaster and name) and the notes, a block of their own under it, each set on its own
    const card = (it) => { const p = it.querySelector(".name.sent"); if (!p) return; const t = p.querySelector(".s-t.s-line"); rag(p, t); };   /* the notes are left to flow (29/11/2026) */
    const all = () => document.querySelectorAll("#shelf .item").forEach(card);
    const sh = $("shelf"); let w0 = 0, q = 0; const soon = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; all(); }); };
    if (sh) { new MutationObserver(soon).observe(sh, { childList: true });
      if ("ResizeObserver" in window) new ResizeObserver((es) => { const w = es[0].contentRect.width; if (Math.abs(w - w0) > 1) { w0 = w; soon(); } }).observe(sh);
      if (document.fonts) document.fonts.ready.then(soon); window.__rag = all; } }
  // rows that scroll sideways say so: a fade at the side with more to see (27/11/2026)
  // every sideways line shows a small arrow at its right end while there is more that way (29/11/2026); a tap moves on: the next
  // name on the brewer and grinder lines, a stretch of the line on the others. (The tabs over the list have their own, the same.)
  // (29/11/2026) and one at the left once the line has moved, to go back: both in the middle, only the left one at the end
  { const picks = (el) => !!(el && el.closest && el.closest("#cupPick, #methodPick, #servePick, .miss-ro"));   // lines where ‹ › choose, not scroll
    const opts = (el) => [...el.querySelectorAll(".w-opt")].filter((o) => !o.classList.contains("rp-go"));   // the roasts, not "Scan the beans"
    const mk = (el, back) => { const inl = !!el.closest("#rbody"), a = document.createElement(inl ? "span" : "button"); if (!inl) a.type = "button";   /* (01/12/2026) inside the recipe they sit in a button: a plain span, hidden from screen readers, not a button in a button */ a.className = "sx-more" + (back ? " sx-less" : "") + (inl ? " sx-in" : ""); a.tabIndex = -1; a.setAttribute("aria-hidden", "true");
      a.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';
      a.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault();
        if (picks(el)) { const os = opts(el), i = os.findIndex((o) => o.getAttribute("aria-selected") === "true"), nx = os[i < 0 ? (back ? -1 : 0) : i + (back ? -1 : 1)]; if (nx) { nx.click(); setTimeout(() => { const r = el.matches(".w-row") ? el : el.querySelector(".w-row"); const now = picks(r || el) ? (r || el).querySelector('[aria-selected="true"]') : null; if (now && r) { const l = now.offsetLeft - r.offsetLeft, rr = l + now.offsetWidth; if (rr > r.scrollLeft + r.clientWidth - 32) r.scrollLeft = rr - r.clientWidth + 48; else if (l < r.scrollLeft + 12) r.scrollLeft = Math.max(0, l - 12); }   /* sideways only: the page itself never moves */ more(el); }, 80); } return; }   // the cup and the roast: ‹ › pick the one before or after (29/11/2026)
        if (el.matches(".big-row, .dose-row")) el.dispatchEvent(new KeyboardEvent("keydown", { key: back ? "ArrowLeft" : "ArrowRight", bubbles: true })); else el.scrollBy({ left: (back ? -1 : 1) * Math.max(80, el.clientWidth * 0.6), behavior: "smooth" }); });
      return a; };
    const more = (el) => { if (el.classList.contains("co-in") || el.classList.contains("nb-in")) return; let par = el.parentElement; if (par && par.classList.contains("dose-wrap")) par = par.parentElement;   /* the coffee's line sits in a wrapper with its fixed g (29/11/2026) */ if (!par) return;
      const a = el.__more || (el.__more = mk(el, false)), z = el.__less || (el.__less = mk(el, true));
      // in the recipe the two arrows sit beside the line's title, ‹ ›, each dim when there's no more that way (29/11/2026)
      if (a.classList.contains("sx-in")) { const ti = par.querySelector(":scope > .sub2, :scope > .xp-t, :scope > [data-pick]"); if (!ti) return;
        let nav = ti.querySelector(":scope > .sx-nav"); if (!nav) { nav = document.createElement("span"); nav.className = "sx-nav"; ti.appendChild(nav); }
        if (a.parentElement !== nav) { nav.appendChild(z); nav.appendChild(a); }
        if (picks(el)) { const os = opts(el), i = os.findIndex((o) => o.getAttribute("aria-selected") === "true"); a.classList.toggle("on", i < os.length - 1); z.classList.toggle("on", i > 0); nav.hidden = false;
          if (!el.__shown && i >= 0) { el.__shown = 1; try { window.__selStart && window.__selStart(el); } catch (e) {} }   // (30/11/2026) redrawn after a pick: the pick at the start of the line
          if (!el.__cupw) { el.__cupw = 1; el.addEventListener("click", () => setTimeout(() => more(el), 60)); } return; }
        a.classList.toggle("on", el.classList.contains("sx-r")); z.classList.toggle("on", el.classList.contains("sx-l")); nav.hidden = !el.classList.contains("sx-r") && !el.classList.contains("sx-l"); return; }
      if (a.parentElement !== par || z.parentElement !== par) { if (getComputedStyle(par).position === "static") par.style.position = "relative"; par.appendChild(a); par.appendChild(z); }
      const on = el.classList.contains("sx-r"), onL = el.classList.contains("sx-l"); a.classList.toggle("on", on); z.classList.toggle("on", onL);
      // a line that runs on past its cell to the screen's edge: the arrow covers that stretch too, its mark kept at the cell's edge
      // the brewer, grinder and coffee lines keep the one in use at their start, so a left arrow there would sit on it (29/11/2026):
      // on those the two arrows stand side by side at the right end, ‹ ›, and only ‹ once the line is at its end
      const pair = el.matches(".big-row, .dose-row"), r = par.clientWidth - el.offsetLeft - el.offsetWidth, bleed = Math.max(0, -r), right = r > 0 ? r : Math.min(0, r);
      if (on) { a.style.top = el.offsetTop + "px"; a.style.height = el.offsetHeight + "px";
        a.style.right = right + "px"; a.style.paddingRight = bleed + "px"; a.style.width = (44 + bleed) + "px"; }
      if (onL) { z.style.top = el.offsetTop + "px"; z.style.height = el.offsetHeight + "px"; z.classList.toggle("sx-pair", pair); z.classList.toggle("sx-with", pair && on);
        if (pair) { z.style.left = "auto"; z.style.paddingLeft = "0"; z.style.right = (on ? right + bleed + 22 : right) + "px"; z.style.paddingRight = (on ? 0 : bleed) + "px"; z.style.width = (on ? 24 : 44 + bleed) + "px"; }
        else { const l = el.offsetLeft; z.style.left = l + "px"; z.style.paddingLeft = Math.max(0, -l) + "px"; z.style.width = (44 + Math.max(0, -l)) + "px"; } } };
    // the arrow keys move a sideways line (29/11/2026): the one that has focus (each can take it), else the last one the pointer was over;
    // never while typing. The brewer, grinder and coffee lines move one name at a time, as their own keys already do
    let hoverRow = null, ptX = -1, ptY = -1; addEventListener("pointermove", (e) => { ptX = e.clientX; ptY = e.clientY; }, { passive: true });
    const keyRow = (el) => { if (el.__key) return; el.__key = true; if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
      el.addEventListener("pointerenter", () => { hoverRow = el; }); el.addEventListener("pointerleave", () => { if (hoverRow === el) hoverRow = null; }); };
    document.addEventListener("keydown", (e) => { if ((e.key !== "ArrowRight" && e.key !== "ArrowLeft") || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const t = e.target, typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName)); if (typing) return;
      const own = t && t.closest && t.closest(".co-in, .big-row, .dose-row, .w-row, .nb-in"), under = ptX >= 0 ? document.elementFromPoint(ptX, ptY) : null, row = own || (hoverRow && hoverRow.isConnected ? hoverRow : null) || (under && under.closest && under.closest(".co-in, .big-row, .dose-row, .w-row, .nb-in")); if (!row) return;   /* a line redrawn under a still pointer: found where the pointer is */
      if (row.matches(".big-row, .dose-row")) { if (own) return; e.preventDefault(); row.dispatchEvent(new KeyboardEvent("keydown", { key: e.key, bubbles: true })); return; }
      e.preventDefault(); row.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * Math.max(80, row.clientWidth * 0.5), behavior: "smooth" }); });
    const fade = (el) => { if (!el || el.__sx) return; keyRow(el); el.__sx = true; const f = () => { const m = el.scrollWidth - el.clientWidth; el.classList.toggle("sx-l", m > 2 && el.scrollLeft > 2); const last = el.matches(".big-row, .dose-row") ? el.lastElementChild : null;   /* these end with room after the last name: "more" until that name is the one at the start */
      el.classList.toggle("sx-r", m > 2 && (last ? last.offsetLeft - el.offsetLeft - (parseFloat(getComputedStyle(el).paddingLeft) || 0) - el.scrollLeft > 4 : m - el.scrollLeft > 2)); more(el); };
      el.addEventListener("scroll", f, { passive: true }); addEventListener("resize", f); if ("ResizeObserver" in window) new ResizeObserver(f).observe(el); f(); el.__sxf = f; };
    fade(document.querySelector(".co-tabs .co-in"));
    // the tabs row says there's more (28/11/2026): a small arrow at its right end while more tabs wait off screen (a tap slides
    // them in), and once per device, the first time the row is seen, a little nudge to the left and back
    { const nav = $("coTabs"), row = nav && nav.querySelector(".co-in");
      if (nav && row) { const ar = document.createElement("button"); ar.type = "button"; ar.className = "co-more"; ar.setAttribute("aria-label", LANG === "it" ? "Altre categorie" : "More kinds of coffee"); ar.tabIndex = -1;
        ar.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg>'; nav.appendChild(ar);
        const bk = document.createElement("button"); bk.type = "button"; bk.className = "co-more co-less"; bk.tabIndex = -1; bk.setAttribute("aria-hidden", "true"); bk.innerHTML = ar.innerHTML; nav.appendChild(bk);
        bk.addEventListener("click", () => row.scrollBy({ left: -row.clientWidth * 0.6, behavior: "smooth" }));
        const upd = () => { nav.classList.toggle("co-r", row.classList.contains("sx-r")); nav.classList.toggle("co-l", row.classList.contains("sx-l")); }; new MutationObserver(upd).observe(row, { attributes: true, attributeFilter: ["class"] }); upd();
        ar.addEventListener("click", () => row.scrollBy({ left: row.clientWidth * 0.6, behavior: "smooth" }));
        let seen = false; try { seen = localStorage.getItem("v60.tabNudge") === "1"; } catch (e) {}
        seen = true;   /* (01/12/2026) no nudge: the tabs row never slides by itself (the › says there is more) */
        if (!seen && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          const io = new IntersectionObserver((es) => { if (!es.some((x) => x.isIntersecting) || !row.classList.contains("sx-r") || row.scrollLeft > 2) return; io.disconnect();
            try { localStorage.setItem("v60.tabNudge", "1"); } catch (e) {}
            setTimeout(() => { try { row.animate([{ transform: "none" }, { transform: "translateX(-46px)", offset: .45 }, { transform: "translateX(-40px)", offset: .6 }, { transform: "none" }], { duration: 1100, easing: "cubic-bezier(.4,0,.2,1)" }); ar.animate([{ transform: "none" }, { transform: "translateX(4px)", offset: .3 }, { transform: "none", offset: .55 }, { transform: "translateX(4px)", offset: .75 }, { transform: "none" }], { duration: 1100 }); } catch (e) {} }, 700); }, { threshold: 1 });
          io.observe(nav); } } }
    /* (08/12/2026) "make this fluider and faster": the old recipe page is never shown (04/12) but was still dressed on every change while a
       coffee opened in its card; once a frame now, and not while it's hidden */
    { const rb = $("rbody"), all0 = () => document.querySelectorAll("#specs .big-row, #specs .dose-row, #detected .w-row, #cupPick .w-row, #methodPick .w-row, #servePick .w-row, #rbody .w-row").forEach(fade);
      let q = 0; const all = () => { if (!q) q = requestAnimationFrame(() => { q = 0; const rc = $("recipe"); if (rc && getComputedStyle(rc).display === "none") return; all0(); }); };
      if (rb) new MutationObserver(all).observe(rb, { childList: true, subtree: true }); all0(); }
    const n = $("askNote"); if (n) { const wrap = () => { if (n.firstChild && n.firstChild.nodeType === 1 && n.firstChild.classList.contains("nb-in") && n.childNodes.length === 1) { n.firstChild.__sxf && n.firstChild.__sxf(); return; }
        if (!n.textContent.trim()) return; const sp = document.createElement("span"); sp.className = "nb-in"; while (n.firstChild) sp.appendChild(n.firstChild); n.appendChild(sp); fade(sp); };
      new MutationObserver(wrap).observe(n, { childList: true }); wrap(); } }
  { const v = $("listView"), H = document.documentElement;
    if (v) {
      // the pages in the page (27/11/2026): roasters (#list, #remove), Privacy (#privacy) and Roasters A–Z (#roasters)
      const VIEWS = [...document.querySelectorAll("main > .sec.lv")], ROUTES = { "#list": ["listView"], "#remove": ["listView", "lvRemove"], "#privacy": ["pvView"], "#about": ["abView"], "#roasters": ["roView"], "#bags": ["bags"], "#journal": ["journal"] };
      let yBack = 0;
      const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
      // every roaster, A to Z, with its town and how many coffees: a tap opens its coffees in the page
      const fillRo = () => { const ul = $("roAz"); if (!ul || typeof shelf === "undefined" || !shelf.length) return false; const by = new Map();
        for (const r of shelf) { if (r.sponsored) continue; const o = by.get(r.roaster) || { n: 0, c: r.roaster_city || "", k: [r.roaster, r.roaster_city, r.roaster_country, r.roaster_nation].filter(Boolean).join(" ") }; o.n++; by.set(r.roaster, o); }
        const names = [...by.keys()].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })); let L = "", html = "";
        for (const nm of names) { const o = by.get(nm), l0 = (nm.normalize("NFD").replace(/[^A-Za-z0-9]/g, "")[0] || "#").toUpperCase(), l = /[0-9]/.test(l0) ? "#" : l0;
          if (l !== L) html += `${L ? "</ul></li>" : ""}<li class="ro-g" id="ro-${l === "#" ? "0" : l}"><span class="L" aria-hidden="true">${l}</span><ul>`;   /* (06/12/2026) each letter a card of its own: the letter on top, its roasters under it */   /* a new letter: its own rule and big letter, as the page's section titles */
          html += `<li data-k="${esc(roFold(o.k))}"><a href="#roaster=${encodeURIComponent(nm)}" data-ro="${esc(nm)}"><span class="n">${esc(nm)}</span><span class="w">${o.c ? ", " + esc(o.c) : ""} (${o.n})</span></a></li>`; L = l; }   /* one roaster a line, big: the name in black, its town and how many coffees in grey */
        const fv = ($("roF") || {}).value || "";
        /* (08/12/2026) "A/Z roasters: would a search make sense?" "Yep": a box on top of the list that narrows it as you type, by name, town or
           country, accents and & aside; the letters and the A to Z order stay, and clearing it brings the whole list back */
        ul.innerHTML = `<li class="ro-f"><label class="ro-fl"><input id="roF" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="${LANG === "it" ? `Cerca tra ${names.length.toLocaleString("it-IT")} torrefazioni` : `Search ${names.length.toLocaleString("en-GB")} roasters`}" aria-label="${LANG === "it" ? "Cerca una torrefazione per nome, città o paese" : "Search the roasters by name, town or country"}"><svg class="ask-lens" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.4 10.4l3.6 3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></label><p class="ro-none" hidden>${LANG === "it" ? "Nessuna torrefazione con questo nome." : "No roaster by that name."}</p></li>` + html + (L ? "</ul></li>" : ""); ul.dataset.n = names.length;
        const fi = $("roF"); fi.value = fv; fi.addEventListener("input", roFilter); if (fv) roFilter(); roRail(); roLetter();   /* the count in the pinned title, no lead under it */ return true; };
      const roFold = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
      const roFilter = () => { const ul = $("roAz"), f = roFold(($("roF") || {}).value); if (!ul) return; let any = 0;
        for (const g of ul.querySelectorAll(":scope > .ro-g")) { let k = 0; for (const li of g.querySelectorAll("li[data-k]")) { const on = !f || (" " + li.dataset.k).includes(" " + f); li.hidden = !on; k += on; } g.hidden = !k; any += k; }
        const no = ul.querySelector(".ro-none"); if (no) no.hidden = !!any || !f; roRail(); };
      /* (08/12/2026) "the only way to get to a letter is to scroll, which is insane": a tall pill down the right, under the round pill at the top
         and as wide, with # and A to Z one under the other; a tap slides the page to that letter. A letter with no roaster is there, greyed */
      const roRail = () => { const v = $("roView"); if (!v) return; let nav = $("roRail");
        if (!nav) { nav = document.createElement("nav"); nav.id = "roRail"; nav.className = "ro-rail"; nav.setAttribute("aria-label", LANG === "it" ? "Vai alla lettera" : "Jump to a letter"); v.appendChild(nav);
          /* the slide is drawn here, frame by frame, aimed at the letter as it is in each frame: it lands on it even if the list moves meanwhile */
          let run = 0; const aim = (g) => g.getBoundingClientRect().top - (barB() + 8);
          nav.addEventListener("click", (ev) => { const a = ev.target.closest("a[data-l]"); if (!a) return; ev.preventDefault(); const g = $("ro-" + a.dataset.l); if (!g) return;
            /* (08/12/2026) "still a little bouncy, just use a scroll to": one plain scrollTo, straight onto the letter (its card 8 px under the
               bar), as the big sites' A to Z lists do. Nothing is animated, so nothing can bounce or land short */
            const d = aim(g); if (Math.abs(d) >= 1) scrollTo({ top: Math.max(0, Math.round(scrollY + d)), behavior: "instant" }); }); }
        const have = new Set([...document.querySelectorAll("#roAz > .ro-g:not([hidden])")].map((g) => g.id.slice(3)));
        nav.innerHTML = ["0", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((l) => have.has(l) ? `<a href="#ro-${l}" data-l="${l}">${l === "0" ? "#" : l}</a>` : `<span aria-hidden="true">${l === "0" ? "#" : l}</span>`).join("");
        railTop(); [100, 400, 1200].forEach((ms) => setTimeout(railTop, ms)); };
      /* (08/12/2026) "the gap between title and alphabet pill is wrong": it was measured once, while the bar was still settling (17 px on an
         iPhone). Measured again as the page settles and scrolls: always 8 px under the bar */
      /* (08/12/2026) "space at top is still not 8 px": it was measured from the top band (8 px under the bar already), so it came out 16, and
         the first card sat 22 px down. Both are measured from the bar itself, the pill you see: the rail and the first letter's card start
         8 px under it, and a letter jumped to lands there too */
      const barB = () => { const f = $("askForm") || document.querySelector(".top"); return f ? f.getBoundingClientRect().bottom : 0; };
      const railTop = () => { const nav = $("roRail"), ul = $("roAz"); if (!nav) return; const want = barB() + 8, v = Math.round(want) + "px"; if (nav.style.top !== v) nav.style.top = v;
        if (ul && ul.offsetHeight) { const now = ul.getBoundingClientRect().top + scrollY, mt = parseFloat(ul.style.marginTop) || parseFloat(getComputedStyle(ul).marginTop) || 0, d = want - now;
          if (Math.abs(d) > .5) ul.style.setProperty("margin-top", (mt + d) + "px", "important"); } };
      // "#–Z, 826 roasters", then "A–Z, 826 roasters", "B–Z"… as each letter's section goes up past the pinned title (27/11/2026)
      const roLetter = () => { const ul = $("roAz"), tt = $("roH"); if (!ul || !tt || !ul.dataset.n) return; const lim = (document.querySelector(".top") || tt).getBoundingClientRect().bottom + 1;
        let L = "#"; for (const g of ul.querySelectorAll(":scope > .ro-g")) { if (g.getBoundingClientRect().top <= lim + 20) L = g.querySelector(".L").textContent; else break; }   /* (08/12/2026) the letter whose card has reached the top, as the rail marks it: a jump to M reads M–Z */   /* once the big letter has gone up under the title, not as it reaches it */
        const t = `${L === "#" ? "A" : L}–Z, ${(+ul.dataset.n).toLocaleString("en-GB")} roasters`;   /* (05/12/2026) the numbers before A read "# / Z": it is A–Z until A goes up */ if (tt.textContent !== t) tt.textContent = t;
        const rl = $("roRail"); if (rl) { let k = "0"; for (const g of ul.querySelectorAll(":scope > .ro-g")) { if (g.getBoundingClientRect().top <= lim + 20) k = g.id.slice(3); else break; }   /* the rail marks the letter whose card has reached the top */
          rl.querySelectorAll("a").forEach((a) => a.toggleAttribute("aria-current", a.dataset.l === k)); } };
      addEventListener("scroll", () => { if (H.classList.contains("lv-page") && !$("roView").hidden) { roLetter(); railTop(); } }, { passive: true }); addEventListener("resize", () => railTop());
      const open = (id, at) => { if (!H.classList.contains("lv-page")) yBack = scrollY;
        VIEWS.forEach((x) => { const on = x.id === id; x.hidden = !on; x.classList.toggle("lv-on", on); }); H.classList.add("lv-page");
        requestAnimationFrame(() => window.__setTop && window.__setTop());
        if (id === "roView") { let k = 0, n0 = -1; fillRo(); const t = setInterval(() => {   /* the list may still be coming in: fill again as it grows */
            const n = typeof shelf !== "undefined" ? shelf.length : 0; if (n !== n0) { n0 = n; fillRo(); }
            if (++k > 120 || !H.classList.contains("lv-page") || (typeof shelfPart !== "undefined" && !shelfPart && n && k > 4)) clearInterval(t); }, 500); }
        requestAnimationFrame(() => { const h = at && $(at); if (h) h.scrollIntoView({ block: "start" }); else scrollTo(0, 0); }); };
      const close = () => { if (!H.classList.contains("lv-page")) return; H.classList.remove("lv-page"); VIEWS.forEach((x) => { x.hidden = true; x.classList.remove("lv-on"); }); requestAnimationFrame(() => window.__setTop && window.__setTop());
        if (ROUTES[location.hash]) history.replaceState(null, "", location.pathname + location.search); requestAnimationFrame(() => scrollTo(0, yBack)); };
      /* (02/12/2026) "If I click the top pill that shows my bags open chat. Hide my bags page from everywhere": #bags opens the chat on your bags */
      const route = () => { if (location.hash === "#bags") { history.replaceState(null, "", location.pathname + location.search); close(); setTimeout(() => { try { window.__bagsChat && window.__bagsChat(); } catch (e) {} }, 60); return; } const r = ROUTES[location.hash]; if (r) open(r[0], r[1]); else close(); };
      // (30/11/2026) shut from the page itself (Brew on My bags): the address loses its #bags without waiting for the browser
      window.__lvClose = (stay) => { if (!H.classList.contains("lv-page")) return; H.classList.remove("lv-page"); VIEWS.forEach((x) => { x.hidden = true; x.classList.remove("lv-on"); });
        if (ROUTES[location.hash]) history.replaceState(null, "", location.pathname + location.search); requestAnimationFrame(() => window.__setTop && window.__setTop()); if (!stay) requestAnimationFrame(() => scrollTo(0, yBack)); };
      // and never both at once: a coffee opening to brew always shuts a page in the page
      new MutationObserver(() => { if (H.classList.contains("brew-in") && H.classList.contains("lv-page") && location.hash !== "#journal") window.__lvClose(true); }).observe(H, { attributes: true, attributeFilter: ["class"] });
      // (30/11/2026) the bookmark pill at the top: My bags, and a second tap goes back to where you were
      { const mk = document.querySelector(".top .lv-mark"); if (mk) { const esc1 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
          // (30/11/2026) every page in the page says where you are beside the name: Goccio → My bags, → Roasters A–Z, → For roasters, → Privacy, → the roaster
          const crumb = () => { const it = LANG === "it", v = H.classList.contains("lv-page") ? VIEWS.find((x) => !x.hidden) : null;
            let w = v ? ({ bags: it ? "I miei sacchetti" : "My bags", journal: it ? "Diario" : "Journal", roView: it ? "Torrefazioni A–Z" : "Roasters A–Z", listView: it ? "Per le torrefazioni" : "For roasters", pvView: "Privacy", abView: it ? "Informazioni" : "About" })[v.id] || "" : "";
            /* (30/11/2026) the page's own title rides next to the arrow (A / Z, 1,311 roasters as you scroll), no pinned title bar under the top */
            if (v && /^(roView|listView|pvView)$/.test(v.id)) { const h = v.querySelector(".lv-title"); if (h && h.textContent.trim()) w = h.textContent.trim(); }
            if (!w && H.classList.contains("ro-page")) { const m = /^#roaster=(.+)$/.exec(location.hash); if (m) try { w = decodeURIComponent(m[1]); } catch (e) {} }
            const want = w ? `Goccio<span class="lv-crumb">&nbsp;→ ${esc1(w)}</span>` : "Goccio"; if (mk.innerHTML !== want) mk.innerHTML = want; };
          new MutationObserver(crumb).observe(H, { attributes: true, attributeFilter: ["class"] }); addEventListener("hashchange", crumb);
          document.querySelectorAll(".lv-title").forEach((h) => new MutationObserver(crumb).observe(h, { childList: true, characterData: true, subtree: true })); crumb(); } }
      { const jt = $("journalTop"); if (jt) { jt.onclick = () => { if (location.hash === "#journal" && H.classList.contains("lv-page") && !$("journal").hidden) close(); else if (location.hash === "#journal") { route(); requestAnimationFrame(() => scrollTo(0, 0)); } else {   /* (01/12/2026) the address could say #journal with the page shut (after a brew in the chat): open it, don't "close" it */ location.hash = "#journal"; requestAnimationFrame(() => scrollTo(0, 0)); } };
          new MutationObserver(() => jt.classList.toggle("here", H.classList.contains("lv-page") && !$("journal").hidden)).observe(H, { attributes: true, attributeFilter: ["class"] }); } }
      { const bt = $("bagsTop"); if (bt) { bt.onclick = () => { if (window.__bagsChat) return window.__bagsChat(); if (location.hash === "#bags" && H.classList.contains("lv-page") && !$("bags").hidden) close(); else if (location.hash === "#bags") route(); else location.hash = "#bags"; };
          new MutationObserver(() => bt.classList.toggle("here", H.classList.contains("lv-page") && !$("bags").hidden)).observe(H, { attributes: true, attributeFilter: ["class"] }); } }
      addEventListener("hashchange", route); route();
      $("roAz") && $("roAz").addEventListener("click", (e) => { const a = e.target.closest("a[data-ro]"); if (!a || !window.openRoaster) return; e.preventDefault();
        H.classList.remove("lv-page"); VIEWS.forEach((x) => { x.hidden = true; x.classList.remove("lv-on"); }); window.openRoaster(a.dataset.ro); });
      { const hm0 = $("lvHome"), fit = () => { if (!hm0) return; const m = document.createElement("span"), cs = getComputedStyle(hm0); m.textContent = hm0.textContent; m.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${cs.font};letter-spacing:${cs.letterSpacing}`; document.body.appendChild(m); hm0.style.setProperty("--hm-w", Math.ceil(m.getBoundingClientRect().width + 24) + "px"); m.remove(); }; fit(); if (document.fonts) document.fonts.ready.then(fit);
        let was = false; new MutationObserver(() => { const on = H.classList.contains("ro-page") || H.classList.contains("lv-page"); if (on === was) return; was = on; fit();
          const tb = $("toolsBtn"); if (tb && !matchMedia("(prefers-reduced-motion: reduce)").matches) { tb.classList.remove("spit", "gulp"); void tb.offsetWidth; tb.classList.add(on ? "spit" : "gulp"); setTimeout(() => tb.classList.remove("spit", "gulp"), 1100); } })
          .observe(H, { attributes: true, attributeFilter: ["class"] }); }   /* the + gives Home out and takes it back, as with the little Goccio */
      { const hm = $("lvHome"), mk = document.querySelector(".top .lv-mark"), home = (e) => {
          if (!H.classList.contains("lv-page")) { if (H.classList.contains("ro-page") && $("roBack")) { e.preventDefault(); $("roBack").click(); requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, 0))); } return; }   /* on a roaster's page, Home is the way back to every coffee */
          e.preventDefault(); close(); requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, 0))); };
        if (hm) hm.addEventListener("click", home); if (mk) mk.addEventListener("click", home); }
      if ($("lvBack")) $("lvBack").onclick = () => { if (history.length > 1 && document.referrer && new URL(document.referrer).origin === location.origin) history.back(); else close(); };
      VIEWS.forEach((vv) => vv.querySelectorAll("form").forEach((f) => { const go = f.querySelector("button"), msg = f.querySelector(".lv-msg");
        f.addEventListener("submit", async (e) => { e.preventDefault(); go.disabled = true; msg.className = "lv-msg"; msg.textContent = f.id === "lvList" ? "Checking your shop…" : "Sending…";
          try { const r = await fetch("/api/list", { method: "POST", body: new FormData(f) }), d = await r.json(); msg.className = "lv-msg " + (d.ok ? "ok" : "no"); msg.textContent = d.msg; if (d.ok) f.reset(); }
          catch (err) { msg.className = "lv-msg no"; msg.textContent = "That didn't go through. Check your connection and try again."; }
          go.disabled = false; }); }));
      v.querySelectorAll("a.mail").forEach((a) => { const go = () => { a.href = "mailto:" + a.dataset.m.split("").reverse().join("") + (a.dataset.s ? "?subject=" + encodeURIComponent(a.dataset.s) : ""); }; a.addEventListener("pointerdown", go); a.addEventListener("focus", go); a.addEventListener("click", go); }); } }

/* (05/12/2026) "No more rules but widgets": each section of For roasters and Privacy (a title and what follows it) is a card, as the coffees */
(() => { const wrap = () => { for (const id of ["listView", "pvView"]) { const sec = document.getElementById(id); if (!sec || sec.dataset.cards) continue; sec.dataset.cards = "1"; let card = null;
    for (const el of [...sec.children]) { if (el.matches("h3.lv-h")) { card = document.createElement("div"); card.className = "lv-card"; el.before(card); card.appendChild(el); }
      else if (card && !el.matches("h2, .lv-back")) card.appendChild(el); else card = null; } } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wrap); else wrap(); })();
