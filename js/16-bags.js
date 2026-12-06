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
    const id = bagId(r), i = bags.findIndex((b) => b.id === id); if (i < 0) setTimeout(() => { try { HS.saved(); } catch (e) {} }, 0);
    if (i >= 0) bags.splice(i, 1);
    else bags.unshift({ id, roaster: r.roaster || "", city: r.roaster_city || "", name: r.name || "", origin: r.origin || "", region: r.region || "", variety: r.variety || "", process: r.process || "",
      roast: r.roast || null, roast_level: r.roast_level || null, url: r.url || null, price: r.price || null, text: r.text || null, added: new Date().toISOString().slice(0, 10), roasted: "", left: r.bag_g || 250, size: r.bag_g || null });   // the shop listing's bag size when the scan found one
    saveBags(); renderBags(); try { syncBagBtn(); } catch (e) {}   // the recipe's Save follows the card's bookmark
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
  /* (02/12/2026) "Adding widgets with someone's saved bags… a square as wide and tall as pills in hero. They can change colour and say when resting and / or
     are ready to brew": one square per open bag under the hero's buttons, its day since roasting in it. Grey resting, orange ready, an outline past its
     best, a ? with no roast date. A tap takes it to the chat */
  function renderTiles() { const box = $("bagTiles"); if (!box) return; const it = LANG === "it";
    const open = bags.filter((b) => b.left == null || b.left > 0), ORD = { ready: 0, rest: 1, none: 2, frozen: 3, past: 4 };
    /* (02/12/2026) "TF is this question mark": a bag with no roast date says nothing as a square, so it stays off the hero; the chat asks its date */
    const L = open.map((b) => [bagState(b), b]).filter(([st]) => st.k !== "none").sort((a, z) => ORD[a[0].k] - ORD[z[0].k] || (a[0].k === "rest" ? (a[0].from - a[0].day) - (z[0].from - z[0].day) : 0)).slice(0, 8);
    /* (02/12/2026) "I don't like that, it's taking so much space and it's graphically not nice": no row of tiles in the hero. The bags pill at the top
       carries it instead: orange when a bag is ready, a ring filling round while the nearest one rests */
    box.hidden = true; box.textContent = "";
    { const bt = $("bagsTop"), rd = L.find(([st]) => st.k === "ready"), rs = L.find(([st]) => st.k === "rest"); if (bt) { bt.classList.toggle("bags-ready", !!rd); bt.classList.toggle("bags-rest", !rd && !!rs);
        if (rs) bt.style.setProperty("--f", Math.min(1, rs[0].day / Math.max(1, rs[0].from)).toFixed(3)); else bt.style.removeProperty("--f");
        const lab = rd ? (it ? `${shownName(rd[1])} è pronto` : `${shownName(rd[1])} is ready to brew`) : rs ? (it ? `${shownName(rs[1])} riposa, giorno ${rs[0].day} di ${rs[0].from}` : `${shownName(rs[1])} is resting, day ${rs[0].day} of ${rs[0].from}`) : "";
        if (lab) bt.title = lab; else bt.removeAttribute("title"); } }
    if (true) return;
    L.forEach(([st, b]) => { const t = document.createElement("button"); t.type = "button"; t.className = "bag-tile bt-" + st.k; t.dataset.id = b.id;
      const nm = [b.name, b.roaster].filter(Boolean).join(it ? " di " : " from ");
      const say = st.k === "none" ? (it ? "data di tostatura mancante" : "no roast date yet") : st.k === "frozen" ? (it ? "in freezer" : "frozen")
        : st.k === "rest" ? (it ? `giorno ${st.day}, a riposo fino al giorno ${st.from}` : `day ${st.day}, resting until day ${st.from}`)
        : st.k === "ready" ? (it ? `giorno ${st.day}, pronto` : `day ${st.day}, ready to brew`) : (it ? `giorno ${st.day}, oltre il meglio` : `day ${st.day}, past its best`);
      t.innerHTML = st.k === "none" ? "<b>?</b>" : st.k === "frozen" ? "<b>❄</b>" : `<b>${st.day}</b><i>${it ? "g" : "d"}</i>`;
      t.setAttribute("aria-label", `${nm}: ${say}`); t.title = `${nm}: ${say}`;
      if (st.k === "rest") t.style.setProperty("--f", Math.min(1, st.day / Math.max(1, st.from)).toFixed(3));
      t.onclick = () => { try { window.__bagChat && window.__bagChat(b.id); } catch (e) {} }; box.appendChild(t); }); try { window.__pull && requestAnimationFrame(window.__pull); } catch (e) {} }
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
  const bagF = (b, i, pfx = "") => `<div class="bag-f">${bagNeedsRoast(b) || roEdit.has(b.id) ? `<div class="bag-rorow rl"><span class="bag-rol">${LANG === "it" ? "Livello di tostatura" : "Roast level"}${roPick.has(b.id) ? `<span class="sx-nav"><span role="button" class="sx-more sx-less sx-in" data-ronav="-1" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg></span><span role="button" class="sx-more sx-in on" data-ronav="1" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg></span></span>` : `<span class="sx-nav"><span class="sx-more sx-less sx-in" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg></span><span class="sx-more sx-in on" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg></span></span><a href="#" class="rl-pick" data-rop="${i}">${LANG === "it" ? "Sceglilo tu" : "Pick it yourself"}</a>`}</span><span class="rl-scan">${PHOTO_CHIP.replace('class="chip rp-go"', `class="chip rp-go" data-scan="${i}" data-pfx="${pfx}"`)}</span>${roPick.has(b.id) ? `<span class="rl-row" role="listbox">${OPTS_MORE[1].items.filter(([k]) => k !== "unsure").map(([k, t]) => `<button type="button" data-ro="${i}" data-k="${k}">${t}</button>`).join("")}</span>` : ""}</div>` : ""}<label>Roasted<span class="bag-d${b.roasted ? "" : " empty"}"><span class="bag-dv">${bagDv(b.roasted)}</span><input type="date" data-k="roasted" data-i="${i}" value="${esc(b.roasted || "")}"></span></label>
            <label>Coffee left<span class="bag-gw"><span class="bag-g${isLow(b) ? " low" : ""}"><input type="number" inputmode="numeric" min="0" max="5000" step="1" data-k="left" data-i="${i}" value="${b.left ?? ""}" style="--w:${String(b.left ?? "").length || 1}ch"><span>g</span></span></span></label><div class="bag-rest bag-top bag-under">${bagBand(b)}</div></div>`;   /* (30/11/2026) the alerts under Roasted and Coffee left; the roast level only by Scan the beans */
  // and the rest of it under a coffee in the list: Freeze, Buy again when it's low, and how fresh it is
  const bagX = (b, i) => `<div class="bag-x">${bagF(b, i, "S")}<div class="r bag-xr">${buyAgain(b)}</div><p class="rp-msg bag-rp" id="bagRpS-${i}" hidden></p></div>`;
  // (30/11/2026) a saved coffee's bookmark flies up to the bookmark in the top bar
  function flyToBags(from) { try { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // (30/11/2026) it lands on the pill itself: its place is read again every frame, so a pill still sliding in, or a bar still settling, is met where it is
      const t = $("bagsTop"); if (!t) return;
      /* (30/11/2026) the number goes up when the bookmark lands on it, not before */
      const nn = $("bagsTopN"), was = Math.max(0, bags.length - 1); window.__bagHold = true; if (nn) nn.textContent = was ? String(was) : "";
      const land = () => { window.__bagHold = false; if (nn) nn.textContent = bags.length > 99 ? "99+" : bags.length ? String(bags.length) : ""; }; setTimeout(land, 1200);
      const f = document.createElement("div"); f.className = "bag-fly"; f.innerHTML = BAG_ICO.replace('fill="none"', 'fill="currentColor"');
      const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2;
      f.style.cssText = `position:fixed;left:0;top:0;width:16px;height:16px;z-index:9999;pointer-events:none;color:var(--ink);will-change:transform`;
      document.body.appendChild(f); const t0 = performance.now(), D = 650, ease = (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const step = (now) => { const k = Math.min(1, (now - t0) / D), e = ease(k), sv = t.querySelector("svg"), to = (sv && sv.offsetWidth ? sv : t).getBoundingClientRect();
        const x1 = to.left + to.width / 2, y1 = to.top + to.height / 2, x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * 40, sc = 1.4 - .4 * e;
        f.style.transform = `translate(${x - 8}px,${y - 8}px) scale(${sc})`;
        if (k < 1) requestAnimationFrame(step); else { f.remove(); land(); t.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 220, easing: "ease-out" }); } };
      requestAnimationFrame(step); } catch (e) {} }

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
    try { renderTiles(); window.__ghBags && window.__ghBags(); } catch (e) {}
    { const bt = $("bagsTop"); if (bt) { const on = !!bags.length; const nn = $("bagsTopN"); if (nn && !window.__bagHold) nn.textContent = bags.length > 99 ? "99+" : bags.length ? String(bags.length) : ""; bt.setAttribute("aria-label", (LANG === "it" ? "I miei sacchetti" : "My bags") + (bags.length ? ` (${bags.length})` : "")); if (!on && bt.classList.contains("on") && window.__bagsShown && !bt.__bye) { bt.__bye = true; if (nn) nn.textContent = "0";   /* (30/11/2026) the last bag taken out: the pill says 0 for a moment, then fades away */   /* (30/11/2026) the last bag taken out: the pill says 0 for a moment, then fades away */
        setTimeout(() => { bt.classList.add("bt-bye"); setTimeout(() => { bt.__bye = false; bt.classList.remove("bt-bye"); if (!bags.length) { if (nn) nn.textContent = ""; const tp = document.querySelector(".top"); if (tp) tp.classList.add("snap"); bt.classList.remove("on"); if (window.__setTop) window.__setTop(); requestAnimationFrame(() => { if (window.__setTop) window.__setTop(); requestAnimationFrame(() => tp && tp.classList.remove("snap")); }); } }, 260); }, 900); }
      else if (bt.__bye) { if (on) { bt.__bye = false; bt.classList.remove("bt-bye"); } }
      if (!bt.__bye && bt.classList.contains("on") !== on) { const tp = document.querySelector(".top"); if (tp) tp.classList.add("snap");   /* the box and the pills step into their new places at once; only the bookmark moves */
        bt.classList.toggle("on", on); if (window.__setTop) window.__setTop(); requestAnimationFrame(() => { if (window.__setTop) window.__setTop(); requestAnimationFrame(() => tp && tp.classList.remove("snap")); });
        /* (30/11/2026) the first bag saved: the bookmark comes out of the + with the same liquid spring as the little Goccio */
        if (on && window.__bagsShown && !matchMedia("(prefers-reduced-motion: reduce)").matches) { bt.classList.remove("bt-out"); void bt.offsetWidth; bt.classList.add("bt-out"); setTimeout(() => bt.classList.remove("bt-out"), 900);
          const pl = $("toolsBtn"); if (pl) { pl.classList.remove("spit", "gulp"); void pl.offsetWidth; pl.classList.add("spit"); } } }
      window.__bagsShown = true; } }   /* (30/11/2026) My bags is its own page, from the bookmark pill at the top */
    setTimeout(() => window.syncSecs && syncSecs(), 0);   // no bags saved: no My bags section, and no Bags pill in the bar
    { const em = $("bagEmpty"); if (em) em.hidden = !!bags.length; }
    try { renderShelfO(); } catch (e) {}   // For you appears once it knows three of your coffees
    if (typeof renderGear === "function" && $("gearNote")) try { renderGear(); } catch (e) {}
    /* (03/12/2026) the card showed the recipe's own short word for the newer processes ("Honeyd", "Annatural", "Cofer") */
    const BAG_PROC = { honeyd: "red or black honey", anwashed: "anaerobic washed", annatural: "anaerobic natural", cofer: "co-ferment", hulled: "wet-hulled", yeast: "yeast fermented", aerobic: "aerobic fermentation" };
    $("bagList").innerHTML = bags.map((b, i) => {
      const rk = bagRoastKey(b);
      const tags = [originTag(b.origin), b.process ? `<span class="tg ${procTone(b.process)}">${esc(titleCase(BAG_PROC[b.process] || b.process))}</span>` : "", b.variety ? varietyTag(b.variety) : "",
        rk && !roEdit.has(b.id) ? `<button type="button" class="tg tg-ro" data-roedit="${i}" aria-label="${LANG === "it" ? "Cambia la tostatura" : "Change the roast level"}">${esc(cap1(ROAST[rk].label))} roast</button>` : ""].join("");   /* (30/11/2026) just the level ("Light"); while you pick again it leaves the tags */
      // (30/11/2026) the same card as the coffee list: the tags first, then "Roaster: Name." in big type with the roaster in the accent and the
      // tasting notes under it in grey (from today's listing, when the bag is on it); the bag's own rows under that
      const lst = (shelf || []).find((r) => r.url && r.url === b.url) || (shelf || []).find((r) => b.roaster && r.roaster === b.roaster && norm(listName(r)) === norm(listName(b)));
      const ns = lst ? noteList(lst).slice(0, 3) : [], nl = ns.length ? ns.map((n, k) => esc(itNote(k ? n.toLowerCase() : n))).reduce((a, x, k, A) => a + (k ? (k === A.length - 1 ? (LANG === "it" ? " e " : " and ") : ", ") : "") + x, "") + "." : "";
      const ttl = esc(capName(calm(b.roaster ? listName(b) : (b.name || b.text || "Coffee")))).replace(/[.!?]+$/, "");
      return `<article class="item bag">
        <div class="l">
          ${tags ? `<p class="tags">${tags}</p>` : ""}
          <p class="name sent bag-t ss">${sentenceHTML(Object.assign({}, lst || {}, { roaster: b.roaster || "" }), { name: ttl, tastes: lst ? sentenceNotes(noteList(lst)) : [] })}</p>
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
      if ((state.bag && bagId(state.bag) === b.id) || bagId(currentBag()) === b.id || (surprisePick && surprisePick.name === (b.name || (b.text || "").split(/[,.]/)[0]) && surprisePick.roaster === (b.roaster || ""))) {
        state.roast = b.roast; state.roastNear = b.roastNear || null; state.roastPhoto = null; saveState(); renderAllOpts(); render();
        const row = ($("lab-roast") || {}).parentNode; if (row && row.classList) row.classList.remove("ask"); } });
    root.querySelectorAll("button[data-scan]").forEach((x) => x.onclick = () => { const b = bags[+x.dataset.scan]; if (!b) return; bagScanId = b.id; beanScan("bagRp" + (x.dataset.pfx || "") + "-" + x.dataset.scan); });
    // two taps, no pop-up: Remove, then Sure? in red
    root.querySelectorAll("[data-rm]").forEach((x) => x.onclick = () => {
      bags.splice(+x.dataset.rm, 1); saveBags(); bagRe(); renderShelf(); });   // at once, no "Sure?": the bookmark in the list puts a coffee back in one tap
    root.querySelectorAll("[data-brew]").forEach((x) => x.onclick = () => { const b = bags[+x.dataset.brew];
      // (30/11/2026) from the My bags page: the page shuts at once, then the coffee opens in its row with the recipe, as from the list
      const fromPage = document.documentElement.classList.contains("lv-page"); if (fromPage && window.__lvClose) window.__lvClose(true);
      window.__fromBags = fromPage; setTimeout(() => { window.__fromBags = fromPage; try { syncBagBtn(); } catch (e) {} }, 0);   /* (30/11/2026) Back from this recipe goes back to My bags; its Buy says Buy again */
      /* (01/12/2026) every Brew goes to the chat, from My bags too: Goccio sets it up and counts you through it */
      if (window.__brewChat) { try { const L0 = shelf.find((r) => b.url && r.url === b.url) || shelf.find((r) => r.roaster === b.roaster && r.name === b.name);
          if (b.text && !b.roaster) window.__brewChat(null, b.text); else window.__brewChat(L0 ? { ...L0, roast: b.roast || L0.roast, process: L0.process || b.process } : { ...b, past: true, notes: b.notes || [] }); return; } catch (e) {} }
      if (b.text && !b.roaster) { state.text = b.text; state.bag = null; state.roastPhoto = null; $("coffeeIn").value = b.text; saveState(); renderAllOpts(); render(); jumpTo($("coffee")); }
      else { const L = shelf.find((r) => b.url && r.url === b.url) || shelf.find((r) => r.roaster === b.roaster && r.name === b.name);   /* (30/11/2026) a bag opens as its coffee does on the list: tags, the big title, the recipe under it */
        try { const r = L ? { ...L, roast: b.roast || L.roast, process: L.process || b.process } : { ...b, past: true, notes: b.notes || [] }; openListed(r); } catch (e) { bagLand = true; brewThis(b); bagLand = false; } } });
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
        if (x.dataset.k === "left") { const g = x.closest(".bag-g"), w = g.parentNode, old = x.closest(".item").querySelector(".bag-buy"); g.classList.toggle("low", isLow(b));
          if (old) old.remove(); const fz = x.closest(".item").querySelector(".bag-fzp"); if (fz) fz.insertAdjacentHTML("afterend", buyAgain(b)); } };   /* Buy again sits in the button row, after Freeze (30/11/2026) */
      x.addEventListener("change", save); x.addEventListener("blur", save); });
  }
