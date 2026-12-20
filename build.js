/* Thiruppavai static site builder.
   Run:  node build.js      Output: dist/
   Everything money-related comes from config.js. */
const fs = require('fs');
const path = require('path');
const C = require('./config.js');
const P = require('./data/pasurams.js');
const EN = require('./data/english.js');

const OUT = path.join(__dirname, 'dist');
const WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONL = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const attr = s => esc(s).replace(/"/g,'&quot;');
const parts = iso => {
  const a = iso.split('-').map(Number);
  const d = new Date(Date.UTC(a[0], a[1]-1, a[2]));
  return { wd: WD[d.getUTCDay()], dd: a[2], mon: MON[a[1]-1], monl: MONL[a[1]-1], yr: a[0] };
};
const fmt = iso => { const t = parts(iso); return `${t.dd} ${t.mon} ${t.yr}`; };
const fmtLong = iso => { const t = parts(iso); return `${t.wd}, ${t.dd} ${t.monl} ${t.yr}`; };
const pageOf = p => `pasuram-${p.n}-${p.slug}.html`;

/* ---------- shared chrome ---------- */

function head(o) {
  const canon = C.siteUrl.replace(/\/$/,'') + '/' + o.file;
  const ogImg = C.siteUrl.replace(/\/$/,'') + '/' + (o.image || 'og/og-default.png');
  return `<!DOCTYPE html>
<html lang="${o.lang || 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${attr(o.title)}</title>
<meta name="description" content="${attr(o.desc)}">
<link rel="canonical" href="${attr(canon)}">
<meta property="og:type" content="${o.file === 'index.html' ? 'website' : 'article'}">
<meta property="og:title" content="${attr(o.title)}">
<meta property="og:description" content="${attr(o.desc)}">
<meta property="og:url" content="${attr(canon)}">
<meta property="og:site_name" content="${attr(C.siteName)}">
<meta property="og:image" content="${attr(ogImg)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${attr(o.title)}">
<meta property="og:locale" content="ta_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${attr(ogImg)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Tamil:wght@400;600;700&family=Gentium+Book+Plus:ital,wght@0,400;0,700;1,400&family=Karla:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
${o.jsonld ? `<script type="application/ld+json">${JSON.stringify(o.jsonld)}</script>` : ''}
${C.adsenseClient ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${C.adsenseClient}" crossorigin="anonymous"></script>` : ''}
${C.gaId ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${C.gaId}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${C.gaId}');</script>` : ''}
</head>
<body data-view="both">`;
}

function nav(active) {
  const links = [
    ['index.html','Naal thorum'],
    ['calendar.html','Calendar'],
    ['printables.html','Printable PDF'],
    ['resources.html','Books &amp; pooja'],
    ['about.html','About']
  ];
  return `<nav class="nav"><div class="wrap">
<a class="brand" href="index.html">திருப்பாவை <span>&middot; naal thorum</span></a>
${links.map(([h,t]) => `<a class="lnk" href="${h}"${h===active?' aria-current="page"':''}>${t}</a>`).join('\n')}
</div></nav>`;
}

function adRail(slot, where) {
  if (C.adsenseClient && slot) {
    return `<div class="adrail"><ins class="adsbygoogle" style="display:block"
 data-ad-client="${C.adsenseClient}" data-ad-slot="${slot}"
 data-ad-format="auto" data-full-width-responsive="true"></ins>
<script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`;
  }
  return `<div class="adrail"><div class="ph">Ad slot &mdash; ${where}.<br>
Fill <code>adsenseClient</code> and <code>adSlot${where === 'in-article' ? 'Inline' : where === 'above the footer' ? 'Footer' : 'Top'}</code> in <code>config.js</code>, then rebuild.</div></div>`;
}

function offerBlock() {
  // Three states, in order of preference:
  //   productUrl set  -> a real checkout (Razorpay, Gumroad) handles payment and delivery
  //   upiId set       -> buy.html: pay by UPI, the booklet is sent by hand
  //   neither         -> nothing to sell yet
  const buy = C.productUrl
    ? `<a class="btn gold" href="${attr(C.productUrl)}" rel="noopener">Download for ${esc(C.productPrice)}</a>`
    : C.upiId
      ? `<a class="btn gold" href="buy.html">Get the booklet &mdash; ${esc(C.productPrice)}</a>`
      : `<span class="btn gold" aria-disabled="true">Set <code>productUrl</code> in config.js</span>`;
  return `<section class="offer" id="printable">
<p class="eyebrow">Printable</p>
<h2>The 30-day Margazhi booklet (PDF)</h2>
<p>A print-ready A4 booklet of all thirty pasurams &mdash; Tamil, Tanglish and meaning &mdash; with the date of each day already filled in, so it can sit near the pooja shelf without a phone.</p>
<ul>
<li>30 pages, one pasuram each, large readable Tamil type</li>
<li>Tanglish line under every Tamil line</li>
<li>Meaning in simple Tanglish and in English</li>
<li>A one-page 16 Dec &ndash; 14 Jan wall calendar to tick off</li>
</ul>
${buy}
</section>`;
}

function donateBlock() {
  if (!C.upiId) return '';
  return `<section class="signup"><h2>Support this site</h2>
<p>If reading here helped your Margazhi, you can send anything you like by UPI. It keeps the domain and hosting paid.</p>
<p><strong>UPI ID: ${esc(C.upiId)}</strong><br>
<a href="upi://pay?pa=${encodeURIComponent(C.upiId)}&amp;pn=${encodeURIComponent(C.upiName)}&amp;cu=INR">Open a UPI app</a>
&mdash; or copy the ID above into GPay, PhonePe or Paytm.</p></section>`;
}

function newsletterBlock() {
  if (!C.newsletterEndpoint) {
    return `<section class="signup"><h2>Get each morning's pasuram by email</h2>
<p>Set <code>newsletterEndpoint</code> in <code>config.js</code> (a free Formspree or Buttondown form) and this sign-up goes live. The list is the one asset that carries from this Margazhi to the next.</p></section>`;
  }
  return `<section class="signup"><h2>Get each morning's pasuram by email</h2>
<p>One mail a day through Margazhi &mdash; the pasuram, the Tanglish reading and the meaning. Nothing else, and you can leave any time.</p>
<form id="subscribe" action="${attr(C.newsletterEndpoint)}" method="post">
<label class="sr-only" for="email">Email address</label>
<input id="email" name="email" type="email" required autocomplete="email" placeholder="your@email.com">
<button class="btn" type="submit">Send me the daily pasuram</button>
</form>
<p class="msg" id="submsg" hidden>Thank you &mdash; check your inbox to confirm.</p>
</section>`;
}

function foot() {
  const social = [
    C.youtubeUrl ? `<a href="${attr(C.youtubeUrl)}" rel="noopener">YouTube</a>` : '',
    C.instagramUrl ? `<a href="${attr(C.instagramUrl)}" rel="noopener">Instagram</a>` : ''
  ].filter(Boolean).join('');
  return `<footer class="foot"><div class="wrap">
<div class="links">
<a href="index.html">Naal thorum</a><a href="calendar.html">Calendar</a>
<a href="printables.html">Printable PDF</a><a href="resources.html">Books &amp; pooja</a>
<a href="about.html">About</a><a href="disclosure.html">Affiliate disclosure</a>
<a href="privacy.html">Privacy</a>${social}
</div>
<p>The Thiruppavai itself is ${'\u0b86'}ndal's, and is in the public domain. The Tanglish reading, the meanings and this site were put together by ${esc(C.authorName)}.
${C.contactEmail ? `Write to <a href="mailto:${attr(C.contactEmail)}">${esc(C.contactEmail)}</a>.` : ''}</p>
<p>Tanglish spelling is only a reading aid; pronunciation shifts from place to place. Where the two differ, the Tamil line is the authority.</p>
</div></footer>
<script src="app.js"></script>
</body>
</html>`;
}

const viewToggle = `<div class="tools">
<div class="seg" role="group" aria-label="Which script to show">
<button type="button" data-view="both" aria-pressed="true">Both</button>
<button type="button" data-view="ta" aria-pressed="false">தமிழ்</button>
<button type="button" data-view="tl" aria-pressed="false">Tanglish</button>
</div>
<button class="btn ghost" type="button" id="goToday">Today's pasuram</button>
</div>`;

function verseBlocks(p, withEnglish) {
  return `<div class="block v-ta"><h3>தமிழ்</h3><div class="verse">${p.ta.map(l=>`<p>${esc(l)}</p>`).join('')}</div></div>
<div class="block v-tl"><h3>Tanglish &mdash; how to read it</h3><div class="verse">${p.tl.map(l=>`<p>${esc(l)}</p>`).join('')}</div></div>
<div class="block prose"><h3>Porul (Tanglish)</h3><p>${esc(p.porul)}</p></div>${
withEnglish ? `\n<div class="block prose"><h3>Meaning in English</h3><p>${esc(EN[p.n])}</p></div>` : ''}`;
}

/* ---------- pages ---------- */

function homePage() {
  const strip = P.map(p => {
    const t = parts(p.date);
    return `<a class="chip" href="${pageOf(p)}" data-date="${p.date}">${t.dd} ${t.mon}<b>${p.n}</b></a>`;
  }).join('');

  const days = P.map(p => {
    const t = parts(p.date);
    return `<article class="day" id="naal-${p.n}" data-date="${p.date}">
<div class="head"><span class="naal">Margazhi ${p.n}</span>
<span class="cal">${t.wd} &middot; ${t.dd} ${t.mon} ${t.yr} &middot; Pasuram ${p.n}</span></div>
<p class="tag">${esc(p.tag)}</p>
${verseBlocks(p, false)}
<p style="margin:16px 0 0"><a href="${pageOf(p)}">Full page for pasuram ${p.n}, with the English meaning &rarr;</a></p>
</article>`;
  });

  // ad after pasuram 5, 15 and 25
  [25, 15, 5].forEach(n => days.splice(n, 0, adRail(C.adSlotInline, 'in-article')));

  return head({
    file: 'index.html', lang: 'ta',
    title: 'Thiruppavai 30 Pasurams — Tamil, Tanglish and Meaning, Day by Day',
    desc: `All 30 Thiruppavai pasurams of Andal, one for each day of Margazhi from ${fmt(C.seasonStart)} to ${fmt(C.seasonEnd)}. Tamil lyrics, Tanglish reading and the meaning in simple Tanglish and English.`,
    jsonld: {
      '@context':'https://schema.org','@type':'Book',
      name:'Thiruppavai', alternateName:'திருப்பாவை',
      author:{'@type':'Person',name:'Andal',alternateName:'Kodhai'},
      inLanguage:'ta', numberOfPages:30, genre:'Devotional poetry',
      about:'Thirty Tamil pasurams sung in the month of Margazhi'
    }
  })
+ nav('index.html')
+ `<div class="wrap">
<header class="hero">
<p class="eyebrow">Margazhi ${fmt(C.seasonStart)} &ndash; ${fmt(C.seasonEnd)}</p>
<h1>திருப்பாவை</h1>
<p class="sub">Thiruppavai &middot; naal thorum</p>
<p>Andal's thirty pasurams, laid out one to a day for the whole of Margazhi. Every day carries the Tamil lines, a Tanglish reading version, and the meaning in plain Tanglish.</p>
<p>Margazhi 1 falls on <strong>${fmtLong(C.seasonStart)}</strong> and Margazhi 30 on <strong>${fmtLong(C.seasonEnd)}</strong>. Thai pirakkum on ${fmt(C.thaiDate)}.</p>
</header>
<div id="todayPanel"></div>
${viewToggle}
<nav class="strip" aria-label="The thirty days">${strip}</nav>
${adRail(C.adSlotTop, 'under the navigation')}
<main id="days">
${days.join('\n')}
</main>
${offerBlock()}
${newsletterBlock()}
${donateBlock()}
${adRail(C.adSlotFooter, 'above the footer')}
</div>`
+ foot();
}

function pasuramPage(p, i) {
  const prev = P[i-1], next = P[i+1];
  const t = parts(p.date);
  const firstLine = p.tl[0];
  return head({
    file: pageOf(p), lang: 'en',
    image: `og/og-${String(p.n).padStart(2, '0')}.png`,
    title: `Thiruppavai Pasuram ${p.n} — ${firstLine} | Tamil Lyrics, Tanglish & Meaning`,
    desc: `Pasuram ${p.n} of Thiruppavai, sung on Margazhi ${p.n} (${fmt(p.date)}): "${firstLine}". Tamil lyrics, Tanglish reading and the meaning in Tanglish and English.`,
    jsonld: {
      '@context':'https://schema.org','@type':'CreativeWork',
      name:`Thiruppavai Pasuram ${p.n}`,
      alternativeHeadline:firstLine,
      author:{'@type':'Person',name:'Andal'},
      inLanguage:'ta', isPartOf:{'@type':'Book',name:'Thiruppavai'},
      position:p.n, text:p.ta.join(' '), description:EN[p.n]
    }
  })
+ nav('')
+ `<div class="wrap">
<header class="hero">
<p class="eyebrow">Margazhi ${p.n} &middot; ${fmtLong(p.date)}</p>
<h1>Pasuram ${p.n}</h1>
<p class="sub">${esc(firstLine)}</p>
<p>${esc(p.tag)} &mdash; the ${p.n}${p.n===1?'st':p.n===2?'nd':p.n===3?'rd':'th'} of Andal's thirty pasurams, sung on the ${p.n}${p.n===1?'st':p.n===2?'nd':p.n===3?'rd':'th'} day of Margazhi, ${t.wd} ${t.dd} ${t.monl} ${t.yr}.</p>
</header>
${viewToggle}
${adRail(C.adSlotTop, 'under the navigation')}
<article class="day">
${verseBlocks(p, true)}
</article>
<nav class="prevnext">
${prev ? `<a href="${pageOf(prev)}">&larr; Pasuram ${prev.n}</a>` : '<span></span>'}
<a href="index.html">All thirty days</a>
${next ? `<a href="${pageOf(next)}">Pasuram ${next.n} &rarr;</a>` : '<span></span>'}
</nav>
${adRail(C.adSlotInline, 'in-article')}
${offerBlock()}
${newsletterBlock()}
${donateBlock()}
</div>`
+ foot();
}

function calendarPage() {
  const rows = P.map(p => {
    const t = parts(p.date);
    return `<tr data-date="${p.date}"><td>${p.n}</td><td>${t.wd}</td><td>${t.dd} ${t.mon} ${t.yr}</td>
<td class="ta">${esc(p.ta[0])}</td><td><a href="${pageOf(p)}">Read</a></td></tr>`;
  }).join('\n');
  return head({
    file:'calendar.html', lang:'en',
    title:`Thiruppavai Calendar ${parts(C.seasonStart).yr}–${parts(C.seasonEnd).yr} — Which Pasuram on Which Date`,
    desc:`The Margazhi calendar for this season: which Thiruppavai pasuram is sung on each day from ${fmt(C.seasonStart)} to ${fmt(C.seasonEnd)}, with the first line of each.`
  })
+ nav('calendar.html')
+ `<div class="wrap">
<header class="hero">
<p class="eyebrow">Margazhi calendar</p>
<h1>Which pasuram on which date</h1>
<p>Margazhi 1 is ${fmtLong(C.seasonStart)} and Margazhi 30 is ${fmtLong(C.seasonEnd)}. Thai pirakkum on ${fmtLong(C.thaiDate)} &mdash; the vow is complete by then.</p>
</header>
${adRail(C.adSlotTop, 'under the navigation')}
<div class="tblwrap"><table class="tbl">
<thead><tr><th>Naal</th><th>Day</th><th>Date</th><th>First line</th><th></th></tr></thead>
<tbody>${rows}</tbody>
</table></div>
<p class="note">Margazhi starts on 16 December almost every year, so this table shifts by only a day or two each season. To rebuild it for next year, change <code>seasonStart</code> in <code>config.js</code> and run <code>node build.js</code>.</p>
${offerBlock()}
${adRail(C.adSlotFooter, 'above the footer')}
</div>`
+ foot();
}

function resourcesPage() {
  const tag = C.amazonTag;
  const link = q => `https://www.amazon.in/s?k=${encodeURIComponent(q)}${tag ? '&tag=' + encodeURIComponent(tag) : ''}`;
  const items = [
    ['Thiruppavai with commentary', 'A printed Tamil edition with the traditional urai, for reading beside the verses here.', 'thiruppavai book tamil'],
    ['Andal Thiruppavai in English', 'Translations and commentaries for anyone reading the verses in English.', 'andal thiruppavai english translation'],
    ['Kuthu vilakku (standing lamp)', 'The lamp lit at dawn through Margazhi, named in pasuram 19 and asked for in pasuram 26.', 'kuthu vilakku brass'],
    ['Kolam maa / kolapodi', 'For the morning kolam at the doorstep, the one marker of Margazhi you see down the whole street.', 'kolam powder maakolam'],
    ['Sandalwood and sambrani', 'The incense of pasuram 9, where the house is fragrant while the girl still sleeps.', 'sambrani cups dhoop'],
    ['Andal idol or framed picture', 'For the pooja shelf, with the garland she is always shown wearing.', 'andal idol photo frame']
  ];
  return head({
    file:'resources.html', lang:'en',
    title:'Thiruppavai Books, Lamps and Margazhi Pooja Things',
    desc:'Printed Thiruppavai editions, kuthu vilakku lamps, kolam powder and other things used through Margazhi, with links to buy.'
  })
+ nav('resources.html')
+ `<div class="wrap">
<header class="hero">
<p class="eyebrow">Books &amp; pooja</p>
<h1>What people use through Margazhi</h1>
<p>The verses here are free and always will be. These are the printed books and pooja things people ask about &mdash; the links go to Amazon India${tag ? ', and this site earns a small commission on anything bought through them, at no extra cost to you' : ''}.</p>
</header>
${adRail(C.adSlotTop, 'under the navigation')}
<div class="shop">
${items.map(([h,p,q]) => `<div class="item"><h3>${esc(h)}</h3><p>${esc(p)}</p>
<a href="${attr(link(q))}" rel="sponsored nofollow noopener">See on Amazon.in</a></div>`).join('\n')}
</div>
${tag ? `<p class="note">As an Amazon Associate this site earns from qualifying purchases. See the <a href="disclosure.html">full disclosure</a>.</p>`
      : `<p class="note">Set <code>amazonTag</code> in <code>config.js</code> to turn these into earning links. Until then they are plain Amazon searches and bring in nothing.</p>`}
${offerBlock()}
${adRail(C.adSlotFooter, 'above the footer')}
</div>`
+ foot();
}

function printablesPage() {
  return head({
    file:'printables.html', lang:'en',
    title:'Thiruppavai 30-Day Printable PDF Booklet — Tamil, Tanglish and Meaning',
    desc:'A print-ready booklet of all thirty Thiruppavai pasurams with Tanglish reading, meaning and a Margazhi wall calendar.'
  })
+ nav('printables.html')
+ `<div class="wrap">
<header class="hero">
<p class="eyebrow">Printable</p>
<h1>Print it and keep it by the lamp</h1>
<p>Plenty of people would rather not hold a phone while reading at dawn. The booklet is the same thirty pasurams, set for A4 paper, with the date of every day already printed on it.</p>
</header>
${offerBlock()}
<h2 class="sec">What is inside</h2>
<p>Thirty pages, one pasuram to a page, in this order:</p>
<div class="tblwrap"><table class="tbl">
<thead><tr><th>Page</th><th>Holds</th></tr></thead><tbody>
<tr><td>Cover</td><td>The Margazhi dates for this season, and a line for the household's name</td></tr>
<tr><td>1</td><td>Wall calendar, 16 Dec to 14 Jan, a box to tick for each day</td></tr>
<tr><td>2&ndash;31</td><td>One pasuram each: Tamil in large type, Tanglish under it, porul below</td></tr>
<tr><td>32</td><td>The thirty first lines on one page, for anyone who already knows them</td></tr>
</tbody></table></div>
<p class="note">The file is built by <code>node make-booklet.js</code>, which writes it to <code>product/</code>, outside the published site. To sell it through a real checkout instead, upload it to Razorpay Payment Pages or Gumroad and paste the buy link into <code>productUrl</code> in <code>config.js</code>.</p>
${newsletterBlock()}
${adRail(C.adSlotFooter, 'above the footer')}
</div>`
+ foot();
}

function buyPage() {
  const amount = String(C.productPrice).replace(/[^0-9.]/g, '') || '49';
  const note = 'Thiruppavai booklet';
  const deepLink = `upi://pay?pa=${encodeURIComponent(C.upiId)}&amp;pn=${encodeURIComponent(C.upiName)}`
    + `&amp;am=${amount}&amp;cu=INR&amp;tn=${encodeURIComponent(note)}`;
  const mailto = C.contactEmail
    ? `mailto:${attr(C.contactEmail)}?subject=${encodeURIComponent('Thiruppavai booklet')}`
      + `&amp;body=${encodeURIComponent('I have paid ' + C.productPrice + ' by UPI.\n\nUPI reference number: \n\nPlease send the booklet to this address.')}`
    : '';

  return head({
    file:'buy.html', lang:'en',
    title:`The Thiruppavai 30-Day Booklet (PDF) — ${C.productPrice}`,
    desc:'A print-ready booklet of all thirty Thiruppavai pasurams with Tanglish reading, meaning and a Margazhi wall calendar.'
  })
+ nav('printables.html')
+ `<div class="wrap">
<header class="hero">
<p class="eyebrow">The booklet</p>
<h1>Get the 30-day booklet</h1>
<p>Thirty-two A4 pages &mdash; every pasuram in large Tamil type, the Tanglish reading under each line, and the meaning in Tanglish and English. Print it once and it sits by the lamp for the whole of Margazhi.</p>
</header>

<section class="offer">
<p class="eyebrow">Two steps</p>
<h2>1. Send ${esc(C.productPrice)} by UPI</h2>
<p><strong>UPI ID: ${esc(C.upiId)}</strong><br>
<a href="${deepLink}">Open your UPI app with the amount filled in</a> &mdash; or copy the ID into GPay, PhonePe or Paytm and send ${esc(C.productPrice)}.</p>

<h2>2. Mail the reference number</h2>
${C.contactEmail
  ? `<p>Send the UPI reference number to <a href="${attr(C.contactEmail ? 'mailto:' + C.contactEmail : '#')}">${esc(C.contactEmail)}</a> and the PDF comes back to that address. <a class="btn gold" href="${mailto}">Write the mail</a></p>`
  : `<p>Add a <code>contactEmail</code> in config.js so buyers know where to write.</p>`}
<p class="note">This is sent by hand, usually the same evening and always within a day. It is not an automatic download &mdash; if you would rather not wait, every verse and meaning on this site is free to read and always will be.</p>
</section>

<h2 class="sec">What is inside</h2>
<div class="tblwrap"><table class="tbl">
<thead><tr><th>Page</th><th>Holds</th></tr></thead><tbody>
<tr><td>Cover</td><td>The Margazhi dates for this season</td></tr>
<tr><td>1</td><td>Wall calendar, ${esc(C.seasonStart.split('-').reverse().slice(0,2).join('/'))} onward, a box to tick each day</td></tr>
<tr><td>2&ndash;31</td><td>One pasuram each: Tamil in large type, Tanglish under it, porul below</td></tr>
</tbody></table></div>

<h2 class="sec">Honest notes</h2>
<ul>
<li>The Thiruppavai is Andal's and is in the public domain. What is sold here is the typesetting, the Tanglish reading and the meanings &mdash; not the verses, which nobody can own.</li>
<li>The same thirty pasurams are free on this site. The booklet is for people who would rather hold paper at dawn than a phone.</li>
<li>If the file does not reach you, write again and it will be re-sent or the money returned.</li>
</ul>

${newsletterBlock()}
${adRail(C.adSlotFooter, 'above the footer')}
</div>`
+ foot();
}

function subscribedPage() {
  return head({
    file:'subscribed.html', lang:'en',
    title:'Almost there — confirm your email',
    desc:'One more step: confirm your email address to get the daily Thiruppavai pasuram through Margazhi.'
  })
+ nav('')
+ `<div class="wrap">
<header class="hero">
<p class="eyebrow">One more step</p>
<h1>Check your inbox</h1>
<p>A confirmation mail is on its way. Open it and click the link inside &mdash; until you do, you are not on the list yet.</p>
<p>If it is not there in a few minutes, look in Promotions or Spam. Marking it "not spam" helps the daily pasuram reach you each morning.</p>
</header>

<section class="offer">
<p class="eyebrow">While you wait</p>
<h2>Today's pasuram is already here</h2>
<p>Every one of the thirty pasurams is on the site now &mdash; Tamil, the Tanglish reading and the meaning. Nothing is held back for subscribers.</p>
<a class="btn gold" href="index.html">Go to today's pasuram</a>
</section>

<h2 class="sec">What arrives</h2>
<ul>
<li>One mail each morning through Margazhi, with that day's pasuram.</li>
<li>The Tamil lines, the Tanglish reading and the porul &mdash; the same as the site.</li>
<li>Nothing else. Every mail carries an unsubscribe link, and leaving takes one click.</li>
</ul>
${donateBlock()}
</div>`
+ foot();
}

function aboutPage() {
  return head({
    file:'about.html', lang:'en',
    title:'About Andal and the Thiruppavai',
    desc:'Who Andal was, what the Thiruppavai is, why it is sung through Margazhi, and who made this site.'
  })
+ nav('about.html')
+ `<div class="wrap">
<header class="hero">
<p class="eyebrow">About</p>
<h1>Andal and the Thiruppavai</h1>
</header>
<div class="prose" style="max-width:38em">
<p>Kodhai &mdash; known as Andal &mdash; was the daughter of Periyazhvar of Srivillipuththoor, and the only woman among the twelve Azhvars. The Thiruppavai is her garland of thirty Tamil verses, sung in the month of Margazhi.</p>
<p>The verses tell one continuous story. The first five set out the vow: who is being sung, and the rules the girls keep while they sing. The next ten go from house to house in the morning dark, waking one sleeping girl after another. Then the gates of Nandagopa's house are opened, and the household inside &mdash; Nandagopa, Yasoda, Baladeva, and Krishna with Nappinnai beside him &mdash; is woken in turn. The last verses ask for the <em>parai</em>, and the asking changes: at first it is a drum and ornaments and milk-rice, and by pasuram 29 it is to be bound to him through seven times seven births and to want nothing else.</p>
<p>Margazhi runs from about 16 December to about 14 January. Through it, in Vaishnava temples and in a great many houses, one pasuram is read each morning before sunrise. That is how this site is arranged: thirty days, thirty pages.</p>
<h2 class="sec">About the text here</h2>
<p>The Tamil verses are Andal's and are in the public domain. The Tanglish lines are a reading aid, written out so that someone who speaks Tamil but does not read the script can still follow along aloud. Pronunciation differs from place to place and from family to family; where the Tanglish and the Tamil disagree, the Tamil is right.</p>
<p>The Tanglish meanings are deliberately plain and spoken, not literary. The English meanings are short prose, not translations of the poetry.</p>
<h2 class="sec">Who made this</h2>
<p>${esc(C.authorName)} built this site.${C.contactEmail ? ` Corrections to the Tamil or the transliteration are welcome at <a href="mailto:${attr(C.contactEmail)}">${esc(C.contactEmail)}</a> &mdash; they are read and fixed.` : ' Add a contact email to <code>config.js</code> so readers can send corrections.'}</p>
<p>How the site pays for itself is set out on the <a href="disclosure.html">disclosure page</a>, and what it does with visitor data on the <a href="privacy.html">privacy page</a>.</p>
</div>
${newsletterBlock()}
${adRail(C.adSlotFooter, 'above the footer')}
</div>`
+ foot();
}

function disclosurePage() {
  return head({ file:'disclosure.html', lang:'en',
    title:'How this site earns', desc:'Affiliate links, advertising and paid downloads on this site, stated plainly.' })
+ nav('')
+ `<div class="wrap"><header class="hero"><h1>How this site earns</h1></header>
<div class="prose" style="max-width:38em">
<p>All thirty pasurams, the Tanglish readings and the meanings are free, and there is nothing behind a login or a paywall.</p>
<p><strong>Advertising.</strong> ${C.adsenseClient ? 'This site shows ads through Google AdSense. Google and its partners may use cookies to choose which ads you see; the privacy page explains how to turn that off.' : 'This site does not currently show ads.'}</p>
<p><strong>Affiliate links.</strong> ${C.amazonTag ? 'Links on the Books and pooja page go to Amazon India through the Amazon Associates programme. If you buy something after following one, this site earns a small commission and you pay exactly the same price. Nothing is recommended because it pays more; the lamps, kolam powder and books listed are the things actually used through Margazhi.' : 'There are no affiliate links on this site at present.'}</p>
<p><strong>Paid download.</strong> ${C.productUrl ? `The printable booklet is sold for ${esc(C.productPrice)}. It contains the same verses that are free on the site, set out for paper.` : 'The printable booklet is not yet on sale.'}</p>
<p><strong>Donations.</strong> ${C.upiId ? 'Readers can send a voluntary UPI payment. Nothing on the site changes whether or not you do.' : 'No donations are collected.'}</p>
</div></div>` + foot();
}

function privacyPage() {
  return head({ file:'privacy.html', lang:'en',
    title:'Privacy policy', desc:'What this site collects, what it does not, and how to opt out of personalised advertising.' })
+ nav('')
+ `<div class="wrap"><header class="hero"><h1>Privacy policy</h1>
<p>Last updated ${fmt(C.seasonStart)}.</p></header>
<div class="prose" style="max-width:38em">
<p>This site is a set of static pages. It has no login, no user accounts and no comment section, and it does not ask for your name, address or phone number.</p>
<h2 class="sec">What is stored in your own browser</h2>
<p>Your choice of script (Tamil, Tanglish or both) and text size are kept in your browser's local storage so the page opens the way you left it. That never leaves your device and is not visible to this site's owner. Clearing your browser data removes it.</p>
<h2 class="sec">Analytics</h2>
<p>${C.gaId ? 'Google Analytics records which pages are visited, roughly where visitors are and which site they arrived from. It does not tell the owner who you are.' : 'No analytics are running on this site.'}</p>
<h2 class="sec">Advertising</h2>
<p>${C.adsenseClient ? `Ads are served by Google AdSense. Google, as a third-party vendor, uses cookies to serve ads based on your prior visits to this and other sites. You can turn off personalised advertising at <a href="https://www.google.com/settings/ads" rel="noopener">google.com/settings/ads</a>, and opt out of other vendors at <a href="https://www.aboutads.info/choices/" rel="noopener">aboutads.info/choices</a>.` : 'No advertising cookies are set, because no ads are shown.'}</p>
<h2 class="sec">Email</h2>
<p>${C.newsletterEndpoint ? 'If you sign up for the daily pasuram, your email address is stored by the form provider for that purpose only. It is not sold or passed on, and every mail carries an unsubscribe link.' : 'No email addresses are collected.'}</p>
<h2 class="sec">Children</h2>
<p>Nothing here is directed at children under 13, and no information is knowingly collected from them.</p>
<h2 class="sec">Contact</h2>
<p>${C.contactEmail ? `Questions about this policy: <a href="mailto:${attr(C.contactEmail)}">${esc(C.contactEmail)}</a>.` : 'Add a contact email in <code>config.js</code>; AdSense requires a reachable address.'}</p>
</div></div>` + foot();
}

const appJs = `/* view toggle, text size, today's panel */
(function(){
  var W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function todayISO(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  var now=todayISO();

  var btns=[].slice.call(document.querySelectorAll('.seg button'));
  function setView(v,save){
    document.body.setAttribute('data-view',v);
    btns.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.view===v));});
    if(save){try{localStorage.setItem('tp-view',v);}catch(e){}}
  }
  btns.forEach(function(b){b.addEventListener('click',function(){setView(b.dataset.view,true);});});
  try{var sv=localStorage.getItem('tp-view');if(sv==='ta'||sv==='tl'||sv==='both')setView(sv,false);}catch(e){}

  // mark today wherever a date is on the page
  [].forEach.call(document.querySelectorAll('[data-date]'),function(el){
    if(el.getAttribute('data-date')===now){
      el.classList.add('is-today');
      if(el.classList.contains('day')&&!el.querySelector('.flag')){
        var f=document.createElement('span');f.className='flag';f.textContent='Today';
        var h=el.querySelector('.head');if(h)h.appendChild(f);
      }
    }
  });

  // today's panel on the home page
  var panel=document.getElementById('todayPanel');
  if(panel){
    var card=document.querySelector('.day[data-date="'+now+'"]');
    if(card){
      var ta=card.querySelector('.v-ta .verse p');
      var tl=card.querySelector('.v-tl .verse p');
      var d=new Date(now+'T00:00:00');
      panel.innerHTML='<section class="today-panel"><p class="when">'+W[d.getDay()]+', '+d.getDate()+' '+M[d.getMonth()]+
        ' &middot; Margazhi '+card.id.split('-')[1]+'</p><h2>'+(ta?ta.textContent:'')+'</h2>'+
        '<p class="tl">'+(tl?tl.textContent:'')+'</p>'+
        '<a class="btn" href="#'+card.id+'">Read today\\'s pasuram</a></section>';
    }
  }
  var go=document.getElementById('goToday');
  if(go) go.addEventListener('click',function(){
    var el=document.querySelector('[data-date="'+now+'"]');
    if(el) el.scrollIntoView({block:'start',behavior:'smooth'});
    else console.log('Today is outside Margazhi');
  });

  // newsletter: show thanks without leaving the page
  var f=document.getElementById('subscribe');
  if(f) f.addEventListener('submit',function(e){
    e.preventDefault();
    fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}})
      .then(function(){f.reset();var m=document.getElementById('submsg');if(m)m.hidden=false;})
      .catch(function(){f.submit();});
  });
})();`;

function sitemap() {
  const files = ['index.html','calendar.html','printables.html','resources.html','about.html','disclosure.html','privacy.html']
    .concat((C.upiId || C.productUrl) ? ['buy.html'] : [])
    .concat(P.map(pageOf));
  const base = C.siteUrl.replace(/\/$/,'');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${files.map(f => `<url><loc>${base}/${f}</loc><changefreq>yearly</changefreq><priority>${f==='index.html'?'1.0':'0.8'}</priority></url>`).join('\n')}
</urlset>`;
}

/* ---------- write ---------- */
fs.mkdirSync(OUT, { recursive: true });
const write = (f, s) => { fs.writeFileSync(path.join(OUT, f), s); return f; };

const written = [];
written.push(write('index.html', homePage()));
P.forEach((p, i) => written.push(write(pageOf(p), pasuramPage(p, i))));
written.push(write('calendar.html', calendarPage()));
written.push(write('resources.html', resourcesPage()));
written.push(write('printables.html', printablesPage()));
if (C.upiId || C.productUrl) written.push(write('buy.html', buyPage()));
if (C.newsletterEndpoint) written.push(write('subscribed.html', subscribedPage()));
written.push(write('about.html', aboutPage()));
written.push(write('disclosure.html', disclosurePage()));
written.push(write('privacy.html', privacyPage()));
written.push(write('app.js', appJs));
written.push(write('style.css', fs.readFileSync(path.join(__dirname,'src','style.css'),'utf8')));
written.push(write('sitemap.xml', sitemap()));
written.push(write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${C.siteUrl.replace(/\/$/,'')}/sitemap.xml\n`));

console.log('Built ' + written.length + ' files into dist/');
const money = [
  ['AdSense', C.adsenseClient], ['Amazon affiliate', C.amazonTag],
  ['Paid PDF', C.productUrl], ['UPI donations', C.upiId],
  ['Email list', C.newsletterEndpoint], ['Analytics', C.gaId]
];
money.forEach(([name, v]) => console.log((v ? '  on   ' : '  off  ') + name));
