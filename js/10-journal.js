  // ---------- journal ----------
  const TASTES = [["balanced", "Nailed it"], ["sweet", "Sweet"], ["sour", "Sour"], ["bitter", "Bitter"], ["flat", "Flat"], ["harsh", "Harsh / Drying"], ["thin", "Thin / Watery"], ["heavy", "Heavy / Muddy"]];
  let picked = new Set();
  /* (02/12/2026) the chat's taste answer lands in this "picked" (it set a different one, out of reach: Too sour and Too bitter were saved
     to the journal with no taste and no next-time change) */
  window.__pickTaste = (k) => { picked = new Set([k]); renderTaste(); updateSuggest(); saveLog(); };
  function renderTaste() {
    document.querySelectorAll("#quickTaste [data-qt]").forEach((b) => b.setAttribute("aria-pressed", String(picked.has(b.dataset.qt))));
    const tcX = $("tasteChips").scrollLeft;   /* (30/11/2026) a tap keeps the row where it was */
    $("tasteChips").innerHTML = TASTES.filter(([k]) => !["sour", "balanced", "bitter"].includes(k)).map(([k, t]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${picked.has(k)}">${t}</button>`).join("");
    $("tasteChips").scrollLeft = tcX;
    $("tasteChips").querySelectorAll("button").forEach((b) => b.onclick = () => { const k = b.dataset.k; picked.has(k) ? picked.delete(k) : picked.add(k); renderTaste(); updateSuggest(); });
  }

  // one change per brew, most important problem first
  function suggest(r, tags, dd) {
    const s = suggestRaw(r, tags, dd);
    return s && { ...s, text: s.text.charAt(0).toUpperCase() + s.text.slice(1) };
  }
  // (16/12/2026) the degrees a fix can really move this recipe, up or down: "2°C hotter, already saved" on a kettle at 100 changed nothing
  function degrees(r, up) {
    const [lo, hi] = r.tempRange || [82, 100], off = (r.pc && r.pc.temp) || 0;
    return Math.max(0, up ? Math.min(2, hi - r.temp, 6 - off) : Math.min(2, r.temp - lo, 6 + off));
  }
  function suggestRaw(r, tags, dd) {
    const has = (k) => tags.has(k);
    const fast = dd != null && dd < r.lo - 5, slow = dd != null && dd > r.hi + 10;
    if (r.kind === "shot") {   // grind sets the time, the weight out sets the taste; one change per shot
      const f2 = dd != null && dd < r.lo - 2, s2 = dd != null && dd > r.hi + 2;
      const longer = Math.round((r.ratio + 0.5) * 10) / 10, shorter = Math.round((r.ratio - 0.5) * 10) / 10;
      if (has("sour") && has("bitter")) return { text: "Same numbers. Break up the clumps, level the bed and tamp flat.", d: {} };
      if (has("harsh")) return { text: `${cl(1)} coarser, and check the bed is level before you tamp.`, d: { clicks: 1 } };
      if (has("bitter")) return s2 ? { text: `${cl(1)} coarser.`, d: { clicks: 1 } } : { text: `A shorter shot, 1:${shorter}.`, d: { ratio: -1 } };
      if (has("sour")) {
        if (f2) return { text: `${cl(1)} finer.`, d: { clicks: -1 } };
        if (r.temp != null && r.temp < 94) return { text: "1°C hotter.", d: { temp: 1 } };
        return { text: `A longer shot, 1:${longer}.`, d: { ratio: 1 } };
      }
      if (has("flat")) return degrees(r, true) ? { text: `${cl(1)} finer and 1°C hotter.`, d: { clicks: -1, temp: 1 } } : { text: `${cl(1)} finer.`, d: { clicks: -1 } };
      if (has("thin")) return { text: `A shorter shot, 1:${shorter}. Same grind.`, d: { ratio: -1 } };
      if (has("heavy")) return { text: `A longer shot, 1:${longer}. Same grind.`, d: { ratio: 1 } };
      if (f2) return { text: `${cl(1)} finer to bring it into ${r.lo}–${r.hi} s.`, d: { clicks: -1 } };
      if (s2) return { text: `${cl(1)} coarser to bring it into ${r.lo}–${r.hi} s.`, d: { clicks: 1 } };
      if (has("sweet") || has("balanced")) return { text: "Keep it. This is now your recipe for this coffee.", d: {} };
      return null;
    }
    if (r.temp == null) {   // cold brew and moka: no kettle temperature to move, so grind and time do the work
      const moka = r.brewer === "moka";
      if (r.brewer === "mocca") {
        if (has("sour") && has("bitter")) return { text: "Same grind. Stir well when the basket fills so every ground is wet.", d: {} };
        if (has("harsh") || has("bitter")) return { text: `${cl(2)} coarser.`, d: { clicks: 2 } };
        if (has("sour") || has("flat")) return { text: `${cl(2)} finer.`, d: { clicks: -2 } };
        if (has("thin")) return { text: `A stronger ratio, 1:${Math.round((r.ratio - 1) * 10) / 10}. Same grind.`, d: { ratio: -1 } };
        if (has("heavy")) return { text: `A lighter ratio, 1:${Math.round((r.ratio + 1) * 10) / 10}. Same grind.`, d: { ratio: 1 } };
        if (has("sweet") || has("balanced")) return { text: "Keep it. This is now your recipe for this coffee.", d: {} };
        return null;
      }
      if (has("sour") && has("bitter")) return { text: moka ? "Same grind, a lower flame, and off the heat as soon as it turns pale." : "Same grind. Stir well at the start so every ground is wet.", d: {} };
      if (has("harsh") || has("bitter")) return { text: moka ? `${cl(2)} coarser, and off the heat as soon as it turns pale.` : `${cl(2)} coarser, or steep a few hours less.`, d: { clicks: 2 } };
      if (has("sour") || has("flat")) return { text: moka ? `${cl(2)} finer, and fill the basket right to the top.` : `${cl(2)} finer, or steep a few hours longer.`, d: { clicks: -2 } };
      if (has("thin")) return moka ? { text: `${cl(1)} finer and a full, level basket.`, d: { clicks: -1 } } : { text: "Dilute less, or not at all.", d: {} };
      if (has("heavy")) return { text: moka ? "Add a splash of hot water to the cup." : "Dilute a little more.", d: {} };
      if (has("sweet") || has("balanced")) return { text: "Keep it. This is now your recipe for this coffee.", d: {} };
      return null;
    }
    const hot = degrees(r, true), cool = degrees(r, false);
    if (r.brewer === "aiden") {   // (01/12/2026) Aiden pours for you: no pouring advice, the profile moves instead
      if (has("sour") && has("bitter")) return { text: "Keep the numbers. A longer bloom on Aiden, 45 s, so the whole bed wets evenly.", d: {} };
      if (has("harsh")) return { text: `${cl(1)} coarser.`, d: { clicks: 1 } };
      if (has("sour") && slow && hot) return { text: `Same grind, ${hot}°C hotter on Aiden.`, d: { temp: hot } };
    }
    if (has("sour") && has("bitter")) return { text: "Keep the numbers. Pour gentler, keep the bed flat and swirl once at the end.", d: {} };
    if (has("harsh")) return { text: `${cl(1)} coarser and gentler pours.`, d: { clicks: 1 } };
    if (has("bitter")) return slow || !cool ? { text: `${cl(2)} coarser.`, d: { clicks: 2 } } : { text: `${cool}°C cooler.`, d: { temp: -cool } };
    if (has("sour")) {
      if (fast) return { text: `${cl(2)} finer.`, d: { clicks: -2 } };
      if (slow) return hot ? { text: `Same grind, gentler pours, and ${hot}°C hotter.`, d: { temp: hot } } : { text: "Same grind, gentler pours.", d: {} };
      if (r.temp >= 97 || !hot) return { text: `${cl(1)} finer.`, d: { clicks: -1 } };
      return { text: `${hot}°C hotter.`, d: { temp: hot } };
    }
    if (has("flat") && !hot) return { text: `${cl(1)} finer. If nothing changes, check your water.`, d: { clicks: -1 } };
    if (has("flat")) return { text: `1°C hotter and ${cl(1)} finer. If nothing changes, check your water.`, d: { temp: 1, clicks: -1 } };
    if (has("thin")) return { text: `Less water, 1:${Math.round((r.ratio - 1) * 10) / 10}. Same grind.`, d: { ratio: -1 } };
    if (has("heavy")) return { text: `More water, 1:${Math.round((r.ratio + 1) * 10) / 10}. Same grind.`, d: { ratio: 1 } };
    if (has("sweet") || has("balanced")) return { text: "Keep it. This is now your recipe for this coffee.", d: {} };
    return null;
  }
  window.__suggest = suggest;   // for the tests
  let lastSuggestion = null;
  function updateSuggest() {
    if (!recipe) return;
    const dd = ddOf(recipe.brewer).parse($("ddIn").value);
    const s = suggest(recipe, picked, dd);
    lastSuggestion = s;
    const box = $("suggest");
    if (!s) { box.hidden = true; return; }
    box.hidden = false;
    const hasChange = Object.keys(s.d).length > 0;
    box.innerHTML = `<span class="j-hl"><b>Next time:</b> ${esc(s.text)}${hasChange && recipe.key ? (recipe.mine ? " Your numbers stay as you set them. After saving you can apply this with one tap." : " Saving applies this to this coffee’s recipe.") : ""}</span>`;
  }
  // delete a brew: its fix comes off this coffee's numbers and its "nailed it" leaves the style memory
  function deleteEntry(i) {
    const e = journal[i]; if (!e) return;
    const u = e.undo;
    if (u && u.key && prefs.coffees[u.key]) {
      const pc = prefs.coffees[u.key], d = u.d || {};
      pc.clicks = clamp((pc.clicks || 0) - (d.clicks || 0), -8, 8); pc.temp = clamp((pc.temp || 0) - (d.temp || 0), -6, 6); pc.ratio = clamp((pc.ratio || 0) - (d.ratio || 0), -3, 3);
      pc.n = Math.max(0, (pc.n || 1) - 1); pc.history = (pc.history || []).filter((h) => h.at !== e.at);
      if (!pc.n && !pc.clicks && !pc.temp && !pc.ratio) delete prefs.coffees[u.key];
    }
    if (u && u.style && prefs.styles && prefs.styles[u.style]) prefs.styles[u.style].nailed = (prefs.styles[u.style].nailed || []).filter((x) => x.at !== e.at);
    journal.splice(i, 1); saveJournal(); savePrefs(); renderJournal(); render();
  }
  function saveLog() {
    if (!recipe) return;
    if (!picked.size && !$("ddIn").value.trim()) { $("saveLog").textContent = "Pick a taste first"; setTimeout(() => ($("saveLog").textContent = "Save to journal"), 1600); return; }
    if (!recipe.bagTaken) { recipe.bagTaken = true; bagUsed(recipe.dose); }   // moka and cold brew have no timer: their grams come off here
    const dd = ddOf(recipe.brewer).parse($("ddIn").value);
    const s = lastSuggestion;
    const r = recipe;
    const before = { clicks: r.clicks, temp: r.temp, ratio: r.ratio };
    const nailed = (picked.has("balanced") || picked.has("sweet")) && !["sour", "bitter", "flat", "harsh", "thin", "heavy"].some((k) => picked.has(k));
    // counted, anonymously, to learn which recipes work: only a coffee from Goccio's list (never a typed or scanned one), only the
    // three answers, and nothing about the person (functions/api/taste.js)
    // (07/12/2026) too weak, too strong and drying are counted too, each when it's the one thing said
    { const one = ["sour", "bitter", "thin", "heavy", "harsh"].filter((k) => picked.has(k));
      const t1 = one.length === 1 ? one[0] : one.length ? "" : nailed ? "balanced" : "";
      const bg = state.bag;
      if (!PREVIEW_TASTE && t1 && bg && bg.url && !r.mine) try { fetch("/api/taste", { method: "POST", keepalive: true, headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: bg.url, roaster: bg.roaster || "", name: bg.name || "", brewer: r.brewer || "", taste: t1, clicks: r.clicks, temp: r.temp, ratio: r.ratio, dose: r.dose,
          drained: dd != null ? Math.round(dd) : null, roast: (r.c && r.c.roast) || "", process: (r.c && r.c.process) || "" }) }).catch(() => {}); } catch (e) {} }
    const at = new Date().toISOString(), undo = { key: r.mine ? null : r.key, d: {}, style: null };
    const st0 = (!state.text && !state.bag && jSnap) ? { ...state, ...jSnap } : state; jSnap = null;
    if (r.key && !r.mine) {
      // start from whatever this brew actually used (incl. a style head-start), then apply the one fix
      const pc = { clicks: r.pc.clicks || 0, temp: r.pc.temp || 0, ratio: r.pc.ratio || 0, n: 0, history: [], ...(prefs.coffees[r.key] || {}) };
      if (!prefs.coffees[r.key] || prefs.coffees[r.key].optOut) { pc.clicks = r.pc.clicks || 0; pc.temp = r.pc.temp || 0; pc.ratio = r.pc.ratio || 0; }
      delete pc.optOut;
      const d = (s && s.d) || {}, before0 = { clicks: pc.clicks, temp: pc.temp, ratio: pc.ratio };
      pc.clicks = clamp(pc.clicks + (d.clicks || 0), -8, 8);
      pc.temp = clamp(pc.temp + (d.temp || 0), -6, 6);
      pc.ratio = clamp(pc.ratio + (d.ratio || 0), -3, 3);
      const fix = Object.keys(d).length ? [d.clicks && `${d.clicks < 0 ? Math.abs(d.clicks) + " finer" : d.clicks + " coarser"}`, d.temp && `${d.temp > 0 ? "+" : "−"}${Math.abs(d.temp)}°C`, d.ratio && (r.kind === "shot" ? `${d.ratio > 0 ? "longer" : "shorter"} shot` : `ratio ${d.ratio > 0 ? "+" : "−"}${Math.abs(d.ratio)}`)].filter(Boolean).join(", ") : (nailed ? "kept" : "");
      undo.d = { clicks: pc.clicks - before0.clicks, temp: pc.temp - before0.temp, ratio: pc.ratio - before0.ratio };
      pc.history = [{ at, tastes: [...picked], dd, fix }, ...(pc.history || [])].slice(0, 8);
      pc.n = (pc.n || 0) + 1; pc.last = new Date().toISOString();
      prefs.coffees[r.key] = pc;
      // nailed it: remember the offsets that worked for this process × roast
      if (nailed && r.c.process !== "unsure" && r.c.roast !== "unsure") {
        prefs.styles = prefs.styles || {};
        const k = r.c.process + "|" + r.c.roast + brewTag(r.brewer), st = prefs.styles[k] || { nailed: [] };
        st.nailed = [{ clicks: r.pc.clicks || 0, temp: r.pc.temp || 0, ratio: r.pc.ratio || 0, at }, ...st.nailed].slice(0, 6);
        undo.style = k;
        prefs.styles[k] = st;
      }
      savePrefs();
    }
    journal.unshift({ at, undo, title: (() => { const t0 = coffeeTitle(st0, r); return t0 === "Your coffee" ? "" : t0; })(), text: st0.text, bag: st0.bag || (st0.card && st0.card.name && st0.card.t === String(st0.text || "").trim() ? { roaster: st0.card.roaster || "", name: st0.card.name, origin: st0.card.origin || "", process: st0.card.process || "" } : null), brewer: r.brewer, goal: state.goal, dose: r.dose,
      method: r.method, mp: V60ISH(r.brewer) && M_PICK.includes(state.method) ? state.method : null, clicks: r.clicks, temp: r.temp, ratio: r.ratio, water: r.water, ice: r.ice || null, lo: r.lo, hi: r.hi,
      pours: (r.pours || []).map((q) => ({ t: q.t, to: q.to, note: q.note || q.lbl || "" })), dd, tastes: [...picked], note: $("logNote").value.trim(),
      change: s ? s.text : "" });
    saveJournal();
    picked = new Set(); $("ddIn").value = ""; $("logNote").value = "";
    renderTaste(); render(); renderJournal();
    if (r.mine) {
      const d = (s && s.d) || {}, has = Object.keys(d).length > 0, box = $("suggest"); box.hidden = false;
      box.innerHTML = `<span><b>Saved.</b> ${has ? `Next time: ${esc(s.text)}` : nailed ? "Your numbers worked. Keep them." : "Your numbers stay as they are."}</span>${has ? '<span><button type="button" class="chip" id="applyFix">Apply to my numbers</button></span>' : ""}`;
      const ab = $("applyFix"); if (ab) ab.onclick = () => { applyToMine(r, d); box.innerHTML = "<span><b>Applied.</b> Your numbers are updated for next time.</span>"; };
      $("saveLog").textContent = "Saved"; setTimeout(() => ($("saveLog").textContent = "Save to journal"), 1400);
      logSaved(); return;
    }
    const a = recipe, diff = [];
    if (a.clicks !== before.clicks) { const t0 = isC40() ? "" : onMill(before.clicks).txt, t1 = isC40() ? "" : onMill(a.clicks).txt;
      diff.push(isC40() ? `${before.clicks} → <b>${a.clicks} clicks</b>` : t0 === t1 && s ? `<b>${esc(s.text.replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase()))}</b>` : `${esc(t0)} → <b>${esc(t1)} ${esc(mill().short)}</b>`); }   // a grinder named in words: "Medium → Medium" says nothing, the fix itself does
    if (a.temp !== before.temp && a.temp != null) diff.push(`${before.temp} → <b>${a.temp}°C</b>`);
    if (a.ratio !== before.ratio) diff.push(`1:${before.ratio} → <b>1:${a.ratio}</b>`);
    const box = $("suggest"); box.hidden = false;
    box.innerHTML = diff.length ? `<span><b>Saved.</b> Next time for ${esc(coffeeTitle(state, a))}: ${diff.join(", ")}. Shown on the recipe with a “your log” badge.</span>`
      : `<span><b>Saved.</b> ${nailed ? "Recipe locked in for this coffee" + (a.c.process && a.c.process !== "auto" && PROCESS[a.c.process] && !/not stated/i.test(PROCESS[a.c.process].label) ? ", and it counts towards your " + esc(PROCESS[a.c.process].label) + " brews." : ".") : "No change to the numbers."}</span>`;
    $("saveLog").textContent = "Saved"; setTimeout(() => ($("saveLog").textContent = "Save to journal"), 1400);
    logSaved();
    /* (30/11/2026) the Saved line goes after a short read */
    clearTimeout(window.__savedT); window.__savedT = setTimeout(() => { const lb = $("logBox"); if (!lb.classList.contains("saved")) return; box.style.transition = "opacity .4s"; box.style.opacity = "0";
      setTimeout(() => { box.hidden = true; box.style.opacity = ""; box.style.transition = ""; if (lb.classList.contains("saved")) lb.hidden = true; }, 420); }, 4000);
  }
  // how this coffee's brews came out for everyone who logged one (functions/api/taste.js): said once there are CROWD_MIN answers
  const CROWD_MIN = 5, crowdSeen = new Map();
  // the roaster's own recipe, when its shop page gives one: their numbers, next to Goccio's, read by the scanner (roaster_recipe)
  // (30/11/2026) the roaster's recipe only for the brewer you've picked: an espresso recipe stays hidden on a V60, a V60 one on espresso, and a
  // recipe that names no brewer is never used, as it can't be said to be for yours. A filter recipe and an espresso one (Scenery, 28/11/2026):
  // the one for what you're brewing. (03/12/2026) also asked by the chat ("the roaster's or Goccio's?") and by withRo, which brews it as written
  function roRecMatch(row, cur) { const rr0 = row && row.roaster_recipe; if (!rr0) return null;
    const RB = { v60: ["v60", "neo"], flat: ["kalita", "april", "orea"], kalita: ["kalita"], orea: ["orea"], april: ["april"], origami: ["origami"], chemex: ["chemex"], melitta: ["melitta"],
      aeropress: ["aero"], "french press": ["press"], clever: ["clever"], switch: ["switch"], espresso: ["espresso"], moka: ["moka"], "cold brew": ["cold"], moccamaster: ["mocca"], aiden: ["aiden"], "fellow aiden": ["aiden"] };
    const cand = cur === "espresso" && rr0.espresso ? { brewer: "espresso", ...rr0.espresso } : rr0;
    return cand && (RB[cand.brewer] || []).includes(cur) && (cand.dose || cand.ratio || cand.per_l || cand.temp || cand.clicks || cand.grind_um || cand.grind) ? cand : null; }
  window.__roRecMatch = roRecMatch; window.__shelfFind = (f) => shelf.find(f); window.__roNow = () => ({ ro: !!(recipe && recipe.ro), water: recipe && recipe.water, temp: recipe && recipe.temp, dose: recipe && recipe.dose, clicks: recipe && recipe.clicks });   /* the tests pick a coffee from the list */
  function roRecFor(bag) { const el = $("roRec"); if (!el) return; const row = bag && bag.url ? shelf.find((x) => x.url === bag.url) : null;
    const cur = (() => { try { return brewerOf(state); } catch (e) { return "v60"; } })();
    const rr = roRecMatch(row, cur);
    if (!rr) { el.hidden = true; el.innerHTML = ""; return; }
    const it = LANG === "it", n = (x) => String(x).replace(".", it ? "," : "."), bits = [];
    const BN = { flat: it ? "dripper a fondo piatto" : "flat-bottom drippers", v60: "V60", kalita: "Kalita Wave", chemex: "Chemex", aeropress: "AeroPress", origami: "Origami", orea: "Orea", april: "April", clever: "Clever", "french press": it ? "French press" : "French press", moka: "moka", espresso: "espresso", "batch brew": it ? "macchina a filtro" : "batch brew" };
    if (rr.dose && rr.water) bits.push(rr.brewer === "espresso" ? (it ? `${n(rr.dose)} g dentro, ${n(rr.water)} g fuori` : `${n(rr.dose)} g in, ${n(rr.water)} g out`) : (it ? `${n(rr.dose)} g di caffè per ${n(rr.water)} g d'acqua` : `${n(rr.dose)} g coffee to ${n(rr.water)} g water`) + (rr.ratio ? ` (1:${n(rr.ratio)})` : ""));
    else if (rr.per_l) bits.push(it ? `${n(rr.per_l)} g per litro (1:${n(rr.ratio)})` : `${n(rr.per_l)} g a litre (1:${n(rr.ratio)})`);
    else if (rr.ratio) bits.push(it ? `rapporto 1:${n(rr.ratio)}` : `a 1:${n(rr.ratio)} ratio`);
    if (rr.temp) bits.push(`${n(rr.temp)} °C` + (rr.temp_rested ? (it ? ` (${n(rr.temp_rested)} °C quando ha riposato)` : ` (${n(rr.temp_rested)} °C once rested)`) : ""));
    const GW = { "extra-fine": it ? "extra fine" : "extra fine", fine: it ? "fine" : "fine", "medium-fine": it ? "medio-fine" : "medium-fine", medium: it ? "media" : "medium", "medium-coarse": it ? "medio-grossa" : "medium-coarse", coarse: it ? "grossa" : "coarse" };
    if (rr.grind || rr.grind_um) { const um = rr.grind_um ? (it ? `circa ${rr.grind_um} µm` : `about ${rr.grind_um} µm`) : "";
      bits.push(rr.grind ? (it ? `macinatura ${GW[rr.grind] || rr.grind}` : `${GW[rr.grind] || rr.grind} grind`) + (um ? ` (${um})` : "") : (it ? `macinatura a ${um}` : `${um} grind`)); }
    if (rr.clicks) bits.push(`${rr.clicks} ${it ? "scatti" : "clicks"}${rr.grinder ? (it ? " su " : " on ") + rr.grinder : ""}`);
    if (rr.bloom) bits.push(it ? `${rr.bloom} g di pre-infusione` : `a ${rr.bloom} g bloom`);
    if (rr.pours) bits.push(it ? `versate da ${rr.pours[0]} g ogni ${rr.pours[1]} s` : `${rr.pours[0]} g pours every ${rr.pours[1]} s`);
    if (rr.time) bits.push(it ? `${rr.time} in tutto` : `${rr.time} in all`);
    const who = row.roaster, br = rr.brewer && BN[rr.brewer] ? (it ? ` (per ${BN[rr.brewer]})` : ` (for ${BN[rr.brewer]})`) : "";
    const used = !!(recipe && recipe.ro);   /* (03/12/2026) brewing theirs: the recipe above is it */
    el.innerHTML = `<p class="ro-rec-h">${used ? (it ? "Stai preparando la ricetta della torrefazione" : "You’re brewing the roaster’s recipe") : it ? "La ricetta della torrefazione" : "The roaster’s recipe"}${esc(br)}</p><p class="ro-rec-t">${esc(who)} ${it ? "consiglia" : "suggests"} ${esc(bits.join(", ")).replace(/(\d) (g|s|°C|µm|clicks|scatti)\b/g, "$1\u00a0$2")}.</p>`;
    el.hidden = false; }
  function crowdFor(bag) { const el = $("crowd"); if (!el) return; const u = bag && bag.url;
    const show = (t) => { const n = t ? (t.sour || 0) + (t.balanced || 0) + (t.bitter || 0) : 0; if (n < CROWD_MIN) { el.hidden = true; return; }
      const it = LANG === "it", bits = [[t.balanced, it ? "perfetto" : "just right"], [t.sour, it ? "troppo acido" : "too sour"], [t.bitter, it ? "troppo amaro" : "too bitter"]].filter((x) => x[0]);
      el.textContent = (it ? `${n} preparazioni registrate: ` : `${n} brews logged: `) + bits.map((x) => `${x[0]} ${x[1]}`).join(", ") + ".";
      el.hidden = false; };
    if (!u) { el.hidden = true; return; }
    if (crowdSeen.has(u)) return show(crowdSeen.get(u));
    el.hidden = true; crowdSeen.set(u, null);
    fetch("/api/taste?u=" + encodeURIComponent(u)).then((r) => r.ok ? r.json() : null).then((t) => { crowdSeen.set(u, t); if (state.bag && state.bag.url === u) show(t); }).catch(() => {}); }
  // follow a roaster: kept on this device. Coming back, the list says what's new from the roasters you follow since your last visit
  const FOLLOW_KEY = "v60.follow", FSEEN_KEY = "v60.followSeen";
  const follows = () => { try { return JSON.parse(localStorage.getItem(FOLLOW_KEY) || "[]"); } catch (e) { return []; } };
  function followSync() { const b = $("roFollow"); if (!b || !shelfRo) return; const on = follows().includes(shelfRo), it = LANG === "it";
    b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = on ? (it ? "Segui già" : "Following") : (it ? "Segui" : "Follow"); }
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("#roFollow"); if (!b || !shelfRo) return;
    let f = follows(); const on = f.includes(shelfRo); f = on ? f.filter((x) => x !== shelfRo) : [...f, shelfRo];
    try { localStorage.setItem(FOLLOW_KEY, JSON.stringify(f)); if (!on && !localStorage.getItem(FSEEN_KEY)) localStorage.setItem(FSEEN_KEY, new Date().toISOString().slice(0, 10)); } catch (e) {}
    followSync(); followMarks(); try { toast(on ? (LANG === "it" ? `Non segui più ${shelfRo}.` : `You no longer follow ${shelfRo}.`) : (LANG === "it" ? `Segui ${shelfRo}. Quando torni, Goccio ti dice cosa c’è di nuovo, sopra la lista.` : `Following ${shelfRo}. When you come back, Goccio tells you what’s new from them, above the list.`)); } catch (e2) {} });
  /* (06/12/2026) Follow from an open coffee's pills, and every coffee from a roaster you follow carries a "Following" tag, seen while scrolling */
  function followMarks() { const f = follows(), it = LANG === "it";
    document.querySelectorAll("#shelf > .item[data-ro]").forEach((a) => a.classList.toggle("fw", f.includes(a.dataset.ro)));
    document.querySelectorAll("#shelf .ro-fw[data-fw]").forEach((b) => { const on = f.includes(b.dataset.fw); b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = on ? (it ? "Segui già" : "Following") : (it ? "Segui" : "Follow"); }); }
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".ro-fw[data-fw]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const ro = b.dataset.fw;
    let f = follows(); const on = f.includes(ro); f = on ? f.filter((x) => x !== ro) : [...f, ro];
    try { localStorage.setItem(FOLLOW_KEY, JSON.stringify(f)); if (!on && !localStorage.getItem(FSEEN_KEY)) localStorage.setItem(FSEEN_KEY, new Date().toISOString().slice(0, 10)); } catch (e2) {}
    followMarks(); followSync(); try { toast(on ? (LANG === "it" ? `Non segui più ${ro}.` : `You no longer follow ${ro}.`) : (LANG === "it" ? `Segui ${ro}. Quando torni, Goccio ti dice cosa c’è di nuovo, sopra la lista.` : `Following ${ro}. When you come back, Goccio tells you what’s new from them, above the list.`)); } catch (e3) {} }, true);
  let followShown = false;
  function followNote() { const el = $("followNote"); if (!el) return; const f = follows();
    if (!f.length || shelfRo || ($("shelfQ") && $("shelfQ").value.trim())) { el.hidden = true; return; }
    let prev = ""; try { prev = localStorage.getItem(FSEEN_KEY) || ""; } catch (e) {}
    if (!prev) { el.hidden = true; return; }
    const by = new Map(); shelf.forEach((r) => { if (f.includes(r.roaster) && String(shelfDate(r)).slice(0, 10) > prev) by.set(r.roaster, (by.get(r.roaster) || 0) + 1); });
    if (!by.size) { el.hidden = true; return; }
    const it = LANG === "it", n = [...by.values()].reduce((a, b) => a + b, 0);
    el.innerHTML = (it ? `${n} ${n === 1 ? "nuovo caffè" : "nuovi caffè"} dalle torrefazioni che segui: ` : `${n} new ${n === 1 ? "coffee" : "coffees"} from roasters you follow: `)
      + [...by.entries()].map(([k, v]) => `<a href="#roaster=${encodeURIComponent(k)}" data-ro="${esc(k)}">${esc(k)}</a> (${v})`).join(", ") + ".";
    el.querySelectorAll("a[data-ro]").forEach((a) => a.onclick = (e) => { e.preventDefault(); openRoaster(a.dataset.ro); });
    el.hidden = false; followShown = true; }
  addEventListener("pagehide", () => { if (follows().length) try { localStorage.setItem(FSEEN_KEY, new Date().toISOString().slice(0, 10)); } catch (e) {} });
  let softShut = false;
  var PREVIEW_TASTE = /[?&]howwasit\b/.test(location.search) ? {} : null;   // the ?howwasit preview: nothing it answers is counted   // an open coffee folded for the Journal, still chosen until its brew is logged
  /* (30/11/2026) how the drain went is the title over the time: "Drained in the window. Now pick what you taste." */
  /* (01/12/2026) after a brew, one paragraph over the time: "Log your first brew" (the first time), how it drained, what this coffee
     should taste of in the cup the recipe aimed for, then "Now pick what you taste." */
  function ddLead(t) { if (!t || !/Now pick what you taste\.$/.test(t)) return t; const it = LANG === "it";
    const c = (jSnap && jSnap.card) || state.card || {}; let n = c.notes; if (typeof n === "string") n = n.split(/\s*,\s*/); n = (n || []).filter(Boolean).slice(0, 3).map((x) => String(x).toLowerCase());
    const list = n.length > 1 ? n.slice(0, -1).join(", ") + " and " + n[n.length - 1] : n[0] || "";
    const CUP = { light: "a light, sweet cup", balanced: "a balanced cup", syrupy: "a rich, syrupy cup", tea: "a clear, tea-like cup" }[state.goal || "light"] || "a light, sweet cup";
    const exp = list ? `It should taste of ${list}, in ${CUP}.` : `It should be ${CUP}.`;
    const first = journal.length ? "" : "Log your first brew: the next recipe adjusts to how it tasted. ";
    /* (01/12/2026) the time goes into the sentence: "Drained in the window at 2:53." */
    const tm = ($("ddIn") && $("ddIn").value || "").trim();
    if (tm) t = t.replace(/^(Drained|Shot) in the window\./, (m, w) => `${w === "Shot" ? "Shot in the window" : "Drained in the window"} at ${tm}.`)
      .replace(/^Drained (fast|slow), target ([^.]+)\./, (m, v, g) => `Drained ${v} at ${tm}, target ${g}.`).replace(/^Shot ran (fast|slow), target ([^.]+)\./, (m, v, g) => `Shot ran ${v} at ${tm}, target ${g}.`);
    return it ? t : first + t.replace(/ Now pick what you taste\.$/, " " + exp + " What did your tastebuds find?"); }
  /* (01/12/2026) the lead is its own paragraph with a rule under it, as For you's note on the home page; the time keeps its plain label */
  function ddTitle(t) { const l = document.querySelector('label[for="ddIn"]'), p = $("ddLead"), x = ddLead(t);
    if (p) { p.textContent = x || ""; p.hidden = !x; } if (l) l.textContent = /^Shot/.test(t || "") ? (LANG === "it" ? "Tempo dello shot" : "Shot time") : (LANG === "it" ? "Scolato a" : "Drained at"); }
  function logSaved() { ddTitle(); brewDone = false; try { brewDoneUI(false); } catch (e) {} $("logBox").classList.add("saved"); journalOn();
    try { const bu = window.__brewUrl || (state.bag && state.bag.url) || ""; if (bu) sessionStorage.setItem("v60.doneBrew", bu); if (/^#brew=/.test(location.hash)) history.replaceState(history.state, "", location.pathname + location.search + "#journal"); } catch (e) {}
    { softShut = false; state.text = ""; state.bag = null; state.card = null; state.roastPhoto = null;   /* (01/12/2026) a brew saved: the coffee is done with, so home is home again, not its recipe */ try { $("coffeeIn").value = ""; wbOpen = false; } catch (e) {} saveState(); renderAllOpts(); render(); journalOn(); } }
  // the Journal (and its link in the menu) only exists once there's a brew to write about: one that reached its end in this
  // visit, or an entry already saved
  let brewDone = false;
  /* (30/11/2026) the coffee a brew was for, kept as the brew ends, so the Journal names it even if the page has let it go by Save */
  let jSnap = null; const snapJ = () => { if (state.text || state.bag) jSnap = { text: state.text, bag: state.bag, card: state.card }; };
  /* (30/11/2026) /?demo=journal: a made-up Journal to look at, just after a brew; nothing is saved */
  if (/[?&]demo=journal(?:-first)?\b/.test(location.search)) setTimeout(() => { try {
    const now = Date.now(), d = (n) => new Date(now - n * 864e5).toISOString();
    journal = [
      { at: d(1), brewer: "v60", method: "Hoffmann", clicks: 24, dose: 15, water: 250, temp: 93, dd: 190, tastes: ["sour"], change: "Grind 2 clicks finer", note: "Bright, a bit thin at the end", bag: { roaster: "April", name: "Kamavindi" } },
      { at: d(3), brewer: "v60", method: "Rao", clicks: 22, dose: 15, water: 250, temp: 94, dd: 175, tastes: ["balanced"], bag: { roaster: "Schot", name: "San Ignacio" } },
      { at: d(6), brewer: "v60", method: "Hoffmann", clicks: 25, dose: 18, water: 300, temp: 92, dd: 215, tastes: ["bitter", "harsh"], change: "Grind 2 clicks coarser", bag: { roaster: "Dak", name: "Milky Cake" } }];
    if (/[?&]demo=journal-first\b/.test(location.search)) journal = [];   /* the very first brew: nothing logged yet */
    if (!state.card) jSnap = { text: "", bag: null, card: { roaster: "April", name: "Kamavindi", notes: ["Peach", "Jasmine", "Honey"] } };
    window.__demoJ = true; renderJournal();
    if (state.card) snapJ(); brewDone = true; try { brewDoneUI(true); } catch (e) {} $("logBox").classList.remove("saved"); $("logBox").classList.add("quick");
    $("ddIn").value = "2:53"; $("ddHint").innerHTML = ""; ddTitle("Drained in the window. Now pick what you taste.");
    journalOn(); location.hash = "#journal"; requestAnimationFrame(() => scrollTo(0, 0));
    /* (01/12/2026) on a phone something else can open after it (a restored recipe, the intro): the demo keeps its place */
    [1500, 3500, 6000].forEach((t) => setTimeout(() => { if (location.hash !== "#journal" || $("journal").hidden) { journalOn(); location.hash = "#journal"; requestAnimationFrame(() => scrollTo(0, 0)); } }, t));
    } catch (e) { console.log(e); } }, 1200);
   // this visit only: leave without saving an entry and the Journal is gone again next time
  try { localStorage.removeItem("v60.brewed"); } catch (e) {}
  function journalOn() { const untimed = !$("recipe").hidden && $("startBrew").hidden;   // moka and cold brew have no timer to start
    const on = journal.length > 0 || brewDone || untimed;
    // the form to log a brew only once there's a brew to log (or a brewer with no timer); after Save, just its Saved line
    const lb = $("logBox"); lb.hidden = !(brewDone || untimed || lb.classList.contains("saved"));
    $("logFirst").hidden = true;   /* (01/12/2026) now said in the line over the time */
    { const jt = $("journalTop"); if (jt && jt.classList.contains("on") !== journal.length > 0) { jt.classList.toggle("on", journal.length > 0); if (window.__setTop) requestAnimationFrame(() => window.__setTop()); } }   /* (30/11/2026) the Journal pill once there is a brew in it */
    document.querySelectorAll('[data-sec="journal"]').forEach((b) => b.hidden = !on); if (window.syncSecs) syncSecs(); }
  function renderJournal() { setTimeout(() => window.syncSecs && syncSecs(), 0);
    try { renderShelfO(); } catch (e) {}   // a logged brew teaches For you too
    journalOn();
    const box = $("journalList");
    if (!journal.length) { box.innerHTML = ""; return; }
    box.innerHTML = journal.slice(0, 12).map((e, i) => { const tl = (e.tastes || []).map((k) => (TASTES.find((x) => x[0] === k) || [k, k])[1]), ok = (e.tastes || []).includes("balanced"), ch = e.change && !ok ? String(e.change).trim() : "";
      /* (01/12/2026) what to do next, and a cup that was nailed, in the accent */
      const verdict = tl.length ? (ok && tl.length === 1 ? `<span class="j-hl">${esc(tl[0])}.</span>` : esc(tl.join(", ") + ".")) + (ch ? ` <span class="j-hl">${LANG === "it" ? "La prossima volta: " : "Next time: "}${esc(ch.charAt(0).toLowerCase() + ch.slice(1) + (/[.!?]$/.test(ch) ? "" : "."))}</span>` : "") : "";
      const nums = [esc(e.method), (e.clicks != null ? esc(grindLine(e.clicks)) : ""), `${e.dose}\u00a0→\u00a0${e.water}\u00a0g`, e.temp != null ? `${e.temp}\u00a0°C` : "", e.dd != null ? `${ddOf(e.brewer).word} ${ddOf(e.brewer).show(e.dd)}` : ""].filter(Boolean).join(", ");
      // each brew drawn like a coffee on the list (30/11/2026: "redesign according to website"): its tags, "Roaster: Name.", then
      // how it tasted in grey where the notes go, the numbers small under it, and the same grey buttons
      const bg = e.bag || {}, tg = (t, c = "") => `<span class="tg${c ? " " + c : ""}">${t}</span>`, pv = bg.process ? (PROCESS[bg.process] ? PROCESS[bg.process].label : String(bg.process)) : "";
      const tags = [`<span class="j-when">${dmy(e.at)}</span>`, bg.origin ? originTag(bg.origin) : "", pv ? procTag(esc(tr(pv.charAt(0).toUpperCase() + pv.slice(1))), procTone(pv)) : "", tg(esc((BREWERS[e.brewer] || BREWERS.v60).name), "j-br")].filter(Boolean).join("");
      const ro = String(bg.roaster || "").trim(), nm0 = String(bg.name || (e.title && e.title !== "Your coffee" ? e.title : "") || String(e.text || "").split(/[,\n]/)[0].trim() || e.title || "").replace(/[.!?]+$/, ""), nm = ro && nm0.toLowerCase().startsWith(ro.toLowerCase()) ? nm0.slice(ro.length).replace(/^[\s:,–-]+/, "") || nm0 : nm0;
      // (30/11/2026) each brew a few small lines at the foot of the Journal: the date and the coffee, the brew's numbers, how it tasted
      // and what to change, your note; Brew again and Delete as small links
      const br = esc((BREWERS[e.brewer] || BREWERS.v60).name), named = nm && nm !== "Your coffee";
      const coffee = named ? (ro ? esc(ro.replace(/[\s.!:]+$/, "")) + ": " : "") + esc(capName ? capName(nm) : nm)
        : `<input class="j-name" data-name="${i}" type="text" maxlength="60" enterkeyhint="done" autocomplete="off" placeholder="${LANG === "it" ? "Come si chiama questo caffè?" : "What's this coffee called?"}" aria-label="${LANG === "it" ? "Nome del caffè" : "Coffee name"}">`;   /* (03/12/2026) a brew with no name asks for one, right there */
      return `<div class="entry j-small">
      <p class="j-l j-head">${coffee}<span class="j-when">, ${dmy(e.at)}</span></p>
      <p class="j-l">${br}, ${nums}</p>${verdict ? `<p class="j-l">${verdict}</p>` : ""}${e.note ? `<p class="j-l j-note">${LANG === "it" ? "Nota: " : "Note: "}${esc(e.note)}</p>` : ""}
      <p class="j-l j-act"><button type="button" class="j-link" data-i="${i}">${LANG === "it" ? "Rifallo" : "Brew again"}</button>${ok ? `<button type="button" class="j-link" data-pdf="${i}">PDF</button>` : ""}<button type="button" class="j-link del" data-del="${i}" aria-label="Delete this brew">${LANG === "it" ? "Elimina" : "Delete"}</button></p></div>`; }).join("");
    box.querySelectorAll("input[data-name]").forEach((inp) => { const save = () => { const v = inp.value.trim(); if (!v || inp.dataset.done) return; const e = journal[+inp.dataset.name]; if (!e) return; inp.dataset.done = "1"; e.title = v; e.bag = Object.assign({}, e.bag || {}, { name: v }); saveJournal(); setTimeout(renderJournal, 0); };
      inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); save(); } }); inp.addEventListener("blur", save); });
    // two taps, no pop-up: Delete, then Sure?
    box.querySelectorAll("button[data-del]").forEach((b) => b.onclick = () => {
      return deleteEntry(+b.dataset.del);   /* (30/11/2026) no Sure?: Delete deletes */
      b.dataset.armed = "1"; b.dataset.was = b.textContent; b.textContent = "Sure?"; b.classList.add("armed");
      cdRun(b, 5000, () => { delete b.dataset.armed; b.textContent = "Delete"; b.classList.remove("armed"); });
    });
    box.querySelectorAll("button[data-pdf]").forEach((b) => b.onclick = () => { const e = journal[+b.dataset.pdf];
      printSheet({ roaster: (e.bag && e.bag.roaster) || "", origin: (e.bag && e.bag.origin) || "", process: (e.bag && e.bag.process && PROCESS[e.bag.process] ? PROCESS[e.bag.process].label : (e.bag && e.bag.process) || ""), variety: (e.bag && e.bag.variety) || "", title: e.title, brewer: (BREWERS[e.brewer] || BREWERS.v60).name, method: e.method, date: e.at, clicks: e.clicks, dose: e.dose, water: e.water, ice: e.ice,
        temp: e.temp, ratio: e.ratio, lo: e.lo, hi: e.hi, dd: e.dd, pours: e.pours, note: e.note, nailed: true }); });
    box.querySelectorAll("button[data-i]").forEach((b) => b.onclick = () => {
      /* (01/12/2026) "If I click brew again in journal take me to chat": the same coffee, brewer and amount, Goccio asks only what's missing */
      { const e = journal[+b.dataset.i], bg = e && e.bag, L = typeof shelf !== "undefined" ? shelf : [];
        const r = bg && (L.find((x) => bg.url && x.url === bg.url) || L.find((x) => x.roaster === bg.roaster && x.name === bg.name)) || null, B = RECIPE_BREWERS[e && e.brewer];
        if (e && window.__brewChat) { try { if (window.__lvClose) window.__lvClose(true); window.__brewChat(r, r ? null : (e.text || e.title || null), B ? `${B.name}${e.dose && !B.cup ? ` ${e.dose} g` : ""}${e.ice ? " iced" : ""}${e.mp && M_SHORT[e.mp] ? `, ${M_SHORT[e.mp]} method` : ""}` : null); return; }   /* (03/12/2026) iced and a picked method come back too */ catch (x) {} } }
      if (window.__lvClose) window.__lvClose(true);
      const e = journal[+b.dataset.i];
      state.text = e.text || e.title; state.bag = e.bag || null; state.goal = e.goal || state.goal;
      if ((e.brewer || "v60") !== brewerOf(state)) setBrewer(e.brewer || "v60");
      state.dose = e.dose || state.dose;
      $("coffeeIn").value = state.text; saveState(); renderAllOpts(); render();
      goRecipe();
    });
  }

