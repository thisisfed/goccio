  // ---------- BREW MODE ----------
  // The big number is always the thing to act on: grams while pouring, seconds while waiting,
  // time left while draining.
  // Timing: elapsed = wall clock now − wall clock at start. Nothing accumulates frame by frame, so
  // there is no drift, and a phone that sleeps or throttles the tab is still right when it wakes.
  // (performance.now() can pause while an iPhone is locked; Date.now() doesn't.)
  const bv = { running: false, t0: 0, paused: 0, raf: 0, lastIdx: -2, lastTick: null, wake: null, audio: null };
  const now = () => Date.now();
  const elapsed = () => bv.running ? (now() - bv.t0) / 1000 : bv.paused;

  function tone(freq, len, gain) {
    if (!prefs.sound) return;
    try {
      bv.audio = bv.audio || new (window.AudioContext || window.webkitAudioContext)();
      const a = bv.audio, o = a.createOscillator(), g = a.createGain();
      o.frequency.value = freq; g.gain.value = 0.0001; o.connect(g); g.connect(a.destination); o.start();
      g.gain.exponentialRampToValueAtTime(gain, a.currentTime + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + len); o.stop(a.currentTime + len + 0.05);
    } catch (e) {}
  }
  window.__tone = tone;   // the chat brew uses the same tones (29/11/2026)
  /* (04/12/2026) Federico's picks, all in Goccio's voice (a gliding "bloop" and small sparkles): Start "Ready", Countdown
     "Bubbles", Countdown ends "Pop", Brew done "Big Goccio". The timer here and the chat brew both play them */
  function glide(t, f, to, dur, gain, slide) {
    if (!prefs.sound) return;
    try {
      bv.audio = bv.audio || new (window.AudioContext || window.webkitAudioContext)(); const a = bv.audio; if (a.resume) a.resume();
      const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
      o.frequency.setValueAtTime(f, t0); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t0 + (slide || dur * .7));
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + .05);
    } catch (e) {}
  }
  const sparkle = (t, fs, step, gain) => fs.forEach((f, i) => glide(t + i * (step || .07), f, f, .25, gain || .06));
  const SOUNDS = {
    start: () => { glide(0, 250, 750, .34, .24, .26); sparkle(.3, [2349, 1760]); },
    count: (s) => { const m = [1, 1.26, 1.12, 1][s] || 1; glide(0, 500 * m, 800 * m, .09, .16); },   // 3, 2, 1: a step higher each second
    end: () => { glide(0, 400, 1200, .14, .26, .1); sparkle(.12, [2637], .07, .08); },
    done: () => { glide(0, 250, 1000, .45, .26, .34); sparkle(.4, [1760, 2093, 2349, 2637, 3136], .06); }
  };
  window.__gSound = (k, s) => { try { SOUNDS[k] && SOUNDS[k](s); } catch (e) {} };
  const canBuzz = typeof navigator.vibrate === "function";
  const buzz = (p) => { if (prefs.buzz && canBuzz) { try { navigator.vibrate(p); } catch (e) {} } };

  // Screen Wake Lock: on by default in brew mode; the browser drops it when the tab hides, so re-take it on return
  async function wakeOn() {
    if (!prefs.keepAwake) { wakeOff(); wakeChip(""); return; }
    if (bv.wake && !bv.wake.released) return;
    try {
      if ("wakeLock" in navigator) {
        bv.wake = await navigator.wakeLock.request("screen");
        bv.wake.addEventListener && bv.wake.addEventListener("release", () => { if (!$("bv").hidden && prefs.keepAwake && document.visibilityState === "visible") wakeChip("Screen may dim, tap"); });
        wakeChip(""); return;
      }
    } catch (e) {}
    wakeChip("Screen may dim");   // no Wake Lock here: on iPhone, update iOS or set Auto-Lock to Never
  }
  const wakeOff = () => { try { bv.wake && bv.wake.release(); } catch (e) {} bv.wake = null; };
  document.addEventListener("visibilitychange", () => { if (!$("bv").hidden && document.visibilityState === "visible") { wakeOn(); tick(); } });
  // the chip says "Keep screen on"; if the lock can't be held it says so, same size, orange dot
  function wakeChip(warn) { const b = $("optWake"); b.textContent = warn || "Keep screen on"; b.classList.toggle("warn", !!warn); b.dataset.warn = warn || ""; }
  function renderBvOpts() {
    $("optWake").setAttribute("aria-pressed", String(!!prefs.keepAwake));
    $("optSound").setAttribute("aria-pressed", String(!!prefs.sound));
    $("optBuzz").setAttribute("aria-pressed", String(!!prefs.buzz)); $("optBuzz").hidden = true;   // iPhone Safari has no vibration API
  }
  $("optWake").onclick = () => { prefs.keepAwake = !prefs.keepAwake; savePrefs(); renderBvOpts(); prefs.keepAwake ? wakeOn() : wakeOff(); };
  $("optSound").onclick = () => { prefs.sound = !prefs.sound; savePrefs(); renderBvOpts(); if (prefs.sound) SOUNDS.end(); };
  $("optBuzz").onclick = () => { prefs.buzz = !prefs.buzz; savePrefs(); renderBvOpts(); buzz(40); };

  function openBrew() { countUse("brew"); try { HS.brew(); } catch (e) {}
    if (!recipe) render();
    const r = recipe;
    if ($("rbody").hidden || r.kind === "steps") return;
    if (!r.bagTaken) { r.bagTaken = true; bagUsed(r.dose); }   // starting the brew takes the grams off the bag, once per recipe
    $("bvCoffee").textContent = `${BREWERS[r.brewer].name} / ${coffeeTitle(state, r)} / ${grindLine(r.clicks)} / ${r.temp}°C / ${r.dose}→${r.water} g`;
    $("bvDrain").textContent = r.kind === "pour" ? "Drained" : "Done";
    if (r.kind === "shot") $("bvCoffee").textContent = `Espresso / ${coffeeTitle(state, r)} / ${grindLine(r.clicks)} / ${r.temp}°C / ${r.dose} g in, ${r.water} g out`;
    const T = r.hi + 20;
    $("bvBar").innerHTML = `<div class="win" style="left:${(r.lo / T) * 100}%;width:${((r.hi - r.lo) / T) * 100}%"></div>` +
      r.pours.map((p, i) => `<div class="seg" id="sg${i}" style="left:${(p.t / T) * 100}%;width:${Math.max(1.2, (p.dur / T) * 100)}%"></div>`).join("") + '<div class="head" id="bvHead" style="left:0"></div>';
    $("bv").hidden = false; document.body.style.overflow = "hidden";
    // hide the browser's own bars where allowed (Android, desktop); iOS keeps them
    try { const el = document.documentElement; if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); } catch (e) {}
    renderBvOpts(); wakeOn();
    resetBrew(); $("bvGo").focus();
  }
  function closeBrew() {
    stopLoop(); wakeOff(); $("bv").hidden = true; document.body.style.overflow = "";
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) {}
  }
  function resetBrew() { stopLoop(); bv.paused = 0; bv.lastIdx = -2; bv.lastTick = null; $("bvGo").textContent = "Start"; $("bvGo").classList.remove("running"); $("bvDrain").hidden = true; $("bvReset").hidden = false; tick(); }
  function stopLoop() { bv.running = false; cancelAnimationFrame(bv.raf); }
  function toggleBrew() {
    if (bv.running) { bv.paused = (now() - bv.t0) / 1000; stopLoop(); $("bvGo").textContent = "Resume"; $("bvGo").classList.remove("running"); tick(); return; }
    try { bv.audio = bv.audio || new (window.AudioContext || window.webkitAudioContext)(); bv.audio.resume && bv.audio.resume(); } catch (e) {}
    wakeOn();
    bv.t0 = now() - bv.paused * 1000; bv.running = true; $("bvGo").textContent = "Pause"; $("bvGo").classList.add("running"); loop();
  }
  function loop() { tick(); if (bv.running) bv.raf = requestAnimationFrame(loop); }
  // exact drawdown, to the second, straight into the journal form
  // straight to the journal, no smooth scroll: jump now, and again once leaving full screen has settled (it can reset the scroll)
  function toJournal() { try { const m = location.hash.match(/^#brew=([^&]+)/); window.__brewUrl = m ? decodeURIComponent(m[1]) : ((state.bag && state.bag.url) || ""); } catch (e) {} snapJ(); location.hash = "#journal"; requestAnimationFrame(() => scrollTo(0, 0)); }   /* (30/11/2026) after a brew: the Journal page */
  function drained() {
    const sec = Math.floor(elapsed());
    const r = recipe;
    closeBrew();
    if (r.kind === "shot") {
      $("ddIn").value = `${sec} s`;
      const v = sec < r.lo - 2 ? `fast, target ${r.lo}–${r.hi} s` : sec > r.hi + 2 ? `slow, target ${r.lo}–${r.hi} s` : "in the window";
      $("ddHint").innerHTML = ""; ddTitle(`${v === "in the window" ? "Shot in the window" : "Shot ran " + v}. Now pick what you taste.`);
      SOUNDS.done(); buzz([40, 60, 40]); updateSuggest(); toJournal(); return;
    }
    if (r.kind !== "pour") { SOUNDS.done(); buzz([40, 60, 40]); toJournal(); return; }
    $("ddIn").value = fmt(sec);
    const v = sec < r.lo - 5 ? `fast, target ${fmt(r.lo)}–${fmt(r.hi)}` : sec > r.hi + 10 ? `slow, target ${fmt(r.lo)}–${fmt(r.hi)}` : "in the window";
    $("ddHint").innerHTML = ""; ddTitle(`Drained ${v}. Now pick what you taste.`);
    SOUNDS.done(); buzz([40, 60, 40]);
    updateSuggest();
    toJournal();
  }

  function setNow(cls, pill, lbl, big, unit, how, sub) {
    $("bvNow").className = "bv-now " + cls; $("bvState").textContent = pill; $("bvLbl").textContent = lbl;
    $("bvBig").textContent = big; $("bvUnit").textContent = unit; $("bvUnit").hidden = !unit;
    $("bvHow").textContent = how && !/[.!?…]$/.test(how.trim()) ? how.trim() + "." : how;   // every instruction ends with a full stop
    $("bvSub").innerHTML = sub;   // sub is built from numbers only
  }

  function tick() {
    const r = recipe; if (!r) return;
    const idle = !bv.running && bv.paused === 0;
    const el = elapsed();
    const P = r.pours, imm = r.kind === "imm";
    let idx = -1;
    if (!idle) for (let i = 0; i < P.length; i++) if (P[i].t <= el) idx = i;
    const cur = idx >= 0 ? P[idx] : null, next = P[idx + 1] || null, after = P[idx + 2] || null;
    const prevTo = idx > 0 ? (P.slice(0, idx).filter((p) => !p.act).pop() || { to: 0 }).to : 0;
    const inPour = cur && el < cur.t + cur.dur;
    const afterLast = idx === P.length - 1 && !inPour;

    if (bv.running && idx !== bv.lastIdx) { if (idx >= 0 && idx > bv.lastIdx) { (bv.lastIdx < 0 ? SOUNDS.start : SOUNDS.end)(); buzz([90]); } bv.lastIdx = idx; }
    if (bv.running && next) { const left = Math.ceil(next.t - el); if (left <= 3 && left >= 1 && bv.lastTick !== left) { bv.lastTick = left; SOUNDS.count(left); } }

    $("bvClock").textContent = fmt(Math.floor(el));
    // same slots in every phase: pill, label, big number, instruction (2 lines), one detail line, progress
    let expected = 0, nextLbl = "Then", nextT = "", nextCd = "", prog = 0;
    const n = P.length, cd = (sec) => fmt(Math.max(0, Math.ceil(sec)));
    const what = (p) => p.act ? `${fmt(p.t)} → ${p.lbl}` : `${fmt(p.t)} → ${p.to} g`;
    const endTxt = imm ? (r.lo === r.hi ? `Done at ${fmt(r.hi)}` : `Pour from ${fmt(r.lo)}, by ${fmt(r.hi)}`) : `Drain, done by ${fmt(r.hi)}`;
    const word = imm ? "Step" : "Pour";
    if (r.kind === "shot") {   // one pull: the weight to stop at stays big, the clock runs, the window shows where you are
      const tgt = `Target ${r.lo}–${r.hi} s`;
      expected = r.water;
      if (idle) { setNow("idle", "Ready", "Stop the shot at", r.water, "g", "Cup on the scale and tared. Press Start the moment the shot starts.", `${r.dose} g in, 1:${r.ratio}, ${r.lo}–${r.hi} s`); nextT = "Stop at the weight, tap Done"; }
      else if (el < r.lo) { prog = clamp(el / r.lo, 0, 1); setNow("pour", "Pulling", "Stop at", r.water, "g", "Watch the scale. Stop the shot at the weight, then tap Done.", tgt); nextLbl = "Window"; nextT = `${r.lo}–${r.hi} s`; nextCd = cd(r.lo - el); }
      else if (el <= r.hi) { prog = clamp((el - r.lo) / Math.max(1, r.hi - r.lo), 0, 1); setNow("drain", "In the window", "Stop at", r.water, "g", "Stop at the weight, then tap Done.", tgt); nextT = "Log how it tastes"; }
      else { prog = 1; setNow("over", "Over time", "Stop at", r.water, "g", "Running slow. Stop at the weight and tap Done.", tgt); nextT = "Log how it tastes"; }
    } else if (idle) {
      setNow("idle", "Ready", imm ? "Pour all the water" : "First pour", P[0].to, "g", "Tare with the coffee in. Press Start as you begin to pour.", `${imm ? n : P.filter((p) => !p.act).length || n} ${imm ? "steps" : "pours"}, done by ${fmt(r.hi)}`);
      nextT = n > 1 ? what(P[1]) : endTxt;
    } else if (inPour) {
      const k = clamp((el - cur.t) / cur.dur, 0, 1);
      prog = k;
      if (cur.act) { expected = prevTo; setNow("pour act", `${word} ${idx + 1} of ${n}`, "Now", cur.lbl, "", cur.note, `${Math.max(0, Math.ceil(cur.t + cur.dur - el))} s`); }
      else { expected = prevTo + (cur.to - prevTo) * k;
        setNow("pour", `${word} ${idx + 1} of ${n}`, "Scale to", cur.to, "g", cur.note, `+${Math.round(pourAdd(r, idx))} g in ${Math.max(0, Math.ceil(cur.t + cur.dur - el))} s`); }
      if (next) { nextLbl = "Next"; nextT = what(next); nextCd = cd(next.t - el); } else nextT = endTxt;
    } else if (!afterLast) {
      expected = cur.act ? prevTo : cur.to;
      const left = next.t - el, gap = next.t - (cur.t + cur.dur);
      prog = gap > 0 ? clamp(1 - left / gap, 0, 1) : 1;
      const rest = imm && next.lbl === "Pour";   // the cafetière's long rest: the fines sink while you wait
      if (next.act) setNow("wait", rest ? "Resting" : imm ? "Steeping" : "Wait", `${next.lbl} in`, cd(left), "", left <= 5 ? "Get ready." : rest ? "Hands off. The fines are sinking, so the cup pours clean." : next.note, `${word} ${idx + 2} of ${n}`);
      else setNow("wait", "Wait", `${word} ${idx + 2} of ${n}`, next.to, "g", left <= 5 ? "Get ready to pour." : "Hands off. Let it settle.", `Pour in ${cd(left)}, +${Math.round(pourAdd(r, idx + 1))} g`);
      nextT = after ? what(after) : endTxt;
      if (after) nextCd = cd(after.t - el);
    } else if (imm) {
      expected = r.water; prog = 1;
      setNow("drain", "Done", "Brewed in", fmt(Math.floor(cur.t + cur.dur)), "", r.brewer === "press" ? "Leave the last bit in the press: it’s all silt. Tap Done, then log how it tastes." : r.brewer === "cupping" ? "Tap Done, then write down what each cup tasted of." : "Tap Done, then log how it tastes.", "");
      nextT = "Log how it tastes";
    } else {
      expected = r.water;
      const end = cur.t + cur.dur;
      prog = el < r.lo ? clamp((el - end) / Math.max(1, r.lo - end), 0, 1) : clamp((el - r.lo) / Math.max(1, r.hi - r.lo), 0, 1);
      const tgt = `Target ${fmt(r.lo)}–${fmt(r.hi)}`;
      if (el < r.lo) setNow("drain", "Drawdown", "Window opens in", cd(r.lo - el), "", "Let it drain. Tap Drained when the bed goes dry.", tgt);
      else if (el <= r.hi) setNow("drain", "In the window", "Time left", cd(r.hi - el), "", "Tap Drained the moment the bed goes dry.", tgt);
      else { prog = 1; setNow("over", "Over time", "Over by", fmt(Math.floor(el - r.hi)), "", "Still dripping. Tap Drained when it stops.", tgt); }
      nextT = "Log how it tastes";
    }
    $("bvThen").textContent = nextT ? `${nextLbl}: ${nextT}` : ""; $("bvNextLbl").textContent = nextLbl; $("bvNextT").textContent = nextT; $("bvNextCd").textContent = nextCd;

    P.forEach((p, i) => { const on = i === idx && inPour, done = i < idx || (i === idx && !inPour);
      const sg = $("sg" + i); if (sg) sg.className = "seg" + (p.act ? " act" : "") + (on ? " on" : done ? " done" : ""); });
    const T = r.hi + 20; const h = $("bvHead"); if (h) h.style.left = `${clamp(el / T, 0, 1) * 100}%`;
    // Drained (Done for immersion) is live from the last step on
    const canDrain = idx === P.length - 1 && (bv.running || bv.paused > 0);
    $("bvDrain").hidden = !canDrain; $("bvReset").hidden = canDrain;
    if (canDrain && !brewDone) { snapJ(); brewDone = true; try { brewDoneUI(true); } catch (e) {} $("logBox").classList.remove("saved"); $("logBox").classList.add("quick"); $("suggest").hidden = true; journalOn(); }   // the last pour is in: the brew is at its end, the Journal appears
    if (bv.running && el > r.hi + 240) { stopLoop(); $("bvGo").textContent = "Resume"; }
  }

  $("startBrew").onclick = openBrew; $("dockGo").onclick = openBrew;
  { const seen = new Set();   // hide the brew bar while Start brewing or the end of the page is on screen
    new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); $("dock").classList.toggle("off", seen.size > 0); })
      .observe($("startBrew")); }
  { const vis = new Set();   // entries only report what changed, so keep track of every target still on screen
    const io = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); $("dock").classList.toggle("end", vis.size > 0); });
    io.observe($("credit")); io.observe(document.querySelector("footer")); }
  { // and while you're back up above Coffees (the top of the page), as at the footer
    const upd = () => $("dock").classList.toggle("up", $("sh").getBoundingClientRect().top > (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--top-h")) || 49));
    addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd(); }
  $("bvClose").onclick = closeBrew; $("bvGo").onclick = toggleBrew; $("bvReset").onclick = () => { const b = $("bvReset");   // mid-brew, a slipped thumb must not wipe the timer: the first tap asks, the second resets
    if (bv.running && !b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = LANG === "it" ? "Azzerare?" : "Reset?"; clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove("armed"); b.textContent = LANG === "it" ? "Azzera" : "Reset"; }, 3000); return; }
    clearTimeout(b._t); b.classList.remove("armed"); b.textContent = LANG === "it" ? "Azzera" : "Reset"; resetBrew(); }; $("bvDrain").onclick = drained;
  document.addEventListener("keydown", (e) => {
    if ($("bv").hidden) return;
    if (e.key === "Escape") closeBrew();
    if (e.code === "Space") { e.preventDefault(); toggleBrew(); }
  });

