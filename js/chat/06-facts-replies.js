    // coffee did-you-knows (27/11/2026): sometimes the hello opens with one instead of a coffee, and "tell me a fact" asks for one.
    // Never the same one twice until most have been seen
    let FACTS = [];   // lib/facts.js, 100 KB of text: fetched the first time one is asked for (17/12/2026)
    const factsIn = (then) => { const sc = document.createElement("script"); sc.src = "/lib/facts.js?v=1"; document.head.appendChild(sc); sc.onload = sc.onerror = () => { FACTS = window.__FACTS || [];
      FACTS.length ? then() : say(T("I can't reach my facts without a signal.", "Senza segnale non arrivo alle mie curiosità."), null, hmm); }; };
    const didYouKnow = () => typeDots(dotsFor("did you know, coffee"), () => { const tell = () => { sayNow(T("Did you know? ", "Lo sapevi? ") + factPick(), null, happy); ctx = null; }; FACTS.length ? tell() : factsIn(tell); });
    // which did-you-know he just told, so "tell me more" goes deeper on that one instead of starting another (29/11/2026); each fact
    // carries its own follow-up as [2] and [3]
    let factIs = [], factAt = 0, factMore = -1;
    // "the weirdest thing you know", "blow my mind": from the rare ones (the list's last part, from "Caffeine was invented more than once")
    const factPick = (rare) => { const RARE_FROM = FACTS.findIndex((f) => /^Caffeine was invented more than once/.test(f[0])); let seen = []; try { seen = JSON.parse(localStorage.getItem("v60.facts") || "[]"); } catch (e) {}
      let pool = FACTS.map((f, i) => i).filter((i) => !seen.includes(i)); if (!pool.length) { seen = []; pool = FACTS.map((f, i) => i); } if (rare === true && RARE_FROM > 0) { const rp = pool.filter((i) => i >= RARE_FROM); pool = rp.length ? rp : FACTS.map((f, i) => i).filter((i) => i >= RARE_FROM); }
      const i = pick(pool); seen.push(i); if (Date.now() - factAt > 1500) factIs = []; factIs.push(i); factAt = Date.now(); factMore = -1; try { localStorage.setItem("v60.facts", JSON.stringify(seen.slice(-(FACTS.length - 4)))); } catch (e) {} const ft = T(FACTS[i][0], FACTS[i][1]); (window.__facts = window.__facts || new Set()).add(ft); return ft; };
    // as many as asked for ("give me 5 more fun facts"; 28/11/2026), up to eight, numbered in one bubble; and a word on it before "another?"
    const FACT_SAY = [["Crazy, right?", "Pazzesco, no?"], ["Who knew?", "Chi l'avrebbe detto?"], ["Wild, isn't it?", "Incredibile, vero?"], ["Not bad for a bean.", "Niente male per un chicco."], ["Coffee never stops surprising me.", "Il caffè non smette mai di sorprendermi."], ["Fun, right?", "Curioso, no?"]];
    const sayFact = (best, n = 1, rare) => { if (!FACTS.length) return void factsIn(() => sayFact(best, n, rare)); n = Math.max(1, Math.min(8, n | 0)); const fs = Array.from({ length: n }, () => factPick(rare)), c = pick(FACT_SAY), more = n > 1;
      return sayNow(more ? fs.map((f, i) => `${i + 1}. ${f}`).join("\n\n") : fs[0], [{ t: T(more ? "More" : "Another one", more ? "Altre" : "Un'altra"), ask: T(c[0], c[1]) + " " + (more ? pick([T("Want more?", "Ne vuoi altre?"), T(`Another ${n}?`, `Altre ${n}?`)]) : pick([T("Another one?", "Un'altra?"), T("Want another?", "Ne vuoi un'altra?")])), f: () => sayFact(best, n, rare),
      no: () => best ? sayNow(pick([T(`Back to coffee, then. Today I'd brew ${shownName(best)} from ${roasteryName(best.roaster)}.`, `Torniamo al caffè, allora. Oggi preparerei ${shownName(best)} di ${roasteryName(best.roaster)}.`), T(`Enough trivia. Here's what I'd drink today: ${shownName(best)} from ${roasteryName(best.roaster)}.`, `Basta curiosità. Ecco cosa berrei oggi: ${shownName(best)} di ${roasteryName(best.roaster)}.`)]), [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(best); } }], happy)
        : say(pick([T("Fair enough. Ask me anything about coffee.", "Va bene. Chiedimi qualsiasi cosa sul caffè."), T("Okay! What are we brewing?", "Ok! Cosa prepariamo?")]), null, smile) },
      { t: T("Find me a coffee", "Trovami un caffè"), q: T("Find me a coffee", "Trovami un caffè") }], happy); };
    // the hello: a fresh one each time, with something from what landed today (one that suits you, if it knows your taste)
    // the day the newest coffees landed, in the list's own words: today, yesterday, or the date
    const landedOn = (r) => { const d0 = (r && r.found) || ""; const ymd = (k) => { const t = new Date(); t.setDate(t.getDate() - k); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };
      return d0 === ymd(0) || !d0 ? T("today", "oggi") : d0 === ymd(1) ? T("yesterday", "ieri") : T("on ", "il ") + isoDm(d0); };
    const hello = () => { const all0 = typeof shelf !== "undefined" ? shelf : [], today = all0.filter((r) => r.just_in), n0 = today.length, day0 = n0 ? String(shelfDate(today[0]) || "").slice(0, 10) : "", n = n0 ? all0.filter((r) => String(shelfDate(r) || "").slice(0, 10) === day0).length : 0,   /* the same number the list's heading says ("230 added today"), counted the same way */ hi = (() => {   /* a different hello each time: never the same one twice running, and some only at their time of day */
        const nm = name ? " " + name : "", nmc = name ? ", " + name : "", h0 = new Date().getHours();
        const all = [T(`Hi${nm}!`, `Ciao${nm}!`), T(`Hello${nm}!`, `Salve${nm}!`), T(`Oh, hi${nm}!`, `Oh, ciao${nm}!`), T(`Hey${nm}!`, `Ehi${nm}!`), T(`Hey there${nmc}!`, `Eccoti${nmc}!`),
          T(`Welcome back${nmc}!`, `Bentornato${nmc}!`),  T(`Look who's here${nmc}!`, `Guarda chi c'è${nmc}!`), T(`Hello again${nmc}!`, `Rieccoti${nmc}!`), T(`Ciao${nm}!`, `Ciao ciao${nm}!`), T(`Good to see you${nmc}!`, `Che bello vederti${nmc}!`),
          ...(h0 >= 5 && h0 < 12 ? [T(`Good morning${nmc}!`, `Buongiorno${nmc}!`), T(`Morning${nmc}!`, `Buondì${nmc}!`)] : h0 >= 12 && h0 < 18 ? [T(`Good afternoon${nmc}!`, `Buon pomeriggio${nmc}!`)] : h0 >= 18 && h0 < 23 ? [T(`Good evening${nmc}!`, `Buonasera${nmc}!`), T(`Evening${nmc}!`, `Sera${nmc}!`)] : [T(`Still up${nmc}?`, `Ancora sveglio${nmc}?`)])];
        let last = ""; try { last = localStorage.getItem("v60.hi") || ""; } catch (e) {}
        // the time of day, more often than not (26/11/2026): good morning, a first cup, good evening, still up
        const timed = (h0 >= 5 && h0 < 12 ? [T(`Good morning${nmc}!`, `Buongiorno${nmc}!`), T(`Morning${nmc}! First cup yet?`, `Buongiorno${nmc}! Già preso il primo caffè?`), T(`Morning${nmc}!`, `Buondì${nmc}!`)]
          : h0 >= 12 && h0 < 14 ? [T(`Good afternoon${nmc}!`, `Buon pomeriggio${nmc}!`), T(`Hi${nm}! Lunchtime coffee?`, `Ciao${nm}! Caffè dopo pranzo?`)]
          : h0 >= 14 && h0 < 18 ? [T(`Good afternoon${nmc}!`, `Buon pomeriggio${nmc}!`), T(`Afternoon${nmc}!`, `Buon pomeriggio${nmc}!`)]
          : h0 >= 18 && h0 < 23 ? [T(`Good evening${nmc}!`, `Buonasera${nmc}!`), T(`Evening${nmc}!`, `Sera${nmc}!`)] : [T(`Still up${nmc}?`, `Ancora sveglio${nmc}?`), T(`Hello, night owl${nmc}!`, `Ciao, nottambulo${nmc}!`)]).filter((x) => x !== last);
        // early (5 to 10am) it takes you as just up and coffee-ready, this cup the first of the day (27/11/2026)
        const dawn = h0 >= 5 && h0 < 10 ? [T(`Morning${nmc}! First coffee of the day, let's make it a good one.`, `Buongiorno${nmc}! Il primo caffè della giornata: facciamolo bene.`),
          T(`Good morning${nmc}! Kettle on? Your first cup is on me.`, `Buongiorno${nmc}! Bollitore acceso? Il primo caffè lo scelgo io.`), T(`Morning${nmc}! Nothing before the first coffee. Here's yours.`, `Buongiorno${nmc}! Prima di tutto, il primo caffè. Eccolo.`)].filter((x) => x !== last) : [];
        const g0 = dawn.length ? pick(dawn) : timed.length && Math.random() < 0.6 ? pick(timed) : pick(all.filter((x) => x !== last).length ? all.filter((x) => x !== last) : all); try { localStorage.setItem("v60.hi", g0); } catch (e) {} return g0; })();
      /* (02/12/2026) "Did you know is boring now, a show-off with no continuity": nothing new today no longer brings a fact. A bag of yours that is
         ready comes first, then the Reserve, so the hello always leads somewhere you can brew; facts only when asked */
      if (!n) { const rb = bags.filter((b) => b.left == null || b.left > 0).map((b) => [window.__bagState(b), b]).filter(([st]) => st.k === "ready").sort((a, z) => z[0].day - a[0].day)[0];
        if (rb) { const [st, b] = rb; nextPills = [[T("Brew it", "Preparalo"), `__bag ${b.id} brew`], [T("My bags", "I miei sacchetti"), T("my bags", "i miei sacchetti")]];
          return sayNow(hi + " " + T(`Your ${shownName(b)} is on day ${st.day}, ready to brew.`, `Il tuo ${shownName(b)} è al giorno ${st.day}, pronto.`), null, happy); }
        let d = null; try { d = goccioDrop(); } catch (e) {}
        if (d && d.r) { lastCo = { r: d.r, at: Date.now() }; nextPills = [[T("Brew it", "Preparalo"), T("let's do it", "facciamolo")], [T("Something else", "Qualcos'altro"), T("pick me another one", "scegline un altro")]];
          return sayNow(hi + " " + T(`Nothing new yet today, so here's today's rare one: ${shownName(d.r)} from ${roasteryName(d.r.roaster)}.`, `Ancora niente di nuovo oggi, quindi ecco il raro di oggi: ${shownName(d.r)} di ${roasteryName(d.r.roaster)}.`), null, happy); }
        return sayNow(hi + " " + T("What are we brewing?", "Cosa prepariamo?"), null, happy); }
      if (!n) return /\?\uE002?$/.test(hi) ? say(hi, null, happy) : say(hi + " " + pick([T("Ask me about coffee.", "Chiedimi del caffè."), T("What are we brewing?", "Cosa prepariamo?"), T("Need a hand with your coffee?", "Ti serve una mano col caffè?")]), null, happy);
      // after 2pm (and through the night) the pick is a decaf, today's if there is one, else the newest on the list, and it says why
      const hNow = new Date().getHours(), late = (hNow >= 14 || hNow < 5) && Math.random() < 0.4, rank = (x) => suits(x) * 3 + (notesOf(x).length ? 1.5 : 0) + Math.random() * 2;
      const decafs = late ? (today.some(isDecaf) ? today.filter(isDecaf) : all0.filter(isDecaf).sort((a, b) => String(shelfDate(b) || "").localeCompare(String(shelfDate(a) || ""))).slice(0, 12)) : [];
      const dec = decafs.length ? decafs.map((x) => [rank(x), x]).sort((a, b) => b[0] - a[0])[0][1] : null;
      const best = dec || today.map((x) => [rank(x), x]).sort((a, b) => b[0] - a[0])[0][1], ns = notesOf(best); picked.add(best.url); lastCo = { r: best, at: Date.now() };
      const what = `${shownName(best)} ${T("from", "di")} ${roasteryName(best.roaster)}${ns.length ? T(", tasting of ", ", che sa di ") + andList(ns) : ""}`;
      const on = landedOn(best), On = on[0].toUpperCase() + on.slice(1), one = n === 1;   /* one coffee gets lines of its own: never "1 new coffees" or "and 0 more" */
      const decafLine = !dec ? null : pick(hNow >= 18 || hNow < 5 ? [
          T(`Evening cup? Make it a decaf: ${what}. Half the caffeine in a cup is still with you five hours later.`, `Un caffè stasera? Che sia decaffeinato: ${what}. Metà della caffeina di una tazza è ancora in circolo cinque ore dopo.`),
          T(`At this hour I'd go decaf: ${what}. All the flavour, and you'll still sleep.`, `A quest'ora andrei sul decaffeinato: ${what}. Tutto il sapore, e dormi lo stesso.`)] : [
          T(`It's past 2pm, so I'd go decaf: ${what}. Caffeine takes about five hours to halve, so an afternoon cup is still with you at bedtime.`, `Sono passate le 14, quindi andrei sul decaffeinato: ${what}. La caffeina ci mette circa cinque ore a dimezzarsi: un caffè del pomeriggio è ancora lì all'ora di dormire.`),
          T(`An afternoon pick without the caffeine: ${what}. Coffee after 2pm can cost you sleep; this one keeps the flavour.`, `Una scelta da pomeriggio, senza caffeina: ${what}. Il caffè dopo le 14 può rubarti il sonno; questo tiene il sapore.`)]);
      // mornings, now and then, it's about the first cup
      const morningLine = dec || !(hNow >= 5 && hNow < 12) || (hNow >= 10 && Math.random() < 0.5) ? null : pick(hNow < 10 ? [
          T(`To start the day I'd brew ${what}.`, `Per iniziare la giornata preparerei ${what}.`),
          T(`For your first cup: ${what}. One of ${n} new ${on}.`, `Per il tuo primo caffè: ${what}. Uno dei ${n} arrivati ${on}.`),
          T(`Wake up to ${what}, new ${on}.`, `Svegliati con ${what}, arrivato ${on}.`)] : [
          T(`For your first cup today: ${what}. One of ${n} new ${on}.`, `Per il primo caffè di oggi: ${what}. Uno dei ${n} arrivati ${on}.`),
          T(`A good one to start the day: ${what}.`, `Uno buono per iniziare la giornata: ${what}.`),
          T(`Morning coffee sorted: ${what}, new ${on}.`, `Il caffè del mattino è servito: ${what}, arrivato ${on}.`)]);
      // late at night (9pm to 4am), more often than not it's about tomorrow: a coffee to line up for the morning, not one to drink now
      const nightLine = !(hNow >= 21 || hNow < 4) || Math.random() < 0.3 ? null : pick([
          T(`Bit late for coffee? Line one up for the morning: ${what}.`, `Un po' tardi per il caffè? Preparane uno per domattina: ${what}.`),
          T(`For tomorrow's first cup: ${what}. One of ${n} new ${on}.`, `Per il primo caffè di domani: ${what}. Uno dei ${n} arrivati ${on}.`),
          T(`Sleep first, coffee after. Tomorrow I'd start with ${what}.`, `Prima si dorme, poi il caffè. Domattina partirei da ${what}.`),
          T(`Something to wake up to: ${what}, new ${on}.`, `Qualcosa per il risveglio: ${what}, arrivato ${on}.`),
          T(`Here's tomorrow morning sorted: ${what}.`, `Ecco, domattina è già sistemata: ${what}.`)]);
      const line = nightLine || decafLine || morningLine || (suits(best) ? pick(one ? [T(`One new coffee ${on}, and it's very you: ${what}.`, `${On} un solo caffè nuovo, ed è proprio per te: ${what}.`), T(`New ${on}, right up your street: ${what}.`, `Arrivato ${on}, proprio nel tuo stile: ${what}.`), T(`This one has your name on it, new ${on}: ${what}.`, `Questo porta il tuo nome, arrivato ${on}: ${what}.`)] : [
          T(`${n} new coffees landed ${on}, and one's very you: ${what}.`, `${On} sono arrivati ${n} caffè nuovi, e uno è proprio per te: ${what}.`),
          T(`New ${on}, right up your street: ${what}.`, `Arrivato ${on}, proprio nel tuo stile: ${what}.`),
          T(`${n} new coffees ${on}, and I found one just for you: ${what}.`, `${On} ${n} caffè nuovi, e ne ho trovato uno solo per te: ${what}.`),
          T(`This one has your name on it, new ${on}: ${what}.`, `Questo porta il tuo nome, arrivato ${on}: ${what}.`),
          T(`Knowing your taste, I'd go for ${what}. One of ${n} new ${on}.`, `Conoscendo i tuoi gusti, andrei su ${what}. Uno dei ${n} arrivati ${on}.`),
          T(`I went through ${n} new coffees ${on} with you in mind. This one: ${what}.`, `Ho guardato i ${n} caffè nuovi arrivati ${on} pensando a te. Questo: ${what}.`)])
        : pick(one ? [T(`One new coffee ${on}: ${what}.`, `${On} un solo caffè nuovo: ${what}.`), T(`Just one new coffee ${on}, and it's a good one: ${what}.`, `${On} solo un caffè nuovo, ma è buono: ${what}.`), T(`Guess what landed ${on}? ${what}.`, `Indovina cos'è arrivato ${on}? ${what}.`), T(`Fresh off the roaster, new ${on}: ${what}.`, `Fresco di tostatura, arrivato ${on}: ${what}.`)] : [
          T(`${n} new coffees landed ${on}. One caught my eye: ${what}.`, `${On} sono arrivati ${n} caffè nuovi. Uno mi ha colpito: ${what}.`),
          T(`New ${on}: ${what}, and ${n - 1} more.`, `Novità ${on}: ${what}, e altri ${n - 1}.`),
          T(`Guess what landed ${on}? ${what}.`, `Indovina cos'è arrivato ${on}? ${what}.`),
          T(`${n} new coffees ${on}. If I had to pick one: ${what}.`, `${On} ${n} caffè nuovi. Se dovessi sceglierne uno: ${what}.`),
          T(`Fresh in ${on}: ${n} coffees. My favourite so far: ${what}.`, `Appena arrivati ${on}: ${n} caffè. Il mio preferito finora: ${what}.`),
          T(`${n} new arrivals ${on}, and I'd start with ${what}.`, `${n} nuovi arrivi ${on}, e io partirei da ${what}.`),
          T(`Psst, ${n} new coffees ${on}. Don't miss ${what}.`, `Psst, ${on} ${n} caffè nuovi. Non perderti ${what}.`),
          T(`Out of ${n} new coffees ${on}, this one stood out: ${what}.`, `Tra i ${n} caffè arrivati ${on}, questo spicca: ${what}.`),
          T(`${n} new coffees ${on}. I'd brew ${what} first.`, `${On} ${n} caffè nuovi. Io preparerei prima ${what}.`),
          T(`${n} new coffees ${on}. Want my pick? ${what}.`, `${On} ${n} caffè nuovi. Vuoi il mio preferito? ${what}.`),
          T(`Fresh off the roaster, new ${on}: ${what}.`, `Fresco di tostatura, arrivato ${on}: ${what}.`),
          T(`The shelf got ${n} new coffees ${on}. Top of my list: ${what}.`, `${On} sullo scaffale ${n} caffè nuovi. In cima alla mia lista: ${what}.`),
          ...(n >= 20 ? [T(`Busy day: ${n} new coffees ${on}. The one I'm curious about: ${what}.`, `Giornata piena: ${n} caffè nuovi ${on}. Quello che mi incuriosisce: ${what}.`)] : []),
          ...(n <= 5 ? [T(`Only ${n} new coffees ${on}, but one's a gem: ${what}.`, `Solo ${n} caffè nuovi ${on}, ma uno è una chicca: ${what}.`)] : [])]));
      // three messages, typed one after the other: the hello, the coffee, then "Want to see it?"
      // about one hello in three (never first thing in the morning, nor when it's steering you to a decaf or to tomorrow) opens with a did-you-know
      // every hello (27/11/2026: "I do not see the fun coffee facts"): the greeting, a did-you-know, then the coffee
      
      // the hello and the did-you-know not always the same way (30/11/2026: "not always together"): one bubble then another, now and then
      // one bubble ("Morning, Fed, did you know that the V60…?"), now and then just the hello
      const hiWay = Math.random(), nmc0 = name ? ", " + name : "";
      const asked = (f) => { const m = /^(.+?[.!])(\s+[\s\S]*)?$/.exec(f); if (!m || /\?/.test(m[1])) return null; const w = m[1].split(" ")[0];
        if (/^(order|ask|try|put|add|grind|brew|swirl|store|keep|use|let|leave|pour|taste|look|smell|freeze|don't|never|always|give|make|go|take|drink|buy|wait|stir|tap|rinse|weigh|heat|chill|imagine|picture|think)$/i.test(w)) return null;   /* (30/11/2026) "did you know that order a latte…": an instruction never follows "did you know that" */
        /* (30/11/2026) lower-case the fact's first word ("did you know that roasting…") unless it's a name: a place, a person, a variety */
        const low = !/^[A-Z]{2}|\d/.test(w) && !/^(Gesha|Geisha|Finland|Finns?|Brazil\w*|Lloyd's|Beethoven|Australia\w*|Turkish|Turkey|Vietnam\w*|Kenya\w*|Kona,?|Jamaica\w*|London\w*|Vienna\w*|Bach|Japan\w*|Pacamara|International|Sri|Sweden|Swed\w*|Hanoi\w*|Balzac|Ethiopia\w*|Yemen\w*|Colombia\w*|Ital\w*|Paris\w*|Kaldi|Mocha|Liberica|Arabica|Robusta|Robert|Martin|Fritz|Paul|Tim|Troels|Klaus|James|Stephen|Gwilym|Mike|Alejandro|Raúl|Pete|Hidenori|Sasa|Berg|Dale|Agnieszka|Jooyeon|Diego|Anthony|Boram|Mikael|Jack|Pan)$/.test(w);
        return (low ? m[1][0].toLowerCase() + m[1].slice(1) : m[1]).replace(/[.!]$/, "?") + (m[2] || ""); };
      if (FACTS.length && hiWay < 0.3) { const fq = asked(factPick()); if (fq) { const g = hNow >= 5 && hNow < 12 ? T("Morning", "Buongiorno") : hNow >= 12 && hNow < 18 ? T("Afternoon", "Buon pomeriggio") : hNow >= 18 && hNow < 23 ? T("Evening", "Buonasera") : T("Hey", "Ehi");
          sayNow(`${g}${nmc0}, ${T("did you know that ", "lo sapevi che ")}${fq}`, null, happy); ctx = null; return; } }
      if (hiWay > 0.8) { sayNow(hi, null, happy); ctx = { t: "pick", at: Date.now() }; return; }
      sayNow(hi, null, happy); const nextOne = didYouKnow;   // the hello and a did-you-know, then he waits (27/11/2026: "stop after fun fact")
      // now and then, after the hi, it asks how you are and waits: your answer gets a word back (and an answer if you ask it), then the coffee
      const howQ = !/\?/.test(hi) && !(hNow >= 5 && hNow < 10) && Math.random() < 0.3 ? pick([T("How are you?", "Come stai?"), T("How's your day going?", "Come va la giornata?"), T("How are you doing today?", "Come va oggi?")]) : null;
      const first = howQ ? () => typeDots(dotsFor(howQ), () => { sayNow(howQ, null, null); ctx = { t: "howru", at: Date.now(), next: nextOne, q: howQ }; }) : nextOne;
      if (typing) typing.after = first; else first(); ctx = howQ ? null : { t: "pick", at: Date.now() }; };
    // the answer to "How are you?": a word back for how you are, an answer about itself if you ask, then the coffee it had in mind.
    // Anything that isn't an answer (a coffee question) is handled as usual, and the coffee is let go
    const SMALL_TALK = [
      ["What did you brew this morning?", "Cosa ti sei preparato stamattina?"], ["Filter or espresso person?", "Più filtro o espresso?"], ["What's your go-to brewer?", "Qual è il tuo metodo preferito?"],
      ["Fruity or chocolatey today?", "Oggi fruttato o al cioccolato?"], ["Do you take milk?", "Lo prendi col latte?"], ["How many cups so far today?", "Quante tazze finora oggi?"],
      ["Got a favourite roaster?", "Hai una torrefazione preferita?"], ["Ever tried a natural Ethiopian?", "Hai mai provato un etiope naturale?"], ["Coffee at home or out today?", "Oggi caffè a casa o fuori?"],
      ["Light roast or dark?", "Tostatura chiara o scura?"], ["Best coffee you've had lately?", "Il caffè più buono che hai bevuto di recente?"], ["Do you grind fresh?", "Macini al momento?"],
      ["Morning person or night owl?", "Mattiniero o nottambulo?"], ["Tea ever, or strictly coffee?", "Mai un tè, o solo caffè?"], ["Iced or hot this time of year?", "Freddo o caldo in questo periodo?"],
      ["What's in your coffee cupboard right now?", "Cosa c'è nella tua dispensa del caffè adesso?"], ["Do you weigh your coffee or eyeball it?", "Pesi il caffè o vai a occhio?"],
      ["First coffee before or after breakfast?", "Il primo caffè prima o dopo colazione?"], ["Ever been to a coffee farm?", "Sei mai stato in una piantagione di caffè?"],
      ["What's your favourite tasting note?", "Qual è la tua nota preferita?"], ["Coffee with something sweet, or on its own?", "Il caffè con qualcosa di dolce o da solo?"],
      ["Bright and juicy, or smooth and mellow?", "Vivace e succoso, o morbido e rotondo?"], ["Gooseneck kettle, or the regular one?", "Bollitore a collo di cigno o quello normale?"],
      ["Do you drink decaf ever?", "Bevi mai il decaffeinato?"], ["Biggest coffee mistake you've made?", "Il peggior errore che hai fatto col caffè?"],
      ["Have you got a grinder you love?", "Hai un macinino che adori?"], ["Any coffee plans for the weekend?", "Programmi a base di caffè per il weekend?"],
      ["Do you like trying new roasters, or stick to one?", "Ti piace provare torrefazioni nuove o resti fedele a una?"], ["Single origin or blends?", "Monorigine o miscele?"],
      ["What got you into coffee?", "Come ti sei appassionato al caffè?"], ["Mug or cup?", "Tazzone o tazzina?"], ["Ever tried a Gesha?", "Hai mai provato un Gesha?"]];
    const howReply = (q, c) => { if (preAnswer(q) || /\b(?:sour|bitter|amaro|aspro|acido|weak|strong|recipe|ricetta|grind\w*|macina\w*|ratio|quanto caff[eè]|how (?:much|many|long|do|to))(?![\wà-ÿ])/i.test(q)) return false;   /* thanks, or a coffee problem, is not news about the day (29/11/2026) */
      const s0 = q.toLowerCase().trim(), back = /\b(and you|how about you|what about you|how are you|how're you|how r u|yourself|and u|yours|you too|e tu|e a te|tu come stai|come stai|e la tua|la tua)\b|\b(you|u)\s*\?|how('?s| is| was) (your|it going|things)/i.test(s0);   /* "how's yours?" too (26/11/2026) */
      // an answer that doesn't answer: he asks again instead of "Got it." (28/11/2026: "Yo what's up" to his "And you?" got "Got it.")
      if (!back && !c.asked && /^(yo|hey|hi|hiya|hello|oi|ciao|ehi|ehy|we+)\b.{0,20}$|what'?s up|wassup|\bsup\b|how are (you|u)|how r u|come (va|stai)|che si dice/i.test(s0)) {
        sayNow(pick([T("Ha, you asked me that already! I'm good. Your turn: how are you?", "Ah, me l'hai già chiesto! Io bene. Tocca a te: come stai?"), T("I asked you first! How's your day going?", "Te l'ho chiesto prima io! Com'è la tua giornata?")]), null, null);
        ctx = Object.assign({}, c, { at: Date.now(), asked: 1 }); return true; }
      if (!back && ASKS.test(s0) && !/^how('?s| is) (it|life|things|your)\b/.test(s0)) return false;
      if (!back && /\b(something|anything|coffees?|bags?|beans?|roast|brew|espresso|v60|cheaper|cheap|show|find|pick|recommend|kenya\w*|ethiop\w*|colombia\w*|brazil\w*|decaf|latte|cappuccino)\b/.test(s0) && !/\b(good|great|fine|bad|tired|ok|okay)\b/.test(s0)) return false;   // "Something like a Kenyan but cheaper" asks for a coffee, it isn't how they are   // "Tell me a joke" after "How are you?" is a request, not how they are
      const neg = /\b(bad|tired|exhausted|meh|not (great|good|well|so good|too good)|stressed|sad|awful|terrible|rough|sleepy|knackered|shattered|ill|sick|unwell|male|stanc[oa]|cos[iì] cos[iì]|non (tanto )?bene|insomma)(?![\wà-ÿ])/i.test(s0);
      const pos = !neg && /\b(good|great|fine|well|ok|okay|alright|all right|not bad|fantastic|amazing|brilliant|lovely|happy|excellent|super|grand|bene|benissimo|tutto bene|alla grande|ottimo|bene grazie)\b/i.test(s0);
      // what kind of day or night they're having: a word back that fits, not a shrug ("Bit drunk ready to go home :)", 26/11/2026)
      const STATES = [
        [/\b(drunk|tipsy|merry|pissed|hammered|wasted|smashed|sloshed|had a few|few (drinks|pints|beers)|ubriac[oa]|brill[oa]|sbronz[oa]|alticci[oa])\b/, [T("Ha, sounds like a good night! A big glass of water before bed, and save the coffee for the morning.", "Ah, bella serata allora! Un bel bicchiere d'acqua prima di dormire, e il caffè tienilo per domattina.")], 1],
        [/\b(hungover|hung over|hangover|postumi|doposbornia)\b/, [T("Ouch. Water first, something salty, then a gentle cup. Not the other way round.", "Ahi. Prima acqua, qualcosa di salato, poi una tazza leggera. Non al contrario.")], 0],
        [/\b(go(ing)? home|head(ing)? home|on (my|the) way home|walk(ing)? home|bus home|train home|tornando a casa|vado a casa|verso casa)\b/, [T("Get home safe!", "Torna a casa sano e salvo!"), T("Safe trip home!", "Buon rientro!")], 0],
        // still in bed is the morning, not the night (29/11/2026: "Still in bed ahahag" got "Sleep well when you get there")
        [/\b(still in bed|in bed|lie[- ]in|lying in|just (woke|got) up|just up|barely awake|ancora a letto|a letto ancora|appena svegli[oa])\b/, [T("A slow start, I like it. Coffee in bed is allowed.", "Un inizio lento, mi piace. Il caffè a letto è concesso."), T("Ha, no rush. The kettle will wait.", "Ah, nessuna fretta. Il bollitore aspetta.")], 0],
        [/\b(going to bed|off to bed|head(ing)? to bed|bedtime|to sleep|night night|nanna|vado a letto|a dormire|dormire)\b/, [T("Sleep well when you get there.", "Dormi bene, quando ci arrivi.")], 1],
        [/\b(at work|working|busy|deadline|office|meetings?|lavoro|lavorando|in ufficio|incasinat[oa])\b/, [T("Hope it eases up soon.", "Spero che si calmi presto."), T("Hang in there.", "Tieni duro.")], 0],
        [/\b(hungry|starving|fame|affamat[oa])\b/, [T("Coffee and a pastry, then.", "Caffè e brioche, allora.")], 0],
        [/\b(celebrat\w*|party|partying|birthday|weekend|friday|holiday|vacation|day off|festa|compleanno|ferie|vacanza)\b/, [T("Enjoy it!", "Goditela!"), T("Love that. Make the most of it.", "Che bello. Goditela tutta.")], 0],
        [/\b(relax\w*|chill\w*|lazy|cosy|cozy|sofa|couch|divano|rilass\w*)\b/, [T("Sounds lovely.", "Sembra perfetto.")], 0],
        [/\b(cold|freezing|raining|rain|wet|freddo|piove)\b/, [T("Perfect weather for a warm cup.", "Il tempo giusto per una tazza calda.")], 0],
      ];
      const hits = STATES.filter(([re]) => re.test(s0)).slice(0, 2), late = hits.some((h) => h[2]);
      const smile = /(:\)|:-\)|:d\b|;\)|😊|🙂|😄|😁|😂|🥳|🍻|🍷)/i.test(s0), frown = /(:\(|:-\(|😩|😴|😞|☹️|😫|🥲)/.test(s0);
      if (!hits.length && !back && !neg && !pos && !smile && !frown && (s0.split(/\s+/).length > 12 || /\?/.test(s0))) return false;
      if (!hits.length && !back && !neg && !pos && !smile && !frown && !c.asked && s0.split(/\s+/).length <= 3 && !/^(yes|yeah|yep|no|nope|nah|s[iì]|no grazie)(?![\wà-ÿ])/.test(s0)) {   // a word that says nothing about the day: he asks, he doesn't nod
        sayNow(pick([T("Hmm, is that a good day or a rough one?", "Mmh, giornata buona o pesante?"), T("I'm not sure what that means for your day. Good or bad?", "Non ho capito com'è la tua giornata. Bene o male?")]), null, null);
        ctx = Object.assign({}, c, { at: Date.now(), asked: 1 }); return true; }
      const mood = hits.length ? hits.map((h) => pick(h[1])).join(" ") : back && !neg && !pos && !smile && !frown ? "" : neg || frown ? pick([T("Sorry to hear that. Coffee won't fix everything, but it helps.", "Mi dispiace. Il caffè non risolve tutto, ma aiuta."), T("Oh no. Let's find you something comforting.", "Oh no. Troviamo qualcosa che ti tiri su.")])
        : pos || smile ? pick([T("Glad to hear it!", "Che bello!"), T("Love that.", "Mi fa piacere."), T("Nice!", "Bene!")]) : pick([T("Fair enough.", "Ci sta."), T("Got it.", "Capito.")]);
      const dayQ = /\byours\b|your day|la tua (giornata)?|e la tua/i.test(s0) || /day|giornata/i.test(c.q || "");
            // the same count, and the same day, as the list's own line ("181 coffees added today"): never a number of its own
      const dc = (() => { const all0 = typeof shelf !== "undefined" ? shelf : [], t0 = all0.filter((r) => r.just_in); if (!t0.length) return null; const d0 = String(shelfDate(t0[0]) || "").slice(0, 10);
        const n = all0.filter((r) => String(shelfDate(r) || "").slice(0, 10) === d0).length; return n ? { n, on: landedOn(t0[0]) } : null; })();
      const me = back && dayQ && dc ? " " + pick([T(`Mine's been busy: ${dc.n} new coffees landed ${dc.on}, and I've read every one. Thanks for asking!`, `La mia è stata piena: ${dc.on} sono arrivati ${dc.n} caffè nuovi e li ho letti tutti. Grazie di avermelo chiesto!`),
          T("Pretty good, thanks! I've been tasting notes all day. Well, reading them.", "Bene, grazie! Ho assaggiato note tutto il giorno. Beh, le ho lette.")]) : back ? " " + pick([T("I'm great, thanks for asking! A little jittery, but I'm a drop of coffee, so that's normal.", "Benissimo, grazie! Un po' agitato, ma sono una goccia di caffè: è normale."), T("Doing well! I've been reading every coffee that landed today.", "Bene! Ho letto tutti i caffè arrivati oggi."), T("All good here, thanks! Freshly brewed, as always.", "Tutto bene, grazie! Appena fatto, come sempre.")]) : "";
      sayNow((mood + me).trim() || pick([T("All good here, thanks!", "Tutto bene, grazie!")]), null, null);
      // more often than not a little more chat first: one question from a big set, then (after your answer) the coffee
      const more = !late && Math.random() < 0.6 ? pick(SMALL_TALK) : null;   // a big night or bedtime: no more questions
      const nx = more ? () => typeDots(0, () => { sayNow(T(more[0], more[1]), null, null); ctx = { t: "chat2", at: Date.now(), next: c.next, q: more[0] }; }) : () => c.next(late);
      if (typing) typing.after = nx; else nx(); return true; };
    // the answer to that question: a word back (a few things it listens for), then the coffee it had in mind
    // a message that asks or tells Goccio something ("who made you?", "tell me a joke", "can you order for me?") is never taken as the
    // answer to his small-talk question
    const ASKS = /^(who|what|what's|whats|why|how|where|when|which|can|could|would|will|tell|show|give|find|pick|recommend|suggest|make|do you|are you|have you|explain|define|cosa|chi|perch|come mai|dimmi|raccontami|fammi|mostrami|consigliami)\b/;
    const chatReply = (q, c) => { const s0 = q.toLowerCase().trim();
      if (/\?\s*$/.test(s0) && /^(what|why|how|which|where|who|can|could|should|is|are|do|does|cosa|perch|come|quale|dove|chi)\b/.test(s0) && !/\b(you|u|yours|tu|te)\b/.test(s0)) return false;   // a question of its own: answered as usual
      if (ASKS.test(s0) && !/^(and|what about|how about) (you|u)\b/.test(s0)) return false;   // "Who made you?", "Tell me a joke": a question or a request of its own, not an answer (26/11/2026)
      const say0 = /\b(espresso|moka)\b/.test(s0) ? [T("Espresso people are my people.", "Chi ama l'espresso è dei miei.")]
        : /\b(v60|pour.?over|filter|chemex|kalita|origami|aeropress|french press|cafeti[eè]re|clever|switch)\b/.test(s0) ? [T("Good choice. That's how the flavours really show.", "Ottima scelta. Così i sapori si sentono davvero.")]
        : /\b(milk|latte|cappuccino|flat white|oat|cortado|latte macchiato)\b/.test(s0) ? [T("Milk's lovely with the chocolatey ones.", "Col latte stanno benissimo quelli al cioccolato.")]
        : /\b(tea|t[eè])(?![\wà-ÿ])/.test(s0) ? [T("I'll forgive you the tea. 😉", "Il tè te lo perdono. 😉")]
        : /\b(decaf|decaffeinat)/.test(s0) ? [T("Decafs are so good these days.", "I decaffeinati oggi sono buonissimi.")]
        : /\b(very|extra|super|ultra)[- ]light|nordic/.test(s0) ? [T("Very light it is. My kind of cup.", "Chiarissima, allora. Proprio come piace a me.")]
        : /\blight(er)? roast|^light\b/.test(s0) ? [T("Light and bright it is.", "Chiara e vivace, allora.")]
        : /\bdark(er)?\b/.test(s0) ? [T("Dark and cosy it is.", "Scura e avvolgente, allora.")]
        : /\bmedium\b/.test(s0) ? [T("Medium: the sweet spot.", "Media: il giusto mezzo.")]
        : /\b(fruit|fruity|berr|citrus|floral|bright|light)\w*/.test(s0) ? [T("A bright, fruity cup, then. Noted.", "Una tazza vivace e fruttata, allora. Segnato.")]
        : /\b(chocolat|nutty|caramel|dark|rich|smooth|cioccolat)\w*/.test(s0) ? [T("Chocolatey and comforting. Noted.", "Cioccolatoso e confortante. Segnato.")]
        : /\b(no|nope|nah|never|not really|non|mai)\b/.test(s0) ? [T("Fair enough!", "Ci sta!"), T("No worries.", "Nessun problema.")]
        : /\b(yes|yeah|yep|always|of course|sure|s[iì]|certo|sempre)(?![\wà-ÿ])/.test(s0) ? [T("Love that.", "Mi piace."), T("Same here!", "Anch'io!")]
        : /\b(hot|warm|caldo)\b/.test(s0) ? [T("Hot it is. Same here!", "Caldo, allora. Anch'io!")]
        : /\b(iced|cold|freddo|ghiacciat)/.test(s0) ? [T("Iced it is. Refreshing!", "Freddo, allora. Rinfrescante!")]
        : /\b(obv|obviously|of course|duh|ovvio|ovviamente|chiaro)\b|!$/.test(s0) ? [T("Ha, of course!", "Ah, ovvio!"), T("Fair point!", "Giusto!")]
        : [T("Love that.", "Mi piace."), T("Ha, nice.", "Ah, bello."), T("Good to know!", "Buono a sapersi!")];   /* (30/11/2026) no "Interesting!": it read as doubting what was said */
      // what the answer asked for steers the coffee: a roast, a process, a style, decaf. The roast and process must be stated on the
      // bag: "very light" never brings a coffee whose roast isn't given (26/11/2026)
      const want = {};
      if (/\b(very|extra|super|ultra)[- ]light|nordic|molto chiar/.test(s0)) want.roast = ["vlight"];
      else if (/\blight(er)?\b|\bchiar/.test(s0)) want.roast = ["vlight", "light"];
      else if (/medium[- ]dark|full city/.test(s0)) want.roast = ["mdark"];
      else if (/\bmedium\b|\bmedi[ao]\b/.test(s0)) want.roast = ["medium"];
      else if (/\bdark(er)?\b|\bscur/.test(s0)) want.roast = ["mdark", "dark"];
      const pw = /\bnatural|naturale/.test(s0) ? "natural" : /\bwashed|lavat/.test(s0) ? "washed" : /\banaerobic|anaerobic/.test(s0) ? "anaerobic" : /\bhoney\b/.test(s0) && /process|processed|lavorazione/.test(s0) ? "honey" : null; if (pw) want.process = pw;
      if (/\b(decaf|decaffeinat)/.test(s0)) want.decaf = true;
      if (/\b(fruit|fruity|berr|citrus|floral|juicy|bright)\w*/.test(s0) && !want.roast) want.style = "fruit"; else if (/\b(chocolat|nutty|caramel|cioccolat|rich|comforting)\w*/.test(s0) && !want.roast) want.style = "choc";
      if (/\b(espresso)\b/.test(s0)) want.esp = true;
      // a question about one kind of coffee ("Ever tried a natural Ethiopian?", "Ever tried a Gesha?", "Do you drink decaf ever?"): yes or no,
      // the next coffee is one of those (27/11/2026: "Yes, I love them" got a robusta fact)
      const cq = String(c.q || ""), yes0 = /\b(yes|yeah|yep|yup|love|always|of course|sure|sometimes|s[iì]|certo|adoro|sempre)(?![\wà-ÿ])/.test(s0), no0 = /\b(no|nope|nah|never|not yet|not really|non|mai)\b/.test(s0);
      let about = null;
      if (/natural Ethiopian/i.test(cq)) { want.process = "natural"; want.origin = "Ethiopia"; about = "natural Ethiopian"; }
      else if (/Gesha/i.test(cq)) { want.variety = /gei?sha/i; about = "Gesha"; }
      else if (/decaf/i.test(cq) && yes0) { want.decaf = true; about = "decaf"; }
      if (about && (yes0 || no0)) { const r = prefPick(want, true); if (r) { const ns = notesOf(r), what = `${shownName(r)} ${T("from", "di")} ${roasteryName(r.roaster)}${ns.length ? T(", tasting of ", ", che sa di ") + andList(ns) : ""}`;
          sayNow(no0 ? pick([T(`Then you're in for a treat. Start with ${what}.`, `Allora ti aspetta una sorpresa. Parti da ${what}.`), T(`You should! I'd try ${what}.`, `Dovresti! Io proverei ${what}.`)])
            : pick([T(`Me too. Here's one for you: ${what}.`, `Anch'io. Eccone uno per te: ${what}.`), T(`Then you'll like this one: ${what}.`, `Allora questo ti piacerà: ${what}.`), T(`Same! Try ${what}.`, `Anch'io! Prova ${what}.`)]),
            [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(r); } }], happy); return true; } }
      const steer = Object.keys(want).length ? () => prefPick(want) || c.next() : () => c.next();
      sayNow(pick(say0), null, null); const nx = steer; if (typing) typing.after = nx; else nx(); return true; };
    // a coffee that fits what you just said: today's first, else the newest that fit; nothing that doesn't say it fits
    const prefPick = (w, quiet) => { const FRUIT = /berr|cherr|citrus|lemon|lime|orange|mandarin|grapefruit|peach|apricot|plum|mango|pineapple|passion|tropical|floral|jasmine|rose|grape|apple|pear|raspberr|strawberr|blackcurrant|lychee|melon|kiwi|fruit/i, CHOC = /chocolate|cocoa|cacao|caramel|toffee|nut|hazelnut|almond|praline|fudge|brown sugar|molasses|biscuit/i;
      const ok = (r) => (!w.roast || (r.roast && w.roast.includes(r.roast))) && (!w.process || (r.process && String(r.process).toLowerCase().includes(w.process))) && (!w.decaf || isDecaf(r))
        && (!w.esp || r.roast_for === "espresso") && (!w.origin || String(r.origin || "").includes(w.origin)) && (!w.variety || w.variety.test(String(r.variety || "") + " " + String(r.name || ""))) && (!w.style || ((ns0) => ns0.length && ns0.filter((n) => (w.style === "fruit" ? FRUIT : CHOC).test(n)).length >= Math.min(2, ns0.length))(notesOf(r)));   /* a fruity cup is mostly fruit, not one fruit among cacao and liqueur */
      const all0 = coffees(), today = all0.filter((r) => r.just_in && ok(r)), pool = today.length ? today : all0.filter(ok).sort((a, b) => String(shelfDate(b) || "").localeCompare(String(shelfDate(a) || ""))).slice(0, 40);
      const noted = pool.filter((r) => notesOf(r).length), pool1 = noted.length ? noted : pool;   /* one that says how it tastes, when there is one */
      const fresh = pool1.filter((r) => !picked.has(r.url)); if (!pool.length) return false; const r = pick(fresh.length ? fresh : pool1), ns = notesOf(r); picked.add(r.url); lastCo = { r, at: Date.now() }; if (quiet) return r;
      const how = [w.roast ? (ROAST[r.roast] ? ROAST[r.roast].label.toLowerCase() + " roast" : "") : "", w.process ? String(r.process).toLowerCase() : "", w.decaf ? T("decaf", "decaffeinato") : ""].filter(Boolean).join(", ");
      say(T(`Then here's one for you: ${shownName(r)} from ${roasteryName(r.roaster)}${how ? ", " + how : ""}${ns.length ? ", tasting of " + andList(ns) : ""}.${today.length ? "" : " Not from today, but recent."}`,
        `Allora eccone uno per te: ${shownName(r)} di ${roasteryName(r.roaster)}${how ? ", " + how : ""}${ns.length ? ", che sa di " + andList(ns) : ""}.${today.length ? "" : " Non è di oggi, ma è recente."}`),
        [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(r); } }], happy); ctx = { t: "pick", at: Date.now() }; return true; };
    // now and then, after an answer, it asks you something back: first what it doesn't know about you yet
    let askedBrew = false, askedLikes = false;   // each asked once a visit: three "what's your brewer?" in one chat was too many (27/11/2026)
    const askBack = () => { if (++sinceAsk < 2 || Math.random() > 0.55) return; sinceAsk = 0; const t0 = Date.now();
      const go = () => { if (Date.now() - t0 > 20000 || !talking) return; if (typing || sayEl.querySelector(".gd-typing")) return setTimeout(go, 300);
        setTimeout(() => { if (!talking || typing) return;
          if (!mem.brewer && !askedBrew) { askedBrew = true; sayNow(pick([T("By the way, what do you brew with at home?", "A proposito, con cosa prepari il caffè a casa?"), T("Out of curiosity: what's your brewer?", "Curiosità: che metodo usi?")]), null, curious); ctx = { t: "brewing", at: Date.now() }; }
          else if (!(mem.likes || []).length && !askedLikes) { askedLikes = true; sayNow(pick([T("Tell me, what flavours do you like in a coffee? Fruity, chocolatey, floral…?", "Dimmi, che sapori ti piacciono nel caffè? Fruttati, al cioccolato, floreali…?"), T("What kind of coffee makes you happy: bright and fruity, or rich and chocolatey?", "Che caffè ti rende felice: vivace e fruttato, o ricco e al cioccolato?")]), null, curious); ctx = { t: "flavours", at: Date.now() }; }
          else if (Math.random() < 0.5) { sayNow(T("Shall I find you one of today's new coffees?", "Vuoi che ti trovi uno dei caffè nuovi di oggi?"), null, curious); pendingYes = () => pickNew(false); }
          else { const bn = mem.brewer && brewName(mem.brewer);   // no brewer known yet: the question without one (it read "What's in your undefined today?", 28/11/2026)
            sayNow(bn ? T(`What's in your ${bn} today?`, `Cosa c'è nel tuo ${bn} oggi?`) : T("What are you brewing today?", "Cosa prepari oggi?"), null, curious); ctx = { t: "which", at: Date.now() }; }
        }, 1100); };
      setTimeout(go, 600); };
    // a short follow-up to what was just said
    const follow = (q) => { if (!ctx || Date.now() - ctx.at > 180000) return false; const s0 = q.toLowerCase().trim();
      if (ctx.t === "caffeine" && /\b(how (many|long)|hours|why|really|quante ore|quanto|perch[eé]|davvero)(?![\wà-ÿ])/i.test(s0)) { ctx = null; say(T("Its half-life is about five hours: half the caffeine from your last cup is still in you five hours later, and a quarter after ten. Some people clear it in two hours, some take nine or more. So a coffee at 6pm is still half there at 11.", "La sua emivita è di circa cinque ore: metà della caffeina dell'ultima tazza è ancora in giro dopo cinque ore, un quarto dopo dieci. C'è chi la smaltisce in due ore e chi ce ne mette nove o più. Quindi un caffè alle 18 è ancora a metà alle 23."), null, hmm); return true; }
      if (ctx.t === "pick" && /^(another|another one|other|next|something else|un altro|altro|il prossimo)\b[ ?!.]*$/i.test(s0)) { pickNew(true, ctx.brew); return true; }
      // a message with a topic of its own ("which grinder should I buy?") is a new question, never a follow-up
      const ownTopic = [...EARLY, ...ANSWERS].some(([re]) => re.test(q)) || /\b(grinder|kettle|brewer|scale|filter|paper|water|machine|v60|aeropress|chemex|moka|espresso|roast|recipe|grind|milk|caffeine|decaf)\b/i.test(s0);
      if ((ctx.t === "new" || ctx.t === "pick") && !ownTopic && s0.split(/\s+/).length <= 7) {
        if (/\b(another|other|else|next|more|different|altro|altri|un altro|diverso|prossimo)\b/i.test(s0) && ctx.t === "pick") { pickNew(true); return true; }
        if (/\b(best|top|favou?rite|recommend|suggest|pick|any good|what are they|worth (it|trying)|migliore|preferito|consigli|scegli)\b|\bwhich (one|ones|of them|is (the )?best)\b|^which\??$|^quale\??$|\bone\??$/i.test(s0)) { pickNew(ctx.t === "pick"); return true; } }
      const askingBack = /\?\s*$/.test(s0) || /^(what|how|why|which|who|where|when|is|are|can|could|do|does|should|cosa|come|perch|quale|qual|chi|dove|che|quanto|quanta|quanti|quante|a quant[oaie]|quando|posso|devo|si pu[oò])(?![\wà-ÿ])/.test(s0);   /* (03/12/2026) Italian questions too: "che regolazione per la french press?" is a question, not "my brewer is a French press" */   // "What is an AeroPress?" and "why is my espresso so fast" are questions, not "my brewer is…" (question mark or not, 28/11/2026)
      if (ctx.t === "brewing" && !askingBack && s0.split(/\s+/).length <= 8) {
        const br = s0.match(/\b(v60|chemex|aeropress|french press|cafetiere|kalita|origami|clever|switch|moka|espresso|filter|pour.?over|cold brew|orea|melitta|napoletana)\b/i);
        if (br) { mem.brewer = br[1].toLowerCase(); saveMem(); say(pick([T(`Nice, ${/^[aeiou]/i.test(br[1]) ? "an" : "a"} ${br[1].replace(/^v60$/i, "V60")}! Which coffee is in it? Tell me its name, or send me a photo of the bag, and I'll find the recipe.`, `Bello, un ${br[1].replace(/^v60$/i, "V60")}! Che caffè c'è dentro? Dimmi il nome, o mandami una foto del sacchetto, e ti trovo la ricetta.`), T(`Good choice. What are you putting through the ${br[1].replace(/^v60$/i, "V60")} today?`, `Ottima scelta. Che caffè ci metti oggi?`)]), null, happy); ctx = { t: "which", at: Date.now() }; return true; }
      }
      if (ctx.t === "flavours" && !askingBack && s0.split(/\s+/).length <= 12) { const fl = flavsIn(s0);
        if (fl.length) { mem.likes = [...new Set([...(mem.likes || []), ...fl])].slice(-4); saveMem(); say(T(`Lovely: ${andList(fl.map(likeName))}. I'll remember that.`, `Che bello: ${andList(fl.map(likeName))}. Me lo ricordo.`), [{ t: T("Pick one", "Scegline uno"), ask: T("Want me to find you one of today's coffees like that?", "Vuoi che ti trovi un caffè di oggi così?"), f: () => pickNew(false) }], happy); return true; } }
      if ((ctx.t === "brewing" || ctx.t === "which") && /^(nothing|none|no coffee|not today|not now|nope|niente|nulla|nessuno|oggi no)\b/i.test(s0)) { ctx = null;
        say(pick([T("Fair enough. Tomorrow, then: tell me what's in the bag and I'll find the recipe.", "Va bene. Domani allora: dimmi cosa c'è nella busta e ti trovo la ricetta."), T("Good call. Ask me again when it's coffee time.", "Giusto. Richiedimelo quando è l'ora del caffè.")]), null, smile); return true; }
      if ((ctx.t === "brewing" || ctx.t === "which") && s0.split(/\s+/).length <= 8) {
        if (/\b(nothing|none|not yet|no coffee|out of coffee|run out|ran out|niente|ancora niente|finito|nessuno)\b/i.test(s0)) { say(T("No coffee? We can fix that.", "Niente caffè? Rimediamo subito."), null, surprised); setTimeout(() => pickNew(false), 1400); return true; } }
      return false; };
    const offer = (text, chips) => { const a = (chips || []).find((x) => x && typeof x === "object" && x.f); if (!a) return [text, chips];
      const many = a.many != null ? a.many : /coffees|their|his|them|caff[eè]$|suoi|loro/i.test(a.t); pendingYes = a.f; pendingNo = a.no || null;
      return [text, [{ t: T("Yes", "Sì"), q: T("Yes", "Sì") }, ...chips.filter((x) => x !== a)], a.ask || pick(many ? [T("Want to see them?", "Vuoi vederli?"), T("Shall I show you them?", "Te li mostro?"), T("Take a look?", "Diamo un'occhiata?"), T("Fancy a look?", "Ti va di vederli?")]
        : [T("Want to see it?", "Vuoi vederlo?"), T("Shall I show you?", "Te lo mostro?"), T("Take a look?", "Diamo un'occhiata?"), T("Fancy a look?", "Ti va di vederlo?"), T("Shall I open it?", "Lo apro?"), T("Want a closer look?", "Vuoi vederlo da vicino?")])]; };   // the question comes in a message of its own, just after
    // no hint buttons in the chat, ever: when Goccio offers choices it says them ("…: clean and bright, rich and full or easy?"),
    // and typing one (or something close) picks it, as a tap would have
    let pendingOpts = [];
    const KEEP_CAP = /^(V60|Chemex|AeroPress|French press|Kalita|Origami|Clever|Switch|Hario|Comandante|Yes|Sì)/;
    const lc = (t) => KEEP_CAP.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
    const orList = (xs) => xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + T(" or ", " o ") + xs[xs.length - 1];
    const voice = (text, chips) => { pendingOpts = (chips || []).filter((x) => x && !(typeof x === "object" && /^(yes|sì)$/i.test(x.t || "")));
      const say1 = pendingOpts.map((x) => typeof x === "string" ? x : x.t).filter((t) => t && !/\?\s*$/.test(t) && !/^(another one|un altro|skip|salta)$/i.test(t));
      if (say1.length < 2) return text; const list = orList(say1.map(lc));
      return /\?\s*$/.test(text) ? text.replace(/\?\s*$/, ": " + list + "?") : text + " " + T("For example: ", "Per esempio: ") + list + "."; };
    let nextPills = null, sayCont = null, sayHold = 0;   /* sayHold: a long message's next part is on its way */
    const showPills = (opts) => { chipsEl.textContent = "";
      { /* (02/12/2026) "just show the coffees always like this, even when asking which one to brew, just make the thing clickable": saved bags
           among the pills are their full cards, one under the other; tap one to answer with it */
        const isBag = (v) => { const m = /^__bagpick (.+) (open|brew)$/.exec(v || ""); return m && bagFind(m[1]); };   /* only a list of bags to choose from: "Brew it" under one bag stays a pill (02/12/2026: the card showed twice and Brew it was gone) */
        const cards = opts.filter(([, v]) => isBag(v));
        if (cards.length) { const list = document.createElement("div"); list.className = "gd-bag-list";
          cards.forEach(([t, v]) => { const b = isBag(v), c = bagCardEl(b); c.classList.add("gd-bag-pick"); c.setAttribute("role", "button"); c.tabIndex = 0;
            const go = () => { chipsEl.textContent = ""; addMsg("me", shownName(b) || b.name || t); ask(v.replace(/^__bagpick/, "__bag"), true); };
            c.onclick = () => { if (c._held) { c._held = false; return; } go(); }; c.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
            /* (03/12/2026) press and hold, or right-click: Brew, Change date, Delete */
            let ht = 0; c.addEventListener("pointerdown", (e) => { if (e.target.closest(".gd-pick")) return; clearTimeout(ht); ht = setTimeout(() => { c._held = true; window.__bagMenu && window.__bagMenu(c); }, 450); });
            ["pointerup", "pointercancel", "pointerleave"].forEach((t) => c.addEventListener(t, () => clearTimeout(ht))); c.addEventListener("contextmenu", (e) => { e.preventDefault(); c._held = true; window.__bagMenu && window.__bagMenu(c); });
            list.appendChild(c); });
          try { if (cards.length > 1 && !localStorage.getItem("v60.bagHold")) { const h = document.createElement("span"); h.className = "gd-bag-hint"; h.textContent = matchMedia("(hover:hover)").matches ? T("Right-click a bag to brew it, change its date or delete it.", "Clic destro su un sacchetto per prepararlo, cambiarne la data o eliminarlo.") : T("Press and hold a bag to brew it, change its date or delete it.", "Tieni premuto un sacchetto per prepararlo, cambiarne la data o eliminarlo."); list.prepend(h); } } catch (e) {}
          chipsEl.appendChild(list); opts = opts.filter(([, v]) => !isBag(v)); } }
      opts.forEach(([t, v]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; if (/^__(?:scanbag|photo|scanbeans|photobeans)$/.test(v)) { const bt = document.createElement("span"); bt.className = "beta gd-beta"; bt.textContent = "Beta"; b.appendChild(bt); }   /* (09/12/2026) "Add Beta next to Scan the bag and Upload a photo" */ if (v === "__gbfix brewer") b.className = "gd-alt";   /* (04/12/2026) "Another brewer should look different or in another line": not an answer to the question, so a quiet link on its own line */
        /* (02/12/2026) "If I tap Pick the date nothing happens": an iPhone opens its date wheel only from a real date field tapped by the finger, so the
           pill holds one, invisible, over its whole face */
        if (/^__bagdate /.test(v)) { const id = v.slice(10), di = document.createElement("input"); di.type = "date"; di.max = todayIso(); di.className = "gd-date-in"; di.setAttribute("aria-label", t);
          di.addEventListener("change", () => { const d = di.value; if (!d) return; chipsEl.textContent = ""; addMsg("me", d.split("-").reverse().join("/").replace(/\/20(\d\d)$/, "/$1")); ask(`__bag ${id} on${d}`, true); });
          /* (02/12/2026) "Again if I click pick the date nothing happens. Can you force keyboard and activate input field?": the tap opens the
             calendar wherever the browser lets it (a computer needs showPicker even on the field itself); where it can't, or nothing comes up,
             the chat's own field takes the date, typed any way, with the number keys up */
          const typeIt = () => { const i = $("gdIn"); if (!i) return; i.placeholder = T("Type the date, like 25/11/26", "Scrivi la data, tipo 25/11/26"); try { i.setAttribute("inputmode", "numeric"); } catch (er) {} i.focus(); const back = () => { i.removeAttribute("inputmode"); i.removeEventListener("blur", back); }; i.addEventListener("blur", back); };
          let opened = 0; const open = () => { opened = Date.now(); let ok = false; try { if (di.showPicker) { di.showPicker(); ok = true; } } catch (er) {} if (!ok) { typeIt(); return; }
            setTimeout(() => { if (!di.value && document.hasFocus() && document.activeElement !== di && b.isConnected) typeIt(); }, 900); };
          b.classList.add("gd-date-pill"); b.appendChild(di); di.addEventListener("click", open); b.onclick = (e) => { if (e.target !== di && Date.now() - opened > 300) open(); }; chipsEl.appendChild(b); return; }
        if (/^__bagdatephoto /.test(v)) { const id = v.slice(15); b.onclick = () => { const fi = document.createElement("input"); fi.type = "file"; fi.accept = "image/*"; fi.setAttribute("capture", "environment"); fi.hidden = true; document.body.appendChild(fi);   /* (03/12/2026) kept in the page: an iPhone forgets a loose field while the camera is open, and the photo never arrives */
            fi.onchange = () => { const f = fi.files && fi.files[0]; fi.remove(); if (!f) return; chipsEl.textContent = ""; addMsg("me", t); window.__bagDateFile(id, f); };
            fi.click(); }; chipsEl.appendChild(b); return; }
        b.onclick = () => { if (/^__bagbeans /.test(v) && window.__bagPhotoBeans) { chipsEl.textContent = ""; addMsg("me", t); window.__bagPhotoBeans(v.slice(11)); return; }
          if (v === "__photobeans" && window.__gbPhotoBeans) { chipsEl.textContent = ""; addMsg("me", t); window.__gbPhotoBeans(); return; }   /* (01/12/2026) inside the tap, or the phone won't open its picker */
          if (v === "__photo") { const pin = $("gdPhotoIn"); if (pin) { pin.value = ""; pin.click(); } return; }   // the camera, straight from the pill
          /* (02/12/2026) "If I click something else show the list and say that Goccio can only help with any of these": on the brewer
             question, Something else lists every brewer Goccio has a recipe for */
          if (v === "__type" && gbs && gbs.step === "brewer") { const seen = new Set(), ks = GB_BREW.map(([, k]) => k).filter((k) => k !== "cupping" && RECIPE_BREWERS[k] && !seen.has(k) && seen.add(k));
            gbList(gbs, ks.map((k) => [RECIPE_BREWERS[k].name, RECIPE_BREWERS[k].name])); say(T("These are the brewers I can help with. Pick the one you have, or the closest to it:", "Questi sono i metodi con cui posso aiutarti. Scegli il tuo, o quello che gli somiglia di più:"), null, curious); return; }
          /* (02/12/2026) "Something else here doesn't click": on the grinder question it lists every grinder Goccio knows the settings of */
          if (v === "__type" && gbs && gbs.step === "mill") { const have = new Set((gbs.opts || []).map(([, x]) => x)), ks = Object.keys(GRINDERS).filter((k) => k !== "words" && !have.has(GRINDERS[k].name));
            gbList(gbs, [...ks.map((k) => [gbMillName(k), GRINDERS[k].name]), [T("It's not here", "Non c'è"), "not sure"]]); say(T("These are the grinders I know the settings of. Pick yours, or type its name below:", "Questi sono i macinini di cui conosco le regolazioni. Scegli il tuo, o scrivi il nome qui sotto:"), null, curious);
            try { const i = $("gdIn"); if (i) i.placeholder = T("Or type your grinder", "O scrivi il tuo macinino"); } catch (e) {} return; }
          /* anywhere else: the chat's own field takes it, and Goccio says so (a silent focus looked like nothing happened on a computer) */
          if (v === "__type") { const i = $("gdIn"); if (i) { i.placeholder = T("Type it here", "Scrivilo qui"); i.focus(); try { i.classList.remove("gd-nudge"); void i.offsetWidth; i.classList.add("gd-nudge"); } catch (e) {} } b.textContent = T("Type it below ↓", "Scrivilo sotto ↓"); return; }   // type your own: the field, nothing sent
          chipsEl.textContent = ""; addMsg("me", t);
          /* (02/12/2026) "let Goccio react to my answers every now and then": a tapped answer gets a small reaction about one time in four */
          if (Math.random() < 0.25 && !/^(no|not|nope|stop|cancel|non |niente|annulla|too |troppo |finished|finito|change|cambia)/i.test(t) && !/^__(gbfix|type|gbt)/.test(v))   /* never a thumbs-up on "Too sour" */ { try { react(pick(["👍", "👌", "🙌", "✨", "☕"]), 500); } catch (e) {} }
          ask(v, true); }; /* (11/12/2026) "Y and N go back to Yes and No": the answers are whole words again */ chipsEl.appendChild(b); });   // your tap shows as your answer; what's sent is the plain value
      // the pills take room from the messages: the question they answer moves up so it stays whole above them
      requestAnimationFrame(() => requestAnimationFrame(() => { const last = [...sayEl.querySelectorAll(".gd-m")].pop(); if (!last) return;
        const over = last.getBoundingClientRect().bottom - sayEl.getBoundingClientRect().bottom + 12; if (over > 0) sayEl.scrollBy({ top: over, behavior: "smooth" }); })); };
    // a word typed, thought better of and rubbed out: "How are you \uE000doing\uE001brewing today?\uE002" types "doing", stops, deletes it, types "brewing today?"
    const typeFrames = (text) => { const fr = [], step = (a, b) => { for (let i = 2; i <= b.length; i += 2) fr.push(a + b.slice(0, i)); if (b.length % 2) fr.push(a + b); };
      let done = "", rest = text; for (;;) { const i = rest.indexOf("\uE000"), j = rest.indexOf("\uE001", i), e = rest.indexOf("\uE002", j); if (i < 0 || j < 0 || e < 0) break;
        step(done, rest.slice(0, i)); done += rest.slice(0, i); const wrong = rest.slice(i + 1, j); step(done, wrong);
        for (let h = 0; h < 18; h++) fr.push(done + wrong);   // a beat: no, not that word
        for (let d = wrong.length - 1; d >= 0; d--) { fr.push(done + wrong.slice(0, d)); }   // rubbed out one letter at a time
        for (let h = 0; h < 6; h++) fr.push(done); rest = rest.slice(j + 1, e) + rest.slice(e + 1); }
      step(done, rest); return { fr, text: done + rest }; };
    // a pause, then the typing dots for a moment, then the next message: what Goccio says in two or three messages reads as typed
    // one after the other. Anything said meanwhile (your next question) cancels it
    // how long the dots show: as if typed, so a long message takes longer than a short one (about 14 ms a letter, 0.6 to 2.6 s)
    const dotsFor = (t) => Math.min(2600, 600 + String(t || "").length * 14) * (0.9 + Math.random() * 0.2);
    const typeDots = (ms, then, g0) => { const g = g0 == null ? sayGen : g0; setTimeout(() => { if (sayGen === g && talking) then(); }, 500); };   // a short pause: the message itself shows the dots first
    /* (02/12/2026) "break lines… double drop before Start… use this logic in the whole chat": a message of three sentences or more
       puts each on its own line, and the last one, when it asks or tells you what to do next, after an empty line */
    const lines = (t) => { t = String(t || ""); if (/\n/.test(t) || t.length < 110) return t; const s = t.split(/(?<=[.!?])\s+(?=[A-Z“"‘(¿¡À-Ý])/); if (s.length < 3) return t;
      const last = s[s.length - 1], cta = /\?$/.test(last) || /^(Press|Tap|Hit|Start|Shall|Ready|Want|Type|Send|Premi|Tocca|Vuoi|Andiamo|Scrivi)/.test(last);
      return cta ? s.slice(0, -1).join(" ") + "\n\u200b\n" + last : t; };   /* (02/12/2026) "do not break every line after a dot, see how humans message": sentences stay together in their paragraph; only a closing question or call to act gets its own, after a gap */
    const sayNow = (text, chips, mood) => { const cont0 = sayCont; sayCont = null; let ask2 = null, py, pn;
      /* (11/12/2026) "No emojis ever": what Goccio says carries no emoji; a reply that was only an emoji says a word instead */
      if (typeof text === "string") { const t0 = text.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D\u20E3]/gu, "").replace(/[ \t]{2,}/g, " ").replace(/ +([.,!?:;])/g, "$1").replace(/^[ \t]+|[ \t]+$/gm, "");
        text = t0 || (text.trim() ? T("Nice.", "Bello.") : text); }
      if (cont0) { ask2 = cont0.ask2; py = cont0.py; pn = cont0.pn; chips = null; }   /* the next part of a long message: already shaped, nothing added again */
      else { pendingYes = null; pendingNo = null; ctxFrom(text); [text, chips, ask2] = offer(text, chips); py = pendingYes; pn = pendingNo; text = voice(text, chips); chips = null; text = lines(tidy(text)); }
      /* (01/12/2026) "long messages split in more than one message": a long answer goes out as a few short messages, each typed after a pause;
         the pills and any follow-up question wait for the last one */
      let rest = ""; { const ps = text.length > 220 ? text.split(/\n\n+/).filter((x) => x.trim()) : []; if (ps.length > 1) { const ch = []; ps.forEach((x) => { if (ch.length && ch[ch.length - 1].length + x.length < 140) ch[ch.length - 1] += "\n\n" + x; else ch.push(x); });
        if (ch.length > 1) { text = ch[0]; rest = ch.slice(1).join("\n\n"); } } }
      sayGen++; finishTyping(); const rubs = false;   /* no more rub-out joke (26/11/2026): every message lands whole */ const tf = typeFrames(text); text = tf.text; if (tipEl) { tipEl.remove(); tipEl = null; } const m = addMsg("it", ""); m._rec.t = text; saveChat(); tipAfter(m); typing = { m, text, top: replyTo }; let k = 0; bob(true);
      const anchor = replyTo && replyTo.isConnected ? replyTo : m; requestAnimationFrame(() => toTop(anchor, true));   // your question at the top, the answer filling in below it
      // as the answer grows it keeps your question pinned at the top, until it reaches it or you scroll the chat yourself
      // a touch slower than before (2 letters every 32 ms, was 24)
      // like iMessage (26/11/2026): the typing dots for as long as the message would take to type, then the whole message at once.
      // Only a message that rubs a word out ("How are you doing… brewing today?") is still typed letter by letter, for the joke
      if (rubs) typeT = setInterval(() => { m.textContent = tf.fr[k] || ""; k++; if (typing && !typing.free && k % 4 === 0) toTop(anchor); if (k >= tf.fr.length) { if (typing && !typing.free) toTop(anchor); finishTyping(); } }, 32);
      else { const ms = noDots ? 0 : Math.min(2200, 450 + text.length * 12) * (0.9 + Math.random() * 0.2); if (noDots) m.style.animation = "gdTipIn .3s ease both"; noDots = false;   /* straight after its thinking dots: it fades in where it stands, no pop */
        if (ms) { m.classList.add("gd-typing"); const d = document.createElement("span"); d.className = "gd-dots"; d.innerHTML = "<i></i><i></i><i></i>"; m.appendChild(d); }
        typeT = setTimeout(() => { const free = typing && typing.free, r0 = m.getBoundingClientRect(); if (ms) m.style.animation = "none"; finishTyping();   /* the pop-in already played for the dots: it doesn't play again (it dropped the words 20 px and slid them back) */
          // the dots bubble grows into the message (its width and height glide), and the words fade in as it opens, as in iMessage
          // the message is laid out at its full size at once (its words never rewrap); a mask opens from the dots' pill to the whole
          // bubble, and the words fade in behind it
          if (ms && m.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const r1 = m.getBoundingClientRect(), ink = getComputedStyle(m).color;
            // like liquid (27/11/2026): the dots' bubble swells into the message from its corner by Goccio, a touch past its size, then settles
            const sx = Math.min(1, r0.width / r1.width), sy = Math.min(1, r0.height / r1.height);
            m.style.transformOrigin = "0 100%";
            m.animate([{ transform: `scale(${sx}, ${sy})` }, { transform: "scale(1.03, 1.05)", offset: 0.5 }, { transform: "scale(.992, .985)", offset: 0.75 }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.3,.7,.4,1)" });
            m.animate([{ color: "transparent" }, { color: "transparent", offset: 0.4 }, { color: ink }], { duration: 480, easing: "ease-out" }); }
          if (!free) requestAnimationFrame(() => toTop(anchor)); }, ms); }
      // his face answers with the words again (28/11/2026: "some of the old moves"): a smile, a nod, a curious look. The big stunts stay for when they're asked for
      showChips(chips); if (CALM && mood) { let ok = false; try { ok = [smile, happy, yes, curious, hmm].includes(mood) || (D && [D.happy, D.smile, D.yes, D.curious, D.hmm, D.surprised, D.wink].includes(mood)); } catch (e) {} if (!ok) mood = null; }
      if (rest) { const g2 = sayGen, pl = nextPills; nextPills = null; pendingYes = py; pendingNo = pn;
        const more = (after) => setTimeout(() => typeDots(0, () => { nextPills = pl; sayCont = { ask2, py, pn }; sayNow(rest, null, null); pendingYes = py; pendingNo = pn;
          if (after) { if (typing) { const a0 = typing.after; typing.after = () => { if (a0) a0(); after(); }; } else after(); } }, g2), 900);
        if (typing) typing.cont = (a) => { sayHold = Date.now() + 1700; more(a); }; else { sayHold = Date.now() + 1700; more(null); } }
      else if (ask2) { const g2 = sayGen, pl2 = nextPills || [[T("Yes", "Sì"), T("Yes", "Sì")], [T("No", "No"), T("No thanks", "No grazie")]]; nextPills = null;   /* "Want to see it?" in a second message once the first is written, then the Yes / No pills */
        const ask = () => typeDots(dotsFor(ask2), () => { nextPills = pl2; sayNow(ask2, null, null); pendingYes = py; pendingNo = pn; }, g2);
        if (typing) typing.after = ask; else ask(); }
      else if (nextPills) { const pl = nextPills; nextPills = null; if (typing) typing.after = () => showPills(pl); else showPills(pl); } if (mood) mood(); };
    // the sample questions: a fresh mix each time, one from each kind, so you get an idea of everything it knows
    const POOL = () => ({
      find: [T("What's new?", "Cosa c'è di nuovo?"), T("Surprise me", "Sorprendimi"), T("Something fruity?", "Qualcosa di fruttato?"), T("What's the best coffee?", "Qual è il caffè migliore?")],
      fix: [T("Why is it sour?", "Perché è aspro?"), T("Why is it bitter?", "Perché è amaro?"), T("Why is it weak?", "Perché è acquoso?"), T("It drains too fast", "Scende troppo veloce"), T("How much coffee?", "Quanto caffè?"), T("What water temperature?", "Che temperatura?"), T("How long should it take?", "Quanto deve durare?"), T("What's the bloom?", "Cos’è la pre-infusione?"), T("How should I store beans?", "Come conservo i chicchi?"), T("Which grinder should I buy?", "Che macinino compro?")],
      learn: [T("What is coffee?", "Cos'è il caffè?"), T("Natural or washed?", "Naturale o lavato?"), T("What’s Gesha?", "Cos’è il Gesha?"), T("How is coffee roasted?", "Come si tosta il caffè?"), T("How is coffee made?", "Come nasce il caffè?"), T("Who is James Hoffmann?", "Chi è James Hoffmann?"), T("Who is Tim Wendelboe?", "Chi è Tim Wendelboe?"), T("What’s the 4:6 method?", "Cos’è il metodo 4:6?"), T("What’s the Rao spin?", "Cos’è il Rao spin?"), T("What is third wave?", "Cos’è la terza ondata?"), T("Why does coffee wake you up?", "Perché il caffè sveglia?"), T("How much caffeine?", "Quanta caffeina?"), T("Arabica or Robusta?", "Arabica o Robusta?"), T("What is specialty coffee?", "Cos’è lo specialty?")],
      fun: [T("Scare me", "Spaventami"), T("Dance!", "Balla!"), T("What does Goccio mean?", "Cosa vuol dire Goccio?"), T("Do a backflip", "Fai una capriola"), T("What's the meaning of life?", "Qual è il senso della vita?"), T("Tell me a joke", "Raccontami una barzelletta")] });
    
    const showChips = (list) => { chipsEl.textContent = ""; const xs = [];   // replies offered by an answer only: the sample questions come with the hello
      xs.forEach((x) => { const b = document.createElement("button"); b.type = "button"; if (typeof x === "string") { b.textContent = x; b.onclick = () => ask(x); } else if (x.q || x.a) { b.textContent = x.t; b.onclick = () => { if (x.q) ask(x.q); else { addMsg("me", x.t); x.a(); } }; } else { b.textContent = x.t; b.onclick = x.f; b.className = "on"; } /* (11/12/2026) "Y and N go back to Yes and No": the answers are whole words again */ chipsEl.appendChild(b); }); };
    // the empty box under the chips rotates through examples too, every few seconds while Goccio is open
    { let k = 0; const base = () => T("Ask Goccio about coffee", "Chiedi a Goccio del caffè");
      setInterval(() => { if (!talking || inEl.value || document.activeElement === inEl || document.hidden) return; const all = Object.values(POOL()).flat().filter((x) => /\?$/.test(x));
        k = 0; inEl.placeholder = base(); }, 3200); }
    // what it knows
    // its friend's name: asked the first time, kept on this device only (never sent anywhere)
    let name = "", askingName = false; try { name = localStorage.getItem("v60.dropName") || ""; } catch (e) {}
    let nick = ""; try { nick = localStorage.getItem("v60.gdNick") || ""; } catch (e) {}   // what you call Goccio, if you gave it a nickname
    const setName = (n) => { n = String(n).replace(/[^\p{L}\s'’-]/gu, " ").trim().split(/\s+/).filter(Boolean).slice(0, 3).map((x) => x[0].toUpperCase() + x.slice(1)).join(" ").slice(0, 24);
      if (!n || n.length < 2) return false; name = n; try { localStorage.setItem("v60.dropName", n); } catch (e) {} return true; };
    // what it knows. Facts are kept to what the coffee world agrees on (SCA brewing and water standards, EFSA on caffeine, the
    // brewers' own histories) and said plainly. Most specific first: the first pattern that fits answers
    // ...and they live on the server now (functions/api/goccio.js), asked for one question at a time. Each K0 keeps the place of
    // one of them in its list, so a quick answer of the page's own that comes before it still answers first
    const K0 = [/(?!)/, () => false];
    const moodOf = (m) => m === "() => D.yawn()" ? () => D.yawn() : ({ smile, happy, yes, curious, hmm })[m] || null;
    // one question to the server; a question asked again (a tap on an option) reuses the answer. No answer in 2.5 s: as if none
    let knowQ = null, knowP = null, lastFact = null;
    const knowRaw = (q) => Promise.race([fetch("/api/goccio", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q }) }).then((r) => (r.ok ? r.json() : null)).catch(() => null), new Promise((r) => setTimeout(() => r(null), 2500))]);
    const know = (q) => { if (knowQ === q && knowP) return knowP; knowQ = q;
      knowP = Promise.race([fetch("/api/goccio", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q }) }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        new Promise((r) => setTimeout(() => r(null), 2500))]);
      return knowP; };
    // asked before the roaster and coffee names are looked up
    const WBC = { 2000: ["Robert Thoresen", "Norway", "Norvegia"], 2001: ["Martin Hildebrandt", "Denmark", "Danimarca"], 2002: ["Fritz Storm", "Denmark", "Danimarca"], 2003: ["Paul Bassett", "Australia", "Australia"],
      2004: ["Tim Wendelboe", "Norway", "Norvegia"], 2005: ["Troels Overdal Poulsen", "Denmark", "Danimarca"], 2006: ["Klaus Thomsen", "Denmark", "Danimarca"], 2007: ["James Hoffmann", "the UK", "Regno Unito"],
      2008: ["Stephen Morrissey", "Ireland", "Irlanda"], 2009: ["Gwilym Davies", "the UK", "Regno Unito"], 2010: ["Mike Phillips", "the USA", "Stati Uniti"], 2011: ["Alejandro Méndez", "El Salvador", "El Salvador"],
      2012: ["Raúl Rodas", "Guatemala", "Guatemala"], 2013: ["Pete Licata", "the USA", "Stati Uniti"], 2014: ["Hidenori Izaki", "Japan", "Giappone"], 2015: ["Sasa Sestic", "Australia", "Australia"],
      2016: ["Berg Wu", "Taiwan", "Taiwan"], 2017: ["Dale Harris", "the UK", "Regno Unito"], 2018: ["Agnieszka Rojewska", "Poland", "Polonia"], 2019: ["Jooyeon Jeon", "South Korea", "Corea del Sud"],
      2021: ["Diego Campos", "Colombia", "Colombia"], 2022: ["Anthony Douglas", "Australia", "Australia"], 2023: ["Boram Um", "Brazil", "Brasile"], 2024: ["Mikael Jasin", "Indonesia", "Indonesia"],
      2025: ["Jack Simpson", "Australia", "Australia"], 2026: ["Pan Wei", "China", "Cina"] };
    const WBC_LAST = Math.max(...Object.keys(WBC).map(Number));
    let wbcAt = 0;   // when the barista champions last came up, so a bare year that follows is read as "who won then?"
