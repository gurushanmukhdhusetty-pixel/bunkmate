/* MarketPulse — market engine.
   Deterministic: the same decisions always produce the same results, so
   instructors can reproduce and explain every number. */
window.MP = window.MP || {};

MP.ENGINE = (function () {
  const D = MP.DATA;
  const S = D.segments, SK = D.segKeys;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const has = (arr, id) => Array.isArray(arr) && arr.indexOf(id) >= 0;

  // Small deterministic "noise" so numbers do not look too clean
  function jitter(seed) { const x = Math.sin(seed * 9301 + 49297) * 233280; return 1 + ((x - Math.floor(x)) - 0.5) * 0.06; }

  const DEFAULTS = {
    r1: { target: null, secondary: null, positioning: null, creator: null, fixes: [] },
    r2: { keywords: [], seoFixes: [], blackHat: null, post: {} },
    r3: { budget: { search: 100000, social: 100000, creator: 60000, content: 60000, email: 40000, pr: 40000 },
      socialAudience: null, creator: null, adKeywords: ['k2', 'k4', 'k15'], bid: 'med', adCopy: 'a1' }
  };

  // ---- the plan the company runs in each month, given the player's decisions ----
  function planFor(round, dec) {
    const r1 = dec.r1 || {}, r2 = dec.r2 || {}, r3 = dec.r3 || {};
    if (round === -1) return { search: [['k1', 120000], ['k2', 30000]], social: 130000, socialTarget: null, creator: 45000, creatorKey: 'campus', email: 15000, content: 0, pr: 0, bid: 'med', adCopy: 'a0' };
    if (round === 0) return { search: [['k1', 143640], ['k2', 37620]], social: 140000, socialTarget: null, creator: 120000, creatorKey: 'campus', email: 15000, content: 0, pr: 0, bid: 'med', adCopy: 'a0' };
    if (round === 1 || round === 2) {
      return { search: [['k1', 50000], ['k2', 40000]], social: 130000, socialTarget: r1.target || null, socialSecondary: r1.secondary || null,
        creator: 100000, creatorKey: r1.creator || 'campus', email: 15000, content: round === 2 ? 0 : 0, pr: 0, bid: 'med', adCopy: 'a0' };
    }
    const b = Object.assign({}, DEFAULTS.r3.budget, r3.budget || {});
    const kws = (r3.adKeywords && r3.adKeywords.length ? r3.adKeywords : ['k2']);
    const per = b.search / kws.length;
    return { search: kws.map(k => [k, per]), social: b.social, socialTarget: r3.socialAudience || r1.target || null,
      socialSecondary: r1.secondary || null, creator: b.creator, creatorKey: r3.creator || r1.creator || 'campus',
      email: b.email, content: b.content, pr: b.pr, bid: r3.bid || 'med', adCopy: r3.adCopy || 'a1' };
  }

  const AD_COPY = {
    a0: { text: 'Coffee | Buy Coffee Online | Best Coffee', rel: 0.2 },
    a1: { text: 'Fresh-Roasted Filter Coffee | Delivered Monthly | ₹399 First Box, Cancel Anytime', rel: 1 },
    a2: { text: 'Monsoon Bean Co. | Premium Coffee Brand Since 2023 | Visit Our Website', rel: 0.5 },
    a3: { text: 'Cheapest Coffee in India!!! 50% OFF | Click Now', rel: 0.25 }
  };
  const BID = { low: { mul: 0.85, is: 0.32 }, med: { mul: 1, is: 0.55 }, high: { mul: 1.3, is: 0.82 } };

  function siteState(round, dec) {
    const r1 = round >= 1 ? (dec.r1 || {}) : {};
    const r2 = round >= 2 ? (dec.r2 || {}) : {};
    const fx = r1.fixes || [], seo = r2.seoFixes || [];
    const st = { pv: 1, atc: 1, co: 1, pur: 1, bounce: 0, aovMul: 1, organic: 1, repeat: 1, referral: 0, notes: [] };
    if (has(fx, 'f1')) { st.pur *= 1.4; }
    if (has(fx, 'f2')) { st.atc *= 1.15; }
    if (has(fx, 'f4')) { st.repeat *= 1.18; st.referral += 650; }
    if (has(fx, 'f5')) { st.pur *= 1.08; st.bounce += 0.05; st.aovMul *= 0.93; }
    if (has(seo, 's3')) st.bounce -= 0.055;
    if (has(seo, 's4')) { st.bounce -= 0.015; st.pv *= 1.03; }
    if (has(seo, 's5')) st.bounce -= 0.04;
    if (has(seo, 's10')) { st.bounce -= 0.015; st.co *= 1.04; }
    const pos = (round >= 1 ? (dec.r1 || {}).positioning : null);
    st.positioning = D.positioning.find(p => p.id === pos) || null;
    if (st.positioning) st.aovMul *= st.positioning.aovMul;
    if (round >= 4) {
      const e4 = (dec.r4 || {}); const off = D.emailOffers.find(x => x.id === ((e4.email || {}).offer));
      if (off && off.aov) st.aovMul *= off.aov;
      if ((e4.ethics || {}).x4 === 'fake') st.pur *= 1.04;
    }
    // v3 extras
    const mx = r1.mixFixes || [];
    if (has(mx, 'mx1')) st.repeat *= 1.08;
    if (has(mx, 'mx2')) st.atc *= 1.05;
    if (has(mx, 'mx3')) { st.co *= 1.03; st.repeat *= 1.02; }
    if (has(mx, 'mx4')) st.aovMul *= 0.85;
    const sp = r2.speed || [];
    if (has(sp, 'sp1')) { st.bounce -= 0.03; st.pv *= 1.03; }
    if (has(sp, 'sp2')) { st.bounce -= 0.015; st.atc *= 1.02; }
    if (has(sp, 'sp3')) st.co *= 1.02;
    if (has(sp, 'sp4')) st.bounce += 0.03;
    if (has(sp, 'sp5')) st.organic *= 0.95;
    const r3x = round >= 3 ? (dec.r3 || {}) : {};
    if (r3x.abWinner === 'B') st.pur *= 1.08; else if (r3x.abWinner === 'C') st.pur *= 1.01;
    const r4x = round >= 4 ? (dec.r4 || {}) : {};
    const lv = D.retentionLevers.filter(l => (r4x.levers || []).includes(l.id));
    lv.forEach(l => st.repeat *= l.repeat);
    st.seo = seo; st.fixes = fx;
    return st;
  }

  // Organic ranking model for a keyword
  function rankFor(kwObj, page, round, dec, st, plan) {
    const r2 = dec.r2 || {};
    const seo = st.seo;
    let DA = D.company.domainAuthority;
    if (r2.blackHat === true && round === 2) DA += 20; // short-lived spike
    const pt = D.pageTypes[page];
    let canRank = true, reason = '';
    if (page === 'blog' && !has(seo, 's1')) { canRank = false; reason = 'Blocked by robots.txt'; }
    if (page === 'product' && !has(seo, 's2')) { canRank = false; reason = 'Page is noindex'; }
    let pos = 2 + Math.max(0, kwObj.kd - DA) * 0.3;
    if (pt && pt.intent !== kwObj.intent) pos += 8;
    if (has(seo, 's7')) pos -= 1;
    if (has(seo, 's9')) pos -= 0.5;
    if (has(seo, 's6')) pos -= 0.6;
    if (has(seo, 's12')) pos -= 0.8;
    if (has(seo, 's3')) pos -= 0.6;
    if (page === 'blog' && has(seo, 's11')) pos -= 1.5;
    if (plan.content >= 60000) pos -= 1;
    if (round === 2) pos += 5; // SEO takes time: new pages are still climbing
    pos = clamp(pos, 1, 60);
    if (!canRank) pos = 0;
    return { pos: Math.round(pos * 10) / 10, canRank, reason };
  }
  function ctrAt(pos) {
    if (!pos) return 0;
    const t = [0.27, 0.15, 0.10, 0.07, 0.05, 0.04, 0.03, 0.025, 0.02, 0.018];
    if (pos <= 10) { const i = Math.floor(pos) - 1, f = pos - Math.floor(pos); return t[i] * (1 - f) + (t[i + 1] || 0.012) * f; }
    if (pos <= 20) return 0.006;
    return 0.001;
  }

  function contentQuality(dec, seg) {
    const p = (dec.r2 || {}).post || {};
    const A = D.anatomy;
    const parts = ['hook', 'teaser', 'substance', 'wrap', 'cta'];
    let tot = 0, n = 0;
    parts.forEach(k => {
      const o = A[k].find(x => x.id === p[k]);
      if (o) { tot += 0.5 * o.q + 0.5 * (o.fit[seg] || 0); n++; }
    });
    const base = n ? tot / 5 : 0.45;
    return clamp(base * (0.9 + 0.2 * personaScore(dec)), 0, 1);
  }

  // ---- assignment scores that feed the market ----
  function personaScore(dec) {
    const p = (dec.r1 || {}).persona; const seg = (dec.r1 || {}).target;
    if (!p || !seg) return 0.5;
    const O = D.personaOptions; let pts = 0, max = 0;
    const one = (k, v) => { max++; const o = O[k].find(x => x[0] === v); if (o && o[1].includes(seg)) pts++; };
    const many = (k, arr) => { max += 2; (arr || []).slice(0, 2).forEach(v => { const o = O[k].find(x => x[0] === v); if (o && o[1].includes(seg)) pts++; }); };
    one('age', p.age); many('goals', p.goals); many('pains', p.pains); many('channels', p.channels); one('motivator', p.motivator); one('type', p.type);
    return pts / max;
  }
  function onpageCheck(dec) {
    const r2 = dec.r2 || {}; const o = r2.onpage || {};
    const pick = (r2.keywords || []).find(k => k.page === 'product');
    const kw = (D.keywords.find(k => k.id === (pick ? pick.id : 'k2')) || D.keywords[1]).kw;
    const t = (o.title || '').trim(), m = (o.meta || '').trim(), h = (o.h1 || '').trim(), u = (o.slug || '').trim();
    const L = x => x.toLowerCase(); const words = kw.split(' ').filter(w => w.length > 2);
    const count = (txt, needle) => L(txt).split(L(needle)).length - 1;
    const checks = [
      ['Title is 30–60 characters', t.length >= 30 && t.length <= 60, t.length + ' chars'],
      ['Primary keyword appears in the title', L(t).includes(L(kw)), '“' + kw + '”'],
      ['Keyword sits near the start of the title', L(t).indexOf(L(kw)) >= 0 && L(t).indexOf(L(kw)) < 20, 'first ~20 characters'],
      ['Brand name in the title', L(t).includes('monsoon bean'), 'e.g. “| Monsoon Bean”'],
      ['Meta description is 120–160 characters', m.length >= 120 && m.length <= 160, m.length + ' chars'],
      ['Meta description includes the keyword', L(m).includes(L(kw)), ''],
      ['Meta description has a call to action', /\b(order|buy|shop|start|try|subscribe|get|discover)\b/i.test(m), 'order, buy, start, try…'],
      ['No keyword stuffing (≤ 3 uses in title + meta)', count(t + ' ' + m, kw) <= 3 && (t + m).length > 0, ''],
      ['H1 covers the keyword topic', words.filter(w => L(h).includes(L(w))).length >= Math.min(2, words.length), ''],
      ['URL slug is short, lowercase, hyphenated and has the keyword', /^\/?[a-z0-9]+(-[a-z0-9]+){1,5}\/?$/.test(u) && words.filter(w => u.includes(L(w))).length >= Math.min(2, words.length), '/filter-coffee-powder']
    ];
    const passed = checks.filter(c => c[1]).length;
    return { kw, checks, score: (t || m || h || u) ? passed / checks.length : 0.5, passed };
  }
  function pillarScore(dec) {
    const p = (dec.r3 || {}).pillars; if (!p || !p.length) return 0.5;
    return clamp(p.reduce((a, x) => a + (D.pillarValue[x] || 0), 0) / 2.6, 0, 1);
  }
  function emailFactor(dec) {
    const e = (dec.r4 || {}).email || {};
    const f = (arr, id) => (arr.find(x => x.id === id) || { f: 0.6 }).f;
    const list = D.emailLists.find(x => x.id === e.list);
    const bought = e.list === 'bought';
    const E = (bought ? 0.5 : f(D.emailLists, e.list)) * f(D.emailSubjects, e.subject) * f(D.emailTimes, e.time) * f(D.emailOffers, e.offer);
    return { E, bought, list, offer: D.emailOffers.find(x => x.id === e.offer) };
  }
  function geoScore(dec) {
    const g = (dec.r4 || {}).geo || [];
    let share = 0.02, spam = false, blocked = false;
    g.forEach(id => { const t = D.geoTactics.find(x => x.id === id); if (!t) return; if (t.good > 0) share += 0.055 * t.good; if (id === 'g5' || id === 'g6') spam = true; if (id === 'g7') blocked = true; });
    if (spam) share *= 0.5; if (blocked) share = 0;
    return { share, spam, blocked };
  }
  function ethicsOf(dec) { return ((dec.r4 || {}).ethics) || {}; }

  function simulate(round, dec, prev) {
    dec = dec || {};
    const plan = planFor(round, dec);
    const st = siteState(round, dec);
    const entries = []; // {seg, ch, n, pvMul, bAdd}
    const add = (seg, ch, n, pvMul, bAdd) => { if (n > 0.5) entries.push({ seg, ch, n, pvMul: pvMul || 1, bAdd: bAdd || 0 }); };
    const ads = { search: [], social: null, creator: null };
    let spend = 0;

    // ---- Paid search ----
    const bid = BID[plan.bid] || BID.med;
    const copy = AD_COPY[plan.adCopy] || AD_COPY.a0;
    plan.search.forEach(([kid, budget], i) => {
      const k = D.keywords.find(x => x.id === kid); if (!k || budget <= 0) return;
      let qs = 3 + k.rel * 3 + copy.rel * 2 + (has(st.seo, 's3') ? 1 : 0) + (has(st.fixes, 'f2') ? 0.5 : 0);
      qs = Math.round(clamp(qs, 1, 10));
      const cpc = k.cpc * bid.mul * (1.25 - 0.05 * qs);
      let ctr = clamp((0.02 + 0.006 * (qs - 5)) * (0.45 + 0.55 * k.rel) * (plan.bid === 'high' ? 1.15 : 1), 0.006, 0.09);
      // planner volume is exact-match; ads also serve on close variants & search partners
      const fullImpr = k.vol * bid.is * (k.type === 'Head' ? 2.2 : 4) * (k.trend.indexOf('seasonal') >= 0 && round >= 0 ? 1.35 : 1);
      const maxClicks = fullImpr * ctr;
      const clicks = Math.min(maxClicks, budget / cpc) * jitter(round * 31 + i);
      const cost = clicks * cpc;
      const impr = clicks / ctr;
      spend += cost;
      ads.search.push({ id: kid, kw: k.kw, qs, cpc, ctr, impr, clicks, cost, budget, rel: k.rel, conv: 0, rev: 0 });
      Object.keys(k.seg).forEach(sg => add(sg, 'Paid search', clicks * k.seg[sg], k.intent === 'Transactional' ? 1.2 : (k.intent === 'Commercial' ? 1.05 : 0.75), (1 - k.rel) * 0.16));
    });

    const mixF = round >= 3 ? 0.9 + 0.2 * pillarScore(dec) : 1;
    const eth = round >= 4 ? ethicsOf(dec) : {};
    const creatorF = eth.x3 === 'hide' ? 0.55 : 1; // ASCI complaint: the unlabelled post is taken down
    // ---- Paid social ----
    if (plan.social > 0) {
      const w = {};
      if (plan.socialTarget) {
        SK.forEach(s => { w[s] = 0.1 * D.socialBroadMix[s]; });
        const sum0 = SK.reduce((a, s) => a + w[s], 0);
        SK.forEach(s => { w[s] = w[s] / sum0 * (plan.socialSecondary ? 0.1 : 0.25); });
        w[plan.socialTarget] += plan.socialSecondary ? 0.68 : 0.75;
        if (plan.socialSecondary) w[plan.socialSecondary] += 0.22;
      } else SK.forEach(s => { w[s] = D.socialBroadMix[s]; });
      let clicks = 0;
      SK.forEach((s, i) => {
        const b = plan.social * w[s];
        const q = contentQuality(dec, s);
        const n = D.rates['Paid social'][s] * Math.pow(b / 1000, 0.9) * (0.75 + 0.5 * q) * mixF * (round >= 4 && ethicsOf(dec).x2 === 'skip' ? 1.05 : 1) * jitter(round * 7 + i);
        clicks += n; add(s, 'Paid social', n, 1, -0.04 * (q - 0.5));
      });
      spend += plan.social;
      const impr = plan.social / 112 * 1000;
      ads.social = { spend: plan.social, impr, clicks, ctr: clicks / impr, cpc: plan.social / clicks, cpm: plan.social / impr * 1000, target: plan.socialTarget, conv: 0, rev: 0 };
    }

    // ---- Creators ----
    if (plan.creator > 0) {
      const c = D.creators[plan.creatorKey] || D.creators.campus;
      let clicks = 0;
      SK.forEach((s, i) => {
        const b = plan.creator * c.mix[s];
        const n = D.rates.Creators[s] * Math.pow(b / 1000, 0.9) * (0.8 + 0.4 * contentQuality(dec, s)) * mixF * creatorF * jitter(round * 13 + i);
        clicks += n; add(s, 'Creators', n, 1, 0);
      });
      spend += plan.creator;
      ads.creator = { spend: plan.creator, creator: c, clicks, conv: 0, rev: 0 };
    }

    // ---- Organic search ----
    const baseOrganic = { pro: 1400, brewer: 1500, gifter: 700, student: 600, cafe: 150 };
    let orgMul = st.organic;
    if (round >= 2) {
      if (has(st.seo, 's2')) orgMul *= 1.18;
      if (has(st.seo, 's7')) orgMul *= 1.12;
      if (has(st.seo, 's9')) orgMul *= 1.08;
      if (has(st.seo, 's8')) orgMul *= 1.03;
    }
    orgMul *= 1 + 0.25 * Math.min(1, plan.content / 100000);
    const penalty = (round >= 3 && (dec.r2 || {}).blackHat === true);
    const penF = round === 3 ? 0.35 : 0.6;
    if (penalty) orgMul *= penF;
    if (round >= 2) { const lt = D.linkTactics.filter(t => ((dec.r2 || {}).links || []).includes(t.id));
      orgMul *= 1 + 0.05 * lt.filter(t => t.good > 0).reduce((a, t) => a + t.good, 0);
      if (round >= 3 && lt.some(t => t.good < 0)) orgMul *= 0.82; }
    if (round >= 4 && geoScore(dec).spam) orgMul *= 0.85;
    SK.forEach(s => add(s, 'Organic search', baseOrganic[s] * orgMul * jitter(round * 3 + s.length), 1, 0));
    // blog launched in R1 (only discoverable when robots.txt allows it)
    if (round >= 1 && has(st.fixes, 'f3')) {
      const crawl = (round >= 2 && has(st.seo, 's1')) ? 1 : 0.08;
      const n = 2600 * crawl * (penalty ? penF : 1);
      add('brewer', 'Organic search', n * 0.45, 0.6, 0); add('pro', 'Organic search', n * 0.4, 0.6, 0); add('student', 'Organic search', n * 0.15, 0.6, 0);
    }
    const rankings = [];
    if (round >= 2) {
      ((dec.r2 || {}).keywords || []).forEach(({ id, page }) => {
        const k = D.keywords.find(x => x.id === id); if (!k) return;
        const r = rankFor(k, page, round, dec, st, plan);
        let clicks = k.vol * ctrAt(r.pos) * (has(st.seo, 's9') ? 1.1 : 1) * (has(st.seo, 's7') ? 1.1 : 1);
        if (penalty) clicks *= penF * 0.6;
        if (page !== 'blog' && (dec.r2 || {}).onpage) clicks *= 0.85 + 0.3 * onpageCheck(dec).score;
        const pvMul = page === 'blog' ? 0.6 : page === 'compare' ? 0.95 : 1.25;
        Object.keys(k.seg).forEach(sg => add(sg, 'Organic search', clicks * k.seg[sg], pvMul, (1 - k.rel) * 0.2));
        rankings.push({ id, kw: k.kw, page, pos: r.pos, canRank: r.canRank, reason: r.reason, clicks, prevPos: k.you });
      });
    }

    // ---- Email & WhatsApp (owned / retention) ----
    const prevBuyers = prev ? prev.buyersBySeg : { pro: 120, student: 90, brewer: 60, gifter: 30, cafe: 4 };
    const em = round >= 4 ? emailFactor(dec) : null;
    let emailBoost = 1 + 0.45 * Math.min(1, plan.email / 80000);
    if (em) emailBoost *= (0.6 + 0.8 * em.E) * (em.bought || eth.x1 === 'use' ? 0.6 : 1);
    SK.forEach(s => add(s, 'Email & WhatsApp', (prevBuyers[s] || 0) * 2.2 * emailBoost + plan.email / 1000 * 5 * (s === 'student' ? 0.5 : 1), 1.1, 0));
    spend += plan.email + plan.content + plan.pr;

    // ---- AI answer engines (GEO) ----
    const ai = round >= 4 ? geoScore(dec) : { share: round >= 0 ? 0.015 : 0.01 };
    const aiMix = { pro: 0.45, brewer: 0.33, gifter: 0.1, cafe: 0.06, student: 0.06 };
    SK.forEach(s => add(s, 'AI answers', 9000 * ai.share * aiMix[s], 1.15, 0));

    // ---- Direct & referral ----
    const direct = { pro: 900, student: 700, brewer: 450, gifter: 300, cafe: 60 };
    SK.forEach(s => add(s, 'Direct', direct[s] * jitter(round + s.length * 5), 1.1, 0));
    const refBase = 500 + st.referral + plan.pr / 1000 * 14;
    const refMix = { pro: 0.4, brewer: 0.25, gifter: 0.2, student: 0.1, cafe: 0.05 };
    SK.forEach(s => add(s, 'Referral', refBase * refMix[s], 1.15, 0));

    let trust = 1 + 0.10 * Math.min(1, plan.pr / 80000);
    if (round >= 4) { const rr = D.reviewReplies.find(x => x.id === (dec.r4 || {}).reviewReply); if (rr) trust *= rr.good >= 1 ? 1.04 : rr.good < 0 ? 0.9 : 0.97; if (((dec.r4 || {}).levers || []).includes('rl4')) trust *= 0.95; }
    if (eth.x1 === 'use') trust *= 0.95; if (eth.x2 === 'skip') trust *= 0.97; if (eth.x4 === 'fake') trust *= 0.92;

    // ---- Funnel ----
    const agg = {}; SK.forEach(s => agg[s] = { sessions: 0, bounces: 0, pv: 0, atc: 0, co: 0, pur: 0, rev: 0 });
    const byCh = {}; D.channels.forEach(c => byCh[c] = { sessions: 0, bounces: 0, pur: 0, rev: 0 });
    const cube = []; // seg × channel rows with bounce, for analytics filters
    entries.forEach(e => {
      const sg = S[e.seg];
      const b = clamp(sg.bounce + (D.channelBounce[e.ch] || 0) + e.bAdd + st.bounce, 0.12, 0.95);
      const uxLift = Math.sqrt((1 - b) / (1 - sg.bounce));
      const posFit = st.positioning ? st.positioning.fit[e.seg] : 1;
      const pv = e.n * clamp(sg.funnel[0] * e.pvMul * uxLift * st.pv, 0, 0.95);
      const atc = pv * clamp(sg.funnel[1] * st.atc * posFit * trust, 0, 0.8);
      const co = atc * clamp(sg.funnel[2] * st.co, 0, 0.9);
      const pur = co * clamp(sg.funnel[3] * st.pur, 0, 0.85);
      const rev = pur * sg.aov * st.aovMul;
      const a = agg[e.seg];
      a.sessions += e.n; a.bounces += e.n * b; a.pv += pv; a.atc += atc; a.co += co; a.pur += pur; a.rev += rev;
      byCh[e.ch].sessions += e.n; byCh[e.ch].bounces += e.n * b; byCh[e.ch].pur += pur; byCh[e.ch].rev += rev;
      cube.push({ seg: e.seg, ch: e.ch, n: e.n, b, pur, rev });
    });
    // attribute paid-search conversions to keywords (weighted by clicks × relevance)
    const wSum = ads.search.reduce((t, z) => t + z.clicks * (0.5 + z.rel), 0.0001);
    const psRevPerOrder = byCh['Paid search'].rev / Math.max(0.0001, byCh['Paid search'].pur);
    ads.search.forEach(a => { a.conv = byCh['Paid search'].pur * a.clicks * (0.5 + a.rel) / wSum; a.rev = a.conv * psRevPerOrder; });
    if (ads.social) { ads.social.conv = byCh['Paid social'].pur; ads.social.rev = byCh['Paid social'].rev; }
    if (ads.creator) { ads.creator.conv = byCh.Creators.pur; ads.creator.rev = byCh.Creators.rev; }

    // repeat orders from previous customers (retention)
    let repeatOrders = 0, repeatRev = 0;
    const repeatBySeg = {};
    SK.forEach(s => {
      const rate = S[s].repeat * st.repeat * (1 + 0.35 * Math.min(1, plan.email / 80000)) * (em ? (0.8 + 0.5 * em.E) * (em.bought ? 0.85 : 1) : 1);
      const n = (prevBuyers[s] || 0) * clamp(rate, 0, 0.8);
      repeatBySeg[s] = n; repeatOrders += n; repeatRev += n * S[s].aov * st.aovMul;
    });

    const T = { sessions: 0, bounces: 0, pv: 0, atc: 0, co: 0, pur: 0, rev: 0 };
    SK.forEach(s => Object.keys(T).forEach(k => T[k] += agg[s][k]));
    const orders = T.pur + repeatOrders;
    const revenue = T.rev + repeatRev;
    const margin = 1 - 0.45 / st.aovMul;
    const bounce = T.bounces / T.sessions;
    // active customer base: new buyers + retained share of last month's base
    const buyersBySeg = {}; SK.forEach(s => buyersBySeg[s] = agg[s].pur + (prevBuyers[s] || 0) * 0.45);

    return {
      round, plan, spend, entries, cube, agg, byCh, ads, rankings, penalty,
      totals: {
        sessions: T.sessions, users: T.sessions * 0.81, bounce,
        pages: 1 + (1 - bounce) * 3.1, duration: 6 + (1 - bounce) * 175,
        productViews: T.pv, addToCart: T.atc, checkouts: T.co, newOrders: T.pur, repeatOrders, orders, revenue,
        aov: revenue / Math.max(1, orders), convRate: orders / T.sessions, spend,
        contribution: revenue * margin - spend, roas: revenue / Math.max(1, spend), cac: spend / Math.max(1, T.pur), margin
      },
      buyersBySeg
    };
  }

  function runAll(dec, upto) {
    const out = {};
    out[-1] = simulate(-1, {}, null);
    out[0] = simulate(0, {}, out[-1]);
    for (let r = 1; r <= upto; r++) out[r] = simulate(r, dec, out[r - 1]);
    return out;
  }

  // Analytics slice: filter cube by segment/channel/city/device
  function slice(res, f) {
    f = f || {};
    let n = 0, b = 0, pur = 0, rev = 0;
    res.cube.forEach(row => {
      if (f.seg && row.seg !== f.seg) return;
      if (f.ch && row.ch !== f.ch) return;
      let w = 1;
      if (f.city) w *= D.cityMix[row.seg][f.city];
      if (f.device) { const m = S[row.seg].mobile; w *= f.device === 'Mobile' ? m : 1 - m; }
      n += row.n * w; b += row.n * w * row.b; pur += row.pur * w; rev += row.rev * w;
    });
    const bounce = n ? b / n : 0;
    return { sessions: n, bounce, pages: 1 + (1 - bounce) * 3.1, duration: 6 + (1 - bounce) * 175, orders: pur, revenue: rev, conv: n ? pur / n : 0 };
  }

  return { simulate, runAll, slice, planFor, AD_COPY, BID, rankFor, ctrAt, contentQuality, siteState, DEFAULTS, personaScore, onpageCheck, pillarScore, emailFactor, geoScore };
})();
