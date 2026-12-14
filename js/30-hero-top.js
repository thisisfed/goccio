  // (13/12/2026) "get rid of old hero and mascot": Goccio over the name, his copy at the foot of the page, his eyes, blinks and moves are
  // gone (none of it was on screen any more); what lived alongside them and still works for everything else stays below
  /* (30/11/2026) a big horizontal menu always shows its picked item at the start of the line: on first showing at once, after a
     tap gliding there from where the line was */
  { const ROWS = '.w-row:is([aria-label="Cup"],.pk-big), #detected .roast-ask.ro-levels, #bagList .bag-rorow.rl .rl-row, #journal #quickTaste .qt-btns', last = new Map();
    const keyOf = (row) => (row.getAttribute("aria-label") || row.className) + "|" + ((row.closest(".item") || {}).dataset || {}).id;
    const sel = (row) => row.querySelector('[aria-selected="true"], [aria-pressed="true"], button.on, button.sel');
    const go = window.__selStart = (row, smooth) => { const o = sel(row); if (!o || !row.clientWidth) return; const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
      const x = Math.max(0, Math.round(row.scrollLeft + o.getBoundingClientRect().left - row.getBoundingClientRect().left - pad)); const k = keyOf(row);
      if (smooth && last.has(k) && Math.abs(last.get(k) - x) > 1) { row.scrollLeft = last.get(k); row.scrollTo({ left: x, behavior: "smooth" }); } else row.scrollLeft = x; last.set(k, x); };
    let tap = 0; document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(ROWS)) tap = performance.now(); }, true);
    /* (08/12/2026) "make this fluider and faster": this ran on every change anywhere in the page (dozens while a coffee opens), measuring
       every row each time; now at most once a frame */
    let allQ = 0; const all = () => { if (!allQ) allQ = requestAnimationFrame(() => { allQ = 0; all0(); }); };
    const all0 = () => document.querySelectorAll(ROWS).forEach((r) => { if (!r.clientWidth) return; if (r.__sel0 && r.__sel0 === (sel(r) || {}).textContent) return; r.__sel0 = (sel(r) || {}).textContent; go(r, performance.now() - tap < 800); });
    new MutationObserver(all).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "aria-pressed", "class", "hidden"] }); all0(); }
  /* (01/12/2026) a roast row pulled past its last level stops there: Dark, the last, sits at the row's start and no further (the k of Dark was cut at the screen's edge) */
  document.addEventListener("scroll", (e) => { const row = e.target; if (!row || !row.matches || !row.matches("#detected .roast-ask.ro-levels, .bag-rorow.rl .rl-row") || !row.clientWidth) return;
    const os = row.querySelectorAll(":scope > .w-opt, :scope > button"), last = os[os.length - 1]; if (!last) return;
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0, cap = Math.max(0, Math.round(row.scrollLeft + last.getBoundingClientRect().left - row.getBoundingClientRect().left - pad));
    if (row.scrollLeft > cap + 1) row.scrollLeft = cap; }, true);
  { let rzT = 0; addEventListener("resize", () => { document.documentElement.classList.add("rz"); clearTimeout(rzT); rzT = setTimeout(() => document.documentElement.classList.remove("rz"), 900); }, { passive: true }); }
  { const ai = $("askIn"), top = document.querySelector(".top"); let offT = 0, raf = 0;
    // the necks: the box's round end to the little Goccio's pill, and that pill to the +, drawn with the same metaball bridge as the + uses
    const NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg"); sv.setAttribute("class", "drop-br ask-br"); sv.setAttribute("aria-hidden", "true");
    const P = [document.createElementNS(NS, "path"), document.createElementNS(NS, "path")]; P.forEach((x) => sv.appendChild(x)); if (top) top.prepend(sv);
    const necks = (merging) => { cancelAnimationFrame(raf); if (!window.__bridge || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const t0 = performance.now(), G = 3.5, gone = [false, false];   /* the + pills snap at 3.5 px too */
      const step = (now) => { const t = now - t0, o = sv.getBoundingClientRect(), box = top.querySelector(".ask-box"), g = $("askGoccio"), pl = $("toolsBtn"); if (!box || !pl) return;
        const pills = [box, g && g.offsetWidth && !g.classList.contains("ag-gone") ? g : null, pl].filter(Boolean);
        [0, 1].forEach((i) => { let d = ""; const A0 = pills[i], B0 = pills[i + 1];
          if (A0 && B0 && !gone[i]) { const A = A0.getBoundingClientRect(), B = B0.getBoundingClientRect(), r = Math.min(A.height, B.height) / 2, gap = B.left - A.right;
            // a gap closing fattens the neck; between two pills that don't move it swells in over time (merging) or thins and snaps (parting)
            const v = gap <= 0 ? 0.5 : gap >= G ? 0 : Math.max(0.06, 0.5 * Math.pow(1 - gap / G, 2 / 3));
            if (!merging && gap >= G && t > 160) gone[i] = true;   // parted: the neck has snapped and stays gone
            if (v > 0 && !gone[i]) d = window.__bridge([A.right - r - o.left, A.top + A.height / 2 - o.top], r, [B.left + B.width / 2 - o.left, B.top + B.height / 2 - o.top], B.height / 2, v); }
          P[i].setAttribute("d", d); });
        if (t < 1300) raf = requestAnimationFrame(step); else P.forEach((x) => x.setAttribute("d", "")); };
      raf = requestAnimationFrame(step); };
    if (ai && top) { ai.addEventListener("focus", () => { clearTimeout(offT); top.classList.remove("ask-off"); top.classList.add("ask-on"); necks(true); });
      ai.addEventListener("blur", () => { if (!top.classList.contains("ask-on")) return; top.classList.remove("ask-on"); top.classList.add("ask-off"); necks(false); clearTimeout(offT); offT = setTimeout(() => top.classList.remove("ask-off"), 1150); }); } }
  // Goccio interrupts at most once a visit (the first-visit fly-in, the big one's hello, its show on landing, the brew offer): the coffee comes first
  window.gdOnce = (k) => { const key = "v60.gdOnce" + (k ? "." + k : ""); try { if (sessionStorage.getItem(key)) return false; sessionStorage.setItem(key, "1"); } catch (e) {} return true; };   // one of each kind a visit: the hello, the brew offer
  window.__v60 = { shelfMatch: (f) => { try { return shelfMatch(f); } catch (e) { return { err: String(e) }; } }, listFind: (f) => { try { return listFind(f); } catch (e) { return { err: String(e) }; } }, shelfMatch0: (f) => { try { return shelfMatch0(f); } catch (e) { return { err: String(e) }; } }, showReview, analyseBeans, decafGuard, parseCoffee, engine, suggest, cupNotes, cardImage, risks, recipeText, BASE, get recipe() { return recipe; }, get shelf() { return shelf; } };

/* (06/12/2026) "Brew something good 8 px to the bottom pill. ALWAYS": the margins above the footer collapse differently in every state
   (list, your bags, a brew open, a search), so the gap is measured and the footer set 8 px under the line, whenever anything moves */
(function () {
  const foot = document.querySelector("footer"); if (!foot) return;
  let base = null, busy = false;
  const fit = () => { busy = false;
    const s = document.querySelector("#coffee > .wb-sign"), f = foot.querySelector(".fcol, details, summary");
    if (base === null) base = parseFloat(getComputedStyle(foot).marginTop) || 0;
    if (!s || !f || !s.offsetHeight || !f.offsetHeight) { foot.style.removeProperty("margin-top"); return; }
    const cur = parseFloat(getComputedStyle(foot).marginTop) || 0, gap = f.getBoundingClientRect().top - s.getBoundingClientRect().bottom;
    if (Math.abs(gap - 8) > 0.5) foot.style.setProperty("margin-top", (cur - (gap - 8)) + "px", "important"); };
  const later = () => { if (!busy) { busy = true; requestAnimationFrame(fit); } };
  try { new ResizeObserver(later).observe(document.body); } catch (e) {}
  try { new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); } catch (e) {}
  addEventListener("resize", later); addEventListener("load", later); try { document.fonts.ready.then(later); } catch (e) {}
  later();
})();
// (06/12/2026) "Use it as a Google of coffees": the home page is Goccio, Ask Goccio and Scan a bag, and under them one search bar. The coffees
// are all still scanned and added daily; the list shows only once someone searches. html.mini-home is the home page with nothing searched
(() => {
  const H = document.documentElement, inp = document.getElementById("askIn"), hd = document.querySelector("header.top"), ctas = document.querySelector(".wm-ctas");
  if (!inp || !hd || !ctas) return;
  const full = (() => { try { return /[?&](list|engine)\b/.test(location.search) || localStorage.getItem("v60.fullList") === "1"; } catch (e) { return false; } })();   // ?list, or the tests: the whole list as before
  const sq = () => (document.getElementById("shelfQ") || {}).value || "";
  const home = () => !full && !sq().trim() && !H.classList.contains("lv-page") && !H.classList.contains("ro-page") &&   /* (07/12/2026) a roaster's page is its coffees, laid out as results */   // (06/12/2026) a page such as Privacy is a page: it scrolls
    !/^\/(coffee|new|health)\//.test(location.pathname);
  // (06/12/2026) "Keep the search bar right in the middle of the page, always": the bar is fixed at the middle of the screen, the hero (Goccio,
  // his name and line) slides so it ends 16 px over the bar, and Ask Goccio lives in the footer, pinned at the bottom
  let hsY = 0, mhDy = 0;
  let svP = null; const svhH = () => { if (!svP) { svP = document.createElement("div"); svP.style.cssText = "position:absolute;left:-9px;top:0;width:1px;height:100svh;visibility:hidden;pointer-events:none"; document.body.appendChild(svP); } return svP.offsetHeight || innerHeight; };
  const place = () => { if (H.classList.contains("mh-typing") || (window.__mhMove && performance.now() - window.__mhMove < 700)) return;   /* (07/12/2026) nothing is measured while the bar is away or on its way: Goccio travels with it */
    const hs = document.querySelector(".hero-sec"), w = Math.min(600, innerWidth - 16), top = Math.round(svhH() / 2 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pill-h")) || 50) / 2);
    H.style.setProperty("--mh-top", top + "px"); H.style.setProperty("--mh-left", Math.round((innerWidth - w) / 2) + "px"); H.style.setProperty("--mh-w", w + "px");
    if (hs) { const tl = [...hs.querySelectorAll(".wm-screen p, .wm-screen h1, .wm-screen svg")].filter((e) => e.offsetParent && !e.closest(".wm-ctas")).reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
      // (06/12/2026) "it shouldn't be moving up and down": only ever moved by what is off by more than a pixel, never reset and re-measured
      // (06/12/2026) "the website gets stuck" (iPhone): measured with no shift on, in the same frame (nothing is painted in between), then
      // shifted once, so no guess is ever built on a guess and nothing can run away
      hs.style.transform = "none"; hsY = 0; }   // (06/12/2026) the name is gone from the home page: the hero no longer moves, Goccio alone is placed
    if (!H.classList.contains("mh-ready") && document.fonts && document.fonts.status === "loaded") requestAnimationFrame(() => H.classList.add("mh-ready")); };
  // (07/12/2026) "search results 8 px from the top bar" and "the line 8 px from the bar's bottom line": both measured from the bar as drawn,
  // not worked out from numbers that differ from screen to screen
  const gaps = () => { const bar = inp.getBoundingClientRect(); if (!bar.height) return;
    if (H.classList.contains("has-q") && scrollY < 2) { const sh = document.getElementById("shelves"), f = sh && [...sh.children].find((e) => !e.hidden && e.getBoundingClientRect().height > 0);
      if (f) { const d = bar.bottom + 8 - f.getBoundingClientRect().top; if (Math.abs(d) > .5) { const v = Math.max(0, (parseFloat(getComputedStyle(sh).paddingTop) || 0) + d) + "px"; H.style.setProperty("--q-pad", v); try { const o = JSON.parse(localStorage.getItem("v60.qPad") || "{}"); o[innerWidth >= 700 ? "w" : "n"] = v; localStorage.setItem("v60.qPad", JSON.stringify(o)); } catch (e) {} } } }
    if (H.classList.contains("mini-home") && !H.classList.contains("mh-typing") && performance.now() - (window.__mhMove || 0) > 600) { const hs = document.querySelector(".hero-sec"), t = Math.round((bar.bottom - (hs ? hs.getBoundingClientRect().top : 0) + 16) * 2) / 2 + "px"; if (H.style.getPropertyValue("--mh-tag") !== t) H.style.setProperty("--mh-tag", t); } };
  // (07/12/2026) "the last coffee, no need to scroll this far": a page that scrolls ends with just the room the pinned links take, plus 8 px
  const linksRoom = () => { if (H.classList.contains("mini-home")) return; const l = document.querySelector("footer p.foot-links"); if (!l || !l.offsetHeight) return;
    const rm = Math.round(innerHeight - l.getBoundingClientRect().top - 16 + 8) + "px"; if (H.style.getPropertyValue("--links-room") !== rm) H.style.setProperty("--links-room", rm); };
  const check = () => { try { gaps(); linksRoom(); } catch (e) {} H.classList.toggle("has-q", !full && (!!sq().trim() || H.classList.contains("ro-page")) && !/^\/(coffee|new|health)\//.test(location.pathname)); const m = home(); if (m !== H.classList.contains("mini-home")) { H.classList.toggle("mini-home", m); { const hd = document.getElementById("heroDrop"); if (hd && hd.__agChk) requestAnimationFrame(hd.__agChk); } if (!m) { H.classList.add("mini-was"); const hs = document.querySelector(".hero-sec"); if (hs) hs.style.transform = ""; hsY = 0; }
      /* (08/12/2026) "I just went back home with the back arrow and I saw this" (Goccio over the search bar): the window had changed size while the
         results were up, so he was sized and placed while hidden (nothing to measure). Back home, he is sized and placed afresh, now that he
         can be measured, and once more when the page has settled */
      else { const again = () => { try { if (!H.classList.contains("mini-home")) return; window.__wmFit && window.__wmFit(); window.__wmW && window.__wmW(); window.__heroPlace && window.__heroPlace(); } catch (e) {} place(); }; again(); requestAnimationFrame(again); setTimeout(again, 350); setTimeout(again, 900); } } if (m) place(); };
  { const fl = document.querySelector("footer .foot-links"); if (fl && !document.getElementById("footAsk")) {   /* (12/12/2026) "Remove Ask Goccio from the footer": the G at the top asks */ const b = document.createElement("button"); b.type = "button"; b.id = "footAsk"; b.className = "foot-ask"; b.style.setProperty("color", "var(--hl-t)", "important");   /* (06/12/2026) "Ask Goccio in the accent colour" */ b.textContent = "Ask Goccio";
      b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); const g = document.getElementById("wmFind"); if (g) setTimeout(() => g.click(), 0); }); b.hidden = true; b.style.setProperty("display", "none", "important"); fl.append(b);   /* (12/12/2026) "Remove Ask Goccio from the footer": kept out of sight (other code looks for #footAsk); the G at the top asks */
      // (06/12/2026) "New this week": the coffees the daily scan added in the last seven days, as the results page; first in the footer
      if (!document.getElementById("footWeek")) { const it = (document.documentElement.lang || "").startsWith("it"), a = document.createElement("a"); a.href = "#"; a.id = "footWeek"; a.textContent = it ? "Nuovi questa settimana" : "New this week";
        a.addEventListener("click", (e) => { e.preventDefault(); window.__noRecent = true; inp.value = it ? "Questa settimana" : "New this week"; inp.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("askForm").requestSubmit(); inp.blur(); }); fl.prepend(a); }
      /* (09/12/2026) "Journal still needs to be visible somewhere": off the home page's bar, it is a link in the footer, after New this week,
         once there is a brew in it */
      if (!document.getElementById("footJr")) { const it = (document.documentElement.lang || "").startsWith("it"), j = document.createElement("a"); j.href = "#journal"; j.id = "footJr"; j.textContent = it ? "Diario" : "Journal";
        const wk = document.getElementById("footWeek"); if (wk) wk.after(j); else fl.prepend(j);
        const show = () => { let n = 0; try { n = typeof journal !== "undefined" && Array.isArray(journal) ? journal.length : 0; } catch (e) {} if (j.hidden !== !n) j.hidden = !n; }; show(); setInterval(show, 1000); } } }
  let rzT = 0, rzR = 0; const follow = () => { check(); if (performance.now() < rzT) rzR = requestAnimationFrame(follow); else rzR = 0; };
  // (07/12/2026) the first coffee lands 8 px under the bar from the first frame, not a beat later: the gap is set as the results are drawn
  { const now = () => { check(); requestAnimationFrame(() => { check(); requestAnimationFrame(check); }); }; document.getElementById("askForm").addEventListener("submit", () => setTimeout(now, 0));
    const sh0 = document.getElementById("shelf"); if (sh0) new MutationObserver(now).observe(sh0, { childList: true }); }
  inp.addEventListener("input", check); addEventListener("resize", () => { rzT = performance.now() + 700; if (!rzR) rzR = requestAnimationFrame(follow); }); addEventListener("load", check); setInterval(check, 400); check();   // (06/12/2026) "smooth resizing": placed on every frame while the window changes, and a little after
  try { document.fonts.ready.then(() => { check(); setTimeout(() => H.classList.add("mh-ready"), 60); }); } catch (e) {} setTimeout(() => H.classList.add("mh-ready"), 2500);   // shown once in place, at the latest after 2.5 s
})();

