  /* ---- the bag on today's list, from everything that was read (28/11/2026) ----
     shelfMatch0 below needs the label's title read right and set apart. This one asks the list directly: each listing is a
     handful of words (its name), and a word that only one or two roasters use (Inhame, Grevillea, Gicherori) says far more
     than one hundreds use (Decaf, Finca, Blend). Every word read on the bag is tried against every listing's words, whole or a
     letter out, and each listing is scored by how much of its name was found, weighted by how rare the words are, then by
     whether origin, process and variety agree.
     What it will say:
     - sure, only when the bag names its roaster (read on the bag, never guessed) and that roaster's listing has an uncommon
       word of its name on the label, or most of its name, clear of their other coffees;
     - likely (offered, one tap to accept) when the roaster wasn't read but an uncommon word of the listing's name is the
       label's title and nothing on the label disagrees;
     - nothing otherwise. A farm, a region, a variety or a flavour on the label never counts as the name. */
  /* (02/12/26) the tasting notes on the bag say whose coffee it is when the roaster's name didn't read. A roaster writes its own notes, so
     two roasters' coffees of one name (El Paraiso, Pink Bourbon, "Kenya") rarely share them. Counted per listing: how many of its
     notes, in English or as the roaster wrote them, are on the label word for word (plurals aside, a letter out in long words).
     Null when the label shows no flavours: then the notes say nothing either way. */
  const BAG_NOTE_SKIP = new Set(["and", "with", "the", "notes", "note", "hints", "hint", "des", "del", "con", "und", "mit", "avec"]);
  const noteStem = (w) => w.length > 4 ? w.replace(/ies$/, "y").replace(/(ch|sh|x|o)es$/, "$1").replace(/s$/, "") : w;
  function noteSight(f) {
    const ws = new Set([...(f.words || []), ...(f.notes && f.notes.v && f.notes.c !== "low" ? norm(f.notes.v).split(" ") : [])].filter((w) => w.length >= 3).map(noteStem));
    if ([...ws].filter((w) => FLAVOUR.test(w)).length < 2) return null;
    const long = [...ws].filter((w) => w.length >= 7), has = (w) => ws.has(w) || (w.length >= 7 && long.some((t) => Math.abs(t.length - w.length) <= 1 && lev(t, w) <= 1));
    const arr = (v) => Array.isArray(v) ? v : String(v || "").split(","), parts = (n) => norm(n).split(" ").filter((w) => w.length >= 3 && !BAG_NOTE_SKIP.has(w)).map(noteStem);
    const of = (r) => { let m = r._ns; if (!m) { const en = arr(r.notes).map(parts), og = arr(r.notes_orig).map(parts), n = Math.max(en.length, og.length); m = [];
        for (let i = 0; i < n; i++) { const p = [en[i], og[i]].filter((x) => x && x.length); if (p.length) m.push(p); } try { Object.defineProperty(r, "_ns", { value: m, enumerable: false }); } catch (e) {} } return m; };
    return { count: (r) => of(r).length, hits: (r) => of(r).filter((p) => p.some((x) => x.every(has))).length };
  }
  // among listings of one name from different roasters: the one whose notes are on the label (two or more, the others none), and never
  // one that has notes of its own when not one of them is there
  function byNotes(NS, rows) {
    if (!NS) return { rows };
    const sc = rows.map((r) => ({ r, n: NS.count(r), h: NS.hits(r) })).sort((a, b) => b.h - a.h), top = sc[0];
    if (top && top.h >= 2 && sc.every((x) => x === top || x.r.roaster === top.r.roaster || x.h === 0)) return { pick: top.r, h: top.h, n: top.n };
    // (15/12/2026) or every one of its notes is on the label, three or more, and no other roaster's coffee of that name comes within two (Codos's Carambolo among six)
    if (top && top.h >= 3 && top.h === top.n && sc.every((x) => x === top || x.r.roaster === top.r.roaster || x.h <= top.h - 2)) return { pick: top.r, h: top.h, n: top.n };
    return { rows: sc.filter((x) => !(x.n >= 2 && x.h === 0)).map((x) => x.r) };
  }
  /* (19/12/2026) a label's "Anaerobic Natural" is read as anaerobic, the list says anaerobic natural: the same process, not two that disagree */
  const procFits = (listed, read) => { const k = procKey(listed); return k === read || (k === "annatural" && read === "anaerobic"); };
  let findIdx = null;
  function listIndex() {
    if (findIdx && findIdx.n === shelf.length) return findIdx;
    const toks = (t) => [...new Set(norm(calm(t)).split(" ").filter((w) => w.length >= 3 && !NAME_STOP.has(w)))];
    const items = shelf.map((r) => ({ r, nt: toks(r.name) })), ro = new Map(), inv = new Map();
    items.forEach((it, i) => it.nt.forEach((w) => { let st = ro.get(w); if (!st) ro.set(w, st = new Set()); st.add(it.r.roaster); let a = inv.get(w); if (!a) inv.set(w, a = []); a.push(i); }));
    const R = new Set(shelf.map((r) => r.roaster)).size || 1, df = (w) => (ro.get(w) || { size: 0 }).size;
    const FLV1 = new RegExp("^(?:" + FLAVOUR.source.slice(3, -1) + ")"), geo = new Set([...GEO_WORDS].flatMap((g) => g.split(" ")));
    // a word that can stand for the coffee: uncommon on the list, and not a place, a variety, a process, a flavour or a label's own word
    const plainWord = (w) => geo.has(w) || GENERIC_NAME.has(w) || REGION_OF.some(([re]) => re.test(w)) || FLV1.test(w) || /^(finca|fazenda|hacienda|estate|farm|station|lot|microlot|organic|reserve|special|edition|limited|coffee|cafe|caffe|kaffee|beans?|whole|ground|roast|roasted|filter|espresso|omni|house|blend|christmas|winter|summer|spring|autumn|festive|seasonal|daily|classic|original|signature|premium|select|selection|single|origin|peaberry|mountain|water|sugarcane|swiss|natural|washed|honey|anaerobic|decaf|decaffeinated|100|250|500|1kg|new|old|the|and)$/.test(w) || /^\d+$/.test(w);
    return findIdx = { n: shelf.length, items, df, idf: (w) => Math.log(1 + R / Math.max(1, df(w))), inv, vocab: [...inv.keys()], near: new Map(), plainWord };
  }
  // the list's words a label word could be: itself, or one a letter out (two for long words). One half of the word has to be
  // letter for letter the same, which keeps this quick over thousands of words
  function vocabHits(X, q) {
    let h = X.near.get(q); if (h) return h; h = [];
    if (X.inv.has(q)) h.push([q, 1]);
    if (q.length >= 7 && !/\d/.test(q) && !X.plainWord(q)) { const half = q.length >> 1, pre = q.slice(0, half), suf = q.slice(-half), far = q.length >= 11 ? 2 : 1;
      for (const v of X.vocab) { if (v === q || v.length < 7 || Math.abs(v.length - q.length) > far || !(v.startsWith(pre) || v.endsWith(suf)) || X.plainWord(v)) continue; if (lev(q, v) <= far) h.push([v, 0.8]); } }
    if (X.near.size > 4000) X.near.clear();
    X.near.set(q, h); return h;
  }
  // what kind of coffee a name or a label says it is: a listing called "… Natural" is not the washed lot in your hand, a "… Decaf"
  // not the regular one, an espresso roast not the filter roast. Only a word on both sides can disagree; silence never does
  const KINDS = [["decaf", /^(decaf\w*|descaf\w*|entkoff\w*|decaff\w*|dekaf\w*)$/], ["natural", /^(natural|naturale|naturel|naturelle|naturals)$/], ["washed", /^(washed|lavado|lavato|lave|lavee|gewaschen)$/], ["honey", /^(honey|miel|honig)$/],
    ["anaerobic", /^(anaerobic|anaerobico|anaerobica|anaerobie|anaerob|anaerobe)$/], ["espresso", /^(espresso|expresso)$/], ["filter", /^(filter|filtro|filtre|filterkaffee)$/]];
  const kindsOf = (ws) => new Set(ws.flatMap((w) => KINDS.filter(([, re]) => re.test(w)).map(([k]) => k)));
  const VAR1 = new Set(V.variety.filter((v) => !/ /.test(v) && v.length >= 4 && !/^\d+$/.test(v)).map((v) => v === "geisha" ? "gesha" : v));   // one-word varieties: gesha, castillo, caturra, sidra…
  const varsOf = (ws) => new Set(ws.map((w) => w === "geisha" ? "gesha" : w).filter((w) => VAR1.has(w)));
  const kindClash = (name, labelKinds, labelVars, proc) => { const nw = norm(name).split(" "), mine = kindsOf(nw), FAM = [["natural", "washed", "honey", "anaerobic"], ["espresso", "filter"]];
    // (02/12/26) a decaf by its process is a decaf whatever it is called: 379 listings (Brandywine's Esmeralda, Tiny Arms' Slow Down) name no "decaf",
    // and a bag that says Decaf could never be one of them
    if (labelKinds.has("decaf") ? !mine.has("decaf") && !(proc && procKey(proc) === "decaf") : mine.has("decaf")) return true;
    // a listing named for a variety ("… Geisha Natural") is not the Castillo lot of the same farm
    const mv = varsOf(nw); if (mv.size && labelVars && labelVars.size && ![...mv].some((v) => labelVars.has(v))) return true;
    return FAM.some((fam) => { const a = fam.filter((k) => mine.has(k)), b = fam.filter((k) => labelKinds.has(k)); return a.length > 0 && b.length > 0 && !a.some((k) => b.includes(k)); }); };
  function listFind(f) {
    if (!f || !shelf.length) return null;
    // (02/12/26, Monmouth's Finca Malacara A) a label stuck on sideways is read as the side of the bag: with the roaster read, the words
    // down the side are tried against their coffees too (their coffees only, so a stray word there can't name someone else's)
    const sideToo = f.roaster && f.roaster.v && f.roaster.c !== "low" ? (f.side || []) : [];
    const X = listIndex(), words = [...new Set([...(f.words || []), ...sideToo, ...(f.name && f.name.v ? norm(f.name.v).split(" ") : [])])].filter((w) => w.length >= 3);
    if (!words.length) return null;
    const near = (a, b) => a === b || (a.length >= 7 && b.length >= 7 && Math.abs(a.length - b.length) <= 1 && lev(a, b) <= 1);
    const title = f.name && f.name.v ? norm(f.name.v).split(" ").filter((w) => w.length >= 3 && !NAME_STOP.has(w)) : [], titleD = title.filter((w) => !X.plainWord(w)), titleFull = f.name && f.name.v ? norm(f.name.v) : "";
    const hit = new Map();
    words.forEach((q) => vocabHits(X, q).forEach(([v, m]) => (X.inv.get(v) || []).forEach((i) => { let h = hit.get(i); if (!h) hit.set(i, h = new Map()); if ((h.get(v) || 0) < m) h.set(v, m); })));
    // the roaster: read off the bag, or one of its own uncommon words seen anywhere on it (the name down the side, in the small print)
    const roRead = f.roaster && f.roaster.v && f.roaster.c !== "low" ? f.roaster.v : "", all = new Set([...words, ...(f.side || [])]);
    const roSeen = (name) => { const ws = roasterKey(name).split(" ").filter((w) => w.length >= 6 && !X.plainWord(w) && !EVERYDAY_ROASTER.test(w) && X.df(w) <= 2); return ws.length > 0 && ws.every((w) => all.has(w) || [...all].some((t) => near(t, w))); };
    const ok = (k) => f[k] && f[k].v && f[k].c !== "low" ? f[k].v : null, oN = ok("origin") ? ok("origin").split(" / ") : null, pN = ok("process"), vN = ok("variety") ? norm(ok("variety")) : "";
    const lk = kindsOf(words); if (pN && pN !== "cofer") lk.add(pN);
    const lv = varsOf([...title, ...(vN ? vN.split(" ") : [])]);
    const cands = [];
    hit.forEach((h, i) => { const it = X.items[i], r = it.r, own = new Set(norm(r.roaster).split(" ")), dist = it.nt.filter((w) => !X.plainWord(w) && !own.has(w)); if (!dist.length) return;   // (the roaster's own name in a coffee's name, "Mellow Signature Blend", says nothing about which coffee)   // "Brazil", "House Blend": a name that says nothing of its own is for the title match
      const core = new Set(coreWords(r.name)), coreD = dist.filter((w) => core.has(w)); let tot = 0, got = 0, n2 = 0, exact = true, inTitle = 0;
      let rareN = 0, rareT = 0; dist.forEach((w) => { const g = X.idf(w), m = h.get(w) || 0; tot += g; got += g * m; if (m >= 0.8) { n2++; const inT = titleD.some((t) => near(t, w)); if (inT) inTitle++; if (X.df(w) <= 2 && w.length >= 5) rareN++; if (inT && X.df(w) <= 3 && w.length >= 5) rareT++; } if (m < 1) exact = false; });
      if (!n2) return;
      const coreOk = coreD.length > 0 && coreD.every((w) => (h.get(w) || 0) >= 0.8), cov = got / tot, extra = titleD.filter((t) => !it.nt.some((w) => near(t, w))).length;
      const oA = oN && r.origin ? (r.origin.split(" / ").some((o) => oN.includes(o)) ? 1 : -1) : 0, pA = pN && r.process && procKey(r.process) !== "auto" ? (procFits(r.process, pN) ? 1 : -1) : 0;
      const vA = vN && r.variety && norm(r.variety).split(" ").some((w) => w.length > 3 && vN.includes(w)) ? 1 : 0;
      const coreEq = !!titleFull && norm(calm(String(r.name).split(/:|\(| [-–—|] /)[0])) === titleFull, blend = /\bblend\b/i.test(r.name);
      cands.push({ r, cov, n2, exact, inTitle: inTitle + (coreEq ? 1 : 0), rareN, rareT: rareT + (coreEq ? 1 : 0), coreOk, extra, oA: blend && oA < 0 ? 0 : oA, pA: blend && pA < 0 ? 0 : pA, moved: blend && (oA < 0 || pA < 0), clash: kindClash(r.name, lk, lv, r.process), sc: got * (0.5 + 0.5 * cov) + 0.8 * oA + 0.5 * pA + 0.4 * vA, key: coreWords(r.name).join(" "),
        whole: coreD.length ? coreOk : cov >= 0.99 }); });   // its own name is all there: every uncommon word of the part before the colon, or of the whole name when that part has none
    // a blend with no name on this side, only what's in it ("50% Bookkisa", "50% El Higuerón"): the listing made of exactly those
    shelf.forEach((r) => { if (!Array.isArray(r.parts) || r.parts.length < 2) return;
      // (03/12/2026, found by the shop photo check) the parts must be told by words of their own: Hannsson's "Peru Arabica und" / "Guatemala Arabica"
      // left only "arabica", so any bag that said 100% Arabica was offered their blend. Words half the list uses are no part's name, and two different ones are needed
      const ks = r.parts.map((p) => norm(p).split(" ").filter((w) => w.length >= 5 && !X.plainWord(w) && X.df(w) <= 3 && !/^(arabica|robusta|canephora|rostkaffee|kaffee|espresso|blend)$/.test(w))); if (new Set(ks.flat()).size < 2 || !ks.every((k) => k.length && k.every((w) => words.some((t) => near(t, w))))) return;
      cands.push({ r, cov: 1, n2: 2, exact: true, inTitle: 1, rareN: 2, coreOk: true, extra: 0, oA: 0, pA: 0, clash: false, sc: 12, key: coreWords(r.name).join(" "), whole: true, parts: true }); });
    if (!cands.length) return null;
    const byRo = (name) => cands.filter((c) => sameRo(c.r.roaster, name)).sort((a, b) => b.sc - a.sc);
    const it0 = (c) => { const first = norm(String(f.name && f.name.v || "")).split(" ")[0] || ""; return c.r && norm(c.r.name).split(" ").some((w) => w === first || (w.length >= 7 && first.length >= 7 && lev(w, first) <= 1)); };
    const decide = (mine, read) => { const top = mine[0]; if (!top || top.clash) return null;
      const next = mine.find((c) => c.key !== top.key && !c.clash), clear = !next || top.sc - next.sc >= 0.5;
      if (!clear) return null;
      // sure takes the name where a name goes: in the label's title. Words found only in the small print (or on the back, among sentences) make it a likely match at most
      if (top.whole && (top.parts || top.extra === 0)) return { pick: top.r, sure: top.oA >= 0 && top.pA >= 0 && !top.moved && (top.inTitle >= 1 || top.parts || (!title.length && !f.back && top.rareN >= 1)), how: read };   // their coffee, named on the label: sure when nothing disagrees, offered when the origin or process does (a blend's parts change with the season)
      if (!title.length && !f.back && top.cov >= 0.5 && top.rareN >= 1) return { pick: top.r, sure: false, how: read };   // the title didn't read, but half of one of their names is in the small print
      // (01/12/2026) the roaster read, and the uncommon word of their coffee's name opens the label's title: their coffee, though the title runs on
      // into the farmer's name on the next line (Wonderstate's "Kamavindi / Peter Mbature" is their "Kenya Kamavindi")
      if (read === "roaster read" && top.whole && top.inTitle >= 1 && top.n2 >= 1 && top.oA >= 0 && top.pA >= 0 && !top.moved && title.length && it0(top)) return { pick: top.r, sure: true, how: read };
      return null; };
    if (roRead) return decide(byRo(roRead), "roaster read");   // the bag names its roaster: their coffees only (none of theirs fits: it's not on the list)
    const seen = [...new Set(cands.map((c) => c.r.roaster))].filter(roSeen);
    if (seen.length === 1) { const d = decide(byRo(seen[0]), "roaster seen"); if (d) return d; }
    // the roaster wasn't read: the listing's own name has to be the label's title, word for word, and nothing may disagree
    let free = cands.filter((c) => !c.clash && c.oA >= 0 && c.pA >= 0 && c.whole && c.extra === 0 && ((c.inTitle >= 1 && c.rareT >= 1) || c.parts)).sort((a, b) => b.sc - a.sc);   // (a word three roasters or fewer use: "Village" or "Italian" in a title proves nothing)
    if (free.some((c) => c.exact)) free = free.filter((c) => c.exact);   // a name read letter for letter beats one a letter out
    if (!free.length) return null;
    let peers = free.filter((c) => c.sc >= free[0].sc * 0.75);
    { const bn = byNotes(noteSight(f), peers.map((c) => c.r));
      if (bn.pick) return { pick: bn.pick, sure: false, how: "notes" };
      peers = peers.filter((c) => bn.rows.includes(c.r)); if (!peers.length) return null; }
    const ros = [...new Set(peers.map((c) => c.r.roaster))];
    if (ros.length === 1) return { pick: peers[0].r, sure: false, how: "name" };
    if (ros.length <= 4) return { choices: ros.map((n) => peers.find((c) => c.r.roaster === n).r) };
    return null;
  }
  // coffees gone from the shops this past year (data/past.json, fetched only when a bag is scanned): a bag bought before its coffee
  // sold out still finds the roaster's own details (28/11/2026)
  let PAST_ROWS = [], pastP = null;
  const loadPast = () => pastP || (pastP = fetch("/data/past.json").then((x) => x.ok ? x.json() : {}).then((d) => { PAST_ROWS = Object.values(d || {}).map((x) => ({ ...x, past: true })); return PAST_ROWS; }).catch(() => []));
  window.__loadPast = loadPast;
  /* (03/12/2026) what people's corrections taught the scanner (data/scan_learned.json, written each week by scripts/scan_learn.py from the
     rows functions/api/scanfix.js keeps). Fetched only when a bag is scanned. Four things, each needing the same answer from several people
     on different days before it counts:
     - never: a coffee refused again and again is not offered on a guess any more (and is asked about, not shown as a match, when the roaster read);
     - rules: a way of matching that people confirm 19 times in 20 becomes sure; one they refuse 1 time in 5 stops offering; a sure one undone too often asks first;
     - alias: the words a bag carries, when people kept picking the same coffee for them, find that coffee though its name or roaster never reads. */
  let LEARNED = null, learnedP = null;
  const loadLearned = () => learnedP || (learnedP = fetch("/data/scan_learned.json").then((x) => x.ok ? x.json() : {}).then((d) => { LEARNED = d && typeof d === "object" ? d : {}; return LEARNED; }).catch(() => (LEARNED = {})));
  window.__loadLearned = loadLearned; window.__setLearned = (d) => { LEARNED = d || {}; };   // (the second: for the tests)
  function learnedFix(f, m) {
    const L = LEARNED; if (!L || !f) return m;
    try { const R = L.rules || {}, has = (k, how) => Array.isArray(R[k]) && R[k].includes(how), never = new Set(Array.isArray(L.never) ? L.never : []);
      if (m && m.pick) { const how = m.how || "title", read = /^roaster/.test(how);
        if (never.has(m.pick.url)) m = read ? { ...m, sure: false } : null;
        else if (!m.sure && has("off", how)) m = null;
        else if (!m.sure && has("sure", how)) m = { ...m, sure: true };
        else if (m.sure && has("ask", how)) m = { ...m, sure: false }; }
      if ((!m || !m.pick) && Array.isArray(L.alias) && L.alias.length) {
        const ws = new Set([...(f.words || []), ...(f.side || []), ...(f.name && f.name.v ? norm(f.name.v).split(" ") : [])]);
        const hits = L.alias.filter((a) => a && Array.isArray(a.w) && a.w.length >= 2 && a.u && !never.has(a.u) && a.w.every((w) => ws.has(w))).sort((a, b) => b.w.length - a.w.length || (b.n || 0) - (a.n || 0));
        if (hits.length && (!hits[1] || hits[1].u === hits[0].u || hits[1].w.length < hits[0].w.length || (hits[1].n || 0) < (hits[0].n || 0))) {
          const r = shelf.find((x) => x.url === hits[0].u) || PAST_ROWS.find((x) => x.url === hits[0].u);
          const rk = f.roaster && f.roaster.v && f.roaster.c !== "low" ? f.roaster.v : "";
          if (r && !(rk && !sameRo(r.roaster, rk))) m = { pick: r, sure: !!hits[0].s && !has("ask", "learned"), how: "learned" }; } }   // (never against a roaster read off the bag)
    } catch (e) {}
    return m;
  }
  /* (15/12/2026) a roaster known only by its label's form, by a bag this phone remembers or by its drawing is a likely one (soft): a coffee
     found through it is offered, never shown as a match, whatever the corrections have taught the other rules */
  function shelfMatch(f) { let m = learnedFix(f, shelfMatchBase(f));
    if (m && f && f.sign) { const ws = f.sign.split(" ").filter((w) => w.length >= 4), like = (r) => norm(r.roaster).split(" ").some((w) => w.length >= 4 && ws.some((x) => lev(x, w) <= 2));   // another name stands over COFFEE ROASTERS on this bag
      if (m.pick && !like(m.pick)) m = null; else if (m.choices) { const left = m.choices.filter(like); m = left.length ? { ...m, choices: left } : null; } }
    /* (15/12/2026) no roaster read, but one coffee on the list is offered and all of its own tasting notes, three or more, are on the label: its roaster
       is a likely one (soft, as below). A name alone never does it: a farm's or a producer's name is on many roasters' lists */
    try { if (m && m.pick && !m.sure && f && f.roaster && !f.roaster.v) { const NS = noteSight(f); if (NS && NS.hits(m.pick) >= 3 && NS.hits(m.pick) === NS.count(m.pick)) f.roaster = { v: m.pick.roaster, c: "medium", why: "their coffee, by its name and its notes", soft: "coffee" }; } } catch (e) {}
    return m && m.pick && m.sure && f && f.roaster && f.roaster.soft ? { ...m, sure: false } : m; }
  /* (16/12/2026, Rascal's Finca Filadelfia, "Award-Winning Guatemalan Coffee Beans" in their shop) a bag and its shop can call one coffee two things.
     With the roaster, the origin, the process and the varieties all read, their coffee with those same three is the one when a word of its own on
     the bag is in its name or its shop address (/products/filadelfia-bourbon-caturra-washed): sure when that word is in the bag's title, offered
     when it is elsewhere. The facts alone offered six wrong coffees on the 622 stored bags (a new lot of the same farm's country and variety) */
  function byFacts(f) {
    const ok = (k) => f && f[k] && f[k].v && f[k].c !== "low" && !f[k].soft ? f[k].v : "", ro = ok("roaster"), o = ok("origin"), p = ok("process"), vs = (t) => [...varsOf(norm(t).split(" "))].sort().join(" "), v = vs(ok("variety"));
    /* (19/12/2026) no roaster read (Gábor's "Sweet & Funky, Colombia, Castillo, anaerobic"): a name of two words or more, all of them in one coffee's name or shop address, with the same
       origin, process and varieties, is asked about; never sure, and never when two coffees have it */
    if (!ro && o && p && v) { const ws = norm(ok("name")).split(" ").filter((w) => w.length >= 4); if (ws.length < 2) return null;
      const hit = shelf.filter((r) => r.origin === o && r.process && procFits(r.process, p) && vs(r.variety || "") === v && (() => { const a = norm(r.name + " " + String(r.url || "").split("/").pop()).split(" "); return ws.every((w) => a.includes(w)); })());
      return hit.length === 1 ? { pick: hit[0], sure: false, how: "facts" } : null; }
    if (!ro || !o || !p || !v) return null;
    const X = listIndex(), own = norm(ro).split(" "), mine = (w) => w.length >= 5 && !X.plainWord(w) && !own.includes(w), title = norm(ok("name")).split(" ").filter(mine), bag = [...title, ...(f.words || []), ...(f.side || [])].filter(mine);
    const at = (r) => norm(r.name + " " + String(r.url || "").split("/").pop()).split(" ");
    const fits = shelf.filter((r) => sameRo(r.roaster, ro) && r.origin === o && r.process && procFits(r.process, p) && vs(r.variety || "") === v && at(r).some((w) => bag.includes(w)));
    return fits.length === 1 ? { pick: fits[0], sure: at(fits[0]).some((w) => title.includes(w)), how: "facts" } : null; }
  function shelfMatchBase(f) {
    const now = shelfMatchNow(f) || byFacts(f); if (now && now.many) return null; if (now && (now.pick || now.choices) || !PAST_ROWS.length) return now;
    const keep = shelf, idx = findIdx; let got = null;
    try { shelf = PAST_ROWS; findIdx = null; got = shelfMatchNow(f) || byFacts(f); } catch (e) { got = null; } finally { shelf = keep; findIdx = idx; }
    return got && (got.pick || got.choices) ? got : now; }
  function shelfMatchNow(f) {
    const b = listFind(f); if (b && b.pick && b.sure) return b;
    const a = shelfMatch0(f);
    // the title match is sure only when nothing about the kind of coffee disagrees (their "… Filter" is not the espresso in your hand)
    if (a && a.pick && a.sure) { const tw = norm(f.name && f.name.v || "").split(" "), lk = kindsOf([...(f.words || []), ...tw]); if (f.process && f.process.v && f.process.c !== "low" && f.process.v !== "cofer") lk.add(f.process.v);
      const lv = varsOf([...tw, ...(f.variety && f.variety.v && f.variety.c !== "low" ? norm(f.variety.v).split(" ") : [])]);
      if (!kindClash(a.pick.name, lk, lv, a.pick.process)) return a; return b && b.pick ? b : null; }
    return (b && b.pick ? b : null) || (a && (a.pick || a.choices) ? a : null) || (b && b.choices ? b : null) || a;
  }
  function shelfMatch0(f) {   // the label's title is a listing's own name, word for word (in any order): "House Blend", "The Decaf", "Red Brick"
    if (!f || !f.name || !f.name.v || !shelf.length) return null;
    const title = coreWords(f.name.v); if (!title.length || title.join("").length < 4) return null;   // "Ura" is a scrap of a word, not a name
    const key = [...title].sort().join(" "), rk = f.roaster && f.roaster.v && f.roaster.c !== "low" ? f.roaster.v : "";
    const ok = (k) => f[k] && f[k].v && f[k].c !== "low" ? f[k].v : null, oN = ok("origin") ? ok("origin").split(" / ") : null, pN = ok("process"), vN = ok("variety") ? norm(ok("variety")) : "";
    const cands = [], NS = rk ? null : noteSight(f), plainOnes = [];
    shelf.forEach((r) => { const cw = coreWords(r.name); if (cw.length !== title.length || [...cw].sort().join(" ") !== key) return;
      const full = norm(calm(String(r.name).split(/:|\(| [-–—|] /)[0])) === norm(f.name.v);
      if (!rk && NS && cw.every((w) => GEO_WORDS.has(w) || GENERIC_NAME.has(w)) && !(full && / /.test(norm(f.name.v)))) { if (!(oN && r.origin && !r.origin.split(" / ").some((o) => oN.includes(o))) && !(pN && r.process && procKey(r.process) !== "auto" && !procFits(r.process, pN))) plainOnes.push(r); return; }
      if (rk ? !sameRo(r.roaster, rk) : (cw.every((w) => GEO_WORDS.has(w) || GENERIC_NAME.has(w)) && !(full && / /.test(norm(f.name.v))))) return;   // the bag's roaster: their coffee or none. No roaster read: "Washed" or "Colombia Decaf" alone says nothing
      const blend = /\bblend\b/i.test(r.name), oA = oN && r.origin ? (r.origin.split(" / ").some((o) => oN.includes(o)) ? 1 : -1) : 0; if (!rk && oA < 0 && !blend) return;
      const pA = pN && r.process && procKey(r.process) !== "auto" ? (procFits(r.process, pN) ? 1 : -1) : 0;
      let sc = 0.6 * oA + (pA > 0 ? 0.4 : pA < 0 ? -0.6 : 0) + (full ? 0.5 : 0);
      if (vN && r.variety && norm(r.variety).split(" ").some((w) => w.length > 3 && vN.includes(w))) sc += 0.3;
      cands.push({ r, sc, agree: oA >= 0 && pA >= 0 }); });
    // (02/12/26) "Kenya", "House Blend", "Mexico Decaf" with no roaster read: dozens of roasters have one. Its notes on the label pick it out:
    // two or more of one listing's notes, and no other listing of that name within one of it
    if (!cands.length && plainOnes.length) { const sc = plainOnes.map((r) => ({ r, h: NS.hits(r) })).sort((a, b) => b.h - a.h);
      return sc[0].h >= 2 && (!sc[1] || sc[0].h - sc[1].h >= 2 || sc.slice(1).every((x) => x.r.roaster === sc[0].r.roaster)) ? { pick: sc[0].r, sure: false, how: "notes" } : null; }
    if (!cands.length) return null;
    cands.sort((a, b) => b.sc - a.sc);
    if (rk) return { pick: cands[0].r, sure: cands[0].agree };   // their coffee of that name: sure when the origin and process agree, offered when they don't (a blend's parts change with the season)
    let peers = cands.filter((c) => c.sc >= cands[0].sc - 0.5);
    { const bn = byNotes(NS, peers.map((c) => c.r));
      if (bn.pick) return { pick: bn.pick, sure: false, how: "notes" };
      peers = peers.filter((c) => bn.rows.includes(c.r)); if (!peers.length) return null; }
    const roasters = [...new Set(peers.map((c) => c.r.roaster))];
    if (roasters.length === 1) return { pick: peers[0].r, sure: false };   // the roaster was not read: two roasters can sell a coffee of one name, so this is likely, never certain
    if (roasters.length <= 4) return { choices: roasters.map((n) => peers.find((c) => c.r.roaster === n).r) };
    return { many: true };   // "Decaf" from a dozen roasters: the name alone can't say which (and an older list must not pick one of them either: 01/12/2026, Color's Gotiti came out as Radical's)
  }
  /* (02/12/2026) what a scan correction may carry, worked out here on the phone (functions/api/scanfix.js keeps it): which rule matched,
     which fields read, the roaster only when it is one on the list, and the words read off the label that are already on Goccio's own
     list (a coffee's or roaster's name, an origin, a variety, a process, a tasting note). Any other word on the bag, a name, an address,
     a handwritten note, is dropped here and never leaves the phone. Nothing is sent from here: the chat sends it, and only for a correction */
  let fixVocab = null;
  const scanVocab = () => { if (fixVocab && fixVocab.n === shelf.length) return fixVocab.s;
    const st = new Set(), add = (t) => { if (t) norm(t).split(" ").forEach((w) => { if (w.length >= 3) st.add(w); }); };
    shelf.forEach((r) => { add(r.name); add(r.roaster); add(r.origin); add(r.variety); add(r.process); [r.notes, r.notes_orig].forEach((n) => (Array.isArray(n) ? n : n ? [n] : []).forEach(add)); });
    fixVocab = { n: shelf.length, s: st }; return st; };
  const scanFixOf = (f, sm) => { try { const V2 = scanVocab(), words = [...new Set([...(f.words || []), ...(f.side || [])])].filter((w) => V2.has(w)).slice(0, 40).join(" ").slice(0, 400);
      const had = ["roaster", "name", "origin", "process", "variety", "notes"].map((k, i) => f[k] && f[k].v ? "rnopvt"[i] : "").join("");
      const rr = f.roaster && f.roaster.v && f.roaster.c !== "low" ? knownRoasterKeys().find((r) => r.name === f.roaster.v || sameRo(r.name, f.roaster.v)) : null;
      return { how: sm && sm.pick ? sm.how || "title" : sm && sm.choices ? "choice" : "", had, ro: rr ? rr.name : "", words }; } catch (e) { return null; } };
  const SCAN_MEM = "v60.scanmem";
  const scanMem = () => { try { return JSON.parse(localStorage.getItem(SCAN_MEM) || "{}") || {}; } catch (e) { return {}; } };

