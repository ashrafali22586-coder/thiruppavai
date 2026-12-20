// Builds one 1080x1080 share card per pasuram:  node make-cards.js
// Output: share/card-01.png ... card-30.png  — for WhatsApp status, Instagram, Facebook.
// Each card carries that day's Tamil verse, the Tanglish reading and the site URL.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const C = require('./config.js');
const pasurams = require('./data/pasurams.js');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = iso => { const d = new Date(iso + 'T00:00:00'); return `${d.getDate()} ${MON[d.getMonth()]}`; };

const outDir = path.join(__dirname, 'share');
const tmpDir = path.join(outDir, '.html');
fs.mkdirSync(tmpDir, { recursive: true });

const siteUrl = (C.siteUrl || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

function card(p) {
  return `<!DOCTYPE html><html lang="ta"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Tamil:wght@400;600;700&family=Gentium+Book+Plus:ital,wght@0,400;0,700;1,400&family=Karla:wght@400;500;700&display=swap" rel="stylesheet">
<style>
  :root { --ta: 34px; --tl: 21px; --gap: 16px; }
  @page { size: 1080px 1080px; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  .card {
    width: 1080px; height: 1080px; padding: 64px 70px 58px;
    display: flex; flex-direction: column;
    background:
      radial-gradient(circle at 50% 0%, #fff8e8 0%, #fdf3e0 42%, #f7e9d2 100%);
    font-family: 'Gentium Book Plus', Georgia, serif; color: #2a1d12;
    position: relative; overflow: hidden;
  }
  .card::before {
    content: ''; position: absolute; inset: 22px;
    border: 2px solid rgba(160, 124, 60, .38); border-radius: 6px; pointer-events: none;
  }
  .card::after {
    content: ''; position: absolute; left: 50%; bottom: -220px; transform: translateX(-50%);
    width: 620px; height: 420px; border-radius: 50%;
    background: radial-gradient(circle, rgba(197,140,42,.16) 0%, rgba(197,140,42,0) 70%);
  }
  .top { display: flex; justify-content: space-between; align-items: baseline;
         font-family: Karla, sans-serif; position: relative; z-index: 1; }
  .naal { font-weight: 700; font-size: 34px; color: #8a1c1c; letter-spacing: .01em; }
  .date { font-size: 24px; color: #9a7b45; }
  .rule { height: 3px; width: 92px; background: #c58c2a; margin: 18px 0 0; border-radius: 2px;
          position: relative; z-index: 1; }
  .tag { font-family: Karla, sans-serif; font-size: 21px; letter-spacing: .13em;
         text-transform: uppercase; color: #a07c3c; margin: 20px 0 0; position: relative; z-index: 1; }

  .body { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center;
          gap: var(--gap); position: relative; z-index: 1; padding: 8px 0; }
  .pair { text-align: center; }
  .ta { font-family: 'Noto Serif Tamil', serif; font-size: var(--ta); line-height: 1.46;
        margin: 0; color: #231708; font-weight: 600; }
  .tl { font-size: var(--tl); line-height: 1.3; margin: 5px 0 0; color: #8a6a32;
        font-style: italic; }

  .foot { display: flex; justify-content: space-between; align-items: center;
          font-family: Karla, sans-serif; border-top: 1.5px solid rgba(160,124,60,.34);
          padding-top: 22px; position: relative; z-index: 1; }
  .site { font-size: 25px; color: #8a1c1c; font-weight: 700; }
  .meta { font-size: 21px; color: #9a7b45; }
</style></head>
<body><div class="card">
  <div class="top">
    <span class="naal">Margazhi ${p.n}</span>
    <span class="date">${esc(shortDate(p.date))}</span>
  </div>
  <div class="rule"></div>
  <p class="tag">${esc(p.tag)}</p>
  <div class="body">
    ${p.ta.map((l, i) => `<div class="pair">
      <p class="ta">${esc(l)}</p>
      <p class="tl">${esc(p.tl[i] || '')}</p>
    </div>`).join('\n    ')}
  </div>
  <div class="foot">
    <span class="site">${esc(siteUrl)}</span>
    <span class="meta">Pasuram ${p.n} of 30 &middot; porul in the link</span>
  </div>
</div>
<script>
  // Shrink the verse until it sits inside the square, however long the pasuram is.
  (async () => {
    try { await document.fonts.ready; } catch (e) {}
    const root = document.documentElement;
    const body = document.querySelector('.body');
    let ta = 34, tl = 21, gap = 16;
    const fits = () => body.scrollHeight <= body.clientHeight + 1;
    let guard = 0;
    while (!fits() && ta > 15 && guard++ < 60) {
      ta -= 1;
      tl = Math.max(11, Math.round(ta * 0.60));
      gap = Math.max(6, Math.round(gap - 0.4));
      root.style.setProperty('--ta', ta + 'px');
      root.style.setProperty('--tl', tl + 'px');
      root.style.setProperty('--gap', gap + 'px');
    }
    document.title = 'fitted ta=' + ta;
    document.body.dataset.fitted = '1';
  })();
</script>
</body></html>`;
}

const made = [];
for (const p of pasurams) {
  const num = String(p.n).padStart(2, '0');
  const htmlPath = path.join(tmpDir, `card-${num}.html`);
  const pngPath = path.join(outDir, `card-${num}.png`);
  fs.writeFileSync(htmlPath, card(p), 'utf8');
  execFileSync(CHROME, [
    '--headless', '--disable-gpu', '--hide-scrollbars',
    '--virtual-time-budget=15000',
    '--window-size=1080,1080',
    `--screenshot=${pngPath}`,
    `file://${htmlPath}`
  ], { stdio: 'ignore' });
  made.push(pngPath);
  process.stdout.write(`\rcard ${p.n}/30 `);
}

/* ---- the caption file, so posting each day is copy-paste ---- */
const captions = pasurams.map(p => {
  const url = C.siteUrl ? `${C.siteUrl.replace(/\/$/, '')}/pasuram-${p.n}-${p.slug}.html` : '';
  return `--- Margazhi ${p.n} · ${shortDate(p.date)} · card-${String(p.n).padStart(2, '0')}.png ---

${p.tl[0]}...

Margazhi ${p.n} — ${p.tag}.
${p.porul.split('.').slice(0, 2).join('.')}.

Full pasuram, Tanglish reading and porul:
${url}

#thiruppavai #margazhi #andal #tamil #பக்தி
`;
}).join('\n');

fs.writeFileSync(path.join(outDir, 'captions.txt'), captions, 'utf8');

console.log(`\n${made.length} cards + captions.txt written to share/`);
