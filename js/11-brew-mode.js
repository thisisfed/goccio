  // ---------- the brew's sounds ----------
  let audioCtx = null;
  function tone(freq, len, gain) {
    if (!prefs.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const a = audioCtx, o = a.createOscillator(), g = a.createGain();
      o.frequency.value = freq; g.gain.value = 0.0001; o.connect(g); g.connect(a.destination); o.start();
      g.gain.exponentialRampToValueAtTime(gain, a.currentTime + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + len); o.stop(a.currentTime + len + 0.05);
    } catch (e) {}
  }
  window.__tone = tone;   // the chat brew uses the same tones (29/11/2026)
