    // ---- talking: tap the drop and ask it something. It answers in a bubble, the words typing themselves out while it bobs.
    // It knows a handful of things for certain (what's new, a coffee to try, sour or bitter, ratio, temperature, grind, the processes,
    // what Goccio means, how many coffees and roasters, the time, the weather where you are) and looks coffee words up in the list.
    // Anything else, it says it doesn't know
  { let talking = false, openTalk = () => {}, closeTalk = () => {}; const el = $("gdrop");
    const D = makeBuddy(el, { paused: () => talking, tap: () => talking ? closeTalk() : openTalk() }); window.__gdBuddy = D;
    if (D) { const { happy, curious, yes, smile, hmm, surprised, dance } = D, still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/*= js/chat/01-talk.js */
/*= js/chat/02-brew-setup.js */
/*= js/chat/03-brew-card.js */
/*= js/chat/04-bags-scan.js */
/*= js/chat/05-brew-start.js */
/*= js/chat/06-facts-replies.js */
/*= js/chat/07-early.js */
/*= js/chat/08-answers.js */
/*= js/chat/09-names-ask.js */
/*= js/chat/10-small-talk-bar.js */
    // to try a move out: ?move=hypno (or any of his moves: laserBeta, betaAsk, rolypoly, boop…) brings him into view and plays it,
    // then again every 9 seconds, for as long as the page is open with it
    { const mv = (new URLSearchParams(location.search).get("move") || (location.hash.match(/move=(\w+)/) || [])[1] || "").trim();
      if (mv && typeof D[mv] === "function") { const run = () => { const r0 = el.getBoundingClientRect(); if (r0.bottom < 60 || r0.top > innerHeight - 60) el.scrollIntoView({ block: "center" });
          setTimeout(() => { D.free(); D[mv](); const tb0 = $("askGoccio"); if (tb0 && typeof tb0[mv] === "function") tb0[mv](); }, 600); setTimeout(run, mv === "grin" ? 5000 : 9000); }; setTimeout(run, 3500); } } } }
