# 4D fun picker

Also at `/3d/`: the same picker for Damacai 3D, whose winning numbers are the last three digits of each draw's top three prizes.

A small static page in English, Malay and Chinese for a random four-digit pick, for fun. A little draw machine spins and drops the four balls (alone, or passing the phone so friends each spin a digit), with optional sound, with an optional light lean toward the digits 2, 7, 5 and 0. It also shows the 1 in 10,000 odds as 10,000 dots with pretend draws, a fact card for every year since 1992, a number's prize history since 1992, what buying it in every draw would have cost against what it paid back, the full result for any date, digit frequency and the latest draws, a short questions-and-answers section, an odds lab with three hands-on explainers, a page for every draw since 1992, a six-second spin video to share and a Lunar New Year greeting card (shown from 23 Jan to 20 Feb 2027). It makes a share picture of your pick and a share link that opens it. It has a dark mode and can be added to a phone's home screen.

**For entertainment only.** Every 4D number has the same odds in every draw. Past results and the picker's digit lean cannot predict or improve a result. There are no buying or betting links.

- `index.html`, `ms/index.html`, `zh/index.html`: the page in English, Malay and Chinese, with its text already in the HTML so it reads without scripts. The page loads the draws from `data/draws.json` after it shows.
- `3d/`, `3d/ms/`, `3d/zh/`: the 3D picker in three languages, built from the same `data/draws.json`.
- `draw/`: one page per draw (with its 3D numbers) (`draw/2026-12-13.html`), one per year (`draw/2026.html`) and an index.
- `sitemap.xml`, `robots.txt`, `og.png`, `og-ms.png`, `og-zh.png`: for search engines and link previews.
- `how-it-was-made.html`, `privacy.html`: a short case study and what the site stores.
- Tip jar (Ko-fi) and Google AdSense are built in but off until `kofi` and `adsense` are set in the build's site.json; with AdSense on, the build also writes `ads.txt`.
- `count.js`: private visit counts with GoatCounter, off until a site code is added, and only on kheai.com.
- All of these are built by `build.js` from the page template and the draw history (kept outside this repo).
- `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`: home-screen install and offline copy. The service worker always tries the network first, so a new data update shows on the next visit.
- `data/`: the same draw history as CSV and JSON, 1 Jan 1992 to 13 Dec 2026 (5,762 draws). Draws since 2005 are mostly from the open [riverbird83/malaysia-4d](https://github.com/riverbird83/malaysia-4d) dataset (MIT licence). Draws from 1992 to 2004 are from go4d.my, which has no record of four draws from 1994 and 1996. These are unofficial copies, not checked against Damacai's official site. The 2020 and 2021 gaps are the lockdown pauses when no draws were held.

Hosted with GitHub Pages from the `main` branch, root folder, at https://4d.kheai.com/.

## Refreshing the draws from this repo alone

Everything the refresh needs is in `build/`, so a refresh doesn't depend on any outside folder:

1. Download `damacai_draws.csv`, `magnum_draws.csv` and `sportstoto_draws.csv` from https://raw.githubusercontent.com/riverbird83/malaysia-4d/main/data/ into an empty scratch folder.
2. `python3 -I build/mt_data.py data/damacai_4d_history.json <scratch>/damacai_draws.csv <scratch>/magnum_draws.csv <scratch>/sportstoto_draws.csv <work>`
3. `python3 -I build/check.py data/damacai_4d_history.json <work>` (stops if any game lost draws or a number looks wrong)
4. `node build/build.js build/template.html <work>/damacai_4d_history.json . build/site.json`, then copy `<work>/damacai_4d_history.json` and `.csv` into `data/`.
5. Commit with a message like "Add draws up to YYYY-MM-DD" and push to main. Keep CNAME.
