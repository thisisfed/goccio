# css/

The page's styles, cut into parts. index.html lists them where they belong, one line each:

    /*= css/05-hero-bags.css */

`scripts/assemble.py` puts each file back in that place, exactly as it is, and the result is the whole page: the one the
tests read and the one that is published. These files never go on the site themselves.

- **The order is the order of the numbers, and it matters.** The files were one long style block, written over time: a rule
  further down wins over one further up. Moving a rule to another file can change what the page looks like.
- `00-boot.css` is the small block at the very top of the page (what must be there before anything is drawn). `01` to `13`
  are the big block, in order. The names say what is mostly in each file, not everything: the styles of one thing
  (My bags, the chat) are spread over several files, where they were written.
- **A new rule** goes at the end of the last file, with its date, unless it belongs next to the rule it changes.
- **A new file** needs its line in index.html. A file here that nothing lists, a line for a file that isn't here, or a file
  listed twice stops the tests and the publish.
- To see the page: `python3 scripts/serve.py 8765` (not `python3 -m http.server`, which would show index.html without its parts).
