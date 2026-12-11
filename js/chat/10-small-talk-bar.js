    let chatT = null, chatAnyN = 0;   // chatT: the question he last asked you, and when
    const chatSay = (en, it, next, pills, mood) => { chatT = next ? { k: next, at: Date.now() } : null; if (pills) nextPills = pills; return say(T(en, it), null, mood || happy) || true; };
    const P2 = (...xs) => xs[Math.floor(Math.random() * xs.length)];
    const brewPills = () => [[T("Find me a coffee", "Trovami un caffè"), T("Pick me one of today's new coffees", "Scegli uno dei caffè nuovi di oggi")], [T("My bags", "I miei sacchetti"), T("my bags", "i miei sacchetti")]];   /* (02/12/2026) facts only when asked */
    // what you said first
    const chatOpen = (q) => { const s0 = q.toLowerCase();
      if (/\b(bought|ordered|just got|got (a|my) new|new (grinder|brewer|kettle|scales?|machine|v60|aeropress|dripper)|treated myself|comprat\w*|ordinat\w*|nuov[oa] (macinino|bollitore|bilancia|macchina))\b/.test(s0)) { const [e, i] = P2(["Ooh, new kit! Which one did you go for?", "Ooh, attrezzatura nuova! Quale hai preso?"], ["Nice! Tell me everything: what did you get?", "Bello! Racconta: cosa hai preso?"], ["Love a new toy. What is it?", "Adoro i giocattoli nuovi. Cos'è?"]); return chatSay(e, i, "kit"); }
      if (/\b(best (cup|coffee|brew)|nailed it|so good|perfect\w*|amazing|delicious|incredible|loved (it|that)|buonissim\w*|perfett\w*|squisit\w*|venuto benissimo)\b/.test(s0)) { const [e, i] = P2(["That's what I like to hear! What was the coffee?", "Così mi piace! Che caffè era?"], ["Yes! Those cups are why we do this. Which coffee?", "Sì! È per tazze così che lo facciamo. Che caffè?"], ["Brilliant. What were you drinking?", "Grande. Cosa stavi bevendo?"]); return chatSay(e, i, "good"); }
      if (/\b(awful|terrible|horrible|disgusting|undrinkable|disaster|ruined|worst|down the (sink|drain)|didn'?t (work|turn out)|came out (bad|wrong|badly)|schifo|terribile|orribile|venuto male|imbevibile)\b/.test(s0)) { const [e, i] = P2(["Oh no. What was wrong with it: sour, bitter, or just flat?", "Oh no. Cos'aveva che non andava: acido, amaro o piatto?"], ["Ugh, sorry. It happens to everyone. Was it sour, bitter or weak?", "Uff, mi dispiace. Capita a tutti. Era acido, amaro o debole?"]); return chatSay(e, i, "bad", [[T("Sour", "Acido"), T("Why is my coffee sour?", "Perché il mio caffè è acido?")], [T("Bitter", "Amaro"), T("Why is my coffee bitter?", "Perché il mio caffè è amaro?")], [T("Weak", "Debole"), T("Why is my coffee weak?", "Perché il mio caffè è debole?")]], hmm); }
      if (/\b(tired|exhausted|sleepy|knackered|shattered|hungover|didn'?t sleep|long (day|night|week)|rough (day|night|morning)|monday|stanc\w*|che sonno|non ho dormito|giornataccia|luned[iì])(?![\wà-ÿ])/.test(s0)) { const [e, i] = P2(["Rough one? Coffee first, everything else after. What are you drinking today?", "Giornata dura? Prima il caffè, poi il resto. Cosa bevi oggi?"], ["I feel you. Well, as much as a drop can. Have you had a coffee yet?", "Ti capisco. Be', per quanto può una goccia. Hai già preso un caffè?"]); return chatSay(e, i, "drink", null, yawnOr()); }
      if (/\b(spilled|spilt|dropped|broke|smashed|cracked|rovesciat\w*|rott[oa]|cadut\w*)\b/.test(s0)) { const [e, i] = P2(["Oh no! Not the good stuff, I hope. What happened?", "Oh no! Spero non quello buono. Cos'è successo?"], ["Ouch. A moment of silence. What was it?", "Ahi. Un minuto di silenzio. Cos'era?"]); return chatSay(e, i, "story", null, surprised); }
      if (/\b(holiday|vacation|trip|travell?ing|going to|off to|flying to|weekend in|vacanz\w*|viaggi\w*|vado a|parto per)\b/.test(s0)) { const [e, i] = P2(["Lucky you! Taking coffee with you, or hunting for cafés there?", "Beato te! Ti porti il caffè o vai a caccia di caffetterie?"], ["Nice! Where to?", "Bello! Dove?"]); return chatSay(e, i, "trip"); }
      if (/\b(cold|freezing|raining|rainy|snow\w*|grey|miserable (out|weather)|fredd[oa]|piove|neve|gelo)\b/.test(s0)) return chatSay("Proper coffee weather, that. Something rich and warm today, or are you a bright-and-fruity person whatever the sky does?", "Tempo da caffè, questo. Oggi qualcosa di ricco e caldo, o sei da fruttato e vivace con qualsiasi cielo?", "taste");
      if (/\b(hot|boiling|heatwave|sunny|sweltering|cald[oa]|afa|sole)\b.{0,20}\b(today|out|outside|here|oggi|fuori|qui)\b|\b(so|too|troppo) (hot|cald[oa])\b/.test(s0)) return chatSay("Iced coffee weather! Do you ever brew over ice?", "Tempo da caffè freddo! Lo prepari mai sul ghiaccio?", "iced", [[T("How do I?", "Come si fa?"), T("How do I make iced pour-over?", "Come faccio il caffè filtro freddo?")], [T("Yes", "Sì"), T("Yes", "Sì")]]);
      if (/\b(i'?m|i am|sono)\b.{0,12}\b(at work|working|in the office|at my desk|al lavoro|in ufficio)\b|\boffice coffee\b/.test(s0)) return chatSay("Ah, the office. Is the coffee there any good, or are you smuggling your own in?", "Ah, l'ufficio. Il caffè lì è decente, o porti il tuo di nascosto?", "office");
      if (/\b(i'?m|i am|i live|sono|vivo|abito)\b.{0,8}\b(from|in|di|a)\b\s+[a-z]/.test(s0) && s0.split(/\s+/).length <= 8) return chatSay("Oh nice. What's the coffee like round there: any good roasters?", "Ah, bello. Com'è il caffè da quelle parti: ci sono buone torrefazioni?", "place");
      if (/\b(first (time|cup|brew|v60|pour-?over)|beginner|newbie|just start(ed|ing)|new to (this|coffee|brewing)|prima volta|principiante|ho appena iniziato)\b/.test(s0)) return chatSay("Welcome! Everyone starts somewhere, and it gets good fast. What have you got to brew with?", "Benvenuto! Tutti partono da qualche parte, e si migliora in fretta. Con cosa prepari?", "kit");
      if (/\b(bored|nothing to do|procrastinat\w*|annoiat\w*|mi annoio)\b/.test(s0)) return chatSay("Then you've come to the right drop. Want a strange coffee fact, or shall I find you something new to try?", "Allora sei dalla goccia giusta. Vuoi una curiosità strana sul caffè, o ti trovo qualcosa di nuovo da provare?", null, brewPills());
      if (/\b(you'?re (funny|great|cute|the best|sweet|clever|smart|nice|adorable)|i (like|love) you|good (drop|bot)|sei (simpatic\w*|carin\w*|bravo|un grande)|ti (voglio bene|adoro))\b/.test(s0)) { const [e, i] = P2(["Stop it, I'll evaporate. What are we drinking today?", "Smettila, che evaporo. Cosa beviamo oggi?"], ["You're not so bad yourself. What's in your cup?", "Anche tu non sei male. Cosa c'è nella tua tazza?"]); return chatSay(e, i, "drink"); }
      if (/\b(you'?re (useless|stupid|dumb|rubbish|wrong|annoying)|bad (drop|bot)|sei (inutile|stupid\w*|scars\w*))\b/.test(s0)) return chatSay("Fair. I'm one drop and I'm still learning. Tell me what you were after and I'll have another go?", "Ci sta. Sono una goccia sola e sto ancora imparando. Dimmi cosa cercavi e ci riprovo?", "retry", null, hmm);
      return null; };
    // a message of emoji alone ("😱😳😮‍💨" after a did-you-know got "I don't know", 29/11/2026): he reads the feeling and answers it
    const EMO = [
      [/😱|😳|🤯|😮|😲|🫢|😨|😧|😦|🙀|‼️|⁉️/u, [["I know! True, though.", "Lo so! Eppure è vero."], ["Right?! I had the same face. Well, the same drop.", "Vero?! Ho fatto la stessa faccia. Be', la stessa goccia."], ["That was my reaction too.", "È stata anche la mia reazione."]], "more", () => surprised],
      [/😂|🤣|😆|😄|😁|😹|😅/u, [["Ha! Glad that landed.", "Ah! Meno male che ha fatto ridere."], ["I'm here all week. ☕", "Sono qui tutta la settimana. ☕"], ["😄 I've got more where that came from.", "😄 Ne ho altre così."]], "more", () => happy],
      [/❤️|♥️|😍|🥰|😘|💕|💖|🫶|🤍|🧡|😻/u, [["Aww. Right back at you. ☺️", "Ooh. Anche a te. ☺️"], ["You'll make me evaporate.", "Così mi fai evaporare."], ["🫶 Now, what are we brewing?", "🫶 Allora, cosa prepariamo?"]], "brew", () => happy],
      [/😢|😭|🥲|😞|😔|💔|☹️|🙁|😿|🥺/u, [["Oh no. Bad cup, or bad day?", "Oh no. Tazza storta o giornata storta?"], ["Hey. Tell me what happened?", "Ehi. Mi dici cos'è successo?"]], "sad", () => hmm],
      [/😴|🥱|😮‍💨|😩|😫|🫠|😪|💤/u, [["That bad? Sounds like you need a coffee. Shall I pick you one?", "Così male? Mi sa che ti serve un caffè. Te ne scelgo uno?"], ["Long day? Kettle on, then we talk.", "Giornata lunga? Prima l'acqua sul fuoco, poi parliamo."]], "brew", () => yawnOr()],
      [/👍|👌|🙌|👏|💯|🔥|✅|🤝|💪|🫡|⭐|🌟/u, [["👍 Good. What's next?", "👍 Bene. E adesso?"], ["Cheers! Anything else on your mind?", "Grazie! C'è altro?"], ["🙌", "🙌"]], "brew", () => happy],
      [/🤔|🧐|😐|😑|🤨|😶|🫤|😕|❓|❔/u, [["Not convinced? Tell me which bit.", "Non sei convinto? Dimmi quale parte."], ["Hmm, go on: what doesn't add up?", "Mmm, dimmi: cosa non torna?"]], "ask-any", () => hmm],
      [/☕|🫖|🍵|🥛|🧋/u, [["Now you're talking. What's in the cup?", "Così si ragiona. Cosa c'è nella tazza?"], ["Coffee time! What are we brewing?", "Ora del caffè! Cosa prepariamo?"]], "drink", () => happy],
      [/😡|🤬|😤|😠|👎|💢/u, [["Fair. What did I get wrong?", "Ci sta. Cos'ho sbagliato?"], ["Okay, that's on me. Tell me what you were after?", "Ok, colpa mia. Mi dici cosa cercavi?"]], "retry", () => hmm],
      [/🤢|🤮|😖|😣|🥴|😬|😵/u, [["That bad? Sour, bitter, or something stranger?", "Così male? Acido, amaro o qualcosa di più strano?"]], "bad", () => hmm],
      [/👋|🤗|🙋/u, [["👋 Hello! What are we brewing?", "👋 Ciao! Cosa prepariamo?"], ["Hey you! Good to see you.", "Ehi! Che bello vederti."]], "drink", () => happy],
      [/🙏|🤲/u, [["Any time!", "Quando vuoi!"], ["Happy to help. Brew well!", "Felice di aiutarti. Buon caffè!"]], null, () => happy],
      [/🎉|🥳|🎂|🍾|🥂|🎊/u, [["🎉 What are we celebrating?", "🎉 Cosa festeggiamo?"], ["A party! I'll bring the coffee. What's the occasion?", "Una festa! Il caffè lo porto io. Che si festeggia?"]], "party", () => happy],
      [/😎|😉|😏|🤓|😜|😝|🤪|🙃/u, [["😏 I see you. What are you up to?", "😏 Ti vedo. Cosa combini?"], ["Smooth. Like a good washed Colombian.", "Morbido. Come un buon colombiano lavato."]], "ask-any", () => curious]];
    const emojiTalk = (q) => { if (/[\p{L}\p{N}]/u.test(q) || !/\p{Extended_Pictographic}/u.test(q) || q.startsWith("__")) return null;
      for (const [re, R, next, mood] of EMO) { if (!re.test(q)) continue; const [e, i] = R[Math.floor(Math.random() * R.length)];
        const pills = next === "more" ? [[T("Another one", "Un'altra"), T("Tell me a fun fact", "Una curiosità")], [T("Find me a coffee", "Trovami un caffè"), T("Pick me one of today's new coffees", "Scegli uno dei caffè nuovi di oggi")]] : next === "brew" ? brewPills() : next === "bad" ? [[T("Sour", "Acido"), T("Why is my coffee sour?", "Perché il mio caffè è acido?")], [T("Bitter", "Amaro"), T("Why is my coffee bitter?", "Perché il mio caffè è amaro?")]] : null;
        return chatSay(e, i, next === "ask-any" ? "any" : /^(drink|retry|bad|sad|party)$/.test(next || "") ? next : null, pills, mood()); }
      const [e, i] = P2(["I'll take that as a good sign.", "Lo prendo come un buon segno."], ["Ha! I speak a little emoji. ☕💧", "Ah! Un po' di emoji lo parlo. ☕💧"]); return chatSay(e, i, null, brewPills(), curious); };
    const yawnOr = () => (typeof D !== "undefined" && D && D.yawn && Math.random() < 0.5 ? () => D.yawn() : curious);
    // your answer to his question
    const chatOn = (q, early) => { const c = chatT; if (!c || Date.now() - c.at > 240000 || c.n > 1) { chatT = null; return null; }
      if (early && /^(drink|bad|retry)$/.test(c.k)) return null;   // these have better answers further on (a pick for what you drink, the fix for sour)
      chatT = null;
      const s0 = q.toLowerCase().trim(), short = q.trim().replace(/[.!?]+$/, ""), few = short.split(/\s+/).length <= 5, yes = /^(yes|yeah|yep|yup|sure|of course|always|s[iì]|certo|sempre)(?![\wà-ÿ])/.test(s0), no = /^(no|nope|nah|never|not really|not yet|mai|non ancora)\b/.test(s0);
      if (/\?\s*$/.test(s0) || /^(what|why|how|which|who|when|where|can|does|do|is|are|cosa|perch|come|quale|chi|quando|dove)\b/.test(s0)) return null;   // a question of your own: answered as one
      switch (c.k) {
        case "kit": return chatSay(few ? `Oh, the ${short}! Good choice. What's the first coffee going through it?` : "Oh, good choice. What's the first coffee going through it?", few ? `Ah, ${short}! Ottima scelta. Qual è il primo caffè che ci passa?` : "Ah, ottima scelta. Qual è il primo caffè che ci passa?", "first");
        case "first": return chatSay("Lovely. When you're ready, say “let's brew” and I'll time every pour with you.", "Bello. Quando sei pronto, di' «prepariamolo» e ti cronometro ogni versata.", null, [[T("Let's brew", "Prepariamolo"), T("Let's brew", "Prepariamolo")], [T("Find me a coffee", "Trovami un caffè"), T("Pick me one of today's new coffees", "Scegli uno dei caffè nuovi di oggi")]]);
        case "good": return chatSay(few ? `${short}, noted. Would you buy it again?` : "Sounds like a good one. Would you buy it again?", few ? `${short}, segnato. Lo ricompreresti?` : "Sembra buono davvero. Lo ricompreresti?", "again");
        case "again": return no ? chatSay("Fair. One great cup doesn't make a favourite. Shall I find you something in the same spirit?", "Ci sta. Una tazza ottima non fa un preferito. Ti trovo qualcosa dello stesso spirito?", null, brewPills()) : chatSay("That's how a favourite starts. Write down what you did so you can do it again: the journal keeps it for you.", "È così che nasce un preferito. Segnati cosa hai fatto per rifarlo: il diario lo tiene per te.");
        case "bad": return /sour|acid|sharp|acido|aspr/.test(s0) ? null : chatSay("Hmm. Tell me the brewer and roughly how long it took, and I'll tell you what I'd change first.", "Mmm. Dimmi il metodo e più o meno quanto ci ha messo, e ti dico cosa cambierei per primo.", "retry", null, hmm);
        case "drink": return no ? chatSay("Then that's the first job of the day. Want me to pick you one?", "Allora è il primo compito della giornata. Te ne scelgo uno?", null, brewPills()) : yes ? chatSay("Good. What was it?", "Bene. Cos'era?", "good") : chatSay(few ? `${short}. Good choice. How do you take it?` : "Good choice. How do you take it?", few ? `${short}. Ottima scelta. Come lo prendi?` : "Ottima scelta. Come lo prendi?", "how");
        case "how": return chatSay(P2("A person of taste. I'd have the same, if drops could drink.", "Respect. That's how it should be."), P2("Persona di gusto. Prenderei lo stesso, se le gocce potessero bere.", "Rispetto. Così si fa."), null);
        case "story": return chatSay("Oof. Well, the next one's on me. In spirit. Shall I find you a replacement?", "Uff. Be', il prossimo lo offro io. Moralmente. Te ne trovo uno in sostituzione?", null, brewPills());
        case "trip": return /caf|shop|hunt|find|explor|caccia|cerc|bar\b/.test(s0) ? chatSay("The best kind of sightseeing. Ask the first good barista where they drink on their day off: it never fails.", "Il turismo migliore. Chiedi al primo bravo barista dove va a bere nel giorno libero: non sbaglia mai.") : chatSay("Good plan. An AeroPress and a hand grinder fit in any bag, and you'll thank yourself on the first morning. Where are you off to?", "Buon piano. Un AeroPress e un macinino a mano stanno in qualsiasi borsa, e la prima mattina ti ringrazierai. Dove vai?", "place");
        case "place": return chatSay(few ? `${short}! I'd love to see it. I'm told the view from a cup is limited. Want me to look for roasters near you?` : "I'd love to see it. I'm told the view from a cup is limited. Want me to look for roasters near you?", few ? `${short}! Mi piacerebbe vederlo. Dicono che la vista da una tazza sia limitata. Vuoi che cerchi torrefazioni vicino a te?` : "Mi piacerebbe vederlo. Dicono che la vista da una tazza sia limitata. Vuoi che cerchi torrefazioni vicino a te?", null, [[T("Near me", "Vicino a me"), T("Roasters near me", "Torrefazioni vicino a me")], [T("No thanks", "No grazie"), T("No thanks", "No grazie")]]);
        case "taste": return chatSay("A person who knows what they like. Shall I find you one of those from today's new coffees?", "Una persona che sa cosa le piace. Te ne trovo uno così tra i nuovi di oggi?", null, brewPills());
        case "iced": return yes ? chatSay("Then you know the trick: brew stronger, because the ice finishes the job. What do you put through it?", "Allora conosci il trucco: più concentrato, perché il ghiaccio fa il resto. Che caffè usi?", "good") : chatSay("Try it once: a touch more coffee, and 40% of the water swapped for ice in the cup. It keeps all the fruit.", "Provalo una volta: un filo di caffè in più, e il 40% dell'acqua sostituito dal ghiaccio in tazza. Tiene tutta la frutta.");
        case "office": return chatSay("That's the spirit. A hand grinder and an AeroPress in the desk drawer changes a whole working week.", "Così si fa. Un macinino a mano e un AeroPress nel cassetto cambiano un'intera settimana di lavoro.");
        case "retry": return null;
        case "sad": return /\b(sour|bitter|weak|burnt|acido|amaro)\b/.test(s0) ? null : chatSay(P2("Ah, that's rough. A good cup won't fix it, but it won't hurt either. Shall I pick you one?", "Sorry to hear it. I'm only a drop, but I'm a good listener, and I know a coffee for most moods. Want one?"), P2("Ah, brutta storia. Una buona tazza non risolve, ma male non fa. Te ne scelgo una?", "Mi dispiace. Sono solo una goccia, ma ascolto bene, e conosco un caffè per quasi ogni umore. Ne vuoi uno?"), null, brewPills(), hmm);
        case "party": return chatSay("Congratulations! That deserves something special in the cup. Shall I find you one?", "Congratulazioni! Merita qualcosa di speciale in tazza. Te ne trovo uno?", null, brewPills());
        case "any": return chatSay(P2("Ha, I like that. I'm better on coffee than on most things, mind.", "Fair enough! You've got me curious, but coffee is where I'm useful."), P2("Ah, mi piace. Però sul caffè me la cavo meglio che sul resto.", "Ci sta! Mi hai incuriosito, ma è sul caffè che sono utile."), null, brewPills(), curious);
      } return null; };
    // a remark that fits nothing (29/11/2026: "I want to try something new" got "I like where this is going. And then?"; "fix it"):
    // read for what it wants. Something new or different gets the most unusual coffee landed lately; anything else gets an honest
    // "not sure I follow" and the three things he can do, never a made-up "tell me more"
    const chatAny = (q0) => { const ql = String(q0 || lastQ || "").toLowerCase();
      if (/\b(new|different|unusual|exciting|adventurous|adventure|wild|crazy|weird|funky|rare|special|explore|experiment|change|bored of|tired of|sick of|same old|comfort zone|mix it up|branch out|nuov[oa]|divers[oa]|insolit[oa]|strano|particolare|cambiare)\b/.test(ql)
          && /\b(try|want|wanna|fancy|like|love|looking|explore|something|anything|coffee|bean|beans|brew|cup|provare|voglio|vorrei|cerco|qualcosa|caff[eè])(?![\wà-ÿ])/.test(ql)) {
        const d = goccioDrop();
        if (d) { lastCo = { r: d.r, at: Date.now() }; picked.add(d.r.url);
          say(T("Something new, then. ", "Allora qualcosa di nuovo. ") + d.text, [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(d.r); } }, { t: T("Brew it with me", "Preparalo con me"), f: () => gbStart(d.r) }, T("Another one", "Un altro")], happy); return true; } }
      nextPills = [[T("Find me a coffee", "Trovami un caffè"), T("Pick me one of today's new coffees", "Scegli uno dei caffè nuovi di oggi")], [T("Help me brew", "Aiutami a preparare"), T("let's brew", "prepariamo")], [T("Fix my coffee", "Sistema il mio caffè"), T("my coffee tastes bad", "il mio caffè non è buono")]];
      return say(pick([T("I'm not sure I follow. I can find you a coffee, brew one with you, or fix one that tastes off. Which?", "Non sono sicuro di aver capito. Posso trovarti un caffè, prepararne uno con te, o sistemarne uno che non ti convince. Cosa preferisci?"),
        T("Not sure what you mean there. Want a coffee picked, a brew talked through, or a cup fixed?", "Non ho capito bene. Vuoi che ti scelga un caffè, che ti guidi nella preparazione, o che sistemiamo una tazza?")]), null, curious) || true; };
    // not one it knows: it says so, never guesses
    // when it doesn't know, it says so plainly first, then a word in its own voice
    const DUNNO = [["I don't know, sorry. I'm a drop: I know coffee. Try asking me about yours.", "Non lo so, scusa. Sono una goccia: so di caffè. Chiedimi del tuo."],
      ["I don't know. Ask me something with beans in it?", "Non lo so. Chiedimi qualcosa con dei chicchi dentro?"],
      ["I don't know that one. Coffee, though, I can do.", "Questa non la so. Ma di caffè posso parlare."],
      ["I don't know, and I don't like to guess. Try a coffee question?", "Non lo so, e non mi piace tirare a indovinare. Una domanda sul caffè?"],
      ["I don't know. My brain is about 98% coffee, and that wasn't in it.", "Non lo so. Il mio cervello è caffè al 98%, e questa lì dentro non c'è."],
      ["I don't know, sorry. But I can tell you why your coffee's sour.", "Non lo so, scusa. Ma posso dirti perché il tuo caffè è aspro."],
      ["I don't know that one. Shall we talk about grinders instead?", "Questa non la so. Parliamo di macinini?"]];
    let dunnoLast = -1;
    /* (05/12/2026) no AI in the chat: a question its own rules can't answer gets "I don't know" (and is noted, words only, for Federico to teach it).
       Claude answered here from 01/12/2026 to 05/12/2026 */
    const dunno = () => dunnoRules();
    const dunnoRules = () => { missAt = Date.now(); learn(lastQ, "dunno"); if (thinkNext) thinkNext.pre = "";   /* "Good question!" then "no idea" reads wrong: just say it doesn't know */ if (Math.random() < 0.3 && !(lastMine && lastMine._vibed)) react("❓", 900);   /* now and then, not every time */ let i; do { i = Math.floor(Math.random() * DUNNO.length); } while (i === dunnoLast && DUNNO.length > 1); dunnoLast = i; const hook = !/\?\s*$/.test(T(DUNNO[i][0], DUNNO[i][1])) && Math.random() < 0.6 && typeof shelf !== "undefined" && shelf.some((r) => r.just_in);
      say(T(DUNNO[i][0], DUNNO[i][1]), hook ? [{ t: T("Pick one", "Scegline uno"), ask: (new Date().getHours() >= 21 || new Date().getHours() < 4) ? T("Shall I pick you one for tomorrow morning instead?", "Vuoi che te ne scelga uno per domattina?") : T("Shall I pick you one of today's new coffees instead?", "Vuoi che ti scelga uno dei caffè nuovi di oggi?"), f: () => pickNew(false) }] : null, Math.random() < 0.5 ? hmm : curious); };
    $("gdGo").onclick = () => ask(inEl.value);
    /* (09/12/2026) type first: the home search hands Goccio what a bag says, and he starts the brew with it */
    window.__askGoccio = (q) => { openTalk(true); setTimeout(() => ask(q), 0); };
    { const mic = $("gdMic"), Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (mic && Rec) { mic.hidden = false; let rec = null;
        /* (05/12/2026) "On the iPhone it types what I say twice, and the second time it doesn't hear me": Safari's continuous listening hands
           back the same words again as new results, and a stop it never ends left the mic stuck. On an iPhone it listens for one go (it ends at
           the pause), a repeated or growing piece replaces the one before, and a stop that doesn't end within a second is ended by hand */
        const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        let finish = null;
        mic.onclick = () => { if (rec) { const r1 = rec; try { r1.stop(); } catch (e) {} setTimeout(() => { if (rec === r1) { try { r1.abort(); } catch (e) {} if (finish) finish(); } }, 1200); return; }
          try { rec = new Rec(); rec.lang = LANG === "it" ? "it-IT" : "en-GB"; rec.interimResults = true; rec.continuous = !IOS; rec.maxAlternatives = 5; }   /* five guesses a phrase: the one with the most coffee in it wins */ catch (e) { rec = null; return; }
          /* (02/12/2026) "I say and it types?": the mic types into the box as you speak and keeps listening through pauses; tap it again to stop,
             then read it, fix a word if it misheard, and send with the arrow. Words added to what's already typed */
          mic.classList.add("on"); const pre = inEl.value.trim() ? inEl.value.trim() + " " : ""; inEl.placeholder = T("Listening… tap the mic to stop", "Ti ascolto… tocca il microfono per fermare"); D.curious(); let heard = "", sent = false;
          const send = () => { if (sent) return; sent = true; const t = (pre + heard).replace(/\s+/g, " ").trim(); inEl.value = t; inEl.placeholder = T("Ask Goccio about coffee", "Chiedi a Goccio del caffè"); if (t) { try { inEl.focus({ preventScroll: true }); inEl.setSelectionRange(inEl.value.length, inEl.value.length); } catch (er) {} } };
          // everything said so far, the finished parts and the one still being heard; sent once a part is finished
          rec.onresult = (e) => { const parts = []; let now = ""; const norm = (x) => String(x).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").replace(/\s+/g, " ").trim();
            for (let i = 0; i < e.results.length; i++) { const r0 = e.results[i];
              if (r0.isFinal) { let best = null; for (let j = 0; j < r0.length; j++) { const f = hearFix(r0[j].transcript), sc = f.hits - j * 0.01; if (!best || sc > best.sc) best = { sc, t: f.text }; } const t = (best ? best.t : r0[0].transcript).trim();
                const last = parts[parts.length - 1], a0 = norm(t), b0 = last != null ? norm(last) : "";
                if (last != null && (a0 === b0 || a0.startsWith(b0))) parts[parts.length - 1] = t; else if (last != null && b0.startsWith(a0)) {} else parts.push(t); }   // the same words again, or the same and more: one piece
              else now = r0[0].transcript; }
            let fin = parts.join(" ") + " "; if (now && parts.length && norm(now).startsWith(norm(parts[parts.length - 1]))) { parts.pop(); fin = parts.join(" ") + " "; }
            heard = (fin + now).replace(/\s+/g, " "); inEl.value = (pre + heard).trim(); };
          rec.onerror = (e) => { if (e.error === "aborted") return; if (e.error === "no-speech" && heard) return;
            sayNow(e.error === "not-allowed" || e.error === "service-not-allowed" ? T("I need the microphone for that: allow it for this site (on an iPhone, Siri and Dictation need to be on). You can type instead.", "Mi serve il microfono: permettilo per questo sito (su iPhone servono Siri e Dettatura attivi). Puoi anche scrivere.")
              : e.error === "network" ? T("I can't hear you without a connection. Type it instead?", "Senza connessione non ti sento. Scrivilo?") : T("I didn't catch that. Try again or type it?", "Non ho capito. Riprova o scrivilo?"), null, hmm); };
          const me = rec; finish = () => { if (rec !== me) return; finish = null; mic.classList.remove("on"); rec = null; send(); gdWords(); };
          rec.onend = () => { if (rec === me && finish) finish(); };   // a late end from an earlier go never ends this one   // stopped before a part was finished (Safari often does): what was heard is sent
          try { rec.start(); } catch (e) { mic.classList.remove("on"); rec = null; } }; } }
    inEl.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ask(inEl.value); } if (e.key === "Escape") closeTalk(); });
    // the bubble lives over the drop; asked from the top bar it docks under the bar instead, wherever you are on the page
    const home = talkEl.parentNode, dock = document.createElement("div"); dock.className = "wb-sign gd-dock"; document.body.appendChild(dock);
    // on a phone, where the top bar is just its pills, the docked bubble spans exactly from the search pill's left edge to the +'s right edge
    const fitDock = () => { const a = document.querySelector(".top .ask-box"), p = $("toolsBtn"); if (!a || !p) return; const ar = a.getBoundingClientRect(), pr0 = p.getBoundingClientRect(), g0 = $("askGoccio"), gr0 = g0 && g0.offsetWidth && !g0.classList.contains("ag-gone") && !g0.classList.contains("ag-hero") ? g0.getBoundingClientRect() : null,
        /* (02/12/2026, bug sweep) the + is gone from the bar, and the chat hung from it: on a computer it opened off the left of the screen, the page dimmed and nothing to see. It hangs from the little Goccio when he's there, else from the bar's right edge */
        pr = pr0.width ? pr0 : gr0 && gr0.right <= innerWidth ? gr0 : { right: Math.max(ar.right, innerWidth - 12), left: innerWidth - 55 };
      const wide = ar.left < 40; dock.classList.toggle("wide", wide); dock.classList.toggle("right", !wide); dock.style.setProperty("--dr", (innerWidth - pr.right) + "px"); { const g = $("askGoccio"); if (g && g.offsetWidth) { const gr = g.getBoundingClientRect(); dock.style.setProperty("--tip", (pr.right - (gr.left + gr.width / 2)) + "px"); } } if (wide) dock.style.setProperty("--dl", ar.left + "px");
      document.documentElement.style.setProperty("--gdw", wide ? (pr.right - ar.left).toFixed(1) + "px" : "340px"); };   // wider screens: it hangs from the right, under Goccio and the +. The big one's bubble is always as wide as the little one's
    addEventListener("resize", fitDock, { passive: true }); fitDock();
    // while the chat is open the page behind it dims and softens, so the conversation stands out; a tap on it closes the chat
    const scrim = document.createElement("div"); scrim.className = "gd-scrim"; document.body.appendChild(scrim);
    const dim = (on, top) => { if (window.__brewHereEl) on = false;   /* a brew in a coffee's card dims nothing and docks nothing: the page stays the page */
      document.documentElement.classList.toggle("gd-open", on); document.documentElement.classList.toggle("gd-docked", !!(on && top)); };
    const place = (top) => { const want = window.__brewHereEl || (top ? dock : home);   /* (06/12/2026) brewing in a coffee's own card: the sheet lives in that card */ if (talking) dim(true, top); if (top) fitDock(); if (talkEl.parentNode !== want) want.appendChild(talkEl); talkEl.classList.toggle("docked", !!top); };
    let openY = null, kbT = 0; const kb = () => { kbT = performance.now(); if (openY !== null) openY = scrollY; };
    // typing: the keyboard coming up (or going down) scrolls the page by itself, which isn't you scrolling away
    ["focusin", "focusout"].forEach((t) => talkEl.addEventListener(t, kb)); if (window.visualViewport) visualViewport.addEventListener("resize", kb);
    addEventListener("scroll", () => { if (!talking || openY === null) return;
      if (talkEl.contains(document.activeElement) || performance.now() - kbT < 1200) { openY = scrollY; return; }
      if (Math.abs(scrollY - openY) > 140 && !window.__brewHereEl && !document.documentElement.classList.contains("mini-home")) closeTalk(); }, { passive: true });   /* (11/12/2026) "click Recipe and the recipe sometimes vanishes": on the home page a recipe opened from a card no longer closes when the page moves under it (a trackpad's glide did it); the X and a tap outside close it */   /* a brew in a coffee's card stays open while the page scrolls */   // scroll away from an open chat: it closes and the page clears
    // phones: the chat is a full-screen sheet, like a messaging app: Goccio as the contact at the top, the box on the keyboard. Nothing behind it
    // can scroll or be tapped, so it never closes by accident; the X, Escape or a swipe down on its top closes it
    const fullMQ = matchMedia("(max-width: 640px)"), isFull = () => fullMQ.matches;
    let pinY = null;
    const pin = (on) => { const b = document.body.style, H = document.documentElement;
      if (on && pinY === null) { pinY = scrollY; b.position = "fixed"; b.top = -pinY + "px"; b.left = "0"; b.right = "0"; b.width = "100%"; }
      else if (!on && pinY !== null) { const y = pinY; pinY = null; b.position = b.top = b.left = b.right = b.width = ""; const sb = H.style.scrollBehavior; H.style.scrollBehavior = "auto"; scrollTo(0, y); H.style.scrollBehavior = sb; } };
    const fullFit = () => { if (!document.documentElement.classList.contains("gd-full")) { talkEl.style.top = ""; talkEl.style.height = ""; return; } const vv = window.visualViewport; if (vv) { talkEl.style.top = (vv.offsetTop + Math.max(0, scrollY)) + "px"; talkEl.style.height = vv.height + "px"; document.documentElement.classList.toggle("gd-kb", vv.height < innerHeight - 150); } toBottom(); };   /* gd-kb: the keyboard is up */   /* iPhone can still scroll the pinned page to show the box, and the sheet goes with it: the scroll is added back */
    // iPhone: as the keyboard comes up, Safari slides what you see down the page to show the box, and it doesn't always say when it
    // has finished (the last slide can come after its own events). So while you type, and for a moment after the keyboard comes or
    // goes, the sheet is checked against what you can see every frame and moved to match: it never ends up above the screen
    { const inF = $("gdIn"); let fr = 0, until = 0, lastK = "";
      const loop = () => { fr = 0; if (!document.documentElement.classList.contains("gd-full")) return; const vv = window.visualViewport;
        if (scrollY > 0 && document.body.style.position === "fixed") scrollTo(0, 0);   /* the page behind is pinned: any scroll iPhone gives it to show the box is taken back */
        if (vv) { const k = Math.round(vv.offsetTop) + "|" + Math.round(vv.height) + "|" + Math.round(scrollY); if (k !== lastK) { lastK = k; fullFit(); } }
        if (document.activeElement === inF || performance.now() < until) fr = requestAnimationFrame(loop); };
      window.gdFitWatch = (ms) => { until = Math.max(until, performance.now() + (ms || 1200)); if (!fr) fr = requestAnimationFrame(loop); };
      if (inF) { inF.addEventListener("focus", () => window.gdFitWatch(1800)); inF.addEventListener("blur", () => window.gdFitWatch(1400)); } }
    if (window.visualViewport) { visualViewport.addEventListener("resize", fullFit); visualViewport.addEventListener("scroll", fullFit); }
    addEventListener("scroll", () => { if (document.documentElement.classList.contains("gd-full")) { if (window.gdFitWatch) window.gdFitWatch(600); fullFit(); } }, { passive: true });
    const fullHead = () => { if (talkEl.querySelector(".gd-head")) return; const h = document.createElement("span"); h.className = "gd-head"; const sv = $("askGoccio") && $("askGoccio").querySelector("svg"); if (sv) { const c = sv.cloneNode(true); c.style.opacity = "";   /* its own names for its gradients: the button's copy is hidden now, and a hidden gradient paints nothing (01/12/2026) */
        c.querySelectorAll("[id]").forEach((e) => { const o = e.id, nw = "gh" + o; e.id = nw; c.querySelectorAll("*").forEach((x) => [...x.attributes].forEach((at) => { if (at.value.includes("#" + o + ")")) x.setAttribute(at.name, at.value.split("#" + o + ")").join("#" + nw + ")")); })); });
        h.appendChild(c); }
      h.insertAdjacentHTML("beforeend", `<button type="button" class="gh-new gh-bags" hidden></button>`);
      /* (02/12/2026) "put Goccio avatar in the middle and to the left move the Bags pill. Remove Goccio typed and Beta": only his face, centred */
      { const mid = document.createElement("span"); mid.className = "gh-mid"; [...h.querySelectorAll(":scope > svg")].forEach((x) => mid.appendChild(x)); h.prepend(mid); }
      talkEl.prepend(h);   /* (02/12/2026) "Show bags pill top right when in chat. Maybe remove New chat": the chat starts afresh by itself after 20 quiet minutes, and "new chat" typed still does it */
      window.__ghBags = () => { const bt = h.querySelector(".gh-bags"); if (!bt) return; const n = bags.filter((b) => b.left == null || b.left > 0).length; bt.hidden = !n; bt.innerHTML = T("Bags", "Sacchetti") + ` <span class="gh-cnt">(<i>${n}</i>)</span>`;   /* (02/12/2026) "space before and after the number, perfectly in the middle of the ( )" */ }; window.__ghBags();
      /* (02/12/2026) "add the chat pull down to close": drag the chat down by its top bar, like a sheet on iPhone. It follows the finger and
         fades a little; let go past a quarter of the screen, or with a quick flick, and it slides away and closes, otherwise it springs back */
      { let y0 = null, t0 = 0, dy = 0, on = false;
        const set = (y, anim) => { talkEl.style.setProperty("transition", anim ? "transform .28s cubic-bezier(.2,.8,.2,1), opacity .28s ease" : "none", "important");
          talkEl.style.setProperty("transform", y ? `translateY(${y}px)` : "", y ? "important" : ""); talkEl.style.setProperty("opacity", y ? String(Math.max(0.35, 1 - y / (innerHeight * 0.9))) : "", y ? "important" : ""); };
        const clear = () => { ["transition", "transform", "opacity"].forEach((p) => talkEl.style.removeProperty(p)); };
        h.addEventListener("touchstart", (e) => { if (e.touches.length !== 1 || e.target.closest("button")) return; y0 = e.touches[0].clientY; t0 = performance.now(); dy = 0; on = false; }, { passive: true });
        h.addEventListener("touchmove", (e) => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (!on && dy > 8) on = true; if (on) { e.preventDefault(); set(dy * (dy > innerHeight * 0.5 ? 0.9 : 1), false); } }, { passive: false });
        const end = () => { if (y0 == null) return; const v = dy / Math.max(1, performance.now() - t0); y0 = null; if (!on) return;
          if (dy > innerHeight * 0.25 || (v > 0.6 && dy > 40)) { set(innerHeight, true); setTimeout(() => { closeTalk(); clear(); }, 260); }
          else { set(0, true); setTimeout(clear, 300); } };
        h.addEventListener("touchend", end); h.addEventListener("touchcancel", end); }
      /* (05/12/2026) "remove the top part, Goccio and the X, leave the horizontal bar only": the bar is the close. Pulled down it closes as
         before; a tap on it (or a click, on a computer) closes it too, and Escape anywhere */
      { let moved = false; h.addEventListener("touchmove", () => { moved = true; }, { passive: true }); h.addEventListener("touchstart", () => { moved = false; }, { passive: true });
        h.addEventListener("click", (e) => { if (moved || e.target.closest("button")) return; closeTalk(); });
        h.setAttribute("role", "button"); h.setAttribute("aria-label", T("Close", "Chiudi")); h.tabIndex = 0; h.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); closeTalk(); } });
        document.addEventListener("keydown", (e) => { if (e.key === "Escape" && talking) closeTalk(); }); }
      // a fresh start: the messages go, and Goccio says hello again (a pill with words, so it never reads as a second close)
      window.__newChat = (quiet) => { sayGen++; finishTyping(); msgs = []; saveChat(); sayEl.textContent = ""; chipsEl.textContent = ""; pendingYes = null; ctx = null; replyTo = null; lastMine = null; gbs = null; whichCo = null; try { gbStop(); } catch (e) {} if (!quiet) hello(); };
      h.querySelector(".gh-bags").addEventListener("click", () => bagList());
      /* the old 70 px swipe that shut the chat at once is gone: the pull above follows the finger (02/12/2026) */ };
    /* (11/12/2026) "chat x is moving at open, keep in position. Chat perfectly aligned to top bar too": the X takes the G pill's exact place from
       the first frame (inline, so no later rule moves it), and the first bubble's top lines up with the search pill's */
    const pinX = () => { const g = $("askGoccio"), q = $("askIn"); if (!g) return; const gr = g.getBoundingClientRect(); if (!gr.width) return;
      const qr = q && q.getBoundingClientRect(), T0 = { l: gr.left, t: gr.top, w: gr.width, q: qr && qr.height ? qr.top : gr.top };
      let n = 0; const go = () => { const x = $("gdX"); if (!talking || !document.documentElement.classList.contains("gd-full")) return; if (x) { const cs = getComputedStyle(x), r = x.getBoundingClientRect(), cl = r.left - (parseFloat(cs.left) || 0), ct = r.top - (parseFloat(cs.top) || 0);
          if (Math.abs(r.left - T0.l) > 0.5 || Math.abs(r.top - T0.t) > 0.5) { x.style.setProperty("left", (T0.l - cl) + "px", "important"); x.style.setProperty("top", (T0.t - ct) + "px", "important"); x.style.setProperty("right", "auto", "important"); }
          x.style.setProperty("width", T0.w + "px", "important"); x.style.setProperty("height", T0.w + "px", "important"); }
        const m = sayEl.firstElementChild; if (m && m.classList.contains("gd-m") && !m.classList.contains("has-tb") && !m.getAnimations().length) { const d = m.getBoundingClientRect().top - T0.q; if (Math.abs(d) > 0.5) { const pt = parseFloat(getComputedStyle(sayEl).paddingTop) || 0; sayEl.style.setProperty("padding-top", Math.max(0, pt - d) + "px", "important"); } }
        if (++n < 90) requestAnimationFrame(go); };
      Promise.resolve().then(go); };
    window.addEventListener("resize", () => { if (talking) { ["left", "top", "right", "width", "height"].forEach((k) => { const x = $("gdX"); if (x) x.style.removeProperty(k); }); sayEl.style.removeProperty("padding-top"); pinX(); } });
    openTalk = (top, brewOnly) => { try { if (!talking) pinX(); } catch (e) {} if (talking) { place(top || isFull()); return; } if (isFull() && !window.__brewHereEl) { top = true; fullHead(); pin(true); document.documentElement.classList.add("gd-full"); } openY = null; setTimeout(() => { openY = scrollY; }, 800); place(top); gdWords(); talking = true; dim(true, top); talkEl.hidden = false; el.setAttribute("aria-expanded", "true"); fullFit(); if (window.gdFitWatch) window.gdFitWatch(1000); toBottom();
      /* (05/12/2026) "Error": a brew still on the sheet, reopened (from the top bar, after closing it) got the hello and its name question under
         it, with the grams' pills: the brew is what's open, so nothing is said and no stray pills */
      if (sayEl.querySelector(".gd-brew")) { try { chipsEl.textContent = ""; nextPills = null; } catch (e) {} return; }
      const lastAt = msgs.length ? msgs[msgs.length - 1].at || 0 : 0; let askd0 = false; try { askd0 = !!localStorage.getItem("v60.nameAsked"); } catch (e) {}
      /* (06/12/2026) "if I close and reopen the chat, no need to greet every time": still mid-chat (20 minutes), or his last word unanswered, carries on */
      if (msgs.length && (name || askd0 || !msgs.some((m) => m.w === "me")) && (Date.now() - lastAt < 20 * 60000 || msgs[msgs.length - 1].w !== "me")) { showChips(); return; }   // still mid-chat: carry on
      replyTo = null;   // a new hello answers nobody: it anchors to itself
      if (brewOnly) return;   /* opened from the bubble over a coffee you're brewing (27/11/2026): no hello, no name, no fun fact, just the brew */
      let asked = false; try { asked = !!localStorage.getItem("v60.nameAsked"); } catch (e) {}
      if (!name && msgs.length && msgs[msgs.length - 1].w !== "me" && /call you\?|Come ti chiamo\?/.test(msgs[msgs.length - 1].t || "")) { askingName = true; showChips(); return; }   /* still waiting for your answer: not asked again */
      /* (06/12/2026) first-visit pass: "let them ask first and get the name later": a first tap on Ask Goccio gets the hello and something to brew, never a
         question about you. The name is asked once, on a later opening, when you have already written to him */
      if (!name && !asked && msgs.some((m) => m.w === "me")) { askingName = true; try { localStorage.setItem("v60.nameAsked", "1"); } catch (e) {} return say(T("Hi! I'm Goccio, the drop that knows coffee. What should I call you?", "Ciao! Sono Goccio, la goccia che sa tutto del caffè. Come ti chiamo?"), [T("Skip", "Salta")], happy); }
      /* (06/12/2026) the very first opening (no name, nothing ever said): who he is and two ways in, where the everyday hello said "Welcome back!" to a stranger */
      if (!name && !msgs.length) return say(T("Hi! I'm Goccio, the drop that knows coffee. Ask me anything.", "Ciao! Sono Goccio, la goccia che sa tutto del caffè. Chiedimi quello che vuoi."),
        [{ t: T("Brew one with me", "Preparane uno con me"), ask: T("Shall we brew one together?", "Ne prepariamo uno insieme?"), f: () => gbStart(null, null, null) }], happy);
      hello(); };
    closeTalk = () => { if (!talking) return; talking = false;
      /* (06/12/2026) brewing in a coffee's card: Close folds the card back to the coffee; the sheet goes home, the page never moved */
      { const it = window.__brewHereEl; if (it) { window.__brewHereEl = null; document.documentElement.classList.remove("brew-here"); it.classList.remove("it-brewing"); if (it.classList.contains("fd-c")) it.classList.remove("it-open");   /* (11/12/2026) "When I close keep pill size coherent": a home card closed kept the list's open look (its ghost Recipe, more room on top) */ try { if (gbRun) gbStop(true); } catch (e) {}
          const bb = it.querySelector(".r > .btn[data-i]"); if (bb && bb.dataset.was) { bb.textContent = bb.dataset.was; delete bb.dataset.was; bb.removeAttribute("aria-label"); bb.classList.remove("it-x"); } document.querySelectorAll(".it-brewing").forEach((x) => x.classList.remove("it-brewing")); home.appendChild(talkEl); document.documentElement.classList.remove("mine", "bag-read", "gd-set"); } } /* (02/12/2026) "If I close chat do not show me this page": the recipe page under the chat closes with it, always */
      if (window.__chatPage || document.documentElement.classList.contains("brew-in")) { window.__chatPage = false; try { window.__chatShut(!!(gbRun || (gbLast && !gbLast.tasted && Date.now() - gbLast.done < 3 * 3600000))); } catch (e) {} } document.documentElement.classList.remove("gd-full", "gd-kb"); fullFit(); pin(false); dim(false); talkEl.hidden = true; el.setAttribute("aria-expanded", "false"); clearInterval(typeT); clearTimeout(typeT); bob(false);
      /* (11/12/2026) "Typing is stuck": closed while Goccio was typing, the message was left as dots for good. A chat that is only Goccio's own
         hello starts again next time; otherwise the message being typed is put down whole */
      try { if (!msgs.some((x) => x.w === "me")) { sayGen++; typing = null; msgs = []; saveChat(); sayEl.textContent = ""; chipsEl.textContent = ""; }
        else if (typing) { typing.m.classList.remove("gd-typing"); typing.m.textContent = typing.text; if (typing.m._rec) typing.m._rec.t = typing.text; typing = null; saveChat(); } } catch (e) {}
      { const u = window.__brewUnder; window.__brewUnder = null; if (u && u.fz) setTimeout(() => u.fz.remove(), 120);
        if (u) try { window.__pinCo = u.pin; for (let k = shelf.length - 1; k >= 0; k--) if (shelf[k]._visit) shelf.splice(k, 1); shelf._byRo = null;
          const sq = $("shelfQ"); if (sq && sq.value !== u.q) { sq.value = u.q; sq.dispatchEvent(new Event("input")); } else renderShelf();
          if (location.hash !== u.hash) history.replaceState(history.state, "", location.pathname + location.search + u.hash);
          const y = u.y; [0, 80, 300].forEach((t) => setTimeout(() => scrollTo(0, y), t)); } catch (e) {} }
      /* (02/12/2026) "If I close the chat and I am back here where's small goccio?": the top bar reads the page again once the chat is gone */
      [60, 400, 900].forEach((t) => setTimeout(() => { try { dispatchEvent(new Event("scroll")); window.__agSync && window.__agSync(); } catch (e) {} }, t)); };
    $("gdX").onclick = closeTalk;
    // the top bar: the little Goccio opens it there; a question typed in the search box goes to Goccio instead of the list
    /* (11/12/2026) "When I click top small Goccio always open chat, no other weird things": with a recipe open in a coffee's card, the
       tap folds the card and opens the chat; only the chat itself, open, is closed by it */
    { const tb = $("askGoccio"); if (tb) tb.onclick = () => { if (talking && !window.__brewHereEl) return closeTalk(); const it = window.__brewHereEl, hd = it && it.querySelector(":scope > .l");
      if (hd) { hd.click(); setTimeout(() => { sayGen++; finishTyping(); msgs = []; saveChat(); sayEl.textContent = ""; chipsEl.textContent = ""; pendingYes = null; ctx = null; replyTo = null; lastMine = null; gbs = null; whichCo = null; try { gbStop(); } catch (e) {} openTalk(true); }, 450); } else openTalk(true); }; }   /* the card folds as its own Close folds it, then the chat opens fresh, with the hello */
    // a photo for Goccio: beans get a roast, a bag gets read and matched to today's list, then a recipe if you want it (26/11/2026)
    { const cam = $("gdCam"), pin = $("gdPhotoIn");
      if (cam && pin && window.__chatPhoto) { cam.onclick = () => { pin.value = ""; pin.click(); };
        pin.addEventListener("change", async () => { const file = pin.files && pin.files[0]; if (!file) return;
          { const bw = window.__bagDateWait && window.__bagDateWait(); if (bw && window.__bagDateFile) { chipsEl.textContent = ""; addMsg("me", T("Photo of the date", "Foto della data")); window.__bagDateFile(bw, file); return; } }   /* (03/12/2026) the roast date is being asked: this photo is the date */
          if (!talking) openTalk(true); chipsEl.textContent = ""; ctx = null; pendingYes = null; pendingOpts = []; nextPills = null; wantCity = false;   // a photo starts its own thread: Yes now means the photo's question
          const m = addMsg("me", T("Photo", "Foto")); try { const u = URL.createObjectURL(file), im = document.createElement("img"); im.src = u; im.alt = ""; im.className = "gd-photo"; im.onload = () => URL.revokeObjectURL(u); m.textContent = ""; m.appendChild(im); } catch (e) {}
          sayGen++; finishTyping(); wantRo = null; const g = sayGen;
          /* (03/12/2026) "make it feel like something is happening": the waiting message keeps its dots moving and says what it is doing */
          const lk = bubble("it", T("Let me have a look…", "Fammi dare un'occhiata…")), lkD = document.createElement("span"); lkD.className = "gd-dots"; lkD.innerHTML = "<i></i><i></i><i></i>"; lk.appendChild(lkD); toBottom();
          const lkS = [T("Reading the label…", "Leggo l'etichetta…"), T("Looking for the roaster…", "Cerco la torrefazione…"), T("Checking today's list…", "Controllo l'elenco di oggi…"), T("Nearly there…", "Quasi fatto…")]; let lkI = 0;
          const lkT = setInterval(() => { if (!lk.isConnected) return clearInterval(lkT); if (lkI < lkS.length) lk.firstChild.textContent = lkS[lkI++]; }, 1400);
          let r; try { r = await window.__chatPhoto(file); } finally { clearInterval(lkT); lkD.remove(); }
          if (g !== sayGen) return;   // something else was asked meanwhile
          const poss = (n) => /s$/i.test(n) ? n + "’" : n + "’s";   // Climpson & Sons’, not Sons’s
          ctx = null; wantCity = false; const yn = () => { nextPills = [[T("Yes", "Sì"), T("Yes", "Sì")], [T("No", "No"), T("No thanks", "No grazie")]]; };
          if (r.kind === "beans") { yn(); sayNow(T(`Those look like a ${r.label} roast. ${r.why} Going by colour, so daylight on white paper reads best. Want a recipe with this roast?`, `Mi sembra una tostatura ${r.label}. ${r.why} Vado dal colore, quindi la luce del giorno su carta bianca funziona meglio. Vuoi una ricetta con questa tostatura?`).replace(/\s+/g, " "), null, null); pendingYes = () => { closeTalk(); r.use(); }; return; }
          if (r.kind === "bag") { const what = [r.roaster, r.name].filter(Boolean).join(", "), more = [r.origin, r.process].filter(Boolean).join(", ");
            /* (02/12/2026) a bag in a photo is brewed here in the chat, never on the recipe page. "On the list" only when it is on today's list:
               one that has sold out, or was never listed, is brewed from what the label says, and Goccio asks for whatever is missing */
            const live = (p) => !!p && shelf.includes(p) && !p._visit && !p.gone, proc = (p) => p ? String(p).toLowerCase() : "";
            const off = (p) => { const tx = p ? [p.roaster, p.name, p.origin, p.process, p.variety].filter(Boolean).join(", ") : [r.roaster, r.name, r.origin, r.process, r.variety].filter(Boolean).join(", "); gbStart(null, tx || T("your coffee", "il tuo caffè")); }; void proc;
            yn(); if (!r.pick && r.guess) { const p = r.guess; sayNow(live(p) ? T(`Is it ${poss(p.roaster)} ${p.name}? It's on the list. Want to brew it?`, `È ${p.name} di ${p.roaster}? È nell'elenco. Lo prepariamo?`) : T(`Is it ${poss(p.roaster)} ${p.name}? It's sold out on the list, but I know it. Want to brew it?`, `È ${p.name} di ${p.roaster}? Nell'elenco è esaurito, ma lo conosco. Lo prepariamo?`), null, null); pendingYes = () => { live(p) ? gbStart(p, null) : off(p); }; return; }
            if (r.pick) { const p = r.pick; sayNow(live(p) ? T(`That's ${poss(p.roaster)} ${p.name}. It's on the list: want to brew it?`, `È ${p.name} di ${p.roaster}. È nell'elenco: lo prepariamo?`) : T(`That's ${poss(p.roaster)} ${p.name}. It's sold out on the list, but I know it: want to brew it?`, `È ${p.name} di ${p.roaster}. Nell'elenco è esaurito, ma lo conosco: lo prepariamo?`), null, null); pendingYes = () => { live(p) ? gbStart(p, null) : off(p); }; return; }
            /* (03/12/2026) no roaster on the label: say so, never let the coffee's name stand in for it, and ask who roasted it */
            if (!r.roaster) { nextPills = [[T("I don't know", "Non lo so"), T("I don't know", "Non lo so")]];
              wantRo = { r, at: Date.now(), go: (ro) => { const nr = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), want = nr(ro), cn = nr(r.name);
                const p = ro && shelf.find((x) => x && (nr(x.roaster).includes(want) || want.includes(nr(x.roaster))) && cn && nr(x.name).includes(cn));
                if (p && live(p)) return gbStart(p, null);
                gbStart(null, [ro, r.name, r.origin, r.process, r.variety].filter(Boolean).join(", ") || T("your coffee", "il tuo caffè")); } };
              sayNow(r.name ? T(`I can read the coffee: ${r.name}${more ? " (" + more + ")" : ""}. I can't make out who roasted it, though. Which roaster is it?`, `Leggo il caffè: ${r.name}${more ? " (" + more + ")" : ""}. Ma non capisco chi l'ha tostato. Qual è la torrefazione?`)
                : T(`I can read ${more || "part of the label"}, but not the roaster or the coffee's name. Which roaster is it?`, `Leggo ${more || "parte dell'etichetta"}, ma non la torrefazione né il nome del caffè. Qual è la torrefazione?`), null, null); return; }
            sayNow(T(`That's ${poss(r.roaster)} ${r.name || T("coffee", "caffè")}${more ? " (" + more + ")" : ""}. It's not on the list, but I can build its recipe. Want to brew it?`, `È ${r.name || "un caffè"} di ${r.roaster}${more ? " (" + more + ")" : ""}. Non è nell'elenco, ma la ricetta la preparo io. Lo prepariamo?`), null, null);
            pendingYes = () => off(null); return; }
          if (r.kind === "other") return sayNow(T(`That looks like ${r.what}, not coffee. Send me a bag of coffee, or some beans on white paper.`, `Sembra ${r.what}, non caffè. Mandami un sacchetto di caffè, o dei chicchi su carta bianca.`), null, null);
          if (r.kind === "error" && r.load) return sayNow(T("I couldn't load my reader. Check your connection and try again.", "Non riesco a caricare il lettore. Controlla la connessione e riprova."), null, null);
          sayNow(T("I couldn't make it out. For a bag: the label flat, close and in good light. For beans: a small handful on white paper, in daylight.", "Non riesco a capirlo. Per un sacchetto: l'etichetta piatta, vicina e ben illuminata. Per i chicchi: una manciata su carta bianca, alla luce del giorno."), null, null); }); } }
    // the little Goccio in the pill is alive too: it leans and looks towards the pointer (or your finger), blinks, and looks around when nobody moves
    { const tb = $("askGoccio"), bo = tb && tb.querySelector(".ag-b"), ey = tb && tb.querySelector(".ag-e"), shy = tb && tb.querySelector(".ag-shy");
      if (bo && ey && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        let tx = 0, ty = 0, x = 0, y = 0, blink = 1, hopT = 0, idle = -1e9, run = 0, wide = 1, wideTo = 1, lid = 1, lidTo = 1, st = 0, stTo = 0, gr = 0, grTo = 0, mo = null;   // st: a stretch, gr: a smile (27/11/2026)
        let lt = 0; const loop = (t) => { const dt = lt ? Math.min(0.05, (t - lt) / 1000) : 0.016; lt = t; const f = 1 - Math.exp(-dt / 0.24); x += (tx - x) * f; y += (ty - y) * f;   /* eases where he looks, at the same pace on any screen */ const k = hopT ? Math.max(0, 1 - (t - hopT) / 520) : 0, up = k ? Math.sin((1 - k) * Math.PI) * 6 : 0;
          if (!k) hopT = 0;
          // squash a touch against the way it leans, like the big one
          st += (stTo - st) * (1 - Math.exp(-dt / 0.22)); gr += (grTo - gr) * (1 - Math.exp(-dt / 0.12));
          const lean = Math.hypot(x, y), sx = (1 + lean * .012 - up * .01) / Math.sqrt(1 + st), sy = (1 - lean * .01 + up * .02) * (1 + st);
          bo.setAttribute("transform", `translate(${(x * .45).toFixed(2)} ${(y * .3 - up - 15 * st).toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
          if (shy) shy.setAttribute("transform", `translate(0 ${(-up - 24 * st).toFixed(2)})`);   /* the light on his head stays put while he looks about: only a hop carries it */
          // the little one at the top of the chat is the same Goccio: it looks about, blinks and hops with him
          { const hd = document.querySelector(".gd-head svg"); if (hd) { const hb = hd.querySelector(".ag-b"), he = hd.querySelector(".ag-e"), hs = hd.querySelector(".ag-shy");
              if (hb) hb.setAttribute("transform", bo.getAttribute("transform")); if (he) { he.setAttribute("transform", ey.getAttribute("transform")); he.style.visibility = ey.style.visibility; } if (hs && shy) hs.setAttribute("transform", shy.getAttribute("transform")); } }
          wide += (wideTo - wide) * .2; lid += (lidTo - lid) * .08; ey.setAttribute("transform", `translate(${(x * 1.1).toFixed(2)} ${(y * 1.1 - .8 * gr).toFixed(2)}) translate(0 -1) scale(${(wide * (1 + .12 * gr)).toFixed(3)} ${Math.max(blink < 1 ? 0.07 : 0.26, blink * wide * Math.max(1, lid) * (1 + .12 * gr)).toFixed(3)}) translate(0 1)`);   /* a smile, in the eyes alone: they lift and narrow into happy slits */ ey.style.visibility = "";   /* shut eyes leave a thin black line */
          
          if (mo) { mo.setAttribute("d", `M -2.9 5.1 Q 0 ${(5.1 + 2.8 * gr).toFixed(2)} 2.9 5.1`); mo.setAttribute("transform", `translate(${(x * 1.1).toFixed(2)} ${(y * 1.1).toFixed(2)})`); mo.style.opacity = Math.min(1, gr).toFixed(2); }
          if (Math.abs(tx - x) + Math.abs(ty - y) > .02 || Math.abs(wideTo - wide) > .01 || Math.abs(lidTo - lid) > .01 || Math.abs(stTo - st) > .003 || Math.abs(grTo - gr) > .01 || hopT) run = requestAnimationFrame(loop); else { run = 0; lt = 0; } };
        const go = () => { if (!run) run = requestAnimationFrame(loop); };
        const aim = (cx, cy) => { const r = tb.getBoundingClientRect(); if (!r.width) return; const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 160) * 3.2;
          tx = dx / d * m; ty = dy / d * m; idle = performance.now(); go(); };
        addEventListener("pointermove", (e) => aim(e.clientX, e.clientY), { passive: true });
        addEventListener("pointerdown", (e) => aim(e.clientX, e.clientY), { passive: true });
        const blinkOnce = (sp) => { blink = sp ? Math.max(.05, sp.k * .5) : .05; go(); setTimeout(() => { blink = 1; go(); }, sp ? sp.C + sp.H + sp.O * .4 : 190); };   // a touch slower, like the big one; a pattern's step sets how long and how deep
        const pats = window.__gdBlinks || (() => [{ C: 110, H: 70, O: 170, k: .1, gap: 150 }]);
        (function nextBlink() { const pat = pats(); pat.ms = pat.ms || 400;   /* the same varied patterns as the big one: how many, how fast, how deep (27/11/2026) */
          setTimeout(() => { nextBlink(); if (document.hidden) return; const r1 = Math.random();
            // like the big one: now and then a smile, or a slow stretch that ends in one, instead of a blink
            if (r1 < 0.16) return tb.grin();
            let t = 0; pat.forEach((sp) => { setTimeout(() => blinkOnce(sp), t); t += sp.C + sp.H + sp.O + sp.gap; }); }, 1500 + Math.random() * 7500 + pat.ms); })();
        tb.grin = () => { grTo = 1; go(); setTimeout(() => { grTo = 0; go(); }, 2000); }; tb.stretch = () => tb.grin();
        // nobody about: look this way and that, then back to you
        const filmOn = () => false;   /* (08/12/2026) no hero film any more */
        // (28/11/2026) only for a minute after the last touch, scroll or key: a page left open no longer keeps him moving (and the phone awake) for hours. He still blinks
        let used = performance.now(); ["pointerdown", "keydown", "wheel", "touchstart"].forEach((t) => addEventListener(t, () => { used = performance.now(); }, { passive: true })); addEventListener("scroll", () => { used = performance.now(); }, { passive: true });
        setInterval(() => { if (document.hidden || performance.now() - idle < 4000 || performance.now() - used > 60000 || filmOn()) return; const a = Math.random() * Math.PI * 2; tx = Math.cos(a) * 2.6; ty = Math.sin(a) * 1.8; go(); setTimeout(() => { if (performance.now() - idle >= 4000) { tx = 0; ty = 0; go(); } }, 1400); }, 3500);
        tb.hop = () => { hopT = performance.now(); go(); };
        // no show on arrival: he is in his place, beside the box, from the first frame (26/11/2026)
        // dozing: eyes close as its head drops, then it jerks awake
        tb.doze = () => { lidTo = .1; tx = 0; ty = 2.8; go(); setTimeout(() => { if (lidTo > .5) return; lidTo = 1; ty = -1; wideTo = 1.3; tb.hop(); go(); setTimeout(() => { wideTo = 1; ty = 0; go(); }, 650); }, 1800); };
        tb.look = (x, y) => { tx = x; ty = y; idle = performance.now(); go(); };   // the chat steers its eyes
        // bored: heavy lids, eyes drift down to one side, then the other, then back
        tb.bored = () => { const s = Math.random() < 0.5 ? -1 : 1; lidTo = .45; tx = s * 2.4; ty = 1.6; go(); setTimeout(() => { tx = -s * 2.4; go(); }, 1900);
          setTimeout(() => { lidTo = 1; tx = 0; ty = 0; go(); }, 3600); };
        addEventListener("pointermove", () => { if (lidTo < 1) { lidTo = 1; go(); } }, { passive: true });
        // the little one has a life too: now and then a dance, a backflip, a spin, a double hop or a wink, never while you're moving the pointer
        const svg = tb.querySelector("svg"), MOVES = [["ag-wink", 500, 16]];   // (01/12/2026) no dance, flip, spin or hops any more: he floats and blinks, that is all
        tb.move = (name) => { if (!svg || svg.className.baseVal) return; const m = name ? MOVES.find((x) => x[0] === name) : null; let pickd = m;
          if (!pickd) { let r = Math.random() * MOVES.reduce((a, x) => a + x[2], 0); pickd = MOVES.find((x) => (r -= x[2]) < 0) || MOVES[0]; }
          if (pickd[0] === "ag-wink") { blink = 0.1; go(); setTimeout(() => { blink = 1; go(); }, 260); return; }
          svg.classList.add(pickd[0]); setTimeout(() => svg.classList.remove(pickd[0]), pickd[1]); };
        // kept simple (26/11/2026): no moves of his own, he only blinks
        let tg0 = null; addEventListener("deviceorientation", (e) => { if (e.gamma == null || performance.now() - idle < 2500 || filmOn()) return; if (tg0 === null) tg0 = e.gamma; tg0 += (e.gamma - tg0) * 0.003;
          const dx = e.gamma - tg0, db = (e.beta || 0) - 45; if (Math.abs(dx) < 4) return; const k = Math.max(-1, Math.min(1, dx / 30)); tx = k * 3.2; ty = Math.max(-1, Math.min(1, db / 40)) * 1.2; go(); }, { passive: true });
        go(); } }
    // two Goccios never on screen at once: when the big one comes into view, the little one slides into the + and the + gulps it;
    // scroll the big one away and it pops back out
    { const tb = $("askGoccio"), plus = $("toolsBtn");
      if (tb && plus && "IntersectionObserver" in window) {
        let gone = false, bigSeen = false;
        // (30/11/2026) on the brewing page the little one stays in its pill however far you scroll, the big one below or not
        const set = (g) => { bigSeen = g; if (document.documentElement.classList.contains("brew-in")) g = false; if (g === gone) return; gone = g;
          // while the page is still settling (hidden, or just shown) it simply is where it should be: no gulp, no spit, nothing sliding
          if (document.documentElement.classList.contains("wait") || document.documentElement.classList.contains("landing") || !window.__shownAt || performance.now() - window.__shownAt < 900) {   /* 27/11/2026: the liquid gulp and spit are back; only while the page settles is he simply there or not */
            const qs = [tb, tb.parentElement && tb.parentElement.querySelector(".ask-box")].filter(Boolean); qs.forEach((x) => x.style.setProperty("transition", "none", "important"));
            tb.classList.toggle("ag-gone", g); tb.classList.remove("ag-out"); plus.classList.remove("gulp", "spit"); tb.setAttribute("aria-hidden", g ? "true" : "false"); tb.tabIndex = g ? -1 : 0;
            void tb.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => qs.forEach((x) => x.style.removeProperty("transition")))); return; }
          if (g) { try { const pr = plus.getBoundingClientRect(), gr = tb.getBoundingClientRect(); tb.style.setProperty("--ag-to", (pr.left + pr.width / 2 - (gr.left + gr.width / 2)) + "px"); } catch (e) {} }
          tb.classList.toggle("ag-gone", g); tb.setAttribute("aria-hidden", g ? "true" : "false"); tb.tabIndex = g ? -1 : 0;
          if (g) { tb.classList.remove("ag-out"); plus.classList.remove("gulp", "spit"); void plus.offsetWidth; setTimeout(() => plus.classList.add("gulp"), 260); }
          // coming back it's still liquid: the + squeezes it out and it lands with a wobble, like a drop settling
          else { plus.classList.remove("gulp", "spit"); tb.classList.remove("ag-out"); void plus.offsetWidth; plus.classList.add("spit"); tb.classList.add("ag-out"); } };
        tb.addEventListener("animationend", (e) => { if (e.animationName === "agOut") tb.classList.remove("ag-out"); });   // bubbles up from the svg
        new MutationObserver(() => set(bigSeen)).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        // watched only once the list is in and the page shows: before that the page is short and the big one sits in view for a moment
        // (30/11/2026) the little one comes back the moment the big one's last pixel slips behind the top bar, and goes the moment any of
        // the big one shows below it: the top bar's height is taken off the top of the view, so "in view" means "in view under the bar"
        // (30/11/2026) and he comes and goes with the small Scan a bag: both out the moment the big Scan a bag goes up behind the bar, both
        // back in when it shows again, so the bar's pills move as one
        let bigIO = null; const watchBig = () => { if (bigIO) return; bigIO = true; document.addEventListener("scanpast", (e) => set(!e.detail)); if (window.__scanPast != null) set(!window.__scanPast); };
        window.__agSync = () => { try { if (window.__scanPast != null) set(!window.__scanPast); } catch (e) {} };   /* (02/12/2026) asked again after the chat or a recipe closes: he was left out of the bar while Scan a bag was in it */
        if (!document.documentElement.classList.contains("wait")) watchBig();
        else new MutationObserver((m, o) => { if (document.documentElement.classList.contains("wait")) return; o.disconnect(); watchBig(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        plus.addEventListener("animationend", (e) => { if (e.animationName === "agGulp" || e.animationName === "agSpit" || (e.animationName === "drop-p" && plus.classList.contains("spit"))) plus.classList.remove("gulp", "spit"); });
        // every load: he starts inside the + and the + squeezes him out, the same liquid spring as coming back from the big Goccio (27/11/2026)
        { const H0 = document.documentElement, qs = [tb, tb.parentElement && tb.parentElement.querySelector(".ask-box")].filter(Boolean);
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
            /* (02/12/2026) "Just refreshed the page scrolled down. Little Goccio should be there, not scroll in laterally, appear after a short delay":
               no entrance on load any more: he is simply in the bar when he belongs there */ } } } }
    // the little Goccio is simply in its pill from the first moment: no fly-in, no hello bubble, no hints
    const isQuestion = (t) => /\?\s*$/.test(t) || /^(goccio\b|hey goccio|hi goccio|ciao goccio|what|why|how|who|where|when|which|is it|are|does|do i|can|should|tell me|explain|cos|perch[eé]|come mai|come si|quando|dove|chi|quant[oai])(?![\wà-ÿ])/i.test(t.trim());
    $("askForm").addEventListener("submit", (e) => { const a = $("askIn"), t = a.value.trim(); if (window.__gdSearching || !t || !isQuestion(t)) return;
      e.preventDefault(); e.stopImmediatePropagation(); a.value = ""; a.dispatchEvent(new Event("input", { bubbles: true })); a.blur();
      const q = t.replace(/^(hey |hi |ciao )?goccio[,:!\s]*/i, "").trim() || t; openTalk(true); setTimeout(() => ask(q), 350); }, true);
    // Goccio's own labels follow the site's language (the markup is English): set them now and whenever they're about to show
    const gdWords = () => { const set = (id, attr, en, it) => { const x = $(id); if (x) attr ? x.setAttribute(attr, T(en, it)) : (x.textContent = T(en, it)); };
      { let nm0 = ""; try { nm0 = (localStorage.getItem("v60.dropName") || "").trim(); } catch (e) {}
        set("gdHint", null, nm0 ? `Hi, ${nm0}! Shall we brew one together?` : "Hi, I’m Goccio. Shall we brew one together?", nm0 ? `Ciao, ${nm0}! Ne prepariamo uno insieme?` : "Ciao, sono Goccio. Ne prepariamo uno insieme?"); }
      set("gdrop", "aria-label", "Ask Goccio about coffee", "Chiedi a Goccio del caffè"); set("askGoccio", "aria-label", "Ask Goccio", "Chiedi a Goccio"); set("wmFind", null, "Ask Goccio", "Chiedi a Goccio");
      set("gdX", "aria-label", "Close", "Chiudi"); set("gdMic", "aria-label", "Ask out loud", "Chiedi a voce"); set("gdGo", "aria-label", "Ask", "Chiedi");
      if (!inEl.value) set("gdIn", "placeholder", "Ask Goccio about coffee", "Chiedi a Goccio del caffè"); };
    gdWords(); window.gdWords = gdWords;
    const hint = $("gdHint"); let hinted = false;
    // the greeting rides along with the drop: always the same small gap above its body, up when it jumps or stretches, down when it squashes
    const stick = () => { const b = el.querySelector(".gd-b"), sg = el.parentNode; if (!b || !sg || hint.hidden) return;
      const st = sg.getBoundingClientRect(), bt = b.getBoundingClientRect(); if (bt.height) hint.style.bottom = (st.bottom - bt.top + 9).toFixed(1) + "px"; requestAnimationFrame(stick); };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // as big as the G of the Goccio wordmark at the top, measured with the browser's own text metrics (the drop's body is about 50.4 px at --gs 1),
    // with room made above it under Load more so the sign-off never moves
    const sizeUp = () => { const w = $("wm"); if (!w) return; const cs = getComputedStyle(w), c = document.createElement("canvas").getContext("2d"); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = c.measureText("G"), g = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; if (!(g > 20)) return; document.documentElement.style.setProperty("--gs", (g / 50.4 * 1.15).toFixed(3)); };   /* a ball looks smaller than a letter of the same height, and its dark edge melts into the black page: 15% more makes it read as tall as the G */
    sizeUp(); addEventListener("resize", sizeUp, { passive: true }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeUp);
    // its usual fall comes first (when it is well in view), then the hello
    const enter = async () => { await wait(1300); for (let i = 0; i < 60 && !D.landed(); i++) await wait(50); };
    // so people know he can be tapped (26/11/2026): the first time he's fully in view on this device, after his fall, he says hello
    // in a bubble and winks. Once per device, never again; tapping the bubble opens the chat like tapping him
    // once a week at most (29/11/2026: it now starts a brew together, worth offering again); it was once per device
    const HINT_KEY = "v60.gdHinted"; let seen = false; try { const v = localStorage.getItem(HINT_KEY); seen = !!v && Date.now() - (Number(v) || 0) < 7 * 864e5; } catch (e) {}
    // tapping the bubble starts brewing together in the chat (29/11/2026); tapping Goccio himself still opens the chat as usual
    if (hint) { const go = (e) => { e.preventDefault(); e.stopPropagation(); hint.hidden = true; if (talking) closeTalk(); openTalk(false, true); setTimeout(() => gbStart(null, null, "let's brew"), 350); }; hint.addEventListener("click", go); hint.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") go(e); }); }
    /* (02/12/2026) "Big Goccio: no hint and not clickable, part of the logo. As soon as he reaches the top as a small pill, show the hint there a
       little after": the hello hangs under the little Goccio in the top bar, its point at him, a beat after he slides in; it goes after six
       seconds, or as soon as he leaves */
    if (!seen && hint) { const tb = $("askGoccio"); let tmr = 0;
      const shown = () => tb && tb.offsetWidth && !tb.classList.contains("ag-gone") && !tb.classList.contains("ag-hero") && !document.documentElement.classList.contains("gd-big-on");
      const place = () => { if (hint.hidden || !tb) return; const a = tb.getBoundingClientRect(), w = hint.offsetWidth; const cx = a.left + a.width / 2, left = Math.max(12, Math.min(innerWidth - 12 - w, cx - w + 26));
        hint.style.left = left.toFixed(1) + "px"; hint.style.top = (a.bottom + 8).toFixed(1) + "px";   /* (05/12/2026) "hint align to horizontal menu pills": 4 px under the top pills, level with the kinds row stuck under them */ hint.style.setProperty("--tip", (cx - left).toFixed(1) + "px"); requestAnimationFrame(place); };
      const bye = () => { if (hint.hidden) return; hint.classList.add("out"); setTimeout(() => { hint.hidden = true; hint.classList.remove("out"); }, 400); };
      const check = () => { clearTimeout(tmr); if (hinted) { if (!shown()) bye(); return; } if (!shown()) return;
        tmr = setTimeout(() => { const H0 = document.documentElement; if (hinted || !shown() || talking || msgs.length || H0.classList.contains("brew-in") || H0.classList.contains("gd-set")) return; hinted = true;
          try { localStorage.setItem(HINT_KEY, String(Date.now())); } catch (e) {}
          document.body.appendChild(hint); hint.classList.remove("hd-hint"); hint.classList.add("tb-hint"); gdWords(); hint.hidden = false; place(); setTimeout(bye, 6000); }, 900); };
      if (tb) { new MutationObserver(check).observe(tb, { attributes: true, attributeFilter: ["class"] }); addEventListener("scroll", () => setTimeout(check, 650), { passive: true }); } }
    // and on his own, now and then, when he's in view and nobody's talking to him: a look round, a curious lean, a wink (28/11/2026)
    { let idle0 = performance.now(), lastIdle = performance.now(), seen0 = false; const wk = () => { idle0 = performance.now(); };
      ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"].forEach((t) => addEventListener(t, wk, { passive: true, capture: true }));
      // you scroll down to him: a small smile, as if he'd noticed you (at most every two minutes, never while he's busy) (29/11/2026)
      let arrived = -1e9;
      if ("IntersectionObserver" in window) new IntersectionObserver((es) => { const was = seen0; seen0 = es[0].isIntersecting && es[0].intersectionRatio > 0.6;
        if (seen0 && !was && D.landed() && !talking && performance.now() - arrived > 120000 && !matchMedia("(prefers-reduced-motion: reduce)").matches) { arrived = performance.now();
          setTimeout(() => { try { if (seen0 && !talking && !D.busy()) { D.free(); D.smile(); } } catch (e) {} }, 450); } }, { threshold: [0, 0.6, 1] }).observe(el);
      // the pointer resting on him (a mouse): the same small smile, at most every 20 seconds
      { let hov = -1e9; el.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse" || talking || performance.now() - hov < 20000) return; hov = performance.now(); try { if (!D.busy()) { D.free(); D.smile(); } } catch (x) {} }); }
      setInterval(() => { const now = performance.now(), H = document.documentElement; if (!seen0 || talking || document.hidden || now - idle0 < 9000 || now - lastIdle < 22000 + Math.random() * 15000) return;
        if (H.classList.contains("brew-in") || matchMedia("(prefers-reduced-motion: reduce)").matches) return; try { if (D.busy()) return; lastIdle = now; D.free(); const pk = [D.bored, D.curious, D.hmm, D.wink, D.smile]; pk[Math.floor(Math.random() * pk.length)](); } catch (e) {} }, 1000); }
    { let still = performance.now(), last = 0; const wake = () => { still = performance.now(); };
      ["pointermove", "pointerdown", "keydown", "input", "scroll", "touchstart"].forEach((t) => addEventListener(t, wake, { passive: true, capture: true }));
      setInterval(() => { const now = performance.now(); if (CALM || !talking || document.hidden || now - still < 15000 || now - last < 11000 || sayEl.querySelector(".gd-typing")) return; last = now;
        if (document.documentElement.classList.contains("gd-docked")) { const tb = $("askGoccio"); if (tb && tb.bored) tb.bored(); } else if (!D.busy()) D.bored(); }, 1000); }
    // a tap elsewhere closes it; a scroll doesn't (a finger that moves is scrolling, and a scroll never makes a click)
    document.addEventListener("click", (e) => { if (talking && !window.__brewHereEl && !matchMedia("(min-width: 900px)").matches && e.isTrusted && e.target.isConnected && !talkEl.contains(e.target) && !el.contains(e.target) && !e.target.closest("#askGoccio, #askForm, #camView, input[type=file]")) closeTalk();   /* a pill gone as it was tapped (the answer replaced it) is not a tap outside */ }, true);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); talking ? closeTalk() : openTalk(); } });
    window.gdrop = D;
    // the tag by big Goccio's shoulder stops at the right margin: the CSS needs its width, measured here once the font is in (28/11/2026)
    { const tg = document.querySelector(".wb-sign .gd-beta"), setTw = () => { if (tg && tg.offsetWidth) tg.style.setProperty("--tw", tg.offsetWidth + "px"); };
      setTw(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(setTw); addEventListener("resize", setTw, { passive: true }); }
