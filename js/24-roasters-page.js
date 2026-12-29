  // ---------- a pill that goes back or goes away by itself ----------
  // no countdown shows any more: a pill keeps its words until its time is up
  function cdStop(el) { clearInterval(el._cdT); el._cdT = 0; }
  function cdRun(el, ms, end) { cdStop(el); const until = performance.now() + ms;   // end() once the time is up
    el._cdT = setInterval(() => { if (!el.isConnected) return cdStop(el); if (performance.now() < until) return; cdStop(el); if (end) end(); }, 100); }
  // the price first; a tap shows Buy?, a second tap goes to the shop
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest(".buy-pill[data-price]"); if (!a || a.classList.contains("armed")) return;
    e.preventDefault(); document.querySelectorAll(".buy-pill.armed").forEach((o) => { cdStop(o); o.classList.remove("armed"); o.textContent = o.dataset.price; });
    a.classList.add("armed"); a.textContent = "Buy?";
    cdRun(a, 5000, () => { a.classList.remove("armed"); a.textContent = a.dataset.price; }); });
  const ccyMap = (d) => new Map((d.roasters || []).filter((r) => r && r.name && r.currency).map((r) => [r.name, r.currency]));
  /* one card per coffee: the cheaper (smaller) bag of two kept, with the notes and the earlier date either has */
  const onePer = () => { const at = new Map(), out = [], pn = (r) => { const m = /[\d.,]+/.exec(String(r.price || "")); return m ? parseFloat(m[0].replace(/,(?=\d{3}\b)/g, "").replace(",", ".")) : Infinity; };
    const key = (r) => [r.roaster, String(r.name).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim(), String(r.process || "").toLowerCase(), String(r.variety || "").toLowerCase()].join("|");
    return { out, add: (r) => { const k = key(r), i = at.get(k); if (i == null) { at.set(k, out.length); out.push(r); return; }
      const o = out[i]; if (pn(r) < pn(o)) out[i] = { ...r, notes: (r.notes && r.notes.length) ? r.notes : o.notes, found: o.found < r.found ? o.found : r.found }; } }; };
  async function loadShelf() { let early = false; if (window.__engineOnly) return;
    try {
      fetch("/data/promoted.json", { cache: "no-cache" }).then((x) => x.ok ? x.json() : []).then((d) => { promos = Array.isArray(d) ? d : []; if (promosNow().length && shelf.length) renderShelf(); }).catch(() => {});
      // the whole list is big: today's new coffees (a small file made when the site is published) go on screen first,
      // and the full list takes over as soon as it's in. With no small file, it's the full list as before
      // the full list starts once the small first file is in, so the two don't share a slow connection (the first screen comes sooner)
      /* (17/12/2026) the list packed by column (scripts/pack.py): the coffees put back together, as list.json has them */
      /* (17/12/2026) in slices of 8 ms, so the page never stops under the finger: it froze for two seconds on a slow phone when the search was tapped */
      /* (20/12/2026) "as soon as someone scrolls, super smooth": a message between slices doesn't let the phone paint, so the slices ran for 0.6 s
         with no frame and the G's fold and the scroll froze. While the G folds or a finger is scrolling, each slice waits for a painted frame */
      addEventListener("scroll", () => { window.__scrollAt = performance.now(); }, { passive: true });
      const breath = () => new Promise((ok) => { if (document.documentElement.classList.contains("hello") || performance.now() - (window.__scrollAt || -1e9) < 400) { requestAnimationFrame(() => setTimeout(ok, 0)); return; }
        const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });
      const eachOf = async (a, f) => { const H = document.documentElement; let t = performance.now(); for (let i = 0; i < a.length; i++) { f(a[i], i); if (!(i & 7) && performance.now() - t > (H.classList.contains("hello") ? 4 : 8)) { await breath(); t = performance.now(); } } };   /* 4 ms slices while the G folds */
      const unpack = async (d) => { if (!d || !d.cols) return d; const out = Array.from({ length: d.n }, () => ({}));
        for (const k of Object.keys(d.cols)) { const c = typeof d.cols[k] === "function" ? await d.cols[k]() : d.cols[k];
          if (c.h) await eachOf(c.i, (h, i) => { out[i][k] = c.h[h] + c.t[i]; });
          else if (c.at) { let i = 0; await eachOf(c.at, (g, j) => { out[i += g][k] = c.v[j]; }); }
          else if (c.d) await eachOf(c.i, (v, i) => { if (v >= 0) out[i][k] = Array.isArray(c.d[v]) ? [...c.d[v]] : c.d[v]; });
          else { const no = new Set(c.no); await eachOf(c.v, (v, i) => { if (!no.has(i)) out[i][k] = v; }); } }
        d.releases = out; delete d.cols; return d; };
      /* what takes long on 37,000 coffees, done before the list is taken in: one card per coffee, and its price per 100 g */
      const ready = async (d) => { if (!d || !Array.isArray(d.releases) || LANG === "it") return d; const one = onePer(); await eachOf(d.releases, (r) => { if (r.name && r.roaster && !r.not_coffee) one.add(r); }); d.releases = one.out; d.one = true;
        roCcy = ccyMap(d); await eachOf(d.releases, per100); return d; };
      /* read and parsed off the page's own thread, then handed over a column at a time */
      const inWorker = (u) => new Promise((ok, no) => { const w = new Worker(URL.createObjectURL(new Blob([`let d; onmessage = async (e) => { try {
          if (e.data.u) { const r = await fetch(e.data.u, { cache: "no-cache" }); if (!r.ok) throw r.status; d = await r.json(); if (!d.cols) throw "plain"; const { cols, ...rest } = d; postMessage({ ...rest, keys: Object.keys(cols) }); }
          else postMessage(d.cols[e.data.k]); } catch (x) { postMessage({ bad: String(x) }); } };`], { type: "text/javascript" })), { name: "list" });
        const ask = (m) => new Promise((yes, not) => { w.onmessage = (e) => e.data && e.data.bad ? not(new Error(e.data.bad)) : yes(e.data); w.onerror = not; w.postMessage(m); });
        ask({ u: new URL(u, location.href).href }).then(async (d) => { const keys = d.keys; delete d.keys; d.cols = Object.fromEntries(keys.map((k) => [k, () => ask({ k })])); ok(await unpack(d)); }).catch(no).finally(() => w.terminate()); });
      const getList = (u) => fetch(u, { cache: "no-cache" }).then((res) => { if (!res.ok) throw new Error(res.status); return res.json(); })
        .then(unpack).then((d) => { if (d && Array.isArray(d.releases)) d.releases = d.releases.filter((r) => !r.not_coffee); return d; });   /* (01/12/2026) a brewer or gift card among the coffees never shows, from whichever file */
      /* (18/12/2026) a new address every ten minutes: Cloudflare's edge kept a list.en.json six hours old (and for up to a week) after the
         file had been taken off the site, so the English page showed an older list than the Italian one. A query no cache has seen goes to the site */
      const packed = (LANG === "it" ? "/data/list.it.json" : "/data/list.en.json") + "?v=" + Math.floor(Date.now() / 6e5);
      const getFull = () => inWorker(packed).catch(() => getList(packed)).catch(() => getList("/data/list.json")).catch(() => getList("/data/releases.json")).then(ready);
      const startFull = () => { const f = getFull(); f.catch(() => { if (early) lost(); }); return f; };   // list.json: the list without the fields the page never reads (scripts/build.py); releases.json when it isn't there
      /* (16/12/2026) no signal, or a list that never came: the page says so (the search box, a search that finds nothing), tries again every half
         minute and as the signal comes back, and takes the list in once no recipe is open */
      const lost = () => { window.__noList = true; if (window.__searchHint) window.__searchHint(); renderShelf(); let busy = false;
        const again = () => { if (busy || !window.__noList || /\b(brew-here|gd-open|gd-full)\b/.test(document.documentElement.className)) return; busy = true;
          getFull().then((d) => { window.__noList = false; clearInterval(tick); removeEventListener("online", again); apply(d, false); }).catch(() => {}).finally(() => { busy = false; }); };
        const tick = setInterval(again, 30000); addEventListener("online", again); };
      let full = null, waits = false;
      /* (23/12/2026) a recipe opened from a search before the whole list was in closed itself as the list came and was drawn: the list waits for the recipe to be closed and folded */
      const shut = () => new Promise((ok) => { const H = document.documentElement, open = () => H.classList.contains("brew-here") && document.querySelector("#shelf > .it-brewing"); if (!open()) return ok();
        const mo = new MutationObserver(() => { if (H.classList.contains("brew-here")) return; mo.disconnect(); setTimeout(() => ok(shut()), 500); }); mo.observe(H, { attributes: true, attributeFilter: ["class"] }); });
      const takeIn = async () => { const d = await full; await shut(); apply(d, false); };
      const apply = (d, part) => {
      shelfPart = part ? (d.total || 0) : 0; if (part) window.__homeFirst = d.home || null; else listGo();
      shelfDayN = part && d.day_n ? d.day_n : null; shelfDayRo = part && d.day_ro ? d.day_ro : null; shelfSibs = part && Array.isArray(d.sibs) ? d.sibs.filter((r) => r && r.name && r.roaster) : [];   // the small first file says how many each day holds in the whole list, and brings the coffees that share a name with one on it, so nothing on screen changes when the full list takes over
      shelf = (d.releases || []).filter((r) => r.name && r.roaster); if (LANG === "it" && window.__learnIt) window.__learnIt(shelf);
      /* (30/11/2026) one card per coffee, always: the same roaster, name, process and variety in two bag sizes (or a "-1" copy of the page) shows once,
         the cheaper (smaller) bag kept */
      if (!d.one) { const one = onePer(); shelf.forEach(one.add); shelf = one.out; }
      knownRoasters = (d.roasters || []).map((r) => r && r.name).filter(Boolean);
      roShops = new Map((d.roasters || []).filter((r) => r && r.name && r.shop).map((r) => [r.name, r.shop]));
      /* (03/12/2026) "If shops have no coffees make them not appear anywhere": a roaster counts as joined, in any number shown, only once it has a coffee on the list */
      { const has = new Set(shelf.map((x) => x.roaster)); if (!part) roFirst.clear(); (d.roasters || []).forEach((r) => { if (r && r.name && r.first_seen && (part || has.has(r.name))) roFirst.set(r.name, String(r.first_seen).slice(0, 10)); }); }   // kept from the first file too: the whole list's file has every roaster
      roCcy = ccyMap(d); priceLots();
      shelfRo = roParam();
      scanDay = (d.updated || "").slice(0, 10);
      { const nR = part && d.roasters_n ? d.roasters_n : new Set(shelf.map((x) => x.roaster)).size, nC = part && d.total ? d.total : shelf.length;   // roasters with at least one coffee on the list today
        if (shelf.length && nR) {   /* (13/12/2026) the old hero's live line is gone; the counts it gated are the whole site's */
          // how many coffees the last scan added, and when: "732 roasters, 202 coffees added today."
          const aDay = part && d.added_day ? d.added_day : shelf.reduce((m, x) => (x.found || "") > m ? x.found : m, ""), aN = part && d.added_n != null ? d.added_n : shelf.filter((x) => x.found === aDay).length;
          const ymd0 = (k) => { const t = new Date(); t.setDate(t.getDate() - k); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };
          const it0 = LANG === "it", when = aDay === ymd0(0) ? (it0 ? "oggi" : "today") : aDay === ymd0(1) ? (it0 ? "ieri" : "yesterday") : aDay ? (it0 ? "il " : "on ") + isoDm(aDay) : "";
          // and how many roasters joined that day (the totals are in the search box): "202 coffees and 12 roasters added yesterday."
          const aR = part && d.added_roasters_n != null ? d.added_roasters_n : (() => { const has = new Set(shelf.map((x) => x.roaster)); return (d.roasters || []).filter((x) => x && x.first_seen === aDay && has.has(x.name)).length; })();
          window.__roN = nR; window.__coN = nC;   // one count for the whole site: the hero, the search box, the list button and Goccio all say this
          const loc0 = it0 ? "it-IT" : "en-GB";
          // only the roasters now ("24 roasters added yesterday."): the day's coffees are counted over the list, "Added yesterday, 345 coffees"
          if (window.__searchHint) try { window.__searchHint(); } catch (e) {}
          // the totals sit on a second line under today's news, now that a phone's search box no longer shows them
          const g0 = { useGrouping: "always" };
          // what a newcomer needs: how many shops are read, and that it happens daily ("792 roasters checked every morning."), not the day's joiners
          // one promise with the scale in it, no dot line under it: "Every new coffee from 792 roasters, with its recipe before you buy."
          { const ld = document.querySelector(".wm-more .wm-tagline"); const lt = ld && (ld.querySelector(".tg-t") || ld); if (lt) lt.textContent = it0 ? "il tuo caffè, preparato bene." : "your coffee, brewed right."; }   /* (06/12/2026) the line for the search-first home page */   /* 26/11/2026: the promise is the line under the name now, "Read the bag" closes the first screen */   // short (26/11/2026): the roaster count is already in the search box above it
          /* (03/12/2026) the big screens' second line counts from the live list, to the thousand below: "2,000+", never stale */
          /* (06/12/2026) "add current numbers": the count itself, as the search box says it ("New coffees from 3,228 roasters"), not "3,000+" */
          { const ld2 = document.querySelector(".wm-more .wm-lead"); if (ld2 && nR >= 100) ld2.textContent = it0 ? `Caffè nuovi da ${nR.toLocaleString(loc0, g0)} torrefazioni, ogni giorno e gratis` : `New coffees from ${nR.toLocaleString(loc0, { useGrouping: "always" })} roasters, daily and free`; }
          } }
      /* on the plain home page the list is out of sight: it is drawn when nothing else moves (17/12/2026), unless a search has drawn it by then */
      const draw = () => renderShelf(), home = () => document.documentElement.classList.contains("mini-home"), busy = () => /\b(wait|pic|hello|hello-move|brew-here|gd-open)\b/.test(document.documentElement.className) || document.activeElement === $("askIn");
      if (waits && home()) { const now = shelf, idle = window.requestIdleCallback || ((f) => setTimeout(f, 200)); const later = () => { if (shelf !== now) return; if (!home()) draw(); else if (busy()) setTimeout(later, 500); else idle(draw); }; setTimeout(later, 100); }
      else draw();
      document.documentElement.classList.remove("wait");
      // ?howwasit: a look at the end of a brew without brewing. Opens the newest coffee and goes straight to its "How was it?"
      // (answers given here are kept on this device only, never counted)
      if (PREVIEW_TASTE && !PREVIEW_TASTE.done && !part) { PREVIEW_TASTE.done = true; setTimeout(() => { const b = $("shelf").querySelector(".item .btn[data-i]"); if (!b) return; b.click();
          setTimeout(() => { snapJ(); brewDone = true; $("logBox").classList.remove("saved"); $("logBox").classList.add("quick"); $("suggest").hidden = true; journalOn(); toJournal(); }, 1200); }, 400); }
      $("shelf").classList.remove("loading"); $("shelf").removeAttribute("aria-busy");
      try { renderBags(); } catch (e) {}   // bags saved before the city was kept pick it up from the list
      };
      /* (06/12/2026) "if I click Start on a coffee's page it should show the timer, now I see a different coffee": the page hands its coffee over,
         so the brew opens on it at once instead of after the whole list (several seconds on a phone, with the home list showing meanwhile) */
      let goR = null; try { const mm = location.hash.match(/^#brew=([^&]+)/), g = JSON.parse(sessionStorage.getItem("goccio.goR") || "null"); sessionStorage.removeItem("goccio.goR");
        if (mm && g && g.url && g.url === decodeURIComponent(mm[1])) goR = g; } catch (e) {}
      if (!roParam() && (goR || !/^#brew=/.test(location.hash))) try {
        const d0 = await fetch("/data/latest.json").then((x) => x.ok ? x.json() : null).catch(() => null);   // preloaded in the head
        /* the plain home page waits to be asked (wantList); a link into a search, a roaster, a coffee or the chat starts the list at once */
        waits = !!(d0 && d0.home) && !location.search && (!location.hash || !!goR) && !sessionStorage.getItem("v60.chatOpen");
        if (!waits) full = startFull();
        /* (19/12/2026) a first visit's money is asked of /api/where: drawn before it came, the list was drawn twice (385 ms on a slow phone); it waits for it, half a second at most */
        if (window.__ccyKnown) await Promise.race([window.__ccyKnown, new Promise((ok) => setTimeout(ok, 500))]).catch(() => {});
        if (d0 && Array.isArray(d0.releases) && d0.releases.length >= 5) { apply(d0, true); early = true; } } catch (e) {}
      /* (20/12/2026) "Now Goccio doesn't shrink to G at all": the plain home page draws today's coffees and loads the whole list only when asked,
         so the fold waited for a list that never came (8 s). Today's coffees drawn is the page being ready */
      if (waits && early) setTimeout(() => { if (!window.__fullAt) { window.__fullAt = performance.now(); try { dispatchEvent(new Event("goccio:full")); } catch (e) {} } }, 0);
      if (waits && early) { if (goR) arrive(); await wanted; full = startFull(); await takeIn(); return; }   // what follows is for the links that bring someone in
      if (!full) full = startFull();
      /* (20/12/2026, Fable) the G folds only once the list is in and drawn: the fold started at a fixed 1.6 s while the phone was still parsing it, one long task blocked painting and the move snapped to its end (js/35-feed.js) */
      full.then(() => setTimeout(() => { window.__fullAt = performance.now(); try { dispatchEvent(new Event("goccio:full")); } catch (e) {} }, 0), () => { window.__fullAt = performance.now(); });
      if (goR) full.then((d) => { try { apply(d, false); } catch (e) {} }); else await takeIn();
      arrive();
      // a coffee's own page links here with #brew=<its shop link>: open its recipe straight away
      function arrive() { let m = location.hash.match(/^#brew=([^&]+)(?:&b=([a-z0-9]+))?(?:&r=([A-Za-z0-9_-]+))?(&go)?$/); const goT = !!(m && m[4]); if (goT) { document.documentElement.classList.add("go-brew"); setTimeout(() => document.documentElement.classList.remove("go-brew"), 12000); }   /* the recipe isn't shown on the way to the timer */   /* &go: from a coffee's own page, straight to the timer (03/12/2026) */
        if (m && !goR) try { if (sessionStorage.getItem("v60.doneBrew") === decodeURIComponent(m[1])) { history.replaceState(history.state, "", location.pathname + location.search); m = null; } } catch (e) {}   /* (01/12/2026) a coffee already brewed and logged: home, not its recipe again */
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
          /* (05/12/2026) the choices made on the coffee's own page (&b= the brewer, &r= grinder, grams, hot or iced) come with it into the
             chat brew, said as a line ("AeroPress, Fellow Ode Gen 2, 15 g"), and a Brew link's &go starts the timer straight away */
          let line = null; try { const so = m[3] ? b64d(m[3]) : null, bk = (so && so.b) || m[2], B = bk && BREWERS[bk], G = so && so.m && GRINDERS[so.m];
            line = [so && so.d ? so.d + " g" : "", B && B.name, G && G.name, so && so.s === "iced" ? "iced" : ""].filter(Boolean).join(", ") || null; if (so && so.v === 2) window.__linkCup = so.g || null; if (r) dialledTake(so, r.url, bk); } catch (e) {}   /* the grams first: "Ode Gen 2" has a number in it */
          /* (08/12/2026) "This opens a blank page": go-brew hid the whole page (all but the old timer) until the old way removed it; the chat way
             never did, so a coffee page's Brew link showed nothing for 12 s. The page shows again as the chat opens over it */
          window.__fromPage = r && document.referrer.startsWith(location.origin + "/coffee/") ? r.url : ""; window.__fromPageAt = performance.now();   /* (29/12/2026) opened from a roaster's or a coffee's page: its X goes back there (js/35-feed.js) */
          if (r && nav !== "reload") setTimeout(function open() { if (!window.__brewChat) return setTimeout(open, 50); try { window.__brewChat(r, null, line || undefined); const up = () => { if (!document.documentElement.classList.contains("go-brew")) return; if (document.querySelector("#gdSay .gb-pause") && (innerWidth > 600 || document.documentElement.classList.contains("brew-lock"))) { document.documentElement.classList.remove("go-brew"); const sh = document.querySelector(".go-shell"); if (sh) setTimeout(() => sh.remove(), 300); } else requestAnimationFrame(up); }; up();   /* shown with the recipe in it */
            /* for &go, Start once the card has settled (a card takes no tap in its first 0.7 s) */
            const t0 = Date.now(); let seen = 0; const tick = () => { const c = document.querySelector("#gdSay > .gd-brew.gb-wait:not(.gb-swap)"), b = c && c.querySelector(".gb-pause");
                if (c && !seen) seen = Date.now();
                if (goT && b && b.offsetParent && !c.classList.contains("gb-need") && seen && Date.now() - seen > 900) { b.click(); return; }
                else if (!goT) return;
                if (Date.now() - t0 < 15000) setTimeout(tick, 150); }; setTimeout(tick, 500); } catch (e) {} }, goR ? 0 : 300); m = null;
          if (!r || nav === "reload") document.documentElement.classList.remove("go-brew"); } }
    } catch (e) { if (early) return; $("shelfMeta").textContent = "Couldn’t load the coffee list. Refresh to try again."; $("shelfMeta").hidden = false; document.documentElement.classList.remove("wait"); }
    finally { $("shelf").classList.remove("loading"); $("shelf").removeAttribute("aria-busy"); }
  }


  // ---------- For roasters: Get your roastery listed and Ask to be removed, a page in the page (27/11/2026) ----------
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
    const n = $("askNote"); if (n) { const wrap = () => { if (n.firstChild && n.firstChild.nodeType === 1 && n.firstChild.classList.contains("nb-in") && n.childNodes.length === 1) { n.firstChild.__sxf && n.firstChild.__sxf(); return; }
        if (!n.textContent.trim()) return; const sp = document.createElement("span"); sp.className = "nb-in"; while (n.firstChild) sp.appendChild(n.firstChild); n.appendChild(sp); fade(sp); };
      new MutationObserver(wrap).observe(n, { childList: true }); wrap(); } }
  { const v = $("listView"), H = document.documentElement;
    if (v) {
      // the pages in the page (27/11/2026): roasters (#list, #remove), Privacy (#privacy)
      const VIEWS = [...document.querySelectorAll("main > .sec.lv")], ROUTES = { "#list": ["listView"], "#remove": ["listView", "lvRemove"], "#privacy": ["pvView"], "#about": ["abView"], "#roasters": ["roView"], "#bags": ["bags"], "#journal": ["journal"] };
      let yBack = 0;
      const open = (id, at) => { if (!H.classList.contains("lv-page")) yBack = scrollY;
        VIEWS.forEach((x) => { const on = x.id === id; x.hidden = !on; x.classList.toggle("lv-on", on); }); H.classList.add("lv-page"); H.classList.toggle("ab-on", id === "abView");
        requestAnimationFrame(() => window.__setTop && window.__setTop());
        requestAnimationFrame(() => { const h = at && $(at); if (h) h.scrollIntoView({ block: "start" }); else scrollTo(0, 0); }); };
      const close = () => { if (!H.classList.contains("lv-page")) return; H.classList.remove("lv-page", "ab-on"); VIEWS.forEach((x) => { x.hidden = true; x.classList.remove("lv-on"); }); requestAnimationFrame(() => window.__setTop && window.__setTop());
        if (ROUTES[location.hash]) history.replaceState(null, "", location.pathname + location.search); requestAnimationFrame(() => scrollTo(0, yBack)); };
      /* (02/12/2026) "If I click the top pill that shows my bags open chat. Hide my bags page from everywhere": #bags opens the chat on your bags */
      /* (08/12/2026) "add these research features to the homepage search bar and delete the A/Z page": an old /#roasters link lands on the
         homepage, whose search finds a roaster by name, town or country */
      /* (18/12/2026) "Re add in footer everywhere Roaster Az": every roaster that has coffees, a card a letter, each name opening its roaster page */
      const tt = (en, it) => LANG === "it" ? it : en, roAz = () => { const box = $("roAz"); if (!box || box.dataset.on) return; box.dataset.on = "1"; const lead = $("roLead");
        if (lead) lead.textContent = tt("Loading the roasters", "Carico le torrefazioni");
        (window.__wantList ? window.__wantList() : Promise.resolve()).then(() => { const by = new Map();
          shelf.forEach((r) => { const o = by.get(r.roaster) || { n: 0, city: "" }; o.n++; if (!o.city && r.roaster_city) o.city = r.roaster_city; by.set(r.roaster, o); });
          const key = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^(the|le|la|il)\s+/i, "").toUpperCase(), L = (n) => { const c = key(n).charAt(0); return c >= "A" && c <= "Z" ? c : "#"; };
          const names = [...by.keys()].sort((a, b) => key(a).localeCompare(key(b))), groups = new Map();
          names.forEach((n) => { const l = L(n); if (!groups.has(l)) groups.set(l, []); groups.get(l).push(n); });
          if (lead) lead.textContent = tt(`${names.length.toLocaleString("en-GB")} roasters, ${shelf.length.toLocaleString("en-GB")} coffees. Each opens its own coffees.`, `${names.length.toLocaleString("it-IT")} torrefazioni, ${shelf.length.toLocaleString("it-IT")} caffè. Ognuna apre i suoi caffè.`);
          box.innerHTML = [...groups].map(([l, ns]) => `<div class="lv-card"><h3 class="lv-h">${l}</h3><ul class="ro-az">${ns.map((n) => { const o = by.get(n);
            return `<li><a href="#roaster=${encodeURIComponent(n)}" data-ro="${esc(n)}">${esc(n)}</a><span>${esc([o.city, o.n === 1 ? tt("1 coffee", "1 caffè") : tt(`${o.n} coffees`, `${o.n} caffè`)].filter(Boolean).join(", "))}</span></li>`; }).join("")}</ul></div>`).join("");
          box.querySelectorAll("a[data-ro]").forEach((a) => a.onclick = (e) => { e.preventDefault(); openRoaster(a.dataset.ro); }); })
          .catch(() => { delete box.dataset.on; if (lead) lead.textContent = tt("The roasters didn't load. Try again in a moment.", "Le torrefazioni non si sono caricate. Riprova tra poco."); }); };
      const route = () => { if (location.hash === "#roasters") roAz(); if (location.hash === "#bags") { history.replaceState(null, "", location.pathname + location.search); close(); setTimeout(() => { try { window.__bagsChat && window.__bagsChat(); } catch (e) {} }, 60); return; } const r = ROUTES[location.hash]; if (r) open(r[0], r[1]); else close(); };
      // (30/11/2026) shut from the page itself (Brew on My bags): the address loses its #bags without waiting for the browser
      window.__lvClose = (stay) => { if (!H.classList.contains("lv-page")) return; H.classList.remove("lv-page", "ab-on"); VIEWS.forEach((x) => { x.hidden = true; x.classList.remove("lv-on"); });
        if (ROUTES[location.hash]) history.replaceState(null, "", location.pathname + location.search); requestAnimationFrame(() => window.__setTop && window.__setTop()); if (!stay) requestAnimationFrame(() => scrollTo(0, yBack)); };
      // and never both at once: a coffee opening to brew always shuts a page in the page
      // (30/11/2026) the bookmark pill at the top: My bags, and a second tap goes back to where you were
      { const mk = document.querySelector(".top .lv-mark"); if (mk) { const esc1 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
          // (30/11/2026) every page in the page says where you are beside the name: Goccio → My bags, → Roasters A/Z, → For roasters, → Privacy, → the roaster
          const crumb = () => { const it = LANG === "it", v = H.classList.contains("lv-page") ? VIEWS.find((x) => !x.hidden) : null;
            let w = v ? ({ bags: it ? "I miei sacchetti" : "My bags", journal: it ? "Diario" : "Journal", roView: it ? "Torrefazioni A–Z" : "Roasters A/Z", listView: it ? "Per le torrefazioni" : "For roasters", pvView: "Privacy", abView: it ? "Informazioni" : "About" })[v.id] || "" : "";
            /* (30/11/2026) the page's own title rides next to the arrow (A / Z, 1,311 roasters as you scroll), no pinned title bar under the top */
            if (v && /^(roView|listView|pvView)$/.test(v.id)) { const h = v.querySelector(".lv-title"); if (h && h.textContent.trim()) w = h.textContent.trim(); }
            if (!w && H.classList.contains("ro-page")) { const m = /^#roaster=(.+)$/.exec(location.hash); if (m) try { w = decodeURIComponent(m[1]); } catch (e) {} }
            /* (11/12/2026) "uniform to new design": as on the coffee, roaster and method pages, the pill is a lens and where you are */
            /* (12/12/2026) "all pages' top like the list's: the little arrow back next to the text, the X in the pill" */
            const LENS = '<svg class="lv-back" viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            const want = LENS + `<span class="lv-crumb">${esc1(w || "Goccio")}</span>`; if (mk.dataset.was !== want) { mk.dataset.was = want; mk.innerHTML = want; } };   /* (14/12/2026) the browser writes the drawing back differently, so comparing with innerHTML rewrote the pill, beside the search box, at every change of the page's classes */
          new MutationObserver(crumb).observe(H, { attributes: true, attributeFilter: ["class"] }); addEventListener("hashchange", crumb);
          document.querySelectorAll(".lv-title").forEach((h) => new MutationObserver(crumb).observe(h, { childList: true, characterData: true, subtree: true })); crumb(); } }
      { const jt = $("journalTop"); if (jt) { jt.onclick = () => { if (location.hash === "#journal" && H.classList.contains("lv-page") && !$("journal").hidden) close(); else if (location.hash === "#journal") { route(); requestAnimationFrame(() => scrollTo(0, 0)); } else {   /* (01/12/2026) the address could say #journal with the page shut (after a brew in the chat): open it, don't "close" it */ location.hash = "#journal"; requestAnimationFrame(() => scrollTo(0, 0)); } };
          new MutationObserver(() => jt.classList.toggle("here", H.classList.contains("lv-page") && !$("journal").hidden)).observe(H, { attributes: true, attributeFilter: ["class"] }); } }
      addEventListener("hashchange", route); route();
      { const hm0 = $("lvHome"), fit = () => { if (!hm0) return; const m = document.createElement("span"), cs = getComputedStyle(hm0); m.textContent = hm0.textContent; m.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${cs.font};letter-spacing:${cs.letterSpacing}`; document.body.appendChild(m); hm0.style.setProperty("--hm-w", Math.ceil(m.getBoundingClientRect().width + 24) + "px"); m.remove(); }; fit(); if (document.fonts) document.fonts.ready.then(fit);
        let was = false; new MutationObserver(() => { const on = H.classList.contains("ro-page") || H.classList.contains("lv-page"); if (on === was) return; was = on; fit();
          const tb = $("toolsBtn"); if (tb && !matchMedia("(prefers-reduced-motion: reduce)").matches) { tb.classList.remove("spit", "gulp"); void tb.offsetWidth; tb.classList.add(on ? "spit" : "gulp"); setTimeout(() => tb.classList.remove("spit", "gulp"), 1100); } })
          .observe(H, { attributes: true, attributeFilter: ["class"] }); }   /* the + gives Home out and takes it back, as with the little Goccio */
      { const hm = $("lvHome"), mk = document.querySelector(".top .lv-mark"), home = (e) => {
          if (!H.classList.contains("lv-page")) { if (H.classList.contains("ro-page") && $("roBack")) { e.preventDefault(); $("roBack").click(); requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, 0))); } return; }   /* on a roaster's page, Home is the way back to every coffee */
          e.preventDefault(); close(); requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, 0))); };
        if (hm) hm.addEventListener("click", home); if (mk) mk.addEventListener("click", home); }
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
