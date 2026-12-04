# js/

The page's code, cut into parts. index.html lists them inside its one big script, in order, one line each:

    /*= js/04-methods.js */

`scripts/assemble.py` puts each file back in that place, exactly as it is, and the result is the whole page: the one the
tests read and the one that is published. These files never go on the site themselves, and none of them runs alone:
together they are one script, so every part sees the names of every other.

- **The order is the order of the numbers: it is the order the code runs in.** Don't move things between files without a reason.
- `js/29-chat.js` is Goccio's chat: it opens the chat's block and lists its own parts, `js/chat/01` to `10`.
- The names say what is mostly in each file. Some things sit where they were written rather than where you would look:
  the map is in `23-search-map.js`, the chat's bags and scans in `chat/04-bags-scan.js`, its brew in `chat/02`, `03` and `05`.
- **A new file** needs its line in index.html (or in `29-chat.js`). A file here that nothing lists, a line for a file that
  isn't here, or a file listed twice stops the tests and the publish.
- Every part is whole statements: it must still read as code on its own (no function cut in half between two files).
- To see the page: `python3 scripts/serve.py 8765` (not `python3 -m http.server`, which would show index.html without its parts).
