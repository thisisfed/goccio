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
