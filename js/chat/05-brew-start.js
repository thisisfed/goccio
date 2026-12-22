    /* (02/12/2026) "If I click brew on a coffee on the homepage, show widget instead of a simple message bubble": the coffee's card first
       (your bag's own card, with its rest, when it's one of your bags), a breath, then Goccio's first question */
    /* (03/12/2026) "I'd show the widget as the coffee in the coffees list. Roast level as a tag and roaster and coffee name big, no notes":
       the list's tags (the roast with them), then "Roaster: Name." big. The notes stay in the list */
    /* (11/12/2026) "show me the coffee on top of this" (Pick one for me, then its recipe): the coffee's card goes right on top of its brew card,
       the moment the brew card arrives, as it does when a brew starts from a coffee */
    const coAbove = (r) => { const c = coCard(r); coShown = r; const t0 = Date.now();
      const look = () => { const b = [...document.querySelectorAll("#gdSay > .gd-brew:not(.gd-bag)")].pop();
        if (b) { if (!(b.previousElementSibling && b.previousElementSibling.classList.contains("gd-co"))) { b.parentNode.insertBefore(c, b); c.classList.add("gb-top"); } return; }
        if (Date.now() - t0 < 20000) setTimeout(look, 100); }; look(); };
    const coCard = (r) => { const c = document.createElement("div"); c.className = "gd-m gd-it gd-brew gd-bag bt-none gd-co";
      const tags = [r.origin, r.process && String(r.process).charAt(0).toUpperCase() + String(r.process).slice(1), r.variety].filter(Boolean).join(", ");
      c.innerHTML = `<span class="gb-step"></span><span class="gb-when"></span><span class="gb-what"></span><span class="gb-note"></span>`;
      { const tg0 = cardTags(r); if (tg0) { c.insertBefore(tg0, c.firstChild); c.querySelector(".gb-step").hidden = true; } else c.querySelector(".gb-step").textContent = tags; }
      cardTitle(c.querySelector(".gb-what"), r.roaster, shownName(r) || r.name || "", Object.assign({}, r, { roaster_city: "" }));   /* (05/12/2026) "drop the city from the brew widget": roaster and country only */
      return c; };
    /* (02/12/2026) the chat open as the page goes (a refresh): noted for this tab, so the page comes back to the chat, not the recipe page */
    addEventListener("pagehide", () => { try { const H = document.documentElement; if (H.classList.contains("gd-full")) { const g0 = gbRun || gbs, u = (g0 && g0.r && g0.r.url) || (state.bag && state.bag.url) || ""; sessionStorage.setItem("v60.chatOpen", JSON.stringify({ url: u, brew: !!g0 }));   /* (03/12/2026) the coffee being set up in the chat, so a refresh comes back to it, not to "Which coffee?" */ } else sessionStorage.removeItem("v60.chatOpen"); } catch (e) {} });
    window.__chatBack = () => openTalk(true, true);   /* (03/12/2026) a refresh with the chat open and no brew under way: the chat again, as it was */
    /* (05/12/2026) "the top part appears first, then the recipe: make it appear as one"; and from the home page's Brew (your bag's own card)
       "background colours are still different and the name and the recipe appear at different times": any card on top of a brew, the
       coffee's or your bag's, takes the brew card's colour (gb-top) and stays hidden until the brew card is under it, then both show at once */
    const gbTop = (c) => { c.classList.add("gb-top", "gb-hold"); let mo = null;
      const show = () => { if (mo) mo.disconnect(); mo = null; requestAnimationFrame(() => c.classList.remove("gb-hold")); };
      const under = () => { const n = c.nextElementSibling; return n && n.classList.contains("gd-brew") && !n.classList.contains("gd-bag"); };
      try { mo = new MutationObserver(() => { if (under()) show(); }); mo.observe(sayEl, { childList: true }); } catch (e) {}
      setTimeout(show, 2500); };   // never held longer than that: a brew that says something first still shows its coffee
    let coShown = null;   /* (04/12/2026) "No need to mention the coffee again in the first message below the widget": its card is just above */
    /* (05/12/2026) "When I click Brew or Brew again the page shouldn't change. Should stick to what it is and just open the widgets on top of it":
       where the page was is kept, and when the chat closes the list, the address and the scroll go back to it */
    window.__brewChat = (r, text, line, kept, n = 0) => { const here = window.__brewHere; window.__brewHere = null;
      /* (19/12/2026) a bag that isn't listed, scanned or typed, opens as a coffee's own card too: on a computer, and a phone showing the computer's page, the chat's window cut its recipe off above Start */
      /* (19/12/2026) "Chat hidden everywhere": "I have this bag" on a search goes home first, then opens as a coffee's own card, never the chat */
      if (!here && !text && r && r.typed && !r.url && !document.documentElement.classList.contains("mini-home")) { try { sessionStorage.setItem("goccio.typed", JSON.stringify(r)); } catch (e) {} location.href = "/"; return; }   /* the home page opens it (js/35-feed.js) */
      if (!here && !text && r && r.typed && !r.url && window.__openCard && document.documentElement.classList.contains("mini-home") && document.documentElement.classList.contains("card2")) {
        const own = { notes: [], variety: "", ...r, url: "typed:" + Date.now(), roaster: r.roaster || T("Your coffee", "Il tuo caffè") }, go = () => window.__openCard(own, line, kept) || window.__brewChat({ ...r, url: null, typed: false }, text, line, kept);
        if (talking) { closeTalk(); return setTimeout(go, 450); } return go(); }
      if (!here && !text && r && r.url && r.roaster && document.documentElement.classList.contains("mini-home") && $("feed")) { if (window.__openCard) { if (window.__openCard(r, line, kept)) return; }
        else if (n < 100) return setTimeout(() => window.__brewChat(r, text, line, kept, n + 1), 100); }   /* (17/12/2026) on the home page a recipe opens in its coffee's card, whoever asks for it (js/35-feed.js); the cards may still be on their way */
      /* (06/12/2026) "you click Brew and the widget expands in height to give space to brewing instructions": from the list, the brew opens
         inside the coffee's own card, under its pills; the page stays the page (no sheet, no frozen copy) */
      if (here) { const mark = (it) => { window.__brewHereEl = it; it.classList.add("it-brewing", "it-open"); const bb = it.querySelector(".r > .btn[data-i]"); if (bb && !bb.dataset.was) { bb.dataset.was = bb.textContent; bb.textContent = ""; bb.setAttribute("aria-label", T("Close", "Chiudi")); bb.classList.add("it-x"); }   /* (06/12/2026) "Close: red background and just a multiplier" */ };
        /* (07/12/2026) "jittery": the hero above the list folded as the brew opened and the card jumped ~270 px before the glide began.
           What is above the card keeps its height while a coffee brews; the card then glides alone */
        const hs = document.querySelector(".hero-sec"); if (hs && !hs.dataset.brewH && hs.offsetHeight) { hs.dataset.brewH = hs.style.height || "-"; hs.style.height = hs.offsetHeight + "px";
          const un = new MutationObserver(() => { if (document.documentElement.classList.contains("brew-here")) return; un.disconnect(); hs.style.height = hs.dataset.brewH === "-" ? "" : hs.dataset.brewH; delete hs.dataset.brewH; });
          un.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); }
        /* (14/12/2026) "transition between click recipe, coffee pill getting smaller and recipe appearing should be smoother, otherwise I do
           not understand what happened and I do not see the coffee name any more" (canvas, Transition): on a home card the card folds into
           its pill over 0.42 s, the big name shrinking towards where the small one sits and fading as the small one fades in, and the
           recipe rises 16 px into place under it (CSS, .fd-folding). Not with reduced motion */
        const fold = (() => { try { if (!here.matches("#feed .item.fd-c, #shelf > .item:not(.bag)") || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;   /* (14/12/2026) the list folds as the home page does */
          const l = here.querySelector(":scope > .l"), nm = l && l.querySelector(".name"); if (!l || !nm) return null;
          /* (14/12/2026) the name's box is only its roaster and coffee now (the notes moved under the tags; .name has no box of its own) */
          const parts = [nm.querySelector(".ss-f"), nm.querySelector(".ss-n")].filter((e) => e && e.getClientRects().length); if (!parts.length) return null;
          const rs = parts.map((e) => e.getBoundingClientRect()), n0 = { left: Math.min(...rs.map((q) => q.left)), top: Math.min(...rs.map((q) => q.top)), right: Math.max(...rs.map((q) => q.right)), bottom: Math.max(...rs.map((q) => q.bottom)) };
          n0.width = n0.right - n0.left; n0.height = n0.bottom - n0.top;
          const r0 = here.getBoundingClientRect(), g = document.createElement("div");
          /* the ghost wears the name's own look, copied from the page (outside the card the feed's rules don't reach it) */
          const K = ["display", "font-size", "line-height", "font-style", "font-weight", "letter-spacing", "text-align", "text-decoration", "color", "margin", "padding", "width"];
          parts.forEach((e) => { const c = e.cloneNode(true); g.appendChild(c); [[e, c], ...[...e.querySelectorAll("*")].map((x, i) => [x, c.querySelectorAll("*")[i]])].forEach(([a, d]) => { if (!d) return; const c2 = getComputedStyle(a); d.removeAttribute("id"); d.style.cssText = K.map((k) => `${k}:${c2.getPropertyValue(k)}`).join(";"); }); });
          g.style.cssText = "display:flex;flex-direction:column;align-items:center;text-align:center";
          const big = parts[parts.length - 1], fs = parseFloat(getComputedStyle(big).fontSize) || 39;
          g.classList.add("fd-ghost"); g.setAttribute("aria-hidden", "true"); g.style.cssText += `;position:absolute;left:${n0.left + scrollX}px;top:${n0.top + scrollY}px;width:${n0.width}px;height:${n0.height}px;margin:0;z-index:30;pointer-events:none;transform-origin:0 0;background:none`;
          return { l, nm, r0, n0, g, fs }; } catch (e) { return null; } })();
        /* (17/12/2026) "scroll name to top and make it sit next to G": on the home page the pill lands level with the G, and starts 8 px after it where its column runs under it */
        const G = here.classList.contains("fd-c") && document.querySelector(".fd-g"), gAt = G && G.getClientRects().length ? G.getBoundingClientRect() : null, by = gAt ? Math.max(0, gAt.left + gAt.height + 8 - here.getBoundingClientRect().left) : 0;
        here.style.setProperty("--by-g", by + "px");
        document.documentElement.classList.add("brew-here"); mark(here);
        if (fold) try { const { l, nm, r0, n0, g, fs } = fold, r1 = l.getBoundingClientRect(), n1 = (nm.querySelector(".ss-f") || nm).getBoundingClientRect(), fs1 = parseFloat(getComputedStyle(nm.querySelector(".ss-n, .ss-f") || nm).fontSize) || 15, E = "cubic-bezier(.4, 0, .2, 1)", D = 450;
          here.classList.add("fd-folding"); document.body.appendChild(g);
          l.animate([{ height: r0.height + "px", marginLeft: 0 }, { height: r1.height + "px", marginLeft: by + "px" }], { duration: D, easing: E });
          g.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${n1.left - n0.left}px, ${n1.top - n0.top}px) scale(${fs1 / fs})`, opacity: 0 }], { duration: D, easing: E, fill: "forwards" }).onfinish = () => g.remove();
          nm.animate([{ opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1 }], { duration: D + 60, easing: "ease" });
          setTimeout(() => { here.classList.remove("fd-folding"); g.remove(); }, 1400); } catch (e) {}
        /* the list is drawn again while the recipe is worked out (and later, by a new day's list): the brew follows its coffee into the new card,
           which keeps its place on the screen */
        /* (06/12/2026) "when I click Brew, the coffee scrolls up to 8 px from the horizontal menu on top, then it toggles down and shows the
           recipe, all smooth and immediate": the card glides to 8 px under the pinned tabs and grows there */
        const topAt = () => { if (here && here.classList.contains("fd-c")) return gAt ? gAt.top : 8; const f = $("askForm"), b = f ? f.getBoundingClientRect().bottom : 59; if (document.documentElement.classList.contains("mini-home") && b < 20) return 67;   /* the bar scrolled away */ return Math.round(b) + 8; };   /* (11/12/2026) on the home page the bar scrolls away with the page, so its bottom ran away from the glide: the card stops 8 px under the pinned pills instead */   /* (08/12/2026) 8 px under the search bar (the kinds row that sat there is gone) */   /* (07/12/2026) read each time: the tabs change size as the brew opens, so a card just under them landed 31 px short */
        /* (07/12/2026) "When I click Recipe the scroll is jittery. Make it super smooth": the browser's smooth scroll was started again and again as the
           hero folded and the recipe grew (each start aimed at an old place, then jumped). Now one spring per brew: every frame it looks again at
           where the card is, so it never aims at an old place, starts slow, ends slow, and lets go the moment you touch or scroll */
        /* (08/12/2026) "when I select on the menu do not scroll up to the coffee name and tags": a choice picked in the card (kit, cup, water,
           roast, grams) never moves the page: no glide starts, and one under way stops, for 4 s after a pick */
        const picked = () => performance.now() - (window.__gbPickAt || -1e9) < 4000;
        let gl = 0; const glide = (it) => { if (gl) return; if (document.documentElement.classList.contains("brew-lock")) { if (!picked() && it.scrollTop) it.scrollTo({ top: 0, behavior: "smooth" }); return; } if (picked()) return; const H = document.documentElement, sb = H.style.scrollBehavior; let v = 0, last = performance.now(), off = false; const t00 = performance.now();
          const stop = () => { off = true; }, evs = ["touchstart", "wheel", "pointerdown", "keydown"];
          const end = () => { cancelAnimationFrame(gl); gl = 0; H.style.scrollBehavior = sb; evs.forEach((ev) => removeEventListener(ev, stop, true)); };
          if (Math.abs(it.getBoundingClientRect().top - topAt()) < 1) return;   /* (07/12/2026) "micro vibrations once it has scrolled up": under a pixel off is close enough; chasing it (the phone scrolls in thirds of a pixel) shook the page */
          H.style.scrollBehavior = "auto"; evs.forEach((ev) => addEventListener(ev, stop, { capture: true, passive: true }));
          const W = 11;   // a critically damped spring, about half a second end to end
          const step = (now) => { const el = window.__brewHereEl && window.__brewHereEl.isConnected ? window.__brewHereEl : null;   /* the list drawn again: the spring follows the coffee into its new card */
            if (off || !el || picked()) return end();
            const dt = Math.min(.034, (now - last) / 1000); last = now; const d = el.getBoundingClientRect().top - topAt();
            v += (W * W * d - 2 * W * v) * dt; let mv = v * dt; if (Math.abs(d) >= 1 && Math.abs(mv) < 1) mv = Math.sign(d);   /* a page scrolls in whole pixels: the last few never came */ if (Math.abs(mv) > Math.abs(d)) mv = d;
            const y0 = scrollY; scrollBy(0, mv); if (Math.abs(scrollY - y0) < .1 && Math.abs(mv) >= .5) v = 0;   // the page's end: nothing to move
            if (Math.abs(d) < 1 && Math.abs(v) < 30) return end();   /* settled: no last nudge (a nudge each way was the shake) */
            if (now - t00 > 1800) return end();
            gl = requestAnimationFrame(step); };
          gl = requestAnimationFrame(step); };
        glide(here);
        /* (22/12/2026) "When recipe is open avoid scrolling up and down out of recipe": on a phone, once the card has glided to its place, it scrolls by itself between its
           own top and end; the page behind stays where it was, out of sight, and is back exactly there when the recipe closes */
        if (matchMedia("(max-width: 600px)").matches) { const H = document.documentElement, lock = (n) => { const it = window.__brewHereEl; if (!it || !it.isConnected || !H.classList.contains("brew-here") || H.classList.contains("brew-lock")) return; if (gl && n < 20) return setTimeout(lock, 60, n + 1);
            cancelAnimationFrame(gl); gl = 0; const b = it.getBoundingClientRect(), box = it.parentElement, y = scrollY, t = topAt(), in0 = t - b.top, sb = H.style.scrollBehavior;
            const up = H.classList.contains("mini-home") ? t : 0;   /* on the home page it runs to the screen's own top; on a search it stops under the bar */
            H.style.setProperty("--lock-t", t - up + "px"); H.style.setProperty("--lock-p", up + "px"); H.style.setProperty("--lock-l", b.left + "px"); H.style.setProperty("--lock-w", b.width + "px"); box.style.minHeight = box.offsetHeight + "px"; H.classList.add("brew-lock"); it.scrollTop = Math.max(0, in0);
            const free = () => { mo2.disconnect(); H.classList.remove("brew-lock"); box.style.minHeight = ""; H.style.scrollBehavior = "auto"; scrollTo(0, y); H.style.scrollBehavior = sb; }, mo2 = new MutationObserver(() => { if (!H.classList.contains("brew-here")) free(); });
            mo2.observe(H, { attributes: true, attributeFilter: ["class"] }); if (Math.abs(it.getBoundingClientRect().top - (t - up)) > 2) free(); };   /* held inside a box that moves it: left as it was */
          setTimeout(lock, 700, 0); }
        const url = r && r.url, sh = $("shelf");
        const follow = () => { const cur = window.__brewHereEl; if (!cur || cur.isConnected) return; let it = null;
          try { it = [...sh.querySelectorAll(":scope > .item")].find((x) => { const m = x.querySelector(".r .row-more"); return m && m.dataset.more === url; }); } catch (e) {}
          if (!it) { /* (06/12/2026) "not sure what happened": another tab (Map, Daily rare) drew a list without the coffee; the brew hung under the footer
            and the page stayed dimmed. The coffee is gone from view, so the brew closes with it */
            try { closeTalk(); } catch (e) {} if (window.__brewHereEl === cur) { window.__brewHereEl = null; document.documentElement.classList.remove("brew-here"); try { home.appendChild(talkEl); } catch (e) {} } return; }
          /* (07/12/2026) "open the kit, scroll down, something pulls me back up": a list drawn again (a new day's coffees fetched when you come
             back to the page, a tab) snapped the card back under the tabs. Once you have scrolled yourself, the card keeps the place on the screen
             it had before the list was drawn again, so what you were reading stays under your finger */
          mark(it); it.appendChild(talkEl);
const d = it.getBoundingClientRect().top - (window.__brewTop != null ? window.__brewTop : topAt()); if (Math.abs(d) > 2) { const H0 = document.documentElement, sb0 = H0.style.scrollBehavior; H0.style.scrollBehavior = "auto"; scrollBy(0, d); H0.style.scrollBehavior = sb0; } };
        try { const mo = new MutationObserver(() => { if (!window.__brewHereEl) { mo.disconnect(); return; } follow(); }); mo.observe(sh, { childList: true }); } catch (e) {}
        /* (07/12/2026) "the recipe opens, I scroll down and something pulls me back up": the card is put back in place a few times while the recipe
           grows, but never once you have touched the page, scrolled or pressed a key: from then on where the page is, is yours */
        /* (07/12/2026) "if I click roast level or any brewer or grinder, do not scroll up to the coffee name": a pick draws the list again, and the
           card used to be put back under the tabs. Where the card sits on the screen is kept as you go (one watcher for every brew), and a list
           drawn again puts it back exactly there */
        if (!picked()) { window.__brewTop = null; window.__brewUser = 0; }   /* (07/12/2026) the page's own glide is not you: only once you touch, scroll or press a key is the card's place kept */
        if (!window.__brewKeep) { window.__brewKeep = 1; const keep = () => { const it = window.__brewHereEl; window.__brewTop = it && it.isConnected ? it.getBoundingClientRect().top : window.__brewTop; };
          const you = () => { window.__brewUser = 1; keep(); };
          addEventListener("scroll", () => { if (window.__brewUser) keep(); }, { passive: true }); ["pointerdown", "touchstart", "wheel", "keydown"].forEach((ev) => addEventListener(ev, you, { capture: true, passive: true })); }
        let mine = false; const took = () => { mine = true; ["touchstart", "wheel", "keydown", "pointerdown"].forEach((ev) => removeEventListener(ev, took, true)); };
        setTimeout(() => ["touchstart", "wheel", "keydown", "pointerdown"].forEach((ev) => addEventListener(ev, took, { capture: true, passive: true })), 0);
        [150, 400, 700, 1500, 2600].forEach((t) => setTimeout(() => { const it = window.__brewHereEl; if (!mine && !window.__brewUser && it && it.isConnected) glide(it); }, t));   /* (07/12/2026) 150 and 400: the hero above folds as the brew opens, so the first glide aims short */
        /* (06/12/2026) "if I click Start it should show the timer, now I see a different coffee": Start folds the recipe away and the card
           shrinks under the screen's top, so the page showed the next coffees. The card glides back to its place under the tabs */
        /* (06/12/2026) another tab (Map, Daily rare, a search) is another page of the list: the brew closes first, so it never hangs under the
           footer or keeps the coffees dimmed */
        if (!document.__tabClose) { document.__tabClose = 1; document.addEventListener("click", (e) => { if (!window.__brewHereEl || !e.target.closest) return;
          if (e.target.closest("header.top .ask-go")) { try { closeTalk(); } catch (er) {} } }, true); }
        if (!talkEl.__startGlide) { talkEl.__startGlide = 1; talkEl.addEventListener("click", (e) => { if (!e.target.closest(".gb-pause")) return;
          [60, 350, 800].forEach((t) => setTimeout(() => { const it = window.__brewHereEl; if (it && it.isConnected && (it.scrollTop || it.getBoundingClientRect().top < topAt() - 1)) glide(it); }, t)); }); } }
      try { if (window.__newChat) window.__newChat(true); else { msgs = []; saveChat(); sayEl.textContent = ""; chipsEl.textContent = ""; } } catch (e) {} openTalk(true, true);   /* (03/12/2026) after a refresh the last chat's greeting stayed above the new one: the chat's head (where the new chat is made) isn't built until the chat first opens */
      let wait = 350; try { if (r && r.name && (r.roaster || r.typed) && !here) { const mine = bags.find((b) => (r.url && b.url === r.url) || (b.id && b.id === r.id)), c = mine ? bagCardEl(mine) : coCard(r); gbTop(c); setTimeout(() => { sayEl.appendChild(c); toBottom(); }, 120); wait = 160; coShown = r; } } catch (e) {}   /* (03/12/2026) the coffee's card, then straight on: it waited 2 s */
      if (here) wait = 0;   /* (06/12/2026) "the brew toggle is too slow": in a coffee's card there is no chat bubble to wait for */
      setTimeout(() => gbStart(r, text || null, line || undefined, kept), wait); };   /* (01/12/2026) a brew always starts a new chat */   /* (01/12/2026) Brew on the list brews here, with Goccio, step by step */
    /* (03/12/2026) "Do it love it": Brew, on the home page, over Ask Goccio and Scan a bag: one tap to the card for the coffee you're on.
       From your bags when you have any: the bag itself when one is open, your bags to choose from when several are (a guess would be
       wrong half the time for someone who rotates two). With no bags, the coffee you brewed last, while it is still on the list. Never
       shown to someone who hasn't brewed here: the home page is then as it was. With it up, Ask Goccio takes Scan a bag's grey, so there
       is one orange button. /?brew does the same from the home-screen icon's own menu (Android; an iPhone has no such menu) */
    /* (16/12/2026) the second morning: the coffee brewed last, for the pill over today's coffees (js/35-feed.js). What to do differently is
       what its taste asked for; the coffee itself is kept with its set-up, so it opens sold out, typed by hand or with no signal */
    window.__lastBrew = () => { const e = journal.find((x) => !bagEnded(x.bag)), b = e && e.bag; if (!b || !b.name) return null; const d = (e.undo && e.undo.d) || {}, n = Math.abs(d.clicks || 0), look = !GRINDERS[prefs.mill] || prefs.mill === "words";
      const r = (b.url && shelf.find((x) => x.url === b.url)) || (againGet(b) || {}).r; if (!r) return null;
      const words = d.clicks ? look ? T(d.clicks < 0 ? "a touch finer" : "a touch coarser", d.clicks < 0 ? "un filo più fine" : "un filo più grossa") : T(`${n} ${n > 1 ? "clicks" : "click"} ${d.clicks < 0 ? "finer" : "coarser"}`, `${n} ${n > 1 ? "scatti" : "scatto"} più ${d.clicks < 0 ? "fine" : "grossa"}`)
        : d.temp ? T(`${Math.abs(d.temp)} °C ${d.temp > 0 ? "hotter" : "cooler"}`, `${Math.abs(d.temp)} °C in ${d.temp > 0 ? "più" : "meno"}`) : d.ratio ? T(d.ratio > 0 ? "more water" : "less water", d.ratio > 0 ? "più acqua" : "meno acqua") : "";
      const f = freshOf(b), said = f && f.k === "rest" ? f.short : f ? f.short + ", " + (words || T("as last time", "come l'ultima volta")) : words ? T(`${words} today`, `oggi ${words}`) : T("as last time", "come l'ultima volta");
      /* (21/12/2026) "A": the process in words ahead of the rest ("Natural, as last time"), in the pill's own grey; no colour for it */
      const pk = String(r.process || b.process || "").trim(), pw = pk && !/^(auto|unsure|anwashed|annatural|honeyd|cofer|hulled|yeast|aerobic)$/i.test(pk) ? String(tr(pk)) : "";
      return { at: e.at, name: r._nm || r.name, words: pw ? pw.charAt(0).toUpperCase() + pw.slice(1) + ", " + said.charAt(0).toLowerCase() + said.slice(1) : said, go: () => window.__brewChat(r) }; };
    /* a bag Goccio doesn't list: what was typed is the coffee, and its recipe opens at once (it was "Nothing for …", or a chat asking for the variety) */
    window.__brewTyped = (t) => { const c = parseCoffee(t); window.__brewChat({ typed: true, name: t.trim().replace(/^./, (x) => x.toUpperCase()), roaster: "", origin: c.origin || "", process: c.process || "", variety: c.variety || "", roast: c.roast || null, text: t }); };
    /* (22/12/2026) "Not listed? Type it in" on a search that finds nothing: the Your coffee card, over the home page's coffees, with what was searched already in it.
       A roaster only when the words start or end with one's own name (never a guess), the process and the roast in their tags, every other word the coffee's name */
    /* (22/12/2026) a roaster called by an everyday word ("Origin", "Garage", "Grey") is read only when the shop's own words or the coffee's country follow it: "Yirgacheffe single origin"
       was Origin's "Yirgacheffe single", "Grey mountain estate" was Grey Roasting Co's. And the rest of a shop's name isn't the coffee's: "DAK Coffee Roasters Milky Cake" was "Coffee Roasters Milky Cake" */
    const SHOP_WORDS = /^(?:(?:speciality|specialty|coffees?|roasters?|roastery|roasting|company|co|lab|labs|works|bar|club)\.?(?:\s+|$))+/i;
    const EVERYDAY = new Set("absolute academy aka alaska album allies alpha amber andy angry animal anonymous another april arc assembly asylum atomic austin bad balance barista barn batch bay beach beam beat bee bench billy black blank blanket blend blind bloom blue blues bolt boo branch brave break brew bristol bro broadway bros brothers building calendar calm canal cannon canvas capital carolina carrier carter case center ceremony champions chance change chapter cherry chronic circus city clarity clever closer cloud coast coastal collective color colors colour colours comeback command common community compelling compound confident conflict connect conscious contains contrast copper counter county cracked craft create creation creature crew criteria crude cult culture curve cycle dash dawn defined delicate derby diamonds discover discovery district divine dose double draft drop drum dynamic earth edition element elementary elements elephant elevation elevator elsewhere embassy ember empire encounter enjoy era escape especially essence established estate even everyday expedition extract factory family fancy father fathers favor field fig fix flags flight flip flood flow fluid folk folks forecast forth foster foundation fox freak frequent fuel function gabriel garage generation genius geography glass glory good got grab gravity grey ground grounds habitat handful harbour harmony haven hazard heart hidden higher history hometown house hub humble ideas illusion impact indian indie inspired intent isolation james japan java joe joint jones junction june jungle keen kind kings laughter legacy legend liberty library lift likewise limited little liverpool loaded local locals log lot love loyal mad madison madness main maker manhattan manuscript mechanism meets merit messenger method midnight minimal mirror mode modern modest moments momentum monument mood moon mountain movement moving natural neighbors neighbourhood nelson news ninth noble noon noted notes novel nowhere nude october ordinary origin overview palace palm paradise parallel part partners party passage passenger passport pattern peninsula people peoples perception phil phoenix pierre pilot pioneer pirate plain plant plot poem polite port portrait precision press process profile progress project proof proper prospect proud public quantum quest radical radio rain rally ratio raw reaction rebel receiver record red refuge regard relative religion resident return revelation revolution rich ride rider rise ritual river road roberts roots rose route ruby samples sanctuary santa sauce savage scout seed seeds september servant shake shed shore signature sisters slide slow social society soil sole solid somewhere sons soon soul source southern sterling still stone story strangers strictly structure studio substance summer sunday sunny supreme surface sustain tales taste temple tent thats theory think thread three thunder ties tiger toast tokyo town traffic trail treat tribute trigger tropical true trunk truth union unity upside urban utility vacation valley variety vector vertical vibe vice village visit vitamin wagon wave waves way well wells white wild will wolf wood woods workshop world yard yield".split(" "));
    window.__typeSplit = (t) => { t = String(t || "").replace(/\s+/g, " ").trim(); const c = t ? parseCoffee(t) : {}, o = { o: c.origin || "", p: c.process || "", r: c.roast || "", ro: "", nm: t };
      try { const n = norm(t); for (const ro of new Set(shelf.map((x) => x.roaster))) { const k = norm(ro || ""), j = roasterKey(ro || ""); if (k.length < 3 || ro.length <= o.ro.length) continue;
          for (const m of new Set([k, j])) { if (!m || m.length < 4 && m !== k) continue; if (EVERYDAY.has(m) && !(n.startsWith(m + " ") && (SHOP_WORDS.test(n.slice(m.length + 1)) || c.origin && n.slice(m.length + 1).startsWith(norm(c.origin))))) continue; const at = n === m || n.startsWith(m + " ") ? 0 : m === k && n.endsWith(" " + m) ? 1 : -1; if (at < 0) continue;
            const w = t.split(" "), z = m.split(" ").length; if (norm(at ? w.slice(-z).join(" ") : w.slice(0, z).join(" ")) !== m || Object.values(PROCESS).some((x) => x.label === m) || (c.origin && norm(c.origin) === m)) continue;
            if (m !== k && z === 1 && (w.length === 1 || shelf.some((x) => x.roaster !== ro && norm(x.name).split(" ").includes(m)))) continue;   /* a short form ("Climpson") only when no other roaster's coffee is called that: "Sunny Hill" isn't Sunny Coffee's */
            o.ro = ro; o.nm = at ? w.slice(0, -z).join(" ") : w.slice(z).join(" ").replace(SHOP_WORDS, "").trim(); break; } } } catch (e) {}
      let nm = o.nm; if (c.process) nm = nm.replace(/\b(?:anaerobic|anaerobico|natural[ei]?|naturale|washed|lavat[oa]|honey|decaf|decaffeinato|pulped|process(?:ed)?)\b/gi, " "); if (c.roast) nm = nm.replace(/\b(?:very |ultra |extra )?(?:light|medium|dark)(?:[- ](?:light|dark))?(?: roast(?:ed)?)?\b|\btostatura (?:molto )?(?:chiara|media|scura)\b/gi, " ");
      nm = nm.replace(/\s+/g, " ").replace(/^[\s,]+|[\s,]+$/g, ""); o.nm = c.origin && norm(nm) === norm(c.origin) ? "" : nm.replace(/^./, (x) => x.toUpperCase());
      o.t = t; return o; };
    /* (22/12/2026) while only today's coffees are in, most roasters aren't known yet: "Kiss the Hippo …" opened with the roaster in the coffee's name. From a search
       the card waits for the whole list, already on its way (3 s at most); on the home page it opens at once and the roaster moves to its line as the list comes in (__typeCard, js/35-feed.js) */
    window.__typeIn = (t) => { const home = document.documentElement.classList.contains("mini-home") && window.__typeCard, go = () => { const o = window.__typeSplit(t); if (home) { window.__typeCard(o); return; }
      try { sessionStorage.setItem("goccio.typein", JSON.stringify(o)); } catch (e) {} location.href = "/"; };
      if (home || !shelfPart || window.__noList || !String(t || "").trim()) go(); else Promise.race([wantList(), new Promise((ok) => setTimeout(ok, 3000))]).then(go); };
    const hbWhat = () => { try { const o = hbBags(); if (o.length === 1) return { k: "bag", b: o[0], name: shownName(o[0]) || o[0].name || o[0].text };
      if (o.length > 1) return { k: "bags" }; const l = mem.last; if (!l || !l.url || !l.name || bagEnded(l)) return null;
      const r = shelf.find((x) => x.url === l.url) || (againGet(l) || {}).r; return r ? { k: "last", r, name: l.name } : shelf.length ? null : { k: "last", r: null, name: l.name }; } catch (e) { return null; } };
    const hbGo = () => { const w = hbWhat();
      if (w && w.k === "bag") { const b = w.b; return window.__brewChat((b.url && shelf.find((x) => x.url === b.url)) || b); }
      if (w && w.k === "last") { const r = w.r || shelf.find((x) => x.url === mem.last.url); if (r) return window.__brewChat(r); }
      return window.__brewChat(); };   // several bags, or nothing to go back to: which coffee, your bags first
    const hbPaint = () => { const box = document.querySelector(".wm-more .wm-ctas"), ask = $("wmFind"); if (!box || !ask) return; const w = null;   /* (05/12/2026) "When the brew pill appears above Ask Goccio and Scan I'd remove that feature": the home page stays Ask Goccio and Scan a bag; /?brew still works */ let b = $("wmBrew");
      if (!w) { if (b) b.remove(); box.classList.remove("has-brew"); ask.classList.add("wm-go"); ask.classList.remove("wm-bag"); return; }
      if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "wmBrew"; b.className = "btn wm-go"; b.onclick = hbGo; box.insertBefore(b, box.firstChild); }
      const tx = w.name ? T(`Brew ${w.name}`, `Prepara ${w.name}`) : T("Brew", "Prepara"); if (b.textContent !== tx) b.textContent = tx;
      if (!box.classList.contains("has-brew")) { box.classList.add("has-brew"); ask.classList.remove("wm-go"); ask.classList.add("wm-bag"); try { window.__pull && window.__pull(); } catch (e) {} } };
    { let q = 0; const soon = () => { if (!q) q = requestAnimationFrame(() => { q = 0; try { hbPaint(); } catch (e) {} }); };
      [0, 400, 1500, 4000].forEach((t) => setTimeout(soon, t));   // now, and again once the list has arrived (a coffee gone from it is not offered)
      new MutationObserver(soon).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "lang"] });   // the chat closed, a brew done, a bag finished
      addEventListener("storage", soon); addEventListener("pageshow", soon);
      const hash = location.hash, run = gbKept(), kept = run && (!/^#brew=/.test(hash) || hash.includes(encodeURIComponent((run.g.r || {}).url || "-"))), brew = /[?&]brew(?:[&=]|$)/.test(location.search) && !hash;   /* a brew still running comes before the last coffee; a link to another coffee comes before it */
      if (kept) try { sessionStorage.removeItem("v60.chatOpen"); if (hash) history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {}   /* the sheet's own marks would set the brew up again, over this one */
      if (kept || brew) { let n = 0; const go = () => { if (!shelf.length && n++ < (kept ? 8 : 60)) return setTimeout(go, 150);   /* a running brew carries its coffee: no waiting for the list */
        if (brew) try { history.replaceState(history.state, "", location.pathname); } catch (e) {} if (kept) gbResume(); else hbGo(); }; setTimeout(go, 300); } }
    /* (16/12/2026) the brew that was running when the page went (gbKeep, in 03-brew-card): its own card again, the clock where it would be.
       Started over half an hour ago: forgotten */
    const gbResume = () => { const s = gbKept(); if (!s) return;
      window.__brewChat(s.g.r, null, null, s.g); const t0 = Date.now();
      const go = () => { if (gbRun && gbRun.waiting) { gbPause(); Object.assign(gbRun, { t0: s.t0, paused: s.paused, si: s.si, shown: null }); gbKeep(); gbTick(); }
        else if (Date.now() - t0 < 15000) setTimeout(go, 100); else tallyOnce(s.g, "lost"); }; go(); };
    addEventListener("error", (e) => { if (gbRun && !gbRun.waiting && String(e.filename || "").startsWith(location.origin)) tallyOnce(gbLast, "lost"); });   // our code broke while a brew was running
    const gbStart = (r, text, line, kept) => { if (line) line = gbNoVerb(line);
      /* (02/12/2026) "I wanted to brew and a brew timer and widget started in the chat up above": a new brew puts the last one's card and clock away first */
      try { if (gbRun) gbStop(); sayEl.querySelectorAll(".gd-brew:not(.gd-bag)").forEach((c) => c.remove()); } catch (e) {}
      if (kept) { gbs = { ...kept, tries: 0, quiet: true }; window.__gbSeen = gbs; ctx = null; return gbGo(gbs, ""); }
      gbs = { at: Date.now(), r: r || null, text: text || null, tries: 0 }; window.__gbSeen = gbs; ctx = null; gbFill(gbs, coExtra, true); gbFill(gbs, line || (coExtra && !gbs.brewer ? coExtra : line));
      { const w = window.__linkWay; window.__linkWay = null; if (w && r) { Object.assign(gbs, w); if (w.method) gbs.picked = Object.assign({}, gbs.picked, { method: true }); } }   /* (17/12/2026) a shared recipe's method, roast and process (js/39-dialled.js) */
      try { window.__gbLine = [gbs.method || null, gbs.brewer || null, gbs.dose || null]; } catch (e) {}
      /* (05/12/2026) a line that names the brewer or the grinder (a coffee page's Brew link) is your pick, as a tap on its pill is */
      if (line) { const L = { method: null, brewer: null, dose: null, mill: null }; try { gbFill(L, line, true); } catch (e) {} gbs.picked = Object.assign({}, gbs.picked, L.brewer ? { brewer: true, dose: true } : {}, L.mill ? { mill: true } : {}, L.dose ? { dose: true } : {}); }   /* (04/12/2026) what the line itself named, before your usual and the brewer's own fill the rest */
      const carded = r && coShown === r; coShown = null;
      /* (04/12/2026) brewed before: straight to the card, as last time (againGet, in 02-brew-setup) */
      { const a = r && !text && !line ? againGet(r) : null;
        if (a) { const { t, r: kept0, ...k } = a; Object.assign(gbs, k, { setupAsked: true, again: true }, a.ground ? { millNote: T("already ground", "già macinato") } : {});
          return gbGo(gbs, ""); } }   /* nothing said before the card: it says the set-up itself */
      /* (04/12/2026) a coffee whose card is just above: nothing said, the brew card joins it */
      if (carded || (r && window.__brewHereEl)) return gbGo(gbs, "");   /* (06/12/2026) in a coffee's card: no "lovely" line typed first, the recipe at once */
      gbGo(gbs, r ? gv("aCoffee", [T(`${shownName(r)} from ${roasteryName(r.roaster)}, lovely.`, `${shownName(r)} di ${roasteryName(r.roaster)}, buonissimo.`), T(`${shownName(r)} from ${roasteryName(r.roaster)}. Good pick.`, `${shownName(r)} di ${roasteryName(r.roaster)}. Bella scelta.`), T(`Ooh, ${shownName(r)} from ${roasteryName(r.roaster)}.`, `Ooh, ${shownName(r)} di ${roasteryName(r.roaster)}.`), T(`${roasteryName(r.roaster)}'s ${shownName(r)}: nice one.`, `${shownName(r)} di ${roasteryName(r.roaster)}: ottimo.`), T(`${shownName(r)}, ${roasteryName(r.roaster)}. I like it.`, `${shownName(r)}, ${roasteryName(r.roaster)}. Mi piace.`)]) + " " + gv("aLets", [T("Let's set it up.", "Prepariamolo."), T("Let's do this.", "Facciamolo."), T("Let's get it right.", "Facciamolo bene."), T("Let's dial it in.", "Mettiamolo a punto.")]) : gv("aOpen", [T("Let's brew together.", "Prepariamolo insieme."), T("Right, let's make a coffee.", "Bene, facciamo un caffè."), T("Kettle on. Let's brew.", "Bollitore acceso. Si parte."), T("Good idea. Let's brew.", "Buona idea. Prepariamo.")]), true); };
    // what a line names (brewer, grinder, grams), and the usual for the rest when Goccio knows it
    /* only: just what the line itself says (an answer part-way through), none of the usual filled in */
    // (01/12/2026) the water: filtered, soft bottled, tap or hard tap. Asked once and remembered; it shapes the advice, not the numbers
    const gbWater = (l) => /\b(hard|calcare|dura)\b/i.test(l) && /\b(tap|rubinetto|water|acqua)\b/i.test(l) ? "hard" : /\b(filter(ed)?|brita|jug|osmosi|reverse osmosis|filtrata)\b/i.test(l) && !/\bpaper\b/i.test(l) ? "filtered"
      : /\b(bottled?|mineral|volvic|waitrose|third wave water|bottiglia|minerale|soft water|acqua leggera)\b/i.test(l) ? "bottled" : /\b(tap|rubinetto|from the tap)\b/i.test(l) ? "tap" : null;
    /* (02/12/2026) iced in the chat. Said in words it's taken in any month ("iced V60", "over ice", "sul ghiaccio"; never from "cold brew", which
       is its own brewer); in summer it's also asked, Hot or Iced, for the brewers that have an iced recipe */
    const GB_ICED = /\b(?:iced|(?:over|on|onto|with) ice|flash[- ]?brew(?:ed)?|con (?:il )?ghiaccio|sul ghiaccio|ghiacciat[oa])\b/i, GB_NOT_ICED = /\b(?:not|no|non|senza)\s+(?:iced|ice|ghiaccio)\b/i;
    /* (03/12/2026) "Expose Rao, Onyx, CAFEC, Winton and Hedrick": a V60 method asked for by name. Hedrick, Rao and Winton are taken bare, and so
       are the recipes' own names (double bloom, bloom and spin, five-pour, Osmotic Flow, 4:6, 10-pour). Onyx is also a roaster, CAFEC a paper,
       and Hoffmann and Kasuya wrote more than one recipe: those need "method", "recipe", "way" or "style" beside them, or the method question
       itself (bare). Returns the method and the words that named it, so "10-pour" is never read as 10 g */
    function gbMethodOf(line, bare) { const l = String(line || "").replace(/[’‘]/g, "'");
      const cue = "(?:method|recipe|way|style|technique|metodo|ricetta|tecnica|stile)";
      const named = (n) => new RegExp(`\\b${n}(?:'s)?[- ]+(?:v60 )?${cue}\\b|\\b${cue} (?:(?:of|by|di|del|della|alla) )?${n}\\b|\\b(?:the|alla) ${n}(?:'s)? way\\b|\\b${n}[- ]style\\b`, "i");
      const L = [["ten", /\b(?:kasuya(?:'s)? )?(?:10|ten)[- ]?pours?(?: method| recipe)?\b|\bdieci versate\b/i], ["fourSix", /\b(?:kasuya(?:'s)? )?(?:4 ?[:.\/-] ?6|four[- ](?:to[- ])?six|46 method)(?: method| recipe)?(?![\d:])/i],
        ["hedrick", /\b(?:lance )?hedrick(?:'s)?(?: (?:double[- ]bloom|method|recipe|way|style))?\b|\bdouble[- ]bloom\b|\bdoppio bloom\b/i],
        ["rao", /\b(?:scott )?rao(?:'s)?(?: (?:bloom (?:and|&) spin|method|recipe|way|style))?\b|\bbloom (?:and|&|e) spin\b/i],
        ["peng", /\b(?:george (?:jinyang )?)?peng(?:'s)?(?: (?:method|recipe|way|style))?\b|\btwo temperatures\b|\bdue temperature\b/i],
        ["winton", /\b(?:matt )?winton(?:'s)?(?: (?:five[- ]pour|method|recipe|way|style))?\b|\b(?:five|5)[- ]pours?(?: method| recipe)?\b|\bcinque versate\b/i],
        ["cafec", /\b(?:cafec(?:'s)? )?osmotic(?:[- ]flow)?(?: method| recipe)?\b|\bflusso osmotico\b/i], ["cafec", named("cafec")],
        ["onyx", named("onyx(?: coffee lab)?")], ["fourSix", named("(?:tetsu )?kasuya")], ["hoffmann", named("(?:james )?hoffmann?")], ["hoffmann", /\b(?:hoffmann?(?:'s)? )?(?:better 1[- ]cup|ultimate v60)\b/i],
        ...(bare ? [["best", /\b(?:best|auto|automatic|usual|default|you (?:choose|pick|decide)|your (?:pick|choice)|migliore|pi[uù] adatt[ao]|scegli tu|decidi tu|solit[ao])\b/i], ["onyx", /\bonyx\b/i], ["cafec", /\bcafec\b/i], ["fourSix", /\bkasuya\b/i], ["hoffmann", /\bhoffmann?\b/i]] : [])];
      for (const [k, re] of L) { const m = re.exec(l); if (m) return { k, s: m[0] }; } return null; }
    const gbMethodName = (k, dose) => METHOD[k === "hoffmann" && Number(dose) >= 18 ? "hoffmannU" : k] || "";
    /* each line says what the engine really does (pours, heat, time); the audit holds the recipes themselves to their sources */
    const gbMWhat = (k) => ({
      hoffmann: T("Hoffmann: five even pulses and very hot water (from 18 g, a bloom and two big pours).", "Hoffmann: cinque versate uguali e acqua molto calda (da 18 g, un bloom e due versate grandi)."),
      fourSix: T("Kasuya 4:6: coarse, four or five big pours, nothing stirred. The first two set sweetness against acidity, the rest set strength.", "Kasuya 4:6: macinatura grossa, quattro o cinque versate grandi, niente mescolate. Le prime due regolano dolcezza e acidità, le altre la forza."),
      ten: T("Kasuya 10-Pour: coarse, a 30 s bloom, then a small pour every 15 s. Heavy and syrupy. For less than 25 g of coffee.", "Kasuya 10-Pour: macinatura grossa, un bloom di 30 s, poi una piccola versata ogni 15 s. Corposo e sciropposo. Per meno di 25 g di caffè."),
      rao: T("Rao: a bloom of 3× the coffee, spun firmly, then two pours, each followed by a very gentle spin.", "Rao: un bloom di 3× il caffè, fatto girare con decisione, poi due versate, ognuna seguita da una rotazione leggerissima."),
      onyx: T("Onyx: finer and hot. A 2× bloom, a heavy centre pour at 0:30, then three spirals 20 s apart. Done by 2:30.", "Onyx: più fine e caldo. Un bloom di 2×, una versata decisa al centro a 0:30, poi tre a spirale ogni 20 s. Finito entro 2:30."),
      cafec: T("CAFEC Osmotic Flow: a thin, low stream into the middle only, nothing stirred, cooler water (92 °C for a light roast) and a stronger cup.", "CAFEC Osmotic Flow: un filo d'acqua basso solo al centro, niente mescolate, acqua meno calda (92 °C per una tostatura chiara) e una tazza più forte."),
      winton: T("Winton: five equal pours, each when the last has nearly drained, from a little height. About 93 °C for a light roast, no stirring.", "Winton: cinque versate uguali, ognuna quando la precedente è quasi scesa, da un po' più in alto. Circa 93 °C per una tostatura chiara, niente mescolate."),
      peng: T("Peng: George Peng's 2025 World Brewers Cup recipe. A small bloom and a pour at 96 °C, then the last third at about 80 °C, poured low. 1:14, done in 1:45.", "Peng: la ricetta di George Peng alla World Brewers Cup 2025. Un piccolo bloom e una versata a 96 °C, poi l'ultimo terzo a circa 80 °C, versato basso. 1:14, finito in 1:45."),
      hedrick: T("Hedrick: two blooms of 3× the coffee, 30 s apart, then one fast pour at 1:00. About 93 °C for a light roast, done in 2:00 to 2:30.", "Hedrick: due bloom di 3× il caffè, a 30 s l'uno dall'altro, poi una versata veloce a 1:00. Circa 93 °C per una tostatura chiara, finito in 2:00–2:30.") })[k] || "";
    function gbFill(g, line, only) {
      const had = !!g.brewer || !!g.dose;
      /* the method's own words leave the line (so its numbers aren't grams); named with no brewer, it's a V60 recipe: the NEO if that's your usual, else the V60 */
      if (line && !g.method) { const mm = gbMethodOf(line); if (mm) { g.method = mm.k; line = String(line).replace(/[’‘]/g, "'").replace(mm.s, " ");
        if (!g.brewer && mm.k !== "hoffmann" && !GB_BREW.some(([re, k]) => re.test(line) && RECIPE_BREWERS[k])) { let mb = null; try { mb = gbMemBrewer(); } catch (e) {} g.brewer = mb === "neo" && RECIPE_BREWERS.neo ? "neo" : "v60"; } } }
      if (line && g.serve === undefined && GB_ICED.test(String(line)) && !GB_NOT_ICED.test(String(line))) g.serve = "iced";
      if (line) { const l0 = String(line).replace(/[’‘]/g, "'"); if (!g.brewer) for (const [re, k] of GB_BREW) if (re.test(l0) && RECIPE_BREWERS[k]) { g.brewer = k; break; }
        try { const mk = !g.mill && gbMill(l0); if (mk) { g.mill = mk; mem.millOk = mk; } } catch (e) {}
        if (!only && !g.brewer) { const mb = gbMemBrewer(); if (mb && RECIPE_BREWERS[mb]) g.brewer = mb; else if (state && state.brewer && RECIPE_BREWERS[brewerOf(state)] && localStorage.getItem("v60.state")) g.brewer = brewerOf(state); }
        if (!only && !g.mill && prefs.mill && prefs.mill !== "words" && GRINDERS[prefs.mill] && mem.millOk === prefs.mill) g.mill = prefs.mill;
        { const w = gbWater(l0); if (w && !g.water) { g.water = w; mem.water = w; saveMem(); } }
        /* (01/12/2026) "V60 C40 15 filtered", "Kalita wave 15", "V60 30": a number on its own is the grams (the 60 in V60 or the 40 in C40 is part
           of a name, never a dose); with "g" after it too. The nearest amount the brewer has, if it's within 3 g */
        if (g.brewer && !g.dose) { const B = RECIPE_BREWERS[g.brewer], toks = l0.split(/[\s,;/+]+/), dm = toks.map((t) => /^(\d{1,2}(?:[.,]\d)?)(?:g|gr|grams?|grammi)?$/i.exec(t)).find(Boolean)
            || /\b(\d{1,2}(?:[.,]\d)?) ?(g|gr|grams?|grammi)\b/i.exec(l0);
          const mc = g.brewer === "moka" && /(?:^|[\s,])(1|3|6) ?(?:cups?|-cup|tazz[ae])?(?=[\s,]|$)/i.exec(l0); if (mc) { const dd = B.doses.find(([, lb]) => String(lb).startsWith(mc[1] + "-")); if (dd) g.dose = dd[0]; }   /* "Moka 3": three cups */
          if (!g.dose && dm && B && !B.cup && B.doses.length) { const x = parseFloat(dm[1].replace(",", ".")), near = B.doses.map(([d]) => d).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0]; if (window.doseFits(B, x)) g.dose = x; else if (x >= 5) g.doseSaid = x; void near; } }   /* an amount the recipe isn't written for is never changed quietly: the question says which amounts there are */
        /* (01/12/2026) one line gave the brewer and the grams: that's someone who wants the recipe now. Nothing more is asked: the grinder is
           the one Goccio knows, or the grind comes in words (the recipe's Grinder row is there to change it), and the page asks for anything else */
        if (!had && g.brewer && g.dose) { g.straight = true; if (!g.mill && prefs.mill && prefs.mill !== "words" && GRINDERS[prefs.mill] && mem.millOk === prefs.mill) g.mill = prefs.mill; }   /* (01/12/2026) "just ask the missing questions": a grinder not named and not known is asked, not guessed */
        /* the amount is always asked unless the line says it: the page's own dose is a default, not yours (29/11/2026: "didn't ask me how much coffee I wanted to brew and assumes 30g") */ }
    }
    // an answer to the question asked; false hands the message back to the rest of the chat
    // a camera opened from the chat and closed without a reading: back to the chat, same question
    { const cc = document.getElementById("camClose"); if (cc) cc.addEventListener("click", () => { if (!window.__beanHook && !window.__bagHook) return; window.__beanHook = window.__bagHook = null;
        setTimeout(() => { openTalk(true); if (gbs) gbGo(gbs, T("No problem.", "Nessun problema.")); }, 350); }); }
    /* a saved bag's roast from a photo of its beans (02/12/2026: "Also give me option to scan the beans!") */
    window.__bagPhotoBeans = (id) => { const b = bags.find((x) => x.id === id); if (!b) return; bagRWait = null;
      window.__beanHook = Object.assign((got) => { setTimeout(() => { openTalk(true); const k = got && got.roast && got.roast.key;
        if (k && k !== "unsure" && ROAST[k]) { b.roast = k; b.roastNear = got.roast.near ? { of: k, to: got.roast.near } : null; b.roastAsked = true; saveBags(); renderBags(); say(window.__beansRead(k, got.roast.near), null, happy); setTimeout(() => { bagCard(b); setTimeout(() => bagTell(b), 2200); }, 2800)   /* (02/12/2026) "they all came out too quick": a reader's pause before the card and after it */; }
        else { say(got && got.roast && got.roast.why ? got.roast.why : T("I couldn't read them. Pick the closest:", "Non riesco a leggerli. Scegli il più vicino:"), null, hmm); setTimeout(() => bagRoastAsk(b), 700); } }, 350); }, { until: Date.now() + 5 * 60000 });
      const fi = $("roastPhotoIn"); if (!fi) return; const cap = fi.getAttribute("capture"); fi.removeAttribute("capture"); fi.value = "";
      let over = false; fi.addEventListener("cancel", () => { if (over) return; over = true; setTimeout(() => { openTalk(true); bagRoastAsk(b); }, 200); }, { once: true });
      fi.addEventListener("change", () => { over = true; if (fi.files && fi.files.length) { openTalk(true); sayNow(T("Reading the beans…", "Leggo i chicchi…"), null, null); } }, { once: true });
      fi.click(); setTimeout(() => { if (cap) fi.setAttribute("capture", cap); }, 1500); };
    window.__gbPhotoBeans = () => { const g = gbs; if (!g) return; g.tries = 0; g.at = Date.now();
      window.__beanHook = Object.assign((got) => { setTimeout(() => { gbs = g; gbLast = null; openTalk(true);   /* (05/12/2026) "stuck at reading the beans": from the Roast pill the brew isn't at a roast question, so this waited for one forever */ g.at = Date.now(); const k = got && got.roast && got.roast.key;
        /* the answer takes the place of "Reading the beans…" */
        { const rd = [...sayEl.querySelectorAll(":scope > .gd-m")].reverse().find((e) => /^(Reading the beans|Leggo i chicchi)/.test(e.textContent.trim())); if (rd) rd.remove(); }
        if (k && k !== "unsure" && ROAST[k]) { g.roast = k; g.roastNear = got.roast.near ? { of: k, to: got.roast.near } : null; g.picked = Object.assign({}, g.picked, { roast: true }); g.roastGuess = false; say(window.__beansRead(k, got.roast.near), null, happy); gbGo(g, ""); }
        else { /* not read: the reason, then the roast to pick by hand (the card's own question returns quietly) */
          say((got && got.roast && got.roast.why ? got.roast.why + " " : T("I couldn't read them. ", "Non riesco a leggerli. ")) + T("Try again, or pick the closest from Roast.", "Riprova, o scegli il più vicino da Tostatura."), null, hmm); gbGo(g, ""); } }, 350); }, { until: Date.now() + 5 * 60000 });
      const fi = $("roastPhotoIn"); if (!fi) return; const cap = fi.getAttribute("capture"); fi.removeAttribute("capture"); fi.value = "";
      // closed with no photo: the question comes back, nothing hangs (01/12/2026)
      // closed with no photo ("cancel"): the question again. The photo hook stays a few minutes, so a photo that arrives late (a phone turning a
      // library photo into a JPEG takes a while) is still read (01/12/2026: "if I pick a photo from my phone it doesn't load")
      let over = false; const back = () => { if (over) return; over = true; setTimeout(() => { openTalk(true); if (gbs && gbs.step === "roast") gbGo(gbs, T("No photo, no problem.", "Niente foto, nessun problema.")); }, 200); };
      fi.addEventListener("cancel", back, { once: true }); fi.addEventListener("change", () => { over = true; if (fi.files && fi.files.length) { openTalk(true); sayNow(T("Reading the beans…", "Leggo i chicchi…"), null, null); } }, { once: true });
      fi.click(); setTimeout(() => { if (cap) fi.setAttribute("capture", cap); }, 1500); };
    const gbAnswer = (q) => { const g = gbs; let ql = q.toLowerCase().trim();
      /* (05/12/2026) an answer in words to "which brewer / grinder?" is your pick, as a tap on its pill is (Start waits for those two) */
      if (g && ["brewer", "mill", "dose"].includes(g.step) && !/^__/.test(q) && !/\?\s*$/.test(ql)) g.picked = Object.assign({}, g.picked, { [g.step]: true, ...(g.step === "brewer" ? { dose: true } : {}) });
      { const n = ql.match(/^(?:number |n\.? ?|#|option )?(\d{1,2})[.)]?$/); if (n && g.opts && g.opts[+n[1] - 1]) { q = g.opts[+n[1] - 1][1]; ql = q; } }
      if (/^(stop|cancel|never ?mind|forget it|no thanks|not now|later|basta|lascia stare|annulla|niente)\b/i.test(ql)) { gbs = null; say(T("No problem. Say 'let's brew' when you're ready.", "Nessun problema. Di' 'prepariamo' quando sei pronto."), null, smile); return true; }
      const yes = /^(yes|yeah|yep|yup|sure|ok|okay|same|usual|the usual|still|correct|right|s[iì]|certo|esatto|sempre|il solito)(?![\wà-ÿ])/i.test(ql);
      const unsure = /\b(not sure|no idea|don'?t know|dunno|unsure|no clue|non (lo )?so|boh)\b/i.test(ql);
      const isQ = /\?\s*$/.test(ql) || /^(what|why|how|who|when|where|which|is|are|does|do|can|should|cosa|perch|come|chi|quando|dove|quale)\b/i.test(ql) || /\b(ratios?|temperature|bloom|caffeine|difference|meaning)\b/i.test(ql);   // "coffee to water ratio" is a question, not a brewer (28/11/2026)
      const miss = () => { /* (02/12/2026) a moka's make or model given where its size was asked ("alessi 9090"): it brews like a Bialetti, and only the cups are still needed */
        if (g.brewer === "moka" && /alessi|9090|pulcina|ossidiana|la conica|la cupola|moka alessi|brikka|venus|musa|kitty|rainbow|fiammetta|dama|giannina|giannini|pezzetti|ilsa|cilio|stella|bialetti|moka|stovetop|caffettiera/i.test(q)) { const al = /alessi|9090|pulcina|ossidiana|conica|cupola/i.test(q);
          say((al ? T("An Alessi brews just like a Bialetti, so the same recipe works. ", "Un'Alessi funziona come una Bialetti, quindi vale la stessa ricetta. ") : T("That brews like any moka, same recipe. ", "Funziona come ogni moka, stessa ricetta. ")) + T("I only need its size. ", "Mi serve solo la misura. ") + gbAsk(g), null, smile); return true; }
        g.tries++; if (isQ || g.tries > 2) { gbs = null; return false; } say(pick([T("Sorry, I didn't catch that. ", "Scusa, non ho capito. "), T("Hmm, not sure I follow. ", "Mmm, non ti seguo. ")]) + gbAsk(g), null, hmm); return true; };
      g.at = Date.now();
      /* (03/12/2026) a method named on its own part-way through ("oh, use Rao's method"): taken, and the same question asked again */
      if (g.step && !["method", "coffee", "brewer"].includes(g.step) && !/^__/.test(q)) { const mm = gbMethodOf(q);
        if (mm && !/\?\s*$/.test(ql) && !q.replace(/[’‘]/g, "'").replace(mm.s, " ").replace(/\b(?:oh|and|also|actually|please|can|could|you|we|i|i'd|want|like|to|let'?s|use|using|do|try|make|brew|it|with|the|a|by|in|following|e|anche|usa|usiamo|fai|facciamo|voglio|vorrei|con|il|la|secondo|per favore)\b/gi, " ").replace(/[^a-zà-ÿ0-9]+/gi, "")) {
          g.method = mm.k; g.methodAsk = false; g.tries = 0; gbGo(g, V60ISH(g.brewer) && !(mm.k === "ten" && Number(g.dose) >= 25) ? T(`${gbMethodName(mm.k, g.dose)}, noted.`, `${gbMethodName(mm.k, g.dose)}, segnato.`) : ""); return true; } }
      if (q === "__scanbag" && g.step === "coffee") { g.tries = 0;   /* the camera opens over the chat: the page never shows */
        window.__bagHook = Object.assign((line, mt) => { setTimeout(() => { openTalk(true); g.at = Date.now();
          if (!line && !mt) { gbGo(g, T("I couldn't read that bag. Try again in better light, or type its name.", "Non riesco a leggere il sacchetto. Riprova con più luce, o scrivi il nome.")); return; }
          if (mt) { g.r = mt; gbGo(g, T(`Got it: ${shownName(mt)} from ${roasteryName(mt.roaster)}.`, `Trovato: ${shownName(mt)} di ${roasteryName(mt.roaster)}.`)); }
          else { g.text = line; gbGo(g, T(`Got it: ${line}.`, `Letto: ${line}.`)); } }, 350); }, { until: Date.now() + 5 * 60000 });
        setTimeout(() => window.__scanBag(), 300); return true; }
      if ((q === "__scanbeans" || q === "__photobeans") && g.step === "roast") { g.tries = 0;   /* (30/11/2026) or a photo taken or picked from the library */
        window.__beanHook = Object.assign((got) => { setTimeout(() => { openTalk(true); g.at = Date.now(); const k = got && got.roast && got.roast.key;
          if (k && k !== "unsure" && ROAST[k]) { g.roast = k; g.roastNear = got.roast.near ? { of: k, to: got.roast.near } : null; gbGo(g, window.__beansRead(k, got.roast.near)); }
          else gbGo(g, (got && got.roast && got.roast.why ? got.roast.why : T("I couldn't read them.", "Non riesco a leggerli."))); }, 350); }, { until: Date.now() + 5 * 60000 });
        if (q === "__photobeans") { const fi = $("roastPhotoIn"); if (fi) { const cap = fi.getAttribute("capture"); fi.removeAttribute("capture"); fi.value = ""; fi.click(); setTimeout(() => { if (cap) fi.setAttribute("capture", cap); }, 1500); } return true; }   /* no capture: the phone offers camera or library */
        setTimeout(() => window.__scanBeans(), 300); return true; }
      if (g.step === "coffee") {
        if (/^(pick( one)?|you (pick|choose)|surprise me|any|anything|whatever|scegli(ne uno)?|sorprendimi|fai tu)\b/i.test(ql)) { g.tries = 0; pickNew(false, mem.brewer, (r) => { g.r = r; try { coAbove(r); } catch (e) {} return gbAsk(g) || ""; }); if (!gbAsk(g)) gbFinish(g); return true; }
        const qn = norm(q), ro = findRoaster(qn), cs = findCoffees(qn, ro), mine = ro ? cs.filter((r) => r.roaster === ro.name) : cs;
        if (mine.length) { g.tries = 0; const go = (r) => { g.r = r; g.at = Date.now(); gbFill(g, coExtra, true); if (!g.brewer && !g.mill) gbFill(g, q); gbGo(g, gv("aCoffee", [T(`${shownName(r)} from ${roasteryName(r.roaster)}, lovely.`, `${shownName(r)} di ${roasteryName(r.roaster)}, buonissimo.`), T(`${shownName(r)} from ${roasteryName(r.roaster)}. Good pick.`, `${shownName(r)} di ${roasteryName(r.roaster)}. Bella scelta.`), T(`Ooh, ${shownName(r)} from ${roasteryName(r.roaster)}.`, `Ooh, ${shownName(r)} di ${roasteryName(r.roaster)}.`), T(`${roasteryName(r.roaster)}'s ${shownName(r)}: nice one.`, `${shownName(r)} di ${roasteryName(r.roaster)}: ottimo.`), T(`${shownName(r)}, ${roasteryName(r.roaster)}. I like it.`, `${shownName(r)}, ${roasteryName(r.roaster)}. Mi piace.`)])); };
          if (!ro && coByRoaster(mine).length > 1) askWhichCo(mine, go, (ans, named) => { g.r = null; g.text = gbBagText(q, named ? ans : ""); g.at = Date.now(); g.tries = 0; gbGo(g, gbBagSay(g.text)); }); else go(mine[0]); return true; }
        /* (07/12/2026) a coffee no longer sold, typed by name: the archive keeps its lot, so it brews as it was (warmed while typing) */
        { const old = !mine.length && window.__archiveCached ? window.__archiveCached(q).filter((x) => !ro || x.roaster === ro.name) : [];
          if (old.length) { const r = old[0], d = window.__archiveUntil ? window.__archiveUntil(r) : ""; g.tries = 0; g.r = r; g.at = Date.now(); gbFill(g, coExtra, true); if (!g.brewer && !g.mill) gbFill(g, q);
            gbGo(g, T(`${shownName(r)} from ${roasteryName(r.roaster)}. It isn't sold any more${d ? " (last on their shop " + d + ")" : ""}, but I kept its details, so it brews as it was.`,
              `${shownName(r)} di ${roasteryName(r.roaster)}. Non è più in vendita${d ? " (l'ultima volta sul loro sito il " + d + ")" : ""}, ma ho tenuto i suoi dati, quindi si prepara come allora.`)); return true; } }
        if (ro) { const rest = qn.split(" ").filter((x) => x && !ro.keys.includes(x) && !/^(from|by|the|a|an|some|one|coffee|coffees|beans|bag|roastery|roasters?|roasting|and|sons|co|di|della|il|un|caff[eè])$/.test(x));
          if (!rest.length && ro.list && ro.list.length) { askRoasterCo(ro, (r) => { g.r = r; g.at = Date.now(); gbGo(g, gv("aCoffee", [T(`${shownName(r)} from ${roasteryName(r.roaster)}, lovely.`, `${shownName(r)} di ${roasteryName(r.roaster)}, buonissimo.`), T(`${shownName(r)} from ${roasteryName(r.roaster)}. Good pick.`, `${shownName(r)} di ${roasteryName(r.roaster)}. Bella scelta.`), T(`Ooh, ${shownName(r)} from ${roasteryName(r.roaster)}.`, `Ooh, ${shownName(r)} di ${roasteryName(r.roaster)}.`), T(`${roasteryName(r.roaster)}'s ${shownName(r)}: nice one.`, `${shownName(r)} di ${roasteryName(r.roaster)}: ottimo.`), T(`${shownName(r)}, ${roasteryName(r.roaster)}. I like it.`, `${shownName(r)}, ${roasteryName(r.roaster)}. Mi piace.`)])); },
            (bag) => { g.text = `${ro.name}, ${bag}`; g.at = Date.now(); gbGo(g, gv("aGot", [T("Got it.", "Capito."), T("Okay, got that.", "Ok, segnato."), T("Right.", "Bene."), T("Noted.", "Segnato.")])); }); return true; } }
        /* a brewer said where the coffee was asked ("alessi 9090"): kept as the brewer, and the coffee asked again */
        if (q.trim().split(/\s+/).length <= 3 && !ro && (GB_BREW.some(([re]) => re.test(q)) || /alessi|9090|pulcina|brikka|bialetti/i.test(q))) { gbFill(g, q); if (g.brewer) { const al = /alessi|9090|pulcina/i.test(q);
          say((al ? T("An Alessi brews just like a Bialetti, so the same recipe works. ", "Un'Alessi funziona come una Bialetti, quindi vale la stessa ricetta. ") : T(`${RECIPE_BREWERS[g.brewer].name}, noted. `, `${RECIPE_BREWERS[g.brewer].name}, segnato. `)) + T("And which coffee is going in? Its name, what the bag says, or say 'pick one'.", "E che caffè ci metti? Il nome, cosa dice il sacchetto, o di' 'scegli tu'."), null, smile); return true; } }
        const p = parseCoffee(q);
        if (p.origin || p.process || p.roast || p.roaster || ro || (g.tries >= 1 && !isQ && q.split(/\s+/).length >= 2)) { g.text = q; g.tries = 0; gbGo(g, gv("aGot", [T("Got it.", "Capito."), T("Okay, got that.", "Ok, segnato."), T("Right.", "Bene."), T("Noted.", "Segnato.")])); return true; }
        if (isQ) { gbs = null; return false; } g.tries++;
        /* (11/12/2026) random walks: a second thing he can't find ("42", then "日本語のコーヒー") got the same line again, word for word. The second
           time he says so another way and gives the way out */
        say(g.tries % 2 === 0 ? T("Still not one I know. The country is enough to start (\"Kenya\"), or say 'pick one' and I'll choose.", "Neanche questo lo conosco. Mi basta il paese per partire (\"Kenya\"), oppure di' 'scegli tu' e ci penso io.")
          : T("I can't find that one on Goccio. Tell me what the bag says, like 'XYZ Roastery, Ethiopia, washed, light roast'.", "Non lo trovo su Goccio. Dimmi cosa dice il sacchetto, tipo 'XYZ Roastery, Etiopia, lavato, tostatura chiara'."), null, hmm); return true; }
      if ((g.step === "brewer" || g.step === "mill") && g.opts && !g.yn && /^(no|nope|nah|none of (these|them))[ .!]*$/i.test(ql)) return miss();
      if ((g.step === "brewer" || g.step === "mill") && (!g.opts || g.yn) && /^(no|nope|nah|not this time|different|another|other|something else|a different one|altro|un altro)\b/i.test(ql)) { if (g.step === "brewer") g.noMem = true; else g.noMill = true; g.tries = 0; gbGo(g, T("Okay.", "Ok.")); return true; }
      if (g.step === "brewer") { const k = gbBrewer(q) || (yes && gbMemBrewer());
        if (!k) { g.tries++; if (isQ || g.tries > 2) { gbs = null; return false; } { const own = ownBrewers().filter((b) => RECIPE_BREWERS[b] && b !== "cupping").slice(0, 5), common = ["v60", "aero", "press", "espresso", "moka", "chemex"].filter((b) => RECIPE_BREWERS[b]); gbList(g, [...(own.length ? own : common).map((b) => [RECIPE_BREWERS[b].name, RECIPE_BREWERS[b].name]), TYPE_IT()]); } say(gbNoBrewer(), null, hmm); return true; }   /* (04/12/2026) bug hunt: "none of those" got the list of brewers in words and no pills: a dead end */ g.brewer = k; g.tries = 0; gbFill(g, q, true);   /* "V60, 15 grams, Comandante": the rest of the answer is taken too */
          /* (02/12/2026) "If I input any Alessi mokapot model detect and give me Bialetti recipe. Like Alessi 9090" */
          if (k === "moka" && /alessi|\b9090\b|pulcina|la conica|la cupola|ossidiana|\b9095\b|\bmdl ?0?2\b|brikka|\bmukka\b|\bvenus\b|fiammetta|\bkitty\b|\bmusa\b|break moka|grancaff[eè]/i.test(q) && !/bialetti/i.test(q)) { gbGo(g, gv("aAlessi", [T("That's a moka pot, so it gets the Bialetti recipe: same steam, same rules.", "È una moka, quindi vale la ricetta della Bialetti: stesso vapore, stesse regole."), T("A moka by another name: I'll use the Bialetti recipe.", "Una moka con un altro nome: uso la ricetta della Bialetti."), T("Lovely pot. It brews like a Bialetti, so that's the recipe.", "Bella caffettiera. Funziona come una Bialetti, quindi quella è la ricetta.")])); return true; }
          gbGo(g, gv("aBrew", [T("Nice.", "Bello."), T("Good one.", "Ottimo."), T("Lovely.", "Perfetto."), T("Good choice.", "Bella scelta."), T("On it.", "Ci sono."), "", ({ v60: T("The V60: clean and bright.", "Il V60: pulito e brillante."), neo: T("The NEO, nice and forgiving.", "Il NEO, bello tollerante."), aero: T("AeroPress: quick and forgiving.", "AeroPress: veloce e tollerante."), press: T("French press: big and round.", "French press: piena e rotonda."), moka: T("Moka. A proper Italian morning.", "Moka. Una vera mattina italiana."), chemex: T("Chemex: as clean as it gets.", "Chemex: più pulito di così non si può."), espresso: T("Espresso, the tricky one. I like it.", "Espresso, quello difficile. Mi piace."), kalita: T("The Wave: steady and sweet.", "La Wave: regolare e dolce."), switch: T("The Switch: best of both.", "Lo Switch: il meglio dei due."), clever: T("The Clever: easy and full.", "Il Clever: facile e pieno."), origami: T("The Origami, pretty and fast.", "L'Origami, bello e veloce.") })[k] || null])); return true; }
      /* a moka's size said where the grinder was asked ("6 cups"): kept, and the grinder asked again */
      if (g.step === "mill" && g.brewer === "moka" && !g.dose) { const cm = /^(\d+)\s*(?:cups?|tazz[ae])?$/i.exec(ql), hit = cm && RECIPE_BREWERS.moka.doses.find(([d, lb]) => (+String(lb).replace(/\D.*/, "") || 1) === +cm[1]);
        if (hit) { g.dose = hit[0]; gbGo(g, T(`A ${cm[1]}-cup moka, noted.`, `Una moka da ${cm[1]}, segnato.`)); return true; } }
      if (g.step === "mill") { let k = gbMill(q);
        if (!k && yes && prefs.mill && GRINDERS[prefs.mill]) k = prefs.mill;
        if (!k && unsure && !/\b(have|own)\b/i.test(ql)) { g.mill = "words"; g.millNote = T("grind in words", "macinatura a parole"); g.tries = 0; gbGo(g, T("No problem: I'll give the grind in words, from fine to coarse.", "Nessun problema: ti do la macinatura a parole, da fine a grossa.")); return true; }
        if (!k && /\b(none|no grinder|don'?t have|pre.?ground|ground|nessuno|non ce l'?ho|gi[aà] macinato|macinato)\b/i.test(ql)) { g.mill = "words"; g.millNote = T("pre-ground", "già macinato"); g.tries = 0; gbGo(g, T(`No grinder, no problem: ask the roaster to grind it for ${RECIPE_BREWERS[g.brewer].name}.`, `Senza macinino va bene: chiedi alla torrefazione di macinarlo per ${RECIPE_BREWERS[g.brewer].name}.`)); return true; }
        if (!k) { if (isQ) return miss(); g.mill = "words"; g.millNote = T("grind in words", "macinatura a parole"); g.tries = 0; gbGo(g, T("I don't have a chart for that one, so I'll give the grind in Comandante clicks and in words.", "Non ho la tabella per quello, quindi ti do la macinatura in scatti Comandante e a parole.")); return true; }
        g.mill = k; g.tries = 0; mem.millOk = k; saveMem(); gbFill(g, q, true); gbGo(g, gv("aMill", [T(`The ${gbMillName(k)}, great.`, `Il ${gbMillName(k)}, ottimo.`), T("Good grinder.", "Bel macinino."), T(`Got it, the ${gbMillName(k)}.`, `Capito, il ${gbMillName(k)}.`), T("Nice, I know its settings.", "Bene, conosco le sue regolazioni."), T("That'll do nicely.", "Andrà benissimo."), ""])); return true; }
      if (g.step === "dose") { const B = RECIPE_BREWERS[g.brewer], gm = ql.match(/(\d+(?:[.,]\d+)?)\s*(g|gr|grams?|grammi)\b/) || ql.match(/^\s*(\d{2,3}(?:[.,]\d+)?)\s*$/), cm = ql.match(/\b(\d|one|a|single|two|double|three|four|six|una|un|due|tre|quattro|sei|singolo|doppio)\b/);
        const near = (x) => B.doses.map(([d]) => d).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
        let d = null;
        if (gm) { const x = parseFloat(gm[1].replace(",", ".")), ds = B.doses.map(([v]) => v);
          if (!ds.includes(x) && window.doseFits(B, Math.round(x * 2) / 2)) { d = Math.round(x * 2) / 2; g.dose = d; g.tries = 0; mem.doses = Object.assign({}, mem.doses, { [g.brewer]: d }); saveMem(); gbGo(g, ""); return true; }
          if (!ds.includes(x)) { const lo = Math.min(...ds), hi = Math.max(...ds), nr = near(x); g.tries = 0;
            say(T(`The ${B.name} takes ${lo} to ${hi} g here, so ${x} g ${x > hi ? "would overflow it" : x < lo ? "is too little for it" : "isn't one of its doses"}. The closest is ${nr} g. Which one?`, `Il ${B.name} qui prende da ${lo} a ${hi} g, quindi ${x} g ${x > hi ? "lo farebbe traboccare" : x < lo ? "sono troppo pochi" : "non è una delle sue dosi"}. Il più vicino è ${nr} g. Quale?`) + gbList(g, gbDoses(B)), null, hmm); return true; }
          d = x; }
        else if (g.brewer === "moka" && /\b(1|one|una?)\b/.test(ql)) d = 7; else if (g.brewer === "moka" && /\b(6|six|sei)\b/.test(ql)) d = 30; else if (g.brewer === "moka" && /\b(3|three|tre)\b/.test(ql)) d = 16;
        else if (cm) { const n = { one: 1, a: 1, single: 1, una: 1, un: 1, singolo: 1, two: 2, double: 2, due: 2, doppio: 2, three: 3, tre: 3, four: 4, quattro: 4, six: 6, sei: 6 }[cm[1]] || +cm[1] || 1;
          d = B.shot ? (n >= 2 ? 18 : 14) : near(B.dose * n); }
        else if (yes && mem.doses && window.doseFits(B, mem.doses[g.brewer])) d = mem.doses[g.brewer]; else if (yes || unsure) d = B.dose;
        if (!d) return miss(); g.dose = d; g.tries = 0; mem.doses = Object.assign({}, mem.doses, { [g.brewer]: d }); saveMem(); gbGo(g, ""); return true; }
      if (g.step === "switchway") { const emi = /fukahori|\bemi\b|\bmame\b/i.test(ql), nas = !emi && /jaafar|\bnas\b|champion|campion|world|wbrc|2026/i.test(ql), kas = /kasuya|hybrid|ibrido|usual|standard|normal|classic|classico|solito/i.test(ql) || unsure || /^no\b/i.test(ql);
        if (!emi && !nas && !kas) return miss(); g.switchWay = emi ? "fukahori" : nas ? "jaafar" : "kasuya"; g.tries = 0; gbGo(g, ""); return true; }
      if (g.step === "aeroway") { const pop = /n[ée]mo|\bpop\b|world aeropress|champion|campion/i.test(ql), wen = !pop && /wendelboe|\btim\b|oslo/i.test(ql), inv = !pop && !wen && /invert|upside|capovolt|testa in gi/i.test(ql), std = /standard|normal|regular|classic|right way|usual|way up|classico|normale/i.test(ql) || unsure || /^no\b/i.test(ql);
        if (!pop && !wen && !inv && !std) return miss(); g.aeroWay = pop ? "pop" : wen ? "wendelboe" : inv ? "inverted" : "standard"; g.tries = 0;
        gbGo(g, inv ? T("Inverted it is: nothing drips before you flip.", "Capovolto: non gocciola niente finché non giri.") : ""); return true; }
      if (g.step === "method") { const mm = gbMethodOf(ql, true);
        if (!mm && (/\?\s*$/.test(ql) || /differen|which|what|explain|mean|recommend|suggest|should|quale|cosa|spiega|consigli|meglio/i.test(ql))) { g.tries = 0;
          say(T("Best for this coffee is my pick from its roast, process, cup and amount: usually Hoffmann's, Kasuya's 4:6 for darker roasts, his 10-Pour for a syrupy cup, Rao's for delicate varieties.", "La più adatta a questo caffè la scelgo io da tostatura, processo, tazza e dose: di solito Hoffmann, il 4:6 di Kasuya per le tostature scure, il suo 10-Pour per una tazza sciropposa, Rao per le varietà delicate.") + "\n" + M_PICK.map(gbMWhat).join("\n") + "\n" + gbAsk(g), null, smile); return true; }
        if (!mm && !unsure) return miss(); const k = !mm || mm.k === "best" ? null : mm.k; g.method = k; g.methodAsk = false; g.tries = 0;
        gbGo(g, k ? T(`${gbMethodName(k, g.dose)} it is.`, `${gbMethodName(k, g.dose)}, allora.`) : T("The best one for this coffee, then.", "La più adatta a questo caffè, allora.")); return true; }
      if (g.step === "serve" && !GB_ICED.test(ql) && !/\b(?:hot|caldo|calda)\b/i.test(ql) && (/\?\s*$/.test(ql) || /differen|which|what|explain|mean|recommend|suggest|best|should|quale|cosa|spiega|consigli|meglio/i.test(ql))) { g.tries = 0;
        say(T("Iced is brewed hot, straight onto ice in the jug: 40% of the water is ice and there's a little more coffee, so it chills at once and keeps its aroma. Hot is the usual recipe.", "Sul ghiaccio si estrae caldo, direttamente sul ghiaccio nella caraffa: il 40% dell'acqua è ghiaccio e c'è un po' più caffè, così si raffredda subito e tiene l'aroma. Caldo è la ricetta di sempre.") + " " + gbAsk(g), null, smile); return true; }
      if (g.step === "serve") { const no = GB_NOT_ICED.test(ql), ice = !no && (GB_ICED.test(ql) || /^(?:ice|cold|freddo|fredda|ghiaccio)\b/i.test(ql)), hot = no || /\b(?:hot|warm|caldo|calda|normal|usual|regular|normale|solito)\b/i.test(ql) || /^no\b/i.test(ql) || unsure;
        if (!ice && !hot) return miss(); g.serve = ice ? "iced" : "hot"; g.tries = 0;
        gbGo(g, ice ? T("Iced it is: brewed hot, straight onto ice.", "Sul ghiaccio, allora: estratto caldo, direttamente sul ghiaccio.") : ""); return true; }
      if (g.step === "ro") { const th = /roaster|their|theirs|loro|torref|yes|sì|si\b/i.test(ql) && !/goccio|your|yours|tua|tuo/i.test(ql), mi = /goccio|your|yours|mine|tua|tuo|^no\b/i.test(ql) || unsure;
        if (!th && !mi) return miss(); g.ro = th; g.tries = 0; gbGo(g, th ? T("Their recipe it is, to the gram.", "La loro ricetta, al grammo.") : ""); return true; }
      if (g.step === "water") { const w = gbWater(ql) || (unsure ? "tap" : null); if (!w) return miss(); g.water = w; mem.water = w; saveMem(); g.tries = 0;
        gbGo(g, w === "hard" ? T("Hard water mutes the fruit and the acidity: a filter jug, or a soft bottled water, helps more than any grind change. I'll keep that in mind.", "L'acqua dura spegne frutta e acidità: una caraffa filtrante, o un'acqua in bottiglia leggera, aiuta più di qualsiasi macinatura. Me lo ricordo.")
          : w === "tap" ? T("Tap is fine to start. If the cup tastes flat or chalky, try filtered water before changing anything else.", "Il rubinetto va bene per iniziare. Se la tazza sa piatta o di gesso, prova l'acqua filtrata prima di cambiare altro.") : T("Good, that lets the coffee taste of itself.", "Bene, così il caffè sa di sé.")); return true; }
      if (g.step === "roast") { const k = /very light|molto chiar|extra light|nordic/i.test(ql) ? "vlight" : /medium.?dark|medio.?scur|full city/i.test(ql) ? "mdark" : /\blight\b|chiar|pale/i.test(ql) ? "light" : /medium|media|medio|milk.?choc/i.test(ql) ? "medium" : /dark|scur|oily|italian|french roast/i.test(ql) ? "dark" : unsure ? "unsure" : null;
        if (!k) return miss(); g.roast = k; g.roastNear = null; g.tries = 0; gbGo(g, k === "unsure" ? T("Then I'll play it safe: a touch cooler and a click coarser.", "Allora vado sul sicuro: un po' più fresca e uno scatto più grossa.") : ""); return true; }
      // "what's the difference?" at the cup question (29/11/2026): each cup in a line, which suits this coffee, then the question again
      if (g.step === "cup" && !/rich|syrup|balanc|equilib|light ?(&|and) ?sweet|legger|ricc/i.test(ql) && (/\?\s*$/.test(ql) || /differen|which|what|explain|mean|help|recommend|suggest|best|should|quale|cosa|spiega|consigli|meglio/i.test(ql))) {
        const cups = gbCups(g), r0 = g.r || {}, light = g.roast === "vlight" || g.roast === "light", dark = g.roast === "mdark" || g.roast === "dark";
        const L = { light: T("Light & sweet: more water per gram, so a lighter, clearer cup where fruit and florals show. It's what the recipe starts as.", "Leggera e dolce: più acqua per grammo, quindi una tazza più leggera e limpida dove si sentono frutta e fiori. È la ricetta di partenza."),
          balanced: T("Balanced: a little stronger and rounder, with more body and sweetness. A safe pick for any coffee.", "Equilibrata: un po' più forte e rotonda, con più corpo e dolcezza. Va bene con qualsiasi caffè."),
          syrupy: T("Rich & syrupy: the strongest, heavy and sweet, less delicate. Best with medium or darker roasts, or with milk.", "Ricca e sciropposa: la più forte, densa e dolce, meno delicata. Meglio con tostature medie o scure, o con il latte.") };
        const pickK = dark && cups.includes("syrupy") ? "syrupy" : light || /gesha|geisha|natural|anaerob/i.test([r0.variety, r0.name, r0.process, g.text].filter(Boolean).join(" ")) ? "light" : "balanced";
        const why = pickK === "light" ? T("For this one I'd go Light & sweet: it keeps the fruit and florals clear.", "Per questo sceglierei Leggera e dolce: tiene limpidi frutta e fiori.") : pickK === "syrupy" ? T("For this roast I'd go Rich & syrupy.", "Per questa tostatura sceglierei Ricca e sciropposa.") : T("For this one I'd go Balanced.", "Per questo sceglierei Equilibrata.");
        const no = !cups.includes("syrupy") ? T(" Rich & syrupy isn't offered for this coffee: it would drown what makes it special.", " Ricca e sciropposa non c'è per questo caffè: coprirebbe quello che lo rende speciale.") : "";
        g.tries = 0; gbList(g, cups.map((k) => [GB_CUP[k][LANG === "it" ? 1 : 0], k]));
        /* (02/12/2026) "Split these two in two messages": what the three mean, then which one Goccio would pick, with the pills after it */
        const pl = nextPills; nextPills = null; say(cups.map((k) => L[k]).join("\n\n") + no, null, happy);
        const next = () => setTimeout(() => { nextPills = pl; say(why, null, happy); }, 1200); if (typing) typing.after = next; else next(); return true; }
      if (g.step === "their") { const mine = /__mine|\b(?:my|mine|usual|no|nope|il mio|solito)\b/i.test(q), their = /__their|their|yes|sure|ok|loro|s[iì]\b/i.test(q);
        if (!mine && !their) return miss(); const cups = gbCups(g);
        g.theirWay = their && !mine; g.cup = g.theirWay ? gbTheirCup(g) : undefined;   /* (04/12/2026, with the usual) yours is your usual cup with this brewer */
        g.tries = 0; gbGo(g, ""); return true; }
      if (g.step === "cup") { const k = /rich|syrup|strong|body|full|heavy|intens|corpo|ricc|scirop|forte/i.test(ql) ? "syrupy" : /balanc|equilib|middle|normal|medium|mezzo|via di mezzo/i.test(ql) ? "balanced" : /light|sweet|delicat|bright|clean|legger|dolce/i.test(ql) ? "light" : unsure || yes ? "light" : null;
        if (!k || !gbCups(g).includes(k)) return miss(); g.cup = k; g.tries = 0; gbGo(g, ""); return true; }
      if (g.step === "origin") { const c = COUNTRIES.find((o) => ql.includes(o.toLowerCase())), w = q.trim().replace(/[.!]+$/, "");
        if (c) { g.origin = c; g.text = [g.text, c].filter(Boolean).join(", "); } else if (unsure || /blend|miscela/i.test(ql)) g.origin = null; else if (w && w.split(/\s+/).length <= 3 && !/\?/.test(w)) { g.origin = w; g.text = [g.text, w].filter(Boolean).join(", "); } else return miss();
        g.tries = 0; gbGo(g, ""); return true; }
      if (g.step === "variety") { const m = ql.match(VARIETY_RE), w = q.trim().replace(/[.!]+$/, "");
        if (unsure || /^(no|nope|doesn'?t say|it doesn'?t)\b/i.test(ql)) g.variety = null; else if (m || (w && w.split(/\s+/).length <= 4 && !/\?/.test(w))) { g.variety = m ? m[0] : w; g.text = [g.text, m ? w : w].filter(Boolean).join(", "); } else return miss();
        g.tries = 0; gbGo(g, ""); return true; }
      if (g.step === "process") { const k = /co.?ferment|infus|co.?fermentat/i.test(ql) ? "cofer" : /anaerob|carbonic/i.test(ql) ? "anaerobic" : /decaf|deca/i.test(ql) ? "decaf" : /honey|miele/i.test(ql) ? "honey" : /natur|dry/i.test(ql) ? "natural" : /wash|lavat|wet/i.test(ql) ? "washed" : unsure ? "unsure" : null;
        if (!k) return miss(); if (k !== "unsure") g.process = k; else g.process = "auto"; g.tries = 0; gbGo(g, ""); return true; }
      gbs = null; return false; };
    /* a brew asked for by name that isn't on the list: the coffee's own words, without the kit ("Brew Climpson Uraga V60 15g filtered" → "Climpson & Sons, Uraga") */
    /* "Brew …" is the asking, not a grinder: without this the word matched the OXO Brew grinder and it was taken as yours */
    /* (03/12/2026) a bag that isn't on Goccio: what was said about it ("a Guatemalan washed coffee", plus a roaster named after) is the coffee,
       and the brew goes on; origin, process and variety get asked only where those words don't say them */
    const gbBagText = (line, ro) => { const t = gbNoVerb(line).replace(/^(?:i(?:'d| would)? (?:want|like|wanna)|can (?:we|you)|help me|i'?m going|voglio|vorrei)\b(?: to)?\s*/i, "").replace(/^(?:a|an|some|one|the|un|una|uno)\s+/i, "").replace(/\s*\b(?:coffee|beans|caff[eè])\s*$/i, "").trim();
      const r0 = String(ro || "").replace(/^(?:it'?s |from |by |è di |di )+/i, "").replace(/[.!]+$/, "").trim(); return [r0, t].filter(Boolean).join(", ") || t; };
    const gbBagSay = (tx) => T(`No problem, it doesn't need to be on Goccio. ${tx[0].toUpperCase() + tx.slice(1)}: I'll build the recipe from that.`, `Nessun problema, non serve che sia su Goccio. ${tx[0].toUpperCase() + tx.slice(1)}: preparo la ricetta da qui.`);
    const gbOwnBag = (tx, line) => { try { if (gbRun) gbStop(); } catch (e) {} gbs = { at: Date.now(), r: null, text: tx, tries: 0 }; window.__gbSeen = gbs; ctx = null; gbFill(gbs, gbNoVerb(line)); gbGo(gbs, gbBagSay(tx)); };
    const gbNoVerb = (l) => String(l).replace(/\b(let'?s|brew|brewing|make|making|prepare|start)\b/gi, " ").replace(/\s+/g, " ").trim();
    const gbOffText = (q, ro) => { let t = " " + q + " ";
      t = t.replace(/\b(let'?s|please|can you|can we|could you|i want to|i wanna|i would like to|i'd like to|i need to|i'm going to|gonna|voglio|vorrei|prepariamo|facciamo)\b/gi, " ").replace(/\b(brew|brewing|make|making|prepare|start|preparare|fare)\b/gi, " ").replace(/\b(me|a|an|the|my|some|this|with|in|on|using|and|un|una|il|la|con)\b/gi, " ")
        .replace(/\b\d{1,3}(?:[.,]\d)? ?(?:g|gr|grams?|grammi|clicks?|cups?|tazze)?\b/gi, " ").replace(/\b(filtered|bottled|tap|hard|soft|water|filtrata|bottiglia|rubinetto|acqua)\b/gi, " ")
        .replace(/\b(hario|v60|neo|aero ?press|chemex|kalita|wave|french ?press|cafeti[eè]re|plunger|bialetti|moka|espresso|origami|switch|clever|dripper|orea|pulsar|april|melitta|cold ?brew|moccamaster|aiden|pour ?over|filter|cupping|comandante|c40|k-?ultra|k-?max|k6|kingrinder|ek ?43|niche|zero|timemore|c2|c3|ode|encore|zp6|baratza|1zpresso|fellow|wilfa|sage|df64|grinder)\b/gi, " ");
      if (ro) { const rw = new Set(norm(ro.name).split(" ").filter((w) => w.length >= 3)); t = t.split(/\s+/).filter((w) => !rw.has(norm(w)) && !/^(&|coffee|roasters?|roastery)$/i.test(w)).join(" "); }
      t = t.replace(/[,;]+/g, " ").replace(/\s+/g, " ").trim(); return [ro ? ro.name : "", t].filter(Boolean).join(", "); };
    /* (05/12/2026) "I chose a grinder and ended up here, not able to scroll inside the dropdown": a set-up menu (brewer, grinder, cup...) opened
       low in the chat ran past its bottom edge, or the chat scrolled so the pills went off the top. Now an open menu always fits: no taller than
       the chat has room for under its pills, the chat moved just enough to show the pills and the whole menu, and the menu itself opened at
       your current choice (or the one after it, when yours is hidden) */
    /* (05/12/2026) "When I pick the brewer everything moves weirdly. Make it perfect": the menu scrolled itself into view, then this moved the
       chat again, and again 250 ms later. Now one smooth move, once, and closing glides back to where the chat was */
    { const fitMenu = (m, move) => { const kit = m.previousElementSibling; if (!kit || !m.isConnected) return; const sr = sayEl.getBoundingClientRect();
        m.style.maxHeight = m.matches("#gdSay .gb-kit > .gb-inl") ? "" : Math.max(150, Math.min(300, Math.floor(sr.height - kit.offsetHeight - 28))) + "px";   /* an inline menu has no cap */
        const c = m.querySelector("button.cur"), at = c && (c.offsetParent ? c : c.nextElementSibling); if (at) m.scrollTop = Math.max(0, at.offsetTop - (m.clientHeight - at.offsetHeight) / 2);
        const kr = kit.getBoundingClientRect(), mr = m.getBoundingClientRect(); let d = 0;
        if (kr.top < sr.top + 8) d = kr.top - sr.top - 8; else if (mr.bottom > sr.bottom - 8) d = Math.min(mr.bottom - sr.bottom + 8, kr.top - sr.top - 8);
        if (!move) return; m._y0 = sayEl.scrollTop; if (Math.abs(d) > 1) sayEl.scrollTo({ top: sayEl.scrollTop + d, behavior: "smooth" }); };
      /* (05/12/2026) "grind shouldn't be next to grams?": the recipe paired them only for a grind of up to 9 letters, so "Medium-coarse" fell to
         its own line. Any coffee then grind row (no note under either) is a pair now; a long grind breaks at its hyphen inside its column */
      const pairUp = () => { sayEl.querySelectorAll(".gb-prep > .gp-r").forEach((a) => { const b = a.nextElementSibling;
        if (!b || !b.classList.contains("gp-r") || a.classList.contains("gp-dose") || a.querySelector(".gp-n") || b.querySelector(".gp-n")) return;   /* (05/12/2026) the set-up's big rows (Weigh, Grind, Heat) stay a row each */
        const v = a.querySelector(".gp-v"), k = b.querySelector(".gp-k"); if (!v || !k || !/^\s*\d+(?:[.,]\d+)?\s*g\s*$/.test(v.textContent) || !/^(?:grind|macina)/i.test(k.textContent.trim())) return;
        const w = document.createElement("div"); w.className = "gp-pair gp-long"; a.before(w); w.append(a, b); }); };
      /* (05/12/2026) "Add gaps in between lines. Keep together by subject": after a brew, the time's verdict, then smell and sip together,
         then the question, each its own block with a gap; the lines of one subject stay on plain line breaks */
      const tasteGaps = () => { sayEl.querySelectorAll(".gb-taste .gb-askq:not([data-gq])").forEach((q) => { q.dataset.gq = "1";
        const t = q.textContent, m = /\n([^\n]+\?)\s*$/.exec(t); if (!m) return; q.textContent = t.slice(0, m.index);
        const s = document.createElement("span"); s.className = "gb-q"; s.textContent = m[1]; q.appendChild(s); }); };
      try { new MutationObserver((ms) => { try { pairUp(); tasteGaps(); } catch (e) {} for (const r of ms) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("gb-menu")) { requestAnimationFrame(() => fitMenu(n, true)); setTimeout(() => fitMenu(n, false), 250); } })
        .observe(sayEl, { childList: true, subtree: true }); } catch (e) {} }
