# css/

The page's styles, cut into parts. index.html lists them where they belong, one line each:

    /*= css/05-hero-bags.css */

`scripts/assemble.py` puts each file back in that place, exactly as it is, and the result is the whole page: the one the
tests read and the one that is published. These files never go on the site themselves.

- `00-boot.css` is the small block at the very top of the page (what must be there before anything is drawn). The other files
  are the big block, in the order of their numbers. The names say what is mostly in each file, not everything: the styles of
  one thing (My bags, the chat) are spread over several files, where they were written.
- **A new file** needs its line in index.html. A file here that nothing lists, a line for a file that isn't here, or a file
  listed twice stops the tests and the publish.
- To see the page: `python3 scripts/serve.py 8765` (not `python3 -m http.server`, which would show index.html without its parts).

## How a rule wins: layers, never force

Every rule sits in a cascade layer. The order of the layers is set once, at the top of `00-boot.css`:

```css
@layer base, raised, strong, higher, top;
```

A rule in a later layer beats a rule in an earlier one, whatever their selectors. Inside one layer the usual rules decide: the more
specific selector wins, and between equals the later one does.

- `base`: nearly everything. New rules go here.
- `raised`, `strong`, `higher`, `top`: the rules that once won by force (`!important`), each in the lowest layer that keeps every one of them
  winning exactly where it won before (worked out on 13/12/2026 from a recording of the whole site, then checked style by style).
  Leave them where they are; a rule that must beat one of them goes in the same layer, after it.

Each file keeps its own parts: its `@keyframes` and `@font-face` first, then a `@layer base { ... }` block, then (when it has any)
`raised`, `strong`, `higher` and `top` blocks.

So, to make a style win:

1. Write it in the file of the part of the page it belongs to, next to the rules it changes, in the same layer as them.
2. If it must beat a rule there, change that rule, or give yours the selector of the thing itself (`.card .price`, not `.price`).
3. If it must beat a rule in a later layer, put it in that layer (or a later one) instead.

Never:

- `!important`
- specificity padding: `:is(*, #n0#n0)`, the same class twice (`.item.item`), `html body` or `html:root body` in front of a selector
  to make it stronger
- a new layer for one fix

`node scripts/check_js.js /tmp/page.html` (part of every ship) fails a page with any `!important` or `#n0`, and so does the
"No new !important or #n0" check on every pull request.

## Styles written by the code

Code changes how things look by switching classes (`el.classList.toggle("open", on)`) or setting a CSS variable
(`el.style.setProperty("--x", v + "px")`), and the CSS decides. Write a style straight onto an element (`el.style.top = ...`) only
for numbers worked out while the page runs (positions, sizes, a progress bar's length), and never for something a rule also sets:
a style on the element beats every rule, and no rule can take it back without force.

## Names

A class says what a thing is (`.card`, `.tag`, `.price`), not which fix made it. Delete what a change makes dead.
