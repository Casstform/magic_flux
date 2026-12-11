# Magic Flux · Gaileia

A static, responsive five-stage GM generator for unpredictable magic in the Forest District.

## Use
1. Choose categories, select all/none, or Surprise me (uniform number of categories, followed by a uniform subset of that size).
2. Choose a quantity from 0 to the number of available unique entries per category, or randomize each quantity.
3. Set each slot to Manual or Random. Manual entries are reserved first, then random entries are sampled without replacement.
4. Refine recognized closed ranges, bounded maximums, and explicit casting/area alternatives. Each refinable slot supports manual, random, or keeping the original wording. Unbounded, conditional and ambiguous entries are preserved for GM interpretation.
5. View, copy, print or download the results. A zero-entry selection is a valid no-flux result.

Back preserves choices; changing a category's quantity or entry settings rerolls that category's random slots when advancing. No account, backend, or runtime access to Google Drive is needed.

## Deployment
In GitHub, open Settings > Pages, choose Deploy from a branch, select main and / (root), and save. The expected URL is https://casstform.github.io/magic_flux/. Alternatively serve this folder with a local HTTP server; for example, `python -m http.server 8000`, then visit http://localhost:8000/. Opening index.html directly as a file may block JSON fetches.

## Data
The five JSON files in data/ are a snapshot of numbered outcomes in the owner's Magic Flux Remaster workbook on December 11, 2026: 49 banks, 2,601 entries, including the general Traits bank (609), spell-only traits (93), Remaster damage types (15), distinct casting costs, published casting patterns and separate geometry banks. No full spell descriptions or private spreadsheet links are published. Example source URLs are retained where available. Reference-only unnumbered damage terms, empty tabs, and audit/variant-review tables are excluded. PFS Note is selectable but labelled reference-only. Archives of Nethys is the primary source; the workbook incorporates secondary sources.

To refresh, replace the bank JSON files, retaining the schema [{ "name": "Mystery", "entries": [{ "v": "Ancestors", "url": "https://2e.aonprd.com/Spells.aspx?ID=2067" }] }]. Keep values unique within each bank. The original workbook is not changed by the website.

## Scope
These rolls deliberately combine independent parameters, not necessarily legal PF2e spells. Source labels, legacy formatting artifacts and mechanically incompatible outcomes may require GM interpretation. For variable casting, select Cast - Published pattern; Cast itself contains concrete costs. Step 4 is conservative and uses 5-foot increments for bounded foot-based areas, whole target counts and time-unit increments (a one-minute cap can be refined in rounds). It does not invent bounds for "varies", "or more", or unresolved rules text. The underlying data is a static snapshot, not a live database.

## Files
- index.html — wizard markup
- style.css — responsive Forest District styling
- engine.js — sampling and bounded refinements
- app.js — state, rendering and export
- data/banks-*.json — roll banks
