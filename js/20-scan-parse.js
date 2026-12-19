  // ---- 3. parsing: vocabulary first, layout second, nothing guessed. Every field comes back as { v, c: "high"|"medium"|"low", why } ----
  const lev = (a, b) => { if (a === b) return 0; const m = a.length, n = b.length; if (!m || !n) return m || n; let p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[n]; };
  // fuzzy phrase match inside a normalised line: tolerates the OCR swapping a letter or two ("Etiopia", "wasbed"), never on short words
  function findTerm(line, term) {
    const lw = line.split(" "), tw = term.split(" "), n = tw.length; let best = 0;
    for (let i = 0; i + n <= lw.length; i++) { const cand = lw.slice(i, i + n).join(" ");
      if (cand === term) return 1;
      const L = term.length; if (L < 6) continue;   // short words must be exact: "east" is not "yeast", "Sida" is not "Sidra"
      const d = lev(cand, term), allow = L >= 9 ? 2 : 1; if (d <= allow) best = Math.max(best, 1 - d / L); }
    return best;
  }
  const V = {
    country: { Ethiopia: ["ethiopia", "etiopia", "ethiopie", "athiopien", "aethiopien", "ethiopian"], Kenya: ["kenya", "kenia", "kenyan"], Colombia: ["colombia", "kolumbien", "colombie", "colombian"],
      Brazil: ["brazil", "brasil", "bresil", "brasilien", "brazilian"], Peru: ["peru", "perou"], Guatemala: ["guatemala"], Honduras: ["honduras"], "El Salvador": ["el salvador", "salvador"],
      "Costa Rica": ["costa rica"], Panama: ["panama"], Nicaragua: ["nicaragua"], Mexico: ["mexico", "mexique", "mexiko"], Rwanda: ["rwanda", "ruanda"], Burundi: ["burundi"], Uganda: ["uganda", "ouganda"],
      Tanzania: ["tanzania", "tansania", "tanzanie"], Yemen: ["yemen", "jemen"], Indonesia: ["indonesia", "indonesien", "indonesie", "sumatra", "sulawesi"], Ecuador: ["ecuador", "equateur"],
      Bolivia: ["bolivia", "bolivie", "bolivien"], "DR Congo": ["congo", "kongo", "drc"], "Papua New Guinea": ["papua new guinea", "png"], China: ["china", "chine", "yunnan"], India: ["india", "inde", "indien"],
      Myanmar: ["myanmar", "burma"], Thailand: ["thailand", "thailande"], Vietnam: ["vietnam", "viet nam"], Taiwan: ["taiwan"], Malawi: ["malawi"], Zambia: ["zambia"], Jamaica: ["jamaica", "jamaique"],
      Hawaii: ["hawaii", "kona"], "Dominican Republic": ["dominican republic", "republica dominicana"], "Timor-Leste": ["timor", "timor leste", "east timor"], Laos: ["laos"], Nepal: ["nepal"], Philippines: ["philippines"] },
    process: [   // most specific first: "anaerobic natural" is anaerobic, "lactic co-fermented" is a co-ferment
      ["decaf", ["decaf", "decaffeinated", "swiss water", "mountain water", "sugar cane decaf", "sugarcane", "ethyl acetate", "ea process", "entkoffeiniert", "descafeinado", "decafeine", "decaffeinato"]],
      ["cofer", ["co ferment", "co fermented", "cofermented", "co fermentation", "coferment", "infused", "infusion", "thermal shock", "yeast", "koji", "inoculated", "fruit fermented", "barrel aged", "cofermentado"]],
      ["anaerobic", ["anaerobic", "anaerobe", "anaerob", "anaerobico", "anaerobie", "carbonic maceration", "double fermentation", "extended fermentation", "lactic", "anoxic"]],
      ["honey", ["honey", "miel", "pulped natural", "semi washed", "black honey", "red honey", "yellow honey", "white honey", "honig"]],
      ["natural", ["natural", "naturals", "dry processed", "dry process", "sun dried", "sundried", "naturelle", "naturel", "natur", "naturale", "secado al sol", "natural process"]],
      ["washed", ["washed", "fully washed", "wet processed", "wet process", "lavado", "lave", "lavee", "gewaschen", "vaskede", "vasket", "tvattad", "lavato", "wet hulled"]] ],
    roast: [ ["vlight", ["very light", "ultra light", "extra light", "nordic", "sehr hell", "tres claire", "muy claro"]],
      ["mdark", ["medium dark", "full city", "mittel dunkel", "medio oscuro"]],
      ["dark", ["dark roast", "espresso roast", "french roast", "italian roast", "vienna roast", "dunkel", "oscuro", "foncee", "fonce"]],
      ["medium", ["medium roast", "medium", "medio", "mittel", "moyenne", "city roast"]],
      ["light", ["light roast", "filter roast", "lightly roasted", "light", "hell", "claro", "claire", "clair", "chiaro", "lys", "ljus", "filter"]] ],
    variety: ["gesha", "geisha", "sl28", "sl 28", "sl34", "sl 34", "sl14", "ruiru 11", "ruiru", "batian", "sudan rume", "pink bourbon", "red bourbon", "yellow bourbon", "orange bourbon", "bourbon", "typica", "caturra", "catuai", "castillo",
      "pacamara", "maragogype", "mundo novo", "catimor", "sarchimor", "sidra", "wush wush", "laurina", "eugenioides", "heirloom", "landrace", "74110", "74112", "74158", "kurume", "dega", "wolisho", "chiroso",
      "tabi", "parainema", "marsellesa", "obata", "villa sarchi", "mokka", "jarc", "k7", "java", "pacas", "tekisic", "acaia", "ombligon", "bourbon sidra", "red catuai", "yellow catuai"],
  };
  const REGION_WHY = "from the region named on the label";
  const REGION_OF = [[/cerrado|mineir|minas gerais|mogiana|sul de minas|chapada|pocos de caldas/, "Brazil"], [/yirga|sidam|guji|gedeo|limu|jimma|harrar|hambela|bensa|shakiso|kaffa|bench maji|west arsi|uraga|chelbesa|gera\b/, "Ethiopia"],
    [/nyeri|kirinyaga|kiambu|murang|embu|meru|othaya|kieni/, "Kenya"], [/huila|narino|cauca|tolima|antioquia|quindio|santander|risaralda|caldas|anserma/, "Colombia"], [/boquete|chiriqui|volcan/, "Panama"],
    [/tarrazu|west valley|central valley|naranjo|brunca/, "Costa Rica"], [/huehuetenango|antigua|atitlan|acatenango|coban/, "Guatemala"], [/santa barbara|marcala|copan|ocotepeque/, "Honduras"],
    [/cajamarca|cusco|amazonas|jaen|san ignacio/, "Peru"], [/caranavi|yungas/, "Bolivia"], [/nyamasheke|rusizi|huye|nyaruguru/, "Rwanda"], [/kayanza|ngozi|kirundo/, "Burundi"],
    [/aceh|gayo|toraja/, "Indonesia"], [/chiapas|veracruz|oaxaca/, "Mexico"]];
  // roasters we know, by the words that tell them apart: "Climpson & Sons" is "climpson", "Square Mile Coffee Roasters" is "square mile"
  const ROASTER_GEN = /\b(coffee|roasters?|roastery|roasting|roast|co|company|the|and|sons?|bros|brothers|cafe|caffe|kaffee|torrefazione|tostadores|lab|ltd)\b/g;
  const roasterKey = (n) => norm(n).replace(ROASTER_GEN, " ").replace(/\s+/g, " ").trim();
  // the one roaster on the list whose name is just these words
  const listedName = (n) => { const hit = [...roShops.keys()].filter((r) => norm(r) === n); return hit.length === 1 ? hit[0] : null; };
  // the same roaster under two spellings (Kaffa / Kaffa Roastery, Horsham / Horsham Coffee Roaster): the same key, or one key inside
  // the other as whole words. Never as a run of letters: "so" (So Roast Coffee) is not in "climpson"
  const sameRo = (a, b) => { if (a !== b && roShops && roShops.has(a) && roShops.has(b)) return false;   // two roasters on the list are two, however alike
    const x = roasterKey(a), y = roasterKey(b); if (!x || !y) return false; if (x === y) return true;
    return (/ /.test(x) && (" " + y + " ").includes(" " + x + " ")) || (/ /.test(y) && (" " + x + " ").includes(" " + y + " ")); };   // "Grind" is not Ride & Grind
  const PLACE_NEAR = ["london", "bristol", "brighton", "leeds", "glasgow", "dublin", "paris", "berlin", "oslo", "york", "manchester", "edinburgh", "cardiff", "belfast", "hackney", "camden", "brixton", "ethiopia", "kenya", "colombia", "brazil", "rwanda", "burundi", "panama", "honduras", "peru"];
  /* (11/12/2026) a growing region is a place too: "Gedeb" alone on a bag was offered as another roaster's Gedeb (Color's bag as Bugan's) */
  const REGIONS = ["huila", "narino", "cauca", "tolima", "antioquia", "sidamo", "sidama", "yirgacheffe", "guji", "gedeb", "gedeo", "nyeri", "kirinyaga", "kiambu", "cerrado", "tarrazu", "boquete", "cajamarca", "huehuetenango"];
  const GEO_WORDS = new Set([...Object.values(V.country).flat(), ...V.variety, ...V.process.flatMap(([, t]) => t), ...REGIONS]);
  const EVERYDAY_ROASTER = /^(everyday|origin|notes|april|curve|rave|ozone|assembly|workshop|nomad|kaffa|heart|module|catalyst|alchemy|ritual|subtext|mellow|leaves|scenery|passenger|volcano|union|plot|standout|extract|grind|red|bay|broadway|common|good|blue|black|white|little|north|south|east|west|house|home|lucky|wild|fire|bloom|craft|daily|field|forest|ground|harbour|harbor|island|mountain|ocean|river|rose|sea|smith|square|stone|story|street|sun|sunday|tide|true|village|estate|signature|classic|placebo|baron)$/;
  // a roaster's web address (squaremilecoffee.com, www.climpsonandsons.com) or handle (@standoutcoffee) read off the bag:
  // the address matches a shop we follow; a handle matches the shop's name in its address, with or without coffee/roasters.
  // OCR often reads the dot as a comma or a space, so a known ending (.com, .co.uk, .coffee …) after one is taken as a dot
  const TLD = "(?:co\\.uk|com\\.au|co\\.nz|com|coffee|co|uk|ie|it|de|fr|nl|be|es|pt|se|dk|no|fi|at|ch|cz|pl|ro|eu|jp|ca|us|nz|shop|store|cafe)";
  const WEB_RX = new RegExp("\\b(?:www\\s?[.,]\\s?)?((?:[a-z0-9-]+ ){0,3}[a-z0-9][a-z0-9-]{1,40})\\s?[.,·]\\s?(" + TLD + ")\\b", "g");
  let webCache = null;
  const WEB_RX_DOT = new RegExp("\\b(?:www\\.)?([a-z0-9][a-z0-9-]{1,40})\\.(" + TLD + ")\\b", "g");   // the new reader keeps the dot, so nothing else passes for one
  function webRoaster(text, strict) {
    if (!roShops || !roShops.size) return null;
    // (15/12/2026) an address as a small print gives it: "WWW MANTARAYCOFFEE.COMAU" (no dot after www, none inside .com.au), ".c0m" with a zero
    text = String(text || "").replace(/\bwww[ ,]+(?=[a-z0-9-]{4,}\s?[.,])/gi, "www.").replace(/\.c[o0]m ?au\b/gi, ".com.au").replace(/\.c0m\b/gi, ".com");
    if (!webCache || webCache.n !== roShops.size) {
      const list = []; roShops.forEach((shop, name) => { let h = ""; try { h = new URL(shop).hostname.toLowerCase().replace(/^(www|shop|store|eshop)\./, ""); } catch (e) {}
        /* (03/12/2026) "coffee.liloinveve.com" is liloinveve, not "coffee": FLOWER CHILD COFFEE.COM was read as Lilo's address */
        const hp = h.split("."), stem = (/^(coffee|shop|store|cafe|buy|order|beans|kaffee|kawa|en|uk|us|eu)$/.test(hp[0]) && hp.length > 2 ? hp[1] : hp[0]).replace(/-/g, ""); if (stem.length >= 3 && !/^(coffee|shop|store|cafe)$/.test(stem)) list.push({ name, stem, core: stem.replace(/(coffee|roasters?|roastery|roasting|coffeeco|co)+$/g, "") }); });
      webCache = { n: roShops.size, list }; }
    const t = (text || "").toLowerCase(), close = (a, b) => a === b || (a.length >= 7 && b.length >= 7 && lev(a, b) <= 1) || (a.length >= 13 && b.length >= 13 && lev(a, b) <= 2);   /* (03/12/2026) a long handwritten address two letters out: "flowerchildcoff2.com" */
    for (const m of t.matchAll(strict ? WEB_RX_DOT : WEB_RX)) { const ws = m[1].replace(/-/g, "").split(" ");   // the address may come apart into words: try them all joined, then fewer ("flower child coffee.com" is flowerchildcoffee.com)
      for (let k = ws.length; k >= 1; k--) { const w = ws.slice(-k).join(""); if (w.length < 3) continue;
        const hit = webCache.list.find((x) => close(w, x.stem)); if (hit) return { name: hit.name, seen: (ws.slice(-k).join("") + "." + m[2]), how: "web address" };
        /* (03/12/2026) a hand-lettered address with its end garbled ("flowerchildefe.com"): its first ten letters are the start of one shop's address only */
        if (w.length >= 12) { const pre = webCache.list.filter((x) => x.stem.length >= 12 && Math.abs(x.stem.length - w.length) <= 4 && x.stem.slice(0, 10) === w.slice(0, 10)); if (pre.length === 1) return { name: pre[0].name, seen: w + "." + m[2], how: "web address" }; } } }
    for (const m of t.matchAll(/@\s?([a-z0-9._]{4,30})/g)) { const h = m[1].replace(/[._]/g, "");
      const hit = webCache.list.find((x) => close(h, x.stem) || (x.core.length >= 5 && (close(h, x.core) || h.startsWith(x.core) && /^(coffee|roasters?|roastery|coffeeroasters|coffeeco|uk|london)?$/.test(h.slice(x.core.length)))));
      if (hit) return { name: hit.name, seen: "@" + m[1], how: "handle" }; }
    return null;
  }
  // every coffee's own name on the list (the part before a colon, a bracket or a dash), for telling a coffee's name from a roaster's
  let coffeeNamesCache = null;
  const coffeeNamed = (n) => { if (!coffeeNamesCache || coffeeNamesCache.n !== shelf.length) coffeeNamesCache = { n: shelf.length, s: new Set(shelf.map((r) => norm(String(r.name || "").split(/:|\(| [-–—|] /)[0]))) }; return !!n && coffeeNamesCache.s.has(n); };
  let knownKeysCache = null;
  function knownRoasterKeys() {
    const names = [...knownRoasters, ...shelf.map((r) => r.roaster), ...ROASTERS.map(titleCase)];
    if (knownKeysCache && knownKeysCache.n === names.length) return knownKeysCache.list;
    const byK = new Map(); names.forEach((n) => { const k = roasterKey(n); if (k.length >= 3 && (!byK.has(k) || n.length > byK.get(k).length)) byK.set(k, n); });
    // a name that is also a word other roasters put on their bags (Rose, Velvet, Sunday, Harmony: it turns up in three or more
    // other roasters' coffee names or tasting notes) is an everyday word, whoever joins the list next
    const seenBy = new Map(); shelf.forEach((r) => { new Set(norm((r.name || "") + " " + (r.notes || "")).split(" ")).forEach((w) => { if (w.length < 3) return; let st = seenBy.get(w); if (!st) seenBy.set(w, st = new Set()); if (st.size < 4) st.add(r.roaster); }); });
    const common = (k, name) => !k.includes(" ") && [...(seenBy.get(k) || [])].filter((ro) => ro !== name).length >= 3;
    const EVERY2 = /^(elevation|altitude|refill|profile|origins?|valley|dawn|dusk|process|producer|region|roasted|single|nothing|variety|varietal|method|process|proper|world|balance|grind|union|taste|craft|quality|pure|simply|smooth|rich|bold|still|love|bad|drop|drip|mood|mode|calm|album|party|shed|barn|change|create|clever|native|project|source|factory|counter|impact|garage|element|capital|artisan|harmony|supreme|triple|velvet|upside|surface|sustain|sprout|stoked|compass|copper|cooper|dragon|divine|handful|nordic|passage|parcel|routes|tandem|voyager|radical|rascal|replica|glitch|bean|birch|amber|anvil|forge|forth|rebel|scout|roost|lucid|crude|crave|carve|primo|casa|nano|nude|lift|reads|ninth|penny|notes|discovery|beans|world|house|speciality|specialty|black|white|green|golden|royal|little|great|north|south|urban|daily|fresh|local|honest|simple|good|grand|prime|pure|real|true|bonor|bohnen|bonen|bonner|papu|granos|chicchi)$/;   // the last ones are "beans": a label's MUSIK FÖR BÖNOR is not Bönor och Blad
    // (18/12/2026) a letter from what every bag prints (The Roosters, over COFFEE ROASTERS): everyday too, and never known by that word alone
    const likeSuffix = (t) => ["coffee", "roaster", "roasters", "roastery", "roasting"].some((w) => t !== w && Math.abs(t.length - w.length) <= 1 && lev(t, w) <= 1);
    const list = [...byK].map(([k, name]) => ({ k, name, geo: GEO_WORDS.has(k) || REGION_OF.some(([re]) => re.test(k)), everyday: EVERYDAY_ROASTER.test(k) || EVERY2.test(k) || likeSuffix(k) || common(k, name), shared: !EVERYDAY_ROASTER.test(k) && !EVERY2.test(k) && !likeSuffix(k) && common(k, name),
      long: k.split(" ").filter((t) => t.length >= 5 && !GEO_WORDS.has(t) && !EVERYDAY_ROASTER.test(t) && !EVERY2.test(t) && !likeSuffix(t) && [...(seenBy.get(t) || [])].filter((ro) => ro !== name).length < 3) }));   // words long and rare enough to trust read sideways
    knownKeysCache = { n: names.length, list, seen: seenBy }; return list;
  }
  const FLAVOUR = /\b([a-z]*berr|straw|rasp|blue|black ?curr|currant|cherr|plum|peach|apricot|nectar|mango|lychee|passion|pineapple|citrus|lemon|lime|orange|grapefruit|mandarin|bergamot|apple|pear|grape|fig|date|raisin|jasmine|rose|floral|hibiscus|lavender|tea|earl|chocolate|cacao|cocoa|caramel|toffee|honey|molasses|sugar|vanilla|nut|almond|hazelnut|walnut|treacle|butterscotch|[a-z]*flower|blossom|nougat|magnolia|honeysuckle|marzipan|praline|fudge|lemongrass|spice|cinnamon|clove|cardamom|wine|rum|whisk|cream|milk|butter|syrup|tamarind|rhubarb|kiwi|melon|watermelon|cola|mint|ginger|stone fruit|tropical|myrtille|cassis|framboise|fraise|jazmin|albaricoque|johannisbeere|zitrus|solbaer|grapefrugt)/;
  const NOTES_KEY = /^(?:(?:[nm]?o[tlf]es )?de d[eé]gustation|tasting notes?|notes?|notas?(?: de cata)?|geschmack|aromen|aroma|smaksnoter|smagsnoter|flavou?r(?: notes)?|cup(?: profile| notes)?|tastes?(?: like| of)?(?!\s*buds)|we taste|in the cup|profil aromatique|flavou?rs like|profile|tasting guide|we hear)\b\s*[:\-–]?\s*/i;
  const BOILER = /\b(whole ?bean|ground|net ?(wt|weight)?|\d+\s?(g|gr|kg|oz)\b|altitude|masl|m a s l|elevation|producer|harvest|importer|recyclable|compostable|roasted (in|on)|roast date|best before|bbe|www|http|instagram|arabica|meet the|storage|store (coffee|sealed|in)|airtight|grind|stovetop|cafetiere|cafetière|aeropress|french press|certified|b corp|corporation|since \d{4}|unit \d+|business park)\b|\d{1,2}[.\/-]\d{1,2}[.\/-]\d{2,4}|@|\.com/;
  /* Is this a coffee bag at all? A beer, wine or spirits label says so in its own words (beer, lager, brewery, 5.2% vol).
     One clear word is enough when nothing on the label speaks of coffee; two are needed when something does (a coffee
     stout names both, and it's still a beer). Tea and soft drinks need care, because "black tea", "jasmine", "cola" and
     "lemonade" are tasting notes on coffee bags: those words alone never count. What counts is how the thing is sold
     (tea bags, loose leaf, steep, per 100 ml, carbonated) or a kind of tea no coffee is described as (matcha, rooibos).
     A process, variety or roast level read off the label counts as coffee speaking. */
  const NOT_COFFEE = [
    ["a beer label", /\b(beers?|birra|bi[eè]re?|cerveza|lager|i\.?p\.?a|stout|pils(?:ner|ener)?|brewery|brewing|brewed by|birrificio|brasserie|brauerei|pale ale|craft ale)\b/gi, /\b(ale|hops?|hopped|malt(?:ed)?|luppolo|porter|saison|barley|yeast)\b/gi],
    ["a wine label", /\b(wines?|vino|wein|vineyards?|winery|chardonnay|merlot|pinot|sauvignon|prosecco|riesling|cabernet|sangiovese|champagne)\b/gi, /\b(sulphites|sulfites|solfiti|vintage|cuv[eé]e|ros[eé])\b/gi],
    ["a spirits label", /\b(gin|vodka|whisky|whiskey|tequila|mezcal|liqueur|liquore|distillery|distilled|amaro|grappa)\b/gi, /\b(rum|botanicals|cask|proof)\b/gi],
    ["a cider label", /\b(cider|cidre|sidro|sidra)\b/gi, /\b(apples?|orchard)\b/gi],
    ["a tea label", /\b(tea ?bags?|loose[- ]leaf|tea leaves|whole leaf|matcha|oolong|sencha|rooibos|pu[- ]?erh|genmaicha|lapsang|english breakfast|herbal (?:tea|infusion)|fruit infusion|tisane|tea (?:company|co|merchants?|estate|garden)|teas|camellia sinensis|pyramids?)\b/gi, /\b(tea|t[èé]|th[eé]|tee|earl grey|darjeeling|assam|ceylon|chai|chamomile|camomile|peppermint|infus(?:e|ion)|steep|brew for \d)\b/gi],
    ["another drink’s label", /\b(per 100 ?ml|nutrition(?:al)? (?:information|facts|values)|carbonated|soft drink|energy drink|kombucha|mineral water|sparkling water|spring water|from concentrate|not from concentrate|oat drink|drinking chocolate|hot chocolate|cocoa powder|isotonic)\b/gi, /\b(juice|succo|cola|lemonade|soda|tonic|smoothie|squash|sugars?|sweeteners?|\d{2,4} ?ml|\d{2,3} ?cl)\b/gi]];
  const ABV = /\b\d{1,2}(?:[.,]\d{1,2})?\s?%\s?(?:abv|vol|alc)|\b(?:abv|alc\.?(?:ohol)?(?: by vol(?:ume)?)?)\s?:?\s?\d{1,2}(?:[.,]\d)?\s?%|\bunits? of alcohol\b|\bdrink responsibly\b/i;
  // supermarket and high-street coffee: the brand read anywhere on the bag (its name, web address or handle). Never on today's
  // list, but the recipe still works from what the bag says (roast, strength). Each needs its own word, or two where one is
  // an everyday word (Union with hand-roasted or unionroasted, Grind with grind.co.uk or craft coffee, Taylors with Harrogate)
  // a few specialty roasters whose bags carry no name, only a blend we know ("Sweet Shop" is Square Mile's)
  const BLEND_OF = [["Square Mile", /\bs[wnv]eet\W{0,3}shop\b|\bred brick\b|\bsquare ?mile\b/, [[/\bs[wnv]eet\W{0,3}shop\b/, "Sweet Shop"], [/\bred brick\b/, "Red Brick"]]]];
  const BRANDS = [["Ueshima (UCC)", /\b(?:u?eshima|ueshimacoffee\w*|ucc coffee)\b/], ["Raw Bean", /\braw ?bean\b|\bra[vw]s? bean\b|\bproper coffee\b|\bdefinitely decaf\b/], ["Sainsbury’s", /\bsainsbury|\btaste the difference\b/],
    ["Union", /\bunionroasted|\bunion\b[\s\S]{0,60}\bhand\W{0,3}roasted|\bhand\W{0,3}roasted\b[\s\S]{0,40}\bunion\b/], ["Costa", /\bcosta\W{0,3}coffee\b|\bcosta ?limited\b|^costa$/, /\brica\b/],
    ["Taylors of Harrogate", /\btaylors\b|\bharrogate\b/], ["Grind", /\bgrind\.co\.uk|\bgrind\b[\s\S]{0,80}\bcraft coffee\b|\bcraft coffee\b[\s\S]{0,80}\bgrind\b|\bhello@grind/],
    ["Lavazza", /\blava[sz]{1,2}a\b|\blavarea\b|\bq?ualita (?:oro|rossa)\b|\btorino\W{0,3}i?talia\b/], ["illy", /\billy\b|\billy ?blend\b|\billycaffe\b|\b9 arabica\b/], ["Starbucks", /\bstarbucks\b/], ["Nescafé", /\bnescaf/], ["Kenco", /\bkenco\b/],
    ["Douwe Egberts", /\bdouwe egberts\b/], ["Carte Noire", /\bcarte noire\b/], ["Percol", /\bpercol\b/], ["Cafédirect", /\bcafedirect\b/], ["Pact", /\bpactcoffee\b|\bpact coffee\b/],
    ["Tesco", /\btesco\b/], ["Waitrose", /\bwaitrose\b/], ["M&S", /\bmarks (?:and|&) spencer\b|\bm&s\b/], ["Aldi", /\baldi\b/], ["Lidl", /\blidl\b/], ["Asda", /\basda\b/],
    ["Morrisons", /\bmorrisons\b/], ["Co-op", /\bco-?op\b/], ["L’OR", /\bl'?or espresso\b|\bl’or\b/], ["Jacobs", /\bjacobs\b/], ["Segafredo", /\bsegafredo\b/], ["Kimbo", /\bkimbo\b/],
    ["Café Royal", /\bcafe royal\b/], ["Melitta", /\bmelitta (?:coffee|bella|auslese)\b/], ["Black Sheep", /\bblack sheep coffee\b/], ["Pret", /\bpret a manger\b/]];
  function brandOf(lines) {   // the brand whose name is set biggest (a shelf label behind the bag is small print)
    let best = null; const text0 = lines.filter((l) => l.conf == null || l.conf >= 35).map((l) => String(l.text || "").toLowerCase()).join(" ");
    BRANDS.forEach(([name, re, not]) => { let w = 0; if (not && not.test(text0)) return;   // "COSTA" over "RICA" is a country
      lines.forEach((l) => { const t = String(l.text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); if ((l.conf == null || l.conf >= 35) && re.test(t)) w += (l.h || 10) * ((l.conf || 60) >= 50 ? 1 : 0.5); });
      if (!w && re.test(text0)) w = 5;
      if (w && (!best || w > best.w)) best = { name, w }; }); return best && best.name; }
  const IS_COFFEE = /\b(coffees?|caff[eè]|caf[eé]|kaffee?|koffie|espresso|filter|roast(?:ed|ery|ers?|ing)?|torrefa\w+|whole beans?|arabica|robusta|washed|anaerobic|masl|m\.a\.s\.l|varietal|decaf\w*|cupping)\b/gi;
  function notCoffee(ocr, f) {
    const good = (ocr.lines || []).filter((l) => (l.conf == null || l.conf >= 45) && /[a-z]{3}/i.test(l.text)), text = good.map((l) => l.text).join("\n");
    if (!text) return null;
    const uniq = (re) => new Set((text.match(re) || []).map((w) => w.toLowerCase())).size;
    const coffee = uniq(IS_COFFEE) + (f ? ["process", "variety", "roast"].filter((k) => f[k] && f[k].v && f[k].c !== "low").length : 0), abv = ABV.test(text);
    let best = null;
    for (const [label, strong, weak] of NOT_COFFEE) { const s2 = uniq(strong), w2 = uniq(weak);
      const hit = s2 && (coffee === 0 || s2 + w2 >= 2 || abv);
      if (hit && (!best || s2 + w2 > best.n)) best = { label, n: s2 + w2 }; }
    if (!best && abv && coffee === 0) best = { label: "a drinks label", n: 1 };
    return best ? best.label : null;
  }
  const notCoffeeMsg = (what) => `That’s ${what}, not a coffee bag. Scan a bag of coffee, or type it.`;
  function readFields(ocr, mem) {
    /* (15/12/2026) a listed roaster's name run into the word after it, the whole line one word ("MYTHICALCOFFEE"): two words again */
    const gluedRo = (t) => t.replace(/^(\s*)([a-z]{4,20}?)(coffee ?roasters|coffee|roasters|roastery)(\s*)$/i, (m, a, h, sfx, b) => knownRoasterKeys().some((r) => r.k === h.toLowerCase() && !r.geo) ? `${a}${h} ${sfx}${b}` : m);
    const L = ocr.lines.filter((l) => /[a-z]{2}/i.test(l.text) || /\d{5}/.test(l.text)).map((l) => { const text = gluedRo(l.text).replace(/\b(coffee)(co|company|roasters)\b/i, "$1 $2").replace(/\b(ROASTED ?ON|ROAST DATE)(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)/i, "$1 $2"); return { ...l, text, n: norm(text) }; });   // "PAPER PLANE COFFEECO.": two words read as one; "ROASTED ONJAN 25 2026"
    // a word broken over two lines with a hyphen ("HACHI-" over "AMANE (甘音)"): one line, read as one name (30/11/2026)
    for (let i = 0; i < L.length; i++) { const l = L[i]; if (!/[a-z]-$/i.test(l.text.trim())) continue;
      const j = L.findIndex((u, k) => k !== i && u.y > l.y && u.y - l.y < l.h * 2.2 && Math.abs(u.x - l.x) < l.h * 1.5 && u.h > l.h * 0.7 && u.h < l.h * 1.4 && /^[a-z]/i.test(u.text.trim()));
      if (j < 0) continue; const t = (l.text.trim() + L[j].text.trim().replace(/\s*\(\s*\)\s*$/, "").replace(/\s*\([^)]*[^\x00-\x7f][^)]*\)\s*$/, "")).trim();
      L[i] = { ...l, text: t, n: norm(t), w: Math.max(l.w || 0, L[j].w || 0) }; L.splice(j, 1); if (j < i) i--; }
    // print set on end (a strip down the side of the label with the variety and the process): the new reader reads it as well as
    // the rest, so its words count for the details. Never for the title: sizes and places don't compare across the turn
    const RL = ocr.pp ? (ocr.rot || []).filter((l) => (l.conf || 0) >= 60 && !l.alt && /[a-z]{3}/i.test(l.text)).map((l) => ({ ...l, n: norm(l.text), side: true })) : [], LX = [...L, ...RL];
    const out = {}, used = new Set(), cf = (sim, conf, bonus = 0) => { const s = sim * Math.min(1, (conf || 60) / 90) + bonus; return s >= 0.85 ? "high" : s >= 0.62 ? "medium" : "low"; };
    // tasting notes first, so their fruit and flowers never read as process, origin or name
    let notes = null, nIdx = -1;
    const FLV = new RegExp(FLAVOUR.source, "g"), flvN = (t) => (norm(t).match(FLV) || []).length;
    L.forEach((l, i) => { if (notes) return; const m = l.text.match(NOTES_KEY); if (m && m[0].trim().length > 3) {
      let t = l.text.slice(m[0].length).replace(/^\s*(?:of|o[,.]?)\b\s*[:,]?/i, "").trim();
      // "NOTES OF" as a heading: the lines set just under it, beside each other (Milk Chocolate / Almond), the flavours first
      if (t.length < 3) { const under = L.map((u, j) => ({ u, j })).filter(({ u, j }) => j !== i && u.y > l.y && u.y - l.y < Math.max(l.h, u.h) * 4.5 && Math.abs(u.x - l.x) < Math.max(l.h, u.h) * 6
          && !BOILER.test(u.n) && (u.conf || 0) >= 45 && flvN(u.text)).sort((a, b) => a.u.y - b.u.y).slice(0, 2);
        if (under.length && /,\s*$/.test(under[under.length - 1].u.text)) {   // the list carries on below
          let last = under[under.length - 1].u; L.map((u, j) => ({ u, j })).filter(({ u, j }) => j !== i && !under.some((x) => x.j === j) && u.y > last.y && Math.abs(u.x - l.x) < Math.max(l.h, u.h) * 6 && (u.conf || 0) >= 45 && !BOILER.test(u.n))
            .sort((a, b) => a.u.y - b.u.y).slice(0, 5).every((x) => { if (x.u.y - last.y > Math.max(last.h, x.u.h) * 2.6 || x.u.text.trim().split(/\s+/).length > 4) return false; under.push(x); last = x.u; return /,\s*$/.test(x.u.text); }); }
        // one note a line, three or four of them ("PEACH RINGS / WHITE TEA / TROPICAL FRUIT" under NOTES, Ceremony, 30/11/2026): the lines that
        // carry on straight under, in the same print at the same left edge, are notes too, until a heading or a gap
        if (under.length === 2) { let last = under[1].u; for (let k = 0; k < 3; k++) { const nx = L.map((u, j) => ({ u, j })).filter(({ u, j }) => j !== i && !under.some((x) => x.j === j) && u.y > last.y && u.y - last.y < last.h * 1.9 && Math.abs(u.x - last.x) < last.h && u.h > last.h * 0.75 && u.h < last.h * 1.3
              && (u.conf || 0) >= 70 && u.text.trim().split(/\s+/).length <= 3 && !BOILER.test(u.n) && !/^(roast|process|variet|origin|region|altitude|producer|notes?|light|medium|dark|washed|natural|honey)\b/i.test(u.text.trim())).sort((a, b) => a.u.y - b.u.y)[0];
            if (!nx) break; under.push(nx); last = nx.u; } }
        if (under.length) { t = under.map(({ u }) => u.text.trim()).join(", "); under.forEach(({ j }) => used.add(j)); } else if (L[i + 1] && flvN(L[i + 1].text)) { t = L[i + 1].text; used.add(i + 1); } }
      if (t.length >= 3 && !(/^(?:t[oa]|is|are|was|of the|that|which|and|from|will|can)\b/i.test(t) && !flvN(t))) { notes = { v: t, c: cf(1, l.conf, 0.1), why: "after “" + m[0].replace(/[:\-–\s]+$/, "") + "”" }; nIdx = i; used.add(i); } } });
    // said in a sentence: "with notes of dark cocoa and walnuts", "hints of milk chocolate and almond", "notes of caramel"
    if (!notes) { const all = L.filter((l) => (l.conf || 0) >= 40).map((l) => l.text).join(" ").replace(/\s+/g, " ");
      const ms = [...all.matchAll(/\b(?:notes?|hints?|tones)\s*(?:of)?\s*[:,]?\s+((?:[a-z’'&-]+[ ,]+){0,7}[a-z’'&-]+)/gi)]
        .map((m) => m[1].split(/\.\s|\.$|\s(?:your|this|it|which|that|for|so|our|we|than)\b/i)[0].replace(/[.,\s]+$/, "")).filter((v) => v.length >= 4 && !/^(and|or|the)\b/i.test(v) && flvN(v))
        .sort((a, b) => flvN(b) - flvN(a));
      if (!ms.length) { const b = all.match(/\bwith\s+((?:[a-z]+\s+){0,2}[a-z]+)\s+notes\b/i); if (b && (flvN(b[1]) || /flower|fruit|nut|spic/i.test(b[1]))) ms.push(b[1]); }
      if (ms.length) notes = { v: ms[0], c: "medium", why: "in the words on the bag" }; }
    if (!notes) { const fl = L.map((l, i) => ({ l, i, k: (l.n.match(new RegExp(FLAVOUR.source, "g")) || []).length })).filter((x) => (x.k >= 2 || (x.k >= 1 && (x.l.text.match(/\s?\/\s?/g) || []).length >= 2 && x.l.text.split("/").every((q) => q.trim() && q.trim().split(/\s+/).length <= 3))) && x.l.n.split(" ").length <= 9).sort((a, b) => b.k - a.k || b.l.n.length - a.l.n.length || (b.l.conf || 0) - (a.l.conf || 0))[0];
      if (fl) { notes = { v: fl.l.text, c: cf(0.8, fl.l.conf), why: "a line of flavour words" }; used.add(fl.i); nIdx = fl.i; } }
    // (30/11/2026) the notes set one under another, a word or two a line, down one edge (Rogue Wave: Apricot / Pear / Dark Chocolate / Hazelnut /
    // Blueberry on the right of the label): three or more short lines sharing an edge, most of them flavours
    if (!notes) { const S = L.map((l, i) => ({ l, i })).filter(({ l, i }) => !used.has(i) && (l.conf || 0) >= 85 && l.w > 0 && /^[\p{L} '’\-]+$/u.test(l.text.trim()) && l.n.split(" ").length <= 3 && l.n.length >= 4 && !BOILER.test(l.n) && !/^(process|varietal|variety|varieties|altitude|origin|producer|region|roast date|washed|natural|honey|filter|espresso)$/.test(l.n));
      let best = null;
      S.forEach((a) => { [0, 1].forEach((right) => { const edge = (x) => right ? x.l.x + x.l.w : x.l.x;
          const col = S.filter((b) => Math.abs(edge(b) - edge(a)) < a.l.h * 0.9 && b.l.h > a.l.h * 0.7 && b.l.h < a.l.h * 1.4).sort((p, q) => p.l.y - q.l.y), run = [];
          col.forEach((c) => { if (!run.length || c.l.y - run[run.length - 1].l.y < a.l.h * 2.4) run.push(c); else if (run.length < 3) { run.length = 0; run.push(c); } });
          // the title's own lines over the column (COLOMBIA / HYDRO HONEY in capitals, the notes in small letters) are not notes
          { const caps = (c) => c.l.text.trim() === c.l.text.trim().toUpperCase(), mixed = run.filter((c) => !caps(c)).length;
            while (run.length && !flvN(run[0].l.text)) run.shift();   // a name over the column ("Iris Estate Terroir") is not its first note
            for (let k = run.length - 1; k >= 0; k--) if (Object.values(V.country).some((ts) => ts.includes(run[k].l.n)) || (mixed >= 3 && caps(run[k]))) run.splice(k, 1); }
          if (run.length >= 3 && run.length <= 7 && run.filter((c) => flvN(c.l.text)).length >= Math.ceil(run.length * 0.6) && (!best || run.length > best.length)) best = run.slice(); }); });
      if (best) { notes = { v: best.map((c) => c.l.text.trim()).join(", "), c: "medium", why: "a column of flavour words" }; best.forEach((c) => used.add(c.i)); nIdx = best[0].i; } }
    if (notes) { const parts = notes.v.split(/\s*,\s*/).filter(Boolean); notes.v = parts.filter((p, k) => !parts.some((q, j) => j !== k && norm(q) !== norm(p) && norm(q).startsWith(norm(p).slice(0, 5)) && q.length > p.length) && parts.findIndex((q) => norm(q) === norm(p)) === k).join(", "); }
    // a line read with its first letters missing: "ocolate, Orange" is Chocolate, "wn Sugar" is Brown Sugar (only when one word fits)
    if (notes) { const m = notes.v.match(/^([a-z]{2,8})\b/); if (m) { const W = ["chocolate", "brown", "caramel", "orange", "blackberry", "strawberry", "blueberry", "raspberry", "peach", "apple", "hazelnut", "almond", "vanilla", "honey", "toffee", "fudge", "lemon", "cherry", "jasmine", "liquorice", "molasses", "pineapple", "marzipan", "apricot", "grapefruit", "bergamot", "cocoa", "walnut", "plum", "mango"];
        const fit = W.filter((w) => w !== m[1] && w.endsWith(m[1]) && w.length - m[1].length <= 4); if (fit.length === 1) notes.v = fit[0].charAt(0).toUpperCase() + fit[0].slice(1) + notes.v.slice(m[1].length); } }
    if (notes && !/[\p{L}]{3,}/u.test(notes.v.replace(/\b(?:lh|ike|like|tastes?|notes?)\b/gi, ""))) notes = null;   // "lh:" is the label's own heading, misread
    if (notes) notes.v = notes.v.replace(/\s+[«»•·+*|]\s+/g, ", ").replace(/\s+&\s+/g, ", ").replace(/(?:,\s*[\p{L}]{0,2})?[\s,]*$/u, "").replace(/^[^A-Za-zÀ-ÿ]+/, "").replace(/\.\s+(?=[A-ZÀ-Ý])/g, ", ");   // "25 Caramel. Jasmine": a misread first word and full stops for commas
    out.notes = notes ? { ...notes, v: notes.v.replace(/\s*[\/·•|-]\s*|\s{2,}/g, ", ").replace(/,\s*,/g, ",").replace(/^,|,$/g, "").replace(/[\s,]+$/, "").trim() } : { v: null, why: "No tasting notes on this side" };
    // a title set out as "Kenya - Gicherori AA [Washed]": the country, a dash, the coffee's own name, the process in brackets.
    // The country may be in another language or a letter out (Éthiopie, "Kenyq"); the name is what follows it
    let titleHit = null;
    L.forEach((l, i) => { if (titleHit || l.conf < 55 || i === nIdx) return; const m = l.text.match(/^\s*([\p{L}]{4,}(?: [\p{L}]{3,})?)\s*[-–—.:]\s*([\p{L}\p{N}][^\[\(\]]{1,40}?)\s*(?:[\[\(].*)?$/u); if (!m) return;
      const first = norm(m[1]), land = Object.entries(V.country).find(([, syn]) => syn.some((t) => t === first || (t.length >= 5 && first.length >= 5 && lev(t, first) <= 1)));
      const nm = m[2].replace(/[\s\-–.,]+$/, ""), nmN = norm(nm);
      if (V.process.some(([, ts]) => ts.includes(nmN)) || V.variety.includes(nmN) || V.roast.some(([, ts]) => ts.includes(nmN)) || REGION_OF.some(([re]) => re.test(nmN) && nmN.split(" ").length === 1)) return;
      if (land && nm.length >= 2 && !Object.values(V.country).flat().includes(nmN)) titleHit = { land: land[0], name: nm, l, i }; });
    // a line of two parts split by a bar or a dot ("MILADIZ REYES | WASHED", "Finca Milán · Lavado"): when one part is a detail
    // (a process, a variety, a country) and the other is neither, that other part is the coffee's name
    if (!titleHit) { const fieldish = (t) => { const n = norm(t); return !n || Object.values(V.country).flat().some((c) => findTerm(n, c) >= 0.8) || V.process.some(([, ts]) => ts.some((c) => findTerm(n, c) >= 0.85)) || V.variety.some((c) => findTerm(n, c) >= 0.85) || REGION_OF.some(([re]) => re.test(n)); };
      L.forEach((l, i) => { if (titleHit || l.conf < 70 || i === nIdx || !/\s[|·•]\s/.test(l.text)) return; const parts = l.text.split(/\s[|·•]\s/).map((x) => x.trim()).filter(Boolean); if (parts.length < 2 || parts.length > 3) return;
        const free = parts.filter((x) => !fieldish(x)); if (free.length !== 1 || parts.length - free.length < 1) return; const nm = free[0], nn = norm(nm);
        if (nn.split(" ").length > 4 || nn.replace(/[^a-z]/g, "").length < 5 || /\d/.test(nm) || flvN(nm) || /,/.test(nm)) return;
        if (!/ /.test(nn) && ["huila", "narino", "cauca", "tolima", "sidamo", "sidama", "yirgacheffe", "nyeri", "kirinyaga", "antioquia", "cerrado", "tarrazu", "boquete", "cajamarca", "huehuetenango", ...Object.values(V.country).flat()].some((g) => g.startsWith(nn) || lev(g, nn) <= 1)) return;   // "Huil": a place, cut by the edge
        titleHit = { land: null, name: nm, l, i, bar: true }; }); }
    const FR_HEAD = /^(producteur|producteyr|methode ?de|torr\w{0,3}fi\w*|sechage|methode ?de ?sechage|variete|region|variete ?region|torrefie|orrefie|torrefig|notes de|otes de|altitude)\b/;
    const scan = (pick) => { let best = null; LX.forEach((l, i) => { if ((used.has(i) && i === nIdx) || l.conf < 45) return; const r = pick(l, i); if (r && (!best || r.s > best.s)) best = { ...r, i, l }; }); return best; };
    // process: labelled lines ("Process: …", "Proceso:") are trusted more; the most specific family wins
    let proc = null;
    for (const [key, terms] of V.process) { const hit = scan((l) => { let s = 0; terms.forEach((t) => { s = Math.max(s, findTerm(l.n, t)); });
        if (key === "natural" && s < 1 && /\b(people|and) nature\b|\bnature (and|alliance)\b/.test(l.n)) s = 0;
        if (key === "natural" && s && /\bnaturally\b|\b(100|all) natural\b|\bnatural (flavou?r|ingredient|sweet|spring|mineral|caffeine|energy)/.test(l.n) && !/process|proceso|procede|washed|honey/.test(l.n)) s = 0;   // "Naturally caffeine free", "100% natural"   // "people and nature" is not a natural process
        if (key === "honey" && s && !/process|proceso|procede|\b(black|red|yellow|white|pulped|semi) /.test(l.n) && (flvN(l.text) >= 2 || /\b(like|flavou?rs?|notes?|sweet|taste)\b/.test(l.n) || (/[,.]\s*\S/.test(l.text) && !Object.values(V.country).flat().some((t) => t.length >= 4 && l.n.includes(t))))) s = 0;   // "Peru, Honey" is a process; "Honey, Prune" is two flavours   // "Lemon, Honey, Prune", "flavors like honey"
        if (key === "anaerobic" && s && /\blactic\b/.test(l.n) && /\bacid/.test(l.n) && !/anaerob|ferment|process/.test(l.n)) s = 0;   // "Lactic Acidity." is a taste
        return s ? { s, lab: /process|proceso|procede|aufbereitung|processing|metodo/.test(l.n) } : null; });
      if (hit && (!proc || (hit.s >= 0.85 && proc.s < 0.85))) { proc = { key, ...hit }; if (hit.s >= 0.85) break; } }
    if (proc && /\b(?:washed|lavado|lavato|lav[ée]e?)\b/.test(proc.l.n) && /anaer[oó]b/.test(proc.l.n) && !/natural|honey/.test(proc.l.n)) proc.key = "anwashed";   /* (01/12/2026) "Washed Anaerobic" read as washed (Climpson Las Flores) */
    out.process = proc ? { v: proc.key, c: cf(proc.s, proc.l.conf, proc.lab ? 0.1 : 0), why: (proc.s < 1 ? "close match: " : "") + "“" + proc.l.text + "”" } : { v: null, why: "Process not printed on this side" };
    // roast: "light" alone is common in notes ("light body"), so a bare word only counts on a short line or next to "roast"
    let roast = null;
    for (const [key, terms] of V.roast) { const hit = scan((l) => { let s = 0; const short = l.n.split(" ").length <= 4, lab = /roast|tueste|rostung|roestung|torrefaction|tostado|brennt/.test(l.n);
        terms.forEach((t) => { const f = findTerm(l.n, t); if (f && (t.includes(" ") || short || lab)) s = Math.max(s, f * (t.includes(" ") || lab ? 1 : 0.85)); }); return s ? { s, lab } : null; });
      if (hit && (!roast || hit.s > roast.s)) roast = { key, ...hit }; }
    if (roast && /omni/.test(roast.l.n)) roast = null;
    if (roast && !roast.lab) { const lv = new Set(); L.forEach((l) => { if ((l.conf || 0) < 45 || l.n.split(" ").length > 3 || /roast/.test(l.n)) return;
        for (const [key, terms] of V.roast) if (terms.some((t) => !t.includes(" ") && findTerm(l.n, t) >= 1)) lv.add(key); });
      if (lv.size >= 2) roast = null; }
    if (roast && !roast.lab && L.filter((l) => /\b(espresso|stovetop|omni|cafetiere|cafetiere|aeropress|filter|moka|french press|whole ?bean)\b/.test(l.n) && l.n.split(" ").length <= 3).length >= 3) roast = null;   // the grind tick boxes on the back
    // supermarket bags give a scale instead: "4/5 roast", "Strength 4", "Strength No 3", "5/6 intensity", "Intensity 5/10"
    if (!roast) { const all = L.filter((l) => (l.conf || 0) >= 40).map((l) => l.n).join(" ");
      let k = null, why = "";
      const r5 = all.match(/\b([1-5]) 5 roast\b/), st = all.match(/\bstrength\s*(?:no|n|#)?\s*([1-6])\b/), it = all.match(/\b(\d{1,2}) (6|10) intensity\b|\bintensity (\d{1,2}) (6|10)\b/);
      if (r5) { const n = +r5[1]; k = n >= 5 ? "dark" : n === 4 ? "mdark" : "medium"; why = `roast ${n} of 5 on the bag`; }
      else if (st) { const n = +st[1]; k = n >= 5 ? "dark" : n === 4 ? "mdark" : "medium"; why = `strength ${n} on the bag`; }
      else if (it) { const n = +(it[1] || it[3]), of = +(it[2] || it[4]), r = n / of; if (n <= of) { k = r > 0.75 ? "dark" : r > 0.5 ? "mdark" : "medium"; why = `intensity ${n} of ${of} on the bag`; } }
      if (k) out.roast = { v: k, c: "medium", why }; }
    if (!out.roast) out.roast = roast ? { v: roast.key, c: cf(roast.s, roast.l.conf, roast.lab ? 0.1 : 0), why: "“" + roast.l.text + "”" } : { v: null, why: "Roast level not stated" };
    // origin: every country named, in order (a blend reads Colombia / Ethiopia); a region alone gives its country, at lower confidence
    const found = [];
    LX.forEach((l, i) => { if (i === nIdx || l.conf < 45) return; Object.entries(V.country).forEach(([name, syn]) => { let s = 0; syn.forEach((t) => { s = Math.max(s, findTerm(l.n, t)); });
      if (s && !found.some((f) => f.name === name)) { const at = Math.min(...syn.map((t) => { const j = l.n.indexOf(t.split(" ")[0].slice(0, 4)); return j < 0 ? 999 : j; })); found.push({ name, s, l, y: l.y * 1000 + at }); } }); });
    if (found.length) { found.sort((a, b) => b.s - a.s || a.y - b.y); const top = found.filter((f) => f.s >= 0.8).sort((a, b) => a.y - b.y);
      const list = top.length ? top : [found[0]], s = Math.min(...list.map((f) => f.s));
      out.origin = { v: list.map((f) => f.name).join(" / "), c: cf(s, Math.min(...list.map((f) => f.l.conf))), why: list.length > 1 ? "several countries: a blend" : "“" + list[0].l.text + "”" };
    } else if (titleHit && titleHit.land) { out.origin = { v: titleHit.land, c: "medium", why: "“" + titleHit.l.text + "”" };
    } else { const all = L.map((l) => l.n).join(" "), hit = REGION_OF.find(([re]) => re.test(all));
      out.origin = hit ? { v: hit[1], c: "medium", why: REGION_WHY } : { v: null, why: "No country on this side" }; }
    const regLine = L.find((l, i) => i !== nIdx && /(region|region|area|zone)\s*[:\-]/i.test(l.text));
    // variety: all the cultivars named, outside the notes and outside the big name (a farm called Arara is not the variety)
    const maxH = Math.max(1, ...L.map((l) => l.h)), nBig = L.filter((l) => l.h >= maxH * 0.72).length, isBig = (l) => nBig <= 4 && l.h >= maxH * 0.72;
    const vs = []; LX.forEach((l, i) => { if (i === nIdx || (isBig(l) && !l.side) || l.conf < 45) return; V.variety.forEach((t) => { const s = findTerm(l.n, t); if (s >= 0.8) { const name = t === "geisha" ? "Gesha" : t === "sl 28" ? "SL28" : t === "sl 34" ? "SL34" : titleCase(t);
      const short = vs.findIndex((v) => v.name !== name && name.toLowerCase().includes(v.name.toLowerCase()));
      if (short >= 0) vs[short] = { name, s, l }; else if (!vs.some((v) => v.name === name || v.name.includes(name))) vs.push({ name, s, l }); } }); });
    const vClean = vs.filter((v) => !vs.some((o) => o !== v && o.name.length > v.name.length && o.name.toLowerCase().includes(v.name.toLowerCase())));
    out.variety = vClean.length ? { v: vClean.map((v) => v.name).join(", "), c: cf(Math.min(...vClean.map((v) => v.s)), Math.min(...vClean.map((v) => v.l.conf)), /variet|cultivar|varietal|variedad|sorte/.test(vClean[0].l.n) ? 0.1 : 0), why: "“" + vClean[0].l.text + "”" }
      : { v: null, why: "Variety not printed on this side" };
    // dates: roasted on, or best before. Day first, the European way; two-digit years read as 20xx
    const DT = /(\d{1,2})[.\/\- ](\d{1,2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[.\/\- ](\d{2,4})/i, MNUM = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    out.date = { v: null, why: "No roast date on this side" };
    // the roast date before a best-before: "Best Before 12/Aug/27" above "Roasted On 11/Nov/26" is not when it was roasted
    const dl = [...ocr.lines].sort((a, b) => (/roast|geroestet|tostado|torrefatto/i.test(b.text) ? 1 : 0) - (/roast|geroestet|tostado|torrefatto/i.test(a.text) ? 1 : 0));
    // (30/11/2026) "NOV 11 2026" (Tandem, Rogue Wave) and "Roasted on October 29" (Prodigal: no year, so the last 29 October) read as dates;
    // a harvest window ("2025.11-2026.1") is not one
    const MONS = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec", dayFirst = (t) => { if (/20\d{2}[.\/]\d{1,2}\s*[-–]\s*20\d{2}/.test(t) || /harvest|crop|cosecha/i.test(t)) return "";
      // (04/12/2026) a stamp's "15 OCT 2026" read as "150CT 2026" (the month's O a zero, glued to the day), or its year as "2O26"
      t = t.replace(/0(?=(?:CT|TT|KT)\b)/gi, "O").replace(/\bN0V/gi, "NOV").replace(/\b2[O0]([0-9O]{2})\b/g, (m, y) => "20" + y.replace(/O/g, "0"))
        .replace(new RegExp(`(\\d)(?=(?:${MONS})[a-z]*(?![a-z]))`, "gi"), "$1 ").replace(new RegExp(`\\b((?:${MONS})[a-z]*\\.?)(?=\\d)`, "gi"), "$1 ");
      let x = t.replace(new RegExp(`\\b(${MONS})[a-z]*\\.?\\s*(\\d)\\s?(\\d)?(?:st|nd|rd|th)?,?\\s*(20\\d{2})\\b`, "i"), (m, mo, a, b, y) => `${a}${b || ""} ${mo} ${y}`);
      x = x.replace(new RegExp(`\\b(roast\\w*(?:\\s+on)?)\\s+(${MONS})[a-z]*\\s+(\\d{1,2})\\b(?![\\s,]*\\d)`, "i"), (m, r, mo, d) => { const now = new Date(), mi = MNUM[mo.slice(0, 3).toLowerCase()] - 1; let y = now.getFullYear(); if (new Date(y, mi, +d) > new Date(now.getTime() + 7 * 864e5)) y--; return `${r} ${d} ${mo} ${y}`; });
      return x; };
    for (const l of dl) { const m = dayFirst(l.text).match(DT); if (!m) continue; let d = +m[1], mo = isNaN(+m[2]) ? MNUM[m[2].slice(0, 3).toLowerCase()] : +m[2], y = +m[3] < 100 ? 2000 + +m[3] : +m[3];
      // year first, as Japan writes it ("26.10.10", Glitch, Tokyo: 10 October 2026), when the day-first reading lands years back
      if (!(y >= 2020 && y <= 2035) && !isNaN(+m[2]) && +m[1] >= 20 && +m[1] <= 35 && +m[3] >= 1 && +m[3] <= 31) { y = 2000 + +m[1]; d = +m[3]; }
      if (!(d >= 1 && d <= 31 && mo >= 1 && mo <= 12 && y >= 2020 && y <= 2035)) continue;
      const kind = /best|bbe|bb\b|use by|mhd|consumir|a consommer|da consumarsi|exp/i.test(l.text) ? "best" : "roasted";
      if (kind === "roasted" && new Date(y, mo - 1, d) > new Date(Date.now() + 7 * 864e5)) continue;   // a roast date can't be in the future: a misread digit ("25" read as "28")
      out.date = { v: `${String(+d).padStart(2, "0")}/${String(mo).padStart(2, "0")}/${String(y).slice(-2)}`, kind, c: cf(1, l.conf, /roast|best|bbe|geroestet|tostado/i.test(l.text) ? 0.1 : 0), why: kind === "best" ? "best before" : "roast date" }; break; }
    // roaster. Best first: (1) a roaster we know, read with the photo turned a quarter, because the name often runs up or down
    // the bag (Climpson & Sons); (2) a roaster we know on a line of the label that isn't the title; (3) a "… Coffee Roasters" line.
    // A country is never the roaster (the Decaf's "Colombia" is not Colombia Coffee Roasters), the title isn't either (Broadway
    // Blend is Climpson's, not Broadway Coffee Roasters'), and short or everyday names (Bay, Red, Origin) need "coffee" beside them
    const known = knownRoasterKeys();
    const HEADISH = /^(nothing|variety|varietal|origin|notes|process|method|proper|quality|simply|smooth|balance|broadway|common|little|standout|extract|workshop|scenery|leaves|mellow|limited|edition|reserve|special|seasonal|exclusive|release|selection|collection|premium|original)$/;   // words a label uses for itself ((14/12/2026) "LIMITED" on a Colombia Coffee Roasters bag was Limited Coffee, new on the list)
    const LABEL_HEAD = /^(elevation|refill|profile|process|processing|origin|variet(y|ies|als?)|cultivars?|notes|region|producer|altitude|roast|method)$/;   // a heading on the label names nobody ((18/12/2026) VARIETALS on a Two Brothers box was Varietale, a letter out)
    const plain = L.filter((l) => l.conf >= 60 && /[a-z]{3}/.test(l.n)), hTop = Math.max(1, ...plain.map((l) => l.h)), isTitle = (l) => l.h >= hTop * 0.75;
    const SUFFIX = /\b(coffee|roasters?|roastery|roasting|co|company|torrefazione|tostadores|kaffeerosterei|rosterei|torrefaction)\b/;
    const bodyH = (() => { const hs = plain.map((l) => l.h).sort((a, b) => a - b); return hs.length ? hs[hs.length >> 1] : 1; })();   // the small print's size: half the lines are no bigger
    let roaster = null;
    // (0) first of all, their web address or their handle, printed somewhere on most bags: matched to the shops we follow
    { const web = webRoaster([...ocr.lines, ...(ocr.rot || [])].filter((l) => (l.conf == null || l.conf >= 35)).map((l) => l.text).join("\n"), !!ocr.pp);
      if (web) roaster = { name: web.name, s: 1.2, l: { text: web.seen, conf: 95 }, i: -1, web: web.how }; }
    /* (15/12/2026) their postal address in the small print: a listed roaster's whole name, a comma or a dash, then a house number and a street
       ("Scenery, 171 Union Street,"). Nobody prints another roaster's address, so an everyday name counts here too; a country never */
    if (!roaster) for (const l of ocr.lines) { if ((l.conf || 0) < 80) continue;
      const m = /^\s*([\p{L}][\p{L}&'’. ]{2,40}?)\s*[,\-–—:]\s*(?:unit |arch )?\d{1,4}[a-z]?,? (?:[\p{L}.'’]+ ){0,3}(?:street|st|road|rd|lane|ln|avenue|ave|way|place|square|row|yard|court|drive|mews|terrace|close|quay|wharf|boulevard|blvd|rue|via|calle|stra(?:ss|ß)e|straat|gade|vej|gatan)\b/iu.exec(String(l.text || ""));
      const r = m && known.find((x) => !x.geo && x.k.length >= 4 && (x.k === roasterKey(m[1]) || norm(x.name) === norm(m[1])));
      if (r) { roaster = { name: r.name, s: 1.1, l: { text: l.text, conf: l.conf }, i: -1, whole: true }; break; } }
    /* (05/12/2026) a roaster's own motto printed where its name isn't: Saint Frank's small bags say only EVERYDAY EXTRAORDINARY (it was read as
       Everyday Coffee Roasters). Only when that roaster is on the list. Subtext's labels: SBTXT, or RESERVE FILTER beside VARIETIES */
    if (!roaster) { const all = [...ocr.lines, ...(ocr.rot || [])].map((l) => String(l.text || "").toLowerCase()).join(" ");
      for (const [re, nm] of [[/\beveryday\b[\s\S]{0,20}\bextraordinary\b|\bextraordinary\b[\s\S]{0,20}\beveryday\b/, "saint frank coffee"], [/\bs[bu][bt]?[to]?xt\s?coffee\b|\bsbtxt\b|\breserve\s?f[il1]{0,2}[lt]?[a-z]*\b[\s\S]{0,200}\bvar[il1][a-z]?t[il1]?e?s\b|\bvar[il1][a-z]?t[il1]?e?s\b[\s\S]{0,200}\breserve\s?f/, "subtext coffee roasters"]]) {
        const r = re.test(all) && known.find((x) => x.k === nm || x.name.toLowerCase() === nm); if (r) { roaster = { name: r.name, s: 1, l: { text: nm === "saint frank coffee" ? "Everyday Extraordinary" : r.name, conf: 90 }, i: -1, whole: true }; break; } } }
    // Subtext's label is a form: FILTER (or ESPRESSO), VARIETIES, PROCESS and NOTES, each alone on its line (no other bag of 439 has all four)
    if (!roaster) { const ls = new Set(ocr.lines.map((l) => String(l.text || "").trim().toUpperCase())), has = (re) => [...ls].some((x) => re.test(x)), r = known.find((x) => x.k === "subtext coffee roasters" || x.name.toLowerCase() === "subtext coffee roasters");
      if (r && has(/^(RESERVE ?)?(F[IL1]{0,2}[LT]?T?ER|ESPRESSO)$/) && has(/^VAR[IL1]?[EA]?T[IL1]?ES$/) && has(/^PROCESS$/) && has(/^NOTES$/)) roaster = { name: r.name, s: 1, l: { text: r.name, conf: 90 }, i: -1, whole: true }; }
    /* (05/12/2026, from 108 more bags) a roaster's own mark where its name doesn't read letter for letter. Each only for that roaster, and only
       while it is on the list; a mark is "medium" (the scan asks), never a sure read. Checked against all 547 bags: none fires on another roaster's */
    if (!roaster) { const kn = (k) => known.find((x) => x.k === k), mark = (r, text) => { roaster = { name: r.name, s: 0.9, l: { text: text || r.name, conf: 80 }, i: -1, house: true }; };
      const rt = (ocr.rot || []).map((q) => ({ n: norm(q.text).replace(/ /g, ""), c: q.conf || 0 })), one = (re, c) => L.find((l) => re.test(l.n) && (l.conf || 0) >= (c || 80));
      let r;
      // Offshoot: the name runs round a circle, read sideways in halves ("OFFSA" and, upside down, "KoOHS") or as one garbled word ("CEFSHOn")
      if ((r = kn("offshoot"))) { const A = rt.find((q) => /^off?(s[a-z]?)?$/.test(q.n) && q.c >= 65), B = rt.find((q) => /^[kl]ooh[a-z0-9]?$/.test(q.n) && q.c >= 30), tag = rt.find((q) => /^(filter|esp[a-z0-9]{3,6})$/.test(q.n));
        if ((A && B) || (A && /^offs[as]$/.test(A.n) && A.c >= 80) || rt.some((q) => /fsho/.test(q.n)) || (tag && rt.some((q) => /^s?eshoa$/.test(q.n)))) mark(r, "Offshoot"); }
      // Hydrangea: the name in handwriting, by far the biggest print, never read letter for letter ("fuylrange", "fiyrange", "Ayrage")
      if (!roaster && (r = kn("hydrangea"))) { const hs = (ocr.lines || []).slice().sort((a, b) => (b.h || 0) - (a.h || 0)), top = hs[0];
        if (top && (top.conf || 0) < 45 && (!hs[1] || top.h >= hs[1].h * 1.7) && /^[fah][a-z]{0,2}y[a-z]{0,2}r?a[a-z]{0,2}g/.test(norm(top.text).split(" ")[0])) mark(r, "Hydrangea"); }
      // Notes: the logo's joined letters read "ndes" or "des", big, right over COFFEE ROASTERS
      if (!roaster && (r = kn("notes"))) { const nd = L.find((l) => /^n?[a-z]{0,2}[dt]es$/.test(l.n) && l.n.length >= 3 && l.n.length <= 5 && (l.conf || 0) >= 70 && !known.some((x) => x.k === l.n && x !== r)
          && L.some((m) => m.n === "coffee roasters" && (m.conf || 0) >= 80 && m.y > l.y && m.y - l.y < l.h * 1.6 && l.h >= m.h * 1.8));
        if (nd) mark(r, "Notes"); }
      // Curve: the arched logo ("curre", "curt") over ROASTERS on a line of its own, or that line with Curve's own kickers (FEATURE FILTER, RARE & UNIQUE)
      if (!roaster && (r = kn("curve"))) { const ro = L.find((l) => l.n === "roasters" && (l.conf || 0) >= 90);
        if (ro && (L.some((l) => /^cur[a-z]{1,2}$/.test(l.n) && (l.conf || 0) >= 50 && l.y < ro.y && ro.y - l.y < l.h * 2 && l.h > ro.h * 1.5 && !known.some((x) => x.k === l.n && x !== r))
          || one(/^feat[a-z]* (f[a-z]{2,6}|esp[a-z]{2,6})$/, 70) || one(/^rare uni[a-z]+$/, 70))) mark(r, "Curve"); }
      // Color: the label is a form of its own, REGION, NOTES and TYPE as headings over WHOLE BEAN COFFEE (the big COLOR is often off the photo)
      if (!roaster && (r = kn("color")) && one(/^region$/, 70) && one(/^type$/, 65) && (one(/^not ?e[a-z]?s?$/, 50) || one(/^whole bean coffe/, 70))) mark(r, "Color");
      /* (18/12/2026) or their Artist Reserve line, its small script a letter or two out ("Arsis Resene. Olhuck"): nobody else on the list uses the words */
      if (!roaster && (r = kn("color")) && ocr.lines.some((l) => { const w = norm(l.text).split(" "); return w.length >= 2 && w.length <= 5 && (l.conf || 0) >= 45 && /^a/.test(w[0]) && !/^artis[ai]n/.test(w[0]) && /^r/.test(w[1]) && lev(w[0], "artist") <= 2 && lev(w[1], "reserve") <= 2; })) mark(r, "Color");
      // a line set right under another, centred on it
      const under = (a, b) => b.y > a.y && b.y - a.y < Math.max(a.h, b.h) * 3 && Math.abs((a.x + (a.w || 0) / 2) - (b.x + (b.w || 0) / 2)) < Math.max(a.w || 0, b.w || 0) * 0.5;
      /* (18/12/2026) Ona: three small capitals over the coffee's name in print half as big again ("Aspen" was Aspen Coffee Roasters), or over their own MILK-BASED */
      if (!roaster && (r = kn("ona"))) { const o = ocr.lines.find((l) => String(l.text).trim() === "ONA" && (l.conf || 0) >= 70);
        if (o && (ocr.lines.some((l) => /^(m[il1]{0,2}l?k|black) based$/.test(norm(l.text))) || ((o.conf || 0) >= 95 && plain.every((m) => m === o || m.n === "ona" || m.y > o.y) && L.some((l) => under(o, l) && l.h >= o.h * 1.5 && (l.conf || 0) >= 90)))) mark(r, "Ona"); }
      /* (18/12/2026) Chronic.: the name cut in two, "Chr" over "onic.", the o halved ("Chrc" / "oniC."); or on the back label their "C." at its head, over a form */
      if (!roaster && (r = kn("chronic"))) { const a = ocr.lines.find((l) => /^chr[a-z]?$/.test(norm(l.text)) && (l.conf || 0) >= 45), all = ocr.lines.map((l) => norm(l.text));
        if (a && ocr.lines.some((l) => /^[a-z]?on[il]c$/.test(norm(l.text)) && (l.conf || 0) >= 45 && under(a, l))) mark(r, "Chronic.");
        else { const c = ocr.lines.find((l) => String(l.text).trim() === "C." && (l.conf || 0) >= 60);
          if (c && plain.every((m) => m.y > c.y - c.h) && ["country", "region", "process"].every((w) => all.some((t) => t.startsWith(w)))) { mark(r, "C."); roaster.soft = "form"; } } } }
    if (!roaster) { const all = [...ocr.lines, ...(ocr.rot || [])].map((l) => String(l.text || "").toLowerCase()).join(" "), b = BLEND_OF.find(([, re]) => re.test(all));
      if (b) { const nm = (b[2] || []).find(([re]) => re.test(all)); roaster = { name: b[0], s: 1.1, l: { text: b[0], conf: 90 }, i: -1, listed: true, blend: nm ? nm[1] : null }; } }
    // (30/11/2026) a roaster's name set as one word or with an odd letter ("DARKWOODS", "NA⊥IVE"), alone on its line: that roaster,
    // before any coffee name that happens to hold another roaster's name ("Barrel Aged Common Grounds"). An everyday word (Native,
    // Method) counts only in big print
    /* (03/12/2026, from the photos of the bags the scanner got wrong) */
    // a word many roasters print on their bags (a fruit, "coffee", "supreme") is never somebody else's name "a letter out": Papaya was Papayo, COFFEE was MCOFFEE
    const dullWord = (w) => !roasterKey(w) || FLAVOUR.test(w) || EVERYDAY_ROASTER.test(w) || GEO_WORDS.has(w) || ((knownKeysCache && knownKeysCache.seen && knownKeysCache.seen.get(w)) || new Set()).size >= 3;
    // what any roaster may print in small letters ("SMALL BATCH COFFEE" along the foot of Anodyne's bag) is a roaster's name only in big print
    const GENERIC_PHRASE = /^(small batch|single origin|micro ?lot|fresh(ly)? roasted|hand roasted|craft roasted|whole bean)$/;
    // the name over "coffee roasters", two lines of one logo ("colombia" / "coffee roasters"): together they are one roaster's full name, even a country's
    let pairHit = null;
    /* (18/12/2026) a name whose second word is one the key drops ("TWO BROTHERS", kept as "two"): the whole name but for its Coffee Roasters, alone
       on its line in the label's big print, and one roaster's only */
    if (!roaster) { const bare = (n) => norm(n).replace(/\b(coffee|roasters?|roastery|roasting|co|company)\b/g, " ").replace(/\s+/g, " ").trim(), by = new Map();
      known.forEach((r) => { const b = bare(r.name); if (/ /.test(b) && !/^the [a-z]+$/.test(b) && b !== r.k && !r.geo) by.set(b, by.has(b) ? null : r); });
      const l = L.find((x) => (x.conf || 0) >= 85 && x.h >= hTop * 0.75 && by.get(bare(x.text)));
      if (l) roaster = { name: by.get(bare(l.text)).name, s: 1, l: { text: l.text, conf: l.conf }, i: -1, whole: true }; }
    if (!roaster) { const full = new Map(known.filter((r) => norm(r.name).split(" ").length >= 2).map((r) => [norm(r.name), r]));
      for (const a of L) { if ((a.conf || 0) < 80 || !a.w) continue;
        const b = L.find((m) => m !== a && m.y > a.y && m.y - a.y < a.h * 2.2 && (m.conf || 0) >= 80 && Math.abs((m.x + m.w / 2) - (a.x + a.w / 2)) < Math.max(a.w, m.w) * 0.6 && /^(coffee|coffee roasters?|roasters?|roastery|coffee roastery|coffee co|coffee company|roasting co)$/.test(m.n));
        const r = b && full.get(a.n + " " + b.n); if (r) { pairHit = r.name; roaster = { name: r.name, s: 1, l: { text: a.text.trim() + " " + b.text.trim(), conf: Math.min(a.conf, b.conf) }, i: -1, whole: true }; break; } } }
    /* (03/12/2026) a roaster's two-word name set on two lines of one size ("SWEET" over "BLOOM", Sweet Bloom's logo): the two lines together are
       that roaster, before either word alone is taken for another's (BLOOM was read as Bloom Lab Coffee once its name was right on the list) */
    if (!roaster) { const two = new Map(known.filter((r) => / /.test(r.k) && !r.geo).map((r) => [r.k, r]));
      for (const a of L) { if ((a.conf || 0) < 80 || !a.w || !/^[a-z]{3,}$/.test(a.n)) continue;
        const b = L.find((m) => m !== a && m.y > a.y && m.y - a.y < a.h * 2 && (m.conf || 0) >= 80 && /^[a-z]{3,}$/.test(m.n) && Math.abs(m.h - a.h) <= Math.max(a.h, m.h) * 0.25
          && Math.abs((m.x + (m.w || 0) / 2) - (a.x + a.w / 2)) < Math.max(a.w, m.w || 0) * 0.6);
        const r = b && two.get(roasterKey(a.text + " " + b.text));
        // a logo's, not a coffee's: "coffee roasters" set under it, or nothing bigger on the label ("DARK" over "MATTER" under ALCHEMIST is the coffee)
        const logo = r && (a.h >= hTop * 0.9 || L.some((m) => m.y > b.y && m.y - b.y < b.h * 2.2 && (m.conf || 0) >= 70
          && /^(coffee|coffee roasters?|roasters?|roastery|coffee roastery|coffee co|coffee company|roasting co|coffee roasting|kaffeerosterei|torrefazione)$/.test(m.n)));
        if (r && logo) { roaster = { name: r.name, s: 1, l: { text: a.text.trim() + " " + b.text.trim(), conf: Math.min(a.conf, b.conf) }, i: -1, whole: true }; break; } } }
    /* (05/12/2026) a three-word name set on three lines of one size ("GIRLS" / "WHO" / "GRIND"): the three together, before the last word alone
       is taken for another roaster (Grind) */
    if (!roaster) { const three = new Map(known.filter((r) => r.k.split(" ").length === 3 && !r.geo).map((r) => [r.k, r]));
      /* (07/12/2026) "VERO" / "COFFEE" / "HOUSE": a three-word name with Coffee in it, read whole, was The Roasting House by its last word */
      known.forEach((r) => { const f = norm(r.name); if (f.split(" ").length === 3 && /\bcoffee\b/.test(f) && !r.geo && !three.has(f)) three.set(f, r); });
      const below = (a) => L.find((m) => m !== a && m.y > a.y && m.y - a.y < a.h * 2 && (m.conf || 0) >= 80 && /^[a-z]{2,}$/.test(m.n) && Math.abs(m.h - a.h) <= Math.max(a.h, m.h) * 0.25
        && Math.abs(m.x - a.x) < Math.max(a.w, m.w || 0) * 0.6);
      for (const a of L) { if ((a.conf || 0) < 80 || !a.w || !/^[a-z]{2,}$/.test(a.n)) continue; const b = below(a), c = b && below(b);
        const r = c && (three.get(roasterKey(a.text + " " + b.text + " " + c.text)) || three.get(norm(a.text + " " + b.text + " " + c.text)));
        if (r && a.h >= hTop * 0.8) { roaster = { name: r.name, s: 1, l: { text: [a, b, c].map((x) => x.text.trim()).join(" "), conf: Math.min(a.conf, b.conf, c.conf) }, i: -1, whole: true }; break; } } }
    /* (05/12/2026) "two" over "chimps", the second line twice the size of the first: a listed two-word name on two lines, the biggest print on the label */
    if (!roaster) { const two = new Map(known.filter((r) => / /.test(r.k) && !r.geo).map((r) => [r.k, r]));
      for (const a of L) { if ((a.conf || 0) < 90 || !a.w || !/^[a-z]{3,}$/.test(a.n)) continue;
        const b = L.find((m) => m !== a && m.y > a.y && m.y - a.y < Math.max(a.h, m.h) * 1.6 && (m.conf || 0) >= 85 && /^[a-z]{3,}$/.test(m.n) && m.h <= a.h * 2.2 && a.h <= m.h * 2.2
          && Math.abs((m.x + (m.w || 0) / 2) - (a.x + a.w / 2)) < Math.max(a.w, m.w || 0) * 0.6);
        const r = b && two.get(roasterKey(a.text + " " + b.text));
        if (r && Math.max(a.h, b.h) >= hTop * 0.9) { roaster = { name: r.name, s: 1, l: { text: a.text.trim() + " " + b.text.trim(), conf: Math.min(a.conf, b.conf) }, i: -1, whole: true }; break; } } }
    // (03/12/2026) letters several times bigger than anything else, their first one or two lost ("OLOR" for COLOR): the end of one roaster's one-word name
    if (!roaster) { const hs = L.filter((l) => (l.conf || 0) >= 60).map((l) => l.h).sort((a, b) => b - a), big = L.find((l) => (l.conf || 0) >= 90 && hs.length >= 3 && l.h === hs[0] && l.h >= hs[1] * 2.5 && /^[a-z]{4,8}$/.test(l.n));
      if (big && !known.some((r) => r.k === big.n)) { const cut = known.filter((r) => !/ /.test(r.k) && r.k.length - big.n.length >= 1 && r.k.length - big.n.length <= 2 && r.k.endsWith(big.n));
        if (cut.length === 1) roaster = { name: cut[0].name, s: 0.8, l: big, i: L.indexOf(big), logoNear: true }; } }
    /* (04/12/2026) "Hundred House Coffee is crafted for…" in the bag's own words, and DISCOVER set big further down: a listed roaster's
       name of two words or more, read inside the label's text, outranks a one-word name standing alone */
    const named = known.find((r) => / /.test(r.k) && r.k.length >= 8 && !r.everyday && !r.geo && L.some((l) => (l.conf || 0) >= 80 && (" " + l.n + " ").includes(" " + r.k + " ")))
      /* (15/12/2026) or that name, whole and alone, down the side of the bag (NORTH STAR beside a blend called ASTRO, which is also a roaster) */
      || known.find((r) => / /.test(r.k) && r.k.length >= 8 && !r.geo && !HEADISH.test(r.k) && !GENERIC_PHRASE.test(r.k) && (ocr.rot || []).some((q) => (q.conf || 0) >= 90 && !q.alt && norm(q.text) === r.k));
    if (!roaster) { const ck = new Map(known.filter((r) => r.k.replace(/ /g, "").length >= 5).map((r) => [r.k.replace(/ /g, ""), r]));
      /* (05/12/2026) a name that starts with The, read with its The ("THE BARN", "THEBARN"): the The makes an everyday word (Barn) a name */
      const ckThe = new Map(known.filter((r) => /^the /.test(norm(r.name))).map((r) => [norm(r.name).replace(/\b(coffee|roasters?|roastery|co|company)\b/g, " ").replace(/ /g, ""), r]).filter(([k]) => k.length >= 6));
      for (const l of L) { if ((l.conf || 0) < 80) continue; const t = norm(String(l.text || "").replace(/⊥/g, "T")).replace(/ /g, ""); let r = ck.get(t), viaThe = false; if (!r && ckThe.has(t)) { r = ckThe.get(t); viaThe = true; } if (!r) continue;
        /* (15/12/2026) an everyday word that is a roaster's whole name is its logo at twice the small print, or at 1.6 times when it is the
           label's biggest print by a third, in capitals, read without doubt, at the very head of a label of six lines or more (WORKSHOP) */
        const headLogo = !r.geo && !viaThe && l.h >= bodyH * 1.6 && (l.conf || 0) >= 95 && plain.length >= 6 && l.text.trim() === l.text.trim().toUpperCase()
          && plain.every((m) => m === l || (m.h * 1.3 <= l.h && m.y > l.y))
          /* (18/12/2026) or in small letters and no bigger than the title ("heart" over "Benjamin Paz"), when it heads a label set out as a form */
          || !r.geo && !viaThe && r.k.length >= 5 && !HEADISH.test(r.k) && l.h >= bodyH * 1.4 && (l.conf || 0) >= 97 && l.text.trim() === l.text.trim().toLowerCase()
          && plain.every((m) => m === l || (m.y > l.y && Math.abs(m.x - l.x) > l.h * 3)) && plain.filter((m) => /^(variety|varietal|process|origin|location|region|elevation|altitude|producer)\b.*:/i.test(m.text)).length >= 2;
        if ((r.everyday || r.geo) && l.h < bodyH * (viaThe ? 1.4 : 2) && !headLogo) continue;
        // (18/12/2026) nor is a variety in big print the roaster called by it (GEISHA is not Geisha Roasters), nor ORIGIN under SINGLE
        if (!viaThe && (V.variety.includes(r.k) || r.k === "elevation" || (r.k === "origin" && L.some((m) => m.n === "single")))) continue;
        if (GENERIC_PHRASE.test(r.k) && l.h < bodyH * 1.8) continue;
        if (named && named !== r && !/ /.test(r.k)) continue;
        /* (04/12/2026) "DISCOVER" in a bag's small print ("... industry partnerships. DISCOVER") read as Discover Coffee: a one-word name
           read on a line of its own in body-size letters is a word of the text, not a logo, unless "coffee" or "roasters" sits beside it */
        if (!viaThe && !/ /.test(r.k) && l.h < bodyH * 1.4 && !L.some((m) => m !== l && Math.abs(m.y - l.y) < l.h * 2.2 && /^[a-z]?(coffee|coffee roasters?|roasters?|roastery|coffee co|coffee company|roasting co)$/.test(m.n))) continue;   // (05/12/2026) "OCOFFEE" under CRANKHOUSE
        /* (03/12/2026) BLEND under BROADWAY is the coffee's name, not Blend Coffee Roasters: a brew word that is a roaster's whole name counts
           only alone, and never when another roaster's own name is read whole down the side of the bag (CLIMPSON) */
        if (/^(blend|espresso|decaf|filter|omni|seasonal|estate)$/.test(r.k) && (L.some((m) => m !== l && Math.abs(m.y - l.y) < l.h * 2.2 && m.h > l.h * 0.6 && !/^(coffee|roasters?|roastery|co)$/.test(m.n))
          || (ocr.rot || []).some((q) => (q.conf || 0) >= 90 && !q.alt && known.some((x) => x !== r && x.long.includes(norm(q.text)))))) continue;
        if (r.everyday && L.some((m) => m !== l && Math.abs(m.y - l.y) < l.h * 1.8 && m.h > l.h * 0.7 && /^(blend|espresso|decaf|roast)$/.test(m.n))) continue;   // (02/12/26) BROADWAY over BLEND is Climpson's coffee, not Broadway Coffee Roasters, who joined the list since
        roaster = { name: r.name, s: 1, l: { text: l.text, conf: l.conf }, i: -1, whole: true }; break; } }
    /* (15/12/2026) a name of two words or more set as one ("THEDAILYROAST" for Daily roast), with or without its The: the whole listed name, letter for letter */
    if (!roaster) { const full = new Map(); known.forEach((r) => { const c = norm(r.name).replace(/ /g, ""); if (/ /.test(norm(r.name)) && c.length >= 8 && !r.geo) full.set(c.replace(/^the/, ""), full.has(c.replace(/^the/, "")) ? null : r); });
      for (const l of L) { if ((l.conf || 0) < 90 || / /.test(l.n) || l.n.length < 8) continue; const r = full.get(l.n.replace(/^the/, "")); if (r) { roaster = { name: r.name, s: 1, l: { text: l.text, conf: l.conf }, i: -1, whole: true }; break; } }
      /* ...or a letter out, at the very head of the label ("DARCARTS" for Dark Arts): eight letters or more, one roaster only, no word of the list */
      if (!roaster) { const top = plain.slice().sort((a, b) => a.y - b.y)[0];
        if (top && (top.conf || 0) >= 70 && /^[a-z]{8,}$/.test(top.n) && !dullWord(top.n) && !scanVocab().has(top.n)) { const near = [...full].filter(([c, r]) => r && c.length === top.n.length && lev(c, top.n) === 1);
          if (near.length === 1) roaster = { name: near[0][1].name, s: 0.8, l: top, i: L.indexOf(top), logoNear: true }; } } }
    const brand = brandOf([...ocr.lines, ...(ocr.rot || [])]);
    // Union and Grind are on our list (they sell in supermarkets too): found the same way, but not marked as supermarket coffee
    const listed = brand && (roShops && roShops.has(brand) || shelf.some((r) => r.roaster === brand));
    if (!roaster && brand) roaster = { name: brand, s: 1.1, l: { text: brand, conf: 90 }, i: -1, brand: !listed, listed };
    // a listed roaster's whole name down the side, letter for letter, before any near miss ("KAFFA ROASTERY" was Roastberry)
    if (!roaster) { const l = (ocr.rot || []).find((q) => (q.conf || 0) >= 80 && !q.alt && / /.test(norm(q.text)) && listedName(norm(q.text))); if (l) roaster = { name: listedName(norm(l.text)), s: 1, l: { text: l.text, conf: l.conf }, i: -1, side: true }; }
    if (!roaster) (ocr.rot || []).forEach((l) => { let n = norm(l.text); if ((l.conf || 0) < 40 || n.length < 4) return;
      // huge letters come apart ("C LIM PSON"): short pieces that join into one word are that word
      if (/ /.test(n) && n.split(" ").every((w) => w.length <= 4) && n.replace(/ /g, "").length >= 6 && known.some((r) => r.k === n.replace(/ /g, ""))) n = n.replace(/ /g, "");
      if (l.alt && !known.some((r) => r.k === n)) return;   // the other way up, kept only when it is a roaster's name outright
      if (/^\s*(origin|region|producer|produced by|farm|finca|variet(y|ies|al)|process|altitude|station|country|flavou?rs?|notes|importer|harvest|lot|grower|roasted for|roast(ed)?( date| on)?|best before)\s*[:\-–]/i.test(l.text)) return;   // "Process: Washed" down the side
      if (/^(filter|filtre|filtro|espresso|omni|decaf|whole ?bean)$/.test(n) && !known.some((r) => r.k === n)) return;
      if (/^(tast(e|ing)s? ?notes?|cup ?score|score)$/.test(n)) return;   /* (07/12/2026) Vero's "TASTE NOTE" heading down the side was Taster's Coffee, a letter out */   /* (03/12/2026) Offshoot's slanted "FILTER" tag read as Ffilter Coffee Roaster: a brew word is never a near-spelt name */
      if (n.split(" ").length > 5 || /,\s*\S/.test(l.text)) return;   // a sentence read sideways ("…specialty coffee revolution, we have…"), not the name
      // two of its rare words when the name has two: "East London since 2002" is not London Calling Coffee
      known.forEach((r) => { if (!r.long.length) { if (n === r.k && r.k.length >= 6 && !HEADISH.test(r.k) && !GENERIC_PHRASE.test(r.k) && (l.conf || 0) >= 55 && (!roaster || 1 > roaster.s)) roaster = { name: r.name, s: 1, l: { text: l.text, conf: l.conf }, i: -1, side: true }; return; }   // the logo alone down the side: an everyday word that is a roaster's whole name (Assembly)
        if (n.split(" ").length > r.k.split(" ").length + 4) return;   // the name with a word or two round it, not a sentence
        const hits = r.long.map((t) => findTerm(n, t)).filter((x) => x >= 0.8);
        if (hits.length < Math.min(2, r.long.length)) return; const sc = Math.max(...hits);
        // a near miss on a place name is the place: "London" read sideways is not Lonton Coffee Co
        if (sc < 1 && r.long.some((t) => PLACE_NEAR.some((g) => g !== t && lev(g, t) <= 1) && findTerm(n, t) < 1)) return;
        // (15/12/2026) nor is a near miss on a word every bag carries: "ROASTED COFFEE" down the side is not Mcoffee
        if (sc < 1 && r.long.some((t) => findTerm(n, t) < 1 && n.split(" ").some((w) => dullWord(w) && lev(w, t) <= 1))) return;
        if (!roaster || sc > roaster.s) roaster = { name: r.name, s: sc, l: { text: l.text, conf: l.conf }, i: -1, side: true }; }); });
    // a name down the side with its first letters under a thumb or off the edge, a word per line ("IMPSON" / "SONS"): every word
    // of a two-word name is there, whole or as its ending (5+ letters, at most 3 missing), and only one roaster fits
    if (!roaster) { const rw = [...new Set((ocr.rot || []).filter((l) => (l.conf || 0) >= 25).flatMap((l) => norm(l.text).split(" ")).filter((w) => w.length >= 4))];
      // whole (2), whole but for a stray letter ("ICLIMPSON": 1.5), or its ending (1)
      const fits = (t) => rw.some((w) => w === t) ? 2 : rw.some((w) => w.length >= 7 && Math.abs(w.length - t.length) <= 1 && lev(w, t) <= 1) ? 1.5 : rw.some((w) => w.length >= 5 && t.length - w.length >= 1 && t.length - w.length <= 3 && (t.endsWith(w) || (w.length >= 6 && lev(t.slice(-w.length), w) <= 1))) ? 1 : 0;
      // (15/12/2026) two different words, and never the words any bag carries: "WHOLE BEAN COFFEE" is not Bean & Bean, "SMALL BATCH" not Small Batch Coffee
      const cand = known.filter((r) => { const ws = norm(r.name).split(" ").filter((w) => w.length >= 4 && !/^(coffee|roasters?|roastery|company)$/.test(w)); if (new Set(ws).size < 2 || GENERIC_PHRASE.test(r.k)) return false;
        const f = ws.map(fits); return f.every(Boolean) && f.some((x) => x >= 1.5); });
      if (cand.length === 1) roaster = { name: cand[0].name, s: 0.9, l: { text: cand[0].name, conf: 60 }, i: -1, side: true };
      // the other end missing ("CLIMP", the rest past the top of the photo): the start, five letters or more and all but three, of
      // one roaster's own uncommon word, well read
      if (!roaster) { const sw = [...new Set((ocr.rot || []).filter((l) => (l.conf || 0) >= 80 && !l.alt).map((l) => norm(l.text)).filter((w) => w.length >= 5 && !/ /.test(w)))];
        /* (03/12/2026) a round logo read in two halves ("OFFS" / "OFFSS" round the top of Offshoot's circle): its first four letters well read,
           or five with the last one doubled, when only one roaster's uncommon word starts that way */
        const sw4 = [...new Set((ocr.rot || []).filter((l) => (l.conf || 0) >= 70 && !l.alt).map((l) => norm(l.text)).concat(L.filter((l) => (l.conf || 0) >= 95 && l.h >= bodyH * 1.8 && l.text.trim() === l.text.trim().toUpperCase() && !dullWord(l.n) && !scanVocab().has(l.n) && !/^(blend|filter|decaf|house|whole|beans?|roast|fresh)$/.test(l.n)).map((l) => l.n)).filter((w) => /^[a-z]{4,6}$/.test(w)).flatMap((w) => w.length >= 5 && w.slice(-1) === w.slice(-2, -1) ? [w, w.slice(0, -1)] : [w]))];
        const cut4 = known.filter((r) => r.long.length === 1 && r.long[0].length >= 7 && sw4.some((w) => w.length >= 4 && w.length < r.long[0].length - 2 && r.long[0].startsWith(w)));
        const cut = cut4.length === 1 ? cut4 : known.filter((r) => r.long.length === 1 && r.long[0].length >= 7 && sw.some((w) => w.length < r.long[0].length && r.long[0].length - w.length <= 3 && r.long[0].startsWith(w)));
        if (cut.length === 1) roaster = { name: cut[0].name, s: 0.8, l: { text: cut[0].name, conf: 70 }, i: -1, cut: true }; } }
    /* (05/12/2026) a one-word name of eight letters or more down the side, a letter or two out ("Issembly-", "tssemblk", "Ass mbly" for Assembly, its A
       a drawn mark): within one letter, or two when five letters in a row are the name's, and only one roaster that close. Never the word's own
       English forms (assemble, assembled) */
    if (!roaster) { const longOne = known.filter((r) => !r.geo && /^[a-z]{8,}$/.test(r.k)), run = (a, b) => { for (let i = 0; i + 5 <= a.length; i++) if (b.includes(a.slice(i, i + 5))) return true; return false; };
      for (const q of (ocr.rot || [])) { if ((q.conf || 0) < 55 || q.alt) continue; const w = norm(q.text).replace(/ /g, ""); if (!/^[a-z]{7,12}$/.test(w) || known.some((r) => r.k === w)) continue;
        const c = longOne.filter((r) => Math.abs(r.k.length - w.length) <= 1 && (lev(r.k, w) <= 1 || (lev(r.k, w) <= 2 && run(r.k, w))) && !(w.startsWith(r.k.slice(0, -1)) && /^(e|ed|es|er|ers|ing|ies)$/.test(w.slice(r.k.length - 1))));
        if (c.length === 1) { roaster = { name: c[0].name, s: 0.8, l: { text: q.text, conf: q.conf }, i: -1, logoNear: true }; break; } } }
    /* (07/12/2026) the bag says who roasted it in a sentence: "PIHA est une torréfaction indépendante" (read "PIHAest"), "X is a roastery", "X è una
       torrefazione". The word before it, even glued to the verb, when it is a listed roaster's whole name */
    if (!roaster) for (const l of L) { if ((l.conf || 0) < 70) continue;
      const m = l.n.match(/^([a-z][a-z ]{1,30}?) ?(?:est|is|e|ist|es) (?:une?|una|a|an|eine) (?:petite |small |independent |independante |piccola |kleine )?(?:torrefaction|torrefazione|roastery|coffee roaster|rosterei|kaffeerosterei|tostador|tostaduria)\b/);
      if (!m) continue; const w = m[1].trim(), r = known.find((x) => !x.geo && (x.k === w || x.k === roasterKey(w)));
      if (r) { roaster = { name: r.name, s: 1, l: { text: l.text, conf: l.conf }, i: -1, whole: true }; break; } }
    /* (07/12/2026) a sentence whose subject is the roaster, its name whole and capitalised, the sentence carrying on in small letters
       ("L'Alchimiste sélectionne des cafés…"): before the small print's own words (Atelier de torréfaction, a cut-off handle) are taken for a name */
    if (!roaster) { const full = known.filter((x) => !x.geo && !x.everyday && norm(x.name).replace(/ /g, "").length >= 8);
      for (const l of L) { if ((l.conf || 0) < 70) continue; const t = String(l.text || "").trim(); if (!/^[A-ZÀ-Þ]/.test(t)) continue;
        const r = full.find((x) => { const f = norm(x.name); return l.n.startsWith(f + " ") && l.n.split(" ").length >= f.split(" ").length + 3; });
        if (!r) continue; const rest = t.slice(t.length - (l.n.length - norm(r.name).length)).trim();   // roughly what follows the name
        const after = t.split(/\s+/)[norm(r.name).split(" ").length - (/^[a-z]['’]/i.test(t) ? 1 : 0)] || rest;
        if (/^[a-zà-ÿ]/.test(after)) { roaster = { name: r.name, s: 1, l: { text: l.text, conf: l.conf }, i: -1, whole: true }; break; } } }
    /* (15/12/2026) the logo in huge letters, four times the small print and bigger than anything else, one letter misread ("ZRAFFIC", "dutura"):
       looked at before the small print, where a misread word had been taken for another roaster (Castillo read "Castelo": Café Castelo) */
    if (!roaster) { const hMax = Math.max(0, ...L.map((l) => l.h || 0)), huge = L.find((l) => (l.conf || 0) >= 55 && l.h === hMax && l.h >= bodyH * 4 && /^[a-z]{6,12}$/.test(l.n) && !dullWord(l.n) && !known.some((r) => r.k === l.n));
      if (huge) { const near = known.filter((r) => !r.geo && !r.everyday && !HEADISH.test(r.k) && /^[a-z]+$/.test(r.k) && r.k.length === huge.n.length && lev(r.k, huge.n) === 1);
        if (near.length === 1) roaster = { name: near[0].name, s: 0.8, l: huge, i: L.indexOf(huge), logoNear: true }; } }
    const frLabel = !!titleHit || L.filter((l) => FR_HEAD.test(l.n)).length >= 2;   // a label we understand: its big top line is the roaster's logo
    if (!roaster) L.forEach((l, i) => { if (i === nIdx || l.conf < (frLabel ? 45 : 55)) return;
      if (LABEL_HEAD.test(l.n)) return;
      if (/^(speciality|specialty) (coffee|coffee roasters?|coffee roastery|roasters?|roastery)$/.test(l.n)) return;   // (15/12/2026) what a roaster calls itself under its logo ("Specialty Coffee Roastery" under Goût) is nobody's name, and must not hide the logo over it   // a heading on the label ("Process") is not the roaster of that name
      // a line that says where the coffee is from ("Origin: San Agustín, Huila", "Producer: …") names a place or a person, not the roaster
      if (/^\s*(origin|region|producer|produced by|farm|finca|variet(y|ies|al)|process|altitude|station|washing station|country|flavou?rs?|notes|importer|harvest|lot|grower|area|zone)\s*[:\-–]/i.test(l.text)) return;
      const lk = roasterKey(l.text), placeLine = /,/.test(l.text) && (REGION_OF.some(([re]) => re.test(l.n)) || Object.values(V.country).flat().some((t) => t.length >= 4 && (" " + l.n + " ").includes(" " + t + " ")));
      known.forEach((r) => { if (r.geo) return; if (GENERIC_PHRASE.test(r.k) && l.h < bodyH * 1.8) return;
      // the name as the line gives it, or the line once its own filler is off ("Kiss the Hippo" is kept as "kiss hippo")
      const sc0 = Math.max(findTerm(l.n, r.k), lk === r.k ? 1 : 0); if (sc0 < 0.85) return;
      if (roast && roast.l === l && !l.n.includes(norm(r.name))) return;   // "Nordic roast" is how dark it is, not Nordic Roasting Co
      // a near miss that's the name grown into an English word ("balanced" is not Balance, "methods" not Method)
      if (sc0 < 1 && l.n.split(" ").some((w) => w.startsWith(r.k) && /^(s|es|d|ed|ing|er|ers|ly|y|ness)$/.test(w.slice(r.k.length)))) return;
      const ownNear = lk !== r.k && !r.everyday && r.k.length >= 9 && Math.abs(lk.length - r.k.length) <= 2 && lev(lk, r.k) <= (r.k.length >= 12 ? 2 : 1);   // the whole line is their name, a letter out
      /* (15/12/2026) but a line that is, word for word, a coffee on the list is that coffee, not a roaster a letter away from it: JELLY BEAN on a
         Dak box was read as Jolly Bean Roastery */
      if (ownNear && coffeeNamed(l.n)) return;
      const own = roasterKey(l.text) === r.k || ownNear, suffix = SUFFIX.test(l.n);
      // "coffee" counts only right beside the name: "good coffee to the world" is not World Coffee
      const nextTo = new RegExp(`\\b${r.k}\\s+(cof+e+|roasters?|roastery|roasting|co|company)\\b|\\b(cof+e+|roasters?|roastery)\\s+${r.k}\\b`).test(l.n);   // (07/12/2026) "SHAVI COFFE ROASTERS": coffee read a letter short
      if (!own && suffix && !nextTo) return;
      if (placeLine && !nextTo) return;   // "San Agustín, Huila" is where it grew
      if (sc0 < 1 && !nextTo && !own && !(/@|\w\.\w/.test(l.text) && l.n.split(" ").some((w) => w.length >= 5 && r.k.startsWith(w)))) return;   /* (04/12/2026) an @ or a dot inside a web address, not a sentence's full stop ("Timor varietal. Produced by" is not Varietale) */   // a cut-off name (@skylar) still counts   // a near miss ("farmers" for Farrers) only right beside "coffee" or "roasters"
      if (!own && (l.n.split(" ").length > 5 || /,\s*\S/.test(l.text) || /^(of|the|we|our|and|in|a)\b/.test(l.n))) return;   // a sentence, not a name
      // the biggest print is the coffee's name, unless it is nothing but a roaster's own, uncommon name (KOPPI, TANAT: a logo)
      const bare0 = l.n === r.k, topLine = plain.filter((m) => m.y < l.y - l.h * 0.5).length <= 1;   // nothing but the name; at the head of the label
      if (isTitle(l) && !suffix && !(own && (frLabel || (!r.everyday && r.k.length >= 5 && l.conf >= 60) || (bare0 && !r.everyday && l.conf >= 90 && l.h < hTop * 0.92)))) return;
      // a short or everyday name (Sey, Dak, Curve, The Roasting House) has to be the whole line ("Hundred House Coffee" is someone else),
      // and then either sit beside "coffee" or "roasters", or be set as a logo: nothing but the name, well read, bigger than the small print
      if (r.k.length <= 4 || r.everyday) { if (!own) return;
        const bare = l.n.split(" ").filter((w) => !/^(decaf|decaffeinated|espresso|filter|blend|house|seasonal)$/.test(w)).join(" ") === r.k;
        // an everyday word needs more to be a logo: six letters, or the very head of the label in capitals above a bigger title (CURVE, APRIL)
        /* (03/12/2026) never the first half of a name set on two lines of one size ("MONTE" over "BLANCO" on Luminous's Monte Blanco is the
           coffee, not Caffe Monte, who joined the list today): the line under it, as big and centred with it, carries on the same name */
        const nameGoesOn = L.some((m) => m !== l && m.y > l.y && m.y - l.y < l.h * 1.6 && Math.abs(m.h - l.h) <= l.h * 0.15 && (m.conf || 0) >= 80 && /^[a-z]{3,}( [a-z]+)?$/.test(m.n)
          && !/^(coffee|coffee roasters?|roasters?|roastery|roasting|co|company|roasting co|coffee co)$/.test(m.n) && Math.abs((m.x + (m.w || 0) / 2) - (l.x + (l.w || 0) / 2)) < Math.max(l.w || 0, m.w || 0) * 0.5);
        const logo = bare && !HEADISH.test(r.k) && l.conf >= 80 && (r.everyday ? (r.k.length >= 6 && l.conf >= 70) || (r.k.length >= 5 && l.conf >= 90 && topLine && !isTitle(l) && !nameGoesOn && l.text.trim() === l.text.trim().toUpperCase() && plain.length >= 4) : l.h >= bodyH * 1.2 && r.k.length >= 3);
        if (!suffix && !logo) return; }
      const sc = sc0 + (own ? 0.1 : 0) + (suffix ? 0.1 : 0);
      if (!roaster || sc > roaster.s) roaster = { name: r.name, s: sc, l, i, own }; }); });
    // a logo set with "coffee" or "roasting" round the name (COFFEE ROASTING / ANODYNE / CO, read "AINODYNE"): the word beside those lines,
    // a letter out (two from eight letters), when only one roaster's own uncommon name is that close
    if (!roaster) { const lock = L.filter((l) => (l.conf || 0) >= 70 && /^(coffee|roasting|roasters?|roastery|coffee roasting|coffee roasters?|roasting co|coffee co|prazirna(?: kavy)?|palarnia(?: kawy)?|kaffeerosterei|rosterei|torrefazione|torrefaction|brulerie|tostadores|kafferosteri|kaffebrenneri|koffiebranderij)$/.test(l.n));   // (15/12/2026) the same word in other languages (PRAŽÍRNA KÁVY)
      if (lock.length) for (const l of L) { if ((l.conf || 0) < 60 || !/^[a-z]{5,12}$/.test(l.n) || dullWord(l.n) || SUFFIX.test(l.n)) continue;
        if (!lock.some((m) => Math.abs(m.y - l.y) < Math.max(m.h, l.h) * 2.6 && Math.abs((m.x + (m.w || 0) / 2) - (l.x + (l.w || 0) / 2)) < Math.max(m.w || 0, l.w || 0))) continue;
        const hit = l.n.length === 5 ? ((l.conf || 0) >= 70 ? known.filter((r) => !r.geo && !r.everyday && /^[a-z]{5}$/.test(r.k) && r.k !== l.n && lev(r.k, l.n) === 1) : [])   /* (15/12/2026) a five-letter name, one letter misread ("ZOBAM") */
          : known.filter((r) => !r.geo && !r.everyday && !/ /.test(r.k) && r.k.length >= 6 && r.k !== l.n && Math.abs(r.k.length - l.n.length) <= 2 && lev(r.k, l.n) <= (l.n.length >= 8 ? 2 : 1));
        if (hit.length === 1) { roaster = { name: hit[0].name, s: 0.8, l, i: L.indexOf(l), logoNear: true }; break; }
        /* (18/12/2026) a script capital read as one wrong letter ("Rcacho" for Picacho), the label's biggest print: all but that letter is the
           ending, five letters or more, of one roaster's name */
        if (l.h < hTop) continue; const end = l.n.slice(1), tail = end.length < 5 ? [] : known.filter((r) => !r.geo && (!r.everyday || r.shared) && /^[a-z]+$/.test(r.k) && r.k.endsWith(end) && r.k.length - end.length <= 2);
        if (tail.length === 1) { roaster = { name: tail[0].name, s: 0.8, l, i: L.indexOf(l), logoNear: true }; break; } } }
    /* (18/12/2026) the whole name run into one word over a "coffee" misread too ("SAINTFRAHL" over "-COFTEE 4"): nine letters or more, two out at most, one roaster only */
    if (!roaster) for (const l of L) { const t = l.n.replace(/ /g, ""); if ((l.conf || 0) < 80 || l.h < hTop * 0.75 || !/^[a-z]{9,}$/.test(t) || /cof+e|bean|roast/.test(t) || l.n.split(" ").some(dullWord) || coffeeNamed(l.n)) continue;   // never the words any bag carries: WHOLEBEAN was Holy Bean
      if (!L.some((m) => m !== l && m.y > l.y && m.y - l.y < l.h * 2.6 && m.n.split(" ").some((w) => w.length >= 5 && lev(w, "coffee") <= 1))) continue;
      const near = known.filter((r) => !r.geo && Math.abs(r.k.replace(/ /g, "").length - t.length) <= 1 && lev(r.k.replace(/ /g, ""), t) <= 2);
      if (near.length === 1) { roaster = { name: near[0].name, s: 0.8, l, i: L.indexOf(l), logoNear: true }; break; } }
    // a logo in script or huge letters read a letter out ("eoppi" for Koppi): by far the biggest print, one word, and only one
    // roaster's uncommon name within a letter of it
    if (!roaster) { const big = L.filter((l) => l.conf >= 60 && l.h >= bodyH * 2.5 && /^[a-z]{5,12}$/.test(l.n) && !dullWord(l.n)).sort((a, b) => b.h - a.h)[0];
      if (big) { let near = known.filter((r) => !r.geo && !r.everyday && !/ /.test(r.k) && r.k.length >= 5 && Math.abs(r.k.length - big.n.length) <= 1 && lev(r.k, big.n) === 1);
        // (15/12/2026) or the one uncommon word of a two-word name, the other word everyday or unread ("JUNDRED": the HUNDRED of Hundred House)
        if (!near.length && big.n.length >= 6 && big.conf >= 90) near = known.filter((r) => !r.geo && r.k.split(" ").length === 2 && r.long.length === 1 && r.long[0].length === big.n.length && lev(r.long[0], big.n) === 1);   // one letter misread, none missing or added ("PICKERS" off Handpickers is not Cloud Picker)
        if (near.length === 1) roaster = { name: near[0].name, s: 0.7, l: big, i: L.indexOf(big), logoNear: true }; } }
    if (!roaster) { const i = L.findIndex((l) => l.conf >= 60 && /\b(coffee roasters?|roastery|roasting co|coffee co|kaffeerosterei|rosterei|torrefaction|tostadores|torrefazione)\b/.test(l.n) && l.n.split(" ").length <= 6);
      const nm = i >= 0 ? titleCase(L[i].n.replace(/\b(coffee roasters?|roastery|roasting co|coffee co|kaffeerosterei|rosterei|torrefaction|tostadores|torrefazione)\b/g, "").trim()) : "";
      /* (19/12/2026, a tester's bag) KAFFA ROASTERY is Kaffa Roastery of Helsinki, not Kaffa of Oslo: a listed name read whole is that roaster */
      const full = i >= 0 && listedName(L[i].n);
      if (full) roaster = { name: full, s: 1, l: L[i], i, listed: true };
      else if (nm && !GEO_WORDS.has(norm(nm)) && !PLACE_NEAR.includes(norm(nm))) roaster = { name: nm, s: 0.7, l: L[i], i }; }
    // (a coffee's name found on today's list never names the roaster here any more: with 10,000 coffees on the list a farm or a
    // variety on the label matches somebody's coffee by chance. The list is asked afterwards, in listFind, and what it finds
    // is offered as a likely match, never written in as read)
    // still no name: their web address printed tone on tone on the bag ("timwendelbo: a0"). Faint, so a letter may be lost
    if (!roaster && (ocr.faint || []).length) { const toks = [...new Set(ocr.faint.flatMap((t) => norm(t).split(" ")))].filter((t) => t.length >= 8), hit = new Map();
      toks.forEach((t) => known.forEach(({ k, name }) => { const kk = k.replace(/ /g, ""); if (kk.length < 8) return; const d = lev(t.slice(0, kk.length + 1), kk); if (d <= Math.floor(kk.length / 4) && (!hit.has(name) || d < hit.get(name).d)) hit.set(name, { d, t }); }));
      const top = [...hit].sort((a, b) => a[1].d - b[1].d);
      if (top.length && (!top[1] || top[0][1].d < top[1][1].d)) roaster = { name: top[0][0], s: 0.7, l: { text: top[0][1].t, conf: 60 }, i: -1, faint: true }; }
    // still no name: the logo. Handwriting never reads letter for letter ("hoppy"), so it only has to come close to one roaster we know, and to no other
    // a label's house style says whose it is when the name is only in the logo (30/11/2026: Square Mile's griffin bags carry the name on the back
    // only; the sticker on the front reads "ROASTED 12/11/26 IN LONDON · BATCH #2 · 350g NET L")
    // (30/11/2026, from seventeen more bags)
    // never a roaster: a flavour on the label read as one ("RAW SUGAR" under Profile is not Raw Sugar Roast), or "COFFEE…" off a "COFFEE ROASTERS"
    // ring taken for the start of Coffeelab
    if (roaster && !roaster.web && !roaster.side && !roaster.listed && !roaster.brand && roaster.l && roaster.l.text) { const t = norm(roaster.l.text), rk = norm(roaster.name);
      if ((flvN(roaster.l.text) && !t.includes(rk)) || /\b(champion|championship|award|winner)\b/.test(t) ||   /* "WORLD COFFEE ROASTING CHAMPION" is a medal, not Coffee World */ (roaster.cut && /^coffee/.test(t) && /^coffee/.test(rk.replace(/ /g, "")))) roaster = null; }
    // a roaster we follow, its whole name alone in the biggest print, however short ("SEY", "NOMAD°")
    if (!roaster) { const big = L.map((l, i) => ({ l, i })).filter(({ l }) => (l.conf || 0) >= 80 && l.n.length >= 3 && l.n.split(" ").length <= 3 && (l.h >= bodyH * 1.7
        /* (15/12/2026) or read without doubt, in capitals, a fifth bigger than every other line (SEY under a long text of one size) */
        || ((l.conf || 0) >= 95 && l.h >= bodyH * 1.25 && l.text.trim() === l.text.trim().toUpperCase() && plain.every((m) => m === l || m.h * 1.2 <= l.h) && !known.some((r) => r.k === l.n && r.everyday)))).sort((a, b) => b.l.h - a.l.h).slice(0, 3);
      /* (15/12/2026) the name a roaster goes by in its own web address, when its listed name adds a place (ALCHEMIST on the bag, alchemist.global, "Alchemist Singapore") */
      const webName = (n) => { if (!/^[a-z]{7,}$/.test(n) || !roShops) return []; const out = []; roShops.forEach((shop, name) => { try { const hp = new URL(shop).hostname.replace(/^(www|shop|store)\./, "").split("."); if (hp[0] === n && norm(name).split(" ").includes(n)) out.push({ name }); } catch (e) {} }); return out; };
      for (const b of big) { let hit = known.filter((r) => r.k === b.l.n); if (!hit.length && (b.l.conf || 0) >= 95 && !dullWord(b.l.n)) hit = webName(b.l.n); if (hit.length === 1 && !GEO_WORDS.has(b.l.n) && !HEADISH.test(b.l.n) && !L.some((m) => m !== b.l && Math.abs(m.y - b.l.y) < b.l.h * 1.6 && m.h > b.l.h * 0.7 && /^(blend|espresso|decaf|roast)$/.test(m.n))) { roaster = { name: hit[0].name, s: 1, l: b.l, i: b.i, listed: true }; break; } } }
    // a roaster we follow, alone on the line over or under "COFFEE ROASTERS" (DAK / COFFEE ROASTERS; delicate / coffee roasters)
    if (!roaster) { const tail = (l) => l.n && l.n.split(" ").every((w) => SUFFIX.test(w));
      L.some((l, i) => { if ((l.conf || 0) < (l.n && l.n.length >= 5 ? 75 : 80) || !l.n || l.n.split(" ").length > 3 || tail(l)) return false;   // (05/12/2026) Curve's arched logo reads at 79 (JAVA at 77 is too short to trust)
        const by = L.find((m, j) => j !== i && tail(m) && Math.abs(m.y - l.y) < Math.max(l.h, m.h) * 2.6 && Math.abs((m.x + m.w / 2) - (l.x + l.w / 2)) < Math.max(l.w, m.w));
        if (!by) return false; const hit = known.filter((r) => r.k === l.n || r.k === l.n + " " + by.n || r.k.replace(/ (coffee|roasters?|roastery|coffee roasters)$/, "") === l.n);
        if (hit.length === 1) { roaster = { name: hit[0].name, s: 1, l, i, listed: true }; return true; }
        // not one we follow, but set as a name over its own "coffee roasters" (delicate / coffee roasters): theirs all the same
        if (!hit.length && by.y > l.y && by.h < l.h && l.h >= bodyH * 1.3 && l.text.trim() === l.text.trim().toLowerCase() && !HEADISH.test(l.n) && /^[\p{L} '’&\-]{4,}$/u.test(l.text.trim()) && !GEO_WORDS.has(l.n) && !flvN(l.text)) {
          roaster = { name: calm(l.text.trim().replace(/(^|\s)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase())) + " " + by.text.trim().toLowerCase().replace(/(^|\s)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()), s: 0.7, l, i }; return true; }
        return false; }); }
    // the logo in big script, a letter out ("Seenery" for Scenery): one roaster's whole name, at most one letter off, in big print; or its
    // start hidden (a tag stapled over it: "RAFORM", "RRAFORM" for Terraform): its ending, three letters missing at most
    if (!roaster) L.map((l, i) => ({ l, i })).filter(({ l }) => (l.conf || 0) >= 80 && (l.h >= bodyH * 1.8 || l.h >= hTop * 0.55) && /^[a-z]{6,}$/.test(l.n) && !SUFFIX.test(l.n) && !dullWord(l.n) && !/:\s*$/.test(l.text)).sort((a, b) => b.l.h - a.l.h).some((big) => {   // (07/12/2026) a heading ("PAGAMINO:", made by, read "GAMINO:") is not Pergamino's logo cut short
      const hit = known.filter((r) => !/ /.test(r.k) && r.k.length === big.l.n.length && lev(r.k, big.l.n) <= 1 && !LABEL_HEAD.test(r.k) && !LABEL_HEAD.test(big.l.n));   // (15/12/2026) "Voriety" is the label's own heading, misread
      if (hit.length === 1 && hit[0].k !== big.l.n) { roaster = { name: hit[0].name, s: 0.8, l: big.l, i: big.i, logoNear: true }; return true; }
      const cut = hit.length ? [] : known.filter((r) => !/ /.test(r.k) && r.k.length > big.l.n.length && r.k.length - big.l.n.length <= 3 && r.k.endsWith(big.l.n));
      if (cut.length === 1) { roaster = { name: cut[0].name, s: 0.8, l: big.l, i: big.i, logoNear: true }; return true; } return false; });
    /* (15/12/2026) a listed roaster's one-word name a letter out, in a word that stands alone on its line and is read without doubt: one letter
       wrong, missing or added ("subtevt" for Subtext, "MYTHICA" for Mythical). Only when one roaster alone is that close, the word is not a
       word of Goccio's own list (a coffee, a place, a variety, a flavour), and it is bigger than the small print or one of the label's three
       biggest lines. Never the name with an ending added or dropped (workshops for Workshop) */
    if (!roaster) { const top3 = plain.slice().sort((a, b) => b.h - a.h).slice(0, 3), V2 = scanVocab();
      for (const l of L) { if ((l.conf || 0) < 90 || !/^[a-z]{7,}$/.test(l.n) || SUFFIX.test(l.n) || HEADISH.test(l.n) || LABEL_HEAD.test(l.n) || dullWord(l.n) || V2.has(l.n) || /:\s*$/.test(l.text) || !(l.h >= bodyH * 1.3 || top3.includes(l))) continue;
        const hit = known.filter((r) => !r.geo && /^[a-z]{7,}$/.test(r.k) && r.k !== l.n && Math.abs(r.k.length - l.n.length) <= 1 && lev(r.k, l.n) <= 1
          && !((l.n.startsWith(r.k) || r.k.startsWith(l.n)) && /^(s|d|e|y|r)$/.test(l.n.length > r.k.length ? l.n.slice(r.k.length) : r.k.slice(l.n.length))));
        if (hit.length === 1) { roaster = { name: hit[0].name, s: 0.8, l, i: L.indexOf(l), logoNear: true }; break; } } }
    /* the house style also wins over a name that is only the tail of that roaster's own ("OLOR", a Berlin roaster, read off Color's clipped COLOR) */
    { const all = L.map((l) => l.n).join(" | ");
      const HOUSE = [["Square Mile", [/\bin london\b/, /\b[bp]atch\b/, /\b\d{3}\s?g net ?l\b|\bnet ?l\b|\b3[5b][0o]\s?g\s?net\b/, /\b[rhm]oa[sb]te[d0]\b/, /\b\d\d \d\d \d\d\b/]]];   /* small print read badly ("HOASTED", "PATCH#1", "3BOgNET") still counts; their 350 g bag and DD/MM/YY date (30/11/2026) */
      /* (03/12/2026) Black & White print no name on the front, only their dog: the label is theirs by its two sliders (Light to Dark, Clean to Funky)
         over "12OZ / 340G WHOLE BEAN COFFEE" and its "Origin | … Process | …" line */
      HOUSE.push(["Black & White", [/(?:^| \| )funky(?: \| |$)/, /(?:^| \| )clean(?: \| |$)/, /\b12 ?[o0]z .{0,3}34[o0] ?[g9] whole bean\b|\borigin\b.{1,40}\bprocess\b/]]);
      /* (03/12/2026) Color's thin, huge COLOR often doesn't read at all: the label is theirs by its three headings (REGION, NOTES, TYPE) over "WHOLE BEAN COFFEE" */
      HOUSE.push(["Color Coffee Roasters", [/(?:^| \| )type(?: \| |$)/, /(?:^| \| )region(?: \| |$)/, /(?:^| \| )notes(?: \| |$)/, /(?:^| \| )whole bean coffee(?: \| |$)/], 4]);
      /* (04/12/2026) Miró set their short name over "manufactura / de café", all three the same small size: the lock-up is theirs */
      HOUSE.push(["Miro", [/(?:^| \| )manufactura(?: \| |$)/, /(?:^| \| )de cafe(?: \| |$)/, /(?:^| \| )mir[o0]?(?: \| |$)/], 2]);
      for (const [name, rxs, need] of HOUSE) if (rxs.filter((rx) => rx.test(all)).length >= (need || 3) && knownRoasterKeys().some((k) => k.name === name)
        && (!roaster || (roasterKey(name) !== roasterKey(roaster.name) && roasterKey(name).endsWith(roasterKey(roaster.name))))) { roaster = { name, s: 0.6, l: { text: name, conf: 60 }, i: -1, house: true }; break; } }
    /* (15/12/2026) no name read: the label's form, how its words are laid out (labelForm, js/36-scan-forms.js). A likely roaster and no more:
       marked soft, so the scan asks and a coffee found through it is offered, never shown as a match (shelfMatch) */
    if (!roaster) { const fm = labelForm(ocr); if (fm && known.some((k) => k.name === fm.name)) roaster = { name: fm.name, s: 0.6, l: { text: fm.name, conf: 60 }, i: -1, house: true, soft: "form" }; }
    /* (16/12/2026) "Traffic must be really hard. Find a way to recognise them": a coffee's name set as one word in big letters, its & read as a
       letter (ROBERTACEDUARDO for Traffic's Roberta & Eduardo), twelve letters or more, a letter out at most, and one roaster's coffee only:
       that roaster, likely (soft) */
    if (!roaster && typeof shelf !== "undefined" && shelf.length) { const cmp = (t) => norm(t).replace(/\band\b/g, "").replace(/[^a-z]/g, ""), byC = new Map();
      shelf.forEach((r) => { const n = String(r.name).split(/:|\(| [-–—|] /)[0].trim(), c = cmp(n); if (c.length >= 12 && / /.test(n)) {   /* a name of two words or more: EXPERIMENTAL alone was Café de Ley on three other roasters' bags */ if (!byC.has(c)) byC.set(c, new Set()); byC.get(c).add(r.roaster); } });
      for (const l of L) { if ((l.conf || 0) < 85 || / /.test(l.n)) continue; const t = l.n.replace(/[^a-z]/g, ""); if (t.length < 12) continue;
        const hits = [...byC].filter(([c]) => Math.abs(c.length - t.length) <= 1 && lev(c, t) <= 1); const ros = new Set(hits.flatMap(([, v]) => [...v]));
        if (ros.size === 1 && known.some((k) => k.name === [...ros][0])) { roaster = { name: [...ros][0], s: 0.6, l: { text: l.text, conf: l.conf }, i: -1, house: true, soft: "form" }; break; } } }
    if (!roaster && (ocr.logo || []).length) { const votes = new Map();
      [...new Set(ocr.logo.map((t) => norm(t).replace(/ /g, "")))].filter((t) => t.length >= 4).forEach((t) => knownRoasterKeys().forEach(({ k, name }) => { const kk = k.replace(/ /g, "");
        if (kk.length < 5 || Math.abs(kk.length - t.length) > 1) return; const d = lev(t, kk); if (d <= 2) votes.set(name, (votes.get(name) || 0) + 3 - d); }));
      const top = [...votes].sort((a, b) => b[1] - a[1]);
      if (top.length && top[0][1] >= 2 && (!top[1] || top[0][1] >= 2 * top[1][1])) roaster = { name: top[0][0], s: 0.4, l: { text: top[0][0], conf: 40 }, i: -1, logo: true }; }
    if (roaster && roaster.name && roaster.l && !roaster.web && !roaster.side && !roaster.brand
        && (/^(speciality|specialty|coffee|roasters?|roastery|torrefacteur|cafes? fins?)$/.test(norm(roaster.name)) || (/,/.test(roaster.l.text || "") && flvN(roaster.l.text) >= 1) || /^(speciality|specialty) coffee roast(ers?|ery)$/.test(norm(roaster.l.text || "")))) roaster = null;
    if (!roaster) { const fm = labelForm(ocr); if (fm && known.some((k) => k.name === fm.name)) roaster = { name: fm.name, s: 0.6, l: { text: fm.name, conf: 60 }, i: -1, house: true, soft: "form" }; }   /* (17/12/2026) a "Specialty Coffee Roastery" line under the name was taken for a roaster and dropped: the form still has its say */
    out.roaster = roaster && roaster.name ? { v: roaster.name, c: roaster.whole || roaster.side || roaster.web || roaster.brand || roaster.listed ? "high" : roaster.cut || roaster.logoNear || roaster.house ? "medium" : cf(Math.min(1, roaster.s), roaster.l.conf),
        why: roaster.whole ? `their name, “${roaster.l.text}”` : roaster.house ? "their label’s house style" : roaster.web ? `their ${roaster.web} “${roaster.l.text}”` : roaster.brand ? "a supermarket brand" : roaster.logo ? "the logo looks like it" : roaster.faint ? `“${roaster.l.text}” printed on the bag` : roaster.side ? "the name down the side of the bag" : roaster.cut === "round" ? "the start of their name round their logo" : roaster.cut ? "the start of their name, cut off by the edge of the photo" : roaster.logoNear ? "the logo reads “" + roaster.l.text + "”, a letter out" : "“" + roaster.l.text + "”" }
      : { v: null, why: "No roaster name found: it’s often a logo, or on the back" };
    /* (19/12/2026) Kaffa is a region of Ethiopia and a roaster in Helsinki: a region read only in the roaster's own name is no origin */
    if (out.roaster.v && out.origin && out.origin.why === REGION_WHY) { const k = roasterKey(out.roaster.v), hit = k && REGION_OF.find(([re]) => re.test(L.map((l) => l.n).join(" ").split(k).join(" ")));
      if (k) out.origin = hit ? { ...out.origin, v: hit[1] } : { v: null, why: "No country on this side" }; }
    if (roaster && roaster.brand) Object.defineProperty(out, "brand", { value: roaster.name, enumerable: false });
    if (roaster && roaster.soft && out.roaster.v) out.roaster.soft = roaster.soft;
    // coffee name: the biggest print, with the short lines it's set in (THE / ESTATE, BROADWAY / BLEND). Never the small line
    // over it (THE SIGNATURE, SINGLE ORIGIN), a line of flavours, a place, boilerplate or the roaster. A title can be a process
    // word (THE DECAF), so a big line is only a field line when it's small print
    const taken = new Set([nIdx, ...used, roaster && roaster.i >= 0 ? roaster.i : -1]);
    const flavours = (l) => (l.n.match(new RegExp(FLAVOUR.source, "g")) || []).length >= 2;
    const KICKER = /^(the )?(signature|classic|seasonal|seasonal one|placebo|single origin|single estate|single farm|limited|limited release|limited edition|special release|micro ?lot|nano ?lot|guest|house|espresso|filter|omni|new|reserve|experimental|rare|competition|exclusive|seasonal release|torrefacteur|cafes fins|speciality coffee roasters|specialty coffee roasters|direct trade|selection superfine|selection|superfine|direct|trade|world flavou?rs|whole beans?|ground coffee|coffee beans|speciality coffee|specialty coffee|hand roasted|small batch|freshly roasted|fresh roasted|milk based|black based|exceptional terroir)$/;
    const KICK_WORD = /\b(signature|classic|seasonal|placebo|single|origin|estate coffee|limited|release|edition|microlot|nanolot|guest|reserve|experimental|exclusive)\b/;
    const kicker = (l, H) => KICKER.test(l.n) || (KICK_WORD.test(l.n) && l.n.split(" ").length <= 3 && (!H || l.h < H * 0.85));   // "E CLASSIC" is THE CLASSIC misread
    const varLines = new Set(vClean.map((v) => v.l));
    const fieldLine = (l) => FR_HEAD.test(l.n) || BOILER.test(l.n) || NOTES_KEY.test(l.text) || /^(process|variety|varietal|region|origin|roast|notes?|altitude|tastes?)\b/.test(l.n)
      || (((proc && proc.l === l) || (roast && roast.l === l) || varLines.has(l)) && !isTitle(l));
    const geoOnly = (l) => { const ws = l.n.split(" "); const country = Object.values(V.country).flat().some((t) => findTerm(l.n, t) >= 0.8);
      return country && ws.length <= 3 && ws.every((w) => w.length <= 2 || Object.values(V.country).flat().some((t) => t.split(" ").includes(w) || lev(t, w) <= 1) || REGION_OF.some(([re]) => re.test(w))); };
    // a label set out as a table (Cup / Process / Varietal / Producer…): the headings and the lines under them are details, not the name
    const HEAD = /^(cup|cupping notes|tasting notes|notes|flavou?rs?|flavou?r notes|altitude|elevation|timezone|time zone|producers?|farm|finca|process|processing|method|varietals?|variety|varieties|cultivars?|origin|region|country|importer|imported by|exporter|harvest|lot|grower|washing station|station|roast|roasted|roast date|roast level|we taste|tastes like|masl)$/;
    const HEAD_W = ["altitude", "elevation", "timezone", "producer", "producers", "process", "processing", "varietal", "variety", "varieties", "cultivar", "origin", "region", "country", "importer", "harvest", "tasting notes", "roast date"];
    const heads = L.filter((l) => HEAD.test(l.n) || FR_HEAD.test(l.n) || (l.n.length >= 6 && HEAD_W.some((w) => Math.abs(w.length - l.n.length) <= 1 && lev(w, l.n) <= 1)));
    const overX = (a, b) => { const pad = Math.max(a.h, b.h); return (a.x - pad) < (b.x + (b.w || b.h * 4)) && (b.x - pad) < (a.x + (a.w || a.h * 4)); };
    const underHead = (l) => heads.some((hd) => hd !== l && l.y > hd.y && l.y - hd.y < hd.h * 7 && l.h < hd.h * 1.6 && overX(hd, l));   // a big title under a small heading is still the title
    // a block of four or more lines of the same size, stacked: a paragraph of copy (the roaster's story), not a title
    const para = (l) => { const same = L.filter((m) => (m === l || (m.conf >= 60 && /[a-z]{3}/.test(m.n))) && Math.abs(m.h - l.h) <= l.h * 0.25 && overX(m, l)).sort((a, b) => a.y - b.y);
      const i = same.indexOf(l); if (i < 0) return false; let lo = i, hi = i;
      while (lo > 0 && same[lo].y - same[lo - 1].y < l.h * 2.6) lo--;
      while (hi < same.length - 1 && same[hi + 1].y - same[hi].y < l.h * 2.6) hi++;
      if (hi - lo + 1 < 4) return false;
      // (a label is also a stack of same-size lines: THE / ESTATE / Sidamo, or a table of details under its title. What makes it
      // copy is a shared left edge, or most of its lines being sentences)
      const run = same.slice(lo, hi + 1), edge = run.filter((m) => Math.abs(m.x - l.x) <= l.h * 0.6).length, sent = run.filter((m) => m.text.trim().split(/\s+/).length >= 4).length;
      return edge >= 4 || sent >= run.length * 0.6; };
    const rkWords = out.roaster.v ? roasterKey(out.roaster.v).split(" ").concat(norm(out.roaster.v).split(" ")) : [];
    const junk = (l) => { const ws = l.text.trim().split(/\s+/), n = l.n.split(" ");
      return ws.length > 5 || /^\d{1,3}\s?%/.test(l.text.trim()) || /^(about|preparing|prepare|how to|brew(ing)? guide|brew guide|our story|the story|storage|ingredients|nutrition|per serving|best served|best before|serving|directions|instructions|recycl\w*|please|find us|follow us|contact|customer|enquiries|roasted (in|and|by|for|on)|packed (in|by|for)|produced (in|by|for)|made in|winner|awards?|great taste|batch|lot no|art no|net weight|roast date|use by|tasting notes|flavou?r notes|torr\w{0,3}fi\w*)\b/.test(l.n) || /\bthis coffee\b|\bperfect cup\b/.test(l.n) || /\b(independent|finest|established|est \d{4}|since \d{4}|trademark|guarantee\w*|sustainab\w*|rainforest|fairtrade|ethically|responsibly)\b/.test(l.n) || /^(in )?(london|bristol|manchester|leeds|glasgow|edinburgh|dublin|paris|berlin|amsterdam|oslo|copenhagen|stockholm|new york|tokyo|melbourne)$/.test(l.n) || /^(or|and|one|if|to|so|but)\b/.test(l.n) || /^[^\p{Lu}\p{N}]/u.test(l.text.trim()) || /\b(remove valve|recycle|valve|notes|aromatic|flowery|full bodied|mild and|intensity|strength|japan s|founders?)\b/.test(l.n) || (l.n.replace(/[^a-z]/g, "").length < 5 && !/^(the|la|el|le|il)$/.test(l.n))
        || (out.roaster.v && BRANDS.some(([b]) => b === out.roaster.v) && l.n.split(" ").length <= 3 && new RegExp(FLAVOUR.source).test(l.n)) || (l.n.split(" ").length === 1 && (l.conf || 0) < 88)
        || (n.length === 1 && L.some((m) => m !== l && m.n.split(" ").some((w) => w.length > n[0].length && w.startsWith(n[0]))))   // "Steve" of Steven, "Betty" of Bettys
        || /\bdiffer/.test(l.n) || /^(coffee|coffees)$/.test(l.n) || /\b(you|you’ll|you'll|your|we|our|is|are|and packed|packed|lov|love)\b/.test(l.n)
        || /^(balanced|mellow|intense|smooth|sweet|rich|bold|strong|mild|medium|dark|light|roast|roasted|decaf|decaffeinated|certified|corporation|fairtrade|organic)$/.test(l.n)
        || (out.roaster.v && BRANDS.some(([b]) => b === out.roaster.v) && (l.conf || 0) < 80) || /\b(head of|founders?|trademark|information|registered)\b/.test(l.n)
        || ws.filter((w) => { const t = w.replace(/[^\p{L}]/gu, ""); return /\d/.test(w) || t.length <= 1 || (t.length === 2 && !/^(la|el|de|di|le|da|do|du|al|of|no|st|mt|aa|ab|pb)$/i.test(t)); }).length / ws.length > 0.34
        || (rkWords.length && n.every((w) => rkWords.includes(w) || /^(hand|roasted|coffee|craft|co)$/.test(w)))
        || n.every((w) => ["arabica", "robusta", "ground", "wholebean", "beans"].some((f) => w === f || (w.length >= 5 && lev(w, f) <= 1))); };
    // THE over one more word in the same print is one title (THE / DECAF, THE / ESTATE): read as one line, so a word that is
    // no name on its own (Decaf, Dark) can still be one with THE
    const LN = L.slice(); L.forEach((l, i) => { if (l.n !== "the" || l.conf < 80 || taken.has(i)) return;
      const j = L.findIndex((m, k) => k !== i && !taken.has(k) && m.conf >= 60 && m.y > l.y && m.y - l.y < l.h * 1.9 && Math.abs(m.x - l.x) < l.h * 1.6 && m.h >= l.h * 0.7 && m.h <= l.h * 1.45 && m.n.split(" ").length <= 2 && /^[\p{L} '’&\-]+$/u.test(m.text.trim()));
      if (j < 0) return; const m = L[j]; LN[j] = { ...m, text: l.text.trim() + " " + m.text.trim(), n: "the " + m.n, y: l.y, h: Math.max(l.h, m.h), conf: Math.min(l.conf, m.conf), joined: true }; LN[i] = null; });
    const cands = LN.map((l, i) => ({ l, i })).filter(({ l }) => l).filter(({ l, i }) => !taken.has(i) && !junk(l) && !fieldLine(l) && !geoOnly(l) && !flavours(l) && l.n.length >= 2 && /[a-z]{2}/.test(l.n)
      && !HEAD.test(l.n) && !underHead(l) && !/,\s*$/.test(l.text) && !/[a-z]{3}\.\s*$/i.test(l.text) && !para(l));
    const FILL_CUT = ["coffee", "roasters", "roastery", "speciality", "specialty", "wholebean"];
    const filler = (l) => l.n.split(" ").every((w) => (w.length >= 3 && FILL_CUT.some((g) => g !== w && g.startsWith(w))) || /^(coffee|coffees|roasters?|roastery|the|and|of|for|to|a|our|shop|good|with|from|by|in|beans?|whole|filter|espresso|bag|net|weight|arabica|speciality|specialty|single|origin|blend|hand|roasted|craft|proper|ground|wholebean|grinding|fairtrade|organic|original|strong|smooth|sweet|rich|intense|great|taste|recyclable|compostable|packaging|100|arabica)$/.test(w))
      || /^by\b/.test(l.n) || (out.roaster.v && roasterKey(l.text) && roasterKey(l.text) === roasterKey(out.roaster.v));   // "by Sainsbury's", the brand itself   // "COFFEE" alone is never the name (THE can sit over one)   // "Mango Sorbet," is one of a list, "for good." the end of a sentence
    const good = cands.filter(({ l }) => l.conf >= 60 && /^[\p{L}\p{N} '’&.,\-]+$/u.test(l.text) && /[a-z]{3}/i.test(l.text)), pool = good.length ? good : cands.filter(({ l }) => l.conf >= 45 && /[a-z]{3}/.test(l.n));
    // big print that starts with an everyday verb or a pronoun is a slogan or a heading (MEET THE CLIMPSONS, WHO WE ARE, ENJOY), not the name
    const VERBY = /^(bring|is|are|was|were|be|been|am|do|does|did|have|has|had|get|got|go|goes|make|made|makes|meet|met|enjoy|enjoyed|brewed|brewing|try|tried|tasted|drink|drinking|keep|kept|store|stored|grind|ground|use|used|open|opened|reseal|recycle|recycled|discover|explore|find|found|see|say|said|know|knew|let|lets|let’s|let's|come|came|take|took|give|gave|think|feel|need|want|join|visit|follow|scan|order|buy|bought|share|help|thank|thanks|who|what|why|how|when|where|which|we|us|you|your|yours|i|me|he|she|they|them|their|please|once|ever|after|before|since|until|while|if|because|into|onto|about|each|both|even|still|than|then|also|just)$/;
    const verby = (l) => VERBY.test(l.n.split(" ")[0]);
    const top = pool.filter(({ l }) => !kicker(l) && !filler(l) && !verby(l)).sort((a, b) => b.l.h - a.l.h)[0] || pool.filter(({ l }) => !verby(l) && !filler(l)).sort((a, b) => b.l.h - a.l.h)[0];
    if (top) {
      const H = top.l.h, group = [top], near = (a, b) => Math.abs(a.l.x - b.l.x) < H * 1.6 && Math.abs(a.l.y - b.l.y) < H * 1.9;
      let grew = true;
      while (grew && group.length < 3) { grew = false;
        for (const c of pool) { if (group.includes(c) || /^((speciality|specialty) )?coffee (roasters?|roastery)$/.test(c.l.n) || kicker(c.l, H) || verby(c.l) || c.l.h < H * 0.55 || c.l.n.split(" ").length > 3 || /[,.]\s/.test(c.l.text) || !group.some((g) => near(g, c))) continue; group.push(c); grew = true; } }
      group.sort((a, b) => a.l.y - b.l.y);
      let text = group.map(({ l }) => l.text.replace(/[^\p{L}\p{N} '’&.\-]/gu, "").trim()).join(" ").replace(/\s+/g, " ");
      // a country of two words after the name, whole ((18/12/2026) "CHRISTMAS KRAMPUS - COSTA RICA" was Christmas Krampus Rica)
      { const ws = text.split(" "), at = ws.findIndex((w, i) => i > 0 && i < ws.length - 1 && norm(w) && norm(ws[i + 1]) && Object.values(V.country).flat().includes(norm(w + " " + ws[i + 1]))); if (at > 0) text = ws.filter((w, i) => i !== at && i !== at + 1).join(" ").replace(/[\s\-]+$/, ""); }
      // the country set in the title (URAGA / ETHIOPIA) is the origin, not part of the name; so is its first half, read cut short
      text = text.split(" ").filter((w, i, a) => !(i > 0 && w.length >= 4 && Object.values(V.country).flat().some((t) => t.startsWith(norm(w)) || findTerm(norm(w), t) >= 0.8))).join(" ") || text;
      const next = Math.max(0, ...pool.filter((c) => !group.includes(c)).map(({ l }) => l.h)), clear = H >= next * 1.3;
      const conf = Math.min(...group.map(({ l }) => l.conf));
      const nice = /[a-z]/.test(text) && text.split(" ").some((w) => /[a-z]/.test(w)) ? text.replace(/(\p{Lu})(\p{Lu}+)/gu, (m, a, b) => a + b.toLowerCase()) : text.toLowerCase().replace(/(^|[\s\-’'])(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());   // THE BARON → The Baron, SÉLECTION → Sélection
      out.name = { v: calm(nice).replace(/\b(Aa|Ab|Pb)\b/g, (g) => g.toUpperCase()), c: conf >= 80 && clear ? "high" : conf >= 60 ? "medium" : "low", why: clear ? "the biggest print on the label" : "large print, but not clearly the title" };   // grades stay in capitals: Kirinyaga AA
      // three letters or fewer is a misread logo or a fragment (WAR, Who, Ons), not a coffee's name; a country alone (or its
      // second half: HIOPIA) is the origin set as a title
      if (!/\s/.test(out.name.v.trim()) || /^(for|asted|diffe)/i.test(out.name.v)) out.name.c = "low";   // one word read off a busy bag: shown as a guess to check
      const nn = norm(out.name.v);
      const land = Object.entries(V.country).find(([, ts]) => ts.some((t) => nn === t || (t.length >= 6 && lev(nn, t) <= Math.floor(t.length / 4)) || (nn.length >= 5 && t.endsWith(nn))));
      if (nn.replace(/[^a-z]/g, "").length <= 3) out.name = { v: null, why: "The big print didn’t read clearly: type the name" };
      else if (land) { if (!out.origin || !out.origin.v) out.origin = { v: land[0], c: "medium", why: "set as the title" }; out.name = { v: null, why: "The title is the country: type the coffee’s name" }; }
    } else out.name = { v: null, why: "Couldn’t pick out the coffee’s name" };
    // a scrap of the roaster's own line is not the coffee's name ("ASTERS" out of "COFFEE ROASTERS", read twice by the scanner)
    if (out.name && out.name.v && out.name.c !== "high") { const nv = norm(out.name.v); if (nv.length >= 3 && !/ /.test(nv) && L.some((l) => l.conf >= 60 && /\b(roasters?|roastery|coffee)\b/.test(l.n) && l.n.split(" ").some((w) => w !== nv && w.length > nv.length && w.endsWith(nv))))
        out.name = { v: null, why: "Couldn’t pick out the coffee’s name" }; }
    if (titleHit && !(titleHit.bar && out.name && out.name.v && out.name.c === "high")) out.name = { v: calm(/^[^a-zà-ÿ]+$/.test(titleHit.name) ? titleHit.name.toLowerCase().replace(/(^|[\s\-’'])(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()) : titleHit.name), c: titleHit.l.conf >= 80 ? (titleHit.bar ? "medium" : "high") : "medium", why: (titleHit.bar ? "beside the details in “" : "after the country in “") + titleHit.l.text + "”" };
    // a blend named only by its sticker (Sweet Shop is Square Mile's): the name that gave the roaster is the coffee's
    if (roaster && roaster.blend && !(out.name && out.name.v && out.name.c === "high")) out.name = { v: roaster.blend, c: "high", why: "the blend’s name on the bag" };
    // what trails the name on one line is the process, not part of it: "Alo Mosto Anaerobic Natural" is Alo
    if (out.name && out.name.v) { const ws = out.name.v.split(" "), cut = ws.findIndex((w, i) => i > 0 && (KINDS.some(([k, re]) => k !== "espresso" && k !== "filter" && k !== "decaf" && re.test(norm(w))) || /^(mosto|carbonic|lactic|thermal|yeast|infused|fermented|co-?ferment\w*)$/i.test(w)));
      if (cut > 0) out.name.v = ws.slice(0, cut).join(" "); }
    // one word, a letter out from a roaster's own name ("Jundred" under HUNDRED HOUSE, "Climpsons"): the logo again, not the coffee
    if (out.name && out.name.v && out.name.c !== "high") { const nv = norm(out.name.v);
      if (nv.length >= 6 && !/ /.test(nv) && known.some((r) => r.k.split(" ").some((w) => w.length >= 6 && Math.abs(w.length - nv.length) <= 1 && lev(w, nv) <= 1))) out.name = { v: null, why: "Couldn’t pick out the coffee’s name" }; }
    /* Is this the side of the bag with the coffee on it? The back is a wall of sentences (how to brew, the roaster's story), and a
       photo of something else has no coffee words at all. There, the biggest print is a heading or a slogan ("About this
       coffee", "Per serving", "Start"), so a name is kept only when it is clearly the title; otherwise the name is left empty
       and the sheet asks for it, which is better than a confident wrong word. */
    { const sent = L.filter((l) => l.conf >= 60 && l.text.trim().split(/\s+/).length >= 5).length, back = sent >= 8 && sent >= L.length * 0.35;
      const evid = ["origin", "process", "variety"].filter((k) => out[k] && out[k].v && out[k].c !== "low").length + (out.notes && out.notes.v ? 1 : 0);
      const isBrand = !!(roaster && roaster.brand);
      if (out.name && out.name.v && !titleHit && !(roaster && roaster.blend) && ((back && out.name.c !== "high") || (evid === 0 && out.name.c !== "high") || (isBrand && (back || out.name.c !== "high"))))
        out.name = { v: null, why: back ? "This looks like the back of the bag: the name is on the front" : "Couldn’t pick out the coffee’s name" };
      if (back) Object.defineProperty(out, "back", { value: true, enumerable: false }); }
    // every word the reader is fairly sure of, for finding this coffee on today's list
    Object.defineProperty(out, "words", { value: [...new Set(L.filter((l) => l.conf >= 45).flatMap((l) => l.n.split(" ")).filter((w) => w.length >= 3))], enumerable: false });
    Object.defineProperty(out, "side", { value: [...new Set([...(ocr.rot || []).filter((l) => (l.conf || 0) >= 40).map((l) => l.text), ...(ocr.logo || []), ...(ocr.faint || [])].flatMap((t) => norm(t).split(" ")).filter((w) => w.length >= 4))], enumerable: false });
    if (regLine) out.region = { v: regLine.text.replace(/^[^:\-]*[:\-]\s*/, "").trim(), c: "medium" };
    // (30/11/2026) titles as labels set them out. "Producer/Region · La Palma Y El Tucán/Colombia" over a big "M15" (Module): the producer is the
    // name, its code in front, when the big print was only the process ("Washed") or a region. "COLOMBIA / HUILA / MONTEBLANCO" (Glitch): the
    // region in front of the farm goes; "CAUCA" alone, with the farm under it ("EL PARAISO (LYCHEE)"), gives way to the farm
    { const ctry = (t) => Object.values(V.country).some((ts) => ts.includes(norm(t))), region = (t) => { const k = norm(t); return k && REGION_OF.some(([re]) => re.test(k)); };
      const nv = out.name && out.name.v ? String(out.name.v) : "", nk = norm(nv);
      const weak = !nk || V.process.some(([, ts]) => ts.includes(nk)) || /^(washed|natural|honey|lactic|anaerobic|hydro natural|semi washed)$/.test(nk) || (region(nv) && !/\s/.test(nk));
      const pr = L.map((l) => l.text.match(/^\s*([^/|]{3,40}?)\s*\/\s*([A-Za-zÀ-ÿ .]{4,20})\s*$/)).find((m) => m && ctry(m[2]) && !ctry(m[1]));
      const code = L.find((l) => /^[A-Z]{1,2}\d{1,3}$/.test(l.text.trim()) && l.conf >= 80);
      if (weak && pr) out.name = { v: (code ? code.text.trim() + " " : "") + calm(pr[1].replace(/\bEI\b/g, "El")), c: "medium", why: "the producer on the label" + (code ? ", with its code" : "") };
      else if (nv && region(nv.split(/\s+/)[0]) && nv.split(/\s+/).length >= 2 && !region(nv.split(/\s+/).slice(1).join(" "))) out.name = { ...out.name, v: nv.split(/\s+/).slice(1).join(" ") };
      else if (nv && !/\s/.test(nk) && region(nv)) { const i = L.findIndex((l) => norm(l.text) === nk), nx = i >= 0 ? L.slice(i + 1, i + 3).find((l) => l.h >= L[i].h * 0.8 && /[a-z]{4}/i.test(l.text) && !ctry(l.text) && !region(l.text)) : null;
        if (nx) out.name = { v: calm(/^[^a-zà-ÿ]+$/.test(nx.text) ? nx.text.toLowerCase().replace(/(^|[\s(])(\p{Ll})/gu, (m, x, y) => x + y.toUpperCase()) : nx.text), c: "medium", why: "the farm under the region" }; } }
    { const ctry = (t) => Object.values(V.country).some((ts) => ts.includes(norm(t))), PW = /^(washed|natural|honey|anaerobic)$/;
      // "WASHEDGESHA" (Prodigal's spaced capitals read as one word): the process and the variety, not part of the name
      if (out.name && out.name.v) { const ws = String(out.name.v).split(/\s+/), keep = ws.filter((w) => { const k = norm(w), p = ["washed", "natural", "honey", "anaerobic"].find((x) => k.startsWith(x) && k.length > x.length), v = p && V.variety.find((t) => t === k.slice(p.length));
          if (!v) return true; if (!out.process || !out.process.v) out.process = { v: p, c: "medium", why: "“" + w + "”" }; if (!out.variety || !out.variety.v) out.variety = { v: v.charAt(0).toUpperCase() + v.slice(1), c: "medium", why: "“" + w + "”" }; return false; });
        if (keep.length && keep.length < ws.length) out.name = { ...out.name, v: keep.join(" ") }; }
      // "Kenya Kangurumai Washed AA" (Big Sur): the country, the coffee, how it was processed, on one line: the middle is the name
      { const ln = L.find((l) => { const w = l.text.trim().split(/\s+/); return (l.conf || 0) >= 90 && w.length >= 3 && w.length <= 6 && ctry(w[0]) && w.some((x) => PW.test(norm(x))) && /^[\p{L}\p{N} '’\-]+$/u.test(l.text.trim()); });
        if (ln && !(out.name && out.name.v && norm(ln.text).includes(norm(out.name.v)))) { const w = ln.text.trim().split(/\s+/).slice(1).filter((x) => !PW.test(norm(x)));
          if (w.join("").length >= 4) out.name = { v: calm(w.join(" ")), c: "medium", why: "between the country and the process" }; } }
      // one word of a two-line title ("FULL" over "BLOOM", Rogue Wave): the word set just over it, in the same print, is the first half
      if (out.name && out.name.v && !/\s/.test(String(out.name.v).trim())) { const nk = norm(out.name.v), i = L.findIndex((l) => l.n === nk), me = L[i];
        const up = me && L.find((l, j) => j !== i && (l.conf || 0) >= 90 && me.y - l.y > 0 && me.y - l.y < me.h * 1.9 && l.h > me.h * 0.75 && l.h < me.h * 1.35 && /^[a-z]{3,}$/.test(l.n) && !ctry(l.text) && !REGION_OF.some(([re]) => re.test(l.n)) && Math.abs((l.x + l.w / 2) - (me.x + me.w / 2)) < me.w * 0.6 && !(out.roaster.v && norm(out.roaster.v).includes(l.n)));
        if (up) out.name = { ...out.name, v: calm(up.text.trim().toLowerCase().replace(/^\p{Ll}/u, (c) => c.toUpperCase()) + " " + out.name.v) }; }
      // (30/11/2026, eight more bags) a name that is a badge ("World Coffee Roasting Champion"), the roaster's own name ("BLINDMONKEY") or
      // only how to brew it ("Pourover • Drip") is no name. Then the line right under the country, in print as big, is the coffee:
      // "Colombia / Ombligon" (Kaffeelix), "COLOMBIA / El Diviso" (Blind Monkey), "INDONESIA / RIBANG GAYO MUSARA" (Coffeegraph)
      { const nk0 = out.name && out.name.v ? norm(out.name.v) : "", rk0 = out.roaster && out.roaster.v ? norm(out.roaster.v).replace(/ /g, "") : "";
        const bad = nk0 && (/\b(champion|championship|award|winner|finalist|cup of excellence)\b/.test(nk0) || (rk0 && nk0.replace(/ /g, "") === rk0) || nk0.split(" ").every((w) => /^(pourover|pour|over|drip|espresso|filter|omni|omniroast|whole|bean|beans|single|origin|coffee|roasting|roastery|roasters?|co|company|twelve|ten|eight|ounces?|oz|net|wt|weight|flavou?rful|balanced|bold|bright|roast|notes?)$/.test(w)));   /* a weight in words ("TWELVE OUNCES", Ceremony) or a chart's axis ("Flavorful", Maru); (03/12/2026) the ring round a logo ("COFFEE ROASTING CO" round Anodyne's) */
        if (bad) out.name = { v: null, why: "Couldn’t pick out the coffee’s name" };
        if (!out.name || !out.name.v) { const ci = L.findIndex((l) => (l.conf || 0) >= 85 && ctry(l.text.trim())), c0 = L[ci];
          const nx = c0 && L.filter((l) => l !== c0 && (l.conf || 0) >= 85 && l.y > c0.y && l.y - c0.y < c0.h * 2.4 && l.h >= c0.h * 0.8 && Math.abs(l.x - c0.x) < Math.max(c0.w || 0, l.w || 0) * 0.6 && /^[\p{L}\p{N} '’\-]+$/u.test(l.text.trim()) && l.n.split(" ").length <= 4 && !ctry(l.text) && !PW.test(l.n)).sort((a, b) => a.y - b.y)[0];
          // or the country and the coffee on one big line: "Kenya Kii" (Maru)
          const one = !nx && L.filter((l) => (l.conf || 0) >= 90 && l.h >= bodyH * 1.15 && l.n.split(" ").length >= 2 && l.n.split(" ").length <= 3 && ctry(l.text.trim().split(/\s+/)[0]) && /^[\p{L} '’\-]+$/u.test(l.text.trim())).sort((a, b) => b.h - a.h)[0];
          if (one) out.name = { v: calm(one.text.trim()), c: "medium", why: "the country and the coffee, in the biggest print" };
          if (nx) out.name = { v: calm((/^[^a-zà-ÿ]+$/.test(nx.text) ? nx.text.toLowerCase().replace(/(^|[\s(])(\p{Ll})/gu, (m, x, y) => x + y.toUpperCase()) : nx.text).trim().replace(/^EI /, "El ")), c: "medium", why: "the line under the country" }; } }
      // "QUEBRADITAS SIDRA TSW" (Scenery): TSW is the process, thermal shock washed, not part of the name (30/11/2026)
      if (out.name && out.name.v && /\s(tsw|tsn)$/i.test(String(out.name.v).trim())) { const k = String(out.name.v).trim().slice(-3).toLowerCase(); out.name = { ...out.name, v: String(out.name.v).trim().slice(0, -4).trim() };
        if (!out.process || !out.process.v) out.process = { v: k === "tsw" ? "washed" : "natural", c: "medium", why: k === "tsw" ? "TSW: thermal shock washed" : "TSN: thermal shock natural" }; }
      // no title, but a blend says so in its biggest print: "THE FILTER" over "BLEND" (Square Mile), "House Blend" (30/11/2026)
      if (!out.name || !out.name.v) { const bl = L.filter((l) => (l.conf || 0) >= 85 && l.h >= bodyH * 1.2 && /(^| )blend$/.test(l.n) && l.n.split(" ").length <= 4).sort((a, b) => b.h - a.h)[0];
        if (bl) { const up = bl.n === "blend" ? L.find((l) => l !== bl && (l.conf || 0) >= 85 && bl.y - l.y > 0 && bl.y - l.y < bl.h * 1.9 && l.h > bl.h * 0.75 && l.h < bl.h * 1.35 && Math.abs(l.x - bl.x) < bl.h * 2 && l.n.split(" ").length <= 3) : null;
          if (bl.n !== "blend" || up) out.name = { v: calm(((up ? up.text.trim() + " " : "") + bl.text.trim()).toLowerCase().replace(/(^|\s)(\p{Ll})/gu, (m, x, y) => x + y.toUpperCase())), c: "medium", why: "a blend, named in the biggest print" }; } }
      // no title found, and the label is set in small letters (delicate's "suke quto", silhouettes' "kamavindi"): the biggest short line that
      // is not the roaster, a place, a variety, a process or the notes
      if (!out.name || !out.name.v) { const rk = out.roaster.v ? norm(out.roaster.v) : "", nts = out.notes && out.notes.v ? norm(out.notes.v) : "";
        const byNext = (l) => L.some((m) => m !== l && /^by$/i.test(m.text.trim()) && Math.abs(m.y - l.y) < l.h * 1.2 && m.x > l.x);   // "kamavindi by silhouettes"
        const c = L.filter((l) => (l.conf || 0) >= 90 && (l.h >= bodyH * 1.15 || byNext(l)) && /^[\p{L} '’\-]+$/u.test(l.text.trim()) && l.text.trim() === l.text.trim().toLowerCase() && l.n.length >= 5 && l.n.split(" ").length <= 3
          && !l.n.split(" ").some((w) => /^(with|from|and|of|for|through|the|to|in|on|so|we|our|is|are|a|an|f|that|this|these|blend|taste|valve|together|livelihoods|crafting|lasting|plateaus|relationships)$/.test(w))   // a piece of a sentence is not a name
          && !(rk && (rk.includes(l.n) || l.n.includes(rk.split(" ")[0]))) && !nts.includes(l.n) && !GEO_WORDS.has(l.n) && !l.n.split(" ").some((w) => ctry(w) || SUFFIX.test(w)) && !/^(by|prod|filter|espresso)\b/.test(l.n) && !BOILER.test(l.n)).sort((a, b) => b.h - a.h)[0];
        if (c) out.name = { v: calm(c.text.trim().replace(/(^|\s)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase())), c: "medium", why: "the biggest words on the label" }; }
      // the variety under its own heading ("VARIETY: / GEISHA", Paper Plane's Las Nubes Wush Wush) is the variety: a variety in the coffee's name is not
      { const hi = L.findIndex((l) => /^(variet(y|al|ies)|varietal)\s*:?$/.test(l.text.trim().toLowerCase())), h = L[hi];
        const val = h && L.filter((l, j) => j !== hi && l.y > h.y && l.y - h.y < h.h * 2.6 && Math.abs(l.x - h.x) < h.h * 6 && (l.conf || 0) >= 80 && V.variety.some((t) => findTerm(l.n, t) >= 1)).sort((a, b) => a.y - b.y)[0];
        if (val && out.variety && out.variety.v && out.name && out.name.v) { const vs = String(out.variety.v).split(/,\s*/).filter((v) => norm(val.text).includes(norm(v)) || !norm(out.name.v).includes(norm(v)));
          if (vs.length && vs.length < String(out.variety.v).split(/,\s*/).length) out.variety = { ...out.variety, v: vs.join(", ") }; } } }
    // (30/11/2026, a box of Seniman, Satori, Sey, Nomad, Rosso bags)
    // notes that run over two or three lines ("BITTER SWEET DARK CHOCOLATE, / ROASTED NUTS, AND BROWN SUGAR / W/HINT OF PEPPER FINISH";
    // "white floral . sparkling orange / berries . nectarine"): the lines set right over and under in the same print, flavours or joined by
    // "and" / "w/", are part of them
    if (out.notes && out.notes.v && nIdx >= 0 && L[nIdx]) { const at = L[nIdx], same = (l) => l.h > at.h * 0.75 && l.h < at.h * 1.3 && Math.min(l.x + l.w, at.x + at.w) > Math.max(l.x, at.x);
      const joins = (l) => (l.conf || 0) >= 60 && !/^(process|variet|altitude|origin|region|roast|medium|light|dark|wash|natural|100|net|weight|producer|semi)/i.test(l.text.trim()) && l.text.trim().split(/\s+/).length <= 7 && !/\b(with nice|like|flavou?rs|we|our|this|is)\b/i.test(l.text) && !BOILER.test(l.n) && (flvN(l.text) || /^(and|&|w\/|with)\b/i.test(l.text.trim()));
      const up = [], dn = []; let cur = at;
      for (let k = 0; k < 2; k++) { const nx = L.find((l) => l !== cur && !up.includes(l) && same(l) && cur.y - l.y > 0 && cur.y - l.y < cur.h * 1.9 && joins(l)); if (!nx) break; up.unshift(nx); cur = nx; }
      cur = at; for (let k = 0; k < 2; k++) { const nx = L.find((l) => l !== cur && !dn.includes(l) && same(l) && l.y - cur.y > 0 && l.y - cur.y < cur.h * 1.9 && joins(l)); if (!nx) break; dn.push(nx); cur = nx; }
      if ((up.length || dn.length) && norm(out.notes.v) === norm(at.text).replace(/^(?:tasting notes?|notes?|profile|flavou?rs?)\s*/, "") || (up.length || dn.length) && norm(at.text).includes(norm(out.notes.v))) {
        const t = [...up, at, ...dn].map((l) => l.text.trim()).join(", ").replace(/\s+\.\s*|\s*\.\s+/g, ", ").replace(/,\s*,/g, ",").replace(/,?\s*\b(?:and|&)\s+/gi, ", ").replace(/\bw\/\s*/gi, "").replace(/\bhint of\s+/gi, "").replace(/[{}\[\]]/g, "").replace(/[,.\s]+$/, "");
        out.notes = { ...out.notes, v: t.replace(/(\p{L})\.(\p{L})/gu, "$1, $2").split(/\s*,\s*/).map((x) => x.replace(/[.\s]+$/, "").replace(/\s+(?:finish|after ?taste|notes?)$/i, "")).filter(Boolean).join(", ") }; } }
    else if (out.notes && out.notes.v && / \. |\s\.\S/.test(out.notes.v)) out.notes = { ...out.notes, v: out.notes.v.replace(/\s*\.\s*/g, ", ") };
      // the flavours read as the name ("Lime, Pomegranate, Granadilla" under "Los capachos PB + Gesha", Hydrangea, 30/11/2026): a comma list of
      // flavours is the notes, and the bigger line right over it the name
      if (out.name && out.name.v && !(out.notes && out.notes.v)) { const nk = norm(out.name.v), fi = L.findIndex((l) => l.n === nk && (l.text.match(/,/g) || []).length >= 1 && (flvN(l.text) >= 2 || (flvN(l.text) >= 1 && (l.text.match(/,/g) || []).length >= 2))), fl = L[fi];
        if (fl) { out.notes = { v: fl.text.trim(), c: "medium", why: "a line of flavour words" };
          const up = L.filter((l) => l !== fl && (l.conf || 0) >= 80 && fl.y - l.y > 0 && fl.y - l.y < fl.h * 2.6 && l.h >= fl.h * 1.05 && l.n.length >= 4 && !/,/.test(l.text)).sort((a, b) => b.y - a.y)[0];
          out.name = up ? { v: calm(up.text.trim().replace(/(^|\s)(\p{Ll})(?=\p{Ll}{3})/gu, (m, x, y) => x + y.toUpperCase())), c: "medium", why: "the line over the notes" } : { v: null, why: "Couldn’t pick out the coffee’s name" }; } }
      // notes tidied: "A / B / C" lines, a second line that is the variety, process and roast ("KURUME FIELD BLEND/WHITE HONEY/ULTRALIGHT", H&S),
      // two notes joined by the label's dot read as a hyphen ("Floral-Lemongrass"), and the words round a list in a sentence ("NOTES OF …, AND …, ROUNDED BY THE WARM")
      if (out.notes && out.notes.v) { let v0 = String(out.notes.v);
        if (/\bultra ?light\b/i.test(v0) && (!out.roast || !out.roast.v)) out.roast = { v: "vlight", c: "medium", why: "“ultralight”" };
        let ch = v0.split(/\s*,\s*/).filter((x) => !/^(milk|black)[- ]based$/i.test(x.trim()) && !(/\//.test(x) && /\b(ultra ?light|(?:light|medium|dark) roast|field blend|washed|natural|anaerobic|white honey|black honey|red honey)\b/i.test(x)));
        ch = ch.flatMap((x) => x.split(/\s*\/\s*/)).flatMap((x) => x.split(/(?<=[a-z])\s?[-·•]\s?(?=[A-Z][a-z])/)).map((x) => x.replace(/^\s*(?:notes? of|and|&)\s+/i, "").trim()).filter((x) => x && !/^(rounded|followed|balanced|finishing|finished|with|a vibrant|nuttiness)\b/i.test(x));
        const v1 = ch.join(", "); if (v1 && v1 !== v0) out.notes = { ...out.notes, v: v1 }; }
    // where it was roasted is not where it grew: "roasted by kim co / makati, philippines", "ROASTED IN PORTLAND", "Hackney · London"
    if (out.origin && out.origin.v && / \/ /.test(out.origin.v)) { const i = L.findIndex((l) => /\broasted (by|in|at)\b/i.test(l.text)), near = i >= 0 ? [L[i], L[i + 1]].filter(Boolean).map((l) => norm(l.text)).join(" ") : "";
      if (near) { const keep = out.origin.v.split(" / ").filter((o) => !(V.country[o] || [norm(o)]).some((t) => near.includes(t))); if (keep.length) out.origin = { ...out.origin, v: keep.join(" / ") }; } }
    /* (02/12/2026, Mouro "Sudan Rume") a roaster we don't know yet: its name set big with "COFFEE" (or "ROASTERS") on its own line right under it
       is the roaster, not the coffee; the coffee's name is then the line on the label that is a variety's name alone (Sudan Rume), or the
       label's own first line over the origin, and a variety's name set as the title is the variety too */
    if (!(out.roaster && out.roaster.v)) { const big = L.filter((l) => (l.conf || 0) >= 70 && /^[\p{L}&' ]{3,24}$/u.test(l.text.trim()) && !/^(coffee|roasters?|roastery|co)$/i.test(l.n)).sort((x, y) => y.h - x.h);
      const head = big.find((l) => L.some((u) => u !== l && /^(coffee|roasters|coffee roasters|roastery|coffee co|kaffee|caf[eé])$/i.test(u.n) && u.y > l.y && u.y - l.y < l.h * 2.2 && Math.abs((u.x || 0) - (l.x || 0)) < l.h * 2));
      if (head && /(?:ed|ing)$|^(?:specialty|speciality|single|origin|filter|espresso|fresh|whole|our|your|the|good|great|best|fine|finest|ethical|organic|premium|artisan)$/i.test(head.n)) { /* (04/12/2026) "SOURCED COFFEE", read "OURCED COFFEE": words of the label, not a new roaster */ }
      else if (head && head.text.trim() === head.text.trim().toUpperCase() && !L.some((l) => l !== head && l.y < head.y - head.h && l.h >= head.h * 0.8)) { const rn = head.text.trim().replace(/(^|\s)(\p{L})(\p{L}*)/gu, (m, sp, a, b) => sp + a.toUpperCase() + b.toLowerCase()) + " Coffee";
        out.roaster = { v: rn, c: "medium", why: "a name set over “Coffee”" };
        if (out.name && out.name.v && norm(out.name.v) === head.n) {
          const vl = L.find((l) => l !== head && (l.conf || 0) >= 60 && V.variety.some((t) => l.n === t || l.n === t.replace(/ /g, "")));
          const first = L.filter((l) => l !== head && (l.conf || 0) >= 60 && l.n.length >= 4 && l.n.split(" ").length <= 4 && !/,|;/.test(l.text) && !/^(coffee|roasters?|micro ?lot|250 ?g|\d)/i.test(l.n) && !/\b(roast|roasted|beans?|coffee|whole|ground|filter|espresso|net|weight|process|washed|natural)\b/i.test(l.n) && !Object.values(V.country).flat().some((c) => l.n === c) && l.y > head.y).sort((x, y) => x.y - y.y)[0];
          const nl = vl || first;
          if (!nl) { out.roaster = { v: null, why: "Couldn’t read the roaster" }; } else
          out.name = nl ? { v: calm(nl.text.trim()), c: "medium", why: vl ? "a variety's name set as the title" : "the label's first line" } : { v: null, why: "Couldn’t pick out the coffee’s name" };
          if (vl && !(out.variety && out.variety.v)) out.variety = { v: calm(vl.text.trim()), c: "medium", why: "the title is a variety" }; } } }
    /* (02/12/2026, the Reddit haul photos) roasters we don't know yet, two more ways: a web address printed on the label names the roaster
       (FLOWERCHILDCOFFEE.COM: Flowerchild Coffee), and a short all-caps line ending in COFFEE or ROASTERS (BIG SUR COFFEE) is the roaster.
       Neither is ever the coffee's name; nor is a process word on its own ("Anaerobic") */
    { const tc = (t) => t.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, sp, c) => sp + c.toUpperCase());
      if (!(out.roaster && out.roaster.v)) {
        /* a line that is only a web address, or one with www. in it */
        const dom = L.filter((l) => (l.conf || 0) >= 55).map((l) => /^(?:www\.)?([a-z][a-z0-9-]{3,30})\.(?:com|co\.uk|coffee|co|de|fr|it|nl|com\.au|jp|kr|cz|pl|se|dk|no|es|ie|ca|shop|cafe)\/?$/i.exec(l.text.replace(/\s+/g, "")) || /\bwww\.([a-z][a-z0-9-]{3,30})\.[a-z.]{2,6}\b/i.exec(l.text.replace(/\s+/g, ""))).find((m) => m && !/^(instagram|facebook|gmail|hotmail|shopify|mail)$/i.test(m[1]));
        if (dom) { const st = dom[1].toLowerCase().replace(/-/g, ""), sf0 = /(coffeeroasters|roasters|roastery|co[f]{1,2}[a-z]{1,3}|kaffee|cafe)$/.exec(st), sf = sf0 && /^cof/.test(sf0[1]) && sf0[1] !== "coffeeroasters" ? [sf0[0], "coffee"] : sf0, base = sf0 ? st.slice(0, -sf0[1].length) : st;   /* "flowerchildcoffs.com" misread: still Coffee */
          const SUF = { coffeeroasters: "Coffee Roasters", roasters: "Roasters", roastery: "Roastery", coffee: "Coffee", kaffee: "Kaffee", cafe: "Cafe" };
          if (base.length >= 3) out.roaster = { v: tc(base) + (sf ? " " + SUF[sf[1]] : ""), c: "medium", why: "the web address on the label" }; }
        else { const cl = L.find((l) => (l.conf || 0) >= 60 && /^[A-Z][A-Z'&]{1,15}(?: [A-Z'&]{2,15}){0,2} (?:COFFEE|COFFEE ROASTERS|ROASTERS|ROASTERY)$/.test(l.text.trim()) && !/\b(ABOUT|THIS|OUR|THE|YOUR|FRESH|ROASTED|SPECIALTY|SPECIALITY|SINGLE|WHOLE|GROUND|FILTER|ESPRESSO|DECAF|ORGANIC|BEST|GOOD|GREAT|FINE|HOUSE)\b/.test(l.text));
          if (cl) out.roaster = { v: tc(cl.text.trim()), c: "medium", why: "a name set with Coffee" }; } }
      if (out.name && out.name.v) { const nn = norm(out.name.v);
        // (02/12/26, Monmouth) nor the words under a roaster's name: "COFFEE COMPANY" is not a coffee
        if (/\.(com|co|coffee|de|uk)\b|www/i.test(out.name.v) || /^(anaerobic|washed|natural|honey|decaf|filter|espresso|omni|light|medium|dark|light roast|medium roast)$/.test(nn) || (out.roaster && out.roaster.v && nn === norm(out.roaster.v)) || nn.split(" ").every((w) => /^(the|coffee|company|co|roasters?|roastery|roasting)$/.test(w)))
          out.name = { v: null, why: "Couldn’t pick out the coffee’s name: type it" }; }
      /* (02/12/2026, 38 more Reddit bags) a roaster's name set on two lines over COFFEE ROASTERS (SWEET / BLOOM): both lines are the roaster, with the
         words under them, and the coffee's name is then the label's own first line. A country, or "Coffee Roasters" alone, is never a roaster */
      if (out.roaster && out.roaster.v && /set over/.test(out.roaster.why || "") && out.name && out.name.v) { const r0 = norm(out.roaster.v).replace(/ coffee$/, ""), nn = norm(out.name.v);
        if (nn.startsWith(r0 + " ") && nn.split(" ").length <= 3) { const sfx = L.find((u) => /^(coffee roasters|roasters|coffee|roastery|coffee co)$/i.test(u.n));
          out.roaster = { v: tc(out.name.v) + (sfx ? " " + tc(sfx.text.trim()) : ""), c: "medium", why: "a name on two lines over “Coffee Roasters”" };
          const lab = L.filter((l) => (l.conf || 0) >= 70 && /^[\p{L}' ]{4,30}$/u.test(l.text.trim()) && l.n.split(" ").length <= 4 && !nn.includes(l.n) && !l.n.includes(r0) && !/\b(coffee|roasters?|roastery|washed|natural|honey|process|whole|bean|beans)\b/.test(l.n) && !Object.values(V.country).flat().some((c) => l.n === c || l.n.startsWith(c + " "))).sort((x, y) => x.y - y.y)[0];
          out.name = lab ? { v: lab.text.trim() === lab.text.trim().toUpperCase() ? tc(lab.text.trim()).replace(/\b(De|Del|La|El|Los|Las|Da|Do)\b/g, (w) => w.toLowerCase()).replace(/^./, (c) => c.toUpperCase()) : calm(lab.text.trim()), c: "medium", why: "the label's first line" } : { v: null, why: "Couldn’t pick out the coffee’s name: type it" }; } }
      if (out.roaster && out.roaster.v) { const rn = norm(out.roaster.v).replace(/\b(coffee|roasters?|roastery|co)\b/g, "").trim();
        if (out.roaster.v !== pairHit && (!rn || Object.values(V.country).flat().includes(rn) || Object.keys(V.country).some((c) => norm(c) === rn))) out.roaster = { v: null, why: "Couldn’t read the roaster" }; }   /* (03/12/2026) "colombia" over "coffee roasters" is Colombia Coffee Roasters */
      /* a listed roaster whose name is everyday bag words (Native, The Source, Small Batch Coffee) is only read when its name stands as a line of its own:
         "SOURCE · ROAST · BREW" on a Merit bag is not The Source, "small batch coffee" on a Red Rooster bag is not Small Batch */
      if (out.roaster && out.roaster.v) { const rw = norm(out.roaster.v).split(" "), COMMON = new Set("the a of and native source small batch coffee roasters roastery roast origin good daily house story craft fresh local pure simple honest real fine best blend single process natural washed special specialty".split(" "));
        if (rw.every((w) => COMMON.has(w))) { const core = rw.filter((w) => !/^(the|coffee|roasters|roastery)$/.test(w)).join(" "); const hMax = Math.max(...L.map((l) => l.h || 0), 1); if (!L.some((l) => (l.conf || 0) >= 60 && (l.h || 0) >= hMax * 0.6 && (l.n.replace(/\b(the|coffee|roasters|roastery|co)\b/g, "").replace(/\s+/g, " ").trim() === core || l.n.replace(/^the/, "") === rw.join("").replace(/^the/, ""))))   /* (15/12/2026) or set as one word, THEDAILYROAST */ out.roaster = { v: null, why: "Couldn’t read the roaster" }; } }
      /* (02/12/2026, 55 full-size bags) words every bag carries are not a roaster's name: "Small Batch Coffee", "Specialty Coffee", "Raw Sugar Roast",
         "Native". Only for a roaster guessed from the print, never one matched to the list */
      if (out.roaster && out.roaster.v && /^(specialty|speciality|single origin|whole bean|fresh(ly)? roasted|premium|artisan|craft|organic|fair trade|direct trade|micro ?lot|limited|seasonal|house|filter|espresso|the|our|your|good|great|best|hand roasted|roasted|ground|arabica|100)\b/i.test(out.roaster.v.trim()) && !known.some((r) => r.name === out.roaster.v)) out.roaster = { v: null, why: "Couldn’t read the roaster" };
      /* a country one letter off ("Konya" for Kenya) is that country, in the name too */
      if (!(out.origin && out.origin.v)) { const CN = Object.keys(V.country).filter((c) => !/\s/.test(c) && c.length >= 5);
        for (const l of L) { if ((l.conf || 0) < 50) continue; const hit = l.n.split(" ").map((w) => [w, CN.find((c) => w.length >= 5 && Math.abs(w.length - c.length) <= 1 && lev(w, norm(c)) === 1)]).find((x) => x[1]);
          if (hit) { out.origin = { v: hit[1], c: "medium", why: "read as a country" }; break; } } }
      /* the name says the origin one letter off ("Konya Kangurumai"): spelled right */
      if (out.name && out.name.v && out.origin && out.origin.v) { const o = out.origin.v.split(" / ")[0]; out.name = { ...out.name, v: out.name.v.split(" ").map((w) => w.length >= 5 && w.toLowerCase() !== o.toLowerCase() && lev(w.toLowerCase(), o.toLowerCase()) === 1 ? o : w).join(" ") }; } }
    /* (02/12/26, the 207 real bags in the private repo: 64 of 136 from roasters on the list came back with no roaster, or the wrong
       one) a roaster on Goccio's list whose name the print above missed. Tried only when no roaster was read, or one Goccio doesn't
       list, so nothing that read before reads differently:
       - the name a letter out, run together, or with its first letter off the label, beside "coffee" or "roasters"
         ("FONZIE A8BOTT COFFEE ROASTERS", "Flowerchild Coffee" for Flower Child, "IG SUR COFFEE");
       - the name set a word a line (five / senses, PROUD / MARY, SEVEN / MILES);
       - the name over a "coffee roasters" that read badly (delicate / "col3ee roasters", Mellow / "Coffee Roas").
       Always one roaster and no other; never a name that is also another roaster's coffee (Dark Matter, Java Blend). */
    { const cur = out.roaster && out.roaster.v || "", onList = (v) => known.some((r) => r.name === v || sameRo(r.name, v));
      if (!cur || !onList(cur)) { let hit = null, why = "";
        const SUFW = ["coffee", "roasters", "roaster", "roastery", "roasting"], sufNear = (w) => SUFW.some((x) => w === x || (w.length >= 4 && w.length < x.length && x.startsWith(w)) || (w.length >= 6 && Math.abs(w.length - x.length) <= 1 && lev(w, x) <= 2));
        const sq = (t) => norm(t).replace(/\b(coffees?|roasters?|roastery|roasting|co|company)\b/g, " ").replace(/ /g, "");
        const SHOP_WORD = /^(specialty|speciality|special|craft|artisan|artisanal|fresh|freshly|roasted|premium|gourmet|fine|organic|small|batch|micro|independent|local|single|origin|the|our|your|filter|espresso|omni|decaf|light|medium)$/;   // (16/12/2026) "Filter Roast" on a Dukes box was Ffilter Coffee Roaster, its first letter "off the label"
        const one = (a) => a.length === 1 ? a[0] : null;
        // their name as far as the read goes: all of it, or its first two words or more ("Fonzie Abbott" of Fonzie Abbott … Brewing Company)
        const forms = (r) => { const ws = r.k.split(" "), o = [ws.join("")]; for (let n = 2; n < ws.length; n++) o.push(ws.slice(0, n).join("")); return o; };
        const fuzzy = (a) => { if (a.length < 5) return null; const far = a.length >= 12 ? 2 : a.length >= 8 ? 1 : 0;
          const sc = known.filter((r) => !r.geo).map((r) => [r, Math.min(...forms(r).map((f) => Math.abs(f.length - a.length) > far ? 9 : lev(f, a)))]).filter(([, d]) => d <= far).sort((x, y) => x[1] - y[1]);
          if (sc.length && (!sc[1] || sc[0][1] < sc[1][1])) return sc[0][0];
          return sc.length ? null : one(known.filter((r) => !r.geo && !r.everyday && forms(r).some((f) => f.length > a.length && f.length - a.length <= 2 && f.endsWith(a)))); };   // the start off the label
        if (cur) { hit = fuzzy(sq(cur)); why = "their name, a letter out"; }
        else {
          // a line that ends in "coffee" or "roasters", read badly or not: what stands before it
          for (const l of L) { if (hit || (l.conf || 0) < 60) continue; const ws = l.n.split(" "); if (ws.length < 2 || ws.length > 6) continue;
            let n = ws.length; while (n > 0 && sufNear(ws[n - 1])) n--; if (n === ws.length || n === 0) continue;
            if (ws.slice(0, n).every((w) => SHOP_WORD.test(w))) continue;   /* (14/12/2026) "Specialty Coffee Roastery" under Goût's logo was Z3 Specialty Coffee, its start "off the label": words any roaster prints name nobody */
            hit = fuzzy(ws.slice(0, n).join("")); if (hit) why = `their name, “${l.text.trim()}”`; }
          // another roaster's coffee of that name ("Dark Matter", "Java Blend") is a coffee, not the roaster
          const coffeeToo = (r) => { const k = " " + r.k + " "; return shelf.some((x) => x.roaster !== r.name && (" " + norm(x.name) + " ").includes(k)); };
          if (!hit) { const word = (l) => (l.conf || 0) >= 80 && /^[a-z]{3,12}$/.test(l.n), byK = new Map(known.filter((r) => !r.geo && / /.test(r.k) && r.k.replace(/ /g, "").length >= 8).map((r) => [r.k, r]));
            // the next word of a name: under this one, or beside it on the same line with the logo's drawing between them (PROUD [hand] MARY)
            const under = (a) => L.filter((m) => m !== a && word(m) && m.h > a.h * 0.55 && m.h < a.h * 1.8 && ((m.y > a.y + a.h * 0.6 && m.y - a.y < a.h * 2.2 && Math.min(a.x + a.w, m.x + m.w) > Math.max(a.x, m.x)) || (Math.abs(m.y - a.y) < a.h * 0.6 && m.x >= a.x + a.w * 0.8 && m.x - (a.x + a.w) < a.h * 4))).sort((x, y) => (x.y - a.y) + (x.x - a.x) * 0.01 - ((y.y - a.y) + (y.x - a.x) * 0.01))[0];
            for (const l of L) { if (hit || !word(l)) continue; const b = under(l); if (!b) continue; const c = under(b);
              const r = byK.get(l.n + " " + b.n) || (c ? byK.get(l.n + " " + b.n + " " + c.n) : null);
              if (r && !coffeeToo(r)) { hit = r; why = "their name, a word a line"; } } }
          if (!hit) for (const l of L) { if (hit || (l.conf || 0) < 80 || !l.n || l.n.split(" ").length > 3 || l.n.split(" ").every(sufNear)) continue;
            const by = L.find((m) => m !== l && m.n && m.n.split(" ").length <= 3 && m.n.split(" ").every(sufNear) && m.n.split(" ").some((w) => SUFW.includes(w)) && Math.abs(m.y - l.y) < Math.max(l.h, m.h) * 2.6 && Math.abs((m.x + m.w / 2) - (l.x + l.w / 2)) < Math.max(l.w, m.w));
            const r = by ? one(known.filter((q) => !q.geo && q.k === l.n)) : null;
            if (r) { hit = r; why = `their name over “${by.text.trim()}”`; } } }
        if (hit) { out.roaster = { v: hit.name, c: "medium", why };
          // the coffee's name never repeats the roaster's ("Seven Miles Beanie" is their Beanie)
          if (out.name && out.name.v) { const nn = norm(out.name.v), rest = (" " + nn + " ").replace(" " + hit.k + " ", " ").trim();
            if (rest !== nn) out.name = rest.length >= 3 ? { ...out.name, v: titleCase(rest) } : { v: null, why: "Couldn’t pick out the coffee’s name: type it" }; } } } }
    /* (16/12/2026, Rascal's "CAFÉ de GUATEMALA") with the country taken as the origin, "Café de" is what is left of a line, not a name */
    if (out.name && out.name.v && /^(?:(?:de|del|di|da|do|of|from|the) )*(?:cafe|caffe|coffee|kaffee|koffie)s?(?: (?:de|del|di|da|do|of|from|aus))+$/.test(norm(out.name.v))) out.name = { v: null, why: "Couldn’t pick out the coffee’s name: type it" };
    /* (02/12/26, three Monmouth bags) a label stuck on sideways: with the roaster read and no name found, a line down the side that is,
       word for word, the name of one of that roaster's coffees (today's or the past year's) is the coffee's name */
    if (out.roaster && out.roaster.v && out.roaster.c !== "low" && !(out.name && out.name.v)) { const core = (n) => norm(calm(String(n || "").split(/:|\(| [-–—|] /)[0]));
      const mine = [...shelf, ...PAST_ROWS].filter((r) => sameRo(r.roaster, out.roaster.v)).map((r) => core(r.name)).filter((n) => n.length >= 5);
      const sl = (ocr.rot || []).find((l) => (l.conf || 0) >= 80 && !l.alt && mine.includes(norm(l.text)));
      if (sl) out.name = { v: calm(sl.text.trim()), c: "high", why: "the label down the side" };
      else { const farm = (ocr.rot || []).find((l) => (l.conf || 0) >= 90 && !l.alt && /^(?:finca|fazenda|hacienda|sitio) [a-z ]{4,30}$/.test(norm(l.text)));   // no coffee of theirs is called that, but a farm down the side is the bag's own name
        if (farm) out.name = { v: titleCase(norm(farm.text)), c: "medium", why: "the farm, down the side of the label" }; } }
    /* (18/12/2026, Blue Hour's Festive Blend) the same on the front, where it didn't read as a title: one line, or two lines set one over the other, word
       for word the name of one of that roaster's coffees. A place, a variety or a process alone is a fact, not the name */
    if (out.roaster && out.roaster.v && out.roaster.c !== "low") { const core = (n) => norm(calm(String(n || "").split(/:|\(| [-–—|] /)[0]));
      const has = out.name && out.name.v ? norm(out.name.v) : "", big = has ? 1.5 : 1.15;   // a title was read: it gives way only to a line in big print ("Dorae knot" over "Rio Atá Geisha", Swerl's name for it)
      /* never words any bag may carry ("DARK ROAST", "Microlot"; "House Blend" and the like only where no title was read), nor a name two of their coffees
         start with ("Epoch 3" and "Epoch 9"): the first made a sure match of a bag's small print, the second of the wrong sibling */
      const ANY_BAG = /\b(roast|roasted|coffees?|beans?|origin|micro ?lot|lot|release|edition|reserve|organic)\b/, plainName = (n) => n.split(" ").every((w) => GENERIC_NAME.has(w) || NAME_STOP.has(w) || GEO_WORDS.has(w) || SUFFIX.test(w) || /^(roasted|organic|limited|release|edition|special|specialty|speciality|whole|ground|beans?|micro|sweet|\d+)$/.test(w));
      const theirs = [...shelf, ...PAST_ROWS].filter((r) => sameRo(r.roaster, out.roaster.v)), sib = new Map();
      theirs.forEach((r) => { const k = coreWords(r.name).join(" "); if (!sib.has(k)) sib.set(k, new Set()); sib.get(k).add(norm(r.name)); });
      const mine = new Set(theirs.filter((r) => sib.get(coreWords(r.name).join(" ")).size === 1).map((r) => core(r.name)).filter((n) => n.length >= 5 && !GEO_WORDS.has(n) && !(plainName(n) && (has || !/ /.test(n) || ANY_BAG.test(n)))));
      const ls = L.filter((l) => (l.conf || 0) >= 70 && (l.h >= bodyH * big || (!has && plain.length < 6)) && !roasterKey(out.roaster.v).includes(l.n)).map((l) => ({ ...l, n: l.n.replace(/\b[a-z]blend\b/, "blend") }));   // "oblend": a leaf of the drawing read as a letter
      const pair = (a) => ls.filter((b) => b.y > a.y && b.y - a.y < a.h * 2 && Math.abs(b.h - a.h) <= a.h * 0.35 && Math.abs((b.x + b.w / 2) - (a.x + a.w / 2)) < Math.max(a.w, b.w) * 0.6).map((b) => a.n + " " + b.n);
      const hit = [...new Set(ls.flatMap((l) => [l.n, ...pair(l)]).filter((n) => mine.has(n)))].sort((a, b) => b.length - a.length)[0];
      if (hit && !(has && [...mine].some((n) => (" " + n + " ").includes(" " + has + " ") || (" " + has + " ").includes(" " + n + " ")))) out.name = { v: titleCase(hit), c: "high", why: "one of their coffees, by name" }; }
    /* (18/12/2026, Three Sisters' Tres Reyes) whose bag it is, when that is set over COFFEE ROASTERS but is nobody on the list: shelfMatch then offers
       no other roaster's coffee of the same name */
    if (!(out.roaster && out.roaster.v)) { const by = L.find((l) => (l.conf || 0) >= 80 && /^(coffee roasters?|coffee roastery)$/.test(l.n)), over = by && L.find((l) => l !== by && by.y - l.y > 0 && by.y - l.y < Math.max(l.h, by.h) * 1.6 && (l.conf || 0) >= 45 && l.n.length >= 8 && l.n.split(" ").length >= 2 && l.n.split(" ").length <= 4);
      /* said twice (their address, most often), or it may be a logo read badly or a line of praise ("ARTISAN SPECIALITY"), and the offer stands */
      const twice = over && over.n.split(" ").some((w) => w.length >= 5 && !dullWord(w) && [...L, ...(ocr.rot || []).map((q) => ({ n: norm(q.text) }))].some((m) => m !== over && m.n.replace(/ /g, "").includes(w)));
      if (twice && !coffeeNamed(over.n)) Object.defineProperty(out, "sign", { value: over.n, enumerable: false }); }
    /* (15/12/2026) no roaster read, but this phone was once told whose label is laid out like this one (formRecall, js/36-scan-forms.js): that
       roaster again, as a likely one the scan asks about ("Dak again?"). Only with the phone's own memory: the bag check's replay has none */
    if (mem && !out.roaster.v) { const fr = formRecall(ocr); if (fr) out.roaster = { v: fr.name, c: "medium", why: "like a bag you scanned before", soft: "again" }; }
    // your earlier scans of this bag fill what this photo is missing
    if (mem && out.roaster.v && out.name.v) { const k = norm(out.roaster.v) + "|" + norm(out.name.v), hit = Object.entries(mem).find(([mk]) => mk === k || lev(mk, k) <= 2);
      if (hit) Object.entries(hit[1]).forEach(([f, v]) => { if (v && out[f] && (!out[f].v || out[f].c === "low" || f === "roast")) out[f] = { v, c: "high", why: "from your last scan of this bag" }; }); }
    return out;
  }
    const RANK = { high: 3, medium: 2, low: 1 };
  // conservative: the back only fills gaps and replaces guesses (low); a medium or high reading from the front stays
  const mergeFields = (a, b) => { const o = { ...a }; Object.keys(b).forEach((k) => { if (b[k] && b[k].v && (!o[k] || !o[k].v || (o[k].c === "low" && (RANK[b[k].c] || 0) > 1))) o[k] = { ...b[k], why: (b[k].why || "") + " (back of the bag)" }; }); return o; };
  // today's list: which coffee on it is this bag? The listing's name (the part before any ": " or "(") has to be the label's
  // title, then the roaster decides: read off the bag it settles it (two roasters both sell an "Uraga"), and if the bag's
  // roaster has no coffee of that name today, it's not on the list. Without the roaster, origin, process and variety
  // break ties, and when two or three roasters still fit, you pick.
  const NAME_STOP = new Set(["the", "and", "del", "des", "los", "las", "von", "der", "die", "das", "les", "of", "di", "da", "de", "la", "el", "le", "il"]);
  const coreWords = (name) => norm(calm(String(name || "").split(/:|\(| [-–—|] /)[0])).split(" ").filter((w) => w.length >= 3 && !NAME_STOP.has(w));
  const GENERIC_NAME = new Set(["washed", "natural", "honey", "decaf", "blend", "espresso", "filter", "house", "seasonal", "single", "origin", "omni", "coffee", "anaerobic", "lot", "microlot", "reserve", "classic", "dark", "light", "medium", "roast", "roaster", "roasters", "choice"]);   /* (11/12/2026) "Roaster's Choice": every roaster has one */
  const near1 = (t, w) => t === w || (w.length >= 6 && Math.abs(t.length - w.length) <= 1 && lev(t, w) <= 1);   // a letter out counts from six letters up (Moon is not Noon)
  /* The roaster is read (its name runs down the side of the bag) but the coffee's name came out in scraps: "STAT E" for THE ESTATE,
     "ADWAY" for BROADWAY, "LACEBO / DECAF" for THE PLACEBO / THE DECAF. That roaster has only so many coffees on today's list, so
     the scraps are tried against each of their names: one coffee whose every name word is on the label, whole or as a long piece
     of it, and whose origin agrees, is offered as a likely match (never a sure one). */
  
