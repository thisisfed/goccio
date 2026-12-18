  // ---------- wire up ----------
  $("ddIn").addEventListener("input", updateSuggest);
  $("saveLog").onclick = saveLog;
  // one tap after the brew: how it tasted, saved at once, and the next recipe for this coffee moves to fix it (the full journal is still there below)
  document.querySelectorAll("#quickTaste [data-qt]").forEach((b) => b.onclick = () => { const k = b.dataset.qt, was = picked.has(k); ["sour", "balanced", "bitter"].forEach((x) => picked.delete(x)); if (!was) picked.add(k); renderTaste(); updateSuggest(); });   /* (30/11/2026) picks; Save to journal saves */
  $("qtMore").onclick = (e) => { e.preventDefault(); $("logBox").classList.remove("quick"); };   // the whole journal form: drain time, more tastes, a note
  // bottom: light the words one by one as the paragraph scrolls up through the screen
  // "one brew away": each visit, the brew is one of the things a brewer asks of you. No animation.
  // the word in the closing line: a different one each visit, and another each tap, all of them things you do brewing coffee
  (function verb() { const box = $("verb"); if (!box) return;
    const V = LANG === "it" ? ["versata", "infusione", "mescolata", "pressata", "fioritura", "macinatura", "pesata", "regolazione", "correzione",
        "prova", "ricetta", "tazza", "assaggio", "sorso", "risciacquo", "rotazione", "filtrata", "spremuta", "colata", "tostatura", "annusata", "carica", "percolazione"]
      : ["pour", "brew", "bloom", "swirl", "steep", "stir", "press", "plunge", "grind", "tweak", "sip", "taste", "rinse", "weigh", "shot", "cup", "dial",
        "drip", "slurp", "sniff", "recipe", "click", "tamp", "pull", "spin", "agitation", "pulse", "decant"];
    box.textContent = V[Math.floor(Math.random() * V.length)];   // a different word on every visit, a plain word of the sentence
  })();
  (function outro() {
    const words = [...document.querySelectorAll("#litext > span:not(.outro-end)")], end = document.querySelector(".outro-end");
    if (!words.length) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { words.forEach((w) => w.classList.add("lit")); return; }
    let ticking = false;
    const paint = () => {
      ticking = false;
      const r = $("litext").getBoundingClientRect(), vh = innerHeight;
      const k = Math.max(0, Math.min(1, (vh * .25 - r.top) / Math.max(120, r.height - vh * .55)));   // stays dim until it is the thing being read: it starts lighting a quarter of the way down the screen, so the field above it is what you see on arriving
      const n = Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle("lit", i < n));
      end.classList.toggle("on", n >= words.length);   // lights up last, straight after "wanted."
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener("resize", paint); paint();
  })();
  // the address is put together only when someone taps, so it never sits in the page for scrapers
  document.addEventListener("click", (e) => {
    const a = e.target.closest(".mail-me"); if (!a) return;
    e.preventDefault();
    if (a.classList.contains("scan-me")) { jumpTo($("coffee")); $("scanBtn").click(); return; }   // nothing found: scan the bag instead
    const at = ["un", "goccio.co.uk"].join(String.fromCharCode(64));
    location.href = "mai" + "lto:" + at + "?subject=" + encodeURIComponent(a.dataset.s || "Goccio");
  });
  // hero: play the scenes in turn like an Apple store attract loop, resting on the headline.
  // Pauses when the hero is off screen or the tab is hidden; reduced motion shows the headline only.
  // the wordmark is set exactly as wide as the page, whatever the font and the screen
  document.body.classList.add("mark-on");   /* (13/12/2026) the old hero and its name are gone: the bar always shows the short name */
  // the two ways in on the first screen: the list, or What's brewing with its box ready for the bag in your hand
  // Find a coffee: to the list, and the search box in the bar glows twice, so you see where to say what you like
  /* (01/12/2026) the hero's first button is Ask Goccio: it opens the chat (the list is right below, and the old Find a coffee only scrolled to it) */
  if ($("wmFind")) $("wmFind").onclick = () => { const g = $("askGoccio"); if (g) g.click(); };
  const findCoffee = () => { jumpTo($("shelves")); const bx = document.querySelector(".ask-line .ask-box"); if (!bx) return;
    bx.classList.remove("nudge"); void bx.offsetWidth; setTimeout(() => { bx.classList.add("nudge"); setTimeout(() => bx.classList.remove("nudge"), 1800); }, 450); };
  { const an = $("askNote"), fn = $("fyNote"); if (an && fn) { fn.after(an); an.classList.add("fy-note", "fy-top"); } }   /* what the search found sits where For you's line does, in the same pill */
  { const sync = () => {  const t = $("roShopTop"); if (t) { t.hidden = $("roShop").hidden || !$("roShop").href; if ($("roShop").href) Object.assign(t, { href: $("roShop").href, target: "_blank", rel: "noopener" }); t.textContent = LANG === "it" ? "Negozio" : "Visit shop"; } };
    sync(); new MutationObserver(sync).observe($("roShop"), { attributes: true, attributeFilter: ["hidden", "href"] }); }
  /* a companion to try, only with ?companion in the address: Goccio's own drop, which looks and leans toward the pointer or finger,
     squashes when pressed, blinks, and dips when the page scrolls. Nothing loads or runs without the flag */
  if (/[?&]companion\b/.test(location.search)) { try {
    const c = document.createElement("div"); c.id = "gocc"; c.setAttribute("aria-hidden", "true");
    c.innerHTML = `<svg viewBox="-32 -40 64 76" width="56" height="66"><g class="gb"><path class="gs" d="M0-34C9-20 24-8 24 9A24 24 0 0 1-24 9C-24-8-9-20 0-34Z"/><g class="ge"><ellipse class="gl" cx="-8" cy="8" rx="3.2" ry="4.2"/><ellipse class="gr" cx="8" cy="8" rx="3.2" ry="4.2"/></g></g></svg>`;
    const st = document.createElement("style"); st.textContent = `#gocc{position:fixed;right:14px;bottom:calc(var(--bot-h, 0px) + 14px);z-index:28;width:56px;height:66px;touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent}
      #gocc svg{overflow:visible;display:block}#gocc .gs{fill:var(--ink)}#gocc .gl,#gocc .gr{fill:var(--bg)}#gocc .gb{transform-origin:0 30px}#gocc .ge{transform-box:fill-box;transform-origin:center}`;
    document.head.appendChild(st); document.body.appendChild(c);
    const gb = c.querySelector(".gb"), ge = c.querySelector(".ge"), gs = c.querySelector(".gs");
    let px = innerWidth / 2, py = innerHeight / 2, lean = 0, vl = 0, sq = 0, vs = 0, ex = 0, ey = 0, blink = 0, nextBlink = performance.now() + 1500, press = false, dip = 0, lastY = scrollY, idle = performance.now();
    const at = (e) => { px = e.clientX; py = e.clientY; idle = performance.now(); };
    addEventListener("pointermove", at, { passive: true }); addEventListener("pointerdown", at, { passive: true });
    c.addEventListener("pointerdown", () => { press = true; }); addEventListener("pointerup", () => { if (press) { press = false; vs -= .9; } });
    addEventListener("scroll", () => { dip += Math.max(-1, Math.min(1, (scrollY - lastY) / 60)); lastY = scrollY; idle = performance.now(); }, { passive: true });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (function tick(now) { const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .6;
      let dx = px - cx, dy = py - cy; 
      if (now - idle > 4000) { dx = Math.sin(now / 1700) * 120; dy = Math.cos(now / 2300) * 60 - 40; }   /* left alone, it looks about on its own */
      const dd = Math.hypot(dx, dy) || 1, k = Math.min(1, dd / 220);
      ex += ((dx / dd) * 4.2 * k - ex) * .18; ey += ((dy / dd) * 3.4 * k - ey) * .18;
      const tl = Math.max(-14, Math.min(14, (dx / dd) * 14 * k)); vl += (tl - lean) * .09; vl *= .78; lean += vl;
      const ts = press ? .22 : 0; vs += (ts - sq) * .22; vs *= .72; sq += vs; dip *= .88;
      if (now > nextBlink) { blink = 1; nextBlink = now + 2200 + Math.random() * 3800; } blink *= .72;
      const breathe = still ? 0 : Math.sin(now / 900) * .012, sy = 1 - sq - breathe + dip * .06, sx = 1 + sq * .7 + breathe - dip * .04;
      gb.style.transform = `rotate(${still ? 0 : lean}deg) scale(${sx},${sy})`;
      gs.setAttribute("d", `M${(lean * .5).toFixed(2)}-34C${(9 + lean * .3).toFixed(2)}-20 24-8 24 9A24 24 0 0 1-24 9C-24-8${(-9 + lean * .3).toFixed(2)}-20 ${(lean * .5).toFixed(2)}-34Z`);   /* the tip bends the way it leans */
      ge.style.transform = `translate(${ex.toFixed(2)}px,${ey.toFixed(2)}px) scaleY(${(1 - Math.min(.9, blink)).toFixed(2)})`;
      requestAnimationFrame(tick); })(performance.now());
  } catch (e) {} }
  /* a roaster's page is not the search's results: the box does not go on showing the search there. It is put back,
     untouched, on returning to the list (the list itself never stopped being filtered) */
  { const a = $("askIn"), form = a && a.closest("form"), h = document.documentElement, Q = $("shelfQ"); let held = null, wasRo = false;
    const poke = () => { try { if (document.activeElement !== a) a.dispatchEvent(new Event("blur")); } catch (e) {} };
    const setQ = (v) => { if (Q.value !== v) { Q.value = v; Q.dispatchEvent(new Event("input")); } };
    const stash = () => { held = { v: a.value, fy: a.dataset.fy, done: form.classList.contains("is-done"), q: Q.value }; a.value = ""; delete a.dataset.fy; form.classList.remove("is-done"); poke(); };
    const unstash = () => { const k = held; held = null; if (!k) return; a.value = k.v; if (k.fy) a.dataset.fy = k.fy; form.classList.toggle("is-done", !!k.v.trim() && k.done); poke(); return k; };
    const sync = () => { if (!a || !form) return; const ro = h.classList.contains("ro-page");
      /* a roaster's page is its own place: the search that led there is put aside (box and list), so the page shows all that roaster's coffees
         and a search made there looks among them. Leaving drops that search and brings the earlier one back */
      if (ro && !wasRo) { if (!held) stash(); setQ(""); }
      else if (!ro && wasRo) { const k = unstash(); a.value = k ? k.v : ""; if (!k || !k.v.trim()) form.classList.remove("is-done"); setQ(k ? k.q : ""); poke(); }
      wasRo = ro; };
    if (a && form) new MutationObserver(sync).observe(h, { attributes: true, attributeFilter: ["class"] }); }
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest(".ro-back-q"); if (!a) return; e.preventDefault();
    $("roBack").click(); });   /* the way out of a roaster's page offered with its search results */
  new MutationObserver(() => { try { window.__searchHint && window.__searchHint(); } catch (e) {} }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });   // the box's count follows the page it is on
  const mineOn = () => { if (document.documentElement.classList.contains("mine")) return; document.documentElement.classList.add("mine"); };   /* for this visit only: the next one starts without it again */
  /* and away again once back at the opening screen */
  const mineOff = () => { document.documentElement.classList.remove("mine"); };
  let mineY = 0; addEventListener("scroll", () => { const y = scrollY; if (y < 60 && mineY >= 60) mineOff(); mineY = y; }, { passive: true });   /* scrolled back up to the opening screen */
  try { localStorage.removeItem("mine"); } catch (e) {}
    document.addEventListener("click", (e) => { const t = e.target.closest && e.target.closest("#wmBag, #bags .btn"); if (t && !(t.id === "wmBag" && e.isTrusted && !DESK && window.__scanBag)) mineOn(); }, true);
  // "Scan a bag" does what it says: on a phone, a tap opens the camera on the bag (27/11/2026: it used to drop you at a text box with
  // the scan button further down). On a computer there's no camera to point, so it goes to the box, where you can type what the
  // bag says (its Scan pill shows the QR code for your phone). The page's own jumps to the box (.click() from code) never open the camera
  // on a computer too (28/11/2026): the bag's scan itself, the QR that opens it on your phone, never a scroll down to a text box
  // (29/11/2026) on a phone, Scan a bag opens the camera straight away: no jump to the typing box first. The box shows up only
  // with something to show (the reading to check, or why it couldn't read)
  const openBag = (scan) => { if (scan && !DESK && window.__scanBag) { try { window.__scanBag(); } catch (e) {} return; } mineOn(); if (scan && DESK && $("scanBtn")) { $("scanBtn").click(); return; } jumpTo($("coffee")); };
  if ($("wmBag")) $("wmBag").onclick = (e) => openBag(!!(e && e.isTrusted));
  window.__openBagScan = () => openBag(true);   // the small Scan a bag pill in the bar: the camera straight away, never a scroll down to the box (30/11/2026)
