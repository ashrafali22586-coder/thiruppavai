# Making money from this site — what is realistic

Read this before spending money on it. The honest summary first.

**Last updated 20 December 2026, the day the site went live.**

## Where things stand right now

| Channel | State | Earns this season? |
|---|---|---|
| Site live, 34 pages | ✅ `https://ashrafali22586-coder.github.io/thiruppavai/` | — |
| Link previews (og:image) | ✅ every page, own card per pasuram | indirectly, a lot |
| UPI donations | ✅ `dhaaranikg0511-3@okaxis` | a little |
| Printable PDF, sold by UPI | ✅ `buy.html`, delivered by hand | **yes, the most** |
| Email list (Buttondown) | ✅ `thiruppavai`, confirmed | not this season — that's the point |
| Contact email | ✅ on About, Privacy, footer | AdSense requirement |
| AdSense | ⬜ not applied | realistically no |
| Amazon affiliate | ⬜ deliberately not joined | no |
| Custom domain | ⬜ not bought | — |
| Analytics | ⬜ `gaId` empty | — |

Everything above is switched on from one file: `config.js`. Fill a line, run
`node build.js`, commit, and `git subtree push --prefix dist origin gh-pages`.

## The shape of the problem

This is **seasonal** content. Searches for "thiruppavai pasuram lyrics" are near zero for
ten months, then spike hard from mid-December to mid-January. So:

- Traffic is concentrated in ~30 days a year.
- A brand new site is not indexed by Google for roughly 2–8 weeks.
- The site went live on **20 December 2026, with Margazhi already 5 days in.** This
  season's search traffic was never reachable.

So treat this season and next season as two different jobs:

| | This season (now → 14 Jan) | Next season (Dec 2027) |
|---|---|---|
| Traffic from | WhatsApp, Instagram, Facebook groups | Google search |
| Realistic visitors | a few hundred to a few thousand | tens of thousands if the SEO work is done |
| Realistic earnings | ₹0 – ₹2,000 | ₹5,000 – ₹40,000 |
| Job to do | share it, collect emails | let Google index and age the 30 pages |

The 30 separate pasuram pages are the actual asset. They have a full year to be crawled,
aged and ranked before the next Margazhi. That is where the money is, not in this month.

## The five channels, with real numbers

### 1. The printable PDF — the best money per visitor
- Built by `node make-booklet.js` → `product/thiruppavai-booklet.pdf`, 32 A4 pages.
  `product/` is gitignored, so the paid file never reaches the public site. Keep it that way.
- Sold right now **without any payment gateway**: `buy.html` asks the buyer to send ₹49
  to the UPI ID, then mail the reference number. You reply with the PDF by hand.
- ₹49 × 1% of 5,000 visitors ≈ ₹2,450, with no inventory.
- The manual step is the cost. Past about ten sales, do the Razorpay KYC and put the
  checkout link in `productUrl` — `buy.html` then unlinks itself automatically.

### 2. The email list — the compounding one
- Buttondown, username `thiruppavai`, endpoint already in `config.js`.
- Everything else dies on 15 January. An email list does not.
- Free tier is **100 subscribers**. After that it is about ₹800/month for 1,000.
  Do not pay monthly — pay only in the month you actually send, i.e. next December.
- 2,000 subscribers collected this Margazhi are 2,000 people you can reach on
  16 December 2027 without Google and without ads.
- **If you do only one thing from this file, protect this one.**

### 3. UPI donations — small but immediate
- Live on every page. Devotional audiences do give. Expect ₹0–500 this season.

### 4. Display ads (AdSense) — slow, small, probably not worth it yet
- Tamil/devotional traffic from India earns roughly **₹25–80 per 1,000 pageviews**.
- 50,000 pageviews in a season is therefore about **₹1,500–4,000**. Not a salary.
- Three of the four requirements are already met: 30 original pages, a privacy policy,
  a contact email. The fourth is a site Google will accept, and a `github.io`
  subdomain is often refused because you do not own the domain.
- So this one is gated behind buying a domain (~₹900). Decide on that first.
- Turn on: `adsenseClient` + the three `adSlot*` ids, rebuild.

### 5. Amazon affiliate — deliberately not joined yet
- Amazon India closes accounts that make no sales in 180 days. Joining in December 2026
  means the account is dead before the traffic arrives.
- **Join in November 2027**, put the tag in `amazonTag`, rebuild. Not before.
- A kuthu vilakku at ₹900 earns more than a thousand pageviews of ads do.

## What to actually do, in order

**This week (while Margazhi is running)**
1. ~~Deploy and set `siteUrl`~~ — done.
2. ~~Add `upiId` and `newsletterEndpoint`~~ — done.
3. ~~Build the PDF and make it buyable~~ — done, by UPI.
4. **Share it, every day.** `share/card-01.png` … `card-30.png` with the matching text
   in `share/captions.txt`. One post per day: family WhatsApp groups, Margazhi and
   Tamil Facebook groups, r/TamilNadu, Instagram.
   Because every page now has an `og:image`, pasting the bare link is enough — the
   preview shows that day's Tamil verse on its own.
5. Decide on a domain. If yes, buy it, set `siteUrl`, rebuild, add a `CNAME` file to
   `dist/`, then apply to AdSense. GitHub redirects the old URLs, so nothing is lost.

**January to November (the quiet work that pays)**
6. Keep the site up and **do not change the URLs. Ever.** Aged URLs rank.
7. Add related pages Google can find you through, one a month — a Thiruppavai audio
   pronunciation guide, Thiruvempavai, Margazhi kolam designs, the Srivillipuththoor
   temple, Andal's Nachiyar Thirumozhi. Each is a new door into the site.
8. Repost one pasuram a week on Instagram/YouTube Shorts to keep the accounts warm.
9. In November: join Amazon Associates, and update `seasonStart`, `seasonEnd` and
   `thaiDate` in `config.js` for the new dates.

**Rebuilding for next season** — the dates on every page, the booklet and the cards all
follow `config.js`. After changing the season dates:

```sh
node build.js        # the 34 site pages
node make-og.js      # link-preview images
node make-cards.js   # the 30 daily share cards + captions
node make-booklet.js # then print product/booklet.html to PDF via Chrome
```

**Next Margazhi** — the 30 pages are a year old and indexed, AdSense is live if you
bought a domain, affiliate links work, the PDF has buyers behind it, and the email list
goes out on 16 December.

## Things that will not work

- Paywalling the verses. They are freely available in a hundred places and the goodwill
  is worth more than the ₹49.
- Buying traffic. Ad clicks cost more than ad impressions earn, always.
- Claiming the translation as a scholarly edition. It is a plain reading aid; say so,
  as the About page does. Credibility is the whole product here.
- Copying someone else's commentary in. AdSense rejects scraped content, and it is theft.

## Do not do these

- Never click your own ads, or ask friends to. AdSense bans accounts for it, permanently.
- Do not put a fake "₹999, today ₹49" strikethrough price on the PDF. It is illegal
  under the Consumer Protection Act if the higher price was never charged.
- Keep the affiliate disclosure page linked in the footer. Amazon requires it and can
  close the account without it.
- Do not import or paste addresses into Buttondown by hand. Let people subscribe
  themselves, so the confirmation and unsubscribe link work — the privacy page
  promises both.
- Do not commit `product/` or remove it from `.gitignore`. That is the thing being sold.
