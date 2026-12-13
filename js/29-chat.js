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
 } }
