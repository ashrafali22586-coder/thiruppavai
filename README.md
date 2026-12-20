# Thiruppavai Naal Thorum — static site

All 30 pasurams, one page per day of Margazhi, in Tamil + Tanglish + meaning.

```
config.js          <- the only file you normally edit (IDs, domain, dates)
data/pasurams.js   <- Tamil lines, Tanglish, porul, slug
data/english.js    <- English meaning per pasuram
src/style.css      <- the stylesheet
build.js           <- generates dist/
dist/              <- 41 generated files: upload these
```

Build:

```bash
node build.js
```

It prints which earning channels are on and which are off.

## Put it online (pick one, all free)

**Netlify — easiest, 2 minutes**
1. netlify.com → sign up → *Add new site* → *Deploy manually*
2. Drag the `dist` folder onto the page. It is live.
3. *Domain settings* → add your own domain when you buy one.

**GitHub Pages**
```bash
git init && git add -A && git commit -m "Thiruppavai site"
gh repo create thiruppavai --public --source=. --push
```
Then repo *Settings → Pages →* branch `main`, folder `/dist`.

**Render** — New → Static Site → connect the repo → publish directory `dist`, build command `node build.js`.

## A domain helps

A real domain (`thiruppavai.in`, `margazhipasuram.com`, ~₹700–1,200/year) matters for
two reasons: AdSense treats a subdomain of netlify.app as weak, and the SEO you build
stays yours. Buy it before you apply to AdSense, and set `siteUrl` in `config.js`
to it so the canonical tags and sitemap are right.

## Each new season

Margazhi starts on 16 December nearly every year. Next year:

```js
seasonStart: "2027-12-16",
seasonEnd:   "2028-01-14",
thaiDate:    "2028-01-15"
```

`node build.js` and re-upload. Every date on every page follows those three lines.

## Editing the verses

`data/pasurams.js` is plain JSON-ish. Fix a transliteration there, rebuild, re-upload.
Do not edit files in `dist/` — they are overwritten on every build.
