// ===================================================================
//  EDIT THIS FILE ONLY.  Then run:  node build.js
//  Every earning channel is switched on by filling in its line below.
//  Left empty, that block simply does not appear on the site.
// ===================================================================
module.exports = {

  // ---- site identity -------------------------------------------------
  siteName:   "Thiruppavai Naal Thorum",
  siteUrl:    "https://ashrafali22586-coder.github.io/thiruppavai", // live now; swap for a custom domain later
  tagline:    "30 pasurams, one for each day of Margazhi — Tamil, Tanglish and meaning",
  authorName: "Dhaarani",
  contactEmail: "dhaaranikg0511@gmail.com",   // shown on About, Privacy and the footer (AdSense needs it)

  // ---- 1. DISPLAY ADS (Google AdSense) -------------------------------
  // Apply at adsense.google.com. Approval needs: real content (this site has 30
  // original pages), a privacy policy page (built for you), and a contact email.
  adsenseClient: "",           // "ca-pub-0000000000000000"
  adSlotTop:     "",           // slot id for the banner under the nav
  adSlotInline:  "",           // slot id for the in-article unit
  adSlotFooter:  "",           // slot id for the unit above the footer

  // ---- 2. AFFILIATE LINKS (Amazon Associates India) -------------------
  // Join at affiliate-program.amazon.in. Your tag is appended to every
  // product link on the Resources page automatically.
  amazonTag: "",               // "yourname-21"

  // ---- 3. DIGITAL PRODUCT (printable PDF) -----------------------------
  // Sell the 30-day printable booklet. Put the buy-page link from
  // Razorpay Payment Pages, Instamojo, Gumroad or Lemon Squeezy here.
  productUrl:   "",            // "https://rzp.io/l/thiruppavai-pdf"
  productPrice: "\u20b949",    // shown on the button

  // ---- 4. DONATIONS (UPI) ---------------------------------------------
  upiId:   "dhaaranikg0511-3@okaxis",   // receives voluntary donations
  upiName: "Thiruppavai Naal Thorum",

  // ---- 5. EMAIL LIST (the asset that compounds year to year) -----------
  // Free form endpoint from formspree.io or buttondown.email.
  newsletterEndpoint: "https://buttondown.com/api/emails/embed-subscribe/thiruppavai",

  // ---- 6. TRAFFIC ------------------------------------------------------
  gaId:       "",              // "G-XXXXXXXXXX" from Google Analytics
  youtubeUrl: "",              // your channel, linked in the footer
  instagramUrl: "",

  // ---- Margazhi season -------------------------------------------------
  // Margazhi 1 is 16 December. Change the year each season and rebuild;
  // the dates on every page follow this.
  seasonStart: "2026-12-16",
  seasonEnd:   "2027-01-14",
  thaiDate:    "2027-01-15"
};
