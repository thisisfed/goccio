    const IT = LANG === "it", T = (en, it) => IT ? it : en;
    const talkEl = $("gdTalk"), sayEl = $("gdSay"), chipsEl = $("gdChips"), inEl = $("gdIn");
    /* (01/12/2026) "picking pills do not keep fixed make them appear and scroll": the pills live in the conversation, always after the last
       message, and scroll with it; when they come they're brought into view */
    if (sayEl && chipsEl) { sayEl.appendChild(chipsEl);
      new MutationObserver(() => { if (sayEl.lastElementChild !== chipsEl) sayEl.appendChild(chipsEl); }).observe(sayEl, { childList: true });
      new MutationObserver(() => { if (!chipsEl.children.length) return; requestAnimationFrame(() => { const sr = sayEl.getBoundingClientRect(), cr = chipsEl.getBoundingClientRect();
        if (cr.bottom > sr.bottom - 2) sayEl.scrollTo({ top: sayEl.scrollTop + (cr.bottom - sr.bottom) + 4, behavior: "smooth" }); }); }).observe(chipsEl, { childList: true }); }
    { const go = () => { const b = $("gdGo"); if (b) b.classList.toggle("ready", !!inEl.value.trim()); }; inEl.addEventListener("input", go); new MutationObserver(go).observe(inEl, { attributes: true }); setInterval(go, 700); }   // the arrow turns orange with something to send
    let typeT = 0, bobT = 0;
    const coffees = () => (typeof shelf !== "undefined" && Array.isArray(shelf) ? shelf : []);
    /* (11/12/2026) one of a few ways to say a thing, never the one said last time: two odd messages running got "Not sure what you mean
       there…" twice, word for word (a random walk; 46 replies are picked this way) */
    const pickLast = new Map();
    const pick = (xs) => { if (xs.length < 2) return xs[0]; const k = xs.length + String(xs[0]).slice(0, 60); let i = Math.floor(Math.random() * xs.length);
      if (i === pickLast.get(k)) i = (i + 1 + Math.floor(Math.random() * (xs.length - 1))) % xs.length; pickLast.set(k, i); return xs[i]; };
    const andList = (xs) => xs.length > 1 ? xs.slice(0, -1).join(", ") + T(" and ", " e ") + xs[xs.length - 1] : xs[0] || "";
    const NOT_TASTE = /^(for|from|get|variety|varietal|region|altitude|process|origin|producers?|ideal|decaf\w*)\b|^(light(ly)?|lighter|medium|dark|darker)[- ](espresso|filter|omni|roast(ed)?)\b|(^|\s)(washed|anaerobic)$|^(washed|natural|anaerobic)(\s+\w{1,3})?$|\bon (filter|espresso)$|\broasters$|\broastery$|\bproducers?\b/i;
    const notesOf = (r) => (Array.isArray(r.notes) ? r.notes : []).filter((n) => !NOT_TASTE.test(String(n).trim())).map((n) => String(window.__itNote ? window.__itNote(String(n)) : n).toLowerCase());
    const newest = () => { const cs = coffees(); let day = ""; for (const r of cs) { const d = String(r.found || "").slice(0, 10); if (d > day) day = d; } return { day, list: cs.filter((r) => String(r.found || "").slice(0, 10) === day) }; };
    const dayWord = (iso) => { const t = new Date(), y = new Date(); y.setDate(t.getDate() - 1); const f = (d) => d.toISOString().slice(0, 10);
      return iso === f(t) ? T("today", "oggi") : iso === f(y) ? T("yesterday", "ieri") : T("on ", "il ") + (typeof isoDm === "function" ? isoDm(iso) : iso); };
    // "Show me" a coffee Goccio named: that coffee, not a search for its name. The list narrows to its name and roaster, and its own card
    // (found by its shop link) comes to the middle of the screen
    // "Yes": the coffee in the full list, not a search for it (26/11/2026). Any search is cleared, the coffee is moved to the top of
    // the list, and the page glides to the Coffees title. Hidden by a filter: then it is searched for, as before
    const showCo = (r) => { const a = $("askIn"), sq = $("shelfQ"), was = (a && a.value.trim()) || sq.value.trim();
      if (a) { a.value = ""; delete a.dataset.fy; } sq.value = ""; $("shelfQx").hidden = true; window.__pinCo = { url: r.url, q: "" };
      if (was) sq.dispatchEvent(new Event("input")); else renderShelf(); if (window.syncAskGo) window.syncAskGo(); if (a) a.dispatchEvent(new Event("blur"));   // the box empty, with the homepage's hint back in it
      let k = 0; const find = () => { const it = [...document.querySelectorAll("#shelf .item")].find((x) => [...x.querySelectorAll("a[href]")].some((a) => a.href === r.url));
        if (it) return window.__brewUnder ? undefined : jumpTo($("shelves"));   // the Coffees title at its usual place, the coffee first under it
        if (++k < 6) return setTimeout(find, 120);
        window.__pinCo = null; const twin = coffees().some((x) => x !== r && x.roaster === r.roaster && shownName(x) === shownName(r));
        search(shownName(r) + " " + r.roaster + (twin ? " " + [r.origin, r.process].filter(Boolean).join(" ") : "")); }; setTimeout(find, 120); };
    const search = (q) => { const a = $("askIn"); window.__gdSearching = true; setTimeout(() => { window.__gdSearching = false; }, 0); a.value = q; a.dispatchEvent(new Event("input", { bubbles: true })); $("askForm").requestSubmit(); if (window.syncAskGo) setTimeout(window.syncAskGo, 0); };   /* the words fill the top bar, its hint gives way */
    // while you chat he holds still (26/11/2026): no bobbing as he types, no phone, no eyes following the words, no mood after each
    // answer, no bored moves. A move you ask for ("Dance!", "Do a backflip") still plays
    const CALM = true;
    const bob = (on) => { clearInterval(bobT); if (CALM) return; if (on && !still()) bobT = setInterval(() => D.bob(), 210); watch(on ? "you" : null);
      if (D && D.text) D.text(!!on && !document.documentElement.classList.contains("gd-docked")); };   // the big one types its answer on its phone
    // where its eyes go while you chat: as you type it tips back a touch, looks up at the box and reads along the line, left to right;
    // while it types its answer it looks down at you; then back to normal
    let watchT = 0, tipped = false;
    const watch = (mode, frac) => { if (CALM || still() || !talking) return; const docked = document.documentElement.classList.contains("gd-docked"), tb = $("askGoccio");
      clearTimeout(watchT);
      if (mode === "read") { const x = -2.4 + 4.8 * Math.max(0, Math.min(1, frac || 0));
        if (docked) { if (tb && tb.look) tb.look(x * 0.8, 2.6); }
        else if (D && !D.busy()) { D.look(x, -2.8); if (!tipped) { tipped = true; D.tilt(0.07); } }
        watchT = setTimeout(() => watch(null), 1600); }
      else if (mode === "you") { if (docked) { if (tb && tb.look) tb.look(0, -0.6); } else if (D && !D.busy()) { if (tipped) { tipped = false; D.tilt(0); } D.look(0, 1.6); } }
      else { if (docked) { if (tb && tb.look) tb.look(0, 0); } else if (D && !D.busy()) { if (tipped) { tipped = false; D.tilt(0); } D.look(0, 0); } } };
    { const cv = document.createElement("canvas").getContext("2d");
      const reading = () => { const cs = getComputedStyle(inEl); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const upto = inEl.value.slice(0, inEl.selectionStart == null ? inEl.value.length : inEl.selectionStart);
        const w = cv.measureText(upto).width - inEl.scrollLeft, room = Math.max(40, inEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)); watch("read", w / room); };
      ["input", "keyup", "click"].forEach((t) => inEl.addEventListener(t, reading)); inEl.addEventListener("blur", () => { if (!typing) watch(null); }); }
    // the answer types itself out, the drop bobbing as if it were saying it
    // a real question sometimes gets a moment's thought first: "Mmm, let me think about this one" with three dots flowing,
    // or the dots and then "Good question!". Anything said in the meantime cancels the pause
    let thinkNext = null, sayGen = 0, noDots = false;
    // the chat: every message is kept as a thread, yours on the right and Goccio's on the left, like a messaging app.
    // It lasts for the visit (kept in this tab, so a reload doesn't lose it), and Goccio sometimes reacts to yours with an emoji, like a tapback
    const MAX_MSG = 40, CHAT_KEY = "v60.gdChat"; let msgs = [], typing = null, lastMine = null;   /* the photo button is wired further down, where the chat can speak */
    const saveChat = () => { try { sessionStorage.setItem(CHAT_KEY, JSON.stringify(msgs.slice(-MAX_MSG))); } catch (e) {} };
    /* (05/12/2026) a brew just opened holds its coffee card at the top for a moment: nothing settling after it scrolls it away */
    let topHold = 0; const toBottom = () => { if (Date.now() < topHold) return; sayEl.scrollTop = sayEl.scrollHeight; };
    /* (02/12/2026) "When he is typing the scroll in the chat must follow and the three dots must always be in full view at the bottom":
       whatever is added or typed into the chat keeps the bottom in view, unless you have scrolled up to read (then it waits for you) */
    { let stick = true, own = false;
      sayEl.addEventListener("scroll", () => { if (own) { own = false; return; } stick = !held && sayEl.scrollHeight - sayEl.scrollTop - sayEl.clientHeight < 8; }, { passive: true });
      /* (02/12/2026) "Seems hard to scroll away in chat at the bottom": your own scroll up lets go at once and nothing pulls you back
         for 1.5 s; it only follows again once you are back at the very bottom (was: anywhere within 60 px) */
      let held = false, heldT = 0; const hold = () => { stick = false; held = true; clearTimeout(heldT); heldT = setTimeout(() => { held = false; stick = sayEl.scrollHeight - sayEl.scrollTop - sayEl.clientHeight < 8; }, 1500); };
      sayEl.addEventListener("wheel", (e) => { if (e.deltaY < 0) hold(); }, { passive: true });
      sayEl.addEventListener("touchmove", hold, { passive: true });
      const follow = () => { if (!stick || !talking || Date.now() < topHold) return; const to = sayEl.scrollHeight - sayEl.clientHeight; if (Math.abs(sayEl.scrollTop - to) > 1) { own = true; sayEl.scrollTop = to; } };
      new MutationObserver(() => requestAnimationFrame(follow)).observe(sayEl, { childList: true, subtree: true, characterData: true });
      try { new ResizeObserver(() => requestAnimationFrame(follow)).observe(sayEl); } catch (e) {}
      sayEl.addEventListener("gdsend", () => { held = false; clearTimeout(heldT); stick = true; }); window.__gdStick = () => { held = false; clearTimeout(heldT); stick = true; follow(); }; window.__gdUnstick = () => { stick = false; }; }
    ["wheel", "touchstart"].forEach((ev) => sayEl.addEventListener(ev, () => { if (typing) typing.free = true; }, { passive: true }));
    const toTop = (m, smooth) => { if (!m || !m.isConnected) return toBottom(); const d = m.getBoundingClientRect().top - sayEl.getBoundingClientRect().top - (m.querySelector(".gd-tb") ? 26 : 12);   /* room for a tapback on its corner */ sayEl.scrollTo({ top: sayEl.scrollTop + d, behavior: smooth ? "smooth" : "auto" }); };
    /* (11/12/2026) "No emojis ever ... Can we turn those reactions into words or symbols? ... keep them all orange": every reaction shows
       as one of seven marks, in orange; the emoji stays only as the reaction's name inside the code */
    const TB = { "❤️": "♥\uFE0E", "😍": "♥\uFE0E", "🫶": "♥\uFE0E", "🥰": "♥\uFE0E", "😊": "♥\uFE0E", "🤗": "♥\uFE0E", "🙏": "♥\uFE0E", "☕": "♥\uFE0E", "🤤": "♥\uFE0E",
      "👍": "+1", "👎": "−1", "😂": "ha", "🤣": "ha", "😄": "ha", "🤔": "?", "❓": "?",
      "🔥": "!", "🎉": "!", "🥳": "!", "🤩": "!", "👏": "!", "💯": "!", "🤯": "!", "😱": "!", "😮": "!", "🫪": "!", "😳": "!", "👀": "!", "🫣": "!", "💸": "!", "‼️": "!", "🎂": "!", "🤑": "!",
      "🥲": "…", "😬": "…", "😢": "…", "🫠": "…", "💔": "…", "😴": "…", "🌙": "…" };
    /* (11/12/2026) "Add those plus emojis made with letters": seven more marks and the faces made of letters; each one reads as the feeling
       of the emoji it stands for, so Goccio answers it the same way */
    const MARKS = ["★", "yum", "wow", "ooh", "…", "zz", "!!", ":)", ":D", ";)", ":(", ":P", "<3", "^^", "o_O"];
    const MARK_AS = { "★": "💯", yum: "🤤", wow: "😮", ooh: "🤔", "…": "🥲", zz: "😴", "!!": "🎉", ":)": "😊", ":D": "😂", ";)": "😊", ":(": "🥲", ":P": "😂", "<3": "❤️", "^^": "😊", o_O: "😱" };
    const tbSym = (e) => TB[e] || (MARKS.includes(e) ? e : "✓");
    const TAPS7 = ["❤️", "👍", "👎", "😂", "🤯", "🤔", "👌", ...MARKS];
    const bubble = (who, text, rx) => { const m = document.createElement("span"); m.className = "gd-m " + (who === "me" ? "gd-me" : "gd-it"); m.textContent = text;
      if (rx) { const t = document.createElement("span"); t.className = "gd-tb"; t.textContent = tbSym(rx); m.appendChild(t); m.classList.add("has-tb"); }
      sayEl.appendChild(m); while (sayEl.children.length > MAX_MSG) sayEl.firstChild.remove(); if (who === "me") toBottom(); return m; };
    let replyTo = null;
    // was a did-you-know the last thing Goccio said before this message? Then a "wow" is about the fact, not a compliment (27/11/2026)
    const afterFact = () => { let k = msgs.length - 1; while (k >= 0 && msgs[k].w === "me") k--; for (; k >= 0 && msgs[k].w !== "me"; k--) { const t = msgs[k].t || ""; if (window.__facts && [...window.__facts].some((f) => t.includes(f))) return true; } return false; };
    try { let wq = 0; const wide = () => { wq = 0; sayEl.querySelectorAll(".gd-it:not(.gd-wide):not(.gd-brew)").forEach((m) => { if (m.offsetHeight > 52 && !m.querySelector(".gd-typing")) m.classList.add("gd-wide"); }); };
      new MutationObserver(() => { if (!wq) wq = requestAnimationFrame(wide); }).observe(sayEl, { childList: true, subtree: true, characterData: true }); } catch (e) {}
    const addMsg = (who, text) => { const m = bubble(who, text); const rec = { w: who, t: text, at: Date.now() }; msgs.push(rec); m._rec = rec; saveChat(); if (who === "me") { lastMine = m; replyTo = m; try { vibe(text); if (chatT) chatT.n = (chatT.n || 0) + 1; } catch (e) {} } return m; };
    // he reacts to what you write, as a friend would in a chat (29/11/2026): a small face on your message, most of the time for a
    // message with feeling in it, now and then for a plain question, never every time. The reactions an answer sets itself come first
    const VIBES = [
      [/\b(thanks?|thank you|thx|ty|cheers|grazie|ta)\b/i, ["🙏", "❤️", "😊", "🫶"], 0.75],
      [/\b(ha(ha)+|he(he)+|lol|lmao|rofl|ahah\w*|funny|hilarious|joke|😂|🤣)\b|😂|🤣/i, ["😂", "🤣", "😄"], 0.8],
      [/\b(tuna|fish\w*|cat (pee|piss)|potato\w*|ketchup|rubber|socks?|feet|tonno|pesce|patat\w*)\b/i, ["😂", "😳", "🫣", "👀"], 0.7],
      [/\b(nailed it|perfect\w*|just right|spot on|best (cup|coffee|brew)|so good|incredible|amazing|delicious|divine|perfett\w*|buonissim\w*|ottim\w*|squisit\w*)\b/i, ["👏", "💯", "🔥", "🎉", "😍", "🙌"], 0.8],
      [/\b(love|loved|loving|adore|obsessed|favou?rite|amo|adoro|preferit\w*)\b/i, ["❤️", "😍", "🫶", "🥰"], 0.65],
      [/\b(bought|ordered|just got|arrived|landed|new (grinder|brewer|kettle|scale|machine|bag)|treated myself|comprat\w*|ordinat\w*|arrivat\w*)\b/i, ["🎉", "🙌", "🔥", "👀", "🤩"], 0.75],
      [/\b(birthday|christmas|xmas|anniversary|wedding|promotion|new job|compleanno|natale)\b/i, ["🎉", "🥳", "🎂", "❤️"], 0.8],
      [/\b(awful|terrible|horrible|disgusting|undrinkable|disaster|ruined|burnt|worst|spat|down the (sink|drain)|schifo|terribile|orribile|bruciat\w*)\b/i, ["🥲", "😬", "😢", "🫠", "💔"], 0.7],
      [/\b(too )?(sour|bitter|weak|watery|harsh|flat|muddy|acido|amaro|acquos\w*)\b/i, ["🥲", "😬", "🤔", "🫡"], 0.4],
      [/\b(spilled|spilt|dropped|broke|smashed|cracked|rovesciat\w*|rott\w*)\b/i, ["😱", "🫣", "😢", "💔"], 0.75],
      [/\b(tired|exhausted|sleepy|knackered|shattered|monday|hungover|need (a )?coffee|didn'?t sleep|stanc\w*|sonno|luned[iì])(?![\wà-ÿ])/i, ["☕", "🫠", "😴", "🤗"], 0.7],
      [/\b(wow|whoa|omg|no way|really\?|seriously|unbelievable|mind blown|davvero|incredibile|ma dai)\b|🤯|😱/i, ["🤯", "😮", "👀", "😄"], 0.6],
      [/\b(sorry|my bad|oops|whoops|scusa\w*|ops)\b/i, ["🤗", "😊", "🫶"], 0.6],
      [/\b(help|stuck|confused|lost|no idea|don'?t (get|understand)|aiuto|non capisco|perso)\b/i, ["🫡", "🤝", "💪"], 0.5],
      [/\b(expensive|pricey|costs? a fortune|rip-?off|car[oa]|costos\w*)\b|£\s?[3-9]\d\b/i, ["💸", "😮", "👀", "🫣"], 0.5],
      [/\b(cheap|bargain|deal|steal|discount|sale|affare|scont\w*|economic\w*)\b/i, ["👀", "🙌", "🤑"], 0.45],
      [/\b(geisha|gesha|anaerobic|co-?ferment\w*|competition|rare|limited|micro-?lot)\b/i, ["👀", "🤩", "🔥", "😍"], 0.5],
      [/\b(decaf|deca|decaffeinato)\b/i, ["😴", "🫡", "👍", "🌙"], 0.3],
      [/\b(espresso|flat white|cappuccino|cortado|latte)\b/i, ["☕", "🤤", "👌"], 0.2],
      [/\b(first (time|cup|brew|v60|pour)|beginner|newbie|just started|new to|prima volta|principiante)\b/i, ["🙌", "🤗", "💪", "🎉"], 0.7],
      [/\b(let'?s (brew|go|do it)|ready|brew (it|this)|start|facciamo|pront[oa]|andiamo)\b/i, ["🙌", "🔥", "☕", "💪", "🫡"], 0.5],
      [/^(hi|hey|hello|hiya|yo|morning|good (morning|afternoon|evening)|ciao|buongiorno|buonasera|salve)\b/i, ["👋", "☀️", "😊", "☕"], 0.6],
      [/\b(bye|goodbye|see you|good ?night|later|ciao ciao|a dopo|buonanotte|arrivederci)\b/i, ["👋", "🫶", "🌙", "☕"], 0.7],
      [/\b(yes|yeah|yep|sure|ok|okay|go on|s[iì]|certo|va bene)(?![\wà-ÿ])[ !.]*$/i, ["👍", "👌", "🙌"], 0.25],
      [/\b(no|nope|nah|not really|never mind)\b[ !.]*$/i, ["👌", "🫡"], 0.2],
      [/!{2,}|[A-Z]{5,}/, ["😄", "🔥", "👀", "🙌"], 0.4],
      [/\?\s*$/, ["🤔", "👀", "💡"], 0.1]];
    let lastVibe = "", vibeN = 0;
    const vibe = (text) => { const t = String(text || ""); if (!t || t.startsWith("__") || t.length > 400) return;
      for (const [re, es, pr] of VIBES) { if (!re.test(t)) continue;
        // a friend doesn't tap every message: less likely straight after a reaction, and never the same face twice running
        if (Math.random() > pr * (vibeN ? 0.6 : 1)) { vibeN = Math.max(0, vibeN - 1); return; }
        let e = es[Math.floor(Math.random() * es.length)]; if (e === lastVibe && es.length > 1) e = es[(es.indexOf(e) + 1) % es.length];
        lastVibe = e; vibeN = 2; if (lastMine) lastMine._vibed = 1; react(e, 650 + Math.random() * 900); return; }
      vibeN = Math.max(0, vibeN - 1); };
    const finishTyping = () => { if (typing) { clearInterval(typeT); clearTimeout(typeT); typing.m.classList.remove("gd-typing"); typing.m.textContent = typing.text; const after = typing.after, cont = typing.cont; typing = null; bob(false); if (cont) cont(after); else if (after) after(); } };   /* a long message's next part comes first; what was to follow it waits for the last part */   // the answer's pills come once its words are all there
    // a tapback on your last message: a heart for thanks, a laugh for jokes, a ‼️ for a fright, a ❓ when it doesn't know
    const react = (emoji, delay) => { const m = lastMine; if (!m || m.querySelector(".gd-tb")) return; setTimeout(() => { if (m.querySelector(".gd-tb")) return;
      const t = document.createElement("span"); t.className = "gd-tb"; t.textContent = tbSym(emoji); m.appendChild(t); m.classList.add("has-tb"); if (m._rec) { m._rec.r = emoji; saveChat(); } }, delay == null ? 450 : delay); };
    // your tapbacks on its messages, like iMessage: double-tap or hold one of its bubbles, pick an emoji, and it reacts
    // a question it couldn't answer, or an answer you gave a 👎, goes (anonymously) to the weekly list Goccio is taught from
    const learnSent = new Set();
    const learn = (q, why) => { q = String(q || "").trim(); if (q.length < 3 || learnSent.has(why + q) || /[?&]nolearn\b/.test(location.search)) return; learnSent.add(why + q);
      try { const body = JSON.stringify({ q, lang: LANG === "it" ? "it" : "en", why }); if (!(navigator.sendBeacon && navigator.sendBeacon("/api/learn", new Blob([body], { type: "application/json" })))) fetch("/api/learn", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {}); } catch (e) {} };
    // the question a message of its answered: the last thing you said before it
    const askedFor = (m) => { const i = msgs.indexOf(m && m._rec); for (let k = (i < 0 ? msgs.length : i) - 1; k >= 0; k--) if (msgs[k].w === "me") return msgs[k].t; return ""; };
    // nine fit a phone's row; more wait to the right, a swipe away (28/11/2026: 😱 🤯 🫪 asked for, and a few more a coffee chat calls for)
    const TAPS = ["❤️", "👍", "👎", "😂", "🔥", "☕", "🙏", "🤤", "😍", "😱", "🤯", "🫪", "🤔", "😮", "👏", "🎉", "😴", "🥲", "💯"];   // nine fit a phone's row (26/11/2026: 🔥 ☕ 🙏 added; 🤤 😍 in place of ‼️ ❓)
    const feel = (e) => { e = MARK_AS[e] || e; const docked = document.documentElement.classList.contains("gd-docked");
      if (!docked && D && !still()) { D.free(); (["❤️", "👍", "😂", "😊", "💯", "🤤", "🎉", "👌"].includes(e) ? D.happy : ["‼️", "😮", "😱", "🤯"].includes(e) ? D.surprised : ["❓", "🤔"].includes(e) ? D.hmm : D.no)(); }
      if (e === "👎" && Math.random() < 0.7) setTimeout(() => sayNow(pick([T("Oops, sorry! Try asking me another way?", "Ops, scusa! Prova a chiedermelo in un altro modo?"), T("Fair. I'm still learning, one drop at a time.", "Giusto. Sto ancora imparando, una goccia alla volta.")]), null, null), 700);
      else if (e === "❓" && Math.random() < 0.6) setTimeout(() => sayNow(pick([T("Too much? Ask me again in fewer words and I'll keep it simple.", "Troppo? Richiedimelo in poche parole e te lo spiego semplice."), T("Hmm, which bit? Ask me about any part of it.", "Mmm, quale parte? Chiedimi di qualsiasi pezzo.")]), null, null), 700);
      else if (e === "❤️" && Math.random() < 0.35) setTimeout(() => sayNow(pick([T("Aww. ☺️", "Ooh. ☺️"), T("Right back at you!", "Anche io!")]), null, null), 700);
      else if (e === "🔥" && Math.random() < 0.4) setTimeout(() => sayNow(pick([T("Hot take, I know. 🔥", "Lo so, scotta. 🔥"), T("Careful, it's freshly brewed!", "Attento, è appena fatto!")]), null, null), 700);
      else if (e === "☕" && Math.random() < 0.5) setTimeout(() => sayNow(pick([T("Kettle on? ☕", "Metto su l'acqua? ☕"), T("Coffee break it is.", "Pausa caffè, allora.")]), null, null), 700);
      else if (e === "🤤" && Math.random() < 0.5) setTimeout(() => sayNow(pick([T("Same. I'd drink that right now.", "Anche io. Lo berrei subito."), T("I know, right? 🤤", "Vero? 🤤")]), null, null), 700);
      else if (e === "😍" && Math.random() < 0.4) setTimeout(() => sayNow(pick([T("It's a beauty, isn't it?", "È una meraviglia, vero?"), T("Love at first sip.", "Amore al primo sorso.")]), null, null), 700);
      else if ((e === "😱" || e === "🤯" || e === "🫪" || e === "😮") && Math.random() < 0.5) setTimeout(() => sayNow(pick([T("I know! Coffee is wild.", "Lo so! Il caffè è pazzesco."), T("Right? I was shocked too.", "Vero? Anch'io sono rimasto a bocca aperta."), T("Mind, blown. Cup, full.", "Testa esplosa, tazza piena.")]), null, null), 700);
      else if (e === "🤔" && Math.random() < 0.5) setTimeout(() => sayNow(pick([T("Not sure? Ask me about any part of it.", "Non sei convinto? Chiedimi di qualsiasi parte."), T("Hmm, let me know what doesn't add up.", "Mmm, dimmi cosa non torna.")]), null, null), 700);
      else if ((e === "👏" || e === "🎉" || e === "💯") && Math.random() < 0.4) setTimeout(() => sayNow(pick([T("Thank you, thank you. 🙇", "Grazie, grazie. 🙇"), T("Cheers! ☕", "Salute! ☕")]), null, null), 700);
      else if (e === "😴" && Math.random() < 0.5) setTimeout(() => sayNow(pick([T("Sounds like you need a coffee.", "Mi sa che ti serve un caffè."), T("Wake-up call: kettle on?", "Sveglia: metto su l'acqua?")]), null, null), 700);
      else if (e === "👍" && Math.random() < 0.25) setTimeout(() => sayNow(pick([T("👍", "👍"), T("Glad that helps.", "Felice che ti serva."), T("Sorted!", "Fatto!")]), null, null), 700);
      else if (e === "😂" && Math.random() < 0.45) setTimeout(() => sayNow(pick([T("I'm here all week. ☕", "Sono qui tutta la settimana. ☕"), T("Ha! Glad that landed.", "Ah! Meno male che ha fatto ridere."), T("😄", "😄")]), null, null), 700);
      else if (e === "🥲" && Math.random() < 0.5) setTimeout(() => sayNow(pick([T("I know. The next cup will be better.", "Lo so. La prossima tazza andrà meglio."), T("We've all been there. Tell me what went wrong?", "Ci siamo passati tutti. Mi dici cos'è andato storto?")]), null, null), 700);
      else if (e === "🙏" && Math.random() < 0.5) setTimeout(() => sayNow(pick([T("Any time!", "Quando vuoi!"), T("Happy to help. Brew well!", "Felice di aiutarti. Buon caffè!")]), null, null), 700); };
    let picker = null; const unpick = () => { if (picker) { picker.remove(); picker = null; } };
    // how people learn they can react: once per device, under the first answer to something they asked, a small line says how.
    // It goes with the next message, and never comes back once they've reacted
    const TIP_KEY = "v60.reactTip"; let tipEl = null;
    const tipSeen = () => { try { return !!localStorage.getItem(TIP_KEY); } catch (e) { return true; } };
    const tipDone = () => { try { localStorage.setItem(TIP_KEY, "1"); } catch (e) {} if (tipEl) { tipEl.remove(); tipEl = null; } };
    const tipAfter = (m) => { return;   /* (02/12/2026) "Don't mention reactions here": no teaching line; Goccio reacting now and then shows it instead */ if (tipSeen() || !msgs.some((x) => x.w === "me")) return; const wait0 = () => { if (typing && typing.m === m) return setTimeout(wait0, 200); if (!m.isConnected || tipSeen()) return;
      tipEl = document.createElement("span"); tipEl.className = "gd-react-tip"; tipEl.textContent = matchMedia("(hover:hover)").matches ? T("Double-click or hold a message to react", "Doppio clic o tieni premuto un messaggio per reagire") : T("Double-tap or hold a message to react", "Tocca due volte o tieni premuto un messaggio per reagire");
      m.after(tipEl); try { localStorage.setItem(TIP_KEY, "1"); } catch (e) {} }; setTimeout(wait0, 300); };
    const tapOn = (m, e) => { tipDone(); const old = m.querySelector(".gd-tb"); if (old) old.remove(); m.classList.remove("has-tb");
      if (!m._rec || m._rec.r !== e) { const t = document.createElement("span"); t.className = "gd-tb"; t.textContent = tbSym(e); m.appendChild(t); m.classList.add("has-tb"); if (m._rec) m._rec.r = e;
        const its = sayEl.querySelectorAll(".gd-it:not(.gd-typing)"), lastIt = its[its.length - 1];
        // 👍 on Goccio's latest message when it asks something: a yes. 👎: a no
        if ((e === "👍" || e === "👎") && m === lastIt && /\?\s*$/.test(String((m._rec && m._rec.t) || m.textContent.replace(tbSym(e), "")))) setTimeout(() => ask(e === "👍" ? "yes" : "no", true), 450);
        else { if (e === "👎") learn(askedFor(m), "down"); feel(e); } } else if (m._rec) delete m._rec.r;
      saveChat(); };
    const bagMenu = (m) => { unpick(); const id = m.dataset.bag, b = id && bagFind(id); if (!b) return; picker = document.createElement("span"); picker.className = "gd-pick gd-bagmenu"; picker.setAttribute("role", "group"); picker.setAttribute("aria-label", shownName(b) || "");
      try { localStorage.setItem("v60.bagHold", "1"); document.querySelectorAll(".gd-bag-hint").forEach((x) => x.remove()); } catch (e) {}
      [[T("Brew", "Prepara"), "brew"], [T("Change date", "Cambia data"), "date"], [T("Delete", "Elimina"), "del"]].forEach(([t, k]) => { const x = document.createElement("button"); x.type = "button"; x.textContent = t; if (k === "del") x.className = "del";
        x.onclick = (ev) => { ev.stopPropagation(); unpick(); chipsEl.textContent = ""; if (k !== "del") addMsg("me", `${t}: ${shownName(b) || b.text || ""}`); ask(`__bag ${id} ${k}`, true); };   /* (03/12/2026) Delete from the bag's own menu: no "Delete: …" message of yours, only Goccio's one line */ picker.appendChild(x); });
      if (m.getBoundingClientRect().top < 120) picker.classList.add("below"); m.style.position = m.style.position || "relative"; m.appendChild(picker); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {} };
    window.__bagMenu = bagMenu;
    const pickFor = (m) => { if (m && m.dataset && m.dataset.bag && m.classList.contains("gd-bag") && !m.classList.contains("gd-co")) return bagMenu(m); unpick(); if (!m || !m.classList.contains("gd-it") || m.classList.contains("gd-typing")) return; picker = document.createElement("span"); picker.className = "gd-pick"; picker.setAttribute("role", "group"); picker.setAttribute("aria-label", T("React", "Reagisci"));
      TAPS7.forEach((e) => { const b = document.createElement("button"); b.type = "button"; b.textContent = tbSym(e); if (m._rec && m._rec.r === e) b.className = "on"; b.onclick = (ev) => { ev.stopPropagation(); tapOn(m, e); unpick(); }; picker.appendChild(b); });
      if (m.getBoundingClientRect().top - sayEl.getBoundingClientRect().top < 52) picker.classList.add("below"); m.appendChild(picker);
      const endF = () => picker && picker.classList.toggle("end", picker.scrollWidth - picker.clientWidth - picker.scrollLeft < 4); picker.addEventListener("scroll", endF, { passive: true }); endF();
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {} };
    { let holdT = 0, lastTap = 0, lastEl = null; const it = (e) => e.target.closest && e.target.closest(".gd-it");
      sayEl.addEventListener("pointerdown", (e) => { const m = it(e); if (!m || e.target.closest(".gd-pick, .gd-brew, .gb-pause")) return;   /* (11/12/2026) "remove reactions from Slide to brew": holding the slider, or anything on the brew card, brings no reactions */ clearTimeout(holdT); holdT = setTimeout(() => pickFor(m), 450); });
      ["pointerup", "pointercancel", "pointerleave"].forEach((t) => sayEl.addEventListener(t, () => clearTimeout(holdT)));
      sayEl.addEventListener("scroll", () => { clearTimeout(holdT); }, { passive: true });
      // full screen, as in Messages: the lower a bubble sits on the screen, the lighter its colour; kept up as the chat scrolls or grows
      { let rq = 0; const shade = () => { rq = 0; if (!document.documentElement.classList.contains("gd-full")) return; const H = innerHeight;
          sayEl.querySelectorAll(".gd-m").forEach((m) => { const r = m.getBoundingClientRect(), k = Math.max(0, Math.min(1, (r.top + r.height / 2) / H)); m.style.setProperty("--lift", k.toFixed(3)); }); };
        const ask = () => { if (!rq) rq = requestAnimationFrame(shade); };
        sayEl.addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask, { passive: true });
        new MutationObserver(ask).observe(sayEl, { childList: true, subtree: true, characterData: true }); new MutationObserver(ask).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); }
      sayEl.addEventListener("click", (e) => { if (e.target.closest(".gd-pick, .gd-brew, .gb-pause")) return; const m = it(e), now = Date.now(); if (m && m === lastEl && now - lastTap < 350) { pickFor(m); lastTap = 0; return; } lastTap = now; lastEl = m; if (!m) unpick(); });
      document.addEventListener("pointerdown", (e) => { if (picker && !picker.contains(e.target)) setTimeout(() => { if (picker && !picker.matches(":hover")) unpick(); }, 0); }, true);
      sayEl.addEventListener("contextmenu", (e) => { if (it(e)) e.preventDefault(); const bc = e.target.closest && e.target.closest(".gd-bag[data-bag]:not(.gd-co)"); if (bc) bagMenu(bc); }); }
    try { (JSON.parse(sessionStorage.getItem(CHAT_KEY) || "[]") || []).forEach((r) => { const m = bubble(r.w, r.t, r.r); m._rec = r; msgs.push(r); if (r.w === "me") lastMine = m; }); } catch (e) {}
    const say = (text, chips, mood) => { const th = thinkNext; thinkNext = null; if (!th) return sayNow(text, chips, mood); const g = ++sayGen;
      finishTyping(); chipsEl.textContent = ""; const tb = bubble("it", th.lead); tb.classList.add("gd-typing"); const dots = document.createElement("span"); dots.className = "gd-dots"; dots.innerHTML = "<i></i><i></i><i></i>"; tb.appendChild(dots); toBottom();
      toTop(lastMine, true); if (D && !still() && !CALM) { if (document.documentElement.classList.contains("gd-docked")) { D.free(); D.think(th.ms); } else D.text(true); }   /* the typing dots: the big one is already tapping away on its phone */ setTimeout(() => { tb.remove(); if (g === sayGen) { noDots = true; sayNow(th.pre + text, chips, mood); } }, th.ms); };   // its dots were these: no second set
    // long answers read like a well-written message, not a wall: numbered steps on their own lines, and the rest in short
    // paragraphs of a sentence or two. Text that already has its own line breaks is left as it is
    const tidy = (t) => { t = String(t); if (/\n/.test(t) || t.length < 200) return t;
      const steps = t.split(/\s+(?=\d{1,2}\. [A-ZÀ-Ü])/); if (steps.length > 2) return steps.map((x) => x.trim()).join("\n");
      const ss = t.replace(/([.!?])\s+(?=[A-ZÀ-Ü0-9"'‘“(])/g, "$1\u0001").split("\u0001"), out = []; let cur = "";
      for (const x of ss) { if (cur && (cur.length + x.length > 170 || (cur.match(/[.!?](\s|$)/g) || []).length >= 2)) { out.push(cur); cur = x; } else cur = cur ? cur + " " + x : x; }
      if (cur) out.push(cur); return out.join("\n\n"); };
    // an answer that could show you something asks first ("Want to see it?"), and a yes shows it, typed or tapped
    let pendingYes = null, pendingNo = null;   // pendingNo: what a no does, when the question has a better answer to no than "okay" (27/11/2026)
    // what the chat is about right now, so a short follow-up ("best one?", "another", "V60") makes sense: set from what Goccio just said
    let ctx = null, picked = new Set(), lastCo = null;   // lastCo: the coffee it last talked about, for "why that one?", "how do I brew it?"
    const BREW_ASK = /^(let'?s |please |can you |can we |could you )?(brew|make|prepare|start brewing)\b|\b(i )?(want|wanna|would like|'d like|need|am going|'m going|gonna|plan) to (brew|make|prepare)\b|\bi('m| am) (brewing|making)\b|\b(i )?(have|'ve got|got|bought|just got) (a |some |this )?(bag|pack|packet|box)( of)?\b|\bho (un |una )?(sacchetto|busta|pacco)\b|\bvoglio (preparare|fare)\b|\bbrew me\b|^prepara(mi|mo)?\b|\b(how (should|do|can|would|shall) (i|we) (brew|make|prepare)|how to (brew|make)|recipe|brew (it|this|that)|best way to brew|ricetta|come (lo|la) (preparo|faccio|estraggo)|come si prepara)\b/i;
    // its recipe: the coffee's own Brew, opened from the list
    const brewIt = (r, after, stay) => {
      /* (06/12/2026) a brew inside a coffee's card: the page only works the recipe out (its state and numbers), nothing on it moves, no
         coffee is pinned or opened, the list is not drawn again */
      if (window.__brewHereEl) { window.__pageBrew = true; try { brewThis(r, false, false); } catch (e) {} finally { window.__pageBrew = false; } setTimeout(() => { if (after) after(); }, 0); return; }
      if (!stay) closeTalk(); showCo(r); setTimeout(() => { const b = [...document.querySelectorAll("#shelf button[data-i]")].find((x) => shelf[+x.dataset.i] === r); if (!b || !b.closest(".item.brewing")) { window.__pageBrew = true; try { if (b) b.click(); else brewThis(r, false, false); } finally { window.__pageBrew = false; } }   /* (16/12/2026) the home page draws no list, so there was no button to press: the coffee never opened and its roast and process were lost (/?brew gave another recipe than the brew before) */ { const u = window.__brewUnder; if (u) [0, 120, 400].forEach((t) => setTimeout(() => scrollTo(0, u.y), t)); }   /* (05/12/2026) under a brew the page stays where it was */ if (after) after(); }, stay ? 80 : 500); };   /* (03/12/2026) under the open chat nobody watches the page arrive: no half second for it */   /* (01/12/2026) the chat opening the recipe on the page: that click must not start the chat brew again */
    // why it likes a coffee: what the bag says, in plain words
    const reasons = (r) => { const out = [], ns = notesOf(r), v = String(r.variety || ""), pr = String(r.process || "").toLowerCase();
      if (suits(r)) out.push(T("it's exactly your kind of flavours", "ha proprio i sapori che piacciono a te"));
      if (ns.length) out.push(T(`it should taste of ${andList(ns)}`, `dovrebbe sapere di ${andList(ns)}`));
      if (/gesha|geisha/i.test(v + r.name)) out.push(T("it's a Gesha: rare and very floral", "è un Gesha: raro e molto floreale"));
      else if (/sidra|pink bourbon|wush|laurina|eugenioides|sl28|sl34/i.test(v + r.name)) out.push(T(`it's ${v || "a special variety"}, which you don't see every day`, `è ${v || "una varietà speciale"}, che non si trova tutti i giorni`));
      if (/anaerobic|carbonic|co-?ferment|thermal/.test(pr)) out.push(T("it's an experimental fermentation, so expect something wild", "ha una fermentazione sperimentale: aspettati qualcosa di insolito"));
      else if (/natural/.test(pr)) out.push(T("it's a natural: sweet and fruit-forward", "è un naturale: dolce e fruttato"));
      else if (/honey/.test(pr)) out.push(T("it's a honey process: sweet, round and juicy", "è un honey: dolce, rotondo e succoso"));
      else if (/washed/.test(pr)) out.push(T("it's washed: clean and bright", "è lavato: pulito e vivace"));
      if (r.just_in) out.push(T(`it only landed ${landedOn(r)}`, `è arrivato solo ${landedOn(r)}`));
      if (!out.length && r.origin) out.push(T(`it's a ${r.origin} from ${roasteryName(r.roaster)}, who know what they're doing`, `è un ${r.origin} di ${roasteryName(r.roaster)}, che sa il fatto suo`));
      return out.slice(0, 3); };
    // a follow-up about the coffee it just named
    const aboutCo = (q) => { if (!lastCo || Date.now() - lastCo.at > 300000) return false; const r = lastCo.r, ql = q.toLowerCase();
      /* (03/12/2026) "brew it with Rao's method": the method's words are not another coffee's name, and not a question about recipes */
      const gmA = gbMethodOf(ql), qlA = gmA && !/\b(best|what'?s|whats|which|how|good)\b|\?/i.test(ql) ? ql.replace(/[’‘]/g, "'").replace(gmA.s, " ") : ql;
      { const ro2 = findRoaster(norm(q)); if (ro2 && ro2.name !== r.roaster) return false; }   // naming another roaster: a new coffee, not this one
      if (!/\b(it|this|that|this one|that one|lo|la|questo|quello)\b/i.test(ql) && (BREW_RX.test(ql) || /\b(turkish|greek|cold brew|iced|caffeine|decaf|milk|tea)\b/i.test(ql))) return false;   // "AeroPress recipe?" asks about the brewer, not this coffee
      const otherName = qlA.replace(/[^a-zà-ÿ'\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !/^(let'?s|please|can|could|you|brew|make|prepare|start|brewing|preparami|prepara|prepariamo|the|this|that|one|it|me|for|now|how|should|would|shall|recipe|ricetta|questo|quello|best|way|coffee|caff[eè]|again|some|and|with|lovely|ok|okay|yes)$/.test(w)).some((w) => !(r.name + " " + r.roaster).toLowerCase().includes(w));
      /* "What's the best V60 recipe?" asks about recipes, not the coffee he just named */
      if (!otherName && BREW_ASK.test(ql) && !/\b(best|what'?s|whats|which|how|good|hoffmann?'?s?|kasuya|rao|method|technique)\b/i.test(qlA) && (/\b(it|this|that|one|lo|la|questo|quello)\b/i.test(ql) || ql.split(/\s+/).length <= 5)) { gbStart(r, null, q); return true; }
      if (!/\b(sour|bitter|weak|watery|thin|strong|harsh|astringent|acid(ic)?|flat|muddy|dry|salty|fast|slow|clog|stall|drain|cardboard|papery|stale|metallic|burnt|rubbery|soapy|aspro|amaro|acquoso|acido)/i.test(q) && !/\bmy\b/i.test(q) && /\bwhy\b.*\b(like|love|pick|picked|chose|choose|recommend|that|this|it)\b|what'?s (so )?(good|special|great) about (it|that|this)|is it (any )?good|perch[eé] (ti piace|proprio|quello|questo|l'?hai scelto)|cosa (ha|c'?è) di (speciale|buono)/i.test(ql)) {
        const rs = reasons(r); say(T(`Because ${rs.length > 2 ? rs.slice(0, -1).join("; ") + "; and " + rs[rs.length - 1] : andList(rs)}.`, `Perché ${rs.length > 2 ? rs.slice(0, -1).join("; ") + "; e " + rs[rs.length - 1] : andList(rs)}.`), [{ t: T("Recipe", "Ricetta"), ask: T("Want the recipe?", "Vuoi la ricetta?"), f: () => brewIt(r) }], happy); lastCo.at = Date.now(); return true; }
      if (/\b(how much (is|does|for) (it|this|that|a bag)|^how much\??$|price|cost|costs|where (can|do) i (buy|get)|buy it|quanto costa|prezzo|dove lo (compro|trovo))\b/i.test(ql)) { say(r.price ? T(`About ${r.price} a bag${r.bag_g ? ` (${r.bag_g} g)` : ""}, from ${roasteryName(r.roaster)}'s own shop.`, `Circa ${r.price} la busta${r.bag_g ? ` (${r.bag_g} g)` : ""}, dal negozio di ${roasteryName(r.roaster)}.`) : T("The roaster doesn't show a price for it.", "La torrefazione non indica il prezzo."), [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(r); } }], happy); return true; }
      if (/\b(what does it taste|how does it taste|tasting notes)\b|\b(?:che sapore ha|di cosa sa)(?: quest[oa]| quell[oa]| questo caff[eè])?\s*\??\s*$/i.test(ql)) { const ns = notesOf(r); say(ns.length ? T(`The roaster says ${andList(ns)}.`, `La torrefazione dice ${andList(ns)}.`) : T("The roaster doesn't list tasting notes for it.", "La torrefazione non indica le note."), null, happy); return true; }
      return false; };
    // what you've told it, kept on this device across visits: your brewer and the flavours you like
    let mem = {}; try { mem = JSON.parse(localStorage.getItem("v60.gdMem") || "{}") || {}; } catch (e) { mem = {}; }
    const saveMem = () => { try { localStorage.setItem("v60.gdMem", JSON.stringify(mem)); } catch (e) {} };
    // the coffee you told it you bought ("I bought it"): kept for two weeks, offered first when you brew together (never assumed)
    const boughtCo = () => { try { const b = mem.bought; if (!b || Date.now() - b.at > 14 * 864e5) return null; return coffees().find((x) => x.url === b.url) || null; } catch (e) { return null; } };
    const BREW_RX = /\b(v60|chemex|aeropress|aero press|french press|cafeti[eè]re|kalita|wave|origami|clever|switch|moka|espresso|pour.?over|cold brew|orea|melitta|napoletana|filter machine|moccamaster|aiden)\b/i;
    const brewName = (b) => ({ "v60": "V60", "aeropress": "AeroPress", "aero press": "AeroPress", "french press": "French press", "cafetiere": "French press", "cafetière": "French press", "kalita": "Kalita", "wave": "Kalita", "origami": "Origami", "clever": "Clever", "switch": "Switch", "moka": "moka", "espresso": "espresso machine", "chemex": "Chemex", "pour over": "pour-over", "pourover": "pour-over", "pour-over": "pour-over", "cold brew": "cold brew", "orea": "Orea", "melitta": "Melitta", "napoletana": "napoletana", "filter machine": "filter machine", "moccamaster": "Moccamaster", "aiden": "Fellow Aiden" })[String(b).toLowerCase()] || b;
    const FLAV = [["fruity", /\b(fruit\w*|berr\w+|strawberr\w*|blueberr\w*|raspberr\w*|cherr\w*|fruttat\w*|frutti rossi|frutta)\b/i, /berr|cherr|plum|grape|apple|peach|apricot|fruit/i],
      ["citrusy", /\b(citrus\w*|lemon\w*|lime|orange|grapefruit|agrum\w*|limone|arancia)\b/i, /citrus|lemon|lime|orange|grapefruit|bergamot|mandarin|tangerine/i],
      ["chocolatey", /\b(chocolat\w*|cocoa|cacao|cioccolat\w*)\b/i, /chocolat|cocoa|cacao/i],
      ["nutty", /\b(nut\w*|hazelnut\w*|almond\w*|nocciol\w*|mandorl\w*)\b/i, /nut|almond|hazelnut|praline/i],
      ["floral", /\b(floral|flower\w*|jasmine|fiori|floreal\w*|gelsomino)\b/i, /floral|flower|jasmine|rose|lavender|hibiscus|bergamot/i],
      ["caramelly", /\b(caramel\w*|toffee|honey|sweet|dolce|miele)\b/i, /caramel|toffee|honey|brown sugar|molasses|maple|butterscotch/i],
      ["tropical", /\b(tropical\w*|mango|pineapple|passion ?fruit|tropicale|ananas)\b/i, /mango|pineapple|passion|papaya|guava|lychee|tropical/i],
      ["boozy", /\b(boozy|winey|wine|rum|whisk(e)?y|vinos\w*|liquoros\w*)\b/i, /wine|rum|whisk|boozy|liqueur/i]];
    const flavsIn = (t) => FLAV.filter(([, rx]) => rx.test(t)).map(([k]) => k);
    const likeName = (k) => T(k, { fruity: "fruttati", citrusy: "agrumati", chocolatey: "al cioccolato", nutty: "alla frutta secca", floral: "floreali", caramelly: "caramellati", tropical: "tropicali", boozy: "liquorosi" }[k] || k);
    const suits = (r) => (mem.likes || []).filter((k) => { const f = FLAV.find(([kk]) => kk === k); return f && f[2].test(notesOf(r).join(" ")); }).length;
    let sinceAsk = 0;
    const ctxFrom = (text) => { const t = String(text);
      if (/new coffees landed|caff[eè] nuovi|arrivati tanti caff/i.test(t)) ctx = { t: "new", at: Date.now() };
      else if (/caffeine stays|la caffeina resta/i.test(t)) ctx = { t: "caffeine", at: Date.now() };
      else if (/what are we brewing\?|cosa prepariamo\?|how'?s your coffee today\?|com'?è il tuo caff[eè] oggi\?|what are you (brewing|drinking)|cosa stai (bevendo|preparando)/i.test(t)) ctx = { t: "brewing", at: Date.now() }; };
    // one of today's new coffees, the most interesting first (notes, a special variety or process), never the same one twice in a visit
    const pickNew = (again, brew, then) => { const bw = String(brew || "").toLowerCase(), forEsp = /espresso|moka/.test(bw), forFilter = !!bw && !forEsp;
      const fits = (r) => forFilter ? ((r.roast_for === "filter" || /^(v?light)$/.test(r.roast || "")) ? 3 : 0) - ((r.roast_for === "espresso" || /dark/.test(r.roast || "")) ? 6 : 0) : forEsp ? ((r.roast_for === "espresso" || /medium|dark/.test(r.roast || "")) ? 3 : 0) - (r.roast_for === "filter" ? 2 : 0) : 0; const pool0 = (typeof shelf !== "undefined" ? shelf : []).filter((r) => r.just_in), pool = pool0.length ? pool0 : (typeof shelf !== "undefined" ? shelf : []).filter((r) => r.new);
      const fresh = pool.filter((r) => !picked.has(r.url)); const list = fresh.length ? fresh : pool; if (!list.length) return say(T("Nothing new has landed yet today. Ask me again later!", "Oggi non è ancora arrivato niente di nuovo. Richiedimelo più tardi!"), null, hmm);
      const score = (r) => fits(r) + suits(r) * 3 + (notesOf(r).length ? 2 : 0) + (/gesha|geisha|sidra|pink bourbon|wush|laurina|eugenioides/i.test(r.variety || r.name || "") ? 2 : 0) + (/natural|anaerobic|honey|carbonic|co-?ferment/i.test(r.process || "") ? 1 : 0) + Math.random() * 1.5;
      const r = list.map((x) => [score(x), x]).sort((a, b) => b[0] - a[0])[0][1]; picked.add(r.url); lastCo = { r, at: Date.now() };
      const lead = again ? pick([T("How about this one: ", "Che ne dici di questo: "), T("Another good one: ", "Un altro buono: "), T("Then try ", "Allora prova ")]) : pick([T("My pick of today's: ", "Il mio preferito di oggi: "), T("If I had to choose one today: ", "Se dovessi sceglierne uno oggi: "), T("This one caught my eye: ", "Questo mi ha colpito: ")]);
      const yours = suits(r) ? T(" Right up your street.", " Proprio nel tuo stile.") : "", br = bw ? (fits(r) > 0 ? T(` Roasted for ${forEsp ? "espresso" : "filter"}, so it suits ${/^[aeiou]/i.test(brewName(bw)) ? "an" : "a"} ${brewName(bw)}.`, ` Tostato per ${forEsp ? "espresso" : "filtro"}, perfetto per ${brewName(bw)}.`) : "") : mem.brewer && Math.random() < 0.5 ? T(` Lovely in your ${brewName(mem.brewer)}.`, ` Ottimo nel tuo ${brewName(mem.brewer)}.`) : "";
      if (then) { say(lead + describe(r) + " " + then(r), null, happy); return r; }
      say(lead + describe(r) + yours + br, [{ t: T("Show me", "Fammelo vedere"), f: () => { closeTalk(); showCo(r); } }], happy); ctx = { t: "pick", at: Date.now(), brew: bw || null }; return r; };