// (06/12/2026) "When I search, give me hints before changing page": as on Google, typing shows hints under the box (roasters whose name starts
// as typed, then coffees), and the page changes only on Enter or a tap on a hint. Built from the coffee list the page already holds
(() => {
  const inp = document.getElementById("askIn"), bx = inp && inp.closest(".ask-box"); if (!bx) return;
  const el = document.createElement("div"); el.className = "ask-hints"; el.hidden = true; el.setAttribute("role", "listbox"); bx.appendChild(el);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const fold = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  /* (07/12/2026) folded words kept, so a keystroke never folds 33,000 roasters, names and notes again */
  const foldC = new Map(); const fz = (t) => { const k = String(t || ""); let v = foldC.get(k); if (v === undefined) { v = fold(k); if (foldC.size < 200000) foldC.set(k, v); } return v; };
  const bold = (t, q) => { const f = fold(t), i = f.search(new RegExp("(^|[^a-z0-9])" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))); if (i < 0) return esc(t); const j = i + (f[i] === q[0] ? 0 : 1);
    return esc(t.slice(0, j)) + "<b>" + esc(t.slice(j, j + q.length)) + "</b>" + esc(t.slice(j + q.length)); };
  let cur = -1;
  const nmC = new WeakMap(); let nmSrc = null, nmI = 0;
  /* (08/12/2026) "the menu feels not smooth at all": this ran without end. Working out 33,000 shown names takes a slow computer the best
     part of a minute, in slices of up to 50 ms, and it started over each time the list was read again, so the page was busy two thirds of
     the time, whatever you were doing. The names are only for the search bar's hints, so they are worked out only while the bar is in use,
     in slices of 6 ms at most, picked up where they were left */
  let nmOn = false;
  const nmFill = (all) => { if (nmSrc !== all) { nmSrc = all; nmI = 0; } if (nmOn || nmI >= all.length) return; nmOn = true;
    const step = (dl) => { if (nmSrc !== all || document.activeElement !== inp) { nmOn = false; return; } const end = performance.now() + 6;
      while (nmI < all.length && performance.now() < end && (!dl || dl.timeRemaining() > 1)) { const r = all[nmI++];
        if (!nmC.has(r)) { let n = null; try { n = typeof shownName === "function" ? shownName(r) : null; } catch (e) {} nmC.set(r, n || r.name); } }
      if (nmI < all.length) (window.requestIdleCallback ? requestIdleCallback(step, { timeout: 300 }) : setTimeout(step, 16)); else nmOn = false; };
    (window.requestIdleCallback ? requestIdleCallback(step, { timeout: 300 }) : setTimeout(step, 16)); };
  /* (09/12/2026) "if I click the search bar in New today the text disappears and it works like it's virgin": New today, This week and For you
     are a view, not a search. Tapped, the words stay, selected, so typing replaces them; the hints are the box's own, never "Nothing for New today" */
  const KIND = /^(?:new (?:today|yesterday)|(?:new )?this week|for you|nuovi (?:oggi|ieri)|questa settimana|per te)$/i;
  inp.addEventListener("focus", () => { if (KIND.test(inp.value.trim())) setTimeout(() => { try { if (document.activeElement === inp) inp.select(); } catch (e) {} }, 0); });
  const draw = () => { const q = KIND.test(inp.value.trim()) ? "" : fold(inp.value.trim()); cur = -1;
    /* (09/12/2026) type first: what a bag says ("Natural Ethiopia, light roast") goes to Goccio on Enter, so no coffee hints pull it to the list */
    if (window.__bagLike && window.__bagLike(inp.value.trim())) { el.hidden = true; return; }
    const all = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [];
    if (!document.documentElement.classList.contains("mini-home") && !document.documentElement.classList.contains("has-q")) { el.hidden = true; return; }   /* (07/12/2026) the hints on the results page too, typing again after x */
    // (06/12/2026) "remember what I searched": with the box empty, the last searches, each with an x to forget it
    if (!q) { const rc = (() => { try { return JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); } catch (e) { return []; } })().filter((t) => t && t.trim() && !/^(?:new )?this week$|^questa settimana$/i.test(t.trim())).slice(0, 6);
      /* (07/12/2026) "add For you and Rare": with the box empty, today's rare pick and (once it knows your taste) your top pick sit over your
         searches, each a coffee with its roaster under it, in the same rows and pictograms as the typed hints */
      const it0 = LANG === "it", IC0 = (d) => `<svg class="ah-ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
      const nmE = (r) => { try { return (typeof shownName === "function" && shownName(r)) || r.name; } catch (e) { return r.name; } };
      let fy = null, rare = null;
      try { if (typeof fyReady === "function" && fyReady() && typeof forYou === "function") { const m = forYou(); if (m && m.size) fy = [...m.keys()][0]; } } catch (e) {}
      try { if (typeof goccioDrop === "function") { const d = goccioDrop(); rare = d && d.r; } } catch (e) {}
      if (rare && fy && rare === fy) fy = null;
      /* (07/12/2026) "number 2": with nothing learned yet (a first visit), three of today's new coffees come under Rare today, so the first tap shows real coffees */
      let fresh = [];
      if (!fy) { try { const sh = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [], c = new Date(), dd = (k) => { const x = new Date(c); x.setDate(x.getDate() - k); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
          for (let k = 0; k < 7 && !fresh.length; k++) { const day = dd(k), seenR = new Set(); for (const r of sh) { if (fresh.length >= 3) break; if (r.found !== day || r === rare || seenR.has(r.roaster) || !r.notes || !r.notes.length) continue; seenR.add(r.roaster); fresh.push(r); } }
        } catch (e) {} }
      const row = (r, ic, qq) => `<button type="button" class="ah ah-g ah-co" data-q="${esc(qq)}"${qq === r.roaster + " " + nmE(r) && r.url ? ` data-one="${esc(r.url)}"` : ""}>${ic}<span class="ah-2"><span class="ah-t">${esc(nmE(r))}</span><span class="ah-r">${esc(r.roaster)}</span></span></button>`;
      /* (07/12/2026) "Brew again": the coffee you brewed last (in the last two weeks, still on the list) is the first row; one tap opens its recipe */
      let again = null; try { const e = (JSON.parse(localStorage.getItem("v60.log") || "[]") || []).find((x) => x && x.bag && x.bag.name); const sh = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [];
        if (e && Date.now() - Date.parse(e.at || 0) < 14 * 864e5) again = sh.find((r) => (e.bag.url && r.url === e.bag.url) || (r.roaster === e.bag.roaster && r.name === e.bag.name)) || null; } catch (e) {}
      const againH = again ? `<div class="ah-h">${it0 ? "Prepara di nuovo" : "Brew again"}</div>` + `<button type="button" class="ah ah-g ah-co" data-q="${esc(again.roaster + " " + nmE(again))}" data-brew="${esc(again.url || "")}">${IC0('<path d="M13 8a5 5 0 1 1-1.5-3.5"/><path d="M13 2.5v3h-3"/>')}<span class="ah-2"><span class="ah-t">${esc(nmE(again))}</span><span class="ah-r">${esc(again.roaster)}</span></span></button>` : "";
      /* (07/12/2026) "no dead ends": before it knows your taste, For you says how it learns instead of being missing */
      const fyTeach = !fy ? `<div class="ah-h">${it0 ? "Per te" : "For you"}</div><div class="ah-teach">${(() => { const n = Math.min(2, ((window.__fyInfo && window.__fyInfo()) || {}).n || 0);   /* (09/12/2026) what teaches it now: buying, brewing, coming back */
        return it0 ? `Compra, prepara o riapri 3 caffè e Goccio impara i tuoi gusti${n ? ` (${n} su 3 finora)` : ""}.` : `Buy, brew or come back to 3 coffees and Goccio learns your taste${n ? ` (${n} of 3 so far)` : ""}.`; })()}</div>` : "";
      const top = againH + fyTeach + (fy ? `<div class="ah-h">${it0 ? "Per te" : "For you"}</div>` + row(fy, IC0('<path d="M8 2.2l1.7 3.6 3.9.5-2.9 2.7.8 3.9L8 11l-3.5 1.9.8-3.9-2.9-2.7 3.9-.5z"/>'), fy.roaster + " " + nmE(fy)) : "")
        + (rare ? `<div class="ah-h">${it0 ? "Raro di oggi" : "Rare today"}</div>` + row(rare, IC0('<path d="M4.5 2.5h7L14 6l-6 7.5L2 6z"/><path d="M2 6h12M6.5 2.5 5.5 6 8 13.5 10.5 6l-1-3.5"/>'), it0 ? "Raro di oggi" : "Rare today") : "")
        + (fresh.length ? `<div class="ah-h">${it0 ? "Nuovi oggi" : "New today"}</div>` + fresh.map((r) => row(r, IC0('<path d="M8 2v4M8 10v4M2 8h4M10 8h4"/>'), r.roaster + " " + nmE(r))).join("") : "");
      /* (08/12/2026) "when I am in the roaster page make hints relative to that roaster": on a roaster's page the box shows that roaster's
         coffees, then searches made of its own words (its most used notes, its origins, its processes), each of which finds something there */
      if (typeof shelfRo !== "undefined" && shelfRo && typeof shelf !== "undefined" && Array.isArray(shelf)) {
        const mine = shelf.filter((r) => r.roaster === shelfRo);
        if (mine.length) {
          const cnt = (arr) => { const m = new Map(); arr.forEach((x) => { const k = String(x || "").trim(); if (k && k.length < 28) m.set(k, (m.get(k) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]); };
          const VAGUE = /^(fruity|fruit|sweet|floral|nutty|chocolatey|chocolaty|spicy|juicy|clean|balanced|bright|smooth|complex|rich|round|delicate|vibrant|silky|creamy|light|medium|dark)$/i;
          const tr = [...cnt(mine.flatMap((r) => (r.notes || []).slice(0, 3))).filter((n) => !VAGUE.test(n)).slice(0, 4), ...cnt(mine.map((r) => String(r.origin || "").split(/,|\//)[0])).slice(0, 2), ...cnt(mine.map((r) => r.process)).slice(0, 2)]
            .filter((t, i, A) => t && A.findIndex((x) => fold(x) === fold(t)) === i).slice(0, 8);
          const I_TRY0 = IC0('<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/>'), I_BEAN = IC0('<ellipse cx="8" cy="8" rx="4.2" ry="6" transform="rotate(35 8 8)"/><path d="M6 12.5c1.5-2 1-4.5 2-6s2-2.5 2.2-3.5"/>');
          el.innerHTML = `<div class="ah-h">${it0 ? `Caffè di ${esc(shelfRo)}` : `${esc(shelfRo)} coffees`}</div>` + mine.slice(0, 5).map((r) => `<button type="button" class="ah ah-g ah-co" data-q="${esc(nmE(r))}">${I_BEAN}<span class="ah-2"><span class="ah-t">${esc(nmE(r))}</span><span class="ah-r">${esc([String(r.origin || "").split(/,|\//)[0].trim(), r.process].filter(Boolean).join(", "))}</span></span></button>`).join("")   /* under each, where it is from and how it was processed: the roaster is already the page */
            + (tr.length ? `<div class="ah-h">${it0 ? "Prova" : "Try"}</div>` + tr.map((t) => `<button type="button" class="ah ah-g" data-q="${esc(t)}">${I_TRY0}<span class="ah-t">${esc(t)}</span></button>`).join("") : "");
          el.hidden = false; fitH(); return; } }
      const TRY = it0 ? ["Fruttato, sotto £15", "Floreale ed etiope", "Gesha", "Naturale dall'Etiopia", "Decaffeinato", "Torrefatto a Londra", "Anaerobico", "Cioccolatoso e nocciolato", "Kenya lavato", "Novità della settimana"]
        : ["Fruity, under £15", "Floral and Ethiopian", "Gesha", "Natural Ethiopia", "Decaf", "Roasted in London", "Anaerobic", "Chocolatey and nutty", "Washed Kenya", "New this week"];
      const TRY1 = new Date().getMonth() === 11 ? [it0 ? "Natale" : "Christmas", ...TRY] : TRY;   /* (07/12/2026) the seasonal try moved here from the bar, first in December */
      const seenT = new Set(rc.map((t) => fold(t))), tries = TRY1.filter((t) => !seenT.has(fold(t))).slice(0, Math.max(4, 10 - rc.length));
      const I_TRY = IC0('<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/>');
      const tryH = `<div class="ah-h">${it0 ? "Prova" : "Try"}</div>` + tries.map((t) => `<button type="button" class="ah ah-g" data-q="${esc(t)}">${I_TRY}<span class="ah-t">${esc(t)}</span></button>`).join("");
      el.innerHTML = top + (rc.length && top ? `<div class="ah-h">${it0 ? "Recenti" : "Recent"}</div>` : "") + rc.map((t) => `<button type="button" class="ah ah-rc" data-q="${esc(t)}"><svg class="ah-clock ah-ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 4.8V8l2.2 1.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="ah-t">${esc(t)}</span><span class="ah-x" role="button" data-forget="${esc(t)}" aria-label="Forget this search"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span></button>`).join("") + tryH;
      el.hidden = false; fitH(); return; }
    if (q.length < 2 || !all.length) { el.hidden = true; return; }
    const at = new RegExp("(^|[^a-z0-9])" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    /* (07/12/2026) the list folded once (roasters counted, each coffee's notes in one line), so a keystroke only runs the pattern over it */
    if (draw.ixSrc !== all) { draw.ixSrc = all; const rc0 = new Map(); draw.nt = new Array(all.length); draw.nf = new Array(all.length); draw.nn = new Array(all.length);
      all.forEach((r, i) => { const k = r.roaster || ""; const e = rc0.get(k); if (e) e[1]++; else rc0.set(k, [fold(k), 1]); draw.nt[i] = (Array.isArray(r.notes) ? r.notes : []).map((t) => fold(t || "")).join(" | "); }); draw.ro = [...rc0]; }
    const ros = new Map(); for (const [name, [f, c]] of draw.ro) if (at.test(f)) ros.set(name, c);
    /* (08/12/2026) "add these research features to the homepage search bar and delete the A/Z page": a town or a country typed shows the
       roasters there, A to Z as the old list had them, and a last row for every coffee roasted there */
    if (draw.plSrc !== all) { draw.plSrc = all; const pm = new Map();
      let dnL = null, dnE = null; try { dnL = new Intl.DisplayNames([LANG === "it" ? "it" : "en"], { type: "region" }); dnE = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
      const cn = new Map(), ccName = (cc) => { if (!cn.has(cc)) { let a = [], d = ""; try { d = dnL ? dnL.of(cc) : ""; a = [d, dnE ? dnE.of(cc) : ""]; } catch (e) {} if (cc === "GB") a.push("UK"); if (cc === "US") a.push("USA"); cn.set(cc, [d || cc, a.filter(Boolean)]); } return cn.get(cc); };
      for (const r of all) { if (r.sponsored) continue; const cc = /^[A-Z]{2}$/.test(String(r.roaster_country || "")) ? ccName(r.roaster_country) : null;
        const pls = [[r.roaster_city, r.roaster_city], [r.roaster_nation, r.roaster_nation], ...(cc ? cc[1].map((x) => [x, cc[0]]) : [])];
        const sk = new Set(); for (const [key, pl] of pls) { if (!key) continue; const k = fold(key); if (sk.has(k)) continue; sk.add(k); let e = pm.get(k); if (!e) pm.set(k, e = { n: String(pl), ro: new Map() }); if (!e.ro.has(r.roaster)) e.ro.set(r.roaster, 0); e.ro.set(r.roaster, e.ro.get(r.roaster) + 1); } }
      draw.pl = pm; }
    const plc = (() => { if (q.length < 3) return null; let best = null; for (const [k, e] of draw.pl) { if (!(k === q || k.startsWith(q))) continue; if (!best || (k === q) > (best.k === q) || ((k === q) === (best.k === q) && e.ro.size > best.e.ro.size)) best = { k, e }; } return best && best.e; })();
    const rs = [...ros].sort((a, b) => (fold(a[0]).startsWith(q) ? 0 : 1) - (fold(b[0]).startsWith(q) ? 0 : 1) || b[1] - a[1]).slice(0, 3);   // (06/12/2026) hints: 10 at most, roasters (up to 3) then coffees
    // (06/12/2026) "hints match the names that appear on the website, nothing else": a coffee's name as its card shows it (shownName), not the shop's full title
    // (06/12/2026) "type one letter and get stuck": the shown names are worked out once, a few hundred at a time when the phone is idle,
    // never 33,000 on a keystroke; until a coffee's is ready its own name stands in
    const nm = (r) => nmC.get(r) ?? r.name; nmFill(all);
    const seen = new Set(), cs = [];
    const nf = (i, n) => { if (draw.nn[i] !== n) { draw.nn[i] = n; draw.nf[i] = fold(n); } return draw.nf[i]; };
    for (let i = 0; i < all.length; i++) { if (rs.length + cs.length >= 10) break; const r = all[i], n = nm(r);
      if (!(at.test(nf(i, n)) || (ros.has(r.roaster) && rs.some((x) => x[0] === r.roaster)))) continue; const k = r.roaster + "|" + n; if (seen.has(k)) continue; seen.add(k); cs.push(r); }
    /* (07/12/2026) "shouldn't the hints suggest a note too?": a tasting note that starts as typed comes first, with how many coffees have it */
    const note = (() => { if (q.length < 3) return null; const nw = q.replace(/[^a-z0-9 ]/g, ""); if (!nw) return null; const rx = new RegExp("(?:^|[^a-z])(" + nw + "[a-z]*)"); let n = 0, word = "";   /* (07/12/2026) one pattern for all, not one built per note: that alone was most of a keystroke */
      for (let i = 0; i < all.length; i++) { const m = rx.exec(draw.nt[i]); if (m) { n++; if (!word || m[1].length < word.length) word = m[1]; } }
      return n >= 3 ? { w: word, n } : null; })();
    /* (07/12/2026) "not clear which is a roastery and which a coffee": the hints in groups, each under its own small label and each kind with
       its own pictogram (all drawn alike: 16 px box, 1.8 stroke, as the clock and the magnifying glass); a coffee has its roaster under its
       name; a roaster's own coffees come under "Coffees from …". Everything in one type size. Searches made before that match come first */
    const it = LANG === "it", IC = (d) => `<svg class="ah-ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const I_CLOCK = IC('<circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2.2 1.6"/>'), I_RO = IC('<path d="M2.5 7 8 2.5 13.500 7v6.500h-11z"/><path d="M6.500 13.500V10h3v3.500"/>'), I_CO = IC('<path d="M8 2c2.600 2.800 4.200 4.900 4.200 7.100a4.200 4.200 0 0 1-8.400 0C3.800 6.900 5.400 4.800 8 2z"/>'), I_NOTE = IC('<circle cx="5" cy="11" r="2.500"/><circle cx="11.200" cy="10.200" r="2.500"/><path d="M5.600 8.600C6.200 5.600 8 3.600 11 2.500c.3 2-.1 3.800.1 5.200"/>');
    const head = (t) => `<div class="ah-h">${esc(t)}</div>`;
    const rcM = (() => { try { return JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); } catch (e) { return []; } })().filter((t) => t && at.test(fold(t)) && !rs.some((x) => fold(x[0]) === fold(t))).slice(0, 2);
    /* (07/12/2026) "the dead-end hint inside the hint box": when nothing matches as you type, the box says so and offers the nearest things
       the list has (a roaster, origin, variety or note spelled close to it), Google's "did you mean", before you even search */
    if (!rs.length && !cs.length && !note && !rcM.length && !plc) {
      if (q.length < 3) { el.hidden = true; return; }
      /* worked out only once typing pauses (it reads the whole list): never on each key */
      clearTimeout(draw.nT); const q1 = inp.value; draw.nT = setTimeout(() => { if (inp.value !== q1 || document.activeElement !== inp) return;
        /* (07/12/2026) a coffee no longer sold, from the archive, before "did you mean" */
        if (window.__archiveFind) window.__archiveFind(q1).then((old) => { if (inp.value !== q1 || document.activeElement !== inp) return; if (old.length) { el.innerHTML = oldH(old, q); el.hidden = false; fitH(); } else near0(); }).catch(near0); else near0(); }, 280); return; }
    function near0() { const q = fold(inp.value.trim()), all = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [], it = LANG === "it", IC = (d) => `<svg class="ah-ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
      if (draw.tSrc !== all) { draw.tSrc = all; draw.terms = new Map(); for (const r of all) [r.roaster, ...String(r.origin || "").split(/\s*\/\s*/), r.variety && String(r.variety).split(",")[0], ...(Array.isArray(r.notes) ? r.notes.slice(0, 3) : [])].forEach((t) => { if (!t) return; const k = fold(String(t)); if (k.length >= 3 && k.length <= 28 && !draw.terms.has(k)) draw.terms.set(k, String(t).trim()); }); }
      const lev = (a, b) => { if (Math.abs(a.length - b.length) > 3) return 9; const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let pr = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, pr + (a[i - 1] === b[j - 1] ? 0 : 1)); pr = t; } } return d[b.length]; };
      const ws = q.split(/\s+/).filter((w) => w.length >= 3), lim = Math.max(1, Math.min(3, Math.round((ws[0] || "").length / 3))), near = [];
      for (const [k, t] of draw.terms) { let best = 9; for (const w of ws) for (const kw of k.split(/\s+/)) { const dd = lev(w, kw.slice(0, w.length + 2)); if (dd < best) best = dd; } if (best <= lim) near.push([best, t]); }
      near.sort((a, b) => a[0] - b[0] || a[1].length - b[1].length); const pick = [...new Set(near.map((x) => x[1]))].slice(0, 4);
      const I_TRY0 = IC('<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/>');
      el.innerHTML = `<div class="ah-h">${it ? `Niente per “${esc(inp.value.trim())}”.` : `Nothing for “${esc(inp.value.trim())}”.`}${pick.length ? (it ? " Forse cercavi:" : " Did you mean:") : ""}</div>` + pick.map((t) => `<button type="button" class="ah ah-g" data-q="${esc(t)}">${I_TRY0}<span class="ah-t">${esc(t)}</span></button>`).join("");
      el.hidden = false; fitH(); return; }
    const top = rs[0] && rs[0][0], own = top ? cs.filter((r) => r.roaster === top && !at.test(fold(nm(r)))) : [], named = cs.filter((r) => at.test(fold(nm(r))));
    const plR = plc ? [...plc.ro.keys()].filter((n) => !rs.some((x) => x[0] === n)).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })).slice(0, 4) : [];
    let room = 8 - rcM.length - rs.length - (note ? 1 : 0) - (plc ? plR.length + 1 : 0); const nA = named.slice(0, Math.max(0, Math.min(5, own.length ? Math.ceil(room * .5) : room))); room -= nA.length; const oA = own.slice(0, Math.max(0, Math.min(4, room)));   /* eight rows at most: what fits over a phone's keyboard */
    el.innerHTML = (rcM.length ? head(it ? "Recenti" : "Recent") + rcM.map((t) => `<button type="button" class="ah ah-g" data-q="${esc(t)}">${I_CLOCK}<span class="ah-t">${bold(t, q)}</span></button>`).join("") : "")
      + (rs.length ? head(it ? (rs.length > 1 ? "Torrefazioni" : "Torrefazione") : rs.length > 1 ? "Roasters" : "Roaster") + rs.map(([n, c]) => `<button type="button" class="ah ah-g ah-ro" data-q="${esc(n)}">${I_RO}<span class="ah-t">${bold(n, q)}</span><span class="ah-s">${c} ${it ? "caffè" : c === 1 ? "coffee" : "coffees"} ›</span></button>`).join("") : "")
      + (plc ? head(it ? `Torrefazioni a ${plc.n}` : `Roasters in ${plc.n}`) + plR.map((n) => `<button type="button" class="ah ah-g ah-ro" data-q="${esc(n)}">${I_RO}<span class="ah-t">${esc(n)}</span><span class="ah-s">${plc.ro.get(n)} ${it ? "caffè" : plc.ro.get(n) === 1 ? "coffee" : "coffees"}</span></button>`).join("")
        + `<button type="button" class="ah ah-g" data-q="${esc((it ? "Torrefatto a " : "Roasted in ") + plc.n)}">${I_CO}<span class="ah-t">${it ? `Tutti i caffè torrefatti a ${esc(plc.n)}` : `Every coffee roasted in ${esc(plc.n)}`}</span><span class="ah-s">${plc.ro.size} ${it ? "torrefazioni" : plc.ro.size === 1 ? "roaster" : "roasters"}</span></button>` : "")
      + (note ? head(it ? "Sa di" : "Tastes like") + `<button type="button" class="ah ah-g ah-note" data-q="${esc(note.w)} notes">${I_NOTE}<span class="ah-t">${bold(note.w.charAt(0).toUpperCase() + note.w.slice(1), q)}</span><span class="ah-s">${note.n.toLocaleString("en-GB")} ${it ? "caffè" : "coffees"}</span></button>` : "")
      + (nA.length ? head(it ? "Caffè" : "Coffees") + nA.map((r) => `<button type="button" class="ah ah-g ah-co" data-q="${esc(r.roaster + " " + nm(r))}">${I_CO}<span class="ah-2"><span class="ah-t">${bold(nm(r), q)}</span><span class="ah-r">${esc(r.roaster)}</span></span></button>`).join("") : "")
      + (oA.length ? head((it ? "Caffè di " : "Coffees from ") + top) + oA.map((r) => `<button type="button" class="ah ah-g" data-q="${esc(r.roaster + " " + nm(r))}">${I_CO}<span class="ah-t">${esc(nm(r))}</span></button>`).join("") : "");
    el.hidden = false; fitH();
    /* (07/12/2026) "people type a coffee they have that isn't online any more": with few coffees on sale by that name, the archive's under them */
    if (nA.length < 3 && q.length >= 3 && window.__archiveFind) { const q1 = inp.value; clearTimeout(draw.oT); draw.oT = setTimeout(() => window.__archiveFind(q1).then((old) => {
      if (inp.value !== q1 || el.hidden) return; const seenO = new Set(cs.map((r) => (r.roaster + "|" + nm(r)).toLowerCase())); old = old.filter((x) => !seenO.has((x.roaster + "|" + x.name).toLowerCase()));
      if (old.length) { el.insertAdjacentHTML("beforeend", oldH(old.slice(0, Math.max(2, 8 - el.querySelectorAll(".ah").length)), q)); fitH(); } }).catch(() => {}), 160); } };
  /* the archive's coffees in the hints: name, then its roaster and the day it was last sold. A tap opens its recipe */
  let OLD = [];
  const oldH = (list, q) => { const it = LANG === "it"; OLD = list; const I_OLD = `<svg class="ah-ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5h11v2h-11z"/><path d="M3.5 6.5v7h9v-7M6.5 9h3"/></svg>`;
    return `<div class="ah-h">${it ? "Non più in vendita" : "No longer sold"}</div>` + list.map((x, i) => { const d = window.__archiveUntil ? window.__archiveUntil(x) : "";
      const sub = x.roaster + (d ? (it ? `, in vendita fino al ${d}` : `, sold until ${d}`) : "") + (x.earlier ? (it ? " (lotto precedente)" : " (an earlier lot)") : "");
      return `<button type="button" class="ah ah-g ah-co ah-old" data-arch="${i}">${I_OLD}<span class="ah-2"><span class="ah-t">${bold(x.name, q)}</span><span class="ah-r">${esc(sub)}</span></span></button>`; }).join(""); };
  // (06/12/2026) "hints in the chat while I type, like on the home page": the same finder, for the chat's box
  window.__coHints = (raw, max) => { const q = fold(String(raw || "").trim()), all = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : [];
    if (q.length < 2 || !all.length || /^[\d\s.,:gml°cx×-]+$/i.test(q)) return []; nmFill(all); const nm = (r) => nmC.get(r) ?? r.name;
    const at = new RegExp("(^|[^a-z0-9])" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const ros = new Map(); all.forEach((r) => { if (at.test(fz(r.roaster))) ros.set(r.roaster, (ros.get(r.roaster) || 0) + 1); });
    const rs = [...ros].sort((a, b) => (fold(a[0]).startsWith(q) ? 0 : 1) - (fold(b[0]).startsWith(q) ? 0 : 1) || b[1] - a[1]).slice(0, 2);
    const seen = new Set(), out = rs.map(([n, c]) => ({ t: n, s: c + (c === 1 ? " coffee" : " coffees"), q: n, html: bold(n, q), ro: true }));
    for (const r of all) { if (out.length >= (max || 5)) break; const n = nm(r), k = r.roaster + "|" + n; if (seen.has(k) || !at.test(fz(n))) continue;
      seen.add(k); out.push({ t: n, s: r.roaster, q: n + " " + r.roaster, html: bold(n, q) }); }
    return out; };
  window.__coHintEsc = esc;
  // (06/12/2026) "the hints box no taller than to 8 px over the top footer pill, so the footer is always in view": as many hints as fit, the rest scroll
  const fitH = () => { if (el.hidden) return; const ft = [...document.querySelectorAll("footer .foot-links > *")].filter((e) => e.offsetParent).reduce((m, e) => Math.min(m, e.getBoundingClientRect().top), Infinity);
    // (06/12/2026) "on the phone, tapping the bar is a mess": with the keyboard up, the hints also stop 8 px over the keyboard
    const vv = window.visualViewport, kb = vv ? vv.offsetTop + vv.height : Infinity, lim = Math.min(ft, kb);
    const top = el.getBoundingClientRect().top; el.style.maxHeight = isFinite(lim) ? Math.max(86, Math.floor(lim - 8 - top)) + "px" : ""; };
  addEventListener("resize", fitH); if (window.visualViewport) visualViewport.addEventListener("resize", fitH);
  const go = (b) => { if (b.dataset.arch != null && OLD[+b.dataset.arch] && window.__archiveOpen) { const x = OLD[+b.dataset.arch]; el.hidden = true; inp.blur(); window.__archiveOpen(x); return; }   /* (07/12/2026) a coffee no longer sold: its recipe */
    if (b.classList.contains("ah-ro") && typeof window.openRoaster === "function") { /* (07/12/2026) "a roastery hint shows the roastery's page" */
      el.hidden = true; inp.value = ""; inp.blur(); try { const sq0 = document.getElementById("shelfQ"); if (sq0 && sq0.value) { sq0.value = ""; sq0.dispatchEvent(new Event("input")); } } catch (e) {}
      window.openRoaster(b.dataset.q); try { const rc = JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); localStorage.setItem("v60.askRecent", JSON.stringify([b.dataset.q, ...rc.filter((t) => t !== b.dataset.q)].slice(0, 10))); } catch (e) {} return; }
    /* (11/12/2026) "All the try hints should take directly to search results, not a chat about brewing something" */
    /* (11/12/2026) "it's a For you coffee and it shows two": a hint that names one coffee (For you, New today, Brew again) shows that coffee
       alone, not every coffee its words match */
    window.__onlyUrl = b.dataset.one || b.dataset.brew || null; window.__onlyQ = window.__onlyUrl ? b.dataset.q : null;
    inp.value = b.dataset.q; inp.dispatchEvent(new Event("input", { bubbles: true })); el.hidden = true; window.__hintGo = true; document.getElementById("askForm").requestSubmit(); window.__hintGo = false; inp.blur();
    /* Brew again: once the coffee is on the page, its recipe opens */
    if (b.dataset.brew) { const url = b.dataset.brew, t0 = Date.now(); const tryOpen = () => { const sh = typeof shelf !== "undefined" ? shelf : [], bt = [...document.querySelectorAll("#shelf > .item .r > .btn[data-i]")].find((x) => sh[+x.dataset.i] && sh[+x.dataset.i].url === url);
        if (bt) { bt.click(); return; } if (Date.now() - t0 < 5000) setTimeout(tryOpen, 150); }; setTimeout(tryOpen, 200); } };
  inp.addEventListener("input", draw); inp.addEventListener("focus", draw); inp.addEventListener("focus", () => { setTimeout(fitH, 180); setTimeout(fitH, 420); });   /* (07/12/2026) the hints sized again once the bar has moved to the top */
  /* (11/12/2026) "a little delay in the hints disappearing, make them go faster": they went 150 ms after the box let go, so a click on a hint
     could land first. A press on a hint (mouse, pen or touch) is noted as it starts, so the hints can go on the very next frame */
  el.addEventListener("pointerdown", () => { window.__hintPress = Date.now(); }, true);
  inp.addEventListener("blur", () => setTimeout(() => { if (Date.now() - (window.__hintPress || 0) < 700) return; el.hidden = true; }, 0));
  el.addEventListener("pointerdown", (e) => e.preventDefault());
  el.addEventListener("click", (e) => { const fx = e.target.closest("[data-forget]");
    if (fx) { e.preventDefault(); e.stopPropagation(); try { const rc = JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); localStorage.setItem("v60.askRecent", JSON.stringify(rc.filter((t) => t !== fx.dataset.forget))); } catch (err) {} draw(); inp.focus();
      /* (07/12/2026) "when I remove a recent search, don't highlight the one that moves up under my finger": no hover look until the pointer really moves */
      el.classList.add("ah-still"); const x0 = e.clientX, y0 = e.clientY; if (el.__still) el.removeEventListener("pointermove", el.__still);
      el.__still = (ev) => { if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 6) return; el.classList.remove("ah-still"); el.removeEventListener("pointermove", el.__still); el.__still = null; };
      el.addEventListener("pointermove", el.__still); return; }
    const b = e.target.closest(".ah"); if (b) go(b); });
  inp.addEventListener("click", draw);
  inp.addEventListener("keydown", (e) => { if (el.hidden) return; const bs = [...el.querySelectorAll(".ah")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cur = (cur + (e.key === "ArrowDown" ? 1 : -1) + bs.length + 1) % (bs.length + 1) - (cur === -1 && e.key === "ArrowUp" ? 0 : 0); bs.forEach((b, i) => b.classList.toggle("on", i === cur)); }
    else if (e.key === "Enter" && cur >= 0 && bs[cur]) { e.preventDefault(); go(bs[cur]); }
    else if (e.key === "Escape") el.hidden = true; });
  document.getElementById("askForm").addEventListener("submit", () => { el.hidden = true; });
})();
// (06/12/2026) "No bar at the top: scroll down to close": on a phone, with the chat full screen and its messages at the top, pulling down moves
// the chat with your finger, and letting go past 90 px closes it (as the X does); less, and it springs back
(() => {
  const H = document.documentElement; let y0 = null, dy = 0, t = null;
  const box = () => document.getElementById("gdTalk"), say = () => document.getElementById("gdSay");
  document.addEventListener("touchstart", (e) => { const b = box(); if (!H.classList.contains("gd-full") || !b || !b.contains(e.target) || e.target.closest("input, textarea, .gd-ask, button.gd-x")) { y0 = null; return; }
    const s = say(); if (s && s.scrollTop > 0) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; t = b; }, { passive: true });
  document.addEventListener("touchmove", (e) => { if (y0 == null || !t) return; dy = e.touches[0].clientY - y0;
    if (dy <= 0) { t.style.transform = ""; return; } t.style.transition = "none"; t.style.transform = `translateY(${Math.round(dy * .6)}px)`; }, { passive: true });
  document.addEventListener("touchend", () => { if (y0 == null || !t) return; const b = t; y0 = null; t = null;
    b.style.transition = "transform .25s cubic-bezier(.2,.8,.2,1)"; b.style.transform = "";
    setTimeout(() => { b.style.transition = ""; }, 300);
    if (dy > 90) { const x = document.getElementById("gdX"); if (x) x.click(); } dy = 0; }, { passive: true });
})();
// (06/12/2026) "if I click outside the chat, close it": on a big screen a click anywhere outside the open chat closes it, as its X does
document.addEventListener("pointerdown", (e) => { const H = document.documentElement; if (!H.classList.contains("gd-open") || H.classList.contains("gd-full")) return;
  const t = document.getElementById("gdTalk"); if (!t || !t.closest(".gd-dock") || t.contains(e.target) || e.target.closest("#heroDrop, #footAsk, #wmFind, #askGoccio, .gd-hint")) return;
  const x = document.getElementById("gdX"); if (x) x.click(); }, true);

