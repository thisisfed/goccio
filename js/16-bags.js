  // ---------- my bags: coffees you own, kept on this device ----------
  const BAGS_KEY = "v60.bags";
  let bags = []; try { bags = JSON.parse(localStorage.getItem(BAGS_KEY) || "[]"); if (!Array.isArray(bags)) bags = []; } catch (e) { bags = []; }
  const saveBags = () => { try { localStorage.setItem(BAGS_KEY, JSON.stringify(bags)); } catch (e) {} };
  /* (02/12/2026, "Nestor Lasso has date!") a second tab of Goccio saving its own older list wiped a date set here: every tab now takes the
     newest list the moment another one saves it */
  addEventListener("storage", (e) => { if (e.key !== BAGS_KEY) return; try { const nb = JSON.parse(e.newValue || "[]"); if (Array.isArray(nb)) { bags.splice(0, bags.length, ...nb); renderBags(); } } catch (er) {} });
  // (30/11/2026) Freeze is gone: a bag left frozen comes out, keeping the days it spent in there
  try { let ch = false; bags.forEach((b) => { if (b && b.frozen) { const d = Math.max(0, Math.round((Date.now() - new Date(b.frozen + "T12:00:00")) / 864e5)); b.frozenDays = (b.frozenDays || 0) + d; b.frozen = ""; ch = true; } }); if (ch) saveBags(); } catch (e) {}
  // the roaster's city: saved with the bag, or found in today's list for bags saved before it was kept
  const bagCC = (b) => { const c = b.roaster_country || ((shelf || []).find((r) => r.roaster === b.roaster && r.roaster_country) || {}).roaster_country || ""; return c === "GB" ? "UK" : c; };
  const bagCity = (b) => cityL(b.city || ((shelf || []).find((r) => r.roaster === b.roaster && r.roaster_city) || {}).roaster_city || "");   // shown only: in Italian on the Italian page
  const bagId = (r) => r.url ? "u:" + r.url : "t:" + norm([r.roaster, r.name].filter(Boolean).join(" ") || r.text || "");
  const hasBag = (r) => bags.some((b) => b.id === bagId(r));
  // one short line over the bottom bar that goes by itself
  function toast(t) { let n = document.getElementById("toast"); if (!n) { n = document.createElement("p"); n.id = "toast"; n.setAttribute("role", "status"); document.body.appendChild(n); }
    /* (06/12/2026) "these notifications at the top, behind the sticky horizontal menu, always": the note slides down from under whatever is
       stuck to the top of the screen (the bar and, once scrolled, the row of kinds) */
    try { let b = 0; document.querySelectorAll("body *").forEach((x) => { if (x === n || !x.offsetHeight) return; const ps = getComputedStyle(x).position; if (ps !== "sticky" && ps !== "fixed") return; const r = x.getBoundingClientRect(); if (r.top <= 2 && r.bottom < innerHeight * .4 && r.bottom > b) b = r.bottom; }); n.style.setProperty("--toast-top", Math.round(b) + "px"); } catch (e) {}
    n.textContent = t; n.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.remove("on"), 4500); }
  /* (06/12/2026) "Keep this for when it arrives. On the next visit that coffee is at the top with one tap to brew": the bags kept before
     this visit that still hold coffee, as the list's own coffees, the newest kept first, three at most (the rest are behind the bags pill
     at the top). One saved during this visit stays where it is in the list: it moves up on the next visit, never under your finger */
  const keptIds = new Set(bags.map((b) => b && b.id));
  function keptFirst(list) { const out = []; try { for (const b of bags) { if (out.length >= 3) break; if (!b || !keptIds.has(b.id) || !(b.left == null || b.left > 0)) continue;
      const r = list.find((x) => (b.url && x.url === b.url) || (x.roaster === b.roaster && x.name === b.name)); if (r && !out.includes(r)) out.push(r); } } catch (e) {} return out; }
  window.__bagAdd = (r) => { try { if (!hasBag(r)) toggleBag(r); return bags.find((b) => b.id === bagId(r)) || null; } catch (e) { return null; } };
  window.__bagHas = (r) => { try { return hasBag(r); } catch (e) { return false; } };
  if (/[?&]scantest\b/.test(location.search) || !/goccio\.co\.uk$/.test(location.hostname)) window.__bagDrop = (r) => { try { if (hasBag(r)) toggleBag(r); } catch (e) {} };   // for the tests: a bag taken off the shelf   /* (02/12/2026) a scanned bag goes onto your shelf from the chat */
  function toggleBag(r) {
    const id = bagId(r), i = bags.findIndex((b) => b.id === id);
    if (i >= 0) bags.splice(i, 1);
    else bags.unshift({ id, roaster: r.roaster || "", city: r.roaster_city || "", name: r.name || "", origin: r.origin || "", region: r.region || "", variety: r.variety || "", process: r.process || "",
      roast: r.roast || null, roast_level: r.roast_level || null, url: r.url || null, price: r.price || null, text: r.text || null, added: new Date().toISOString().slice(0, 10), roasted: "", left: r.bag_g || 250, size: r.bag_g || null });   // the shop listing's bag size when the scan found one
    saveBags(); renderBags();
    // (30/11/2026) no line at the foot of the page: the bookmark turning green and the count on the top pill say it
  }
  const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const daysBetween = (a, z) => Math.max(0, Math.round((new Date(z + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5));
  // days spent in the freezer don't count: sealed and frozen, beans barely stale
  const frozenFor = (b) => (b.frozenDays || 0) + (b.frozen ? daysBetween(b.frozen, todayIso()) : 0);
  // filter coffee: rest a week or two after roasting, best within about six weeks. Once the bag is opened the air gets in and
  // it stales faster (Smrke et al., 2022): about three weeks from opening, if that comes sooner. The freezer pauses both clocks.
  const OPEN_DAYS = 21;
  /* (02/12/2026) no rest advice from the roaster: by roast, [days to rest, days it stays at its best]. A bag whose roast is known goes by it: the
     word "light" anywhere in its text ("store away from sunlight") used to give a medium or dark roast 14 days.
     (02/12/2026, later) medium and dark no longer share 7 days and every roast 42: a darker roast is ready sooner and fades sooner (Clive Coffee:
     dark 3–7 days, and it stales faster; Simon & Bearns: dark 1–5, medium 3–10), a very light one keeps for two months (La Cabra: best after a
     month). Espresso wants longer, as the gas disturbs a shot (Simon & Bearns: light 10–21, medium 7–14, dark 3–10; Coffee Collective: from day 10).
     Not by process: no roaster or study gives numbers for it */
  const REST_RULE = { vlight: [21, 56], light: [14, 42], medium: [7, 42], mdark: [5, 35], dark: [4, 28] }, REST_ESPRESSO = { vlight: 28, light: 21, medium: 10, mdark: 8, dark: 7 };
  const restKey = (b) => { const t = (b.text || "") + " " + (b.roast_level || "");
    if (/very light/i.test(b.text || "")) return "vlight"; if (b.roast && REST_RULE[b.roast]) return b.roast;
    return /light/i.test(t) ? "light" : b.roast_level === "dark" ? "dark" : b.roast_level === "medium-dark" ? "mdark" : "medium"; };
  const restDays = (b, brewer) => brewer === "espresso" ? REST_ESPRESSO[restKey(b)] : REST_RULE[restKey(b)][0];
  const fadeDays = (b, from) => { const rs = bagRest(b); return Math.max(rs && rs[1] && rs[1] >= 28 ? rs[1] : REST_RULE[restKey(b)][1], (from || 0) + 14); };   // never over before two weeks after it is ready
  // (30/11/2026) the roaster's own rest advice, when its shop page gives it (about 630 coffees from 150 roasters): [days from, days to]
  // after roasting. A short span ("rest 7–10 days") is how long to wait; a long one ("best 14–42 days") also says when it fades
  const bagRest = (b) => { const L = b.url ? (shelf || []).find((r) => r.url === b.url) : null, rs = Array.isArray(b.rest) ? b.rest : L && Array.isArray(L.rest) ? L.rest : null;
    return rs && rs[0] > 0 ? rs : null; };
  // (30/11/2026) the band at the top of a bag: what still needs saying, as the recipe's warnings (a red △ and a way to fix it), then how fresh it is
  function bagBand(b) { const it = LANG === "it", L = [], rs = bagRest(b), who = String(b.roaster || "").replace(/[\s.!:]+$/, "");
    const w = (t, k) => `<p class="bag-w">${esc(t)} <a href="#" class="bag-fix" data-fix="${k}">${it ? "Aggiungila." : "Add it."}</a></p>`;
    if (bagNeedsRoast(b)) L.push(`<p class="bag-w">${it ? "Tostatura non indicata." : "Roast not stated."} <a href="#" class="bag-fix" data-fix="ro">${it ? "Scansiona i chicchi." : "Scan the beans."}</a></p>`);
    if (!b.roasted) { L.push(w(it ? "Manca la data di tostatura." : "Roast date missing.", "date"));
      if (rs) L.push(`<p class="bag-i">${esc(it ? `${who} consiglia ${rs[0]}${rs[1] && rs[1] !== rs[0] && rs[1] < 28 ? "–" + rs[1] : ""} giorni di riposo dopo la tostatura.` : `${who} says rest it ${rs[0]}${rs[1] && rs[1] !== rs[0] && rs[1] < 28 ? "–" + rs[1] : ""} days${rs[1] == null ? " or more" : ""} after roasting.`)}</p>`); }
    else L.push(`<p class="bag-i">${esc(restLine(b))}</p>`);
    return L.join(""); }
  function restLine(b) {
    const op = "", rs = bagRest(b), who = String(b.roaster || "").replace(/[\s.!:]+$/, "");   // the Opened date was dropped: the roast date carries it
    const span = rs ? (rs[1] == null || rs[1] === rs[0] ? `${rs[0]} days` : `${rs[0]}–${rs[1]} days`) : "";
    if (!b.roasted && !op) return rs ? `${who} says rest it ${span}${rs[1] == null ? " or more" : ""} after roasting. Add the roast date to see when it’s at its best.` : "Add the roast date to see when it’s at its best.";
    if (b.frozen) { const fd = b.frozenDays || 0, a = b.roasted ? fadeDays(b, rs ? rs[0] : restDays(b)) - daysBetween(b.roasted, b.frozen) + fd : Infinity, o = op && op <= b.frozen ? OPEN_DAYS - daysBetween(op, b.frozen) + fd : Infinity, left = Math.min(a, o);
      return left > 0 && isFinite(left) ? `Frozen, clock paused. ${left} days of its best left.` : "Frozen, clock paused."; }
    const light = rs ? rs[0] : restDays(b);
    const fade = fadeDays(b, light), says = rs ? `, as ${who} advises` : "";
    const today = todayIso(), fz = frozenFor(b), from = b.roasted ? addDays(b.roasted, light + fz) : "", byRoast = b.roasted ? addDays(b.roasted, fade + fz) : "9999", byOpen = op ? addDays(op, OPEN_DAYS + fz) : "9999";
    const until = byOpen < byRoast ? byOpen : byRoast, opened = byOpen < byRoast ? `Opened ${isoDm(op)}. ` : "";
    if (from && today < from) return `Resting. At its best from ${isoDmy(from)}${opened && until > from ? ` until ${isoDmy(until)}` : ""}${says}.`;
    if (today <= until) return `${opened || "Ready. "}At its best until ${isoDmy(until)}${LANG === "it" ? ", se non lo congeli" : " unless frozen"}${rs && rs[1] >= 28 ? says : ""}.`;   /* (30/11/2026) the freezer stops the clock */
    return `${opened}Past its best since ${isoDmy(until)}. Still fine to brew, a little flatter.`;
  }
  /* (02/12/2026) a bag's state in one word, for the tiles and the chat: resting, ready, past its best, or no roast date yet */
  function bagState(b, brewer) { if (!b.roasted) return { k: "none" };   /* the brewer, when it is known (brewing in the chat): espresso rests longer */
    const rs = bagRest(b), light = rs ? rs[0] : restDays(b, brewer);
    const fade = fadeDays(b, light), fz = frozenFor(b), day = Math.max(0, daysBetween(b.roasted, todayIso()) - fz), from = light, until = fade;
    return { k: b.frozen ? "frozen" : day < from ? "rest" : day <= until ? "ready" : "past", day, from, until }; }
  window.__bagState = bagState;
  /* (02/12/2026) "give me the chance to write the date in any format and you'd read it": today, yesterday, 3 days ago, a week ago, last Friday,
     28/11, 28.11.26, 2026-11-28, 28 Nov, November 28th, 28 novembre. Day first unless that can't be; no year means the last time that date came */
  window.__parseDay = (q0) => { const q = String(q0 || "").toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, "$1").replace(/[,]/g, " ").replace(/\s+/g, " ").trim(), t = todayIso(), back = (n) => addDays(t, -n);
    const NUM = { a: 1, an: 1, one: 1, un: 1, una: 1, uno: 1, two: 2, due: 2, three: 3, tre: 3, four: 4, quattro: 4, five: 5, cinque: 5, six: 6, sei: 6, seven: 7, sette: 7, ten: 10, dieci: 10, couple: 2 };
    if (/\b(today|this morning|oggi|stamattina)\b/.test(q)) return t; if (/\b(the day before yesterday|l'?altro ieri)\b/.test(q)) return back(2); if (/\b(yesterday|ieri)\b/.test(q)) return back(1);
    let m = /\b(\d+|a|an|one|two|three|four|five|six|seven|ten|couple|un|una|uno|due|tre|quattro|cinque|sei|sette|dieci)(?: of)? (day|days|week|weeks|month|months|giorn[oi]|settiman[ae]|mes[ei])(?: ago| fa)?\b/.exec(q);
    if (m && /ago|fa\b/.test(q)) { const n = /^\d+$/.test(m[1]) ? +m[1] : NUM[m[1]] || 1, u = m[2]; return back(n * (/^(week|settiman)/.test(u) ? 7 : /^(month|mes)/.test(u) ? 30 : 1)); }
    const WD = [["sunday", "domenica"], ["monday", "luned"], ["tuesday", "marted"], ["wednesday", "mercoled"], ["thursday", "gioved"], ["friday", "venerd"], ["saturday", "sabato"]];
    { const k = WD.findIndex(([e, i]) => q.includes(e) || q.includes(i)); if (k >= 0) { const now = new Date(t + "T12:00:00").getDay(); let d = (now - k + 7) % 7; if (d === 0) d = 7; return back(d); } }
    const ok = (y, mo, d) => { if (mo < 1 || mo > 12 || d < 1 || d > 31) return null; const iso = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`, dt = new Date(iso + "T12:00:00"); return dt.getDate() === d ? iso : null; };
    const fix = (y, mo, d, hasY) => { let yy = y == null ? +t.slice(0, 4) : y < 100 ? 2000 + y : y; let iso = ok(yy, mo, d); if (!iso) return null; if (iso > t) { if (hasY) return "future"; iso = ok(yy - 1, mo, d); } return iso; };
    if ((m = /\b(20\d\d)[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(q))) return fix(+m[1], +m[2], +m[3], true);
    if ((m = /\b(\d{1,2})[/.\-](\d{1,2})(?:[/.\-](\d{2,4}))?\b/.exec(q))) { let a = +m[1], b = +m[2]; if (b > 12 && a <= 12) [a, b] = [b, a]; return fix(m[3] ? +m[3] : null, b, a, !!m[3]); }
    /* (02/12/2026) "30 11 26" was not read: day, month and year with spaces between (or none, "301126"), as a bag is often stamped */
    if ((m = /^(\d{1,2}) (\d{1,2})(?: (\d{2}|\d{4}))?$/.exec(q))) { let a = +m[1], b = +m[2]; if (b > 12 && a <= 12) [a, b] = [b, a]; return fix(m[3] ? +m[3] : null, b, a, !!m[3]); }
    if ((m = /^(\d{2})(\d{2})(\d{2}|20\d{2})$/.exec(q))) return fix(+m[3], +m[2], +m[1], true);
    const MO = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], MI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
    const mon = (w) => { const k = w.slice(0, 3); const a = MO.indexOf(k); return a >= 0 ? a + 1 : MI.indexOf(k) + 1; };
    if ((m = /\b(\d{1,2}) ([a-zà-ù]{3,})\.?(?: (\d{2,4}))?\b/.exec(q)) && mon(m[2])) return fix(m[3] ? +m[3] : null, mon(m[2]), +m[1], !!m[3]);
    if ((m = /\b([a-zà-ù]{3,})\.? (\d{1,2})(?: (\d{4}))?\b/.exec(q)) && mon(m[1])) return fix(m[3] ? +m[3] : null, mon(m[1]), +m[2], !!m[3]);
    return null; };
  // a couple of brews or less left: say so, with the shop link when there is one
  // running low (30 g or less): the grams go red and a Buy again pill appears beside them; no line of text
  const isLow = (b) => b.left != null && b.left > 0 && b.left <= 30;
  const buyAgain = (b) => isLow(b) && b.url ? `<a class="pill bag-buy" href="${esc(b.url)}" target="_blank" rel="noopener">Buy again</a>` : "";
  const lowLine = () => "";
  // the roaster didn't say how dark it is (and it isn't a typed coffee): the bag has a Roast dropdown, and your answer stays with it
  
  const bagNeedsRoast = (b) => !!(b.roaster || b.name) && !bagRoastKey(b);   // once picked (or stated), the dropdown goes: the roast shows under the coffee
  const bagRoastKey = (b) => b.roast && ROAST[b.roast] ? b.roast : b.roast_level === "dark" ? "dark" : b.roast_level === "medium-dark" ? "mdark" : "";
  // (30/11/2026) the roast date set as the grams are: "30 Nov" big, the year small beside it, as "g" is beside 250; the date picker is under it
  const bagDv = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); if (!m) return LANG === "it" ? "Aggiungi" : "Add date";
    return `${m[3]}/${m[2]}/${m[1].slice(2)}`; };
  // (30/11/2026) a bag's own rows (roast level, roast date, coffee left), on My bags and under a bookmarked coffee in the list
  const bagF = (b, i, pfx = "") => `<div class="bag-f">${bagNeedsRoast(b) || roEdit.has(b.id) ? `<div class="bag-rorow rl"><span class="bag-rol">${LANG === "it" ? "Livello di tostatura" : "Roast level"}${roPick.has(b.id) ? `<span class="sx-nav"><span role="button" class="sx-more sx-less sx-in" data-ronav="-1" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg></span><span role="button" class="sx-more sx-in on" data-ronav="1" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg></span></span>` : `<span class="sx-nav"><span class="sx-more sx-less sx-in" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg></span><span class="sx-more sx-in on" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg></span></span><a href="#" class="rl-pick" data-rop="${i}">${LANG === "it" ? "Sceglilo tu" : "Pick it yourself"}</a>`}</span><span class="rl-scan">${PHOTO_CHIP.replace('class="chip rp-go"', `class="chip rp-go" data-scan="${i}" data-pfx="${pfx}"`)}</span>${roPick.has(b.id) ? `<span class="rl-row" role="listbox">${[["vlight", "Very light"], ["light", "Light"], ["medium", "Medium"], ["mdark", "Medium-dark"], ["dark", "Dark"]].map(([k, t]) => `<button type="button" data-ro="${i}" data-k="${k}">${t}</button>`).join("")}</span>` : ""}</div>` : ""}<label>Roasted<span class="bag-d${b.roasted ? "" : " empty"}"><span class="bag-dv">${bagDv(b.roasted)}</span><input type="date" data-k="roasted" data-i="${i}" value="${esc(b.roasted || "")}"></span></label>
            <label>Coffee left<span class="bag-gw"><span class="bag-g${isLow(b) ? " low" : ""}"><input type="number" inputmode="numeric" min="0" max="5000" step="1" data-k="left" data-i="${i}" value="${b.left ?? ""}" style="--w:${String(b.left ?? "").length || 1}ch"><span>g</span></span></span></label><div class="bag-rest bag-top bag-under">${bagBand(b)}</div></div>`;   /* (30/11/2026) the alerts under Roasted and Coffee left; the roast level only by Scan the beans */
  // and the rest of it under a coffee in the list: Freeze, Buy again when it's low, and how fresh it is
  const bagX = (b, i) => `<div class="bag-x">${bagF(b, i, "S")}<div class="r bag-xr">${buyAgain(b)}</div><p class="rp-msg bag-rp" id="bagRpS-${i}" hidden></p></div>`;
  /* (30/11/2026) Goccio's own date picker in place of the browser's: Monday first, months by the footer's chevrons, no day after today */
  (function () {
    let box = null, inp = null, ym = null;
    const pad = (n) => String(n).padStart(2, "0"), iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const it = () => typeof LANG !== "undefined" && LANG === "it";
    const close = () => { if (box) box.remove(); box = null; inp = null; };
    const set = (v) => { if (!inp) return; const x = inp; x.value = v; x.dispatchEvent(new Event("input", { bubbles: true })); x.dispatchEvent(new Event("change", { bubbles: true })); close(); };
    const draw = () => { const today = new Date(); today.setHours(0, 0, 0, 0); const [y, m] = ym, first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, start = new Date(y, m, 1 - lead);
      const M = it() ? ["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"] : ["January","February","March","April","May","June","July","August","September","October","November","December"];
      const W = it() ? ["L","M","M","G","V","S","D"] : ["M","T","W","T","F","S","S"], cur = inp.value, nextOff = new Date(y, m + 1, 1) > today;
      let h = `<div class="gcal-h"><span class="gcal-m">${M[m]} ${y}</span><span class="gcal-nav"><button type="button" class="up" data-mv="-1" aria-label="${it() ? "Mese prima" : "Previous month"}"><span></span></button><button type="button" class="dn" data-mv="1" aria-label="${it() ? "Mese dopo" : "Next month"}"${nextOff ? " disabled" : ""}><span></span></button></span></div><div class="gcal-g">`;
      h += W.map((w) => `<span class="wd">${w}</span>`).join("");
      for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); const v = iso(d);
        h += `<button type="button" data-d="${v}" class="${d.getMonth() !== m ? "out" : ""}${v === iso(today) ? " today" : ""}${v === cur ? " on" : ""}"${d > today ? " disabled" : ""}>${d.getDate()}</button>`; }
      h += `</div><div class="gcal-f"><button type="button" data-clear>${it() ? "Cancella" : "Clear"}</button><button type="button" data-today>${it() ? "Oggi" : "Today"}</button></div>`;
      box.innerHTML = h; };
    const place = () => { if (!box || !inp) return; const r = inp.getBoundingClientRect(), w = box.offsetWidth, hgt = box.offsetHeight;
      let x = Math.min(Math.max(8, r.left), innerWidth - w - 8), y = r.bottom + 8; if (y + hgt > innerHeight - 8) y = Math.max(8, r.top - hgt - 8);
      box.style.left = x + "px"; box.style.top = y + "px"; };
    window.gcalOpen = (el) => { close(); inp = el; const v = el.value && /^\d{4}-\d{2}-\d{2}$/.test(el.value) ? new Date(el.value + "T00:00") : new Date(); ym = [v.getFullYear(), v.getMonth()];
      box = document.createElement("div"); box.className = "gcal"; box.setAttribute("role", "dialog"); document.body.appendChild(box); draw(); place();
      box.addEventListener("click", (e) => { e.stopPropagation(); const b = e.target.closest("button"); if (!b || b.disabled) return;
        if (b.dataset.mv) { const d = new Date(ym[0], ym[1] + +b.dataset.mv, 1); ym = [d.getFullYear(), d.getMonth()]; draw(); place(); return; }
        if (b.dataset.d) return set(b.dataset.d);
        if (b.hasAttribute("data-clear")) return set("");
        if (b.hasAttribute("data-today")) return set(iso(new Date())); }); };
    const isOurs = (t) => { const w = t && t.closest && t.closest(".bag-d"); return w ? w.querySelector('input[type="date"]') : null; };
    document.addEventListener("click", (e) => { const t = isOurs(e.target); if (t) { e.preventDefault(); e.stopPropagation(); if (inp === t) close(); else window.gcalOpen(t); return; }
      if (box && !box.contains(e.target)) close(); }, true);
    document.addEventListener("keydown", (e) => { if (e.target.matches && e.target.matches('.bag-d input[type="date"]') && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); window.gcalOpen(e.target); } if (e.key === "Escape") close(); }, true);
    addEventListener("scroll", () => { if (box) place(); }, { passive: true }); addEventListener("resize", () => { if (box) place(); });
  })();
  const bagRe = () => { renderBags(); try { renderShelf(); } catch (e) {} };
  const roPick = new Set();   /* (30/11/2026) bags whose roast levels are open to pick by hand: "or pick it yourself", or a scan that couldn't read it */
  const roEdit = new Set();   // (30/11/2026) bags whose Roast level row is open again, from a tap on their roast tag
  function renderBags() {
    try { window.__ghBags && window.__ghBags(); } catch (e) {}
    { const em = $("bagEmpty"); if (em) em.hidden = !!bags.length; }
    try { renderShelfO(); } catch (e) {}   // For you appears once it knows three of your coffees
    /* (03/12/2026) the card showed the recipe's own short word for the newer processes ("Honeyd", "Annatural", "Cofer") */
    const BAG_PROC = { honeyd: "red or black honey", anwashed: "anaerobic washed", annatural: "anaerobic natural", cofer: "co-ferment", hulled: "wet-hulled", yeast: "yeast fermented", aerobic: "aerobic fermentation" };
    $("bagList").innerHTML = bags.map((b, i) => {
      const rk = bagRoastKey(b);
      const tags = [originTag(b.origin), b.process ? procTag(esc(titleCase(BAG_PROC[b.process] || b.process)), procTone(b.process)) : "", b.variety ? varietyTag(b.variety) : "",
        rk && !roEdit.has(b.id) ? `<button type="button" class="tg tg-ro" data-roedit="${i}" aria-label="${LANG === "it" ? "Cambia la tostatura" : "Change the roast level"}">${esc(cap1(ROAST[rk].label))} roast</button>` : ""].join("");   /* (30/11/2026) just the level ("Light"); while you pick again it leaves the tags */
      // (30/11/2026) the same card as the coffee list: the tags first, then "Roaster: Name." in big type with the roaster in the accent and the
      // tasting notes under it in grey (from today's listing, when the bag is on it); the bag's own rows under that
      const lst = (shelf || []).find((r) => r.url && r.url === b.url) || (shelf || []).find((r) => b.roaster && r.roaster === b.roaster && norm(listName(r)) === norm(listName(b)));
      const ns = lst ? noteList(lst).slice(0, 3) : [], nl = ns.length ? ns.map((n, k) => esc(itNote(k ? n.toLowerCase() : n))).reduce((a, x, k, A) => a + (k ? (k === A.length - 1 ? (LANG === "it" ? " e " : " and ") : ", ") : "") + x, "") + "." : "";
      const ttl = esc(capName(calm(b.roaster ? listName(b) : (b.name || b.text || "Coffee")))).replace(/[.!?]+$/, "");
      return `<article class="item bag">
        <div class="l">
          ${tags ? `<p class="tags">${tags}</p>` : ""}
          <p class="name sent bag-t ss">${sentenceHTML(Object.assign({}, lst || {}, { roaster: b.roaster || "" }), { name: ttl, tastes: lst ? sentenceNotes(noteList(lst), 4) : [] })}</p>
          ${bagF(b, i)}
        </div>
        <div class="r">
          <button class="btn" type="button" data-brew="${i}">Brew</button><button class="btn bag-rmt" type="button" data-rm="${i}">${LANG === "it" ? "Togli" : "Remove"}</button>${buyAgain(b)}
        </div>
        <p class="rp-msg bag-rp" id="bagRp-${i}" hidden></p>
        </article>`; }).join("");
    bindBag($("bagList"));
  }
  const bindFix = (root) => root.querySelectorAll("a.bag-fix").forEach((a) => a.onclick = (e) => { e.preventDefault(); const itm = a.closest(".item"); if (!itm) return;
      if (a.dataset.fix === "date") { const d = itm.querySelector('input[data-k="roasted"]'); if (d) { if (window.gcalOpen) window.gcalOpen(d); else try { d.showPicker(); } catch (err) { d.focus(); d.click(); } } }
      else { const g = itm.querySelector(".bag-rorow .rp-go"); if (g) g.click(); else { const r = itm.querySelector(".bag-rorow"); if (r) r.scrollIntoView({ block: "center", behavior: "smooth" }); } } });   /* (30/11/2026) the alert's link starts the scan */
  function bindBag(root) { if (!root) return; bindFix(root);
    // (30/11/2026) Roast level's ‹ › beside its title, as on the recipe's lines: a stretch of the line each tap, dim when there's no more that way
    root.querySelectorAll(".bag-rorow").forEach((rw) => { const ln = rw.querySelector(".rl-row") || rw.querySelector(".bag-ro"), nv = rw.querySelectorAll("[data-ronav]"); if (!ln || !nv.length) return;
      const upd = () => { const max = ln.scrollWidth - ln.clientWidth - 2; nv.forEach((x) => x.classList.toggle("on", +x.dataset.ronav < 0 ? ln.scrollLeft > 2 : ln.scrollLeft < max)); };
      nv.forEach((x) => x.onclick = (e) => { e.preventDefault(); e.stopPropagation(); ln.scrollBy({ left: +x.dataset.ronav * Math.max(80, ln.clientWidth * 0.6), behavior: "smooth" }); });
      ln.addEventListener("scroll", upd, { passive: true }); requestAnimationFrame(upd); });
    root.querySelectorAll("a[data-rop]").forEach((x) => x.onclick = (e) => { e.preventDefault(); const b = bags[+x.dataset.rop]; if (!b) return; roPick.add(b.id); bagRe(); });
    root.querySelectorAll("button[data-roedit]").forEach((x) => x.onclick = () => { const b = bags[+x.dataset.roedit]; if (!b) return; if (roEdit.has(b.id)) roEdit.delete(b.id); else roEdit.add(b.id); bagRe(); });
    // Roast: a dropdown pill that opens into all the roast pills in place (like the grinder); a pick saves it and the row goes
    root.querySelectorAll("button[data-rodd]").forEach((x) => x.onclick = () => { const ch = x.closest(".bag-ro").querySelector(".ro-chips"), open = ch.hidden; ch.hidden = !open; x.setAttribute("aria-expanded", String(open));   // the same + as the roast question under the coffee
      x.innerHTML = open ? PN_MINUS : plusN(5); });
    root.querySelectorAll("a[data-bro]").forEach((x) => x.onclick = (e) => { e.preventDefault(); openRoaster(x.dataset.bro); });   // the roaster's name is the same link it is in the list
    root.querySelectorAll("button[data-ro]").forEach((x) => x.onclick = () => { const b = bags[+x.dataset.ro]; if (!b) return; b.roast = x.dataset.k; b.roastNear = null; b.roastYou = true; roEdit.delete(b.id); saveBags(); bagRe();
      // the bag being brewed: its roast is the recipe's too, so What's brewing stops asking for it
      // (picked from the list, from your bags or typed: whichever it is, the recipe's coffee is this bag), and its request goes
      if ((state.bag && bagId(state.bag) === b.id) || bagId(currentBag()) === b.id) {
        state.roast = b.roast; state.roastNear = b.roastNear || null; state.roastPhoto = null; saveState(); workOut(); } });
    root.querySelectorAll("button[data-scan]").forEach((x) => x.onclick = () => { const b = bags[+x.dataset.scan]; if (!b) return; bagScanId = b.id; beanScan("bagRp" + (x.dataset.pfx || "") + "-" + x.dataset.scan); });
    // two taps, no pop-up: Remove, then Sure? in red
    root.querySelectorAll("[data-rm]").forEach((x) => x.onclick = () => {
      bags.splice(+x.dataset.rm, 1); saveBags(); bagRe(); renderShelf(); });   // at once, no "Sure?": the bookmark in the list puts a coffee back in one tap
    root.querySelectorAll("[data-brew]").forEach((x) => x.onclick = () => { const b = bags[+x.dataset.brew];
      // (30/11/2026) from the My bags page: the page shuts at once, then the coffee opens in its row with the recipe, as from the list
      const fromPage = document.documentElement.classList.contains("lv-page"); if (fromPage && window.__lvClose) window.__lvClose(true);
      /* (01/12/2026) every Brew goes to the chat, from My bags too: Goccio sets it up and counts you through it */
      const L = shelf.find((r) => b.url && r.url === b.url) || shelf.find((r) => r.roaster === b.roaster && r.name === b.name);
      if (b.text && !b.roaster) window.__brewChat(null, b.text); else window.__brewChat(L ? { ...L, roast: b.roast || L.roast, process: L.process || b.process } : { ...b, past: true, notes: b.notes || [] }); });
    // iPhone's date wheel fires "change" while it spins: save quietly and only refresh the line under it, never rebuild the picker you're using
    // the Freezer square ticks only when you tap the square itself, not anywhere along its line
    root.querySelectorAll("[data-fz]").forEach((x) => { const l = x.closest("label"); if (l) l.addEventListener("click", (e) => { if (!e.target.closest("[data-fz]")) e.preventDefault(); }); });
    root.querySelectorAll("[data-fz]").forEach((x) => x.onclick = (e) => { e.preventDefault(); const b = bags[+x.dataset.fz]; if (!b) return;
      if (b.frozen) { b.frozenDays = (b.frozenDays || 0) + daysBetween(b.frozen, todayIso()); b.frozen = ""; } else b.frozen = todayIso();
      saveBags(); bagRe(); });
    root.querySelectorAll('input[data-k="left"]').forEach((x) => x.addEventListener("input", () => x.style.setProperty("--w", (x.value.length || 1) + "ch")));   // the pill grows with the number, g stays beside it
    root.querySelectorAll("input[data-k]").forEach((x) => { const id = (bags[+x.dataset.i] || {}).id, save = () => { const b = bags.find((y) => y.id === id); if (!b) return;
        b[x.dataset.k] = x.dataset.k === "left" ? Math.max(0, Math.round(Number(x.value) || 0)) : x.value; saveBags();
        if (x.dataset.k === "left" && x.value !== "" && b.left === 0) { bags.splice(bags.indexOf(b), 1); saveBags(); bagRe(); renderShelf(); return; }   // 0 g left: the bag is finished, it goes
        if (x.dataset.k === "roasted" || x.dataset.k === "opened") { x.parentNode.classList.toggle("empty", !x.value); const dv = x.parentNode.querySelector(".bag-dv"); if (dv) dv.innerHTML = bagDv(x.value); }
        const it = x.closest(".item"), rest = it.querySelector(".bag-rest"); if (rest) { rest.innerHTML = bagBand(b); bindFix(it); }
        if (x.dataset.k === "left") { const g = x.closest(".bag-g"), old = x.closest(".item").querySelector(".bag-buy"); g.classList.toggle("low", isLow(b));
          if (old) old.remove(); const fz = x.closest(".item").querySelector(".bag-fzp"); if (fz) fz.insertAdjacentHTML("afterend", buyAgain(b)); } };   /* Buy again sits in the button row, after Freeze (30/11/2026) */
      x.addEventListener("change", save); x.addEventListener("blur", save); });
  }
