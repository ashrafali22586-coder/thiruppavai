# Making money from this site — what is realistic

Read this before spending money on it. The honest summary first.

## The shape of the problem

This is **seasonal** content. Searches for "thiruppavai pasuram lyrics" are near zero for
ten months, then spike hard from mid-December to mid-January. So:

- Traffic is concentrated in ~30 days a year.
- A brand new site is not indexed by Google for roughly 2–8 weeks.
- **Today is 20 December 2026 — Margazhi is already 5 days in.** This season's search
  traffic is essentially unreachable for a site published today.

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

### 1. Display ads (AdSense) — slow, small, but passive
- Tamil/devotional traffic from India earns roughly **₹25–80 per 1,000 pageviews**.
- 50,000 pageviews in a season is therefore about **₹1,500–4,000**. Not a salary.
- Approval needs: your own domain, real content (30 original pages — you have this),
  a privacy policy and a contact email (both built for you), and usually 2–4 weeks.
- Turn on: `adsenseClient` + the three `adSlot*` ids in `config.js`, rebuild.
- **Do this now**, because approval takes weeks and you want it done before next Margazhi.

### 2. Amazon affiliate — better per visitor than ads
- Join at `affiliate-program.amazon.in`, put your tag in `amazonTag`, rebuild.
- Commission varies by category (check the current rate card — it changes). Books and
  home/pooja items are at the lower-middle end, a few percent.
- A kuthu vilakku at ₹900 earns more than a thousand pageviews of ads do.
- Amazon India closes accounts that make no sales in 180 days, so sign up in **November**,
  not now, unless you will actually send traffic this month.

### 3. The printable PDF — the best money per visitor
- ₹49 for a print-ready booklet. If 1% of 5,000 visitors buy, that is ₹2,450 with no
  inventory and no support load.
- Make it this week: open `dist/index.html` in Chrome → Ctrl/Cmd+P → Save as PDF.
- Sell it through **Razorpay Payment Pages** (no website integration needed, UPI works)
  or Gumroad. Paste the link into `productUrl`.
- This is the only channel that can earn money **this season**.

### 4. The email list — the compounding one
- Everything above dies on 15 January. An email list does not.
- 2,000 subscribers collected this Margazhi are 2,000 people you can reach on
  16 December 2027 without Google, without ads, for free.
- Free tier: Formspree (collect) or Buttondown (collect + send). Put the endpoint in
  `newsletterEndpoint`.
- **If you do only one thing from this file, do this one.**

### 5. UPI donations — small but immediate
- Devotional audiences do give. Expect ₹0–500 this season; it costs nothing to add.
- Put your UPI ID in `upiId`.

## What to actually do, in order

**This week (while Margazhi is running)**
1. Deploy to Netlify, buy a domain, set `siteUrl`, rebuild. (~1 hour, ~₹900)
2. Add `upiId` and `newsletterEndpoint`. Rebuild. (~30 min, free)
3. Export the PDF, put it on Razorpay, set `productUrl`. (~1 hour, free)
4. Share the link where Tamil families already are: family WhatsApp groups,
   Margazhi/Tamil Facebook groups, r/TamilNadu, Instagram. One post per day with that
   day's pasuram image and the link — you have 26 days of content ready.
5. Apply to AdSense. Expect to wait.

**January to November (the quiet work that pays)**
6. Keep the site up and do not change the URLs. Ever. Aged URLs rank.
7. Add related pages Google can find you through, one a month — the Thiruppavai audio
   pronunciation guide, Thiruvempavai, Margazhi kolam designs, the Srivillipuththoor
   temple, Andal's Nachiyar Thirumozhi. Each is a new door into the site.
8. Repost one pasuram a week on Instagram/YouTube Shorts to keep the social accounts warm.
9. In November: join Amazon Associates, refresh `seasonStart` for the new dates, rebuild.

**Next Margazhi** — the 30 pages are a year old and indexed, AdSense is live, affiliate
links work, the PDF has reviews, and the email list goes out on 16 December.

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
