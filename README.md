# 4D fun picker

A small static page that gives a random four-digit pick for fun, with an optional light lean toward the digits 2, 7, 5 and 0, and shows past Damacai 4D results (digit frequency, number lookup, latest draws).

**For entertainment only.** Every 4D number has the same odds in every draw. Past results and the picker's digit lean cannot predict or improve a result. There are no buying or betting links.

- `index.html`: the whole page (data is embedded, no build step).
- `data/`: the same draw history as CSV and JSON, 1 Jan 1992 to 13 Dec 2026 (4,834 draws). Draws since 2005 are mostly from the open [riverbird83/malaysia-4d](https://github.com/riverbird83/malaysia-4d) dataset (MIT licence). Draws from 1992 to 2004 are from go4d.my: 1992 to 1996 are complete, and 1997 to 2004 so far cover only the first part of each year. These are unofficial copies, not checked against Damacai's official site. The 2020 and 2021 gaps are the lockdown pauses when no draws were held.

Hosted with GitHub Pages from the `main` branch, root folder.
