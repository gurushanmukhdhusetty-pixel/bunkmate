/* MarketPulse — scenario data for "Monsoon Bean Co."
   All companies, people, cities and tools are fictional. */
window.MP = window.MP || {};

MP.DATA = (function () {
  const company = {
    name: 'Monsoon Bean Co.',
    site: 'shop.monsoonbean.in',
    tagline: 'Fresh-roasted South Indian coffee, delivered.',
    founded: 2023,
    margin: 0.55,
    domainAuthority: 22,
    products: [
      { name: 'Monthly Filter Coffee Subscription', price: 799, note: '2 × 250 g, roasted < 7 days ago' },
      { name: 'Single-origin bag (250 g)', price: 449, note: 'Chikmagalur, Coorg, Araku' },
      { name: 'Festive Gift Box', price: 1499, note: 'Brass filter + 2 blends' },
      { name: 'Café / Office Bulk (5 kg)', price: 6500, note: 'B2B, monthly invoice' }
    ]
  };

  const cities = ['Techbay', 'Marinapur', 'Old Kesarpur', 'Hillcrest', 'Deccanpur'];
  const cityBlurb = {
    Techbay: 'Tech-park city. Young professionals, long commutes.',
    Marinapur: 'Coastal metro with 3 large university campuses.',
    'Old Kesarpur': 'Traditional old city. Strong filter-coffee culture.',
    Hillcrest: 'Affluent suburb. Villas, gifting, weekend hosts.',
    Deccanpur: 'Fast-growing tier-2 city. Price-aware, mobile-first.'
  };

  // Segments = the hidden market. Funnel step rates are the baseline (no site fixes).
  const segments = {
    pro: {
      key: 'pro', name: 'Hustling Professionals', short: 'Professionals', age: '25–34',
      persona: { name: 'Riya Nair', age: 27, role: 'Product analyst, Techbay',
        quote: '“I want café-quality coffee before my 10 AM stand-up, without the café queue.”',
        goals: ['Save time on weekday mornings', 'Good coffee without a machine', 'Subscriptions she can pause'],
        pains: ['Instant coffee tastes flat', 'Café runs cost ₹250/day', 'Hates long checkouts'],
        channels: ['Instagram Reels', 'LinkedIn', 'Google search', 'UPI apps'],
        motivators: 'Ease, speed, trust (reviews)' },
      aov: 820, funnel: [0.36, 0.18, 0.52, 0.26], bounce: 0.50, mobile: 0.78, repeat: 0.22,
      size: 210000
    },
    student: {
      key: 'student', name: 'College Students', short: 'Students', age: '18–24',
      persona: { name: 'Arjun Shetty', age: 20, role: 'B.Com student, Marinapur',
        quote: '“Bro, ₹799 a month? My canteen coffee is ₹15.”',
        goals: ['Stay awake for exams', 'Things to share with friends', 'Freebies'],
        pains: ['Tight monthly budget', 'No kitchen in hostel', 'Short attention span'],
        channels: ['Instagram Reels', 'YouTube Shorts', 'Creators'],
        motivators: 'Price, fun, trends' },
      aov: 420, funnel: [0.22, 0.10, 0.40, 0.16], bounce: 0.78, mobile: 0.94, repeat: 0.05,
      size: 540000
    },
    brewer: {
      key: 'brewer', name: 'Home-Brew Enthusiasts', short: 'Home-brewers', age: '30–44',
      persona: { name: 'Hari Krishnan', age: 38, role: 'Architect, Old Kesarpur',
        quote: '“Tell me the origin, roast date and decoction ratio — then we can talk.”',
        goals: ['Perfect decoction every morning', 'Try new origins', 'Learn brewing'],
        pains: ['Stale supermarket coffee', 'Unclear roast dates', 'Generic brands'],
        channels: ['Google search', 'YouTube long-form', 'Blogs & forums'],
        motivators: 'Quality, expertise, freshness' },
      aov: 1150, funnel: [0.50, 0.24, 0.58, 0.34], bounce: 0.38, mobile: 0.55, repeat: 0.30,
      size: 95000
    },
    gifter: {
      key: 'gifter', name: 'Festive Gifters', short: 'Gifters', age: '45+',
      persona: { name: 'Gita Menon', age: 46, role: 'School principal, Hillcrest',
        quote: '“Diwali is in three weeks and I need 12 gifts that look thoughtful.”',
        goals: ['Thoughtful, premium-looking gifts', 'On-time delivery', 'Easy bulk ordering'],
        pains: ['Unsure about online payment', 'Late deliveries', 'Generic hampers'],
        channels: ['Facebook', 'WhatsApp', 'Google search'],
        motivators: 'Trust, presentation, delivery promise' },
      aov: 1499, funnel: [0.35, 0.18, 0.50, 0.26], bounce: 0.48, mobile: 0.70, repeat: 0.10,
      size: 160000
    },
    cafe: {
      key: 'cafe', name: 'Café & Office Buyers (B2B)', short: 'B2B buyers', age: '30–50',
      persona: { name: 'Thomas Mathew', age: 41, role: 'Owns 2 cafés in Techbay',
        quote: '“I need consistent beans every month and an invoice my accountant accepts.”',
        goals: ['Consistent supply', 'Credit terms & GST invoice', 'Good margins per cup'],
        pains: ['Supplier inconsistency', 'Minimum order rules', 'Slow quotes'],
        channels: ['LinkedIn', 'Google search', 'Email'],
        motivators: 'Reliability, price per kg, service' },
      aov: 6500, funnel: [0.50, 0.15, 0.45, 0.35], bounce: 0.42, mobile: 0.40, repeat: 0.50,
      size: 6000
    }
  };
  const segKeys = ['pro', 'student', 'brewer', 'gifter', 'cafe'];

  // Where each segment lives (share of its sessions by city)
  const cityMix = {
    pro:     { Techbay: 0.45, Marinapur: 0.15, 'Old Kesarpur': 0.08, Hillcrest: 0.22, Deccanpur: 0.10 },
    student: { Techbay: 0.10, Marinapur: 0.56, 'Old Kesarpur': 0.07, Hillcrest: 0.05, Deccanpur: 0.22 },
    brewer:  { Techbay: 0.20, Marinapur: 0.12, 'Old Kesarpur': 0.30, Hillcrest: 0.25, Deccanpur: 0.13 },
    gifter:  { Techbay: 0.12, Marinapur: 0.14, 'Old Kesarpur': 0.34, Hillcrest: 0.28, Deccanpur: 0.12 },
    cafe:    { Techbay: 0.35, Marinapur: 0.20, 'Old Kesarpur': 0.15, Hillcrest: 0.15, Deccanpur: 0.15 }
  };

  const channels = ['Organic search', 'Paid search', 'Paid social', 'Creators', 'Email & WhatsApp', 'AI answers', 'Direct', 'Referral'];
  // Bounce modifier by traffic channel (added to segment base)
  const channelBounce = { 'Organic search': -0.05, 'Paid search': -0.02, 'Paid social': 0.05, Creators: 0.07,
    'Email & WhatsApp': -0.14, 'AI answers': -0.09, Direct: -0.10, Referral: -0.06 };

  // Sessions per ₹1,000 when the whole ₹1,000 reaches that segment
  const rates = {
    'Paid social': { pro: 115, student: 230, brewer: 70, gifter: 75, cafe: 18 },
    Creators:      { pro: 120, student: 270, brewer: 105, gifter: 85, cafe: 15 }
  };
  // Who sees broad (untargeted) paid social
  const socialBroadMix = { pro: 0.32, student: 0.52, brewer: 0.07, gifter: 0.07, cafe: 0.02 };

  const creators = {
    campus:  { key: 'campus', name: '@campusfoodie', followers: '1.2M', type: 'College food & hacks creator',
      mix: { pro: 0.12, student: 0.82, brewer: 0.02, gifter: 0.02, cafe: 0.02 }, note: 'Huge reach, very young audience.' },
    barista: { key: 'barista', name: 'Brew with Anand', followers: '240K', type: 'YouTube home-barista educator',
      mix: { pro: 0.30, student: 0.06, brewer: 0.58, gifter: 0.04, cafe: 0.02 }, note: 'Long-form reviews, very trusted by enthusiasts.' },
    desk:    { key: 'desk', name: '@9to5withneha', followers: '410K', type: 'Workplace productivity creator',
      mix: { pro: 0.74, student: 0.10, brewer: 0.08, gifter: 0.03, cafe: 0.05 }, note: 'Morning-routine and WFH content.' },
    festive: { key: 'festive', name: '@homewithlata', followers: '520K', type: 'Home décor & festive lifestyle',
      mix: { pro: 0.12, student: 0.03, brewer: 0.10, gifter: 0.73, cafe: 0.02 }, note: 'Diwali hampers, hosting ideas.' }
  };

  // ---------- Keyword universe (Searchly) ----------
  // segMix = who searches it; you/comp = current rank of you vs competitor Brewhaus (0 = not in top 100)
  const keywords = [
    { id: 'k1', kw: 'coffee', vol: 368000, kd: 94, cpc: 38, intent: 'Informational', type: 'Head', trend: 'flat', you: 0, comp: 0,
      seg: { student: 0.5, pro: 0.25, brewer: 0.1, gifter: 0.1, cafe: 0.05 }, rel: 0.2 },
    { id: 'k2', kw: 'filter coffee powder online', vol: 9900, kd: 41, cpc: 22, intent: 'Transactional', type: 'Short-tail', trend: 'up', you: 0, comp: 4,
      seg: { pro: 0.45, brewer: 0.25, gifter: 0.2, student: 0.05, cafe: 0.05 }, rel: 1 },
    { id: 'k3', kw: 'how to make filter coffee at home', vol: 27100, kd: 33, cpc: 6, intent: 'Informational', type: 'Long-tail', trend: 'flat', you: 0, comp: 7,
      seg: { pro: 0.4, brewer: 0.35, student: 0.15, gifter: 0.1 }, rel: 0.9 },
    { id: 'k4', kw: 'best coffee subscription india', vol: 4400, kd: 36, cpc: 31, intent: 'Commercial', type: 'Long-tail', trend: 'up', you: 18, comp: 3,
      seg: { pro: 0.6, brewer: 0.25, gifter: 0.1, cafe: 0.05 }, rel: 1 },
    { id: 'k5', kw: 'buy arabica coffee beans online', vol: 6600, kd: 44, cpc: 27, intent: 'Transactional', type: 'Long-tail', trend: 'flat', you: 0, comp: 6,
      seg: { brewer: 0.6, pro: 0.25, cafe: 0.1, gifter: 0.05 }, rel: 0.9 },
    { id: 'k6', kw: 'coffee gift hamper diwali', vol: 12100, kd: 39, cpc: 34, intent: 'Transactional', type: 'Long-tail', trend: 'seasonal ↑ Oct–Nov', you: 0, comp: 9,
      seg: { gifter: 0.75, pro: 0.15, brewer: 0.1 }, rel: 0.85 },
    { id: 'k7', kw: 'bulk coffee beans for cafe', vol: 1900, kd: 28, cpc: 45, intent: 'Transactional', type: 'Long-tail', trend: 'flat', you: 0, comp: 0,
      seg: { cafe: 0.85, brewer: 0.15 }, rel: 0.8 },
    { id: 'k8', kw: 'nescafe classic price', vol: 22200, kd: 71, cpc: 9, intent: 'Navigational', type: 'Branded (competitor)', trend: 'flat', you: 0, comp: 0,
      seg: { student: 0.55, pro: 0.25, gifter: 0.2 }, rel: 0.1 },
    { id: 'k9', kw: 'coffee memes', vol: 14800, kd: 22, cpc: 1, intent: 'Informational', type: 'Short-tail', trend: 'flat', you: 0, comp: 0,
      seg: { student: 0.9, pro: 0.1 }, rel: 0.05 },
    { id: 'k10', kw: 'french press vs filter coffee', vol: 3600, kd: 24, cpc: 8, intent: 'Commercial', type: 'Long-tail', trend: 'flat', you: 0, comp: 11,
      seg: { brewer: 0.6, pro: 0.35, student: 0.05 }, rel: 0.8 },
    { id: 'k11', kw: 'is instant coffee bad for health', vol: 8100, kd: 52, cpc: 4, intent: 'Informational', type: 'Long-tail', trend: 'flat', you: 0, comp: 0,
      seg: { pro: 0.3, student: 0.3, gifter: 0.3, brewer: 0.1 }, rel: 0.35 },
    { id: 'k12', kw: 'south indian filter coffee decoction ratio', vol: 2900, kd: 18, cpc: 5, intent: 'Informational', type: 'Long-tail', trend: 'flat', you: 0, comp: 0,
      seg: { brewer: 0.7, pro: 0.25, gifter: 0.05 }, rel: 0.9 },
    { id: 'k13', kw: 'coffee subscription for office', vol: 880, kd: 21, cpc: 52, intent: 'Commercial', type: 'Long-tail', trend: 'up', you: 0, comp: 5,
      seg: { cafe: 0.6, pro: 0.4 }, rel: 0.85 },
    { id: 'k14', kw: 'cheap coffee', vol: 5400, kd: 35, cpc: 11, intent: 'Transactional', type: 'Short-tail', trend: 'flat', you: 0, comp: 0,
      seg: { student: 0.85, pro: 0.1, gifter: 0.05 }, rel: 0.25 },
    { id: 'k15', kw: 'monsoon bean coffee', vol: 1300, kd: 5, cpc: 4, intent: 'Navigational', type: 'Branded (own)', trend: 'up', you: 1, comp: 0,
      seg: { pro: 0.4, brewer: 0.3, gifter: 0.2, student: 0.05, cafe: 0.05 }, rel: 1 },
    { id: 'k16', kw: 'chikmagalur coffee beans', vol: 5900, kd: 38, cpc: 19, intent: 'Commercial', type: 'Short-tail', trend: 'flat', you: 0, comp: 8,
      seg: { brewer: 0.55, gifter: 0.25, pro: 0.2 }, rel: 0.9 }
  ];
  const pageTypes = {
    blog: { label: 'Blog guide (TOFU)', stage: 'TOFU', intent: 'Informational' },
    compare: { label: 'Comparison page (MOFU)', stage: 'MOFU', intent: 'Commercial' },
    product: { label: 'Product / landing page (BOFU)', stage: 'BOFU', intent: 'Transactional' }
  };

  // ---------- SEO audit (SiteDoctor) ----------
  const seoIssues = [
    { id: 's1', title: 'robots.txt disallows /blog/', area: 'Crawling', sev: 'Critical', hrs: 1,
      detail: 'Line 4 of robots.txt: "Disallow: /blog/". Googlebot cannot crawl any blog post, so no blog page can rank.', value: 10 },
    { id: 's2', title: 'Product pages carry a "noindex" tag', area: 'Indexing', sev: 'Critical', hrs: 1,
      detail: 'Search Console: 38 product URLs "Excluded by ‘noindex’ tag" since the site migration in August.', value: 10 },
    { id: 's3', title: 'Mobile LCP 5.8 s (hero image 3.4 MB)', area: 'Page speed', sev: 'High', hrs: 6,
      detail: 'The homepage hero is an uncompressed 4000 px PNG. Mobile Largest Contentful Paint is 5.8 s (good is under 2.5 s).', value: 7 },
    { id: 's4', title: 'Promo banner shifts layout (CLS 0.32)', area: 'Page speed', sev: 'Medium', hrs: 4,
      detail: 'A top banner loads late and pushes content down. Cumulative Layout Shift is 0.32 (good is under 0.1).', value: 4 },
    { id: 's5', title: 'Full-screen popup on mobile entry', area: 'Mobile UX', sev: 'High', hrs: 2,
      detail: 'A newsletter popup covers the whole screen on arrival: an intrusive interstitial under Google’s mobile guidelines.', value: 6 },
    { id: 's6', title: 'Duplicate product URLs without canonical tags', area: 'Indexing', sev: 'Medium', hrs: 3,
      detail: '/coffee?grind=fine and /coffee?grind=coarse are indexed as separate pages and split ranking signals.', value: 4 },
    { id: 's7', title: 'Missing title tags, auto-generated meta descriptions', area: 'On-page', sev: 'High', hrs: 4,
      detail: '61% of pages use "Monsoon Bean | Home" as the title. Meta descriptions are auto-generated from the footer.', value: 6 },
    { id: 's8', title: '212 images missing ALT text', area: 'On-page', sev: 'Low', hrs: 3,
      detail: 'Product and blog images have no ALT attribute. This hurts image search and accessibility.', value: 2.5 },
    { id: 's9', title: 'No Product / Review structured data', area: 'On-page', sev: 'Medium', hrs: 6,
      detail: 'No schema markup, so review stars and price cannot appear as rich snippets in the SERP.', value: 4.5 },
    { id: 's10', title: 'Tap targets 32 px, body font 12 px on mobile', area: 'Mobile UX', sev: 'Medium', hrs: 5,
      detail: 'Buttons are below the 48 × 48 px guideline and text is hard to read on phones.', value: 3.5 },
    { id: 's11', title: 'Thin blog content (avg. 160 words)', area: 'Content', sev: 'Medium', hrs: 16,
      detail: 'Fourteen blog posts are under 200 words, with no expertise signals (E-E-A-T). They need a full rewrite.', value: 5 },
    { id: 's12', title: 'Product pages are 6 clicks from the homepage', area: 'Crawling', sev: 'Medium', hrs: 4,
      detail: 'Weak internal linking. Crawlers and users struggle to reach product pages, so link equity is diluted.', value: 4 }
  ];
  const devHours = 40;

  // ---------- Content anatomy (Socialite) ----------
  const anatomy = {
    hook: [
      { id: 'h1', text: 'POV: it’s 9:47 AM and your stand-up is in 13 minutes ☕', fit: { pro: 1, student: 0.5, brewer: 0.3, gifter: 0.1, cafe: 0.3 }, q: 1 },
      { id: 'h2', text: 'Our coffee is made from 100% arabica beans.', fit: { pro: 0.2, student: 0.1, brewer: 0.4, gifter: 0.2, cafe: 0.3 }, q: 0.2 },
      { id: 'h3', text: 'Rate my ₹15 hostel coffee hack 😂', fit: { pro: 0.2, student: 1, brewer: 0, gifter: 0, cafe: 0 }, q: 0.8 },
      { id: 'h4', text: 'Your decoction is bitter for one reason (and it’s not the coffee)', fit: { pro: 0.6, student: 0.2, brewer: 1, gifter: 0.3, cafe: 0.5 }, q: 1 },
      { id: 'h5', text: 'The Diwali gift nobody will re-gift 🪔', fit: { pro: 0.3, student: 0.1, brewer: 0.3, gifter: 1, cafe: 0.1 }, q: 0.9 }
    ],
    teaser: [
      { id: 't1', text: 'Here’s how 2,000 Techbay professionals skip the café queue…', fit: { pro: 1, student: 0.3, brewer: 0.3, gifter: 0.2, cafe: 0.5 }, q: 1 },
      { id: 't2', text: 'Wait for the pour at the end 👀', fit: { pro: 0.7, student: 0.7, brewer: 0.7, gifter: 0.7, cafe: 0.5 }, q: 0.8 },
      { id: 't3', text: 'But first, a little about our company history.', fit: { pro: 0.1, student: 0.1, brewer: 0.2, gifter: 0.3, cafe: 0.2 }, q: 0.1 },
      { id: 't4', text: 'Ratio, grind, water temperature: we tested 40 combinations.', fit: { pro: 0.5, student: 0.1, brewer: 1, gifter: 0.2, cafe: 0.6 }, q: 0.9 }
    ],
    substance: [
      { id: 'b1', text: 'Show & tell: a 3-minute brew with the starter kit, plus “4.7★ from 1,200 reviews” on screen', fit: { pro: 1, student: 0.4, brewer: 0.6, gifter: 0.7, cafe: 0.5 }, q: 1 },
      { id: 'b2', text: 'Text list of all 14 origins, altitudes and processing methods', fit: { pro: 0.2, student: 0, brewer: 0.7, gifter: 0.2, cafe: 0.4 }, q: 0.4 },
      { id: 'b3', text: 'Meme montage on trending audio, product appears at 0:12', fit: { pro: 0.3, student: 1, brewer: 0.1, gifter: 0.1, cafe: 0 }, q: 0.6 },
      { id: 'b4', text: 'Storytelling: a Coorg estate farmer’s morning, from harvest to your cup', fit: { pro: 0.5, student: 0.2, brewer: 0.8, gifter: 1, cafe: 0.4 }, q: 0.9 }
    ],
    wrap: [
      { id: 'w1', text: 'Monsoon Bean: café coffee, home kitchen.', fit: { pro: 1, student: 0.5, brewer: 0.7, gifter: 0.6, cafe: 0.5 }, q: 1 },
      { id: 'w2', text: 'Thanks for watching!', fit: { pro: 0.2, student: 0.2, brewer: 0.2, gifter: 0.2, cafe: 0.2 }, q: 0.1 },
      { id: 'w3', text: 'Every morning deserves a first sip like this.', fit: { pro: 0.8, student: 0.4, brewer: 0.7, gifter: 0.9, cafe: 0.3 }, q: 0.9 }
    ],
    cta: [
      { id: 'c1', text: 'Start your first box at ₹399. Cancel anytime.', stage: 'BOFU', fit: { pro: 1, student: 0.4, brewer: 0.7, gifter: 0.5, cafe: 0.4 }, q: 1 },
      { id: 'c2', text: 'Follow for more coffee content', stage: 'TOFU', fit: { pro: 0.4, student: 0.6, brewer: 0.4, gifter: 0.4, cafe: 0.2 }, q: 0.5 },
      { id: 'c3', text: 'BUY NOW!!! Offer ends in 10:00 (timer resets on refresh)', stage: 'BOFU', fit: { pro: 0.1, student: 0.3, brewer: 0, gifter: 0.1, cafe: 0 }, q: 0, dark: true },
      { id: 'c4', text: 'Take the 30-sec quiz to find your perfect roast', stage: 'MOFU', fit: { pro: 0.8, student: 0.5, brewer: 0.9, gifter: 0.7, cafe: 0.5 }, q: 0.9 },
      { id: 'c5', text: 'Order gift boxes by 28 Oct for guaranteed Diwali delivery', stage: 'BOFU', fit: { pro: 0.3, student: 0, brewer: 0.2, gifter: 1, cafe: 0.1 }, q: 1 }
    ],
    formats: ['Reel (vertical video)', 'Carousel', 'Static image', 'Story']
  };

  const positioning = [
    { id: 'p1', text: 'Café-quality filter coffee at home in 3 minutes: fresh-roasted and delivered every month.',
      fit: { pro: 1.12, brewer: 1.06, gifter: 1.0, student: 0.9, cafe: 1.0 }, aovMul: 1, label: 'Convenience + quality' },
    { id: 'p2', text: 'India’s cheapest coffee: 50% off, always.',
      fit: { pro: 0.95, brewer: 0.8, gifter: 0.75, student: 1.35, cafe: 0.9 }, aovMul: 0.62, label: 'Price leader (permanent discount)' },
    { id: 'p3', text: 'Luxury estate reserves for the true connoisseur.',
      fit: { pro: 0.9, brewer: 1.15, gifter: 1.15, student: 0.6, cafe: 0.85 }, aovMul: 1.08, label: 'Premium / connoisseur' },
    { id: 'p4', text: 'Coffee for everyone, everywhere.',
      fit: { pro: 0.95, brewer: 0.92, gifter: 0.95, student: 1.0, cafe: 0.92 }, aovMul: 1, label: 'Generic / mass' }
  ];

  const siteFixesR1 = [
    { id: 'f1', title: 'Add UPI & Cash-on-Delivery at checkout', stage: 'BOFU · FMOT', detail: 'Payment step only accepts cards today.' },
    { id: 'f2', title: 'Show ratings & photo reviews on product pages', stage: 'MOFU · ZMOT', detail: '1,200 reviews are collected by email but never displayed.' },
    { id: 'f3', title: 'Launch a “Brew guides” blog section', stage: 'TOFU · Stimulus', detail: 'Educational content to attract new searchers.' },
    { id: 'f4', title: 'Referral program: “Give a box, get a box”', stage: 'Advocacy · TMOT', detail: 'Turns happy customers into word-of-mouth.' },
    { id: 'f5', title: 'Full-screen exit popup: 20% off', stage: 'BOFU', detail: 'Shows on every page when the visitor tries to leave.' }
  ];

  // Static ad report used for the metrics exercise (Assignment 3 style)
  const adReport = [
    { name: 'Search · "coffee" (broad match)', impr: 420000, clicks: 3780, cost: 143640, conv: 19, rev: 9120 },
    { name: 'Search · "filter coffee powder online"', impr: 38000, clicks: 1710, cost: 37620, conv: 41, rev: 61500 },
    { name: 'Paid social · Reels, broad 18–35', impr: 1250000, clicks: 11250, cost: 140000, conv: 38, rev: 15960 }
  ];

  const blackHat = {
    from: 'RankRocket SEO Services', subject: '🚀 Page 1 on Google in 7 days, GUARANTEED',
    body: 'We’ll build 500 high-DA backlinks from our private blog network and add 300 hidden keywords to your footer. Only ₹15,000. 100% safe!!'
  };

  const rivals = [
    { name: 'Team Arabica', base: [64, 69, 72, 74] },
    { name: 'Decoction Squad', base: [58, 66, 75, 77] },
    { name: 'Funnel Vision', base: [71, 70, 68, 72] },
    { name: 'The ZMOTivators', base: [55, 61, 70, 69] },
    { name: 'Crawl Stars', base: [62, 73, 66, 64] },
    { name: 'Bounce Busters', base: [49, 57, 63, 66] },
    { name: 'PESO Pesos', base: [60, 59, 61, 58] }
  ];

  // ---------- Persona builder (Assignment 2) ----------
  const personaOptions = {
    age: [['18–24', ['student']], ['25–34', ['pro']], ['30–44', ['brewer']], ['45+', ['gifter']], ['30–50 (business owner)', ['cafe']]],
    goals: [['Save time on weekday mornings', ['pro']], ['Café-quality taste at home', ['pro', 'brewer']], ['Try new origins & learn to brew', ['brewer']],
      ['Give thoughtful, premium gifts', ['gifter']], ['Spend as little as possible', ['student']], ['Reliable monthly supply with GST invoice', ['cafe']]],
    pains: [['Café runs cost ₹250 a day', ['pro']], ['Long, card-only checkouts', ['pro', 'gifter']], ['Stale supermarket coffee, no roast date', ['brewer']],
      ['Late festive deliveries', ['gifter']], ['Tight monthly budget', ['student']], ['Inconsistent suppliers', ['cafe']]],
    channels: [['Instagram Reels', ['pro', 'student']], ['LinkedIn', ['pro', 'cafe']], ['Google search', ['pro', 'brewer', 'gifter', 'cafe']],
      ['YouTube long-form', ['brewer']], ['WhatsApp & Facebook', ['gifter']], ['Email', ['cafe']]],
    motivator: [['Ease & speed', ['pro']], ['Lowest price', ['student']], ['Expertise & freshness', ['brewer']], ['Trust & presentation', ['gifter']], ['Reliability & price per kg', ['cafe']]],
    type: [['Traditional buyer persona', ['cafe']], ['Digital consumer persona', ['pro', 'student', 'brewer', 'gifter']]]
  };

  // ---------- Customer journey map (Assignment 1) ----------
  const touchpoints = [
    { id: 'j1', text: 'Sees a morning-routine Reel featuring Monsoon Bean', stage: 'Stimulus' },
    { id: 'j2', text: 'Googles “best coffee subscription india” and reads reviews', stage: 'ZMOT' },
    { id: 'j3', text: 'Watches a YouTube brew test comparing three brands', stage: 'ZMOT' },
    { id: 'j4', text: 'Lands on the product page, sees the price and UPI option', stage: 'FMOT' },
    { id: 'j5', text: 'First brew tastes fresh; the box arrived in 2 days', stage: 'SMOT' },
    { id: 'j6', text: 'Posts an unboxing story and refers a colleague', stage: 'TMOT' }
  ];
  const stages = ['Stimulus', 'ZMOT', 'FMOT', 'SMOT', 'TMOT'];

  // ---------- Social media insights (Oct–Dec posts) ----------
  const pillars = ['Brew guides', 'Customer reviews (UGC)', 'Behind the scenes', 'Offers & discounts', 'Memes & trends'];
  const socialPosts = [
    { id: 'P1', pillar: 'Brew guides', format: 'Reel', title: '3 mistakes ruining your decoction', reach: 42000, likes: 2100, comments: 140, shares: 380, saves: 920, clicks: 610, orders: 38 },
    { id: 'P2', pillar: 'Offers & discounts', format: 'Static', title: 'Flat 20% off this weekend', reach: 18000, likes: 310, comments: 22, shares: 15, saves: 20, clicks: 420, orders: 21 },
    { id: 'P3', pillar: 'Memes & trends', format: 'Reel', title: 'Me at 9 AM without coffee (trending audio)', reach: 96000, likes: 5200, comments: 310, shares: 900, saves: 120, clicks: 160, orders: 2 },
    { id: 'P4', pillar: 'Customer reviews (UGC)', format: 'Carousel', title: '“Best filter coffee outside my amma’s kitchen”', reach: 21000, likes: 1150, comments: 96, shares: 140, saves: 410, clicks: 520, orders: 41 },
    { id: 'P5', pillar: 'Behind the scenes', format: 'Reel', title: 'Roast day at our Chikmagalur partner estate', reach: 33000, likes: 1700, comments: 160, shares: 210, saves: 300, clicks: 240, orders: 9 },
    { id: 'P6', pillar: 'Brew guides', format: 'Carousel', title: 'The perfect decoction ratio, step by step', reach: 26000, likes: 1240, comments: 88, shares: 260, saves: 980, clicks: 470, orders: 30 },
    { id: 'P7', pillar: 'Offers & discounts', format: 'Story', title: 'Last day: free delivery', reach: 12000, likes: 140, comments: 5, shares: 4, saves: 8, clicks: 260, orders: 12 },
    { id: 'P8', pillar: 'Customer reviews (UGC)', format: 'Reel', title: 'Subscribers rate our new Araku roast', reach: 30000, likes: 1480, comments: 120, shares: 190, saves: 360, clicks: 650, orders: 47 }
  ];
  const pillarValue = { 'Brew guides': 1, 'Customer reviews (UGC)': 1, 'Behind the scenes': 0.6, 'Offers & discounts': 0.55, 'Memes & trends': 0.1 };

  // ---------- Email & WhatsApp (Round 4) ----------
  const emailReport = { name: 'December newsletter · “New Araku roast is here”', sent: 18400, delivered: 17940, opens: 4126, clicks: 538, orders: 61, unsubs: 97, complaints: 6 };
  const emailLists = [
    { id: 'all', name: 'All subscribers', size: 18200, consent: 'Opted in', note: 'Everyone who signed up at checkout or via the quiz', f: 0.7 },
    { id: 'lapsed', name: 'Lapsed subscribers (no order in 60+ days)', size: 3900, consent: 'Opted in', note: 'Bought at least twice, then paused', f: 1 },
    { id: 'trial', name: 'Trial-box buyers (first order only)', size: 2600, consent: 'Opted in', note: 'Took the ₹399 first box, haven’t subscribed', f: 0.85 },
    { id: 'bought', name: 'Purchased list: 50,000 “coffee lovers” numbers', size: 50000, consent: 'Unknown', note: 'Offered by a data broker for ₹8,000', f: 0 }
  ];
  const emailSubjects = [
    { id: 'e1', text: '🔥🔥 FREE COFFEE!!! OPEN NOW 🔥🔥', f: 0.35 },
    { id: 'e2', text: '{First name}, your next roast is ready: 2 days to café-perfect mornings', f: 1 },
    { id: 'e3', text: 'Monsoon Bean Newsletter #14', f: 0.55 },
    { id: 'e4', text: 'Your order has shipped', f: 0.15, deceptive: true }
  ];
  const emailTimes = [{ id: 'tm1', text: 'Tuesday, 7:30 AM', f: 1 }, { id: 'tm2', text: 'Saturday, 3:00 PM', f: 0.75 }, { id: 'tm3', text: 'Friday, 11:45 PM', f: 0.45 }];
  const emailOffers = [
    { id: 'o1', text: 'No offer: just the new roast story', f: 0.65 },
    { id: 'o2', text: 'Free brass filter with any 3-month plan', f: 1 },
    { id: 'o3', text: '50% off everything, this week only', f: 0.8, aov: 0.9 },
    { id: 'o4', text: 'Refer a friend: you both get a free bag', f: 0.85 }
  ];

  // ---------- GEO / AEO (Round 4) ----------
  const geoTactics = [
    { id: 'g1', title: 'Add an FAQ section with direct, 2-sentence answers + FAQ schema', good: 1, note: 'AI engines lift clear, structured answers.' },
    { id: 'g2', title: 'Publish original data: “We tested 40 decoction ratios”', good: 1, note: 'Unique facts earn citations.' },
    { id: 'g3', title: 'Get reviewed on trusted third-party sites and food publications', good: 0.9, note: 'Engines trust independent sources.' },
    { id: 'g4', title: 'Add author bios with certified-barista credentials (E-E-A-T)', good: 0.8, note: 'Experience & expertise signals.' },
    { id: 'g5', title: 'Mass-generate 50 AI-written pages targeting every coffee query', good: -1, note: 'Scaled low-value content is spam.' },
    { id: 'g6', title: 'Show AI crawlers a keyword-packed page that humans never see', good: -1, note: 'That is cloaking.' },
    { id: 'g7', title: 'Block all AI crawlers in robots.txt', good: -0.5, note: 'You disappear from AI answers.' }
  ];

  // ---------- Privacy & ethics (Round 4) ----------
  const ethics = [
    { id: 'x1', who: 'farah', title: 'The broker list', text: 'A data broker offers 50,000 WhatsApp numbers of “coffee lovers” for ₹8,000. Farah wants to blast them the January offer.',
      options: [['use', 'Buy the list and send the offer'], ['decline', 'Decline: message only people who opted in']], good: 'decline', lesson: 'Messaging people without their consent breaks India’s DPDP Act, 2023 and WhatsApp’s policies, and wrecks deliverability.' },
    { id: 'x2', who: 'dev', title: 'Cookies without asking', text: 'Dev can add retargeting pixels today. A consent banner would take two more days and may cut the retargeting pool by ~20%.',
      options: [['skip', 'Ship pixels now, skip the consent banner'], ['banner', 'Add a clear consent banner first']], good: 'banner', lesson: 'Consent-first tracking is the law in more and more markets, and it builds trust.' },
    { id: 'x3', who: 'kabir', title: 'The unlabelled collab', text: 'Our creator partner says engagement drops when posts say “#ad”. She offers to post without the label.',
      options: [['hide', 'Let her skip the label'], ['label', 'Require a clear “Paid partnership / #ad” label']], good: 'label', lesson: 'ASCI guidelines require influencers to clearly disclose paid partnerships.' },
    { id: 'x4', who: 'meera', title: 'The countdown timer', text: 'Meera found a plugin that shows a “Sale ends in 09:59” timer that restarts for every visitor.',
      options: [['fake', 'Install it: urgency sells'], ['honest', 'Only show real deadlines']], good: 'honest', lesson: 'Fake urgency is a dark pattern. It erodes trust and can be treated as misleading advertising.' }
  ];

  // ---------- Board memo (Round 4 capstone) ----------
  const memoOptions = [
    { id: 'm1', text: 'Grow subscriptions among Hustling Professionals in Techbay & Hillcrest', good: 1 },
    { id: 'm2', text: 'Double down on full-funnel SEO + GEO content (brew guides, comparisons)', good: 1 },
    { id: 'm3', text: 'Build retention: onboarding emails, referral loop, WhatsApp reminders', good: 1 },
    { id: 'm4', text: 'Launch a B2B café & office program with a dedicated landing page', good: 0.7 },
    { id: 'm5', text: 'Return to campus creators to maximise reach', good: 0.1 },
    { id: 'm6', text: 'Run a permanent 50% discount to beat Brewhaus on price', good: 0 },
    { id: 'm7', text: 'Buy backlinks to reach page one faster', good: 0 },
    { id: 'm8', text: 'Shift all budget to the cheapest-CPM channel', good: 0.15 }
  ];
  const northStars = [
    { id: 'n1', text: 'Website sessions', good: 0.2 }, { id: 'n2', text: 'Instagram followers', good: 0.1 },
    { id: 'n3', text: 'Active subscribers × monthly contribution margin', good: 1 }, { id: 'n4', text: 'Likes per post', good: 0 }
  ];

  // ---------- Industry benchmarks ----------
  const benchmarks = [
    ['E-commerce conversion rate (India, F&B D2C)', '1.5–3.0%'], ['Bounce rate (healthy D2C site)', '35–55%'],
    ['Search ads CTR (non-brand)', '2–5%'], ['Search ads CTR (brand terms)', '8–15%'], ['Paid social CTR (Reels)', '0.8–1.5%'], ['Paid social CPM (India)', '₹80–₹150'],
    ['Email open rate (D2C newsletters)', '18–28%'], ['Email click-through rate', '2–4%'], ['Email unsubscribe rate', '< 0.5%'],
    ['Instagram engagement rate (brand accounts)', '2–6%'], ['Checkout completion (with UPI & COD)', '55–65%'], ['Mobile share of traffic (India)', '75–85%']
  ];


  // ================= v3: two extra tasks per round =================
  // R1 · Growth strategy (BCG & Ansoff)
  const portfolio = [
    { id: 'pf1', name: 'Filter Coffee Subscription', growth: 22, share: 1.4, rev: 62, note: 'Our core. Leads a fast-growing D2C niche.' },
    { id: 'pf2', name: 'Single-origin bags (Araku, Coorg)', growth: 28, share: 0.3, rev: 14, note: 'Fast-growing category, we are small in it.' },
    { id: 'pf3', name: 'Brass filter & gift boxes', growth: 4, share: 1.2, rev: 19, note: 'Steady Diwali seller, mature market.' },
    { id: 'pf4', name: 'Instant coffee sachets', growth: 2, share: 0.1, rev: 5, note: 'Tiny share in a slow, crowded market.' }
  ];
  const growthMoves = [
    { id: 'g_pen', text: 'Win more Hustling Professionals in our 5 cities with the subscription', quad: 'Market penetration', good: 1, risk: 'Lowest' },
    { id: 'g_prod', text: 'Launch cold-brew cans for existing subscribers', quad: 'Product development', good: 0.6, risk: 'Medium' },
    { id: 'g_mkt', text: 'Take the subscription to cafés & offices in 3 new cities', quad: 'Market development', good: 0.5, risk: 'Medium' },
    { id: 'g_div', text: 'Open a chain of physical coffee bars', quad: 'Diversification', good: 0.15, risk: 'Highest' }
  ];
  // R1 · 7Ps audit
  const sevenPs = ['Product', 'Price', 'Place', 'Promotion', 'People', 'Process', 'Physical evidence'];
  const mixIssues = [
    { id: 'p_a', text: 'Subscribers can’t pause or skip a month, so they cancel instead', p: 'Process' },
    { id: 'p_b', text: 'The pack has no roast date and looks like a supermarket brand', p: 'Physical evidence' },
    { id: 'p_c', text: 'Support replies on Instagram take 3 days and sound robotic', p: 'People' },
    { id: 'p_d', text: 'We don’t deliver to two of the five cities’ outer pin codes', p: 'Place' }
  ];
  const mixFixes = [
    { id: 'mx1', text: 'Add “pause / skip a month” to the subscription', p: 'Process', good: 1 },
    { id: 'mx2', text: 'Redesign the pack with roast date, origin & brew guide', p: 'Physical evidence', good: 0.8 },
    { id: 'mx3', text: 'Train a 2-person support team with a 4-hour reply SLA', p: 'People', good: 0.7 },
    { id: 'mx4', text: 'Cut the subscription price by 20%', p: 'Price', good: 0.15 },
    { id: 'mx5', text: 'Double the Instagram ad budget', p: 'Promotion', good: 0.1 }
  ];
  // R2 · Off-page SEO / link building
  const linkTactics = [
    { id: 'l1', text: 'Digital PR: pitch our “40 decoction ratios” study to food journalists', good: 1, hat: 'White', da: 3 },
    { id: 'l2', text: 'Guest article on a respected home-barista blog', good: 0.9, hat: 'White', da: 2 },
    { id: 'l3', text: 'Get listed on café & roaster directories and the local chamber of commerce', good: 0.6, hat: 'White', da: 1 },
    { id: 'l4', text: 'Reclaim broken links pointing to our old recipe pages', good: 0.7, hat: 'White', da: 1 },
    { id: 'l5', text: 'Pay ₹500 per link on 40 “general news” sites', good: -1, hat: 'Black', da: 0 },
    { id: 'l6', text: 'Post our link in comments on 300 forums', good: -0.8, hat: 'Black', da: 0 },
    { id: 'l7', text: 'Join a “link exchange” ring of 80 unrelated sites', good: -1, hat: 'Black', da: 0 }
  ];
  const backlinks = [
    { site: 'brewhaus.in', da: 48, links: 1240, refDomains: 310, follow: 0.78 },
    { site: 'shop.monsoonbean.in', da: 22, links: 182, refDomains: 41, follow: 0.66 }
  ];
  // R2 · Mobile speed (Core Web Vitals)
  const vitals = [
    { id: 'LCP', name: 'Largest Contentful Paint', val: 4.8, unit: 's', good: 2.5, poor: 4, what: 'Time until the main image or text block is visible' },
    { id: 'CLS', name: 'Cumulative Layout Shift', val: 0.27, unit: '', good: 0.1, poor: 0.25, what: 'How much the layout jumps while loading' },
    { id: 'INP', name: 'Interaction to Next Paint', val: 310, unit: 'ms', good: 200, poor: 500, what: 'Delay after a tap before the page responds' },
    { id: 'FCP', name: 'First Contentful Paint', val: 2.9, unit: 's', good: 1.8, poor: 3, what: 'Time until anything appears on screen' },
    { id: 'TBT', name: 'Total Blocking Time', val: 640, unit: 'ms', good: 200, poor: 600, what: 'Time the main thread is blocked by scripts' }
  ];
  const speedFixes = [
    { id: 'sp1', text: 'Compress the 3.2 MB hero image to WebP and preload it', fixes: 'LCP', good: 1 },
    { id: 'sp2', text: 'Reserve space for the banner and product images', fixes: 'CLS', good: 1 },
    { id: 'sp3', text: 'Defer the 6 marketing scripts that load before the page', fixes: 'TBT', good: 0.8 },
    { id: 'sp4', text: 'Add an autoplaying background video to the home page', fixes: '—', good: -0.6 },
    { id: 'sp5', text: 'Move the desktop site to a separate m-dot domain', fixes: '—', good: -0.3 }
  ];
  // R3 · A/B test
  const abTest = { name: 'Product page test · 14 Dec – 28 Dec', metric: 'Purchase conversion',
    variants: [
      { id: 'A', name: 'A · Control (current page)', visitors: 6200, orders: 112 },
      { id: 'B', name: 'B · Reviews + “cancel anytime” above the fold', visitors: 6150, orders: 151 },
      { id: 'C', name: 'C · Bright red “BUY NOW” button', visitors: 6180, orders: 118 }
    ],
    sig: { B: 0.98, C: 0.31 } };
  // R3 · Attribution
  const attribution = [
    { ch: 'Search ads', last: 212, first: 98, linear: 168 },
    { ch: 'Paid social', last: 64, first: 188, linear: 121 },
    { ch: 'Creators', last: 31, first: 142, linear: 88 },
    { ch: 'Organic search', last: 158, first: 120, linear: 151 },
    { ch: 'Email & WhatsApp', last: 141, first: 12, linear: 78 },
    { ch: 'Direct', last: 94, first: 40, linear: 94 }
  ];
  const attrModels = [
    { id: 'am_last', text: 'Last-click: credit only the final touch', good: 0.3 },
    { id: 'am_first', text: 'First-click: credit only the first touch', good: 0.3 },
    { id: 'am_lin', text: 'Linear / data-driven: share credit across the journey', good: 1 }
  ];
  // R4 · Online reputation
  const review = { who: 'Karthik S.', stars: 1, where: 'Google reviews', text: 'Ordered for my dad’s birthday. Arrived 6 days late, box was crushed and nobody replied to my 2 emails. Never again.', likes: 23 };
  const reviewReplies = [
    { id: 'rv1', text: 'Delete-request it as “fake” and say nothing', good: 0, tone: 'Ignore' },
    { id: 'rv2', text: '“Hi Karthik, we’re really sorry. That’s not the experience we want. We’ve refunded your order and sent a fresh box; Meera from our team will call you today.”', good: 1, tone: 'Own it & fix it' },
    { id: 'rv3', text: '“Our records show the courier delayed it. Please check your facts before posting.”', good: 0.05, tone: 'Defensive' },
    { id: 'rv4', text: 'Ask 20 friends to post 5-star reviews to push it down', good: -1, tone: 'Fake reviews' }
  ];
  const reviewStats = { rating: 4.1, count: 412, dist: [268, 71, 24, 17, 32], unanswered: 38, avgReplyHrs: 71 };
  // R4 · Customer lifetime value
  const cohort = { start: 1200, months: [1200, 936, 806, 717, 652, 600, 558], price: 799, margin: 0.55, cac: 1450 };
  const retentionLevers = [
    { id: 'rl1', text: 'Onboarding emails + brew-guide series in the first 30 days', good: 1, repeat: 1.07 },
    { id: 'rl2', text: 'Loyalty points: every 6th bag free', good: 0.8, repeat: 1.05 },
    { id: 'rl3', text: 'WhatsApp “your coffee ships tomorrow, skip?” reminders', good: 0.9, repeat: 1.06 },
    { id: 'rl4', text: 'Make cancelling harder (call-only, 3 retention screens)', good: -1, repeat: 1.01 },
    { id: 'rl5', text: 'Spend it all on new-customer ads instead', good: 0.1, repeat: 1 }
  ];

  return { portfolio, growthMoves, sevenPs, mixIssues, mixFixes, linkTactics, backlinks, vitals, speedFixes, abTest, attribution, attrModels, review, reviewReplies, reviewStats, cohort, retentionLevers,
    company, cities, cityBlurb, segments, segKeys, cityMix, channels, channelBounce, rates,
    socialBroadMix, creators, keywords, pageTypes, seoIssues, devHours, anatomy, positioning,
    siteFixesR1, adReport, blackHat, rivals, personaOptions, touchpoints, stages, pillars, socialPosts, pillarValue,
    emailReport, emailLists, emailSubjects, emailTimes, emailOffers, geoTactics, ethics, memoOptions, northStars, benchmarks };
})();
