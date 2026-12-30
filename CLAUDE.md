# Goccio: rules for every change

Full rules: the project doc goccio-rules.md. `node scripts/check_js.js /tmp/page.html` enforces the countable ones
(css-budget.json: the counts may only go down). Never raise a number in css-budget.json to make a change pass.

Ship: `python3 scripts/assemble.py . /tmp/page.html`, `node scripts/check_js.js /tmp/page.html`, the relevant tests
(scripts/test_chat.py, scripts/test_scan.py, `node scripts/test_marks.mjs lib/marks.js`), a pull request, squash merge.
Branch from a fresh origin/main. No Claude co-author line, session link or "Generated with" line. Never handle keys or passwords.

Scanner floor (data/bagphotos/floor.json): measure it only against the list kept still, as tests.yml does:
`python3 scripts/bag_check.py --photos data/bagphotos --site <public repo> --pinned data/bagphotos/list_pinned.json.gz --floor`.
Run that before merging any scanner change; it must say "floor held". Raise a number only after the fix is on main, and only to what the
pinned run gives. Never set it from today's list (without --pinned), never by hand to a number main doesn't reach, never lower it to pass.

Bugs (24/12/2026, "do 1 2 3")
- Fix the cause, not the coffee: a fact put right by hand counts only once a rescan of that roaster keeps it (scan.yml, `only`). The pages kept between scans
  are read again by themselves when the reading code changes (reading_rules in scan.py): no number to raise.
- Every page change runs the whole chat suite on its branch before the merge (chat-nightly.yml, workflow 457659814, about 35 minutes), not a hand-picked few.
- No new features until 31/12/2026: only fixes, unless Federico asks for one by name.

