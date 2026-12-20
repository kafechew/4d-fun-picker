# 4D fun picker

A small static page in English, Malay and Chinese for a random four-digit pick, for fun. A little draw machine spins and drops the four balls (alone, or passing the phone so friends each spin a digit), with optional sound, with an optional light lean toward the digits 2, 7, 5 and 0. It also shows the 1 in 10,000 odds as 10,000 dots with pretend draws, a fact card for every year since 1992, a number's prize history since 1992, what buying it in every draw would have cost against what it paid back, the full result for any date, digit frequency and the latest draws, and it makes a share picture of your pick. It has a dark mode and can be added to a phone's home screen.

**For entertainment only.** Every 4D number has the same odds in every draw. Past results and the picker's digit lean cannot predict or improve a result. There are no buying or betting links.

- `index.html`: the whole page (data is embedded, no build step).
- `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`: home-screen install and offline copy. The service worker always tries the network first, so a new data update shows on the next visit.
- `data/`: the same draw history as CSV and JSON, 1 Jan 1992 to 13 Dec 2026 (5,762 draws). Draws since 2005 are mostly from the open [riverbird83/malaysia-4d](https://github.com/riverbird83/malaysia-4d) dataset (MIT licence). Draws from 1992 to 2004 are from go4d.my, which has no record of four draws from 1994 and 1996. These are unofficial copies, not checked against Damacai's official site. The 2020 and 2021 gaps are the lockdown pauses when no draws were held.

Hosted with GitHub Pages from the `main` branch, root folder.
