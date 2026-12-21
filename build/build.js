// Builds the 4D fun picker site from the page template and the draw history.
// node build.js <template.html> <damacai_4d_history.json> <outdir> [site.json]
// Writes: index.html, ms/index.html, zh/index.html (text already in the HTML), data/draws.json,
// draw/<date>.html for every draw, draw/<year>.html, draw/index.html, sitemap.xml, robots.txt.
// site.json: {"base": "https://.../", "noindex": true|false}
'use strict';
const fs = require('fs'), path = require('path');
const [tplPath, jsonPath, outDir, cfgPath] = process.argv.slice(2);
if (!tplPath || !jsonPath || !outDir) { console.error('usage: node build.js template.html history.json outdir [site.json]'); process.exit(2); }
const cfg = Object.assign({ base: 'https://kafechew.github.io/4d-fun-picker/', noindex: true },
  cfgPath && fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {});
const BASE = cfg.base.endsWith('/') ? cfg.base : cfg.base + '/';
const tpl = fs.readFileSync(tplPath, 'utf8').replace('/*ZH-START*/\n', '').replace('/*ZH-END*/\n', '');
const hist = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const rows = hist.map(d => [d.date, d.first, d.second, d.third, d.starters.join(' '), d.consolation.join(' ')]);
const src = Object.fromEntries(hist.map(d => [d.date, d.source || '']));

const sStart = tpl.indexOf('const S={'), sEnd = tpl.indexOf('const LNAME');
const [S, S3] = new Function(tpl.slice(sStart, sEnd) + ';return [S, typeof S3 !== "undefined" ? S3 : {}]')();
const LANGS = Object.keys(S);
const LOC = { en: 'en-MY', ms: 'ms-MY', zh: 'zh-CN' }, LPATH = { en: '', ms: 'ms/', zh: 'zh/' }, OGL = { en: 'en_MY', ms: 'ms_MY', zh: 'zh_CN' };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = v => Number(v).toLocaleString('en-MY');
const fmt = (iso, l, o) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(LOC[l] || l, Object.assign({ timeZone: 'UTC' }, o || { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })); };
const longEn = iso => fmt(iso, 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const write = (rel, txt) => { const p = path.join(outDir, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, txt); };
const robots = cfg.noindex ? '<meta name="robots" content="noindex,nofollow">\n' : '';
const KOFI = /^[A-Za-z0-9_]{2,40}$/.test(cfg.kofi || '') ? `https://ko-fi.com/${cfg.kofi}` : '';
const ADS = /^ca-pub-\d{16}$/.test(cfg.adsense || '') ? cfg.adsense : '';
const adsTag = ADS ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}" crossorigin="anonymous"></script>\n` : '';
const fillv = (v, root, other) => v.replace(/\{other\}/g, other || '').replace(/\{root\}/g, root).replace(/\{kofi\}/g, KOFI);

const META = {
  en: ['4D fun picker: a random Damacai 4D pick and every result since 1992',
    'Spin a random four-digit number for fun, see the 1 in 10,000 odds as a picture, and look up every Damacai 4D result since 1992. Every number has the same odds; nothing here predicts a draw.'],
  ms: ['Pemilih 4D suka-suka: nombor Damacai 4D rawak dan semua keputusan sejak 1992',
    'Putar nombor empat digit rawak untuk suka-suka, lihat peluang 1 dalam 10,000 sebagai gambar, dan semak setiap keputusan Damacai 4D sejak 1992. Setiap nombor ada peluang yang sama; tiada apa-apa di sini meramal cabutan.'],
  zh: ['4D好玩选号：随机大马彩4D号码和1992年以来所有成绩',
    '随机转出一个四位数号码，用图看懂一万分之一的机会，查看1992年以来每一期大马彩4D成绩。每个号码的机会都一样，本页不预测开彩。'],
};

