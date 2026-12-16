/* MarketPulse — rounds, tasks, questions, chat script, rubrics. */
window.MP = window.MP || {};
MP.CONTENT = (function () {
  const D = MP.DATA, E = MP.ENGINE;
  const months = { '-1': 'Sep', 0: 'Oct', 1: 'Nov', 2: 'Dec', 3: 'Jan' };
  const monthsLong = { '-1': 'September', 0: 'October', 1: 'November', 2: 'December', 3: 'January' };

  const people = {
    ananya: { name: 'Ananya Rao', role: 'Founder & CEO', color: 'linear-gradient(135deg,#0f5c4c,#13806a)', ini: 'AR' },
    kabir: { name: 'Kabir Mehta', role: 'Head of Growth (your manager)', color: 'linear-gradient(135deg,#1b64be,#519ced)', ini: 'KM' },
    farah: { name: 'Farah Siddiqui', role: 'Performance Marketing', color: 'linear-gradient(135deg,#c2410c,#f47230)', ini: 'FS' },
    dev: { name: 'Dev Pillai', role: 'Web & SEO Developer', color: 'linear-gradient(135deg,#5537c9,#8b74ee)', ini: 'DP' },
    meera: { name: 'Meera Iyer', role: 'Finance', color: 'linear-gradient(135deg,#8a5a00,#f2a600)', ini: 'MI' }
  };

  const tools = {
    brief: { name: 'Company brief', url: 'drive.monsoonbean.in/brief', ic: 'B', color: '#7a4a24' },
    pulse: { name: 'Pulse Analytics', url: 'pulse.app/analytics', ic: 'P', color: '#1b64be' },
    leadbook: { name: 'Leadbook CRM', url: 'leadbook.io/segments', ic: 'L', color: '#dc3c3d' },
    searchly: { name: 'Searchly', url: 'searchly.io/keywords', ic: 'S', color: '#0b8a5f' },
    sitedoctor: { name: 'SiteDoctor', url: 'sitedoctor.dev/audit', ic: 'D', color: '#0e7490' },
    socialite: { name: 'Socialite', url: 'socialite.app/composer', ic: 'So', color: '#c0336d' },
    adwise: { name: 'Adwise', url: 'ads.adwise.com/campaigns', ic: 'A', color: '#d9480f' },
    ledgr: { name: 'Ledgr', url: 'ledgr.finance/budget', ic: '₹', color: '#5537c9' },
    inbox: { name: 'Inbox', url: 'mail.monsoonbean.in', ic: '✉', color: '#4a5568' }
  };

  const rounds = {
    1: { title: 'Diagnose & Define', weeks: 'Weeks 1–4 · STP, persona, funnel, moments of truth, PESO',
      goal: 'Find out why October’s traffic spike didn’t turn into sales, pick who to serve, and fix the biggest leak.' },
    2: { title: 'Get Found', weeks: 'Weeks 5–6 · SEO pillars, on/off-page, keywords, content anatomy, mobile SEO',
      goal: 'Win the Zero Moment of Truth: rank for the searches your customers actually make.' },
    3: { title: 'Pay to Play', weeks: 'SEM, social media marketing & analytics · CTR, CPC, CPM, ROAS',
      goal: 'Spend ₹4,00,000 across PESO channels and prove every rupee works.' }
  };

  const tasks = [
    { id: 't11', round: 1, name: 'Funnel & traffic diagnosis', tool: 'pulse', tools: ['pulse', 'leadbook', 'brief'],
      intro: 'October traffic jumped after the @campusfoodie Reels, but revenue fell. Use Pulse Analytics (filters + funnel) and Leadbook to work out what really happened.',
      concepts: ['Digital marketing funnel', 'Web analytics', 'Bounce rate'] },
    { id: 't12', round: 1, name: 'Target customer & positioning', tool: 'leadbook', tools: ['leadbook', 'pulse', 'brief'],
      intro: 'Choose who Monsoon Bean should serve (STP), how to position the brand, and which creator should carry the message next month.',
      concepts: ['STP', 'Digital customer persona', 'Positioning'] },
    { id: 't13', round: 1, name: 'Customer journey fixes', tool: 'pulse', tools: ['pulse', 'leadbook', 'brief'],
      intro: 'Dev can ship two website changes this month. Choose the two that fix the biggest leaks in the journey, then check your moments-of-truth thinking.',
      concepts: ['ZMOT · FMOT · SMOT · TMOT', 'PESO model', 'TOFU / MOFU / BOFU'] },
    { id: 't21', round: 2, name: 'Keyword strategy', tool: 'searchly', tools: ['searchly', 'pulse', 'leadbook'],
      intro: 'Pick up to 5 keywords to target organically and map each to the right page type. Our domain authority is only 22, so choose battles you can win.',
      concepts: ['Search intent', 'Short- vs long-tail', 'Gap & overlap keywords', 'Funnel mapping'] },
    { id: 't22', round: 2, name: 'SEO audit sprint', tool: 'sitedoctor', tools: ['sitedoctor', 'inbox', 'pulse'],
      intro: 'SiteDoctor found 12 issues. Dev has 40 hours this month. Prioritise the fixes, and decide what to do about the email in the inbox.',
      concepts: ['Crawling · Indexing · Ranking', 'Page speed (LCP, CLS)', 'Mobile-first', 'White vs black hat'] },
    { id: 't23', round: 2, name: 'Content that converts', tool: 'socialite', tools: ['socialite', 'leadbook'],
      intro: 'Build next month’s hero post with the anatomy of content. It will run on paid social and with our creator partner.',
      concepts: ['Hook → Teaser → Substance → Wrap-up → CTA', 'Persona fit'] },
    { id: 't31', round: 3, name: 'PESO budget plan', tool: 'ledgr', tools: ['ledgr', 'pulse', 'adwise'],
      intro: 'Finance has approved ₹4,00,000 for January. Split it across Paid, Earned, Shared and Owned media.',
      concepts: ['PESO model', 'Diminishing returns', 'Retention vs acquisition'] },
    { id: 't32', round: 3, name: 'Campaign setup', tool: 'adwise', tools: ['adwise', 'searchly', 'leadbook'],
      intro: 'Set up the January search campaign and choose the audience for paid social and the creator partner.',
      concepts: ['SEM', 'Quality score', 'Ad relevance', 'Audience targeting'] },
    { id: 't33', round: 3, name: 'Ad performance math', tool: 'adwise', tools: ['adwise', 'pulse'],
      intro: 'Before money moves, Meera wants proof you can read an ad report. Calculate the metrics from December’s actual numbers.',
      concepts: ['CTR · CPC · CPM · CPA · ROAS', 'Assignment 3'] }
  ];

  // ---------- helpers for dynamic answer keys ----------
  const argmax = (arr, f) => arr.reduce((b, x) => (f(x) > f(b) ? x : b), arr[0]);
  const funnelSteps = ['Visit → Product view', 'Product view → Add to cart', 'Add to cart → Checkout', 'Checkout → Purchase'];
  const benchmarks = [0.45, 0.18, 0.55, 0.60];
  function funnelRates(t) { return [t.productViews / t.sessions, t.addToCart / t.productViews, t.checkouts / t.addToCart, t.newOrders / t.checkouts]; }
  function ltv(s) { const g = D.segments[s]; return g.aov * (1 + g.repeat * 11); }
  function adLines(res) {
    const L = [];
    res.ads.search.forEach(a => L.push({ key: a.id, name: 'Search · "' + a.kw + '"', impr: Math.round(a.impr), clicks: Math.round(a.clicks), cost: Math.round(a.cost), conv: Math.round(a.conv), rev: Math.round(a.rev) }));
    if (res.ads.social) { const s = res.ads.social; L.push({ key: 'social', name: 'Paid social · Instagram Reels', impr: Math.round(s.impr), clicks: Math.round(s.clicks), cost: Math.round(s.spend), conv: Math.round(s.conv), rev: Math.round(s.rev) }); }
    if (res.ads.creator) { const c = res.ads.creator; L.push({ key: 'creator', name: 'Creator · ' + c.creator.name, impr: null, clicks: Math.round(c.clicks), cost: Math.round(c.spend), conv: Math.round(c.conv), rev: Math.round(c.rev) }); }
    return L;
  }

  const Q = [
    // ---- Round 1 / t11 (uses October = R0, vs September = R-1)
    { id: 'q11', task: 't11', tool: 'pulse', text: 'Where did most of October’s visitors come from?', type: 'mc',
      options: () => D.cities.concat(['I don’t have this information']),
      answer: ({ R }) => argmax(D.cities, c => E.slice(R[0], { city: c }).sessions), concept: 'Web analytics: filters', explain: 'Filter Region in Pulse and compare total traffic per city.' },
    { id: 'q12', task: 't11', tool: 'pulse', text: 'Which city grew the fastest vs September?', type: 'mc',
      options: () => D.cities,
      answer: ({ R }) => argmax(D.cities, c => E.slice(R[0], { city: c }).sessions / E.slice(R[-1], { city: c }).sessions), concept: 'Web analytics: trend vs last period', explain: 'Compare the “vs last month” arrows for each region.' },
    { id: 'q13', task: 't11', tool: 'pulse', text: 'How did the bounce rate change in Marinapur?', type: 'mc',
      options: () => ['Increased', 'Stayed the same', 'Decreased'],
      answer: ({ R }) => { const a = E.slice(R[0], { city: 'Marinapur' }).bounce, b = E.slice(R[-1], { city: 'Marinapur' }).bounce; return a - b > 0.005 ? 'Increased' : (b - a > 0.005 ? 'Decreased' : 'Stayed the same'); },
      concept: 'Bounce rate', explain: 'More visitors who leave instantly is not growth: it is low-quality traffic.' },
    { id: 'q14', task: 't11', tool: 'pulse', text: 'Compared with the industry benchmark, which funnel step leaks the most?', type: 'mc',
      options: () => funnelSteps,
      answer: ({ R }) => { const r = funnelRates(R[0].totals); let w = 0, m = 9; r.forEach((v, i) => { if (v / benchmarks[i] < m) { m = v / benchmarks[i]; w = i; } }); return funnelSteps[w]; },
      concept: 'Leaky funnel (BOFU)', explain: 'Divide each step rate by its benchmark. The lowest ratio is the biggest leak.' },
    { id: 'q15', task: 't11', tool: 'leadbook', text: 'What is the #1 reason shoppers abandon checkout?', type: 'mc',
      options: () => ['Delivery is too slow', 'No UPI / Cash-on-Delivery option', 'Price is too high', 'Website looks untrustworthy'],
      answer: () => 'No UPI / Cash-on-Delivery option', concept: 'BOFU: easy checkout', explain: 'Leadbook › Checkout exit survey. In India, UPI & COD are table stakes.' },
    { id: 'q16', task: 't11', tool: 'pulse', text: 'Does October’s traffic growth align with the customers who actually buy?', type: 'mc',
      options: () => ['Yes', 'No'], answer: () => 'No', concept: 'Targeting', explain: 'Students were ~2/3 of traffic but a small share of orders.' },
    // ---- t12
    { id: 'q17', task: 't12', tool: 'leadbook', text: 'Which segment brings the MOST traffic but the LOWEST 12-month value per customer?', type: 'mc',
      options: () => D.segKeys.map(s => D.segments[s].name),
      answer: () => D.segments.student.name, concept: 'Segmentation: customer value', explain: '12-month value = AOV × (1 + monthly repeat rate × 11).' },
    { id: 'q18', task: 't12', tool: 'leadbook', text: 'Riya prefers Instagram, AI search and UPI apps, has a short attention span and buys for ease and speed. She best fits a…', type: 'mc',
      options: () => ['Traditional buyer persona', 'Digital consumer persona', 'B2B decision-maker persona'],
      answer: () => 'Digital consumer persona', concept: 'Buyer vs digital consumer persona (Week 4)', explain: 'Digital consumer personas are driven by ease, speed and engagement, on mobile-first platforms.' },
    // ---- t13
    { id: 'q19', task: 't13', tool: 'brief', text: 'Riya reads 40 reviews and watches a YouTube comparison BEFORE visiting our site. Which moment is this?', type: 'mc',
      options: () => ['Stimulus', 'ZMOT', 'FMOT', 'SMOT', 'TMOT'], answer: () => 'ZMOT', concept: 'Moments of truth', explain: 'Zero Moment of Truth: online research before the purchase decision.' },
    { id: 'q20', task: 't13', tool: 'brief', text: 'A happy subscriber posts an unboxing Reel and tags @monsoonbean. Which moment is this?', type: 'mc',
      options: () => ['ZMOT', 'FMOT', 'SMOT', 'TMOT'], answer: () => 'TMOT', concept: 'Moments of truth: advocacy', explain: 'The Third Moment of Truth: advocacy becomes someone else’s ZMOT.' },
    { id: 'q21', task: 't13', tool: 'brief', text: 'In the PESO model, our website, Instagram page and mailing list are…', type: 'mc',
      options: () => ['Paid', 'Earned', 'Shared', 'Owned'], answer: () => 'Owned', concept: 'PESO model', explain: 'Owned media: total control, medium cost, medium trust.' },
    { id: 'q22', task: 't13', tool: 'brief', text: 'A food magazine writes about Monsoon Bean without being paid. This is…', type: 'mc',
      options: () => ['Paid', 'Earned', 'Shared', 'Owned'], answer: () => 'Earned', concept: 'PESO model', explain: 'Earned media: low control, low cost, high trust.' },
    // ---- t21
    { id: 'q23', task: 't21', tool: 'searchly', text: 'What is the search intent of “french press vs filter coffee”?', type: 'mc',
      options: () => ['Informational', 'Navigational', 'Commercial', 'Transactional'], answer: () => 'Commercial', concept: 'Search intent', explain: 'Comparing options = consideration (commercial investigation).' },
    { id: 'q24', task: 't21', tool: 'searchly', text: 'Brewhaus ranks #4 for “filter coffee powder online”; we don’t rank at all. This is a…', type: 'mc',
      options: () => ['Overlap keyword', 'Gap keyword', 'Branded keyword', 'Seed keyword'], answer: () => 'Gap keyword', concept: 'Gap vs overlap keywords', explain: 'Competitor ranks, we don’t → gap → create new content.' },
    { id: 'q25', task: 't21', tool: 'searchly', text: 'We rank #18 and Brewhaus #3 for “best coffee subscription india”. Best first move?', type: 'mc',
      options: () => ['Optimise the existing page (title, H1, intent, internal links)', 'Build a brand-new page', 'Buy backlinks to it', 'Ignore it, the volume is too low'],
      answer: () => 'Optimise the existing page (title, H1, intent, internal links)', concept: 'Overlap keywords', explain: 'Overlap keywords → strengthen the page you already have.' },
    { id: 'q26', task: 't21', tool: 'searchly', text: 'Which of these is a long-tail keyword with clear intent?', type: 'mc',
      options: () => ['coffee', 'cheap coffee', 'south indian filter coffee decoction ratio', 'coffee memes'],
      answer: () => 'south indian filter coffee decoction ratio', concept: 'Short- vs long-tail', explain: 'Three or more specific words, low competition, clear intent.' },
    // ---- t22
    { id: 'q27', task: 't22', tool: 'sitedoctor', text: 'Search Console says product pages are “Excluded by ‘noindex’ tag”. Which SEO pillar is failing?', type: 'mc',
      options: () => ['Crawling', 'Indexing', 'Ranking'], answer: () => 'Indexing', concept: 'Pillars of SEO', explain: 'The page was found (crawled) but is explicitly kept out of the index.' },
    { id: 'q28', task: 't22', tool: 'sitedoctor', text: 'Which page-speed metric measures how much the layout jumps while loading?', type: 'mc',
      options: () => ['FCP', 'LCP', 'TBT', 'CLS'], answer: () => 'CLS', concept: 'Page-speed metrics', explain: 'Cumulative Layout Shift. Fix it by reserving space for images and banners.' },
    { id: 'q29', task: 't22', tool: 'inbox', text: 'The RankRocket offer (private blog network links + hidden keywords) is an example of…', type: 'mc',
      options: () => ['White-hat SEO', 'Black-hat SEO', 'Technical SEO'], answer: () => 'Black-hat SEO', concept: 'White vs black hat', explain: 'Link schemes and hidden text violate guidelines → penalties or de-indexing.' },
    { id: 'q30', task: 't22', tool: 'sitedoctor', text: 'Since mobile-first indexing, Google ranks our site mainly based on…', type: 'mc',
      options: () => ['The desktop version', 'The mobile version', 'Whichever loads faster'], answer: () => 'The mobile version', concept: 'Mobile-compatible SEO', explain: 'If the mobile site is poor, rankings drop even with a perfect desktop site.' },
    // ---- t23
    { id: 'q31', task: 't23', tool: 'socialite', text: 'Which CTA is a dark pattern you should never use?', type: 'mc',
      options: () => D.anatomy.cta.map(c => c.text), answer: () => D.anatomy.cta.find(c => c.dark).text, concept: 'BOFU mistakes: fake urgency', explain: 'Timers that reset are fake urgency: they erode trust.' },
    // ---- t31
    { id: 'q32', task: 't31', tool: 'ledgr', text: 'Which media type typically has the HIGHEST trust but the LOWEST control?', type: 'mc',
      options: () => ['Paid', 'Earned', 'Shared', 'Owned'], answer: () => 'Earned', concept: 'PESO: control vs trust', explain: 'You can’t control what press or customers say, which is exactly why people trust it.' },
    // ---- t33 numeric (December = R2 actuals)
    { id: 'q33', task: 't33', tool: 'adwise', text: 'CTR of the “coffee” search ad group (in %)?', type: 'num', unit: '%',
      answer: ({ R }) => { const l = adLines(R[2]).find(x => x.key === 'k1'); return l.clicks / l.impr * 100; }, concept: 'CTR = clicks ÷ impressions', explain: 'CTR = Clicks ÷ Impressions × 100.' },
    { id: 'q34', task: 't33', tool: 'adwise', text: 'CPC of the “filter coffee powder online” ad group (₹)?', type: 'num', unit: '₹',
      answer: ({ R }) => { const l = adLines(R[2]).find(x => x.key === 'k2'); return l.cost / l.clicks; }, concept: 'CPC = cost ÷ clicks', explain: 'CPC = Cost ÷ Clicks.' },
    { id: 'q35', task: 't33', tool: 'adwise', text: 'CPM of the paid social campaign (₹)?', type: 'num', unit: '₹',
      answer: ({ R }) => { const l = adLines(R[2]).find(x => x.key === 'social'); return l.cost / l.impr * 1000; }, concept: 'CPM = cost per 1,000 impressions', explain: 'CPM = Cost ÷ Impressions × 1,000.' },
    { id: 'q36', task: 't33', tool: 'adwise', text: 'CPA (cost per order) of the paid social campaign (₹)?', type: 'num', unit: '₹',
      answer: ({ R }) => { const l = adLines(R[2]).find(x => x.key === 'social'); return l.cost / Math.max(1, l.conv); }, concept: 'CPA = cost ÷ conversions', explain: 'CPA = Cost ÷ Orders.' },
    { id: 'q37', task: 't33', tool: 'adwise', text: 'ROAS of the creator collaboration (revenue ÷ cost, e.g. 1.25)?', type: 'num', unit: '×',
      answer: ({ R }) => { const l = adLines(R[2]).find(x => x.key === 'creator'); return l.rev / l.cost; }, concept: 'ROAS = revenue ÷ ad spend', explain: 'ROAS = Revenue ÷ Cost.' },
    { id: 'q38', task: 't33', tool: 'adwise', text: 'Based on ROAS, which line should be cut first?', type: 'mc',
      options: ({ R }) => adLines(R[2]).map(l => l.name),
      answer: ({ R }) => argmax(adLines(R[2]), l => -(l.rev / Math.max(1, l.cost))).name, concept: 'Optimisation with data', explain: 'Cut the lowest-ROAS line first and reinvest where returns are higher.' }
  ];

  // ---------- Decision rubrics ----------
  function knapsackBest() {
    const items = D.seoIssues, cap = D.devHours; const dp = new Array(cap + 1).fill(0);
    items.forEach(it => { for (let h = cap; h >= it.hrs; h--) dp[h] = Math.max(dp[h], dp[h - it.hrs] + it.value); });
    return dp[cap];
  }
  const KBEST = knapsackBest();

  function rubric(round, dec) {
    const items = []; let parts = [];
    const push = (lvl, text, concept) => items.push({ lvl, text, concept });
    if (round === 1) {
      const d = dec.r1 || {};
      const tScore = { pro: 100, brewer: 85, gifter: 55, cafe: 50, student: 10 }[d.target] || 0;
      parts.push(tScore);
      if (d.target === 'student') push('no', '<b>Students as the primary target:</b> the biggest audience, but they bounce, rarely buy and have the lowest lifetime value. Big reach ≠ the right reach.', 'STP · Targeting');
      else if (d.target === 'pro' || d.target === 'brewer') push('ok', '<b>' + D.segments[d.target].name + '</b> as the primary target: strong fit between need, ability to pay and repeat value.', 'STP · Targeting');
      else push('mid', '<b>' + (D.segments[d.target] || {}).name + '</b> is viable but narrower or seasonal. Professionals and home-brewers carry more lifetime value.', 'STP · Targeting');
      const pScore = { p1: 100, p3: 70, p4: 35, p2: 10 }[d.positioning] || 0; parts.push(pScore);
      const p = D.positioning.find(x => x.id === d.positioning);
      if (d.positioning === 'p2') push('no', '<b>Permanent 50% off</b> cuts margin to ~27% and trains people to wait for discounts. It also clashes with a fresh-roast, premium product.', 'Positioning · Pricing (4Ps)');
      else if (d.positioning === 'p4') push('mid', '<b>“Coffee for everyone”</b> is not a position: it doesn’t occupy a distinct place in anyone’s mind.', 'Positioning');
      else if (p) push('ok', 'Positioning <b>“' + p.label + '”</b> gives a clear, differentiated promise.', 'Positioning');
      const cr = D.creators[d.creator]; const cScore = cr && d.target ? Math.round(100 * Math.min(1, cr.mix[d.target] / 0.6)) : 0; parts.push(cScore);
      if (cr) push(cScore >= 70 ? 'ok' : cScore >= 35 ? 'mid' : 'no', 'Creator <b>' + cr.name + '</b>: ' + Math.round(cr.mix[d.target || 'pro'] * 100) + '% of their audience matches your primary target.', 'Influencers · trust is transferable');
      const fx = d.fixes || []; let f = 0;
      if (fx.includes('f1')) { f += 55; push('ok', '<b>UPI & COD at checkout</b> fixes the biggest leak (checkout → purchase).', 'BOFU · FMOT'); } else push('no', 'You left the <b>checkout leak</b> open. Shoppers told us they want UPI / COD.', 'BOFU · FMOT');
      if (fx.includes('f2')) { f += 35; push('ok', '<b>Visible reviews</b> win the ZMOT: social proof lifts add-to-cart.', 'ZMOT · Social proof'); }
      if (fx.includes('f4')) { f += 22; push('mid', '<b>Referral program</b> builds advocacy (TMOT), but it is slow to pay off while the funnel still leaks.', 'TMOT · Advocacy'); }
      if (fx.includes('f3')) { f += 12; push('mid', '<b>Brew-guides blog</b> is good TOFU, but robots.txt currently blocks /blog/ (see Round 2), so search engines can’t find it yet.', 'TOFU · Crawling'); }
      if (fx.includes('f5')) { f -= 10; push('no', '<b>Full-screen exit popup:</b> an intrusive interstitial that hurts mobile UX and trains people to expect discounts.', 'Mobile UX · BOFU mistakes'); }
      parts.push(Math.max(0, Math.min(100, f)));
    }
    if (round === 2) {
      const d = dec.r2 || {}; const target = (dec.r1 || {}).target || 'pro';
      const kws = d.keywords || []; let ks = 0; const stages = new Set();
      kws.forEach(({ id, page }) => {
        const k = D.keywords.find(x => x.id === id); const pt = D.pageTypes[page]; stages.add(pt.stage);
        const match = pt.intent === k.intent; const reach = k.kd <= 50; const fit = (k.seg[target] || 0) > 0.15 || k.rel >= 0.8;
        ks += k.rel * (match ? 1 : 0.4) * (reach ? 1 : 0.25) * (fit ? 1 : 0.7);
        if (!match) push('no', '“' + k.kw + '” is <b>' + k.intent + '</b> intent but mapped to a ' + pt.label + '. Intent mismatch costs ~8 ranking positions.', 'Search intent');
        if (!reach) push('no', '“' + k.kw + '” has KD ' + k.kd + '. With domain authority 22 we can’t realistically rank.', 'Keyword difficulty');
        if (k.rel < 0.3) push('no', '“' + k.kw + '” brings traffic that will never buy. Relevance beats volume.', 'Keyword relevance');
      });
      let kScore = kws.length ? Math.min(100, ks / Math.min(5, Math.max(3, kws.length)) * 100) : 0;
      if (stages.size === 3) { kScore = Math.min(100, kScore + 10); push('ok', 'Your keywords cover <b>TOFU, MOFU and BOFU</b>, a full-funnel search footprint.', 'Map keywords to funnel'); }
      else push('mid', 'Your keyword set covers ' + stages.size + ' of 3 funnel stages.', 'Map keywords to funnel');
      parts.push(kScore);
      const fixes = d.seoFixes || []; const val = D.seoIssues.filter(i => fixes.includes(i.id)).reduce((a, i) => a + i.value, 0);
      const sScore = Math.round(100 * val / KBEST); parts.push(sScore);
      if (!fixes.includes('s1') || !fixes.includes('s2')) push('no', 'You skipped a <b>1-hour critical fix</b> (robots.txt / noindex). Pages that can’t be crawled or indexed can’t rank, whatever else you do.', 'Crawling & indexing');
      else push('ok', 'Fixed <b>robots.txt</b> and <b>noindex</b> first: the cheapest, highest-impact fixes.', 'Crawling & indexing');
      push(sScore >= 85 ? 'ok' : sScore >= 60 ? 'mid' : 'no', 'Your SEO sprint captured <b>' + sScore + '%</b> of the best possible impact for 40 dev hours.', 'Prioritising technical SEO');
      parts.push(d.blackHat === true ? 0 : 100);
      push(d.blackHat === true ? 'no' : 'ok', d.blackHat === true ? '<b>You bought the RankRocket package.</b> Expect a short spike, then a manual action from Google.' : '<b>Declined the black-hat offer.</b> White-hat SEO is slower but lasts.', 'White vs black hat');
      const post = d.post || {}; const q = E.contentQuality(dec, target); let cScore = Math.round(q * 100);
      const cta = D.anatomy.cta.find(c => c.id === post.cta);
      if (cta && cta.dark) { cScore = Math.max(0, cScore - 30); push('no', 'Your CTA uses <b>fake urgency</b> (a resetting timer): a classic BOFU mistake.', 'Anatomy of content · CTA'); }
      push(cScore >= 75 ? 'ok' : cScore >= 50 ? 'mid' : 'no', 'Your post scores <b>' + cScore + '/100</b> for hook strength and fit with ' + D.segments[target].short + '.', 'Anatomy of content');
      parts.push(cScore);
    }
    if (round === 3) {
      const d = dec.r3 || {}; const b = Object.assign({}, E.DEFAULTS.r3.budget, d.budget || {}); const tot = Object.values(b).reduce((a, v) => a + v, 0);
      const share = k => b[k] / Math.max(1, tot);
      const ranges = { search: [0.2, 0.38], social: [0.12, 0.3], creator: [0.08, 0.22], content: [0.08, 0.2], email: [0.07, 0.18], pr: [0.04, 0.15] };
      let bs = 0; const names = { search: 'Search ads', social: 'Paid social', creator: 'Creators', content: 'Content & SEO', email: 'Email & WhatsApp', pr: 'PR & reviews' };
      Object.keys(ranges).forEach(k => { const [lo, hi] = ranges[k]; const s = share(k); const dist = s < lo ? (lo - s) : s > hi ? (s - hi) : 0; bs += Math.max(0, 1 - dist * 5); });
      let bScore = Math.round(bs / 6 * 100);
      if (tot < 360000) { bScore -= 10; push('mid', 'You left <b>₹' + (400000 - tot).toLocaleString('en-IN') + '</b> unspent. Fine if deliberate, but growth suffers.', 'Budgeting'); }
      if (share('email') < 0.05) push('no', 'Almost no budget for <b>Email & WhatsApp</b>: retention is the cheapest revenue you have.', 'Retention campaigns · CRM');
      if (share('content') < 0.05) push('no', 'No <b>Content & SEO</b> budget: owned media compounds over time.', 'Owned media');
      if (bScore >= 75) push('ok', 'A balanced <b>PESO mix</b>: paid for reach, owned for compounding, earned for trust.', 'PESO model');
      parts.push(Math.max(0, bScore));
      const target = (dec.r1 || {}).target || 'pro';
      const kws = d.adKeywords || []; const rel = kws.length ? kws.reduce((a, id) => a + D.keywords.find(x => x.id === id).rel, 0) / kws.length : 0;
      let cs = rel * 50 + ({ a1: 30, a2: 15, a3: 0, a0: 5 }[d.adCopy] || 0) + (d.socialAudience === target ? 20 : 5);
      if (kws.includes('k1')) push('no', 'Bidding on the head term <b>“coffee”</b>: expensive, vague intent, low quality score.', 'Short-tail vs long-tail in PPC');
      if (rel >= 0.8) push('ok', 'Search keywords are <b>relevant and specific</b> → higher quality score and lower CPC.', 'SEM · Quality score');
      if (d.adCopy === 'a1') push('ok', 'Ad copy has the keyword, a USP and a risk-reducing CTA (<b>“cancel anytime”</b>).', 'Ad copy · BOFU');
      else push('mid', 'Ad copy could be more relevant. Quality score rewards keyword + benefit + clear CTA.', 'Ad copy');
      if (d.socialAudience !== target) push('mid', 'Paid social audience differs from your Round 1 target. Consistency compounds.', 'Targeting');
      const cr = D.creators[d.creator]; if (cr) cs = cs * 0.8 + 20 * Math.min(1, cr.mix[target] / 0.6);
      parts.push(Math.round(Math.min(100, cs)));
    }
    const score = parts.length ? Math.round(parts.reduce((a, v) => a + v, 0) / parts.length) : 0;
    return { score, items };
  }

  function bizScore(res) {
    const t = res.totals;
    return Math.round(Math.max(0, Math.min(100, 52 + t.contribution / 6000 + (t.roas - 2) * 8)));
  }

  // ---------- chat script ----------
  function script(round, ctx) {
    const R = ctx.R; const f = MP.FMT;
    if (round === 1) {
      const o = R[0].totals, s = R[-1].totals;
      return [
        { from: 'ananya', text: `<p>Hello ${ctx.name}! Welcome to <b>Monsoon Bean Co.</b> ☕ We roast South Indian coffee in small batches and deliver it fresh, mostly as a ₹799 monthly subscription.</p><p>I’ve shared our company brief with you. It’s in the tools panel whenever you need it.</p>`, attach: 'brief' },
        { from: 'ananya', text: `<p>October was strange. After the <b>@campusfoodie</b> Reels, traffic went up <b>${f.pct((o.sessions - s.sessions) / s.sessions)}</b>, but we made a loss of <b>${f.inr(-o.contribution)}</b> on ${f.inr(o.spend)} of marketing. More visitors, almost no extra sales.</p><p>I need to understand why before we spend another rupee.</p>` },
        { from: 'kabir', text: `<p>Hi! I’m Kabir, your manager. This month (November) you have three tasks, on the left:</p><p>1️⃣ <b>Diagnose</b> the funnel in Pulse Analytics<br>2️⃣ Choose our <b>target customer & positioning</b><br>3️⃣ Pick two <b>website fixes</b> for Dev to ship</p><p>Once all three are done, the month runs and you’ll see the results. Good luck!</p>`, reply: 'Sounds good!' }
      ];
    }
    if (round === 2) {
      return [
        { from: 'kabir', text: `<p>December is about <b>search</b>. Our domain authority is 22 and Brewhaus outranks us on almost everything. Pick your keywords carefully: relevance and intent beat volume.</p>` },
        { from: 'dev', text: `<p>Hey 👋 Dev here. I ran <b>SiteDoctor</b> on the site: 12 issues. I have <b>40 hours</b> this month, so I can’t fix them all. Tell me what matters most.</p><p>Also… someone called RankRocket emailed us. Have a look in the Inbox.</p>` },
        { from: 'farah', text: `<p>And I need a <b>hero post</b> for paid social and our creator partner. Build it in Socialite with the Hook → Teaser → Substance → Wrap-up → CTA structure.</p>`, reply: 'On it!' }
      ];
    }
    if (round === 3) {
      const pen = ctx.penaltyComing;
      const m = [
        { from: 'meera', text: `<p>Good news: the board approved <b>₹4,00,000</b> for January. Bad news: I want to see <b>ROAS above 2×</b> and a positive contribution margin. Plan it in Ledgr.</p>` },
        { from: 'farah', text: `<p>I’ll set up whatever you plan in Adwise. Also, before I move money, please check December’s ad report and do the math. Meera insists 😅</p>` }
      ];
      if (pen) m.push({ from: 'dev', text: `<p>⚠️ Heads up: Search Console shows a <b>manual action for “Unnatural links to your site”</b> from the RankRocket backlinks. Our organic traffic will take a big hit in January.</p>` });
      m[m.length - 1].reply = 'Let’s do this';
      return m;
    }
    return [];
  }

  return { months, monthsLong, people, tools, rounds, tasks, Q, rubric, bizScore, script, funnelSteps, benchmarks, funnelRates, ltv, adLines, KBEST };
})();
