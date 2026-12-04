/* Goccio chat lab (01/12/2026): open www.goccio.co.uk/?lab to play with the chat without going through it by hand.
   It drives the real chat on the real page (the same code everyone gets), so a change to the chat shows up here at once.
   Nothing here is loaded without ?lab. */
(() => {
  if (window.__lab) return; window.__lab = true;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  // ---- speed: every timer and the clock run k times faster, so a 3 minute brew takes 9 s at 20x
  const rT = window.setTimeout.bind(window), rI = window.setInterval.bind(window), rN = Date.now.bind(Date), rP = performance.now.bind(performance);
  let k = 1, baseR = rN(), baseV = rN(), baseRP = rP(), baseVP = rP();
  const setK = (n) => { baseV = Date.now(); baseR = rN(); baseVP = performance.now(); baseRP = rP(); k = n; save(); paint(); };
  Date.now = () => baseV + (rN() - baseR) * k;
  performance.now = () => baseVP + (rP() - baseRP) * k;
  window.setTimeout = (f, ms, ...a) => rT(f, (ms || 0) / k, ...a);
  window.setInterval = (f, ms, ...a) => rI(f, Math.max(4, (ms || 0) / k), ...a);
  // ---- settings kept between visits
  const S = (() => { try { return JSON.parse(localStorage.getItem("goccio.lab") || "{}"); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem("goccio.lab", JSON.stringify({ k, setup: inp ? inp.value : S.setup, open: !!(box && !box.hidden) })); } catch (e) {} };
  // ---- the panel
  const css = document.createElement("style"); css.textContent = `
  #labTab{position:fixed;right:0;top:46%;z-index:2147483647;height:43px;padding:0 12px 0 14px;border:0;border-radius:22px 0 0 22px;background:#ff7a1a;color:#000;font:500 15px/1 system-ui,sans-serif;cursor:pointer}
  #labBox{position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:2147483647;max-width:520px;margin:0 auto;background:rgba(18,18,18,.96);color:#fff;border:1px solid #333;border-radius:22px;padding:12px;font:500 15px/1.3 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)}
  #labBox[hidden]{display:none}
  #labBox .r{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
  #labBox button{height:38px;padding:0 14px;border:0;border-radius:19px;background:#2a2a2a;color:#fff;font:inherit;cursor:pointer}
  #labBox button.on{background:#ff7a1a;color:#000}
  #labBox input{flex:1;min-width:0;height:38px;border:0;border-radius:19px;background:#2a2a2a;color:#fff;padding:0 14px;font:inherit}
  #labBox .st{color:#9e9e9e;font-size:13px;margin:2px 4px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #labBox textarea{width:100%;height:160px;background:#111;color:#ddd;border:1px solid #333;border-radius:12px;font:12px/1.4 ui-monospace,monospace;margin-top:6px}`;
  document.head.appendChild(css);
  const tab = document.createElement("button"); tab.id = "labTab"; tab.type = "button"; tab.textContent = "Lab";
  const box = document.createElement("div"); box.id = "labBox"; box.hidden = !S.open;
  box.innerHTML = `
    <div class="r"><button data-a="brew">Brew a coffee</button><button data-a="new">New chat</button><button data-a="forget">Forget me</button></div>
    <div class="r"><input id="labSetup" placeholder="First answer" autocomplete="off"><button data-a="next">Next</button><button data-a="auto">Auto</button></div>
    <div class="r"><button data-k="1">1×</button><button data-k="5">5×</button><button data-k="20">20×</button><button data-a="start">Start</button><button data-a="done">Done</button></div>
    <div class="r"><button data-a="copy">Copy chat</button><button data-a="close">Close chat</button><button data-a="hide">Hide</button></div>
    <p class="st" id="labSt"></p>`;
  const inp = box.querySelector("#labSetup"); inp.value = S.setup || "V60, C40, 15 g, filtered";
  document.body.append(tab, box); k = S.k || 1;
  const st = (t) => { box.querySelector("#labSt").textContent = t; };
  const paint = () => { box.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", +b.dataset.k === k)); box.querySelector('[data-a="auto"]').classList.toggle("on", auto); };
  // ---- reading the chat
  const busy = () => !!$(".gd-m.gd-typing");
  const pills = () => $$("#gdChips button").filter((b) => b.offsetParent);
  const lastIt = () => { const m = $$(".gd-m.gd-it:not(.gd-brew)"); return m.length ? m[m.length - 1].textContent : ""; };
  const card = () => $(".gd-m.gd-brew");
  const type = (q) => { const i = $("#gdIn"); if (!i) return; i.value = q; i.dispatchEvent(new Event("input", { bubbles: true })); $("#gdGo").click(); };
  let setupSent = false;
  // one step: answer the setup question with the first answer above, otherwise tap the first pill (not the photo, "What do these mean?" or Change something)
  const step = () => { if (busy()) return st("Goccio is typing…"), false;
    const c = card(); if (c && c.classList.contains("gb-wait")) { st("Brew card ready: Start, then 20× or Done"); return false; }
    if (c && !pills().length) { st("Brewing"); return false; }
    if (/how (was|is) it|how does it taste|com'è\?|che sapore/i.test(lastIt())) { st("Taste question: tap one in the chat"); return false; }
    if (!setupSent && /brewer, grinder|like “V60|macinino/i.test(lastIt())) { setupSent = true; type(inp.value); st("Sent: " + inp.value); return true; }
    const p = pills().filter((b) => !/photo|foto|mean\?|significano|change something|cambia qualcosa/i.test(b.textContent));
    if (p.length) { st("Tapped: " + p[0].textContent.trim()); p[0].click(); return true; }
    st("Nothing to tap: type in the chat"); return false; };
  let auto = false, autoT = 0;
  let idle = 0;   // the pills come a moment after the message: wait a few beats before giving up
  const loop = () => { if (!auto) return; const went = busy() ? true : step(); idle = went ? 0 : idle + 1; if (idle > 6 || /card ready|taste question/i.test(box.querySelector("#labSt").textContent)) { auto = false; paint(); return; } autoT = rT(loop, 900); };
  // ---- the transcript, to paste back
  const transcript = () => $$(".gd-m").map((m) => m.classList.contains("gd-brew")
      ? "[brew card] " + m.textContent.replace(/\s+/g, " ").trim()
      : (m.classList.contains("gd-me") ? "You: " : "Goccio: ") + m.textContent.trim()).join("\n\n")
    + (pills().length ? "\n\n[pills] " + pills().map((b) => b.textContent.trim()).join(" | ") : "");
  box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.k) return setK(+b.dataset.k);
    const a = b.dataset.a;
    if (a === "brew") { setupSent = false; const bs = $$("#shelf .item .btn[data-i]"); const pick = bs[Math.floor(Math.random() * Math.min(12, bs.length))]; if (pick) { pick.click(); st("Brewing: " + (pick.closest(".item").querySelector(".name") || {}).textContent.slice(0, 60)); } else st("No coffees on the list yet"); }
    if (a === "new") { setupSent = false; try { window.__newChat && window.__newChat(true); } catch (x) {} st("New chat"); }
    if (a === "forget") { try { localStorage.removeItem("v60.gdMem"); } catch (x) {} setupSent = false; st("Goccio has forgotten your kit: reload to start fresh"); rT(() => location.reload(), 600); }
    if (a === "next") step();
    if (a === "auto") { auto = !auto; paint(); if (auto) loop(); else clearTimeout(autoT); }
    if (a === "start") { const s = card() && card().querySelector(".gb-pause"); if (s) { s.click(); st("Started"); } else st("No brew card yet"); }
    if (a === "done") { const d = card() && card().querySelector(".gb-done"); if (d) { d.click(); st("Done: the taste question is next"); } else st("No brew card yet"); }
    if (a === "close") { const x = $("#gdX"); if (x) x.click(); st("Chat closed"); }
    if (a === "hide") { box.hidden = true; save(); }
    if (a === "copy") { const t = transcript(); const done = () => st("Chat copied: paste it to Claude"); (navigator.clipboard ? navigator.clipboard.writeText(t).then(done) : Promise.reject()).catch(() => { let ta = box.querySelector("textarea"); if (!ta) { ta = document.createElement("textarea"); box.appendChild(ta); } ta.value = t; ta.select(); st("Select all and copy"); }); }
  });
  inp.addEventListener("change", save);
  tab.onclick = () => { box.hidden = !box.hidden; save(); };
  paint(); st(k > 1 ? `Running at ${k}×` : "Ready");
})();
