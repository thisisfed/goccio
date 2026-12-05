  // ---------- the example at the top: a different coffee and brewer each visit, worked out by the same recipe engine ----------
  const EXAMPLES = [
    { text: "Washed Ethiopia, light roast", brewer: "v60", dose: 15 },
    { text: "Natural Ethiopia, light roast", brewer: "v60", dose: 20, method: "fourSix" },
    { text: "Washed Panama Gesha, very light roast", brewer: "v60", dose: 15, method: "rao" },
    { text: "Washed Kenya, light roast", brewer: "origami", dose: 15 },
    { text: "Natural Ethiopia, light roast", brewer: "kalita", dose: 15 },
    { text: "Honey Costa Rica, medium roast", brewer: "kalita", dose: 20 },
    { text: "Washed Colombia, medium roast", brewer: "chemex", dose: 30 },
    { text: "Anaerobic Colombia, light roast", brewer: "switch", dose: 20 },
    { text: "Washed Rwanda, light roast", brewer: "clever", dose: 15 },
    { text: "Washed Guatemala, medium roast", brewer: "aero", dose: 15 },
    { text: "Natural Brazil, medium-dark roast", brewer: "press", dose: 30 },
    { text: "Washed Burundi, light roast", brewer: "v60", dose: 30 },
  ];
  // always on show: a new example every few seconds, all of them in a shuffled order before any comes round again
  let exQ = [], exLast = -1, exH = 0;
  const exNext = () => { if (!exQ.length) { exQ = EXAMPLES.map((_, i) => i).sort(() => Math.random() - 0.5); if (exQ[0] === exLast && exQ.length > 1) exQ.push(exQ.shift()); }
    return (exLast = exQ.shift()); };
  // the arrow next to Example folds it away and back; kept on this device
  const EX_FOLD = "v60.exFold";
  const exFold = (on) => { const ex = document.querySelector(".g-ex"), b = $("exTog"); if (!ex || !b) return; if (on && ex.closest("#footEx")) on = false;   /* in the footer it never folds: the footer's own fold does that */
    ex.classList.toggle("fold", on); document.documentElement.classList.toggle("ex-fold", on); b.setAttribute("aria-expanded", String(!on)); b.setAttribute("aria-label", on ? "Show the example" : "Hide the example");
    // folded it is the fold's title; open, a short tag on the right, so the coffee's name keeps to one line and every example sits at the same height
    b.textContent = LANG === "it" ? "Esempio" : "Example";   // folded or open: one short word on the right, next to its arrow
    if (!on) try { layGlimpse(); } catch (e) {} requestAnimationFrame(() => { try { exAlign(); } catch (e) {} }); };
  // the Example under the recipe's buttons: its rule as far below them as the rule above them; folded, its label as far over the
  // next rule as under its own, like the folds above (measured, so it holds in every browser and at every size)
  function exAlign() { const ex = document.querySelector(".ex-sec"), gx = document.querySelector(".g-ex"), lab = $("exTog"), sh = document.querySelector("#recipe .share");
    const out = ex && ex.nextElementSibling && ex.nextElementSibling.matches(".outro") ? ex.nextElementSibling : null; if (!ex || !gx || !lab) return;
    ex.style.marginTop = ""; if (out) out.style.marginTop = "";
    const px = (el, k) => parseFloat(getComputedStyle(el)[k]) || 0;
    if (!$("recipe").hidden && $("journal").hidden && sh && sh.offsetHeight) {
      const bt = Math.max(...[...sh.children].filter((c) => c.offsetHeight).map((c) => c.getBoundingClientRect().bottom));
      ex.style.marginTop = (px(ex, "marginTop") - (gx.getBoundingClientRect().top - bt - 14)) + "px"; }
    if (out && gx.classList.contains("fold")) { const g = gx.getBoundingClientRect(), l = lab.getBoundingClientRect(), o = out.getBoundingClientRect();
      out.style.marginTop = (px(out, "marginTop") - ((o.top - l.bottom) - (l.top - g.top))) + "px"; } }
  window.exAlign = exAlign; addEventListener("resize", () => requestAnimationFrame(exAlign)); if (document.fonts) document.fonts.ready.then(exAlign);
  // the Example lives in the footer with Disclaimer, Methods, Sources and Credits (26/11/2026): its fold is the footer's own
  // summary, and each example stays 10 s from the moment it opens (the clock starts on opening, not on page load)
  let exT = 0; const exTick = () => { clearInterval(exT); exT = setInterval(() => { const fig = document.querySelector(".glimpse"); if (!fig || document.hidden || fig.closest(".g-ex.fold")) return;
    const r = fig.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;   // only while you can see it
    fig.classList.add("swap"); setTimeout(() => { try { renderExample(); } catch (e) {} fig.classList.remove("swap"); }, 300); }, 10000); };   // a new one every 10 s
  { const fe = $("footEx"), gx = document.querySelector(".g-ex");
    if (fe && gx) { fe.appendChild(gx); if ($("exTog")) $("exTog").hidden = true;
      // always unfolded inside: the footer's own slide measures its full height, so opening glides in one go (a fold inside made it jump)
      exFold(false); document.documentElement.classList.add("ex-fold");
      fe.addEventListener("toggle", () => { if (fe.open) { try { exFold(false); layGlimpse(); } catch (e) {} exTick(); } else clearInterval(exT); }); }   /* (05/12/2026) "Example in the footer doesn't open again": a brew folded it away (08-water-render.js, from when it sat on the page), and the footer then opened an empty fold. Opening it unfolds it, always */
    else if ($("exTog")) { $("exTog").onclick = () => { const f = document.querySelector(".g-ex").classList.contains("fold"); exFold(!f); if (f) exTick(); }; exFold(true); } }
  // the labels under the example's bar, on one line: each at its step's time. One that would touch the label before it
  // moves right a little (up to 16px) if that's enough; otherwise it's left out (its segment still shows). Done holds the right end.
  function layGlimpse() {
    const ul = document.querySelector(".glimpse .g-pours"); if (!ul) return;
    const W = ul.clientWidth; if (!W) return;
    const lis = [...ul.children], GAP = 12, NUDGE = 16;
    lis.forEach((li) => { li.style.top = "0px"; li.style.left = ""; li.style.display = ""; });
    const rowH = Math.max(...lis.map((li) => li.offsetHeight), 0);
    const done = lis.find((li) => li.classList.contains("end")), limit = W - (done ? done.offsetWidth + GAP : 0);
    /* (02/12/2026) every pour keeps its label (a 5-pour Kalita lost its last one, a bar with nothing under it): each sits at its own time when
       there is room, is pushed right when the one before is in the way, and the row is pushed back from Done when it runs out of space */
    const L = lis.filter((x) => x !== done), ws = L.map((li) => li.offsetWidth), need = ws.reduce((a, c) => a + c, 0), gap = L.length > 1 ? Math.max(4, Math.min(GAP, (limit - need) / (L.length - 1))) : GAP;
    const xs = []; let lastEnd = -Infinity;
    L.forEach((li, i) => { const x0 = Math.min(parseFloat(li.style.getPropertyValue("--p")) * W, W - ws[i]); xs[i] = Math.max(x0, lastEnd + gap, 0); lastEnd = xs[i] + ws[i]; });
    let cap = limit; for (let i = L.length - 1; i >= 0; i--) { if (xs[i] + ws[i] > cap) xs[i] = Math.max(0, cap - ws[i]); cap = xs[i] - gap; }
    L.forEach((li, i) => li.style.setProperty("left", xs[i] + "px", "important"));
    ul.style.height = (rowH + 6) + "px";
  }
  addEventListener("resize", () => { if (document.querySelector(".g-ex")) layGlimpse(); });
  window.__ex = (i) => { exQ = [i]; renderExample(); return EXAMPLES.length; };
  function renderExample() {
    const fig = document.querySelector(".glimpse"); if (!fig) return;
    const ex = EXAMPLES[exNext()];
    let r; try { r = engine({ ...DEFAULTS, doses: {}, text: ex.text, brewer: ex.brewer, dose: ex.dose, method: ex.method || "best", goal: "light", roast: "auto", process: "auto", bag: null }, { noPrefs: true }); } catch (e) { return; }
    const brewer = ex.brewer === "v60" ? (METHOD_REF[r.m] ? "V60, " + METHOD_REF[r.m] : "V60") : BREWERS[ex.brewer].name;
    const P = r.pours || [], end = r.hi || r.lo || (P.length ? P[P.length - 1].t + 60 : 180), T = end + 20;   // the same scale as brew mode's bar
    const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, "0")}`;
    fig.querySelector(".g-name").textContent = ex.text;
    let eg = fig.querySelector(".g-brewer"); if (!eg) { eg = document.createElement("span"); eg.className = "g-brewer"; fig.querySelector("figcaption").after(eg); }
    eg.textContent = brewer;
    const ARR = '<span class="arr">→</span>';
    // each number says what it is: the grinder (C40), the coffee (and the water it goes to) and the water's heat (H2O)
    fig.querySelector(".g-specs").innerHTML = `<span><i class="gk">C40</i><b>${r.clicks}</b> clk</span><span><i class="gk">Coffee</i><b>${r.dose}</b>${ARR}<b>${r.water}</b> g</span>${r.temp != null ? `<span><i class="gk">H<sub>2</sub>O</i><b>${r.temp}</b>°C</span>` : ""}`;
    // every step under the bar at its own time; where two would touch, layGlimpse() drops the later one to the next line
    const items = P.map((p) => { const pos = p.t / T;
      return `<li style="--p:${pos.toFixed(3)}"><span>${mmss(p.t)}</span>${p.act ? `<i>${esc(p.lbl)}</i>` : `<b>${p.to}</b>`}</li>`; }).join("");
    fig.querySelector(".g-pours").innerHTML = items + `<li class="end"><span>${mmss(end)}</span><i><em>Done</em><svg class="ex-tick" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M4 12.5l5 5L20 6.5"/></svg></i></li>`;
    // the bar from brew mode: a segment for each pour and the green window to finish in
    let bar = fig.querySelector(".g-bar"); if (!bar) { bar = document.createElement("div"); bar.className = "bv-bar g-bar"; bar.setAttribute("aria-hidden", "true"); fig.querySelector(".g-pours").before(bar); }
    bar.innerHTML = (r.lo != null && r.hi != null ? `<div class="win" style="left:${(r.lo / T) * 100}%;width:${((r.hi - r.lo) / T) * 100}%"></div>` : "") +
      P.map((p) => `<div class="seg${p.act ? " act" : ""}" style="left:${(p.t / T) * 100}%;width:${Math.max(1.2, ((p.dur || 6) / T) * 100)}%"></div>`).join("");
    const w0 = bar.querySelector(".win"); if (w0) w0.classList.add("lit");   // a still picture of the whole brew: nothing moves
    layGlimpse();
    // the page below never jumps as the examples change: the box keeps the height of the tallest one shown so far
    fig.style.minHeight = "";   // no room kept for a taller example: Coffees follows right under it
    fig.setAttribute("aria-label", `Example recipe: ${ex.text} on the ${brewer}. ${r.clicks} C40 clicks, ${r.dose} g coffee to ${r.water} g water${r.temp != null ? ", " + r.temp + "°C" : ""}, done by about ${mmss(end)}.`);
  }


