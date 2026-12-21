  // ---------- sponsored coffee ----------
  // ---------- paid promotion: data/promoted.json, written by the "Promote a roaster" workflow ----------
  // A roaster that paid has its newest coffees (1 to 3) pinned at the top of the list from its start date to its end date,
  // under a Paid promotion heading. Only where they'd be listed anyway: no search, no roaster page, no For you, and only
  // coffees that pass the filters in force. Several at once take the top in an order drawn once a visit
  let promos = [];
  const promoKey = new Map(), pk = (n) => { if (!promoKey.has(n)) promoKey.set(n, Math.random()); return promoKey.get(n); };
  const promosNow = () => { const t = todayIso(); return promos.filter((p) => p && p.roaster && (!p.from || p.from <= t) && (!p.until || t <= p.until))
    .sort((a, b) => pk(a.roaster) - pk(b.roaster)); };
  // ---------- shelves ----------
  let knownRoasters = [];   // every roaster we follow, for reading their names off a bag
  let shelfDayN = null, shelfDayRo = null, shelfSibs = [];   // set while only the first part of the list is in
  let shelfPart = 0;   // while only today's coffees are in: how many the full list holds
  /* (17/12/2026) the whole list (37,000 coffees) comes when something needs it, not on every visit: a search, a filter, a page of roasters, a scan,
     For you, a finished bag. Today's coffees, the recipes, the timer and the Journal don't. wantList() asks for it; listIn is done once it is in */
  let wantGo, listGo; const wanted = new Promise((go) => { wantGo = go; }), listIn = new Promise((go) => { listGo = go; });
  function wantList() { const H = document.documentElement, go = () => (H.classList.contains("hello") && H.classList.contains("mini-home") ? setTimeout(go, 100) : wantGo()); go(); return listIn; }   /* (20/12/2026) not while the G folds on the home page: the whole list sorted and drawn mid-fold froze it. A search page needs it at once (t_list_full_rows: a search found 18 Ethiopias) */
  window.__wantList = wantList;
  ["focusin", "pointerdown"].forEach((t) => document.addEventListener(t, (e) => { if (e.target.closest && e.target.closest("#askForm, #shelfMore, #fdMore, .fd-lime, input:not(.j-name, .fd-sw)")) wantList(); }, true));   // asked for as the finger lands, not when the words are in
  addEventListener("hashchange", () => { if (!/^#?(journal|brew=.*)?$/.test(location.hash.replace("#", ""))) wantList(); });
  let shelf = [], shelfF = "all", shelfR = "all", shelfAll = false, shelfV = "all", shelfO = "all", shelfRo = "", shelfN = 10;   // (05/12/2026) ten first again; one list: every coffee
  /* (15/12/2026) "fill gap and load multiples of three in big screen": the list's columns (16-feed.css), so its last row is always full, and how many a tap adds */
  const shelfCols = () => matchMedia("(min-width: 1100px)").matches ? 3 : matchMedia("(min-width: 641px)").matches ? 2 : 1, shelfStep = () => shelfCols() === 3 ? 21 : 20;
  // Made for, picked by you (Everything until you do). Filter: roasted for filter or omni, single origins, and blends
  // only when the roaster says filter. Espresso & moka: espresso roasts, blends, coffees named espresso, medium and darker,
  // or listed for moka or espresso. A medium-roast single origin fits both.
  const forFilter = (r) => (!r.blend || r.roast_for === "filter") && r.roast_for !== "espresso" && !/espresso/i.test(r.name || "") && !r.roast_level;
  const forEspresso = (r) => !!(r.blend || r.roast_for === "espresso" || /espresso/i.test(r.name || "") || r.roast_level
    || ["medium", "mdark", "dark"].includes(r.roast) || (r.methods || []).some((m) => /moka|espresso/.test(m)));
  const SHELF_V = [["all", "Everything"], ["filter", "Filter"], ["espresso", "Espresso & moka"]];
  const shelfFit = () => shelfV === "filter" ? forFilter : shelfV === "espresso" ? forEspresso : () => true;
  function renderShelfV() {
    if (!$("shelfV")) return;   // Made for is gone from the menu: every coffee shows, filter or espresso
    $("shelfV").innerHTML = SHELF_V.map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${shelfV === v}">${t}</button>`).join("");
    $("shelfV").querySelectorAll("button").forEach((b) => b.onclick = () => { shelfV = b.dataset.v; shelfAll = false; renderShelfV(); renderShelf(); });
    fillSel("shelfVSel", SHELF_V, shelfV, (v) => { shelfV = v; shelfAll = false; renderShelfV(); renderShelf(); });
  }
  // roast, as the roaster states it (shop page or listing): light keeps very light and light, nothing guessed
  const isLight = (r) => r.roast === "light" || r.roast === "vlight";
  // ---- decaf after 2 pm ----
  // Gardiner et al. (2023, Sleep Medicine Reviews), a meta-analysis: a coffee (about 107 mg) is best finished about 8.8 hours before bed to avoid losing sleep
  // to keep its full night's sleep. Bed at about 11 pm puts the last cup near 2 pm. The clock is this device's own, so it is
  // the visitor's local time wherever they are, with no location asked or sent. Late means 2 pm until 5 am; "Show all
  // coffees" lasts until the next morning, "Never do this" for good
  const DECAF_RX = /decaf|descafeinado|entkoffeiniert|d[ée]ca\b|d[ée]caf[ée]in|decaffeinat|sugar ?cane process|swiss water|mountain water|ethyl acetate|koffeinfri/i;
  // a half-caf or low-caf is not a decaf: asked for a decaf, or picked for the evening, it still has caffeine in it (28/11/2026: "Half Caff" came back for "decaf from London")
  const HALFCAF_RX = /\b(half|low)[- ]?caff?(eine|einated)?\b|\bmezz[ao][- ]?caff/i;
  const isDecaf = (r) => DECAF_RX.test([r.name, r.process, r.text].filter(Boolean).join(" ")) && !HALFCAF_RX.test(String(r.name || ""));
  // ?decaf in the address shows it at any hour (Show all coffees still lifts it for that visit)
  const CF_FORCE = /[?&]decaf\b/.test(location.search); let cfLift = false;
  const CF_KEY = "v60.curfew2", lateNow = (d = new Date()) => CF_FORCE || d.getHours() >= 14 || d.getHours() < 5;
  const nightOf = (d = new Date()) => { const x = new Date(d); if (x.getHours() < 5) x.setDate(x.getDate() - 1); return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`; };
  const cfPref = () => { try { return localStorage.getItem(CF_KEY) || ""; } catch (e) { return ""; } };
  const curfewOn = () => CF_FORCE ? !cfLift : lateNow() && cfPref() !== "off" && cfPref() !== "skip:" + nightOf();
  let cfWas = null;
  // the clock in the alert: "It's 16:54: decaf only after 14:00."
  
  function renderCurfew() {
    const on = curfewOn(), box = $("curfew"); if (box) box.hidden = true;
    return on;
  }
  // ---------- roaster page: one roaster's coffees, where it roasts, and its shop. Lives in the address (#roaster=…) so it can be shared
  let roShops = new Map(), roFirst = new Map();   // roaster name -> shop address, and the day Goccio first listed it, from the scan
  const roParam = () => { const m = location.hash.match(/^#roaster=(.+)$/); return m ? decodeURIComponent(m[1]) : ""; };
  function openRoaster(name) {
    shelfRo = name; shelfAll = false;
    history.pushState(null, "", "#roaster=" + encodeURIComponent(name));
    renderShelf(); jumpTo($("shelves"));   // its line lands on the top bar's line, as every jump to the list does (27/11/2026)
  }
  window.openRoaster = openRoaster;   // Goccio's "See their coffees" uses it too
  function closeRoaster() {
    if (!shelfRo) return; shelfRo = ""; shelfAll = false;
    if (roParam()) history.pushState(null, "", location.pathname + location.search);
    renderShelf(); if (window.checkShelfWrap) checkShelfWrap(); keepShelfTop();
  }
  // the browser's back with a coffee open: it closes, as Back did (29/11/2026)
  window.addEventListener("popstate", () => { const n = roParam(); if (n !== shelfRo) { shelfRo = n; shelfAll = false; renderShelf(); if (!n && window.checkShelfWrap) checkShelfWrap(); } });
  function renderRoHead() {
    { const tl = document.querySelector("#shelves > .sec-head .ro-tools"), rh = $("roHead"); if (tl && rh) rh.after(tl); }   /* (07/12/2026) "Visit shop and Follow out of the card, the whole width": under it, not in it */   // Visit shop and Follow under the place line, as Brew and Buy sit under a coffee (27/11/2026)
    const on = !!shelfRo && shelf.some((r) => r.roaster === shelfRo);
    $("roHead").hidden = !on; $("shelves").classList.toggle("ro-on", on); document.documentElement.classList.toggle("ro-page", on);   /* on a roaster's page the bottom bar is its two ways out */
    if (!on) return;
    const mine = shelf.filter((r) => r.roaster === shelfRo), r0 = mine[0];
    let country = r0.roaster_country || "";
    try { country = country ? new Intl.DisplayNames([LANG === "it" ? "it" : "en"], { type: "region" }).of(country) : ""; } catch (e) {}
    $("roName").textContent = roasteryName(shelfRo);   // a name, so no full stop (27/11/2026)
    /* one line, written as the list writes it: "Paris (FR), 18 coffees" */
    { const cc = r0.roaster_country === "GB" ? "UK" : (r0.roaster_country || ""), place = r0.roaster_city ? cityL(r0.roaster_city) + (cc ? ` (${cc})` : "") : country;
      $("roWhere").textContent = [place, mine.length === 1 ? (LANG === "it" ? "1 caffè" : "1 coffee") : `${mine.length} ${LANG === "it" ? "caffè" : "coffees"}`].filter(Boolean).join(", ") + "."; }   /* "Highland (UK), 3 coffees." a sentence, as the cards' (27/11/2026) */
    $("roCount").textContent = ""; $("roCount").hidden = true;
    followSync();
    const shop = roShops.get(shelfRo) || (() => { try { return new URL(r0.url).origin; } catch (e) { return ""; } })();
    $("roShop").hidden = !shop; if (shop) Object.assign($("roShop"), { href: shop, target: "_blank", rel: "noopener" });   /* target and rel with the href: an <a> without one may not carry them */
  }
  $("roBack").onclick = closeRoaster;
  // light roasts only: one tick, like the freezer's in My bags
  // ---- Top lots: the rarest, dearest bags on the list ----
  // Price per 100 g, in pounds at rough rates, from the listing's price and bag size. The dearest 5% are top lots, and so is
  // anything sold as an auction, Cup of Excellence or competition lot that isn't cheap. Sorted dearest first
  const GBP_PER = { GBP: 1, EUR: 0.85, USD: 0.76, CAD: 0.55, AUD: 0.5, NZD: 0.45, JPY: 0.0051, DKK: 0.114, SEK: 0.072, NOK: 0.07, PLN: 0.19, CZK: 0.034, RON: 0.17, HUF: 0.0021,
    SGD: 0.58, MYR: 0.17, PHP: 0.013, BRL: 0.14, COP: 0.00019, ARS: 0.0005, CLP: 0.0008, MXN: 0.04, PEN: 0.2, CHF: 0.88, HKD: 0.097, KRW: 0.00055, TWD: 0.024,
    VND: 0.00003, AED: 0.207, RON: 0.17, ZAR: 0.042, INR: 0.009, JOD: 1.07, THB: 0.022, AZN: 0.447, CNY: 0.105, HUF: 0.0021, IDR: 0.000047, SAR: 0.203, KWD: 2.48, QAR: 0.209, ILS: 0.21, BGN: 0.435, ISK: 0.0055,
    UAH: 0.018, TRY: 0.018, EGP: 0.015, OMR: 1.95, BHD: 1.99, MOP: 0.093, DOP: 0.012, CRC: 0.0015, RSD: 0.0073, KES: 0.0058, GTQ: 0.097, IRT: 0.0000075 };   /* (03/12/2026) "UAH 535.00" showed as it was: hryvnia, lira, Gulf and Latin American moneys added */   /* every currency on the list has a rate (29/11/2026: "VND 800000.00" showed as it was) */
  const LOT_RX = /\bauction\b|cup of excellence|\bcoe\b|competition|best of panama|private collection|\bnano ?lot\b/i;
  let roCcy = new Map(), lotCut = Infinity, lotMid = Infinity, shelfT = false;
  const priceNum = (p) => { let t = String(p || "").replace(/[^\d.,]/g, ""); if (!t) return null;
    if (t.includes(".") && t.includes(",")) t = t.replace(/,/g, ""); else if (/,\d{3}(?!\d)/.test(t) && !/,\d{1,2}$/.test(t)) t = t.replace(/,/g, ""); else t = t.replace(",", ".");
    const n = parseFloat(t); return isFinite(n) && n > 0 ? n : null; };
  // the currency of one price: what the price itself says (a shop can price some coffees in koruna and some in euros), else the shop's
  const ccyOf = (r) => { const p = String(r.price || ""), shop = roCcy.get(r.roaster) || "GBP", code = (p.match(/\b([A-Z]{3})\b/) || [])[1];
    return code && GBP_PER[code] ? code : /£/.test(p) ? "GBP" : /€/.test(p) ? "EUR" : /Kč/.test(p) ? "CZK" : /zł/.test(p) ? "PLN" : /AR\$/.test(p) ? "ARS" : /COL?\$/.test(p) ? "COP" : /CLP?\$/.test(p) ? "CLP" : /MX\$/.test(p) ? "MXN" : /R\$/.test(p) ? "BRL" : /NZ\$/.test(p) ? "NZD" : /HK\$/.test(p) ? "HKD" : /NT\$/.test(p) ? "TWD" : /S\$/.test(p) ? "SGD" : /S\//.test(p) ? "PEN"   /* (01/12/2026) "AR$25,600" is pesos, never dollars: it read as £19,456 */
      : /CA\$/.test(p) ? "CAD" : /A\$/.test(p) ? "AUD"
      : /\$/.test(p) ? (/^(USD|CAD|AUD|NZD|SGD|HKD|TWD|MXN|ARS|CLP|COP)$/.test(shop) ? shop : "USD") : /¥/.test(p) ? (shop === "CNY" ? "CNY" : "JPY") : shop; };
  const per100 = (r) => { r._cc = ccyOf(r); const n = priceNum(r.price), k = GBP_PER[r._cc], g = r.bag_g; r._p100 = n && k && g >= 50 && g <= 1000 ? (n * k) / g * 100 : null;
    if (r._p100 > 150) r._p100 = null; };   // a price that can't be right for 100 g (a 1 kg price on a 250 g bag)
  function priceLots() {
    shelf.forEach((r) => { if (r._p100 === undefined) per100(r); });
    const v = shelf.map((r) => r._p100).filter((x) => x != null).sort((a, b) => a - b);
    lotCut = v.length ? v[Math.floor(v.length * 0.95)] : Infinity; lotMid = v.length ? v[Math.floor(v.length * 0.75)] : Infinity;
    // Good value: the cheapest fifth per 100 g, each coffee measured only against coffees sold in the same currency
    // (a UK shop against UK prices, a Swedish one against Swedish), so a market's own price level doesn't decide it
    const by = new Map();
    shelf.forEach((r) => { if (r._p100 == null || r._p100 < 2) return; const c = r._cc; if (!by.has(c)) by.set(c, []); by.get(c).push(r._p100); });
    valueCut = new Map([...by].map(([c, xs]) => { xs.sort((a, b) => a - b); return [c, xs.length >= 20 ? xs[Math.floor(xs.length * 0.2)] : -1]; }));
  }
  let valueCut = new Map();
  // under £2 per 100 g is a sample or a variant's price against the full bag's weight, not a real bag: never Good value
  const isValue = (r) => r._p100 != null && r._p100 >= 2 && r._p100 <= (valueCut.get(ccyOf(r)) ?? -1);
  const isTopLot = (r) => (r._p100 != null && r._p100 >= lotCut) || (LOT_RX.test(r.name || "") && (r._p100 == null || r._p100 >= lotMid));
  // Extras: pills you can tick together. For you, Light roast, For filter, Good value, Top lots, Decaf. On a phone they fold into one dropdown like the other rows
  // Good value: the cheapest fifth (above). For filter: leaves out what the roaster sells as an espresso roast
  const savedAt = new Map();   /* (01/12/2026) when each coffee was saved, so Saved shows for 3 s before Remove */
  let shelfD = false, shelfY = false, shelfGV = false, shelfFi = false;
  const qk = new Set();   // the quick pills under Coffees: New is one tap; the rest are groups (Where, Price, Process, Origin)
  const qf = {};          // the choice made in each group, e.g. { where: "london", proc: "natural" }
  let qOpen = null, qTop = null;   // the group whose choices are showing; the six origins with the most coffees
  const homeGB = (r) => (r.roaster_country || "GB") === "GB";
  const QF = {
    where: { london: (r) => /^london$/i.test((r.roaster_city || "").trim()), uk: homeGB, europe: (r) => !homeGB(r) && market(r) === "Europe", world: (r) => !homeGB(r) && market(r) !== "Europe" },
    price: { u10: (r) => r._p100 != null && r._p100 >= 2 && r._p100 < 4, value: (r) => isValue(r) },   // under £10 for a 250 g bag is under £4 per 100 g
    proc: { washed: (r) => bucket(r.process) === "washed", natural: (r) => bucket(r.process) === "natural", honey: (r) => bucket(r.process) === "honey", exp: (r) => bucket(r.process) === "exp", decaf: (r) => isDecaf(r) },
  };
  const qActive = () => Object.keys(qf).length > 0;
  const topOrigins = () => { if (qTop) return qTop; const n = new Map();
    (shelf || []).forEach((r) => String(r.origin || "").split(/\s*(?:,|\/|&|\+| and )\s*/).forEach((o) => { o = o.trim(); if (o && o.length < 24) n.set(o, (n.get(o) || 0) + 1); }));
    const top = [...n.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([o]) => o); if ((shelf || []).length && !shelfPart) qTop = top; return top; };   // counted on the whole list, not the first few that load
  function paintQuick() {
    const it = LANG === "it", box = $("quick"); if (!box) return;
    const G = [
      ["where", it ? "Dove" : "Where", [["london", it ? "Londra" : "London"], ["uk", it ? "Regno Unito" : "UK"], ["europe", it ? "Europa" : "Europe"], ["world", it ? "Resto del mondo" : "Rest of the world"]]],
      ["price", it ? "Prezzo" : "Price", [["u10", it ? "Sotto £10 per 250 g" : "Under £10 for 250 g"], ["value", it ? "Buon prezzo" : "Good value"], ["cheap", it ? "Dal meno caro" : "Cheapest first"]]],
      ["proc", it ? "Processo" : "Process", [["washed", it ? "Lavato" : "Washed"], ["natural", it ? "Naturale" : "Natural"], ["honey", "Honey"], ["exp", it ? "Fermentato" : "Fermented"], ["decaf", "Decaf"]]],
      ["origin", it ? "Origine" : "Origin", topOrigins().map((o) => [o, tr(o)])],
    ];
    const X = `<span class="gx" role="button" aria-label="${it ? "Togli" : "Remove"}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>`;
    const open = G.find(([k]) => k === qOpen);
    box.hidden = !!shelfRo;
    box.innerHTML = `<button type="button" class="chip" data-q="new" aria-pressed="${qf.price !== "cheap"}">${it ? "Nuovi" : "New"}</button>`
      + G.map(([k, t, opts]) => { const cur = opts.find(([v]) => v === qf[k]);
        return `<button type="button" class="chip" data-g="${k}" aria-expanded="${qOpen === k}" aria-pressed="${!!cur}">${cur ? `<span>${esc(cur[1])}</span>` + X : t}</button>`; }).join("")
      + (open ? `<div class="q-opts" role="group" aria-label="${esc(open[1])}">${open[2].map(([v, t]) => `<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${qf[qOpen] === v}">${esc(t)}</button>`).join("")}</div>` : "");
    const again = () => { shelfN = 10; shelfAll = false; renderShelf(); };
    box.querySelectorAll("[data-q]").forEach((b) => b.onclick = () => { if (qf.price === "cheap") { delete qf.price; qOpen = null; again(); } });   // New is the list's own order, newest first: on unless Cheapest first is; a tap brings it back
    box.querySelectorAll("[data-g]").forEach((b) => b.onclick = (ev) => { const k = b.dataset.g;
      if (ev.target.closest(".gx")) { delete qf[k]; qOpen = null; again(); return; }   // the ×: clear that group
      qOpen = qOpen === k ? null : k; paintQuick(); });                                // the pill: show or hide its choices, the list stays as it is
    box.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => { const k = qOpen, v = b.dataset.v; if (qf[k] === v) delete qf[k]; else qf[k] = v; qOpen = null; again(); });
  }
  const FY_KEY = "v60.foryou";   // For you has no switch while the filter rows are hidden: off, whatever an earlier visit left   // For you stays ticked until you untick it, visit after visit
  const fySave = () => { try { localStorage.setItem(FY_KEY, shelfY ? "1" : ""); } catch (e) {} };
  // the search reads tasting notes too: a word for a family (fruity, floral, chocolatey…) finds every note in it
  const TASTE_FAM = [
    [/^(fruit|fruity|fruits|fruttat[oa]|frutta)$/, "berr currant cherr plum peach apricot nectarin mango pineapple papaya guava passion lychee melon kiwi banana apple pear grape fig raisin date prune jam tropical citrus lemon lime orange grapefruit mandarin tangerine clementine fruit"],
    [/^(berry|berries|berryish|frutti di bosco|bosco)$/, "berr currant"],
    [/^(citrus|citrusy|citric|zesty|agrum[ie]|agrumat[oa])$/, "citrus lemon lime orange grapefruit mandarin tangerine clementine bergamot yuzu zest"],
    [/^(floral|flowery|flowers?|floreale|fiori|fiorit[oa])$/, "floral flower jasmine rose hibiscus lavender elderflower blossom violet chamomile honeysuckle"],
    [/^(choc|chocolate|chocolatey|chocolaty|cioccolat[oa]|cocoa|cacao)$/, "chocolate cocoa cacao brownie fudge mocha"],
    [/^(nut|nuts|nutty|noc[ie]|nocciol[ae]|frutta secca)$/, "nut almond hazelnut walnut pecan peanut praline marzipan cashew pistachio macadamia"],
    [/^(sweet|sugary|caramel|caramelly|dolce|caramello)$/, "caramel toffee honey molasses sugar maple syrup butterscotch vanilla treacle panela candy marshmallow dulce"],
    [/^(spice|spicy|spiced|speziat[oa]|spezie)$/, "spice cinnamon clove nutmeg cardamom pepper ginger anise"],
    [/^(tea|tealike|tea-like|teaish|tè|te)$/, "tea earl grey bergamot"],
    [/^(boozy|winey|winy|wine|vinos[oa]|liquoros[oa])$/, "wine rum whisk brandy liqueur port sherry"]];
  const tasteText = (r) => [...(Array.isArray(r.notes) ? r.notes : []), ...((r.listNotes) || [])].filter((n) => typeof n === "string").join(" | ").toLowerCase();
  const tasteWords = (t) => { const f = TASTE_FAM.find(([re]) => re.test(t)); return f ? f[1].split(" ") : null; };
  // Search: the whole text anywhere (Square Mile), or, split at commas or spaces, each part somewhere: a roaster, an origin, a
  // process, a note or a family of notes (Ethiopia, fruity). Tastes only look in the notes
  // close is good enough for names: a word of the search matches a word of the coffee or roaster when one starts the other
  // (Climpsons, Climp), or it is one or two letters off (Climsoon, Frieddhats); and, &, the, of are left out (Climpson and)
  const FZ_STOP = /^(and|&|the|of|e|di|il|la|le|lo|a|an|co|y|und)$/;
  const fzLev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
  const fzWords = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]s\b/g, "").split(/[^a-z0-9]+/).filter((w) => w && !FZ_STOP.test(w));
  const fzWord = (t, hw) => hw.some((h) => h === t || (t.length >= 4 && h.startsWith(t)) || (h.length >= 4 && t.startsWith(h) && /^(s|es|e|ss)$/.test(t.slice(h.length)))
    || (fzTypos && t.length >= 6 && h.length >= 5 && t[0] === h[0] && fzLev(t, h) <= (t.length >= 8 ? 2 : 1)));   // a typo, not another word: "mellow" isn't "yellow"
  let fzTypos = true;   // (30/11/2026) a word longer than the coffee's by a plural only ("Climpsons"): "kielo" is not Kiel, Loppokaffee's town
  // letters-off matches are a fallback: "climps" is the start of Climpson, and only failing that a typo of Chimps
  const fzHas = (hay, t) => { const ws = fzWords(t); return ws.length > 0 && ws.every((w) => fzWord(w, fzWords(hay))); };
  const searchFit = (q) => {
    let parts = q.split(/\s*[,;]\s*|\s+and\s+|\s+e\s+/).map((t) => t.trim()).filter(Boolean);
    // no commas: each word on its own too (ethiopia floral), so long as the whole text isn't a family (frutti di bosco)
    if (parts.length === 1 && /\s/.test(parts[0]) && !tasteWords(parts[0])) parts = parts[0].split(/\s+/).filter((w) => !/^(with|con|di|of|the|a)$/.test(w));
    const tests = parts.map((t) => { const fam = tasteWords(t), stem = t.length > 4 ? t.replace(/(ies|y|s)$/, "") : t, nw = noteWord(stem);
      const hw = wordIn(t);
      return (hay, notes) => hw.test(hay) || (fam ? fam.some((w) => notes.includes(w)) : nw.test(notes)) || FZ_STOP.test(t) || fzHas(hay, t); });
    const nq = noteWord(q), hq = wordIn(q);
    return (r) => { const notes = tasteText(r), hay = [r.roaster, r.roaster_city, r.name, r.origin, r.region, r.process, r.variety].join(" ").toLowerCase();
      return hq.test(hay) || nq.test(notes) || tests.every((ok) => ok(hay, notes)) || fzHas([r.roaster, r.name].join(" "), q); }; };
  /* (19/12/2026) a tester's "Sweet and Funky, Colombia, Kaffa": many shops put a series before the coffee's name, and only the page's address
     keeps it (/products/sweet-funky-colombia-...). A coffee is called what was typed when every word of it is in its name, its roaster, what
     it is or its address */
  const CALL_SKIP = /^(coffees?|roasters?|roastery|roasting|beans?|bag|from|by|with|for|my|process|processed)$/;
  const callWords = (q) => fzWords(q).map((w) => w === "columbia" ? "colombia" : w).filter((w) => w.length > 1 && !CALL_SKIP.test(w));
  const calledAs = (q, address = true) => { const ws = callWords(q), long = [...ws].sort((a, b) => b.length - a.length)[0];
    return (r) => { if (ws.length < 2) return false; const t = [r.roaster, r.name, r.origin, r.process, r.variety, address ? String(r.url || "").replace(/[?#].*/, "").split("/").slice(3).join(" ") : ""].join(" ");
      if (!/[^\x00-\x7f]/.test(t) && !t.toLowerCase().replace(/[^a-z0-9]/g, "").includes(long)) return false;   // the quick no, for a list of forty thousand
      const have = fzWords(t), run = have.join("");   // "redbrick", as the phone hears it, is Red Brick
      return ws.every((w) => have.some((h) => h === w || (w.length >= 4 && h.startsWith(w))) || (w.length >= 6 && run.includes(w))); }; };
  // a word typed against the tasting notes: from the start of a word, and a short one (3 letters or fewer) only as a whole
  // word, so "van" doesn't find vanilla, while "vanil" (on the way to vanilla) does
  // a word typed against roaster, name, origin…: from the start of a word ("ken" finds Kenya, "van" no longer finds AdVANced)
  const wordAt = (t) => new RegExp(`(?<![\\p{L}\\d])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${t.trim().length >= 3 ? "" : "(?![\\p{L}\\d])"}`, "iu");   // from a word's start (2 letters or fewer: the whole word only)
  const wordIn = (t) => t.trim().length >= 3 ? new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "iu") : wordAt(t);   // three letters or more are found inside words too: "ass" finds Kick-Ass, Assembly and Passenger
  const noteWord = (t) => new RegExp(`(?<![a-z])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${t.length >= 4 ? "" : "(?![a-z])"}`, "i");
  const EXTRAS = [["foryou", "For you"], ["light", "Light roast"], ["filter", "For filter"], ["value", "Good value"], ["top", "Top lots"], ["decaf", "Decaf"]];
  const extraOn = (v) => v === "foryou" ? shelfY : v === "light" ? shelfO === "light" : v === "top" ? shelfT : v === "value" ? shelfGV : v === "filter" ? shelfFi : shelfD;

  /* For you: your taste, learnt on this device only, from the coffees you save to My bags and the ones you log in the journal.
     Each coffee is a handful of features (process, origin, variety, roaster, roast, the roaster's flavour notes). A bag counts
     1.5, a logged brew 1, a brew you marked Nailed it or Sweet 2 more: what makes a cup sour or bitter is the brewing, not the
     coffee, so those don't count against it. Today's coffees are scored on the features you keep coming back to, and the
     ones you already have or have brewed are left out. It needs three different coffees before it shows. */
  /* (01/12/2026) For you, rebuilt. Taste comes first: every note is put in a family (berries, citrus, stone fruit, floral, chocolate…), so
     "raspberry" finds "raspberry jam" and "red berries"; the exact note still counts on top. What is rare in the list tells more about you
     than what half the list shares (a Pacamara you keep choosing beats "washed"). A coffee has to match on two kinds of thing, never on
     its process alone. Brews count more than saves, a brew you nailed most, a coffee brewed again a little more. The picks are mixed (a few
     per roaster and per origin), with a couple of stretches: your tastes, from somewhere you haven't been. Each pick says why. */
  const FY_W = { f: 3, n: 1.5, p: 1.5, o: 1.5, v: 1.5, r: 0.75, l: 1, d: 0 };
  const FY_FAM = [["berry", /berr|currant|cassis|grape(?!fruit)|pomegranate|cherry|cherries/], ["citrus", /lemon|lime\b|orange|grapefruit|bergamot|mandarin|tangerine|yuzu|citrus|clementine|pomelo|kumquat/],
    ["stone", /peach|apricot|nectarine|plum(?!b)|mirabelle/], ["tropical", /mango|pineapple|passion ?fruit|papaya|lychee|litchi|guava|banana|coconut|tropical|melon|kiwi|maracuja|jackfruit|soursop/],
    ["orchard", /apple|pear\b|pears|quince/], ["floral", /flor|jasmin|rose\b|roses|lavender|blossom|hibiscus|violet|elderflower|honeysuckle|flower|chamomile|orchid|lilac/],
    ["tea", /\btea\b(?! ?cake)|earl gr[ae]y|oolong|matcha|darjeeling/], ["choc", /chocolat|cocoa|cacao|brownie|fudge|mocha|nutella|ganache|truffle/],
    ["nut", /\bnut|nuts\b|nutty|almond|hazelnut|walnut|pecan|praline|marzipan|peanut|pistachio|cashew|macadamia|chestnut/],
    ["sugar", /caramel|toffee|honey|brown sugar|molasses|maple|syrup|butterscotch|panela|sugar ?cane|candy|nougat|vanilla|biscuit|cookie|marshmallow|dulce|treacle|shortbread/],
    ["boozy", /wine|winey|\brum\b|whisk|boozy|liqueur|brandy|sangria|champagne|cognac|sherry|port\b|cider|kombucha/], ["spice", /cinnamon|spice|spicy|clove|cardamom|pepper|ginger|nutmeg|liquorice|licorice|anise/],
    ["dried", /raisin|\bdates?\b|\bfigs?\b|prune|dried|sultana/], ["cream", /cream|milk|yogh?urt|butter(?!scotch)|custard|cheesecake|panna/]];
  const FY_FAM_W = { en: { berry: "berries", citrus: "citrus", stone: "stone fruit", tropical: "tropical fruit", orchard: "orchard fruit", floral: "florals", tea: "tea notes", choc: "chocolate", nut: "nuts", sugar: "caramel", boozy: "winey notes", spice: "spice", dried: "dried fruit", cream: "creamy notes" },
    it: { berry: "frutti di bosco", citrus: "agrumi", stone: "frutta a nocciolo", tropical: "frutta tropicale", orchard: "mela e pera", floral: "note floreali", tea: "note di tè", choc: "cioccolato", nut: "frutta secca", sugar: "caramello e note dolci", boozy: "note vinose", spice: "spezie", dried: "frutta essiccata", cream: "note cremose" } };
  const fyFam = (n) => FY_FAM.filter(([, re]) => re.test(n)).map(([k]) => k);
  const fySplit = (t) => String(t || "").toLowerCase().split(/\s*(?:[\/,&+]|\band\b)\s*/).map((x) => x.trim()).filter((x) => x && x.length < 30 && !/not listed|unknown|various|^blend$/.test(x));
  function fyFeat(r) {
    if (r.__fy) return r.__fy;
    const f = new Set(), b = bucket(r.process); if (b && b !== "other") f.add("p:" + b);
    fySplit(r.origin).forEach((x) => f.add("o:" + x)); fySplit(r.variety).forEach((x) => f.add("v:" + x));
    if (r.roaster) f.add("r:" + r.roaster);
    const rk = r.roast && ROAST[r.roast] ? r.roast : r.roast_level === "dark" ? "dark" : r.roast_level === "medium-dark" ? "mdark" : "";
    if (rk) f.add("l:" + (rk === "vlight" || rk === "light" ? "light" : rk === "medium" ? "medium" : "dark"));
    if (isDecaf(r)) f.add("d:1");
    [...(Array.isArray(r.notes) ? r.notes : []), ...((r.listNotes) || [])].forEach((n) => { if (typeof n !== "string" || n.length >= 30) return; const t = n.toLowerCase().trim(); if (!t) return; f.add("n:" + t); fyFam(t).forEach((k) => f.add("f:" + k)); });
    try { Object.defineProperty(r, "__fy", { value: f, enumerable: false, configurable: true }); } catch (e) {}
    return f;
  }
  /* (09/12/2026) "No more save coffee to bag, so how is For you learning?": it also learns from what you do, on this device only, like the
     rest: a Buy tap (the clearest sign of taste: counts as a save), a recipe you started the timer on (counts as a save) and a coffee you
     opened (light: a quarter each, half at most). window.__fySig(kind, coffee) is called by the list's Buy and Brew and by the timer */
  const FYS_KEY = "v60.fysig";
  const fySig = () => { try { return JSON.parse(localStorage.getItem(FYS_KEY) || "{}") || {}; } catch (e) { return {}; } };
  window.__fySig = (kind, r) => { try { if (!r || !(r.name || r.url) || !/^(buy|start|open)$/.test(kind)) return;
      const k = r.url || norm([r.roaster, r.name].join(" ")), o = fySig(), e = o[k] || (o[k] = { r: { roaster: r.roaster || "", name: r.name || "", url: r.url || null, origin: r.origin || "", variety: r.variety || "",
        process: r.process || "", roast: r.roast || null, roast_level: r.roast_level || null, notes: Array.isArray(r.notes) ? r.notes.slice(0, 8) : [] }, buy: 0, start: 0, open: 0 });
      e[kind] = Math.min(9, (e[kind] || 0) + 1); e.at = Date.now();
      const ks = Object.keys(o); if (ks.length > 200) ks.sort((a, b) => (o[a].at || 0) - (o[b].at || 0)).slice(0, ks.length - 200).forEach((x) => delete o[x]);
      localStorage.setItem(FYS_KEY, JSON.stringify(o)); fyHoldReset(); fyMemo = null;
      try { dispatchEvent(new Event("goccio:fy")); } catch (e2) {} } catch (e) {} };   /* (15/12/2026) the home page's For you appears the moment the third coffee counts, no reload */
  function fyHoldReset() { try { if (typeof fyHold !== "undefined" && !shelfY) fyHold = null; } catch (e) {} }
  // how far For you is from starting: the weight of what it has (a save, a Buy or a started brew 1, a logged brew 1.5, an open a quarter), of 3
  let fyPMemo = null;
  function fyProgress() { try { const ls = (k) => { try { return (localStorage.getItem(k) || "").length; } catch (e) { return 0; } }, key = [shelf.length, ls("v60.log"), ls("v60.picks"), ls("v60.peeked"), ls("v60.swiped"), ls("mine"), ls("v60.bags")].join("|");
    if (fyPMemo && fyPMemo.k === key && performance.now() - fyPMemo.t < 30000) return fyPMemo.v;   /* kept as the profile is (above) */
    const byUrl = new Map(shelf.filter((r) => r.url).map((r) => [r.url, r])); const v = fyCollect(byUrl).size; fyPMemo = { k: key, v, t: performance.now() }; return v; } catch (e) { return 0; } }
  function fyCollect(byUrl) {
    const seen = new Map();
    const at = (key, r) => { let o = seen.get(key); if (!o) { o = { r, saved: 0, brews: 0, good: 0, act: 0 }; seen.set(key, o); } return o; };
    bags.forEach((b) => { const k = b.url || norm([b.roaster, b.name].join(" ")); if (k) at(k, b.url && byUrl.get(b.url) || b).saved = 1; });
    journal.forEach((e) => { const g = e.bag; if (!g || !(g.name || g.url)) return;
      const r = (g.url && byUrl.get(g.url)) || { ...g, process: (parseCoffee(e.text || "").process) || "" };
      const o = at(g.url || norm([g.roaster, g.name].join(" ")), r); o.brews++; if ((e.tastes || []).some((t) => t === "balanced" || t === "sweet")) o.good = 1; });
    Object.entries(fySig()).forEach(([k, e]) => { if (!e || !e.r) return; const o = at(k, (e.r.url && byUrl.get(e.r.url)) || e.r);
      o.act = Math.max(o.act, (e.buy || e.start) ? 1 : Math.min(0.5, 0.25 * (e.open || 0))); });
    // a coffee only opened once is not yet something you chose: it needs a second look, a Buy, a brew or a save to count towards the three
    [...seen].forEach(([k, o]) => { if (!o.saved && !o.brews && o.act < 0.5) seen.delete(k); });
    return seen;
  }
  window.__fyInfo = () => { try { return { n: fyProgress(), ready: !!fyProfile() }; } catch (e) { return null; } };
  /* (11/12/2026) "the search bar as fast as possible": the taste profile was worked out three times on every tap of the search bar (~35 ms each).
     It is kept for 30 s, or until the list or what you saved, brewed or opened changes */
  let fyMemo = null;
  function fyProfile() { const ls = (k) => { try { return (localStorage.getItem(k) || "").length; } catch (e) { return 0; } };
    const key = [shelf.length, ls("v60.log"), ls("v60.picks"), ls("v60.peeked"), ls("v60.swiped"), ls("mine"), ls("v60.bags"), ls(FYS_KEY)].join("|");
    if (fyMemo && fyMemo.k === key && performance.now() - fyMemo.t < 30000) return fyMemo.v;
    const v = fyProfile0(); fyMemo = { k: key, v, t: performance.now() }; return v; }
  function fyProfile0() {
    const byUrl = new Map(shelf.filter((r) => r.url).map((r) => [r.url, r]));
    const seen = fyCollect(byUrl);
    const nBags = [...seen.values()].filter((o) => o.saved).length;
    if (seen.size < 3) return null;
    // what you did with it: saved 1; brewed 1.5, each brew again 0.75 more (two at most); a brew you nailed 2 more
    const P = new Map(), C = new Map(); let total = 0, dec = 0;
    seen.forEach((o) => { const w = Math.max(o.saved, o.act) + (o.brews ? 1.5 + 0.75 * Math.min(2, o.brews - 1) : 0) + 2 * o.good; total += w; const fs = fyFeat(o.r); if (fs.has("d:1")) dec += w;
      fs.forEach((k) => { P.set(k, (P.get(k) || 0) + w * (FY_W[k[0]] || 1)); C.set(k, (C.get(k) || 0) + 1); }); });
    return { P, C, total, decaf: dec / total, have: new Set(seen.keys()), nBags, nBrews: seen.size - nBags };
  }
  // today's coffees, best match first: the top 30 that share something with what you like
  let fyHold = null, fyT = 0, fySeen = 0;
  const fyStop = () => { clearInterval(fyT); fyT = 0; fySeen = 0; };
  const fyRead = (n) => { if (fyT) return; let last = performance.now();
    fyT = setInterval(() => { const now = performance.now(), dt = now - last; last = now;
      const r = n.getBoundingClientRect(), bar = document.querySelector(".top"), tb = bar ? bar.getBoundingClientRect().bottom : 0;
      if (!document.hidden && r.height && r.top >= tb - 1 && r.bottom <= innerHeight + 1) fySeen += dt;
      const need = Math.max(5000, 1500 + n.textContent.split(/\s+/).length * 300);
      if (fySeen < need) return;
      fyStop(); if (shelfY && !fyProfile()) { shelfY = false; fyHold = null; fySave(); renderShelfO(); renderShelf(); } }, 200); };
  // For you, with nothing yet to learn from, switches itself off once you've read why. From the first moment its pill
  // morphs into a circle (a springy squeeze, the words blurring out), counts down with each number dropping in,
  // the pill turning grey as it shrinks
  
  function fyNum(c, n) { c._fyN = n; c.innerHTML = `<span class="fy-n" aria-hidden="true">${n}</span>`; c.setAttribute("aria-label", `For you, switching off in ${n}`); }
  let fyBecause = new WeakMap();   // why each pick was picked, in words, for the line on the coffee
  function forYou() {
    const pr = fyProfile(); if (!pr) return null;
    const N = shelf.length || 1, df = new Map(); shelf.forEach((r) => fyFeat(r).forEach((k) => df.set(k, (df.get(k) || 0) + 1)));
    // how telling a thing is: in 5% of the list it counts 1, in half of it a third, in a handful of coffees up to 2.5
    const idf = (k) => { const t = k[0] === "f" || k[0] === "n"; return Math.min(t ? 2.5 : 1.6, Math.max(t ? 0.5 : 0.35, Math.log((N + 1) / ((df.get(k) || 0) + 1)) / Math.log(20))); };   /* taste leads: a rare variety or origin tells a lot, but never more than a taste you keep choosing */
    // how much it is yours: its share of what you saved and brewed; seen on one coffee only, it counts for less than what you came back to
    const mine = (k) => { const v = pr.P.get(k); return v ? v / (pr.total * (FY_W[k[0]] || 1)) * (pr.C.get(k) >= 2 ? 1 : 0.4) : 0; };
    const onlyDecaf = pr.decaf >= 0.6, noDecaf = pr.decaf === 0, it = LANG === "it", FW = FY_FAM_W[it ? "it" : "en"];
    const PROC = it ? { natural: "i naturali", washed: "i lavati", honey: "gli honey", exp: "i lotti sperimentali" } : { natural: "naturals", washed: "washed coffees", honey: "honeys", exp: "experimental lots" };
    const tc = (x) => { const t = x.split(" ").map((w) => /\d/.test(w) || /^jarc$/.test(w) ? w.toUpperCase() : w.replace(/^\p{L}/u, (c) => c.toUpperCase())).join(" "); try { return it && typeof IT !== "undefined" && IT[t] ? IT[t] : t; } catch (e) { return t; } };
    const word = (k) => { const t = k[0], x = k.slice(2); return t === "f" ? FW[x] : t === "n" ? x : t === "p" ? PROC[x] : t === "o" ? tc(x) : t === "v" ? tc(x) : t === "r" ? x : t === "l" ? (it ? { light: "le tostature chiare", medium: "le tostature medie", dark: "le tostature scure" } : { light: "light roasts", medium: "medium roasts", dark: "darker roasts" })[x] : ""; };
    const scored = [];
    shelf.forEach((r) => { if (pr.have.has(r.url || norm([r.roaster, r.name].join(" ")))) return;
      const fs = fyFeat(r), d = fs.has("d:1"); if ((onlyDecaf && !d) || (noDecaf && d)) return;   // a decaf drinker gets decaf; someone who never chose one gets none
      const by = {}; fs.forEach((k) => { const t = k[0]; if (t === "d") return; const m = mine(k) * idf(k), o = by[t] = by[t] || { s: 0, n: 0, hit: [] }; o.s += m; o.n++; if (m > 0) o.hit.push([k, m]); });
      // tastes add up (three of your notes beat one), eased by how long the coffee's list is; an origin or variety in a blend counts its share
      let sc = 0, taste = 0; const kinds = new Set(), hits = [];
      Object.entries(by).forEach(([t, o]) => { if (!o.s) return; const v = FY_W[t] * (t === "f" || t === "n" ? o.s / Math.sqrt(o.n) : o.s / o.n); sc += v; if (t === "f" || t === "n") taste += v; kinds.add(t === "n" ? "f" : t); o.hit.forEach(([k, m]) => hits.push([k, m * FY_W[t]])); });
      if (!sc) return; scored.push({ r, sc: sc * (1 + 0.25 * Math.max(0, kinds.size - 2)), taste, kinds, hits }); });
    // the reason, from what weighed most: a family rather than its own note twice, two or three things at most
    const why = (c, stretch) => { const tf = (k) => (k[0] === "f" || k[0] === "n" ? 0 : 1), hs0 = c.hits.sort((a, b) => b[1] - a[1]), tH = hs0.filter(([k]) => !tf(k)).slice(0, 2), oH = hs0.filter(([k]) => tf(k)), hs = [...tH, ...oH, ...hs0.filter(([k]) => !tf(k)).slice(2)], out = [], fam = new Set();   /* tastes first, then where it is from and how it was made */
      for (const [k] of hs) { if (out.length >= (stretch ? 2 : 3)) break; if (stretch && !/^[fn]/.test(k)) continue; if (k[0] === "n" && fyFam(k.slice(2)).some((x) => fam.has(x))) continue; if (k[0] === "f") fam.add(k.slice(2)); const w = word(k); if (w && !out.includes(w)) out.push(w); }
      if (!out.length) return ""; const list = out.length > 1 ? out.slice(0, -1).join(", ") + (it ? " e " : " and ") + out[out.length - 1] : out[0];
      return stretch ? (it ? `Qualcosa di diverso, con ${list} come piace a te.` : `A stretch: ${list} like yours, from somewhere new.`) : `${list.replace(/^\p{L}/u, (c) => c.toUpperCase())}.`; };
    // a match is on two kinds of thing at least (taste and origin, process and variety…): one alone is half the list
    const full = scored.filter((c) => c.kinds.size >= 2).sort((a, b) => b.sc - a.sc);
    const o1 = (r) => fySplit(r.origin)[0] || "", picks = [], nRo = new Map(), nOr = new Map();
    for (const c of full) { if (picks.length >= 27) break; const ro = c.r.roaster || "", og = o1(c.r); if ((nRo.get(ro) || 0) >= 3 || (og && (nOr.get(og) || 0) >= 6)) continue; nRo.set(ro, (nRo.get(ro) || 0) + 1); nOr.set(og, (nOr.get(og) || 0) + 1); picks.push(c); }
    // the stretches: your tastes, strongly, from an origin and a roaster you have never picked
    const got = new Set(picks.map((c) => c.r)), st = scored.filter((c) => !got.has(c.r) && c.taste > 0 && ![...fyFeat(c.r)].some((k) => (k[0] === "o" || k[0] === "r") && pr.P.has(k))).sort((a, b) => b.taste - a.taste), sRo = new Set(), sOr = new Set(), stretch = [];
    for (const c of st) { if (stretch.length >= 3) break; const og = o1(c.r); if (sRo.has(c.r.roaster) || sOr.has(og)) continue; sRo.add(c.r.roaster); sOr.add(og); stretch.push(c); }
    fyBecause = new WeakMap(); picks.forEach((c) => fyBecause.set(c.r, why(c, false))); stretch.forEach((c) => fyBecause.set(c.r, why(c, true)));
    [5, 12, 20].forEach((at, i) => { if (stretch[i]) picks.splice(Math.min(at, picks.length), 0, stretch[i]); });
    // few picks with two kinds (a thin profile): the best of the rest fill in, so the list is never near empty
    if (picks.length < 12) { const g2 = new Set(picks.map((c) => c.r)); scored.filter((c) => !g2.has(c.r)).sort((a, b) => b.sc - a.sc).slice(0, 12 - picks.length).forEach((c) => { fyBecause.set(c.r, why(c, false)); picks.push(c); }); }
    return new Map(picks.map((c, i) => [c.r, picks.length - i]));   // kept in this order by the list
  }
  const fyReady = () => { try { return !!fyProfile(); } catch (e) { return false; } };
  // under the menu: what For you went for, from the features that weigh most in your profile
  function fyWhy() {
    const pr = fyProfile(); if (!pr) { const n = Math.min(2, fyProgress());   /* (09/12/2026) what teaches it now, and how far along it is */
      return LANG === "it" ? `Per te impara dai caffè che compri, prepari o riapri, solo su questo dispositivo. Dopo tre caffè mette in cima quelli di oggi più vicini ai tuoi gusti${n ? ` (${n} su 3 finora)` : ""}.`
        : `For you learns from the coffees you buy, brew or come back to, on this device only. After three, it puts today's coffees closest to your taste first${n ? ` (${n} of 3 so far)` : ""}.`; }
    const top = (t, n, min = 0.25) => { const xs = [...pr.P].filter(([k]) => k[0] === t).sort((a, b) => b[1] - a[1]); const hi = xs.length ? xs[0][1] : 0;
      return xs.filter(([, v]) => v >= hi * min).slice(0, n).map(([k]) => k.slice(2)); };
    const it = LANG === "it";
    const PROC = it ? { natural: "naturali", washed: "lavati", honey: "honey", exp: "lotti sperimentali" } : { natural: "naturals", washed: "washed coffees", honey: "honeys", exp: "experimental lots" };
    const ROA = it ? { light: "tostature chiare", medium: "tostature medie", dark: "tostature scure" } : { light: "light roasts", medium: "medium roasts", dark: "darker roasts" };
    /* (01/12/2026) one short line for the whole list, fixed at the top: the taste first, then how it's made and roasted. No origins or roasters
       (they read as rules the list must follow) and no reason under each coffee */
    const fsm = top("f", 2, 0.5).map((k) => FY_FAM_W[it ? "it" : "en"][k]).filter(Boolean), ns = fsm.length ? [] : top("n", 2, 0.5).map((x) => x.toLowerCase());
    const taste = fsm.length ? fsm.join(it ? " e " : " and ") : ns.join(it ? " e " : " and ");
    const ps = top("p", 1, 0.6).map((k) => PROC[k]).filter(Boolean), rs = top("l", 1, 0.6).map((k) => ROA[k]).filter(Boolean);
    const bits = [taste, ps[0], rs[0], pr.decaf >= 0.6 ? (it ? "decaffeinati" : "decaf") : ""].filter(Boolean);
    const list = bits.length > 1 ? bits.slice(0, -1).join(", ") + (it ? " e " : " and ") + bits[bits.length - 1] : bits[0] || "";
    const cap = (x) => x.replace(/^\p{L}/u, (c) => c.toUpperCase());   // (01/12/2026) no "For you:" in front: the tab already says it
    /* (05/12/2026) Grok: "a one-time cue for the personalised tab". The first visit For you has something to go on, its line says once
       where the list comes from; from the next visit on, the short line alone. With nothing saved yet it already says how it starts */
    const first = (() => { try { if (sessionStorage.getItem("goccio.fyFirst")) return true; if (localStorage.getItem("goccio.fySeen")) return false;
      localStorage.setItem("goccio.fySeen", "1"); sessionStorage.setItem("goccio.fyFirst", "1"); return true; } catch (e) { return false; } })();
    const low = (x) => x.replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase());
    if (first) return it ? (list ? `Dai caffè che salvi e prepari: ${low(list)}. I più vicini per primi.` : "Dai caffè che salvi e prepari: i più vicini ai tuoi gusti per primi.")
      : (list ? `From the coffees you save and brew: ${low(list)}. Closest first.` : "From the coffees you save and brew: closest to your taste first.");
    return it ? (list ? `${cap(list)}. I più vicini per primi.` : "I più vicini ai tuoi gusti per primi.") : (list ? `${cap(list)}. Closest first.` : "Closest to your taste first.");
  }
  let xOpen = false, xFold = 0, xTap = { v: "", t: 0 };
  const xWait = () => { clearTimeout(xFold); xFold = setTimeout(() => { xOpen = false; renderShelfO(); }, 2000 + 6 * 150); };
  function renderShelfO() {
    const xs = EXTRAS;   // after 14:00 Decaf shows ticked: the list is decaf only (untick it, Show all coffees or Never do this to lift it)
    // Top lots and Good value are opposites: one on turns the other off. On a phone the row works like My equipment:
    // what's ticked stays out, with a + for the rest (all of them while nothing is ticked); the rest folds back by itself
    const anyX = xs.some(([v]) => extraOn(v));
    $("shelfX").innerHTML = xs.map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${extraOn(v)}">${t}</button>`).join("")
      + (anyX ? `<button type="button" class="chip gear-more x-more" aria-label="See all" aria-expanded="false">${plusN(xs.filter(([v]) => !extraOn(v)).length)}</button>` : "");
    const xrow = $("shelfX").closest(".opt"); xrow.classList.add("xrow"); xrow.classList.toggle("xall", xOpen); xrow.classList.toggle("xnone", !anyX);   // nothing ticked: a dropdown like Region
    const more = $("shelfX").querySelector(".x-more"); if (more) more.onclick = (e) => { e.stopPropagation(); xOpen = true; renderShelfO(); xWait(); };
    $("shelfX").querySelectorAll("button[data-v]").forEach((b) => b.onclick = () => { const v = b.dataset.v; if (xTap.v === v && performance.now() - xTap.t < 700) return; xTap = { v, t: performance.now() }; if (xOpen) xWait();
      if (v === "foryou") { shelfY = !shelfY; fySave(); } else if (v === "light") shelfO = shelfO === "light" ? "all" : "light"; else if (v === "top") { shelfT = !shelfT; if (shelfT) shelfGV = false; } else if (v === "value") { shelfGV = !shelfGV; if (shelfGV) shelfT = false; } else if (v === "filter") shelfFi = !shelfFi; else if (curfewOn()) { shelfD = false; cfSet("skip:" + nightOf()); return; } else shelfD = !shelfD;   // unticking the evening's Decaf = Show all coffees tonight
      shelfAll = false; renderShelfO(); renderShelf(); });
    const on = xs.filter(([v]) => extraOn(v)).map(([, t]) => t);
    fillSel("shelfXSel", [["", on.length ? on.join(", ") : "None"]], "", () => {});   // the folded row's pill says what's ticked
  }
  const renderShelfT = renderShelfO;

  // newest first, strictly by date inside each group, so the dates down the list never jump back and forth. Within one day
  // the shops take turns (one coffee each per round) so no single shop fills the screen, and coffees whose process isn't
  // listed go last. A coffee that's just in is dated by the day it reached the list.
  const shelfDate = (r) => (r.just_in ? r.found : r.published || r.found) || "";
  /* (06/12/2026) "if a user clicks a coffee remember that coffee characteristics and show them similar coffee at the top. Always respect in homepage
     order of coffees from today first and chronological order in general": a coffee you open leaves what it is on this phone only (its origin,
     process, variety, roast and the families of its notes; the last 12 opened, nothing sent anywhere). On the next visit, inside each day, the
     coffees close to one of those come first; the days stay in their order, today first. Read once when the page loads, so the list never
     reshuffles under your finger. Close: at least TAP_MIN of the same weights For you uses, shared with one coffee you opened */
  const TAP_KEY = "v60.tapped", TAP_MIN = 6;
  const tapFeat = (r) => [...fyFeat(r)].filter((k) => /^[fpovl]:/.test(k));
  const TAP0 = (() => { try { const v = JSON.parse(localStorage.getItem(TAP_KEY) || "[]"); return Array.isArray(v) ? v.filter((t) => t && Array.isArray(t.f)).map((t) => ({ u: t.u, f: new Set(t.f) })) : []; } catch (e) { return []; } })();
  window.__tapCoffee = (r) => { try { if (!r) return; const f = tapFeat(r); if (f.length < 2) return; const u = r.url || [r.roaster, r.name].join(" ");
    const v = (JSON.parse(localStorage.getItem(TAP_KEY) || "[]") || []).filter((t) => t && t.u !== u); v.unshift({ u, f }); localStorage.setItem(TAP_KEY, JSON.stringify(v.slice(0, 12))); } catch (e) {} };
  const tapLike = (r) => { if (!TAP0.length) return false; const f = fyFeat(r), u = r.url || [r.roaster, r.name].join(" ");
    return TAP0.some((t) => { if (t.u === u) return true; let s = 0; t.f.forEach((k) => { if (f.has(k)) s += FY_W[k[0]] || 1; }); return s >= TAP_MIN; }); };
  if (/[?&]scantest\b/.test(location.search)) window.__tapLike = (min) => { const day = shelf.filter((r) => r.just_in); return { taps: TAP0.length, today: day.length, like: day.filter(tapLike).length, all: shelf.filter(tapLike).length }; };
  function interleave(list) {
    const out = [];
    for (const grp of [list.filter((r) => r.just_in), list.filter((r) => r.new && !r.just_in), list.filter((r) => !r.new && !r.just_in)]) {
      const days = new Map();
      [...grp].sort((a, b) => shelfDate(b).localeCompare(shelfDate(a))).forEach((r) => { const d = shelfDate(r); if (!days.has(d)) days.set(d, []); days.get(d).push(r); });
      for (const day0 of days.values()) for (const day of (TAP0.length ? [day0.filter(tapLike), day0.filter((r) => !tapLike(r))] : [day0])) for (const part of [day.filter((r) => r.process), day.filter((r) => !r.process)]) {
        const q = new Map(); part.forEach((r) => { if (!q.has(r.roaster)) q.set(r.roaster, []); q.get(r.roaster).push(r); });
        const lanes = [...q.values()];
        for (let round = 0; lanes.some((l) => l.length > round); round++) lanes.forEach((l) => { if (l[round]) out.push(l[round]); });
      }
    }
    return out;
  }
  // seven regions that never overlap: every coffee sits in exactly one (Ireland with the UK, Japan in Asia)
  const SHELF_R = [["all", "Everywhere"], ["ukie", "United Kingdom / Ireland"], ["europe", "Europe"], ["na", "North America"], ["sa", "South America"], ["asia", "Asia"], ["oceania", "Australia / New Zealand"]];
  const SHELF_REGION = { GB: "ukie", IE: "ukie", US: "na", CA: "na", MX: "na", AU: "oceania", NZ: "oceania",
    BR: "sa", CO: "sa", PE: "sa", AR: "sa", CL: "sa", EC: "sa", UY: "sa", BO: "sa", PY: "sa", VE: "sa",
    JP: "asia", KR: "asia", CN: "asia", HK: "asia", TW: "asia", SG: "asia", MY: "asia", TH: "asia", PH: "asia", ID: "asia", VN: "asia", IN: "asia" };
  const shelfRegion = (r) => SHELF_REGION[r.roaster_country || "GB"] || (market(r) === "Europe" ? "europe" : "");
  const inRegion = (r) => shelfR === "all" || shelfRegion(r) === shelfR;
  const market = (r) => r.market || "UK";
  // the stuck filter bar shows each row as one long pill, a list like the grinder's: the choice in force, the rest inside
  // the folded menu: each row is one pill showing the current choice; a tap unfolds that row's own pills right there,
  // a tap on one picks it and folds the row again. The select stays in the page for anything that can't run this
  function fillSel(id, items, cur, on) { const el = $(id); if (!el) return;
    el.innerHTML = items.map(([v, t]) => `<option value="${v}"${v === cur ? " selected" : ""}>${esc(t)}</option>`).join("");
    el.onchange = () => { on(el.value); keepShelfTop(); };
    const row = el.closest(".opt"), chips = row && row.querySelector(".chips"); if (!row || !chips) return;
    let b = row.querySelector(".shelf-dd");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "shelf-dd"; b.setAttribute("aria-controls", chips.id); row.appendChild(b);
      b.onclick = (e) => { const open = !row.classList.contains("open"); closeShelfRows(); if (!open) return;
        row.classList.add("open"); b.setAttribute("aria-expanded", "true"); rowWait(row);
        if (e.detail === 0) { const on = chips.querySelector('[aria-pressed="true"]') || chips.querySelector("button"); if (on) on.focus(); } }; }   // keyboard: straight onto the pills
    const lbl = (items.find(([v]) => v === cur) || items[0] || [, ""])[1];
    b.textContent = lbl; b.setAttribute("aria-expanded", String(row.classList.contains("open")));
    b.setAttribute("aria-label", `${(row.querySelector(":scope > span") || {}).textContent || ""}: ${lbl}`); }
  // an unfolded row folds back by itself: after a few seconds without a pick (2 s plus 0.15 s a pill, as in My equipment),
  // or as soon as you scroll the page yourself (a finger drag or the wheel)
  let rowT = 0;
  const rowWait = (row) => { clearTimeout(rowT); const n = row.querySelectorAll(".chips button").length;
    rowT = setTimeout(() => { if (row.classList.contains("open") && !row.contains(document.activeElement)) closeShelfRows(); else if (row.classList.contains("open")) rowWait(row); }, 2000 + n * 150); };
  { const fold = (e) => { if (document.querySelector(".shelf-tools .opt.open") && !(e.target.closest && e.target.closest(".shelf-tools .opt.open"))) closeShelfRows(); };
    addEventListener("touchmove", fold, { passive: true }); addEventListener("wheel", fold, { passive: true }); }
  function closeShelfRows() { clearTimeout(rowT); document.querySelectorAll(".shelf-tools .opt.open").forEach((r) => { const c = r.querySelector(".chips"); if (c) {  } r.classList.remove("open"); const b = r.querySelector(".shelf-dd"); if (b) b.setAttribute("aria-expanded", "false"); }); }
  { const tools = document.querySelector(".shelf-tools");
    // a pill picked in an unfolded row: fold it back and keep the list starting right under the bar
    tools.addEventListener("click", (e) => { const row = e.target.closest(".opt.open"); if (row && e.target.closest(".chips button")) { setTimeout(() => { const f = document.activeElement && row.contains(document.activeElement); closeShelfRows(); if (f) { const b = row.querySelector(".shelf-dd"); if (b) b.focus(); } keepShelfTop(); }, 0); } }, true);   // capture: the row is found before the pick re-draws the pills
    document.addEventListener("click", (e) => { if (!e.target.closest(".shelf-tools .opt.open")) closeShelfRows(); }, true);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.querySelector(".shelf-tools .opt.open")) { const b = document.querySelector(".shelf-tools .opt.open .shelf-dd"); closeShelfRows(); if (b) b.focus(); } }); }
  function renderShelfR() {
    $("shelfR").innerHTML = SHELF_R.map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${shelfR === v}">${t}</button>`).join("");
    $("shelfR").querySelectorAll("button").forEach((b) => b.onclick = () => { shelfR = b.dataset.v; shelfAll = false; renderShelfR(); renderShelf(); });
    fillSel("shelfRSel", SHELF_R, shelfR, (v) => { shelfR = v; shelfAll = false; renderShelfR(); renderShelf(); });
  }
  const SHELF_F = [["all", "All"], ["natural", "Natural"], ["washed", "Washed"], ["honey", "Honey"], ["exp", "Anaerobic & co-ferment"]];
  const bucket = (p) => { p = (p || "").toLowerCase(); if (/anaerob|co-?ferment|carbonic|thermal|infus|double|yeast/.test(p)) return "exp"; if (/pulped natural/.test(p)) return "honey"; /* (21/12/2026) a pulped natural is a honey in the cup and the recipe, not a natural */ if (/natural/.test(p)) return "natural"; if (/honey/.test(p)) return "honey"; if (/washed/.test(p)) return "washed"; return "other"; };
  const procKey = (p) => { if (/wet[- ]?hulled|giling/i.test(p || "")) return "hulled"; if (/monsoon/i.test(p || "")) return "monsooned"; if (/^\s*aerobic/i.test(p || "")) return "aerobic"; if (/anaerob\w*\s+(?:fully\s+)?washed|washed\s+anaerob/i.test(p || "") && !/natural|honey/i.test(p || "")) return "anwashed"; if (/anaerob\w*\s+natural|natural\s+anaerob/i.test(p || "")) return "annatural"; if (/^\s*yeast/i.test(p || "") && !/co-?ferment|infus|thermal/i.test(p || "")) return "yeast"; if (/\b(?:red|black|dark)\s+honey/i.test(p || "")) return "honeyd"; if (/semi[- ]washed|pulped natural/i.test(p || "")) return "honey"; const b = bucket(p); if (b === "exp") return /co-?ferment|infus|thermal|yeast/i.test(p || "") ? "cofer" : "anaerobic"; return ["natural", "washed", "honey"].includes(b) ? b : (/decaf/i.test(p || "") ? "decaf" : "auto"); };
  function renderShelfF() {
    $("shelfF").innerHTML = SHELF_F.map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${shelfF === v}">${t}</button>`).join("");
    $("shelfF").querySelectorAll("button").forEach((b) => b.onclick = () => { shelfF = b.dataset.v; shelfAll = false; renderShelfF(); renderShelf(); });
    fillSel("shelfFSel", SHELF_F, shelfF, (v) => { shelfF = v; shelfAll = false; renderShelfF(); renderShelf(); });
  }
  // one dot for the origin: a blend keeps its countries together, Ethiopia / Colombia, under the first one's colour
  /* (01/12/2026) vivid, one colour per growing region: Africa and Yemen green, Central America, Mexico and the Caribbean blue,
     South America yellow, Asia and the Pacific red; the country is in the words */
  const O_REG = { africa: "#30d158", central: "#0a84ff", south: "#ffcc00", asia: "#ff3b30" };
  const oReg = (o) => /ethiopia|kenya|rwanda|burundi|uganda|tanzania|congo|malawi|zambia|zimbabwe|cameroon|yemen|madagascar|sierra|ivory|c[oô]te/i.test(o) ? "africa"
    : /guatemala|honduras|costa rica|el salvador|nicaragua|panama|mexico|jamaica|dominican|cuba|haiti|puerto|hawai/i.test(o) ? "central"
    : /colombia|brazil|peru|ecuador|bolivia|venezuela|paraguay|argentina/i.test(o) ? "south"
    : /indonesia|sumatra|java|sulawesi|bali|flores|papua|india|china|yunnan|vietnam|thailand|myanmar|laos|timor|taiwan|philippines|nepal|australia|japan/i.test(o) ? "asia" : "";
  const originTag = (origin, region) => { const os = (origin || "").split(" / ").filter(Boolean); if (!os.length) return ""; const rg = oReg(os[0]); void rg;   /* (04/12/2026) each country its own colour again (27/11), not one per region */
    return `<span class="tg oc" data-o="${esc(os[0])}"${tagAt("o", os.join(" / "))}>${os.map(esc).join(" / ")}${region && os.length === 1 ? ", " + esc(region) : ""}</span>`; };
  // every variety gets its own colour dot: the name hashed to a hue, the same colour wherever it appears
  // JARC numbers read "Ethiopian 74112"; any other bare number (an altitude read as the variety) isn't a variety
  // a variety as people write it (27/11/2026): never shouted ("YELLOW CATUACI" -> "Yellow Catuai"), shop typos mended against the
  // known names, and a month or a harvest read as the variety ("February") left out
  const VAR_WORDS = ["Catuai", "Bourbon", "Typica", "Caturra", "Castillo", "Gesha", "Geisha", "Pacamara", "Pacas", "Batian", "Heirloom", "Maragogype", "Sidra", "Catimor", "Sarchimor", "Obata", "Parainema",
    "Lempira", "Icatu", "Marsellesa", "Laurina", "Mundo", "Novo", "Yellow", "Pink", "Orange", "Purple", "Villa", "Sarchi", "Java", "Kent", "Chiroso", "Tabi", "Mokka", "Ethiopian", "Landrace", "Caturron", "Colombia", "Tekisic", "Sudan", "Rume", "Wush", "Starmaya", "Arara", "Topazio", "Acaia", "Laurina", "Ombligon", "Catucai", "Acacia", "Maragogipe", "Ruiru", "Landraces", "Batian", "Pache", "Paraiso", "Catigua", "Tupi", "Nyasaland", "Mibirizi", "Jackson", "Chiroso", "Caturra", "Bourbon"];
  const varLev = (a, b) => { const m = a.length, n = b.length; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; };
  const varBare = (w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const varWord = (w) => { if (!/^[A-Za-zÀ-ÿ]+$/.test(w)) return w; const b = varBare(w);
    if (VAR_WORDS.some((k) => varBare(k) === b)) return w === w.toUpperCase() && w.length > 2 ? w[0] + w.slice(1).toLowerCase() : w;   // a known name: only calmed if shouted, accents kept
    if (w.length < 6) return w;
    const near = VAR_WORDS.filter((k) => k.length >= 5 && varLev(varBare(k), b) === 1 && varBare(k) + "s" !== b && b + "s" !== varBare(k));
    return near.length === 1 ? near[0] : w; };   // a shop's typo ("Catuaci", "Boubon"); anything else, acronyms too (JARC, SLN), as written
  const VAR_JUNK = /^(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?:\s+(?:19|20)\d\d)?$|\bharvest\b|\bcosecha\b|\braccolto\b|\b(?:meters|metres|masl|m\.?s\.?l\.?)\b/i;
  const varName = (v) => { let t = String(v).trim(); t = t.replace(/\bsl ?-?(\d{1,2})\b/gi, "SL$1");   /* Kii's "sL24" */ if (/^74\s?\/?\d{2,3}\b/.test(t)) return "Ethiopian " + t.replace(/74\s?\/(\d)/g, "74$1"); if (/^[\d\s,.]+$/.test(t)) return "";
    t = t.split(/\s*,\s*(?!\d{3}\b)/).filter((x) => x && !VAR_JUNK.test(x)).map((x) => { const shout = /[A-Z]{3}/.test(x) && x === x.toUpperCase();   // a part all in capitals: every word calmed but the codes (JARC, SLN, IHCAFE, SL28)
        return x.split(/(\s+|-)/).map((w) => shout && /^[A-ZÀ-Ý]{3,}$/.test(w) && !/^(?:JARC|SLN|IHCAFÉ?|CCI|EAP)$/.test(w) ? varWord(w[0] + w.slice(1).toLowerCase()) : varWord(w)).join(""); }).join(", "); return t; };
  // a long list of varieties (York's Magarciy names seven) keeps the first two and says how many more, so the tag stays on its line (28/11/2026)
  const varShort = (v) => { const ps = String(v).split(/\s*,\s*|\s+(?:and|&|e)\s+/).filter(Boolean); return ps.length > 3 ? `${ps.slice(0, 2).join(", ")} +${ps.length - 2}` : v; };
  /* (01/12/2026) vivid, one colour per family: Gesha, Ethiopian landraces, the Bourbon line (Caturra, Catuai, SL28…), the Typica line
     (Maragogype, Java, Pacamara…), the hybrids (Castillo, Catimor, Batian…); anything else grey */
  const V_FAM = { gesha: "#5e5ce6", landrace: "#00c7be", bourbon: "#ff9f0a", typica: "#ac8e68", hybrid: "#a8e000" };   /* no two colours alike in one row: shape says the kind, colour the group */
  const vFam = (v) => /gei?sha/i.test(v) ? "gesha" : /heirloom|landrace|ethiopian|jarc|74\d|wush|kurume|dega|welicho|mixed ethiop/i.test(v) ? "landrace"
    : /castillo|catimor|sarchimor|colombia\b|cenicafe|parainema|marsellesa|obat[aã]|batian|ruiru|icatu|lempira|tabi|starmaya|chandragiri|hemavathi|selection ?9|sln ?9|topazio|esperanza|milenio|centroamericano|h1|anacafe|ihcaf|catuca[ií]|arara|tupi|chiroso|s795|s\.?795|sln|andung|sigarar|ateng|tim ?tim|timor|abyssinia|lini s|p88|gayo/i.test(v) ? "hybrid"
    : /bourbon|caturra|catua[ií]|pacas\b|villa sarchi|sarchi|mundo novo|sidra|sl[- ]?(?:2[89]|34|14)|nyasaland|k7|french mission|tekisic|pink|laurina|rume sudan|sudan rume|mokka|moka|caturr/i.test(v) ? "bourbon"
    : /typica|maragog|java|kent|pacamara|blue mountain|sumatra|kona|bergendal|garnica|pluma/i.test(v) ? "typica" : "";
  const varietyTag = (v0) => { const v = varShort(varName(v0) || ""); if (!v) return ""; const f = vFam(v); void f;
    /* (04/12/2026) back to 27/11: every variety its own colour, the name hashed to a hue, the same wherever it appears */
    const k = String(varName(v0) || "").toLowerCase().trim(); let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return `<span class="tg vdot" style="--vc:hsl(${h % 360} 62% 50%)"${tagAt("v", titleCase(v))}>${esc(titleCase(v))}</span>`; };
  const procTone = (p) => /decaf/i.test(p || "") ? "p-decaf" : PROC_TONE[bucket(p)];
  /* (13/12/2026) what a tag is, without a legend: the dot, square and diamond say origin, process and variety in a tooltip and to a screen reader */
  const TAG_KIND = { o: ["Origin", "Origine"], p: ["Process", "Processo"], v: ["Variety", "Varietà"] };
  const tagAt = (k, text) => { const l = `${TAG_KIND[k][LANG === "it" ? 1 : 0]}: ${String(text).replace(/<[^>]*>/g, "")}`; return ` title="${esc(l)}" aria-label="${esc(l)}"`; };
  const procTag = (text, cls) => `<span class="tg ${cls}"${tagAt("p", text)}>${text}</span>`;   // text arrives escaped, as the other tags' did
  const PROC_TONE = { natural: "p-nat", washed: "p-wash", honey: "p-honey", exp: "p-exp", other: "p-other" };
  let scanDay = "";
  const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
