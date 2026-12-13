  // (08/12/2026) the hero film is gone (it played only with ?film): what stays is the page's "scrolled" mark
  { const sc = () => document.documentElement.classList.toggle("scrolled", scrollY > 2); sc(); addEventListener("scroll", sc, { passive: true }); }
  // a day heading pinned under the top bar fills the strip above it (the 12 px that match the space under its text)
  // and it stays only as long as its own coffees: when its line meets the bottom of the last one's buttons, they go up together
  // (rather than holding on until the end of the whole list and then jumping away)
  { let q0 = 0; const mark = () => { q0 = 0; const hs = document.querySelectorAll(".shelf .grp.day-g");
        if (!hs.length) return; const t0 = parseFloat(getComputedStyle(hs[0]).top) || 61;
      hs.forEach((h) => { const was = parseFloat(h.dataset.dy || "0"), t = h.getBoundingClientRect().top - was;   // where it would be without the push
        // it goes away with the day's last coffee: the list runs on into older ones with no heading of their own, so it stops where the day changes
        let last = null; for (let n = h.nextElementSibling; n && !n.classList.contains("day-g"); n = n.nextElementSibling) if (n.classList.contains("item")) { last = n; }   /* one line for the whole list now: it goes up only with the last coffee */
        const r0 = last && last.querySelector(":scope > .r"), row = last && (r0 && r0.offsetHeight ? r0 : last), lim = row ? row.getBoundingClientRect().bottom : Infinity;   /* its line meets the bottom of the buttons, then they go up together */
        const dy = Math.min(0, lim - (t + h.offsetHeight));
        if (Math.abs(dy - was) > 0.25) { h.dataset.dy = dy.toFixed(1); h.style.transform = dy ? `translateY(${dy.toFixed(1)}px)` : ""; }
        { const was0 = h.classList.contains("stuck"); h.classList.toggle("stuck", t <= t0 + 1.5); if (was0 !== h.classList.contains("stuck") && window.__searchHint) window.__searchHint(); }   // the box's hint becomes "Search" while this line is pinned
        // its words follow the coffee under it: "25 coffees added today", then "170 coffees added yesterday" once yesterday's come up (no line in the list itself)
        { const dt = window.__dayT || {}, edge = h.getBoundingClientRect().bottom; let d = h.dataset.day;
          if (h.classList.contains("stuck")) for (const n of document.querySelectorAll(".shelf .item[data-day]")) { if (!n.dataset.day) continue; if (n.getBoundingClientRect().bottom > edge + 1) { d = n.dataset.day; break; } }
          if (d && dt[d] && h.dataset.shown !== d && !(window.__swHintOn && window.__swHintOn())) { const sp = h.querySelector(".day-t"); if (sp) sp.innerHTML = dt[d]; h.dataset.shown = d; } } });
      // "230 coffees added today" once the Coffees title is out of view: decided by where the title is, so the words don't flicker as the heading pins
      { const ttl = document.getElementById("sh"), bar = document.querySelector(".top"), off = !!(ttl && bar && ttl.getBoundingClientRect().bottom < bar.getBoundingClientRect().bottom + 4);
        hs.forEach((h) => h.classList.toggle("say-what", off)); } };   /* pinned (or held there by the list) and on its way out: the strip over it stays filled, so nothing peeks between it and the bar */
    addEventListener("scroll", () => { if (!q0) q0 = requestAnimationFrame(mark); }, { passive: true });
    addEventListener("resize", () => { if (!q0) q0 = requestAnimationFrame(mark); }, { passive: true });
    // also when the page opens part-way down (a refresh keeps the scroll) and when the list changes (Load more, a filter): no scroll
    // happens then, and an unmarked heading pinned under the bar let the coffees show through above and behind it
    addEventListener("pageshow", () => requestAnimationFrame(mark)); addEventListener("load", () => { mark(); setTimeout(mark, 400); setTimeout(mark, 1500); });
    { const sh0 = document.getElementById("shelf"); if (sh0 && "MutationObserver" in window) new MutationObserver(() => { if (!q0) q0 = requestAnimationFrame(mark); }).observe(sh0, { childList: true }); } }
  /* (08/12/2026) Deep clean: the drop that talked was never on screen any more, so the chat speaks to a buddy that does nothing:
     busy() is false, landed() is true, every move is a no-op. (13/12/2026) His eyes and blinks went with the last of his drawings */
  const makeBuddy = (el, opt = {}) => { if (!el) return null; el.addEventListener("click", () => { if (opt.tap) opt.tap(); });   /* a tap still opens the chat (the tests use it) */ const noop = () => {}, fixed = { busy: () => false, landed: () => true, S: {} }, cache = {};
    return new Proxy({}, { get: (t, k) => (k in fixed ? fixed[k] : typeof k === "string" && k !== "then" ? (cache[k] = cache[k] || noop) : undefined), has: () => true }); };
