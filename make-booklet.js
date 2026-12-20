// Builds the print-ready A4 booklet:  node make-booklet.js
// Writes dist/booklet.html, then Chrome prints it to dist/thiruppavai-booklet.pdf
// (see the npm script, or run the chrome --headless command printed at the end).

const fs = require('fs');
const path = require('path');
const C = require('./config.js');
const pasurams = require('./data/pasurams.js');
const english = require('./data/english.js');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

function pretty(iso) {
  const d = new Date(iso + 'T00:00:00');
  return `${DAY[d.getDay()]} · ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`;
}

/* ---------- the thirty pages ---------- */
const pages = pasurams.map(p => `
<section class="page">
  <header class="ph">
    <span class="naal">Margazhi ${p.n}</span>
    <span class="date">${esc(pretty(p.date))}</span>
  </header>
  <p class="tag">${esc(p.tag)}</p>
  <div class="verse">
    ${p.ta.map((line, i) => `<div class="pair">
      <p class="ta">${esc(line)}</p>
      <p class="tl">${esc(p.tl[i] || '')}</p>
    </div>`).join('\n    ')}
  </div>
  <div class="porul">
    <h3>Porul &mdash; Tanglish</h3>
    <p>${esc(p.porul)}</p>
  </div>
  <div class="porul en">
    <h3>Meaning &mdash; English</h3>
    <p>${esc(english[String(p.n)] || english[p.n] || '')}</p>
  </div>
  <footer class="pf"><span>${esc(C.siteName)}</span><span>Pasuram ${p.n} of 30</span></footer>
</section>`).join('\n');

/* ---------- the tick-off calendar ---------- */
const cal = `
<section class="page cal">
  <header class="ph"><span class="naal">Margazhi ${new Date(C.seasonStart + 'T00:00:00').getFullYear()}</span>
  <span class="date">${esc(pretty(C.seasonStart))} &ndash; ${esc(pretty(C.seasonEnd))}</span></header>
  <h2 class="caltitle">Thirty days &mdash; tick each morning</h2>
  <table class="grid">
    <thead><tr><th>Naal</th><th>Date</th><th>Pasuram begins</th><th>Done</th></tr></thead>
    <tbody>
      ${pasurams.map(p => `<tr>
        <td class="n">${p.n}</td>
        <td>${esc(pretty(p.date).replace(/^\w+ · /, ''))}</td>
        <td class="first">${esc(p.tl[0])}</td>
        <td class="box"></td>
      </tr>`).join('\n      ')}
    </tbody>
  </table>
  <p class="note">Thai pirakkum on ${esc(pretty(C.thaiDate))}.</p>
</section>`;

/* ---------- cover ---------- */
const cover = `
<section class="page cover">
  <p class="eyebrow">${esc(pretty(C.seasonStart))} &ndash; ${esc(pretty(C.seasonEnd))}</p>
  <h1>திருப்பாவை</h1>
  <p class="sub">Thiruppavai &middot; naal thorum</p>
  <p class="lede">Andal's thirty pasurams, one for each day of Margazhi.<br>
  Tamil lines, a Tanglish reading, and the meaning in plain Tanglish and English.</p>
  <p class="by">Tanglish reading and meanings by ${esc(C.authorName)}</p>
  ${C.siteUrl && !C.siteUrl.includes('example.com') ? `<p class="url">${esc(C.siteUrl)}</p>` : ''}
  <p class="pd">The Thiruppavai itself is Andal's and is in the public domain.<br>
  Tanglish spelling is a reading aid only; where it differs, the Tamil line is the authority.</p>
</section>`;

