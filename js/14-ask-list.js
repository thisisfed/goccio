  // ---------- How do you want your coffee today? A sentence read for what it asks: tastes, process, roast, origin, price, decaf,
  // new, a treat or a bargain, and a brewer. Nothing is sent anywhere: it's word matching in the page. The coffees are ranked,
  // best match first, not cut down to an exact match, so a loose ask never ends on an empty list. Decaf and a price cap are firm
  const ASK_INTENT = /\b(near|nearby|vicino|from|roasted|roasters?|roastery|based in|dal|dalla|dall'|torrefatto|torrefazione|something|anything|want|like|looking|fancy|i'?d|for my|for an?|under|below|less than|max|cheap|cheaper|budget|value|affordable|expensive|pricey|premium|luxury|posh|over|above|more than|treat|special|rare|fancy|splurge|light|lighter|bright|dark|darker|strong|stronger|bold|intense|medium|decaf|decaffeinated|caffeine|evening|night|new|fresh|just in|today|qualcosa|vorrei|voglio|per la mia|per il mio|sotto|meno di|economico|chiaro|leggero|scuro|forte|deca|decaffeinato|nuovo)\b/i;
  const ASK_BREWER = [[/\bv60 ?neo\b|\bneo\b/, "neo"], [/\bv-?60\b|hario/, "v60"], [/kalita|wave\b/, "kalita"], [/\bapril\b/, "april"], [/\borea\b/, "orea"], [/melitta/, "melitta"],
    [/chemex/, "chemex"], [/origami/, "origami"], [/aero ?pres+\b/, "aero"], [/french ?press|cafeti[eè]re|plunger|pressa francese/, "press"], [/cold ?brew/, "cold"],
    [/mocca ?master|technivorm/, "mocca"], [/\baiden\b/, "aiden"], [/\bmoka\b|stove ?-?top|bialetti|caffettiera|macchinetta/, "moka"], [/clever/, "clever"], [/switch/, "switch"], [/espresso machine|\be[sx]{1,2}pres{1,2}o\b/, "espresso"], [/cupping/, "cupping"]];
  const askBrewerKey = (k) => { if (BREWERS[k]) return k; const hit = Object.keys(BREWERS).find((x) => x.startsWith(k.slice(0, 4))); return hit || null; };
  // where it's roasted: "from the UK", "roasted in Amsterdam", "Dutch roasters", "from Europe". A country that grows coffee
  // (from Kenya) is the origin, unless it's said as roasted in or as roasters. Firm, like decaf: only coffees roasted there
  const ASK_PLACES = [[/(?:^| )(?:uk|u\.k\.|united kingdom|great britain|britain|british|england|english|scotland|scottish|wales|welsh|regno unito|inghilterra|inglese|britannico|scozia)(?= |$)/, { cc: "GB".split(" ") }, "the UK"],[/(?:^| )(?:ireland|irish|irlanda|irlandese)(?= |$)/, { cc: "IE".split(" ") }, "Ireland"],[/(?:^| )(?:usa|the us|the states|united states|america|american|stati uniti|americano)(?= |$)/, { cc: "US".split(" ") }, "the US"],[/(?:^| )(?:canada|canadian|canadese)(?= |$)/, { cc: "CA".split(" ") }, "Canada"],[/(?:^| )(?:germany|german|germania|tedesco)(?= |$)/, { cc: "DE".split(" ") }, "Germany"],[/(?:^| )(?:france|french|francia|francese)(?= |$)/, { cc: "FR".split(" ") }, "France"],[/(?:^| )(?:spain|spanish|spagna|spagnolo)(?= |$)/, { cc: "ES".split(" ") }, "Spain"],[/(?:^| )(?:netherlands|the netherlands|holland|dutch|olanda|paesi bassi|olandese)(?= |$)/, { cc: "NL".split(" ") }, "the Netherlands"],[/(?:^| )(?:czech republic|czechia|czech|repubblica ceca|ceco)(?= |$)/, { cc: "CZ".split(" ") }, "Czechia"],[/(?:^| )(?:sweden|swedish|svezia|svedese)(?= |$)/, { cc: "SE".split(" ") }, "Sweden"],[/(?:^| )(?:belgium|belgian|belgio|belga)(?= |$)/, { cc: "BE".split(" ") }, "Belgium"],[/(?:^| )(?:italy|italian|italia|italiano)(?= |$)/, { cc: "IT".split(" ") }, "Italy"],[/(?:^| )(?:denmark|danish|danimarca|danese)(?= |$)/, { cc: "DK".split(" ") }, "Denmark"],[/(?:^| )(?:japan|japanese|giappone|giapponese)(?= |$)/, { cc: "JP".split(" ") }, "Japan"],[/(?:^| )(?:switzerland|swiss|svizzera|svizzero)(?= |$)/, { cc: "CH".split(" ") }, "Switzerland"],[/(?:^| )(?:norway|norwegian|norvegia|norvegese)(?= |$)/, { cc: "NO".split(" ") }, "Norway"],[/(?:^| )(?:australia|australian|australiano)(?= |$)/, { cc: "AU".split(" ") }, "Australia"],[/(?:^| )(?:poland|polish|polonia|polacco)(?= |$)/, { cc: "PL".split(" ") }, "Poland"],[/(?:^| )(?:romania|romanian|rumeno)(?= |$)/, { cc: "RO".split(" ") }, "Romania"],[/(?:^| )(?:finland|finnish|finlandia|finlandese)(?= |$)/, { cc: "FI".split(" ") }, "Finland"],[/(?:^| )(?:slovakia|slovak|slovacchia)(?= |$)/, { cc: "SK".split(" ") }, "Slovakia"],[/(?:^| )(?:china|chinese|cina|cinese)(?= |$)/, { cc: "CN".split(" ") }, "China"],[/(?:^| )(?:singapore)(?= |$)/, { cc: "SG".split(" ") }, "Singapore"],[/(?:^| )(?:austria|austrian|austriaco)(?= |$)/, { cc: "AT".split(" ") }, "Austria"],[/(?:^| )(?:portugal|portuguese|portogallo|portoghese)(?= |$)/, { cc: "PT".split(" ") }, "Portugal"],[/(?:^| )(?:new zealand|nuova zelanda)(?= |$)/, { cc: "NZ".split(" ") }, "New Zealand"],[/(?:^| )(?:greece|greek|grecia|greco)(?= |$)/, { cc: "GR".split(" ") }, "Greece"],[/(?:^| )(?:nordic|nordics|scandinavia|scandinavian|scandi|nordico|scandinavo)(?= |$)/, { cc: "DK SE NO FI IS".split(" ") }, "the Nordics"],[/(?:^| )(?:europe|european|the eu|eu|europa|europeo)(?= |$)/, { reg: "europe ukie".split(" ") }, "Europe"],[/(?:^| )(?:north america|nord america)(?= |$)/, { reg: "na".split(" ") }, "North America"],[/(?:^| )(?:asia|asian|asiatico)(?= |$)/, { reg: "asia".split(" ") }, "Asia"],[/(?:^| )(?:oceania)(?= |$)/, { reg: "oceania".split(" ") }, "Australia / New Zealand"]];
  let askCities = null, askCitiesN = -1;
  const askCityList = () => { if (askCities && askCitiesN === shelf.length) return askCities; const m = new Map();
    shelf.forEach((r) => { const c = String(r.roaster_city || "").trim(); if (c.length >= 4) m.set(c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), c); });
    askCitiesN = shelf.length; return (askCities = [...m].sort((a, b) => b[0].length - a[0].length)); };
  const askPlaceFit = (pl) => (r) => pl.near ? pl.near.has(String(r.roaster_city || "").trim() + "|" + (r.roaster_country || "GB")) : pl.cc ? pl.cc.includes(r.roaster_country || "GB") : pl.reg ? pl.reg.includes(shelfRegion(r))
    : String(r.roaster_city || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === pl.city;
  const ASK_DEMONYM = { Ethiopia: ["etiope", "etiopi"], Kenya: ["keniano", "keniota", "keniani"], Colombia: ["colombiano", "colombiani"], Brazil: ["brasile", "brasiliano", "brasiliani"], Peru: ["peruvian", "perù", "peruviano", "peruviani"],
    Guatemala: ["guatemalan", "guatemalteco"], Honduras: ["honduran", "honduregno"], "El Salvador": ["salvadoran", "salvadorian", "salvadoregno"], "Costa Rica": ["costa rican", "costaricano"], Panama: ["panamanian", "panamense"],
    Nicaragua: ["nicaraguan", "nicaraguense"], Mexico: ["mexican", "messico", "messicano"], Rwanda: ["rwandese", "ruandese"], Burundi: ["burundian", "burundese"], Uganda: ["ugandese"], Tanzania: ["tanzaniano"], Yemen: ["yemeni", "yemenita"],
    Indonesia: ["indonesian", "indonesiano", "sumatran"], Ecuador: ["ecuadorian", "ecuadoriano"], Bolivia: ["boliviano"], "DR Congo": ["congolese"], China: ["chinese", "cina", "cinese"], India: ["indian", "indiano"],
    Myanmar: ["burmese", "birmania", "birmano"], Thailand: ["thai", "tailandia", "thailandese"], Vietnam: ["vietnamese", "vietnamita"], Jamaica: ["jamaican", "giamaica", "giamaicano"], Hawaii: ["hawaiian"] };
  function readAsk(raw) {
    const it = LANG === "it", q = " " + raw.toLowerCase().replace(/[“”"]/g, " ").replace(/\b(dall|dell|nell|sull|all|l|d|un)['’]/g, "$1 ").replace(/\s+/g, " ") + " ";
    const want = { tastes: [], proc: null, roast: null, lands: [], max: null, decaf: false, nodecaf: false, fresh: false, treat: false, cheap: false, brewer: null, filter: null, words: [] };
    const used = new Set(), use = (re) => { const m = q.match(re); if (m) [...q.matchAll(new RegExp(re.source, "g"))].forEach((x) => x[0].trim().split(" ").forEach((w) => used.add(w))); return m; };
    // a range: "£10 to £15", "£15–£20", "between £20 and £30", "tra 10 e 15 €" (27/11/2026)
    const pr = use(/(?:between|tra|fra)?\s*[£€$]\s*(\d+(?:[.,]\d+)?)\s*(?:-|–|—|to|and|e|a)\s*[£€$]?\s*(\d+(?:[.,]\d+)?)/);
    if (pr) { want.min = parseFloat(pr[1].replace(",", ".")); want.max = parseFloat(pr[2].replace(",", ".")); }
    // price: under £15, below 20, less than €12, max 15, sotto i 15 €
    const pm = !pr && use(/(?:under|below|less than|max(?:imum)?|up to|no more than|sotto(?: i)?|meno di|massimo)\s*[£€$]?\s*(\d+(?:[.,]\d+)?)\s*(?:£|€|\$|quid|pounds?|euros?|eur|gbp)?/);
    if (pm) want.max = parseFloat(pm[1].replace(",", "."));
    // over £20, more than 25, at least 30, sopra i 20 €
    const pn = !pr && use(/(?:over|above|more than|at least|min(?:imum)?|from|sopra(?: i)?|più di|almeno)\s*[£€$]\s*(\d+(?:[.,]\d+)?)|(?:over|above|more than|at least|sopra(?: i)?|più di|almeno)\s*(\d+(?:[.,]\d+)?)\s*(?:£|€|\$|quid|pounds?|euros?|eur|gbp)?/);
    if (pn) want.min = parseFloat((pn[1] || pn[2]).replace(",", "."));
    if (use(/\b(expensive|pricey|pricy|premium|luxury|luxurious|high[- ]end|posh|costly|dear|caro|costoso|costosi|lusso)\b/)) want.dear = true;
    if (use(/\b(cheap|cheaper|budget|value|affordable|inexpensive|bargain|economic[oa]|economico|poco)\b/)) want.cheap = true;
    if (use(/\b(treat|special|rare|fancy|splurge|competition|auction|top lot|best of|speciale|raro|regalo)\b/)) want.treat = true;
    if (use(/\b(no decaf|not decaf|with caffeine|caffeinated|full caf)\b/)) want.nodecaf = true;
    else if (use(/\b(decaf|decaffeinated|no caffeine|caffeine[- ]free|deca|decaffeinato|senza caffeina)\b/)) want.decaf = true;
    if (use(/\b(new|newest|fresh|freshest|just in|latest|nuov[oi]|appena arrivat[oi])\b/)) want.fresh = true;
    if (use(/\b(very light|lightest)\b/)) want.roast = "vlight";
    else if (use(/\b(light|lighter|bright|brighter|delicate|chiar[oa]|leggero)\b/)) want.roast = "light";
    else if (use(/\b(dark|darker|strong|stronger|bold|intense|robust|scur[oa]|forte|intenso)\b/)) want.roast = "dark";
    else if (use(/\b(medium|balanced|middle|medio|equilibrato)\b/)) want.roast = "medium";
    if (use(/\b(anaerobic|anaerobic[oaie]|co-?ferment(?:ed)?|co-?fermentat[oaie]|experimental|funky|wild|infused|thermal shock|sperimental[ei])\b/)) want.proc = "exp";
    else if (use(/\b(natural|naturals|dry process(?:ed)?|natural[ei])\b/)) want.proc = "natural";
    else if (use(/\b(washed|wet process(?:ed)?|clean|lavat[oaie])\b/)) want.proc = "washed";
    else if (use(/\b(honey|miele)\b/)) want.proc = "honey";
    if (use(/\b(for espresso|espresso roast)\b/)) want.filter = "espresso"; else if (use(/\b(for filter|filter roast|pour ?over|filtro)\b/)) want.filter = "filter";
    for (const [re, k] of ASK_BREWER) { if (use(new RegExp(re.source))) { want.brewer = askBrewerKey(k); if (k === "espresso" && !want.filter) want.filter = "espresso"; break; } }
    want.places = [];
    // a city by its Italian name (Londra, Parigi, Copenaghen) is the same city (28/11/2026)
    const IT_CITY = { londra: "london", parigi: "paris", berlino: "berlin", copenaghen: "copenhagen", lisbona: "lisbon", barcellona: "barcelona", edimburgo: "edinburgh", stoccolma: "stockholm", praga: "prague", amburgo: "hamburg", varsavia: "warsaw", atene: "athens", dublino: "dublin", zurigo: "zurich", ginevra: "geneva", anversa: "antwerp" };
    { const plain = " " + q.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}\s'.-]/gu, " ").replace(/\s+/g, " ").trim().replace(/\b(londra|parigi|berlino|copenaghen|lisbona|barcellona|edimburgo|stoccolma|praga|amburgo|varsavia|atene|dublino|zurigo|ginevra|anversa)\b/g, (m) => { used.add(m); return IT_CITY[m]; }) + " ";
      let grows = {}; try { grows = V.country; } catch (e) {}
      const growing = (t) => Object.values(grows).flat().includes(t);
      const take = (name, pl, label) => { const said = new RegExp(`(?:roasted|roaster|roasters|roastery|roasteries|based|torrefatto|torrefazione|torrefazioni) (?:in |a |di |from )?(?:the )?${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?= )| ${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} (?:roasters?|roastery|roasteries)(?= )`).test(plain);
        const from = new RegExp(`(?:from|in|out of|da|dal|dalla|dall|di|a) (?:the )?${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?= )`).test(plain);
        if (growing(name) && !said) return false;   // from Kenya: the coffee's origin
        if (!said && !from && !pl.cc && !pl.reg) return false;   // a city on its own could be a coffee's name: needs from / in
        want.places.push({ ...pl, label }); name.split(" ").forEach((w) => used.add(w)); return true; };
      ASK_PLACES.forEach(([re, pl, label]) => { const m = plain.match(re); if (m) take(m[0].trim(), pl, label); });
      askCityList().forEach(([k, c]) => { if (want.places.some((x) => x.city === k)) return; if (plain.includes(" " + k + " ")) take(k, { city: k }, c); }); }
    // near you / near me: the roasters within reach of where the phone says you are (Near you, 27/11/2026). Asked for once, kept in the page only
    if (window.NEAR && use(/\b(near (?:you|me)|nearby|close to me|vicino a (?:te|me)|qui vicino)\b/)) want.places.push({ near: window.NEAR.set, dist: window.NEAR.dist, label: "" });
    // a roaster by name (from Square Mile, La Cabra): only theirs
    want.roasters = [];
    { const plain = " " + q.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}\s&'-]/gu, " ").replace(/\s+/g, " ").trim() + " ";
      let grow = []; try { grow = Object.values(V.country).flat(); } catch (e) {}
      // a short name that is also a place, a country that grows coffee or a taste (Colombia Coffee Roasters, Nordic Roasting Co) needs its full name
      const generic = (k, name) => k.split(" ").length === 1 && k !== roNorm(name) && (grow.includes(k) || ASK_PLACES.some(([re]) => re.test(" " + k + " ")) || tasteWords(k) || used.has(k));
      // a one-word name (Process, Rose) is also an everyday word: it counts said as a roaster (from Rose, by Process) or on its own
      const asRoaster = (k) => k.includes(" ") || plain.trim() === k || new RegExp(`(?:from|by|at|da|di) ${k}(?= )| ${k} (?:roastery|roasters?|coffee)(?= )`).test(plain);
      askRoasterList().forEach(([k, name]) => { if (generic(k, name) || !asRoaster(k)) return; if (plain.includes(" " + k + " ") && !k.split(" ").some((w) => used.has(w) && !/^(the|and|&)$/.test(w)) && !want.roasters.some((x) => x.k.includes(k))) { want.roasters.push({ k, name }); k.split(" ").forEach((w) => used.add(w)); } }); }
    let lands = {}; try { lands = V.country; } catch (e) {}
    // the people's word too: Rwandan, Bolivian (Rwanda + n)
    Object.entries(lands).forEach(([name, ts]) => { if (/a$/.test(ts[0]) && ts.some((t) => q.includes(" " + t + "n ") || q.includes(" " + t + "n,"))) { want.lands.push(name); ts.forEach((t) => { used.add(t); used.add(t + "n"); }); } });
    Object.entries(lands).forEach(([name, ts]) => { if (want.lands.includes(name)) return; if (ts.some((t) => !used.has(t) && q.includes(" " + t + " ") || q.includes(" " + t + ","))) { want.lands.push(name); ts.forEach((t) => used.add(t)); } });
    // the people's word where it isn't the country plus n (Peruvian, Honduran), the Italian ones (etiope, brasiliano) and Italy's own
    // names for the countries (Brasile, Messico): "un naturale etiope" found a coffee from Peru (28/11/2026)
    Object.entries(ASK_DEMONYM).forEach(([name, ts]) => { if (want.lands.includes(name)) return; if (ts.some((t) => q.includes(" " + t + " ") || q.includes(" " + t + ","))) { want.lands.push(name); ts.forEach((t) => t.split(" ").forEach((w) => used.add(w))); } });
    // tastes: a family (fruity) or a note word that some coffee's notes really have (peach, jasmine)
    const words = q.replace(/[^\p{L}\p{N}\s'-]/gu, " ").split(/\s+/).filter(Boolean).map((w) => w === "geisha" ? "gesha" : w);
    const STOP = /^(recommend|recommendation|suggest|suggestion|show|pick|choose|need|try|any|got|have|you|your|right|now|currently|one|ones|consiglia|consigliami|suggerisci|mostrami|as|good|nice|great|lovely|tasty|morning|afternoon|evening|night|tonight|weekend|sunday|breakfast|after|dinner|lunch|i|i'?d|id|im|a|an|the|and|or|with|some|something|anything|that|which|is|are|be|for|my|me|today|please|want|like|looking|love|would|could|can|get|give|find|cup|coffee|coffees|bag|bean|beans|brew|brewer|of|to|in|on|not|too|very|really|bit|little|more|less|but|e|o|un|una|uno|il|la|lo|per|mio|mia|con|di|da|del|della|qualcosa|vorrei|voglio|caffè|caffe|oggi|che|sia|ma|non|molto|poco|più|meno|tasting|taste|tastes|notes?|roast|roasted|roaster|roasters|roastery|roasteries|based|dal|dalla|dall|torrefatto|torrefazione|process|processed|machine|maker|pour|over|under|below|than|max|up|no|from|origin|country|one|ones|it|trovami|dammi|cerco|avete|hai|c'?[eè]|ce|ne|adoro|amo|mi|piace|piacciono|preferisco|buon|buono|buona|buoni|qualche|gli|le|dei|delle|degli|tipo|provare|assaggiare|suggeriscimi|consigliatemi|uno|ho|sono|nuovo|nuova)$/;   /* (03/12/2026) the Italian ways of asking are not a coffee's name: "trovami un caffè naturale" */
    const allNotes = askNoteWords();
    words.forEach((w) => { if (STOP.test(w) || used.has(w) || /^\d/.test(w)) return;
      const fam = tasteWords(w); if (fam) { want.tastes.push({ w, list: fam }); return; }
      const stem = w.length > 4 ? w.replace(/(ies|y|s)$/, "") : w;
      if (stem.length >= 3 && allNotes.has(stem)) { want.tastes.push({ w, list: [stem], hay: true }); return; }
      if ([...used].some((u) => u.split(" ").includes(w))) return;
      want.words.push(w); });
    return want;
  }
  // the dearest quarter, by price per 100 g
  let askDear = null, askDearN = -1;
  const askDearCut = () => { if (askDear != null && askDearN === shelf.length) return askDear; const v = shelf.map((r) => r._p100).filter((x) => x != null && x >= 2).sort((a, b) => a - b);
    askDearN = shelf.length; return (askDear = v.length ? v[Math.floor(v.length * 0.75)] : Infinity); };
  let askRo = null, askRoN = -1;
  const roNorm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}\s&'-]/gu, " ").replace(/\s+/g, " ").trim();
  // every roaster's name, and the name without Coffee / Roasters / Co on the end (Square Mile Coffee Roasters: square mile), longest first
  const askRoasterList = () => { if (askRo && askRoN === shelf.length) return askRo; const m = new Map();
    shelf.forEach((r) => { const n = roNorm(r.roaster); if (!n) return; const short = n.replace(/\s+(coffee|coffees|roasters?|roastery|roasting|company|co|ltd|and|&)(\s+(coffee|roasters?|roastery|roasting|company|co|ltd))*$/g, "").trim();
      [n, short].forEach((k) => { if (k.length >= 4 && !/^(coffee|roasters?|roastery|the coffee|origin|new|light|dark|natural|washed|honey|decaf|special|best|good|fresh)$/.test(k)) m.set(k, r.roaster); }); });
    askRoN = shelf.length; return (askRo = [...m].sort((a, b) => b[0].length - a[0].length)); };
  let askNotesSet = null, askNotesN = -1;
  function askNoteWords() {
    if (askNotesSet && askNotesN === shelf.length) return askNotesSet;
    const s = new Set(); shelf.forEach((r) => tasteText(r).split(/[^\p{L}]+/u).forEach((w) => { if (w.length >= 3) { s.add(w); if (w.length > 4) s.add(w.replace(/(ies|y|s)$/, "")); } }));
    askNotesN = shelf.length; return (askNotesSet = s);
  }
  // is it an ask (a sentence with a want in it) rather than a plain search? A roaster's name or "ethiopia floral" stays a search
  const isAsk = (q) => { if (ASK_INTENT.test(q) || /[£€$]\s*\d+(?:[.,]\d+)?\s*(?:-|–|—|to|and|e|a)\s*[£€$]?\s*\d/i.test(q) || q.split(/\s+/).length >= 4 || ASK_BREWER.some(([re]) => re.test(q))) return true; if (!/[\s,]/.test(q.trim())) return false;
    const w = readAsk(q); return [w.tastes.length, w.proc, w.roast, w.lands.length, (w.places || []).length, (w.roasters || []).length, w.decaf, w.brewer].filter(Boolean).length >= 2; };
  const roastRank = (r) => { const k = r.roast && ROAST[r.roast] ? r.roast : r.roast_level === "dark" ? "dark" : r.roast_level === "medium-dark" ? "mdark" : r.roast_level === "medium" ? "medium" : r.roast_level === "light" ? "light" : "";
    return { vlight: 0, light: 1, medium: 2, mdark: 3, dark: 4 }[k]; };
  // the price of the bag in pounds, for "under £15"
  // a bag's price in pounds, worked out exactly as its Buy pill shows it (27/11/2026: "over £100" let through 125 kr bags, read as £125)
  const bagGBP = (r) => { const own = String(r.price || "").replace(/^From\s+/i, ""), ccy = ccyOf(r), n0 = priceNum(own), k0 = GBP_PER[ccy];
    if (/£/.test(own)) return n0 || null;
    if (ccy === "GBP") return /kr|€|\$|chf|zł|kč|¥|eur|sek|dkk|nok|usd|czk|pln|vnd|₫|jpy|aud|cad|nzd|sgd|myr|krw|₩|\brp\b|idr|thb|฿/i.test(own) ? null : n0 && n0 < 1000 ? n0 : null;   // a price in another money the shop's currency doesn't say: no guess
    const g = r._p100 != null && r.bag_g ? r._p100 * r.bag_g / 100 : n0 && k0 ? n0 * k0 : null; return g != null && g < 1000 ? g : null; };   // a bag over £1,000 is a misread price, not a bag
  /* (06/12/2026) first-visit pass: "fruity v60" gave 25,327 of 33,644 coffees, which reads as a search that doesn't filter: one apple beside
     chocolate and brown sugar counted as fruity. A taste family that more than half of all coffees have a touch of (fruit, today) asks for
     more: at least half of the coffee's own notes must be of that family. The other families (floral, nutty, chocolatey) stay as they were */
  const askBroadSeen = new Map();
  const askBroad = (t) => { if (t.hay) return false; const k = t.list.join(" ") + "|" + shelf.length; if (askBroadSeen.has(k)) return askBroadSeen.get(k);
    let n = 0; shelf.forEach((r) => { const tx = tasteText(r); if (t.list.some((w) => tx.includes(w))) n++; }); const v = n > shelf.length / 2; askBroadSeen.set(k, v); return v; };
  function askScore(want) {
    const W = { taste: 3, proc: 2, roast: 2, land: 2.5, word: 2.5, fresh: 1, treat: 1.5, cheap: 1.5, filter: 1 };
    return (r) => {
      if (want.decaf && !isDecaf(r)) return 0;
      if (want.places.length && !want.places.some((pl) => askPlaceFit(pl)(r))) return 0;
      if (want.roasters.length && !want.roasters.some((x) => x.name === r.roaster)) return 0;
      if (want.nodecaf && isDecaf(r)) return 0;
      if (want.min != null) { const p = bagGBP(r); if (p == null || p < want.min) return 0; }
      if (want.max != null) { const p = bagGBP(r); if (p == null || p > want.max * (LANG === "it" || /€/.test(String(r.price)) ? 1 : 1)) return 0; }
      let s = 0.01, asked = 0;
      const notes = tasteText(r); let bonus = 0;
      const own = [r.name, r.origin, r.region, r.variety, r.process].join(" ").toLowerCase().replace(/geisha/g, "gesha");
      want.tastes.forEach((t) => { asked += W.taste; if (t.list.some((w) => notes.includes(w) || (t.hay && own.includes(w)))) {
        const ns = Array.isArray(r.notes) ? r.notes : [], share = ns.length ? ns.filter((n) => t.list.some((w) => String(n).toLowerCase().includes(w))).length / ns.length : 0;
        if (ns.length && share < 0.5 && askBroad(t)) return;   // (06/12/2026) "fruity" must mean fruity: see askBroad
        s += W.taste;
        // the more of its notes fit the taste, the higher it sits: all fruit beats one plum beside chocolate and walnut
        if (ns.length) bonus += W.taste * 0.2 * share; } });
      if (want.proc) { asked += W.proc; const b = bucket(r.process); if (b === want.proc) s += W.proc; }
      if (want.roast) { asked += W.roast; const rr = roastRank(r), aim = { vlight: 0, light: 1, medium: 2, dark: 3.5 }[want.roast];
        if (rr != null) s += Math.max(0, W.roast - Math.abs(rr - aim) * 0.9); else if (want.roast !== "dark" && r.roast_for !== "espresso") s += W.roast * 0.3; }
      if (want.lands.length) { asked += W.land; if (want.lands.some((l) => (r.origin || "").toLowerCase().includes(l.toLowerCase()))) s += W.land; }
      if (want.words.length) { const hay = [r.roaster, r.roaster_city, r.name, r.origin, r.region, r.variety, r.process].join(" ").toLowerCase();
        want.words.forEach((w) => { asked += W.word; if (hay.includes(w) || (/^ge?i?sha$/.test(w) && /ge?i?sha/.test(hay)) || fzHas(hay, w)) s += W.word; }); }
      if (want.filter) { asked += W.filter; if (want.filter === "espresso" ? r.roast_for === "espresso" || r.roast_for === "omni" : r.roast_for !== "espresso") s += W.filter; }
      if (want.fresh) { asked += W.fresh; if (r.just_in) s += W.fresh; else if (r.new) s += W.fresh / 2; }
      if (want.treat) { asked += W.treat; if (isTopLot(r)) s += W.treat; }
      if (want.cheap) { asked += W.cheap; if (isValue(r)) s += W.cheap; }
      if (want.dear) { asked += W.cheap; if (isTopLot(r) || (r._p100 != null && r._p100 >= askDearCut())) s += W.cheap; }
      if (asked && s < asked * 0.66) return 0;   // asked for two things: both; for more, most of them
      return s + bonus;   // the bonus only orders what already fits
    };
  }
  // for the tests only (?scantest): how an ask is read, and how many coffees fit it
  if (/[?&]scantest\b/.test(location.search)) window.__ask = (q) => { const w = readAsk(q), sc = askScore(w), pool = shelf.filter((r) => sc(r) > 0);
    return { lands: w.lands, proc: w.proc, places: (w.places || []).map((p) => p.label || p.city || "near"), decaf: w.decaf, roasters: (w.roasters || []).map((x) => x.name), words: w.words, tastes: w.tastes.map((t) => t.w), n: pool.length, half: pool.filter((r) => HALFCAF_RX.test(r.name || "")).length, decafs: shelf.filter(isDecaf).length }; };
  // what the ask was read as, in a line under the menu
  
  
  // the card: two or three of the roaster's tasting notes (words you searched for lit), and the price with the bag's weight and
  // the price per 100 g, which is a plain link to the shop; Save is an icon beside Brew
  const BAG_ICO = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h8v12l-4-3-4 3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  const cardHits = () => { const w = []; if (askWant) { askWant.tastes.forEach((t) => w.push(...t.list)); }
    else { const q = ($("shelfQ").value || "").trim().toLowerCase(); if (q) q.split(/\s*,\s*|\s+/).filter((x) => x.length > 2).forEach((x) => { const f = tasteWords(x); w.push(...(f || ["\u0001" + (x.length > 4 ? x.replace(/(ies|y|s)$/, "") : x)])); }); }
    return w.filter((x) => x.replace("\u0001", "").length > 2); };
  // no notes from the roaster: the origin's typical ones, in grey and labelled so, as in What to expect
  const DEMONYM = { Ethiopia: "Ethiopian", Kenya: "Kenyan", Colombia: "Colombian", Brazil: "Brazilian", Peru: "Peruvian", Guatemala: "Guatemalan", Honduras: "Honduran",
    "El Salvador": "Salvadoran", "Costa Rica": "Costa Rican", Panama: "Panamanian", Nicaragua: "Nicaraguan", Mexico: "Mexican", Rwanda: "Rwandan", Burundi: "Burundian",
    Uganda: "Ugandan", Tanzania: "Tanzanian", Yemen: "Yemeni", Indonesia: "Indonesian", Ecuador: "Ecuadorian", Bolivia: "Bolivian", India: "Indian", China: "Chinese",
    "Papua New Guinea": "Papua New Guinean", "DR Congo": "Congolese", Myanmar: "Burmese", Thailand: "Thai", Vietnam: "Vietnamese", Taiwan: "Taiwanese", Malawi: "Malawian",
    Zambia: "Zambian", Jamaica: "Jamaican", "Dominican Republic": "Dominican", Laos: "Lao", Nepal: "Nepali", Philippines: "Filipino", Hawaii: "Hawaiian", Cuba: "Cuban", Haiti: "Haitian" };
  // (29/11/2026) no notes from the roaster: nothing at all, never a guess from the origin ("Typical for a Kenyan coffee…" is gone)
  const cardTypical = (r) => { if (true) return ""; const o = ORIGIN_NOTES[(r.origin || "").split(" / ")[0]]; if (!o || / \/ /.test(r.origin || "")) return "";
    const b = bucket(r.process), k = b === "exp" ? (/anaerob/i.test(r.process || "") ? "anaerobic" : "") : b === "other" ? "" : b;
    const ns = (o[k] || o._ || []).slice(0, 3); if (!ns.length) return "";
    const proc = k ? (b === "exp" ? "anaerobic" : b) : "", it = LANG === "it";
    const dm = DEMONYM[r.origin], what = dm ? `${proc ? proc + " " : ""}${dm} coffee` : `${proc ? proc + " " : ""}coffee from ${r.origin}`;
    const head = it ? `Tipico di un ${proc ? proc + " " : ""}${r.origin}` : `Typical for ${/^[aeiou]/i.test(what) ? "an" : "a"} ${what}`;
    const list = ns.length > 1 ? ns.slice(0, -1).join(", ") + " and " + ns[ns.length - 1] : ns[0];
    return `<p class="c-notes c-typ">${esc(head)}: ${esc(list)}</p>`; };
  // a note as the roaster wrote it, tidied: stray brackets, stars and dashes at either end go ("Vanilla[" reads Vanilla)
  const noteClean = (n) => String(n).replace(/^[\s\[\](){}*•·|:;,.\-–—"'“”]+|[\s\[\](){}*•·|:;,.\-–—"'“”]+$/g, "").replace(/\s{2,}/g, " ");
  // never shown as a taste: page markup the scanner once kept (an image's address, a tag) and a brew guide's headings (Ratios, dose, bloom)
  const NOTE_SENT = /(?:^(?:group|profile)_|vc_column|^order$|^journal$|^(?:corp|aciditate)\s)|(?:^|[^\p{L}])(?:instagram|facebook|blog|twitter|tiktok|newsletter|jetzt|erleben|convinced|apparent|imagine|create|für|ihren?|ihre|lieben|liebt|perfekt|unsere?[rsn]?|dieser?|dieses|wird|werden|sind|kaffee|viel|wenig|klassisch|blend|perfect for|for those|who loves?|if you like)(?![\p{L}])/iu, NOTE_BADGE = /^(?:new|new in|new arrival|just landed|sold out|out of stock|sale|on sale|best ?seller|limited(?: edition)?|pre-?order|back in stock)!?$/i, NOTE_JUNK = /[<>]|=\s*["'“”]|https?:|\/\/|\.(?:png|jpe?g|gif|svg|webp|avif)\b|\b\d{2,4}w\b|\bsizes=|\bsrcset\b|(?:^|[^\p{L}])(?:acid\p{L}*|acidez|aciditeit|aciditè|acidité|säure\p{L}*|syre|syrlighet|happamuu\p{L}*|sweetness|dulzor|body|cuerpo|corpo|körper|mouthfeel|balanced?|equilibrad[oa]s?|según|ficha|een|mooie|fijne|intensidad)(?![\p{L}])/iu   /* (01/12/2026) how a cup feels is not a note: "Acidez fina", "Sweetness and acidity" */, NOTE_BREW = /^(?:ratios?|brew(?:ing)? ratios?|dos(?:e|es|age)|bloom(?:ing)?|grind(?: size)?|water(?: temp(?:erature)?)?|temp(?:erature)?|yield|recipe|pours?|time|timings?|method|agitation|siebtr[äa]ger(?:maschine)?|vollautomat|herdkocher|herdkanne|handfilter|filter(?:kaffee)?maschine|french ?press|pour[- ]?over|aero ?press|kaffeekapseln|kapseln|lungo|direkt vom ursprung|deutschland|germany)$/i;
  // the roaster's own notes, cleaned, as the card shows them (shared by the big line and the small one)
  /* Drop (28/11/2026): one coffee Goccio picks for the day, and why. From the last days' arrivals: a single origin with its notes, process and
     origin named, scored on what makes a coffee worth trying (a rare variety or process, the roaster's own recipe, a fair price, concrete notes).
     The same pick all day for everyone, changing with the date */
  const SEASON_Q = /^(?:christmas|xmas|natale|natalizi[oe])$/i, SEASON_NAME = XMAS_RX;
  const DROP_Q = /^(?:rare today|raro di oggi|rare find|rarit[aà]|daily rare|raro del giorno|rare|rari|raro|reserve™?|riserva™?|assaggio™?|goccio'?s drop|drop|goccia|la goccia di goccio)$/i;   /* the daily pick, the rarest coffee on the list: Rare (Rari in Italian) since 04/12/2026, Reserve™ before; the old words still find it */
  let dropCache = null;
  /* (11/12/2026) the day's rare pick is worked out while the page is idle, not on the first tap of the search bar (~40 ms) */
  { const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 8000 }) : setTimeout(f, 200)); const warmDrop = () => { try { const H0 = document.documentElement; if (typeof shelf !== "undefined" && Array.isArray(shelf) && shelf.length > 1000 && typeof goccioDrop === "function" && !H0.classList.contains("gd-open") && !H0.classList.contains("brew-here")) { goccioDrop(); try { window.__fyInfo && window.__fyInfo(); } catch (e) {} } else setTimeout(() => idle(warmDrop), 2000); } catch (e) {} }; setTimeout(() => idle(warmDrop), 2200); }
  const goccioDrop = () => { const t = new Date(), day = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
    if (dropCache && dropCache.day === day && dropCache.n === shelf.length) return dropCache;
    // always something out there (28/11/2026): the wildest of the last days, a rare variety, a strange process or a far-off origin, before a merely good one
    const it = LANG === "it", RARE_V = /\b(gesha|geisha|sidra|pink bourbon|wush ?wush|laurina|eugenioides|pacamara|java|maragogyp?e|typica mejorado|mejorado|chiroso|ombligon|caturra rosado|bourbon aji|tabi|mokka|moka|bourbon pointu|laurina|rume sudan|sudan rume|batian|ethiosar|liberica|excelsa|stenophylla)\b/i,
      RARE_P = /anaerob|anoxic|carbonic|maceration|co-?ferment|infused|thermal|yeast|koji|mosto|lactic|double|wine|barrel|black honey|purple honey|cold ferment|frozen|nitro|fruit ferment|cinnamon|cascara ferment/i,
      RARE_O = /\b(yemen|bolivia|hawaii|galapagos|galápagos|st\.? helena|saint helena|jamaica|myanmar|taiwan|thailand|china|nepal|vietnam|laos|philippines|zambia|malawi|congo|drc|haiti|cuba|réunion|reunion|timor)\b/i, conc = (r) => noteList(r).filter((n) => !/^(sweet|juicy|clean|bright|balanced|complex|smooth|rich|delicate|tart|floral|fruity)$/i.test(String(n).trim()));
    const recent = (k) => { const c = new Date(); c.setDate(c.getDate() - k); return `${c.getFullYear()}-${String(c.getMonth() + 1).padStart(2, "0")}-${String(c.getDate()).padStart(2, "0")}`; };
    const ok = (r, k) => String(r.found || "") >= recent(k) && r.origin && !/[\/,&+]| and /.test(String(r.origin)) && r.process && !isDecaf(r) && !/\bblend\b/i.test(r.name || "") && conc(r).length >= 2 && r.url;
    const wild = (r) => (RARE_V.test(r.variety || "") ? 2 : 0) + (RARE_P.test(r.process || "") ? 2 : 0) + (RARE_O.test(r.origin || "") ? 1.5 : 0);
    // today's arrivals first (29/11/2026: "Today's drop is a coffee from yesterday"): one of them when today brought anything out of the ordinary,
    // else the last days' as before
    /* (02/12/2026) "pick the coolest one, maybe it doesn't have to be from today's coffees": the whole list is the pool now; a new arrival only gets a small head start */
    /* (04/12/2026) "for Rare update the pick with one of today's coffees, it still picks yesterday's one": today's arrivals are the pool;
       only a day with none to pick from falls back to the last three days, then to the whole list */
    const live = (r) => !r.sold_out && !r.shop_closed;
    let pool = shelf.filter((r) => ok(r, 0) && live(r)); if (!pool.length) pool = shelf.filter((r) => ok(r, 3) && live(r)); if (!pool.length) pool = shelf.filter((r) => ok(r, 100000) && live(r)); if (!pool.length) return null;
    { const w2 = pool.filter((r) => wild(r) >= 3.5), w1 = pool.filter((r) => wild(r) >= 2); pool = w2.length >= 2 ? w2 : w1.length ? w1 : pool; }   // the wildest there is: two oddities beat one, one beats none
    const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
    const p250 = (r) => r._p100 != null ? r._p100 * 2.5 : null;
    const score = (r) => wild(r) * 0.5 + (r.roaster_recipe ? 0.6 : 0) + Math.min(conc(r).length, 4) * 0.3
      + (String(r.found || "") >= recent(3) ? 0.5 : 0) + (Array.isArray(r.altitude) && Math.min(...r.altitude) >= 2000 ? 0.4 : 0)
      + (p250(r) != null && p250(r) > 30 ? 0.6 : 0) + hash(day + r.url) * 3.2;   // a dear lot is usually the strange one (an auction Gesha); the date's share keeps it changing   // the date's share keeps it changing day to day
    const r = pool.map((x) => [score(x), x]).sort((a, b) => b[0] - a[0])[0][1];
    // why, in Goccio's words: what it is, then what made it stand out
    const ns = conc(r).slice(0, 3).map((n) => String(n).toLowerCase()), and = it ? " e " : " and ", nl = ns.length > 1 ? ns.slice(0, -1).join(", ") + and + ns[ns.length - 1] : ns[0];
    const why = [], pr = p250(r);
    // said plainly, no brackets: "picked for a rare Pacamara and a co-fermented process" (28/11/2026)
    const vName = String(r.variety || "").split(/,|\s+(?:and|&|e)\s+/)[0].trim(), pName = String(r.process || "").toLowerCase();
    if (RARE_V.test(r.variety || "")) why.push(it ? `un raro ${vName}` : `a rare ${vName}`);
    if (RARE_P.test(r.process || "")) why.push(it ? `un processo ${pName}` : `${/^[aeiou]/.test(pName) ? "an" : "a"} ${pName} process`);
    if (RARE_O.test(r.origin || "")) why.push(it ? `un'origine rara, ${r.origin}` : `a rare origin, ${r.origin}`);
    if (!why.length && r.roaster_recipe) why.push(it ? "la torrefazione dà la sua ricetta" : "its roaster shares their own recipe");
    if (!why.length && pr != null && pr <= 16) why.push(it ? "un prezzo onesto" : "a fair price");
    if (!why.length) why.push(it ? "note chiare e un'origine ben raccontata" : "clear notes and a well-told origin");
    const wl = why.length > 1 ? why.slice(0, -1).join(", ") + and + why[why.length - 1] : why[0];
    const text = it ? `Il raro di oggi: ${shownNameOf(r)} di ${r.roaster}, sa di ${nl}. Scelto per ${wl}.` : `Today's rare one: ${shownNameOf(r)} from ${r.roaster}, tasting of ${nl}. Picked for ${wl}.`;
    // the line under the menu (30/11/2026: "start with Picked, and explain like someone who knows how to pick"): what each oddity
    // does in the cup, as a buyer would tell it, the most telling one first; the coffee itself is right under it
    const lc = (x) => String(x || "").toLowerCase();
    // for people who know coffee (30/11/2026: "we are talking to coffee connoisseurs"), and never a taste: the coffee's own notes are right under
    // it, and a Gesha that tastes of bubblegum is not "jasmine and bergamot" (30/11/2026: "taste doesn't match the pick")
    const V_WHY = [[/gesha|geisha/, "a Gesha, still the benchmark at auction", "un Gesha, ancora il riferimento alle aste"],
      [/sidra/, "a Sidra, Ecuador's Bourbon–Typica cross", "un Sidra, l'incrocio ecuadoriano di Bourbon e Typica"],
      [/pink bourbon/, "a Pink Bourbon, grown by few", "un Pink Bourbon, coltivato da pochi"],
      [/wush ?wush/, "a Wush Wush, an Ethiopian landrace now grown in Colombia", "un Wush Wush, varietà etiope ora coltivata in Colombia"],
      [/laurina|bourbon pointu/, "a Laurina, naturally half the caffeine", "una Laurina, con metà caffeina per natura"],
      [/eugenioides/, "Eugenioides, one of arabica's wild parents", "l'Eugenioides, uno dei genitori selvatici dell'arabica"],
      [/pacamara/, "a Pacamara, the Pacas–Maragogype giant", "un Pacamara, il gigante nato da Pacas e Maragogype"],
      [/maragogyp?e/, "a Maragogype, the elephant bean", "un Maragogype, il chicco elefante"],
      [/chiroso/, "a Chiroso, Colombia's long-bean rarity", "un Chiroso, rarità colombiana dal chicco lungo"],
      [/ombligon/, "an Ombligón, a Huila rarity", "un Ombligón, rarità di Huila"],
      [/liberica|excelsa/, "a Liberica, the other species", "una Liberica, l'altra specie"],
      [/stenophylla/, "Stenophylla, a species rediscovered", "la Stenophylla, una specie riscoperta"],
      [/java/, "a Java, a long-bean heirloom", "un Java, antica varietà dal chicco lungo"],
      [/batian/, "a Batian, SL28's younger Kenyan descendant", "un Batian, il giovane discendente keniota dell'SL28"]];
    const P_WHY = [[/carbonic|maceration/, "carbonic maceration", "la macerazione carbonica"],
      [/co-?ferment|fruit ferment|infused/, "a co-ferment", "una co-fermentazione"],
      [/anaerob|anoxic/, "an anaerobic ferment", "una fermentazione anaerobica"],
      [/thermal/, "a thermal shock process", "uno shock termico"],
      [/yeast|koji|mosto|lactic/, "a guided yeast ferment", "una fermentazione guidata con lieviti"],
      [/double/, "a double ferment", "una doppia fermentazione"],
      [/black honey|purple honey/, "a black honey", "un black honey"],
      [/barrel|wine/, "barrel ageing", "l'affinamento in botte"],
      [/cold ferment|frozen|nitro/, "a cold, slow ferment", "una fermentazione lenta e fredda"]];
    const O_WHY = { yemen: ["Yemen, where the trade began", "lo Yemen, dove il commercio è iniziato"],
      bolivia: ["Bolivia, now a sliver of what it grew", "la Bolivia, oggi una frazione di quanto produceva"] };
    const reasons = [];
    { const v = V_WHY.find(([rx]) => rx.test(lc(r.variety))); if (v) reasons.push(it ? v[2] : v[1]); else if (RARE_V.test(r.variety || "")) reasons.push(it ? `un ${vName}, raro in lista` : `a ${vName}, rarely on a list`); }
    { const pw = P_WHY.find(([rx]) => rx.test(pName)); if (pw && RARE_P.test(r.process || "")) reasons.push(it ? pw[2] : pw[1]); else if (RARE_P.test(r.process || "")) reasons.push(it ? `un processo ${pName}` : `${/^[aeiou]/.test(pName) ? "an" : "a"} ${pName} process`); }
    if (RARE_O.test(r.origin || "")) { const k = lc(r.origin).split(/\s/)[0], o = O_WHY[k]; reasons.push(o ? (it ? o[1] : o[0]) : (it ? `${r.origin}, di rado in lista` : `${r.origin}, rarely on a roaster's list`)); }
    if (!reasons.length && r.roaster_recipe) reasons.push(it ? "la ricetta della torrefazione, per berlo come l'hanno pensato" : "the roaster's own recipe, brewed as they meant it");
    if (!reasons.length && pr != null && pr <= 16) reasons.push(it ? "un prezzo giusto per quello che c'è nel sacchetto" : "fair money for what's in the bag");
    if (!reasons.length) reasons.push(it ? `note precise (${nl}) e un lotto tracciato fino in fondo` : `precise notes (${nl}) and a lot traced all the way back`);
    const rl = reasons.length > 1 ? reasons.slice(0, -1).join(", ") + (it ? " e " : ", and ") + reasons[reasons.length - 1] : reasons[0];
    const whyT = it ? `Scelto per ${rl}.` : `Picked for ${rl}.`;
    /* (01/12/2026) the line under the tabs says it short ("Picked a co-fermented Pacamara."), the reasons wait behind Why Reserve */
    const P_ADJ = [[/carbonic|maceration/, "carbonic-macerated", "a macerazione carbonica"], [/co-?ferment|fruit ferment|infused/, "co-fermented", "co-fermentato"],
      [/anaerob|anoxic/, "anaerobic", "anaerobico"], [/thermal/, "thermal-shock", "a shock termico"], [/yeast|koji|mosto|lactic/, "yeast-fermented", "fermentato con lieviti"],
      [/double/, "double-fermented", "a doppia fermentazione"], [/black honey|purple honey/, "black honey", "black honey"], [/barrel|wine/, "barrel-aged", "affinato in botte"],
      [/cold ferment|frozen|nitro/, "cold-fermented", "a fermentazione fredda"]];
    const vOk = !!vName && (V_WHY.some(([rx]) => rx.test(lc(r.variety))) || RARE_V.test(r.variety || ""));
    const pa = RARE_P.test(r.process || "") ? P_ADJ.find(([rx]) => rx.test(pName)) : null, oOk = RARE_O.test(r.origin || "");
    /* (02/12/2026) "Boring why: be as specific as possible to the coffee shown without sounding redundant": the card already says what it is
       (origin, process, variety, notes, price), so the line says what the card can't: how few like it there are on the whole list, counted now */
    let line = whyT;
    { const N = shelf.length, nf = (v) => v.toLocaleString(it ? "it-IT" : "en-GB", { useGrouping: "always" }), vk = (x) => lc(x).replace(/geisha/g, "gesha"), key = vk(vName), facts = [];
      const S = vOk && key ? shelf.filter((x) => vk(x.variety).includes(key)) : [], sameO = (x) => lc(x.origin) === lc(r.origin), adjOf = (x) => { const q = lc(x.process); return RARE_P.test(q) ? (P_ADJ.find(([rx]) => rx.test(q)) || [])[0] : null; };
      const paRx = pa ? pa[0] : null, adj = pa ? (it ? pa[2] : pa[1]) : "";
      if (S.length === 1) facts.push(it ? `l'unico ${vName}` : `the only ${vName}`);
      else if (S.length > 1 && S.length <= 60) facts.push(it ? `1 dei ${S.length} ${vName}` : `1 of ${S.length} ${vName} coffees`);
      if (S.length > 60) { const so = S.filter(sameO).length, sp = paRx ? S.filter((x) => adjOf(x) === paRx).length : 0, sb = paRx ? S.filter((x) => adjOf(x) === paRx && sameO(x)).length : 0;
        if (so === 1) facts.push(it ? `l'unico ${vName} dal ${r.origin}` : `the only ${vName} from ${r.origin}`);
        else if (paRx && sb === 1) facts.push(it ? `l'unico ${vName} ${adj} dal ${r.origin}` : `the only ${adj} ${vName} from ${r.origin}`);
        else if (paRx && sp <= 12) facts.push(it ? `1 dei ${sp} ${vName} ${adj}` : `1 of ${sp} ${adj} ${vName} coffees`);
        else if (so <= 12) facts.push(it ? `1 dei ${so} ${vName} dal ${r.origin}` : `1 of ${so} ${vName} coffees from ${r.origin}`);
        else if (paRx && sb < so) facts.push(it ? `1 dei ${sb} ${vName} ${adj} dal ${r.origin}` : `1 of ${sb} ${adj} ${vName} coffees from ${r.origin}`);
        else facts.push(it ? `1 dei ${so} ${vName} dal ${r.origin}` : `1 of ${so} ${vName} coffees from ${r.origin}`); }
      else if (S.length > 1) { const so = S.filter(sameO).length, sp = paRx ? S.filter((x) => adjOf(x) === paRx).length : 0;
        if (paRx && sp === 1) facts.push(it ? `l'unico ${adj}` : `the only ${adj} one`); else if (so === 1) facts.push(it ? `l'unico dal ${r.origin}` : `the only one from ${r.origin}`);
        else if (paRx && sp <= 5) facts.push(it ? `1 dei ${sp} ${adj}` : `1 of ${sp} that are ${adj}`); }
      if (!S.length && paRx) { const k = shelf.filter((x) => adjOf(x) === paRx && sameO(x)).length; if (k === 1) facts.push(it ? `l'unico caffè ${adj} dal ${r.origin}` : `the only ${adj} coffee from ${r.origin}`); else facts.push(it ? `1 dei ${k} caffè ${adj} dal ${r.origin}` : `1 of ${k} ${adj} coffees from ${r.origin}`); }
      { const k = shelf.filter(sameO).length; if (oOk && k <= 25 && !facts.some((f) => f.includes(r.origin))) facts.push(k === 1 ? (it ? `l'unico caffè dal ${r.origin}` : `the only coffee from ${r.origin}`) : (it ? `1 dei ${k} dal ${r.origin}` : `1 of ${k} from ${r.origin}`)); }
      { const mid = (x) => Array.isArray(x.altitude) && x.altitude.length ? (Math.min(...x.altitude) + Math.max(...x.altitude)) / 2 : 0, m = mid(r), A = m ? shelf.map(mid).filter(Boolean) : [];
        if (m && A.length > 50) { const pc = Math.floor(A.filter((v) => v < m).length / A.length * 100); if (pc >= 90) facts.push(it ? `cresciuto a ${nf(Math.round(m / 10) * 10)} m, più in alto di quasi tutti` : `grown at ${nf(Math.round(m / 10) * 10)} m, higher than almost any other`); } }
      { const P = r._p100 != null ? shelf.map((x) => x._p100).filter((v) => v != null) : []; if (P.length > 50) { const pc = Math.floor(P.filter((v) => v < r._p100).length / P.length * 100), top = !P.some((v) => v > r._p100);
          /* (02/12/2026) "I do not even know what this means. Keep simple" */ if (top) facts.push(it ? "il caffè più caro della lista" : "the priciest coffee on the list"); else if (pc >= 95) facts.push(it ? "tra i più cari della lista" : "one of the priciest on the list"); } }
      if (facts.length) { const f = facts.slice(0, 3), up = (t) => t.charAt(0).toUpperCase() + t.slice(1), rest = f.slice(1);
        line = (it ? `Scelto da ${roasteryName(r.roaster)}: ` : `Picked from ${roasteryName(r.roaster)}: `) + f[0] + "." + (rest.length ? " " + up(rest.length > 1 ? rest.slice(0, -1).join(", ") + (it ? " e " : ", and ") + rest[rest.length - 1] : rest[0]) + "." : ""); } }
    return dropCache = { day, n: shelf.length, r, text, line, why: whyT }; };
  const shownNameOf = (r) => String(r.name || "").replace(/\s*\[[^\]]*\]\s*/g, " ").trim();
  const noteList = (r) => (Array.isArray(r.notes) ? r.notes : []).filter((n) => !NOTE_JUNK.test(n) && !NOTE_BREW.test(String(n).trim()) && !NOTE_BADGE.test(String(n).trim()) && !NOTE_SENT.test(String(n))).map(noteClean).filter((n) => /\p{L}/u.test(n)).filter((n, i, A) => {
    /* (04/12/2026) "Fruity, chocolate, red fruits and ripe fruit" (San Agustín): a bare family word goes when another note already names
       that family more precisely: Fruity beside Red fruits, Chocolatey beside Dark chocolate, Nutty beside Hazelnut. The roaster's specific
       words all stay, and a family word alone (just "Fruity") stays too */
    const f = String(n).trim().toLowerCase(), FAM = { fruity: /fruit|berr|cherr|plum|apple|grape|citrus|orange|lemon/, fruit: /fruits?\b.*\S|berr|cherr|plum/, frutal: /fruta|frutos/, fruttato: /frutt/, fruchtig: /frucht|beere/, chocolatey: /chocolate/, chocolaty: /chocolate/, nutty: /nut|almond|hazel|pecan|walnut/, floral: /jasmine|rose|blossom|lavender|hibiscus|bergamot/, sweet: /sugar|caramel|honey|toffee|syrup/, spicy: /spice|cinnamon|clove|cardamom|pepper/ }[f];
    return !FAM || !A.some((o, j) => j !== i && String(o).trim().toLowerCase() !== f && FAM.test(String(o).toLowerCase())); });
  // notes first (27/11/2026): a coffee that lists how it tastes says so in big type, where its name was, the first note in ink and the
  // next two fading; the name comes under it, in the roaster line's weight. Guessed "typical" notes never go big: they stay a small line
  const bigNotes = (r) => { const ns = noteList(r); if (!ns.length || (ns.length === 1 && !/\s/.test(ns[0].trim()))) return null;
    const hits = cardHits(), reE = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), lit = (n) => { let h = esc(n); hits.forEach((w) => { const own = w[0] === "\u0001", t = own ? w.slice(1) : w;
      const rx = own ? new RegExp(`(?<![a-z])(${reE(t)}${t.length >= 4 ? "[a-z]*" : ""})(?![a-z])`, "gi") : new RegExp(`(${reE(t)}[a-z]*)`, "gi"); h = h.replace(rx, "<mark>$1</mark>"); }); return h; };
    // (01/12/2026) translated first, then put in lower case: the Italian came back with its own capital ("Albicocca, Pesca e Lampone")
    const lc = (t) => t.split(" ").map((x) => /^[A-ZÀ-Ý][a-zà-ÿ'’-]*$/.test(x) ? x.toLowerCase() : x).join(" ");
    const low = (n, k) => { const t = lc(itNote(lc(n))); return k ? t : t.charAt(0).toUpperCase() + t.slice(1); };
    const top = ns.slice(0, 3), rest = ns.slice(3);
    return { line: `<p class="c-notes nb-line">${top.map((n, k) => lit(low(n, k))).join(", ")}${rest.length ? `<span class="nb-more">, ${rest.map((n) => lit(low(n, 1))).join(", ")}</span>` : ""}</p>`,
      big: top.map((n, k) => `<span class="nb${k + 1}">${lit(low(n, k))}${k < top.length - 1 ? "," : ""}</span>`).join(" "),
      rest: rest.length ? `<p class="c-notes">${LANG === "it" ? "Anche " : "Also "}${rest.map((n) => lit(low(n, 1))).join(", ")}</p>` : "" }; };
  const cardNotes = (r) => { const ns = (Array.isArray(r.notes) ? r.notes : []).filter((n) => !NOTE_JUNK.test(n) && !NOTE_BREW.test(String(n).trim()) && !NOTE_BADGE.test(String(n).trim()) && !NOTE_SENT.test(String(n))).map(noteClean).filter((n) => /\p{L}/u.test(n)); if (!ns.length) return cardTypical(r);   // every note the roaster lists, not the first three
    if (ns.length === 1 && !/\s/.test(ns[0].trim())) { const t = cardTypical(r); if (t) return t; }   // a single word ("Nuts") says less than what the origin usually gives; a phrase ("Frosted Cinnamon Bun") is the roaster's own and stays
    const reE = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const hits = cardHits(), lit = (n) => { let h = esc(n); hits.forEach((w) => { const own = w[0] === "\u0001", t = own ? w.slice(1) : w;
      // a word you typed lights from the start of a word (a short one only whole); a taste family's words wherever they sit
      const rx = own ? new RegExp(`(?<![a-z])(${reE(t)}${t.length >= 4 ? "[a-z]*" : ""})(?![a-z])`, "gi") : new RegExp(`(${reE(t)}[a-z]*)`, "gi");
      h = h.replace(rx, "<mark>$1</mark>"); }); return h; };
    // one style for every card: the first note starts with a capital, the others in lower case; a word all in capitals or with
    // digits (SL28, EA) and a name inside a note keep theirs only when the whole word is capitals
    const low = (n, k) => { const t = itNote(n.split(" ").map((x) => /^[A-ZÀ-Ý][a-zà-ÿ'’-]*$/.test(x) ? x.toLowerCase() : x).join(" ")); return k ? t : t.charAt(0).toUpperCase() + t.slice(1); };
    return `<p class="c-notes">${ns.map((n, k) => lit(low(n, k))).join(", ")}</p>`; };
  /* (01/12/2026) where it was roasted, small and grey under the notes: "Roasted in London, England". The city and the nation (England,
     Scotland, Wales) or the country; a roaster with no city on file, the country alone. Never mixed up with where the coffee grew */
  const NATION_IT = { England: "Inghilterra", Scotland: "Scozia", Wales: "Galles", "Northern Ireland": "Irlanda del Nord" };
  let regionName = null; try { regionName = new Intl.DisplayNames([LANG === "it" ? "it" : "en"], { type: "region" }); } catch (e) {}
  /* (01/12/2026) where it was roasted goes in the big sentence, after the roaster: "Dear Green, Glasgow: …". The city alone; the country only when there's no city */
  const cardCity = (r) => { const it = LANG === "it", city = String(r.roaster_city || "").trim(), cc = String(r.roaster_country || "").trim().toUpperCase(); if (city) return cityL ? cityL(city) : city;
    let land = r.roaster_nation ? (it ? NATION_IT[r.roaster_nation] || r.roaster_nation : r.roaster_nation) : ""; if (!land && /^[A-Z]{2}$/.test(cc)) { try { land = regionName ? regionName.of(cc) : cc; } catch (e) { land = cc; } } return land; };
  const cardWhere = (r) => { const it = LANG === "it", city = String(r.roaster_city || "").trim(), cc = String(r.roaster_country || "").trim().toUpperCase();
    let land = r.roaster_nation ? (it ? NATION_IT[r.roaster_nation] || r.roaster_nation : r.roaster_nation) : "";
    if (!land && /^[A-Z]{2}$/.test(cc)) { try { land = regionName ? regionName.of(cc) : cc; } catch (e) { land = cc; } }
    if (land === "United Kingdom" && !it) land = "UK";
    const c = city && cityL ? cityL(city) : city, where = [c, land && land !== c ? land : ""].filter(Boolean).join(", ");
    return where ? `<p class="c-where">${it ? "Tostato a " : "Roasted in "}${esc(where)}</p>` : ""; };
  const cardPrice = (r) => { return "";   // no price-per-weight line: the price is on Buy
    if (!r.url) return ""; const it = LANG === "it", p = r.price ? esc(r.price.replace(/^From\s+/i, "")) : "";
    const g = r.bag_g && r.bag_g >= 50 && r.bag_g <= 1000 ? r.bag_g : null, per = r._p100 != null && r._p100 >= 2 ? `£${r._p100.toFixed(2)} ${it ? "ogni" : "per"} 100 g` : "";
    const shop = p && !/£/.test(p) ? p : "";   // the shop's own price, when it isn't in pounds
    const rest = p && (g || per) ? [g ? `${g} g` : "", shop, per].filter(Boolean).join(", ") : shop ? `${shop} ${it ? "sul sito" : "at the shop"}` : "";   // the shop's price alone only repeats Buy
    return rest ? `<p class="c-price c-per">${rest}</p>` : ""; };
  // Buy is a pill with the price in it, in the card's one row of actions: Brew, Buy, and Save at the end
  // (03/12/2026) a roaster's name as the roaster writes it. "Roastery" (on /it "Torrefazione") was added to a name that didn't say
  // roaster, and Kurasu read "Kurasu Roastery", Climpson "Climpson & Sons Roastery": not their names. The line under it says what it is
  const SAYS_ROASTER = /roast|röst|rost|torref|torréf|tostad|brûler|bruler|coffee|caf[eé]|kaffe|kaffee|koffie|kahve|kawa|coffea|beans?\b|\bco\.?$|collective|lab\b|club\b|company/i;
  const CITY_IT = {"London": "Londra", "Edinburgh": "Edimburgo", "Dublin": "Dublino", "Berlin": "Berlino", "Barcelona": "Barcellona", "Paris": "Parigi", "Bucharest": "Bucarest", "Stockholm": "Stoccolma", "Copenhagen": "Copenaghen", "Gothenburg": "Göteborg", "Warsaw": "Varsavia", "Zurich": "Zurigo", "Seville": "Siviglia", "Florence": "Firenze", "Ghent": "Gand", "Leuven": "Lovanio", "Antwerp": "Anversa", "Athens": "Atene", "Hamburg": "Amburgo", "Prague": "Praga", "Brussels": "Bruxelles", "Geneva": "Ginevra", "Frankfurt": "Francoforte", "Lyon": "Lione", "Bern": "Berna", "Ljubljana": "Lubiana", "Cologne": "Colonia", "Milan": "Milano", "São Paulo": "San Paolo", "Rome": "Roma", "Normandy": "Normandia", "Lisbon": "Lisbona", "Munich": "Monaco di Baviera", "Vienna": "Vienna", "Moscow": "Mosca", "Basel": "Basilea", "Lucerne": "Lucerna", "Salzburg": "Salisburgo", "Krakow": "Cracovia", "Kraków": "Cracovia", "Belgrade": "Belgrado", "Marseille": "Marsiglia", "Nice": "Nizza", "Toulouse": "Tolosa", "Strasbourg": "Strasburgo", "The Hague": "L’Aia", "Dresden": "Dresda", "Nuremberg": "Norimberga", "Aachen": "Aquisgrana", "Mainz": "Magonza", "Freiburg": "Friburgo", "Augsburg": "Augusta", "Regensburg": "Ratisbona", "Philadelphia": "Filadelfia", "Mexico City": "Città del Messico", "Cape Town": "Città del Capo", "Beijing": "Pechino", "Seoul": "Seul", "Valencia": "Valencia", "Bruges": "Bruges", "Brno": "Brno", "Lille": "Lilla", "Bordeaux": "Bordeaux", "Hannover": "Hannover", "Heidelberg": "Heidelberg", "Granada": "Granada", "Edmonton": "Edmonton"};
  const cityL = (c) => (LANG === "it" && CITY_IT[String(c || "").trim()]) || c || "";   // the Italian page names cities in Italian: Paris, Parigi
  const roasteryName = (n) => { n = String(n || "").trim(); return !SAYS_ROASTER.test(n) && /[.!]$/.test(n) ? n.replace(/[\s.!:]+$/, "") : n; };   /* a brand's own full stop ("Chronic.") goes: the sentence puts its own */
  /* (04/12/2026) "I really liked this clean old version: colours, roaster link, the text nice and compact all together": back to the
     27/11 sentence in three greys, everywhere a coffee is named (the list, the recipe, a bag, a scan, the chat's card):
     "Maricela from Skylark Roastery, Brighton (UK). Tastes like raw sugar, cherry and strawberry." The name in ink, who roasted it
     and where in grey with the roaster underlined (its page), the taste paler. On a roaster's own page the roaster drops out */
  /* (06/12/2026) "Do 1, a huge variety of colours so that they almost always match the actual ingredient": each tasting note in the colour
     of the thing it names. Most specific first ("green apple" before "apple", "white chocolate" before "chocolate"); English and Italian */
  const NOTE_C = [
    [/blood orange|arancia rossa/, "#ff5a3c"], [/white peach|pesca bianca/, "#ffd2b8"], [/yellow peach|pesca gialla/, "#ffb347"], [/golden apple|mela gialla|golden delicious/, "#f0d040"], [/muscat|moscato/, "#d8d870"], [/green apple|mela verde/, "#8fe060"], [/red apple|mela rossa/, "#ff5a5a"], [/baked apple|apple pie|mela cotta/, "#d99a5a"],
    [/white grape|uva bianca/, "#d6e88a"], [/red grape|black grape|concord|uva nera|uva rossa/, "#9a5ad0"], [/white chocolate|cioccolato bianco/, "#f3e6cc"], [/milk chocolate|cioccolato al latte/, "#c08a5c"],
    [/dark chocolate|bitter chocolate|baking chocolate|cioccolato fondente/, "#a0684a"], [/green tea|matcha|tè verde/, "#9ccf6a"], [/black tea|darjeeling|assam|ceylon|tè nero/, "#c98a52"], [/earl gr[ae]y/, "#a9b8e8"],
    [/oolong/, "#c8a060"], [/rooibos/, "#d0704a"], [/white tea|tè bianco/, "#e8dcc0"], [/brown sugar|panela|muscovado|zucchero di canna/, "#c98a4a"], [/white sugar|cane sugar|zucchero/, "#f0e4d0"],
    [/red currant|ribes rosso/, "#ff3d5a"], [/black ?currant|cassis|ribes nero/, "#8a4ab8"], [/red fruit|frutti rossi/, "#ff4d6d"], [/dark fruit|black fruit|frutti neri/, "#8a4aa8"], [/stone fruit|frutta a nocciolo/, "#ffa65c"],
    [/tropical|tropicale/, "#ffb84d"], [/dried fruit|frutta secca/, "#c0784a"], [/golden raisin|sultana/, "#e0b04a"], [/raisin|uvetta|uva passa/, "#8a5a7a"], [/dried fig|fig|fico|fichi/, "#a0607a"], [/\bdates?\b|datter/, "#b0703a"], [/prune|prugna secca/, "#7a4a6a"],
    [/white currant|ribes bianco/, "#f0e8b0"], [/red ?currant/, "#ff3d5a"], [/pomelo/, "#ffb0a0"], [/tamarind|tamarindo/, "#a8683a"], [/amaretto/, "#c8844a"], [/marmalade/, "#ff9a30"], [/treacle|jaggery|demerara/, "#9a5a2a"], [/cr[eè]me br[uû]l[eé]e|custard|crema catalana/, "#f0c870"],
    [/dulce de leche/, "#d09050"], [/eucalyptus|eucalipto/, "#7ac0a0"], [/mocha/, "#a0704e"], [/agave/, "#e8c070"], [/granola/, "#d0a868"], [/bubble ?gum|gummy|skittles|tootsie/, "#ff8ac8"], [/sangria|grenadine/, "#d03050"], [/loquat|nespol/, "#ffb84a"], [/hops|luppolo/, "#a0c860"],
    [/osmanthus|gardenia|chrysanthemum|crisantemo/, "#fff0b0"], [/longan|rambutan/, "#f0e0c8"], [/port|sherry|porto/, "#a03050"], [/speculoos|brittle|brioche|wafer|tiramis[uù]|s'mores|meringue|popcorn/, "#e0b070"], [/juniper|ginepro/, "#6a7ab0"], [/limoncello/, "#ffe14a"],
    [/christmas pudding|panettone/, "#a0603a"], [/lingonberr/, "#e0304a"], [/tonka/, "#c09060"], [/carob|carruba/, "#8a5a3a"], [/sesame|sesamo/, "#e8d098"], [/ganache|ferrero|dark choc/, "#a0684a"], [/coriander|coriandolo/, "#a0c070"], [/jujube|giuggiol/, "#c04a3a"], [/physalis|alchechengi/, "#ffb030"], [/a[cç]a[ií]/, "#7a3a9a"], [/peel|scorza/, "#ffb040"],
    /* (06/12/2026) "Know what cermai is": Indonesian and Thai fruits the roasters name, each in its own colour. Cermai is the Otaheite gooseberry, small, pale yellow-green and sour */
    [/cermai|ceremai|otaheite/, "#b6e070"], [/kedondong|ambarella/, "#b8d860"], [/salak|snake ?fruit/, "#b0603a"], [/mangosteen|manggis/, "#a04a90"], [/soursop|sirsak|guanabana|graviola/, "#d0eaa0"], [/jambu|rose apple|wax apple/, "#ff6a80"],
    [/langsat|duku|longkong/, "#f0dc9a"], [/belimbing/, "#ffd84a"], [/nangka/, "#ffd060"], [/markisa/, "#ffc23a"], [/durian/, "#e8d070"], [/sapodilla|sawo|chikoo/, "#b88050"], [/santol|kecapi/, "#e0b060"], [/tamarillo/, "#d8402a"], [/calamansi|kalamansi/, "#c8e04a"], [/pandan/, "#6ac070"], [/gula aren|palm sugar|gula jawa/, "#a8703a"],
    /* (06/12/2026) "Peony, pink starburst": more flowers and sweets by name */
    [/pink starburst|pink lemonade|pink grapefruit/, "#ff7aa8"], [/starburst|jolly rancher|haribo|skittle|gummi|fruit gum|wine gum|sherbet|lollipop|fruit pastille|sour candy|sour patch|nerds/, "#ff6ab8"],
    [/peony|peonia/, "#ff8ab8"], [/orchid|orchidea/, "#d08ae8"], [/lily|giglio/, "#f8f0e0"], [/iris\b/, "#8a7af0"], [/freesia/, "#f0e090"], [/geranium|geranio/, "#ff6a8a"], [/tuberose|tuberosa/, "#f8f0dc"], [/lotus|loto/, "#ffb0c8"], [/cherry blossom|sakura/, "#ffc0d8"], [/osmanthus/, "#ffcc66"], [/acacia|mimosa/, "#ffe070"], [/linden|tiglio/, "#e8e8a0"], [/marigold|calendula/, "#ff9a30"], [/heather|erica/, "#c88ad0"], [/wisteria|glicine/, "#b8a0f0"],
    [/strawberr|fragol/, "#ff4d6a"], [/raspberr|lampon/, "#ff3d7a"], [/blueberr|mirtill/, "#6a7aff"], [/blackberr|mor[ae] di rovo|\bmore\b/, "#7a4ab0"], [/cranberr|mirtillo rosso/, "#e03a5a"], [/gooseberr|uva spina/, "#b8e07a"], [/elderberr|sambuco nero/, "#6a4a9a"], [/mulberr|gelso/, "#8a3a7a"], [/boysenberr|loganberr/, "#a03a7a"], [/\bberr|bacche/, "#c04a8a"],
    [/sour cherr|morello|amarena|visciol/, "#c0203a"], [/black cherr|ciliegia nera/, "#9a2040"], [/cherr|cilieg/, "#ff3d5a"], [/pomegranate|melograno/, "#e8304a"], [/rhubarb|rabarbaro/, "#ff6a8a"], [/watermelon|anguria|cocomero/, "#ff6a7a"], [/cantaloupe|melon|melone/, "#ffb86a"], [/honeydew/, "#c8e88a"],
    [/plum|prugn|susin/, "#a04a8a"], [/grapefruit|pompelm/, "#ff8a7a"], [/tangerine|mandarin|clementin|satsuma/, "#ff9a2a"], [/orange|arancia|arancio|agrum/, "#ff9a30"], [/kumquat/, "#ffa030"], [/meyer lemon|lemon|limone/, "#ffe14a"], [/lime\b|lime|bergamot|bergamotto/, "#b8e84a"], [/yuzu/, "#ffd84a"], [/citrus|citric|cedro/, "#ffcc3a"],
    [/peach|pesca|pesche/, "#ffa070"], [/apricot|albicocc/, "#ffa04a"], [/nectarine|nettarin/, "#ff8a5a"], [/mango/, "#ffb02e"], [/pineapple|ananas/, "#ffd23a"], [/papaya/, "#ff9a5a"], [/passion ?fruit|maracuja|frutto della passione/, "#ffc23a"], [/guava|guava/, "#ff7a8a"],
    [/lychee|litchi/, "#ffc8d0"], [/star ?fruit|carambola/, "#ffd84a"], [/banana/, "#ffe066"], [/coconut|cocco/, "#f0e8d8"], [/kiwi/, "#9ad04a"], [/jackfruit/, "#ffd060"], [/dragon ?fruit|pitaya/, "#ff4a9a"], [/persimmon|cachi|kaki/, "#ff8a3a"], [/quince|mela cotogna/, "#e8c84a"],
    [/pear|pera|pere/, "#cfe070"], [/apple|mela|mele/, "#9ad050"], [/grape|uva/, "#a070d0"], [/cider|sidro/, "#e0b050"],
    [/jasmine|gelsomino/, "#fff3c8"], [/rose|rosa/, "#ff8ab0"], [/hibiscus|ibisco/, "#e8306a"], [/lavender|lavanda/, "#b09af0"], [/violet|viola|violetta/, "#9a7af0"], [/elderflower|fiori di sambuco/, "#f0ecb0"], [/orange blossom|fiori d'arancio|zagara|neroli/, "#fff0d0"],
    [/honeysuckle|caprifoglio/, "#ffe8a0"], [/chamomile|camomilla/, "#ffe680"], [/lilac|lillà/, "#c8a8f0"], [/magnolia/, "#f8e0ec"], [/coffee blossom|coffee flower|fiori di caffè/, "#fff8e8"], [/blossom|flower|floral|fior/, "#f0a8d8"], [/\btea\b|\btè\b|\bte\b/, "#c8a070"],
    [/lemongrass|citronella/, "#d0e870"], [/mint|menta/, "#6ae0a0"], [/basil|basilico/, "#5ac06a"], [/sage|salvia/, "#9ab89a"], [/thyme|timo/, "#8aa870"], [/rosemary|rosmarino/, "#7aa080"], [/herb|erb/, "#7ac070"], [/grass|erba/, "#8ad050"], [/cucumber|cetriolo/, "#9ae0a0"], [/tomato|pomodoro/, "#ff4a3a"], [/green pepper|peperone/, "#6ac040"],
    [/caramel|caramell/, "#d8943a"], [/butterscotch|toffee|fudge|mou\b/, "#d0903a"], [/honey|miele/, "#f0b030"], [/maple|acero/, "#c8803a"], [/molasses|melassa/, "#7a4a2a"], [/vanilla|vaniglia/, "#f3e2b0"], [/marshmallow/, "#fff0f0"], [/candy|caramella|bubblegum/, "#ff8ac8"], [/cotton candy|zucchero filato/, "#ffb0d8"],
    [/nougat|torrone/, "#e8d0a8"], [/marzipan|marzapane/, "#f0dcb0"], [/praline|pralin/, "#c89060"], [/syrup|sciroppo/, "#d0904a"], [/jam|marmellat|confettur/, "#d04a6a"], [/sugar cane|canna/, "#e0c890"],
    [/hazelnut|nocciol/, "#c8955a"], [/almond|mandorl/, "#e0c090"], [/walnut|noce|noci/, "#b08a60"], [/pecan/, "#a06a3a"], [/pistachio|pistacchi/, "#a8c860"], [/peanut|arachid/, "#d0a060"], [/macadamia/, "#ecdcb8"], [/cashew|anacard/, "#e8d0a0"], [/chestnut|castagn/, "#a0603a"], [/\bnut|frutta a guscio/, "#c8955a"],
    [/cocoa nib|cacao nib|granella di cacao/, "#8a5a40"], [/cocoa|cacao/, "#a8704e"], [/chocolate|cioccolat/, "#b0744e"], [/brownie/, "#8a5a3a"], [/biscuit|cookie|biscott/, "#d8a868"], [/graham|shortbread|frollin/, "#e0b878"], [/cake|torta|pastry|pasticc/, "#e8c080"], [/bread|pane/, "#d8b070"], [/toast|tostat/, "#c08a50"], [/malt|malto/, "#c89a5a"], [/cereal|cereal|oat|avena/, "#d8b878"], [/butter|burro/, "#f8e08a"], [/cream|panna|crema/, "#f6ead0"], [/milk|latte/, "#f4f0e6"], [/yogh?urt/, "#f6f0e8"],
    [/cinnamon|cannella/, "#c8703a"], [/nutmeg|noce moscata/, "#b07848"], [/clove|chiodi di garofano/, "#8a4a30"], [/cardamom|cardamomo/, "#a8c070"], [/ginger|zenzero/, "#e8b85a"], [/black pepper|pepe nero/, "#8a8078"], [/pink pepper|pepe rosa/, "#ff8aa0"], [/pepper|pepe/, "#a09080"], [/anise|anice|liquorice|licorice|liquirizia/, "#6a5a6a"], [/allspice|spice|spezi/, "#c07840"],
    [/tobacco|tabacco/, "#a07040"], [/cedar|cedro del libano/, "#c08860"], [/sandalwood|sandalo/, "#d0a070"], [/oak|quercia/, "#b08a5a"], [/wood|legn/, "#a87a50"], [/pine|pino/, "#5a9a6a"], [/moss|muschio/, "#7a9a4a"], [/earth|terra|soil|forest floor|sottobosco/, "#9a7a5a"], [/leather|cuoio/, "#9a6a4a"], [/smok|affumicat/, "#9a9a9a"],
    [/wine|vino|winey/, "#b0305a"], [/rum/, "#b0703a"], [/whisk(?:e)?y|bourbon/, "#c8843a"], [/brandy|cognac/, "#c07a3a"], [/champagne|prosecco/, "#f0e0a0"], [/beer|birra/, "#e8b040"], [/kombucha/, "#e0b060"],
    [/savou?ry|umami|salat|soy|soia/, "#b0905a"], [/salt|sale/, "#e8e8e8"], [/olive|oliv/, "#9aa04a"], [/mushroom|fungh/, "#a89070"],
    [/liqueur|liquore|boozy|fermented|funky/, "#c0607a"], [/spicy|piccant/, "#e06a3a"], [/roast|tostat/, "#b07848"], [/stevia/, "#e8f0d0"],
    /* a note we can't place but that names its colour ("pink starburst", "red fruit soda") takes that colour */
    [/\bpink|ros[ae]\b/, "#ff8ab0"], [/\bred\b|rosso/, "#ff4a5a"], [/\bpurple|viola\b/, "#a070e0"], [/\byellow|giallo/, "#ffe050"], [/\bgreen\b|verde/, "#8ad060"], [/\borange\b/, "#ff9a30"], [/\bwhite\b|bianc/, "#f0ecdc"], [/\bblack\b|ner[oa]\b/, "#9a8090"], [/\bblue\b|blu\b/, "#6a8aff"], [/\bgolden|\bgold\b|dorat/, "#e8c04a"],
    [/cola/, "#8a4a30"], [/sweet|dolce|sugar/, "#f0c890"], [/juic|succos/, "#ff9a6a"], [/fruit|frutt|fruity/, "#ff8a6a"], [/bright|vibrant|lively|brillant/, "#ffe070"], [/clean|pulit/, "#d8e8f0"], [/acid|acidità/, "#d8f060"],
    [/silky|smooth|creamy|velvety|round|setos|vellutat|cremos/, "#f0e0d0"], [/balanced|equilibrat|complex|compless|rich|ricc/, "#e0b890"], [/delicate|delicat|light|legger/, "#f0e8e0"], [/syrupy|sciropp|bold|full|intens|heavy/, "#c89060"]
  ];
  const noteColour = window.__noteColour = (t) => { t = String(t || "").toLowerCase(); for (const [re, c] of NOTE_C) if (re.test(t)) return c; return ""; };
  const sentenceHTML = window.__sentence = (r, o = {}) => { r = r || {}; const it = LANG === "it";
    const nm0 = o.name != null ? String(o.name) : esc(capName(calm(shownName(r) || r.name || ""))); const nm = nm0.replace(/[.!?…]+$/, "") || (it ? "Il tuo caffè" : "Your coffee");
    const nameH = o.href ? `<a class="pl" href="${o.href}"${o.attrs || ""}>${nm}</a>` : nm;
    const ro = String(r.roaster || "").replace(/[\s.!:]+$/, ""), cc = r.roaster_country === "GB" ? "UK" : r.roaster_country;
    const place = o.place === false ? "" : `${r.roaster_city ? ", " + esc(cityL(r.roaster_city)) : ""}${cc ? ` (${esc(cc)})` : ""}`;
    const roH = !ro ? "" : o.roLink === false ? `<span class="rn">${esc(ro)}</span>` : `<a class="rn" href="#roaster=${encodeURIComponent(r.roaster)}" data-ro="${esc(r.roaster)}">${esc(ro)}</a>`;
    const ts = (o.tastes || []).filter(Boolean), tl = ts.join(", ");   /* (15/12/2026) "remove the and before the last note": commas only */
    /* (06/12/2026) "Roaster: coffee. Taste notes." (card B on the design canvas): "Light Up Coffee: Chelchele Tariku." in the big type, the
       roaster first in grey and underlined (its page), no "from", no city; the notes on their own line in the small type, no "Tastes like".
       On a roaster's own page the roaster drops out and the name stands alone */
    const tx = String(tl).replace(/[\s.!:]+$/, ""), tc0 = tx ? tx.charAt(0).toUpperCase() + tx.slice(1) : "";
    /* (16/12/2026) "Flavour notes instead of commas can you separate like the tags are, same space?": each note its own word group, capital
       first, 16 px apart like the tags; no commas */
    /* (17/12/2026) notes in the roaster's own groups ("Black: almond, pear | Milk: frangipane, crème pâtissière") were cut at every comma into
       pieces that read wrong (Pear | Milk: frangipane). Notes that carry a label or a bar keep their commas, a group each, split at the bar */
    const tg = ts.some((t) => /[|:]/.test(String(t))) ? ts.map(String).join(", ").split(/\s*\|\s*/).filter(Boolean) : ts;
    const tc = !tc0 ? tc0 : tg.map((t) => { const w = String(t).replace(/[\s.!:,]+$/, ""), w1 = w.charAt(0).toUpperCase() + w.slice(1), c = o.colour === false ? "" : noteColour(w.replace(/&[a-z#0-9]+;/gi, "'"));
        return `<span class="ss-nt">${c ? `<span class="nc" style="--nc:${c}">${w1}</span>` : w1}</span>`; }).join(" ");
    return `${roH ? `<span class="ss-f">${roH}</span> ` : ""}<span class="ss-n"${o.heading ? ' role="heading" aria-level="3"' : ""}>${nameH}</span><span class="ss-d ss-on">.</span>${tc ? `<span class="ss-t ss-tb">${tc}</span>` : o.dash ? '<span class="ss-t ss-tb ss-none">—</span>' : ""}`; };   /* (11/12/2026) "If notes are missing use a —, so all pills keep the same height" */
  // the notes a sentence names: three, the concrete ones first, in the roaster's order, lower case after the first word
  const sentenceNotes = window.__sentenceNotes = (ns) => { const low = (n) => String(n).trim().split(" ").map((x) => /^[A-ZÀ-Ý][a-zà-ÿ'’-]*$/.test(x) ? x.toLowerCase() : x).join(" ");
    const nt = (ns || []).filter((n) => n && !/^(coarse|medium|fine|extra fine|whole ?beans?|ground|percolator|cafeti[eè]re|plunger|french press|moka( pot)?|stovetop|aeropress|chemex|espresso|filter)$/i.test(String(n).trim()));
    const vague = /^(?:juicy|sweet|sweetness|clean|bright|brightness|balanced|complex|complexity|smooth|delicate|vibrant|rich|round|rounded|silky|elegant|lively|crisp|refreshing|lingering|long finish|structured|intense|fresh|soft|mild|bold|full(?:[- ]bodied)?|light|heavy|syrupy|creamy|velvety|tea-like|winey|acidity|body|aftertaste|finish)$/i;
    const conc = nt.filter((n) => !vague.test(String(n).trim())), pick = conc.length ? conc.concat(nt.filter((n) => vague.test(String(n).trim()))) : nt;   /* (10/12/2026) "Do not limit notes to 3", on the list too: every note, the clear ones first */
    return nt.filter((n) => pick.includes(n)).map((n) => esc(low(typeof itNote === "function" ? itNote(low(n)) : n))); };
  // Buy and Save wait behind the row's plus, as language and theme do behind the top bar's
  const rowOpen = new Set(), rowKey = (r) => r.url || (r.roaster + "|" + r.name);
  // the liquid between a row's pills while they part or meet: the top bar's own bridge (window.__bridge), drawn between each pill and
  // the next from the rounds at their facing ends. Fat while they overlap, thinning as the gap opens, gone at the gap they keep
  const rowBridges = (r, opening, sel) => { const bridge = window.__bridge; if (!bridge || matchMedia("(prefers-reduced-motion: reduce)").matches) return; cancelAnimationFrame(r._br || 0);
    let sv = r.querySelector(":scope > .row-br"); if (!sv) { sv = document.createElementNS("http://www.w3.org/2000/svg", "svg"); sv.setAttribute("class", "drop-br row-br"); sv.setAttribute("aria-hidden", "true"); r.prepend(sv); }
    const t0 = performance.now(), G = 3.5, MAX = opening ? 1260 : 1000;
    const step = (now) => { const t = now - t0, o = sv.getBoundingClientRect();
      const els = [...r.querySelectorAll(sel)].filter((x) => x.offsetWidth && getComputedStyle(x).opacity > 0.05).sort((a, c) => a.getBoundingClientRect().left - c.getBoundingClientRect().left);
      while (sv.childNodes.length < Math.max(0, els.length - 1)) sv.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
      [...sv.childNodes].forEach((p, i) => { let d = ""; const a = els[i], c = els[i + 1];
        if (a && c) { const A = a.getBoundingClientRect(), B = c.getBoundingClientRect(), gap = B.left - A.right, rA = A.height / 2, rB = B.height / 2;
          if (Math.abs((A.top + rA) - (B.top + rB)) < 4) {   // on one line only: a wrapped pill has no neck to the one above
            const v = opening ? (gap <= 0 ? 0.5 : gap >= G ? 0 : Math.max(0.06, 0.5 * Math.pow(1 - gap / G, 2 / 3))) : (gap >= G ? 0.5 * Math.min(1, Math.sqrt(Math.max(0, t - 56) / 126)) * Math.max(0, 1 - (gap - G) / 14) : 0.5);
            if (v > 0) d = bridge([Math.min(A.right - rA, B.left + rB - 0.5) - o.left, A.top + rA - o.top], rA, [Math.max(B.left + rB, A.right - rA + 0.5) - o.left, B.top + rB - o.top], rB, v); } }
        p.setAttribute("d", d); });
      if (t < MAX) r._br = requestAnimationFrame(step); else [...sv.childNodes].forEach((p) => p.setAttribute("d", "")); };
    r._br = requestAnimationFrame(step); };
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".row-more"); if (!b) return;
    const r = b.parentElement, k = b.dataset.more, inShare = r.classList.contains("share"), on = !r.classList.contains("more-open") || r.classList.contains("more-closing");
    clearTimeout(r._mc); r.classList.remove("more-closing", "more-anim"); void r.offsetWidth;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, slide = (from, ms) => { try { if (!calm) return b.animate([{ transform: `translateX(${from}px)` }, { transform: "none" }], { duration: ms, easing: "cubic-bezier(.3,.8,.3,1)" }); } catch (e) {} };
    if (on) { const x0 = b.getBoundingClientRect().left; if (!inShare) rowOpen.add(k); r.classList.add("more-open", "more-anim");
      // the plus gives its place to the first pill and travels to the end of the row, where it waits as a minus; the pills come out of
      // where it stood, as the top bar's drops do, each knowing how far it has to travel
      slide(x0 - b.getBoundingClientRect().left, 870); rowBridges(r, true, inShare ? ":scope > .btn, :scope > .row-more" : ":scope > .buy-p, :scope > .row-more");
      r.querySelectorAll(inShare ? ":scope > .btn:not(#mUse)" : ":scope > .buy-p, :scope > .bag-add").forEach((p) => p.style.setProperty("--tb-x", (x0 - p.getBoundingClientRect().left) + "px"));
      r._mc = setTimeout(() => r.classList.remove("more-anim"), 1260); }
    else { rowOpen.delete(k); r.classList.add("more-closing"); rowBridges(r, false, inShare ? ":scope > .btn, :scope > .row-more" : ":scope > .buy-p, :scope > .row-more");
      // closing: the minus travels back to where the plus lives while the pills go back in
      try { const x1 = b.getBoundingClientRect().left, first = r.querySelector(inShare ? ":scope > .btn:not(#mUse):not([hidden])" : ":scope > .buy-p, :scope > .bag-add"), xb = first ? first.getBoundingClientRect().left : x1;
        if (!calm) r._ma = b.animate([{ transform: "none" }, { transform: `translateX(${xb - x1}px)` }], { duration: 590, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }); } catch (e) {}
      r._mc = setTimeout(() => { r.classList.remove("more-open", "more-closing"); try { r._ma && r._ma.cancel(); } catch (e) {} }, 925); }
    b.setAttribute("aria-expanded", on); });
  // a coffee's own page and its roaster's (/coffee/<roaster>/<coffee>/), as scripts/pages.py names them: the names in plain letters,
  // dashes between; the list spells out the few that differ (r.p, r.rp) (29/11/2026)
  const pageSlug = (x) => { let t = String(x || "").normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); t = t.slice(0, 80).replace(/^-+|-+$/g, ""); return t || "coffee"; };
  const pagePath = window.__pagePath = (r, roasterOnly) => `/coffee/${r.rp || pageSlug(r.roaster)}/` + (roasterOnly ? "" : `${r.p || pageSlug(r.name)}/`);
  // prices in the visitor's own currency (29/11/2026): from the country Cloudflare sees (/api/where, asked once a day, kept on this
  // device); pounds until it's known. A price already in that currency shows as the shop wrote it; any other is "≈" at a fixed rate
  const CCY_OF = { GB: "GBP", IM: "GBP", JE: "GBP", GG: "GBP", US: "USD", CA: "CAD", AU: "AUD", NZ: "NZD", JP: "JPY", DK: "DKK", SE: "SEK", NO: "NOK", PL: "PLN", CZ: "CZK", RO: "RON", HU: "HUF", CH: "CHF", LI: "CHF", SG: "SGD", MY: "MYR", PH: "PHP", BR: "BRL", MX: "MXN", HK: "HKD", KR: "KRW", TW: "TWD",
    AE: "AED", RO: "RON", ZA: "ZAR", IN: "INR", TH: "THB", CN: "CNY", HU: "HUF", ID: "IDR", SA: "SAR", IL: "ILS", IS: "ISK", VN: "VND" };
  "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK BG AD MC SM VA ME XK".split(" ").forEach((c) => { CCY_OF[c] = "EUR"; });
  const CCY_SYM = { GBP: "£", EUR: "€", USD: "$", CAD: "CA$", AUD: "A$", NZD: "NZ$", JPY: "¥", CHF: "CHF ", SGD: "S$", HKD: "HK$", BRL: "R$", MXN: "MX$", INR: "₹", KRW: "₩", CNY: "CN¥", ILS: "₪", THB: "฿", PHP: "₱", VND: "₫", PLN: "zł ", CZK: "Kč ", DKK: "kr ", SEK: "kr ", NOK: "kr " };
  let myCcy = "GBP"; try { const m = JSON.parse(localStorage.getItem("v60.ccy") || "null"); if (m && GBP_PER[m.c]) myCcy = m.c; } catch (e) {}
  if (/[?&]ccy=([A-Z]{3})\b/.test(location.search) && GBP_PER[RegExp.$1]) myCcy = RegExp.$1;   // ?ccy=EUR: to see it as a visitor there does
  else if (!/[?&]scantest\b/.test(location.search)) try { const m = JSON.parse(localStorage.getItem("v60.ccy") || "null"); if (!m || Date.now() - (m.at || 0) > 864e5)
    fetch("/api/where", { cache: "no-store" }).then((x) => x.json()).then((w) => { const c = CCY_OF[w && w.country] || (w && w.country ? "GBP" : null); if (!c) return; try { localStorage.setItem("v60.ccy", JSON.stringify({ c, at: Date.now() })); } catch (e) {}
      if (c !== myCcy) { myCcy = c; try { renderShelf(); } catch (e) {} } }).catch(() => {}); } catch (e) {}
  const cardBuy = (r, priceOnly) => { if (!r.url) return ""; const it = LANG === "it", own = r.price ? esc(r.price.replace(/^From\s+/i, "")) : "";
    // another currency: about this much in pounds, from the shop's currency (or the symbol on the price), bag weight or not
    const ccy = ccyOf(r);
    const n0 = priceNum(own), k0 = GBP_PER[ccy];
    const same = !own || ccy === myCcy, gbp = same ? null : ccy === "GBP" ? n0 : r._p100 != null && r.bag_g ? r._p100 * r.bag_g / 100 : n0 && k0 ? n0 * k0 : null;
    const mine = gbp != null ? gbp / GBP_PER[myCcy] : null, whole = mine != null && (mine >= 10 || GBP_PER[myCcy] < 0.02);
    const p1 = mine != null ? `≈ ${CCY_SYM[myCcy] || myCcy + " "}${whole ? Math.round(mine).toLocaleString("en-GB") : mine.toFixed(2)}` : own;
    if (mine != null && GBP_PER[myCcy] < 0.02) return priceOnly ? p1 : `<a class="pill buy-p" href="${esc(r.url)}" target="_blank" rel="noopener" ><span class="buy-w">${it ? "Compra" : "Buy"}</span> <span class="buy-pr">${p1}</span>${r.bag_g && r.bag_g >= 50 && r.bag_g <= 1000 ? ` <span class="buy-g">${Math.round(r.bag_g)} g</span>` : ""}<span class="sr-x"> ${esc(r.name)} ${it ? "da" : "from"} ${esc(r.roaster)}</span></a>`;   /* yen, won, dong: no pence */
    // always pounds and pence, the pence small and level with the top of the pounds: "£15.00", "£13.50"
    const p = p1.replace(/(\d+)(?:([.,])(\d{1,2}))?(?!\d|[.,]\d)/, (m, a, sep, d) => `${a}<span class="pd">${sep || "."}${(d || "").padEnd(2, "0")}</span>`);
    if (priceOnly) return p.replace(/<[^>]+>/g, "");
    // no price per kilo (27/11/2026): Goccio isn't a shop. (06/12/2026) "Show £7.50 150 g, no middle dots, both inside the pill": a price
    // means little without the bag it buys, so the bag's size follows the price, a shade lighter, when the shop says it
    const bg = p && r.bag_g && r.bag_g >= 50 && r.bag_g <= 1000 ? ` <span class="buy-g">${Math.round(r.bag_g)} g</span>` : "";
    return `<a class="pill buy-p" href="${esc(r.url)}" target="_blank" rel="noopener" ><span class="buy-w">${it ? "Compra" : "Buy"}</span>${p ? ` <span class="buy-pr">${p}</span>${bg}` : ""}<span class="sr-x"> ${esc(r.name)} ${it ? "da" : "from"} ${esc(r.roaster)}</span></a>`; };   // the price is said once, on the pill that spends it
  /* ways on from a search that found nothing: one of each kind, picked afresh for every new search, each tested to find coffees (Nov 2026) */
  const TRY_POOLS = [
    ["blueberry", "strawberry", "peach", "jasmine", "chocolate", "caramel", "mango", "raspberry", "bergamot", "lychee", "hazelnut", "cherry", "pineapple", "hibiscus", "floral", "juicy", "tea-like"],
    ["Huila", "Yirgacheffe", "Sidamo", "Guji", "Cauca", "Tarrazú", "Cerrado", "Huehuetenango", "Nyeri"],
    ["good value", "under £10", "under £15", "under £20"],
    ["anaerobic", "natural", "washed", "honey", "carbonic maceration", "co-fermented", "thermal shock", "yeast"],
    ["gesha", "pink bourbon", "SL28", "sidra", "typica", "pacamara", "wush wush", "caturra", "bourbon"],
    ["light roast", "dark roast", "espresso", "omni"],
    ["decaf", "sugarcane decaf"],
    ["Tokyo", "London", "Berlin", "Copenhagen", "Paris", "Oslo", "Melbourne", "Glasgow", "Bristol", "Milan", "Amsterdam", "Stockholm", "Dublin"],
    ["Ethiopia", "Kenya", "Colombia", "Rwanda", "Panama", "Yemen", "Burundi", "Guatemala", "Peru"]];
  const TRY_POOLS_IT = [["fragola", "mirtillo", "pesca", "gelsomino", "cioccolato", "caramello", "mango", "lampone", "bergamotto", "nocciola", "ciliegia", "floreale", "fruttato"],
    TRY_POOLS[1], ["sotto £10", "sotto £15", "buon prezzo"], ["anaerobico", "naturale", "lavato", "honey", "macerazione carbonica", "co-fermentato"],
    TRY_POOLS[4], ["tostatura chiara", "espresso", "decaffeinato"], ["Etiopia", "Kenya", "Colombia", "Ruanda", "Panama", "Burundi", "Perù"]];
  let tryMemo = { k: null, v: null };
  const tryPicks = (it) => { const k = (it ? "it|" : "") + ($("shelfQ") ? $("shelfQ").value.trim().toLowerCase() : "");
    if (tryMemo.k === k && tryMemo.v) return tryMemo.v;   // the same search keeps its examples; a new one gets new ones
    const one = (a) => a[Math.floor(Math.random() * a.length)];
    // (30/11/2026: "always different, from region to taste to price") one taste, one region, one price, one process, then one of the rest
    // (variety, roast, decaf, city or country); nothing offered in the last few searches is offered again
    const P = it ? TRY_POOLS_IT : TRY_POOLS, recent = tryPicks.seen || (tryPicks.seen = []);
    const fresh = (a) => { const f = a.filter((x) => !recent.includes(x)); return one(f.length ? f : a); };
    const v = it ? [fresh(P[0]), fresh(P[1]), fresh(P[2]), fresh(P[3]), fresh([...P[4], ...P[5], ...P[6]])]
      : [fresh(P[0]), fresh(P[1]), fresh(P[2]), fresh(P[3]), fresh([...P[4], ...P[5], ...P[6], ...P[7], ...P[8]])];
    recent.push(...v); recent.splice(0, Math.max(0, recent.length - 25)); tryMemo = { k, v }; return v; };
  let askWant = null, askRank = null, startFirst = null;   // startFirst: in a plain search, names that start as typed, ahead of names that only hold it
  // back again: one line under the intro picks up the last coffee where it was left
  function carryOn() { if (carryOn.done || !lastSeen || !shelf.length || shelfPart) return; carryOn.done = true;
    const rec = lastSeen.url ? shelf.find((r) => r.url === lastSeen.url) : null; if (lastSeen.url && !rec) return;   // gone from the shop: nothing to offer
    const label = rec ? listName(rec) : String(lastSeen.text || "").split(/[,\n]/).slice(0, 2).join(",").trim().slice(0, 40); if (!label) return;
    const need = document.querySelector(".lede-need"); if (!need) return;
    need.insertAdjacentHTML("afterend", `<p class="carry"><button type="button" class="chip" id="carryBtn">${LANG === "it" ? "Riprendi con" : "Carry on with"} <span translate="no">${esc(calm(label))}?</span><span class="gx" role="button" aria-label="${LANG === "it" ? "Togli" : "Remove"}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span></button></p>`);
    $("carryBtn").onclick = (ev) => { if (ev.target.closest(".gx")) { store.set("v60.last", null); $("carryBtn").parentNode.remove(); return; }   // the ×: forget it, and don't offer it again
      if (rec) brewThis(rec); else { $("coffeeIn").value = lastSeen.text; surprisePick = null; build(); landBrewing(); } }; }
  /* (01/12/2026) the swipe hint is the info line from the first paint (a phone that has never swiped), then gives way to the day's count */
  window.__swHintT = LANG === "it" ? "Scorri un caffè a sinistra per prepararlo, comprarlo o salvarlo." : "Swipe a coffee left to brew, buy or save it.";
  window.__swHintOn = () => false;   /* (01/12/2026) no swipe now: the buttons show under every coffee */
  /* (09/12/2026) a Buy tap on a coffee in the list or its open recipe teaches For you (js/13-list.js): the coffee is the card's own */
  /* (15/12/2026) "If I click buy on three coffees For you should appear right?": it didn't, on the home page's cards (#fdCards), which carry
     their coffee as ._r and no data-i: a Buy there teaches For you too */
  document.addEventListener("click", (e) => { try { const a = e.target.closest && e.target.closest("#shelf .item a[href^='http'], #fdCards > .item a[href^='http']"); if (!a) return;
    const it = a.closest(".item"), b = it && it.querySelector("button[data-i]"), r = (it && it._r) || (b && shelf[+b.dataset.i]); if (r && r.url && a.href.split("#")[0] === r.url.split("#")[0] || (r && a.classList.contains("buy-p"))) window.__fySig("buy", r); } catch (x) {} }, true);
  /* (09/12/2026) Start on an open coffee's recipe: a brew started teaches For you as much as a save */
  document.addEventListener("click", (e) => { try { const p = e.target.closest && e.target.closest("#gdSay .gb-pause"); if (!p || !/^(Start|Via)$/.test(p.textContent.trim())) return;
    const it = document.querySelector("#shelf .item.it-brewing, #fdCards > .item.it-brewing"), b = it && it.querySelector("button[data-i]"), r = (it && it._r) || (b && shelf[+b.dataset.i]); if (r) window.__fySig("start", r); } catch (x) {} }, true);
  function renderShelf() { try { carryOn(); } catch (e) {} try { const fp = $("fyPill"); if (fp) fp.hidden = !!shelfRo; } catch (e) {}   /* For you shows once it has something to go on: three coffees saved or brewed */
    const t0 = performance.now();
    // "This week" (27/11/2026): New this week as a page in the page, the list itself cut to the last seven days, in its day bands
    const q0 = $("shelfQ").value.trim().toLowerCase(), td = /^new (?:today|yesterday)$|^nuovi (?:oggi|ieri)$/.test(q0), wk = td || /^(?:new )?this week$|^questa settimana$/.test(q0), q = wk ? "" : q0;   /* (07/12/2026) "New today": the last day's arrivals only */ startFirst = null;
    let list = shelf.filter((r) => inRegion(r) && (shelfF === "all" || bucket(r.process) === shelfF));
    renderRoHead();
    if (shelfRo) { list = shelf.filter((r) => r.roaster === shelfRo);   // a roaster's page: all its coffees, whatever the filters say
      if (q) { const fit = searchFit(q); fzTypos = false; list = list.filter(fit); fzTypos = true; askWant = null; askRank = null; } }   // and a search made there looks among them
    else {
    // a search that says where to look sticks to it: "broth flavour" (or "notes", "taste", "sapore") only in the tasting notes,
    // "Monmouth roastery" (or "roaster", "torrefazione") only in the roasters' names
    const scoped = (() => { if (!q) return null; const fl = /\b(?:tasting notes?|flavou?rs?|notes?|tastes?|tasting|sapor[ei]|gusto|gusti)\b/, ro = /\b(?:roaster(?:y|ies|s)?|torrefazion[ei])\b/;
      const k = fl.test(q) ? "notes" : ro.test(q) ? "roaster" : null; if (!k) return null;
      const term = q.replace(k === "notes" ? fl : ro, " ").replace(/\b(?:of|di|the|il|la|with|con|like)\b/g, " ").replace(/\s+/g, " ").trim();
      if (!term || term.length < 2 || /\b(?:in|from|near|under|over|da|vicino|sotto)\b/.test(term)) return null;   // "roasters in Berlin": not a name, the usual search
      const ws = term.split(" ").map((w) => new RegExp("(?:^|[^a-zà-ü])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
      return k === "notes" ? (r) => { const t = tasteText(r); return !!t && ws.every((w) => w.test(t)); }
        : (() => { const f = (r) => { const t = (r.roaster || "") + " " + (typeof roasteryName === "function" ? roasteryName(r.roaster) : ""); return ws.every((w) => w.test(t)); };
          // (06/12/2026) "Tin Man Coffee Roasters Hey Ciccio Blend" (a hint, roaster and coffee) found 0: "roasters" in a full roaster name
          // is not "only in the roasters' names" when no roaster's name holds the rest; then the usual search reads it
          return shelf.some(f) ? f : null; })(); })();
    const list0 = list;
    if (window.__onlyUrl && q && window.__onlyQ && q.trim().toLowerCase() === String(window.__onlyQ).trim().toLowerCase()) { const one = list.filter((r) => r.url === window.__onlyUrl); if (one.length) list = one; } else if (window.__onlyUrl && (!q || !window.__onlyQ || q.trim().toLowerCase() !== String(window.__onlyQ).trim().toLowerCase())) { window.__onlyUrl = null; window.__onlyQ = null; }   /* a coffee's own hint: that coffee alone, until the search changes */
    const drop = q && DROP_Q.test(q.trim()) ? goccioDrop() : null;
    if (q && DROP_Q.test(q.trim())) { list = drop ? [drop.r] : []; askWant = null; askRank = null; }
    else if (q && (SEASON_Q.test(q.trim()) || (window.__season && q.trim().toLowerCase() === String(window.__season.q).toLowerCase()))) { const S = window.__season, re = S && S.re ? S.re : SEASON_NAME;
      list = list.filter((r) => re.test(r.name || "") && !(S && S.not && S.not.test(r.name || ""))); if (/[?&]where=uk\b/.test(location.search)) list = list.filter((r) => (r.roaster_country || "GB") === "GB"); askWant = null; askRank = null; }   /* (11/12/2026) the season's cover's See them: the same words the cover counts, and "from roasters in the UK" only the UK's */   /* (04/12/2026) the Christmas tab: by the coffee's name only (a "Christmas cake" tasting note is not a Christmas coffee) */
    else if (scoped) { list = list.filter(scoped); askWant = null; askRank = null; }
    else if (q && isAsk(q)) { askWant = readAsk(q); const sc = askScore(askWant), rank = new Map();
      list.forEach((r) => { const v = sc(r); if (v > 0) rank.set(r, v); });
      list = list.filter((r) => rank.has(r)); askRank = rank; }
    else if (q) { const fit = searchFit(q); fzTypos = false; const sure = list.filter(fit); fzTypos = true;
      list = sure.length ? sure : list.filter(fit); askWant = null; askRank = null;
      { const st = wordAt(q), hayOf = (r) => [r.roaster, r.name, r.origin, r.region, r.variety].join(" "); const a0 = [], b0 = []; list.forEach((r) => (st.test(hayOf(r)) ? a0 : b0).push(r));
        // (30/11/2026: "kolo" showed every Danish "Økologisk") a search that names a roaster, from a word's start, keeps to the words that start so
        if (a0.length && a0.some((r) => st.test(r.roaster || ""))) { list = a0; b0.length = 0; }
        // (06/12/2026: "clim" showed Pirates of Coffee's "...Natural Climate Control" among Climpson & Sons) a roaster whose name starts as typed comes before a coffee whose name only holds a word that does
        const ro = a0.filter((r) => st.test(r.roaster || ""));
        startFirst = (a0.length && b0.length) || (ro.length && ro.length < a0.length) ? new Map([...a0.map((r) => [r, ro.includes(r) ? 3 : 2]), ...b0.map((r) => [r, 1])]) : null; } }   // names that start as typed come first, those that only hold it after; near-misses only when nothing does
    else { askWant = null; askRank = null; }
    // (06/12/2026) "clicked a hint and got 0 results": a hint is a roaster and a coffee as the site shows them. When the readings above find
    // nothing, every word of it in the roaster's name, the coffee's name or the name its card shows is enough
    if (q && !list.length && !(q && DROP_Q.test(q.trim()))) { const fd = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const ws = fd(q).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1);
      if (ws.length) { list = list0.filter((r) => { let sn = ""; try { sn = typeof shownName === "function" ? shownName(r) : ""; } catch (e) {} const h = fd([r.roaster, r.name, sn].join(" ")); return ws.every((w) => h.includes(w)); });
        if (list.length) { askWant = null; askRank = null; startFirst = null; } } }
    if (shelfV !== "all") list = list.filter(shelfFit());
    if (shelfO === "light") list = list.filter(isLight);
    if (shelfT) list = list.filter(isTopLot);
    if (shelfGV) list = list.filter(isValue);
    if (shelfFi) list = list.filter((r) => r.roast_for !== "espresso");
    if (shelfD && !curfewOn()) list = list.filter(isDecaf);
    // browsing with no espresso machine in My equipment: espresso roasts step aside (a search or a roaster's page still shows them)
    if (!q && !shelfRo && ownBrewers().length && !ownBrewers().includes("espresso")) list = list.filter((r) => r.roast_for !== "espresso" && !/\bespresso\b/i.test(r.name || ""));
    // the quick pills: narrow the list without typing
    ["where", "price", "proc"].forEach((k) => { const f = qf[k] && QF[k][qf[k]]; if (f) list = list.filter(f); });
    if (qf.origin) { const o = qf.origin.toLowerCase(); list = list.filter((r) => String(r.origin || "").toLowerCase().includes(o)); }
    paintQuick();
    renderCurfew();   // the list always shows everything: the late nudge lives at the recipe, where you brew
    if (wk) { const d0 = new Date(); d0.setDate(d0.getDate() - 6); const since = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, "0")}-${String(d0.getDate()).padStart(2, "0")}`;
      list = list.filter((r) => String(shelfDate(r) || "").slice(0, 10) >= since);
      if (td) { const last = list.reduce((m, r) => { const d = String(shelfDate(r) || "").slice(0, 10); return d > m ? d : m; }, ""); list = list.filter((r) => String(shelfDate(r) || "").slice(0, 10) === last); } }
    }
    const fy = shelfY && !shelfRo ? (fyHold = fyHold || forYou()) : (fyHold = null);   // picked once when For you goes on: saving one doesn't reshuffle them
    if (fy) list = list.filter((r) => fy.has(r)).sort((a, b) => fy.get(b) - fy.get(a));   // For you: best match first
    if (qf.price === "cheap") list = list.filter((r) => r._p100 != null && r._p100 >= 2).sort((a, b) => a._p100 - b._p100);   // per 100 g, so bag sizes compare fairly
    const fyEmpty = shelfY && !shelfRo && !fy; if (fyEmpty) list = [];   /* (01/12/2026) For you with nothing to learn from yet: what it needs, and no coffees under it (the list of everything there read as its picks) */
    const fyOn = !!fy;   // each pick carries For you where Just in would be
    // For you ticked: under the menu, why these (or, before it knows three coffees, what it needs; the list stays as it was)
    { const fp = $("fyPill"); if (fp) { fp.setAttribute("aria-pressed", String(!!shelfY && !shelfRo)); fp.hidden = !!shelfRo; fp.classList.toggle("fy-ready", fyReady()); try { fp.classList.toggle("fy-new", fyReady() && !shelfY && localStorage.getItem("v60.fySeen") !== "1"); } catch (e) {}   /* (01/12/2026) For you just learned enough: it blinks in the accent until it is tapped once */   /* (30/11/2026) once it knows you, the Reserve colour */   /* (30/11/2026) always in the row: tapped before it knows you, it says how it works */ fp.textContent = LANG === "it" ? "Per te" : "For you"; } }
    if (!shelfPart) followNote();
    { const n = $("fyNote"); n.hidden = !(shelfY && !shelfRo); if (!n.hidden) n.textContent = fyWhy();
      // nothing to learn from yet: the note stays for as long as it takes to read it ON SCREEN (time scrolled away or with the
      // tab hidden doesn't count, so a scroll never cuts it short), then For you switches itself off and the note goes
      fyStop(); }   /* (01/12/2026) it stays until another tab is tapped: it no longer switches itself off */
    { const secs = Math.max(0.01, (performance.now() - t0) / 1000), n0 = list.length;   // what it found, and how long the looking took
      const found = LANG === "it" ? `${n0.toLocaleString("it-IT", { useGrouping: "always" })} caffè§ in ${secs.toFixed(2).replace(".", ",")} secondi` : `${n0.toLocaleString("en-GB")} coffee${n0 === 1 ? "" : "s"}§ in ${secs.toFixed(2)} seconds`;
      var askFound = (q || askWant) ? found : ""; }
    { const n = $("askNote"), t = !q ? "" : (() => { const qq = $("shelfQ").value.trim(), it = LANG === "it", f0 = typeof askFound === "string" && askFound ? askFound : "";   /* said as done: "200 coffees for “blueberry” in 0.12 seconds" */
          if (DROP_Q.test(qq)) { const d = goccioDrop(); if (d) window.__rvWhy = d.why;
            /* (06/12/2026) Grok: "a first-time line explaining what Daily rare surfaces", as For you has. The first visit (that whole visit) the
               line starts by saying what the tab is; from the next visit on, the pick's line alone */
            const drFirst = (() => { try { if (sessionStorage.getItem("goccio.drFirst")) return true; if (localStorage.getItem("goccio.drSeen")) return false;
              localStorage.setItem("goccio.drSeen", "1"); sessionStorage.setItem("goccio.drFirst", "1"); return true; } catch (e) { return false; } })();
            const drLead = !d || !drFirst ? "" : (it ? "Rarità: un caffè al giorno, il più raro di tutta la lista. " : "Rare find: one coffee a day, the rarest on the whole list. ");
            return d ? drLead + d.line : (it ? "Nessun raro oggi: niente di nuovo da scegliere, per ora." : "No rare one today: nothing new to pick from yet."); }
          const nr = /^(near (you|me)|vicino a (te|me))$/i.test(qq) && window.NEAR;   /* Near you says how near (27/11/2026) */
          if (nr && window.NEAR.none) return it ? `Vicino a te: consenti la posizione per vedere i caffè torrefatti entro ${window.NEAR.dist} da te.` : `Near you: allow your location to see coffees roasted within ${window.NEAR.dist} of you.`;
          if (nr && f0 && !list.length) return it ? `Nessuna torrefazione entro ${window.NEAR.dist} da te, per ora.` : `No roasters within ${window.NEAR.dist} of you yet.`;
          return f0 && nr ? f0.replace("§", it ? ` torrefatti entro ${window.NEAR.dist} da te` : ` roasted within ${window.NEAR.dist} of you`) : f0 ? f0.replace("§", it ? ` per “${qq}”` : ` for “${qq}”`) : (it ? `Ricerca “${qq}”` : `Searching for “${qq}”`); })()
        + (askWant && list.length ? (LANG === "it" ? ". I più vicini per primi." : ". Best match first.") : ""); const f = $("fyNote");   // what the list is showing, in grey under Coffees (and read out to screen readers)   // with For you's line showing, the two read as one paragraph
      if (!f.hidden && !shelfRo) { n.textContent = f.textContent.trim() + (t ? " " + t : ""); n.hidden = false; f.hidden = true; n.dataset.fy = "1"; }   /* (30/11/2026) For you's why reads like the Reserve™ line: the same band under the tabs */
      else if (t && !f.hidden) { f.textContent = f.textContent.trim() + " " + t; n.hidden = true; n.textContent = ""; delete n.dataset.fy; } else { n.hidden = !t; n.textContent = t; delete n.dataset.fy; }
      if (/§WHY§/.test(n.textContent)) { const it = LANG === "it", base = n.textContent.replace(/\s*§WHY§/, ""); n.textContent = base + " ";
        const a = document.createElement("a"); a.href = "#"; a.className = "rv-why"; a.textContent = it ? "Perché questo" : "Why this one"; n.appendChild(a);
        a.onclick = (e) => { e.preventDefault(); n.textContent = (window.__rvWhy || "") + (it ? " Rarità è un caffè al giorno, il più raro di tutta la lista." : " Rare find is one coffee a day, the rarest on the whole list."); }; }
      try { window.__alBand(wk && !shelfRo); } catch (e) {}   /* (09/12/2026) the drop alerts waitlist, above New today and New this week (js/34-alerts.js) */
      if (wk && !shelfRo) { const it = LANG === "it", k = list.length, ro = new Set(list.map((r) => r.roaster)).size;   /* This week says what it holds */
        /* (06/12/2026) "New this week: not all the coffees, the new ones": on the search-first page it says what it holds, like a search */
        if (document.documentElement.classList.contains("has-q")) { n.hidden = false; n.textContent = it ? `${k.toLocaleString("it-IT")} ${k === 1 ? "caffè nuovo" : "caffè nuovi"} questa settimana, da ${ro} ${ro === 1 ? "torrefazione" : "torrefazioni"}` : `${k.toLocaleString("en-GB")} new ${k === 1 ? "coffee" : "coffees"} this week, from ${ro} ${ro === 1 ? "roaster" : "roasters"}`; }
        else { n.hidden = true; n.textContent = ""; } }   /* This week's count is in the band under the kinds row: no grey line over it, which pushed the list down for a moment (27/11/2026) */
      // a search's line sits in the day's band: the same 44 px bar, pinned, sliding sideways when it's longer than the screen (27/11/2026).
      // This week keeps its plain line: its days have their own bands
      n.classList.toggle("nb-band", !n.hidden && !wk && !shelfRo); if (n.classList.contains("nb-band")) n.scrollLeft = 0; n.classList.toggle("nb-why", !n.hidden && (!!n.dataset.fy || DROP_Q.test(($("shelfQ").value || "").trim()))); n.classList.toggle("nb-drop", !n.hidden && DROP_Q.test(($("shelfQ").value || "").trim()));   /* (06/12/2026) "Daily rare doesn't make sense sticky, there's only one coffee": its line scrolls with it */   /* the Drop's reason is a sentence to read, so it wraps (30/11/2026) */
      { const was = window.__wkHint, now = wk && !shelfRo ? { n: list.length, ro: (() => { const days = new Set([0, 1, 2, 3, 4, 5, 6].map((k) => { const t = new Date(); t.setDate(t.getDate() - k); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; })), seen = new Set(); let k = 0;   /* roasters new this week: Goccio first listed them in the last seven days (28/11/2026) */
          void seen; roFirst.forEach((f) => { if (days.has(f)) k++; }); return k; })() } : null;   // every roaster that joined, also those whose coffees carry an older date   /* the top bar's numbers follow This week */
        window.__wkHint = now; if ((was && !now) || (now && (!was || was.n !== now.n || was.ro !== now.ro))) setTimeout(() => window.__searchHint && window.__searchHint(), 0); } }   // the search's lens in front, as in the box
    list = shelfRo ? [...list].sort((a, b) => shelfDate(b).localeCompare(shelfDate(a))) : fy ? list : startFirst && !askRank ? [...list].sort((a, b) => ((startFirst.get(b) || 0) - (startFirst.get(a) || 0)) || shelfDate(b).localeCompare(shelfDate(a))) : askRank ? [...list].sort((a, b) => (askRank.get(b) - askRank.get(a))
        || (askWant.dear ? (b._p100 ?? -1) - (a._p100 ?? -1) : askWant.cheap ? (a._p100 ?? 1e9) - (b._p100 ?? 1e9) : 0) || shelfDate(b).localeCompare(shelfDate(a)))
      : shelfT ? [...list].sort((a, b) => (b._p100 ?? -1) - (a._p100 ?? -1)) : shelfGV ? [...list].sort((a, b) => a._p100 - b._p100) : qf.price === "cheap" ? list : interleave(list);   // Cheapest first keeps its order: the mixing by roaster put dearer coffees among the first rows   // good value: cheapest first   // top lots: dearest first
    if (!shelfAll) shelfN = 10;   // a new filter or search starts again from the ten newest
    shelfAll = true;
    // the coffee Goccio just showed you ("Yes" in the chat): in the full list, and moved to the top if it isn't among the rows
    // already shown; it keeps that place until you search or filter
    { const pin = window.__pinCo; if (pin && (pin.q !== q || shelfRo)) window.__pinCo = null;
      else if (pin) { const i = list.findIndex((r) => r.url === pin.url); if (i > 0) list = [list[i], ...list.slice(0, i), ...list.slice(i + 1)]; } }   // first, right under the Coffees title
    shelfN = Math.ceil(shelfN / shelfCols()) * shelfCols();
    let shown = list.slice(0, shelfN);
    // paid promotion: each promoted roaster's newest coffees that pass the filters, pinned first and labelled
    // (06/12/2026) a search keeps them too: a promoted roaster's coffees that match the search come first, labelled
    const pins = !shelfRo && !fy ? promosNow().flatMap((p) => list.filter((r) => r.roaster === p.roaster)
      .sort((a, b) => shelfDate(b).localeCompare(shelfDate(a))).slice(0, Math.max(1, Math.min(3, p.coffees || 1)))) : [];
    if (pins.length) shown = [...pins, ...shown.filter((r) => !pins.includes(r))];
    /* (06/12/2026) the coffees you kept on an earlier visit come first, open, with Brew one tap away (keptFirst, js/16-bags.js): on the list as
       it is with no search; with a kind of coffee picked, the kept ones of that kind */
    const kept = !q0 && !shelfRo && !fy ? keptFirst(list) : [];
    if (kept.length) shown = [...kept, ...shown.filter((r) => !kept.includes(r))];
    // two of a roaster's coffees that would show the same short name (Koppi's La Lia, a Red Honey SL28 and a White Honey
    // Catuai) keep the rest of their own name, so they read as two coffees, not one listed twice
    // only the coffees on screen and their roaster's others are looked at (each name worked out once and kept), so it costs nothing
    // the variety and the process are in the tags: said again at the end of the name ("El Pergamino Bourbon Natural") they only make it long
    const nm = (r) => r._nm ?? (r._nm = tailTrim(coffeeName(r) ?? shortName(r), r)), seen = new Map();
    if (!shelf._byRo) { shelf._byRo = new Map(); shelf.concat(shelfPart ? shelfSibs : []).forEach((r) => { const a = shelf._byRo.get(r.roaster); a ? a.push(r) : shelf._byRo.set(r.roaster, [r]); }); }
    const inList = new Set(list); const whole = shelfPart && list.length === shelf.length; if (whole) shelfSibs.forEach((r) => inList.add(r));   // the whole list on screen, only its first part in: the namesakes still waiting count too
    // two coffees of one roaster under one short name get their full names, unless the tags already tell them apart (El Pergamino: natural, honey, washed)
    const tagKey = (r) => "|" + String(r.process || "").toLowerCase() + "|" + String(r.variety || "").toLowerCase();
    shown.forEach((r) => { const k = r.roaster + "|" + String(nm(r)).toLowerCase() + tagKey(r); if (seen.has(k)) return;
      seen.set(k, new Set((shelf._byRo.get(r.roaster) || []).filter((o) => inList.has(o) && String(nm(o)).toLowerCase() === String(nm(r)).toLowerCase() && tagKey(o) === tagKey(r)).map((o) => String(o.name).toLowerCase()))); });
    const fullName = (r) => String(r.name || "").replace(/^\s*(?:espresso|filter|filtro|omni)\s*[-–—:|]\s*/i, "").replace(/["“”]/g, "").replace(/\s{2,}/g, " ").trim();
    // how many coffees each day holds in the list as it stands (filters and all), for the day's heading: "Added yesterday, 345 coffees"
    const dayN = new Map(); list.forEach((r) => { const k = String(shelfDate(r) || "").slice(0, 10); if (k) dayN.set(k, (dayN.get(k) || 0) + 1); }); if (whole && shelfDayN) Object.entries(shelfDayN).forEach(([k, v]) => { if (dayN.has(k)) dayN.set(k, v); });
    // roasters new to Goccio that day: their first coffee was found then ("108 coffees added today, 14 new roasters", 27/11/2026)
    const roN = new Map(); { if (shelfPart && shelfDayRo) Object.entries(shelfDayRo).forEach(([k, v]) => roN.set(k, v));
      else { const first = new Map(); shelf.forEach((r) => { const f = String(r.found || "").slice(0, 10); if (f && (!first.has(r.roaster) || f < first.get(r.roaster))) first.set(r.roaster, f); }); first.forEach((f) => roN.set(f, (roN.get(f) || 0) + 1)); } }   // the day's whole count, not the part that is in yet
    let lastGroup = null, lastDay = null; const byDay = !q && !(shelfY && !shelfRo);   /* For you is in match order: no day headings (30/11/2026) */ window.__dayT = {};   // in date order (no search), the day is said once, as a heading over that day's coffees, not on every card
    brewHome();   // the recipe sits inside a row while a listed coffee is being brewed: out before the rows are redrawn, back in after
    $("shelf").innerHTML = shown.length ? shown.map((r) => {
      const i = shelf.indexOf(r);
      const isSp = pins.includes(r), isK = kept.includes(r);
      // Just in (the accent on the roaster line) and new coffees need no heading: the list opens with a bare black rule
      const group = isSp ? "Paid promotion" : "";   // one list: no "Still on the shelves" heading
      const head = !shelfRo && group !== lastGroup ? (group ? `<div class="grp${isSp ? " promo" : ""}">${group}</div>` : `<div class="grp bare" aria-hidden="true"></div>`) : ""; lastGroup = group;
      // what the coffee is: plain text, never pills (pills are things you can tap)
      const tg = (t, c = "") => `<span class="tg${c ? " " + c : ""}">${t}</span>`;
      const tagBits = [
        /* (13/12/2026) "do not show roast, but know it when it comes to the recipe": no roast on the card; the recipe still uses it */
        /* (08/12/2026) "Love it. And love that +1": a missing process or variety says nothing on the card; several varieties show the first and how many more */
        r.process ? procTag(esc(((x) => x.charAt(0).toUpperCase() + x.slice(1))(String(tr(r.process)))), procTone(r.process)) : "",
        r.variety && !/^\s*\d+\s?(?:g|gr|kg|oz|lb)\b/i.test(r.variety) ? (() => { const vs = String(r.variety).split(/\s*,\s*|\s+(?:and|&|e|y|und)\s+/).filter(Boolean); const t = varietyTag(vs[0] || r.variety); return vs.length > 1 && t ? t.replace(/<\/span>$/, ` +${vs.length - 1}</span>`).replace('class="tg vdot"', 'class="tg vdot v-short"') + t.replace(/>[^<]*<\/span>$/, `>${esc(vs.map(titleCase).join(", "))}</span>`).replace('class="tg vdot"', 'class="tg vdot v-full"') : t; })() : "",   /* opened, the card names them all */   // a bag size read as the variety ("250g") is not shown; unknown says so, as the process does (27/11/2026)
      ];
      /* (08/12/2026) "multiple locations: the first and +3": folded, the first country and how many more; opened, all of them */
      const origins = (() => { const os = String(r.origin || "").split(" / ").filter(Boolean), t = originTag(r.origin, r.region); if (os.length < 2 || !t) return t;
        return t.replace('class="tg oc"', 'class="tg oc v-full"') + t.replace('class="tg oc"', 'class="tg oc v-short"').replace(/>[^<]*<\/span>$/, `>${esc(os[0])} +${os.length - 1}</span>`); })();
      const place = origins;
      const day = (() => { const iso = String(shelfDate(r) || "").slice(0, 10), ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, now = new Date(), y = new Date(now); y.setDate(now.getDate() - 1);
        const d0 = isoDm(shelfDate(r));
        /* what the date is the date of. "Released" only where the shop itself dates the coffee; where it does not, the date is the day Goccio first saw it, and it says "Added" */
        const w = LANG === "it" ? "Aggiunto" : "Added";   // one word for every coffee: the shop's own date when it gives one, else the day Goccio first saw it (Nov 2026: was Released or Added)
        return iso && iso === ymd(now) ? `${w} ${LANG === "it" ? "oggi" : "today"}` : iso && iso === ymd(y) ? `${w} ${LANG === "it" ? "ieri" : "yesterday"}` : d0 ? `${w} ${LANG === "it" ? "il " : ""}${d0}` : ""; })();   // today's and yesterday's coffees say so; older ones keep their date
      const shown = (seen.get(r.roaster + "|" + String(nm(r)).toLowerCase() + tagKey(r)) || new Set()).size > 1 ? fullName(r) : nm(r);
      // the count first: "230 added today", "15 added yesterday", "42 added on 23/11" ("230 aggiunti oggi")
      // only the first part of the list in, with a filter on: that part's count is not the day's ("42", then "88" a second later, 27/11/2026),
      // so the heading waits for the whole list before it says a number
      const dKey = String(shelfDate(r) || "").slice(0, 10), early = shelfPart && !whole && shelfDayN && shelfDayN[dKey] && !(window.__wkHint && !shelfRo),
        /* (03/12/2026) "How many coffees and roasters today line is missing": on a phone's connection the line waited for the whole list
           (a blank band under the menu for ten seconds or more). The small first file already says the day's totals: they show at once */
        dWait = !early && shelfPart && !whole && !(shelfDayN && shelfDayN[dKey] && shelf.filter((x) => String(shelfDate(x) || "").slice(0, 10) === dKey).length >= shelfDayN[dKey]), dN = early ? +shelfDayN[dKey] : dWait ? 0 : dayN.get(String(shelfDate(r) || "").slice(0, 10)) || 0, it1 = LANG === "it", rest = day.replace(/^(Added|Aggiunto)\s+/, "");
      // pinned under the bar, the Coffees title is gone from view: the heading then says what it counts ("230 coffees added today")
      const rN = !shelfRo && !q ? (early && shelfDayRo && shelfDayRo[dKey] != null ? +shelfDayRo[dKey] : roN.get(String(shelfDate(r) || "").slice(0, 10)) || 0) : 0;   // "108 coffees and 14 roasters added today"
      const roW = !rN ? "" : it1 ? ` e ${rN} ${rN === 1 ? "torrefazione" : "torrefazioni"}` : ` and ${rN} ${rN === 1 ? "roaster" : "roasters"}`;
      const wkB = !shelfRo && window.__wkHint;   /* This week: the band under the kinds row counts the whole week, whichever day is going by (27/11/2026) */
      // "127 new coffees and 14 new roasters added yesterday" (28/11/2026): the number is the roasters whose first coffee came that day.
      // It read "…, from 14 roasters", as if the day's coffees came from only 14
      const andR = (n) => !n ? "" : it1 ? ` e ${(+n).toLocaleString("it-IT", { useGrouping: "always" })} ${n === 1 ? "nuova torrefazione" : "nuove torrefazioni"}` : ` and ${(+n).toLocaleString("en-GB")} new ${n === 1 ? "roaster" : "roasters"}`;   /* 1,464, not 1464 */
      const addW = (c, n) => it1 ? (n ? "aggiunti" : c === 1 ? "aggiunto" : "aggiunti") : "added";
      const dayT = wkB ? (it1 ? `${wkB.n.toLocaleString("it-IT", { useGrouping: "always" })}<span class="day-what"> caffè nuovi</span>${andR(wkB.ro)} questa settimana` : `${wkB.n.toLocaleString("en-GB")}<span class="day-what"> new coffees</span>${andR(wkB.ro)} this week`) : !dN ? day : it1 ? `${dN.toLocaleString("it-IT", { useGrouping: "always" })}<span class="day-what"> ${dN === 1 ? "caffè nuovo" : "caffè nuovi"}</span>${andR(rN)} ${addW(dN, rN)} ${rest}` : `${dN.toLocaleString("en-GB")}<span class="day-what"> new ${dN === 1 ? "coffee" : "coffees"}</span>${andR(rN)} added ${/^\d/.test(rest) ? "on " : ""}${rest}`;
      // each day's count where its coffees start ("25 added today", then "230 added yesterday"…), pinned under the bar while its coffees go by; the next day's pushes it away
      if (byDay && !isSp && !isK && day) (window.__dayT = window.__dayT || {})[String(shelfDate(r) || "").slice(0, 10)] = dayT;   // every day's words, for the one pinned line to switch to as its coffees go by
      const dayHead = byDay && !isSp && !isK && day && lastDay === null ? `<h3 class="grp day-g" data-day="${String(shelfDate(r) || "").slice(0, 10)}"><span class="day-t${dWait ? " day-wait" : ""}">${window.__swHintOn && window.__swHintOn() ? window.__swHintT : dayT}</span></h3>` : ""; if (byDay && !isSp && !isK && day) lastDay = day;   // one span: the heading lays out its children in a row
      tagBits.push(...coffeeLabels(r, shown).map((l) => `<span class="tg lbl" style="--vc:${LABEL_DOT[l] || "#8e8e93"}">${l}</span>`));
      return `${head}${dayHead}<article class="item${r.just_in ? " ji" : ""}${isSp ? " sponsored" : ""}${isK ? " it-kept it-open" : ""}${(() => { try { return JSON.parse(localStorage.getItem("v60.follow") || "[]").includes(r.roaster) ? " fw" : ""; } catch (e) { return ""; } })()}" data-ro="${esc(r.roaster)}" data-day="${isSp ? "" : String(shelfDate(r) || "").slice(0, 10)}">
        <div class="l">
          ${/* the tags on top: origin, process, variety (27/11/2026) */ ""}<div class="c-top"><p class="tags">${[isK ? `<span class="tg lbl tg-kept" style="--vc:var(--go)">${LANG === "it" ? "Nei tuoi sacchetti" : "In your bags"}</span>` : "", /* (07/12/2026) "put Buy somewhere else": the price is the Buy, on the card itself, straight to the roaster's shop */ place, ...tagBits].filter(Boolean).join("")}</p></div>
          ${/* one sentence in three greys (27/11/2026): the name; who roasted it and where; how it tastes. Guessed notes stay a small line under it */ ""}${(() => { const ns = noteList(r), real = ns.length && !(ns.length === 1 && /^(?:fruity|fruit|sweet|floral|nutty|chocolatey|chocolaty|spicy|juicy|clean|balanced|bright|smooth|complex|rich|round|delicate|vibrant|silky|elegant|lively|crisp|intense|fresh|soft|mild|bold|light|heavy|syrupy|creamy|acidity|body)$/i.test(ns[0].trim()))   /* (07/12/2026) "look into this coffee's notes" (The Proper Coffee Co, Inzovu): its one note, Cranberries, was hidden because it is one word. One word hides only when it says nothing on its own (Fruity, Sweet) */, it = LANG === "it";
            // the roaster's words as written: "Rich chocolate" stays rich (29/11/2026)
            const low = (n) => n.split(" ").map((x) => /^[A-ZÀ-Ý][a-zà-ÿ'’-]*$/.test(x) ? x.toLowerCase() : x).join(" ");
            const place = "";   /* just the roaster, no town or country: the lightest line (27/11/2026) */
            // three notes, the concrete ones first (27/11/2026, research: foods and flowers sell, "juicy" or "clean" say little);
            // the roaster's own words, never ours; a grind or a brewer isn't a taste
            const nt0 = real ? ns.filter((n) => !/^(coarse|medium|fine|extra fine|whole ?beans?|ground|percolator|cafeti[eè]re|plunger|french press|moka( pot)?|stovetop|aeropress|chemex|espresso|filter)$/i.test(n.trim())) : [];
            const vague = /^(?:juicy|sweet|sweetness|clean|bright|brightness|balanced|complex|complexity|smooth|delicate|vibrant|rich|round|rounded|silky|elegant|lively|crisp|refreshing|lingering|long finish|structured|intense|fresh|soft|mild|bold|full(?:[- ]bodied)?|light|heavy|syrupy|creamy|velvety|tea-like|winey|acidity|body|aftertaste|finish)$/i;
            const tastes = (() => { const conc = nt0.filter((n) => !vague.test(n.trim())), pick = (conc.length ? conc.concat(nt0.filter((n) => vague.test(n.trim()))) : nt0).slice(0, 4);   /* (01/12/2026) four in the list; every note on the recipe and the coffee's own page */   /* every note the roaster gives, up to six (29/11/2026: "I wouldn't limit tasting notes to 3", Harmony's Silver Needle Tea was cut) */
              return nt0.filter((n) => pick.includes(n)).map((n) => { const t = itNote(low(n)); return esc(t === low(n) ? t : t.split(" ").map((x) => /^[A-ZÀ-Ý][a-zà-ÿ'’-]*$/.test(x) ? x.toLowerCase() : x).join(" ")); }); })();   /* (01/12/2026) the Italian in lower case too: it came back with its own capital ("Albicocca, Pesca e Lampone") */   /* kept in the roaster's order; in Italian on the Italian page */
            const ro = (w) => `<span class="s-f">${w} <a class="rn" href="#roaster=${encodeURIComponent(r.roaster)}" data-ro="${esc(r.roaster)}">${esc(String(r.roaster).replace(/[\s.!:]+$/, ""))}</a>${place}.</span>`;   /* the roaster's own name, no "Roastery" added (27/11/2026) */
            // what a buyer asks first, brightest first (27/11/2026): how it tastes; who roasted it (the link); then its name, dimmest.
            // No notes: the roaster leads. Three statements, one size; the order read aloud is the order seen
            const nm = esc(capName(calm(shown))).replace(/[.!?…]+$/, "");
            // "Volcán Azul: coffee blossom, grapefruit and apricot. Roasted by: Poma, Copenhagen (DK)." (27/11/2026): the name, then how it
            // tastes, then who roasted it. No notes: "Volcán Azul. Roasted by: …". Read aloud in the order it's seen
            // "Poma: Volcán Azul" then, on its own line, "Coffee blossom, grapefruit and apricot." (27/11/2026): who roasted it, what it's
            // called, how it tastes. On a roaster's page the roaster drops out; no notes, just the first line
            const roL = `<span class="s-f">${esc(String(r.roaster).replace(/[\s.!:]+$/, "") + ("")   /* (02/12/2026) "Remove city in coffees list" */).replace(/ (\S{1,3})$/, "\u00a0$1").replace(/(\S+)$/, '<span class="s-fe">$1:</span>')}</span> `;   /* a short last word ("Co", "Ltd") never sits alone on its line (29/11/2026): "Ouseburn / Coffee Co:" */   /* plain text, not a link (27/11/2026): the first line in one colour */
            // (04/12/2026) the 27/11 sentence again (sentenceHTML)
            return `<p class="name sent ss">${sentenceHTML(r, { name: nm, heading: true, dash: true, roLink: false   /* (07/12/2026) "remove possibility to click on roaster name in coffee pill" */, colour: false   /* (06/12/2026) "Coffee cards back to greys, colours only tags on top" */, tastes: real ? sentenceNotes(ns) : [] })}</p>${""   /* (06/12/2026) "Hide notes in small text": a guessed line is not shown */}`; })()}
          ${cardPrice(r)}
          ${/* (08/12/2026) "Love it": the price on the card's last line, Recipe beside it; "£11", no .00, and ≈ before it when the shop priced it in another currency (09/12/2026); the bag's size only when it isn't near 250 g, 50 g or more off it (13/12/2026: "only if they differ a lot"; opened, always) */ r.url ? `<a class="c-pr" href="${esc(r.url)}" target="_blank" rel="noopener">${(() => { const pr = cardBuy(r, true); return pr ? esc(String(pr).replace(/[.,]00$/, "")) : (LANG === "it" ? "Negozio" : "Shop"); })()}<span class="c-pr-a" aria-hidden="true">↗</span>${/* (10/12/2026) the weight after the price; (14/12/2026) inside the Buy pill, without brackets, as on the home card */ r.bag_g >= 50 && r.bag_g <= 5000 ? `<span class="c-pr-g${Math.abs(r.bag_g - 250) < 50 ? " g-usual" : ""}">${r.bag_g >= 1000 ? (Math.round(r.bag_g / 100) / 10).toLocaleString(LANG === "it" ? "it-IT" : "en-GB") + " kg" : r.bag_g + " g"}</span>` : ""}<span class="sr-x"> ${LANG === "it" ? "Compra" : "Buy"} ${esc(r.name)} ${LANG === "it" ? "da" : "from"} ${esc(r.roaster)}</span></a>` : ""}<span class="fd-rec">${LANG === "it" ? "Ricetta" : "Recipe"}</span>
        </div>
        <div class="r${rowOpen.has(rowKey(r)) ? " more-open" : ""}">
          <button class="btn" type="button" data-i="${i}" aria-label="${LANG === "it" ? "Prepara" : "Brew"} ${esc(r.name)}">Brew</button><button type="button" class="row-more" data-more="${esc(rowKey(r))}" aria-expanded="${rowOpen.has(rowKey(r))}" aria-label="${LANG === "it" ? "Compra o salva" : "Buy or save"}"><svg viewBox="0 0 12 12" aria-hidden="true"><path class="tb-v" d="M6 2v8"/><path d="M2 6h8"/></svg></button>${cardBuy(r)}<a class="pill buy-p ro-all" href="${pagePath(r, true)}" data-ro="${esc(r.roaster)}">${LANG === "it" ? "Torrefattore" : "Roaster"}</a>
          ${(() => { const sv = hasBag(r), fresh = sv && savedAt.has(rowKey(r)) && Date.now() - savedAt.get(rowKey(r)) < 3000, it = LANG === "it";   /* (01/12/2026) Save; just saved, Saved for 3 s; then Remove (no little x) */
            return `<button type="button" class="pill bag-add${sv ? " in" : ""}${sv && !fresh ? " rm" : ""}" data-b="${i}" aria-pressed="${sv}" aria-label="${!sv ? (it ? "Salva nei miei sacchetti" : "Save to my bags") : fresh ? (it ? "Salvato nei miei sacchetti" : "Saved to my bags") : (it ? "Togli dai miei sacchetti" : "Remove from my bags")}">${!sv ? (it ? "Salva" : "Save") : fresh ? (it ? "Salvato" : "Saved") : (it ? "Rimuovi" : "Remove")}</button>${""   /* (06/12/2026) "Remove the follow button": no Follow pill under a coffee; following is on the roaster's own page */}`; })()}
        </div></article>`;   /* (30/11/2026) a bag's own rows show on My bags only, not under the coffee in the list */ }).join("") : (() => { if (shelfRo) { const an = $("askNote"), back = `<a href="#" class="ro-back-q">${LANG === "it" ? "Torna a tutti i caffè" : "Back to all coffees"}</a>`;
            if (!an.hidden && an.textContent) { an.innerHTML = esc(an.textContent).replace(/([^.])$/, "$1.") + "<br>" + back + "."; return ""; } return `<p class="muted" style="padding:16px 0;margin:0">${back}.</p>`; }
          /* nothing found: one sentence with ways on, searches that work in it; then, on its own line, the way to ask for a roaster */
          if (shelfY) return "";   /* (01/12/2026) For you with nothing to learn from: its own note only, no "Try instead" */
          const tries = tryPicks(LANG === "it").map((x) => `<a href="#" class="try-q" data-q="${x}">${x}</a>`).join(", ");
          const mail = `<a href="#" class="mail-me" data-s="Missing coffee">${shelfV !== "all" ? "email me" : "Email me"}</a> and I’ll add it.`;
          void mail; const msg = (LANG === "it" ? "Prova invece: " : "Try instead: ") + tries + ".";   // the Try line is back (30/11/2026: "if the search gives zero results re-add try instead"), the email line stays out
          const tryQ = "";
          if (!msg) return "";
          // (30/11/2026: "Try instead together with results") in the band itself, after the count, wrapping like the Drop's reason
          { const an0 = $("askNote"); if (!an0.hidden && an0.textContent && an0.classList.contains("nb-band")) { const t0 = an0.textContent.trim(); an0.innerHTML = esc(t0).replace(/([^.])$/, "$1.") + " " + msg; an0.classList.add("nb-why"); return ""; } }
          const an = $("askNote"); if (!an.hidden && an.textContent && !an.classList.contains("nb-band")) { an.innerHTML = esc(an.textContent).replace(/([^.])$/, "$1.") + "<br>" + msg + tryQ; return ""; }   /* the one-line band keeps its one line (its hidden second line made it scroll past "you."; 28/11/2026): the ways on go under it */
          return `<p class="muted no-res" style="padding:12px 0 16px;margin:0">${msg}</p>`; })();
    const left = list.length - Math.min(shelfN, list.length);
    $("shelfMore").hidden = false; $("shelfMore").removeAttribute("aria-hidden");
    $("shelfMore").textContent = left > 0 ? (() => { const whole = !q && !wk && !qActive() && !shelfRo;   /* a roaster's page counts its own coffees, not the whole list (27/11/2026) */ const more = Math.max(left, (shelfPart && whole ? shelfPart : list.length) - Math.min(shelfN, list.length)); const total = whole ? (window.__coN || shelfPart || list.length) : list.length; return `Load ${Math.min(shelfStep(), more)} more (${Math.max(0, total - Math.min(shelfN, list.length)).toLocaleString("en-GB")} ${LANG === "it" ? "rimasti" : "left"})`;   /* (10/12/2026) "write next to total left" */ /* (09/12/2026) "the total changes every 20 I load": in brackets, how many are still to come */ })() : !list.length && q ? "Clear search" : !list.length && qActive() && !shelfRo ? "Clear the filters" : "Back to top";   // the end of the list: a way back up
    $("shelfMore").dataset.top = left > 0 ? "" : "1"; $("shelfMore").dataset.clear = !list.length && q ? "1" : ""; $("shelfMore").dataset.unfilter = !list.length && !q && qActive() && !shelfRo ? "1" : "";
    /* (07/12/2026) "specialty only": under the list, its size and that it is specialty only, in one grey line ("1,783 coffees. Specialty only.") */
    { let sp = document.getElementById("shelfSpec"); if (!sp) { sp = document.createElement("p"); sp.id = "shelfSpec"; sp.className = "shelf-spec"; $("shelfMore").before(sp); }
      const it = LANG === "it", whole = !q && !wk && !qActive() && !shelfRo, tot = whole ? (window.__coN || shelfPart || list.length) : list.length;
      /* (07/12/2026) "no dead ends": a search that finds nothing says so and offers the three nearest things the list does have
         (a roaster, an origin, a note or a variety spelled close to it), else three searches to try */
      if (!list.length && q) { const fd0 = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), words = fd0(q).split(/\s+/).filter((w) => w.length >= 3), lev = (a, b) => { if (Math.abs(a.length - b.length) > 3) return 9; const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let pr = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, pr + (a[i - 1] === b[j - 1] ? 0 : 1)); pr = t; } } return d[b.length]; };
        const terms = new Map(); for (const r of shelf) { [r.roaster, ...String(r.origin || "").split(/\s*\/\s*/), r.variety && String(r.variety).split(",")[0], ...(Array.isArray(r.notes) ? r.notes.slice(0, 3) : [])].forEach((t) => { if (!t) return; const k = fd0(String(t)); if (k.length >= 3 && k.length <= 28 && !terms.has(k)) terms.set(k, String(t).trim()); }); }
        const near = []; for (const [k, t] of terms) { let best = 9; for (const w of words) for (const kw of k.split(/\s+/)) { const d = lev(w, kw); if (d < best) best = d; } const lim = Math.max(1, Math.min(3, Math.round((words[0] || "").length / 3))); if (best <= lim) near.push([best, t]); }
        near.sort((a, b) => a[0] - b[0] || a[1].length - b[1].length); const pick = [...new Set(near.map((x) => x[1]))].slice(0, 3);
        const alt = pick.length ? pick : (it ? ["Gesha", "Naturale dall'Etiopia", "Fruttato, sotto £15"] : ["Gesha", "Natural Ethiopia", "Fruity, under £15"]);
        const esc0 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
        sp.hidden = false; sp.classList.add("sp-none");
        sp.innerHTML = `<span class="sp-h">${window.__noList ? (it ? "Senza segnale ci sono solo i caffè di oggi." : "No signal, so only today's coffees are here.") : `${it ? `Niente per “${esc0(q)}”.` : `Nothing for “${esc0(q)}”.`} ${pick.length ? (it ? "Forse cercavi:" : "Did you mean:") : (it ? "Prova:" : "Try:")}`}</span>` + (window.__noList ? [] : alt).map((t) => `<button type="button" class="sp-q" data-q="${esc0(t)}">${esc0(t)}</button>`).join("")
          + `<button type="button" class="sp-brew">${it ? "Ce l’ho: dammi la ricetta" : "I have this bag: get its recipe"}</button>`;
        sp.querySelector(".sp-brew").onclick = () => window.__brewTyped(document.getElementById("askIn").value.trim() || q);
        sp.querySelectorAll(".sp-q").forEach((b) => b.onclick = () => { const a = document.getElementById("askIn"); a.value = b.dataset.q; a.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("askForm").requestSubmit(); });
      } else { sp.classList.remove("sp-none");
      /* (08/12/2026) "Remove that line at the end of the coffee list from everywhere": no "1,783 coffees. Specialty only." under a list;
         the line is kept only for a search that finds nothing, above */
      sp.hidden = true; sp.textContent = ""; } }
    fitsCheck();
    $("shelf").querySelectorAll("button[data-i]").forEach((b) => b.onclick = () => { const r = shelf[+b.dataset.i]; window.__fromBags = false;
      try { if (!b.closest(".item.brewing, .item.it-brewing, .item.it-open")) window.__fySig("open", r); } catch (e) {}   // (09/12/2026) a coffee opened teaches For you a little
      if (brewIn && b.closest(".item.brewing")) { brewShut(); brewBack(); return; }   // Close on the open coffee: it folds, and the page is where it was
      if (!(window.__pageBrew && window.__brewFrom)) { const it = b.closest(".item"); window.__brewFrom = { key: rowKey(r), top: it ? it.getBoundingClientRect().top : null, y: scrollY }; }   /* (01/12/2026) where the coffee sat on the screen, for Close; the chat's own click keeps the first one */
      { const it = b.closest(".item"); if (it && it.classList.contains("it-brewing") && !window.__pageBrew) { try { $("gdX").click(); } catch (e) {} return; }   /* (06/12/2026) Close on a coffee being brewed in its card */
        if (window.__brewChat && !window.__pageBrew && it && !window.__brewHereEl) { window.__brewHere = it;
          /* (06/12/2026) "what would it take for the brew to be there already": the card opens at once with the recipe's outline (the kit pill and its
             lines), and the numbers fill it as soon as they are worked out (about 0.3 s later) */
          if (!it.querySelector(".brew-skel")) { const sk = document.createElement("div"); sk.className = "brew-skel"; sk.setAttribute("aria-hidden", "true");
            /* (08/12/2026) "pills in position but grey, with the animation; then only the content eases in, no move": the outline is the card's own
               pills (kit, recipe, the two buttons), sized and coloured as the last recipe drawn on this phone */
            let g = {}; try { g = JSON.parse(localStorage.getItem("v60.skel") || "{}") || {}; } catch (x) {}
            /* (09/12/2026) "this black widget I see on loading recipe": the colours were saved in the theme of that moment, so a recipe last drawn in
               dark mode left black blocks in light mode. They are used only in the same theme (the page colour they were saved with). A see-through colour (a pill drawn by its ::before) or an unknown card height is never used: the outline went invisible */
            const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim(), same = g.bg === bg;
            const px = (v, d) => (typeof v === "number" && v >= 0 && v < 2000 ? v : d), col = (v) => (same && typeof v === "string" && /^(rgb|color|#)[\w\s(),.\/#-]*$/.test(v) && !/[,\/]\s*0\)$/.test(v) ? `background-color:${v}` : "");
            sk.innerHTML = `<i class="bs-pill" style="height:${px(g.p, 50)}px;${col(g.pc)}"></i>` + `<i class="bs-card" style="height:${px(g.c, 0) || 380}px;${col(g.cc)}"></i>`
              + `<span class="bs-acts" style="height:${px(g.a, 50)}px"><i style="${col(g.bc)}"></i><i style="${col(g.bc)}"></i></span>`;
            it.appendChild(sk);
            /* (09/12/2026) "the placeholder pills a little longer, then the text appears, no other weird moves": the outline shows for at least
               2 s, the other coffees fade at once (not when the card lands), and it goes only once the card is in its place in the list */
            const t0 = performance.now(); document.documentElement.classList.add("brew-opening"); setTimeout(() => document.documentElement.classList.remove("brew-opening"), 4500);   // never left on
            /* (08/12/2026) "make everything appear with ease, not all of a sudden": the placeholder goes as the card comes, and the card fades
               and rises into its place, once, when it opens (not on each choice picked after) */
            const placed = () => { const tk = it.querySelector("#gdTalk"); return !!(tk && it.classList.contains("it-brewing") && document.documentElement.classList.contains("brew-here") && tk.offsetHeight > 0); };
            const drop = (late) => { try { if (!sk.isConnected) { document.documentElement.classList.remove("brew-opening"); return; }
                if (!late && !placed()) { setTimeout(() => drop(performance.now() - t0 > 3500), 50); return; }   // the card is in its place in the list first
                const tk = it.querySelector("#gdTalk"), sum = tk && tk.querySelector(".gb-sum"), acts = tk && tk.querySelector(".gb-wait .gb-acts, .gb-acts");
                if (!(tk && sum)) { sk.remove(); document.documentElement.classList.remove("brew-opening"); return; }
                /* the outline stays where it is, still shimmering, with the card laid out (hidden) under it, so nothing below moves; after 2 s in
                   all, the recipe fades in over it (backgrounds match, so only the words appear) */
                sk.style.top = sk.offsetTop + "px"; sk.classList.add("bs-under", "bs-hold");
                const reveal = () => { try { sk.classList.remove("bs-hold"); document.documentElement.classList.remove("brew-opening"); it.classList.add("brew-ease");
                  setTimeout(() => { try { sk.remove(); it.classList.remove("brew-ease");
                    const S = sum.getBoundingClientRect(), bn = tk.querySelector(".gb-more > button"), A = (bn || acts) && (bn || acts).getBoundingClientRect(), crd = tk.querySelector(".gd-brew");
                    const cc = crd ? getComputedStyle(crd, "::before").backgroundColor : "";
                    localStorage.setItem("v60.skel", JSON.stringify({ bg: getComputedStyle(document.documentElement).getPropertyValue("--bg").trim(), p: Math.round(S.height), pc: getComputedStyle(sum).backgroundColor, c: A && A.height ? Math.max(0, Math.round(A.top - S.bottom - 16)) : 0, cc, a: A && A.height ? Math.round(A.height) : 50, bc: bn ? getComputedStyle(bn).backgroundColor : "" })); } catch (x) {} }, 420);
                  } catch (x) {} };
                const wait = 1000 - (performance.now() - t0);   /* (09/12/2026) "make the font appear quicker": 1 s, was 2 */ if (wait > 0 && !late) setTimeout(reveal, wait); else reveal();
              } catch (x) { document.documentElement.classList.remove("brew-opening"); } };
            const mo = new MutationObserver(() => { if (!sk.isConnected) { mo.disconnect(); return; } if (it.querySelector("#gdTalk .gd-brew .gb-sum") || !it.classList.contains("it-brewing") && !window.__brewHere && !window.__brewHereEl) { mo.disconnect(); requestAnimationFrame(() => requestAnimationFrame(() => drop())); } });   /* two frames: the card's lines are laid out in them, so nothing shifts once it shows */
            mo.observe(it, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); setTimeout(() => { mo.disconnect(); drop(true); }, 4000); } } }
      if (window.__brewChat && !window.__pageBrew) { try { window.__brewChat(r); return; } catch (e) {} }   /* (01/12/2026) the list's Brew goes to the chat: Goccio sets it up and counts you through it */
      brewThis(r, true, true); });
    placeBrew();
    $("shelf").querySelectorAll("a[data-ro]").forEach((b) => b.onclick = (e) => { e.preventDefault(); openRoaster(b.dataset.ro); });
    // a coffee's name is a real link to its own page, for search engines and for "open in a new tab"; a plain tap brews it here (29/11/2026)
    /* (03/12/2026) a click on the name opens the coffee's recipe right here, as /#brew=<its link> does: no page in between. The link still
       points to the coffee's own page, for Google, a new tab (cmd-click) and Enter from the keyboard */
    $("shelf").querySelectorAll("a.pl[data-pl]").forEach((a) => a.onclick = (e) => { e.stopPropagation(); if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || e.detail === 0) return;
      const r = shelf[+a.dataset.pl]; if (!r) return; e.preventDefault(); window.__fromBags = false;
      const it = a.closest(".item"); window.__brewFrom = { key: rowKey(r), top: it ? it.getBoundingClientRect().top : null, y: scrollY };
      if (brewIn && it && it.classList.contains("brewing")) return; brewThis(r, true, true); });
    // Save saves straight away; Saved asks first: one tap shows a red Remove?, a second takes it out of your bags. Back to Saved after 3 s
    $("shelf").querySelectorAll("button[data-b]").forEach((b) => b.onclick = () => { const r = shelf[+b.dataset.b], adding = !hasBag(r), from = b.getBoundingClientRect(), k = rowKey(r);
      if (!adding && b.classList.contains("rm") === false) return;   /* Saved, the first 3 s: a second tap does nothing; Remove takes it out */
      if (adding) savedAt.set(k, Date.now()); else savedAt.delete(k);
      toggleBag(r); renderShelf(); if (adding) { flyToBags(from); setTimeout(() => { if (!hasBag(r)) return; const nb = [...$("shelf").querySelectorAll("button[data-b]")].find((x) => shelf[+x.dataset.b] === r); if (!nb) return;
        const it = LANG === "it"; nb.classList.add("rm"); nb.textContent = it ? "Rimuovi" : "Remove"; nb.setAttribute("aria-label", it ? "Togli dai miei sacchetti" : "Remove from my bags"); }, 3000); } });
    $("shelf").querySelectorAll("button[data-bx]").forEach((b) => b.onclick = () => { const r = shelf[+b.dataset.bx]; if (r && hasBag(r)) { toggleBag(r); renderShelf(); } });
    /* (30/11/2026) on a phone, a coffee swiped right is saved to My bags, swiped left opens its recipe. The card follows the finger
       sideways only, plainly, and goes back; a page that's scrolling up or down is never taken for a swipe */
    const SWIPE_ON = false;   /* (01/12/2026) off: the buttons show under every coffee, and a trackpad's sideways drift no longer catches a coffee (or the page) on a big screen */   /* (01/12/2026) back on: on a phone the swipe is the only way to Save, Buy or Brew from the list (the buttons are hidden there; a tap on the name still brews) */
    if (SWIPE_ON && !$("shelf")._sw) { const sh = $("shelf"); sh._sw = true; const IT = LANG === "it";
      /* (30/11/2026) Apple's way: pull a coffee right and Save and Buy come out side by side, left and Brew comes out. Let go part way
         and they stay open to tap (Buy is a real link, so it always opens the shop); pull all the way and it's saved, or brewed.
         A swipe never takes a coffee out of My bags. Each word shows only once the coffee has cleared it */
      let open = null;
      const acts = (el) => { let a = el.querySelector(":scope > .sw-acts"); if (a) return a;
        const b = el.querySelector("button[data-b]"), r = b && shelf[+b.dataset.b], saved = !!(r && hasBag(r)), buy = el.querySelector("a.buy-p:not(.ro-all)");
        a = document.createElement("div"); a.className = "sw-acts";
        a.innerHTML = `<button type="button" class="sw-a sw-save${saved ? " done" : ""}" tabindex="-1">${saved ? (IT ? "Salvato" : "Saved") : (IT ? "Salva" : "Save")}</button>` +
          (buy ? `<a class="sw-a sw-buy" tabindex="-1" target="_blank" rel="noopener" href="${buy.getAttribute("href").replace(/"/g, "&quot;")}">${buy.innerHTML.trim().replace(/\s*<span class="buy-pr">/, "&nbsp;<span class=\"buy-pr\">") || (IT ? "Compra" : "Buy")}</a>` : "") +
          `<button type="button" class="sw-a sw-brew" tabindex="-1">${IT ? "Prepara" : "Brew"}</button>`;
        el.appendChild(a); const sv = a.querySelector(".sw-save"), by = a.querySelector(".sw-buy"); if (by) a.style.setProperty("--bx", (sv.offsetWidth + 4) + "px");
        a.querySelector(".sw-save").onclick = (e) => { e.stopPropagation(); swDo(el, "save"); };
        if (by) by.addEventListener("click", (e) => { e.stopPropagation(); try { localStorage.setItem("v60.swiped", "1"); } catch (x) {} setTimeout(() => close(el), 300); });
        a.querySelector(".sw-brew").onclick = (e) => { e.stopPropagation(); swDo(el, "brew"); };
        return a; };
      /* (01/12/2026) the swipe, rebuilt for the thumb. Geometry is measured once when a finger takes hold, never while it moves; the
         finger's moves are painted once a frame; letting go reads the flick as well as the distance; a glide can be caught mid-way */
      const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
      const geom = (el) => { const a = acts(el), nt = el.querySelector(".name .s-t"), er = el.getBoundingClientRect(), two = innerWidth >= 1000 && getComputedStyle(sh).display === "grid";
        const sv = a.querySelector(".sw-save"), by = a.querySelector(".sw-buy"), bw = a.querySelector(".sw-brew");
        const L = two ? 0 : Math.max(0, er.left), R = two ? 0 : Math.max(0, document.documentElement.clientWidth - er.right), st = el.style;
        if (!el.querySelector(":scope > .sw-fade")) { const f = document.createElement("i"); f.className = "sw-fade"; f.setAttribute("aria-hidden", "true"); el.appendChild(f); }
        st.setProperty("--se-l", L + "px"); st.setProperty("--se-r", R + "px"); try { const bg = getComputedStyle(document.body).backgroundColor; if (bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) st.setProperty("--sw-bg", bg); } catch (e) {}
        /* (01/12/2026) the whole coffee slides left; Brew, Buy and Save wait stacked under its right edge, where the thumb is */
        const mv = [...el.children].filter((c) => !c.matches(".sw-acts, .sw-fade")); mv.forEach((m) => m.classList.add("sw-mv"));
        st.setProperty("--nt", "0px"); st.setProperty("--nh", Math.round(er.height) + "px");
        return el.__g = { mv, a, f: el.querySelector(":scope > .sw-fade"), travel: (st.setProperty("--sw-w", (Math.max(sv.offsetWidth, by ? by.offsetWidth : 0, bw.offsetWidth) + 16) + "px"), Math.max(sv.offsetWidth, by ? by.offsetWidth : 0, bw.offsetWidth) + 16), frac: 0.35 }; };
      const G = (el) => el.__g || geom(el);
      /* each move writes a transform and an opacity straight onto the three things that change, nothing else: no layout, no restyling of the coffee */
      const paint = (el, d) => { const g = G(el), q = Math.max(0, -d), p = Math.min(1, q / g.travel); if (!el.classList.contains("sw-on")) el.classList.add("sw-on"); el.__d = d;
        const tx = "translate3d(" + d + "px,0,0)"; for (const m of g.mv) m.style.transform = tx;
        g.a.style.transform = "translate3d(" + (g.travel + d) + "px,0,0)"; g.a.style.opacity = Math.min(1, p / 0.6).toFixed(3); if (g.f) g.f.style.opacity = Math.min(1, q / 24).toFixed(3); };
      /* where the coffee is on screen this instant, glide or not */
      const where = (el) => { try { const g = el.__g, m = g && g.mv[0], t = m && getComputedStyle(m).transform; if (t && t !== "none") return new DOMMatrixReadOnly(t).m41; } catch (e) {} return el.__d || 0; };
      const tidy = (el) => { if (el.__g) for (const m of el.__g.mv) { m.style.transform = ""; m.classList.remove("sw-mv"); } el.classList.remove("sw-on", "sw-open", "sw-back", "sw-slow"); el.querySelectorAll(":scope > .sw-acts, :scope > .sw-fade").forEach((x) => x.remove());
        ["--se-l", "--se-r", "--nb", "--bb", "--nt", "--nh", "--sw-ms", "--sw-bg", "--sw-w"].forEach((k) => el.style.removeProperty(k)); el.__g = null; el.__d = 0; };
      const settle = (el, d, ms = 360, slow = false) => { clearTimeout(el.__st); G(el); el.style.setProperty("--sw-ms", ms + "ms"); el.classList.add("sw-back"); el.classList.toggle("sw-slow", slow); paint(el, d);
        el.__st = setTimeout(() => { el.classList.remove("sw-back", "sw-slow"); if (d === 0 && open !== el && it !== el) tidy(el); }, ms + 40); };
      const hold = (el) => { const d = el.classList.contains("sw-on") ? where(el) : 0; clearTimeout(el.__st); el.classList.remove("sw-back", "sw-slow", "sw-open"); if (open === el) open = null; if (!el.classList.contains("sw-on")) geom(el); paint(el, d); return d; };   /* a finger takes it, wherever it is */
      const openIt = (el, ms = 360) => { if (open && open !== el) close(open); try { window.__swHintAct && window.__swHintAct(); } catch (e) {} open = el; el.classList.add("sw-open"); settle(el, -G(el).travel, ms); };
      const close = (el, ms = 320) => { if (!el) return; if (open === el) open = null; el.classList.remove("sw-open"); if (!el.classList.contains("sw-on")) return; settle(el, 0, ms); };
      const swDo = (el, k) => { try { window.__swHintAct && window.__swHintAct(); } catch (e) {} try { localStorage.setItem("v60.swiped", "1"); document.documentElement.classList.remove("sw-hint"); } catch (e) {}
        if (k === "save") { const b = el.querySelector("button[data-b]"), r = b && shelf[+b.dataset.b], sv = el.querySelector(":scope > .sw-acts .sw-save");
          if (!r || hasBag(r) || !sv) return close(el);
          /* the button answers under the thumb at once (Saved), the dot flies to My bags from it, then the notes come back; the list redraws only when nothing is moving */
          const from = sv.getBoundingClientRect(); toggleBag(r); sv.textContent = IT ? "Salvato" : "Saved"; sv.classList.add("done");
          try { flyToBags({ left: from.left + from.width / 2 - 8, top: from.top + from.height / 2 - 8, width: 16, height: 16 }); } catch (e) {}
          const redraw = () => (open || it) ? setTimeout(redraw, 500) : renderShelf();
          setTimeout(() => { close(el); setTimeout(redraw, 420); }, 420); return; }
        if (k === "brew") { const b = el.querySelector("button.btn[data-i]"); clearTimeout(el.__st); if (open === el) open = null; tidy(el); if (b) b.click(); } };
      /* letting go: a flick decides first (faster than 0.35 px a millisecond), then how far it has come */
      const release = (el, d, d0 = 0, v = 0) => { const g = G(el), T = g.travel, q = Math.max(0, -d), was = -d0 > T * 0.5;
        const go = v < -0.35 ? true : v > 0.35 ? false : was ? q > T * (1 - g.frac) : q > T * g.frac;
        const dist = go ? Math.abs(T - q) : q, ms = Math.round(clamp(dist / Math.max(Math.abs(v), 0.85), 220, 420));
        if (go) openIt(el, ms); else close(el, ms); };
      const noPills = () => false;   /* (01/12/2026) Brew, Buy and Save show under every coffee on a phone too: no swipe, no hint, no peek */   /* (01/12/2026) a coffee swipes only where its buttons are hidden (a phone); where Brew, Buy and Save show under it, it never moves */
      const ok = (e) => { if (!noPills()) return null; const el = e.target.closest(".item"); return el && el.querySelector("button.btn[data-i]") && !e.target.closest(".big-row, .bag-ro, .rl-row, .brew-host, .w-row, input, textarea, select") ? el : null; };
      // a tap anywhere else, or the page scrolling, puts an open coffee back
      document.addEventListener("pointerdown", (e) => { if (open && !e.target.closest(".sw-open .sw-acts .sw-a")) { const o = open; if (o.contains(e.target) && e.pointerType === "touch") { o.__tapClose = true; return; }   /* (01/12/2026) a finger back on the open coffee picks it up where it is: dragged, it carries on from there; only a plain tap shuts it */
        if (o.contains(e.target)) { e.preventDefault(); o.__eat = true; } close(o); } }, true);
      sh.addEventListener("click", (e) => { const el = e.target.closest(".item"); if (el && el.__eat) { el.__eat = false; e.preventDefault(); e.stopPropagation(); } }, true);
      addEventListener("scroll", () => { window.__lastScroll = Date.now(); if (open) close(open); }, { passive: true });
      /* (01/12/2026) a tap on a coffee anywhere but its name, a link or a button slides Save and Buy out, as a short swipe right does: found by touching it */
      sh.addEventListener("click", (e) => { if (!matchMedia("(pointer:coarse)").matches) return; const el = ok(e); if (!el || open === el || el.__eat) return;
        if (e.target.closest("a:not(.pl), button, input, label, .sw-acts, [role=button]")) return; geom(el); openIt(el); });   /* the name too, now it no longer brews */
      // a trackpad's sideways scroll; the glide that carries on after the fingers lift is let go, never read as a second swipe
      { let wEl = null, wd = 0, wd0 = 0, wT = 0, quiet = 0, qT = 0; sh.addEventListener("wheel", (e) => {
          if (quiet && Math.sign(-e.deltaX) !== quiet && Math.abs(e.deltaX) > 2) { quiet = 0; clearTimeout(qT); }   /* the fingers turned back: a new swipe, read at once */
          if (quiet) { if (e.cancelable && Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.preventDefault(); clearTimeout(qT); qT = setTimeout(() => { quiet = 0; }, 220); return; }
          if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.5 && !wEl) return; const el = ok(e); if (!el) return;
          if (wEl !== el) { if (open && open !== el) close(open); wEl = el; wd = wd0 = hold(el); }
          if (e.cancelable) e.preventDefault(); wd = Math.min(0, Math.max(-G(el).travel, wd - e.deltaX)); paint(el, wd);
          clearTimeout(wT); wT = setTimeout(() => { const d = wd, d0 = wd0, w = wEl; wEl = null; wd = 0; wd0 = 0; quiet = Math.sign(d - d0) || 1; clearTimeout(qT); qT = setTimeout(() => { quiet = 0; }, 220); release(w, d, d0, 0); }, 140); }, { passive: false }); }
      let it = null, x0 = 0, y0 = 0, dx = 0, d0 = 0, mode = "", pts = [], t0 = null, slop = 0;
      const speed = () => { const n = pts.length; if (n < 2) return 0; const b = pts[n - 1]; let a = pts[0]; for (const p of pts) if (b.t - p.t <= 90) { a = p; break; } return b.t - a.t > 4 ? (b.x - a.x) / (b.t - a.t) : 0; };   /* px a millisecond over the last 90 ms */
      sh.addEventListener("touchstart", (e) => { if (e.touches.length > 1) { if (it && mode === "x") release(it, dx, d0, 0); it = null; mode = ""; return; } const el = ok(e); if (!el || e.target.closest(".sw-open .sw-acts .sw-a")) return;
        it = el; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; mode = ""; pts = []; t0 = { t: e.timeStamp, x: x0 };
        if (el.classList.contains("sw-back") && el.classList.contains("sw-on")) { d0 = hold(el); dx = d0; mode = "x"; slop = 0; pts = [{ t: e.timeStamp, x: x0 }]; } }, { passive: true });   /* caught mid-glide: it stops under the finger */
      sh.addEventListener("touchmove", (e) => { if (!it) return; const t = e.touches[0], mx = t.clientX - x0, my = t.clientY - y0;
        if (!mode) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; mode = Math.abs(mx) > Math.abs(my) * 1.3 ? "x" : "y"; if (mode === "y") { it.__tapClose = false; it = null; return; }
          if (open && open !== it) close(open); d0 = hold(it); slop = mx; pts = t0 ? [t0] : []; }
        /* the few pixels a browser holds back before it calls it a swipe (8 on an iPhone, about 20 on Android) are given back over the next 48,
           so the words never jump as the swipe takes hold and end up exactly under the finger */
        if (mode !== "x") return; if (e.cancelable) e.preventDefault(); const T = G(it).travel, raw = d0 + mx - slop * Math.max(0, 1 - Math.abs(mx - slop) / 48);
        dx = raw > 0 ? 0 : raw < -T ? -T + (raw + T) * 0.18 : raw;   /* past the end it gives a little, like elastic */
        pts.push({ t: e.timeStamp, x: t.clientX }); if (pts.length > 8) pts.shift(); paint(it, dx); }, { passive: false });   /* painted at once: the browser already hands over one move a frame, so waiting for the next frame would only trail the finger */
      sh.addEventListener("touchend", (e) => { if (!it) return; const el = it, m = mode, tc = el.__tapClose, v = speed(), d = dx; el.__tapClose = false;
        it = null; mode = ""; if (m === "x") { paint(el, d); release(el, d, d0, e.timeStamp - (pts.length ? pts[pts.length - 1].t : 0) > 120 ? 0 : v); } else if (tc && open === el) { el.__eat = true; close(el); } }, { passive: true });   /* a finger that stopped before lifting isn't a flick */
      sh.addEventListener("touchcancel", () => { if (it && mode === "x") { const el = it, d = dx; it = null; mode = ""; release(el, d, d0, 0); } it = null; mode = ""; }, { passive: true });
      try { if (noPills() && !localStorage.getItem("v60.swiped")) document.documentElement.classList.add("sw-hint"); } catch (e) {}
      /* (01/12/2026) the hint is the info line for a moment: when the day's line first comes into view it reads "Swipe a coffee right…",
         then fades over to "77 new coffees…" in the same place, and stays that. Every visit until the first swipe */
      try { if (noPills() && !localStorage.getItem("v60.swiped") && "IntersectionObserver" in window && !sh._hintOnce) { sh._hintOnce = true;
        const HINT = LANG === "it" ? "Scorri un caffè a sinistra per prepararlo, comprarlo o salvarlo." : "Swipe a coffee left to brew, buy or save it.";
        const cur = () => sh.querySelector(".grp.day-g"), seen = (h) => { if (!h || !h.offsetHeight || document.hidden) return false; const r = h.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight - 40; };
        const swap = (txt, then) => { const h = cur(), sp = h && h.querySelector(".day-t"); if (!sp) return then && then(); sp.style.transition = "opacity .25s ease"; sp.style.opacity = "0";
          setTimeout(() => { const h2 = cur(), sp2 = h2 && h2.querySelector(".day-t"); if (sp2) { if (txt) sp2.textContent = txt; else { const t = (window.__dayT || {})[h2.dataset.shown || h2.dataset.day]; if (t) sp2.innerHTML = t; } sp2.style.transition = "opacity .25s ease"; sp2.style.opacity = ""; setTimeout(() => { sp2.style.transition = ""; }, 300); } if (then) then(); }, 250); };
        /* (01/12/2026) the hint stays until the line pins under the top bar; from then on it counts the coffees */
        /* (01/12/2026) the hint stays, pinned or not, until the first swipe: then it fades to the day's count for good */
        window.__swHintAct = () => { if (window.__swHintDone) return; window.__swHintDone = true; try { localStorage.setItem("v60.swiped", "1"); document.documentElement.classList.remove("sw-hint"); } catch (e) {} swap(null); }; } } catch (e) {}
      /* (30/11/2026) first visit: the first coffee shows once what's under it, sliding right to Save and Buy, then left to Brew, then home */
      /* (01/12/2026) the hint on the list: once the first coffee is wholly on screen, it slides slowly right, part way, so Save and Buy only start to fade in, then home. Until the first swipe, a few visits */
      try { if (noPills() && !localStorage.getItem("v60.swiped") && (+localStorage.getItem("v60.peeked") || 0) < 3 && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const first = () => [...sh.querySelectorAll(".item")].find((x) => { if (!x.querySelector("button.btn[data-i]") || !x.offsetHeight) return false; const q = x.getBoundingClientRect(); return q.top >= 60 && q.bottom <= innerHeight - 20; });
        let done = false; const look = () => { if (done) return; const f = first(), r = f && f.getBoundingClientRect(); if (!r || r.top < 60 || r.bottom > innerHeight - 20 || document.hidden || Date.now() - (window.__lastScroll || 0) < 1500) return setTimeout(look, 500); done = true;
          setTimeout(() => { const el = first(); if (!el || open || it) return; try { localStorage.setItem("v60.peeked", String((+localStorage.getItem("v60.peeked") || 0) + 1)); } catch (e) {}
            const free = () => el.isConnected && open !== el && it !== el; if (!free()) return; const T = geom(el).travel;
            settle(el, -Math.round(T * 0.3), 1300, true); setTimeout(() => { if (free() && el.classList.contains("sw-on")) settle(el, 0, 1300, true); }, 2600); }, 700); };
        setTimeout(look, 1200); } } catch (e) {} }
    try { bindBag($("shelf")); } catch (e) {}   /* the bag's rows under a bookmarked coffee */   // a tap saves, a second tap takes it out again, at once
  }




