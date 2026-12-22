  // ---------- storage (this device only) ----------
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const DEFAULTS = { text: "", brewer: "v60", goal: "light", serve: "hot", dose: 15, doses: {}, method: "best", aeroWay: "standard", switchWay: "kasuya", roast: "auto", process: "auto", bag: null };
  // a refresh starts with no coffee picked (goal, dose and method are kept); the journal and settings stay
  let state = { ...DEFAULTS, ...store.get("v60.state", {}), text: "", bag: null, process: "auto", roast: "auto" };
  // zero: permanent C40 zero offset in clicks (default 0). The old "grinder" key is ignored on purpose.
  let prefs = { coffees: {}, zero: 0, mill: "words", sound: true, buzz: true, keepAwake: true, water: null, ...store.get("v60.prefs", {}) };
  if (prefs.mill === "ditting") prefs.mill = "words";   // the Ditting left the list (28/11/2026)
  delete prefs.grinder;
  let journal = store.get("v60.log", []);
  const saveState = () => store.set("v60.state", state);
  const lastSeen = store.get("v60.last", null);   // the coffee of the last recipe built here: offered again on the next visit
  const savePrefs = () => store.set("v60.prefs", prefs);
  const saveJournal = () => { if (!window.__demoJ) store.set("v60.log", journal.slice(0, 200)); };

  // ---------- reading the bag ----------
  const COUNTRIES = ["Ethiopia","Kenya","Colombia","Panama","Costa Rica","Guatemala","El Salvador","Honduras","Nicaragua","Peru","Bolivia","Ecuador","Brazil","Burundi","Rwanda","Uganda","Tanzania","Yemen","Indonesia","Sumatra","Papua New Guinea","Mexico","China","Yunnan","Taiwan","India","Myanmar","Thailand","Vietnam","Congo","Malawi","Zambia","Jamaica","Hawaii","Dominican Republic","Timor"];
  const ROASTERS = ["sey","la cabra","tim wendelboe","manhattan","april","coffee collective","square mile","kiss the hippo","assembly","carnival","climpson","dak","onyx","friedhats","origin","colonna","round hill","dark arts","workshop","clifton","crankhouse","sweven","quarter horse","outpost","north star","obadiah","dear green","steampunk","manumit","pharmacie","skylark","horsham","cult","blossom","hasbean","rave","curve","ozone","girls who grind","neighbourhood"];
  const DELICATE = /gesha|geisha|sidra|pink bourbon|wush ?wush|eugenioides|laurina|sudan rume/;
  const VARIETY_RE = /mundo novo|gesha|geisha|sidra|pink bourbon|wush ?wush|eugenioides|laurina|sudan rume|sl28|sl34|ruiru|batian|red bourbon|yellow bourbon|bourbon|typica|caturra|catuai|castillo|pacamara|74110|74158|heirloom|landrace|chiroso/;

  /* (03/12/2026) the coffee said in Italian, as people type it on /it ("Etiopia lavato, tostatura chiara"): its words read as the English
     ones, so the chat no longer asks where it's from and how dark it is after being told. An accented letter ends a word without \b */
  const IT_WORDS = [[/\betiopia\b/g, "ethiopia"], [/\bbrasile\b/g, "brazil"], [/\bruanda\b/g, "rwanda"], [/\bmessico\b/g, "mexico"], [/\bper[uù](?![\wà-ÿ])/g, "peru"],
    [/\bpapua nuova guinea\b/g, "papua new guinea"], [/\bkenia\b/g, "kenya"], [/\bcina\b/g, "china"],
    [/\bsemi[- ]?lavat[oiae]\b/g, "semi-washed"], [/\blavat[oiae]\b/g, "washed"], [/\bnatural[ei]\b/g, "natural"], [/\bdecaffeinat[oiae]\b/g, "decaf"], [/\banaerobic[oaie]\b/g, "anaerobic"],
    [/\btostatura (?:molto chiara|chiarissima)|\btostato molto chiaro\b/g, "very light roast"], [/\btostatura medio[- ]scura|\btostato medio[- ]scuro\b/g, "medium-dark roast"],
    [/\btostatura medio[- ]chiara|\btostatura per (?:il )?filtro/g, "light roast"], [/\bfermentat[oaie] con (?:i |il )?lievit\w*/g, "yeast"],   /* (03/12/2026) more of the bag's Italian words */
    [/\brepubblica dominicana\b/g, "dominican republic"], [/\bgiamaica\b/g, "jamaica"], [/\bt(?:h)?ailandia\b/g, "thailand"], [/\btimor est\b/g, "timor"],
    [/\btostatura chiara|\btostato chiaro\b/g, "light roast"], [/\btostatura media|\btostato medio\b/g, "medium roast"], [/\btostatura scura|\btostato scuro\b/g, "dark roast"]];

  function parseCoffee(text) {
    const raw = text || "";
    // anything after "Notes:" is tasting notes; never read process or roast from it
    const parts = raw.split(/\b(?:tasting notes|notes|flavou?r notes|tastes like)\s*[:\-–]/i);
    const t = " " + IT_WORDS.reduce((x, [re, en]) => x.replace(re, en), parts[0].toLowerCase()) + " ";
    const bagNotes = parts[1] ? parts[1].split(/[,·;\/]|\band\b/).map((s) => s.trim().replace(/\.$/, "")).filter((s) => s && s.length < 30).slice(0, 12) : [];
    let process = null;
    if (/\bdecaf|swiss water|mountain water|\bea process|sugar ?cane (?:decaf|process)|ethyl acetate/.test(t)) process = "decaf";
    else if (/yeast|inoculat|levadura/.test(t) && !/co-?ferment|infus|fruit|thermal|barrel|koji/.test(t)) process = "yeast";   /* (01/12/2026) a yeast alone is not a co-ferment */
    else if (/co-?ferment|infused|infusion|thermal shock|yeast|koji|inoculat|fruit ferment|barrel[- ]aged|whisk(?:e)?y barrel|rum barrel|wine barrel/.test(t)) process = "cofer";
    else if (/anaerob\w*\s+natural|natural\s+anaerob|anaer[oó]bico\s+natural|natural\s+anaer[oó]bico/.test(t) && !/washed|honey/.test(t)) process = "annatural";
    else if (/yeast|inoculat|levadura/.test(t) && !/co-?ferment|infus|fruit|thermal/.test(t)) process = "yeast";
    else if (/anaerob\w*\s+(?:fermented\s+)?(?:fully\s+)?washed|washed\s+anaerob|lavado\s+anaer[oó]bico|anaer[oó]bico\s+lavado/.test(t) && !/natural|honey/.test(t)) process = "anwashed";   /* (01/12/2026) sealed ferment, then washed */
    else if (/anaerob|carbonic|anoxic|double ferment|extended ferment|\d+\s?-?h(?:ou)?r|mosto|lactic/.test(t)) process = "anaerobic";
    else if (/wet[- ]hulled|giling basah/.test(t)) process = "hulled";
    else if (/monsoon/.test(t)) process = "monsooned";
    else if (/\baerobic/.test(t)) process = "aerobic";
    else if (/\bnatural\b|dry[- ]process|sun[- ]dried/.test(t) && !/pulped natural|natural pulped|cereja descascada/.test(t)) process = "natural";   /* (22/12/2026) a pulped natural brews as a honey, as the list's */
    else if (/\b(?:red|black|dark)\s+honey\b/.test(t)) process = "honeyd";
    else if (/\bhoney\b|pulped natural|natural pulped|cereja descascada|semi[- ]washed/.test(t)) process = "honey";
    else if (/\bwashed\b|wet[- ]process/.test(t)) process = "washed";
    let roast = null;
    if (/very light|ultra[- ]light|nordic|extra[- ]light/.test(t)) roast = "vlight";
    else if (/medium[- ]dark|full city/.test(t)) roast = "mdark";
    else if (/\bdark roast|espresso roast|french roast|italian roast|vienna roast/.test(t)) roast = "dark";
    else if (/medium[- ]light|light roast|lightly roasted|filter roast/.test(t)) roast = "light";
    else if (/medium roast|\bmedium\b/.test(t)) roast = "medium";
    // a roaster name counts only at the start, or as "<name> coffee/roasters" (so "Java Blossom" isn't Blossom)
    const roaster = ROASTERS.find((r) => { const e = r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp("^\\s*" + e + "\\b").test(t) || new RegExp("\\b" + e + "\\s+(coffee|roast)").test(t); }) || null;
    const origin = COUNTRIES.find((o) => t.includes(o.toLowerCase())) || null;
    const delicate = DELICATE.test(t);
    const variety = (t.match(VARIETY_RE) || [null])[0];
    return { process, roast, origin, delicate, variety, roaster, bagNotes };
  }

  // process × roast profiles: agitation, temperature and grind tendencies
  const PROCESS = {
    washed:    { label: "washed",              agit: 3, dT: 0,  dC: 0 },
    honey:     { label: "honey",               agit: 2, dT: 0,  dC: 0 },
    natural:   { label: "natural",             agit: 1, dT: -1, dC: 1 },
    anaerobic: { label: "anaerobic",           agit: 1, dT: -2, dC: 1 },
    // (01/12/2026) anaerobic washed: the sealed ferment adds fruit that turns sharp with heat, but washing leaves a clean, light body,
    // so it sits between the two: a degree cooler than washed, a click coarser, pours a little gentler than a washed coffee's
    anwashed:  { label: "anaerobic washed",    agit: 2, dT: -1, dC: 1 },
    // (01/12/2026) the fermented processes the list names most, each its own way. Estimates, like the rest: no measured brews yet.
    // Anaerobic natural: sealed ferment, then dried in the fruit: the heaviest and boozy-est, so the coolest and gentlest of them
    annatural: { label: "anaerobic natural",   agit: 1, dT: -3, dC: 1 },
    // Yeast fermented (no fruit or flavour added): a chosen yeast steers a clean ferment; brewed like an anaerobic washed, not a co-ferment
    yeast:     { label: "yeast fermented",     agit: 2, dT: -1, dC: 1 },
    // Red and black honey keep most of the fruit on while drying: closer to a natural than a white or yellow honey
    honeyd:    { label: "red or black honey",  agit: 1, dT: -1, dC: 1 },
    cofer:     { label: "co-ferment / infused", agit: 0, dT: -3, dC: 2 },
    decaf:     { label: "decaf",               agit: 1, dT: -2, dC: 2 },
    // 28/11/2026: three ways of processing the list names that used to fall to "not stated"
    hulled:    { label: "wet-hulled",          agit: 1, dT: -1, dC: 1 },   // giling basah: soft, low-acid beans that give up their flavour easily
    monsooned: { label: "monsooned",           agit: 1, dT: -2, dC: 1 },   // swollen, porous and very low in acid: quick to turn woody when pushed
    aerobic:   { label: "aerobic fermentation", agit: 1, dT: -2, dC: 1 },  // a long open ferment: fruit-forward, brewed as gently as an anaerobic
    // not stated: assume it could be fermented. Gentle pours, a little cooler and coarser.
    unsure:    { label: "process not stated (gentle)", agit: 1, dT: -1, dC: 1 },
  };
  // hard temperature ceilings: above these, ferment and dark-roast flavours turn harsh
  const T_CAP = { anwashed: 94, yeast: 94, annatural: 92, anaerobic: 93, cofer: 92, decaf: 92, unsure: 94, monsooned: 93, aerobic: 93 };
  const T_CAP_HARD = new Set(["anaerobic", "annatural", "cofer", "decaf"]);   // these caps hold whatever the roast
  const T_CAP_ROAST = { medium: 93, mdark: 90, dark: 87 };
  // roast not stated (28/11/2026): what the roaster sells it for says which way to lean. "For filter": towards a light roast (a degree hotter,
  // a click finer than the cautious middle); "for espresso": towards medium to medium-dark (2°C cooler, a click coarser). Your own pick still wins
  const leanOf0 = (c) => c && c.roast === "unsure" ? (c.lean === "filter" ? { T: 1, C: -1 } : c.lean === "espresso" ? { T: -2, C: 1 } : { T: 0, C: 0 }) : { T: 0, C: 0 };
  /* (02/12/2026) beans that scan on the line between two levels (say light and medium) brew part of the way to the other level:
     about a degree, and the grind of the nearer one. No sixth level: roasters almost never sell "light-medium" */
  const leanOf = (c) => { const o = leanOf0(c), n = c && c.roastNear;
    if (!n || n.of !== c.roast || !ROAST[n.of] || !ROAST[n.to]) return o;
    return { T: o.T + Math.trunc((ROAST[n.to].T - ROAST[n.of].T) / 2), C: o.C + Math.trunc((ROAST[n.to].dC - ROAST[n.of].dC) / 2) }; };
  // the roast's ceiling; an unknown roast stops at 95°C (93 when it is sold for espresso, none when sold for filter)
  const capRoast = (c) => c.roast === "unsure" ? (c.lean === "espresso" ? 93 : c.lean === "filter" ? 0 : 95) : T_CAP_ROAST[c.roast];
  /* (01/12/2026) the roast level as a tag, where the roaster itself says it (its feed or its page). (14/12/2026) Or its usual one, said as such
     ("Usually light"): the roaster states the same roast on 9 in 10 of its other filter coffees (roast_usual, scan.py) */
  const roastTag = (r) => { const k = r && r.roast; if (!k || !{ vlight: 1, light: 1, medium: 1, mdark: 1, dark: 1 }[k]) return "";
    const it = typeof LANG !== "undefined" && LANG === "it", u = !!r.roast_usual, en = u ? "Usually " + { vlight: "very light", light: "light", medium: "medium", mdark: "medium-dark", dark: "dark" }[k] : { vlight: "Very light", light: "Light", medium: "Medium", mdark: "Medium-dark", dark: "Dark" }[k] + " roast";
    return `<span class="tg lbl tg-roast" style="--vc:${{ vlight: "#e2c08f", light: "#c8925a", medium: "#9c6236", mdark: "#7a4524", dark: "#5c3018" }[k]}">${it ? (u ? "Di solito tostatura " : "Tostatura ") + { vlight: "molto chiara", light: "chiara", medium: "media", mdark: "medio-scura", dark: "scura" }[k] : en}</span>`; };
  const ROAST = {
    vlight: { label: "very light",  T: 96, dC: -1 },
    light:  { label: "light",       T: 94, dC: 0 },
    medium: { label: "medium",      T: 91, dC: 1 },
    mdark:  { label: "medium-dark", T: 88, dC: 3 },
    dark:   { label: "dark",        T: 86, dC: 4 },
    // not sure: err towards less bitterness (cooler, a click coarser) rather than more extraction
    unsure: { label: "roast unknown", T: 92, dC: 1 },
  };
  const AGIT = ["very low", "low", "medium", "high"];

  // where the coffee grew (28/11/2026): the scan's [low, high] metres, or "1,900 masl" typed or read off a bag; the middle of the range
  const altOf = (a, text) => { if (Array.isArray(a) && a[0]) return { lo: a[0], hi: a[1] || a[0], m: Math.round((a[0] + (a[1] || a[0])) / 2) };
    const m = /(\d{1,2}[,.]?\d{3}|\d{3,4})(?:\s*[-–]\s*(\d{1,2}[,.]?\d{3}|\d{3,4}))?\s*(?:m\.?a\.?s\.?l\.?|masl|metres|meters|m\b)/i.exec(String(text || "").replace(/\.\s*Notes:.*$/i, ""));
    if (!m) return null; const lo = Number(m[1].replace(/[,.]/g, "")), hi = m[2] ? Number(m[2].replace(/[,.]/g, "")) : lo;
    return lo >= 400 && lo <= 2800 && hi >= lo && hi <= 2800 ? { lo, hi, m: Math.round((lo + hi) / 2) } : null; };
  // high-grown beans are denser and give up their flavour slower: a degree hotter; low-grown ones are softer: a degree cooler
  const altT = (c) => !c || !c.alt ? 0 : c.alt.m >= 1900 ? 1 : c.alt.m < 1200 ? -1 : 0;
  function resolved(st) {
    const p = parseCoffee(st.text);
    const bag = st.bag || {};
    // nothing is filled in silently: unknown stays null until you answer
    const process = st.process !== "auto" ? st.process : p.process;
    const roast = st.roast !== "auto" ? st.roast : p.roast;
    return { ...p, process, roast, processFrom: st.process !== "auto" ? "you" : "bag", roastFrom: st.roast !== "auto" ? "you" : "bag",
      origin: p.origin || bag.origin || null, variety: p.variety || bag.variety || null, alt: altOf(bag.alt, st.text), lean: bag.for || null,
      bagNotes: (bag.notes && bag.notes.length ? bag.notes : p.bagNotes) || [] };
  }

