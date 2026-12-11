  /* (11/12/2026) "the homepage you designed, with the current design" (the Goccio redesign canvas, Home): the home page is a feed under the
     search bar, the bar at the top with two small pills beside it (Ask Goccio as G, Scan a bag as its pictogram), no avatar. Under it two of
     today's coffees as the new cards, an example recipe with Slide to brew, Brew by method and the drop alerts waitlist. The hints are the
     search's own, as before. Goccio's name sits over the footer on every page (index.html and the pages scripts) */
  (() => {
    const H = document.documentElement, $f = (id) => document.getElementById(id);
    if (/[?&]engine\b/.test(location.search)) return;
    const main = document.querySelector("main.page"), foot = main && main.querySelector("footer"), hs = document.querySelector(".hero-sec");
    if (!main || !foot || !hs) return;
    const it = () => LANG === "it", T = (en, i) => (it() ? i : en);
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    H.classList.add("feed");

    /* the two small pills beside the bar */
    const pills = document.createElement("div"); pills.className = "fd-pills";
    pills.innerHTML = `<button type="button" class="fd-p fd-scan" aria-label="${T("Scan a bag", "Scansiona un sacchetto")}" title="${T("Scan a bag", "Scansiona un sacchetto")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8 10h8M8 14h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    /* (11/12/2026) "G pill to the right of the screen, kept there when the search bar scrolls away": Ask Goccio on its own, pinned top right */
    const gP = document.createElement("button"); gP.type = "button"; gP.className = "fd-p fd-g"; gP.setAttribute("aria-label", T("Ask Goccio", "Chiedi a Goccio")); gP.title = T("Ask Goccio", "Chiedi a Goccio"); gP.textContent = "G"; document.body.appendChild(gP);
    document.body.appendChild(pills);
    gP.addEventListener("click", () => { const g = $f("wmFind"); if (g) g.click(); });
    pills.querySelector(".fd-scan").addEventListener("click", () => { const b = $f("wmBag"); if (b) b.click(); });

    /* (11/12/2026) "the search bar goes with the scroll and leaves a magnifying glass, like Reddit": scrolled past the bar, a small lens pill stays
       pinned at the top; a tap brings the search back to the top, typing, with its hints */
    { const lens = document.createElement("button"); lens.type = "button"; lens.className = "fd-p fd-lens"; lens.setAttribute("aria-label", T("Search", "Cerca"));
      lens.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.4 10.4l3.6 3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';   // the search bar's own lens, at its size
      document.body.appendChild(lens);
      const upd = () => H.classList.toggle("fd-scrolled", scrollY > 58); addEventListener("scroll", upd, { passive: true }); upd();
      lens.addEventListener("click", () => { H.classList.add("fd-jump"); scrollTo({ top: 0, behavior: "instant" }); const a = $f("askIn"); if (a) { a.focus({ preventScroll: true }); a.click(); } setTimeout(() => H.classList.remove("fd-jump"), 450); }); }   // (11/12/2026) "much faster": at once, no glide   // the home page and the results alike

    /* (11/12/2026) the coffee pages' G opens Ask Goccio here (/?ask), their Scan a bag the scanner (/?scan) */
    { const q = new URLSearchParams(location.search), go = (id) => { let n = 0; const t = () => { const b = $f(id); if (b && document.readyState === "complete") { b.click(); try { const u = new URL(location.href); u.searchParams.delete("ask"); u.searchParams.delete("scan"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (e) {} } else if (n++ < 60) setTimeout(t, 100); }; setTimeout(t, 300); };
      if (q.has("ask")) go("wmFind"); else if (q.has("scan")) go("wmBag"); }

    /* the feed */
    const fd = document.createElement("section"); fd.id = "feed"; fd.className = "fd"; fd.setAttribute("aria-label", T("Today on Goccio", "Oggi su Goccio"));
    const METHODS = [["hoffmann-v60", "James Hoffmann", "V60"], ["kasuya-4-6", "Tetsu Kasuya 4:6", "V60"], ["hedrick-v60", "Lance Hedrick", "V60"], ["onyx-v60", "Onyx Coffee Lab", "V60"],
      ["tim-wendelboe-aeropress", "Tim Wendelboe", "AeroPress"], ["emi-fukahori-hario-switch", "Emi Fukahori", "Hario Switch"], ["martin-wolfl-2024-world-brewers-cup", "Martin Wölfl", "Orea V4"]];
    fd.innerHTML = `<div class="fd-main"><h2 class="fd-h"><span>${T("New today", "Nuovi oggi")}</span></h2><div class="fd-cards" id="fdCards"></div></div>
      <aside class="fd-side">
        <section class="fd-sec" aria-label="${T("Example recipe", "Ricetta di esempio")}">
        <div class="fd-box fd-ex" id="fdEx"></div>
        <div class="fd-slide-w"><button type="button" class="fd-slide" id="fdSlide"><span class="fd-sl-t">${T("Slide to brew", "Scorri per iniziare")}</span></button></div></section>
        <section class="fd-sec" aria-label="${T("Brew by method", "Prepara con un metodo")}">
        <div class="fd-box fd-meth"><span class="fd-lbl">${T("Brew by method", "Prepara con un metodo")}</span>${METHODS.map(([s, n, b]) => `<a href="/method/${s}/"><span>${esc(n)}</span><span class="fd-mu">${esc(b)}</span></a>`).join("")}<a href="/method/"><span>${T("All methods", "Tutti i metodi")}</span><span class="fd-mu">›</span></a></div></section>
        <section class="fd-sec" aria-label="${T("New coffee alerts", "Avvisi caffè")}">
        <div class="fd-box fd-al"><span class="fd-lbl">${T("New coffee alerts", "Avvisi caffè")}</span><p class="fd-mu">${T("An email when a coffee you'd like is listed.", "Un'email quando arriva un caffè che ti piacerebbe.")}</p><button type="button" class="fd-join" id="fdJoin">${T("Join the waitlist", "Entra in lista")}</button></div></section>
      </aside>`;
    hs.after(fd);
    { const tl = $f("wmToday"), h = fd.querySelector(".fd-main .fd-h"); if (tl && h) h.appendChild(tl); }   // "199 new today from 123 roasters ›" opens New today, as it did under the bar
    $f("fdJoin").addEventListener("click", () => { if (window.__alerts) window.__alerts("home"); });

    /* the example: the footer's own Example (the recipe engine's numbers), read as words */
    const ex = () => { const g = document.querySelector(".glimpse"), box = $f("fdEx"); if (!g || !box) return false;
      try { if (!box.dataset.on && window.__ex) window.__ex(0); } catch (e) {}
      const nm = g.querySelector(".g-name"), br = g.querySelector(".g-brewer"), sp = [...g.querySelectorAll(".g-specs > span")], li = [...g.querySelectorAll(".g-pours > li")];
      if (!nm || !nm.textContent || !li.length) return false;
      const num = (k) => { const s = sp.find((x) => (x.querySelector(".gk") || {}).textContent === k); return s ? [...s.querySelectorAll("b")].map((b) => b.textContent) : []; };
      const cw = num("Coffee"), tp = sp.find((x) => /H/.test((x.querySelector(".gk") || {}).textContent || "")), temp = tp && tp.querySelector("b") ? tp.querySelector("b").textContent : "";
      const rows = li.map((l) => { const t = (l.querySelector("span") || {}).textContent || "", b = l.querySelector("b"), i = l.querySelector("i"), end = l.classList.contains("end");
        return `<div class="fd-row"><span class="fd-mu">${esc(t)}</span><span>${end ? T("Done", "Fatto") : b ? T("Pour to", "Versa fino a") : esc(i ? i.textContent : "")}</span><span>${b ? esc(b.textContent) + " g" : ""}</span></div>`; }).join("");
      box.innerHTML = `<span class="fd-lbl">${T("Example recipe", "Ricetta di esempio")}</span><span class="fd-big">${esc(nm.textContent)}</span>${br ? `<span class="fd-brw"><span class="fd-mu">${T("Brewer", "Metodo")}</span><span class="fd-big">${esc(br.textContent)}</span></span>` : ""}
        <div class="fd-nums"><span><span class="fd-mu">${T("Coffee ( g )", "Caffè ( g )")}</span><span class="fd-big">${esc(cw[0] || "")}</span></span><span><span class="fd-mu">${T("Water ( g )", "Acqua ( g )")}</span><span class="fd-big">${esc(cw[1] || "")}</span></span>${temp ? `<span><span class="fd-mu">${T("Kettle ( °C )", "Bollitore ( °C )")}</span><span class="fd-big">${esc(temp)}</span></span>` : ""}</div>
        <div class="fd-rows">${rows}</div>`;
      box.dataset.on = "1"; box.dataset.text = nm.textContent; return true; };
    const exWait = (n) => { if (!ex() && n < 100) setTimeout(() => exWait(n + 1), 150); }; exWait(0);
    /* (11/12/2026) "Example recipe: make it rotate": a different coffee and brewer every 8 s, the recipe engine's own examples in turn; never while
       the knob is held */
    { let k = 0, N = 0; try { N = window.__ex ? window.__ex(0) : 0; } catch (e) {}
      if (N > 1) setInterval(() => { const b = $f("fdEx"); if (!b || document.hidden || !H.classList.contains("mini-home") || ($f("fdSlide") || {}).classList?.contains("fd-sliding")) return;
        b.classList.add("fd-swap"); setTimeout(() => { k = (k + 1) % N; try { window.__ex(k); } catch (e) {} ex(); b.classList.remove("fd-swap"); }, 260); }, 8000); }

    /* Slide to brew: the example typed into the search, as someone would type their bag (the chat starts its brew) */
    { const b = $f("fdSlide"); let x0 = 0, max = 0, on = false;
      const set = (x) => { b.style.setProperty("--sx", x + "px"); b.style.setProperty("--sp", max ? (x / max).toFixed(3) : "0"); };
      const go = () => { const t = $f("fdEx").dataset.text; if (!t || !window.__brewChat) return;   /* (11/12/2026) "Slide to brew under the example doesn't do anything": typed into the search it searched; it opens the brew card for the example itself */
        const w = t.toLowerCase(), pr = /natural/.test(w) ? "Natural" : /honey/.test(w) ? "Honey" : /anaerobic/.test(w) ? "Anaerobic" : "Washed", ro = (w.match(/(very light|medium-dark|light|medium|dark) roast/) || [])[1] || "light";
        const og = (t.replace(/,.*$/, "").replace(/^(Washed|Natural|Honey|Anaerobic)\s+/i, "").replace(/\s+Gesha$/i, "") || "Ethiopia").trim();
        window.__brewChat({ name: t.replace(/,.*$/, ""), roaster: "", origin: og, process: pr, roast: ro, notes: [], variety: /gesha/i.test(t) ? "Gesha" : "" }); };
      b.addEventListener("pointerdown", (e) => { const k = b.getBoundingClientRect(); max = k.width - k.height; x0 = e.clientX; on = true; b.classList.add("fd-sliding"); try { b.setPointerCapture(e.pointerId); } catch (er) {} });
      b.addEventListener("pointermove", (e) => { if (on) set(Math.max(0, Math.min(max, e.clientX - x0))); });
      const end = () => { if (!on) return; on = false; b.classList.remove("fd-sliding"); const ok = parseFloat(b.style.getPropertyValue("--sx")) >= max * 0.85; set(0); if (ok) go(); };
      b.addEventListener("pointerup", end); b.addEventListener("pointercancel", end); b.addEventListener("lostpointercapture", end);   // the knob never stays at the end
      b.addEventListener("click", (e) => { if (!e.detail) go(); }); }   // a tap alone starts nothing: the knob is slid, or Enter is pressed   // Enter or Space: a click with no pointer

    /* two of today's coffees, newest first: a roaster's own price in pounds, with notes, a process and an origin; never two from one roaster */
    const tagsOf = (r) => { const t = [], p = String(r.process || ""), b = /decaf/i.test(p) ? "p-decaf" : /natural|dry/i.test(p) ? "p-nat" : /washed|wet/i.test(p) ? "p-wash" : /honey|pulped/i.test(p) ? "p-honey" : p ? "p-exp" : "";
      const o = String(r.origin || "").split(" / ")[0]; if (o) t.push(`<span class="tg oc" data-o="${esc(o)}">${esc(o)}</span>`);
      if (p) t.push(`<span class="tg ${b}">${esc(p)}</span>`);
      const v = String(r.variety || "").split(/,\s*/)[0]; if (v) { let h = 0; for (const c of v.toLowerCase().trim()) h = (h * 31 + c.charCodeAt(0)) >>> 0; t.push(`<span class="tg vdot" style="--vc:hsl(${h % 360} 62% 50%)">${esc(v)}</span>`); }
      return t.join(""); };
    const card = (r) => { let s = ""; try { s = window.__sentence ? window.__sentence(r, { name: esc(r._nm || r.name), heading: true, dash: true, roLink: false, colour: false, tastes: window.__sentenceNotes ? window.__sentenceNotes(r.notes || []) : [] }) : ""; } catch (e) {}
      const pr = String(r.price || "").replace(/\.00$/, ""), g = r.bag_g && r.bag_g !== 250 ? ` <span class="c-pr-g">(${r.bag_g} g)</span>` : "", ro = r.roast_level || r.roast;
      return `<article class="item fd-c" tabindex="0" role="button" aria-label="${esc(T("Recipe for", "Ricetta per") + " " + (r._nm || r.name))}"><div class="l"><div class="c-top"><p class="tags">${tagsOf(r)}</p></div><p class="name sent ss">${s}</p>
        <span class="c-pr">${esc(pr)}<span class="c-pr-a" aria-hidden="true">↗</span>${g}${ro && ro !== "unsure" && typeof ro === "string" ? `<span class="c-dt">${esc(ro[0].toUpperCase() + ro.slice(1))} ${T("roast", "tostatura")}</span>` : ""}<span class="fd-rec">${T("Recipe", "Ricetta")}</span></span></div></article>`; };
    const fill = () => { const box = $f("fdCards"); if (!box || typeof shelf === "undefined" || !Array.isArray(shelf) || !shelf.length) return false;
      const day = (r) => { try { return String(shelfDate(r) || "").slice(0, 10); } catch (e) { return String(r.found || ""); } };
      const ok = (r) => /^£/.test(String(r.price || "")) && r.process && r.origin && Array.isArray(r.notes) && r.notes.length && r.url && !/espresso/i.test(String(r.roast_for || ""));
      const by = shelf.filter(ok).sort((a, b) => day(b).localeCompare(day(a))), seen = new Set(), pick = [];
      for (const r of by) { if (seen.has(r.roaster)) continue; seen.add(r.roaster); pick.push(r); if (pick.length === 4) break;   /* (11/12/2026) "Show 5 new coffees", then "max two columns", then "show fewer on large screens": four, two rows of two */ }
      if (!pick.length) return false;
      box.innerHTML = pick.map(card).join("");
      [...box.children].forEach((el, i) => { const open = () => { if (window.__brewChat) window.__brewChat(pick[i]); };
        el.addEventListener("click", (e) => { if (e.target.closest("a")) return; open(); }); el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }); });
      return true; };
    const fillWait = (n) => { if (!fill() && n < 200) setTimeout(() => fillWait(n + 1), 150); }; fillWait(0);
  })();
