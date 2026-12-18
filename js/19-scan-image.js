  // ---------- scan the bag: read the label on this device (PP-OCR since 28/11/2026, see "the label reader" below; Tesseract, here, is the fallback) ----------
  // Pipeline: photo → clean-up (flatten light, fix polarity, straighten, binarise) → OCR in two passes →
  // parse each field against coffee vocabulary (fuzzy, several languages) → a review sheet you can edit.
  // Nothing leaves the phone except the one-off download of the reader itself.
  let ocrLib = null;
  const OCR = window.__ocrBase ? { src: window.__ocrBase + "tesseract.js/dist/tesseract.min.js", opts: { workerPath: window.__ocrBase + "tesseract.js/dist/worker.min.js",
      corePath: window.__ocrBase + "tesseract.js-core", langPath: window.__ocrBase + "@tesseract.js-data/eng/4.0.0_best_int" } }
    : { src: "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js", opts: {} };
  const loadOcr = () => ocrLib || (ocrLib = new Promise((ok, no) => { const sc = document.createElement("script");
    sc.src = OCR.src; sc.onload = () => ok(window.Tesseract); sc.onerror = () => { ocrLib = null; no(new Error("load")); }; document.head.appendChild(sc); }));
  const newWorker = async (T, logger) => { const w = await T.createWorker("eng", 1, { ...OCR.opts, ...(logger ? { logger } : {}) });
    await w.setParameters({ tessedit_pageseg_mode: "11", preserve_interword_spaces: "1" }); return w; };   // 11 = sparse text: labels are blocks, not paragraphs
  const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/ø/g, "o").replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/ł/g, "l").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();   // (15/12/2026) letters that have no accent to drop: Langøra is LANGORA on its bag

  // ---- 1. image clean-up. Each step targets one failure: uneven light and glare, light-on-dark foil, tilt, faint print ----
  function loadImg(file) { return new Promise((ok, no) => { const img = new Image(); img.onload = () => ok(img); img.onerror = no; img.src = URL.createObjectURL(file); }); }
  function toCanvas(src, long = 1700) {   // 12 MP photos read as well at ~1700 px and several times faster
    const w0 = src.videoWidth || src.naturalWidth || src.width, h0 = src.videoHeight || src.naturalHeight || src.height;
    const k = Math.min(1.6, long / Math.max(w0, h0)), c = document.createElement("canvas");
    c.width = Math.round(w0 * k); c.height = Math.round(h0 * k); c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); return c;
  }
  const lum = (c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, g = new Float32Array(c.width * c.height);
    for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return g; };
  // the darkest channel of each pixel: white print stays bright, while any coloured label (blue, lime, lilac) drops, even one as
  // light as the print in plain luminance (white on lime is nearly invisible in grey)
  const minCh = (c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, g = new Float32Array(c.width * c.height);
    for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = Math.min(d[i], d[i + 1], d[i + 2]); return g; };
  // a coloured sticker with the coffee's details (white print on lime, teal, pink…) is often a small part of the photo: find the
  // biggest solid block of one strong colour, cut it out of the full photo, enlarge it, and turn it into dark print on white
  // (colour strength x brightness: the label comes out light, white or black print dark). Null when there's no such block
  function panel(src, gamma = 1.4, minPart = 0.025, sat = 0.4, minFill = 0.62) {
    const w0 = src.naturalWidth || src.width, h0 = src.naturalHeight || src.height, W = 180, H = Math.max(1, Math.round(h0 * W / w0));
    const t = document.createElement("canvas"); t.width = W; t.height = H; const tx = t.getContext("2d", { willReadFrequently: true }); tx.drawImage(src, 0, 0, W, H);
    const d = tx.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H);
    for (let i = 0, j = 0; j < m.length; i += 4, j++) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); m[j] = mx > 80 && (mx - mn) / mx > sat ? 1 : 0; }
    let best = null; const seen = new Uint8Array(W * H), st = [];
    for (let s0 = 0; s0 < m.length; s0++) { if (!m[s0] || seen[s0]) continue; let n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; st.push(s0); seen[s0] = 1;
      while (st.length) { const q = st.pop(), x = q % W, y = (q - x) / W; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && m[q - 1] && !seen[q - 1]) { seen[q - 1] = 1; st.push(q - 1); } if (x < W - 1 && m[q + 1] && !seen[q + 1]) { seen[q + 1] = 1; st.push(q + 1); }
        if (y > 0 && m[q - W] && !seen[q - W]) { seen[q - W] = 1; st.push(q - W); } if (y < H - 1 && m[q + W] && !seen[q + W]) { seen[q + W] = 1; st.push(q + W); } }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, fill = n / (bw * bh), part = bw * bh / (W * H);
      if (part < minPart || part > 0.6 || fill < minFill || bw < 14 || bh < 14) continue;   // a sticker is a solid rectangle; leaves outside a window are not
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) continue;              // and it sits inside the photo, not cut by its edge
      if (!best || n * fill > best.sc) best = { sc: n * fill, x0, y0, bw, bh }; }
    if (!best) return null;
    const f = w0 / W, sx = best.x0 * f, sy = best.y0 * f, sw = best.bw * f, sh = best.bh * f, k = Math.min(3, 1500 / sw);
    const c = document.createElement("canvas"); c.width = Math.round(sw * k); c.height = Math.round(sh * k);
    const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
    const im = x.getImageData(0, 0, c.width, c.height), p = im.data, v = new Float32Array(c.width * c.height); let sum = 0;
    for (let i = 0, j = 0; j < v.length; i += 4, j++) { const mx = Math.max(p[i], p[i + 1], p[i + 2]), mn = Math.min(p[i], p[i + 1], p[i + 2]); v[j] = mx ? (mx - mn) / mx * mx : 0; sum += v[j]; }
    const ref = Math.max(20, sum / v.length * 0.9);
    for (let i = 0, j = 0; j < v.length; i += 4, j++) { const g = Math.round(255 * Math.pow(Math.min(1, v[j] / ref), gamma)); p[i] = p[i + 1] = p[i + 2] = g; }
    x.putImageData(im, 0, 0);
    return { canvas: c, sx, sy, k, w0, sw, sh };
  }
  // the roaster's web address printed tone on tone on the bag itself, under the paper label: near invisible, but always
  // there. The strip under the label, its grain smoothed away and what little contrast it has stretched to the full
  function darkLabel(src) {   // a paper label on a dark bag: the biggest bright block with the dark bag under it. Glare on the foil may join it from above, so only its foot is trusted
    const w0 = src.naturalWidth || src.width, h0 = src.naturalHeight || src.height, W = 200, H = Math.max(1, Math.round(h0 * W / w0));
    const t = document.createElement("canvas"); t.width = W; t.height = H; const tx = t.getContext("2d", { willReadFrequently: true }); tx.drawImage(src, 0, 0, W, H);
    const d = tx.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H), dk = new Uint8Array(W * H);
    for (let i = 0, j = 0; j < m.length; i += 4, j++) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); m[j] = mx > 150 && (mx - mn) / mx < 0.2 ? 1 : 0; dk[j] = mx < 90 ? 1 : 0; }
    const part = (xa, ya, xb, yb) => { let n = 0, t2 = 0; for (let y = Math.max(0, ya); y <= Math.min(H - 1, yb); y++) for (let x = Math.max(0, xa); x <= Math.min(W - 1, xb); x++) { t2++; n += dk[y * W + x]; } return t2 ? n / t2 : 0; };
    let best = null; const seen = new Uint8Array(W * H), st = [];
    for (let s0 = 0; s0 < m.length; s0++) { if (!m[s0] || seen[s0]) continue; let n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; st.push(s0); seen[s0] = 1;
      while (st.length) { const q = st.pop(), x = q % W, y = (q - x) / W; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && m[q - 1] && !seen[q - 1]) { seen[q - 1] = 1; st.push(q - 1); } if (x < W - 1 && m[q + 1] && !seen[q + 1]) { seen[q + 1] = 1; st.push(q + 1); }
        if (y > 0 && m[q - W] && !seen[q - W]) { seen[q - W] = 1; st.push(q - W); } if (y < H - 1 && m[q + W] && !seen[q + W]) { seen[q + W] = 1; st.push(q + W); } }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, fill = n / (bw * bh);
      if (bw * bh / (W * H) < 0.03 || fill < 0.45 || bw < 20 || bh < 20 || x0 === 0 || y1 === H - 1 || x1 === W - 1) continue;
      let fx0 = W, fx1 = 0; for (let y = Math.max(y0, y1 - Math.round(bh * 0.15)); y <= y1 - 2; y++) for (let x = x0; x <= x1; x++) if (m[y * W + x]) { if (x < fx0) fx0 = x; if (x > fx1) fx1 = x; }   // the label's foot
      if (fx1 - fx0 < 20 || part(fx0, y1 + 3, fx1, y1 + 10) < 0.6) continue;
      if (!best || n > best.n) best = { n, fx0, fx1, y1 }; }
    if (!best) return null; const f = w0 / W; return { sx: best.fx0 * f, sw: (best.fx1 - best.fx0 + 1) * f, yb: (best.y1 + 1) * f }; }
  function faintStrips(src, pn) { const out = [], W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height;
    { const x0 = Math.max(0, pn.sx - pn.sw * 0.1), x1 = Math.min(W0, pn.sx + pn.sw * 1.1), ya = Math.min(H0, pn.yb + pn.sw * 0.03), yb = Math.min(H0, pn.yb + pn.sw * 0.3); if (yb - ya < 40 || x1 - x0 < 200) return out;
      const k = Math.min(1, 900 / (x1 - x0)), w = Math.round((x1 - x0) * k), h = Math.round((yb - ya) * k);
      const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(src, x0, ya, x1 - x0, yb - ya, 0, 0, w, h);
      const im = x.getImageData(0, 0, w, h), p = im.data, g = new Float32Array(w * h); let sum = 0;
      for (let j = 0; j < g.length; j++) { g[j] = 0.299 * p[j * 4] + 0.587 * p[j * 4 + 1] + 0.114 * p[j * 4 + 2]; sum += g[j]; }
      if (sum / g.length > 120) return out;   // a light bag: its print shows without help
      const b = boxBlur(boxBlur(g, w, h, 2), w, h, 2), loc = boxBlur(b, w, h, 40), d = new Float32Array(w * h), hist = new Uint32Array(512);
      for (let j = 0; j < d.length; j++) { d[j] = b[j] - loc[j]; hist[Math.max(0, Math.min(511, Math.round(d[j] * 4) + 256))]++; }
      const at = (q) => { let a = 0, i = 0; while (i < 511 && (a += hist[i]) < d.length * q) i++; return (i - 256) / 4; };
      for (const dark of [true, false]) { const med = at(0.5), sg = Math.max(0.4, (at(0.75) - at(0.25)) / 1.35), lo = dark ? med - 4 * sg : med - 0.5 * sg, hi = dark ? med + 0.5 * sg : med + 4 * sg;   // measured on the bag's own grain, so a fold or the bag's edge in the strip can't flatten it   // print darker than the bag, then lighter
        const c2 = document.createElement("canvas"); c2.width = w; c2.height = h; const im2 = new ImageData(w, h), q = im2.data;
        for (let j = 0; j < d.length; j++) { let v = Math.max(0, Math.min(1, (d[j] - lo) / (hi - lo))) * 255; if (!dark) v = 255 - v; q[j * 4] = q[j * 4 + 1] = q[j * 4 + 2] = v; q[j * 4 + 3] = 255; }
        c2.getContext("2d").putImageData(im2, 0, 0); out.push(c2); } }
    return out; }
  // a logo drawn as one big word across a coloured sticker (handwriting, a wordmark): far too large for the page read, which looks
  // for print. The sticker shrunk until the word is the size of a headline, its strokes thickened, is read as a single line
  function logoShots(src, pn) { const out = [];
    for (const [hh, fat] of [[150, 2], [220, 3], [110, 1], [150, 4]]) { const k = hh / pn.sh, W = Math.max(8, Math.round(pn.sw * k)), H = hh, M = 24;
      const t = document.createElement("canvas"); t.width = W; t.height = H; const tx = t.getContext("2d", { willReadFrequently: true }); tx.imageSmoothingQuality = "high"; tx.drawImage(src, pn.sx, pn.sy, pn.sw, pn.sh, 0, 0, W, H);
      const d = tx.getImageData(0, 0, W, H).data, b = new Uint8Array(W * H), hist = new Uint32Array(256);
      for (let j = 0; j < b.length; j++) hist[Math.min(d[j * 4], d[j * 4 + 1], d[j * 4 + 2])]++;
      let top = 255, acc = 0; while (top > 60 && (acc += hist[top]) < b.length * 0.02) top--;   // the paper's white, whatever the light
      for (let j = 0; j < b.length; j++) { const r = d[j * 4], g = d[j * 4 + 1], bl = d[j * 4 + 2], mx = Math.max(r, g, bl), mn = Math.min(r, g, bl); b[j] = mn >= top * 0.8 && (mx - mn) / mx < 0.16 ? 1 : 0; }
      // white that runs off the sticker is the bag or the paper under the artwork, not the word
      const st = []; const kill = (q) => { if (b[q] === 1) { b[q] = 2; st.push(q); } };
      for (let x = 0; x < W; x++) { kill(x); kill((H - 1) * W + x); } for (let y = 0; y < H; y++) { kill(y * W); kill(y * W + W - 1); }
      while (st.length) { const q = st.pop(), x = q % W, y = (q - x) / W; if (x > 0) kill(q - 1); if (x < W - 1) kill(q + 1); if (y > 0) kill(q - W); if (y < H - 1) kill(q + W); }
      // the word's strokes are the tall shapes; specks and thin streaks of light paint are not
      const lab = new Int32Array(W * H), boxes = []; let tall = 0;
      for (let s0 = 0; s0 < b.length; s0++) { if (b[s0] !== 1 || lab[s0]) continue; const id = boxes.length + 1; let y0 = H, y1 = 0; st.push(s0); lab[s0] = id;
        while (st.length) { const q = st.pop(), x = q % W, y = (q - x) / W; if (y < y0) y0 = y; if (y > y1) y1 = y;
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const r = yy * W + xx; if (b[r] === 1 && !lab[r]) { lab[r] = id; st.push(r); } } }
        boxes.push(y1 - y0 + 1); if (y1 - y0 + 1 > tall) tall = y1 - y0 + 1; }
      if (tall < H * 0.3) continue;   // no big white word here
      let n = 0; for (let j = 0; j < b.length; j++) { if (b[j] === 1 && boxes[lab[j] - 1] < tall * 0.3) b[j] = 0; if (b[j] === 1) n++; } if (n < b.length * 0.01 || n > b.length * 0.3) continue;
      const tmp = new Uint8Array(W * H), fatb = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let q = Math.max(0, x - fat); q <= Math.min(W - 1, x + fat) && !v; q++) v = b[y * W + q] === 1; tmp[y * W + x] = v; }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let q = Math.max(0, y - fat); q <= Math.min(H - 1, y + fat) && !v; q++) v = tmp[q * W + x]; fatb[y * W + x] = v; }
      const c = document.createElement("canvas"); c.width = W + 2 * M; c.height = H + 2 * M; const x2 = c.getContext("2d"); x2.fillStyle = "#fff"; x2.fillRect(0, 0, c.width, c.height);
      const im = x2.getImageData(M, M, W, H), p = im.data; for (let j = 0; j < fatb.length; j++) { const g = fatb[j] ? 0 : 255; p[j * 4] = p[j * 4 + 1] = p[j * 4 + 2] = g; p[j * 4 + 3] = 255; } x2.putImageData(im, M, M); out.push(c); }
    return out; }
  // a white paper label on a coloured bag (the commonest bag there is): the biggest bright, colourless block that sits inside
  // the photo with strong colour around it. Its artwork leaves a hole, so the block's outline is what counts. Cut out, enlarged
  // and stretched to full contrast, the small print under the artwork becomes readable. Null when there's no such label
  function whiteLabel(src) {
    const w0 = src.naturalWidth || src.width, h0 = src.naturalHeight || src.height, W = 300, H = Math.max(1, Math.round(h0 * W / w0));
    const t = document.createElement("canvas"); t.width = W; t.height = H; const tx = t.getContext("2d", { willReadFrequently: true }); tx.drawImage(src, 0, 0, W, H);
    const d = tx.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H), cm = new Uint8Array(W * H); let col = 0;
    for (let i = 0, j = 0; j < m.length; i += 4, j++) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]), s = mx ? (mx - mn) / mx : 0;
      m[j] = mx > 165 && s < 0.16 ? 1 : 0; if (mx > 90 && s > 0.45) { col++; cm[j] = 1; } }
    // the bag's colour on all four sides, just outside the block: a label stuck on the bag, not a white bag or a window
    const ringed = (x0, y0, x1, y1) => { const g = 4, side = (xa, ya, xb, yb) => { let n = 0, t = 0; for (let y = Math.max(0, ya); y <= Math.min(H - 1, yb); y++) for (let x = Math.max(0, xa); x <= Math.min(W - 1, xb); x++) { t++; n += cm[y * W + x]; } return t ? n / t : 0; };
      return [side(x0, y0 - g, x1, y0 - 2), side(x0, y1 + 2, x1, y1 + g), side(x0 - g, y0, x0 - 2, y1), side(x1 + 2, y0, x1 + g, y1)].every((f) => f >= 0.5); };
    if (col / m.length < 0.15) return null;   // no coloured bag around it
    let best = null; const seen = new Uint8Array(W * H), st = [];
    for (let s0 = 0; s0 < m.length; s0++) { if (!m[s0] || seen[s0]) continue; let n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; st.push(s0); seen[s0] = 1;
      while (st.length) { const q = st.pop(), x = q % W, y = (q - x) / W; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && m[q - 1] && !seen[q - 1]) { seen[q - 1] = 1; st.push(q - 1); } if (x < W - 1 && m[q + 1] && !seen[q + 1]) { seen[q + 1] = 1; st.push(q + 1); }
        if (y > 0 && m[q - W] && !seen[q - W]) { seen[q - W] = 1; st.push(q - W); } if (y < H - 1 && m[q + W] && !seen[q + W]) { seen[q + W] = 1; st.push(q + W); } }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, fill = n / (bw * bh), part = bw * bh / (W * H);
      if (part < 0.003 || part > 0.75 || fill < 0.28 || bw < 14 || bh < 14) continue;   // from a date sticker to a full label
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) continue;
      if (!ringed(x0, y0, x1, y1)) continue;
      if (!best || n > best.n) best = { n, x0, y0, bw, bh }; }
    if (!best) return null;
    const f = w0 / W, sx = best.x0 * f, sy = best.y0 * f, sw = best.bw * f, sh = best.bh * f, k = Math.min(6, 2000 / sw), big = best.bw * best.bh / (W * H) >= 0.06;
    const c = document.createElement("canvas"); c.width = Math.round(sw * k); c.height = Math.round(sh * k);
    const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
    const im = x.getImageData(0, 0, c.width, c.height), p = im.data;
    for (let i = 0; i < p.length; i += 4) { const g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2], v = Math.max(0, Math.min(255, (g - 70) * 255 / 130)); p[i] = p[i + 1] = p[i + 2] = v; }   // paper to white, print to black
    x.putImageData(im, 0, 0);
    return { canvas: c, sx, sy, k, w0, sw, sh, big };
  }
  function quarter(c, dir, long = 1300) {   // a quarter turn (dir 1 clockwise, -1 anticlockwise), for words that run up or down the bag
    const k = Math.min(1, long / Math.max(c.width, c.height)), w = Math.round(c.width * k), h = Math.round(c.height * k), o = document.createElement("canvas");
    o.width = h; o.height = w; const x = o.getContext("2d"); x.translate(h / 2, w / 2); x.rotate(dir * Math.PI / 2); x.drawImage(c, -w / 2, -h / 2, w, h); return o; }
  function boxBlur(g, w, h, r) {   // mean over a (2r+1)² window with an integral image: O(n) whatever the radius
    const I = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
    const o = new Float32Array(w * h);
    for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
        o[y * w + x] = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); } }
    return o;
  }
  const fromGray = (g, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), im = x.createImageData(w, h);
    for (let j = 0, i = 0; j < g.length; j++, i += 4) { const v = g[j] < 0 ? 0 : g[j] > 255 ? 255 : g[j]; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0); return c; };
  function skewAngle(bin, w, h) {   // straighten: the angle where text rows line up gives the spikiest row histogram
    const pts = []; const step = Math.max(1, Math.round(Math.sqrt((w * h) / 60000)));
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (bin[y * w + x] < 128) pts.push(x, y);
    if (pts.length < 400) return 0;
    // rows are counted in sample-grid units: at 1-px resolution the sampling grid itself makes fake "lines" at 0°
    const nb = Math.ceil((h * 2 + 2) / step) + 2;
    const score = (deg) => { const a = (deg * Math.PI) / 180, s = Math.sin(a), co = Math.cos(a), hist = new Float32Array(nb);
      for (let i = 0; i < pts.length; i += 2) { const r = Math.round((pts[i + 1] * co - pts[i] * s + h * 0.5) / step); if (r >= 0 && r < nb) hist[r]++; }
      let v = 0; for (let i = 1; i < hist.length; i++) { const d = hist[i] - hist[i - 1]; v += d * d; } return v; };
    let best = 0, bs = score(0);
    for (let d = -12; d <= 12; d += 1.5) { const sc = score(d); if (sc > bs) { bs = sc; best = d; } }
    for (let d = best - 1.25; d <= best + 1.25; d += 0.25) { const sc = score(d); if (sc > bs) { bs = sc; best = d; } }
    return Math.abs(best) < 0.75 ? 0 : best;
  }
  function rotate(c, deg) { if (!deg) return c; const a = (deg * Math.PI) / 180, o = document.createElement("canvas"); o.width = c.width; o.height = c.height;
    const x = o.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, o.width, o.height); x.translate(o.width / 2, o.height / 2); x.rotate(-a); x.drawImage(c, -c.width / 2, -c.height / 2); return o; }
  // the local median of a grey image, worked out on a small copy (one value per 8 x 8 block) and stretched back smoothly
  function medianBg(g, w, h, r) {
    const S = 8, sw = Math.ceil(w / S), sh = Math.ceil(h / S), small = new Float32Array(sw * sh), cnt = new Uint16Array(sw * sh);
    for (let y = 0; y < h; y++) { const row = (y / S | 0) * sw; for (let x = 0; x < w; x++) { const k = row + (x / S | 0); small[k] += g[y * w + x]; cnt[k]++; } }
    for (let k = 0; k < small.length; k++) small[k] /= cnt[k] || 1;
    const rr = Math.max(2, Math.round(r / S)), med = new Float32Array(sw * sh), hist = new Uint16Array(256);
    for (let y = 0; y < sh; y++) { const y0 = Math.max(0, y - rr), y1 = Math.min(sh - 1, y + rr);
      hist.fill(0); let n = 0;   // a sliding histogram along the row: add the column coming in, drop the one going out
      const col = (x, d) => { for (let yy = y0; yy <= y1; yy++) { hist[small[yy * sw + x] | 0] += d; } n += d * (y1 - y0 + 1); };
      for (let x = 0; x <= Math.min(sw - 1, rr); x++) col(x, 1);
      for (let x = 0; x < sw; x++) { if (x > 0) { if (x + rr < sw) col(x + rr, 1); if (x - rr - 1 >= 0) col(x - rr - 1, -1); }
        let acc = 0, v = 0; const half = n / 2; while (v < 255 && (acc += hist[v]) < half) v++; med[y * sw + x] = v; } }
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) { const fy = Math.min(sh - 1, Math.max(0, (y + 0.5) / S - 0.5)), ya = fy | 0, yb = Math.min(sh - 1, ya + 1), ty = fy - ya;
      for (let x = 0; x < w; x++) { const fx = Math.min(sw - 1, Math.max(0, (x + 0.5) / S - 0.5)), xa = fx | 0, xb = Math.min(sw - 1, xa + 1), tx = fx - xa;
        out[y * w + x] = (med[ya * sw + xa] * (1 - tx) + med[ya * sw + xb] * tx) * (1 - ty) + (med[yb * sw + xa] * (1 - tx) + med[yb * sw + xb] * tx) * ty; } }
    return out;
  }
  function prepare(src) {
    const c0 = toCanvas(src), w = c0.width, h = c0.height; let g = lum(c0);
    // polarity: dark foil with light print reads far better inverted. Judge from the middle of the frame, where the label is
    const mid = []; for (let y = Math.floor(h * 0.2); y < h * 0.8; y += 7) for (let x = Math.floor(w * 0.2); x < w * 0.8; x += 7) mid.push(g[y * w + x]);
    // Otsu split on the middle of the frame: the smaller side is the print. A dim photo of a pale label stays upright; dark foil flips
    const hist = new Array(256).fill(0); mid.forEach((v) => hist[v | 0]++); let sumAll = 0; for (let i = 0; i < 256; i++) sumAll += i * hist[i];
    let wB = 0, sB = 0, best = 0, th = 128; for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = mid.length - wB; if (!wF) break; sB += i * hist[i];
      const mB = sB / wB, mF = (sumAll - sB) / wF, between = wB * wF * (mB - mF) * (mB - mF); if (between > best) { best = between; th = i; } }
    const darkShare = mid.filter((v) => v <= th).length / Math.max(1, mid.length), inverted = darkShare > 0.6;
    if (inverted) for (let i = 0; i < g.length; i++) g[i] = 255 - g[i];
    // flatten the light: divide by a heavily blurred copy, so shadows, low light and the soft halo of glare all become even paper
    const bg = boxBlur(g, w, h, Math.max(12, Math.round(Math.max(w, h) / 28)));
    const flat = new Float32Array(g.length); for (let i = 0; i < g.length; i++) flat[i] = Math.min(255, (g[i] / Math.max(8, bg[i])) * 235);
    // stretch contrast between the 1st and 99th percentile: faint print gets darker, paper stays white
    const s = Float32Array.from(flat.filter((_, i) => i % 13 === 0)).sort(), lo = s[Math.floor(s.length * 0.01)], hi = s[Math.floor(s.length * 0.99)] || 255;
    for (let i = 0; i < flat.length; i++) flat[i] = ((flat[i] - lo) / Math.max(20, hi - lo)) * 255;
    // binarise (Sauvola): a threshold that follows the local mean and spread, so text under glare or in shadow still separates
    const r = Math.max(8, Math.round(Math.max(w, h) / 60)), m = boxBlur(flat, w, h, r), sq = boxBlur(flat.map((v) => v * v), w, h, r), bin = new Float32Array(flat.length);
    for (let i = 0; i < flat.length; i++) { const sd = Math.sqrt(Math.max(0, sq[i] - m[i] * m[i])); bin[i] = flat[i] > m[i] * (1 + 0.3 * (sd / 128 - 1)) ? 255 : 0; }
    // despeckle: noise and grain turn into thousands of lone dots after binarising, and Tesseract slows to a crawl trying to read them
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (bin[i]) continue;
      const n = (bin[i - 1] ? 0 : 1) + (bin[i + 1] ? 0 : 1) + (bin[i - w] ? 0 : 1) + (bin[i + w] ? 0 : 1) + (bin[i - w - 1] ? 0 : 1) + (bin[i - w + 1] ? 0 : 1) + (bin[i + w - 1] ? 0 : 1) + (bin[i + w + 1] ? 0 : 1);
      if (n <= 1) bin[i] = 255; }
    const ang = skewAngle(bin, w, h);
    // polarity-free copy: print is whatever differs from its surroundings, so white text on a blue label and black text
    // on a cream bag both come out dark on white (Climpson's labels are white print on colour, the bag around them is pale)
    /* "its surroundings" is the local median, not the local mean: a mean taken across a label's edge is half bag, half label, so a
       band as wide as the window, just inside every edge of the label, differed from it and came out as solid print. That band
       swallowed the first letters of every line ("ADWAY" for BROADWAY, "wn Sugar" for Brown Sugar). A median stays with whichever
       side holds most of the window, so the label's own colour is its own surroundings right up to its edge. */
    const g0 = minCh(c0), rB = Math.max(14, Math.round(Math.max(w, h) / 30)), loc = boxBlur(g0, w, h, rB), dif = new Float32Array(g0.length);
    for (let i = 0; i < g0.length; i++) dif[i] = Math.abs(g0[i] - loc[i]);
    const ds = Float32Array.from(dif.filter((_, i) => i % 11 === 0)).sort(), dhi = Math.max(12, ds[Math.floor(ds.length * 0.985)]);
    const edge = new Float32Array(dif.length); for (let i = 0; i < dif.length; i++) edge[i] = 255 - Math.min(255, (dif[i] / dhi) * 255);
    // the same, against the local median (see medianBg): no band inside the label's edges, so each line keeps its first letters.
    // Capped at 80 levels, so heavy black lettering beside the label doesn't set the scale and leave the label's thin print grey.
    // Both copies are read: the first is surer on small print in the middle of a label, this one on whatever starts at its edge
    const loc2 = medianBg(g0, w, h, rB), edge2 = new Float32Array(g0.length);
    for (let i = 0; i < g0.length; i++) edge2[i] = 255 - Math.min(255, (Math.abs(g0[i] - loc2[i]) / Math.min(80, dhi)) * 255);
    return { gray: rotate(fromGray(flat, w, h), ang), bin: rotate(fromGray(bin, w, h), ang), edge: rotate(fromGray(edge, w, h), ang), edge2: rotate(fromGray(edge2, w, h), ang), angle: ang, inverted };
  }
  // live camera: say what's wrong with the frame (glare, dark, blur) before the reader struggles with it
  function frameAdvice(c) {
    const s = toCanvas(c, 240), g = lum(s), w = s.width, h = s.height; let hot = 0, sum = 0, lap = 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, v = g[i]; sum += v; if (v > 248) hot++;
      const L = 4 * v - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; lap += L * L; }
    const n = (w - 2) * (h - 2), mean = sum / n;
    if (hot / n > 0.06) return "Glare on the label: tilt the bag a little.";
    if (mean < 55) return "Too dark: move to the light.";
    if (lap / n < 60) return "A little blurry: hold still, a hand’s length away.";
    return "";
  }

  /* The text reader's boxes turned into the lines the parser works on. Each box is one piece of text with its four corners, as
     it lies in the photo (tilted, or running up the side of the bag). Boxes that lie flat become lines (text, how sure, height
     of the print, where); boxes that stand on end are the words down the side, where a roaster's name often is.
     Its certainty runs lower than the old reader's for the same quality of read, so it's put on the scale the parser's
     thresholds were set on (0.72 is a read just worth trusting, 0.8 a good one). */
  const ppConf = (p) => { const K = [[0, 0], [0.5, 25], [0.6, 35], [0.7, 45], [0.8, 60], [0.85, 70], [0.9, 80], [0.93, 88], [0.97, 96], [1, 99]]; for (let i = 1; i < K.length; i++) if (p <= K[i][0]) { const [a, b] = K[i - 1], [c, d] = K[i]; return b + (d - b) * (p - a) / (c - a); } return 99; };
  // its alphabet covers Chinese and Japanese too, and a scuff or a pattern on a bag can come out as one of those characters: only
  // Latin text is kept. Punctuation set wide (，：) is brought back to the plain kind, and a missing space after a comma put back
  const ppText = (t) => { const raw = String(t || "").normalize("NFKC"), lat = raw.replace(/[⺀-鿿가-힯豈-﫿︰-﹏]/g, "").replace(/∪/g, "U");
    if (lat.replace(/\s/g, "").length < raw.replace(/\s/g, "").length * 0.6) return "";
    return (/[a-zà-ÿ]/.test(lat) ? lat : lat.replace(/(\S) I (?=\S)/g, "$1 | ")).replace(/[“”]/g, '"').replace(/[‘’`´]/g, "’").replace(/([a-zà-ÿ])([A-ZÀ-Ý][a-zà-ÿ])/g, "$1 $2").replace(/([,;:])(?=[^\s\d])/g, "$1 ").replace(/(\d)\s?%(?=[A-Za-z])/g, "$1% ")
      .replace(/(\d)[oO](?=\d|g\b|\b)/g, "$10").replace(/(\d)[lI](?=\d)/g, "$11").replace(/(\d)(?=(?:masl|mas|meters|metres|grams)\b)/gi, "$1 ").replace(/([A-Za-z])&([A-Za-z])/g, "$1 & $2").replace(/\s+/g, " ").trim(); };
  function ppToOcr(res) {
    const lines = [], rot = [], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    (res.boxes || []).forEach((b) => { const p = b.pts, text = ppText(b.text); if (!text) return;
      const top = (d(p[0], p[1]) + d(p[3], p[2])) / 2, side = (d(p[0], p[3]) + d(p[1], p[2])) / 2, conf = ppConf(b.score);
      const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
      // which way the text runs: along the box's long side. A box taller than it is wide holds text set on end
      // (one or two characters can be taller than wide and still lie flat)
      const ang = Math.abs(Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) * 180 / Math.PI), flat = ang <= 35 || ang >= 145;
      const upright = side > top * 1.5 && text.replace(/[^A-Za-z0-9]/g, "").length >= 3;
      if (upright || !flat) rot.push({ text, conf, h: Math.min(top, side), len: Math.max(top, side), x: x0, y: y0, alt: !!b.alt });
      else lines.push({ text, conf, h: side, y: y0, x: x0, w: top }); });
    lines.sort((a, b) => a.y - b.y);
    return { lines, words: [], rot, angle: 0, inverted: false, logo: [], faint: [], pp: true, W: res.w, H: res.h };
  }

  // several bags in one photo (30/11/2026: three bags side by side on a mat, two Glitch pouches, three Module boxes on a shelf): their labels were
  // read as one, the name of one with the notes of another. The photo's text splits into one group per bag: first by columns with a clear gap
  // between them, then, inside a column, by a heading every label repeats ("Producer/Region", "VARIETY", the roaster's web address), each copy
  // the seed of one bag. One bag in the photo: one group, as before
  function splitBags(ocr) {
    const L = (ocr.lines || []).filter((l) => l.w > 0 && (l.conf == null || l.conf >= 45));
    if (L.length < 6) return [ocr];
    const hs = L.map((l) => l.h).sort((a, b) => a - b), mh = hs[Math.floor(hs.length / 2)] || 20;
    const cx = (l) => l.x + l.w / 2, cy = (l) => l.y + l.h / 2;
    // columns: the lines' spans across the photo, joined where they overlap; a gap of two letters' height or more parts two bags
    const iv = L.map((l) => [l.x, l.x + l.w, l]).sort((a, b) => a[0] - b[0]), cols = [];
    iv.forEach(([a, b, l]) => { const c = cols[cols.length - 1]; if (c && a <= c.b + mh * 2) { c.b = Math.max(c.b, b); c.ls.push(l); } else cols.push({ a, b, ls: [l] }); });
    const groups = (cols.length > 1 && cols.every((c) => c.ls.length >= 3) ? cols.map((c) => c.ls) : [L]).flatMap((G) => {
      // a heading repeated inside the column: each copy is one bag's
      const cnt = new Map(); G.forEach((l) => { const k = norm(l.text); if (k.length >= 4 && /[a-z]{3}/.test(k)) cnt.set(k, (cnt.get(k) || []).concat(l)); });
      let seeds = null; for (const [, ls] of cnt) if (ls.length >= 2 && ls.length <= 4 && (!seeds || ls.length > seeds.length)) seeds = ls;
      // or each bag's own code in big print ("M15", "M16", "M11" on Module's boxes), when there are more of those than of any heading
      { const codes = G.filter((l) => /^[A-Z]{1,2}\d{1,3}$/.test(l.text.trim()) && l.h >= mh * 1.3 && (l.conf == null || l.conf >= 80));
        if (codes.length >= 2 && codes.length <= 4 && new Set(codes.map((l) => l.text.trim())).size === codes.length && (!seeds || codes.length > seeds.length)) seeds = codes; }
      if (!seeds) return [G];
      let C = seeds.map((l) => [cx(l), cy(l)]), parts = [];
      for (let it = 0; it < 6; it++) { parts = C.map(() => []);
        G.forEach((l) => { let bi = 0, bd = Infinity; C.forEach(([x, y], i) => { const d = Math.hypot(cx(l) - x, cy(l) - y); if (d < bd) { bd = d; bi = i; } }); parts[bi].push(l); });
        C = parts.map((ps, i) => ps.length ? [ps.reduce((a, l) => a + cx(l), 0) / ps.length, ps.reduce((a, l) => a + cy(l), 0) / ps.length] : C[i]); }
      return parts.every((ps) => ps.length >= 3) ? parts : [G]; });
    if (groups.length < 2) return [ocr];
    const box = (G) => [Math.min(...G.map((l) => l.x)), Math.min(...G.map((l) => l.y)), Math.max(...G.map((l) => l.x + l.w)), Math.max(...G.map((l) => l.y + l.h))];
    const bbs = groups.map(box), near = (x, y) => { let bi = 0, bd = Infinity; bbs.forEach((b, i) => { const d = Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3])); if (d < bd) { bd = d; bi = i; } }); return bi; };
    const rest = (ocr.lines || []).filter((l) => !L.includes(l)), rot = ocr.rot || [];
    return groups.map((G, i) => ({ ...ocr, lines: G.concat(rest.filter((l) => near(l.x + (l.w || 0) / 2, l.y) === i)).sort((a, b) => a.y - b.y),
      rot: rot.filter((l) => near(l.x, l.y) === i), logo: [], faint: [], part: i, of: groups.length }));
  }
  // the bags in one photo, each read on its own; a roaster read on one of a set of the same label is every one's
  function readBags(ocr, mem) {
    const parts = splitBags(ocr); if (parts.length < 2) return null;
    const out = parts.map((o) => ({ ocr: o, f: readFields(o, mem) })).filter((x) => { const n = x.f.name && x.f.name.v ? norm(x.f.name.v) : "";
      // a bag of its own has a real name (not a heading such as "Taste like", nor a process) and says something about the coffee beyond
      // the country: one half of a label set in two columns has only the origin ("Tasto like: Huehuetenango, Guatemala", Climpson)
      return n && x.f.name.c !== "low" && !/^(tast\w*|taste?s? like|notes|tasting notes|origin|process|variety|flavou?r)\b/.test(n) && !GEO_WORDS.has(n)
        && ["process", "variety", "notes"].some((k) => x.f[k] && x.f[k].v); });
    if (out.length < 2) return null;
    // bags with the same label (the same headings and small print: "Light · Dark · Clean · Funky", "12OZ / 340G WHOLE BEAN COFFEE") are one
    // roaster's: a roaster read on one, or the one the list finds for it, is the others' too
    const sig = (x) => new Set(x.ocr.lines.map((l) => norm(l.text)).filter((k) => k.length >= 4)), sigs = out.map(sig);
    const same = (i, j) => [...sigs[i]].filter((k) => sigs[j].has(k)).length >= 2;
    out.forEach((x, i) => { if (x.f.roaster && x.f.roaster.v) return;
      for (let j = 0; j < out.length; j++) { if (j === i || !same(i, j)) continue; const y = out[j];
        let ro = y.f.roaster && y.f.roaster.v; if (!ro) { const m = shelfMatch(y.f); ro = m && m.pick ? m.pick.roaster : null; }
        if (ro) { x.f.roaster = { v: ro, c: "medium", why: "the same label as the other bag in the photo" }; break; } } });
    return out;
  }

  // ---- 2. OCR: two passes (cleaned grey, then binarised), merged line by line keeping the more confident reading ----
  function mergeReads(reads) {
    const lines = new Map(), words = [];
    reads.forEach((d) => { (d.lines || []).forEach((l) => { const t = (l.text || "").replace(/\s+/g, " ").trim(), k = norm(t); if (!k || k.length < 2) return;
        const item = { text: t, conf: l.confidence || 0, h: l.bbox ? l.bbox.y1 - l.bbox.y0 : 0, y: l.bbox ? l.bbox.y0 : 0, x: l.bbox ? l.bbox.x0 : 0, w: l.bbox ? l.bbox.x1 - l.bbox.x0 : 0 };
        let key = k; for (const [k2, p] of lines) { if (Math.abs(p.y - item.y) < Math.max(p.h, item.h) * 0.6 && Math.abs(p.x - item.x) < Math.max(p.h, item.h) * 2 && lev(k2, k) <= Math.max(1, Math.round(k.length * 0.3))) { key = k2; break; } }
        const prev = lines.get(key); if (!prev || item.conf > prev.conf) { if (prev) lines.delete(key); lines.set(k, item); } });
      (d.words || []).forEach((w) => words.push({ text: w.text, conf: w.confidence || 0, h: w.bbox ? w.bbox.y1 - w.bbox.y0 : 0 })); });
    return { lines: [...lines.values()].sort((a, b) => a.y - b.y), words };
  }
  const strongN = (d) => (d.words || []).filter((x) => x.confidence >= 75 && x.text.length > 2).length;
  /* ---- the label reader (since 28/11/2026): PP-OCR, run on this device with ONNX Runtime ----
     Two small networks, fetched once and kept by the browser: one finds every piece of text in the photo, wherever it is and
     whichever way it runs (a tilted label in a hand, a name down the side of the bag, a logo in huge letters); the other
     reads each piece. It replaces the older reader (Tesseract), which needed flat, straight, book-like print and came apart
     on real bags. The old one stays as the fallback if this one can't load. Nothing leaves the phone either way.
     Models: PP-OCRv6 small (detection) and tiny (recognition), from PaddleOCR, Apache 2.0. */
  const PPO = { base: window.__ppBase || "/ocr/v1/", files: [["ort-wasm-simd-threaded.wasm", 11246032], ["det.onnx", 9880512], ["rec.onnx", 4462639], ["keys.txt", 27157]] };
  let ppLib = null, ppDead = false;   // ppDead: it downloaded but can't start here (an old browser): the old reader for the rest of this visit
  function loadPP(onStep) {
    if (ppDead) return Promise.reject(new Error("load"));
    // a phone with little memory keeps the old, lighter reader: this one takes about 350 MB while it reads (measured 28/11/2026), and a
    // page that runs out is closed by the phone. Android says how much it has (2 GB or less); iPhones don't say, and have more
    if (!ppLib && navigator.deviceMemory && navigator.deviceMemory <= 2 && !window.__ppForce) { ppDead = true; return Promise.reject(new Error("load")); }
    if (ppLib) return ppLib;
    const all = PPO.files.reduce((a, f) => a + f[1], 0), got = {}; let lastPc = -1;
    const say = () => { const pc = Math.min(99, Math.floor(Object.values(got).reduce((a, b) => a + b, 0) / all * 100)); if (pc !== lastPc) { lastPc = pc; onStep && onStep(`Getting the reader… ${pc}%`); } };
    // each file is read as it arrives, so the wait shows as a percentage (about 20 MB the first time, nothing after that)
    const grab = async (name) => { const r = await fetch(PPO.base + name); if (!r.ok) throw new Error("load");
      if (!r.body || !r.body.getReader) { const b = new Uint8Array(await r.arrayBuffer()); got[name] = b.length; say(); return b; }
      const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got[name] = n; say(); }
      const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };
    return ppLib = (async () => {
      const lib = new Promise((ok, no) => { if (window.ort) return ok(); const sc = document.createElement("script"); sc.src = PPO.base + "ort.wasm.min.js"; sc.onload = () => ok(); sc.onerror = () => no(new Error("load")); document.head.appendChild(sc); });
      const [wasm, det, rec, keys] = await Promise.all([grab(PPO.files[0][0]), grab(PPO.files[1][0]), grab(PPO.files[2][0]), grab(PPO.files[3][0]), lib]);
      const ort = window.ort; ort.env.wasm.wasmPaths = new URL(PPO.base, location.href).href; ort.env.wasm.wasmBinary = wasm.buffer; ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = true;   // in a worker: the page stays alive while it reads
      const opt = { executionProviders: ["wasm"], graphOptimizationLevel: "all" };
      // starting the two networks takes a second or two; a browser that can't run them may never answer, so there's a limit on the wait
      const start = (async () => { const D = await ort.InferenceSession.create(det, opt), R = await ort.InferenceSession.create(rec, opt); return { D, R }; })();
      const got2 = await Promise.race([start, new Promise((ok, no) => setTimeout(() => no(new Error("slow")), 40000))]).catch((e) => { ppDead = true; throw e; });
      const chars = new TextDecoder("utf-8").decode(keys).split("\n"); if (chars[chars.length - 1] === "") chars.pop(); chars.push(" ");
      return { ort, D: got2.D, R: got2.R, chars };
    })().catch((e) => { ppLib = null; throw new Error("load"); });
  }
  // the smallest rectangle, at any angle, round a blob's edge points (flat x, y, x, y…): its convex hull, then each side of the hull
  // tried as the rectangle's direction
  function minRect(pts) {
    const n = pts.length >> 1, idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => pts[2 * a] - pts[2 * b] || pts[2 * a + 1] - pts[2 * b + 1]);
    const cross = (o, a, b) => (pts[2 * a] - pts[2 * o]) * (pts[2 * b + 1] - pts[2 * o + 1]) - (pts[2 * a + 1] - pts[2 * o + 1]) * (pts[2 * b] - pts[2 * o]);
    const hull = []; for (const i of idx) { while (hull.length >= 2 && cross(hull[hull.length - 2], hull[hull.length - 1], i) <= 0) hull.pop(); hull.push(i); }
    const lo = hull.length + 1; for (let k = n - 2; k >= 0; k--) { const i = idx[k]; while (hull.length >= lo && cross(hull[hull.length - 2], hull[hull.length - 1], i) <= 0) hull.pop(); hull.push(i); }
    hull.pop();
    let best = null; const dirs = [];
    if (hull.length < 3) dirs.push([1, 0]); else for (let i = 0; i < hull.length; i++) { const a = hull[i], b = hull[(i + 1) % hull.length], dx = pts[2 * b] - pts[2 * a], dy = pts[2 * b + 1] - pts[2 * a + 1], L = Math.hypot(dx, dy); if (L) dirs.push([dx / L, dy / L]); }
    const use = hull.length ? hull : idx;
    for (const [ux, uy] of dirs) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const h of use) { const p = pts[2 * h] * ux + pts[2 * h + 1] * uy, q = -pts[2 * h] * uy + pts[2 * h + 1] * ux; if (p < a0) a0 = p; if (p > a1) a1 = p; if (q < b0) b0 = q; if (q > b1) b1 = q; }
      const area = (a1 - a0) * (b1 - b0); if (!best || area < best.area) best = { area, ux, uy, a0, a1, b0, b1 }; }
    const c1 = (best.a0 + best.a1) / 2, c2 = (best.b0 + best.b1) / 2;
    return { cx: c1 * best.ux - c2 * best.uy, cy: c1 * best.uy + c2 * best.ux, w: best.a1 - best.a0, h: best.b1 - best.b0, ux: best.ux, uy: best.uy };
  }
  // 1. where the text is: the photo, at most 960 px on its long side, goes through the first network, which gives back how likely
  // each pixel is to be print. Joined pixels over 0.3 are one piece of text; a box is drawn round each and grown a little, since
  // the network marks the core of the letters, not their full height
  async function ppDetect(P, src, limit = 960) {
    const w0 = src.width, h0 = src.height, k = Math.min(1, limit / Math.max(w0, h0)), w = Math.max(32, Math.round(w0 * k / 32) * 32), h = Math.max(32, Math.round(h0 * k / 32) * 32), N = w * h;
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, t = new Float32Array(3 * N);
    for (let i = 0, j = 0; j < N; i += 4, j++) { t[j] = (d[i + 2] / 255 - 0.485) / 0.229; t[N + j] = (d[i + 1] / 255 - 0.456) / 0.224; t[2 * N + j] = (d[i] / 255 - 0.406) / 0.225; }   // blue, green, red: the order it was trained on
    const out = await P.D.run({ [P.D.inputNames[0]]: new P.ort.Tensor("float32", t, [1, 3, h, w]) }), pr = out[P.D.outputNames[0]].data;
    const seen = new Uint8Array(N), boxes = [], st = [];
    for (let s0 = 0; s0 < N; s0++) { if (seen[s0] || pr[s0] <= 0.3) continue;
      const px = []; let sum = 0; st.push(s0); seen[s0] = 1;
      while (st.length) { const q = st.pop(), qx = q % w, qy = (q - qx) / w; px.push(q); sum += pr[q];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const r = ny * w + nx; if (!seen[r] && pr[r] > 0.3) { seen[r] = 1; st.push(r); } } }
      if (px.length < 8 || sum / px.length < 0.6) continue;
      // only the blob's edge is needed for the rectangle
      const edge = []; for (const q of px) { const qx = q % w, qy = (q - qx) / w; if (qx === 0 || qy === 0 || qx === w - 1 || qy === h - 1 || pr[q - 1] <= 0.3 || pr[q + 1] <= 0.3 || pr[q - w] <= 0.3 || pr[q + w] <= 0.3) edge.push(qx, qy); }
      const r = minRect(edge); let rw = r.w + 1, rh = r.h + 1; if (Math.min(rw, rh) < 3) continue;
      const g = rw * rh * 1.6 / (2 * (rw + rh)); rw += 2 * g; rh += 2 * g;
      const cx = r.cx + 0.5, cy = r.cy + 0.5, vx = -r.uy, vy = r.ux, fx = w0 / w, fy = h0 / h;
      const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [(cx + a * rw / 2 * r.ux + b * rh / 2 * vx) * fx, (cy + a * rw / 2 * r.uy + b * rh / 2 * vy) * fy]).sort((a, b) => a[0] - b[0]);
      const L = cs.slice(0, 2).sort((a, b) => a[1] - b[1]), Rr = cs.slice(2).sort((a, b) => a[1] - b[1]);
      boxes.push({ pts: [L[0], Rr[0], Rr[1], L[1]], det: sum / px.length }); }
    return boxes.sort((a, b) => Math.round(a.pts[0][1] / 10) - Math.round(b.pts[0][1] / 10) || a.pts[0][0] - b.pts[0][0]);
  }
  // 2. one piece of text, cut out of the full-size photo and laid flat. turn: 0 as it lies, 1 or 3 a quarter turn (text set on end)
  function ppCrop(src, p, turn) {
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), cw = Math.round(Math.max(d(p[0], p[1]), d(p[3], p[2]))), ch = Math.round(Math.max(d(p[0], p[3]), d(p[1], p[2])));
    if (cw < 2 || ch < 2) return null;
    const ux = (p[1][0] - p[0][0]) / cw, uy = (p[1][1] - p[0][1]) / cw, vx = (p[3][0] - p[0][0]) / ch, vy = (p[3][1] - p[0][1]) / ch, det = ux * vy - vx * uy; if (!det) return null;
    const a = vy / det, c2 = -vx / det, b = -uy / det, dd = ux / det, e = -(a * p[0][0] + c2 * p[0][1]), f = -(b * p[0][0] + dd * p[0][1]);
    const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high";
    if (!turn) { c.width = cw; c.height = ch; x.setTransform(a, b, c2, dd, e, f); }
    else { c.width = ch; c.height = cw; if (turn === 1) x.setTransform(0, -1, 1, 0, 0, cw); else x.setTransform(0, 1, -1, 0, ch, 0); x.transform(a, b, c2, dd, e, f); }   // 1: a quarter turn anticlockwise, 3: clockwise
    x.drawImage(src, 0, 0); return c;
  }
  // 3. what it says: the piece, 48 px high, through the second network, which gives a letter (or nothing) for every few pixels
  // along it; repeats and blanks are dropped. How sure it is: the mean of its certainty over the letters kept
  async function ppRead(P, crop) {
    const W = Math.max(8, Math.min(Math.ceil(48 * crop.width / crop.height), 1600)), PW = Math.max(320, W), c = document.createElement("canvas"); c.width = W; c.height = 48;
    const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(crop, 0, 0, W, 48);
    const d = x.getImageData(0, 0, W, 48).data, t = new Float32Array(3 * 48 * PW), S = 48 * PW;
    for (let y = 0; y < 48; y++) for (let xx = 0; xx < W; xx++) { const i = (y * W + xx) * 4, j = y * PW + xx; t[j] = d[i + 2] / 127.5 - 1; t[S + j] = d[i + 1] / 127.5 - 1; t[2 * S + j] = d[i] / 127.5 - 1; }
    const out = await P.R.run({ [P.R.inputNames[0]]: new P.ort.Tensor("float32", t, [1, 3, 48, PW]) }), o = out[P.R.outputNames[0]], T = o.dims[1], C = o.dims[2], v = o.data;
    let text = "", sum = 0, n = 0, last = 0;
    for (let i = 0; i < T; i++) { let k = 0, m = -1; const off = i * C; for (let j = 0; j < C; j++) if (v[off + j] > m) { m = v[off + j]; k = j; }
      if (k !== 0 && k !== last) { text += P.chars[k] || ""; sum += m; n++; } last = k; }
    return { text, score: n ? sum / n : 0 };
  }
  // the whole read of one picture (a photo, or a frame from the camera): every piece of text with its corners, words and certainty
  async function ppRun(P, base, opt = {}) {
    const t0 = performance.now(), found = await ppDetect(P, base, opt.limit || 960), boxes = [];
    // a wall of small print (the back of a bag) can hold hundreds of pieces: the biggest print first, and a cap on the count
    const size = (b) => Math.min(Math.hypot(b.pts[1][0] - b.pts[0][0], b.pts[1][1] - b.pts[0][1]), Math.hypot(b.pts[3][0] - b.pts[0][0], b.pts[3][1] - b.pts[0][1]));
    const pick = found.length > (opt.max || 110) ? found.slice().sort((a, b) => size(b) - size(a)).slice(0, opt.max || 110) : found; let k = 0;
    for (const b of pick) { const d = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]), top = d(b.pts[0], b.pts[1]), side = d(b.pts[0], b.pts[3]);
      let r = null;
      if (side >= top * 1.5) {   // text set on end: read turned both ways, the surer reading stays
        const c1 = ppCrop(base, b.pts, 1), c3 = ppCrop(base, b.pts, 3), r1 = c1 ? await ppRead(P, c1) : null, r3 = c3 ? await ppRead(P, c3) : null; r = r1 && (!r3 || r1.score >= r3.score) ? r1 : r3;
        // letters like S, O and N read as well upside down ("SNOS" for SONS): when both ways read well, both are kept, and the
        // roaster list says which one is a name
        const o = r === r1 ? r3 : r1; if (o && o.score >= 0.75 && o.text.trim() && o.text !== r.text) boxes.push({ pts: b.pts, text: o.text, score: o.score, det: b.det, alt: true }); }
      else { const c0 = ppCrop(base, b.pts, 0); r = c0 ? await ppRead(P, c0) : null; }
      if (r && r.text.trim()) boxes.push({ pts: b.pts, text: r.text, score: r.score, det: b.det });
      if (opt.onStep) opt.onStep(++k / pick.length);
      if (opt.budget && performance.now() - t0 > opt.budget) break; }
    return { w: base.width, h: base.height, boxes, ms: Math.round(performance.now() - t0) };
  }
  // a second look's readings put with the first's: new lines added, a line already read replaced only by a fuller reading of it
  function ppMerge(had, more) {
    const box = (b) => { const xs = b.pts.map((q) => q[0]), ys = b.pts.map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
    const len = (t) => t.replace(/\W/g, "").length, low = (t) => t.toLowerCase().replace(/\W/g, "");
    const better = (n, o) => len(n.text) > len(o.text) + 2 && n.score >= 0.75 && low(n.text).includes(low(o.text));   // only a fuller reading of the same words ("umb" is "Tumba, Rwanda"): a different reading of a line already read is a guess against a guess
    const add = [], drop = new Set();
    more.forEach((nb) => { const nbb = box(nb);
      // the same line: centres at the same height (within half a letter; a tilted line's box is tall, its letters are not) and overlapping across
      const th = (q) => Math.hypot(q.pts[3][0] - q.pts[0][0], q.pts[3][1] - q.pts[0][1]), cy = (q) => q.pts.reduce((a, v) => a + v[1], 0) / 4;
      const olds = had.filter((o) => { const ob = box(o); return Math.abs(cy(o) - cy(nb)) < 0.5 * Math.min(th(o), th(nb)) && Math.min(ob[2], nbb[2]) > Math.max(ob[0], nbb[0]); });
      if (!olds.length) add.push(nb);
      else if (olds.every((o) => better(nb, o))) { olds.forEach((o) => drop.add(o)); add.push(nb); } });
    return had.filter((o) => !drop.has(o)).concat(add); }
  async function readPhoto(file, onStep) {
    try { loadPast(); loadLearned(); } catch (e) {}   // the past coffees, read while the photo is
    const all = Promise.race([wantList(), new Promise((go) => setTimeout(go, window.__noList ? 0 : 20000))]);   // the whole list too: a bag is looked for among every coffee
    if (window.__ocrOld) return readPhotoOld(file, onStep);
    let P; try { P = await loadPP(onStep); } catch (e) { return readPhotoOld(file, onStep); }   // the new reader can't load here: the old one still can
    try { onStep && onStep("Cleaning up the photo…");
      const img = await loadImg(file), base = toCanvas(img, 2048); URL.revokeObjectURL(img.src);
      onStep && onStep("Reading the label… 0%");
      const res = await ppRun(P, base, { budget: 25000, onStep: (f) => onStep && onStep(`Reading the label… ${Math.round(f * 100)}%`) });
      // a small sticker on a big bag (30/11/2026, Square Mile: "Tumba, Rwanda" and the roast date on a green band came out as "umb"):
      // when what was read sits in a small part of the photo, that part is read again, larger, and its readings replace the blurred ones
      try { if (res.boxes.length && res.boxes.length < 16) { let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
          res.boxes.forEach((b) => b.pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }));
          const bw = x1 - x0, bh = y1 - y0;
          if (bw > 0 && bh > 0 && bw * bh < 0.2 * base.width * base.height) {
            const m = 0.3 * Math.max(bw, bh), cx0 = Math.max(0, x0 - m), cy0 = Math.max(0, y0 - m), cw = Math.min(base.width, x1 + m) - cx0, ch = Math.min(base.height, y1 + m) - cy0;
            const sc = Math.min(3, 1400 / Math.max(cw, ch)), c = document.createElement("canvas"); c.width = Math.round(cw * sc); c.height = Math.round(ch * sc);
            const cx = c.getContext("2d"); cx.imageSmoothingQuality = "high"; cx.drawImage(base, cx0, cy0, cw, ch, 0, 0, c.width, c.height);
            onStep && onStep("Reading the label up close…");
            const r2 = await ppRun(P, c, { budget: 12000, limit: 1280 });
            res.boxes = ppMerge(res.boxes, r2.boxes.map((b) => ({ ...b, pts: b.pts.map(([x, y]) => [cx0 + x / sc, cy0 + y / sc]) }))); } } } catch (e) {}
      /* (18/12/2026, Blue Hour's Festive Blend) a bag with five pieces of print or fewer read on it often has a sticker too small or too ornate for the
         first look: the whole photo is looked at again, finer. Only these bags wait for it */
      try { if (res.boxes.length < 6) { onStep && onStep("Reading the label up close…");
          res.boxes = ppMerge(res.boxes, (await ppRun(P, base, { budget: 12000, limit: 1600 })).boxes); } } catch (e) {}
      onStep && onStep("Looking for the roaster’s name…");
      await all; return ppToOcr(res);
    } catch (e) { if (e && e.message === "load") throw e; await all; return readPhotoOld(file, onStep); }
  }
  async function readPhotoOld(file, onStep) {
    const T = await loadOcr(); onStep && onStep("Cleaning up the photo…");
    const img = await loadImg(file), pre = prepare(img); URL.revokeObjectURL(img.src);
    const w = await newWorker(T, (m) => { if (m.status === "recognizing text" && onStep) onStep(`Reading the label… ${Math.round(m.progress * 100)}%`); });
    // each pass has a time cap, so one awkward photo can't keep a phone busy for a minute
    const timed = (c, ms) => Promise.race([w.recognize(c).then((r) => r.data), new Promise((ok) => setTimeout(() => ok(null), ms))]);
    const a = await timed(pre.gray, 20000), b = a && strongN(a) >= 25 ? null : await timed(pre.bin, 15000);   // a clear first read doesn't need the second
    const e = await timed(pre.edge, 15000);   // white print on a coloured label, which the first two can't see
    const e2 = await timed(pre.edge2, 12000);   // the same print with the label's edges kept clean: lines that start at the edge
    let reads = [a, b, e, e2].filter(Boolean);
    // a coloured sticker: read on its own, enlarged, and placed back where it sits in the photo (so print sizes still compare)
    // twice: once soft (bold titles keep their letters apart), once hard (thin small print comes up)
    try { const base = toCanvas(img); for (const gm of [1.4, 2.2]) { const pn = panel(img, gm); if (!pn) break; const pr = await timed(pn.canvas, 10000), q = base.width / pn.w0;
        if (pr) { const fix = (bb) => bb && ({ x0: (pn.sx + bb.x0 / pn.k) * q, x1: (pn.sx + bb.x1 / pn.k) * q, y0: (pn.sy + bb.y0 / pn.k) * q, y1: (pn.sy + bb.y1 / pn.k) * q });
          reads.push({ lines: (pr.lines || []).map((l) => ({ text: l.text, confidence: l.confidence, bbox: fix(l.bbox) })), words: (pr.words || []).map((w) => ({ text: w.text, confidence: w.confidence, bbox: fix(w.bbox) })) }); } } } catch (err) {}
    // a white label on a coloured bag: read on its own, enlarged, and placed back the same way
    try { const base = toCanvas(img), pn = whiteLabel(img); if (pn) { const pr = await timed(pn.canvas, 20000), q = base.width / pn.w0;
        if (pr) { const fix = (bb) => bb && ({ x0: (pn.sx + bb.x0 / pn.k) * q, x1: (pn.sx + bb.x1 / pn.k) * q, y0: (pn.sy + bb.y0 / pn.k) * q, y1: (pn.sy + bb.y1 / pn.k) * q });
          reads.push({ lines: (pr.lines || []).map((l) => ({ text: l.text, confidence: l.confidence, bbox: fix(l.bbox) })), words: (pr.words || []).map((w) => ({ text: w.text, confidence: w.confidence, bbox: fix(w.bbox) })), label: true });
          // a full label read well: what's printed outside it in the photo (the next bag on the shelf, a price tag) is not this coffee
          if (pn.big && (pr.lines || []).filter((l) => l.confidence >= 60 && /[a-z]{4}/i.test(l.text)).length >= 6) { const X0 = (pn.sx - pn.sw * 0.04) * q, X1 = (pn.sx + pn.sw * 1.04) * q, Y0 = (pn.sy - pn.sh * 0.04) * q, Y1 = (pn.sy + pn.sh * 1.04) * q;
            const inside = (o) => !o.bbox || ((o.bbox.x0 + o.bbox.x1) / 2 >= X0 && (o.bbox.x0 + o.bbox.x1) / 2 <= X1 && (o.bbox.y0 + o.bbox.y1) / 2 >= Y0 && (o.bbox.y0 + o.bbox.y1) / 2 <= Y1);
            reads = reads.map((d) => d.label ? d : { ...d, lines: (d.lines || []).filter(inside), words: (d.words || []).filter(inside) }); } } } } catch (err) {}
    // a weak read (few confident words) gets a third look at the untouched photo, for labels the clean-up didn't suit
    if (reads.reduce((n, d) => n + strongN(d), 0) < 12) { const c = await timed(toCanvas(img), 15000); if (c) reads.push(c); }
    // the roaster's name often runs up or down the bag (Climpson & Sons): read it turned both ways, small and quick
    onStep && onStep("Looking for the roaster’s name…");
    const rot = [];
    for (const dir of [-1, 1]) { const r = await timed(quarter(toCanvas(img), dir), 8000); if (r) rot.push(...(r.lines || []).map((l) => ({ text: (l.text || "").trim(), conf: l.confidence || 0 }))); }
    // a plain bag with little to read: its details are often on a narrow tab, set sideways. Each half of the photo, turned a
    // quarter at full size, is read on its own (small print survives); the first turn that finds words wins. Its lines join the
    // label's, small and in order, so they fill the fields without passing for the title
    if (reads.reduce((n, d) => n + strongN(d), 0) < 12) { const base = toCanvas(img); let got = false;
      for (const dir of [-1, 1]) { if (got) break; for (const half of [0, 1]) { const hc = document.createElement("canvas"); hc.width = base.width; hc.height = Math.ceil(base.height / 2);
          hc.getContext("2d").drawImage(base, 0, half * Math.floor(base.height / 2), base.width, hc.height, 0, 0, hc.width, hc.height);
          const r = await timed(quarter(hc, dir, 2100), 12000), ls = ((r && r.lines) || []).filter((l) => l.confidence >= 70 && /[a-z]{4}/i.test(l.text) && !/[|\\<>{}=~]/.test(l.text));
          if (!ls.length) continue; got = true; rot.push(...ls.map((l) => ({ text: l.text.trim(), conf: l.confidence })));
          reads.push({ lines: ls.map((l, j) => ({ text: l.text, confidence: l.confidence, bbox: { x0: 0, x1: 200, y0: base.height + j * 30, y1: base.height + j * 30 + 16 } })), words: [] }); } } }
    await w.terminate();
    if (!reads.length) throw new Error("slow");
    // the logo: one big white word across a coloured sticker, read as a single line at a few sizes
    // two short extra reads with a reader of their own (the main one may still be busy with a pass that ran over time)
    let logo = [], faint = []; try { const pn = panel(img, 1.4, 0.04, 0.2, 0.5), shots = pn ? logoShots(img, pn) : [], wl = darkLabel(img), strips = wl ? faintStrips(img, wl) : [];
      if (shots.length || strips.length) { const w2 = await newWorker(T);
        await Promise.race([(async () => {
          for (const c of strips) { const r = await w2.recognize(c); (r.data.lines || []).forEach((l) => { if (/[a-z]{6}/i.test(l.text)) faint.push(l.text.trim()); }); }
          if (shots.length) { await w2.setParameters({ tessedit_pageseg_mode: "7" }); for (const c of shots) { const r = await w2.recognize(c); if (r.data.text) logo.push(r.data.text.trim()); } }
        })(), new Promise((ok) => setTimeout(ok, 10000))]); w2.terminate(); } } catch (err) {}
    return { ...mergeReads(reads), rot, angle: pre.angle, inverted: pre.inverted, logo, faint };
  }

