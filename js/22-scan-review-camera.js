  // ---- 4. review sheet: every field editable, with how sure the reader is; nothing is applied until you say so ----
  const PROC_OPTS = [["", "Unknown"], ["washed", "Washed"], ["natural", "Natural"], ["honey", "Honey"], ["anaerobic", "Anaerobic"], ["cofer", "Co-ferment / Infused"], ["decaf", "Decaf"]];
  const ROAST_OPTS = [["", "Unknown"], ["vlight", "Very light"], ["light", "Light"], ["medium", "Medium"], ["mdark", "Medium-dark"], ["dark", "Dark"]];
  const FIELD_ROWS = [["roaster", "Roaster"], ["name", "Coffee"], ["origin", "Origin"], ["process", "Process"], ["variety", "Variety"]];   // no roast or roast date here: the Roast row in What’s brewing? has the roast   // no tasting notes: the site never shows or uses them
  let review = null;
  function showReview(fields, raw, own) {
    document.documentElement.classList.add("mine", "bag-review"); document.documentElement.classList.remove("bag-read");   // a reading to check: now the bag's section is wanted, without the typing box or the scan button over it (29/11/2026)
    const sm = shelfMatch(fields);
    review = { fields, raw, match: sm && sm.pick || null, sure: !!(sm && sm.sure), choices: sm && sm.choices || null, fix: scanFixOf(fields, sm) };
    // found on today's list: the listing's details are the roaster's own, so they fill the sheet (the label's reading stays where the listing is silent)
    if (review.match && review.sure) { const m = review.match, put = (k, v) => { if (v) fields[k] = { v, c: "high", why: "", src: "list" }; };   // a sure match only: a likely one is offered with a button, and the sheet keeps what the label says
      put("name", calm(m.name)); put("roaster", m.roaster); put("origin", m.origin); put("variety", m.variety);
      if (m.process && PROC_OPTS.some(([k]) => k === procKey(m.process))) put("process", procKey(m.process));
      if (m.roast && ROAST_OPTS.some(([k]) => k === m.roast)) put("roast", m.roast); }
    /* (02/12/2026) "After the bag is scanned take me to the chat. If it's a match show widget, if unsure ask me questions. I do not want to
       see this page ever again": every scan answers in the chat now, wherever it was started from */
    /* (15/12/2026) "yes, ask": two to four roasters have a coffee of the name read and no roaster was read. "Whose bag is it?" is asked here, on the
       scan's own sheet, with those roasters and None of these; it never needs the chat (hidden since 13/12). None of these leaves the sheet as a
       form to type into (own). A pick is the answer: it opens that coffee, teaches the phone the label's form and is filed as a correction */
    const ask = !own && review.choices && review.choices.length >= 2 && review.choices.length <= 4;
    if (ask || own) window.__bagHook = null;
    else if (!(window.__bagHook && window.__bagHook.until > Date.now()) && window.__scanToChat) window.__bagHook = Object.assign(window.__scanToChat, { until: Date.now() + 5 * 60000 });
    if (window.__bagHook && window.__bagHook.until > Date.now()) { if (applyReview(false)) return; const h = window.__bagHook; window.__bagHook = null; closeReview(); $("scanMsg").textContent = ""; h("", null); return; }   // asked from the chat: no sheet on the page, the reading goes straight back to the chat (it can be corrected there)
    const withBag = (m) => {
      const nts = fields.notes && fields.notes.v ? String(fields.notes.v).split(/\s*,\s*/).filter(Boolean).map((n) => n.charAt(0).toUpperCase() + n.slice(1).toLowerCase()) : [];
      /* (01/12/2026) the bag in your hand wins: a roaster's label and its web page don't always agree (Climpson's Sasaba: the bag says
         Bergamot, Jasmine, Peach, the page Apricot, Bergamot, Black Tea), so notes read clearly off the bag replace the listing's; a doubtful reading never does */
      const bagSure = nts.length >= 2 && nts.length <= 8 && fields.notes.c !== "low" && nts.every((n) => n.length <= 28 && /^[\p{L}][\p{L} '&-]*$/u.test(n));
      return (bagSure || (m.past && !(m.notes && m.notes.length))) && nts.length ? { ...m, notes: nts, notes_bag: true } : m; };
    const box = $("scanReview"), dot = (c) => `<i class="sc-dot ${c || "none"}" title="${c ? c + " confidence" : "not found"}"></i>`;
    const input = (k, f) => k === "process" || k === "roast"
      ? `<select data-f="${k}">${(k === "process" ? PROC_OPTS : ROAST_OPTS).map(([v, t]) => `<option value="${v}"${(f.v || "") === v ? " selected" : ""}>${t}</option>`).join("")}</select>`
      : `<input data-f="${k}" value="${esc(f.v || "")}" placeholder="${k === "date" ? "19/11/26" : "Not found"}"${' autocapitalize="words"'}>`;
    const m = review.match, ch = review.choices;
    box.innerHTML = `${m ? (review.sure
        ? `<div class="sc-match sure"><p class="sc-hit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>It’s a match!</p></div>`
        : `<div class="sc-match"><span>Looks like this one from today’s list: <b>${esc(m.roaster)}, ${esc(calm(m.name))}</b>.</span><button type="button" class="pill" id="scUseListing">Use the listing</button></div>`)
      : ch && !own ? `<div class="sc-match"><span>${ch.length === 2 ? "Two" : ch.length === 3 ? "Three" : "Four"} roasters have a coffee called ${esc(calm(ch[0].name).split(/:|\(/)[0].trim())} today. Whose bag is it?</span><span class="sc-pick">${ch.map((r, i) => `<button type="button" class="pill" data-pick="${i}">${esc(r.roaster)}</button>`).join("")}<button type="button" class="pill" id="scNone">None of these</button></span></div>` : ""}
      <div class="sc-rows">${FIELD_ROWS.map(([k, lbl]) => { const f = fields[k] || { v: null }; return `<label class="sc-row"><span class="sc-l">${k === "date" && f.kind === "best" ? "Best before" : lbl}</span>
        <span class="sc-in">${input(k, f)}${dot(f.v ? f.c : null)}</span></label>`; }).join("")}</div>
      <p class="sc-key">${dot("high")}Sure ${dot("medium")}Check it ${dot("low")}A guess. Fix anything it misread.</p>
      ${m ? `<div class="sc-btns"><button type="button" class="pill" id="scBag">Add to my bags</button></div>` : ""}
      <div class="sc-btns"><button type="button" class="pill on" id="scUse">Use these</button><button type="button" class="pill" id="scAgain">Scan again</button><button type="button" class="pill" id="scCancel">Cancel</button></div>`;
    box.hidden = false; box.classList.toggle("only-match", !!(m && review.sure));
    if (m && review.sure) { box.querySelectorAll(".sc-rows, .sc-key, .sc-btns").forEach((x) => x.remove()); $("scanMsg").textContent = "";
      const mine = review;
      // (30/11/2026) then the coffee opens as it does from the list, in its own row: its tags, its name and notes, the recipe under them
      const m1 = withBag(m);
      setTimeout(() => { if (review !== mine) return; closeReview(); openListed(m1); }, 1800); return; }   // on to What's brewing, from its title: the coffee filled in, the choices, the recipe
    box.querySelectorAll("[data-f]").forEach((x) => x.addEventListener("input", () => { const f = review.fields[x.dataset.f] = { ...(review.fields[x.dataset.f] || {}), v: x.value.trim() || null, c: "high", why: "edited by you" };
      const d = x.parentNode.querySelector(".sc-dot"); d.className = "sc-dot " + (f.v ? "high" : "none"); }));
    $("scUse").onclick = () => applyReview(); $("scCancel").onclick = closeReview;
    // Add to my bags: the same as Use these, then straight into My bags (with the roast date, if there is one)
    // Add to my bags: only for a bag found on today's list. Sets the coffee, saves that listing (shown Saved in the list), goes to My bags
    if (m) $("scBag").onclick = () => { closeReview(); $("scanMsg").textContent = ""; brewThis(m, false); if (!hasBag(m)) toggleBag(m); renderShelf(); syncBagBtn(); jumpTo($("bags")); };
    $("scAgain").onclick = () => { closeReview(); startScan(); };
    if (m && $("scUseListing")) $("scUseListing").onclick = () => { closeReview(); $("scanMsg").textContent = ""; openListed(withBag(m)); };
    if (ch) box.querySelectorAll("[data-pick]").forEach((x) => x.onclick = () => { const r = ch[+x.dataset.pick], fx = review.fix;
      try { if (!(fields.roaster && fields.roaster.v)) formLearn(r.roaster, formSig(raw)); } catch (e) {}   // the phone remembers whose label this is (js/36-scan-forms.js)
      try { if (window.__scanFix && typeof r.url === "string" && /^https?:\/\//.test(r.url)) window.__scanFix("pick", { fix: fx }, { chosen: r.url }); } catch (e) {}
      closeReview(); $("scanMsg").textContent = ""; openListed(withBag(r)); });
    if ($("scNone")) $("scNone").onclick = () => { showReview(fields, raw, true); const i = $("scanReview").querySelector('[data-f="roaster"]'); if (i) i.focus(); };
    if (ask) { box.querySelectorAll(".sc-rows, .sc-key, .sc-btns").forEach((x) => x.remove()); try { window.__scanFix && window.__scanFix("asked", { fix: review.fix }); } catch (e) {}
      $("scanMsg").textContent = ""; box.scrollIntoView({ behavior: "smooth", block: "nearest" }); return; }
    $("scanMsg").textContent = fields.back && !(fields.name && fields.name.v) && !review.match ? "That looks like the back of the bag. Here’s what it says: scan the front for the coffee’s name, or type it in." : fields.brand && !review.match ? `${fields.brand} isn’t on Goccio’s list of specialty roasters, but the recipe works from what the bag says. Check it, then Use these.` : "Here’s what the label says. Check it, then Use these.";
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  // the What's brewing box grows and shrinks with the coffee's name
  { const ta = $("coffeeIn"), fit = () => { ta.style.height = ""; ta.style.minHeight = ""; ta.rows = 2; if (!ta.value) return; ta.rows = 1; ta.style.minHeight = "0"; ta.style.height = "auto"; ta.style.height = (ta.scrollHeight + (ta.offsetHeight - ta.clientHeight)) + "px"; };
    ta.addEventListener("input", fit); addEventListener("resize", fit); window.__fitCoffee = fit;
    const d = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value"); Object.defineProperty(ta, "value", { get() { return d.get.call(this); }, set(v) { d.set.call(this, v); try { fit(); } catch (e) {} }, configurable: true });
    new MutationObserver(fit).observe($("coffee"), { attributes: true, attributeFilter: ["hidden"] }); fit(); }
  window.__useScan = () => !!(review && !$("scanReview").hidden && applyReview());
  function closeReview() { const b = $("scanReview"); b.hidden = true; b.innerHTML = ""; b.classList.remove("only-match"); review = null; document.documentElement.classList.remove("bag-review"); }
  window.__showReview = (f, raw) => showReview(f, raw);   // for checking the review sheet by hand
  // a coffee opened on its own, not in its row (a sold-out coffee from a link, a shared recipe): shown as on the list, tags then
  // "Roaster: Name. Notes." over "Recipe" (30/11/2026: /go/orea opened with the coffee tucked into a cell below "Recipe")
  window.coHead = (r, land) => { if (!r || !(r.name || r.roaster)) return; let bc = $("bagCard"); if (!bc) { bc = document.createElement("div"); bc.id = "bagCard"; bc.className = "bag-card item"; const ask = document.querySelector("#coffee .ask"); if (ask) ask.prepend(bc); }
    const tg = (t, c = "") => `<span class="tg${c ? " " + c : ""}">${t}</span>`, pv = r.process ? tr(String(r.process)) : "";
    const tags = [r.origin ? originTag(r.origin) : "", pv ? procTag(esc(pv.charAt(0).toUpperCase() + pv.slice(1)), procTone(String(r.process))) : tg(LANG === "it" ? "Processo non indicato" : "Process not listed", "miss p-none"), r.variety ? varietyTag(r.variety) : tg(LANG === "it" ? "Varietà non indicata" : "Variety not listed", "miss v-none"), roastTag(r)].filter(Boolean).join("");
    const nm = esc(capName(String(r.name || "")).replace(/^\s*(?:espresso|filter|filtro|omni)\s*[-–—:|]\s*/i, "")).replace(/[.!?…]+$/, "");
    const nt = (Array.isArray(r.notes) ? r.notes : []).filter((n) => typeof n === "string" && n.trim()).slice(0, 6).map((n) => n.split(" ").map((x) => /^[A-ZÀ-Ý][a-zà-ÿ'’-]*$/.test(x) ? x.toLowerCase() : x).join(" ")).map((n) => window.__itNote ? window.__itNote(n) : n), and = LANG === "it" ? " e " : " and ";
    const notes = nt.length ? `<span class="s-t s-line">${esc(nt.length > 1 ? nt.slice(0, -1).join(", ") + and + nt[nt.length - 1] : nt[0]).replace(/^./, (x) => x.toUpperCase())}.</span>` : "";
    bc.innerHTML = `<div class="l"><div class="c-top"><p class="tags">${tags}</p></div><p class="name sent ss">${window.__sentence(r, { name: nm, roLink: false, tastes: window.__sentenceNotes ? window.__sentenceNotes(Array.isArray(r.notes) ? r.notes : []) : [] })}</p></div>`;   /* (04/12/2026) the 27/11 sentence */
    document.documentElement.classList.add("bag-read"); document.documentElement.classList.remove("bag-review");
    [0, 150, 500, 1000].forEach((ms) => setTimeout(() => { try { window.recGrid && recGrid(); } catch (e) {} }, ms));
    if (land) setTimeout(() => { try { jumpTo(bc); } catch (e) {} }, 60); };
  // Goccio's sign-off: under the list on the home page, at the foot of the page on a recipe or the journal (30/11/2026)
  { const place = () => { const w = document.querySelector(".wb-sign"), h = document.documentElement, on = (id) => { const el = $(id); return !!el && !el.hidden && getComputedStyle(el).display !== "none" && el.offsetHeight > 0; },
        home = !h.classList.contains("mine") && !h.classList.contains("brew-in") && on("shelves") && !on("recipe"),
        to = home || !h.classList.contains("eng") ? $("coffee") : $("outroSec");   /* (05/12/2026) the old recipe page (#outroSec) is off-screen now: the big Goccio always stays at the foot of the page, after a brew too */ if (!w || !to || w.parentElement === to) return; if (document.documentElement.classList.contains("gd-open")) return; to.appendChild(w); };
    const mo = new MutationObserver(place); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    ["recipe", "shelves", "journal"].forEach((id) => { const el = $(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ["hidden", "class", "style"] }); });
    addEventListener("scroll", () => { if (!place.q) place.q = requestAnimationFrame(() => { place.q = 0; place(); }); }, { passive: true }); place(); }
  function applyReview(land = true) {
    setTimeout(() => { window.__scanUsed = ($("coffeeIn").value || "").trim() || null; try { const so = document.querySelector(".scan-opt"); if (so && window.__scanUsed) so.hidden = true; } catch (e) {} }, 0);
    const f = review.fields, v = (k) => (f[k] && f[k].v) || null, PL = { washed: "washed", natural: "natural", honey: "honey", anaerobic: "anaerobic", anwashed: "anaerobic washed", cofer: "co-fermented", decaf: "decaf" };
    // the roast isn't on the review sheet: only today's list (or a bag you confirmed before) can say it; otherwise you pick it or scan the beans
    const roastKnown = f.roast && f.roast.v && (f.roast.src === "list" || /last scan/.test(f.roast.why || "")) ? f.roast.v : null;
    const line = [v("roaster"), v("name"), v("origin"), v("variety"), v("process") ? PL[v("process")] : null, roastKnown ? ROAST[roastKnown].label + " roast" : null].filter(Boolean).join(", ");
    if (!line.trim()) { $("scanMsg").textContent = "Nothing to use yet. Type the coffee, or scan again."; return false; }
    if (window.__bagHook && window.__bagHook.until > Date.now()) { const h = window.__bagHook, mt = review.match || null, sure = !!review.sure, ff = { roaster: v("roaster"), name: v("name"), origin: v("origin"), variety: v("variety"), process: v("process"), roast: roastKnown, date: v("date"), fix: review.fix || null,
        /* (15/12/2026) for what the phone remembers of a label (js/36-scan-forms.js): whether the roaster is only a likely one, the roaster the scan read for itself, and the label's form */
        soft: (v("roaster") && f.roaster.soft) || null, roRead: v("roaster") && !f.roaster.soft ? v("roaster") : "", form: formSig(review.raw) }; window.__bagHook = null; closeReview(); $("scanMsg").textContent = ""; h(line, mt, sure, ff); return true; }   // asked by the chat: the reading goes back there
    // (30/11/2026) what you confirmed is a coffee on the list (its roaster and name): it opens as it does from the list, not as typed words
    { const sm = v("roaster") && v("name") ? shelfMatch(f) : null, pk = sm && sm.pick;
      if (pk && sameRo(pk.roaster, v("roaster")) && (sm.sure || coreWords(pk.name).join(" ") === coreWords(v("name")).join(" ") || norm(calm(pk.name)).includes(norm(v("name"))))) {
        const nts = v("notes") ? String(v("notes")).split(/\s*,\s*/).filter(Boolean).map((n) => n.charAt(0).toUpperCase() + n.slice(1).toLowerCase()) : [];
        const r = pk.past && !(pk.notes && pk.notes.length) && nts.length ? { ...pk, notes: nts } : pk;
        closeReview(); $("scanMsg").textContent = ""; openListed(r); return true; } }
    // remember what you confirmed, so this bag reads better next time
    if (v("roaster") && v("name")) { const mem = scanMem(), k = norm(v("roaster")) + "|" + norm(v("name"));
      mem[k] = { origin: v("origin"), process: v("process"), variety: v("variety"), roast: roastKnown };
      try { const keys = Object.keys(mem); if (keys.length > 60) delete mem[keys[0]]; localStorage.setItem(SCAN_MEM, JSON.stringify(mem)); } catch (e) {} }
    // (30/11/2026) the bag shown as a coffee on the list: its tags, then "Roaster: Name.", never the typing box
    state.card = { t: line, roaster: v("roaster"), name: v("name"), origin: v("origin"), process: v("process") ? (PL[v("process")] || v("process")) : "", variety: v("variety"), notes: v("notes") ? String(v("notes")).split(/\s*,\s*/).filter(Boolean) : [] };
    state.text = line; state.bag = null; state.roastPhoto = null;
    state.process = v("process") || "auto"; state.listProc = null; state.roast = roastKnown || "auto";
    const d = v("date"), dm = d && (d.match(/^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4}|\d{2})$/) || d.match(/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{4}|\d{2})$/)),
      mi = !dm ? -1 : /\d/.test(dm[2]) ? +dm[2] - 1 : MON.en.findIndex((m) => m.toLowerCase() === dm[2].slice(0, 3).toLowerCase());   // 19 Nov 2026, or 19/11/2026 typed by hand
    state.scanRoasted = dm && mi >= 0 && f.date.kind !== "best" ? `${dm[3].length === 2 ? "20" + dm[3] : dm[3]}-${String(mi + 1).padStart(2, "0")}-${dm[1].padStart(2, "0")}` : null;   // a roast date goes straight into My bags if you add it
    $("coffeeIn").value = line; saveState(); renderAllOpts(); closeReview();
    $("scanMsg").textContent = ""; build(false); if (land) landBrewing();
    return true;
  }

  // ---- 5. getting the picture: live camera when there is one, a photo otherwise ----
  const pickPhoto = () => { const i = $("scanIn"); i.value = ""; i.click(); };
  let noCam = false;   // the camera was refused once: straight to the photo picker after that
  const startScan = () => (!noCam && navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? liveScan() : pickPhoto());
  window.__scanBag = () => { closeReview(); startScan(); };   // Goccio's chat opens the bag camera too
  $("scanBtn").onclick = () => { closeReview(); startScan(); };
  // a computer has no camera to scan with: the scan pills show a QR code that opens this page, this recipe, on the phone
  const DESK = matchMedia("(hover: hover) and (pointer: fine)").matches;
  // a word from the scanner (couldn't read it, not a coffee, no connection) brings the bag's section into view with it (29/11/2026)
  { const sm = $("scanMsg"); if (sm && "MutationObserver" in window) new MutationObserver(() => { if (!sm.textContent.trim() || document.documentElement.classList.contains("mine")) return; document.documentElement.classList.add("mine"); try { jumpTo($("coffee")); } catch (e) {} }).observe(sm, { childList: true, characterData: true, subtree: true }); }
  function showQR() {
    const ov = $("qrView"), draw = () => { const q = qrcode(0, "M"); q.addData(location.href.replace(/[?&]scantest\b/, "")); q.make();
      const n = q.getModuleCount(); let d = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
      $("qrImg").innerHTML = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true"><path fill="#000" d="${d}"/></svg>`;
      ov.hidden = false; requestAnimationFrame(() => ov.classList.add("on")); };
    if (window.qrcode) return draw();
    const sc = document.createElement("script"); sc.src = "/lib/qrcode.js"; sc.onload = draw; document.head.appendChild(sc);   // fetched only when asked
  }
  const hideQR = () => { const ov = $("qrView"); ov.classList.remove("on"); setTimeout(() => ov.hidden = true, 200); };
  $("qrView").onclick = hideQR;
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("qrView").hidden) hideQR(); });
  if (DESK) document.addEventListener("click", (e) => { if (e.target.closest("#scanBtn, .rp-go") || (e.isTrusted && e.target.closest("#wmBag, #suBag, #langBtn.as-scan"))) { e.preventDefault(); e.stopImmediatePropagation(); showQR(); } }, true);   /* (30/11/2026) on a computer Scan a bag is the QR code alone: nothing opens behind it */
  let live = null;
  function stopLive() {
    if (!live) return;
    live.on = false; clearTimeout(live.timer);
    if (live.stream) live.stream.getTracks().forEach((t) => t.stop());
    $("camVideo").srcObject = null;
    if (live.worker) live.worker.terminate();
    $("camView").hidden = true; document.body.style.overflow = ""; live = null;
  }
  function liveTicks(f) {
    const PL = { washed: "Washed", natural: "Natural", honey: "Honey", anaerobic: "Anaerobic", anwashed: "Anaerobic washed", cofer: "Co-ferment", decaf: "Decaf" };
    const items = !f ? [] : [f.roaster.v, f.name.v, f.origin.v, f.variety.v, f.process.v ? PL[f.process.v] : null].filter(Boolean);
    $("camFound").innerHTML = items.map((t) => `<span class="cam-tick">${esc(t)}</span>`).join("");
  }
  function grabFrame(v, guide) {   // the part of the picture inside the frame on screen, as the reader sees it
    const vw = v.videoWidth, vh = v.videoHeight; if (!vw) return null;
    const box = v.getBoundingClientRect(), g = guide.getBoundingClientRect();
    const k = Math.max(box.width / vw, box.height / vh), ox = (box.width - vw * k) / 2, oy = (box.height - vh * k) / 2;
    const sx = Math.max(0, (g.left - box.left - ox) / k), sy = Math.max(0, (g.top - box.top - oy) / k);
    const sw = Math.min(vw - sx, g.width / k), sh = Math.min(vh - sy, g.height / k);
    const out = Math.min(2, 1600 / Math.max(sw, sh)), c = document.createElement("canvas");   // small text reads better a little enlarged
    c.width = Math.round(sw * out); c.height = Math.round(sh * out);
    c.getContext("2d").drawImage(v, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  }
  // everything the camera shows on screen (the new reader finds the label wherever it is, and the roaster's name beside it:
  // the frame drawn on the picture is only something to aim with)
  function grabView(v) {
    const vw = v.videoWidth, vh = v.videoHeight; if (!vw) return null;
    const box = v.getBoundingClientRect(), k = Math.max(box.width / vw, box.height / vh), sw = Math.min(vw, box.width / k), sh = Math.min(vh, box.height / k), sx = (vw - sw) / 2, sy = (vh - sh) / 2;
    const out = Math.min(1.5, 1920 / Math.max(sw, sh)), c = document.createElement("canvas"); c.width = Math.round(sw * out); c.height = Math.round(sh * out);
    c.getContext("2d").drawImage(v, sx, sy, sw, sh, 0, 0, c.width, c.height); return c;
  }
  async function liveScan() {
    stopLive();
    const msg = $("scanMsg"), view = $("camView"), v = $("camVideo"), st = $("camStatus");
    $("camDone").textContent = "Use what it read"; $("camDone").disabled = false; view.classList.remove("beans"); st.classList.remove("warn");
    $("camClose").onclick = () => { stopLive(); $("scanMsg").textContent = ""; };
    $("camPhoto").onclick = () => { stopLive(); pickPhoto(); };
    live = { on: true, frames: 0, reads: [], rot: [], last: "", same: 0, start: Date.now() };
    const me = live;
    { const ct = $("camTitle"); if (ct) ct.innerHTML = LANG === "it" ? 'Scansiona il sacchetto<span class="beta">Beta</span>' : 'Scan a bag<span class="beta">Beta</span>'; }   /* (01/12/2026) what this camera is for, over its first words */
    view.hidden = false; document.body.style.overflow = "hidden"; st.textContent = "Starting the camera…"; liveTicks(null);
    try {
      me.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    } catch (e) { stopLive(); noCam = true; try { pickPhoto(); } catch (e2) {} return; }   // no live camera here: the phone's own photo picker, nothing to read about it (29/11/2026)
    if (!me.on) { me.stream.getTracks().forEach((t) => t.stop()); return; }
    v.srcObject = me.stream; try { await v.play(); } catch (e) {}
    st.textContent = "Getting the reader ready…";
    // the new reader when it loads (nearly always); the old one otherwise, frame by frame as before
    let P = null; try { P = window.__ocrOld ? null : await loadPP((t) => { if (me.on) st.textContent = t; }); } catch (e) { P = null; }
    if (!me.on) return;
    if (!P) { try { const T = await loadOcr(); if (!me.on) return; me.worker = await newWorker(T); if (!me.on) { me.worker.terminate(); return; } }
      catch (e) { stopLive(); msg.textContent = "Couldn’t load the reader. Check your connection and try again."; return; } }
    const TIP = P ? "Point at the front of the bag and hold it steady." : "Fill the frame with the label, straight on. Move slowly across it.";
    view.classList.toggle("wide", !!P);   // the whole picture is read: the frame is a light guide, not a mask
    st.textContent = TIP;
    const now = () => readFields(P ? { ...mergeReads(me.reads), rot: me.rot, pp: true } : { ...mergeReads(me.reads), rot: me.rot }, scanMem());
    const bagSec = () => { document.documentElement.classList.add("mine"); try { jumpTo($("coffee")); } catch (e) {} };   // only now, with something to say there
    const finish = (f) => { stopLive(); const other = me.reads.length ? notCoffee(mergeReads(me.reads), now()) : null; if (other) { bagSec(); msg.textContent = notCoffeeMsg(other); return; } if (f && Object.values(f).some((x) => x && x.v)) showReview(f, me.reads); else { bagSec(); msg.textContent = "Couldn’t make out the label. Try more light, or take a photo instead."; } };
    const tick = async () => {
      if (!me.on) return;
      const c = P ? grabView(v) : grabFrame(v, $("camGuide"));
      if (c) {
        const tip = frameAdvice(c); st.textContent = tip || (me.frames ? "Reading… hold it there." : TIP); st.classList.toggle("warn", !!tip);
        try {
          if (P) {   // one pass reads the whole frame, whichever way the print runs; the last few frames are kept, so a glint on one is covered by the next
            const o = ppToOcr(await ppRun(P, c, { limit: 960, max: 70, budget: 7000 })); if (!me.on) return;
            me.frames++; me.reads.push({ lines: o.lines.map((l) => ({ text: l.text, confidence: l.conf, bbox: { x0: l.x, y0: l.y, x1: l.x + l.w, y1: l.y + l.h } })), words: [] }); if (me.reads.length > 3) me.reads.shift();
            const seen = new Set(me.rot.map((l) => l.text)); o.rot.forEach((l) => { if (!seen.has(l.text)) me.rot.push(l); }); if (me.rot.length > 40) me.rot = me.rot.slice(-40);
          } else {
          // alternate the cleaned grey and the binarised frame: over a few seconds the live view gets both passes for free
          // every fourth frame turns the picture a quarter each way: the roaster's name often runs down the side of the bag
          const k = me.frames % 4;
          if (k === 3) { for (const dir of [-1, 1]) { const r = await me.worker.recognize(quarter(c, dir, 1000)); if (!me.on) return;
              me.rot.push(...(r.data.lines || []).map((l) => ({ text: (l.text || "").trim(), conf: l.confidence || 0 }))); }
            if (me.rot.length > 60) me.rot = me.rot.slice(-60); me.frames++; }
          else { const pre = prepare(c), r = await me.worker.recognize(k === 0 ? pre.gray : k === 1 ? pre.bin : pre.edge); if (!me.on) return;
            me.frames++; me.reads.push(r.data); if (me.reads.length > 8) me.reads.shift(); }
          }
          // a beer or wine label, seen in two frames running: stop and say so
          const f = now(); liveTicks(f);
          me.other = notCoffee(mergeReads(me.reads), f) ? (me.other || 0) + 1 : 0; if (me.other >= 2) return finish(null);
          // done when the read stops changing and it has the name plus two more things (the new reader gets a whole label in one
          // frame, so one repeat is proof enough; the old one needed two)
          const key = JSON.stringify(Object.values(f).map((x) => x && x.v)); me.same = key === me.last ? me.same + 1 : 0; me.last = key;
          const n = ["origin", "process", "roast", "variety"].filter((k) => f[k].v).length;
          // the name and roaster point at one coffee on today's list, twice running: that's the bag, no need to read on
          const sm = (f.name.v || f.roaster.v) && shelfMatch(f), hit = sm && sm.pick && sm.sure ? sm.pick.roaster + "|" + sm.pick.name : "";
          me.hits = hit && hit === me.hit ? (me.hits || 0) + 1 : hit ? 1 : 0; me.hit = hit;
          if (me.hits >= 2) return finish(f);
          if (f.name.v && n >= 2 && me.same >= (P ? 1 : 2)) return finish(f);
          // a supermarket bag, or a bag that names only its roaster: nothing more is coming, so three frames the same is the answer
          if (P && (f.roaster.v || f.name.v) && me.same >= (f.brand ? 1 : 3)) return finish(f);
          if (Date.now() - me.start > 25000) return finish(f);
        } catch (e) { /* a bad frame: try the next one */ }
      }
      me.timer = setTimeout(tick, 250);
    };
    tick();
    $("camDone").onclick = () => finish(me.reads.length ? now() : null);
  }
  $("camClose").onclick = () => { stopLive(); $("scanMsg").textContent = ""; };
  $("camPhoto").onclick = () => { stopLive(); pickPhoto(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden && live) stopLive(); });
  $("scanIn").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const msg = $("scanMsg"), btn = $("scanBtn"); btn.disabled = true;
    // one steady 0 to 100%, slower than the reader itself: each step gets its own line and its own share of the bar
    let nR = 0; try { nR = askRoasterList().length; } catch (e) {}
    const ST = [["Cleaning up the photo", 12], ["Reading the label", 62], ["Looking for the roaster’s name", 78],
      [nR ? `Checking ${nR.toLocaleString("en-GB")} roasters` : "Checking the roasters", 92], ["Matching the coffee", 100]];
    // the bar never jumps: the reader's real progress only sets how far it may go, and it gets there at its own pace
    let st = 0, pc = 0, floor = 0, done = 0, tE = 0, load = ""; let t0 = Date.now();
    // the first scan on a phone fetches the reader (about 20 MB, kept from then on): that wait has its own line and its own count
    const show = () => { if (load) { msg.textContent = load; return; } while (st < ST.length - 1 && pc >= ST[st][1]) st++; msg.textContent = `${ST[st][0]}… ${Math.floor(pc)}%`; };
    const tick = setInterval(() => {
      if (load) { show(); return; }
      if (done) pc = Math.min(100, pc + (100 - pc) / Math.max(1, (tE - Date.now()) / 90));
      else { const end = ST[Math.max(st, floor)][1] - 1, base = floor ? ST[floor - 1][1] : 0;
        pc = pc < base ? Math.min(base, pc + 0.6) : Math.min(end, pc + Math.max(0.03, (end - pc) * 0.015)); }
      show(); }, 90);
    const stage = (k) => { if (k > floor) floor = k; };
    // the label's read: the rest of the bar takes at least 2 s, and the whole scan at least 5 s, so each step can be read as it
    // passes (it was 4 s and 10 s when the old reader itself took that long; the new one reads a label in a second or two)
    const finishBar = () => new Promise((ok) => { done = Date.now(); tE = Math.max(t0 + 5000, done + 2000);
      const w = setInterval(() => { if (pc >= 99.9) { clearInterval(w); clearInterval(tick); pc = 100; show(); setTimeout(ok, 300); } }, 60); });
    show();
    try {
      const markP = startMark(file);   // (15/12/2026) the drawing is looked for while the label is read
      const ocr = await readPhoto(file, (t) => { if (/^Getting/.test(t)) { load = t.replace("Getting the reader…", "Getting the reader (once)…"); return; } if (load) { load = ""; t0 = Date.now(); }
        stage(/^Cleaning/.test(t) ? 0 : /^Reading/.test(t) ? 1 : /^Looking/.test(t) ? 2 : st); });
      await finishBar();
      let f = readFields(ocr, scanMem());
      const other = notCoffee(ocr, f); if (other) { msg.textContent = notCoffeeMsg(other); return; }
      f = await withMark(markP, f);
      if (review && review.adding && review.fields) f = mergeFields(review.fields, f);   // the back of the bag adds to the front
      if (!Object.values(f).some((x) => x && x.v)) { msg.textContent = "Couldn’t make out the label. Try flat, close and in good light, or type it."; return; }
      if (!["roaster", "name", "origin", "process", "variety"].some((k) => f[k] && f[k].v)) { msg.textContent = "Couldn’t find a coffee label in that photo. Try the front of the bag, or type it."; return; }
      showReview(f, ocr);
      if (f.roaster && f.roaster.mark) showMark();
    } catch (err) {
      msg.textContent = err && err.message === "load" ? "Couldn’t load the reader. Check your connection and try again." : "Couldn’t read that photo. Try another, or type it.";
    } finally { clearInterval(tick); btn.disabled = false; }
  });
  // a photo sent to Goccio in the chat (26/11/2026): beans get a roast from their colour, a bag gets its label read, both on this phone
  /* (02/12/2026) a photo of the roast date alone: the same reader, only its date kept (ISO), or null */
  window.__dateInText = (raw) => { raw = String(raw || "");
    /* (03/12/2026) "Took a photo of the date nothing happened. Make it read it": every way a date is stamped is tried on all the words read
       (28/11/26, 28.11.2026, 28 11 26, 28 Nov 2026, Nov 28 2026, 2026-11-28, 281126), a stamp's O and l read as 0 and 1, and the first
       one that is a real day in the last year and a half is the roast date */
    const today = new Date().toISOString().slice(0, 10), floor = new Date(Date.now() - 550 * 864e5).toISOString().slice(0, 10);
    const ok = (t) => { try { const d = window.__parseDay(String(t).trim()); return d && /^\d{4}-\d\d-\d\d$/.test(d) && d <= today && d >= floor ? d : null; } catch (e) { return null; } };
    /* (04/12/2026) a dot-matrix stamp "15 OCT 2026" read as "150CT 2026": a month's O read as a zero, glued to the day. The month gets
       its O back and stands apart from the numbers either side */
    raw = raw.replace(/0(?=(?:CT|TT|KT)\b)/gi, "O").replace(/\bN0V/gi, "NOV").replace(/\bAG0\b/gi, "AGO")
      .replace(new RegExp(`(\\d)(?=(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|gen|mag|giu|lug|ago|set|ott|dic)[a-z]*(?![a-z]))`, "gi"), "$1 ")
      .replace(new RegExp(`\\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?)(?=\\d)`, "gi"), "$1 ");
    const dig = raw.replace(/(?<=\d)[Oo](?=[\d\/.\- ]|$)|(?<=[\d\/.\-])[Oo](?=\d)/g, "0").replace(/(?<=[\d\/.\-])[lI|](?=[\d\/.\-])/g, "1").replace(/(?<![A-Za-z])[lI|](?=\d[\/.\-])/g, "1");
    const MON = "jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|gen|mag|giu|lug|ago|set|ott|dic|janv|f[eé]v|avr|mai|juin|juil|ao[uû]t|d[eé]c|m[aä]r|okt|dez|ene|abr|ago|dic";
    const pats = [/\b\d{4}[\/.\-]\d{1,2}[\/.\-]\d{1,2}\b/g, /\b\d{1,2}\s?[\/.\-]\s?\d{1,2}\s?[\/.\-]\s?\d{2,4}\b/g, new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)?[\\/.\\- ]*(?:${MON})[a-zé]*\\.?[\\/.\\-, ]*\\d{2,4}\\b`, "gi"), new RegExp(`\\b(?:${MON})[a-zé]*\\.?[\\/.\\- ]*\\d{1,2}(?:st|nd|rd|th)?[\\/.\\-, ]+\\d{2,4}\\b`, "gi"), /\b\d{1,2} \d{1,2} \d{2,4}\b/g, /\b\d{6}\b|\b\d{8}\b/g];
    for (const src of [dig, raw]) for (const re of pats) for (const m of src.matchAll(re)) { const d = ok(m[0].replace(/\s?([\/.\-])\s?/g, "$1")); if (d) return d; }
    return null; };
  window.__datePhoto = async (file) => { const ocr = await readPhoto(file, () => {}), f = readFields(ocr, {}), v = f && f.date && f.date.v ? String(f.date.v) : "";
    return window.__dateInText([v, ocr && ocr.text, ...((ocr && ocr.lines) || []).map((l) => l && l.text)].filter(Boolean).join("  ")); };
  /* (05/12/2026) the roaster's mark: when no roaster's name is read, the photo is searched for a drawing Goccio knows (Dak's figure with a cup),
     on the phone itself (lib/marks.js, fetched only then). No photo leaves the phone any more: Claude no longer reads bags (Goccio's eyes,
     03/12/2026, are gone). A mark found is a likely roaster, to be checked like any other; a miss, or the matcher not loading, leaves the
     scan as it was */
  /* (15/12/2026) the marks are a list of their own, /data/marks.json: only roasters who ticked "Recognise our bags by this drawing" on their
     claim page are in it (scripts/consent.py takes every other mark off at publish), and with none in it, as today, nothing more is fetched
     or run. The search starts with the scan and runs in a worker (lib/marks.js) beside the label's read, where it used to hold the page
     after it; the page's own thread does it only where a worker can't be had. A roaster found this way is soft: asked about, never a match */
  let markList = null, marksLib = null, lastMark = null;
  const loadMarkList = () => markList || (markList = fetch("/data/marks.json").then((x) => x.ok ? x.json() : []).then((d) => Array.isArray(d) ? d.filter((m) => m && m.name) : []).catch(() => { markList = null; return []; }));
  const loadMarks = () => marksLib || (marksLib = new Promise((ok) => { if (window.GoccioMarks) return ok(window.GoccioMarks);
    const sc = document.createElement("script"); sc.src = "/lib/marks.js?v=2"; sc.onload = () => ok(window.GoccioMarks || null); sc.onerror = () => { marksLib = null; ok(null); }; document.head.appendChild(sc); }));
  const startMark = (file) => (async () => { try { const marks = await loadMarkList(); if (!marks.length) return null;
      const img = await loadImg(file), w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height, k = Math.min(1, 1000 / Math.max(w0, h0)), c = document.createElement("canvas");
      c.width = Math.round(w0 * k); c.height = Math.round(h0 * k); const cx = c.getContext("2d", { willReadFrequently: true }); cx.drawImage(img, 0, 0, c.width, c.height); try { URL.revokeObjectURL(img.src); } catch (e) {}
      const d = cx.getImageData(0, 0, c.width, c.height).data, g = new Uint8Array(c.width * c.height); for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
      const here = async () => { const M = await loadMarks(); if (!M) return null; M.set(marks); return M.match(g, c.width, c.height); };
      const m = await new Promise((ok) => { let w = null, t = 0, over = false; const done = (r) => { if (over) return; over = true; clearTimeout(t); try { w && w.terminate(); } catch (e) {} ok(r || null); };
        try { w = new Worker("/lib/marks.js?v=2"); w.onmessage = (e) => done(e.data); w.onerror = () => { try { w.terminate(); } catch (e) {} w = null; here().then(done, () => done(null)); };
          t = setTimeout(() => done(null), 20000); w.postMessage({ marks, gray: g, w: c.width, h: c.height }); }
        catch (e) { here().then(done, () => done(null)); } });
      return m ? { ...m, canvas: c } : null; } catch (e) { return null; } })();
  // the search's answer is waited for only when the label named no roaster (a roaster this phone remembers gives way to a drawing found)
  const withMark = async (pending, f) => { lastMark = null;
    if (!f || (f.roaster && f.roaster.v && f.roaster.soft !== "again")) return f;
    const m = await pending; if (!m || !((roShops && roShops.has(m.name)) || shelf.some((r) => r.roaster === m.name))) return f;   // only a roaster on the list
    lastMark = m; f.roaster = { v: m.name, c: "medium", why: "known by its drawing", mark: true, soft: "mark" }; return f; };
  window.__withMark = (file, f) => withMark(startMark(file), f);   // (for the tests: the search and its answer in one go)
  // the find, shown: the bag where the drawing sits, and the drawing traced over it from the top down, the way it was found
  const showMark = () => { const m = lastMark, box = $("scanReview"); if (!m || !box || box.hidden) return;
    const pad = 0.14, bw = m.box[2] - m.box[0], bh = m.box[3] - m.box[1], x0 = Math.max(0, m.box[0] - bw * pad), y0 = Math.max(0, m.box[1] - bh * pad), x1 = Math.min(m.canvas.width, m.box[2] + bw * pad), y1 = Math.min(m.canvas.height, m.box[3] + bh * pad);
    const wrap = document.createElement("div"), cv = document.createElement("canvas"), cap = document.createElement("p"), dpr = Math.min(3, window.devicePixelRatio || 1), Hc = 168, k = Hc / (y1 - y0), Wc = Math.round((x1 - x0) * k);
    wrap.className = "sc-mark"; cap.className = "sc-key"; cap.textContent = `${m.name}, known by its drawing`; cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr); cv.style.width = Wc + "px"; cv.style.height = Hc + "px";
    cv.setAttribute("role", "img"); cv.setAttribute("aria-label", `The drawing on the bag, found as ${m.name}’s`); wrap.append(cv, cap); box.prepend(wrap);
    const cx = cv.getContext("2d"), css = getComputedStyle(document.documentElement), ink = css.getPropertyValue("--ink").trim() || "#231b15", paper = css.getPropertyValue("--bg").trim() || "#fff", n = m.pts.length / 2, still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now();
    const paint = (now) => { const p = still ? 1 : Math.min(1, (now - t0) / 1300), upTo = Math.floor(n * (1 - Math.pow(1 - p, 2)));
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.drawImage(m.canvas, x0, y0, x1 - x0, y1 - y0, 0, 0, Wc, Hc); cx.fillStyle = "rgba(20,16,13,.16)"; cx.fillRect(0, 0, Wc, Hc);
      // each point twice: a wide one in the page's paper, a fine one in its ink, so the line shows on a dark bag and on a light one
      for (const [col, r] of [[paper, 2.6], [ink, 1.3]]) { cx.fillStyle = col; for (let i = 0; i < upTo; i++) { cx.beginPath(); cx.arc((m.pts[2 * i] - x0) * k, (m.pts[2 * i + 1] - y0) * k, r, 0, 6.2832); cx.fill(); } }
      if (p < 1 && upTo < n) { const y = (m.pts[2 * upTo + 1] - y0) * k; cx.globalAlpha = 0.9; cx.fillStyle = paper; cx.fillRect(0, y, Wc, 1.5); }   // the line that reads it
      if (p < 1 && wrap.isConnected) requestAnimationFrame(paint); };
    requestAnimationFrame(paint); };
  window.__showMark = showMark;
  window.__chatPhoto = async (file, onStep) => {
    const b = await beansFromPhoto(file);
    if (b && !b.err && b.roast && b.roast.key) return { kind: "beans", key: b.roast.key, label: ROAST[b.roast.key].label, why: b.roast.why || "",
      use: () => { $("wmBag").click(); setTimeout(() => { useBeans(b, "rpMsgOpts"); try { renderAllOpts(); render(); } catch (e) {} }, 350); } };
    try {
      const markP = startMark(file), ocr = await readPhoto(file, onStep); let f = readFields(ocr, scanMem());
      if (f.roaster && f.roaster.soft === "again") f.roaster = { v: null, why: "No roaster name found: it’s often a logo, or on the back" };   // (15/12/2026) a remembered roaster is a question ("Dak again?"), asked where scans are answered; here the chat asks who roasted it, as before
      const other = notCoffee(ocr, f); if (other) return { kind: "other", what: other };
      f = await withMark(markP, f);
      if (!Object.values(f).some((x) => x && x.v)) return { kind: "none", beans: b && b.err };
      const sm = shelfMatch(f), v = (k) => f[k] && f[k].v ? String(f[k].v) : ""; let pick = sm && sm.sure ? sm.pick : null, guess = null;
      // the roaster's logo unread (big, sideways, stylised) but the coffee's name read: the list says whose it is. One coffee of that name
      // (and origin) on the list is it, sure when any word read on the bag is part of that roaster's name ("IMPSON" in Climpson & Sons)
      if (!pick && v("name") && !v("roaster")) { const nn = norm(v("name")), on = norm(v("origin"));
        const cs = shelf.filter((r) => { const rn = norm(coffeeName(r) || r.name || ""); return nn.length >= 4 && (rn === nn || rn.split(" ").includes(nn) || rn.startsWith(nn + " ")) && (!on || norm([r.origin, r.country, r.name].filter(Boolean).join(" ")).includes(on)); });
        const own = new Set([...nn.split(" "), ...on.split(" "), "coffee", "roasters", "roastery", "single", "origin", "washed", "natural", "honey", "filter", "espresso"]);
        const seen = [...ocr.lines, ...(ocr.rot || [])].filter((l) => (l.conf == null || l.conf >= 40)).flatMap((l) => norm(l.text || "").split(" ")).filter((w) => w.length >= 5 && !own.has(w));
        const shows = (r) => { const rk = norm(r.roaster).replace(/ /g, ""); return seen.some((w) => rk.includes(w) || rk.includes([...w].reverse().join(""))); };
        const ros = [...new Set(cs.map((r) => r.roaster))], hit = [...new Set(cs.filter(shows).map((r) => r.roaster))];
        if (hit.length === 1) pick = cs.find((r) => r.roaster === hit[0]); else if (ros.length === 1) guess = cs[0]; }
      return { kind: "bag", pick, guess, roaster: v("roaster"), name: v("name"), origin: v("origin"), process: v("process"), variety: v("variety"),
        brew: (r) => { if (r || pick) return openListed(r || pick); $("wmBag").click(); setTimeout(() => { showReview(f, ocr); if (f.roaster && f.roaster.mark) showMark(); }, 350); } };
    } catch (e) { return { kind: "error", load: !!(e && e.message === "load") }; } };
  // test hook (only with ?scantest): run the whole photo pipeline on a file and return the fields
  if (/[?&]scantest\b/.test(location.search)) window.__read = async (blob) => { const T = await loadOcr(), img = await loadImg(blob), w = await newWorker(T, () => {}), r = await w.recognize(toCanvas(img)); await w.terminate(); return r.data.lines.map((l) => [l.text.trim(), Math.round(l.confidence)]); };
  if (/[?&]scantest\b/.test(location.search)) window.__wl = async (blob) => { const T = await loadOcr(), img = await loadImg(blob), pn = whiteLabel(img); if (!pn) return null; const w = await newWorker(T, () => {}), r = await w.recognize(pn.canvas); await w.terminate(); return { size: [pn.canvas.width, pn.canvas.height], lines: r.data.lines.map((l) => [l.text.trim(), Math.round(l.confidence)]) }; };
  if (/[?&]scantest\b/.test(location.search)) window.__logo = async (blob) => { const T = await loadOcr(), img = await loadImg(blob), pn = panel(img, 1.4, 0.04, 0.2, 0.5); if (!pn) return null; const w = await newWorker(T, () => {}), out = [[pn.sx, pn.sy, pn.sw, pn.sh, pn.w0]]; window.__shots = logoShots(img, pn).map((c) => c.toDataURL("image/png")); window.__pn = pn.canvas.toDataURL("image/jpeg", 0.7);
    for (const psm of ["7", "8", "13"]) { await w.setParameters({ tessedit_pageseg_mode: psm }); for (const c of logoShots(img, pn)) { const r = await w.recognize(c); out.push([psm, c.width, r.data.text.trim(), Math.round(r.data.confidence)]); } } await w.terminate(); return out; };
  if (/[?&]scantest\b/.test(location.search)) window.__faint = async (blob) => { const T = await loadOcr(), img = await loadImg(blob), wl = darkLabel(img); if (!wl) return "no label"; const st = faintStrips(img, wl), w = await newWorker(T, () => {}), out = [[wl.sx, wl.yb, wl.sw, st.length]];
    window.__shots = st.map((c) => c.toDataURL("image/png")); for (const c of st) { const r = await w.recognize(c); out.push(r.data.lines.map((l) => [l.text.trim(), Math.round(l.confidence)])); } await w.terminate(); return out; };
  if (/[?&]scantest\b/.test(location.search)) window.__panel = async (blob) => { const img = await loadImg(blob), pn = panel(img); return pn ? pn.canvas.toDataURL("image/jpeg", 0.8) : null; };
  if (/[?&]scantest\b/.test(location.search)) { window.__prep = async (blob) => { const img = await loadImg(blob), c0 = toCanvas(img); const pre = prepare(img);
      return { angle: pre.angle, inv: pre.inverted, gray: pre.gray.toDataURL("image/jpeg", 0.7), bin: pre.bin.toDataURL("image/png"), edge: pre.edge.toDataURL("image/png") }; }; }
  if (/[?&]scantest\b/.test(location.search)) window.__readAt = async (blob, long, psm, dir, mode) => { const T = await loadOcr(), img = await loadImg(blob), w = await newWorker(T, () => {}); if (psm) await w.setParameters({ tessedit_pageseg_mode: String(psm) });
    let c = toCanvas(img, long); if (dir) c = quarter(c, dir, long);
    if (mode === 1) { const x = c.getContext("2d"), im = x.getImageData(0, 0, c.width, c.height), p = im.data; for (let i = 0; i < p.length; i += 4) { p[i] = 255 - p[i]; p[i + 1] = 255 - p[i + 1]; p[i + 2] = 255 - p[i + 2]; } x.putImageData(im, 0, 0); }
    if (mode === 2) { const g0 = minCh(c), W = c.width, H = c.height, loc = medianBg(g0, W, H, Math.max(14, Math.round(Math.max(W, H) / 12))), e = new Float32Array(g0.length); for (let i = 0; i < e.length; i++) e[i] = 255 - Math.min(255, Math.abs(g0[i] - loc[i]) / 80 * 255); c = fromGray(e, W, H); }
    const r = await w.recognize(c); await w.terminate(); return r.data.lines.map((l) => [l.text.trim(), Math.round(l.confidence), l.bbox.y1 - l.bbox.y0]); };
  if (/[?&]scantest\b/.test(location.search)) window.__pp = (raw) => ppToOcr(raw);
  // (test hook) the list matcher at scale: bags made up from the list's own entries, read with gaps and misreadings. What a label
  // would give: the name's words, origin, variety and a couple of tasting notes, a fifth of the words lost and a tenth a letter out
  if (/[?&]scantest\b/.test(location.search)) window.__findTest = (N, seed) => {
    let sd = seed || 7; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296, pick = (a) => a[Math.floor(rnd() * a.length)];
    const mess = (w) => { if (w.length < 5 || rnd() > 0.1) return w; const i = 1 + Math.floor(rnd() * (w.length - 2)); return w.slice(0, i) + "abcdefghijklmnopqrstuvwxyz"[Math.floor(rnd() * 26)] + w.slice(i + 1); };
    const label = (r, withRo) => { const nm = calm(String(r.name).split(/:|\(| [-–—|] /)[0]).trim(), ws = norm([r.name, r.origin, r.variety, (Array.isArray(r.notes) ? r.notes : String(r.notes || "").split(",")).slice(0, 3).join(" ")].join(" ")).split(" ").filter((w) => w.length >= 3 && rnd() > 0.2).map(mess);
      const f = { name: { v: nm, c: "high" }, roaster: withRo ? { v: r.roaster, c: "high" } : { v: null }, origin: r.origin ? { v: r.origin, c: "high" } : { v: null }, process: r.process && procKey(r.process) !== "auto" ? { v: procKey(r.process), c: "high" } : { v: null }, variety: r.variety ? { v: r.variety, c: "high" } : { v: null } };
      Object.defineProperty(f, "words", { value: [...new Set([...ws, ...norm(nm).split(" ")])], enumerable: false }); Object.defineProperty(f, "side", { value: [], enumerable: false }); return f; };
    const same = (a, b) => a && b && a.roaster === b.roaster && coreWords(a.name).join(" ") === coreWords(b.name).join(" ");
    const out = { onListRo: { n: 0, sure: 0, likely: 0, none: 0, wrongSure: 0, wrongLikely: 0 }, onListNoRo: { n: 0, sure: 0, likely: 0, choice: 0, none: 0, wrongSure: 0, wrongLikely: 0 }, offListRo: { n: 0, sure: 0, likely: 0, none: 0 }, offListNoRo: { n: 0, sure: 0, likely: 0, choice: 0, none: 0 }, ex: [] };
    const keep = shelf, reset = () => { findIdx = null; knownKeysCache = null; };
    const tally = (bk, m, r, f) => { bk.n++; if (!m) return bk.none++; if (m.choices) return bk.choice = (bk.choice || 0) + 1;
      const right = r && same(m.pick, r), note = (kind) => { bk.how = bk.how || {}; const hk = kind + ":" + (m.how || "title"); bk.how[hk] = (bk.how[hk] || 0) + 1; bk.exn = (bk.exn || 0) + 1; if (bk.exn <= 7) out.ex.push([bk.tag, kind, (r ? r.roaster + " | " + r.name : "(off) " + (f.roaster.v || "?") + " | " + f.name.v), "→", m.pick.roaster + " | " + m.pick.name, m.how || "title"]); };
      if (m.sure) { bk.sure++; if (r !== undefined && !right) { bk.wrongSure = (bk.wrongSure || 0) + 1; note("sure"); } }
      else { bk.likely++; if (r !== undefined && !right) { bk.wrongLikely = (bk.wrongLikely || 0) + 1; note("likely"); } } };
    Object.entries(out).forEach(([k, v]) => { if (k !== "ex") v.tag = k; });
    try {
      for (let i = 0; i < N; i++) { const r = pick(keep); tally(out.onListRo, shelfMatch(label(r, true)), r); tally(out.onListNoRo, shelfMatch(label(r, false)), r); }
      // bags that are not on the list: a tenth of the roasters taken off it whole (roaster unread), then single coffees taken off (roaster read)
      const ros = [...new Set(keep.map((r) => r.roaster))], gone = new Set(ros.filter(() => rnd() < 0.1));
      shelf = keep.filter((r) => !gone.has(r.roaster)); reset(); const off = keep.filter((r) => gone.has(r.roaster));
      for (let i = 0; i < N; i++) { const r = pick(off), f = label(r, false); tally(out.offListNoRo, shelfMatch(f), null, f); }
      const lone = []; for (let i = 0; i < N; i++) lone.push(pick(keep)); const loneKeys = new Set(lone.map((r) => r.roaster + "|" + coreWords(r.name).join(" ")));
      shelf = keep.filter((r) => !loneKeys.has(r.roaster + "|" + coreWords(r.name).join(" "))); reset();
      lone.forEach((r) => { const f = label(r, true); tally(out.offListRo, shelfMatch(f), null, f); });
    } finally { shelf = keep; reset(); }
    return out; };
  if (/[?&]scantest\b/.test(location.search)) window.__ppRaw = async (blob, long, opt) => { const P = await loadPP(), img = await loadImg(blob), base = toCanvas(img, long || 2048); return ppRun(P, base, opt || {}); };
  // (test hooks) the photo's read on its own, and the fields from a read: the slow half is done once, the parsing tried many times
  if (/[?&]scantest\b/.test(location.search)) { window.__ocr = async (blob) => readPhoto(blob);
    window.__scanAs = (ocr) => { const f = readFields(ocr, scanMem()); showReview(f, ocr); return { ro: (f.roaster && f.roaster.v) || null, soft: (f.roaster && f.roaster.soft) || null }; };   // (15/12/2026) a made-up read taken the way a photo's is, the phone's memory included, and on to the chat
    window.__fields = (ocr) => { const f = readFields(ocr, null), m = shelfMatch(f); return { fields: f, brand: f.brand || null, other: notCoffee(ocr, f),
      match: !m ? null : m.pick ? m.pick.roaster + " | " + m.pick.name + (m.sure ? "" : " (?)") : "choose: " + m.choices.map((r) => r.roaster).join(", ") }; }; }
  if (/[?&]scantest\b/.test(location.search)) window.__scan = async (blob) => { const ocr = await readPhoto(blob); return { logo: ocr.logo, faint: ocr.faint, rot: (ocr.rot || []).map((l) => [l.text, Math.round(l.conf)]), fields: readFields(ocr, null), other: notCoffee(ocr, readFields(ocr, null)), lines: ocr.lines.map((l) => [l.text, Math.round(l.conf), l.h]), rot: (ocr.rot || []).map((l) => [l.text, Math.round(l.conf)]), angle: ocr.angle, inverted: ocr.inverted, match: (() => { const m = shelfMatch(readFields(ocr, null)); return !m ? null : m.pick ? m.pick.roaster + " | " + m.pick.name + (m.sure ? "" : " (?)") : "choose: " + m.choices.map((r) => r.roaster).join(", "); })(),
    parts: splitBags(ocr).map((o) => o.lines.map((l) => l.text).join(" ¦ ")), bags: (readBags(ocr, null) || []).map((x) => { const m = shelfMatch(x.f); return { fields: x.f, match: !m ? null : m.pick ? m.pick.roaster + " | " + m.pick.name + (m.sure ? "" : " (?)") : "choose: " + (m.choices || []).map((r) => r.roaster).join(", ") }; }) }; };

