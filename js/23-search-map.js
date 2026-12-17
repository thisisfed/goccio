  $("shelfQ").addEventListener("input", () => { $("shelfQx").hidden = !$("shelfQ").value; shelfAll = false; renderShelf(); keepShelfTop(); });
  // the cross clears what you typed and leaves the cursor in the box
  // the hint in the ask box: the question, in white, held a while (on a phone, where there's no room for it beside the box), then
  // examples in quick succession, one of each kind of ask: taste, price, place, roaster, brewer, process, roast, origin, new, decaf
  { const a = $("askIn"), EX = ["Natural Ethiopia, light roast", "Washed Kenya", "Colombia, honey, medium roast", "Fruity, under £15", "Roasted in Amsterdam", "Floral and Ethiopian", "From XYZ Roastery", "Chocolatey, and decaf", "Something expensive, a Geisha", "Chocolatey, from an Italian roaster", "A natural, just in", "Washed Kenyan, in my Chemex", "A treat, over £30", "Light, from a UK roaster", "Cheap and nutty", "Strong, as espresso", "Like jasmine and peach", "Honey process, from a Nordic roaster", "Light, with berries", "Citrusy, in my AeroPress", "Caramel and toffee, under £12", "Honey process, from Costa Rica", "Anaerobic, from Berlin", "Roasted in Copenhagen", "Washed Rwandan, just in", "Tea-like and floral", "Boozy and rare", "Blueberry, a natural Ethiopian", "Good value, from Ireland", "Spicy, from Indonesia", "Dark, in my moka", "Bright and juicy", "Something new from Paris", "Peach and bergamot", "Nutty, medium roast", "A Gesha from Panama", "Decaf, from a London roaster", "Cherry and cocoa, under £14", "Washed Colombian, cheap", "Lychee and rose", "From a Japanese roaster", "Tropical, co-fermented", "Plum and molasses, in my V60", "Stone fruit, from Burundi", "Sweet, in my French press", "Grapefruit and lime, light", "Something premium from Oslo", "Vanilla and hazelnut, medium", "Mango, from Peru", "Natural, from a Dutch roaster", "Nutty espresso, under £10", "Something new from Scotland", "Floral, over £25"], Q = "How do you want your coffee today?";
    const phone = () => matchMedia("(max-width:760px)").matches;
    // a fresh order each visit; on a phone the question shows once, first, and never comes back
    for (let k = EX.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [EX[k], EX[j]] = [EX[j], EX[k]]; }
    // typed out letter by letter, held, then taken back, the next one typed in its place. Italian types the Italian
    const T = (t) => (LANG === "it" && typeof IT !== "undefined" && IT[t]) || t;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, idle = () => !a.value && document.activeElement !== a;
    // the hint is a line laid over the empty box, so it can move: the question (on a phone) holds, then rolls up out of the box
    // as the next example rolls in from below, and so on; at the top of the page, for the first few seconds only. Then (or as
    // soon as the page is scrolled or the box is touched) it rolls to a still hint of what can be searched, and stays
    const HINT = "Taste, origin, roaster, price…";
    const box = a.closest(".ask-box"), ph = document.createElement("span"); ph.className = "ask-ph"; ph.setAttribute("aria-hidden", "true"); box.appendChild(ph);
    a.setAttribute("aria-label", T(Q)); a.placeholder = "";
    let gone = false;   /* once the box has been tapped and the hint went, it stays gone (07/12/2026) */
    const show = () => { ph.hidden = gone || !!a.value || document.activeElement === a; };
    a.addEventListener("input", show); a.addEventListener("focus", () => { gone = true; show(); }); a.addEventListener("blur", () => { a.placeholder = ""; show(); });
    let cur = null;
    const roll = (t, q) => { const el = document.createElement("span"); el.className = "ph-t" + (q ? " ph-q" : ""); el.textContent = t;
      ph.appendChild(el); const old = cur; cur = el;
      if (still || !old) { if (old) old.remove(); return; }
      el.classList.add("in"); requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove("in"); old.classList.add("out"); }));
      setTimeout(() => old.remove(), 450); };
    let calm = false, i = -1; const t0 = Date.now();
    // what the box is for, with the size of the list in it: "Search 8,705 coffees" (the plain hint until the list is in)
    const hintText = () => { if (typeof shelfRo !== "undefined" && shelfRo) { const k0 = shelf.filter((r) => r.roaster === shelfRo).length, bx = document.getElementById("askIn"), narrow = bx && bx.clientWidth && bx.clientWidth < 330;
        return LANG === "it" ? `Cerca tra i caffè di ${shelfRo}` : `Search ${shelfRo} coffees`; }   /* on a roaster's page the box says whose coffees it searches: (08/12/2026) "it used to say Search <roaster> coffees, show it: it can be confusing" */
      // the day's count is pinned under the bar ("208 coffees added today"): two numbers at once is one too many, so the box just says Search
      // first the size of the list ("10,108 coffees from 826 roasters"); once the day's band is pinned under the bar it says Search,
      // and stays Search from then on: one change, never back and forth (27/11/2026)
      /* (05/12/2026) "Instead of showing Search, put how many roasters and how many coffees there are in the whole website": the totals stay, always */
      const wkH = null;   // This week's numbers are in the band under the kinds row, not in the box (27/11/2026)
      const n = wkH ? wkH.n : window.__coN || (typeof shelfPart !== "undefined" && shelfPart) || (typeof shelf !== "undefined" && shelf.length) || 0;   // the whole list, also while only its first part is in
      const nr = 0;   // (unused since the wordings below pick what fits; its read of the box's width made the page work out every style, each time)   // and the roasters: "Search 8,757 coffees, 732 roasters" (a very narrow phone keeps just the coffees)
      // the size of the list: "Search 9,033 coffees from 754 roasters" (the roasters are left out until their count is in)
      const r0 = wkH ? wkH.ro : window.__roN || 0, g = { useGrouping: "always" };
      if (!n) return "";   // nothing until the count is in: a hint flashing first was one change too many ((16/12/2026) "Search 0 sp…" showed for a moment on load)
      const it = LANG === "it", N = n.toLocaleString(it ? "it-IT" : "en-GB", g), R = r0.toLocaleString(it ? "it-IT" : "en-GB", g), K = n >= 10000 ? (Math.floor(n / 100) / 10).toLocaleString(it ? "it-IT" : "en-GB", { useGrouping: "always" }) + "k" : N;
      // the whole line where it fits; a phone too narrow for it drops the roasters, rather than ending in "…"
      // (03/12/2026) Search in front again, then the numbers: the numbers alone read as a figure, not a box to type in.
      // a phone too narrow for the whole line drops the roasters, then shortens the number; Search always stays
      const S0 = it ? "Cerca tra " : "Search ", S1 = it ? "Cerca" : "Search", C = (x) => it ? `${S0}${x} caffè specialty` : `${S0}${x} specialty coffees`, C0 = (x) => it ? `${S0}${x} caffè` : `${S0}${x} coffees`;   /* (07/12/2026) "specialty" in the box: what sets the list apart */
      /* (11/12/2026) "Go back to old placeholder in the search bar": the counts again ("Search 32,594 specialty coffees and 3,012 roasters"),
         not "What's in your bag?" */
      const forms = window.__noList ? (it ? ["Senza segnale: solo i caffè di oggi", "Senza segnale"] : ["No signal: today's coffees only", "No signal"]) : !r0 ? [C(N), C(K), C0(K), S1]
        : wkH ? (it ? [`${N} caffè, ${R} torrefazioni questa settimana`, `${N} caffè, ${R} torrefazioni`, `${K} caffè, ${R} torrefazioni`, `${N} caffè`] : [`${N} coffees, ${R} roasters this week`, `${N} coffees, ${R} roasters`, `${K} coffees, ${R} roasters`, `${N} coffees`])
        : [`${C(N)} ${it ? "e" : "and"} ${R} ${it ? "torrefazioni" : "roasters"}`, C(N), C(K), C0(K), S1];   /* (30/11/2026) no "from" between the two numbers; (03/12/2026) "and", not a comma */
      // the room for the words: read once, then kept up to date by an observer (28/11/2026). Asking the page for it here, every 250 ms,
      // made the phone work out the style of the whole page each time something else had just changed
      if (hintText.room == null) { hintText.room = ph.clientWidth; if ("ResizeObserver" in window) new ResizeObserver((es) => { const w = Math.round(es[0].contentRect.width); if (w !== hintText.room) { hintText.room = w; if (window.__searchHint) window.__searchHint(); } }).observe(ph); else addEventListener("resize", () => { hintText.room = ph.clientWidth; }); }
      /* (16/12/2026) "a little indecision in the move": while the pill still says Goccio the bar is 54 px short, and the hint was picked for that
         room ("Search") and changed again halfway through the bar's growth. It is picked for the room the bar ends with, so it changes no more */
      /* (17/12/2026) "When Goccio at top is expanded in search bar drop the search word leave the total. Add the Search when Goccio transforms
         into G": the totals alone beside the word, Search with them from the fold on, picked once for the room the bar ends with */
      const hc = document.documentElement.classList, moving = hc.contains("hello-move"), bare = hc.contains("hello") && !moving;
      if (moving && hintText.mv) return hintText.mv; if (!moving) hintText.mv = null;
      const F = bare ? forms.map((t) => t.startsWith(S0) ? t.slice(S0.length) : t).filter((t) => t !== S1) : forms;
      const room = hintText.room && hintText.room + (moving ? 54 : 0); if (!room) { hintText.room = null; return F[0]; }
      // measured once per wording and width (28/11/2026): it is asked every 250 ms while the list loads, and each measure forced a layout of the whole page
      const fk = room + "|" + F.join("|"); if (hintText.k === fk) return hintText.v;
      // measured on a canvas in the hint's own type (28/11/2026): a span put in the page to be measured made the phone work out every style again
      if (!hintText.cv) { const m = document.createElement("span"); m.className = "ph-t ph-q"; m.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;width:auto"; ph.appendChild(m);
        const cs = getComputedStyle(m); hintText.cv = document.createElement("canvas").getContext("2d"); hintText.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; hintText.ls = parseFloat(cs.letterSpacing) || 0; m.remove();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { hintText.k = null; if (window.__searchHint) window.__searchHint(); }); }
      hintText.cv.font = hintText.font; const wOf = (t) => hintText.cv.measureText(t).width + hintText.ls * t.length + 1;
      const pick = F.find((t) => wOf(t) <= room) || F[F.length - 1]; hintText.k = fk; hintText.v = pick; if (moving) hintText.mv = pick; return pick; };
    const settle = () => { if (calm) return; calm = true; roll(hintText(), true); };
    addEventListener("scroll", () => { if (scrollY > 80) settle(); }, { passive: true });
    a.addEventListener("focus", settle);
    const next = () => { if (calm) return; if (Date.now() - t0 > 11000 || scrollY > 80) return settle();
      if (!(document.activeElement === a || a.value)) { i = (i + 1) % EX.length; roll(T(EX[i])); } setTimeout(next, 1700); };
    calm = true; show();
    // the hint is simply there, as soon as the list's count is known: no typing
    const put = () => { const el = document.createElement("span"); el.className = "ph-t ph-q"; el.textContent = hintText(); ph.appendChild(el); if (cur) cur.remove(); cur = el; };
    let hintQ = 0; put(); window.__searchHint = () => { if (!hintQ) hintQ = requestAnimationFrame(() => { hintQ = 0; hint0(); }); };   /* (09/12/2026) once a frame: it was asked 28 times a pick */
    const hint0 = () => { const t = hintText(); if (cur && cur.textContent !== t) { if (t === "Search" || t === "Cerca" || /^(Search|Cerca)$/.test(cur.textContent) || /^(Try|Prova):/.test(t + "|" + cur.textContent) || /\|(Try|Prova):/.test(t + "|" + cur.textContent)) roll(t, true); else put(); } };
    /* (07/12/2026) "remove that Try: Christmas in the search bar: all the hints open in the hint box": the bar keeps the count; tries live in the box */   /* to and from Search it rolls, like the examples */ const wait = (n) => { window.__searchHint(); if (n < 80) setTimeout(() => wait(n + 1), 250); };
    wait(0); }
  // the ask line: its words go into the search (which reads them as an ask), the brewer it names becomes the brewer, and the page goes to the list
  // the brewer the ask names becomes the brewer; "6 cup" (or 3-cup, 1 cup) picks that size where the brewer has one
  const askBrewer = (q) => { if (!isAsk(q)) return; const w = readAsk(q); if (!w.brewer || !BREWERS[w.brewer]) return;
    if (w.brewer !== brewerOf(state)) setBrewer(w.brewer);
    const cm = q.match(/\b(\d{1,2})[- ]?(?:cups?|tazze?)\b/), B = BREWERS[w.brewer];
    if (cm) { const hit = B.doses.find(([, l]) => new RegExp(`^${cm[1]}-cup`).test(l)); if (hit) state.dose = hit[0]; }
    saveState(); renderAllOpts(); render(); };
  // tapping the box opens suggestions under it: what can be asked, a tap each, and the last few searches
  { const SUG = [["Taste", ["Fruity", "Floral", "Chocolatey", "Nutty", "Citrusy"]], ["From", ["Ethiopia", "Kenya", "Colombia", "Roasted in London", "From Italy"]],
      ["Price", ["Under £15", "Good value", "A treat"]], ["More", ["Decaf", "New in", "Light roast", "For espresso", "For my V60"]]];
    const T = (t) => (LANG === "it" && typeof IT !== "undefined" && IT[t]) || t, box = $("askSug"), a = $("askIn");
    const recent = () => { try { return JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); } catch (e) { return []; } };
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    // For you leads the suggestions: one pill once it knows your taste (three coffees bought, brewed, saved or opened again), and until then a line saying how it learns
    const fyRow = () => { const ok = typeof fyReady === "function" && fyReady(), it = LANG === "it";
      return `<div class="sug-row sug-fy"><span class="sug-h">${it ? "Per te" : "For you"}</span><span class="sug-xs">${ok
        ? `<button type="button" class="chip fy-pill" data-fy="1">${it ? "Scelti per te" : "Picked for you"}</button>`
        : `<span class="sug-fy-t">${(() => { const n = Math.min(2, ((window.__fyInfo && window.__fyInfo()) || {}).n || 0);
          return it ? `Compra, prepara o riapri 3 caffè e scelgo io${n ? ` (${n} su 3)` : ""}.` : `Buy, brew or come back to 3 coffees and I’ll pick for you${n ? ` (${n} of 3)` : ""}.`; })()}</span>`}</span></div>`; };
    const draw = () => { const r = recent().slice(0, 3);
      box.innerHTML = fyRow() + (r.length ? [[T("Recent"), r, true]] : []).concat(SUG.map(([h, xs]) => [h === "Taste" && LANG === "it" ? "Gusto" : T(h), xs.map(T)])).map(([h, xs]) =>
        `<div class="sug-row${h === T("Recent") ? " sug-rec" : ""}"><span class="sug-h">${esc(h)}</span><span class="sug-xs">${xs.map((x) => `<button type="button" class="chip" data-q="${esc(x)}"><span class="sug-t">${esc(x)}</span>${h === T("Recent") ? `<span class="sug-x" role="button" data-forget="${esc(x)}" aria-label="${LANG === "it" ? "Dimentica questa ricerca" : "Forget this search"}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>` : ""}</button>`).join("")}</span></div>`).join(""); };
    // open: spans the whole width (measured from the box), fades out at its foot, and the page behind it holds still so the
    // search box stays where it is; the suggestions scroll on their own if they're taller than what's left above the keyboard
    const fit = () => { const r = a.closest(".ask-box").getBoundingClientRect(), vv = window.visualViewport, H = vv ? vv.height : innerHeight;
      box.style.setProperty("--sug-l", r.left + "px"); box.style.setProperty("--sug-r", (innerWidth - r.right) + "px");
      box.style.maxHeight = Math.max(160, H - r.bottom - 8) + "px"; };
    const open = () => {};   // no panel under the search box: the box says what to do, and typing is all there is to it
    const shut = () => { box.hidden = true; document.documentElement.classList.remove("sug-open"); };
    if (window.visualViewport) visualViewport.addEventListener("resize", () => { if (!box.hidden) fit(); });
    // iPhone: with the keyboard up, scrolling slides the visible part of the page under the bar's place, and the bar goes with
    // the page. While you're in the box, the bar is held at the top of what you can see
    { const vv = window.visualViewport, top = document.querySelector(".top");
      if (vv && top) { const pin = () => { const y = document.activeElement === a ? Math.max(0, Math.round(vv.offsetTop)) : 0; top.style.transform = y ? `translate3d(0,${y}px,0)` : ""; };
        vv.addEventListener("scroll", pin); vv.addEventListener("resize", pin); a.addEventListener("focus", pin); a.addEventListener("blur", () => setTimeout(pin, 0)); } }
    const hold = (e) => { if (!box.hidden && !e.target.closest(".ask-sug")) e.preventDefault(); };   // the page holds still behind them (touch and wheel)
    document.addEventListener("touchmove", hold, { passive: false }); document.addEventListener("wheel", hold, { passive: false });
    a.addEventListener("focus", open); a.addEventListener("click", open);
    a.addEventListener("input", () => { setTimeout(() => { a.value.trim() ? shut() : open(); }, 0); });   // after the key has landed: nothing redrawn mid-keystroke
    a.addEventListener("keydown", (e) => { if (e.key === "Escape") { shut(); a.blur(); } });
    a.addEventListener("blur", () => setTimeout(() => { if (!box.contains(document.activeElement)) shut(); }, 150));
    box.addEventListener("pointerdown", (e) => e.preventDefault());   // keep the box focused while a suggestion is tapped
    box.addEventListener("click", (e) => {
      if (e.target.closest("[data-fy]")) {   // For you: the list ranked by what you like, the search box says so; type anything to leave it
        const sq = $("shelfQ"); a.value = LANG === "it" ? "Per te" : "For you"; a.dataset.fy = a.value; shut(); a.blur(); sq.value = ""; $("shelfQx").hidden = true;
        shelfY = true; fyHold = null; shelfAll = false; renderShelf(); jumpTo($("shelves")); return; }
      { const fx = e.target.closest("[data-forget]"); if (fx) { e.preventDefault(); e.stopPropagation();   // the x in a recent pill: that search forgotten
          try { localStorage.setItem("v60.askRecent", JSON.stringify(recent().filter((x) => x !== fx.dataset.forget))); } catch (err) {} draw(); fit(); a.focus(); return; } }
      const b = e.target.closest("[data-q]"); if (!b) return; a.value = b.dataset.q; shut(); $("askForm").requestSubmit(); });
    // (06/12/2026) "if I clicked a link, don't show it as a recent search": New this week and the like submit with __noRecent set
    $("askForm").addEventListener("submit", () => { shut(); const t = a.value.trim(); const nr = window.__noRecent; window.__noRecent = false; if (!t || nr) return;
      try { localStorage.setItem("v60.askRecent", JSON.stringify([t, ...recent().filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 10))); } catch (e) {} });
    document.addEventListener("pointerdown", (e) => { if (!box.hidden && !e.target.closest(".ask-line")) shut(); }); }
  // with the coffee list on screen, the results follow as you type (a short pause after the last key), no Enter or lens needed
  let askLive = 0;
  $("askIn").addEventListener("input", () => { clearTimeout(askLive); const v = $("askIn").value.trim();
    if (shelfY && v !== $("askIn").dataset.fy) { shelfY = false; fyHold = null; delete $("askIn").dataset.fy; if (!v) { shelfAll = false; renderShelf(); } }   // leaving For you
    if (!v) { askLive = setTimeout(() => { if (!window.__keepQ && !$("askIn").value.trim() && $("shelfQ").value) { $("shelfQ").value = ""; $("shelfQ").dispatchEvent(new Event("input")); } }, 120); return; }   // emptied: the full list comes back a beat later, not mid-keystroke
    // results as you type, from anywhere: after a short pause the list filters, and if Coffees isn't on screen the page glides
    // there once (the box keeps the keyboard; later keys just refine the list)
    if (document.documentElement.classList.contains("mini-home")) return;   // (06/12/2026) the search-first home page: hints as you type, the list only on Enter or a hint
    askLive = setTimeout(() => { const sq = $("shelfQ");
      if (sq.value !== v) { sq.value = v; $("shelfQx").hidden = !v; shelfAll = false; renderShelf(); }
      const sh = $("shelves").getBoundingClientRect(), topH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--top-h")) || 49;
      // (30/11/2026) also when the list is on screen but its first result is above you, behind the bars: back up to the first result
      const f0 = document.querySelector("#shelf .item"), bars = Math.max(topH, ...["askNote", "fyNote"].map((id) => { const x = $(id); return x && !x.hidden && getComputedStyle(x).position === "sticky" ? x.getBoundingClientRect().bottom : 0; }), (document.querySelector("#shelves .co-tabs") || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom);
      if (sh.top > topH + 8 || sh.bottom < topH + 80 || (f0 && f0.getBoundingClientRect().top < bars - 4)) jumpTo($("shelves")); }, 350); });
  // (09/12/2026) type first: what a bag says ("Natural Ethiopia, light roast", "XYZ Roastery, Kenya, washed") goes straight to Goccio,
  // who starts the brew with it (window.__askGoccio, js/chat/10-small-talk-bar.js). An origin with a process or a roast, and nothing a shopper asks (a price, a taste, a place, new, a treat)
  const bagLike = (t) => { try { if (!t || t.length < 8 || !/[ ,]/.test(t)) return false;   /* (11/12/2026) "the search bar opening as fast as possible": an empty or one-word box is never a bag, and reading it cost ~90 ms on the first tap */ const pc = parseCoffee(t), w = readAsk(t);
    return !!pc.origin && !!(pc.process || pc.roast) && !w.tastes.length && w.max == null && w.min == null && !w.dear && !w.cheap && !w.treat && !w.fresh
      && !(w.places && w.places.length) && !/[£€$]|\b(?:under|over|cheap|new|just in|roasted in|from a)\b/i.test(t); } catch (e) { return false; } };
  window.__bagLike = bagLike;
  /* the first real read builds the roaster and city lists (~60 ms): done while the page is idle, not on the tap */
  { const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 8000 }) : setTimeout(f, 200)); const warm = () => { try { const H = document.documentElement; if (typeof shelf !== "undefined" && Array.isArray(shelf) && shelf.length > 1000 && !H.classList.contains("gd-open") && !H.classList.contains("brew-here")) bagLike("Natural Ethiopia, light roast"); else setTimeout(() => idle(warm), 2000); } catch (e) {} }; setTimeout(() => idle(warm), 2000); }   /* only while nothing moves: never during a recipe's glide */
  $("askForm").addEventListener("submit", (e) => { e.preventDefault(); const t = $("askIn").value.trim(); if (!t) { $("askIn").focus(); return; }
    if (bagLike(t) && window.__askGoccio && !window.__hintGo && !window.__gdSearching) {   /* (11/12/2026) only what a person typed: Goccio's own search for a coffee named "Colombia natural" started a second brew under the first */ $("askIn").blur(); clearTimeout(askLive); $("askIn").value = ""; window.__brewTyped(t); return; }
    if (shelfY && t === $("askIn").dataset.fy) { $("askIn").blur(); jumpTo($("shelves")); return; }
    // the list is filtered first, in place (no scroll fixes while it changes); then, with a phone keyboard open, wait for it to
    // fold away (the screen grows under it), and only then one glide straight to Coffees, landing right under the top bar
    const vv = window.visualViewport, kb = !!vv && vv.height < innerHeight - 120;
    $("askIn").blur(); clearTimeout(askLive); const sq = $("shelfQ");
    if (sq.value !== t) { sq.value = t; $("shelfQx").hidden = !t; shelfAll = false; renderShelf(); } askBrewer(t.toLowerCase());
    if (!kb) { jumpTo($("shelves")); return; }
    let done = false, tt = 0; const go = () => { if (done) return; done = true; vv.removeEventListener("resize", wait); jumpTo($("shelves")); };
    const wait = () => { clearTimeout(tt); tt = setTimeout(go, 120); };
    vv.addEventListener("resize", wait); setTimeout(go, 700); });
  $("shelfQ").addEventListener("change", () => askBrewer($("shelfQ").value.trim().toLowerCase()));
  // Taste / Brewer / Price in the search bar (27/11/2026): shown over the empty field; a pick updates its part, the lens runs it
  { const box = document.querySelector(".ask-line .ask-box"), segs = $("askSegs"), a = $("askIn"), f = $("askForm");
    if (box && segs && a && f) {
      const it = LANG === "it"; segs.querySelectorAll("[data-en]").forEach((e) => e.textContent = it ? e.dataset.it : e.dataset.en); if (it) segs.querySelectorAll("select[data-seg]").forEach((s) => { const k = s.parentElement && s.parentElement.querySelector(".seg-k"); if (k) s.setAttribute("aria-label", k.textContent); });   /* the picker is read out by its label, Gusto, never the cupping step Assaggia */ if (it) segs.querySelectorAll('option[value="__own"]').forEach((o) => o.textContent = "Scrivi tu…");
      let segQ = ""; const SEGS = false;   /* 27/11/2026: the kinds row does the picking now; the field is plain again */
      const sync = () => { const sq = $("shelfQ").value.trim(), on = SEGS && !a.value.trim() && document.activeElement !== a && (!sq || sq === segQ); box.classList.toggle("segs-on", on); if (on) segs.style.background = getComputedStyle(a).backgroundColor; };
      const show = (sel) => { const l = sel.closest(".seg"), v = sel.value; l.classList.toggle("on", !!v); l.querySelector(".seg-v").textContent = v ? sel.options[sel.selectedIndex].text : (it ? "Qualsiasi" : "Any"); };
      segs.querySelectorAll("select").forEach((sel) => { show(sel); sel.addEventListener("change", () => {
        // "Type your own…": the field opens with the other picks already in it, and the cursor after them (27/11/2026)
        if (sel.value === "__own") { sel.value = ""; show(sel); const rest = [...segs.querySelectorAll("select")].map((x) => x.value).filter(Boolean).join(", ");
          box.classList.remove("segs-on"); a.value = rest ? rest + ", " : ""; a.focus(); try { a.setSelectionRange(a.value.length, a.value.length); } catch (e) {} return; }
        show(sel);
        // a pick runs at once (27/11/2026): the list filters to it and comes into view, the pickers stay so you can add the next
        const q = [...segs.querySelectorAll("select")].map((x) => x.value).filter(Boolean).join(", "), sq = $("shelfQ");
        segQ = q; if (sq.value !== q) { sq.value = q; $("shelfQx").hidden = !q; shelfAll = false; renderShelf(); } if (q) { askBrewer(q.toLowerCase()); jumpTo($("shelves")); } sync(); }); });
      segs.querySelector(".seg-type").addEventListener("click", () => { box.classList.remove("segs-on"); a.focus(); });
      // the lens with picks made: the picks become the search ("Fruity, V60, under £15") before the search itself runs
      document.addEventListener("submit", (e) => { if (e.target !== f || a.value.trim() || !box.classList.contains("segs-on")) return;
        const q = [...segs.querySelectorAll("select")].map((x) => x.value).filter(Boolean).join(", "); if (!q) { box.classList.remove("segs-on"); return; } a.value = q; a.dispatchEvent(new Event("input", { bubbles: true })); }, true);   // as if typed: the count under it steps aside
      const reset = () => { if (!a.value.trim()) segs.querySelectorAll("select").forEach((x) => { x.value = ""; show(x); }); sync(); };
      /* (08/12/2026) Deep clean: the kinds row under the search (New today, For you, Rare find, Map, Christmas and its snow, Near you...) was
         hidden on every page; its code is gone */
      ["focus", "blur", "input", "search"].forEach((ev) => a.addEventListener(ev, () => setTimeout(ev === "input" || ev === "search" ? reset : sync, 0)));
      $("shelfQ").addEventListener("input", () => setTimeout(reset, 0)); setInterval(sync, 1500); sync(); } }

  // "Or try: fruity": a search that does find something, one tap
  document.addEventListener("click", (e) => { const a = e.target.closest("a.try-q"); if (!a) return; e.preventDefault();
    $("askIn").value = a.dataset.q; $("askIn").dispatchEvent(new Event("input", { bubbles: true })); $("askForm").requestSubmit(); if (window.syncAskGo) setTimeout(window.syncAskGo, 0); });
  { const a = $("askIn"), f = $("askForm"), go = f.querySelector(".ask-go");
    const sync = () => { const v = a.value.trim(), on = !!v && document.activeElement !== a && $("shelfQ").value.trim() === v;
      f.classList.toggle("is-done", on); go.setAttribute("aria-label", on ? (LANG === "it" ? "Cancella la ricerca" : "Clear the search") : (LANG === "it" ? "Cerca" : "Find my coffee")); };
    window.syncAskGo = sync;
    ["focus", "blur", "input"].forEach((ev) => a.addEventListener(ev, () => setTimeout(sync, 0)));
    $("shelfQ").addEventListener("input", () => setTimeout(sync, 0));
    go.addEventListener("click", (e) => { if (!f.classList.contains("is-done")) return; e.preventDefault(); e.stopImmediatePropagation();
      // (07/12/2026) "when I click x, just let me type again, no need to go back home": on the results page the box empties and keeps the
      // keyboard; the results stay until a new search is made, and leaving the box empty puts the search back in it
      if (document.documentElement.classList.contains("has-q")) { window.__keepQ = true; document.documentElement.classList.add("ask-x"); a.value = ""; delete a.dataset.fy; f.classList.remove("is-done"); a.focus(); sync(); return; }
      a.value = ""; delete a.dataset.fy; const q = $("shelfQ"); q.value = ""; q.dispatchEvent(new Event("input")); sync(); a.dispatchEvent(new Event("blur"));
      setTimeout(() => jumpTo($("shelves")), 60); }, true);
    a.addEventListener("blur", () => setTimeout(() => { if (window.__keepQ && !a.value.trim() && document.activeElement !== a) { window.__keepQ = false; a.value = $("shelfQ").value; sync(); a.dispatchEvent(new Event("blur")); } }, 200));   /* (07/12/2026) the hint hides again for the search put back (it lay over it) */
    /* (13/12/2026) "if I x a search the G disappears and the searcher shrinks to the left": after the x the bar keeps its place and the G until you leave the box */
    a.addEventListener("blur", () => document.documentElement.classList.remove("ask-x")); f.addEventListener("submit", () => document.documentElement.classList.remove("ask-x"));
    f.addEventListener("submit", () => { window.__keepQ = false; });   // the hint comes back in the empty box; the page goes to the Coffees title, as tapping Coffees does
    f.addEventListener("submit", () => setTimeout(sync, 0)); }
  $("shelfQx").onclick = () => { const q = $("shelfQ"); q.value = ""; q.dispatchEvent(new Event("input")); q.focus(); };
  renderBags(); syncBagBtn();
  try { renderExample(); } catch (e) {}
  { const setTop = () => { const t = document.querySelector(".top"), r = document.querySelector(".top-in"); if (t) document.documentElement.style.setProperty("--top-h", t.getBoundingClientRect().height + "px");
      if (r) document.documentElement.style.setProperty("--row-h", r.getBoundingClientRect().height + "px");
      // on a phone the question is the hint in the box (there's no room for both)
      // the box, its →, and the bar's buttons all the same distance apart: the gap the buttons already keep between them
      if (t && t.classList.contains("tools-closing")) return;   // the pills are on their way back behind the plus: the box is already heading for its own place; measuring now (a scroll does) would shorten it again
      const n = document.querySelector(".top .nav"); if (n) { const vis = [...n.querySelectorAll(":scope > *, :scope > .sec-inline > *")].filter((x) => x.offsetWidth && !x.classList.contains("sec-inline") && !x.classList.contains("sc-in")).map((x) => { const op = x.offsetParent, pl = op ? op.getBoundingClientRect().left + op.clientLeft : 0;   /* where it sits, without any transform: a slide-in, or the +'s squash as it spits Home out, measured mid-way made the box 2 px short (27/11/2026) */
          return { left: pl + x.offsetLeft, right: pl + x.offsetLeft + x.offsetWidth }; }).sort((a, b) => a.left - b.left);   // where it lands, not where its slide-in is
        const gap = vis.length > 1 ? Math.max(0, Math.round(vis[1].left - vis[0].right)) : 8,   /* (05/12/2026) "every pill 8 px from the next, even across": the bar's gap is 8 */ left = vis.length ? vis[0].left : n.getBoundingClientRect().right;   /* (01/12/2026) nothing showing: the bar's own right edge, not the left of a pill on its way out (the box grew, shrank back, then grew again) */
        document.documentElement.style.setProperty("--nav-gap", gap + "px"); document.documentElement.style.setProperty("--nav-w", (vis.length ? innerWidth - left + gap : innerWidth - left) + "px"); }   /* (01/12/2026) no pill beside it: the box runs to the page edge, as long as the pills under it */
    };
    new MutationObserver(setTop).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    window.__setTop = setTop;   // the language pill turning into Scan a bag changes the bar's width
    let toolsT = 0;
    // the bridge between two drops: two curves from one round to the other (after Hiroyuki Sato and Varun Vachhar's metaball),
    // fat while they overlap, thinning by the two-thirds law as the gap opens, gone once it has snapped
    const bridge = (c1, r1, c2, r2, v) => { const d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]); if (!r1 || !r2 || d > r1 + r2 * 2.5 || d <= Math.abs(r1 - r2) || v <= 0) return "";
      let u1 = 0, u2 = 0; if (d < r1 + r2) { u1 = Math.acos((r1 * r1 + d * d - r2 * r2) / (2 * r1 * d)); u2 = Math.acos((r2 * r2 + d * d - r1 * r1) / (2 * r2 * d)); }
      const ab = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]), ms = Math.acos((r1 - r2) / d), vec = (c, a, r) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
      const a1 = ab + u1 + (ms - u1) * v, a2 = ab - u1 - (ms - u1) * v, a3 = ab + Math.PI - u2 - (Math.PI - u2 - ms) * v, a4 = ab - Math.PI + u2 + (Math.PI - u2 - ms) * v;
      const p1 = vec(c1, a1, r1), p2 = vec(c1, a2, r1), p3 = vec(c2, a3, r2), p4 = vec(c2, a4, r2);
      const d2 = Math.min(v * 2.4, Math.hypot(p1[0] - p3[0], p1[1] - p3[1]) / (r1 + r2)) * Math.min(1, d * 2 / (r1 + r2));
      const h1 = vec(p1, a1 - Math.PI / 2, r1 * d2), h2 = vec(p2, a2 + Math.PI / 2, r1 * d2), h3 = vec(p3, a3 + Math.PI / 2, r2 * d2), h4 = vec(p4, a4 - Math.PI / 2, r2 * d2), f = (p) => p[0].toFixed(2) + " " + p[1].toFixed(2);
      return `M${f(p1)}C${f(h1)} ${f(h3)} ${f(p3)}L${f(p4)}C${f(h4)} ${f(h2)} ${f(p2)}Z`; };
    window.__bridge = bridge;   // the rows' plus and the recipe's plus draw the same necks between their pills
    let brRaf = 0;
    const runBridges = (opening) => { cancelAnimationFrame(brRaf); const sv = $("dropBr"), P = [$("dropB1"), $("dropB2")]; if (!sv || true /* (30/11/2026) no liquid bridges: plain and rigid */ || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const B3 = $("dropB3"), box = document.querySelector(".top .ask-box"); let met = false, gone = false; if (B3) B3.setAttribute("d", "");
      const t0 = performance.now(), snapped = [false, false], G = 3.5, pairs = [["langBtn", "themeBtn"], ["themeBtn", "toolsBtn"]];
      const step = (now) => { const t = now - t0, o = sv.getBoundingClientRect(); let live = t < 1260;
        pairs.forEach(([a, b], i) => { const A = $(a).getBoundingClientRect(), B = $(b).getBoundingClientRect(); let d = "";
          if (A.width && B.width && !snapped[i]) { const gap = B.left - A.right, rA = A.height / 2, rB = B.height / 2;
            // parting: the neck thins as the gap opens and breaks at G px. Meeting: it opens fast, then slows (square root of time)
            const v = opening ? (gap <= 0 ? 0.5 : gap >= G ? 0 : Math.max(0.06, 0.5 * Math.pow(1 - gap / G, 2 / 3))) : 0.5 * Math.min(1, Math.sqrt(Math.max(0, t - 56) / 126));
            if (opening && gap >= G && t > 168) snapped[i] = true;
            else if (v > 0) d = bridge([A.left + A.width / 2 - o.left, A.top + A.height / 2 - o.top], rA, [B.left + B.width / 2 - o.left, B.top + B.height / 2 - o.top], rB, v); }
          P[i].setAttribute("d", d); });
        // closing: the search box grows back, runs into the +, and the two part again like the pills do
        if (!opening && B3 && box) { const A = box.getBoundingClientRect(), B = $("toolsBtn").getBoundingClientRect(), gap = B.left - A.right, r = Math.min(A.height, B.height) / 2; let d = "";
          if (gap <= 0) met = true;
          if (!gone) { const v = gap <= 0 ? 0.5 : gap >= G ? 0 : Math.max(0.06, 0.5 * Math.pow(1 - gap / G, 2 / 3));
            if (met && gap >= G) gone = true; else if (v > 0) d = bridge([A.right - A.height / 2 - o.left, A.top + A.height / 2 - o.top], A.height / 2, [B.left + B.width / 2 - o.left, B.top + B.height / 2 - o.top], B.height / 2, v); }
          B3.setAttribute("d", d); live = t < 1540 && !gone; }
        if (live && !(opening && snapped[0] && snapped[1])) brRaf = requestAnimationFrame(step); else [...P, B3].forEach((p) => p && p.setAttribute("d", "")); };
      brRaf = requestAnimationFrame(step); };
    // open and the page scrolls: language and theme go back behind the plus
    { let y0 = null; addEventListener("scroll", () => { const t = document.querySelector(".top"); if (!t.classList.contains("tools-open") || t.classList.contains("tools-closing") || y0 == null) return;
        if (Math.abs(scrollY - y0) > 8) { y0 = null; $("toolsBtn").click(); } }, { passive: true });
      $("toolsBtn").addEventListener("click", () => { y0 = scrollY; }, true); }
    $("toolsBtn").onclick = () => { const t = document.querySelector(".top"), on = !t.classList.contains("tools-open") || t.classList.contains("tools-closing");
      clearTimeout(toolsT); $("toolsBtn").setAttribute("aria-expanded", String(on)); $("toolsBtn").setAttribute("aria-label", on ? "Hide language and appearance" : "Language and appearance");
      // (30/11/2026) the pills that stay out (Scan a bag, the bookmark) glide to their new places with the box's edge, never jump
      const stay = () => [$("bagsTop"), $("journalTop"), $("langBtn")].filter((x) => x && x.offsetWidth && (x.id !== "langBtn" ? x.classList.contains("on") : x.classList.contains("as-scan")));
      const EASE = { duration: 280, easing: "ease" };   /* in step with the box edge, which starts slow */
      if (on) { const before = stay().map((x) => [x, x.getBoundingClientRect().left]); (t.__glide || []).forEach((a) => a.cancel()); t.__glide = [];
        t.classList.remove("tools-closing"); t.classList.add("tools-open"); setTop(); runBridges(true);
        before.forEach(([x, l0]) => { const d = l0 - x.getBoundingClientRect().left; if (Math.abs(d) > 1 && x.animate) x.animate([{ translate: `${d}px 0` }, { translate: "0 0" }], EASE); });
        return; }
      // closing: the two slide back behind the +, then the box grows back
      t.classList.add("tools-closing"); runBridges(false);
      { const b = $("toolsBtn").getBoundingClientRect(), gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-gap")) || 4, th = $("themeBtn"), dw = th && th.offsetWidth ? th.getBoundingClientRect().width + gap : 0;
        const st = stay(); (t.__glide || []).forEach((a) => a.cancel());
        t.__glide = st.map((x) => x.animate ? x.animate([{ translate: "0 0" }, { translate: `${dw}px 0` }], { ...EASE, fill: "forwards" }) : null).filter(Boolean);
        const left = st.length ? Math.min(...st.map((x) => x.getBoundingClientRect().left)) + dw : b.left;
        document.documentElement.style.setProperty("--nav-w", (innerWidth - left + gap) + "px"); }   // the box grows with the pills going back, to its own place: up to the pills that stay out
      toolsT = setTimeout(() => { t.classList.remove("tools-open", "tools-closing"); (t.__glide || []).forEach((a) => a.cancel()); t.__glide = []; setTop(); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260); };
    if ("ResizeObserver" in window) new ResizeObserver(setTop).observe(document.querySelector(".top"));
    setTop(); addEventListener("resize", setTop);
    const tools = document.querySelector(".shelf-tools");
    // a couple of pixels of give: iPhone parks a sticky bar a fraction of a pixel off, which used to flip it back to the pills
    const syncShelfBar = window.syncShelfBar = () => {
      const t = document.querySelector(".top"), h = t ? t.getBoundingClientRect().height : 0, r = tools.getBoundingClientRect();
      const qh = tools._qh || 0, at = r.top <= h - qh + 2;   // stuck from Region: the search row has gone up under the bar
      const stuck = at && $("shelf").getBoundingClientRect().bottom > h + Math.max(r.height, tools._open || 0);
      tools.classList.toggle("stuck", stuck); tools.classList.toggle("ruled", at && r.bottom > h + 1);   // its bottom rule stays until the next section's rule takes it away
      if (document.documentElement.classList.contains("jumping")) return;   // mid-jump: the bar keeps its shape (see jumpTo)
      if (!at) tools._open = r.height;
      tools.classList.toggle("compact", !!tools._always); };   // dropdowns only when a row of pills wouldn't fit on one line
    // on any screen where a row of pills wouldn't fit on one line, the menu is the dropdowns all the time
    // not while the bar is hidden (a roaster's page): nothing has a position then, so every row would look like it fits
    // how far the bar sits above the top bar when stuck: the search row and the gap under it, so it sticks from Region
    const setQ = () => { const o = [...tools.querySelectorAll(":scope > .opt")].filter((x) => !x.hidden && x.offsetHeight);
      if (!o.length || !o[0].querySelector("#shelfQ")) { if (tools._qh) { tools._qh = 0; document.documentElement.style.setProperty("--q-h", "0px"); } return; } if (o.length < 2) return; const qh = Math.max(0, Math.round(o[1].getBoundingClientRect().top - o[0].getBoundingClientRect().top));
      if (qh && qh !== tools._qh) { tools._qh = qh; document.documentElement.style.setProperty("--q-h", qh + "px"); } };
    const checkWrap = () => { if (!tools.getClientRects().length) return; setQ(); const was = tools.classList.contains("compact"); tools.classList.remove("compact");
      tools._always = [...tools.querySelectorAll(".opt > .chips")].some((c) => { const k = c.children; return k.length > 1 && k[k.length - 1].offsetTop > k[0].offsetTop + 2; });
      tools.classList.toggle("compact", was); syncShelfBar(); };
    window.checkShelfWrap = checkWrap;
    checkWrap(); addEventListener("resize", checkWrap); if (document.fonts && document.fonts.ready) document.fonts.ready.then(checkWrap);
    addEventListener("scroll", syncShelfBar, { passive: true }); }
  const loadMore = () => { shelfN += shelfStep(); renderShelf(); };
  /* a window made wider or narrower: the rows fill again, unless a recipe is open in one */
  ["(min-width: 1100px)", "(min-width: 641px)"].forEach((q) => matchMedia(q).addEventListener("change", () => { if (shelf.length && !document.querySelector("#shelf > :is(.it-open, .it-brewing)")) renderShelf(); }));
  /* Clear search with the keyboard out: the tap is taken as the finger lifts, on the button it went down on. Waiting for the click lost the
     first tap (the keyboard folding moved the button away) and let the second fall through onto a coffee's Brew once the list came back */
  { const m = $("shelfMore"); let dn = null, eat = 0;
    m.addEventListener("pointerdown", (e) => { dn = (m.dataset.clear || m.dataset.unfilter) ? { x: e.clientX, y: e.clientY } : null; });
    m.addEventListener("pointerup", (e) => { const d = dn; dn = null; if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || !(m.dataset.clear || m.dataset.unfilter)) return;
      eat = performance.now() + 700; try { document.activeElement && document.activeElement.blur(); } catch (er) {} m.onclick(); });
    document.addEventListener("click", (e) => { if (performance.now() < eat && e.isTrusted) { e.stopPropagation(); e.preventDefault(); } }, true); }
  $("shelfMore").onclick = () => $("shelfMore").dataset.unfilter ? (qk.clear(), Object.keys(qf).forEach((k) => delete qf[k]), qOpen = null, shelfN = 10, renderShelf()) : $("shelfMore").dataset.clear ? (() => { const a = $("askIn"), q = $("shelfQ"); try { a.blur(); } catch (e) {} a.value = ""; delete a.dataset.fy; q.value = ""; q.dispatchEvent(new Event("input")); try { window.syncAskGo && syncAskGo(); } catch (e) {} a.dispatchEvent(new Event("blur")); })() :   /* cleared outright: with the cursor still in the box, the box's own button means Search, and "clearing" ran the search again */ $("shelfMore").dataset.top ? jumpTo($("shelves")) : loadMore();
  const cfSet = (v) => { cfLift = true; try { localStorage.setItem(CF_KEY, v); } catch (e) {} shelfAll = false; renderShelfO(); renderShelf(); cfNudge(); };
  // after 2 pm, a caffeinated coffee in the recipe: one gentle line, a way to the decafs, and a way past it (for the night, or for good)
  function cfNudge() { const n = $("cfNudge"); if (!n) return; let show = false;
    try { const r = recipe; show = curfewOn() && !$("recipe").hidden && !!r && !(r.c && r.c.process === "decaf") && !DECAF_RX.test([state.text, state.bag && state.bag.name].filter(Boolean).join(" ")); } catch (e) {}
    n.hidden = true; }   // the afternoon decaf alert is gone: the recipe is never interrupted
  $("cfFine").onclick = () => cfSet("skip:" + nightOf());
  $("cfNever").onclick = () => cfSet("off");
  $("cfDecafs").onclick = () => { const sq = $("shelfQ"); $("askIn").value = "decaf"; sq.value = "decaf"; sq.dispatchEvent(new Event("input")); jumpTo($("shelves")); };
  $("cfAll").onclick = () => cfSet("skip:" + nightOf());
  $("cfOff").onclick = () => cfSet("off");
  // the clock moves on while the page is open: at 2 pm the list turns decaf, at 5 am it comes back
  const cfTick = () => { const on = curfewOn(); if (cfWas !== null && on !== cfWas && shelf.length) { shelfAll = false; renderShelfO(); renderShelf(); } else renderCurfew(); cfWas = on; };
  // on the minute, so the time at the top of the alert is always now
  // checked every second and painted when the minute turns: a single wait to the next minute can be held back by the phone
  let cfMin = -1; setInterval(() => { const m = Math.floor(Date.now() / 60000); if (m !== cfMin) { cfMin = m; cfTick(); } }, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) cfTick(); }); addEventListener("pageshow", cfTick); addEventListener("focus", cfTick);
  // a filter tapped while the bar is stuck: keep the list starting right under it
  // after a search or a filter: if the bar is stuck and the list now starts behind it, scroll back so the first
  // coffee sits right under the bar. Measured after layout, and again once the bar has settled (it can change height)
  /* (05/12/2026) "Space under the horizontal menu always the same, and no overlapping": with the kinds row stuck at the top, the list is
     put back so its first thing (a note, the count, or the first coffee) starts the same 8 px under the row as everywhere else */
  const fitShelf = () => { const tabs = $("coTabs"); if (!tabs || !tabs.offsetHeight || tabs._push) return;   /* pushed off by Load more: never scroll the page to fit it (that moved Goccio too) */ const tb = tabs.getBoundingClientRect(), stk = parseFloat(getComputedStyle(tabs).top) || 0, GAP = 8;
    if (tb.top > stk + 1) return;
    const n = ["askNote", "fyNote", "followNote", "shelfMeta"].map($).find((e) => e && !e.hidden && e.offsetHeight), first = [...$("shelf").querySelectorAll("article.item")].find((e) => e.offsetHeight) || $("shelf");
    const st = first.getBoundingClientRect(), d = (n ? tb.bottom + 8 + n.offsetHeight + GAP : tb.bottom + GAP) - st.top; if (Math.abs(d) < .5) return;
    const y = Math.max(0, window.scrollY - d), html = document.documentElement, sb = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto"; window.scrollTo(0, y); html.style.scrollBehavior = sb; };   // plain two-number scrollTo: instant in every browser
/* (06/12/2026) "a weird alignment between the search bar and Ask Goccio / Scan a bag": once the list is scrolled, the hero's two pills slide
   under the pinned search bar and showed through its glass, a second row of pills a pixel off the first. They now fade as the bar covers
   them: fully there while they are on screen on their own, gone once wholly under the bar */
(() => { const ctas = document.querySelector(".hero .wm-ctas"); if (!ctas) return; let q = 0;
  const set = () => { q = 0; const bar = document.querySelector("#askForm .ask-box"); if (!bar) return; const b = bar.getBoundingClientRect(), r = ctas.getBoundingClientRect();
    const o = r.height ? Math.max(0, Math.min(1, (r.bottom - b.bottom) / r.height)) : 1, v = r.top >= b.bottom || scrollY < 2 ? 1 : o;
    const s = v >= 1 ? "" : String(Math.round(v * 100) / 100); if (ctas.style.opacity !== s) ctas.style.opacity = s; };
  addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(set); }, { passive: true }); addEventListener("resize", set); set(); })();