const META3 = {
  en: ['3D fun picker: a random Damacai 3D pick and every result since 1992',
    'Spin a random three-digit number for fun, see the 1 in 1,000 odds as a picture, and look up every Damacai 3D result since 1992. Every number has the same odds; nothing here predicts a draw.'],
  ms: ['Pemilih 3D suka-suka: nombor Damacai 3D rawak dan semua keputusan sejak 1992',
    'Putar nombor tiga digit rawak untuk suka-suka, lihat peluang 1 dalam 1,000 sebagai gambar, dan semak setiap keputusan Damacai 3D sejak 1992. Setiap nombor ada peluang yang sama; tiada apa-apa di sini meramal cabutan.'],
  zh: ['3D好玩选号：随机大马彩3D号码和1992年以来所有成绩',
    '随机转出一个三位数号码，用图看懂千分之一的机会，查看1992年以来每一期大马彩3D成绩。每个号码的机会都一样，本页不预测开彩。'],
};
const t3 = r => [r[1].slice(-3), r[2].slice(-3), r[3].slice(-3)];
let ALLN3 = 0; const CNT3 = Array(10).fill(0);
for (const r of rows) for (const n of t3(r)) { ALLN3++; for (const ch of n) CNT3[+ch]++; }
const lo3 = (Math.min(...CNT3) / (ALLN3 * 3) * 100).toFixed(1), hi3 = (Math.max(...CNT3) / (ALLN3 * 3) * 100).toFixed(1);

// stats baked into the page
let ALLN = 0; const CNT = Array(10).fill(0);
for (const r of rows) for (const n of [r[1], r[2], r[3], ...r[4].split(' '), ...r[5].split(' ')]) { ALLN++; for (const ch of n) CNT[+ch]++; }
const tot = ALLN * 4, lo = (Math.min(...CNT) / tot * 100).toFixed(1), hi = (Math.max(...CNT) / tot * 100).toFixed(1);
const first = rows[0][0], last = rows[rows.length - 1][0];
const years = [...new Set(rows.map(r => r[0].slice(0, 4)))];

