    const ANSWERS = [
      // "Yeah give me a good one", "pick me a coffee", "surprise me" (28/11/2026: after "First coffee of the day, let's make it a good one" it said "I don't know"): today's Drop, and why
      [/^(?:(?:yeah|yes|yep|sure|ok(?:ay)?|go on|please|si|sì|dai)[,!. ]+)?(?:(?:give|get|show|find|pick|choose|recommend|suggest)(?: me| us)?(?: a| one| something)?(?: (?:good|nice|great|tasty|decent|special|lovely))? ?(?:one|coffee|cup|bean|pick)?|surprise me|your pick|you pick|pick for me|dammi(?: un)?(?: buon)?(?: caff[eè])?|consigliami(?: un caff[eè])?|scegli tu|sorprendimi)[ !.?]*$/i, () => {
        const d = goccioDrop(); if (!d) return say(T("Nothing new has landed yet today. Ask me again later!", "Oggi non è ancora arrivato niente di nuovo. Richiedimelo più tardi!"), null, hmm);
        lastCo = { r: d.r, at: Date.now() }; picked.add(d.r.url);
        say(d.text, [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(d.r); } }, T("Another one", "Un altro")], happy); }],
      [/^(what('?s| is)( an?| the)?|cos'?[eè]( una?| il| la| lo)?|che cos'?[eè]( una?| il| la| lo)?)(?: |\s+l'|\s+un')(v-?60|aero ?press|chemex|french press|cafeti[eè]re|moka( pot)?|bialetti|kalita( wave)?|origami|hario switch|clever( dripper)?)\b[ ?!.]*$/i,
        () => { const b = BREWER_IS.find(([re]) => re.test(curQ)); if (!b) return false; say(T(b[1][0], b[1][1]), null, curious); }],
      [/^(hi|hello|hey|hiya|ciao|salve|buongiorno|buonasera|yo)\b/i, () => say(name ? T(`Hi ${name}! What are we brewing?`, `Ciao ${name}! Cosa prepariamo?`) : T("Hi! I'm Goccio. Ask me anything about coffee.", "Ciao! Sono Goccio. Chiedimi qualcosa sul caffè."), null, happy)],
      [/what('?s| is) my name|who am i|come mi chiamo|sai il mio nome/i, () => { if (!name) askingName = true; say(name ? T(`You're ${name}. I never forget a friend.`, `Sei ${name}. Non dimentico mai un amico.`) : T("You haven't told me yet. What should I call you?", "Non me l'hai ancora detto. Come ti chiamo?"), null, name ? happy : curious); }],
      [/forget my name|dimentica il mio nome/i, () => { name = ""; try { localStorage.removeItem("v60.dropName"); } catch (e) {} say(T("Done, forgotten. Still friends?", "Fatto, dimenticato. Amici come prima?"), null, smile); }],
      // a secret, like the butt: never suggested anywhere, only if you ask
      [/(?!)/, () => {}, true],   // was a trick, taken out (25/11/2026); the row stays so the places after it keep their numbers
      [/(?!)/, () => { say(T("Oh, fine… just a quick peek!", "Uffa… solo una sbirciatina!"), null); setTimeout(() => { D.free(); D.moon(); }, 500); }, true],
      // coffee people whose recipes Goccio brews with
      K0,
      K0,
      K0,
      [/(no|have a|got a|where('?s| is) your) mouth|non hai (la )?bocca|dov'?è la (tua )?bocca/i, () => say(pick([T("I'm a drop! Drops don't need mouths: I just get drunk. Gently, please.", "Sono una goccia! Le gocce non hanno bisogno della bocca: mi si beve e basta. Con calma, per favore."),
        T("A mouth would make me a sip. I'd rather stay a drop.", "Con la bocca sarei un sorso. Preferisco restare una goccia."),
        T("My eyes do all the talking. Look: happy!", "Parlano i miei occhi. Guarda: felice!")]), null, happy)],
      [/^(?!.*\b(scan|app|photo|camera|website|site|page|recipe|how|why|what|which|best|grinder|scale|timer)\b).{0,40}\b(phone|iphone|instagram|tiktok|scroll(ing)?|doomscroll\w*|social media|telefono|cellulare|telefonino)\b/i, () => { say(pick([T("One sec, just checking something…", "Un attimo, controllo una cosa…"), T("Sorry, I was just scrolling coffee pics.", "Scusa, stavo guardando foto di caffè."), T("Hang on, someone posted a latte art swan.", "Aspetta, qualcuno ha postato un cigno di latte art.")]), null); setTimeout(() => { D.free(); D.onPhone(); }, 450); }, true],
      [/\b(are you cold|i'?m (so )?cold|it'?s (so |really )?(cold|freezing)|brr+|freezing|hai freddo|ho freddo|che freddo|si gela|fa freddo)\b/i, () => { say(pick([T("Brrr. Quick, put the kettle on.", "Brrr. Presto, metti su l'acqua."), T("Don't. I'm going blue just hearing it.", "Non dirlo. Divento blu solo a sentirlo.")]), null); }, true],
      [/\b(i'?m (so )?hot|it'?s (so |really )?(hot|boiling)|so hot|heatwave|are you hot|fa caldo|che caldo|ho caldo|si muore di caldo)\b/i, () => { say(pick([T("Phew. I'm brewing myself over here.", "Uff. Qui mi sto preparando da solo."), T("Too hot! Iced coffee, quick.", "Troppo caldo! Caffè freddo, presto.")]), null); }, true],
      [/\b(umbrella|ombrello|is it raining|it'?s raining|sta piovendo|piove)\b/i, () => { say(pick([T("Drip, drip. Good thing I'm waterproof. Well, I am water.", "Plic, plic. Per fortuna sono impermeabile. Anzi, sono acqua.")]), null); }, true],
      [/\b(what|which) version|version (are|is) (you|goccio)|goccio version|che versione|quale versione/i, () => say(T("Goccio Beta 0.69.420-λ. Still learning, a drop at a time.", "Goccio Beta 0.69.420-λ. Sto ancora imparando, una goccia alla volta."), null, happy), true],
      [/\b(come (closer|here|nearer)|get closer|look at me|vieni (qui|qua|vicino)|avvicinati|più vicino)\b/i, () => { say(pick([T("Hello there.", "Ciao, eh."), T("Here I come!", "Arrivo!")]), null); setTimeout(() => { D.free(); D.leap(); }, 450); }, true],
      [/\b(boop|kiss|smooch|mwah|bacio|bacino|baciami)\b/i, () => { say(pick([T("Mwah!", "Muah!"), T("Boop!", "Bup!")]), null); setTimeout(() => { D.free(); D.boop(); }, 450); }, true],
      [/\b(cross[- ]?eyed|cross (your|ur|the) eyes|cross eyes|strabico|occhi storti|incrocia gli occhi)\b/i, () => { say(pick([T("Like this?", "Così?"), T("Now I can see my nose. I don't have a nose.", "Adesso vedo il mio naso. Non ho il naso.")]), null); setTimeout(() => { D.free(); D.crossEyes(1800); }, 450); }, true],
      [/\bhypno\w*|hypnoti[sz]e|mesmeri[sz]e|look into (my|your) eyes|ipno\w*|guardami negli occhi/i, () => { say(pick([T("Look into my eyes…", "Guardami negli occhi…"), T("You are getting sleepy…", "Stai diventando sonnolento…")]), null, curious);
        setTimeout(() => { closeTalk(); const g0 = $("gdrop"); if (g0) g0.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(() => { D.free(); D.hypno(); }, 900); }, 1100); }, true],
      [/\bmeditat\w*|\bzen\b|\bom+\b|\bnamaste\b|\bmedita\w*|calm (down|yourself)/i, () => { say(pick([T("Breathe in… breathe out…", "Inspira… espira…"), T("Finding my inner crema.", "Cerco la mia crema interiore.")]), null, smile);
        setTimeout(() => { closeTalk(); const g0 = $("gdrop"); if (g0) g0.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(() => { D.free(); D.meditate(); }, 900); }, 1100); }, true],
      [/\b(shake|shaking|tilt|tilting|motion|movement|scuot\w*|inclin\w*|movimento)\b/i, () => { if (window.__gdMotionOn) return say(T("I can already feel it: give your phone a shake.", "Lo sento già: dai una scossa al telefono."), null, happy);
          say(T("I can feel it when you tilt or shake your phone. Your phone will ask you first.", "Posso sentire quando inclini o scuoti il telefono. Il telefono te lo chiederà prima."), [{ t: T("Yes", "Sì"), ask: T("Want me to?", "Vuoi?"), f: () => { window.gdMotion && window.gdMotion(true); say(T("Now tilt your phone. Or shake it!", "Ora inclina il telefono. O scuotilo!"), null, happy); } }], curious); }],
      // his laser: ask for it and he zaps the + (or −) in the top bar or a footer arrow; he doesn't draw on the page
      [/\blasers?\b|laser eyes|occhi laser|(destroy|burn|zap|kill|blast|delete) (the |your |that )?beta|(distruggi|brucia) (la |il )?beta/i, () => { const q0 = lastQ || "";
        say(pick([T("Watch this.", "Guarda qui."), T("Pew.", "Pew.")]), null, smile);
        setTimeout(() => { closeTalk(); const g0 = $("gdrop"); if (g0) g0.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(() => { D.free(); D.laserPoke(); }, 900); }, 900); }, true],
      [/\b(rol+(y|ie)[ -]?pol+(y|ie)|somersault|forward roll|tumble|capriol\w*|fai una capriola)\b/i, () => { say(pick([T("I'll stay put, thanks. Ask me about coffee instead.", "Resto fermo, grazie. Chiedimi del caffè, piuttosto."), T("Not my thing any more. What are you brewing?", "Non fa più per me. Cosa prepari?")]), null); }, true],
      [/\broll\b|rolling|rotola|rotolare|fai una rotolata/i, () => { say(pick([T("I'll stay put, thanks. Ask me about coffee instead.", "Resto fermo, grazie. Chiedimi del caffè, piuttosto."), T("Not my thing any more. What are you brewing?", "Non fa più per me. Cosa prepari?")]), null); }, true],
      [/back ?flip|somersault|do a flip|capriola|salto (mortale|all'indietro)/i, () => { say(pick([T("I'll stay put, thanks. Ask me about coffee instead.", "Resto fermo, grazie. Chiedimi del caffè, piuttosto."), T("Not my thing any more. What are you brewing?", "Non fa più per me. Cosa prepari?")]), null); }, true],
      [/\bspin\b|twirl|giravolta|gira su te stesso/i, () => { say(pick([T("I'll stay put, thanks. Ask me about coffee instead.", "Resto fermo, grazie. Chiedimi del caffè, piuttosto."), T("Not my thing any more. What are you brewing?", "Non fa più per me. Cosa prepari?")]), null); }, true],
      [/\b(jump|hop)\b|salta/i, () => { say(pick([T("I'll stay put, thanks. Ask me about coffee instead.", "Resto fermo, grazie. Chiedimi del caffè, piuttosto."), T("Not my thing any more. What are you brewing?", "Non fa più per me. Cosa prepari?")]), null); }, true],
      [/meaning of life|meaning of it all|why are we here|senso della vita|significato della vita/i, () => say(T("42, obviously. Or a really good cup of coffee, shared with someone you like. I'm a drop, I'm biased.", "42, ovvio. Oppure una tazza di caffè buonissimo, con qualcuno a cui vuoi bene. Sono una goccia, sono di parte."), null, happy)],
      [/\b(what time is it|what'?s the time|the time now|tell me the time|time is it)\b|che ore sono|che ora è/i, () => { const d = new Date(), h = d.getHours(), t = d.toLocaleTimeString(LANG === "it" ? "it-IT" : "en-GB", { hour: "2-digit", minute: "2-digit" });
        // what that hour means for coffee, and how Goccio feels about it
        const [en, it, mood] = h < 5 ? [pick(["Shouldn't you be asleep? I'll keep the kettle off.", "Very late, or very early? Either way, maybe decaf."]), pick(["Non dovresti dormire? Il bollitore resta spento.", "Molto tardi o molto presto? In ogni caso, forse decaffeinato."]), D.sleepy]
          : h < 8 ? ["Early bird! Perfect time for a first cup.", "Mattiniero! Il momento perfetto per il primo caffè.", D.yawn]
          : h < 11 ? ["Prime coffee time. What are we brewing?", "L'ora d'oro del caffè. Cosa prepariamo?", happy]
          : h < 12 ? ["Late morning: second cup time?", "Tarda mattinata: ora del secondo caffè?", smile]
          : h < 14 ? ["Lunchtime. An espresso after eating?", "Ora di pranzo. Un espresso dopo mangiato?", smile]
          : h < 16 ? ["Last call for caffeine if you want to sleep well tonight.", "Ultima chiamata per la caffeina, se stanotte vuoi dormire bene.", hmm]
          : h < 19 ? ["Afternoon slump? A decaf keeps the ritual without the sleepless night.", "Calo del pomeriggio? Un decaffeinato tiene il rito senza la notte in bianco.", curious]
          : h < 23 ? ["Evening. Decaf time, if anything.", "Sera. Ora del decaffeinato, semmai.", D.yawn]
          : [pick(["Nearly bedtime. I'm already yawning.", "Late! Sweet dreams, coffee tomorrow."]), pick(["Quasi ora di dormire. Io sbadiglio già.", "Tardi! Sogni d'oro, caffè domani."]), D.sleepy];
        say(T(`It's ${t}. ${en}`, `Sono le ${t}. ${it}`), null, mood); }],
      [/weather|raining|is it (cold|hot|warm|sunny)|cold outside|hot outside|meteo|che tempo|piove/i, () => weather(lastQ)],
      [/what (does|is) (the word |the name )?goccio mean|what does your name mean|meaning of (goccio|your name)|why (is it |are you )?called goccio|cosa (vuol dire|significa) goccio|perch[eé] (ti chiami|si chiama) goccio|^(hey |hi |ciao )?goccio[!?.]*$/i, () => say(T("Goccio is Italian for a nip: a small splash of something to drink, like when an Italian asks for 'un goccio di vino'. Not a drop: that's 'goccia'. That's me, a nip of coffee: I'm Goccio!", "Goccio vuol dire un sorso, un pochino da bere, come in 'un goccio di vino'. Non una goccia: quella è un'altra parola. Sono io, un goccio di caffè: mi chiamo Goccio!"), null, happy)],
      [/what('?s| is) goccio|what (does|can) goccio do|cos'?[eè] goccio|a cosa serv[ei](?: goccio)?\b|what can you do|what do you do\b|cosa (?:sai|puoi) fare|^come funzion[ai]\??$|come funziona goccio/i, () => say(T("Goccio finds new specialty coffees every day, from hundreds of roasters, and gives each one the right recipe for your brewer and grinder. 'Goccio' is Italian for a nip, a small splash of something to drink, and that's me: ask me anything about coffee.", "Goccio trova ogni giorno caffè specialty nuovi, da centinaia di torrefazioni, e dà a ognuno la ricetta giusta per il tuo metodo e il tuo macinino. 'Goccio' vuol dire un sorso, un pochino da bere, e sono io: chiedimi qualsiasi cosa sul caffè."), null, happy)],
      [/who are you|what are you|your name\b|chi sei|come ti chiami/i, () => say(nick ? T(`I'm Goccio, but to you I'm ${nick}. I live on this page and keep an eye on the recipes${name ? ", " + name : ""}.`, `Sono Goccio, ma per te sono ${nick}. Vivo su questa pagina e tengo d'occhio le ricette${name ? ", " + name : ""}.`) : T(`I'm Goccio, the drop. I live on this page and keep an eye on the recipes${name ? ", " + name : ""}.`, `Sono Goccio, la goccia. Vivo su questa pagina e tengo d'occhio le ricette${name ? ", " + name : ""}.`), null, happy)],
      [/dance|music|balla|musica/i, () => { say(pick([T("I'll stay put, thanks. Ask me about coffee instead.", "Resto fermo, grazie. Chiedimi del caffè, piuttosto."), T("Not my thing any more. What are you brewing?", "Non fa più per me. Cosa prepari?")]), null); }, true],
      [/joke|make me laugh|funny|barzellett|fammi ridere/i, () => say(pick([T("What's a drop's favourite music? Drip-hop.", "Qual è la musica preferita di una goccia? Il drip-hop."),
        T("Why did the coffee file a police report? It got mugged.", "Perché il caffè è andato dalla polizia? L'hanno derubato della tazza."), T("I'd tell you a decaf joke, but it has no kick.", "Ti direi una barzelletta sul decaffeinato, ma non ha la carica.")]), null, happy)],
      [/thank|grazie|cheers|\bta\b/i, () => { sinceAsk = -1; say(T(`Any time${name ? ", " + name : ""}. Brew something good!`, `Quando vuoi${name ? ", " + name : ""}. Fatti un buon caffè!`), null, happy); }],   // no small-talk question straight after a thank-you
      // the list itself
      [/(which|what) coffee should i (buy|try|get|drink|order)|what should i (try|buy|drink|get|order)|which (bag|beans?) should i|che caff[eè] (compro|provo|prendo)/i, () => say(T("Let's find yours. What do you like?", "Troviamo il tuo. Cosa ti piace?"), [
        { t: T("Fruity", "Fruttato"), q: T("Something fruity?", "Qualcosa di fruttato?") }, { t: T("Chocolatey", "Cioccolatoso"), q: T("Something chocolatey?", "Qualcosa al cioccolato?") },
        { t: T("Floral", "Floreale"), q: T("Something floral?", "Qualcosa di floreale?") }, { t: T("Nutty, caramel", "Nocciola, caramello"), q: T("Something caramel?", "Qualcosa al caramello?") }, { t: T("Surprise me", "Sorprendimi"), q: T("Surprise me", "Sorprendimi") }], curious)],
      // "something fruity?": a pick from the list whose notes fit that kind of taste
      [/\b(fruity|fruit|floral|flowery|chocolat\w*|cocoa|nutty|nuts|berry|berries|citrus|citrusy|tropical|juicy|boozy|winey|funky|caramel\w*)\b|fruttat|floreal|cioccolat|nocciol|agrum|tropical/i, () => {
        const FAM = [[/fruit|berr|juicy|frutt/i, "berry strawberry raspberry blueberry blackberry cherry plum peach apricot grape fig mango pineapple passion papaya apple pear lychee currant"],
          [/floral|flower|floreal/i, "jasmine rose floral lavender bergamot hibiscus elderflower orange blossom violet chamomile"], [/chocolat|cocoa|cioccolat/i, "chocolate cocoa cacao brownie fudge"],
          [/nut|nocciol/i, "hazelnut almond nut walnut pecan peanut marzipan praline"], [/citrus|agrum/i, "lemon lime orange grapefruit mandarin citrus tangerine yuzu bergamot"],
          [/tropical/i, "mango pineapple passion papaya guava coconut lychee banana"], [/boozy|winey|funky/i, "wine rum whisky boozy liqueur fermented funky winey brandy"], [/caramel/i, "caramel toffee butterscotch brown sugar honey maple molasses"]];
        const soft = /\b(?:don'?t|do not|doesn'?t|not a fan of|hate|no)\s+(?:like\s+|love\s+|want\s+|enjoy\s+)?(?:sour|acid\w*|tart|sharp|bright)|\bnot (?:too )?(?:sour|acidic|sharp|tart)|\blow[- ]acid|non (?:mi piace )?(?:l'?)?acid|non aspr/i.test(lastQ);
        if (/^(why|how|what (is|are|makes)|what's|perch|come mai|cosa rende)\b/i.test(lastQ) && !soft) return false;   // "why is it fruity?" wants an answer, not a coffee
        const f = FAM.find(([re]) => re.test(lastQ)); if (!f) return false; moreQ = lastQ; const keys = f[1].split(" ");
        // fruity without the sour (27/11/2026: "I don't like sour" got a Kenyan): naturals and honeys are sweet, jammy fruit
        const cs = coffees().filter((x) => { const n = notesOf(x).join(" ").toLowerCase(); return keys.some((k) => n.includes(k)) && (!soft || (/natural|honey|anaerob/i.test(String(x.process || "")) && !/kenya|rwanda|burundi/i.test(String(x.origin || "")) && !/lemon|lime|grapefruit|sour|tart/.test(n))); });
        if (soft && cs.length) { const r = pick(cs.slice(0, 300)), ns = notesOf(r);
          return say(T(`Fruity doesn't have to mean sour. A natural coffee, dried inside its cherry, tastes of sweet, jammy fruit like berries and stone fruit, not lemon. Try ${shownName(r)} from ${roasteryName(r.roaster)}${r.origin ? ", " + r.origin : ""}. ${tastesOf(ns)}`, `Fruttato non vuol dire aspro. Un caffè naturale, essiccato dentro la sua ciliegia, sa di frutta dolce e marmellata, come frutti di bosco e pesca, non di limone. Prova ${shownName(r)} di ${roasteryName(r.roaster)}${r.origin ? ", " + r.origin : ""}. Sa di ${andList(ns)}.`),
            [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(r); } }, T("Another one", "Un altro")], happy); }
        if (!cs.length) return say(T("Give me a second, the coffees are still on their way.", "Un attimo, i caffè stanno arrivando."));
        const r = pick(cs.slice(0, 300)), ns = notesOf(r);
        say(T(`Try ${shownName(r)} from ${roasteryName(r.roaster)}${r.origin ? ", " + r.origin : ""}. ${tastesOf(ns)}`, `Prova ${shownName(r)} di ${roasteryName(r.roaster)}${r.origin ? ", " + r.origin : ""}. Sa di ${andList(ns)}.`),
          [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(r); } }, T("Another one", "Un altro")], happy); }],
      [/^(?!.*\b(?:metodo|caffettiera|macinino|macinacaff[eè]|bollitore|bilancia)(?![a-zà-ÿ])).*(?:surprise|recommend|suggest|pick|choose|delicious|tasty|something good|what should i (try|buy|drink|get)|which coffee|consigli|sorprend|scegli|buono|quale caff)/i, () => { const fresh = /new|recent|latest|release|this week|today|nuov|ultim|recent/i.test(lastQ), pool = fresh ? newest().list : coffees(); if (!/^(another|one more|un altro|altro)\b/i.test(lastQ)) moreQ = "";
        let f0 = null; try { const w0 = readAsk(lastQ); if ([w0.tastes.length, w0.proc, w0.places.length, w0.lands.length, w0.decaf, w0.roast, w0.roasters.length, w0.max != null, w0.min != null].some(Boolean)) f0 = askScore(w0); } catch (e) {}   // "an anaerobic from a UK roaster under £20" (27/11/2026)
        const cs0 = pool.filter((x) => notesOf(x).length >= 2), cs = f0 ? cs0.map((x) => [f0(x), x]).filter(([v]) => v > 0).sort((a, b) => b[0] - a[0]).map(([, x]) => x).slice(0, 20) : cs0;
        if (!cs.length) return say(f0 ? T("I can't find one that fits all of that right now. Try loosening one thing, like the price or the process.", "Adesso non ne trovo uno che vada bene per tutto. Prova ad allentare qualcosa, come il prezzo o il processo.") : T("Give me a second, the coffees are still on their way.", "Un attimo, i caffè stanno arrivando."));
        const r = pick(cs.slice(0, 300)), ns = notesOf(r);
        say(T(`Try ${shownName(r)} from ${roasteryName(r.roaster)}${r.origin ? ", " + r.origin : ""}. ${tastesOf(ns)}`, `Prova ${shownName(r)} di ${roasteryName(r.roaster)}${r.origin ? ", " + r.origin : ""}. Sa di ${andList(ns)}.`),
          [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(r); } }, T("Another one", "Un altro")], happy); }],
      [/^(?:(?:so |and |ok |okay )?(?:what'?s|what is|whats|anything|any|got any|show me(?: the)?|what are(?: the)?|what came|what landed|what arrived)\b.{0,30}\b(?:new|newest|today|latest|recent|in)\b|(?:new|latest|recent|today'?s) (?:coffees?|arrivals?|ones?|drops?|beans?|bags?)\b|(?:new|today|latest|news|nuovi|novit[aà]|oggi|ultimi)[?!. ]*$|cosa c'?è di nuovo|(?:caff[eè] )?nuov[io]\b.{0,20}\b(?:oggi|ieri|caff)|novit[aà])/i, () => { const { day, list } = newest(); if (!list.length) return say(T("The list is still loading. Ask me again in a second.", "La lista sta ancora arrivando. Richiedimelo tra un attimo."));
        const r = pick(list.filter((x) => notesOf(x).length).concat(list).slice(0, 40)), ns = notesOf(r); lastCo = { r, at: Date.now() };
        say(T(`${list.length} new coffees came in ${dayWord(day)}. One I like: ${shownName(r)} from ${roasteryName(r.roaster)}${ns.length ? ", " + andList(ns) : ""}.`,
          `${list.length} caffè nuovi ${dayWord(day)}. Uno che mi piace: ${shownName(r)} di ${roasteryName(r.roaster)}${ns.length ? ", " + andList(ns) : ""}.`),
          [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(r); } }, T("Surprise me", "Sorprendimi")], happy); }],
      [/^(another|one more|un altro|altro)\b/i, () => ask(moreQ || T("Surprise me", "Sorprendimi"))],
      [/how many (coffees|roasters)|quanti (caff|torref)/i, () => { const cs = { length: window.__coN || coffees().length }, ro = window.__roN || new Set(coffees().map((r) => r.roaster)).size;
        say(T(`Right now I know ${cs.length.toLocaleString("en-GB")} coffees from ${ro.toLocaleString("en-GB")} roasters, and more arrive every day.`, `Adesso conosco ${cs.length.toLocaleString("it-IT", { useGrouping: "always" })} caffè di ${ro} torrefazioni, e ogni giorno ne arrivano altri.`), null, surprised); }],
      [/^(?!.*\b(italian|italiano|italia|italy)\b)(.*)(best coffee|favourite coffee|favorite coffee|caff[eè] migliore|caff[eè] preferito|il migliore)/i, () => say(T("There's no single best: it's the one you love. Tell me a flavour, like strawberry or chocolate, and I'll find coffees that taste of it.", "Non c'è un migliore: è quello che ami. Dimmi un sapore, tipo fragola o cioccolato, e ti trovo i caffè che lo ricordano."), null, smile)],
      // brewers
      // the basics: what coffee is, where the bean comes from, how it gets to the cup
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // two brewers compared: "V60 or Chemex?", "difference between AeroPress and French press"
      [/\b(vs\.?|versus|or|and|differen\w*|compare|compared|better|confronto|oppure|differenza|meglio)\b/i, () => { const bs = brewersIn(lastQ); if (bs.length < 2) return false; const [a, b] = bs;
        say(T(`${a[0]} is ${a[2]}. ${b[0]} is ${b[2]}. Pick the ${a[0]} for ${a[6]}, the ${b[0]} for ${b[6]}.`, `${a[0]}: ${a[3]}. ${b[0]}: ${b[3]}. Scegli ${a[0]} per ${a[7]}, ${b[0]} per ${b[7]}.`),
          [{ t: T(`Grind for ${a[0]}?`, `Macinatura per ${a[0]}?`), q: T(`What grind size for ${a[0]}?`, `Che macinatura per ${a[0]}?`) }, { t: T(`Grind for ${b[0]}?`, `Macinatura per ${b[0]}?`), q: T(`What grind size for ${b[0]}?`, `Che macinatura per ${b[0]}?`) }], smile); }],
      // the grind for one brewer
      [/\bgrind|macina|\bmicron|\bµm\b/i, () => { const bs = brewersIn(lastQ); if (/comandante|c40/i.test(lastQ)) return false; if (bs.length !== 1 || !/what|which|how|size|setting|for|per|che|quale|come/i.test(lastQ)) return false; const b = bs[0];
        say(T(`For ${b[0]}: ${b[4]}. That's a starting point: on Goccio, pick your coffee and your grinder and you get the exact setting. Then taste: sour means go finer, bitter means go coarser.`, `Per ${b[0]}: ${b[5]}. È un punto di partenza: su Goccio scegli il caffè e il tuo macinino e hai la regolazione esatta. Poi assaggia: aspro vuol dire più fine, amaro più grossa.`), null, smile); }],
      K0,
      K0,
      // "what's up?": something different each time
      [/scare me|\bboo\b|frighten me|spaventami|fammi paura/i, () => { say(T("You asked for it…", "L'hai voluto tu…"), null); setTimeout(() => { D.free(); D.boo(); }, 700); }, true],
      // drinks
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // coffee cocktails
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      [/(coffee|espresso|cold brew) (cocktails?|drinks? with alcohol|and (alcohol|booze|liquor|spirits))|cocktails? (with|using|made with) (coffee|espresso|cold brew)|cocktails? al caff[eè]|cocktail (con|col) (il )?caff[eè]|(boozy|alcoholic) coffee/i, () => say(T("Which coffee cocktail?", "Quale cocktail al caffè?"), [T("Espresso martini", "Espresso martini"), T("Irish coffee", "Irish coffee"), T("Espresso tonic", "Espresso tonic"), T("Carajillo", "Carajillo"), T("Caffè corretto", "Caffè corretto"), T("White Russian", "White Russian"), T("Coffee negroni", "Negroni al caffè")])],
      // a recipe: tiramisu with just eggs, mascarpone, Pavesini, sugar, coffee and cocoa
      K0,
      // sugar in coffee: a different answer each time, one of them a firm no
      [/^(?!.*(martini|cocktail|tiramis|liqueur|liquore|syrup|sciroppo))(.*)(sugar (in|into|with) (my |your |the |a )?(coffee|espresso|v60|cup|filter)|(add|put|use|take|have) sugar|sugar or no sugar|zucchero nel caff|(metto|mettere|mettete|metti|ci va) (lo )?zucchero|caff[eè] (con|senza) zucchero)/i, () => say(pick([
        T("Hell no. Not in a good coffee, anyway. Put the spoon down slowly and nobody gets hurt.", "Assolutamente no. Non in un buon caffè, almeno. Posa il cucchiaino piano piano e nessuno si fa male."),
        T("In a specialty coffee? Hell no. It's already sweet: sugar just hides the fruit you paid for.", "In uno specialty? Ma neanche per sogno. È già dolce di suo: lo zucchero copre solo la frutta che hai pagato."),
        T("Your cup, your rules. But try it black first: a well-brewed light roast is naturally sweet, and sugar covers the fruit and flowers. In a dark Italian espresso, half a teaspoon is tradition.", "La tazza è tua, decidi tu. Ma prima provalo amaro: un caffè chiaro fatto bene è dolce di suo, e lo zucchero copre frutta e fiori. In un espresso italiano scuro, mezzo cucchiaino è tradizione."),
        T("If your coffee needs sugar, it probably needs a better coffee. Tell me a flavour you like and I'll find one that's sweet on its own.", "Se il tuo caffè ha bisogno di zucchero, forse ha bisogno di un caffè migliore. Dimmi un sapore che ti piace e te ne trovo uno dolce di suo."),
      ]), null, smile)],
      // caffeine itself
      K0,
      // gear and technique
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // farm and roast
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // body and health, plainly
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // everyday
      K0,
      K0,
      K0,
      K0,
      K0,
      // Goccio the site
      K0,
      K0,
      K0,
      K0,
      K0,
      // Goccio itself
      K0,
      K0,
      K0,
      [/can you sing|sing (me )?a song|cantami|sai cantare/i, () => { say(T("La la la… that's all I've got.", "La la la… è tutto quello che so fare."), null); }, true],
      [/fun fact|tell me something|curiosit|dimmi una cosa/i, () => say(pick([T("Coffee cherries were probably eaten before they were brewed: Ethiopian traders mixed them with fat into energy balls.", "Le ciliegie del caffè probabilmente si mangiavano prima di essere preparate: i mercanti etiopi le mescolavano col grasso in palline energetiche."),
        T("Finland drinks the most coffee per person in the world, around 12 kg a year.", "La Finlandia beve più caffè a persona al mondo, circa 12 kg l'anno."), T("Coffee is the seed of a cherry, and the fruit, dried, makes a tea called cascara.", "Il caffè è il seme di una ciliegia, e il frutto, essiccato, diventa un infuso chiamato cascara."),
        T("The word 'coffee' comes, via Italian 'caffè' and Turkish 'kahve', from the Arabic 'qahwa'.", "La parola 'caffè' arriva, attraverso il turco 'kahve', dall'arabo 'qahwa'."), T("Espresso has less caffeine than a mug of filter: it's stronger per sip, but much smaller.", "L'espresso ha meno caffeina di una tazza di filtro: più forte a sorso, ma molto più piccolo.")]), [T("Tell me another fun fact", "Dimmi un'altra curiosità")], happy)],
      K0,
      K0,
      K0,
      [/(do you have|got any|show me|any|list|where are the) .*\bdecaf|\bdecaf (coffees|beans|options)\b|decaffeinat\w* (su goccio|ci sono)|(?:avete|hai|ci sono|c'[eè]|vendete|mostrami|fammi vedere|cerco|vorrei) .{0,20}\b(?:deca|decaffeinat\w*)\b/i, () => say(T("Yes! Plenty of roasters on Goccio sell decaf, many Swiss Water or sugarcane decafs that taste great.", "Sì! Tante torrefazioni su Goccio vendono decaffeinato, molti Swiss Water o da canna da zucchero, buonissimi."), [{ t: T("Show decaf coffees", "Mostra i decaffeinati"), f: () => { closeTalk(); search("decaf"); } }], smile)],
      // espresso kit
      // espresso kit
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      [/comandante|c40/i, () => { const bs = brewersIn(lastQ); if (!bs.length) return false; const b = bs[0], m = b[4].match(/(\d[\d,]*) to (\d[\d,]*) µm/); if (!m) return false;
        const lo = Math.round(+m[1].replace(",", "") / 30), hi = Math.round(+m[2].replace(",", "") / 30);
        say(T(`On a Comandante C40, start around ${lo} to ${hi} clicks for ${b[0]}, counting from fully closed. Then taste: sour, go finer; bitter, go coarser. Add your grinder on Goccio and every recipe gives you the exact setting for that coffee.`, `Su un Comandante C40, parti da circa ${lo}-${hi} scatti per ${b[0]}, contando da tutto chiuso. Poi assaggia: aspro, più fine; amaro, più grosso. Aggiungi il tuo macinino su Goccio e ogni ricetta ti dà l'impostazione esatta per quel caffè.`), null, smile); }],
      K0,
      K0,
      K0,
      K0,
      // technique words
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // drinks
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // body
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // coffees
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // roasting
      K0,
      K0,
      // off flavours
      K0,
      K0,
      K0,
      K0,
      K0,
      // trivia
      K0,
      K0,
      K0,
      // taste and food
      K0,
      K0,
      K0,
      K0,
      // Goccio itself
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // the site
      [/(under|below|less than|cheaper than|sotto i?|meno di)\s*[£€$]?\s*\d+/i, () => { if (/grinder|machine|kettle|scale|brewer|dripper|macinino|macchina|bilancia/i.test(lastQ)) return false; const m = lastQ.match(/(under|below|less than|cheaper than|sotto i?|meno di)\s*([£€$]?)\s*(\d+)/i); const n = m[3], c = m[2] || "£";
        say(T(`Plenty! Goccio's list can show you every coffee under ${c}${n} a bag.`, `Tanti! La lista di Goccio può mostrarti tutti i caffè sotto ${c}${n} a busta.`), [{ t: T("Show them", "Mostrali"), f: () => { closeTalk(); search(`under ${c}${n}`); } }], smile); }],
      K0,
      K0,
      K0,
      K0,
      // coffee and people: why we love it (or don't), what it does to us, the big habits
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // "is Italian coffee the best?": an ironic answer, a different one each time (the serious one is "why do Italians think so?")
      [/^(?!.*\bwhy\b)(?!.*perch[eé]).*((is|isn'?t|are) (the )?italian (coffee|espresso)s? (really |actually )?(the )?(best|better|number one|superior)|italian (coffee|espresso) (is )?(really |actually )?(the )?(best|better)|(best|greatest) (coffee|espresso) (in the world )?(is |comes from )?(italian|from italy|in italy)|italy (makes|has|does) (the )?best (coffee|espresso)|caff[eè] italiano (è |e'? )?(davvero )?(il )?(migliore|più buono)|(miglior|più buono).*caff[eè].*(italian|italia))/i, () => say(pick([
        T("Of course. Italy grows not a single coffee bean, roasts them very dark, adds a bit of Robusta, and still wins every argument. That's talent.", "Certo. L'Italia non coltiva nemmeno un chicco, li tosta scurissimi, ci aggiunge un po' di Robusta, e vince comunque ogni discussione. Questo è talento."),
        T("Absolutely, and I say that as a drop with an Italian name. Just don't tell Ethiopia, Colombia or Kenya, who actually grow the stuff.", "Assolutamente, e lo dico da goccia con un nome italiano. Basta non dirlo all'Etiopia, alla Colombia o al Kenya, che il caffè lo coltivano davvero."),
        T("Yes. Ask any Italian: they'll confirm it in two sips, standing at the bar, before you finish the question.", "Sì. Chiedilo a un italiano: te lo conferma in due sorsi, in piedi al bancone, prima che tu finisca la domanda."),
        T("The best? Obviously. Also the best pasta, the best mums and the best hand gestures. It's a long list and nothing on it is up for discussion.", "Il migliore? Ovvio. Anche la pasta migliore, le mamme migliori e i gesti migliori. La lista è lunga e niente è in discussione."),
        T("Italian espresso is the very best at being Italian espresso. A light washed Kenyan in a V60 would like a quiet word, though.", "L'espresso italiano è il migliore in assoluto a essere espresso italiano. Però un Kenya lavato chiaro nel V60 vorrebbe scambiarci due parole."),
        T("Definitely. Which is why the world's top coffee competitions are full of Italian winners. Wait, let me check that.", "Sicuramente. Infatti le grandi gare mondiali di caffè sono piene di vincitori italiani. Aspetta, fammi controllare."),
      ]), null, smile)],
      [/cappuccino (after|post|past) (lunch|dinner|a meal|11|eleven|noon|midday)|cappuccino in the (afternoon|evening)|cappuccino (dopo|di) (pranzo|cena|pomeriggio|sera)|cappuccino (alle|dopo le) (11|undici)/i, () => say(pick([
        T("Legally, yes. Socially, an Italian waiter will remember your face forever.", "Legalmente sì. Socialmente, un cameriere italiano si ricorderà la tua faccia per sempre."),
        T("You can. Somewhere in Italy a nonna will feel a sudden chill and not know why.", "Puoi. Da qualche parte in Italia una nonna sentirà un brivido improvviso senza sapere perché."),
        T("Of course, it's your stomach. In Italy milk after a meal is believed to ruin digestion, so expect a look. Order an espresso and blend in.", "Certo, lo stomaco è tuo. In Italia si crede che il latte dopo i pasti rovini la digestione, quindi aspettati un'occhiata. Ordina un espresso e mimetizzati."),
      ]), null, smile)],
      K0,
      K0,
      K0,
      K0,
      K0,
      [/(tastes?|is) (bad|off|wrong|weird|strange|horrible|awful|terrible|not (good|great|nice|right))|(does ?n'?o?t|does not|do ?n'?o?t) taste (good|right|nice|great)|something('?s| is) wrong with (my|the|this) (coffee|cup|brew)|(my|this) (coffee|cup|brew) is (bad|off|wrong|not good|horrible|awful)|non (è|e'?) buono|sa di (strano|cattivo)|fa schifo/i, () => say(T("Oh no. Let's fix it. What's it like?", "Oh no. Sistemiamolo. Com'è?"), [
        { t: T("Sour or sharp", "Aspro o pungente"), q: T("Why is it sour?", "Perché è aspro?") }, { t: T("Bitter or drying", "Amaro o che allappa"), q: T("Why is it bitter?", "Perché è amaro?") },
        { t: T("Weak or watery", "Debole o acquoso"), q: T("Why is it weak?", "Perché è acquoso?") }, { t: T("Too strong", "Troppo forte"), q: T("It's too strong", "È troppo forte") }, { t: T("Flat, no flavour", "Piatto, senza sapore"), q: T("Why is it flat?", "Perché è piatto?") }], hmm)],
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // too broad to answer well: Goccio asks back first, then answers what you meant
      [/(which|what|best) (brewer|dripper|brewing method|method)\b(?!.*(appreciat|taste the|tasting|clarity|clean))|brewer should|which (one|method) should i|quale (metodo|filtro)|che filtro|(?:quale|che) caffettiera|(?:metodo|caffettiera) (?:mi consigli|migliore|compro|prendo|scelgo)/i, () => {
        const A = (en, it) => () => say(T(en, it), [T("Which coffee should I try?", "Che caffè provo?")], smile);
        say(T("Happy to help. What do you like in a cup?", "Volentieri. Cosa ti piace in una tazza?"), [
          { t: T("Clean and bright", "Pulita e brillante"), a: A("A V60 or another paper pour-over: the paper holds back oils and fines, so you taste every note clearly. The Kalita Wave is the same idea but more forgiving.", "Una V60 o un altro pour-over con carta: la carta trattiene oli e particelle fini, così senti chiaramente ogni nota. La Kalita Wave è la stessa idea, ma più clemente.") },
          { t: T("Rich and full", "Ricca e corposa"), a: A("A French press: no paper, so the oils stay in and the cup is round and heavy. Pour it through a paper filter at the end if you want it rich but clean.", "Una french press: niente carta, quindi gli oli restano e la tazza è rotonda e piena. Se la versi attraverso un filtro di carta alla fine, resta ricca ma pulita.") },
          { t: T("Short and strong", "Corta e forte"), a: A("Espresso if you have a machine, a moka pot if you don't. An AeroPress with less water gets surprisingly close too.", "L'espresso se hai la macchina, la moka se non ce l'hai. Anche un'AeroPress con poca acqua ci va sorprendentemente vicino.") },
          { t: T("As easy as possible", "Il più facile possibile"), a: A("A Clever Dripper or a Hario Switch: put in coffee and water, wait, let it drain. Hard to get wrong, and the paper keeps it clean.", "Un Clever Dripper o una Hario Switch: metti caffè e acqua, aspetti, lasci scendere. Difficile sbagliare, e la carta lo tiene pulito.") }], happy); }],
      K0,
      K0,
      // technique
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      [/time (to go )?(to )?(bed|sleep)|bed ?time|go(ing)? to (bed|sleep)|should i (go to )?sleep|sleepy|tired|(ora|è ora) di (andare a )?(letto|dormire)|andare a letto|vado a letto|ho sonno/i, () => { const h = new Date().getHours(), t = new Date().toLocaleTimeString(LANG === "it" ? "it-IT" : "en-GB", { hour: "2-digit", minute: "2-digit" });
        say(h >= 22 || h < 5 ? pick([T(`It's ${t}. Yes, bed! And no more coffee tonight: caffeine stays with you for hours.`, `Sono le ${t}. Sì, a letto! E niente più caffè stasera: la caffeina resta in giro per ore.`), T(`${t}? Bed. I'll keep an eye on the beans. Sleep well.`, `Le ${t}? A letto. Ai chicchi ci penso io. Dormi bene.`)])
          : h >= 20 ? T(`It's ${t}: wind-down time. If you want a cup, make it decaf.`, `Sono le ${t}: è ora di rallentare. Se vuoi una tazza, che sia decaffeinato.`)
          : h < 12 ? T(`At ${t}? The day's only just started. Have a coffee instead.`, `Alle ${t}? La giornata è appena iniziata. Prenditi un caffè.`)
          : T(`At ${t}? Only for a coffee nap: drink a quick espresso, sleep 20 minutes, and wake as the caffeine kicks in.`, `Alle ${t}? Solo per un pisolino al caffè: un espresso veloce, 20 minuti di sonno, e ti svegli quando la caffeina fa effetto.`), null, () => { D.free(); (h >= 22 || h < 5 ? D.sleepy : D.smile)(); }); ctx = { t: "caffeine", at: Date.now() }; }],
      K0,
      K0,
      K0,
      // tasting
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // farming and trade
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // drinks and health
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      [/\b(taste|tastes|like|known for|sa di|sapore)\b/i, () => { const ql = norm(lastQ), o = Object.keys(ORIGIN_NOTES).find((k) => ql.includes(norm(k)) || (DEMONYM[k] && ql.includes(norm(DEMONYM[k]))));
        if (!o) return false; const ns = (ORIGIN_NOTES[o]._ || []).slice(0, 3), dm = DEMONYM[o] || o, w = ORIGIN_NOTES[o].washed, nat = ORIGIN_NOTES[o].natural;
        say(T(`${dm} coffees often taste of ${andList(ns)}${w && nat ? `. Washed ones lean to ${andList(w)}; naturals to ${andList(nat)}` : ""}. Every farm and roast is different, so look at each coffee's own notes.`,
          `I caffè di ${o} sanno spesso di ${andList(ns)}${w && nat ? `. I lavati tendono a ${andList(w)}; i naturali a ${andList(nat)}` : ""}. Ogni fattoria e tostatura è diversa: guarda le note di ogni caffè.`),
          [{ t: T("Show me", "Fammeli vedere"), f: () => { closeTalk(); search(o); } }], smile); }],
      // something wrong in the cup
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // brewing
      K0,
      K0,
      K0,
      K0,
      K0,
      [/how long (should|does|will) (it|a|an|the|my|brewing)|brew(ing)? time|total time|quanto (tempo|dura|deve durare)|tempo di estrazione/i, () => { if (/\b(plant|tree|live|lives|last|keep|keeps|stay|beans)\b|chicch|durano|fresc|conserv|sacchett|pianta/i.test(lastQ)) return false; const bs = brewersIn(lastQ);
        if (bs.length) { const b = bs[0], t = BREW_T[b[0]]; return say(T(`${b[0]}: ${t[0]}. Much faster than that: grind finer. Much slower: grind coarser.`, `${b[0]}: ${t[1]}. Molto più veloce: macina più fine. Molto più lento: più grossa.`), null, smile); }
        say(T("Depends on the brewer. Which one are you using?", "Dipende dal metodo. Quale usi?"), ["V60", "Chemex", "AeroPress", T("French press", "French press"), T("Moka pot", "Moka"), "Espresso"].map((n) => ({ t: n, q: T(`How long should a ${n} take?`, `Quanto deve durare ${n}?`) })), curious); }],
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      // the beans
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
      K0,
    ];
    // the weather where you are: your location (the browser asks you first), then today's from Open-Meteo, the town's name from BigDataCloud
    const WX = { 0: ["clear", "sereno"], 1: ["mostly clear", "quasi sereno"], 2: ["partly cloudy", "poco nuvoloso"], 3: ["cloudy", "nuvoloso"], 45: ["foggy", "nebbia"], 48: ["foggy", "nebbia"],
      51: ["drizzly", "pioviggine"], 53: ["drizzly", "pioviggine"], 55: ["drizzly", "pioviggine"], 61: ["raining a little", "pioggia leggera"], 63: ["raining", "pioggia"], 65: ["pouring", "pioggia forte"],
      71: ["snowing a little", "un po' di neve"], 73: ["snowing", "neve"], 75: ["snowing hard", "neve forte"], 80: ["showery", "rovesci"], 81: ["showery", "rovesci"], 82: ["stormy showers", "rovesci forti"], 95: ["thundery", "temporale"], 96: ["thundery", "temporale"], 99: ["thundery", "temporale"] };
    // the weather: where you are if the phone shares it, or a town you name ("weather in Rome"), or the last town you told me.
    // If location is off (common on iPhones: Safari's own setting), it says how to turn it on and asks for your town instead
    let wantCity = false, wantRo = null; const CITY_KEY = "v60.gdCity";   /* wantRo (03/12/2026): a bag read without its roaster, waiting to be told who roasted it */
    const wxReport = async (la, lo, placeIn) => {
      const [w, g] = await Promise.all([fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,weather_code,is_day&timezone=auto`).then((r) => r.json()),
        placeIn ? Promise.resolve({}) : fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${la}&longitude=${lo}&localityLanguage=${LANG === "it" ? "it" : "en"}`).then((r) => r.json()).catch(() => ({}))]);
      const c = w && w.current; if (!c) throw 0; const t = Math.round(c.temperature_2m), wc = c.weather_code, day = c.is_day !== 0, d = (WX[wc] || ["", ""])[LANG === "it" ? 1 : 0], place = placeIn || g.city || g.locality || "";
          // react to it: storms, snow, rain, fog, frost, heat, a clear night, a sunny day
      const brolly = curious, brr = curious, phew = curious;   // the umbrella, cold and hot moves were taken out (25/11/2026): a plain look instead
      const [en, it, mood] = wc >= 95 ? ["A storm! Stay in and brew something good.", "Un temporale! Resta dentro e preparati qualcosa di buono.", brolly]
        : (wc >= 71 && wc <= 77) || wc === 85 || wc === 86 ? ["Snow! Warm your hands on a big mug of filter.", "Neve! Scaldati le mani con una bella tazza di filtro.", brr]
        : (wc >= 51 && wc <= 67) || (wc >= 80 && wc <= 82) ? ["Rainy. Perfect for a slow pour-over by the window.", "Piove. Perfetto per un pour-over lento vicino alla finestra.", brolly]
        : wc === 45 || wc === 48 ? ["Foggy. A bright, citrusy coffee to cut through it?", "Nebbia. Un caffè brillante e agrumato per bucarla?", curious]
        : t <= 3 ? ["Freezing! Hot coffee, both hands round the cup.", "Si gela! Caffè bollente, con tutte e due le mani attorno alla tazza.", brr]
        : t >= 24 ? ["Hot out there. Iced pour-over time: brew it straight onto ice.", "Fa caldo. È l'ora del pour-over freddo: versalo direttamente sul ghiaccio.", phew]
        : !day ? ["A quiet night. Decaf, maybe, and a good book.", "Una notte tranquilla. Un decaffeinato, magari, e un buon libro.", D.yawn]
        : wc <= 1 ? ["Sunny! Take your cup outside.", "Sole! Porta la tazza fuori.", happy]
        : t < 7 ? ["Cold out there. Hot coffee weather.", "Fa freddo. Tempo da caffè caldo.", brr]
        : t < 10 ? ["Chilly. Hot coffee weather.", "Fresco. Tempo da caffè caldo.", smile] : ["Good coffee weather.", "Tempo da caffè.", smile];
      say(T(`It's ${t}°C${d ? " and " + d : ""}${place ? " in " + place : " where you are"}. ${en}`, `Ci sono ${t}°C${d ? ", " + d : ""}${place ? " a " + place : " dove sei"}. ${it}`), null, mood); };
    const wxCity = async (name) => { wantCity = false; say(T(`Checking the sky over ${name}…`, `Guardo il cielo su ${name}…`), [], curious);
      try { const g = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=${LANG === "it" ? "it" : "en"}`).then((r) => r.json()); const p = g && g.results && g.results[0];
        if (!p) { wantCity = true; return say(T(`I couldn't find ${name} on my map. Try another spelling, or a bigger town nearby?`, `Non trovo ${name} sulla mia mappa. Prova a scriverlo diversamente, o una città vicina più grande?`), null, hmm); }
        try { localStorage.setItem(CITY_KEY, p.name); localStorage.removeItem("v60.gdSpot"); } catch (e) {}
        await wxReport(p.latitude.toFixed(2), p.longitude.toFixed(2), p.name); } catch (e) { say(T("I couldn't get the weather just now, sorry.", "Non riesco a vedere il meteo adesso, scusa."), null, hmm); } };
    const weather = (q) => { const m = String(q || "").match(/\b(?:in|at|for|a|ad|su)\s+([A-Za-zÀ-ÿ' .-]{2,40}?)\s*[?!.]*$/i), named = m && !/^(the )?(morning|afternoon|evening|night|weekend|moment|week|today|tomorrow|mattina|sera|notte)$/i.test(m[1].trim()) ? m[1].trim() : "";
      if (named) return wxCity(named);
      let last = ""; try { last = localStorage.getItem(CITY_KEY) || ""; } catch (e) {}
      const fresh = /\b(here|right now|where i am|my location|current location|i moved|update|new location|qui|dove sono|posizione attuale|aggiorna)\b/i.test(String(q || ""));
      let spot = null; try { spot = JSON.parse(localStorage.getItem("v60.gdSpot") || "null"); } catch (e) {}
      if (!fresh && spot && spot.la != null) { say(T("Let me look outside…", "Fammi guardare fuori…"), [], curious); return wxReport(spot.la, spot.lo).catch(() => say(T("I couldn't get the weather just now, sorry.", "Non riesco a vedere il meteo adesso, scusa."), null, hmm)); }
      if (!fresh && last) return wxCity(last);
      const noLoc = (code) => { if (last) return wxCity(last); wantCity = true;
        say(code === 1 ? T("Your phone isn't sharing its location with this site. Tell me your town and I'll check, or allow it: on iPhone, Settings, Privacy & Security, Location Services, Safari Websites, then 'While Using the App'.", "Il telefono non condivide la posizione con questo sito. Dimmi la tua città e controllo, oppure consentila: su iPhone, Impostazioni, Privacy e sicurezza, Localizzazione, Siti web di Safari, poi 'Mentre usi l'app'.")
          : T("I couldn't find where you are. Which town are you in?", "Non riesco a capire dove sei. In che città sei?"), null, curious); };
      // where you are, roughly, without asking the phone: the town Cloudflare sees the visit come from (no location pop-up, ever)
      say(T("Let me look outside…", "Fammi guardare fuori…"), [], curious);
      (async () => { try { const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 5000); const w = await (await fetch("/api/where", { signal: ctl.signal, cache: "no-store" })).json(); clearTimeout(tm);
          if (!w || w.la == null || w.lo == null) return noLoc(2);
          try { localStorage.setItem("v60.gdSpot", JSON.stringify({ la: String(w.la), lo: String(w.lo) })); localStorage.removeItem(CITY_KEY); } catch (e) {}
          await wxReport(String(w.la), String(w.lo), w.city || "");
        } catch (e) { noLoc(2); } })(); };