Look
- Dates DD/MM/YY. × for multiplication. No middle dots. Uniform spacing. Alerts stay red. Never hide the hero logo or its pills.
- Clean CSS: no !important, no #n0, no doubled classes. Inline styles only for numbers worked out at runtime. Delete what a change makes dead.
- Spacing (18/12/2026, "fix all spaces, keep consistency"): 18 px inside every card, box and message on every side (a shut box or fold is a 40 px pill, its title in the middle); 8 px between cards, pills and the page edge; pills 40 px tall (19/12/2026, "pills are all 40px"; only the top bar stays 50: 19/12/2026, "all the pills at top as big as the search bar": the G, search, mic, scan, the G and search that float on scroll, and a recipe's pill beside the G, all 50 tall with 25 px corners). Before merging any change to the look, `python3 scripts/spacing_check.py http://localhost:8765` must report 0 new. Fix the CSS, never the number: data/spacing_ok.json holds only what is by design (the G pill), and nothing goes in it without Federico.
- Type: 15, 24.27, 39.27 and 63.54 px (the active brewing number, espresso's too), each the golden ratio from the last. Line heights: small type 17/15 of its size, 15 over 17 and 24.27 over 27.5 (`var(--lh)`); big type 15/17 of its size, 39.27 over 34.65 and 63.54 over 56.06 (`var(--lh-big)`). In CSS always one of the two variables, never a number; a label in a box of its own fixed height is the only exception. scripts/spacing_check.py checks every page.
- Arrows: one SVG chevron everywhere, 8.25 × 8.25 px (path M2.5 4.5 6 8l3.5-3.5 in a 12-unit box, stroke 1.8), turned for
  other directions, centred on its text within 1 px. Never a text › or ▾.
- Curves (18/12/2026, "the curves from bezier points are always smooth, handles left and right inline"): every drawn shape (the G drop, logos, blobs, any SVG path) is smooth at every point: the two handles of each bezier point lie on one straight line through it, so no corner or kink anywhere. The G drop is CSS border-radius with each pair adding to the side (always smooth); a path made by hand or code is checked point by point before it ships.
- Close: one X (path M4 4l8 8M12 4l-8 8 in a 16-unit box, 13 px, stroke 1.8, 18 px from the pill's edge).
- Hover: one rule, a 9% shade of currentColor (css/16-feed.css): add new clickables to its list, never a hover of their own.
  The Christmas card and The pours and why have none. The shade never leaves its pill: a row or summary inside a round pill gets its own border-radius (never `inherit` on a summary). t_hover_inside checks every page.
  It comes and goes at once: box-shadow is in no transition list.
  A pill inside a card is never the page's colour (its hover would turn it into the card's and it would disappear): quiet pills are 6% ink, as Buy and Recipe. HOVER_LOST in test_chat.py checks.
- Flat: no rim, highlight or shadow on any card or pill, on any page (t_flat_and_quick_hover checks).
- Every link and button: pointer cursor, no text selection. Never italic.
- Coffee card: tags on one line, the name alone in the middle, taste notes centred 18 px above Buy and Recipe (as the pills sit over the card's foot), no full stop after them. Home: 7 coffees, then Load 20 more (N left). The Seasonal card sits at a random place among them.
- Opening a recipe folds the card into a pill with an X, in its own column, on home and list alike; Load more hides meanwhile.
  On the home page that pill lands level with the G, 8 px after it (t_recipe_beside_the_g); on a search the bar is already there, so it lands 8 px under it.
- A listed coffee's recipe always opens in its own card on the home page: a shared link, the last-brew pill, a refresh mid-brew (`__openCard`, js/35-feed.js). Never the chat's sheet.
- A card that ends in a pill (Done, Stop and Pause, Back to coffees, Buy and Recipe) has 18 px under it, the same as at its sides.
- Home boxes keep one colour each (no rotation): day bar cocoa, For you/Rarest today blueberry, New roasters mint, alerts ink. Colours never alike on screen (18/12/2026): every colour that can share the screen (boxes, the season's card, the lime pills, the cards, the page) at least 20 apart in CIEDE2000; seasons, never together, 15. A new colour ships only when colour_clashes in test_scan.py says [] (no exceptions list).
- The Goccio to G fold (20/12/2026, "amazing fluidity… keep how fluid it is now forever… do not touch that thing ever again"): frozen. Never change it or what it waits for: Goccio held at least 1.2 s from the first picture, then folded once today's coffees are drawn (window.__fullAt) and three quick frames pass, or at once on the first scroll, and never later than 3 s (20/12/2026, "now it takes a bit too long": it was 8); .g-fold on the four moving pieces only, never a class on <html>; nothing heavy while html.hello (the whole list on the home page, the search warm-up, For you's warm-up, the pills' chain, the hint changing; the list's slices 4 ms and waiting for a painted frame). Any change elsewhere that runs during it must check html.hello. Before merging anything that loads on the home page, t_fold_fluid in test_chat.py must pass (every frame under 20 ms while it moves).
- Footer: the mark and links only. Disclaimer, Methods, Sources and Credits live on About (`.ab-fold`) and stay there: t_about_sections checks.

Content
- Specialty roasters only, in their own wording. A shop with no coffees appears nowhere. No sites that sell several brands.
- Keep or ditch a shop is never a question for Federico (26/12/2026): research it (its own pages, who roasts it, any sister brand), decide by the rules, act, say why in one line.
- Scan the bag is free and on the phone: no bag photo leaves it, Claude never reads bags, nobody else's photos or artwork are stored.
- Scraping: respect robots.txt and a shop's refusal, 2 s between pages, free ways first. Reddit and Instagram's internal API are off limits.

Google (30/12/2026, "be sure we avoid another spam ban")
- The December 2026 spam update took Goccio out of Google for 34,000 pages from one template. Coffee and roaster pages say noindex. Google gets
  only what sitemap.xml lists: the home pages, methods, guides, the roasters of data/indexed_roasters.json, a coffee with our own cup note.
  Never more than 500 addresses, never a new kind of page made from a template, never a new batch during a core update or in the two weeks after.
- scripts/google_gets.py stops a publish that offers Google anything else, and Site check reads the live pages for it. Never loosen either to pass.
- Google is given the page a visitor is given, at one address: an old address (thisisfed.xyz) goes on to www.goccio.co.uk with its path, by the page's
  own code (index.html for the home page, which first carries the device's journal and settings across; lib/theme.js for the rest) and by the function
  for /coffee/. So the two old addresses stay on the Cloudflare Pages project. Never forward them at Spaceship, or anywhere before the page loads (tried
  30/12/2026, undone within the hour): the journal is left behind and every old link lands on the home page.
- Nothing new goes to Google from 30/12/2026 until two weeks after the January 2027 core update has finished (30/12/2026, "add nothing new to Google
  until two weeks after the January core update"). data/google_freeze.json holds the wait and the 126 addresses Google had that day: a page that is not
  on it says noindex and stays out of the sitemap by itself (a new batch of roasters, a cup note, a new guide or method), and opens by itself after
  "until". When Google's dashboard says the update has finished, write that day plus 14 in "until" (DD/MM/YY); until then it stays empty. Never add an
  address to it to get a page past the wait.
- sitemap-leaving.xml (the old pages, for Google to read again and drop) is temporary and stops itself after 31/03/2027.