function page(l, g3) {
  const GP = g3 ? '3d/' : '';
  const root = (l === 'en' ? '' : '../') + (g3 ? '../' : '');
  const T = k => (g3 ? S3[l]?.[k] : undefined) ?? S[l][k] ?? S.en[k];
  const MT = g3 ? META3 : META;
  const url = BASE + GP + LPATH[l];
  const other = root + (g3 ? '' : '3d/') + LPATH[l];
  let h = tpl;
  const alt = LANGS.map(x => `<link rel="alternate" hreflang="${x === 'zh' ? 'zh-Hans' : x}" href="${BASE + GP + LPATH[x]}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${BASE + GP}">`;
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: g3 ? '3D fun picker' : '4D fun picker', url, inLanguage: l === 'zh' ? 'zh-Hans' : l,
    applicationCategory: 'EntertainmentApplication', operatingSystem: 'Any', isAccessibleForFree: true, description: MT[l][1],
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'MYR' } };
  const head = `<title>${esc(MT[l][0])}</title>
<meta name="description" content="${esc(MT[l][1])}">
${robots}<meta name="claude:search" content="A just-for-fun Damacai 4D number picker in English, Malay and Chinese. Spin a random four-digit pick, alone or passing the phone with friends, see the 1 in 10,000 odds as 10,000 dots, look up every draw since 1992 by date, check a number's history and what buying it every draw would have cost, and share a pick by link or picture. Every number has the same odds and nothing here predicts a draw.">
<link rel="canonical" href="${url}">
${alt}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${g3 ? '3D' : '4D'} fun picker">
<meta property="og:title" content="${esc(MT[l][0])}">
<meta property="og:description" content="${esc(MT[l][1])}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}og${g3 ? '-3d' : ''}${l === 'en' ? '' : '-' + l}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${OGL[l]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}icon-192.png">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="${root}count.js" defer></script>
${adsTag}`;
  h = h.replace(/<!--HEAD-START-->[\s\S]*?<!--HEAD-END-->\n/, head);
  h = h.replace('<html lang="en">', `<html lang="${l === 'zh' ? 'zh-Hans' : l}" data-pagelang="${l}" data-root="${root}" data-site="${BASE}"${g3 ? ' data-game="3d" data-gpath="3d/"' : ''}${KOFI ? ` data-kofi="${KOFI}"` : ''}>`);
  if (KOFI) h = h.replace('<p class="tip" id="tip" hidden data-t="tip">', '<p class="tip" id="tip" data-t="tip">');
  h = h.replace('href="{other}"', `href="${other}"`).replace(/href="\{root\}/g, `href="${root}`);
  h = h.replace(/(<([a-z0-9]+)\b[^>]*\bdata-t="(\w+)"[^>]*>)(<\/\2>)/g, (m, open, tag, k, close) => { const v = T(k); return typeof v === 'string' ? open + fillv(v, root, other) + close : m; });
  h = h.replace('<button class="go" id="pick"></button>', `<button class="go" id="pick">${T('spin')}</button>`)
    .replace('<button class="ghost" id="grp" aria-pressed="false"></button>', `<button class="ghost" id="grp" aria-pressed="false">${T('grp')}</button>`)
    .replace('<option value="big"></option><option value="small"></option>', `<option value="big">${T('big')}</option><option value="small">${T('small')}</option>`)
    .replace('<button class="mini" id="sound" aria-pressed="false"></button>', `<button class="mini" id="sound" aria-pressed="false">${T('sound')(false)}</button>`)
    .replace('<button class="mini" id="theme"></button>', `<button class="mini" id="theme">${T('theme')('auto')}</button>`)
    .replace('<div class="he" id="he"></div>', `<div class="he" id="he">${[['1 · 6', 0], ['2 · 7', 1], ['3 · 8', 0], ['4 · 9', 0], ['5 · 0', 1]].map(([d, on], i) => `<div class="${on ? 'on' : ''}"><b>${d}</b><span>${T('he')[i]}</span></div>`).join('')}</div>`)
    .replace('<!--LATEST-->', rows.slice(-8).reverse().map(r => { const n = g3 ? t3(r) : [r[1], r[2], r[3]]; return `<tr><td><a href="${root}draw/${r[0]}.html">${esc(fmt(r[0], l))}</a></td><td class="n">${n[0]}</td><td class="n">${n[1]}</td><td class="n">${n[2]}</td></tr>`; }).join(''))
    .replace('<!--YEARS-->', years.map(y => `<a href="${root}draw/${y}.html">${y}</a>`).join(' '))
    .replace('<!--SRC-->', esc(T('src')(N(rows.length), fmt(first, l), fmt(last, l))))
    .replace('<!--DLEAD-->', esc(g3 ? T('dlead')(N(rows.length), N(ALLN3), lo3, hi3) : T('dlead')(N(rows.length), N(ALLN), lo, hi)));
  if (g3) {
    h = h.replace('<div class="digit">?</div><div class="digit">?</div><div class="digit">?</div><div class="digit">?</div>', '<div class="digit">?</div><div class="digit">?</div><div class="digit">?</div>')
      .replace('maxlength="4" aria-label="Four-digit number" placeholder="0000"', 'maxlength="3" aria-label="Three-digit number" placeholder="000"')
      .replace('width="1000" height="1000" role="img" aria-label="10,000 dots, one for each 4D number"', 'width="1000" height="625" role="img" aria-label="1,000 dots, one for each 3D number"');
  }
  if (/__DATA__|<!--[A-Z]+-->/.test(h)) throw new Error('unfilled marker in ' + l);
  return h;
}
for (const l of LANGS) { write(LPATH[l] + 'index.html', page(l, false)); write('3d/' + LPATH[l] + 'index.html', page(l, true)); }
write('data/draws.json', JSON.stringify(rows));

// draw pages (English)
const CSS = `:root{color-scheme:light dark;--bg:light-dark(#fff,#140708);--ink:light-dark(#141012,#f6eeee);--soft:light-dark(#5e5458,#c9b9bb);--red:light-dark(#c8102e,#9e0f24);--gold:light-dark(#f2b705,#f5c542);--line:light-dark(#eadfe0,#3a2326);--panel:light-dark(#fbf3f3,#241112)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif}
.wrap{max-width:860px;margin:0 auto;padding:0 20px}header{background:var(--red);color:#fff;padding:18px 0 26px}header a{color:#fff}
h1{font-size:clamp(26px,5vw,38px);line-height:1.15;margin:10px 0 8px}h2{font-size:20px;margin:26px 0 8px}
.top3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:22px}.top3 div{background:var(--panel);border-radius:14px;padding:12px;text-align:center}
.top3 span{display:block;font-size:14px;color:var(--soft)}.top3 b,.nums b{font:800 28px/1.2 Archivo,Inter,sans-serif;font-variant-numeric:tabular-nums}
.nums{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.nums b{font-size:22px;background:var(--panel);border-radius:10px;padding:8px 0;text-align:center}
a{color:inherit}.pn{display:flex;justify-content:space-between;gap:12px;margin:26px 0;flex-wrap:wrap}.links a{display:inline-block;margin:2px 10px 2px 0}
.note{color:var(--soft);font-size:14px;border-top:1px solid var(--line);padding:18px 0 40px;margin-top:26px}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}td,th{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line)}
.cta{display:inline-block;background:var(--gold);color:#141012;font-weight:600;padding:10px 18px;border-radius:999px;text-decoration:none;margin-top:6px}`;
const shell = (title, desc, canon, body, up = '../') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
${robots}<link rel="canonical" href="${canon}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${BASE}og.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#c8102e"><link rel="icon" href="${up}icon-192.png">
<link rel="stylesheet" href="${up}draw/draw.css"><script src="${up}count.js" defer></script>
${adsTag}</head><body>
${body}
</body></html>
`;
const note = s => `<p class="note">Unofficial copy${s ? ' from ' + esc(s) : ''}. Check any ticket against Damacai's official results. Every number has the same 1 in 10,000 odds in the next draw, and past results don't predict anything. This site is for entertainment only and has no buying links.</p>`;
const GM = require('./games.js')({ BASE, write, esc, N, fmt, longEn, shell, rows, dir: path.dirname(path.resolve(jsonPath)), robots, adsTag });
const byMD = {};
rows.forEach(r => (byMD[r[0].slice(5)] = byMD[r[0].slice(5)] || []).push(r[0]));
rows.forEach((r, i) => {
  const d = r[0], L = longEn(d), prev = rows[i - 1], next = rows[i + 1], y = d.slice(0, 4);
  const others = byMD[d.slice(5)].filter(x => x !== d);
  const title = `Damacai 4D and 3D results for ${L}`;
  const desc = `1st prize ${r[1]}, 2nd ${r[2]}, 3rd ${r[3]}, plus the 10 starter and 10 consolation numbers from the Damacai 4D draw on ${L}, and the 3D numbers ${t3(r).join(', ')}. An unofficial copy for reference.`;
  const body = `<header><div class="wrap"><a href="../">4D fun picker</a> · <a href="${y}.html">${y} draws</a><h1>Damacai 4D and 3D results, ${L}</h1><div>Every number has the same odds in the next draw. These results don't predict anything.</div></div></header>
<main class="wrap">
<div class="top3"><div><span>1st prize</span><b>${r[1]}</b></div><div><span>2nd prize</span><b>${r[2]}</b></div><div><span>3rd prize</span><b>${r[3]}</b></div></div>
<h2>Starters</h2><div class="nums">${r[4].split(' ').map(n => `<b>${n}</b>`).join('')}</div>
<h2>Consolation</h2><div class="nums">${r[5].split(' ').map(n => `<b>${n}</b>`).join('')}</div>
<h2>Damacai 3D from this draw</h2><p>3D winning numbers are the last three digits of the top three prizes: <b>${t3(r).join(', ')}</b>. <a href="../3d/">Spin a 3D number for fun</a></p>
${GM.sameDay(d, 'damacai', '../')}
<nav class="pn">${prev ? `<a href="${prev[0]}.html">Earlier: ${longEn(prev[0])}</a>` : '<span></span>'}${next ? `<a href="${next[0]}.html">Later: ${longEn(next[0])}</a>` : ''}</nav>
${others.length ? `<h2>${fmt(d, 'en-GB', { day: 'numeric', month: 'long' })} in other years</h2><p class="links">${others.map(x => `<a href="${x}.html">${x.slice(0, 4)}</a>`).join(' ')}</p>` : ''}
<p><a class="cta" href="../">Spin a random number for fun</a></p>
${note(src[d])}
</main>`;
  write(`draw/${d}.html`, shell(title, desc, `${BASE}draw/${d}.html`, body));
});
years.forEach((y, i) => {
  const yr = rows.filter(r => r[0].startsWith(y));
  const body = `<header><div class="wrap"><a href="../">4D fun picker</a> · <a href="./">All years</a><h1>Damacai 4D results in ${y}</h1><div>${yr.length} draws. Tap a date for all 23 numbers.</div></div></header>
<main class="wrap"><table><thead><tr><th>Date</th><th>1st</th><th>2nd</th><th>3rd</th></tr></thead><tbody>
${yr.slice().reverse().map(r => `<tr><td><a href="${r[0]}.html">${fmt(r[0], 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</a></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('\n')}
</tbody></table>
<nav class="pn">${years[i - 1] ? `<a href="${years[i - 1]}.html">${years[i - 1]}</a>` : '<span></span>'}${years[i + 1] ? `<a href="${years[i + 1]}.html">${years[i + 1]}</a>` : ''}</nav>
${note('')}</main>`;
  write(`draw/${y}.html`, shell(`Damacai 4D results in ${y}`, `All ${yr.length} Damacai 4D draws in ${y} with the top three prizes, and a page for each draw with all 23 numbers. An unofficial copy for reference.`, `${BASE}draw/${y}.html`, body));
});
write('draw/index.html', shell('Every Damacai 4D result since 1992', `Damacai 4D results for all ${N(rows.length)} draws from ${longEn(first)} to ${longEn(last)}, by year. An unofficial copy for reference.`, `${BASE}draw/`,
  `<header><div class="wrap"><a href="../">4D fun picker</a><h1>Every Damacai 4D result since 1992</h1><div>${N(rows.length)} draws, ${longEn(first)} to ${longEn(last)}.</div></div></header>
<main class="wrap"><h2>Pick a year</h2><p class="links">${years.slice().reverse().map(y => `<a href="${y}.html">${y}</a>`).join(' ')}</p><p><a href="${last}.html">Latest draw: ${longEn(last)}</a></p>${note('')}</main>`));

write('draw/draw.css', CSS + '\n');

// how it was made, privacy
const plainNote = '<p class="note">This site is for entertainment only and has no buying or betting links. Every number has the same 1 in 10,000 odds of 1st prize.</p>';
const idxKB = Math.round(fs.statSync(path.join(outDir, 'index.html')).size / 1024);
const how = `<header><div class="wrap"><a href="./">4D fun picker</a><h1>How the 4D fun picker was made</h1><div>A small case study in making a site easy for people, search engines and AI tools to read.</div></div></header>
<main class="wrap">
<h2>What it is</h2><p>A just-for-fun page for a random Damacai 4D pick, with every result since 1992 to look up. Every number has the same 1 in 10,000 odds of 1st prize, so nothing here predicts a draw, and there are no buying or betting links.</p>
<h2>What changed to make it findable</h2>
<p>At first the page wrote all its text with scripts. A crawler that doesn't run scripts saw only the title and four question marks, and the page weighed 860 KB because every past draw was packed inside it. These changes followed:</p>
<ul>
<li>The text is in the HTML itself, in English, Malay and Chinese, each at its own address and linked to the others.</li>
<li>The page now weighs about ${idxKB} KB. It shows first, then loads the draw history.</li>
<li>Each of the ${N(rows.length)} draws has its own small page with all 23 numbers, linked by year and listed in a sitemap.</li>
<li>A questions section answers what people ask, odds, payouts and draw times, with the answer in the first sentence.</li>
<li>Link previews have a picture in each language, and shared links open the sender's pick.</li>
</ul>
<h2>What was left out on purpose</h2><p>No llms.txt file and no FAQ markup, because neither has a confirmed effect on search or AI answers. No promise of rankings either: nobody outside a search engine can promise that.</p>
<h2>Where the data comes from</h2><p>Results since 2005 come from the open riverbird83/malaysia-4d dataset (MIT licence), and results from 1992 to 2004 from go4d.my. They are unofficial copies, so check any ticket against Damacai's official results.</p>
<p><a class="cta" href="https://kheai.com/">See kheai.com</a> &nbsp; <a href="https://kheai.com/blog/what-is-visibility-engineering">What is visibility engineering?</a></p>
${plainNote}
</main>`;
write('how-it-was-made.html', shell('How the 4D fun picker was made', 'A short case study: how a just-for-fun 4D page was made readable for search engines and AI tools, from 860 KB of script-written text to plain pages in three languages.', `${BASE}how-it-was-made.html`, how, ''));
const priv = `<header><div class="wrap"><a href="./">4D fun picker</a><h1>Privacy</h1></div></header>
<main class="wrap">
<p>This site has no accounts and no sign-up. What you type stays in your browser.</p>
<ul>
<li>Your language, theme and sound choices are saved in your browser's local storage on your own device.</li>
<li>Names typed in group pick stay on your device and only appear on share pictures you make.</li>
<li>Visit counts use GoatCounter when switched on, which counts visits without cookies or personal data.</li>
${ADS ? '<li>Ads are served by Google AdSense. Google and its partners may use cookies to show and measure ads. <a href="https://policies.google.com/technologies/partner-sites">How Google uses information from sites that use its services</a>.</li>' : '<li>The site shows no ads.</li>'}
${KOFI ? '<li>The Ko-fi tip link takes you to Ko-fi, whose own privacy policy applies there.</li>' : ''}
</ul>
${plainNote}
</main>`;
write('privacy.html', shell('Privacy | 4D fun picker', 'What the 4D fun picker stores and shares: no accounts, settings kept on your device, cookie-free visit counts.', `${BASE}privacy.html`, priv, ''));
const adsTxt = path.join(outDir, 'ads.txt');
if (ADS) write('ads.txt', `google.com, ${ADS.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`); else if (fs.existsSync(adsTxt)) fs.unlinkSync(adsTxt);

// sitemap and robots
const u = (loc, lastmod, extra = '') => `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod>${extra}</url>`;
const hre = LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${x === 'zh' ? 'zh-Hans' : x}" href="${BASE + LPATH[x]}"/>`).join('');
const sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...LANGS.map(x => u(BASE + LPATH[x], last, hre)), ...LANGS.map(x => u(BASE + '3d/' + LPATH[x], last, LANGS.map(y => `<xhtml:link rel="alternate" hreflang="${y === 'zh' ? 'zh-Hans' : y}" href="${BASE}3d/${LPATH[y]}"/>`).join(''))), u(BASE + 'how-it-was-made.html', last), u(BASE + 'draw/', last),
  ...years.map(y => u(`${BASE}draw/${y}.html`, rows.filter(r => r[0].startsWith(y)).pop()[0])),
  ...rows.map(r => u(`${BASE}draw/${r[0]}.html`, r[0])), ...GM.urls.map(([p, d]) => u(BASE + p, d)), '</urlset>', ''].join('\n');
write('sitemap.xml', sm);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(`built ${LANGS.length * 2} language pages (4D and 3D), ${rows.length} draw pages, ${years.length} year pages, ${GM.urls.length} game, Wrapped and quiz pages; base ${BASE}; noindex ${cfg.noindex}`);
