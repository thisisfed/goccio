// Old addresses (the two old thisisfed.xyz ones, the bare goccio.co.uk) go to the same page on www.goccio.co.uk
(function () { var h = location.hostname; if (h === "v60.thisisfed.xyz" || h === "bagtocup.thisisfed.xyz" || h === "goccio.co.uk")
  location.replace("https://www.goccio.co.uk" + location.pathname + location.search + location.hash); })();
// The inner pages (coffees, roasters, privacy, get listed): the same appearance button as the main page and the same choice,
// kept on this device under the same name: Dark (the default), Light, or Auto (light by day, dark from sunset where you are) (28/11/2026)
(function () {
  var r = document.documentElement, b = document.getElementById("themeBtn"); if (!b) return;
  var S = '<svg viewBox="0 0 24 24" aria-hidden="true">', E = "</svg>", TH = ["dark", "light", "auto"], LB = { dark: "Dark", light: "Light", auto: "Auto" };
  var IC = {
    auto: S + '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>' + E,
    light: S + '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' + E,
    dark: S + '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' + E
  };
  var sys = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null, tm = 0;
  function place() { try { var p = JSON.parse(localStorage.getItem("v60.sun") || "null"); return p && p.la != null && p.lo != null ? p : null; } catch (e) { return null; } }
  // until the town is known: daylight from the time zone, not the phone's own dark setting (29/11/2026)
  var tzDark = window.__autoDark || function(now){now=now||new Date();var z="",lat=48;try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){}var L={Oslo:60,Stockholm:59.3,Helsinki:60.2,Copenhagen:55.7,Reykjavik:64.1,Tallinn:59.4,Riga:56.9,Vilnius:54.7,Dublin:53.3,London:51.5,Amsterdam:52.4,Berlin:52.5,Warsaw:52.2,Brussels:50.8,Prague:50.1,Paris:48.9,Vienna:48.2,Zurich:47.4,Budapest:47.5,Milan:45.5,Rome:41.9,Madrid:40.4,Lisbon:38.7,Athens:38,Istanbul:41,New_York:40.7,Chicago:41.9,Denver:39.7,Los_Angeles:34,Toronto:43.7,Vancouver:49.3,Sydney:-33.9,Melbourne:-37.8,Tokyo:35.7,Seoul:37.6,Singapore:1.3};var c=z.split("/").pop();if(L[c]!=null)lat=L[c];var y=now.getFullYear(),lon=-new Date(y,0,1).getTimezoneOffset()/4,n=Math.floor((now-new Date(y,0,0))/864e5),r=Math.PI/180,d=-23.44*Math.cos(2*Math.PI/365*(n+10))*r,B=2*Math.PI*(n-81)/364,eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),h=Math.acos(Math.max(-1,Math.min(1,(Math.sin(-.833*r)-Math.sin(lat*r)*Math.sin(d))/(Math.cos(lat*r)*Math.cos(d)))))/r,noon=12-lon/15-eot/60,u=now.getUTCHours()+now.getUTCMinutes()/60;return u<noon-h/15||u>noon+h/15;};
  function autoDark() { var p = place(); return p && window.__sun ? window.__sun(p.la, p.lo).dark : tzDark(); }
  var t = "dark"; try { var v = localStorage.getItem("v60.theme"); if (TH.indexOf(v) >= 0) t = v; } catch (e) {}
  function set() { var dark = t === "auto" ? autoDark() : t !== "light"; r.setAttribute("data-theme", dark ? "dark" : "light"); b.innerHTML = IC[t];
    b.setAttribute("aria-label", "Appearance: " + LB[t] + ". Tap for " + LB[TH[(TH.indexOf(t) + 1) % 3]] + ".");
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", dark ? "#000000" : "#f7f3ed"); }
  function watch() { clearTimeout(tm); if (t !== "auto") return; var p = place(), s = p && window.__sun ? window.__sun(p.la, p.lo) : null;
    tm = setTimeout(function () { set(); watch(); }, (s && s.next != null ? Math.min(s.next + 0.5, 30) : 10) * 60000); }
  function fetchPlace() { var p = place(); if (p && Date.now() - (p.at || 0) < 864e5) return;
    fetch("/api/where", { cache: "no-store" }).then(function (x) { return x.json(); }).then(function (w) { if (w && w.la != null && w.lo != null) { try { localStorage.setItem("v60.sun", JSON.stringify({ la: w.la, lo: w.lo, at: Date.now() })); } catch (e) {} if (t === "auto") { set(); watch(); } } }).catch(function () {}); }
  set(); if (t === "auto") { fetchPlace(); watch(); }
  try { sys.addEventListener("change", function () { if (t === "auto" && !place()) set(); }); } catch (e) {}
  document.addEventListener("visibilitychange", function () { if (!document.hidden && t === "auto") { set(); watch(); } });
  b.onclick = function () { t = TH[(TH.indexOf(t) + 1) % 3]; try { localStorage.setItem("v60.theme", t); } catch (e) {} set(); if (t === "auto") { fetchPlace(); watch(); } };
})();