const html = `<!DOCTYPE html>
<html lang="ta"><head><meta charset="utf-8">
<title>${esc(C.siteName)} — 30-day printable booklet</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Tamil:wght@400;600;700&family=Gentium+Book+Plus:ital,wght@0,400;0,700;1,400&family=Karla:wght@400;500;700&display=swap" rel="stylesheet">
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Gentium Book Plus', Georgia, serif; color: #241a12; }

  .page {
    width: 210mm; height: 297mm; padding: 18mm 18mm 14mm;
    page-break-after: always; break-after: page;
    display: flex; flex-direction: column; position: relative;
    background: #fffdf8;
  }
  .page:last-child { page-break-after: auto; break-after: auto; }

  /* --- cover --- */
  .cover { align-items: center; justify-content: center; text-align: center; gap: 0; }
  .cover h1 { font-family: 'Noto Serif Tamil', serif; font-size: 58pt; margin: 6mm 0 2mm;
              font-weight: 700; color: #8a1c1c; line-height: 1.15; }
  .cover .sub { font-size: 17pt; letter-spacing: 0; color: #6b5a44; margin: 0 0 14mm; }
  .cover .eyebrow { font-family: Karla, sans-serif; font-size: 10pt; text-transform: uppercase;
                    color: #a07c3c; margin: 0; }
  .cover .lede { font-size: 13pt; line-height: 1.7; max-width: 120mm; margin: 0 0 18mm; }
  .cover .by { font-family: Karla, sans-serif; font-size: 11pt; color: #4a3a2a; margin: 0 0 24mm; }
  .cover .url { font-family: Karla, sans-serif; font-size: 11pt; color: #8a1c1c; margin: 0 0 10mm; }
  .cover .pd { font-size: 9.5pt; color: #7a6a58; line-height: 1.6; margin: auto 0 0; }

  /* --- verse pages --- */
  .ph { display: flex; justify-content: space-between; align-items: baseline;
        border-bottom: 1.5pt solid #8a1c1c; padding-bottom: 2.5mm; margin-bottom: 3mm; }
  .naal { font-family: Karla, sans-serif; font-weight: 700; font-size: 15pt; color: #8a1c1c; }
  .date { font-family: Karla, sans-serif; font-size: 10pt; color: #6b5a44; }
  .tag  { font-family: Karla, sans-serif; font-size: 10pt; color: #a07c3c;
          text-transform: uppercase; letter-spacing: 0.04em; margin: 0 0 5mm; }

  .verse { margin: 0 0 6mm; }
  .pair { margin: 0 0 3.6mm; }
  .ta { font-family: 'Noto Serif Tamil', serif; font-size: 14.5pt; line-height: 1.5;
        margin: 0; color: #241a12; }
  .tl { font-size: 11pt; line-height: 1.4; margin: 0.6mm 0 0; color: #7a5c2e; font-style: italic; }

  .porul { border-top: 0.5pt solid #e0d4bf; padding-top: 3.5mm; margin-top: auto; }
  .porul.en { margin-top: 4mm; }
  .porul h3 { font-family: Karla, sans-serif; font-size: 9.5pt; text-transform: uppercase;
              letter-spacing: 0.06em; color: #8a1c1c; margin: 0 0 1.5mm; font-weight: 700; }
  .porul p { font-size: 11pt; line-height: 1.6; margin: 0; }

  .pf { display: flex; justify-content: space-between; font-family: Karla, sans-serif;
        font-size: 8.5pt; color: #a89883; border-top: 0.5pt solid #e0d4bf;
        padding-top: 2.5mm; margin-top: 5mm; }

  /* --- calendar --- */
  .caltitle { font-family: Karla, sans-serif; font-size: 16pt; color: #8a1c1c; margin: 0 0 5mm; }
  .grid { width: 100%; border-collapse: collapse; font-size: 10pt; }
  .grid th { font-family: Karla, sans-serif; font-size: 9pt; text-transform: uppercase;
             letter-spacing: 0.05em; text-align: left; color: #8a1c1c;
             border-bottom: 1pt solid #8a1c1c; padding: 2mm 2mm; }
  .grid td { padding: 1.9mm 2mm; border-bottom: 0.5pt solid #ece2d0; }
  .grid .n { font-family: Karla, sans-serif; font-weight: 700; color: #8a1c1c; width: 12mm; }
  .grid .first { font-style: italic; color: #5a4733; }
  .grid .box { width: 14mm; }
  .grid .box::after { content: ''; display: block; width: 5mm; height: 5mm;
                      border: 0.8pt solid #b9a383; border-radius: 1pt; }
  .note { font-family: Karla, sans-serif; font-size: 9.5pt; color: #6b5a44; margin-top: 5mm; }
</style></head>
<body>
${cover}
${cal}
${pages}
</body></html>`;

const out = path.join(__dirname, 'product', 'booklet.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html, 'utf8');
console.log('wrote ' + out + '  (' + (pasurams.length + 2) + ' pages)');
console.log('\nNow make the PDF:\n');
console.log(`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \\
  --headless --disable-gpu --no-pdf-header-footer \\
  --print-to-pdf="${path.join(__dirname, 'product', 'thiruppavai-booklet.pdf')}" \\
  "file://${out}"`);
