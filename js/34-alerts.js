  /* (09/12/2026) Drop alerts waitlist: a test of whether people would pay £3 a month for an email when a new coffee matching their
     taste is listed. No payment and no email yet: the sheet only joins the waitlist (functions/api/alerts.js in the private repo).
     Opened from the top of New today and New this week ("feed") and from the chat when someone asks what's new ("chat"). */
  (() => {
    const it = () => typeof LANG !== "undefined" && LANG === "it", L = (en, itx) => (it() ? itx : en);
    const PROC = [["natural", "Natural", "Naturale"], ["washed", "Washed", "Lavato"], ["honey", "Honey", "Honey"], ["anaerobic", "Anaerobic", "Anaerobico"]];
    const ORIG = ["Ethiopia", "Kenya", "Colombia", "Panama", "Brazil", "Guatemala", "Costa Rica", "El Salvador", "Honduras", "Rwanda", "Burundi", "Peru", "Bolivia", "Yemen", "Indonesia"];
    let sheet = null, roasters = null;
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const pill = (text, tag, on) => { const b = el("button", "al-p", text); b.type = "button"; b.dataset.tag = tag; b.setAttribute("aria-pressed", on ? "true" : "false");
      b.onclick = () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); return b; };
    const group = (label, pills) => { const g = el("div", "al-g"); g.append(el("p", "al-k", label), ...pills); return g; };

    const build = () => {
      const s = el("div", "al-sheet"); s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true"); s.setAttribute("aria-labelledby", "alH");
      const f = el("form", "al-in"); f.noValidate = true;
      const x = el("button", "al-x"); x.type = "button"; x.innerHTML = '<svg class="x45" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2v8M2 6h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>'; x.setAttribute("aria-label", L("Close", "Chiudi")); x.onclick = () => close();
      const h = el("h2", "al-h", L("Drop alerts.", "Avvisi novità.")); h.id = "alH";
      const lead = el("p", "al-m", L("Get an email within hours when a new coffee matching your taste is listed. £3 a month, launching soon. Join the waitlist (free, no card).",
        "Ricevi un'email entro poche ore quando arriva un caffè nuovo adatto ai tuoi gusti. £3 al mese, in arrivo. Iscriviti alla lista d'attesa (gratis, senza carta)."));
      const em = el("input", "al-e"); em.type = "email"; em.name = "email"; em.required = true; em.autocomplete = "email"; em.placeholder = L("Your email", "La tua email"); em.setAttribute("aria-label", L("Your email", "La tua email"));
      const hp = el("input", "al-hp"); hp.name = "website"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true");
      // roasters: typed into a search, picked ones become pills
      const ro = el("div", "al-g"), rq = el("input", "al-e"); rq.type = "search"; rq.placeholder = L("Search roasters", "Cerca torrefazioni"); rq.setAttribute("aria-label", rq.placeholder);
      const rHits = el("div", "al-hits"), rOn = el("div", "al-hits");
      rq.onfocus = () => { roasters = roasters || fetch("/data/roasters.json").then((r) => r.json()).then((a) => [...new Set(a.map((r) => r.name))].sort()).catch(() => []); };
      rq.oninput = async () => { const q = rq.value.trim().toLowerCase(), all = q.length < 2 ? [] : (await (roasters || [])), have = new Set([...rOn.children].map((b) => b.dataset.tag));
        rHits.replaceChildren(...all.filter((n) => n.toLowerCase().includes(q) && !have.has("r:" + n)).slice(0, 6).map((n) => { const b = pill(n, "r:" + n, false);
          b.onclick = () => { b.setAttribute("aria-pressed", "true"); b.onclick = () => b.remove(); rOn.appendChild(b); rq.value = ""; rHits.replaceChildren(); }; return b; })); };
      ro.append(el("p", "al-k", L("Roasters", "Torrefazioni")), rOn, rq, rHits);
      const pay = el("div", "al-g al-pay"); pay.append(el("p", "al-k", L("Would you pay £3 a month for this?", "Pagheresti £3 al mese per questo?")),
        ...[["yes", L("Yes", "Sì")], ["maybe", L("Maybe", "Forse")], ["no", "No"]].map(([v, t]) => { const b = pill(t, v, false);
          b.onclick = () => pay.querySelectorAll(".al-p").forEach((o) => o.setAttribute("aria-pressed", o === b ? "true" : "false")); return b; }));
      const ok = el("p", "al-m al-c"); ok.append(L("We'll only email you about drop alerts. Delete anytime. ", "Ti scriveremo solo per gli avvisi novità. Puoi cancellarti quando vuoi. "));
      const pv = el("a", "", L("Privacy", "Privacy")); pv.href = "/#privacy"; pv.onclick = () => close(); ok.append(pv, ".");
      const err = el("p", "al-err"); err.hidden = true; err.setAttribute("role", "alert");
      const go = el("button", "al-go", L("Join the waitlist", "Iscriviti alla lista")); go.type = "submit";
      f.append(x, h, lead, em, hp,
        group(L("What to be alerted about", "Per cosa avvisarti"), []),
        group(L("Process", "Processo"), PROC.map(([v, en, itx]) => pill(L(en, itx), "p:" + v))),
        group(L("Origin", "Origine"), ORIG.map((o) => pill(o, "o:" + o.toLowerCase()))),
        ro, group(L("Special lots", "Lotti speciali"), [pill(L("Gesha and competition lots", "Gesha e lotti da competizione"), "gesha")]),
        pay, ok, err, go);
      f.onsubmit = async (e) => { e.preventDefault(); err.hidden = true;
        if (!em.checkValidity() || !em.value.trim()) { err.textContent = L("Check your email address.", "Controlla l'indirizzo email."); err.hidden = false; em.focus(); return; }
        const tags = [...f.querySelectorAll(".al-g:not(.al-pay) .al-p[aria-pressed=true]")].map((b) => b.dataset.tag), p = f.querySelector(".al-pay .al-p[aria-pressed=true]");
        go.disabled = true;
        const r = await fetch("/api/alerts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: em.value.trim(), tags, pay: p ? p.dataset.tag : null, from: s.dataset.from, website: hp.value }) })
          .then((x) => x.json()).catch(() => ({ ok: false }));
        go.disabled = false;
        if (!r.ok) { err.textContent = r.why === "email" ? L("That email doesn't look right.", "Quell'email non sembra giusta.") : r.why === "busy" ? L("Too many tries today. Try again tomorrow.", "Troppi tentativi oggi. Riprova domani.") : L("Something went wrong. Try again.", "Qualcosa è andato storto. Riprova."); err.hidden = false; return; }
        const done = el("div", "al-in"), dx = x.cloneNode(true); dx.onclick = () => close();
        const t = el("p", "al-m", L("We'll email you when drop alerts launch.", "Ti scriveremo quando partono gli avvisi novità."));
        if (r.del) { const d = el("a", "", L("Delete your sign-up", "Cancella l'iscrizione")); d.href = r.del; t.append(el("br"), L("Changed your mind? ", "Hai cambiato idea? "), d, "."); }
        done.append(dx, el("h2", "al-h", r.again ? L("Already on the list.", "Sei già in lista.") : L("You're on the list.", "Sei in lista.")), t);
        f.replaceWith(done); };
      s.appendChild(f);
      s.addEventListener("click", (e) => { if (e.target === s) close(); });
      return s; };

    const esc = (e) => { if (e.key === "Escape") close(); };
    const close = () => { if (!sheet) return; sheet.remove(); sheet = null; document.documentElement.classList.remove("al-open"); document.removeEventListener("keydown", esc); };
    window.__alerts = (from) => { close(); sheet = build(); sheet.dataset.from = from; document.body.appendChild(sheet); document.documentElement.classList.add("al-open"); document.addEventListener("keydown", esc);
      try { sheet.querySelector(".al-e").focus({ preventScroll: true }); } catch (e) {} };

    // the feed's entry: one card above the list on New today and New this week (js/14-ask-list.js says when)
    window.__alBand = (show) => { const sh = $("shelf"); if (!sh) return; let b = $("alBand");
      if (!show) { if (b) b.hidden = true; return; }
      if (!b) { b = el("div", "al-band"); b.id = "alBand"; b.append(el("p", "al-m", L("Drop alerts: an email when a new coffee matches your taste.", "Avvisi novità: un'email quando arriva un caffè nuovo per te.")));
        const a = el("button", "al-p", L("Alert me", "Avvisami")); a.type = "button"; a.onclick = () => window.__alerts("feed"); b.appendChild(a); sh.before(b); }
      b.hidden = false; };
  })();