// The + in the top bar of the inner pages (28/11/2026): as on the main page, the pills come out of it as drops of the same liquid,
// joined by a neck that thins as they part and snaps; closing, they slip back behind it and Home runs into it and parts again
(function () {
  var t = document.querySelector(".top"), b = document.getElementById("toolsBtn"), w = document.getElementById("toolsIn"); if (!t || !b || !w) return;
  var home = t.querySelector(".tr > .home"), sv = document.getElementById("dropBr"), P1 = document.getElementById("dropB1"), P2 = document.getElementById("dropB2"), k = 0, raf = 0, y0 = null;
  var calm = function () { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; };
  // the neck between two round drops (the same shape the main page draws)
  function bridge(c1, r1, c2, r2, v) { var d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]); if (!r1 || !r2 || d > r1 + r2 * 2.5 || d <= Math.abs(r1 - r2) || v <= 0) return "";
    var u1 = 0, u2 = 0; if (d < r1 + r2) { u1 = Math.acos((r1 * r1 + d * d - r2 * r2) / (2 * r1 * d)); u2 = Math.acos((r2 * r2 + d * d - r1 * r1) / (2 * r2 * d)); }
    var ab = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]), ms = Math.acos((r1 - r2) / d), vec = function (c, a, r) { return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; };
    var a1 = ab + u1 + (ms - u1) * v, a2 = ab - u1 - (ms - u1) * v, a3 = ab + Math.PI - u2 - (Math.PI - u2 - ms) * v, a4 = ab - Math.PI + u2 + (Math.PI - u2 - ms) * v;
    var p1 = vec(c1, a1, r1), p2 = vec(c1, a2, r1), p3 = vec(c2, a3, r2), p4 = vec(c2, a4, r2);
    var d2 = Math.min(v * 2.4, Math.hypot(p1[0] - p3[0], p1[1] - p3[1]) / (r1 + r2)) * Math.min(1, d * 2 / (r1 + r2));
    var h1 = vec(p1, a1 - Math.PI / 2, r1 * d2), h2 = vec(p2, a2 + Math.PI / 2, r1 * d2), h3 = vec(p3, a3 + Math.PI / 2, r2 * d2), h4 = vec(p4, a4 - Math.PI / 2, r2 * d2), f = function (p) { return p[0].toFixed(2) + " " + p[1].toFixed(2); };
    return "M" + f(p1) + "C" + f(h1) + " " + f(h3) + " " + f(p3) + "L" + f(p4) + "C" + f(h4) + " " + f(h2) + " " + f(p2) + "Z"; }
  function neck(A, B, o, v) { return bridge([A.left + A.width / 2 - o.left, A.top + A.height / 2 - o.top], A.height / 2, [B.left + B.width / 2 - o.left, B.top + B.height / 2 - o.top], B.height / 2, v); }
  function run(opening) { cancelAnimationFrame(raf); if (!sv || !P1 || calm()) return;
    var t0 = performance.now(), snap = false, snapH = false, met = false, gone = false, G = 3.5, last = w.lastElementChild;
    function step(now) { var tt = now - t0, o = sv.getBoundingClientRect(), d1 = "", d2 = "", live = tt < 1260;
      if (last && !snap) { var A = last.getBoundingClientRect(), B = b.getBoundingClientRect(), gap = B.left - A.right;
        // parting: the neck thins as the gap opens and breaks at G px; meeting again: it opens fast, then slows
        var v = opening ? (gap <= 0 ? 0.5 : gap >= G ? 0 : Math.max(0.06, 0.5 * Math.pow(1 - gap / G, 2 / 3))) : (tt > 340 ? 0 : 0.5 * Math.min(1, Math.sqrt(Math.max(0, tt - 56) / 126)));
        if (opening && gap >= G && tt > 168) snap = true; else if (v > 0 && A.width) d1 = neck(A, B, o, v); }
      // opening: Home and the first pill out part the same way, a neck between them that thins and snaps (29/11/2026)
      if (opening && home && w.firstElementChild && !snapH) { var H0 = home.getBoundingClientRect(), F = w.firstElementChild.getBoundingClientRect(), gh = F.left - H0.right;
        var vh = gh <= 0 ? 0.5 : gh >= G ? 0 : Math.max(0.06, 0.5 * Math.pow(1 - gh / G, 2 / 3));
        if (gh >= G && tt > 300) snapH = true; else if (vh > 0 && F.width) d2 = neck(H0, F, o, vh); }
      if (!opening && home && !gone) { var H = home.getBoundingClientRect(), Bp = b.getBoundingClientRect(), g2 = Bp.left - H.right;
        if (g2 <= 0) met = true;
        var v2 = g2 <= 0 ? 0.5 : g2 >= G ? 0 : Math.max(0.06, 0.5 * Math.pow(1 - g2 / G, 2 / 3));
        if (met && g2 >= G) gone = true; else if (v2 > 0) d2 = neck(H, Bp, o, v2); }
      P1.setAttribute("d", d1); P2.setAttribute("d", d2);
      if (live && !(opening && snap && snapH)) raf = requestAnimationFrame(step); else { P1.setAttribute("d", ""); P2.setAttribute("d", ""); } }
    raf = requestAnimationFrame(step); }
  function shut() { if (!t.classList.contains("tools-open")) return; t.classList.remove("tools-open"); b.setAttribute("aria-expanded", "false");
    t.classList.add("tools-closing"); run(false); clearTimeout(k); k = setTimeout(function () { t.classList.remove("tools-closing"); }, calm() ? 0 : 1260); }
  b.addEventListener("click", function () { if (t.classList.contains("tools-open")) return shut();
    clearTimeout(k); t.classList.remove("tools-closing"); t.classList.add("tools-open"); b.setAttribute("aria-expanded", "true");
    t.style.setProperty("--tw", (w.offsetWidth + 4) + "px"); y0 = scrollY; run(true); });
  document.addEventListener("click", function (ev) { var p = ev.composedPath ? ev.composedPath() : []; if (p.indexOf(t) < 0 && !t.contains(ev.target)) shut(); });
  addEventListener("scroll", function () { if (y0 != null && t.classList.contains("tools-open") && Math.abs(scrollY - y0) > 8) { y0 = null; shut(); } }, { passive: true });   // open and the page scrolls: back behind the +
})();

// links to other websites (a roaster's shop, a coffee's page) open in a new tab
(function () { var own = location.hostname;
  [].forEach.call(document.querySelectorAll('a[href^="http"]'), function (a) { try { if (new URL(a.href).hostname !== own) { a.target = "_blank"; if (!/noopener/.test(a.rel)) a.rel = (a.rel + " noopener").trim(); } } catch (e) {} });
})();
