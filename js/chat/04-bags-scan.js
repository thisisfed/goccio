    /* (02/12/2026) a bag in the chat: big while something is missing (the roast date), its rest told in words and a bar; once it's all in, the
       hero's square says it. Tap Brew it and the brew starts on that bag */
    let bagLast = null;   /* the bag the chat is talking about, for "remove it" (02/12/2026) */
    /* (02/12/2026) "Resting: day of day (use color system in squares). Remove resting in text at the bottom, add dot after roast level and put
       the rest in a line under": the state first, in its colour (ready: accent, resting: grey, past its best: red) */
    /* (02/12/2026) "keep in chat widgets tags like homepage": origin, process and variety with their coloured dots, the homepage's own tags */
    const cardTags = (r) => { try { const L = (r.url && (shelf || []).find((x) => x.url === r.url)) || r, tg = (t, c) => `<span class="tg${c ? " " + c : ""}">${t}</span>`;
        /* (03/12/2026) "show the widget as the coffee in the coffees list. Roast level as a tag": the roast sits with the other tags (the
           bag's own roast when you've said it, else the roaster's), no more "Roaster ( Light roast )" */
        const rk = (() => { try { return bagRoastKey(r) || L.roast || ""; } catch (e) { return L.roast || ""; } })();
        const bits = [L.origin ? originTag(L.origin, L.region) : "", L.process ? tg(esc(((x) => x.charAt(0).toUpperCase() + x.slice(1))(String(tr(L.process)))), procTone(L.process)) : "", L.variety && !/^\s*\d+\s?(?:g|gr|kg|oz|lb)\b/i.test(L.variety) ? varietyTag(L.variety) : "", roastTag({ roast: rk, roast_usual: rk === L.roast && L.roast_usual })].filter(Boolean);
        if (!bits.length) return null; const p0 = document.createElement("span"); p0.className = "item gd-tags"; p0.innerHTML = `<span class="tags">${bits.join("")}</span>`; return p0; } catch (e) { return null; } };
    /* (03/12/2026) "roaster and coffee name big": the list's own line, "Roaster: Name.", the roaster in the accent */
    /* (04/12/2026) the chat's coffee card names it as the list does: the 27/11 sentence (window.__sentence) */
    const cardTitle = (el, roaster, name, r) => { el.classList.add("ss"); el.innerHTML = window.__sentence(Object.assign({}, r || {}, { roaster: roaster || "" }), { name: esc(String(name || "")), roLink: false, tastes: r && window.__sentenceNotes ? window.__sentenceNotes(Array.isArray(r.notes) ? r.notes : []) : [] }); };
    const bagCardEl = (b) => { const st = window.__bagState(b), c = document.createElement("div"); c.className = "gd-m gd-it gd-brew gd-bag bt-" + st.k;
      const lab = st.k === "none" ? T("No roast date yet", "Senza data di tostatura") : st.k === "rest" ? T(`Resting: day ${st.day} of ${st.from}`, `A riposo: giorno ${st.day} di ${st.from}`)
        : st.k === "ready" ? T("Ready to brew", "Pronto") : st.k === "frozen" ? T("Frozen", "In freezer") : T(`Past its best: day ${st.day}`, `Oltre il meglio: giorno ${st.day}`);
      const f = st.k === "none" ? 0 : Math.min(1, st.day / Math.max(1, st.until)), w0 = st.k === "none" ? 0 : st.from / Math.max(1, st.until);
      /* (02/12/2026) "small Resting day or Ready, small At its best, big Name, small Roaster and roast level": the date line sits under the state.
         The bar: the dot is today; the line is the day it's ready; from the line on, its best window in colour */
      c.dataset.bag = b.id; c.innerHTML = `<span class="gb-step"></span><span class="gb-when"></span><span class="gb-what"></span><span class="gb-note"></span><span class="gb-tn" hidden></span>${st.k === "none" ? "" : `<span class="gb-bar bag-bar" style="--w0:${(w0 * 100).toFixed(1)}%;--d:${(f * 100).toFixed(1)}%"><b class="bb-win"></b><b class="bb-now"></b></span>`}`;
      c.querySelector(".gb-step").textContent = lab; cardTitle(c.querySelector(".gb-what"), b.roaster, shownName(b) || b.text || T("Coffee", "Caffè"), b);
      { const rest = st.k === "none" ? "" :   /* (02/12/2026) "remove Add the roast date…": the chat asks for it right under the card */ String(restLine(b) || "").replace(/^(Resting|Ready)\.\s*/, "").replace(/^Past its best since/, "Since").replace(/\.$/, "");
        c.querySelector(".gb-when").textContent = rest; }
      { const tg0 = cardTags(b); if (tg0) c.insertBefore(tg0, c.firstChild); }
      try { const r = (b.url && (shelf || []).find((x) => x.url === b.url)) || b, ns = notesOf(r), tn = c.querySelector(".gb-tn");
        if (ns.length && tn) { tn.textContent = cap1(ns.join(", ").toLowerCase()); tn.hidden = false; } } catch (e) {}
      return c; };
    const bagCard = (b) => { bagLast = { id: b.id, at: Date.now() }; const c = bagCardEl(b); sayEl.appendChild(c); toBottom(); return c; };
    const bagFind = (id) => bags.find((b) => b.id === id);
    const bagAsk = (b) => { pendingYes = null; const sayAsk = () => say(gv("bDate", [T("When was it roasted? It's printed on the bag. Type it below however it's written, or take a photo of it.", "Quando è stato tostato? È stampato sul sacchetto. Scrivilo qui sotto com'è scritto, o fagli una foto."), T("What's the roast date on the bag? Type it as it's printed, or snap a photo of it.", "Che data di tostatura c'è sul sacchetto? Scrivila com'è stampata, o fotografala."), T("When did it come out of the roaster? Type the date, or take a photo of it.", "Quando è uscito dalla tostatrice? Scrivi la data, o fotografala.")]), null, curious);
      /* (02/12/2026) "I wouldn't give these options, the chances it's one of those days are slim": a date picker, or type it, or not sure */
      /* (02/12/2026) "Remove pick the date, let user type it in the chat box" and "give option to take a photo" of the date */
      nextPills = [[T("Photo of the date", "Foto della data"), `__bagdatephoto ${b.id}`], [T("No date on it", "Non c'è la data"), `__bag ${b.id} nodate`]]; scanNot(b);
      try { const i = $("gdIn"); if (i) i.placeholder = T("Type the roast date, like 25/11/26", "Scrivi la data di tostatura, tipo 25/11/26"); } catch (e) {}
      bagWait = b.id; sayAsk(); };
    let bagWait = null, bagRWait = null;
    /* (03/12/2026) "Took a photo of the date nothing happened. Make it read it and write it down": one reader for the pill's photo and for the
       camera button beside the field while the date is asked; it says the date it read, then saves it */
    window.__bagDateWait = () => bagWait;
    window.__bagDateFile = async (id, f) => { say(T("Reading the date…", "Leggo la data…"), null, curious);
      let d = null; try { d = await window.__datePhoto(f); } catch (e) {}
      if (d) { const dm = d.split("-").reverse().join("/").replace(/\/20(\d\d)$/, "/$1"); say(T(`I read ${dm}. Noted.`, `Leggo ${dm}. Segnato.`), null, happy); setTimeout(() => ask(`__bag ${id} on${d}`, true), 1500); }
      else { nextPills = [[T("Photo of the date", "Foto della data"), `__bagdatephoto ${id}`], [T("No date on it", "Non c'è la data"), `__bag ${id} nodate`]]; say(T("I couldn't read a date in that photo. Get close, so the date fills the picture, or type it below.", "Non leggo una data in quella foto. Avvicinati, così la data riempie l'immagine, o scrivila qui sotto."), null, curious); } };
    /* (03/12/2026) "In the type at the bottom when it's date make it type number only": while the roast date is asked the field brings up the
       number keys and writes the slashes itself (301126 becomes 30/11/26) */
    { const fld = () => $("gdIn"); setInterval(() => { const i = fld(); if (!i) return; const on = !!bagWait; if (on === (i.dataset.date === "1")) return;
        if (on) { i.dataset.date = "1"; i.dataset.ph = i.placeholder; i.placeholder = T("DD/MM/YY", "GG/MM/AA"); i.setAttribute("inputmode", "numeric"); }
        else { delete i.dataset.date; i.removeAttribute("inputmode"); if (i.dataset.ph != null && /^(DD|GG)\//.test(i.placeholder)) i.placeholder = i.dataset.ph; } }, 300);
      document.addEventListener("input", (e) => { const i = e.target; if (!i || i.id !== "gdIn" || i.dataset.date !== "1" || !/^[\d\/ .\-]*$/.test(i.value)) return;
        const g = i.value.replace(/\D/g, "").slice(0, 8), v2 = g.length > 4 ? `${g.slice(0, 2)}/${g.slice(2, 4)}/${g.slice(4)}` : g.length > 2 ? `${g.slice(0, 2)}/${g.slice(2)}` : g; if (v2 !== i.value) i.value = v2; }); }
    /* (02/12/2026) "Ask for roast level if not known, an important measure for the perfect brew": after the date, the roast, when neither the
       listing nor you have said it. It sets the rest (lighter roasts rest longer) and the kettle */
    const bagNext = (b) => { if (!bagRoastKey(b) && !b.roastAsked) return bagRoastAsk(b); bagCard(b); setTimeout(() => bagTell(b), 2200); };
    const bagRoastAsk = (b) => { bagRWait = b.id; nextPills = [[T("Very light", "Molto chiara"), `__bag ${b.id} rvlight`], [T("Light", "Chiara"), `__bag ${b.id} rlight`], [T("Medium", "Media"), `__bag ${b.id} rmedium`], [T("Medium-dark", "Medio-scura"), `__bag ${b.id} rmdark`], [T("Dark", "Scura"), `__bag ${b.id} rdark`], [T("Scan the beans", "Scansiona i chicchi"), `__bagbeans ${b.id}`]];   /* (02/12/2026) "Remove not sure. Scan the beans always has the answer" */
      say(gv("bRoast", [T("And how dark is the roast? The bag usually says, or the colour of the beans tells: cinnamon is light, chocolate is medium, shiny and near black is dark.", "E quanto è scura la tostatura? Di solito è scritto sul sacchetto, o lo dice il colore: cannella è chiara, cioccolato è media, lucida e quasi nera è scura."),
        T("One more thing: how dark is it roasted? It changes how long it rests and how hot I'll brew it.", "Un'ultima cosa: quanto è scura la tostatura? Cambia il riposo e la temperatura dell'acqua.")]), null, curious); };
    const bagTell = (b) => { const st = window.__bagState(b); let t0say = "";
      const t = st.k === "rest" ? gv("bRest", [T(`Still resting: give it ${st.from - st.day} more day${st.from - st.day === 1 ? "" : "s"}. The gas from roasting gets in the way of the water until then.`, `Ancora a riposo: dagli altri ${st.from - st.day} giorni. Fino ad allora il gas della tostatura ostacola l'acqua.`), st.from - st.day > 2 ? T(`Day ${st.day} of ${st.from}. Patience: it'll taste far better in ${st.from - st.day} days.`, `Giorno ${st.day} di ${st.from}. Pazienza: tra ${st.from - st.day} giorni sarà molto più buono.`) : T(`Day ${st.day} of ${st.from}. It's close, but it'll taste better in ${st.from - st.day} day${st.from - st.day === 1 ? "" : "s"}.`, `Giorno ${st.day} di ${st.from}. Ci siamo quasi, ma tra ${st.from - st.day} giorni sarà più buono.`)])
        : st.k === "ready" ? gv("bReady", [T("It's ready. Shall we brew it?", "È pronto. Lo prepariamo?"), T("Ready to brew. Shall we?", "Pronto. Andiamo?")])
        : st.k === "past" ? T(`Day ${st.day}: past its best, still fine. Brew it a degree hotter to wake it up.`, `Giorno ${st.day}: oltre il meglio, ma va bene. Un grado in più per risvegliarlo.`) : T("It's in the freezer, clock paused.", "È in freezer, orologio fermo.");
      /* (02/12/2026) "follow resting recommendations from the roaster if they state it… and mention it": the rest already comes from the roaster's
         own page when it gives one; now the message says so, or says it's Goccio's rule of thumb for that roast */
      const rs0 = bagRest(b), who0 = roasteryName(b.roaster) || T("The roaster", "La torrefazione");
      const src = st.k === "frozen" ? "" : rs0 ? T(` ${who0} suggests resting it ${rs0[1] && rs0[1] !== rs0[0] && rs0[1] < 28 ? rs0[0] + " to " + rs0[1] : rs0[0]} days${rs0[1] == null ? " or more" : ""} after roasting.`, ` ${who0} consiglia ${rs0[1] && rs0[1] !== rs0[0] && rs0[1] < 28 ? rs0[0] + "–" + rs0[1] : rs0[0]} giorni di riposo dopo la tostatura.`)
        : T(` ${who0} doesn't give a rest time, so I'm going by ${st.from} days, the middle of what roasters advise for ${st.from >= 21 ? "a very light" : st.from >= 14 ? "a light" : "this"} roast.`, ` ${who0} non indica un riposo, quindi conto ${st.from} giorni, la mia regola per questa tostatura.`);
      t0say = st.k === "ready" ? "" : src;   /* (02/12/2026) "not sure the line at the bottom makes sense": once it's ready, how long it rested no longer matters */
      nextPills = [[st.k === "rest" ? T("Brew it anyway", "Preparalo lo stesso") : T("Brew it", "Preparalo"), `__bag ${b.id} brew`], [T("Finished it", "Finito"), `__bag ${b.id} done`], [T("Not now", "Non ora"), "__bag x no"]];   /* (02/12/2026) "Why would I want to change the date?": gone from the pills; "change the date" typed still works */ scanNot(b); say(st.k === "ready" && /\?$/.test(t) ? t.replace(/ ([^.]*\?)$/, (m, q) => t0say + " " + q) : t + t0say, null, st.k === "ready" ? happy : smile); };
    /* your bags, in the chat: each one a pill with where it is in its rest; tap one and its card comes up */
    const bagList = (lead) => { lead = typeof lead === "string" ? lead : ""; const open = bags.filter((b) => b.left == null || b.left > 0); if (!open.length) { nextPills = [[T("Scan a bag", "Leggi un sacchetto"), "__scanagain"], [T("Pick me a coffee", "Scegli un caffè per me"), "pick one"]];   /* (03/12/2026) it said "Scan one" with nothing to tap */
        return say(T("No bags saved yet. Scan one, or tap Save on a coffee.", "Nessun sacchetto salvato. Scansionane uno, o tocca Salva su un caffè."), null, smile); }
      /* (02/12/2026) "Resting day number of day number. Ready and at its best until date": the days come from the roaster's own rest time when its page gives one */
      const word = (b) => { const st = window.__bagState(b), till = st.k === "ready" || st.k === "past" ? isoDmy(addDays(b.roasted, st.until + (b.frozenDays || 0))) : "";
        return st.k === "none" ? T("no roast date", "senza data di tostatura") : st.k === "rest" ? T(`resting, ready from ${isoDmy(addDays(b.roasted, st.from + (b.frozenDays || 0)))}`, `a riposo, pronto dal ${isoDmy(addDays(b.roasted, st.from + (b.frozenDays || 0)))}`) : st.k === "ready" ? T(`ready, at its best until ${till}`, `pronto, al meglio fino al ${till}`) : st.k === "frozen" ? T("frozen", "in freezer") : T(`past its best since ${till}`, `oltre il meglio dal ${till}`); };
      if (open.length === 1) { const b = open[0]; if (lead) say(lead, null, smile); bagCard(b); setTimeout(() => b.roasted ? bagTell(b) : bagAsk(b), 2200); return; }   /* one bag: straight to it */
      nextPills = open.slice(0, 8).map((b) => [`${shownName(b) || b.text || T("Coffee", "Caffè")}: ${word(b)}`, `__bagpick ${b.id} open`]);
      /* (03/12/2026) Bags tapped again with the list already the last thing said: the old one goes, so "Your 2 bags. Which one?" is never said twice in a row */
      { const txt = T(`Your ${open.length} bags. Which one?`, `I tuoi ${open.length} sacchetti. Quale?`), all = [...sayEl.querySelectorAll(".gd-m:not(.gd-typing)")];
        let k = all.length - 1; while (k >= 0 && all[k].classList.contains("gd-bag-pick")) k--;
        const prev = all[k]; if (prev && prev._rec && prev._rec.t === txt) { all.slice(k).forEach((x) => { const n = msgs.indexOf(x._rec); if (n >= 0) msgs.splice(n, 1); x.remove(); }); try { chipsEl.textContent = ""; } catch (e) {} saveChat(); } }
      say((lead ? lead + " " : "") + (open.length === 1 ? T("Here's your bag:", "Ecco il tuo sacchetto:") : lead ? T(`Your ${open.length} bags left. Which one?`, `Restano ${open.length} sacchetti. Quale?`) : T(`Your ${open.length} bags. Which one?`, `I tuoi ${open.length} sacchetti. Quale?`)), null, smile); };
    window.__bagsChat = () => { if (talking) return bagList(); openTalk(true, true); setTimeout(bagList, 400); };
    window.__bagChat = (id) => { const b = bagFind(id); if (!b) return; openTalk(true, true); setTimeout(() => { bagCard(b); setTimeout(() => b.roasted ? bagTell(b) : bagAsk(b), 2200); }, 350); };
    /* a scan started anywhere lands here: a sure match goes on your shelf and shows its card; a likely one, or only words read off the
       label, is asked about first; nothing read offers another go */
    let scanAsk = null;
    /* (02/12/2026) how scans go, and what people correct, so the scanner learns (functions/api/scanfix.js, the same database as the brew answers).
       Every scan adds one to a count by how it went (sure, asked, read, unread): no coffee, no words. A correction (yes or no to a coffee
       offered, the right one picked after a no, a sure match taken off the shelf within two minutes) sends the coffee offered, the coffee
       that was right, and the label's words that are already on Goccio's list (see scanFixOf). Never the photo, never what was typed,
       nothing about the person. Off goccio.co.uk nothing is sent: the rows are kept in window.__scanfix for the tests */
    const scanFix = (kind, ff, o) => { try { const fx = (ff && ff.fix) || {}, full = !!o, row = { kind, how: fx.how || "", had: fx.had || "", sure: o && o.sure ? 1 : 0, offered: (o && o.offered) || "", chosen: (o && o.chosen) || "", ro: full ? fx.ro || "" : "", words: full ? fx.words || "" : "" };
        if (/[?&]scantest\b/.test(location.search) || !/goccio\.co\.uk$/.test(location.hostname)) { (window.__scanfix = window.__scanfix || []).push(row); return; }
        fetch("/api/scanfix", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify(row) }).catch(() => {}); } catch (e) {} };
    window.__scanFix = scanFix;   // (15/12/2026) the scan's own sheet files its "Whose bag is it?" answers the same way
    const listed = (r) => r && typeof r.url === "string" && /^https?:\/\//.test(r.url) ? r.url : "";
    /* (03/12/2026) "a not this one pill on a sure match": the first question after a sure match carries it. Tapped, the bag comes off the shelf,
       the wrong match is filed as a correction (undo), and the right coffee is asked for (filed as the pick when it is on the list) */
    let scanJust = null;
    const scanNot = (b) => { if (scanJust && !scanJust.shown && b && scanJust.id === b.id && Date.now() < scanJust.until && Array.isArray(nextPills)) { scanJust.shown = true; nextPills.push([T("Not this one", "Non è questo"), "__scannot"]); } };
    const scanKeep = (r, ff, sureScan) => { const b = window.__bagAdd(r); if (!b) return say(T("I couldn't save that one. Try scanning again.", "Non riesco a salvarlo. Riprova."), null, curious);
      try { const d = ff && ff.date && window.__parseDay ? window.__parseDay(String(ff.date)) : null; if (d && !b.roasted) { b.roasted = d; saveBags(); renderBags(); } } catch (e) {}
      say(T(`Got it: ${shownName(b) || b.text}${b.roaster ? ` from ${roasteryName(b.roaster)}` : ""}. It's in your bags.`, `Trovato: ${shownName(b) || b.text}${b.roaster ? ` di ${roasteryName(b.roaster)}` : ""}. È nei tuoi sacchetti.`), null, happy);
      /* (02/12/2026) "Pace those messages like a human would": the line, a breath, the card, a breath, the question */
      if (sureScan && sureScan.url) scanJust = { id: b.id, url: sureScan.url, ff, tk: sureScan.tk, until: Date.now() + 10 * 60000, shown: false };
      /* (19/12/2026) a tester's yes left him with his bag's card, no recipe, and one link, to his roaster's other coffees. A yes opens the recipe: a
         listed or sold-out coffee's in its own card, any other bag's here, from what was read. The roast date is asked after the first cup */
      if (sureScan) setTimeout(() => { bagCard(b); setTimeout(() => b.roasted ? bagTell(b) : bagAsk(b), 2400); }, 3400);
      else setTimeout(() => { if (listed(r)) { closeTalk(); setTimeout(() => cardOf(r), 450); } else window.__brewChat({ typed: true, name: b.name || b.text, roaster: b.roaster || "", origin: b.origin || "", process: b.process || "", variety: b.variety || "", roast: b.roast || null, text: b.text }); }, 1400); };
    /* a coffee's own card with its recipe open: on the home page straight away, else in a search for it; a sold-out one from the archive */
    const cardOf = (r, opened) => { const u = listed(r), a = $("askIn"), f = $("askForm"), gone = !shelf.some((x) => x && x.url === u);
      if (gone && r.past && window.__archiveOpen) window.__archiveOpen({ ...r, archived: true });
      else if (gone || document.documentElement.classList.contains("mini-home")) return window.__brewChat(r);
      else { a.value = [r.roaster, r.name].filter(Boolean).join(" "); a.dispatchEvent(new Event("input", { bubbles: true })); f.requestSubmit(); }
      let k = 0; const look = () => { const sh = $("shelf"), btn = sh && [...sh.querySelectorAll("button[data-i]")].find((x) => { const s = shelf[+x.dataset.i]; return s && s.url === u; });
        if (btn) { const it = btn.closest(".item"); if (it) it.scrollIntoView({ block: "start" }); btn.click(); if (it && opened) opened(it); return; }
        if (++k < 60) setTimeout(look, 100); else if (!gone) window.__brewChat(r); };   /* never a list of other coffees without the one that was found */
      setTimeout(look, 150); };
    /* "When it's a match show it's a match in the middle of the screen, then show chat": a still moment with the coffee's name before the chat opens */
    const matchSplash = (r, then) => { let el = null; try { el = document.createElement("div"); el.className = "gd-match"; el.setAttribute("role", "status");
        el.innerHTML = `<b>${esc(T("It's a Match!", "Trovato!"))}</b>`;   /* only these words, black on lime at 39.27 px (19/12/2026, "smaller font") */
        document.body.appendChild(el); requestAnimationFrame(() => el.classList.add("on")); try { navigator.vibrate && navigator.vibrate([30, 40, 60]); } catch (e) {} } catch (e) {}
      setTimeout(() => { try { then(); } catch (e) {} if (el) { el.classList.remove("on"); setTimeout(() => el.remove(), 450); } }, el ? 1900 : 0); };
    window.__scanToChat = (line, mt, sure, ff) => { const go = () => { try { document.documentElement.classList.remove("mine", "bag-review", "bag-read"); } catch (e) {} openTalk(true, true);
      if (!line && !mt) { scanAsk = null; scanFix("unread"); nextPills = [[T("Scan again", "Scansiona ancora"), "__scanagain"], [T("Type its name", "Scrivi il nome"), "__type"]];
        return say(T("I couldn't read that bag. Try again in better light, label flat and filling the frame, or type its name.", "Non riesco a leggere il sacchetto. Riprova con più luce, etichetta piatta e ben inquadrata, o scrivi il nome."), null, curious); }
      if (mt && sure) { scanAsk = null; scanFix("sure", ff);
        // a sure match taken off the shelf within two minutes was the wrong coffee
        const u = listed(mt), had = (window.__bagHas ? window.__bagHas(mt) : true), tk = { done: false };
        setTimeout(() => { try { if (u && !had && !tk.done && window.__bagHas && !window.__bagHas(mt)) { tk.done = true; scanFix("undo", ff, { offered: u, sure: 1 }); } } catch (e) {} }, 120000);
        return scanKeep(mt, ff, had ? null : { url: u, tk }); }   /* (its moment in the middle of the screen came first: see below) */
      scanFix(mt ? "asked" : "read", ff);
      scanAsk = { mt: mt || null, line, ff: ff || {}, at: Date.now() };
      nextPills = [[T("Yes, that's it", "Sì, è lui"), "__scanyes"], [T("No", "No"), "__scanno"], [T("Scan again", "Scansiona ancora"), "__scanagain"]];
      /* (15/12/2026) "Dak again?": no roaster read, but this phone remembers a label laid out like this one and whose it was (js/36-scan-forms.js).
         Asked, never assumed; the rest of the reading follows without the roaster in it */
      const again = ff && ff.soft === "again" && ff.roaster ? roasteryName(ff.roaster) : "", rest = !again ? line : line === ff.roaster ? "" : line.startsWith(ff.roaster + ", ") ? line.slice(ff.roaster.length + 2) : line;
      say(again ? (mt ? T(`${again} again? Is it ${shownName(mt)}?`, `Ancora ${again}? È ${shownName(mt)}?`) : rest ? T(`${again} again? I read: ${rest}.`, `Ancora ${again}? Ho letto: ${rest}.`) : T(`${again} again?`, `Ancora ${again}?`))
        : mt ? T(`Is it ${shownName(mt)} from ${roasteryName(mt.roaster)}?`, `È ${shownName(mt)} di ${roasteryName(mt.roaster)}?`) : T(`I read: ${line}. Is that right?`, `Ho letto: ${line}. Giusto?`), null, curious); };
      /* (15/12/2026) "After match take me to the coffee card so that I can brew from there rather than chat": a sure match is kept in your bags,
         then the list shows that coffee with its recipe open in its card, as Recipe does; if it can't be found there, the chat as before */
      const toCard = () => { const u = listed(mt); if (!u || typeof shelf === "undefined" || !Array.isArray(shelf)) return go();
        const gone = !shelf.some((r) => r && r.url === u); if (gone && !(mt.past && window.__archiveOpen)) return go();   // (19/12/2026) a sold-out coffee has its card too
        try { document.documentElement.classList.remove("mine", "bag-review", "bag-read"); } catch (e) {}
        scanAsk = null; scanFix("sure", ff); const had = window.__bagHas ? window.__bagHas(mt) : true, tk = { done: false }; let kept = null;
        try { const b = kept = had ? null : window.__bagAdd(mt), d = ff && ff.date && window.__parseDay ? window.__parseDay(String(ff.date)) : null; if (b && d && !b.roasted) { b.roasted = d; saveBags(); renderBags(); } } catch (e) {}
        setTimeout(() => { try { if (u && !had && !tk.done && window.__bagHas && !window.__bagHas(mt)) { tk.done = true; scanFix("undo", ff, { offered: u, sure: 1 }); } } catch (e) {} }, 120000);
        /* (19/12/2026) Not this one, under the recipe a sure match opens, until the brew starts: the card folds and the chat asks for the right coffee */
        const notIt = (it) => { const el = document.createElement("button"); el.type = "button"; el.className = "it-not"; el.innerHTML = `<span>${esc(T("Wrong coffee?", "Caffè sbagliato?"))}</span><span>${esc(T("Not this one", "Non è questo"))}</span>`;
          el.addEventListener("click", (e) => { e.stopPropagation(); el.remove(); $("gdX").click(); scanJust = { id: kept && kept.id, url: u, ff, tk, until: Date.now() + 10 * 60000 };
            setTimeout(() => { openTalk(true, true); setTimeout(() => scanCmd("__scannot"), 350); }, 400); });
          let n = 0; const put = () => { if (it.querySelector(":scope > #gdTalk")) it.append(el); else if (++n < 60) setTimeout(put, 100); }; put(); };
        cardOf(mt, notIt); };
      if (mt && sure) matchSplash(mt, toCard); else setTimeout(go, 350); };
    /* (15/12/2026) what the phone remembers of a label: when the scan read no roaster and you say whose bag it is (a yes to the coffee offered, a yes
       to "Dak again?", the roaster typed, the coffee picked), the label's form is kept under that roaster, on this phone only (formLearn). Nothing is sent */
    const scanKept = (r, ff) => { try { if (ff && ff.form && !ff.roRead && ff.soft !== "form" && r && r.roaster) formLearn(r.roaster, ff.form); } catch (e) {} scanKeep(r, ff); };
    // the one coffee on the list whose whole name is in these words (17/12/2026: it was asked for and never written, so a bag answered by hand was never matched)
    const findCo = (t) => { const q = norm(t), hits = findCoffees(q, findRoaster(q)).filter((r) => (" " + q + " ").includes(" " + norm(shownName(r) || r.name) + " ")); return hits.length === 1 ? hits[0] : null; };
    const scanCmd = (q) => { if (q === "__scanagain") { scanAsk = null; setTimeout(() => window.__scanBag && window.__scanBag(), 250); return true; }
      if (scanJust && Date.now() < scanJust.until && (q === "__scannot" || /^(not this one|that'?s (not it|wrong|the wrong)|wrong (one|coffee|bag)|non [eè] (questo|lui|quello))\b/i.test(q))) { const j = scanJust; scanJust = null;
        const b = bagFind(j.id), i = b ? bags.indexOf(b) : -1; if (i >= 0) { bags.splice(i, 1); saveBags(); renderBags(); }
        if (j.tk && !j.tk.done) { j.tk.done = true; scanFix("undo", j.ff, { offered: j.url, sure: 1 }); }
        bagWait = null; bagRWait = null; scanAsk = { typed: true, ff: j.ff || {}, was: j.url, at: Date.now() }; const inp = $("gdIn"); if (inp) { inp.placeholder = T("Roaster and coffee name", "Torrefazione e nome del caffè"); inp.focus(); }
        nextPills = [[T("Scan again", "Scansiona ancora"), "__scanagain"]];
        say(T(`Sorry, my mistake. ${i >= 0 ? "I've taken it off your bags. " : ""}Type the roaster and the coffee's name as they're on the bag, and I'll save the right one.`, `Scusa, errore mio. ${i >= 0 ? "L'ho tolto dai tuoi sacchetti. " : ""}Scrivi torrefazione e nome del caffè come sono sul sacchetto, e salvo quello giusto.`), null, smile); return true; }
      if (!scanAsk || Date.now() - scanAsk.at > 10 * 60000) return false; const a = scanAsk;
      if (q === "__scanyes" || /^(yes|yep|yeah|correct|right|s[iì]|esatto|giusto)(?![\wà-ÿ])/i.test(q)) { scanAsk = null;
        if (a.typed) { /* nothing was offered: the word is not an answer to a question */ } else if (a.mt) scanFix("yes", a.ff, { offered: listed(a.mt), chosen: listed(a.mt) }); else scanFix("readok", a.ff);
        scanKept(a.mt || { text: a.line, roaster: a.ff.roaster || "", name: a.ff.name || "", origin: a.ff.origin || "", variety: a.ff.variety || "", process: a.ff.process || "", roast: a.ff.roast || null }, a.ff); return true; }
      if (q === "__scanno" || /^(no|nope|wrong|sbagliato)\b/i.test(q)) {
        /* (15/12/2026) no to "Dak again?": not that roaster. The reading goes on without it, and a second no in a row forgets that roaster's form */
        if (!a.typed && a.ff && a.ff.soft === "again" && a.ff.roaster) { const ro = a.ff.roaster; try { formForget(ro); } catch (e) {}
          a.line = a.line === ro ? "" : a.line.startsWith(ro + ", ") ? a.line.slice(ro.length + 2) : a.line; a.ff = Object.assign({}, a.ff, { roaster: "", soft: null });
          if (!a.mt && a.line) { scanAsk = { mt: null, line: a.line, ff: a.ff, at: Date.now() }; nextPills = [[T("Yes, that's it", "Sì, è lui"), "__scanyes"], [T("No", "No"), "__scanno"], [T("Scan again", "Scansiona ancora"), "__scanagain"]]; say(T(`Then is this what the bag says: ${a.line}?`, `Allora il sacchetto dice: ${a.line}?`), null, curious); return true; } }
        if (a.mt) scanFix("no", a.ff, { offered: listed(a.mt) });
        if (a.mt && a.line) { scanAsk = { mt: null, line: a.line, ff: a.ff, was: listed(a.mt), at: Date.now() }; nextPills = [[T("Yes, that's it", "Sì, è lui"), "__scanyes"], [T("No", "No"), "__scanno"], [T("Scan again", "Scansiona ancora"), "__scanagain"]]; say(T(`Then is this what the bag says: ${a.line}?`, `Allora il sacchetto dice: ${a.line}?`), null, curious); return true; }
        scanAsk = { typed: true, ff: a.ff, was: a.was || listed(a.mt), at: Date.now() }; const i = $("gdIn"); if (i) { i.placeholder = T("Roaster and coffee name", "Torrefazione e nome del caffè"); i.focus(); }
        say(T("Sorry about that. Type the roaster and the coffee's name as they're on the bag, and I'll save it.", "Scusa. Scrivi torrefazione e nome del caffè come sono sul sacchetto, e lo salvo."), null, smile); return true; }
      /* (03/12/2026, again 13:35) also straight after "Is that right?", not only once Goccio has asked to type it.
         (03/12/2026) "The roaster is Climpson & Sons" was saved as a bag of that name: a correction of one part ("the roaster is X", "it's from X",
         "the coffee is Y", "it's called Y") changes that part and keeps the rest of what was read; the roaster's own spelling when it is on the list */
      if (!/^__/.test(q) && q.length >= 3) { const fx = {}, nk = (t) => String(t || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
        q.replace(/^\s*(?:no|nope|actually|sorry)[,.!]?\s+/i, "").split(/\s*(?:[,;.]|\band\b|\be\b)\s*(?=(?:the\s+|il\s+|la\s+)?(?:coffee|name|roaster|roastery|bag|caff[eè]|nome|torrefazione)(?![\wà-ÿ]))/i).forEach((part) => { let m;
          if ((m = /^(?:the\s+|la\s+)?(?:roaster|roastery|torrefazione)(?:'s)?(?:\s+name)?\s*(?:is|was|[eè]|:|=)?\s+(?:called\s+)?(.{2,60}?)[.!]?\s*$/i.exec(part)) || (m = /^(?:it'?s|it is|that'?s|this is|[eè])?\s*(?:roasted\s+by|from|by|della|di)\s+(.{2,60}?)[.!]?\s*$/i.exec(part))) fx.roaster = m[1].trim();
          else if ((m = /^(?:the\s+|il\s+)?(?:coffee(?:'s)?(?:\s+name)?|name|bag|caff[eè]|nome)\s*(?:is|was|[eè]|:|=)?\s+(?:called\s+)?(.{2,60}?)[.!]?\s*$/i.exec(part)) || (m = /^(?:(?:it'?s|it is)\s+called|si chiama)\s+(.{2,60}?)[.!]?\s*$/i.exec(part))) fx.name = m[1].trim(); });
        if (a.need && !fx.roaster && !fx.name) fx[a.need] = q.trim().replace(/[.!]+$/, "");   /* the one part Goccio just asked for */
        if (fx.roaster || fx.name) { const f0 = a.ff || {}; let ro = fx.roaster || f0.roaster || "", nm = fx.name || f0.name || "";
          if (fx.roaster) { const k = nk(fx.roaster), hit = (shelf || []).find((x) => nk(x.roaster) === k) || (shelf || []).find((x) => { const r = nk(x.roaster); return r && k && (r.startsWith(k + " ") || k.startsWith(r + " ")); }); if (hit) ro = hit.roaster; }
          /* (03/12/2026) "the scan picked the coffee name as the roaster name": when the roaster is corrected, what had been read as the roaster
             is often the coffee's own name. Goccio asks which is the coffee, offering both words read, before it saves anything */
          const was = String(f0.roaster || "").trim();
          if (fx.roaster && !fx.name && was && nk(was) !== nk(ro)) { const cands = [...new Set([was, f0.name].filter((x) => x && nk(x) !== nk(ro)))];
            scanAsk = { typed: true, need: "name", ff: Object.assign({}, f0, { roaster: ro, name: "" }), was: a.was, at: Date.now() };
            nextPills = cands.map((c) => [c, c]); const i2 = $("gdIn"); if (i2) i2.placeholder = T("The coffee's name", "Il nome del caffè");
            say(T(`${roasteryName(ro) || ro}, got it. So which is the coffee's name${cands.length > 1 ? "" : `: ${cands[0]}`}? ${cands.length > 1 ? "Tap it, or type it if it's neither." : "Tap it, or type the right one."}`, `${roasteryName(ro) || ro}, capito. Allora qual è il nome del caffè${cands.length > 1 ? "" : `: ${cands[0]}`}? ${cands.length > 1 ? "Toccalo, o scrivilo se non è nessuno dei due." : "Toccalo, o scrivi quello giusto."}`), null, curious); return true; }
          if (!nm || !ro) { scanAsk = { typed: true, need: !nm ? "name" : "roaster", ff: Object.assign({}, f0, { roaster: ro, name: nm }), was: a.was, at: Date.now() };
            say(!nm ? T(`${roasteryName(ro) || ro}, got it. And the coffee's name on the bag?`, `${roasteryName(ro) || ro}, capito. E il nome del caffè sul sacchetto?`) : T(`${nm}, got it. And who roasted it?`, `${nm}, capito. E chi l'ha tostato?`), null, curious); return true; }
          scanAsk = null; const co = (() => { try { const c = findCo(`${ro} ${nm}`); return c && nk(c.roaster) === nk(ro) ? c : null; } catch (e) { return null; } })();
          if (listed(co)) scanFix("pick", a.ff, { offered: a.was || "", chosen: listed(co) }); else scanFix("typed", a.ff);
          scanKept(co || { text: `${ro}, ${nm}`, roaster: ro, name: nm, origin: f0.origin || "", variety: f0.variety || "", process: f0.process || "", roast: f0.roast || null }, a.ff); return true; }
        scanAsk = null; const co = (() => { try { return findCo(q); } catch (e) { return null; } })();
        if (listed(co)) scanFix("pick", a.ff, { offered: a.was || "", chosen: listed(co) }); else scanFix("typed", a.ff);   /* the coffee picked from the list, never the words typed */
        scanKept(co || { text: q, name: q }, a.ff); return true; }
      return false; };
    const bagCmd = (q) => { const m = /^__bag (.+) ([\w-]+)$/.exec(q);   /* (02/12/2026) a typed or scanned bag's id has spaces in it ("t:climpson sons the showstopper"): its pills did nothing and it never got a card */ if (!m) return false; const b = bagFind(m[1]), k = m[2];
      if (k === "no" || !b) { bagWait = null;   /* (02/12/2026) "if I click not now give me the option to help with anything else" */
        nextPills = [[T("Brew another coffee", "Prepara un altro caffè"), "let's brew"], [T("Pick me a coffee", "Scegli un caffè per me"), "pick one"], ...(bags.filter((x) => x.left == null || x.left > 0).length > 1 ? [[T("My other bags", "Gli altri sacchetti"), "show my bags"]] : [])];
        say(pick([T("Okay, it'll be here. Anything else I can help with?", "Ok, resta qui. Posso aiutarti con altro?"), T("Fine, another time. What else can I do for you?", "Va bene, un'altra volta. Cos'altro posso fare per te?")]), null, smile); return true; }
      if (k === "date") { bagAsk(b); return true; }
      if (k === "del") { const i = bags.indexOf(b); if (i >= 0) bags.splice(i, 1); saveBags(); renderBags(); sayEl.querySelectorAll(`.gd-bag[data-bag="${CSS.escape(b.id)}"]`).forEach((x) => x.remove());
        /* (03/12/2026) "If I delete a bag and there are bags left show them after the deleted message": the list above goes, the bags left come under */
        const left = bags.filter((x) => x.left == null || x.left > 0); if (left.length) sayEl.querySelectorAll(".gd-bag-pick").forEach((x) => { const n = msgs.indexOf(x._rec); if (n >= 0) msgs.splice(n, 1); x.remove(); });
        /* (03/12/2026) one message: "Deleted The Showstopper. Your 3 bags left. Which one?", the bags under it */
        const del = T(`Deleted ${shownName(b) || "that bag"}.`, `Eliminato ${shownName(b) || "quel sacchetto"}.`); if (left.length) { try { bagList(del); } catch (e) { say(del, null, smile); } }
        else { nextPills = [[T("Brew a coffee", "Prepara un caffè"), "let's brew"], [T("Pick me a coffee", "Scegli un caffè per me"), "pick one"], [T("Scan a bag", "Leggi un sacchetto"), "__scanagain"]]; say(del, null, smile); }   /* (03/12/2026) the last bag deleted: what next, not nothing */
        return true; }
      if (k === "done") { const i = bags.indexOf(b); if (i >= 0) bags.splice(i, 1); saveBags(); renderBags();
        /* (03/12/2026) "Finished it" ended the chat with nothing to tap: what next, as after Not now, and the bags left */
        { const left = bags.filter((x) => x.left == null || x.left > 0).length;
          nextPills = [[T("Brew another coffee", "Prepara un altro caffè"), "let's brew"], [T("Pick me a coffee", "Scegli un caffè per me"), "pick one"],
            ...(left ? [[left > 1 ? T("My other bags", "Gli altri sacchetti") : T("My other bag", "L'altro sacchetto"), "show my bags"]] : [])]; }
        say(pick([T(`${shownName(b) || "That bag"} is off your shelf. Hope the last cup was a good one.`, `${shownName(b) || "Quel sacchetto"} è fuori dallo scaffale. Spero che l'ultima tazza sia stata buona.`), T("Done, it's gone from your bags.", "Fatto, l'ho tolto dai tuoi sacchetti.")]), null, smile); return true; }
      if (k === "open") { bagCard(b); setTimeout(() => b.roasted ? bagTell(b) : bagAsk(b), 2200); return true; }
      if (k === "brew") { bagWait = null; const r = (b.url && (shelf || []).find((x) => x.url === b.url)) || b; gbStart(r, null, null);
        /* (02/12/2026) "I picked the roast level already and it's asking me again": the roast you gave the bag goes with it into the brew */
        if (gbs && b.roast && ROAST[b.roast] && b.roast !== "unsure" && !gbs.roast) { gbs.roast = b.roast; gbs.roastNear = b.roastNear || null; } return true; }
      if (k === "nodate") { bagWait = null; say(T("Then I'll count from today, as if it just arrived. If you find the date later, tap the bag and change it.", "Allora conto da oggi, come se fosse appena arrivato. Se trovi la data dopo, tocca il sacchetto e cambiala."), null, smile); b.roasted = todayIso(); b.dateGuess = true; saveBags(); renderBags(); setTimeout(() => bagNext(b), 900); return true; }
      const on = /^on(\d{4}-\d{2}-\d{2})$/.exec(k); if (on) { b.roasted = on[1] > todayIso() ? todayIso() : on[1]; bagWait = null; saveBags(); renderBags(); bagNext(b); return true; }
      const d = /^d(\d+)$/.exec(k); if (d) { b.roasted = addDays(todayIso(), -+d[1]); bagWait = null; saveBags(); renderBags(); bagNext(b); return true; }
      const ro = /^r(vlight|light|medium|mdark|dark|unsure)$/.exec(k); if (ro) { bagRWait = null; if (ro[1] !== "unsure") { b.roast = ro[1]; b.roastNear = null; } b.roastAsked = true; saveBags(); renderBags(); bagCard(b); setTimeout(() => bagTell(b), 2200); return true; }
      return false; };
