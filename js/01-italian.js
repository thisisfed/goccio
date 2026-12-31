  // ---------- ITALIANO ----------
  // One switch in the top bar (ITA / ENG), kept on this device. Every line is translated here, by hand, with no outside
  // service. Text is matched after swapping each number for #, grinder names for «G», brewer names for «B» and grind
  // units for «U»; the Italian keeps those marks and they go back in the same order. Long text is matched a sentence at
  // a time. Coffee and roaster names, your own notes and the reference titles are never touched
  const LANG = (() => { if (/^\/it(\/|$)/.test(location.pathname)) return "it";   // goccio.co.uk/it is always Italian, for Google as for people
    if (/[?&]engine\b/.test(location.search)) return "en";   // (31/12/2026) a coffee's own page is in English: its Why came in Italian among English words
    try { return localStorage.getItem("v60.lang") === "it" ? "it" : "en"; } catch (e) { return "en"; } })();
  const IT = window.__IT || {};   // lib/it.js, loaded in the head only when the page is Italian
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // one tasting note without the sentence it was cut from (the scanner's tidy_note, for notes already on the list):
  // "Rounded out by" goes, "Butterscotch followed by" is Butterscotch, "A hint of caramel" is Caramel
  const NOTE_STOP = /(?<![\w-])(?:by|into|onto|the|our|we|you|it|its|it[’']s|is|are|was|were|be|this|that|then|at|of|without|yet|even|simply|due|followed|complement(?:ed|s)?|compliment(?:ed|s)?|soften(?:ed|s)?|lift(?:ed|s)?|round(?:ed|s)?|rounding|organi[sz]ed|characteri[sz]ed|open(?:s|ing)?|before|after|lead(?:s|ing)?|carr(?:y|ies)|unfold(?:s|ing)?|greet(?:s)?|make(?:s)?|give(?:s|n)?|bring(?:s|ing)?|develop(?:s|ing)?|evolv(?:e|es|ing)|leav(?:e|es|ing)|turn(?:s|ing)?)(?![\w-])/i, NOTE_LEAD = /^(?:with\s+)?(?:(?:a|an|some|strong|subtle|delicate|juicy|rich|bright|soft|gentle|lovely|distinct|clear|beautiful|sweet|lingering|pronounced|big|bold|little|slight)\s+)*(?:notes?|hints?|flavou?rs?|tones?|touch(?:es)?|aromas?|accents?|undertones?|twist|splash|dash|whisper|suggestion|layers?|lots|loads|plenty|bursts?|waves?|reminiscent|full|courtesy|zest)\s+of(?:\s+|$)/i, NOTE_NOT = /^(?:courtesy|half|now|let|whilst|while|these|those|full|well|gradient|story|compact|orthodox|layers|lots|loads|reminiscent|so|also|here|there|both|each|every|very|much|more|most|less|in the cup|cup|body|round|quality|flavou?r|flavou?rs)$/i;
  const tidyNote = (n) => { n = String(n || "").split("\n")[0].replace(/^[\s.;:\-–]+|[\s.;:\-–]+$/g, "").replace(NOTE_LEAD, "").trim().replace(/^(?:a|an|the)\s+/i, "");
    const m = n.match(NOTE_STOP); if (m) { n = n.slice(0, m.index).replace(/[\s,.;:\-–]+$/, ""); if (!/\s/.test(n) && /(?:ed|ly|ing)$/i.test(n)) return ""; }
    if (!/[\p{L}]{3,}/u.test(n) || n.split(/\s+/).length > 4 || NOTE_NOT.test(n)) return "";
    return n.charAt(0).toUpperCase() + n.slice(1); };
  const nameRx = (a) => new RegExp("(^|[^A-Za-z0-9])(" + a.sort((x, y) => y.length - x.length).map(reEsc).join("|") + ")(?![A-Za-z0-9+])", "g");
  const GRX = nameRx(["Timemore Sculptor 064S", "Comandante C60 Baracuda", "KINGrinder K2", "Turin DF54", "DF54", "K2", "Timemore Chestnut S3", "Chestnut S3", "Timemore Sculptor 078", "Fellow Ode Gen 1", "1Zpresso K-Max", "1Zpresso Q Air", "Sculptor 078", "Ode Gen 1", "K-Max", "Q Air", "C60", "Eureka Mignon Filtro", "OXO Brew Conical Burr", "Sage Smart Grinder Pro", "Sculptor 064S", "Mignon Filtro", "Sage / Breville Smart Grinder Pro", "Hario Skerton / Plus / Pro", "Timemore C3 / C3S / C3 Pro", "1Zpresso J-Max / J-Max S", "Mahlkönig EK43 / EK43 S", "1Zpresso ZP6 Special", "Turin DF64 (Gen 1)", "Baratza Encore ESP", "Turin DF64 (Gen 2)", "Smart Grinder Pro", "Baratza Virtuoso+", "1Zpresso K-Ultra", "Fellow Ode Gen 2", "Comandante C40", "Baratza Encore", "Wilfa Uniform", "KINGrinder K6", "Wilfa Svart", "Fellow Opus", "1Zpresso Q2", "Timemore C3", "Timemore C2", "DF64 Gen 1", "Niche Zero", "DF64 Gen 2", "Encore ESP", "Ode Gen 2", "Virtuoso+", "Uniform", "Ditting", "K-Ultra", "Skerton", "Encore", "J-Max", "Niche", "Svart", "DF64", "Opus", "EK43", "C40", "ZP6", "SGP", "C2", "K6", "Q2", "C3"]), BRX = nameRx(["Bialetti Moka Express", "Clever Dripper", "Hario Switch", "French Press", "Kalita Wave", "April Brewer", "Moccamaster", "AeroPress", "Orea O1", "Orea Z1", "Pulsar Mini", "Orea", "Cold Brew", "Cold brew", "Espresso", "Melitta", "Origami", "Chemex", "V60"]);
  const NUMS = /\d+(?:[.,:]\d+)*/g, URX = /# (clicks|click|notches|notch|numbers|number|settings|setting|steps|step|ticks|tick|dots|dot)\b/g;
  const UIT = { clicks: "scatti", click: "scatto", notches: "tacche", notch: "tacca", numbers: "numeri", number: "numero", settings: "posizioni",
    setting: "posizione", steps: "passi", step: "passo", ticks: "tacchette", tick: "tacchetta", dots: "puntini", dot: "puntino" };
  const RO = { "very light": "molto chiara", light: "chiara", medium: "media", "medium-dark": "medio-scura", dark: "scura" };
  const PRI = [["co-ferment / infused", "co-fermentato / infuso"], ["anaerobic natural", "naturale anaerobico"], ["carbonic maceration", "macerazione carbonica"],
    ["washed", "lavato"], ["natural", "naturale"], ["honey", "honey"], ["anaerobic", "anaerobico"], ["decaf", "decaffeinato"]];
  const CT = { Ethiopia: "Etiopia", Brazil: "Brasile", Rwanda: "Ruanda", Mexico: "Messico", Peru: "Perù", "Papua New Guinea": "Papua Nuova Guinea",
    China: "Cina", Thailand: "Thailandia", Philippines: "Filippine", Jamaica: "Giamaica", "Dominican Republic": "Repubblica Dominicana",
    "DR Congo": "RD del Congo", Congo: "Congo", Burundi: "Burundi", Kenya: "Kenya", Colombia: "Colombia", Panama: "Panama", Guatemala: "Guatemala",
    "Costa Rica": "Costa Rica", "El Salvador": "El Salvador", Honduras: "Honduras", Nicaragua: "Nicaragua", Bolivia: "Bolivia", Ecuador: "Ecuador",
    Yemen: "Yemen", Indonesia: "Indonesia", India: "India", Uganda: "Uganda", Tanzania: "Tanzania", Malawi: "Malawi", Zambia: "Zambia",
    Vietnam: "Vietnam", Taiwan: "Taiwan", Myanmar: "Myanmar", Laos: "Laos", "East Timor": "Timor Est", "Timor-Leste": "Timor Est" };
  const ctry = (s) => { for (const k in CT) if (s === k || s.startsWith(k + " ") || s.startsWith(k + ",")) return CT[k] + s.slice(k.length); return s; };
  const proc = (s) => { const l = s.toLowerCase(); for (const [e, i] of PRI) if (l === e) return i; return null; };
  const cof = (s) => { let p = "", r = s.trim(); const l = r.toLowerCase();
    for (const [e, i] of PRI) if (l.startsWith(e + " ")) { p = i; r = r.slice(e.length + 1); break; }
    return ctry(r) + (p ? " " + p : ""); };
  const cap1i = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const meth = (s) => s === "Tea-like" ? "Come un tè" : s;
  const BW = { "your log": "il tuo diario", "tea-like": "come un tè", dose: "dose", roast: "tostatura", process: "lavorazione", iced: "ghiaccio", zero: "zero", clicks: "scatti" };
  const RULES = [
    // "In short: a medium-coarse grind, 95°C water and 2 pours, chosen so this light roast, washed coffee comes out sweet…"
    [/^In short: (.+), chosen so this (.*?)coffee comes out sweet, not sour or bitter\. The reasons follow\.$/, (m) => {
      const G = { "extra coarse": "molto grossa", "very coarse": "molto grossa", coarse: "grossa", "medium-coarse": "medio-grossa", medium: "media", "medium-fine": "medio-fine", fine: "fine", "very fine": "molto fine", "extra fine": "finissima" };
      const R = { "very light roast": "a tostatura molto chiara", "light roast": "a tostatura chiara", "medium roast": "a tostatura media", "medium-dark roast": "a tostatura medio-scura", "dark roast": "a tostatura scura" };
      const P = { washed: "lavato", natural: "naturale", honey: "honey", anaerobic: "anaerobico", "co-ferment / infused": "co-fermentato / infuso", decaf: "decaffeinato" };
      const how = m[1].replace(/^an? ([a-z -]+?) grind/, (x, g) => "una macinatura " + (G[g] || g)).replace(/#°C water/, "acqua a #°C").replace(/# pours?/, (x) => x === "# pour" ? "# versata" : "# versate")
        .replace(/# g in, # g out in #–# s/, "# g di caffè, # g in tazza in #–# s").replace(/ and /g, " e ");
      const ws = m[2].trim().split(", ").filter(Boolean), proc = ws.filter((w) => P[w]).map((w) => P[w]), roast = ws.filter((w) => R[w]).map((w) => R[w]);
      if (proc.length + roast.length !== ws.length) return null;
      return `In breve: ${how}, perché questo caffè${proc.length ? " " + proc.join(" ") : ""}${roast.length ? " " + roast.join(" ") : ""} risulti dolce, non acido né amaro. Seguono le ragioni.`; }],
    // "Natural, medium roast: the grind moves medium roast +1, natural +1 (in C40 clicks), and the kettle goes to 92°C, the same rules as the V60 recipes."
    [/^(Washed|Natural|Honey|Anaerobic|Co-ferment \/ infused|Decaf), (very light|light|medium|medium-dark|dark) roast: (.+)$/, (m) => {
      const P = { Washed: "Lavato", Natural: "Naturale", Honey: "Honey", Anaerobic: "Anaerobico", "Co-ferment / infused": "Co-fermentato / infuso", Decaf: "Decaffeinato" };
      const R = { "very light": "molto chiara", light: "chiara", medium: "media", "medium-dark": "medio-scura", dark: "scura" };
      const A = { natural: "il naturale", anaerobic: "l’anaerobico", "co-ferment / infused": "il co-fermentato / infuso", decaf: "il decaffeinato", honey: "l’honey", washed: "il lavato" };
      const head = `${P[m[1]]}, tostatura ${R[m[2]]}: `, g = /^the grind (stays at the base|moves (.+?) \(in «G» clicks\))(, and the kettle goes to #°C)?, the same rules as the «B» recipes\.$/.exec(m[3]);
      if (g) { let mv = "resta alla base";
        if (g[2]) { const ps = g[2].split(", ").map((p) => { const x = /^(.+?)( roast)? ([+−]#)$/.exec(p); if (!x) return null; return `di ${x[3]} per ${x[2] ? "la tostatura " + (R[x[1]] || x[1]) : (A[x[1]] || x[1])}`; });
          if (ps.includes(null)) return null; mv = "si sposta " + ps.join(" e ") + " (in scatti «G»)"; }
        return `${head}la macinatura ${mv}${g[3] ? ", e il bollitore va a #°C" : ""}, le stesse regole delle ricette «B».`; }
      const rest = m[3].charAt(0).toUpperCase() + m[3].slice(1), t = IT[rest]; if (t == null) return null;
      return head + t.charAt(0).toLowerCase() + t.slice(1); }],
    [/^These are typical (.+) notes, not this lot’s\.$/, (m) => `Note tipiche di un ${cof(m[1])}, non di questo lotto.`],
    // the flavour list (": chocolate, hazelnut and caramel."): each note in Italian, joined with "e". The roaster's own notes are
    // marked and kept as written where we don't know the word; any other list only when every word is known
    [/^: ((?:[^,.:()]{1,32}, )*[^,.:()]{1,32} and [^,.:()]{1,32}|[^,.:()]{1,32})( \(the roaster’s notes\))?\.$/, (m) => {
      const parts = m[1].split(/, | and /), t = parts.map((x) => look(x));
      if (!m[2] && t.some((x) => x == null)) return null;
      const w = parts.map((x, i) => t[i] != null ? t[i] : x);
      return `: ${w.length > 1 ? w.slice(0, -1).join(", ") + " e " + w[w.length - 1] : w[0]}${m[2] ? " (note del torrefattore)" : ""}.`; }],
    [/^([A-Z][^:]{30,})$/, (m) => { const t = IT[": " + m[1]]; return t != null ? t.slice(2) : null; }],   // a brewer's how, now its own line
    [/^Ethiopian (.+)$/, (m) => `Etiope ${m[1]}`],
    [/^Typical for an? (.+)$/, (m) => `Tipico di un ${cof(m[1])}`.replace(/\bcoffee\b/, "caffè")],
    [/^Typical of a (.+) \(every lot differs\)\.$/, (m) => `Tipico di un ${cof(m[1])} (ogni lotto è diverso).`],
    [/^Example recipe: (.+?), (very light|light|medium|medium-dark|dark) roast on the «B»(?:, (.+))?\.$/,
      (m) => `Ricetta di esempio: ${cof(m[1])}, tostatura ${RO[m[2]]} con il «B»${m[3] ? ", " + m[3] : ""}.`],
    [/^(Washed|Natural|Honey|Anaerobic|Decaf|Co-ferment \/ infused) (.+), (very light|light|medium|medium-dark|dark) roast$/,
      (m) => `${cof(m[1] + " " + m[2])}, tostatura ${RO[m[3]]}`],
    [/^([A-Z][^,]*), (?:([^,]+), )?(washed|natural|honey|anaerobic|decaf|co-ferment \/ infused|anaerobic natural|process not stated), (very light|light|medium|medium-dark|dark|roast not stated)(?: roast)?$/,
      (m) => `${ctry(m[1])}, ${m[2] ? m[2] + ", " : ""}${proc(m[3]) || "lavorazione non indicata"}, ${RO[m[4]] ? "tostatura " + RO[m[4]] : "tostatura non indicata"}`],
    [/^(.+) with (.+): that much agitation pulls out the harsh side of the ferment\.$/,
      (m) => `${cap1i(proc(m[1]) || m[1])} con ${meth(m[2])}: tanta agitazione tira fuori il lato aspro della fermentazione.`],
    [/^(Very light|Light|Medium|Medium-dark|Dark) roast with (.+): high agitation turns it bitter fast\.$/,
      (m) => `Tostatura ${RO[m[1].toLowerCase()]} con ${meth(m[2])}: un’agitazione alta la rende amara in fretta.`],
    [/^Base: (.+) at #-cup$/, (m) => `Base: ${meth(m[1])} da # tazze`],
    [/^Base: (.+) at (.+)$/, (m) => `Base: ${meth(m[1])} a ${m[2]}`],
    [/^# base \((.+?)\)(.*)$/, (m) => `# base (${meth(m[1])})` + m[2].replace(/«G» clicks/g, "scatti «G»").replace(/your log|tea-like|dose|roast|process|iced|zero|clicks/g, (w) => BW[w])],
    [/^Buy (.+) from (.+?), (From )?([^,]+)$/, (m) => `Compra ${m[1]} da ${m[2]}, ${m[3] ? "da " : ""}${m[4]}`],
    [/^Next time for (.+?):(?: (.*))?$/, (m) => `La prossima volta per ${m[1]}:${m[2] ? " " + many(m[2]) : ""}`]   /* (03/12/2026) the line often ends at the colon: what changes comes after it, in bold */,
    [/^Region: (.+)$/, (m) => IT[m[1]] != null ? `Regione: ${IT[m[1]]}` : null],
    [/^Help me brew: (.+)$/, (m) => `Aiutami a preparare: ${m[1]}`],
    [/^From # roasters\.$/, () => "Da # torrefazioni."],
    [/^Typical for (.+): # hardness, # alkalinity\.$/, (m) => `Valori tipici per ${m[1]}: durezza #, alcalinità #.`],
    [/^Pours at (.+)\.$/, (m) => `Versate a ${m[1].replace(/ to /g, " fino a ")}.`],
    [/^Recipe locked in for this coffee, and it counts towards your (.+) brews\.$/, (m) => { const P = { washed: "lavati", natural: "naturali", honey: "honey",
      anaerobic: "anaerobici", decaf: "decaffeinati", "co-ferment / infused": "co-fermentati / infusi" };
      return `Ricetta fissata per questo caffè, e conta per le tue estrazioni${P[m[1].toLowerCase()] ? " di " + P[m[1].toLowerCase()] : ""}.`; }],
  ];
  const look0 = (k) => { if (IT[k] != null) return IT[k];
    for (const [rx, f] of RULES) { const m = rx.exec(k); if (m) { const r = f(m); if (r != null) return r; } }
    // the same sentence as it is written for a saved grinder, with the grind in microns or in C40 clicks instead of its own unit
    if (k.includes("about # µm")) { const t = IT[k.replace(/about # µm/g, "# «U»")]; if (t != null) return t.replace(/# «U»/g, "circa # µm"); }
    if (k.includes(" (in «G» clicks)")) { const t = IT[k.replace(/([+−]#) \(in «G» clicks\)/, "$1 «U»")]; if (t != null) return t.replace(/([+−]#) «U»/, "$1 (in scatti «G»)"); }
    // written in the dictionary after a label ("Why: One continuous pour…"), met here on its own
    if (/^[A-Z]/.test(k) && IT[": " + k] != null) { const t = IT[": " + k].replace(/^: /, ""); return t.charAt(0).toUpperCase() + t.slice(1); }
    return null; };
  // What to expect starts each line in lower case ("As it cools: acidity…"): look the sentence up as it is written
  // in the dictionary (capital first), then give the Italian back in lower case too
  const look1 = (k) => { const r = look0(k); if (r != null) return r;
    const m = /^(: )?([a-z])(.*)$/s.exec(k); if (!m) return null;
    const low = (t) => t.replace(/^(: )?([A-ZÀ-Ý])(?=[a-zà-ÿ’' ])/, (x, p, c) => (p || "") + c.toLowerCase());
    const up = m[2].toUpperCase() + m[3];
    let t = look0((m[1] || "") + up); if (t != null) return low(t);
    if (m[1]) { t = look0(up); if (t != null) return ": " + low(t); }
    return null; };
  /* (03/12/2026) the same sentence with or without its full stop: the chat's step card ends each step with one ("…one after another."),
     the recipe doesn't */
  const look = (k) => { const r = look1(k); if (r != null) return r;
    if (/[^.]\.$/.test(k)) { const t = look1(k.slice(0, -1)); if (t != null) return /[.!?…]$/.test(t) ? t : t + "."; }
    else if (/[A-Za-z0-9)]$/.test(k)) { const t = look1(k + "."); if (t != null) return t.replace(/\.$/, ""); }
    return null; };
  // a whole text, or failing that each of its sentences
  // failing a whole match: sentence by sentence, then the pieces of a line joined by → , / or a comma
  const SPLITS = [[/([.?!])\s+(?=[A-Z«#(“"])/g, "$1\u0001", " "], [/ → /g, "\u0001", " → "], [/ \/ /g, "\u0001", " / "], [/, /g, "\u0001", ", "], [/: /g, "\u0001", ": "]];
  function many(k, d = 0) { const r = look(k); if (r != null) return r;
    if (d <= 1 && window.__i18nSent && /[A-Za-z]{3}/.test(k)) window.__i18nSent.add(k);   // for finding sentences with no Italian yet
    for (let j = d; j < SPLITS.length; j++) { const [rx, rep, join] = SPLITS[j], parts = k.replace(rx, rep).split("\u0001");
      if (parts.length > 1) return parts.map((p) => many(p, j + 1)).join(join); }
    return k; }
  const tok = (s) => { const c = { G: [], B: [], N: [], U: [] };
    const k = s.replace(/\s+/g, " ").trim().replace(GRX, (m, p, n) => (c.G.push(n), p + "«G»")).replace(BRX, (m, p, n) => (c.B.push(n), p + "«B»"))
      .replace(NUMS, (m) => (c.N.push(m), "#")).replace(URX, (m, u) => (c.U.push(u), "# «U»"));
    return [k, c]; };
  const deci = (n) => /^\d{1,3}(,\d{3})+$/.test(n) ? n.replace(/,/g, ".") : /^(\d+:)?\d+\.\d+$/.test(n) ? n.replace(/\.(?=\d+$)/, ",") : n;
  const tr = (t) => {
    if (LANG !== "it" || t == null) return t;
    const s = String(t);
    if (!/[A-Za-z]/.test(s)) return /^\d{1,3}(,\d{3})+$/.test(s.trim()) ? s.replace(/,/g, ".") : s;
    const [k, c] = tok(s);
    const r = many(k);
    if (r === k) { if (window.__i18nMiss && !window.__i18nOut.has(k)) window.__i18nMiss.add(k); return t; }
    const i = { G: 0, B: 0, N: 0, U: 0 };
    const out = r.replace(/«([GBU])»|#/g, (m, ty) => ty === "G" ? (c.G[i.G++] ?? "") : ty === "B" ? (c.B[i.B++] ?? "")
      : ty === "U" ? (UIT[c.U[i.U++]] ?? "") : deci(c.N[i.N++] ?? ""));
    // a label that started with a capital keeps one, even when the Italian puts a lower-case word first
    // (an entry that starts with an invisible U+2063 keeps the case it was written in, as after a colon in a list)
    const keep = out.startsWith("\u2063"), o1 = out.replace(/\u2063/g, "");
    const f0 = (s.match(/[A-Za-zÀ-ÿ]/) || [""])[0], o0 = o1.charAt(0);
    const out2 = !keep && f0 && f0 === f0.toUpperCase() && f0 !== f0.toLowerCase() && o0 !== o0.toUpperCase() ? o0.toUpperCase() + o1.slice(1) : o1;
    if (window.__i18nOut) window.__i18nOut.add(tok(out2)[0]);
    return s.match(/^\s*/)[0] + out2 + s.match(/\s*$/)[0];
  };
  // a tasting note in Italian (29/11/2026: the notes stayed English on the Italian page). The roaster's note, read word by word from
  // lib/it.js's __IT_NOTES: a whole phrase first ("milk chocolate": cioccolato al latte); else the last word is the thing, the words
  // before it either describe it (after it, agreeing: "dried apricot" albicocca secca) or say what it's of ("lime zest" scorza di
  // lime). A note with any word it doesn't know stays as the roaster wrote it, never half-translated
  /* (01/12/2026) notes read by Claude come with their own Italian (notes_it): those win over the word list */
  window.__itAI = window.__itAI || new Map();
  window.__learnIt = (rows) => { try { (rows || []).forEach((r) => { if (r && Array.isArray(r.notes) && Array.isArray(r.notes_it) && r.notes.length === r.notes_it.length) r.notes.forEach((n, i) => { if (typeof n === "string" && r.notes_it[i]) window.__itAI.set(n.toLowerCase(), r.notes_it[i]); }); }); } catch (e) {} };
  const itNote = (n0) => { if (LANG === "it" && typeof n0 === "string" && window.__itAI.has(n0.toLowerCase())) return window.__itAI.get(n0.toLowerCase());
    const D = window.__IT_NOTES; if (LANG !== "it" || !D || typeof n0 !== "string") return n0;
    const cap = /^[A-ZÀ-Ý]/.test(n0), lo = n0.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim().replace(/[\s.!:]+$/, ""), up = (s) => cap ? s.charAt(0).toUpperCase() + s.slice(1) : s;
    if (D.ph[lo]) return up(D.ph[lo]);
    const di = (w) => /^[aeiouàèéìòù]/i.test(w) ? "d'" + w : "di " + w;
    const one = (ph) => { ph = ph.replace(/^(?:and|&)\s+/, ""); if (D.ph[ph]) return [D.ph[ph], "m"]; const ws = ph.split(" ").filter(Boolean); if (!ws.length) return null;
      if (ws.length === 1 && D.a[ws[0]]) return [D.a[ws[0]][0], "m"];   // a word on its own: "Bold", "Tropical"
      let k = 0, head = null; for (; k < ws.length; k++) { const t = ws.slice(k).join(" "); if (D.ph[t]) { const w0 = D.ph[t].split(" ")[0]; head = [D.ph[t], /he$/.test(w0) ? "fp" : /a$/.test(w0) ? "f" : /i$/.test(w0) ? "mp" : "m"]; break; } if (k === ws.length - 1 && D.n[t]) { head = D.n[t]; break; } }
      if (!head) return null; let [it, g] = head; const gi = { m: 0, f: 1, mp: 2, fp: 3 }[g] ?? 0, adj = [], of = [];
      let adv = "";   // "slightly", "very", "lightly" go before the word they soften: "Slightly winey" is "leggermente vinoso" (30/11/2026)
      for (const w of ws.slice(0, k)) { if (/^(slightly|very|lightly|gently|subtly)$/.test(w) && D.a[w]) { adv = D.a[w][0] + " "; continue; } if (D.a[w]) { adj.push(adv + D.a[w][gi]); adv = ""; } else if (D.n[w]) of.push(D.n[w][0]); else if (D.j[w] === "") continue; else return null; }
      if (adv) it = adv + it;
      if (of.length) it = it + " " + di(of.join(" e "));
      return [adj.length ? it + " " + adj.join(" ") : it, g]; };
    const parts = lo.split(/\s+(?:and|&|with)\s+/), out = [];
    for (const p of parts) { const r = one(p.trim()); if (!r) return n0; out.push(r[0]); }
    return up(out.join(/\bwith\b/.test(lo) ? " con " : " e ")); };
  window.__itNote = itNote;
  // copied text is laid out in columns: each run between wide gaps is its own piece
  const I18N_SKIP = "script,style,svg,#fyNote,[translate=no],.name,.rn,.rcity,.day,.c-cost,.entry .serif,#logNote,textarea,ol.refs,.mark,.wordmark,.rs,#justLn,.spec.roastery b,.spec.pick b";
  if (LANG === "it") {
    document.documentElement.lang = "it";
    // the hero and the closing text are built word by word for their animations, so they are rebuilt in Italian
    const W = (a, from = 0) => a.map((w, j) => `<span class="w" style="--i:${from + j}">${w}</span>`).join(" ");
    const sc = [...document.querySelectorAll("#stage > .scene:not(.final)")];   // none now: the desktop intro is the one headline
    const heart = (sel) => { const s = sc.find((x) => x.querySelector(sel)); return s ? s.querySelector(sel).outerHTML : ""; };
    const hLove = heart("svg.heart:not(.doodle)").replace('aria-label="love"', 'aria-label="amore"');
    const hTimer = heart('svg[aria-label="timer"]'), hDone = heart('svg[aria-label="done"]').replace('aria-label="done"', 'aria-label="fatto"');
    if (sc[0]) sc[0].innerHTML = W(["Ami", "il", "caffè?"]);
    if (sc[1]) sc[1].innerHTML = W(["Ogni", "tazza,", "un"]) + ` <span class="w hw" style="--i:3">${hLove}</span>`;
    const sn = sc[2] && sc[2].querySelector(".stat-n"); if (sn) sn.lastChild.textContent = " caffè.";
    const ju = sc[3] && sc[3].querySelector(".ln"); if (ju) ju.innerHTML = W(["Appena", "arrivati."]);
    if (sc[5]) { const inf = sc[5].querySelector("svg.inf").outerHTML.replace('aria-label="infinite"', 'aria-label="infinite"');
      sc[5].innerHTML = `<span class="ln">${W(["14", "metodi."])}</span><span class="ln"><span class="w hw" style="--i:2">${inf}</span> <span class="w" style="--i:3">possibilità.</span></span>`; }
    const gn = sc[6] && sc[6].querySelector(".stat-n"); if (gn && gn.firstChild) gn.firstChild.textContent = "Hai ";
    if (sc[7]) sc[7].innerHTML = W(["Versa.", "Assaggia.", "Correggi.", "Ci"]) + ` <span class="w hw" style="--i:4">sei.&nbsp;${hDone}</span>`;
    const ATTRS = ["placeholder", "aria-label", "title"];
    const trAttrs = (el) => ATTRS.forEach((a) => { const v = el.getAttribute && el.getAttribute(a); if (v) { const x = tr(v); if (x !== v) el.setAttribute(a, x); } });
    /* (03/12/2026) a note in a list that is otherwise left as written (the sources' titles and authors) is translated when marked .i18n:
       "[Video series]", the SCA's water figures. A method note sits on its own line under its brewer (ul.meth), so it starts with a capital,
       even when the same words after "Metodo:" in the recipe start with a small letter */
    const okHere = (p) => !p.closest(I18N_SKIP) || !!p.closest(".i18n");
    const capNote = (n, x) => { const s = n.previousSibling, li = n.parentElement;
      return s && s.nodeType === 1 && s.classList.contains("rt") && li && li.parentElement && li.parentElement.matches("ul.meth") ? x.replace(/^(\s*)(\p{Ll})/u, (m, w, c) => w + c.toUpperCase()) : x; };
    const trNode = (n) => { const x = capNote(n, tr(n.data)); if (x !== n.data) n.data = x; };
    const walk = (root) => {
      if (root.nodeType === 3) { const p = root.parentElement; if (p && okHere(p)) trNode(root); return; }
      if (root.nodeType !== 1) return;
      trAttrs(root); root.querySelectorAll("[placeholder],[aria-label],[title]").forEach(trAttrs);
      if (root.closest(I18N_SKIP) && !root.closest(".i18n") && !root.querySelector(".i18n")) return;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const p = n.parentElement; if (p && okHere(p)) trNode(n); }
    };
    document.title = tr(document.title);
    walk(document.body);
    new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === "childList") m.addedNodes.forEach(walk);
      else if (m.type === "characterData") walk(m.target);
      else if (m.type === "attributes") trAttrs(m.target);
    })).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    // the share card is drawn on a canvas: its words go through the same table
    const C2 = CanvasRenderingContext2D.prototype, fill = C2.fillText, meas = C2.measureText;
    C2.fillText = function (t, ...a) { return fill.call(this, tr(String(t)), ...a); };
    C2.measureText = function (t) { return meas.call(this, tr(String(t))); };
  }

  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const parseMS = (v) => { const m = /^\s*(\d{1,2})[:.](\d{1,2})\s*$/.exec(v || ""); return m ? (+m[1]) * 60 + (+m[2]) : (/^\s*\d{2,3}\s*$/.test(v || "") ? +v : null); };
  // the journal's time field speaks each brewer's language: drained, pressed, steeped (in hours), brewed, shot
  const ddOf = (b) => b === "cold" ? { lbl: "Steeped", word: "steeped", ph: "16 h", show: (x) => `${Math.round(x / 360) / 10} h`,
      parse: (v) => { const n = parseFloat(String(v || "").replace(",", ".")); return isFinite(n) && n > 0 && n < 100 ? Math.round(n * 3600) : null; } }
    : b === "espresso" ? { lbl: "Shot time", word: "shot", ph: "28 s", show: (x) => `${x} s`,
      parse: (v) => { const m = /^\s*(\d{1,3})\s*s?\s*$/i.exec(v || ""); return m ? +m[1] : parseMS(v); } }
    : { lbl: b === "moka" ? "Brewed in" : b === "aero" ? "Pressed by" : b === "press" ? "Poured at" : "Drained at",
        word: b === "moka" ? "brewed in" : b === "aero" ? "pressed by" : b === "press" ? "poured at" : "drained", ph: b === "moka" ? "4:30" : b === "aero" ? "3:00" : b === "press" ? "9:30" : "3:20", show: fmt, parse: parseMS };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cap1 = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
  // no shouting: a whole word in capitals becomes "Word"; short codes without two vowels (AA, SL28, CGLE) stay
  // the name shown in the coffee list (its own scope: these lists are only for names)
  const coffeeName = (() => {
    // The coffee's own name: what's left once the facts the tags show (and the lot detail after them) are taken off.
    // Uganda Mukuru Natural -> Mukuru; Alirio Ortega Washed Sidra Oct. 21st -> Alirio Ortega; Bombe, Etiopía -> Bombe.
    const COUNTRIES = {
      Ethiopia: "Ethiopia|Ethiopian|Etiopía|Etiopia|Etiope|Etíope|Äthiopien|Éthiopie|Ethiopië|Etiopien|Etiópia|Etiopie|Etiopija|Etiyopya|Etiópia",
      Kenya: "Kenya|Kenyan|Kenia|Keňa|Kenija|Quênia|Quenia|Kenyaans",
      Colombia: "Colombia|Colombian|Columbia|Columbian|Colombie|Kolumbien|Colômbia|Kolumbia|Colombië|Kolumbie|Colombiano|Colombiana|Kolombiya",
      Brazil: "Brazil|Brazilian|Brasil|Brasile|Brésil|Brasilien|Brazilië|Brazílie|Brazylia|Brasileiro|Brasiliano|Brazília|Brezilya",
      Peru: "Peru|Peruvian|Perú|Pérou|Peruano",
      Rwanda: "Rwanda|Rwandan|Ruanda",
      Burundi: "Burundi|Burundian",
      Uganda: "Uganda|Ugandan|Ouganda",
      Tanzania: "Tanzania|Tanzanian|Tansania|Tanzanie|Tanzânia",
      Mexico: "Mexico|Mexican|México|Messico|Mexique|Mexiko|Mexicano|Meksyk|Meksika",
      Guatemala: "Guatemala|Guatemalan|Guatemalteco|Gwatemala|Gvatemala",
      Honduras: "Honduras|Honduran|Hondureño",
      Nicaragua: "Nicaragua|Nicaraguan|Nikaragua",
      "El Salvador": "El Salvador|Salvadoran|Salvadorean|Salwador",
      "Costa Rica": "Costa Rica|Costa Rican|Kostarika|Kostaryka|Costarricense",
      Panama: "Panama|Panamanian|Panamá|Panameño",
      Ecuador: "Ecuador|Ecuadorian|Équateur|Equador|Ekvádor",
      Bolivia: "Bolivia|Bolivian|Bolivie|Bolívia|Bolivien",
      Indonesia: "Indonesia|Indonesian|Indonésie|Indonesien|Indonésia",
      Yemen: "Yemen|Yemeni|Jemen|Yémen|Iêmen",
      India: "India|Indian|Inde|Indien|Índia",
      Vietnam: "Vietnam|Vietnamese|Viet Nam|Việt Nam",
      China: "China|Chinese|Chine|Yunnan",
      "Papua New Guinea": "Papua New Guinea|PNG|Papouasie|Papua-Neuguinea|Papua Nová Guinea",
      Congo: "Congo|Congolese|DRC|DR Congo|Kongo",
      Malawi: "Malawi|Malawian", Zambia: "Zambia|Zambian|Sambia|Zambie", Zimbabwe: "Zimbabwe",
      Myanmar: "Myanmar|Burma", Thailand: "Thailand|Thai|Thaïlande|Tailandia",
      Taiwan: "Taiwan|Taiwanese", Jamaica: "Jamaica|Jamaican|Jamaïque|Jamaika",
      "Dominican Republic": "Dominican Republic|Dominican|República Dominicana",
      Haiti: "Haiti|Haitian", Cuba: "Cuba|Cuban", "Timor-Leste": "Timor-Leste|East Timor|Timor|Timorese",
      Laos: "Laos|Lao", Philippines: "Philippines|Filipino", Nepal: "Nepal|Nepali", Hawaii: "Hawaii|Hawaiian|Kona",
      Venezuela: "Venezuela|Venezuelan", Cameroon: "Cameroon|Cameroun", Madagascar: "Madagascar", "Saint Helena": "Saint Helena|St Helena",
      Australia: "Australia|Australian", "Puerto Rico": "Puerto Rico|Puerto Rican", Sumatra: "Sumatra|Sumatran", Java: "Java|Javan", Sulawesi: "Sulawesi|Toraja", Bali: "Bali|Balinese", Flores: "Flores", Aceh: "Aceh|Gayo",
    };
    const ALL_COUNTRIES = Object.values(COUNTRIES).join("|");
    // the lot detail that follows a coffee's name: process, variety, grade, dates, formats
    const DETAIL = [
      // process
      "washed|fully washed|semi[- ]washed|natural|naturals|honey|red honey|yellow honey|black honey|white honey|anaerobic|anaerobico|anaeróbico|carbonic|carbonic maceration|maceration|macération|fermented|fermentation|ferment|co[- ]?ferment(?:ed|ation)?|infused|thermal shock|slow[- ]dried|sun[- ]dried|dried|oxidation|oxydation|oxidised|oxidized|wet[- ]hulled|giling basah|pulped|lavado|lavé|nature|nx|wx|hx|experimental|extended|yeast|koji|double|process|processed|decaf|decaffeinated|swiss[- ]?water|sugar ?cane|mountain water|ethyl acetate|ea|co2|kombucha|lactic|aerobic|cold|hydro|dark room|drd",
      // variety
      "geisha|gesha|sidra|bourbon|pink bourbon|red bourbon|yellow bourbon|typica|caturra|catuai|catuaí|catuay|castillo|pacamara|pacas|maragogype|maragogipe|sl ?-?28|sl ?-?34|ruiru|ruiru ?11|batian|heirloom|landrace|741\\d\\d|wush ?wush|laurina|eugenioides|mokka|mocha|mundo novo|chiroso|tabi|parainema|catimor|sarchimor|obata|arara|marsellesa|villa sarchi|kent|robusta|liberica|excelsa|ethiosar|centroamericano|starmaya|mibirizi|sudan ?rume|rume ?sudan|jarc|kurume|dega|wolisho|bourbon pointu|caturron|maracaturra|pacamara|java|field blend|mixed varietals|varietal|varietals|variety|cultivar",
      // grade, lot and format
      "arabica|light roast|medium roast|dark roast|medium-dark roast|peaberry|aa|ab|pb|aa\\+|top|g1|g2|g3|g4|grade ?\\d|gr\\.? ?\\d|shg|shb|ep|lots? ?#?\\d+|microlots?|micro[- ]lots?|nanolot|nano[- ]lot|lote|n[ºo°]\\.? ?\\d+|#\\d+|espresso|filter|omni|omniroast|whole ?bean|beans|ground|coffee|bag|pack|b2b|retail|subscription|organic|fairtrade|fair trade|rainforest|bird friendly|single origin|single estate|limited|limited edition|limited release|special edition|edition|new|back in stock|pre[- ]?order|competition|auction|reserve lot|\\d+ ?(?:g|kg|gr|oz|lb)",
      // dates
      "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.? ?\\d{1,2}(?:st|nd|rd|th)?|\\d{1,2}(?:st|nd|rd|th)? (?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*|\\d{1,2}[./]\\d{1,2}[./]\\d{2,4}|20\\d\\d|harvest|crop|roast date|roasted",
    ].join("|");
    const GRADE = "peaberry|aa|ab|pb|aa\\+|g1|g2|g3|g4|grade ?\\d|gr\\.? ?\\d|shg|shb|decaf|decaffeinated";
    const GENERIC = /^(?:the|a|de|la|el|of|and|by|estate|blend|farm|village|house|so|coffee)$/i;   // not a name on its own
    const LABEL = "20\\d\\d|new|rare|limited|special|seasonal|competition|auction|exclusive|\\d+/\\d+";
    // "coffee" in any language, and the words a shop puts around a name
    const FILLER = "coffee beans|beans|bags?|packs?|kaffe|kaffebønner|kaffebönor|kaffebohnen|café|cafe|caffè|caffe|káva|zrnková káva|kawa|kahve|kávé|single origin|speciality|specialty|variedad|variedade|varietà|outlet|rarity|rarities|tummapaahtoinen|vaaleapaahtoinen|keskipaahtoinen|kofeiiniton(?: keskipaahtoinen| vaaleapaahtoinen| tummapaahtoinen)?";   /* (30/11/2026) "Outlet: Sammonlahti – Tummapaahtoinen" is Sammonlahti; "Rarity: Bali Kintamani" is Bali Kintamani */   // marketing labels before the name
    const B = (alt) => `(?<![\\p{L}\\d])(?:${alt})(?![\\p{L}\\d])`;
    const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    function coffeeName(r) {
      const full = String(r.name || "").replace(/[\u200b\ufeff]/g, "").replace(/[\s\u2028\u2029]+/g, " ").trim();
      if (!full) return full;
      // a blend named, then what's in it: "Broadway Blend: El Salvador & Guatemala" is Broadway Blend (the origins are tags)
      { const bm = full.match(/^(.{2,40}?\bblend)\s*[:–—]\s+\S/i); if (bm) return bm[1]; }
      // initials and what they stand for are one name: "NBA New Berry Addiction {Blend}" is NBA New Berry Addiction, not NBA ("New" is no label here)
      { const am = full.replace(/\{[^}]*\}?|\[[^\]]*\]?|\([^)]*\)?/g, " ").replace(/\s{2,}/g, " ").trim().match(/^([A-Z]{2,5})\s*[-–—:]?\s+(.+)$/);
        if (am) { const ws = am[2].split(/\s+/).slice(0, am[1].length); if (ws.length === am[1].length && ws.every((w, i) => w[0].toUpperCase() === am[1][i])) return am[1] + " " + ws.join(" "); } }
      // a blend that names two countries (Brazil & Costa Rica 80/20): the countries are the name
      if (new RegExp(`${B(ALL_COUNTRIES)}\\s*(?:&|\\+|/|\\band\\b|,|\\bx\\b|×)\\s*${B(ALL_COUNTRIES)}`, "iu").test(full)) return full;   // "Colombia x Rwanda" (Trigger) too
      const keep = (a) => a.filter((w) => w && w.length > 2).map(reEsc);
      const region = keep([r.region]), variety = keep(r.variety ? String(r.variety).split(/\s*[,/&]\s*/) : []);
      const ONLY_DETAIL = new RegExp(`^(?:${[DETAIL, FILLER, GRADE, LABEL, ...variety].join("|")})$`, "iu");
      // before the name: countries, the region, grades and labels (a process or variety word can start a real name: Gesha Village, Honey Mountain)
      const LEAD = new RegExp(`^(?:[\\s\\-–—|,:;/&+.~*]|${B([ALL_COUNTRIES, GRADE, LABEL, FILLER, ...region].join("|"))})+`, "iu");
      const CUTWORDS = [ALL_COUNTRIES, DETAIL, FILLER, "coffee", ...region, ...variety].join("|");
      // after the name's first word: anything from a country, process, variety, grade or date on is lot detail
      // (not a country after from/of/with: From Brazil with Love is a name)
      const CUTG = new RegExp(`(?<!\\b(?:from|of|de|del|da|do|in|to|with|las|los|la|el|le|les|san|santa|são|sao)\\s)${B(CUTWORDS)}`, "giu");   // "Las Flores" (KB) is a name, not Flores the island
      const HEAD = new RegExp(`^(?:${B(DETAIL)}|\\S+)`, "iu");   // a name can open with a two-word variety: Pink Bourbon La Riviera
      const cut = (t) => {
        t = t.replace(/\sby\s[\s\S]*$/, "");   // Afterglow by Jamison Savage (a lower-case by only: Fed By Fear is a name)
        const h = t.match(HEAD), start = h ? h[0].length : 0;
        CUTG.lastIndex = start; const m = CUTG.exec(t);
        if (m) t = t.slice(0, m.index);
        // a lot code before the farm: the code is the name (M26 Aquiares Estate -> M26). Otherwise the estate is the name (The Estate, Acacia Hills Estate)
        if (!/\d/.test(t.slice(0, start))) return t;
        return t.slice(0, start) + t.slice(start).replace(/\s+[\p{Lu}][\p{L}'’-]*\s+Estate(?![\p{L}])[\s\S]*$/u, "");
      };
      // brackets and *starred* bits hold lot detail: take them out (but a name that is only a bracket keeps its words)
      let s = full.replace(/\*[^*]*\*/g, " ").replace(/\{[^}]*\}?/g, " ").replace(/\[[^\]]*\]?|\([^)]*\)?/g, " ").replace(/\s{2,}/g, " ").trim();
      if (!/\p{L}{2,}/u.test(s)) s = full.replace(/[\[\]()*]/g, " ");
      // the first part (before " - ", ", ", ": " and the like) that still has a name in it
      for (const part of s.split(/\s+[-–—|~/]\s+|\s*[,:;]\s+|\s*[|]\s*|(?<=\p{L}{3})(?<!\b(?:Mrs|Sta|Sto|Oct|Nov|Dec|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept))\.\s+/u)) {
        const lead = part.replace(LEAD, "").trim();
        if (new RegExp(`^(?:(?:${[DETAIL, FILLER, GRADE, LABEL, ...variety].join("|")})[\\s\\-–—,]*)+$`, "iu").test(lead)) continue;   // Pink Bourbon: all detail
        let t = cut(lead).replace(/\s+(?:from|of|in|with|by|for|and|&|bags?|packs?)\s*$/i, "").replace(/[\s\-–—|,:;/&+.~*]+$/g, "").trim();
        t = t.replace(/^['"‘“’”]+|['"‘“’”]+$/g, "").trim();
        if ((t.match(/["“”]/g) || []).length % 2) t = t.replace(/["“”]/g, "").trim();   // a quote left open by the cut   // 'Tropical Bahia' -> Tropical Bahia
        const words = t.match(/[\p{L}\d][\p{L}\d'’.-]*/gu) || [];
        if ((/\p{L}{3,}/u.test(t) || /^(?=.*\p{L})(?=.*\d)[\p{L}\d-]{3,}$/u.test(t)) && !GENERIC.test(t) && !words.every((w) => ONLY_DETAIL.test(w.replace(/\.$/, "")) || /^\d+$/.test(w))) return t;
      }
      return null;   // nothing but detail: the caller falls back
    }
    // a one-word name keeps a Decaf that follows it: Dreamy Decaf, Sundowner Decaf (El Carmen Decaf still reads El Carmen)
    return (r) => {
      const n = coffeeName(r);
      if (!n || /\s/.test(n)) return n;
      const m = String(r.name || "").match(new RegExp(`(?<![\\p{L}\\d])${reEsc(n)}\\s+(decaf)(?![\\p{L}])`, "iu"));
      return m ? `${n} Decaf` : n;
    };
  })();
  // what a name says about the bag beyond the coffee: shown as a tag after the others, unless the name shown already says it
  /* (04/12/2026) a Christmas coffee: the same words as the Christmas tab, so every coffee the tab lists has the star */
  const XMAS_RX = /\b(?:christmas|x-?mas|holiday|festive|navidad|natale|natalizi[oe]|no[eë]l (?:blend|roast|edition)|weihnacht\w*|jule?(?:kaffe|blend|blanding)\w*|julkaffe|advent)\b/i;
  const LABELS = [[/\blimited\s+(?:edition|release)\b/i, "Limited edition"], [/\bspecial\s+edition\b/i, "Special edition"],
    [XMAS_RX, "Christmas"], [/\brare\b/i, "Rare"],
    [/\bauction\b/i, "Auction lot"], [/\b(?:cup of excellence|coe)\b/i, "Cup of Excellence"], [/\bcompetition\b/i, "Competition lot"]];
  const LABEL_DOT = { "Limited edition": "#ffcc00", "Special edition": "#5856d6", "Christmas": "#c41e3a", "Rare": "#ff6482",
    "Auction lot": "#64d2ff", "Cup of Excellence": "#b8860b", "Competition lot": "#ff8c42" };
  const coffeeLabels = (r, shown) => LABELS.filter(([rx, l]) => rx.test(r.name || "") && (l === "Christmas" || !rx.test(shown || ""))).map(([, l]) => l);   /* Christmas has its star even when the name says it (04/12/2026) */
  // the name in the coffee list without what the tags under it already say: the origin (and region) and Decaf
  // the variety and the process are in the tags: said again at the end of the name ("El Pergamino Bourbon Natural") they only make it long
  const tailTrim = (n, r) => { let out = String(n || ""); const bits = [r.variety, r.process].filter(Boolean).map((x) => String(x).trim()).filter((x) => x.length >= 3);
      for (let go = true; go;) { go = false; for (const b of bits) { const m = out.match(new RegExp("^(.*\\S)[\\s,\\-–|/]+" + b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$", "i")); if (m && m[1].replace(/[\s,\-–|/]+$/, "").length >= 3) { out = m[1].replace(/[\s,\-–|/]+$/, ""); go = true; } } }
      return out.replace(/\s+(?:x|×|&|\+|and|with|e|y)$/i, "");   // a joiner left hanging once the origin is cut off: "City Bloc x" (Brazil Montanari) -> "City Bloc"
    };
  // the name a coffee has in the list, everywhere it is named (Goccio too): "Cosmic Gâteau", not the shop's "Cosmic Gâteau *new*"
  /* (24/12/2026) 1,100 coffees read "Natural", "Supremo" or "Dark Roast" with nothing to say which coffee it was: a name with only such words left keeps
     the roaster's own ("Rwanda Natural"), without the bag's weight */
  const ONLY_KIND = /^(?:(?:naturals?|washed|fully|semi|wet|hulled|honey|yellow|red|black|white|anaerobic|pulped|decaf|decaffeinated|carbonic|maceration|process(?:ed)?|swiss|royal|water|mountain|sugar|cane|ea|co|ferment(?:ed|ation)?|lavado|lavato|naturale|slow|sun|dried|double|g1|g2|grade|\d+|aa|ab|peaberry|organic|light|medium|dark|roast(?:ed)?|espresso|filter|supremo|excelso|and|in)(?![\p{L}\d])[\s\-–|,.:()&+#/]*)+$/iu;
  const keptName = (r) => { const n = tailTrim(coffeeName(r) ?? shortName(r), r); if (!ONLY_KIND.test(n)) return n;
    const own = String(r.name || "").replace(/[\u200b\ufeff]/g, "").replace(/[\s,(\[|–-]*\b\d+(?:[.,]\d+)?\s?(?:g|gr|kg|oz|lbs?)\b[)\]]*/gi, " ").replace(/\s{2,}/g, " ").replace(/^[\s\-–|,:;/]+|[\s\-–|,:;/]+$/g, "");
    return own.length > n.length ? own : n; };
  const shownName = (r) => r.typed ? r.name : r._nm ?? keptName(r);   // (16/12/2026) not kept on the coffee: the home cards show r._nm, so asking for a name renamed its card
  const shortName = (r) => {
  const name = String(r.name || "").replace(/[\u200b\ufeff]/g, "").trim();
  const drop = [...(r.origin || "").split(" / "), (r.origin || "").includes(" / ") ? "" : r.region || "", ...(/decaf/i.test(r.process || "") ? ["Decaffeinated", "Decaf"] : [])]
    .map((w) => w.trim()).filter((w) => w.length > 2).sort((a, b) => b.length - a.length);
  if (!drop.length) return name;
  let s = name;
  for (const w of drop) s = s.replace(new RegExp(`(?<![\\p{L}\\d])${reEsc(w)}(?![\\p{L}\\d])`, "giu"), (m, at, str) =>
    // part of a blend (Brazil & Costa Rica): leave it, the name means the mix
    /(?:&|\+|\/|\band|\bx|×)\s*$/i.test(str.slice(0, at)) || /^\s*(?:&|\+|\/|and\b|x\b|×)/i.test(str.slice(at + m.length)) ? m : "\u0000");
  if (s === name) return name;
  const SEP = "[,:;~\\-–—|]";
  s = s.replace(/\u0000(?:\s*\u0000)+/g, "\u0000")
    .replace(new RegExp(`\\s*(${SEP})\\s*\\u0000\\s*(${SEP})\\s*`, "g"), (m, a, b) => (b === "," ? ", " : ` ${b} `))   // separators both sides: keep one
    .replace(new RegExp(`\\s*${SEP}?\\s*\\u0000\\s*${SEP}?\\s*`, "g"), " ")                                           // one side: it goes with the word
    .replace(/\(\s*\)|\[\s*\]/g, " ").replace(/\s+([,.:;!)\]])/g, "$1").replace(/([(\[])\s+/g, "$1")
    .replace(/^[\s\-–—|,:;/&+.~]+|[\s\-–—|,:;/&+(~]+$/g, "").trim()
    .replace(/^\(([^()]*)\)/, "$1").replace(/\(([^()]*)$/, "$1").replace(/^([^()]*)\)/, "$1")   // a bracket left open or alone at the start
    .replace(/^[\s\-–—|,:;/&+.~]+|[\s\-–—|,:;/&+(~]+$/g, "").replace(/\s{2,}/g, " ").trim();
  return /\p{L}{2,}/u.test(s) && !/^(and|the|de|la|el|of|coffee|single origin|espresso|filter)$/i.test(s) ? s : name;
  };
  /* a name left starting in small letters (the shop's own, or what is left once "Decaf" is trimmed off "Decaf but tasty") reads as a name: "But Tasty" */
  const capName = (n) => { n = String(n || ""); if (!/^\p{Ll}/u.test(n)) return n; const ws = n.split(" "), small = new Set(["de", "del", "da", "do", "di", "of", "the", "and", "y", "e", "et", "en", "van", "von"]);
    if (ws.some((w) => /^\p{Lu}\p{Ll}+$/u.test(w))) return n[0].toUpperCase() + n.slice(1);
    return ws.map((w, i) => (i && small.has(w)) || w !== w.toLowerCase() ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(" "); };
  const calm = (s) => String(s || "").replace(/\b[A-ZÀ-Ý]{4,}\b/g, (w) => (w.match(/[AEIOUYÀ-Ý]/g) || []).length >= 2 ? w[0] + w.slice(1).toLowerCase() : w);
  const titleCase = (s) => s ? String(s).replace(/(^|[^\p{L}\p{N}'’])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/ (And|Or|De|Del|La|Los|Di|Da|Do) /g, (m, w) => " " + w.toLowerCase() + " ").replace(/\bSl(\d)/g, "SL$1") : s;   // a letter after an accented one starts no word ("Paraíso", not "ParaíSo"; 28/11/2026)
  // (30/11/2026) every date on the site is DD/MM/YY: 06/12/26
  const dd2 = (n) => String(n).padStart(2, "0");
  const dmy = (d) => { const x = d instanceof Date ? d : new Date(d); if (isNaN(x)) return ""; return `${dd2(x.getDate())}/${dd2(x.getMonth() + 1)}/${String(x.getFullYear()).slice(2)}`; };
  const isoDmy = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? `${m[3]}/${m[2]}/${m[1].slice(2)}` : ""; };
  // a day and month in words, without the year: 19 Nov (19 nov in Italian)
  const MON = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], it: ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"] };
  const isoDm = (iso) => isoDmy(iso);   // the year too: DD/MM/YY everywhere

