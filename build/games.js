// Extra pages for the 4D fun picker, called from build.js.
// Magnum and Sports Toto results (magnum/, toto/, games/), 2026 Wrapped (wrapped/) and the odds quiz (quiz/).
// Magnum and Toto data are read from magnum_4d_history.json and toto_4d_history.json next to the Damacai history,
// when they exist (made by mt_data.py from the open riverbird83/malaysia-4d dataset).
const fs = require('fs'), path = require('path');

module.exports = function (C) {
  const { BASE, write, esc, N, fmt, longEn, shell, rows, dir, robots, adsTag } = C;
  const load = f => { const p = path.join(dir, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
  const toRows = h => h.map(d => [d.date, d.first, d.second, d.third, d.starters.join(' '), (d.consolation || []).join(' ')]);
  const GAMES = [{ id: 'damacai', name: 'Damacai 4D', short: 'Damacai', rows, path: 'draw/', st: 'Starters' }];
  const M = load('magnum_4d_history.json'), TT = load('toto_4d_history.json');
  if (M) GAMES.push({ id: 'magnum', name: 'Magnum 4D', short: 'Magnum', rows: toRows(M), path: 'magnum/', st: 'Special prizes' });
  if (TT) GAMES.push({ id: 'toto', name: 'Sports Toto 4D', short: 'Sports Toto', rows: toRows(TT), path: 'toto/', st: 'Special prizes' });
  const urls = [];
  const byDate = {};
  for (const g of GAMES) { g.idx = {}; g.rows.forEach((r, i) => (g.idx[r[0]] = i)); }
  const nums = r => [r[1], r[2], r[3], ...r[4].split(' '), ...(r[5] ? r[5].split(' ') : [])];
  const tiers = r => [[r[1], '1st'], [r[2], '2nd'], [r[3], '3rd'], ...r[4].split(' ').map(n => [n, 'sp']), ...(r[5] ? r[5].split(' ').map(n => [n, 'co']) : [])];

  // links from any draw page to the same day's draws at the other games
  const sameDay = (d, self, up) => {
    const o = GAMES.filter(g => g.id !== self && d in g.idx);
    return o.length ? `<h2>Same day at the other games</h2><p class="links">${o.map(g => `<a href="${up}${g.path}${d}.html">${g.name}</a>`).join(' ')}</p>` : '';
  };

  // ---------- Magnum and Toto pages ----------
  const gnote = g => `<p class="note">Unofficial copy from the open riverbird83/malaysia-4d dataset (MIT licence). Check any ticket against ${esc(g.short)}'s official results. Every number has the same 1 in 10,000 odds in the next draw, and past results don't predict anything. This site is for entertainment only and has no buying or betting links.</p>`;
  for (const g of GAMES.slice(1)) {
    const R = g.rows, years = [...new Set(R.map(r => r[0].slice(0, 4)))], first = R[0][0], last = R[R.length - 1][0];
    write(`data/${g.id}.json`, JSON.stringify(R));
    R.forEach((r, i) => {
      const d = r[0], L = longEn(d), y = d.slice(0, 4), prev = R[i - 1], next = R[i + 1];
      const title = `${g.name} results for ${L}`;
      const desc = `1st prize ${r[1]}, 2nd ${r[2]}, 3rd ${r[3]}, plus the ${r[5] ? '10 special and 10 consolation numbers' : '10 special numbers'} from the ${g.name} draw on ${L}. An unofficial copy for reference.`;
      const body = `<header><div class="wrap"><a href="../">4D fun picker</a> · <a href="./">${esc(g.short)} results</a> · <a href="${y}.html">${y}</a><h1>${esc(g.name)} results, ${L}</h1><div>Every number has the same odds in the next draw. These results don't predict anything.</div></div></header>
<main class="wrap">
<div class="top3"><div><span>1st prize</span><b>${r[1]}</b></div><div><span>2nd prize</span><b>${r[2]}</b></div><div><span>3rd prize</span><b>${r[3]}</b></div></div>
<h2>Special prizes</h2><div class="nums">${r[4].split(' ').map(n => `<b>${n}</b>`).join('')}</div>
<h2>Consolation</h2>${r[5] ? `<div class="nums">${r[5].split(' ').map(n => `<b>${n}</b>`).join('')}</div>` : '<p>The consolation numbers for this draw aren\'t in the source data.</p>'}
${sameDay(d, g.id, '../')}
<nav class="pn">${prev ? `<a href="${prev[0]}.html">Earlier: ${longEn(prev[0])}</a>` : '<span></span>'}${next ? `<a href="${next[0]}.html">Later: ${longEn(next[0])}</a>` : ''}</nav>
<p><a class="cta" href="../games/">Check a number in all three games</a></p>
${gnote(g)}
</main>`;
      write(`${g.path}${d}.html`, shell(title, desc, `${BASE}${g.path}${d}.html`, body));
      urls.push([`${g.path}${d}.html`, d, '0.3']);
    });
    years.forEach((y, i) => {
      const yr = R.filter(r => r[0].startsWith(y));
      const body = `<header><div class="wrap"><a href="../">4D fun picker</a> · <a href="./">${esc(g.short)} results</a><h1>${esc(g.name)} results in ${y}</h1><div>${yr.length} draws in this data. Tap a date for all its numbers.</div></div></header>
<main class="wrap"><table><thead><tr><th>Date</th><th>1st</th><th>2nd</th><th>3rd</th></tr></thead><tbody>
${yr.slice().reverse().map(r => `<tr><td><a href="${r[0]}.html">${fmt(r[0], 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</a></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('\n')}
</tbody></table>
<nav class="pn">${years[i - 1] ? `<a href="${years[i - 1]}.html">${years[i - 1]}</a>` : '<span></span>'}${years[i + 1] ? `<a href="${years[i + 1]}.html">${years[i + 1]}</a>` : ''}</nav>
${gnote(g)}</main>`;
      write(`${g.path}${y}.html`, shell(`${g.name} results in ${y}`, `All ${yr.length} ${g.name} draws in ${y} in this data, with the top three prizes and a page for each draw. An unofficial copy for reference.`, `${BASE}${g.path}${y}.html`, body));
      urls.push([`${g.path}${y}.html`, yr[yr.length - 1][0], '0.5']);
    });
    const gapNote = g.id === 'toto' ? '<p>Consolation numbers are in the data from mid-2011 on. Draws from late April to the end of May 2026 are missing from the source.</p>' : '';
    const body = `<header><div class="wrap"><a href="../">4D fun picker</a> · <a href="../games/">All three games</a><h1>Every ${esc(g.name)} result since ${first.slice(0, 4)}</h1><div>${N(R.length)} draws, ${longEn(first)} to ${longEn(last)}.</div></div></header>
<main class="wrap"><h2>Latest draws</h2><table><thead><tr><th>Date</th><th>1st</th><th>2nd</th><th>3rd</th></tr></thead><tbody>
${R.slice(-10).reverse().map(r => `<tr><td><a href="${r[0]}.html">${fmt(r[0], 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</a></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('\n')}
</tbody></table>
<h2>Pick a year</h2><p class="links">${years.slice().reverse().map(y => `<a href="${y}.html">${y}</a>`).join(' ')}</p>${gapNote}
<p><a class="cta" href="../games/">Check a number in all three games</a></p>
${gnote(g)}</main>`;
    write(`${g.path}index.html`, shell(`Every ${g.name} result since ${first.slice(0, 4)}`, `${g.name} results for all ${N(R.length)} draws in this data, from ${longEn(first)} to ${longEn(last)}, by year. An unofficial copy for reference.`, `${BASE}${g.path}`, body));
    urls.push([g.path, last, '0.7']);
    g.first = first; g.last = last;
  }
  GAMES[0].first = rows[0][0]; GAMES[0].last = rows[rows.length - 1][0];

  // ---------- games hub: one number, three games ----------
  if (GAMES.length > 1) {
    const latest = GAMES.map(g => { const r = g.rows[g.rows.length - 1]; return `<div class="gcard"><h3><a href="../${g.path}">${esc(g.name)}</a></h3><div class="sub">${fmt(r[0], 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div><div class="top3"><div><span>1st</span><b>${r[1]}</b></div><div><span>2nd</span><b>${r[2]}</b></div><div><span>3rd</span><b>${r[3]}</b></div></div><p><a href="../${g.path}${r[0]}.html">All numbers from this draw</a></p></div>`; }).join('');
    const meta = GAMES.map(g => ({ id: g.id, name: g.name, path: g.path, file: g.id === 'damacai' ? 'draws.json' : g.id + '.json', since: g.first }));
    const body = `<header><div class="wrap"><a href="../">4D fun picker</a><h1>Damacai, Magnum and Sports Toto 4D results</h1><div>Look up a number or a date across all three 4D games. Every number has the same 1 in 10,000 odds in each game's next draw.</div></div></header>
<main class="wrap">
<style>.gcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.gcard{background:var(--panel);border-radius:16px;padding:14px}.gcard h3{margin:0}.gcard .sub{color:var(--soft);font-size:14px}.gcard .top3{margin-top:10px;gap:6px}.gcard .top3 div{background:var(--bg);padding:8px 4px}.gcard .top3 b{font-size:22px}
.f{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.f input{font:600 20px Inter,system-ui,sans-serif;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);width:9em}.f button{font:600 16px Inter,system-ui,sans-serif;padding:10px 18px;border-radius:999px;border:0;background:var(--red);color:#fff;cursor:pointer}
.res{margin-top:10px}.res .gcard{margin-top:10px}.res ul{margin:6px 0 0;padding-left:20px}</style>
<h2>Latest draws</h2><div class="gcards">${latest}</div>
<h2 id="number">One number, three games</h2><p>Type any four digits to see every prize it won at each game, in all the draws in this data.</p>
<div class="f"><input id="q" inputmode="numeric" maxlength="4" placeholder="0000" aria-label="Four-digit number"><button id="go">Check</button></div><div class="res" id="out" aria-live="polite"></div>
<h2 id="date">What came out on a date?</h2><p>Pick any day to see each game's draw on that day, or the nearest one before it.</p>
<div class="f"><input id="day" type="date" min="1985-04-25" aria-label="Date"><button id="show">Show</button></div><div class="res" id="dout" aria-live="polite"></div>
<h2>Every result, by game</h2><p class="links">${GAMES.map(g => `<a href="../${g.path}">${esc(g.name)}: ${N(g.rows.length)} draws since ${g.first.slice(0, 4)}</a>`).join('<br>')}</p>
<p><a class="cta" href="../">Spin a random number for fun</a></p>
<p class="note">Damacai results since 2005, and all Magnum and Sports Toto results, are unofficial copies from the open riverbird83/malaysia-4d dataset (MIT licence). Damacai results from 1992 to 2004 come from go4d.my. Sports Toto consolation numbers start in mid-2011, and its draws from late April to the end of May 2026 are missing from the source. Check any ticket against each game's official results. This site is for entertainment only and has no buying or betting links.</p>
</main>
<script>
const G=${JSON.stringify(meta)},$=id=>document.getElementById(id),cache={};
const T={'1st':'1st prize','2nd':'2nd prize','3rd':'3rd prize',sp:'special or starter prize',co:'consolation'};
const fd=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',year:'numeric'});
const get=g=>cache[g.id]||(cache[g.id]=fetch('../data/'+g.file).then(r=>{if(!r.ok)throw 0;return r.json()}));
const tiers=r=>[[r[1],'1st'],[r[2],'2nd'],[r[3],'3rd'],...r[4].split(' ').map(n=>[n,'sp']),...(r[5]?r[5].split(' ').map(n=>[n,'co']):[])];
function check(){const q=$('q').value.replace(/\\D/g,'');if(q.length!==4){$('out').textContent='Type four digits, like 0427.';return}
  $('out').textContent='Loading past draws…';
  Promise.all(G.map(get)).then(all=>{let tot=0,html='';all.forEach((R,i)=>{const g=G[i];let hits=[],w=0;for(const r of R){const t=tiers(r);w+=t.length;for(const[n,k]of t)if(n===q)hits.push([r[0],k])}
    tot+=hits.length;const avg=(w/10000).toFixed(0);const firsts=hits.filter(h=>h[1]==='1st').length;
    html+='<div class="gcard"><h3>'+g.name+'</h3><p><b>'+q+'</b> won '+hits.length+' prize'+(hits.length===1?'':'s')+' in '+R.length.toLocaleString('en-MY')+' draws since '+g.since.slice(0,4)+(firsts?', including '+firsts+' 1st prize'+(firsts===1?'':'s'):'')+'. The average number won about '+avg+'.</p>'+
    (hits.length?'<ul>'+hits.slice(-5).reverse().map(h=>'<li><a href="../'+g.path+h[0]+'.html">'+fd(h[0])+'</a>: '+T[h[1]]+'</li>').join('')+'</ul>'+(hits.length>5?'<p class="sub">Showing the latest 5.</p>':''):'')+'</div>'});
  $('out').innerHTML='<p>Across all three games, <b>'+q+'</b> won '+tot+' prizes. Past wins don\\'t change its odds in the next draw.</p>'+html}).catch(()=>{$('out').textContent='The past draws didn\\'t load. Check your connection and try again.'})}
function show(){const d=$('day').value;if(!d)return;$('dout').textContent='Loading past draws…';
  Promise.all(G.map(get)).then(all=>{$('dout').innerHTML=all.map((R,i)=>{const g=G[i];let r=null;for(let k=R.length-1;k>=0;k--)if(R[k][0]<=d){r=R[k];break}
    if(!r)return '<div class="gcard"><h3>'+g.name+'</h3><p>No draws in this data before then. It starts on '+fd(g.since)+'.</p></div>';
    return '<div class="gcard"><h3>'+g.name+'</h3><div class="sub">'+fd(r[0])+(r[0]===d?'':', the nearest draw before')+'</div><div class="top3"><div><span>1st</span><b>'+r[1]+'</b></div><div><span>2nd</span><b>'+r[2]+'</b></div><div><span>3rd</span><b>'+r[3]+'</b></div></div><p><a href="../'+g.path+r[0]+'.html">All numbers from this draw</a></p></div>'}).join('')}).catch(()=>{$('dout').textContent='The past draws didn\\'t load. Check your connection and try again.'})}
$('go').onclick=check;$('q').onkeydown=e=>{if(e.key==='Enter')check()};$('show').onclick=show;
$('day').max=${JSON.stringify(GAMES.map(g => g.last).sort().pop())};
const qn=(new URLSearchParams(location.search).get('n')||'').replace(/\\D/g,'');if(qn.length===4){$('q').value=qn;check()}
</script>`;
    write('games/index.html', shell('Damacai, Magnum and Sports Toto 4D results in one place', 'Look up any 4D number or date across Damacai, Magnum and Sports Toto results, with the latest draws from all three games. An unofficial copy for reference, with no betting links.', `${BASE}games/`, body));
    urls.push(['games/', GAMES.map(g => g.last).sort().pop(), '0.8']);
  }

  // ---------- stats for Wrapped and the quiz ----------
  const Y = '2026';
  const yr = g => g.rows.filter(r => r[0].startsWith(Y));
  const D26 = yr(GAMES[0]);
  const W = {};
  W.nD = D26.length; W.d1 = D26[0][0]; W.d2 = D26[D26.length - 1][0]; W.f1 = D26[0][1]; W.fL = D26[D26.length - 1][1];
  W.nums = D26.reduce((s, r) => s + nums(r).length, 0);
  W.sp = D26.filter(r => ![0, 3, 6].includes(new Date(r[0] + 'T00:00:00Z').getUTCDay())).length;
  const dc = Array(10).fill(0); D26.forEach(r => nums(r).forEach(n => { for (const ch of n) dc[+ch]++; }));
  const dtot = dc.reduce((a, b) => a + b, 0); W.dTop = dc.indexOf(Math.max(...dc)); W.dTopP = (Math.max(...dc) / dtot * 100).toFixed(1);
  W.dP = dc.map(c => +(c / dtot * 100).toFixed(2)); W.dLow = dc.indexOf(Math.min(...dc)); W.dLowP = (Math.min(...dc) / dtot * 100).toFixed(1);
  const seen = {}; D26.forEach(r => nums(r).forEach(n => (seen[n] = (seen[n] || 0) + 1)));
  W.twice = Object.values(seen).filter(c => c >= 2).length;
  const lam = W.nums / 10000; W.twiceE = Math.round(10000 * (1 - Math.exp(-lam) - lam * Math.exp(-lam)));
  W.maxK = Math.max(...Object.values(seen)); W.maxNums = Object.keys(seen).filter(n => seen[n] === W.maxK).sort().slice(0, 3); W.maxCount = Object.keys(seen).filter(n => seen[n] === W.maxK).length;
  W.lo = D26.map(r => r[1]).sort()[0]; W.hi = D26.map(r => r[1]).sort().pop();
  W.back = Math.round(W.nD * 0.64);
  W.games = GAMES.map(g => ({ id: g.id, name: g.name, n: yr(g).length }));
  if (GAMES.length > 1) {
    let ov = 0, ovE = 0; const ex = [];
    const sets = GAMES.map(g => Object.fromEntries(yr(g).map(r => [r[0], new Set(nums(r))])));
    const days = [...new Set(sets.flatMap(s => Object.keys(s)))].sort();
    for (const d of days) {
      const have = sets.map(s => s[d]).filter(Boolean);
      for (let a = 0; a < have.length; a++) for (let b = a + 1; b < have.length; b++) {
        ovE += have[a].size * have[b].size / 10000;
        for (const n of have[a]) if (have[b].has(n)) { ov++; if (ex.length < 1) ex.push([d, n]); }
      }
    }
    W.ov = ov; W.ovE = Math.round(ovE); W.ovEx = ex[0] || null;
    const won = GAMES.map(g => new Set(yr(g).flatMap(nums)));
    W.all3 = [...won[0]].filter(n => won.every(s => s.has(n))).length;
    W.all3E = Math.round(10000 * won.reduce((p, s) => p * s.size / 10000, 1));
    W.allNums = GAMES.reduce((s, g) => s + yr(g).reduce((t, r) => t + nums(r).length, 0), 0);
  }
  // compact 2026 rows of every game for "your number"
  const Y26 = Object.fromEntries(GAMES.map(g => [g.id, yr(g).map(r => [r[0].slice(5), tiers(r).map(t => t[0]).join('')])]));

  // quiz stats from all Damacai draws
  const Q = {};
  const allSeen = new Set(); let allN = 0; const cnt = Array(10).fill(0);
  rows.forEach(r => nums(r).forEach(n => { allSeen.add(n); allN++; for (const ch of n) cnt[+ch]++; }));
  Q.distinct = allSeen.size; Q.draws = rows.length; Q.allN = allN;
  Q.lo = (Math.min(...cnt) / (allN * 4) * 100).toFixed(1); Q.hi = (Math.max(...cnt) / (allN * 4) * 100).toFixed(1);
  let repW = 0; rows.forEach(r => nums(r).forEach(n => { if (/^(\d)\1\1\1$/.test(n)) repW++; })); Q.rep = repW; Q.repE = Math.round(allN * 10 / 10000);
  let hj = 0, nj = 0, ho = 0, no = 0;
  for (let i = 0; i + 1 < rows.length; i++) {
    const A = new Set(nums(rows[i])), B = nums(rows[i + 1]); let h = 0; for (const n of B) if (A.has(n)) h++;
    hj += h; nj += A.size; ho += B.length - h; no += 10000 - A.size;
  }
  Q.just = (hj / nj * 100).toFixed(2); Q.other = (ho / no * 100).toFixed(2);
  Q.p30 = Math.round((1 - Math.pow(1 - 1e-4, 165 * 30)) * 100);
  Q.firstTwice = (() => { const c = {}; rows.forEach(r => (c[r[1]] = (c[r[1]] || 0) + 1)); return Object.values(c).filter(v => v >= 2).length; })();

  const page = (rel, title, desc, ogimg, inner) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
${robots}<link rel="canonical" href="${BASE}${rel}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}${rel}"><meta property="og:image" content="${BASE}${ogimg}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#c8102e"><link rel="icon" href="../icon-192.png">
<script src="../count.js" defer></script>
${adsTag}${inner}`;

  // ---------- 2026 Wrapped ----------
  const WRAP = fs.readFileSync(path.join(__dirname, 'wrapped.html'), 'utf8').replace('__W__', JSON.stringify(W)).replace('__Y__', JSON.stringify(Y26));
  write('wrapped/index.html', page('wrapped/', '2026 Wrapped: the year in Damacai, Magnum and Toto 4D draws', `A quick, swipeable look back at ${N(W.nD)} Damacai draws in 2026, with Magnum and Sports Toto, and how chance shaped the year. Every number had the same odds.`, 'og-wrapped.png', WRAP));
  urls.push(['wrapped/', W.d2, '0.8']);

  // ---------- odds quiz ----------
  const QUIZ = fs.readFileSync(path.join(__dirname, 'quiz.html'), 'utf8').replace('__Q__', JSON.stringify(Q));
  write('quiz/index.html', page('quiz/', 'The 4D odds quiz: how well do you know chance?', 'Five quick questions about how 4D odds really work, with answers from every Damacai draw since 1992. Share your score.', 'og-quiz.png', QUIZ));
  urls.push(['quiz/', rows[rows.length - 1][0], '0.7']);

  return { sameDay, urls, W, Q };
};