// (06/12/2026) "hints in the chat while I type, like on the home page": coffees and roasters whose names start with what is typed, over the
// chat's box; only while Goccio could be asked for a coffee (not while it waits for grams, a grinder or a name); a tap sends that name
(() => {
  const inp = document.getElementById("gdIn"), box = inp && inp.closest(".gd-ask"); if (!box) return;
  const el = document.createElement("div"); el.className = "gd-hints"; el.hidden = true; el.setAttribute("role", "listbox"); box.appendChild(el);
  let cur = -1;
  const ok = () => { try { return typeof window.__gdHintOk !== "function" || window.__gdHintOk(); } catch (e) { return true; } };
  const draw = () => { cur = -1; const hs = ok() && typeof window.__coHints === "function" ? window.__coHints(inp.value, 5) : [];
    if (!hs.length) { el.hidden = true; return; } const e = window.__coHintEsc || ((t) => t);
    el.innerHTML = hs.map((h) => `<button type="button" class="ah${h.ro ? " ah-ro" : ""}" data-q="${e(h.q)}"><span class="ah-t">${h.html}</span><span class="ah-s">${e(h.s)}</span></button>`).join("");
    el.hidden = false; };
  const go = (b) => { inp.value = b.dataset.q; inp.dispatchEvent(new Event("input", { bubbles: true })); el.hidden = true; const g = document.getElementById("gdGo"); if (g) g.click(); };
  inp.addEventListener("input", draw);
  /* (11/12/2026) "a little delay in the hints disappearing, make them go faster": they went 150 ms after the box let go, so a click on a hint
     could land first. A press on a hint (mouse, pen or touch) is noted as it starts, so the hints can go on the very next frame */
  el.addEventListener("pointerdown", () => { window.__hintPress = Date.now(); }, true);
  inp.addEventListener("blur", () => setTimeout(() => { if (Date.now() - (window.__hintPress || 0) < 700) return; el.hidden = true; }, 0));
  el.addEventListener("pointerdown", (e) => e.preventDefault());
  el.addEventListener("click", (e) => { const b = e.target.closest(".ah"); if (b) go(b); });
  inp.addEventListener("keydown", (e) => { if (el.hidden) return; const bs = [...el.querySelectorAll(".ah")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cur = e.key === "ArrowDown" ? (cur + 1 >= bs.length ? -1 : cur + 1) : (cur <= -1 ? bs.length - 1 : cur - 1);
      bs.forEach((b, i) => b.classList.toggle("on", i === cur)); }
    else if (e.key === "Enter" && cur >= 0) { e.preventDefault(); e.stopImmediatePropagation(); go(bs[cur]); }
    else if (e.key === "Escape") { el.hidden = true; } }, true);
})();
// (07/12/2026) "when I tap the search bar on mobile, go to the top like Google does": on a phone the bar slides to the top of the screen,
// Goccio, his line and the footer step aside, and the hints have the room under it; leaving the box brings the home page back
(() => {
  const inp = document.getElementById("askIn"), H = document.documentElement; if (!inp || !matchMedia("(pointer:coarse)").matches) return;
  // (07/12/2026) "make this move as smooth as Google's, if not better": the bar glides (moved by the graphics layer, not re-laid out each
  // frame) on the keyboard's own curve; the rest fades out at once and comes back only when the bar has landed; nothing is measured mid-flight
  /* (14/12/2026) "If I click the search bar I need to see the blinking typing bar": on an iPhone the caret is drawn where the box was when
     it took the focus, and stays hidden while the bar glides up; once it has landed (and after each nudge back to the top) the caret is put
     back at the end of what is typed, which has Safari draw it again in the right place */
  const caret = () => { if (document.activeElement !== inp) return; try { const n = inp.value.length; inp.setSelectionRange(n, n); } catch (e) {}
    H.classList.add("caret-kick"); requestAnimationFrame(() => requestAnimationFrame(() => H.classList.remove("caret-kick"))); };   // a repaint of the caret
  window.__askCaret = caret;
  const mov = () => { H.classList.add("mh-mov"); clearTimeout(mov.t); mov.t = setTimeout(() => { H.classList.remove("mh-mov"); caret(); }, 800); };
  /* (14/12/2026) ?noglide, a test: the bar stays still when tapped (no glide, no scrolling back to the top), to see whether the glide is what
     makes an iPhone drop the box's focus. Kept for the session of that page */
  const noGlide = /[?&]noglide\b/.test(location.search); if (noGlide) H.classList.add("no-glide");
  const on = () => { if (!H.classList.contains("mini-home") || noGlide) return; window.__mhMove = performance.now(); mov(); H.classList.add("mh-typing"); requestAnimationFrame(() => scrollTo(0, 0)); setTimeout(() => scrollTo(0, 0), 120); setTimeout(() => { scrollTo(0, 0); caret(); }, 380); };
  // (07/12/2026) "can't tap the hints in the phone app": tapping a hint takes the focus off the box first, and the bar glided back down under
  // the finger before the tap landed; a tap that starts on the hints keeps search mode until it has done its work
  document.addEventListener("touchstart", (e) => { if (e.target.closest && e.target.closest(".ask-hints")) window.__hintPress = Date.now(); }, { passive: true, capture: true });
  // (07/12/2026) "the way up is perfect, the way down not": the bar slid down while the phone's keyboard was still closing (the screen still
  // short, the page nudged), so it overshot and came back. Now it waits at the top until the keyboard has gone, then glides down once
  // (07/12/2026) "an annoying delay in the box going back": it waited for the keyboard to finish closing, and on a phone that was only known
  // late (most of a second). Now, when the page has not been nudged (the usual case, the box being at the top), it glides down at once,
  // alongside the keyboard, as it does on the way up; the page is held still while it glides. Only a nudged page still waits, and briefly
  const down = () => { if (document.activeElement === inp || !H.classList.contains("mh-typing")) return; scrollTo(0, 0); window.__mhMove = performance.now(); mov(); H.classList.remove("mh-typing");
    const t0 = performance.now(), hold = () => { if (H.classList.contains("mh-typing") || !H.classList.contains("mini-home")) return; if (scrollY) scrollTo(0, 0); if (performance.now() - t0 < 700) requestAnimationFrame(hold); }; requestAnimationFrame(hold); setTimeout(() => { try { dispatchEvent(new Event("resize")); } catch (e) {} }, 760); };
  const off = () => setTimeout(() => { if (Date.now() - (window.__hintPress || 0) < 700) return; if (document.activeElement === inp || !H.classList.contains("mh-typing")) return;
    const vv = window.visualViewport; if (!vv || (!vv.offsetTop && !scrollY)) return down(); const t0 = performance.now();
    const wait = () => { if (document.activeElement === inp) return; if (!vv.offsetTop || performance.now() - t0 > 300) { requestAnimationFrame(down); return; } requestAnimationFrame(wait); };
    wait(); }, 30);
  inp.addEventListener("focus", on); inp.addEventListener("blur", off);
  /* (14/12/2026) "If I click the search bar … I see a blank bar": on Federico's iPhone the box lost its focus by itself 1.5 to 2.3 s after
     the tap (four ?tapdebug logs: no touch, no blur() from the code, no scroll, no change of the page's classes before it; the keyboard
     then closed). Until the cause is known the box takes its focus straight back, while the keyboard is still up (the only moment a phone
     lets a script do that): once per tap, only within 4 s of it, and never when a finger or the code took the focus away */
  let fAt = -1e9, touchAt = -1e9, byCode = -1e9, kept = false;
  document.addEventListener("touchstart", () => { touchAt = performance.now(); }, { passive: true, capture: true });
  { const ob = inp.blur.bind(inp); inp.blur = () => { byCode = performance.now(); return ob(); }; }
  inp.addEventListener("focus", () => { if (performance.now() - fAt > 4000) { fAt = performance.now(); kept = false; } });
  inp.addEventListener("focusout", (e) => { const now = performance.now();
    if (noGlide) { try { window.__tapLog && window.__tapLog("noglide: focus lost " + Math.round(now - fAt) + " ms after the tap, not taken back"); } catch (er) {} return; }   /* the test sees the real behaviour */
    if (kept || e.relatedTarget || document.hidden || now - fAt > 4000 || now - fAt < 300 || now - touchAt < 700 || now - byCode < 100) return;
    kept = true; try { inp.focus({ preventScroll: true }); } catch (er) {}
    try { window.__tapLog && window.__tapLog("focus lost by itself " + Math.round(now - fAt) + " ms after the tap: taken back, now on " + (document.activeElement && document.activeElement.id || "nothing")); } catch (er) {} });
  // (07/12/2026) "the move to the top is still not right": the phone scrolled the page to keep the box above its keyboard while the bar was
  // also gliding up, two moves at once. Now the glide starts at the touch itself, before the keyboard, so the box is already on its way to
  // the top when the phone looks for it and the page itself never scrolls; the keyboard is opened without a scroll of its own
  // (07/12/2026) "sometimes it scrolls up but the keyboard doesn't come": a touch that turns into a scroll, or a focus the phone refuses, left
  // the bar at the top with no keyboard. Now the touch is checked: moved, it is not a tap and the bar comes back; at its end the box is
  // focused in the same touch (the only way a phone opens its keyboard from a script), and if that fails the phone's own tap is let through;
  // if no keyboard has come a moment later, the bar goes back down
  // (07/12/2026) "too often it scrolls up but the keyboard doesn't come": the bar used to start its glide at the touch, so by the time the
  // finger lifted the box had moved from under it and the phone's tap landed elsewhere. Now nothing moves until the box has the focus: at
  // the end of a still tap the box is focused right there (a phone opens its keyboard for a focus made inside the tap), and the glide
  // begins from the focus itself (the "on" above). A touch that turns into a scroll is left to the page
  let tStart = null;
  inp.addEventListener("touchstart", (e) => { if (!H.classList.contains("mini-home") || document.activeElement === inp) { tStart = null; return; } const t = e.touches[0]; tStart = { x: t.clientX, y: t.clientY, at: Date.now() }; }, { passive: true });
  inp.addEventListener("touchmove", (e) => { if (!tStart) return; const t = e.touches[0]; if (Math.abs(t.clientX - tStart.x) > 10 || Math.abs(t.clientY - tStart.y) > 10) tStart = null; }, { passive: true });
  inp.addEventListener("touchcancel", () => { tStart = null; }, { passive: true });
  inp.addEventListener("touchend", (e) => { if (!tStart) return; tStart = null; if (document.activeElement === inp) return;
    try { inp.focus({ preventScroll: true }); } catch (er) { try { inp.focus(); } catch (er2) {} }
    if (document.activeElement === inp) { e.preventDefault(); try { const n = inp.value.length; inp.setSelectionRange(n, n); } catch (er) {} } }, { passive: false });
  if (window.visualViewport) visualViewport.addEventListener("scroll", () => { if (!noGlide && H.classList.contains("mh-typing") && (scrollY || visualViewport.offsetTop)) scrollTo(0, 0); });
  new MutationObserver(() => { if (!H.classList.contains("mini-home") && H.classList.contains("mh-typing")) H.classList.remove("mh-typing"); })   /* only when it is there: removing an absent class still counts as a change, and looped */.observe(H, { attributes: true, attributeFilter: ["class"] });
})();
// (07/12/2026) "if I search a roastery, show me the roastery's page": a search that is exactly a roaster's name (or that name without
// "Coffee", "Roasters" and the like) opens its page instead of a list of results
(() => {
  const f = document.getElementById("askForm"), inp = document.getElementById("askIn"); if (!f || !inp) return;
  const fold = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9& ]/g, " ").replace(/\s+/g, " ").trim();
  const short = (t) => fold(t).replace(/\s+(coffee|coffees|roasters?|roastery|roasting|company|co|ltd)(\s+(coffee|roasters?|roastery|roasting|company|co|ltd))*$/, "").trim();
  // (14/12/2026) "Climpson & Sons" from the hints showed "Nothing for climpson & sons" on iPhone: Safari ran the plain search's own submit
  // listener before this one (on the form itself, the order they were added in), so both ran. Caught on the way down, at the document,
  // it runs first everywhere
  document.addEventListener("submit", (e) => { if (e.target !== f) return; try { const q = fold(inp.value); if (q.length < 3 || typeof shelf === "undefined" || !Array.isArray(shelf) || typeof window.openRoaster !== "function") return;
    let hit = null, whole = false; for (const r of shelf) { if (!r.roaster) continue; if (fold(r.roaster) === q) { hit = r.roaster; whole = true; break; } if (!hit && short(r.roaster).length >= 4 && short(r.roaster) === q) hit = r.roaster; }
    // (14/12/2026) "Gesha" (typed, or tapped under Try) opened Gesha Coffee Co's eight coffees, not the 800 Geshas; "typica", "java", "blend",
    // "origin" and 80 more the same. A roaster's short name opens its page only when the word is not one other roasters' coffees carry
    // (second look) the same for a roaster whose whole name is one word (Origin, Rose, Stone), and the word counts in tasting notes too
    if (hit && (!whole || !/ /.test(q))) { const w = " " + q + " "; let n = 0; for (const r of shelf) { if (r.roaster !== hit && [r.name, r.origin, r.variety, r.process, (r.notes || []).join(" ")].some((x) => (" " + fold(x) + " ").includes(w)) && ++n >= 3) { hit = null; break; } } }
    if (!hit) return; e.preventDefault(); e.stopImmediatePropagation();
    try { const rc = JSON.parse(localStorage.getItem("v60.askRecent") || "[]"); localStorage.setItem("v60.askRecent", JSON.stringify([hit, ...rc.filter((t) => t.toLowerCase() !== hit.toLowerCase())].slice(0, 10))); } catch (er) {}
    inp.value = ""; inp.blur(); const sq = document.getElementById("shelfQ"); if (sq && sq.value) { sq.value = ""; sq.dispatchEvent(new Event("input")); }
    window.openRoaster(hit); } catch (er) {} }, true);
})();
// (07/12/2026) "if I searched for something and refresh, don't take me back to the home page": the search is kept in the address (?q=…), so
// a refresh, a link or the back button lands on the same results; clearing the search takes it out again
(() => {
  const inp = document.getElementById("askIn"), f = document.getElementById("askForm"), sq = document.getElementById("shelfQ"); if (!inp || !f || !sq) return;
  const write = () => { try { const u = new URL(location.href), v = sq.value.trim(); if (v) u.searchParams.set("q", v); else u.searchParams.delete("q");
      if (u.href !== location.href) history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (e) {} };
  sq.addEventListener("input", () => setTimeout(write, 0)); f.addEventListener("submit", () => setTimeout(write, 50));
  const q0 = (() => { try { return new URLSearchParams(location.search).get("q") || ""; } catch (e) { return ""; } })().trim(); if (!q0) return;
  let tries = 0; const go = () => { tries++; if (typeof shelf === "undefined" || !Array.isArray(shelf) || !shelf.length) { if (tries < 100) setTimeout(go, 100); return; }
    if (sq.value.trim() === q0) return; window.__noRecent = true; inp.value = q0; inp.dispatchEvent(new Event("input", { bubbles: true })); window.__gdSearching = true; f.requestSubmit(); window.__gdSearching = false;   /* (11/12/2026) a search opened from a link is a search: /?q=Ethiopia natural started a brew in the chat (type first) */ inp.blur(); };
  go();
})();
// (14/12/2026) "when I click results in the search bar, instead of opening the page it shrinks the search bar and hints": on iPhone a touch
// on the hints takes the focus off the box first, so the bar went back to its resting width under the finger and the tap landed on nothing.
// The bar's searching shape now follows html.ask-on, which stays on through a tap on the hints and goes when the search is really left
(() => {
  const inp = document.getElementById("askIn"), H = document.documentElement; if (!inp) return;
  let press = 0;
  document.addEventListener("pointerdown", (e) => { if (e.target.closest && e.target.closest("header.top")) press = Date.now(); }, true);
  document.addEventListener("touchstart", (e) => { if (e.target.closest && e.target.closest("header.top")) press = Date.now(); }, { passive: true, capture: true });
  inp.addEventListener("focus", () => H.classList.add("ask-on"));
  const leave = () => { if (document.activeElement === inp || !H.contains(inp)) return; if (Date.now() - press < 700) { setTimeout(leave, 120); return; } H.classList.remove("ask-on"); };
  inp.addEventListener("blur", () => setTimeout(leave, 0));
  if (document.activeElement === inp) H.classList.add("ask-on");
})();
/* (07/12/2026) "add the arrow" (as Google does): while you search, a ‹ at the start of the box closes the search; tapping the page still does too */
(() => { const b = document.getElementById("askBack"), inp = document.getElementById("askIn"); if (!b || !inp) return;
  b.addEventListener("pointerdown", (e) => e.preventDefault());
  /* (07/12/2026) "the back arrow should take me back to the home page": on the results (or a roaster's page) it clears the search and goes home;
     on the home page it just closes the search */
  const back = (e) => { e.preventDefault(); e.stopPropagation(); window.__hintPress = 0; const H = document.documentElement;
    if (H.classList.contains("ro-page") && document.getElementById("roBack")) { inp.blur(); document.getElementById("roBack").click(); }
    if (H.classList.contains("has-q") || H.classList.contains("ro-page")) { window.__keepQ = false; inp.value = ""; const sq = document.getElementById("shelfQ"); if (sq) { sq.value = ""; sq.dispatchEvent(new Event("input", { bubbles: true })); }
      try { const u = new URL(location.href); u.searchParams.delete("q"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (er) {} }
    inp.blur(); requestAnimationFrame(() => scrollTo(0, 0)); };
  b.addEventListener("click", back); b.addEventListener("touchend", (e) => { if (e.cancelable) back(e); }, { passive: false }); })();
/* (07/12/2026) "show the living catalogue on the home page": under the bar, how many coffees came in on the last day the scan ran and from how
   many roasters ("212 new today from 96 roasters"); a tap opens New this week */
(() => { const el = document.getElementById("wmToday"); if (!el) return; const it = () => LANG === "it";
  const put = () => { const sh = typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : []; if (!sh.length || (sh.length < 1000 && !shelfPart)) return false;   /* (09/12/2026) "appear immediately": the small first file (data/latest.json) holds the last day whole, so its count is already right */
    const d = (k) => { const c = new Date(); c.setDate(c.getDate() - k); return `${c.getFullYear()}-${String(c.getMonth() + 1).padStart(2, "0")}-${String(c.getDate()).padStart(2, "0")}`; };
    const fd = (r) => { try { return typeof shelfDate === "function" ? String(shelfDate(r) || "").slice(0, 10) : r.found; } catch (e) { return r.found; } };   /* the same date the New today list goes by */
    let day = null, k = 0; for (; k < 7; k++) { if (sh.some((r) => fd(r) === d(k))) { day = d(k); break; } } if (!day) return true;
    const rs = sh.filter((r) => fd(r) === day), ro = new Set(rs.map((r) => r.roaster)).size, n = rs.length.toLocaleString(it() ? "it-IT" : "en-GB", { useGrouping: "always" });
    const when = k === 0 ? (it() ? "oggi" : "today") : k === 1 ? (it() ? "ieri" : "yesterday") : `${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(2, 4)}`;
    el.innerHTML = (it() ? `${n} nuovi ${when} da ${ro} torrefazioni` : `${n} new ${k > 1 ? "on " : ""}${when} from ${ro} roasters`) + ' <span class="wt-go" aria-hidden="true">›</span>';   /* the › says it is a link */
    try { localStorage.setItem("v60.todayLine", JSON.stringify({ d: d(0), l: LANG, h: el.innerHTML })); } catch (e) {} el.hidden = false; return true; };
  /* (07/12/2026) "everything lands at the same time on load": today's line as it was last worked out is there from the first paint, then updated */
  try { const c = JSON.parse(localStorage.getItem("v60.todayLine") || "null"), t = new Date(), td = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; if (c && c.d === td && c.l === LANG && c.h) { el.innerHTML = c.h; el.hidden = false; } } catch (e) {}
  /* (10/12/2026) "The total in Load more must be off or the homepage under the search bar is wrong": the first file holds only the coffees
     just in, so the line said 293 while New today, from the whole list, had 436. Worked out again once the whole list is there */
  const full = () => typeof shelf !== "undefined" && Array.isArray(shelf) && shelf.length >= 1000;
  const wait = (n) => { const ok = put(); if ((!ok || !full()) && n < 600) setTimeout(() => wait(n + 1), 100); }; wait(0);
  /* (07/12/2026) "show me New today, not this week": the line opens the day's arrivals */
  el.addEventListener("click", (e) => { e.preventDefault(); const a = document.getElementById("askIn"); if (!a) return; window.__noRecent = true; a.value = LANG === "it" ? "Nuovi oggi" : "New today"; a.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("askForm").requestSubmit(); setTimeout(() => { window.__noRecent = false; }, 800); }); })();
// (14/12/2026) "on iPhone, tapping the search bar doesn't bring the keyboard": with ?tapdebug in the address, a small log at the foot of the
// screen lists each touch, click, focus and blur, what they landed on and what has the focus, so a screenshot shows where the tap goes
(() => {
  if (!/[?&]tapdebug\b/.test(location.search)) return;
  const box = document.createElement("pre"); box.id = "tapLog";
  box.style.cssText = "position:fixed;left:4px;right:4px;bottom:4px;z-index:99999;max-height:45vh;overflow:auto;margin:0;padding:6px;font:11px/1.3 monospace;background:#000;color:#0f0;opacity:.85;pointer-events:none;white-space:pre-wrap";
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(box));
  const t0 = performance.now(), name = (e) => !e || !e.tagName ? String(e) : e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (e.classList && e.classList.length ? "." + [...e.classList].slice(0, 2).join(".") : "");
  const log = (s) => { box.textContent = (Math.round(performance.now() - t0) + " " + s + "\n" + box.textContent).slice(0, 4000); }; window.__tapLog = log;
  for (const ev of ["touchstart", "touchend", "touchcancel", "pointerdown", "click", "focusin", "focusout"])
    document.addEventListener(ev, (e) => { const t = e.touches && e.touches[0] || e.changedTouches && e.changedTouches[0];
      log(ev + " on " + name(e.target) + (t ? " @" + Math.round(t.clientX) + "," + Math.round(t.clientY) : "") + " prevented=" + e.defaultPrevented + " active=" + name(document.activeElement)
        + (t ? " hit=" + name(document.elementFromPoint(t.clientX, t.clientY)) : "")); }, true);
  // who takes the focus away: a blur() from the code shows the lines that called it
  const ob = HTMLElement.prototype.blur;
  HTMLElement.prototype.blur = function () { log("blur() of " + name(this) + " from " + (new Error().stack || "").split("\n").slice(1, 5).map((x) => x.trim().replace(/https?:\/\/[^/]+\//, "").slice(0, 70)).join(" < ")); return ob.apply(this, arguments); };
  const of = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function () { if (this.id !== "askIn") log("focus() of " + name(this) + " from " + (new Error().stack || "").split("\n").slice(1, 3).map((x) => x.trim().slice(0, 60)).join(" < ")); return of.apply(this, arguments); };
  document.addEventListener("focusout", (e) => log("  focus went to " + name(e.relatedTarget) + ", page hidden=" + document.hidden + ", input shown=" + (() => { const i = document.getElementById("askIn"); if (!i) return "?"; const r = i.getBoundingClientRect(), st = getComputedStyle(i); return r.width + "x" + r.height + " at " + Math.round(r.top) + " " + st.visibility + " " + st.display; })()), true);
  addEventListener("scroll", () => { if (!log.s) { log.s = 1; setTimeout(() => { log.s = 0; log("scrolled to " + Math.round(scrollY)); }, 150); } }, { passive: true });
  new MutationObserver(() => log("html: " + document.documentElement.className.split(" ").filter((c) => /mh-|gd-|has-q|ask/.test(c)).join(" "))).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  /* (14/12/2026) "the box loses its focus 1.5 to 2 s after the tap": every add, remove or toggle on the page's classes (even one that changes
     nothing still reaches every watcher), with the code that called it, and every scroll the code asks for, and every resize */
  const where = () => (new Error().stack || "").split("\n").slice(2, 4).map((x) => x.trim().replace(/^at /, "").replace(/https?:\/\/[^/]+\//, "").replace(/\?[^:]*/, "").slice(0, 46)).join(" < ");
  const hl = document.documentElement.classList;
  for (const m of ["add", "remove", "toggle"]) { const o = hl[m].bind(hl); hl[m] = (...a) => { const before = document.documentElement.className, r = o(...a);
    if (!(m === "toggle" && document.documentElement.className === before) && (document.activeElement && document.activeElement.id === "askIn" || performance.now() - (window.__tdTap || 0) < 4000)) log(`cls ${m}(${a.map(String).join(",")})${document.documentElement.className === before ? " (no change)" : ""} ← ${where()}`); return r; }; }
  const st = window.scrollTo.bind(window); window.scrollTo = (...a) => { if (performance.now() - (window.__tdTap || 0) < 4000) log("scrollTo(" + JSON.stringify(a).slice(1, -1) + ") ← " + where()); return st(...a); };
  document.addEventListener("touchstart", () => { window.__tdTap = performance.now(); }, true);
  addEventListener("resize", () => log("window resize " + innerWidth + "×" + innerHeight));
  if (window.visualViewport) visualViewport.addEventListener("resize", () => log("viewport " + Math.round(visualViewport.height) + " (keyboard " + (innerHeight - visualViewport.height > 120 ? "up" : "down") + ")"));
})();
