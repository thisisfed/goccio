  // ---------- share ----------
  const SITE = () => "www.goccio.co.uk";
  // pasted into Notes or a chat the font isn't a typewriter's, so nothing is indented and numbers are padded with the figure space,
  // which is as wide as a digit: the pours' columns line up (29/11/2026: "remove space before the times, try to align different steps")
  const fp = (v, n) => String(v).padStart(n, "\u2007");
  const recipeText = () => trBlock(recipeText0()).split("\n").map((l) => l.replace(/^(\p{L}+) {2,}(?=\S)/u, "$1: ")).join("\n");   // after the Italian is put in (it reads the label as its own piece)
  function recipeText0() {
    const r = recipe, c = r.c, K = r.kind;
    const who = [c.roaster ? titleCase(c.roaster) : (state.bag && state.bag.roaster) || "", c.origin, PROCESS[c.process].label, roastLabel(c.roast)].filter(Boolean).join(", ");
    const lv = waterLevel();
    const L = [
      coffeeTitle(state, r), who, "",
      `${r.method}${r.goal ? ", " + GOAL[r.goal] : ""}`,
      isC40() ? `Grind    ${r.clicks} clicks, Comandante C40 from zero${prefs.zero ? ` (my zero ${signed(prefs.zero)})` : ""}`
        : mill().words ? `Grind    ${gw(r.clicks)[1]}, ${gw(r.clicks)[2]} (about ${microns(r.clicks)} µm)`
        : `Grind    ${onMill(r.clicks).txt} on ${mill().name} (${mill().lbl}; from ${r.clicks} C40 clicks)`,
      `Coffee   ${r.dose} g${r.brewer === "moka" ? ` (${doseName(r)} pot, basket full and level)` : ""}`,
      K === "shot" ? `Out      ${r.water} g (1:${r.ratio}), machine at ${r.temp}°C` : r.temp != null ? `Water    ${r.water} g (1:${r.ratio}) at ${r.temp}°C` : r.brewer === "cold" ? `Water    ${r.water} g cold (1:${r.ratio})` : r.brewer === "mocca" ? `Water    ${r.water} g cold, in the tank (1:${r.ratio})` : `Water    ${r.water} g, boiled, to just under the valve`,
    ];
    if (K === "pour") L.push(`Drain    ${fmt(r.lo)}–${fmt(r.hi)}`, `Pours    agitation ${AGIT[r.agit]}`,
      ...(() => { const ps = r.pours.filter((p) => !p.act), w = (f) => Math.max(0, ...ps.map((p) => String(f(p)).length)), wx = w((p) => g1(p.x)), wa = w((p) => g1(pourAdd(r, r.pours.indexOf(p)))), wd = w((p) => p.dur);
        return r.pours.flatMap((p, i) => p.act ? [`${fmt(p.t)}  ${p.lbl}: ${p.note}`] : [`${fmt(p.t)}  ${fp(g1(p.x), wx)} g  +${fp(g1(pourAdd(r, i)), wa)} g in ~${fp(p.dur, wd)} s  ${p.note}`, ...(p.to !== p.x ? [`(scale: ${p.to} g)`] : [])]); })());
    else if (K === "shot") L.push(`Time     ${r.lo}–${r.hi} s`, `Shot     start the shot and the timer together, stop at ${r.water} g`);
    else if (K === "imm") L.push(`Time     ${r.lo === r.hi ? fmt(r.hi) : `${fmt(r.lo)}–${fmt(r.hi)}`}`, "Steps",
      ...r.pours.map((p) => `${fmt(p.t)}  ${p.act ? p.lbl : p.to + " g"}: ${p.note}`));
    else L.push(r.brewer === "cold" ? "Time     12–18 h in the fridge" : r.brewer === "mocca" || r.brewer === "aiden" ? `Time     ${r.lo / 60}–${r.hi / 60} min, the machine runs it` : "Heat     medium, lid open", "Steps", ...r.pours.map((p, i) => `${i + 1}. ${p.lbl}: ${p.note}`));
    const rk = risks(r); if (rk.length) L.push("", ...rk.map((x) => "! " + x));
    if (lv === "hard" && K === "shot") L.push("", "Hard tap: use filtered or softened water, or scale builds up inside the machine.");
    else if (lv === "hard") L.push("", r.temp != null ? `Hard tap first fix: try ${clRange(1, 2)} coarser or −2 °C before changing grind for bitterness or flatness.` : `Hard tap first fix: try ${clRange(1, 2)} coarser, or filtered water.`);
    L.push("", SITE());
    return L.join("\n");   // "Grind: 29 clicks": padding with spaces only lines up in a typewriter font (29/11/2026)
  }
  // cold brew: a calendar event for the straining window, 12 to 18 h from now, with an alert when it opens.
  // A plain .ics file: the phone's own calendar does the alarm, so it rings even with the page closed. Nothing leaves the device
  $("calBtn").onclick = () => {
    const r = recipe; if (!r) return;
    const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const now = new Date(), a = new Date(now.getTime() + 12 * 3600e3), b = new Date(now.getTime() + 18 * 3600e3);
    const title = tr("Strain the Cold Brew"), what = coffeeTitle(state, r);
    const esc2 = (t) => String(t).replace(/[\\;,]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Goccio//Cold brew//EN", "BEGIN:VEVENT",
      `UID:${now.getTime()}-cold@goccio.co.uk`, `DTSTAMP:${z(now)}`, `DTSTART:${z(a)}`, `DTEND:${z(b)}`,
      `SUMMARY:${esc2(title)}`, `DESCRIPTION:${esc2(what + ". " + tr("Strain any time in the next 6 hours: through a paper filter or a fine sieve. Serve over ice, topped up with about 0.4 × its weight in water, or with milk."))}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc2(title)}`, "TRIGGER:PT0M", "END:VALARM",
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc2(title + tr(", last call"))}`, "TRIGGER;RELATED=END:-PT30M", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const link = document.createElement("a"); link.href = url; link.download = "cold-brew.ics"; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    const btn = $("calBtn"), t0 = btn.textContent; btn.textContent = "Added: open it to save"; setTimeout(() => { btn.textContent = t0; }, 2500);
  };
  $("copyBtn").onclick = () => {
    const done = () => icoDone($("copyBtn"), "Recipe copied");
    const fallback = () => { const t = document.createElement("textarea"); t.value = recipeText(); t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(t); t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} t.remove(); ok ? done() : toast(tr("Couldn’t copy")); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(recipeText()).then(done, fallback); else fallback();
  };
  // a static, always-light card: big grind number first, then the four numbers you weigh, then every pour
  async function cardImage() {
    const r = recipe, c = r.c, W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    const F = (w, px) => `${w} ${px}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif`;
    const ink = "#1d1d1f", mut = "#6e6e73", acc = "#1d1d1f", blue = "#0071e3", rule = "#e5e5ea", coffee = "#7b4a2b";
    const rr = (X, Y, w, h, rad, fill) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, rad) : x.rect(X, Y, w, h); x.fillStyle = fill; x.fill(); };
    const fitPx = (text, w, max, weight) => { let px = max; x.font = F(weight, px); while (px > 34 && x.measureText(text).width > w) { px -= 2; x.font = F(weight, px); } return px; };
    const clip = (text, w) => { if (x.measureText(text).width <= w) return text; let t = text; while (t.length > 1 && x.measureText(t + "…").width > w) t = t.slice(0, -1); return t.trimEnd() + "…"; };
    const M = 64, IW = W - 2 * M;
    x.fillStyle = "#f5f5f7"; x.fillRect(0, 0, W, H);
    x.textBaseline = "alphabetic";
    x.fillStyle = coffee; x.font = F(600, 30); x.fillText(r.method, M, 104);
    x.fillStyle = mut; x.textAlign = "right"; x.fillText(r.goal ? GOAL[r.goal] : doseName(r), W - M, 104); x.textAlign = "left";
    const title = coffeeTitle(state, r), tpx = fitPx(title, IW, 84, 700);
    x.fillStyle = ink; x.font = F(700, tpx); x.fillText(title, M, 104 + 22 + tpx);
    const sub = [c.roaster ? titleCase(c.roaster) : (state.bag && state.bag.roaster) || "", c.origin, PROCESS[c.process].label, roastLabel(c.roast)].filter(Boolean).join(", ");
    x.fillStyle = mut; x.font = F(400, 30); x.fillText(clip(sub, IW), M, 104 + 22 + tpx + 50);
    // hero: clicks
    let y = 104 + 22 + tpx + 86;
    const hw = 400, hh = 300, g = 18;
    rr(M, y, hw, hh, 36, "#ffffff");
    const gm = onMill(r.clicks), big = gm.txt;
    x.textAlign = "center"; x.fillStyle = blue; x.font = F(700, big.length > 4 ? 120 : big.length > 3 ? 140 : 176); x.fillText(big, M + hw / 2, y + 196);
    x.fillStyle = mut; x.font = F(600, 26); x.fillText(isC40() ? "Comandante C40 clicks" : clip(mill().name, hw - 40), M + hw / 2, y + 244);
    x.font = F(500, 22); x.fillText(isC40() ? (prefs.zero ? `counted from zero, my zero ${signed(prefs.zero)}` : "counted from zero") : `from ${r.clicks} C40 clicks`, M + hw / 2, y + 276);
    const tw = (IW - hw - g - g) / 2, th = (hh - g) / 2;
    [[r.dose + " g", "Coffee"], [r.water + " g", r.brewer === "cold" ? "Cold water" : "Water"], r.brewer === "moka" ? [doseName(r), "Pot"] : ["1:" + r.ratio, "Ratio"],
      r.temp != null ? [Math.min(r.temp, r.brewer === "aiden" ? 99 : 200) + "°C", r.brewer === "aiden" ? "On Aiden" : "Kettle"] : r.brewer === "cold" ? ["12–18 h", "In the fridge"] : r.brewer === "mocca" ? [`${r.lo / 60}–${r.hi / 60} min`, "Machine"] : ["Boiled", "Into the base"]].forEach(([v, l], i) => {
      const tx = M + hw + g + (i % 2) * (tw + g), ty = y + Math.floor(i / 2) * (th + g);
      rr(tx, ty, tw, th, 30, "#ffffff");
      x.fillStyle = ink; x.font = F(700, 62); x.fillText(v, tx + tw / 2, ty + 82);
      x.fillStyle = mut; x.font = F(500, 24); x.fillText(l, tx + tw / 2, ty + 118);
    });
    x.textAlign = "left";
    // pours
    y += hh + 24;
    const rows = r.pours, rowH = rows.length > 6 ? 48 : 64, ph = 78 + rows.length * rowH + 44;
    rr(M, y, IW, ph, 36, "#ffffff");
    const K = r.kind;
    x.fillStyle = ink; x.font = F(700, 30); x.fillText(K === "pour" ? "Pours" : "Steps", M + 32, y + 50);
    const right = K === "pour" ? `drain ${fmt(r.lo)}–${fmt(r.hi)}, agitation ${AGIT[r.agit]}` : K === "imm" ? (r.lo === r.hi ? `done at ${fmt(r.hi)}` : `pour from ${fmt(r.lo)}, by ${fmt(r.hi)}`) : r.brewer === "cold" ? "dilute to taste" : "medium heat, lid open";
    x.fillStyle = mut; x.font = F(500, 26); x.textAlign = "right"; x.fillText(right, W - M - 32, y + 50); x.textAlign = "left";
    let ry = y + 78;
    rows.forEach((p, i) => {
      x.fillStyle = rule; x.fillRect(M + 32, ry, IW - 64, 2);
      const base = ry + rowH * 0.66;
      x.fillStyle = mut; x.font = F(500, 28); x.fillText(stepAt(r, p, i), M + 32, base);
      x.fillStyle = ink; x.font = F(700, 34); x.fillText(p.act ? p.lbl : g1(p.x) + " g", M + 120, base);
      if (p.act) { x.fillStyle = mut; x.font = F(400, 24); x.fillText(clip(p.note, IW - 64 - 260), M + 292, base); }
      else { x.fillStyle = mut; x.font = F(500, 22); x.fillText(`+${g1(pourAdd(r, i))}, scale ${p.to} g`, M + 290, base);
        x.font = F(400, 24); x.fillText(clip(p.note, IW - 64 - 500), M + 532, base); }
      ry += rowH;
    });
    x.fillStyle = mut; x.font = F(400, 20); if (K === "pour") x.fillText("Targets shown to 0.1 g. Pour to the nearest gram on your scale.", M + 32, y + ph - 14);
    const rk = risks(r)[0], lv = waterLevel();
    const foot = rk ? "! " + rk : lv === "hard" ? `Hard tap first fix: ${clRange(1, 2)} coarser or −2 °C before changing grind.` : "";
    if (foot) { x.fillStyle = acc; x.font = F(500, 24); x.fillText(clip(foot, IW), M, Math.min(H - 104, y + ph + 48)); }
    x.fillStyle = mut; x.font = F(600, 24); x.fillText(SITE(), M, H - 56);
    x.textAlign = "right"; x.font = F(500, 24); x.fillText(dmy(new Date()), W - M, H - 56); x.textAlign = "left";
    return new Promise((res) => cv.toBlob(res, "image/png"));
  }
  // ---------- A4 sheet: the recipe as a page, printed or saved as PDF from the browser's own print dialog ----------
  function printSheet(d) {
    const g = onMill(d.clicks), when = d.date ? dmy(d.date) : dmy(new Date().toISOString()), shot = d.brewer === "Espresso";
    const nums = shot ? [[isC40() ? String(d.clicks) : g.txt, isC40() ? "C40 clicks" : mill().name, "key"], [d.dose + " g", "Coffee in"], [d.water + " g", "Out"],
      d.temp != null ? [d.temp + "°C", "Machine"] : null, d.lo ? [`${d.lo} – ${d.hi} s`, "Shot time"] : null].filter(Boolean) : [[isC40() ? String(d.clicks) : g.txt, isC40() ? "C40 clicks" : mill().name, "key"], [d.dose + " g", "Coffee"], [d.water + " g", d.ice ? "Hot water" : "Water"],
      d.ice ? [d.ice + " g", "Ice in the jug"] : null, d.temp != null ? [d.temp + "°C", "Kettle"] : null,
      d.lo ? [d.hi && d.hi !== d.lo ? `${fmt(d.lo)} – ${fmt(d.hi)}` : fmt(d.lo), "Total time"] : null].filter(Boolean);
    const pours = (d.pours || []).filter((q) => q.t != null), sheet = $("printSheet");
    const ro = String(d.roaster || "").trim(), ttl = String(d.title || "Your recipe"), bare = ro && ttl.toLowerCase().startsWith(ro.toLowerCase()) ? ttl.slice(ro.length).replace(/^[\s:,–-]+/, "") || ttl : ttl;
    const tags = [d.origin, d.process, d.variety].map((x) => String(x || "").trim()).filter(Boolean);
    sheet.innerHTML = `<div class="ps">
      <header class="ps-top"><span class="ps-brand"><img src="/icons/icon-192.png?v=18" alt="">Goccio</span><span>${esc(when)}</span></header>
      <div class="ps-in">
      ${tags.length ? `<p class="ps-tags">${tags.map((x) => `<span><i></i>${esc(x)}</span>`).join("")}</p>` : ""}
      <h1 class="ps-title"${tags.length ? "" : ' style="margin-top:9mm"'}>${ro ? `<em>${esc(ro)}:</em> ` : ""}${esc(bare)}</h1>
      <p class="ps-kick">${esc([d.brewer, !shot && d.method && d.method !== d.brewer ? d.method : "", d.ice ? "Iced" : "", d.ratio ? "1:" + d.ratio : ""].filter(Boolean).join(", "))}${d.nailed ? '<span class="ps-nail">Nailed it</span>' : ""}</p>
      <div class="ps-nums">${nums.map(([v, l, k]) => `<div class="${k || ""}"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
      ${pours.length ? `<table class="ps-pours"><thead><tr><th>Time</th><th>Scale</th><th>Do</th></tr></thead><tbody>${pours.map((q) => `<tr><td>${fmt(q.t)}</td><td>${q.to != null ? q.to + " g" : ""}</td><td>${esc(q.note || "")}</td></tr>`).join("")}</tbody></table>` : ""}
      ${d.prep ? `<p class="ps-prep">${esc(d.prep)}</p>` : ""}
      ${d.note ? `<p class="ps-note">${esc(d.note)}</p>` : ""}
      </div>
      <div class="ps-foot"><span>Brew something good.</span><span>www.goccio.co.uk</span></div></div>`;
    // one page, always: measured off-screen at the sheet's real size; what's inside is zoomed down until it fits its box
    try { sheet.classList.add("ps-measure"); const inn = sheet.querySelector(".ps-in"); inn.style.zoom = "";
      // measured as drawn (getBoundingClientRect), since a zoomed box reports its own unzoomed sizes
      const over = () => { const box = inn.getBoundingClientRect(), kids = [...inn.children]; return kids.length ? kids[kids.length - 1].getBoundingClientRect().bottom - box.bottom : 0; };
      for (let k = 0, z = 1; k < 8 && over() > 0.5; k++) { const H = inn.getBoundingClientRect().height, need = H + over(); z = Math.max(0.45, z * H / need * 0.99); inn.style.zoom = z; }
      sheet.classList.remove("ps-measure"); } catch (e) { sheet.classList.remove("ps-measure"); }
    document.body.classList.add("printing");
    const done = () => { document.body.classList.remove("printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    { const im = sheet.querySelector("img"), go = () => setTimeout(() => window.print(), 60); if (im && !im.complete) { im.onload = im.onerror = go; setTimeout(go, 1500); } else go(); }
  }
  window.__printSheet = printSheet;   // for checking the sheet by hand
  if ($("pdfBtn")) $("pdfBtn").onclick = () => { const r = recipe; if (!r) return;
    printSheet({ title: coffeeTitle(state, r), brewer: BREWERS[r.brewer] ? BREWERS[r.brewer].name : "V60", method: r.method, clicks: r.clicks, dose: r.dose, water: r.water, ice: r.ice,
      temp: r.temp, ratio: r.goal ? r.ratio : null, lo: r.lo, hi: r.hi, pours: (r.pours || []).map((q) => ({ t: q.t, to: q.to, note: q.note || q.lbl || "" })), prep: prepFor(r) }); };
  if ($("cardBtn")) $("cardBtn").onclick = async () => {   // the image card is retired: Save as PDF replaces it
    const blob = await cardImage(); if (!blob) return;
    const name = (coffeeTitle(state, recipe).toLowerCase().replace(/[^a-z0-9]+/g, "-") || "recipe") + "-" + recipe.brewer + ".png";
    const file = new File([blob], name, { type: "image/png" });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: tr(BREWERS[recipe.brewer].name + " recipe") }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

