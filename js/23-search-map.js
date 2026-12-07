  $("shelfQ").addEventListener("input", () => { $("shelfQx").hidden = !$("shelfQ").value; shelfAll = false; renderShelf(); keepShelfTop(); });
  // the cross clears what you typed and leaves the cursor in the box
  // the hint in the ask box: the question, in white, held a while (on a phone, where there's no room for it beside the box), then
  // examples in quick succession, one of each kind of ask: taste, price, place, roaster, brewer, process, roast, origin, new, decaf
  { const a = $("askIn"), EX = ["Fruity, under £15", "Roasted in Amsterdam", "Floral and Ethiopian", "From XYZ Roastery", "Chocolatey, and decaf", "Something expensive, a Geisha", "Chocolatey, from an Italian roaster", "A natural, just in", "Washed Kenyan, in my Chemex", "A treat, over £30", "Light, from a UK roaster", "Cheap and nutty", "Strong, as espresso", "Like jasmine and peach", "Honey process, from a Nordic roaster", "Light, with berries", "Citrusy, in my AeroPress", "Caramel and toffee, under £12", "Honey process, from Costa Rica", "Anaerobic, from Berlin", "Roasted in Copenhagen", "Washed Rwandan, just in", "Tea-like and floral", "Boozy and rare", "Blueberry, a natural Ethiopian", "Good value, from Ireland", "Spicy, from Indonesia", "Dark, in my moka", "Bright and juicy", "Something new from Paris", "Peach and bergamot", "Nutty, medium roast", "A Gesha from Panama", "Decaf, from a London roaster", "Cherry and cocoa, under £14", "Washed Colombian, cheap", "Lychee and rose", "From a Japanese roaster", "Tropical, co-fermented", "Plum and molasses, in my V60", "Stone fruit, from Burundi", "Sweet, in my French press", "Grapefruit and lime, light", "Something premium from Oslo", "Vanilla and hazelnut, medium", "Mango, from Peru", "Natural, from a Dutch roaster", "Nutty espresso, under £10", "Something new from Scotland", "Floral, over £25"], Q = "How do you want your coffee today?";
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
        return LANG === "it" ? `Caffè di ${shelfRo}` : `Coffees from ${shelfRo}`; }   /* on a roaster's page the box says whose coffees it holds (no "Search": asked 25/11/2026) */
      // the day's count is pinned under the bar ("208 coffees added today"): two numbers at once is one too many, so the box just says Search
      // first the size of the list ("10,108 coffees from 826 roasters"); once the day's band is pinned under the bar it says Search,
      // and stays Search from then on: one change, never back and forth (27/11/2026)
      /* (05/12/2026) "Instead of showing Search, put how many roasters and how many coffees there are in the whole website": the totals stay, always */
      const wkH = null;   // This week's numbers are in the band under the kinds row, not in the box (27/11/2026)
      const n = wkH ? wkH.n : window.__coN || (typeof shelfPart !== "undefined" && shelfPart) || (typeof shelf !== "undefined" && shelf.length) || 0;   // the whole list, also while only its first part is in
      const nr = 0;   // (unused since the wordings below pick what fits; its read of the box's width made the page work out every style, each time)   // and the roasters: "Search 8,757 coffees, 732 roasters" (a very narrow phone keeps just the coffees)
      // the size of the list: "Search 9,033 coffees from 754 roasters" (the roasters are left out until their count is in)
      const r0 = wkH ? wkH.ro : window.__roN || 0, g = { useGrouping: "always" };
      if (n && window.__phTry) return LANG === "it" ? "Prova: Natale" : "Try: Christmas";   /* (07/12/2026) after the count, a seasonal try */
      if (!n) return "";   // nothing until the count is in: a hint flashing first was one change too many
      const it = LANG === "it", N = n.toLocaleString(it ? "it-IT" : "en-GB", g), R = r0.toLocaleString(it ? "it-IT" : "en-GB", g), K = n >= 10000 ? (Math.floor(n / 100) / 10).toLocaleString(it ? "it-IT" : "en-GB", { useGrouping: "always" }) + "k" : N;
      // the whole line where it fits; a phone too narrow for it drops the roasters, rather than ending in "…"
      // (03/12/2026) Search in front again, then the numbers: the numbers alone read as a figure, not a box to type in.
      // a phone too narrow for the whole line drops the roasters, then shortens the number; Search always stays
      const S0 = it ? "Cerca tra " : "Search ", S1 = it ? "Cerca" : "Search", C = (x) => it ? `${S0}${x} caffè specialty` : `${S0}${x} specialty coffees`, C0 = (x) => it ? `${S0}${x} caffè` : `${S0}${x} coffees`;   /* (07/12/2026) "specialty" in the box: what sets the list apart */
      const forms = !r0 ? [C(N), C(K), C0(K), S1]
        : wkH ? (it ? [`${N} caffè, ${R} torrefazioni questa settimana`, `${N} caffè, ${R} torrefazioni`, `${K} caffè, ${R} torrefazioni`, `${N} caffè`] : [`${N} coffees, ${R} roasters this week`, `${N} coffees, ${R} roasters`, `${K} coffees, ${R} roasters`, `${N} coffees`])
        : [`${C(N)} ${it ? "e" : "and"} ${R} ${it ? "torrefazioni" : "roasters"}`, C(N), C(K), C0(K), S1];   /* (30/11/2026) no "from" between the two numbers; (03/12/2026) "and", not a comma */
      // the room for the words: read once, then kept up to date by an observer (28/11/2026). Asking the page for it here, every 250 ms,
      // made the phone work out the style of the whole page each time something else had just changed
      if (hintText.room == null) { hintText.room = ph.clientWidth; if ("ResizeObserver" in window) new ResizeObserver((es) => { const w = Math.round(es[0].contentRect.width); if (w !== hintText.room) { hintText.room = w; if (window.__searchHint) window.__searchHint(); } }).observe(ph); else addEventListener("resize", () => { hintText.room = ph.clientWidth; }); }
      const room = hintText.room; if (!room) { hintText.room = null; return forms[0]; }
      // measured once per wording and width (28/11/2026): it is asked every 250 ms while the list loads, and each measure forced a layout of the whole page
      const fk = room + "|" + forms.join("|"); if (hintText.k === fk) return hintText.v;
      // measured on a canvas in the hint's own type (28/11/2026): a span put in the page to be measured made the phone work out every style again
      if (!hintText.cv) { const m = document.createElement("span"); m.className = "ph-t ph-q"; m.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;width:auto"; ph.appendChild(m);
        const cs = getComputedStyle(m); hintText.cv = document.createElement("canvas").getContext("2d"); hintText.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; hintText.ls = parseFloat(cs.letterSpacing) || 0; m.remove();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { hintText.k = null; if (window.__searchHint) window.__searchHint(); }); }
      hintText.cv.font = hintText.font; const wOf = (t) => hintText.cv.measureText(t).width + hintText.ls * t.length + 1;
      const pick = forms.find((t) => wOf(t) <= room) || forms[forms.length - 1]; hintText.k = fk; hintText.v = pick; return pick; };
    const settle = () => { if (calm) return; calm = true; roll(hintText(), true); };
    addEventListener("scroll", () => { if (scrollY > 80) settle(); }, { passive: true });
    a.addEventListener("focus", settle);
    const next = () => { if (calm) return; if (Date.now() - t0 > 11000 || scrollY > 80) return settle();
      if (!(document.activeElement === a || a.value)) { i = (i + 1) % EX.length; roll(T(EX[i])); } setTimeout(next, 1700); };
    calm = true; show();
    // the hint is simply there, as soon as the list's count is known: no typing
    const put = () => { const el = document.createElement("span"); el.className = "ph-t ph-q"; el.textContent = hintText(); ph.appendChild(el); if (cur) cur.remove(); cur = el; };
    put(); window.__searchHint = () => { const t = hintText(); if (cur && cur.textContent !== t) { if (t === "Search" || t === "Cerca" || /^(Search|Cerca)$/.test(cur.textContent) || /^(Try|Prova):/.test(t + "|" + cur.textContent) || /\|(Try|Prova):/.test(t + "|" + cur.textContent)) roll(t, true); else put(); } };
    /* (07/12/2026) "after showing how many coffees, give a hint: Try: Christmas": the count, then the try, and back, in December only */
    { const xm = new Date().getMonth() === 11; if (xm) { const swap = () => { if (window.__coN || (typeof shelf !== "undefined" && shelf.length)) { if (!a.value && document.activeElement !== a) { window.__phTry = !window.__phTry; window.__searchHint(); } } setTimeout(swap, window.__phTry ? 2600 : 4200); }; setTimeout(swap, 4200); } }   /* to and from Search it rolls, like the examples */ const wait = (n) => { window.__searchHint(); if (n < 80) setTimeout(() => wait(n + 1), 250); };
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
    // For you leads the suggestions: one pill once it knows your taste (three bags saved or brews logged), and until then a line saying how it learns
    const fyRow = () => { const ok = typeof fyReady === "function" && fyReady(), it = LANG === "it";
      return `<div class="sug-row sug-fy"><span class="sug-h">${it ? "Per te" : "For you"}</span><span class="sug-xs">${ok
        ? `<button type="button" class="chip fy-pill" data-fy="1">${it ? "Scelti per te" : "Picked for you"}</button>`
        : `<span class="sug-fy-t">${it ? "Salva 3 caffè o registra 3 preparazioni e scelgo io." : "Save 3 coffees or log 3 brews and I’ll pick for you."}</span>`}</span></div>`; };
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
  $("askForm").addEventListener("submit", (e) => { e.preventDefault(); const t = $("askIn").value.trim(); if (!t) { $("askIn").focus(); return; }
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
      // the kinds row: a tap shows that kind at once; "New today" is the whole list again. It lights the kind the list is on
      const tabs = $("coTabs"); if (tabs) {
        /* (04/12/2026) "Make the Christmas in the horizontal menu more Christmas and remove it soon after 25/12": red, a gold star, until
           Christmas Day. "When a user clicks Christmas make it snow from the bottom of the rule that says 631 coffees for christmas in 0.04 s":
           the snow starts on the tap's own frame, falling from under the count's rule down the screen for a few seconds */
        /* (04/12/2026) "Make it drop continuously, and if I scroll down I just follow the flakes": it snows for as long as Christmas is the
           list on show, the flakes falling down the screen under the count's rule (under the kinds row once the rule has scrolled away),
           each one back at the top when it reaches the bottom; another kind, a search or the map, and it stops */
        const snowOn = () => { const sq = ($("shelfQ") && $("shelfQ").value || "").trim().toLowerCase(), xt = document.querySelector('#coTabs .xmas-tab[aria-pressed="true"]'); return (xt || /^(christmas|natale)$/.test(sq)) && !document.documentElement.classList.contains("map-on"); };
        /* (04/12/2026) "If I scroll they freeze on the screen, and scrolling back up looks jittery: find a solution. And even bigger." The snow was
           painted on a sheet fixed to the screen, cut again at every scroll: the flakes stayed put while the page moved, and jumped as the sheet
           was resized. Now each flake is its own little picture laid in the page itself, over the list: the page carries them as it scrolls (as it
           carries the words), and only their fall is moved here. They live in a band a screen tall round what you see; one that falls out of it
           comes back in at the top as a new crystal, one you scroll past is found again further down. Nothing is repainted on a scroll */
        const snow = () => { if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.getElementById("xmasSnow")) return; try {
          const box = document.createElement("div"); box.id = "xmasSnow"; box.setAttribute("aria-hidden", "true"); document.body.appendChild(box);
          const S = 192, M = 110; let last = performance.now(), off = 0, away = 0, born = last, night = null, boxT = -1, boxH = -1, shown = -1;
          const rng = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
          /* every flake its own crystal ("make them look all different"), drawn from its own number so a change of theme redraws the same one:
             a star of plain or branched arms, a fern, a plate with ribs, or a sectored plate; arm length, branches, angles, tips and the heart all vary */
          const crystal = (c, seed, dark, px) => { const rnd = rng(seed), R = 60, S = px || 192; c.width = c.height = S; const x = c.getContext("2d"); x.setTransform(S / 128, 0, 0, S / 128, S / 2, S / 2);
            const kind = ["stellar", "fern", "plate", "sector", "stellar", "fern"][Math.floor(rnd() * 6)];
            const w = 1.3 + rnd() * 1.8, core = kind === "plate" ? .42 + rnd() * .18 : .1 + rnd() * .18, len = kind === "plate" ? 1 : .7 + rnd() * .3;
            const nb = kind === "fern" ? 5 + Math.floor(rnd() * 4) : 1 + Math.floor(rnd() * 4), ang = (kind === "fern" ? 45 : 50 + rnd() * 15) * Math.PI / 180;
            const br = []; for (let i = 0; i < nb; i++) br.push({ at: core + .08 + (i + rnd() * .5) / (nb + .5) * (len - core - .1), l: (kind === "fern" ? .2 : .1 + rnd() * .25) * (1 - i / (nb + 1) * (kind === "fern" ? .9 : .5)), sub: rnd() < .4 });
            const tip = rnd() < .55 ? (rnd() < .5 ? "hex" : "fork") : "", hole = rnd() < .5;
            const ink = dark ? "#ffffff" : "#d7e4f0", edge = dark ? "rgba(185,215,245,.85)" : "rgba(110,145,185,.9)";   /* white on the night, a pale ice blue edged in a deeper blue on the crema */
            x.lineCap = "round"; x.lineJoin = "round";
            const hex = (r) => { x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; x[k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); };
            const paint = (lw, col) => { x.strokeStyle = col; for (let k = 0; k < 6; k++) { x.save(); x.rotate(k * Math.PI / 3);
                x.lineWidth = lw; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R * len); x.stroke();
                if (kind === "sector") { x.lineWidth = lw * .5; for (let q = 1; q < 4; q++) { const y = -R * len * q / 4, h = R * .5 * (1 - q / 5); x.beginPath(); x.moveTo(-h * .55, y + h * .3); x.lineTo(0, y); x.lineTo(h * .55, y + h * .3); x.stroke(); } }
                for (const b of br) { const y = -R * b.at, l = R * b.l; x.lineWidth = lw * .75;
                  for (const sd of [-1, 1]) { const ex = sd * l * Math.sin(ang), ey = y - l * Math.cos(ang); x.beginPath(); x.moveTo(0, y); x.lineTo(ex, ey); x.stroke();
                    if (b.sub) { const sx = ex * .55, sy = y + (ey - y) * .55, s2 = l * .32; x.lineWidth = lw * .55; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + sd * s2 * .3, sy - s2); x.stroke(); x.lineWidth = lw * .75; } } }
                if (tip === "hex") { x.save(); x.translate(0, -R * len * .93); x.lineWidth = lw * .7; hex(R * .07); x.stroke(); x.restore(); }
                if (tip === "fork") { x.lineWidth = lw * .7; const y = -R * len; for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(0, y + R * .04); x.lineTo(sd * R * .07, y - R * .03); x.stroke(); } }
                x.restore(); } };
            paint(w + 2.2, edge); paint(w, ink);
            hex(R * core); x.fillStyle = dark ? "rgba(255,255,255,.5)" : "rgba(215,228,240,.85)"; x.fill(); x.lineWidth = 1.6; x.strokeStyle = edge; x.stroke();
            if (hole) { hex(R * core * .55); x.lineWidth = 1.1; x.stroke(); }
            if (kind === "plate") { x.lineWidth = .9; for (let k = 0; k < 6; k++) { x.save(); x.rotate(k * Math.PI / 3); x.beginPath(); x.moveTo(0, -R * core * .2); x.lineTo(0, -R * core * .95); x.stroke(); x.restore(); } }
            x.globalCompositeOperation = "lighter"; const gl = x.createRadialGradient(0, 0, 0, 0, 0, R * .5); gl.addColorStop(0, dark ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.25)"); gl.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gl; x.beginPath(); x.arc(0, 0, R * .5, 0, 6.283); x.fill(); };
          /* the far snow: soft round flakes, too small to show their arms, as a snowy day mostly looks */
          const dot = (c, dark, px) => { c.width = c.height = px; const x = c.getContext("2d"), h = px / 2, g = x.createRadialGradient(h, h, 0, h, h, h);
            g.addColorStop(0, dark ? "rgba(255,255,255,1)" : "rgba(236,243,250,1)"); g.addColorStop(.45, dark ? "rgba(255,255,255,.85)" : "rgba(214,228,242,.95)"); g.addColorStop(1, "rgba(255,255,255,0)");
            x.fillStyle = g; x.beginPath(); x.arc(h, h, h, 0, 6.283); x.fill(); if (!dark) { x.lineWidth = Math.max(.6, px / 40); x.strokeStyle = "rgba(110,145,185,.55)"; x.beginPath(); x.arc(h, h, h * .55, 0, 6.283); x.stroke(); } };
          const paint = (f) => { const px = Math.min(192, Math.ceil(f.r * 2 * Math.min(2, devicePixelRatio || 1))); if (f.layer === 0) dot(f.el, night, px); else crystal(f.el, f.seed, night, px); };
          const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
          const vw = () => document.documentElement.clientWidth || innerWidth;
          /* under the bars that stay at the top of the screen (the search, the tabs, the count's rule) */
          const head = () => Math.max(0, ...[document.querySelector(".top"), $("coTabs"), $("askNote")].map((e) => { if (!e || !e.offsetHeight) return 0; const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight / 2 ? r.bottom : 0; }));
          /* (04/12/2026) "Make it continuous, like a proper snowy day": three depths. Far: many small soft flakes, slow, faint; middle: crystals
             about 20 to 30 px; near: a few big crystals, 40 to 70 px, falling faster and swaying wider. A slow wind leans them all now and then */
          /* (04/12/2026) "there are still gaps": a flake coming in takes the emptiest of nine places across, away from the ones near it, so no bare strip is left */
          const spot = (y) => { const w = vw(); let best = Math.random() * w, bd = -1; for (let i = 0; i < 9; i++) { const x = Math.random() * w; let d = Math.min(x + 30, w - x + 30) * 2; for (const g of fl) { if (Math.abs(g.y - y) < 150) { const dx = Math.abs(g.x - x); if (dx < d) d = dx; } } if (d > bd) { bd = d; best = x; } } return best; };
          const fl = []; let wx = 0;
          const mk = (f, y) => { const q = Math.random(); f.layer = q < .58 ? 0 : q < .88 ? 1 : 2;
            f.r = f.layer === 0 ? 2.2 + Math.random() * 3.3 : f.layer === 1 ? 9 + Math.random() * 7 : 19 + Math.random() * 16;
            f.x = spot(y); f.y = y; f.v = f.layer === 0 ? 22 + Math.random() * 18 : f.layer === 1 ? 38 + Math.random() * 22 : 62 + Math.random() * 30;
            f.w = Math.random() * 6.28; f.s = .3 + Math.random() * .7; f.sw = f.layer === 0 ? 6 + Math.random() * 8 : 8 + f.r * .6; f.depth = f.layer === 0 ? .45 : f.layer === 1 ? .8 : 1.15;
            f.a = Math.random() * 6.28; f.spin = f.layer === 0 ? 0 : (Math.random() - .5) * .7; f.seed = (Math.random() * 2147483647) | 0;
            f.el.style.width = f.el.style.height = (f.r * 2).toFixed(1) + "px"; f.el.style.opacity = f.layer === 0 ? (.55 + Math.random() * .35).toFixed(2) : f.layer === 1 ? ".9" : "1"; paint(f); return f; };
          night = isDark();
          /* a snowy day: about 85 on a phone, 160 on a big screen (most of them the small far ones) */
          const N = Math.round(Math.min(160, Math.max(84, vw() / 5.2)));
          /* (04/12/2026) spread over the whole of their band from the start, above and below the screen too, evenly down it: begun only on the
             screen, the strip above was bare, and that bare strip came round again and again as a gap */
          { const lo0 = scrollY - M, P0 = innerHeight + 2 * M; for (let i = 0; i < N; i++) { const el = document.createElement("canvas"); box.appendChild(el); const f = { el, y: -1e9, x: -1e9 }; mk(f, lo0 + ((i + Math.random()) / N) * P0); fl.push(f); } }
          const frame = (now) => { const dt = Math.min(.05, (now - last) / 1000), k = (now - born) / 1000; last = now;
            if (snowOn()) away = 0; else if (now - born > 600) { away = away || now; if (now - away > 1500) off = off || now; }   /* (04/12/2026) the list can take a moment to switch (its box empty meanwhile): it stops only once Christmas has been gone for a second and a half */   // a moment's grace while the list switches to Christmas
            const fade = off ? Math.max(0, 1 - (now - off) / 700) : Math.min(1, (now - born) / 250);
            if (off && fade <= 0) { box.remove(); return; }
            if (fade !== shown) { shown = fade; box.style.opacity = fade.toFixed(2); }
            /* the snow's own room in the page: from the top of the list to the end of it, wherever those are now */
            const sh = $("shelf"), ss = $("shelves") || sh, sy = scrollY;
            /* (05/12/2026) "Snow: make it end on the rule below Brew something good": it stopped at the end of the list, cut off in mid-air beside
               Goccio; it now falls on past the sign-off and ends on the footer's rule (the end of the list still, if that rule is ever above it) */
            if (sh && ss) { const ft = document.querySelector("main > footer, footer"), fr = ft && ft.offsetParent !== null ? ft.getBoundingClientRect().top : -1e9,
                t = Math.round(sh.getBoundingClientRect().top + sy), h = Math.max(0, Math.round(Math.max(ss.getBoundingClientRect().bottom, fr, document.body.getBoundingClientRect().bottom + (parseFloat(getComputedStyle(document.body).marginBottom) || 0)) + sy) - t);   /* (05/12/2026) "Let snow fall to the end of the page": past the footer too, down to the page's very end (the body's own end: the snow box, laid over it, never lengthens it) */
              if (t !== boxT) { boxT = t; box.style.top = t + "px"; } if (h !== boxH) { boxH = h; box.style.height = h + "px"; } }
            const d2 = isDark(); if (d2 !== night) { night = d2; for (const f of fl) paint(f); }
            const lo = sy - M, P = innerHeight + 2 * M, w = vw();
            wx = Math.sin(k * .17) * 5 + Math.sin(k * .061 + 2) * 3;   /* (04/12/2026) "they do not drop straight but slightly to the right": they fall straight down; the air only rocks them a few px either way, as much left as right */
            for (const f of fl) { f.y += f.v * dt;
              if (f.y > lo + P) mk(f, lo + (f.y - lo) % P);   /* fell out at the bottom: a new crystal, in over the top */
              else if (f.y < lo) { f.y = lo + (((f.y - lo) % P) + P) % P; f.x = Math.random() * w; }   /* scrolled past: it is further down the page now */
              f.a += f.spin * dt;
              const xx = (((f.x + wx * f.depth + Math.sin(f.w + k * f.s) * f.sw) % (w + 80)) + w + 80) % (w + 80) - 40;
              f.el.style.transform = "translate3d(" + (xx - f.r).toFixed(1) + "px," + (f.y - boxT - f.r).toFixed(1) + "px,0) rotate(" + f.a.toFixed(3) + "rad)"; }
            requestAnimationFrame(frame); };
          frame(performance.now()); } catch (e) {} };
        const dd = new Date();
        if (((dd.getMonth() === 10 && dd.getDate() >= 15) || (dd.getMonth() === 11 && dd.getDate() <= 25)) && !tabs.querySelector('[data-q="christmas"]')) { const x = document.createElement("button"), dr = tabs.querySelector('button[data-q=""]');   /* (04/12/2026) first after New today, every year from 15/11 to 25/12 */
          x.type = "button"; x.className = "xmas-tab"; x.dataset.q = "christmas"; x.dataset.en = "Christmas"; x.dataset.it = "Natale"; x.setAttribute("aria-pressed", "false"); x.textContent = "Christmas";
          x.addEventListener("click", () => snow());   /* (04/12/2026) "snow only if I click Christmas": a tap or a key, never a swipe along the row starting on it, nor a tap that leaves the tab */
          if (dr) dr.after(x); else tabs.querySelector(".co-in").appendChild(x); }
        tabs.querySelectorAll("[data-en]").forEach((b) => b.textContent = it ? b.dataset.it : b.dataset.en);
        const light = () => { const sq = $("shelfQ").value.trim().toLowerCase(); const mapOn = document.documentElement.classList.contains("map-on"); tabs.querySelectorAll("button[data-q]").forEach((b) => b.setAttribute("aria-pressed", String(!mapOn && !shelfY && (b.dataset.q2 || b.dataset.q).toLowerCase() === sq))); };
        // Near you (27/11/2026): the browser asks for the location; from it, the closest ring of roasters that has a dozen coffees.
        // Said no, or no fix: the country the clock is set to. Nothing leaves the page
        const nearAt = (la, lo, done) => fetch("/data/near.json").then((x) => x.json()).then((m) => {
          const rad = Math.PI / 180, km = (p) => { const dl = (p[0] - la) * rad, dn = (p[1] - lo) * rad, h = Math.sin(dl / 2) ** 2 + Math.cos(la * rad) * Math.cos(p[0] * rad) * Math.sin(dn / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
          const d = new Map(Object.entries(m).map(([k, p]) => [k, km(p)])), key = (r) => String(r.roaster_city || "").trim() + "|" + (r.roaster_country || "GB");
          // 10 miles from you, always (28/11/2026: it widened to the whole country when few roasters were near). None near says so
          const set = new Set([...d].filter(([, v]) => v <= 16.09).map(([k]) => k)); window.NEAR = { set, dist: it ? "16 km" : "10 miles" }; done("near you");
          }).catch(() => done(null));
        // no location (said no, or none found): the list stays put and the line under the menu says what Near you needs
        // first a card of Goccio's own that says why it asks, then the phone's own question; said no before, the card says where to turn it on (28/11/2026)
        const locSheet = (mode, go, no) => { let ov = $("locView"); if (!ov) { ov = document.createElement("div"); ov.id = "locView"; ov.className = "loc-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); document.body.appendChild(ov); }
          const ua = navigator.userAgent, ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
          const how = ios ? (it ? "Su iPhone: Impostazioni › Privacy e sicurezza › Localizzazione › Siti web di Safari: «Mentre usi l’app». Poi in Safari tocca aA › Impostazioni sito web › Posizione › Consenti." : "On iPhone: Settings › Privacy & Security › Location Services › Safari Websites: While Using the App. Then in Safari tap aA › Website Settings › Location › Allow.")
            : android ? (it ? "Su Android: tocca l’icona a sinistra dell’indirizzo › Autorizzazioni › Posizione › Consenti." : "On Android: tap the icon left of the address › Permissions › Location › Allow.")
            : (it ? "Clicca l’icona a sinistra dell’indirizzo e consenti la posizione." : "Click the icon left of the address bar and allow Location.");
          const head = it ? "Caffè vicino a te" : "Coffees near you";
          const body = mode === "denied" ? (it ? "La posizione è bloccata per Goccio. " : "Location is turned off for Goccio. ") + how
            : (it ? "Goccio usa la tua posizione per trovare le torrefazioni entro 16 km. Resta sul tuo telefono: non viene mai inviata né salvata." : "Goccio uses your location to find roasters within 10 miles. It stays on your phone: never sent, never saved.");
          ov.setAttribute("aria-label", head); const body_ = body.replace(/ › /g, "\u00a0› ");   /* a step's arrow never starts a line */
          ov.innerHTML = `<div class="loc-box"><p class="loc-h">${head}</p><p class="loc-t">${esc(body_)}</p><div class="loc-b"><button type="button" class="btn loc-go">${mode === "denied" ? (it ? "Riprova" : "Try again") : (it ? "Consenti posizione" : "Allow location")}</button><button type="button" class="btn loc-no">${it ? "Non ora" : "Not now"}</button></div></div>`;
          const close = () => { ov.classList.remove("on"); ov.hidden = true; removeEventListener("keydown", esc_); }, esc_ = (e) => { if (e.key === "Escape") { close(); no(); } };
          ov.querySelector(".loc-go").onclick = () => { close(); go(); }; ov.querySelector(".loc-no").onclick = () => { close(); no(); };
          ov.onclick = (e) => { if (e.target === ov) { close(); no(); } }; addEventListener("keydown", esc_);
          ov.hidden = false; requestAnimationFrame(() => ov.classList.add("on")); ov.querySelector(".loc-go").focus(); };
        const goNear = (b, run) => { const fall = () => { b.removeAttribute("aria-busy"); window.NEAR = { set: new Set(), dist: it ? "16 km" : "10 miles", none: true }; run("near you"); };
          if (!navigator.geolocation) return fall();
          const ask = () => { b.setAttribute("aria-busy", "true");
            navigator.geolocation.getCurrentPosition((p) => nearAt(p.coords.latitude, p.coords.longitude, (q) => { b.removeAttribute("aria-busy"); q ? run(q) : fall(); }),
              (e) => { b.removeAttribute("aria-busy"); if (e && e.code === 1) locSheet("denied", ask, fall); else fall(); }, { timeout: 12000, maximumAge: 600000 }); };
          const q0 = navigator.permissions && navigator.permissions.query ? navigator.permissions.query({ name: "geolocation" }).catch(() => null) : Promise.resolve(null);
          q0.then((st) => { const s0 = st && st.state; if (s0 === "granted") ask(); else locSheet(s0 === "denied" ? "denied" : "prompt", ask, fall); }); };
        tabs.addEventListener("click", (e) => { const b = e.target.closest("button[data-q]"); if (!b) return;
          if (b.dataset.q === "__near" && !b.dataset.q2) return goNear(b, (q) => { b.dataset.q2 = q; b.click(); });
          const q = b.dataset.q === "__near" ? b.dataset.q2 : b.dataset.q, sq = $("shelfQ");
          const wasY = shelfY; if (shelfY) { shelfY = false; fyHold = null; fySave(); try { renderShelfO(); } catch (er) {} }   /* (30/11/2026) For you is a tab now: another tab leaves it */
          try { $("fyPill").setAttribute("aria-pressed", "false"); } catch (er) {}   /* (01/12/2026) its underline goes at once, even when the tab tapped holds the same search (New today after For you drew nothing anew) */
          segs.querySelectorAll("select").forEach((x) => { x.value = ""; show(x); }); a.value = ""; segQ = q;
          /* (02/12/2026) "If I scrolled down and I click Reserve do not scroll all the way up, scroll to sticky horizontal menu": a short list (Reserve is
             one coffee) keeps a screen's height under the tabs, so the page can stay with the tabs stuck under the top bar */
          { const sl = $("shelf"); if (sl) sl.style.minHeight = tabs.classList.contains("stuck") || scrollY > tabs.offsetTop ? `calc(100svh - ${Math.round((document.querySelector(".top") || tabs).getBoundingClientRect().bottom + tabs.offsetHeight)}px)` : ""; }
          if (sq.value !== q) { sq.value = q; $("shelfQx").hidden = !q; shelfAll = false; renderShelf(); } else if (wasY) { shelfAll = false; renderShelf(); } if (q) askBrewer(q); jumpTo($("shelves")); light(); sync();
          b.scrollIntoView({ block: "nearest", inline: "nearest" }); });
        $("shelfQ").addEventListener("input", () => setTimeout(light, 0)); setInterval(light, 1200);
        // goccio.co.uk/#new (the footer's New this week, and the old /new/ page): This week, once the list is in (27/11/2026)
        if (location.hash === "#new") { const w0 = tabs.querySelector('button[data-q="this week"]'), t1 = setInterval(() => { if (!shelf.length || document.documentElement.classList.contains("wait")) return; clearInterval(t1);
          history.replaceState(null, "", location.pathname + location.search); if (w0) w0.click(); }, 150); setTimeout(() => clearInterval(t1), 15000); }
        addEventListener("hashchange", () => { if (location.hash !== "#new") return; history.replaceState(null, "", location.pathname + location.search); const w1 = tabs.querySelector('button[data-q="this week"]'); if (w1) w1.click(); });
        /* (03/12/2026) Map: the world in small dots, an orange dot for each country with roasters on the list, bigger the more there are */
        { const H = document.documentElement, mv = $("mapView"), mt = $("mapTab"); let geo = null, q0 = "", pick = null;
          const fmt = (n) => n.toLocaleString(it ? "it-IT" : "en-GB", { useGrouping: "always" });
          /* (04/12/2026) "Have we lost some countries? Where is China gone?": the map counted the coffees loaded so far, and while only
             today's are in (the first, small part of the list) it showed 37 countries and the US at 42. It now says so, waits, and draws
             again the moment the whole list is in */
          let drawnN = -1;
          setInterval(() => { if (geo && H.classList.contains("map-on") && !shelfPart && shelf.length !== drawnN) draw(); }, 700);
          const draw = () => { if (!geo) return; drawnN = shelfPart ? -1 : shelf.length;
            const by = new Map(); shelf.forEach((r) => { const c = r.roaster_country; if (!c || !geo.cc[c] || !r.roaster) return; (by.get(c) || by.set(c, new Set()).get(c)).add(r.roaster); });
            const rows = [...by].map(([c, set]) => ({ c, n: set.size, name: (it ? geo.it : geo.en)[c] || c, x: geo.cc[c][0], y: geo.cc[c][1] })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
            /* (06/12/2026) "zoomed in, make the blue ones always fit in the map's dot grid, even if slightly off the exact place": each country's
               dot sits on the centre of the nearest land dot, the biggest first; one already taken (small neighbours) moves to the next nearest */
            { const land = new Set(); geo.land.forEach((row, y) => { if (!row) return; row.split(" ").forEach((run) => { const [s0, len] = run.split(".").map(Number); for (let x = s0; x < s0 + len; x++) land.add(x + "," + y); }); });
              const used = new Set();
              rows.forEach((r) => { const fx = Math.floor(r.x), fy = Math.floor(r.y); let best = null, bd = 1e9;
                for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const k = (fx + dx) + "," + (fy + dy); if (used.has(k)) continue;
                  const d = (fx + dx + 0.5 - r.x) ** 2 + (fy + dy + 0.5 - r.y) ** 2 + (land.has(k) ? 0 : 6); if (d < bd) { bd = d; best = [fx + dx, fy + dy]; } }
                if (best) { used.add(best[0] + "," + best[1]); r.x = best[0] + 0.5; r.y = best[1] + 0.5; } }); }
            const total = rows.reduce((a, r) => a + r.n, 0), R = (n) => 0.5 + 0.17 * Math.sqrt(n);
            let d = "", x0 = geo.cols, x1 = 0, y0 = geo.rows, y1 = 0; const rr = 0.3; geo.land.forEach((row, y) => { if (!row) return; y0 = Math.min(y0, y); y1 = Math.max(y1, y); row.split(" ").forEach((run) => { const [s0, len] = run.split(".").map(Number); x0 = Math.min(x0, s0); x1 = Math.max(x1, s0 + len); for (let x = s0; x < s0 + len; x++) d += `M${x + 0.5 - rr} ${y + 0.5}a${rr} ${rr} 0 1 0 ${rr * 2} 0a${rr} ${rr} 0 1 0 ${-rr * 2} 0`; }); });
            const dots = rows.map((r, i) => `<circle class="mp-dot" data-c="${r.c}" cx="${r.x}" cy="${r.y}" r="${R(r.n).toFixed(2)}" tabindex="0" role="button" aria-label="${esc(r.name)}: ${r.n}" style="animation-delay:${(0.25 + Math.min(i, 60) * 0.018).toFixed(3)}s"></circle>`).join("");
            const all = shelfPart || !shelf.length ? (it ? "Carico tutte le torrefazioni…" : "Loading every roaster…") : it ? `<b>${fmt(total)} torrefazioni</b> in ${rows.length} paesi.` : `<b>${fmt(total)} roasters</b> in ${rows.length} countries.`;   /* (03/12/2026) no "Tap a dot", no share of the list: the count only */
            mv.innerHTML = `<p class="mp-say" aria-live="polite">${all}</p><svg viewBox="${x0 - 1} ${y0 + 0.2} ${x1 - x0 + 2} ${y1 - y0 + 0.6}" role="img" aria-label="${it ? "Mappa delle torrefazioni nel mondo" : "World map of roasters"}"><path class="mp-land" d="${d}"/>${dots}</svg>`
              .replace("</svg>", `<circle class="mp-hi" r="0" cx="-9" cy="-9"></circle></svg>`) + `<ol class="mp-list">${rows.map((r, i) => `<li><button type="button" data-c="${r.c}"><span class="mp-r">${String(i + 1).padStart(2, "0")}</span><span class="mp-c">${esc(r.name)}</span><span class="mp-k">${fmt(r.n)}</span></button></li>`).join("")}</ol>`;
            const say = mv.querySelector(".mp-say"), sel = (c) => { pick = c; mv.querySelectorAll(".on").forEach((e) => e.classList.remove("on")); { const hi = mv.querySelector(".mp-hi"); if (hi) hi.classList.remove("on"); }
              mv.querySelectorAll(".mp-cities").forEach((e) => e.remove());
              const r = rows.find((x) => x.c === c); if (!r) { say.innerHTML = all; return; }
              /* (06/12/2026) "if I click the country it shows the cities?": under the country's pill, a pill for each of its cities with
                 roasters, most first; a city's pill searches the list for it */
              if (pinned === c) { const cm = new Map(); shelf.forEach((x) => { if (x.roaster_country !== c || !x.roaster) return; const ct = String(x.roaster_city || "").trim(); if (!ct) return; (cm.get(ct) || cm.set(ct, new Set()).get(ct)).add(x.roaster); });
                const cs = [...cm].map(([ct, set]) => [ct, set.size]).sort((a2, b2) => b2[1] - a2[1] || a2[0].localeCompare(b2[0]));
                const li0 = mv.querySelector(`.mp-list [data-c="${c}"]`); if (cs.length && li0) { const li = document.createElement("li"); li.className = "mp-cities";
                  li.innerHTML = cs.map(([ct, n]) => `<button type="button" class="mp-city" data-city="${esc(ct)}"><span class="mp-c">${esc(typeof cityL === "function" ? cityL(ct) : ct)}</span><span class="mp-k">${fmt(n)}</span></button>`).join("");
                  li0.closest("li").after(li); } }
              mv.querySelectorAll(`.mp-list [data-c="${c}"]`).forEach((e) => e.classList.add("on"));
              /* (03/12/2026) "The hover Europe map needs a look at": the dots never move in the page (moving one replayed its pop and shuffled
                 Europe); a white copy drawn on top marks the one picked */
              const hi = mv.querySelector(".mp-hi"); if (hi) { hi.setAttribute("cx", r.x); hi.setAttribute("cy", r.y); hi.setAttribute("r", (R(r.n) * zs).toFixed(3)); hi.classList.add("on"); }
              say.innerHTML = `<b>${esc(r.name)}:</b> ${fmt(r.n)} ${it ? (r.n === 1 ? "torrefazione" : "torrefazioni") : (r.n === 1 ? "roaster" : "roasters")}.`; };
            /* a tap near a dot counts (a phone's dots are small): the dot whose edge is closest, within three dots' width; the list's rows bring the map back in view */
            /* (03/12/2026) "I will never be able to tap Ireland. Find a cool fix": a tap where dots crowd (Europe) flies the map in, the dots drawn
               smaller so each stands apart (Ireland beside the UK); a tap on the sea, or World, flies back out */
            const sv = mv.querySelector("svg"), full = [x0 - 1, y0 + 0.2, x1 - x0 + 2, y1 - y0 + 0.6]; let vb = full.slice(), zs = 1, zoomed = false, anim = 0, glide = 0, drag = null, dragged = false;
            const pt = (e) => { const b = sv.getBoundingClientRect(), k = vb[2] / b.width; return [vb[0] + (e.clientX - b.left) * k, vb[1] + (e.clientY - b.top) * k]; };
            const setV = (v, s2) => { vb = v; zs = s2; sv.setAttribute("viewBox", v.map((x) => x.toFixed(3)).join(" ")); sv.querySelectorAll(".mp-dot").forEach((c) => { const r = rows.find((x) => x.c === c.dataset.c); if (r) c.setAttribute("r", (R(r.n) * s2).toFixed(3)); });
              const hi = sv.querySelector(".mp-hi"), rp = pick && rows.find((x) => x.c === pick); if (hi && rp) hi.setAttribute("r", (R(rp.n) * s2).toFixed(3)); };
            const fly = (to, s2) => { const from = vb.slice(), s1 = zs, t0 = performance.now(), D = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520; cancelAnimationFrame(anim); cancelAnimationFrame(glide);
              const step = (t) => { const k = D ? Math.min(1, (t - t0) / D) : 1, e2 = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; setV(from.map((v, i) => v + (to[i] - v) * e2), s1 + (s2 - s1) * e2); if (k < 1) anim = requestAnimationFrame(step); };
              anim = requestAnimationFrame(step); };
            const zoomIn = (px, py) => { const f = 3.4, w = full[2] / f, h = full[3] / f, x = Math.min(Math.max(px - w / 2, full[0]), full[0] + full[2] - w), y = Math.min(Math.max(py - h / 2, full[1]), full[1] + full[3] - h);
              zoomed = true; mv.classList.add("mp-zoom"); fly([x, y, w, h], 0.5); };   /* (03/12/2026) zoomed in, the dots grow (0.5 of their size against a map 3.4 times bigger) */
            const zoomOut = () => { zoomed = false; mv.classList.remove("mp-zoom"); fly(full, 1); };
            /* (03/12/2026) "it might come natural to want to scroll the map once it's zoomed in": zoomed in, a finger or the mouse drags the map
               (a sideways trackpad swipe too), it glides a little when let go and stops at the world's edges; a tap still picks a dot, a drag never does */
            { const panTo = (x, y) => setV([Math.min(Math.max(x, full[0]), full[0] + full[2] - vb[2]), Math.min(Math.max(y, full[1]), full[1] + full[3] - vb[3]), vb[2], vb[3]], zs);
              sv.addEventListener("pointerdown", (e) => { if (!zoomed || e.button > 0) return; cancelAnimationFrame(glide); cancelAnimationFrame(anim); const b = sv.getBoundingClientRect();
                drag = { id: e.pointerId, x: e.clientX, y: e.clientY, v0: vb.slice(), k: vb[2] / b.width, t: performance.now(), lx: e.clientX, ly: e.clientY, vx: 0, vy: 0 }; dragged = false; });
              sv.addEventListener("pointermove", (e) => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
                if (!dragged && Math.hypot(dx, dy) < 6) return;
                if (!dragged) { dragged = true; try { sv.setPointerCapture(e.pointerId); } catch (x) {} mv.classList.add("mp-drag"); }
                const now = performance.now(), dt = Math.max(1, now - drag.t); drag.vx = (e.clientX - drag.lx) / dt; drag.vy = (e.clientY - drag.ly) / dt; drag.t = now; drag.lx = e.clientX; drag.ly = e.clientY;
                panTo(drag.v0[0] - dx * drag.k, drag.v0[1] - dy * drag.k); e.preventDefault(); });
              const endDrag = (e) => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; mv.classList.remove("mp-drag");
                if (!dragged || performance.now() - d.t > 80 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;   /* held still before letting go: no glide */
                let vx = d.vx, vy = d.vy, last = performance.now();
                const step = (t) => { const dt = Math.min(48, t - last); last = t; const f = Math.pow(0.94, dt / 16); vx *= f; vy *= f; if (Math.hypot(vx, vy) < 0.02) return;
                  panTo(vb[0] - vx * dt * d.k, vb[1] - vy * dt * d.k); glide = requestAnimationFrame(step); };
                glide = requestAnimationFrame(step); };
              sv.addEventListener("pointerup", endDrag); sv.addEventListener("pointercancel", endDrag);
              /* (04/12/2026) "make it possible to zoom in with two fingers": two fingers on the map zoom it around the point between them,
                 from the whole world to eight times closer, the dots growing more slowly than the map so each stands apart; back at the whole
                 world the map is as it was. One finger still scrolls the page until the map is zoomed */
              { const tp = new Map(); let pin = null;
                const two = () => [...tp.values()].slice(0, 2), mid = (a2, b2) => [(a2.x + b2.x) / 2, (a2.y + b2.y) / 2], dist = (a2, b2) => Math.hypot(a2.x - b2.x, a2.y - b2.y) || 1;
                sv.addEventListener("pointerdown", (e) => { if (e.pointerType !== "touch") return; tp.set(e.pointerId, { x: e.clientX, y: e.clientY });
                  if (tp.size === 2) { const [a2, b2] = two(), b = sv.getBoundingClientRect(), [mx, my] = mid(a2, b2); cancelAnimationFrame(glide); cancelAnimationFrame(anim); drag = null; dragged = true;
                    pin = { d0: dist(a2, b2), v0: vb.slice(), b, fx: (mx - b.left) / b.width, fy: (my - b.top) / b.height }; mv.classList.add("mp-drag"); } }, true);
                sv.addEventListener("pointermove", (e) => { if (!tp.has(e.pointerId)) return; tp.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (!pin || tp.size < 2) return;
                  e.preventDefault(); e.stopImmediatePropagation(); const [a2, b2] = two(), [mx, my] = mid(a2, b2), k = dist(a2, b2) / pin.d0;
                  const w = Math.min(full[2], Math.max(full[2] / 8, pin.v0[2] / k)), h = w * full[3] / full[2], f = full[2] / w;
                  const ax = pin.v0[0] + pin.fx * pin.v0[2], ay = pin.v0[1] + pin.fy * pin.v0[3], fx2 = (mx - pin.b.left) / pin.b.width, fy2 = (my - pin.b.top) / pin.b.height;
                  const x = Math.min(Math.max(ax - fx2 * w, full[0]), full[0] + full[2] - w), y = Math.min(Math.max(ay - fy2 * h, full[1]), full[1] + full[3] - h);
                  setV([x, y, w, h], Math.max(0.3, 1 / Math.sqrt(f))); }, true);
                const up = (e) => { if (!tp.has(e.pointerId)) return; tp.delete(e.pointerId); if (!pin || tp.size >= 2) return; pin = null; mv.classList.remove("mp-drag");
                  if (vb[2] >= full[2] * 0.97) { zoomed = false; mv.classList.remove("mp-zoom"); setV(full.slice(), 1); } else { zoomed = true; mv.classList.add("mp-zoom"); }
                  setTimeout(() => { dragged = false; }, 350); };
                sv.addEventListener("pointerup", up, true); sv.addEventListener("pointercancel", up, true); }
              sv.addEventListener("wheel", (e) => { if (!zoomed || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); cancelAnimationFrame(glide);
                const b = sv.getBoundingClientRect(); panTo(vb[0] + e.deltaX * vb[2] / b.width, vb[1]); }, { passive: false }); }
            const crowd = (px, py) => rows.filter((r) => Math.hypot(r.x - px, r.y - py) < R(r.n) * zs + 1.5).length;
            const near = (e) => { const [px, py] = pt(e);
              let best = null, bd = Infinity; rows.forEach((r) => { const rr2 = R(r.n) * zs, dc = Math.hypot(r.x - px, r.y - py); if (dc > rr2 + 1.5 * (zoomed ? 0.4 : 1)) return; const sc = dc / Math.max(zoomed ? 0.3 : 1, rr2); if (sc < bd) { bd = sc; best = r.c; } }); return best; };
            { const wb = document.createElement("button"); wb.type = "button"; wb.className = "mp-world"; wb.textContent = it ? "Mondo" : "World"; wb.onclick = (e) => { e.stopPropagation(); zoomOut(); sel(pinned = null); }; sv.after(wb); }   /* the dot whose centre is nearest for its size: a small one inside a big one can be picked */
            mv.onclick = (e) => { if (dragged) { dragged = false; if (e.target.closest("svg")) return; }
              { const cb = e.target.closest(".mp-city"); if (cb) { const a = $("askIn"); try { mt.click(); } catch (x) {} a.value = cb.dataset.city; a.dispatchEvent(new Event("input", { bubbles: true })); setTimeout(() => jumpTo($("shelves")), 60); return; } }
              const li = e.target.closest(".mp-list [data-c]"); if (li) { pinned = li.dataset.c === pinned ? null : li.dataset.c; const r0 = pinned && rows.find((x) => x.c === pinned); if (r0) zoomIn(r0.x, r0.y); else if (zoomed) zoomOut(); setTimeout(() => sel(pinned), 0); return; }   /* (06/12/2026) a country's tap shows its cities under it: the page stays on the map; a city's tap goes to the list */
              if (!e.target.closest("svg")) return; const [px, py] = pt(e);
              if (!zoomed && crowd(px, py) >= 2) { zoomIn(px, py); pinned = null; sel(null); return; }   /* crowded: in first, then pick */
              if (!zoomed && !near(e)) { zoomIn(px, py); pinned = null; sel(null); return; }   /* (06/12/2026) "the cursor is a magnifier but it doesn't zoom": a click anywhere on the world zooms in there */
              const c = near(e); if (!c || c === pinned) { if (zoomed) zoomOut(); pinned = null; sel(null); return; }
              /* (03/12/2026) "If I click a country zoom in on it": the map flies to the country picked */
              pinned = c; sel(c); const r1 = rows.find((x) => x.c === c); if (r1) zoomIn(r1.x, r1.y); };
            /* (03/12/2026) "If I am not hovering the map show title only, do not get stuck to the last one hovered": a hover shows a country only
               while the pointer is on it; leaving goes back to the title, or to the country tapped, if one was */
            let mvT = 0, pinned = null; mv.onpointermove = (e) => { if (e.pointerType !== "mouse" || drag) return; const now = performance.now(); if (now - mvT < 40) return; mvT = now;
              const lb = e.target.closest(".mp-list [data-c]"), c = e.target.closest("svg") ? near(e) : lb ? lb.dataset.c : null, want = c || pinned; if (want !== pick) sel(want); };   /* (06/12/2026) a country's pill under the map lights its dot too */
            mv.onpointerleave = (e) => { if (e.pointerType === "mouse" && pick !== pinned) sel(pinned); };
            mv.onkeydown = (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("mp-dot")) { e.preventDefault(); sel(e.target.dataset.c); } };
            if (pick) sel(pick); };
          const off = () => { if (!H.classList.contains("map-on")) return; H.classList.remove("map-on"); mv.hidden = true; mt.setAttribute("aria-pressed", "false"); };
          const on = () => { H.classList.add("map-on"); mv.hidden = false; q0 = $("shelfQ").value; tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === mt)));
            if (geo) draw(); else fetch("/data/map.json").then((x) => x.json()).then((j) => { geo = j; draw(); }).catch(() => {});
            jumpTo($("shelves")); mt.scrollIntoView({ block: "nearest", inline: "nearest" }); };
          window.__mapOff = off;
          if (mt && mv) { mt.addEventListener("click", () => { if (!H.classList.contains("map-on")) return on(); off(); const hb = tabs.querySelector('button[data-q=""]'); if (hb) hb.click(); });   /* (06/12/2026) the kinds row is hidden on the map, so the globe closes it again */
            tabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b !== mt) off(); }, true);
            setInterval(() => { if (H.classList.contains("map-on") && ($("shelfQ").value !== q0 || H.matches(".brew-in, .lv-page, .ro-page"))) off(); }, 400);   /* a search from the bar, a page opened: the map steps aside */
            const hm = () => { if (location.hash !== "#map") return; const t2 = setInterval(() => { if (!shelf.length || H.classList.contains("wait")) return; clearInterval(t2); history.replaceState(null, "", location.pathname + location.search); on(); }, 150); setTimeout(() => clearInterval(t2), 15000); };
            hm(); addEventListener("hashchange", hm); } }
        const pin = () => { const top = document.querySelector(".top"), h = top ? top.getBoundingClientRect().bottom : 49; tabs.classList.toggle("stuck", tabs.getBoundingClientRect().top <= h + 0.5 && scrollY > 10); };
        addEventListener("scroll", pin, { passive: true }); addEventListener("resize", pin); pin(); }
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
      if (document.documentElement.classList.contains("has-q")) { window.__keepQ = true; a.value = ""; delete a.dataset.fy; f.classList.remove("is-done"); a.focus(); sync(); return; }
      a.value = ""; delete a.dataset.fy; const q = $("shelfQ"); q.value = ""; q.dispatchEvent(new Event("input")); sync(); a.dispatchEvent(new Event("blur"));
      setTimeout(() => jumpTo($("shelves")), 60); }, true);
    a.addEventListener("blur", () => setTimeout(() => { if (window.__keepQ && !a.value.trim() && document.activeElement !== a) { window.__keepQ = false; a.value = $("shelfQ").value; sync(); a.dispatchEvent(new Event("blur")); } }, 200));   /* (07/12/2026) the hint hides again for the search put back (it lay over it) */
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
  const loadMore = () => { shelfN += 20; renderShelf(); };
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
