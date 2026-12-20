// Builds the link-preview images:  node make-og.js
// Output: dist/og/og-01.png ... og-30.png plus dist/og/og-default.png (1200x630).
// These are what WhatsApp, Facebook, X and Telegram show when the link is pasted.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const C = require('./config.js');
const pasurams = require('./data/pasurams.js');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = iso => { const d = new Date(iso + 'T00:00:00'); return `${d.getDate()} ${MON[d.getMonth()]}`; };

const outDir = path.join(__dirname, 'dist', 'og');
const tmpDir = path.join(__dirname, '.ogtmp');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(tmpDir, { recursive: true });

const siteUrl = (C.siteUrl || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const siteHost = siteUrl.split('/')[0];
const sitePath = siteUrl.slice(siteHost.length) || '';

const SHELL = (inner, fitScript) => `<!DOCTYPE html><html lang="ta"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Tamil:wght@400;600;700&family=Gentium+Book+Plus:ital,wght@0,400;0,700;1,400&family=Karla:wght@400;500;700&display=swap" rel="stylesheet">
<style>
  :root { --ta: 42px; --tl: 24px; --gap: 14px; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  .og {
    width: 1200px; height: 630px; display: flex; overflow: hidden;
    background: radial-gradient(circle at 22% 20%, #fff9ec 0%, #fdf2de 45%, #f6e7cf 100%);
    font-family: 'Gentium Book Plus', Georgia, serif; color: #2a1d12; position: relative;
  }
  .og::after {
    content: ''; position: absolute; left: -140px; bottom: -260px;
    width: 640px; height: 520px; border-radius: 50%;
    background: radial-gradient(circle, rgba(197,140,42,.17) 0%, rgba(197,140,42,0) 70%);
  }
  .rail {
    width: 310px; flex: none; padding: 54px 34px 44px 52px;
    display: flex; flex-direction: column; justify-content: space-between;
    border-right: 2px solid rgba(160,124,60,.32); position: relative; z-index: 1;
  }
  .brand { font-family: 'Noto Serif Tamil', serif; font-size: 33px; font-weight: 700;
           color: #8a1c1c; line-height: 1.25; margin: 0; }
  .brandsub { font-family: Karla, sans-serif; font-size: 19px; color: #9a7b45;
              margin: 10px 0 0; letter-spacing: .02em; }
  .big { font-family: Karla, sans-serif; font-weight: 700; color: #8a1c1c;
         font-size: 68px; line-height: 1; margin: 0; }
  .biglabel { font-family: Karla, sans-serif; font-size: 20px; color: #9a7b45;
              text-transform: uppercase; letter-spacing: .12em; margin: 6px 0 0; }
  .site { font-family: Karla, sans-serif; font-size: 17px; color: #8a1c1c; font-weight: 700;
          margin: 0; line-height: 1.35; }
  .site span { display: block; }
  .site .p { color: #9a7b45; font-weight: 500; }

  .main { flex: 1; min-width: 0; padding: 48px 52px 44px; display: flex; flex-direction: column;
          justify-content: center; position: relative; z-index: 1; }
  .tagline { font-family: Karla, sans-serif; font-size: 19px; letter-spacing: .13em;
             text-transform: uppercase; color: #a07c3c; margin: 0 0 20px; }
  .lines { display: flex; flex-direction: column; gap: var(--gap); min-height: 0; }
  .ta { font-family: 'Noto Serif Tamil', serif; font-size: var(--ta); line-height: 1.42;
        margin: 0; font-weight: 600; color: #231708; }
  .tl { font-size: var(--tl); line-height: 1.3; margin: 4px 0 0; color: #8a6a32; font-style: italic; }
  .lede { font-size: 29px; line-height: 1.5; margin: 0; color: #3a2a18; }
</style></head><body>${inner}
<script>
  (async () => {
    try { await document.fonts.ready; } catch (e) {}
    ${fitScript}
    document.body.dataset.ready = '1';
  })();
</script>
</body></html>`;

const FIT = `
    const root = document.documentElement;
    const box = document.querySelector('.lines');
    if (box) {
      let ta = 42, tl = 24, gap = 14, guard = 0;
      const fits = () => box.scrollHeight <= box.clientHeight + 1
        && box.parentElement.scrollHeight <= box.parentElement.clientHeight + 1;
      while (!fits() && ta > 16 && guard++ < 60) {
        ta -= 1; tl = Math.max(12, Math.round(ta * 0.57)); gap = Math.max(5, gap - 0.3);
        root.style.setProperty('--ta', ta + 'px');
        root.style.setProperty('--tl', tl + 'px');
        root.style.setProperty('--gap', Math.round(gap) + 'px');
      }
    }`;

function shoot(html, outPath) {
  const name = path.basename(outPath, '.png') + '.html';
  const htmlPath = path.join(tmpDir, name);
  fs.writeFileSync(htmlPath, html, 'utf8');
  execFileSync(CHROME, [
    '--headless', '--disable-gpu', '--hide-scrollbars',
    '--virtual-time-budget=15000', '--window-size=1200,630',
    `--screenshot=${outPath}`, `file://${htmlPath}`
  ], { stdio: 'ignore' });
}

/* ---------- per-pasuram: show the first three lines ---------- */
for (const p of pasurams) {
  const num = String(p.n).padStart(2, '0');
  const show = p.ta.slice(0, 3);
  const inner = `<div class="og">
  <div class="rail">
    <div>
      <p class="brand">திருப்பாவை</p>
      <p class="brandsub">naal thorum</p>
    </div>
    <div>
      <p class="big">${p.n}</p>
      <p class="biglabel">Margazhi &middot; ${esc(shortDate(p.date))}</p>
    </div>
    <p class="site"><span>${esc(siteHost)}</span><span class="p">${esc(sitePath)}</span></p>
  </div>
  <div class="main">
    <p class="tagline">${esc(p.tag)}</p>
    <div class="lines">
      ${show.map((l, i) => `<div><p class="ta">${esc(l)}</p>
        <p class="tl">${esc(p.tl[i] || '')}</p></div>`).join('\n      ')}
    </div>
  </div>
</div>`;
  shoot(SHELL(inner, FIT), path.join(outDir, `og-${num}.png`));
  process.stdout.write(`\rog ${p.n}/30 `);
}

/* ---------- the default card, for the home page and the rest ---------- */
const def = `<div class="og">
  <div class="rail">
    <div>
      <p class="brand">திருப்பாவை</p>
      <p class="brandsub">naal thorum</p>
    </div>
    <div>
      <p class="big">30</p>
      <p class="biglabel">Pasurams</p>
    </div>
    <p class="site"><span>${esc(siteHost)}</span><span class="p">${esc(sitePath)}</span></p>
  </div>
  <div class="main">
    <p class="tagline">Margazhi ${esc(shortDate(C.seasonStart))} &ndash; ${esc(shortDate(C.seasonEnd))}</p>
    <div class="lines">
      <p class="ta" style="font-size:52px">ஆண்டாளின் முப்பது பாசுரங்கள்</p>
      <p class="lede">All thirty pasurams, one for each day of Margazhi &mdash;
      Tamil lines, a Tanglish reading, and the meaning in plain Tanglish and English.</p>
    </div>
  </div>
</div>`;
shoot(SHELL(def, ''), path.join(outDir, 'og-default.png'));

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`\n31 preview images written to dist/og/`);
