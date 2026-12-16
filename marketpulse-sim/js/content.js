/* MarketPulse — rounds, tasks, questions, chat script, rubrics. */
window.MP = window.MP || {};
MP.CONTENT = (function () {
  const D = MP.DATA, E = MP.ENGINE;
  const months = { '-1': 'Sep', 0: 'Oct', 1: 'Nov', 2: 'Dec', 3: 'Jan', 4: 'Feb' };
  const monthsLong = { '-1': 'September', 0: 'October', 1: 'November', 2: 'December', 3: 'January', 4: 'February' };
  const NR = 4;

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
    inbox: { name: 'Inbox', url: 'mail.monsoonbean.in', ic: '✉', color: '#4a5568' },
    pagecraft: { name: 'PageCraft CMS', url: 'pagecraft.io/editor/products/filter-coffee', ic: 'Pc', color: '#2f6f4f' },
    mailbird: { name: 'Mailbird', url: 'app.mailbird.co/campaigns', ic: 'M', color: '#b7791f' },
    askly: { name: 'Askly AI', url: 'askly.ai/search', ic: '✦', color: '#3b3bb3' },
    bench: { name: 'Industry benchmarks', url: 'drive.monsoonbean.in/benchmarks', ic: '%', color: '#0f766e' },
    strategy: { name: 'Strategy board', url: 'drive.monsoonbean.in/strategy', ic: '▦', color: '#334155' },
    linkscope: { name: 'LinkScope', url: 'linkscope.io/backlinks', ic: '⛓', color: '#6d28d9' },
    speedlab: { name: 'SpeedLab', url: 'speedlab.dev/mobile', ic: '⚡', color: '#b45309' },
    testlab: { name: 'TestLab', url: 'testlab.app/experiments', ic: 'AB', color: '#0369a1' },
    reviews: { name: 'ReviewDesk', url: 'reviewdesk.io/inbox', ic: '★', color: '#ca8a04' },
    cohorts: { name: 'Cohort Lens', url: 'pulse.app/cohorts', ic: 'C', color: '#047857' },
    news: { name: 'Marketing Today', url: 'marketingtoday.in', ic: 'N', color: '#9b2c2c' }
  };

  const rounds = {
    1: { title: 'Diagnose & Define', topics: 'STP, personas, funnel, moments of truth, PESO',
      goal: 'Find out why October’s traffic spike didn’t turn into sales, pick who to serve, and fix the biggest leak.' },
    2: { title: 'Get Found', topics: 'SEO pillars, on/off-page, keywords, content anatomy, mobile SEO',
      goal: 'Win the Zero Moment of Truth: rank for the searches your customers actually make.' },
    3: { title: 'Pay to Play', topics: 'SEM, social media marketing & analytics · CTR, CPC, CPM, ROAS',
      goal: 'Spend ₹4,00,000 across PESO channels and prove every rupee works.' },
    4: { title: 'Retain & Future-proof', topics: 'Email marketing, GEO/AEO, privacy & ethics, strategy',
      goal: 'Turn buyers into loyal subscribers, show up in AI answers, play fair with data and pitch the plan to the board.' }
  };

  // Each task arrives as a story brief from a colleague (chat), Hubro-style.
  const tasks = [
    { id: 't11', round: 1, name: 'Funnel & traffic diagnosis', who: 'ananya', tool: 'pulse', tools: ['pulse', 'leadbook', 'bench', 'brief'],
      intro: 'October traffic jumped after the @campusfoodie Reels, but revenue fell. Use Pulse Analytics (filters + funnel) and Leadbook to work out what really happened.',
      brief: 'Before we spend another rupee, I need to know what went wrong in October. Dig into Pulse: where did the traffic come from, who bounced, and where in the funnel do we leak?',
      concepts: ['Digital marketing funnel', 'Web analytics', 'Bounce rate'] },
    { id: 't12', round: 1, name: 'Target customer & positioning', who: 'kabir', tool: 'leadbook', tools: ['leadbook', 'pulse', 'brief'],
      intro: 'Choose who Monsoon Bean should serve (STP), how to position the brand, and which creator should carry the message next month.',
      brief: 'Thanks for the diagnosis. Now the big call: <b>who do we build November around?</b> Leadbook has segment economics and creator audiences. Pick a target, a positioning and a creator.',
      concepts: ['STP', 'Digital customer persona', 'Positioning'] },
    { id: 't13', round: 1, name: 'Customer journey map & fixes', who: 'dev', tool: 'brief', tools: ['brief', 'pulse', 'leadbook'],
      intro: 'Map Riya’s journey to the moments of truth (Assignment 1), then choose the two website changes that fix the biggest leaks.',
      brief: 'I can ship <b>two</b> website changes this month. Could you first map a real customer journey to the moments of truth? It’ll tell us which leaks matter most.',
      concepts: ['ZMOT · FMOT · SMOT · TMOT', 'Customer journey map', 'PESO model'] },
    { id: 't14', round: 1, name: 'Persona builder', who: 'farah', tool: 'leadbook', tools: ['leadbook', 'pulse', 'brief'],
      intro: 'Build the digital customer persona for your primary target (Assignment 2). Every campaign brief from now on will use it, and a sharp persona makes our content land better.',
      brief: 'I can’t write ads for “everyone” 😅 Build me a <b>persona card</b> for the target you chose: age, goals, pain points, channels and what makes them buy. Use Leadbook’s interviews.',
      concepts: ['Digital consumer persona', 'Buyer persona', 'Customer insight'] },
    { id: 't15', round: 1, name: 'Growth strategy (BCG & Ansoff)', who: 'ananya', tool: 'strategy', tools: ['strategy', 'brief', 'leadbook'],
      intro: 'Classify our product lines on the BCG matrix, then choose the Ansoff growth move for next quarter.',
      brief: 'The investors keep asking “what’s the growth strategy?” Look at our product portfolio on the <b>Strategy board</b>, tell me which lines are stars and cash cows, and pick our growth move.',
      concepts: ['BCG matrix', 'Ansoff matrix', 'Marketing strategy'] },
    { id: 't16', round: 1, name: '7Ps marketing-mix audit', who: 'meera', tool: 'strategy', tools: ['strategy', 'leadbook', 'brief'],
      intro: 'A subscription is a service as much as a product. Match each customer complaint to one of the 7Ps, then fund two fixes.',
      brief: 'Cancellations are eating our margin. I’ve pulled the top complaints onto the <b>Strategy board</b>. Which of the 7Ps is each one about, and which two fixes should I fund?',
      concepts: ['Marketing mix 4P / 7P', 'Services marketing', 'Retention'] },

    { id: 't21', round: 2, name: 'Keyword strategy', who: 'kabir', tool: 'searchly', tools: ['searchly', 'pulse', 'leadbook'],
      intro: 'Pick up to 5 keywords to target organically and map each to the right page type. Our domain authority is only 22, so choose battles you can win.',
      brief: 'December is about <b>search</b>. Brewhaus outranks us on almost everything and our domain authority is 22. Pick keywords we can actually win, and map each one to the right page.',
      concepts: ['Search intent', 'Short- vs long-tail', 'Gap & overlap keywords', 'Funnel mapping'] },
    { id: 't22', round: 2, name: 'SEO audit sprint', who: 'dev', tool: 'sitedoctor', tools: ['sitedoctor', 'inbox', 'pulse'],
      intro: 'SiteDoctor found 12 issues. Dev has 40 hours this month. Prioritise the fixes, and decide what to do about the email in the inbox.',
      brief: 'I ran SiteDoctor: <b>12 issues</b>, and I only have 40 hours. Tell me what matters most. Also… someone called RankRocket emailed us. Have a look in the Inbox. 👀',
      concepts: ['Crawling · Indexing · Ranking', 'Page speed (LCP, CLS)', 'Mobile-first', 'White vs black hat'] },
    { id: 't23', round: 2, name: 'Content that converts', who: 'farah', tool: 'socialite', tools: ['socialite', 'leadbook'],
      intro: 'Build next month’s hero post with the anatomy of content. It will run on paid social and with our creator partner.',
      brief: 'I need a <b>hero post</b> for paid social and our creator partner. Build it in Socialite with Hook → Teaser → Substance → Wrap-up → CTA, for your persona.',
      concepts: ['Hook → Teaser → Substance → Wrap-up → CTA', 'Persona fit'] },
    { id: 't24', round: 2, name: 'On-page SEO copy', who: 'dev', tool: 'pagecraft', tools: ['pagecraft', 'searchly'],
      intro: 'Write the title tag, meta description, H1 and URL slug for our main product page in PageCraft. A live Google preview and checklist score your copy.',
      brief: 'Last one from me this month: our product page title is literally “Home | Product 1” 🤦 Write a proper <b>title, meta description, H1 and URL</b> in PageCraft for your main product keyword.',
      concepts: ['On-page SEO', 'Title tag & meta description', 'SERP CTR'] },
    { id: 't25', round: 2, name: 'Off-page SEO & link building', who: 'kabir', tool: 'linkscope', tools: ['linkscope', 'searchly', 'inbox'],
      intro: 'Brewhaus has seven times our referring domains. Choose three link-building tactics for December, white-hat only if you want them to last.',
      brief: 'Brewhaus has <b>310 sites</b> linking to it; we have 41. That’s a big reason they outrank us. Look at <b>LinkScope</b> and choose three ways to earn links.',
      concepts: ['Off-page SEO', 'Backlinks & domain authority', 'White vs black hat'] },
    { id: 't26', round: 2, name: 'Mobile speed & Core Web Vitals', who: 'dev', tool: 'speedlab', tools: ['speedlab', 'pulse', 'sitedoctor'],
      intro: 'Most visitors arrive on phones. Read the SpeedLab mobile report, then pick the two fixes with the biggest impact.',
      brief: 'Most of our visitors are on phones, and SpeedLab says the mobile site is <b>slow</b>. Read the report and pick two speed fixes for me.',
      concepts: ['Mobile SEO', 'LCP · CLS · INP · TBT', 'Page experience'] },

    { id: 't31', round: 3, name: 'PESO budget plan', who: 'meera', tool: 'ledgr', tools: ['ledgr', 'pulse', 'adwise', 'bench'],
      intro: 'Finance has approved ₹4,00,000 for January. Split it across Paid, Earned, Shared and Owned media.',
      brief: 'Good news: the board approved <b>₹4,00,000</b> for January. Bad news: I want <b>ROAS above 2×</b> and a positive contribution margin. Plan the split in Ledgr.',
      concepts: ['PESO model', 'Diminishing returns', 'Retention vs acquisition'] },
    { id: 't32', round: 3, name: 'Campaign setup', who: 'farah', tool: 'adwise', tools: ['adwise', 'searchly', 'leadbook'],
      intro: 'Set up the January search campaign and choose the audience for paid social and the creator partner.',
      brief: 'I’ll launch whatever you configure in Adwise: search keywords, bids, ad copy, the paid-social audience and the creator.',
      concepts: ['SEM', 'Quality score', 'Ad relevance', 'Audience targeting'] },
    { id: 't33', round: 3, name: 'Ad performance math', who: 'meera', tool: 'adwise', tools: ['adwise', 'pulse', 'bench'],
      intro: 'Before money moves, Meera wants proof you can read an ad report. Calculate the metrics from December’s actual numbers (Assignment 3).',
      brief: 'Before I release a rupee, show me you can read an ad report. Work out CTR, CPC, CPM, CPA and ROAS from December’s numbers in Adwise.',
      concepts: ['CTR · CPC · CPM · CPA · ROAS', 'Assignment 3'] },
    { id: 't34', round: 3, name: 'Social media content analysis', who: 'kabir', tool: 'socialite', tools: ['socialite', 'bench', 'news'],
      intro: 'Analyse our last eight Instagram posts in Socialite › Insights. Work out what actually drives orders, then choose the content pillars for January.',
      brief: 'Our most-liked post sold almost nothing 🤔 Open <b>Socialite › Insights</b>, work out which content actually drives orders, and pick our three content pillars for January.',
      concepts: ['Engagement rate', 'Content pillars', 'Vanity vs value metrics'] },
    { id: 't35', round: 3, name: 'A/B test readout', who: 'farah', tool: 'testlab', tools: ['testlab', 'pulse', 'bench'],
      intro: 'Read the product-page experiment in TestLab, calculate conversion rates and lift, and decide which variant ships.',
      brief: 'Our product-page test finished. My gut says the red button won 😄 Can you read the <b>TestLab</b> results properly and tell me which version we ship?',
      concepts: ['A/B testing', 'Conversion rate & lift', 'Statistical significance'] },
    { id: 't36', round: 3, name: 'Attribution & channel credit', who: 'meera', tool: 'testlab', tools: ['testlab', 'pulse', 'ledgr'],
      intro: 'The same orders look very different under first-click, last-click and linear attribution. Read the model comparison and choose how we credit channels.',
      brief: 'Farah says paid social barely converts. Kabir says it starts most journeys. Who’s right? Check <b>TestLab › Attribution</b> before I set next quarter’s budget.',
      concepts: ['Attribution models', 'Customer journey', 'Marketing analytics'] },

    { id: 't41', round: 4, name: 'Email retention campaign', who: 'farah', tool: 'mailbird', tools: ['mailbird', 'bench', 'leadbook'],
      intro: 'Read December’s newsletter report, then build February’s retention email: audience, subject line, send time and offer.',
      brief: 'Retention is the cheapest revenue we have. Read December’s newsletter numbers in <b>Mailbird</b>, then build February’s campaign to win back subscribers.',
      concepts: ['Email marketing', 'Open rate · CTR · Unsubscribe rate', 'Segmentation'] },
    { id: 't42', round: 4, name: 'GEO: show up in AI answers', who: 'dev', tool: 'askly', tools: ['askly', 'news', 'pulse'],
      intro: 'More people now ask AI assistants for coffee advice instead of clicking links. See how Askly AI answers today and choose three tactics to earn citations.',
      brief: 'Weird one: people are asking AI assistants “best filter coffee to order online” and <b>we’re never mentioned</b>. See what Askly AI says, then choose three GEO tactics.',
      concepts: ['GEO / AEO', 'Zero-click search', 'E-E-A-T'] },
    { id: 't43', round: 4, name: 'Privacy & ethics calls', who: 'ananya', tool: 'news', tools: ['news', 'inbox', 'bench'],
      intro: 'Four colleagues bring you a shortcut each. Decide what Monsoon Bean does. Some shortcuts lift short-term numbers but cost trust (and sometimes break the law).',
      brief: 'The team has brought me four “growth hacks” this week. I want <b>your</b> call on each, before we do anything we regret. Our brand is built on trust.',
      concepts: ['Data privacy (DPDP Act)', 'Influencer disclosure (ASCI)', 'Dark patterns'] },
    { id: 't44', round: 4, name: 'Board memo', who: 'ananya', tool: 'pulse', tools: ['pulse', 'ledgr', 'leadbook'],
      intro: 'Write the memo for next quarter’s board meeting: three strategic priorities, one north-star metric and a short summary of what you learned.',
      brief: 'Final ask: the board meets next week. Write me a short <b>memo</b>: three priorities for next quarter, the one metric we should steer by, and what we learned.',
      concepts: ['Marketing strategy', 'North-star metric', 'Evidence-based decisions'] },
    { id: 't45', round: 4, name: 'Online reputation response', who: 'meera', tool: 'reviews', tools: ['reviews', 'bench', 'news'],
      intro: 'A 1-star review is climbing to the top of our Google listing. Read ReviewDesk, then choose how Monsoon Bean replies.',
      brief: 'A very angry <b>1-star review</b> is now the first thing people see on Google. 23 people found it helpful. How do we respond?',
      concepts: ['Online reputation management', 'TMOT & ZMOT', 'Earned media'] },
    { id: 't46', round: 4, name: 'Customer lifetime value', who: 'kabir', tool: 'cohorts', tools: ['cohorts', 'ledgr', 'mailbird'],
      intro: 'Use the October subscriber cohort to work out retention, payback period and lifetime value, then pick two retention levers.',
      brief: 'Last question before the board: is a subscriber actually <b>worth</b> what we pay to acquire them? Work it out in <b>Cohort Lens</b>, then pick two retention levers.',
      concepts: ['Customer lifetime value (CLV)', 'CAC payback', 'Retention & churn'] },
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

  const BCG = ['Star', 'Cash cow', 'Question mark', 'Dog'];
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
      answer: () => 'Digital consumer persona', concept: 'Buyer vs digital consumer persona ', explain: 'Digital consumer personas are driven by ease, speed and engagement, on mobile-first platforms.' },
    // ---- t13
    ...D.touchpoints.map(tp => ({ id: 'q' + tp.id, task: 't13', tool: 'brief', text: 'Riya’s journey · “' + tp.text + '”. Which moment is this?', type: 'mc',
      options: () => D.stages, answer: () => tp.stage, concept: 'Customer journey map (Assignment 1)',
      explain: { Stimulus: 'Stimulus: the trigger that makes her aware of a need.', ZMOT: 'Zero Moment of Truth: online research before deciding.', FMOT: 'First Moment of Truth: the first encounter with the product or its page.', SMOT: 'Second Moment of Truth: the experience of using the product.', TMOT: 'Third Moment of Truth: advocacy, which becomes someone else’s ZMOT.' }[tp.stage] })),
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
      answer: ({ R }) => argmax(adLines(R[2]), l => -(l.rev / Math.max(1, l.cost))).name, concept: 'Optimisation with data', explain: 'Cut the lowest-ROAS line first and reinvest where returns are higher.' },
    // ---- t14 persona
    { id: 'q41', task: 't14', tool: 'leadbook', text: 'Which source should a persona be built from?', type: 'mc',
      options: () => ['Customer interviews, surveys & purchase data', 'The founder’s gut feeling', 'A competitor’s Instagram bio', 'Whatever the biggest segment looks like'],
      answer: () => 'Customer interviews, surveys & purchase data', concept: 'Personas are research-based', explain: 'A persona is a semi-fictional profile built from real research, not assumptions.' },
    // ---- t24 on-page
    { id: 'q42', task: 't24', tool: 'pagecraft', text: 'Google usually shows about how many characters of a title tag before cutting it off?', type: 'mc',
      options: () => ['15–20', '50–60', '120–160', '300+'], answer: () => '50–60', concept: 'Title tags', explain: 'Keep titles to roughly 50–60 characters with the keyword near the start.' },
    { id: 'q43', task: 't24', tool: 'pagecraft', text: 'The meta description is not a direct ranking factor. Why write a good one?', type: 'mc',
      options: () => ['It raises click-through rate from the results page', 'It hides keywords from users', 'It speeds up the page', 'It is required for indexing'],
      answer: () => 'It raises click-through rate from the results page', concept: 'On-page SEO: snippets', explain: 'A relevant, persuasive snippet earns more clicks for the same ranking.' },
    // ---- t34 social analysis
    { id: 'q44', task: 't34', tool: 'socialite', text: 'Engagement rate of post P6 = (likes + comments + shares + saves) ÷ reach. In %?', type: 'num', unit: '%',
      answer: () => { const p = D.socialPosts.find(x => x.id === 'P6'); return (p.likes + p.comments + p.shares + p.saves) / p.reach * 100; }, concept: 'Engagement rate', explain: 'Total interactions divided by reach × 100.' },
    { id: 'q45', task: 't34', tool: 'socialite', text: 'Which content pillar drives the most orders per 1,000 people reached?', type: 'mc',
      options: () => D.pillars, answer: () => argmax(D.pillars, pl => { const ps = D.socialPosts.filter(p => p.pillar === pl); return ps.reduce((a, p) => a + p.orders, 0) / ps.reduce((a, p) => a + p.reach, 0); }),
      concept: 'Value vs vanity metrics', explain: 'Sum orders and reach per pillar. Memes win likes but almost no orders.' },
    { id: 'q46', task: 't34', tool: 'socialite', text: 'Which post format converts reach into orders best?', type: 'mc',
      options: () => ['Reel', 'Carousel', 'Static', 'Story'], answer: () => argmax(['Reel', 'Carousel', 'Static', 'Story'], f => { const ps = D.socialPosts.filter(p => p.format === f); return ps.reduce((a, p) => a + p.orders, 0) / ps.reduce((a, p) => a + p.reach, 0); }),
      concept: 'Format analysis', explain: 'Reels win reach; saved, swipeable carousels win orders per person reached.' },
    // ---- t41 email
    { id: 'q47', task: 't41', tool: 'mailbird', text: 'Open rate of the December newsletter (opens ÷ delivered), in %?', type: 'num', unit: '%',
      answer: () => D.emailReport.opens / D.emailReport.delivered * 100, concept: 'Email metrics: open rate', explain: 'Open rate = unique opens ÷ delivered × 100.' },
    { id: 'q48', task: 't41', tool: 'mailbird', text: 'Click-through rate (clicks ÷ delivered), in %?', type: 'num', unit: '%',
      answer: () => D.emailReport.clicks / D.emailReport.delivered * 100, concept: 'Email metrics: CTR', explain: 'CTR = unique clicks ÷ delivered × 100.' },
    { id: 'q49', task: 't41', tool: 'mailbird', text: 'Unsubscribe rate (unsubscribes ÷ delivered), in %?', type: 'num', unit: '%',
      answer: () => D.emailReport.unsubs / D.emailReport.delivered * 100, concept: 'Email metrics: list health', explain: 'Above ~0.5% is a warning sign: too frequent or irrelevant emails.' },
    // ---- t42 GEO
    { id: 'q50', task: 't42', tool: 'news', text: 'In digital marketing, GEO stands for…', type: 'mc',
      options: () => ['Geographic Expansion Opportunity', 'Generative Engine Optimization', 'Global Email Outreach', 'Google Earnings Overview'],
      answer: () => 'Generative Engine Optimization', concept: 'GEO / AEO', explain: 'Optimising content so AI answer engines understand, trust and cite it.' },
    { id: 'q51', task: 't42', tool: 'askly', text: 'When an AI overview answers the question on the results page itself, the result is often a…', type: 'mc',
      options: () => ['Zero-click search', 'Bounce', 'Conversion', 'Backlink'], answer: () => 'Zero-click search', concept: 'Zero-click search', explain: 'Users get the answer without visiting any site, so being cited matters more than ranking alone.' },
    // ---- t43 ethics
    { id: 'q52', task: 't43', tool: 'news', text: 'Which Indian law governs how businesses collect and use personal data?', type: 'mc',
      options: () => ['Digital Personal Data Protection Act, 2023', 'Consumer Protection Act, 1986', 'Information Technology Act, 1950', 'There is no such law'],
      answer: () => 'Digital Personal Data Protection Act, 2023', concept: 'Privacy regulation', explain: 'The DPDP Act requires consent and purpose limitation for personal data.' },
    { id: 'q53', task: 't43', tool: 'news', text: 'Which body issues India’s guidelines on influencer ad disclosure?', type: 'mc',
      options: () => ['ASCI', 'SEBI', 'TRAI', 'FSSAI'], answer: () => 'ASCI', concept: 'Influencer disclosure', explain: 'The Advertising Standards Council of India requires clear labels like “#ad” or “Paid partnership”.' },
    // ---- t44 memo
    { id: 'q54', task: 't44', tool: 'pulse', text: 'Which of these is a vanity metric for Monsoon Bean?', type: 'mc',
      options: () => ['Instagram likes', 'Repeat-order rate', 'Contribution margin', 'Cost per new customer'], answer: () => 'Instagram likes', concept: 'Vanity vs value metrics', explain: 'Likes are easy to grow and rarely tied to revenue. Steer by metrics that move the business.' },
    // ---- t15 BCG & Ansoff
    { id: 'q55', task: 't15', tool: 'strategy', text: 'On the BCG matrix, the Filter Coffee Subscription (high market growth, high relative share) is a…', type: 'mc',
      options: () => BCG, answer: () => 'Star', concept: 'BCG matrix', explain: 'High growth + high relative share = Star: invest to keep leading.' },
    { id: 'q56', task: 't15', tool: 'strategy', text: 'Brass filters & gift boxes (low growth, high relative share) are a…', type: 'mc',
      options: () => BCG, answer: () => 'Cash cow', concept: 'BCG matrix', explain: 'Low growth + high share = Cash cow: harvest cash to fund stars and question marks.' },
    { id: 'q57', task: 't15', tool: 'strategy', text: 'Single-origin bags (high growth, low relative share) are a…', type: 'mc',
      options: () => BCG, answer: () => 'Question mark', concept: 'BCG matrix', explain: 'High growth + low share = Question mark: invest selectively or drop.' },
    { id: 'q58', task: 't15', tool: 'strategy', text: 'Selling cold-brew cans to our existing subscribers is which Ansoff strategy?', type: 'mc',
      options: () => ['Market penetration', 'Product development', 'Market development', 'Diversification'], answer: () => 'Product development', concept: 'Ansoff matrix', explain: 'New product, existing market = Product development.' },
    // ---- t16 7Ps
    ...D.mixIssues.map((m, i) => ({ id: 'q' + (59 + i), task: 't16', tool: 'strategy', text: 'Complaint: “' + m.text + '”. Which P is this?', type: 'mc',
      options: () => D.sevenPs, answer: () => m.p, concept: 'Marketing mix (7Ps)', explain: { Process: 'Process: how the service is delivered (ordering, subscription management).', 'Physical evidence': 'Physical evidence: tangible cues of quality, like packaging.', People: 'People: everyone who serves the customer.', Place: 'Place: where and how the product reaches customers.' }[m.p] })),
    // ---- t25 off-page
    { id: 'q63', task: 't25', tool: 'linkscope', text: 'How many times more referring domains does Brewhaus have than Monsoon Bean? (e.g. 3.5)', type: 'num', unit: '×',
      answer: () => D.backlinks[0].refDomains / D.backlinks[1].refDomains, concept: 'Backlink gap analysis', explain: 'Referring domains ÷ our referring domains. Unique linking sites matter more than raw link count.' },
    { id: 'q64', task: 't25', tool: 'linkscope', text: 'A “nofollow” link…', type: 'mc',
      options: () => ['Tells search engines not to pass ranking credit through it', 'Is invisible to visitors', 'Is a penalty from Google', 'Only works on mobile'],
      answer: () => 'Tells search engines not to pass ranking credit through it', concept: 'Off-page SEO: link attributes', explain: 'Nofollow (and sponsored / ugc) links can still send traffic, but pass little or no ranking value.' },
    { id: 'q65', task: 't25', tool: 'linkscope', text: 'Which is an off-page SEO activity?', type: 'mc',
      options: () => ['Earning a mention in a food magazine', 'Writing a better title tag', 'Fixing robots.txt', 'Compressing images'],
      answer: () => 'Earning a mention in a food magazine', concept: 'On-page vs off-page SEO', explain: 'Off-page = signals from outside your site: links, mentions, reviews.' },
    // ---- t26 speed
    { id: 'q66', task: 't26', tool: 'speedlab', text: 'Our mobile LCP is 4.8 s. How does Google rate it?', type: 'mc',
      options: () => ['Good', 'Needs improvement', 'Poor'], answer: () => 'Poor', concept: 'Core Web Vitals thresholds', explain: 'LCP ≤ 2.5 s is good, 2.5–4 s needs improvement, above 4 s is poor.' },
    { id: 'q67', task: 't26', tool: 'speedlab', text: 'Which metric measures how quickly the page responds after a tap?', type: 'mc',
      options: () => ['LCP', 'CLS', 'INP', 'FCP'], answer: () => 'INP', concept: 'Core Web Vitals', explain: 'Interaction to Next Paint measures responsiveness to taps and clicks.' },
    { id: 'q68', task: 't26', tool: 'speedlab', text: 'How many of our five mobile metrics are in the “poor” range?', type: 'num', unit: 'metrics',
      answer: () => D.vitals.filter(v => v.val > v.poor).length, concept: 'Reading a page-speed report', explain: 'Compare each value with its “poor” threshold in SpeedLab.' },
    // ---- t35 A/B
    { id: 'q69', task: 't35', tool: 'testlab', text: 'Conversion rate of variant A (control), in %?', type: 'num', unit: '%',
      answer: () => { const v = D.abTest.variants[0]; return v.orders / v.visitors * 100; }, concept: 'Conversion rate', explain: 'Orders ÷ visitors × 100.' },
    { id: 'q70', task: 't35', tool: 'testlab', text: 'Conversion rate of variant B, in %?', type: 'num', unit: '%',
      answer: () => { const v = D.abTest.variants[1]; return v.orders / v.visitors * 100; }, concept: 'Conversion rate', explain: 'Orders ÷ visitors × 100.' },
    { id: 'q71', task: 't35', tool: 'testlab', text: 'Relative lift of B over A, in %?', type: 'num', unit: '%',
      answer: () => { const [a, b] = D.abTest.variants; return ((b.orders / b.visitors) / (a.orders / a.visitors) - 1) * 100; }, concept: 'Lift', explain: 'Lift = (CR of B ÷ CR of A − 1) × 100.' },
    { id: 'q72', task: 't35', tool: 'testlab', text: 'Variant C beat A slightly, with 31% confidence. What should we conclude?', type: 'mc',
      options: () => ['The difference could easily be chance: not significant', 'C is clearly better than A', 'C is clearly worse than A', 'We should ship C and B together'],
      answer: () => 'The difference could easily be chance: not significant', concept: 'Statistical significance', explain: 'Teams usually want ~95% confidence before calling a winner.' },
    // ---- t36 attribution
    { id: 'q73', task: 't36', tool: 'testlab', text: 'Under last-click attribution, which channel gets the most credit?', type: 'mc',
      options: () => D.attribution.map(a => a.ch), answer: () => argmax(D.attribution, a => a.last).ch, concept: 'Last-click attribution', explain: 'Last-click credits the final touch, which favours search and email.' },
    { id: 'q74', task: 't36', tool: 'testlab', text: 'Which channel is most undervalued by last-click compared with first-click?', type: 'mc',
      options: () => D.attribution.map(a => a.ch), answer: () => argmax(D.attribution, a => a.first - a.last).ch, concept: 'Attribution bias', explain: 'Find the biggest gap between first-click and last-click credit: the channel that starts journeys.' },
    { id: 'q75', task: 't36', tool: 'testlab', text: 'In the PESO and funnel terms we used, channels that mostly start journeys sit at the…', type: 'mc',
      options: () => ['Top of the funnel (TOFU)', 'Middle of the funnel (MOFU)', 'Bottom of the funnel (BOFU)'], answer: () => 'Top of the funnel (TOFU)', concept: 'Funnel & attribution', explain: 'Awareness channels start journeys; last-click hides their value.' },
    // ---- t45 reputation
    { id: 'q76', task: 't45', tool: 'reviews', text: 'What share of our Google reviews are 1-star, in %?', type: 'num', unit: '%',
      answer: () => D.reviewStats.dist[4] / D.reviewStats.count * 100, concept: 'Reading review data', explain: '1-star reviews ÷ total reviews × 100.' },
    { id: 'q77', task: 't45', tool: 'reviews', text: 'Who is a public reply to a negative review mainly for?', type: 'mc',
      options: () => ['Future customers reading it during their research (ZMOT)', 'Google’s ranking algorithm', 'Our competitors', 'Nobody: replies don’t matter'],
      answer: () => 'Future customers reading it during their research (ZMOT)', concept: 'Online reputation management', explain: 'One customer’s TMOT becomes many shoppers’ ZMOT. Prospects judge how you handle problems.' },
    // ---- t46 CLV
    { id: 'q78', task: 't46', tool: 'cohorts', text: 'What % of the October cohort is still subscribed in month 6?', type: 'num', unit: '%',
      answer: () => D.cohort.months[6] / D.cohort.start * 100, concept: 'Cohort retention', explain: 'Active in month 6 ÷ starting cohort × 100.' },
    { id: 'q79', task: 't46', tool: 'cohorts', text: 'How many months of contribution does it take to pay back the ₹1,450 CAC? (contribution per month = price × margin)', type: 'num', unit: 'months',
      answer: () => D.cohort.cac / (D.cohort.price * D.cohort.margin), concept: 'CAC payback period', explain: 'CAC ÷ (₹799 × 55%) monthly contribution per subscriber.' },
    { id: 'q80', task: 't46', tool: 'cohorts', text: '6-month CLV per starting subscriber: ₹ contribution over Month 0 to Month 5?', type: 'num', unit: '₹',
      answer: () => D.cohort.months.slice(0, 6).reduce((a, v) => a + v, 0) / D.cohort.start * D.cohort.price * D.cohort.margin, concept: 'Customer lifetime value', explain: 'Sum active subscribers in Months 0–5, divide by the starting cohort, multiply by monthly contribution.' }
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
      if (d.growth) {
        const g = D.growthMoves.find(x => x.id === d.growth); const v = Math.round(g.good * 100) * 0.7 + (d.sachets === 'divest' ? 30 : d.sachets === 'hold' ? 12 : 0); parts.push(Math.round(v));
        push(g.good >= 1 ? 'ok' : g.good >= 0.5 ? 'mid' : 'no', 'Growth move: <b>' + g.quad + '</b>. ' + (g.good >= 1 ? 'Lowest risk while the funnel is still being fixed.' : 'Ansoff risk rises as you move away from existing products and markets: ' + g.risk.toLowerCase() + ' risk.'), 'Ansoff matrix');
        push(d.sachets === 'divest' ? 'ok' : 'mid', 'Instant sachets are a <b>Dog</b> (low growth, low share). ' + (d.sachets === 'divest' ? 'Divesting frees cash for stars.' : 'Investing more rarely pays off.'), 'BCG matrix');
      }
      if ((d.mixFixes || []).length) {
        const mf = D.mixFixes.filter(x => d.mixFixes.includes(x.id)); const v = Math.round(mf.reduce((a, x) => a + x.good, 0) / 1.8 * 100); parts.push(Math.min(100, v));
        mf.forEach(x => push(x.good >= 0.7 ? 'ok' : 'no', '<b>' + x.p + '</b> fix: ' + x.text + '.' + (x.good < 0.5 ? ' This doesn’t address any complaint customers raised.' : ''), 'Marketing mix (7Ps)'));
      }
      if (d.persona) {
        const ps = Math.round(E.personaScore(dec) * 100); parts.push(ps);
        push(ps >= 75 ? 'ok' : ps >= 50 ? 'mid' : 'no', 'Your <b>persona card</b> matches ' + ps + '% of what Leadbook’s research says about ' + (D.segments[d.target] || { short: 'your target' }).short + '. Sharper personas make every post land better.', 'Digital customer persona (Assignment 2)');
      }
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
      if ((d.links || []).length) {
        const lt = D.linkTactics.filter(x => d.links.includes(x.id)); const bad = lt.filter(x => x.good < 0);
        const v = Math.max(0, Math.round(lt.reduce((a, x) => a + x.good, 0) / 2.9 * 100)); parts.push(Math.min(100, v));
        if (bad.length) push('no', '<b>' + bad.map(x => x.text).join('; ') + '</b>: link schemes like these break search guidelines and are discounted or penalised.', 'Black-hat link building');
        else push('ok', 'All three link tactics are <b>white-hat</b>: links you earn from relevant, trusted sites.', 'Off-page SEO');
      }
      if ((d.speed || []).length) {
        const sf = D.speedFixes.filter(x => d.speed.includes(x.id)); const v = Math.max(0, Math.round(sf.reduce((a, x) => a + x.good, 0) / 2 * 100)); parts.push(v);
        sf.forEach(x => push(x.good >= 0.8 ? 'ok' : 'no', x.good > 0 ? 'Speed fix: <b>' + x.text + '</b> improves ' + x.fixes + '.' : '<b>' + x.text + '</b> makes the mobile experience worse.', 'Core Web Vitals'));
      }
      if (d.onpage) {
        const op = E.onpageCheck(dec); const v = Math.round(op.score * 100); parts.push(v);
        push(v >= 80 ? 'ok' : v >= 50 ? 'mid' : 'no', 'Product-page copy passes <b>' + op.passed + ' of ' + op.checks.length + '</b> on-page checks for “' + op.kw + '”. Better snippets earn more clicks at the same rank.', 'On-page SEO');
      }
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
      if (d.abWinner) {
        parts.push({ B: 100, A: 45, C: 10 }[d.abWinner]);
        push(d.abWinner === 'B' ? 'ok' : 'no', d.abWinner === 'B' ? 'Shipped <b>variant B</b>: a large lift at 98% confidence. Reviews and risk-reducers win the FMOT.' : d.abWinner === 'C' ? 'Shipped <b>variant C</b> on a result that wasn’t significant: the “win” was likely noise.' : 'Kept the control even though B won clearly. You left conversions on the table.', 'A/B testing');
      }
      if (d.attrModel) {
        const m = D.attrModels.find(x => x.id === d.attrModel); parts.push(Math.round(m.good * 100));
        push(m.good >= 1 ? 'ok' : 'mid', m.good >= 1 ? 'A <b>multi-touch</b> view credits the channels that start journeys as well as those that close them.' : '<b>' + m.text.split(':')[0] + '</b> gives all the credit to one touch and misreads the journey.', 'Attribution models');
      }
      const pl = d.pillars || [];
      if (pl.length) {
        const v = Math.round(E.pillarScore(dec) * 100); parts.push(v);
        if (pl.includes('Memes & trends')) push('no', '<b>Memes & trends</b> had our biggest reach and fewest orders. Reach is a vanity metric when it doesn’t convert.', 'Vanity vs value metrics');
        push(v >= 80 ? 'ok' : 'mid', 'Content pillars: <b>' + pl.join(', ') + '</b>.' + (v >= 80 ? ' These drove the most orders per person reached.' : ' Some of these get attention but few orders.'), 'Content pillars');
      }
    }
    if (round === 4) {
      const d = dec.r4 || {}; const em = d.email || {}; const ef = E.emailFactor(dec);
      let es = Math.round(Math.min(1, ef.E) * 100);
      const sub = D.emailSubjects.find(x => x.id === em.subject);
      if (em.list === 'bought') { es = 0; push('no', '<b>Emailing a purchased list</b>: no consent, spam complaints and a damaged sender reputation.', 'Email marketing · consent'); }
      else if (em.list === 'lapsed') push('ok', 'Targeting <b>lapsed subscribers</b>: a segmented win-back list beats blasting everyone.', 'Email segmentation');
      else push('mid', 'A broader list works, but segmenting by behaviour (e.g. lapsed subscribers) lifts response.', 'Email segmentation');
      if (sub && sub.deceptive) { es = Math.max(0, es - 30); push('no', '<b>“Your order has shipped”</b> as a promo subject line is deceptive. It erodes trust and breaks email rules.', 'Email ethics'); }
      else if (em.subject === 'e2') push('ok', 'A <b>personalised, benefit-led subject line</b>.', 'Subject lines');
      else if (em.subject === 'e1') push('no', 'ALL CAPS, emojis and “FREE!!!” trigger spam filters.', 'Subject lines');
      if (em.offer === 'o3') push('mid', '<b>50% off</b> drives opens but trains subscribers to wait for discounts and cuts margin.', 'Offers & margin');
      parts.push(es);
      const g = D.geoTactics.filter(t => (d.geo || []).includes(t.id)); const gs = Math.round(Math.max(0, Math.min(1, g.reduce((a, t) => a + t.good, 0) / 3)) * 100);
      parts.push(gs);
      g.forEach(t => push(t.good >= 0.8 ? 'ok' : t.good > 0 ? 'mid' : 'no', '<b>' + t.title + '</b>: ' + t.note, 'GEO / AEO'));
      const eth = d.ethics || {}; let ok = 0;
      D.ethics.forEach(x => { if (eth[x.id] === x.good) ok++; else if (eth[x.id]) push('no', '<b>' + x.title + ':</b> ' + x.lesson, 'Ethics & privacy'); });
      parts.push(Math.round(ok / D.ethics.length * 100));
      if (ok === D.ethics.length) push('ok', 'You turned down <b>every shortcut</b> that traded trust for a short-term lift.', 'Ethics & privacy');
      if (d.reviewReply) {
        const rr = D.reviewReplies.find(x => x.id === d.reviewReply); parts.push(Math.max(0, Math.round(rr.good * 100)));
        push(rr.good >= 1 ? 'ok' : 'no', rr.good >= 1 ? 'Replied publicly, <b>owned the mistake and fixed it</b>: future shoppers see a brand that cares.' : rr.good < 0 ? '<b>Fake reviews</b> are deceptive, against platform rules and ASCI guidelines.' : 'A <b>' + rr.tone.toLowerCase() + '</b> response tells every future shopper how we treat problems.', 'Online reputation management');
      }
      if ((d.levers || []).length) {
        const lv = D.retentionLevers.filter(x => d.levers.includes(x.id)); parts.push(Math.max(0, Math.round(lv.reduce((a, x) => a + x.good, 0) / 1.9 * 100)));
        lv.forEach(x => push(x.good >= 0.8 ? 'ok' : 'no', x.good >= 0.8 ? 'Retention lever: <b>' + x.text + '</b>.' : x.id === 'rl4' ? '<b>Making cancelling harder</b> is a dark pattern: churn turns into angry reviews.' : '<b>' + x.text + '</b> ignores that keeping a subscriber is cheaper than finding a new one.', 'Retention & CLV'));
      }
      const m = d.memo || {}; const pr = D.memoOptions.filter(o => (m.priorities || []).includes(o.id));
      const ns = D.northStars.find(o => o.id === m.northStar);
      const words = (m.summary || '').trim().split(/\s+/).filter(Boolean).length;
      const ms = Math.round((pr.reduce((a, o) => a + o.good, 0) / 3) * 55 + (ns ? ns.good : 0) * 30 + Math.min(1, words / 60) * 15);
      parts.push(ms);
      push(ms >= 80 ? 'ok' : ms >= 55 ? 'mid' : 'no', 'Board memo: ' + (ns && ns.good === 1 ? 'a north star tied to <b>retained customers and margin</b>' : 'your north-star metric is <b>' + (ns ? ns.text : 'missing') + '</b>, which doesn’t capture profitable retention') + '; ' + pr.filter(o => o.good >= 0.7).length + ' of 3 priorities follow from the evidence.', 'Strategy & north-star metric');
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
        { from: 'ananya', text: `<p>Hello ${ctx.name}! Welcome to <b>Monsoon Bean Co.</b> ☕ We roast South Indian coffee in small batches and deliver it fresh, mostly as a ₹799 monthly subscription.</p><p>I’ve shared our company brief with you. Open it whenever you need it.</p>`, attach: 'brief' },
        { from: 'ananya', text: `<p>October was strange. After the <b>@campusfoodie</b> Reels, traffic went up <b>${f.pct((o.sessions - s.sessions) / s.sessions)}</b>, but we lost <b>${f.inr(-o.contribution)}</b> on ${f.inr(o.spend)} of marketing. More visitors, almost no extra sales.</p>` },
        { from: 'kabir', text: `<p>Hi! I’m Kabir, your manager. You’re with us for four months (Nov → Feb). Each month the team will send you <b>six tasks</b> here in the chat. When all of them are done, you run the month and see how the market responds.</p>`, reply: 'Sounds good!' }
      ];
    }
    if (round === 2) return [{ from: 'kabir', text: `<p>Welcome to <b>December</b>. With the funnel patched and a clear target, it’s time to get found when customers search.</p>`, reply: 'Let’s go!' }];
    if (round === 3) {
      const m = [{ from: 'ananya', text: `<p>January is our first big paid month. Every rupee has to earn its place.</p>` }];
      if (ctx.penaltyComing) m.push({ from: 'dev', text: `<p>⚠️ Heads up: Search Console shows a <b>manual action for “Unnatural links to your site”</b> from the RankRocket backlinks. Our organic traffic will take a big hit in January.</p>` });
      m[m.length - 1].reply = 'Let’s do this';
      return m;
    }
    if (round === 4) return [{ from: 'ananya', text: `<p>February is your last month with us. We have buyers; now we need <b>loyal</b> buyers, a place in tomorrow’s AI-led search, and a plan the board believes.</p>`, reply: 'Ready!' }];
    return [];
  }

  return { NR, months, monthsLong, people, tools, rounds, tasks, Q, rubric, bizScore, script, funnelSteps, benchmarks, funnelRates, ltv, adLines, KBEST };
})();
