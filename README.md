# Magic Flux · Gaileia

[Open the generator](https://casstform.github.io/magic_flux/)

1. Choose standard and exceptional parameters. Surprise me samples a subset, including the possibilities of all and none.
2. Choose quantities from zero through the number of distinct entries. Random quantities use the entire interval, so Chaos Effect can produce thousands of rolls.
3. Use Manual to browse, search or enter custom text. Listed and custom manual entries are reserved before drawing random entries without replacement. Large groups show 50 slots per page.
4. Refine shapes, saves, durations, distances and supported target counts. Custom entries take an optional written detail. Cast is final at Step 3.
5. Review the spell block, expand roll details, copy, print or export text or JSON. The GM decides how independent effects interact.

Back preserves choices. Beginning clears the wizard. End skips unresolved steps. Randomize the remainder rolls subsequent steps and any pending random choices using the current settings.

## Data

The five data/banks-*.json files preserve the December 11, 2026 Magic Flux Remaster workbook snapshot. The generator combines and filters them in engine.js. The Traits bank includes spell traits with duplicate names removed. Source links appear in roll details where available.

Chaos Effect uses Orrex’s *Net Libram of Random Magical Effects*, version 2.00. The file data/chaos.json contains the numbered main table from 0001 through 9999 followed by 0000. The separate sample duration table is excluded.

## Deployment

Serve the main branch root with GitHub Pages or use a local HTTP server such as python -m http.server 8000. Opening index.html directly can block JSON requests. No backend or Google Drive connection is required.
