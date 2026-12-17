/* MarketPulse — the story layer.
   Each round is a scripted conversation. Beats:
     { from, text }        a colleague's message (typed out)
     { me: 'chip' }        the player picks a reply chip to continue
     { from, text, task }  a task briefing; followed by an { add: id } beat that
                           waits for "Add to task list"
   Tasks only appear in the task list once their briefing has been added. */
window.MP = window.MP || {};
MP.STORY = (function () {
  const D = MP.DATA;
  const f = () => MP.FMT;
  const p = (...xs) => xs.map(x => '<p>' + x + '</p>').join('');
  const ul = xs => '<ul class="sl">' + xs.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  const seg = k => (D.segments[k] ? D.segments[k].name : 'your target segment');
  const cre = k => (D.creators[k] ? D.creators[k].name : '@campusfoodie');

  // ---------- illustrated avatars ----------
  const LOOK = {
    ananya: { bg: '#d7efe6', skin: '#b5785a', hair: '#1d1410', style: 'long', top: '#13806a' },
    kabir: { bg: '#dbe8fb', skin: '#c98e6a', hair: '#231a14', style: 'short', top: '#1b64be', glasses: true, beard: true },
    farah: { bg: '#fde4d4', skin: '#d9a07c', hair: '#3a2416', style: 'bun', top: '#e2622a' },
    dev: { bg: '#e6e0fb', skin: '#9c6447', hair: '#120c09', style: 'curly', top: '#6b4fd8' },
    meera: { bg: '#fbefcf', skin: '#c88a63', hair: '#2a1a12', style: 'bob', top: '#b07800', glasses: true },
    kaapi: { cat: true, bg: '#efe6da' },
    me: { bg: '#e2e8f0', skin: '#c48b66', hair: '#1b1b1b', style: 'short', top: '#16202e' }
  };
  function face(k) {
    const L = LOOK[k] || LOOK.me;
    if (L.cat) return `<svg viewBox="0 0 64 64" class="face"><rect width="64" height="64" fill="${L.bg}"/><path d="M14 54c0-16 8-26 18-26s18 10 18 26z" fill="#8a5a33"/><path d="M17 20l4-12 9 9M47 20l-4-12-9 9" fill="#8a5a33"/><ellipse cx="32" cy="28" rx="15" ry="13" fill="#8a5a33"/><ellipse cx="32" cy="32" rx="8" ry="6" fill="#f3e2cc"/><circle cx="26" cy="25" r="2.6" fill="#1b1b1b"/><circle cx="38" cy="25" r="2.6" fill="#1b1b1b"/><path d="M30 30h4l-2 2z" fill="#c2410c"/><path d="M20 31h-8M20 33l-7 3M44 31h8M44 33l7 3" stroke="#5a3a20" stroke-width="1"/></svg>`;
    const hair = {
      long: `<path d="M15 34c-2-16 6-24 17-24s19 8 17 24l2 22H13z" fill="${L.hair}"/>`,
      short: `<path d="M18 26c0-10 6-15 14-15s14 5 14 15c-3-4-8-6-14-6s-11 2-14 6z" fill="${L.hair}"/>`,
      bun: `<circle cx="32" cy="9" r="6" fill="${L.hair}"/><path d="M17 28c0-11 6-16 15-16s15 5 15 16c-4-5-9-7-15-7s-11 2-15 7z" fill="${L.hair}"/>`,
      curly: `<g fill="${L.hair}"><circle cx="20" cy="20" r="6"/><circle cx="27" cy="14" r="6"/><circle cx="35" cy="13" r="6"/><circle cx="43" cy="18" r="6"/><circle cx="46" cy="25" r="4"/><circle cx="18" cy="26" r="4"/></g>`,
      bob: `<path d="M15 38c-2-17 6-26 17-26s19 9 17 26c-2-1-3-3-3-8 0-6-6-10-14-10s-14 4-14 10c0 5-1 7-3 8z" fill="${L.hair}"/>`
    }[L.style];
    return `<svg viewBox="0 0 64 64" class="face"><rect width="64" height="64" fill="${L.bg}"/>
      ${L.style === 'long' || L.style === 'bob' ? hair : ''}
      <path d="M12 64c1-11 9-17 20-17s19 6 20 17z" fill="${L.top}"/><rect x="28" y="39" width="8" height="9" rx="3" fill="${L.skin}"/>
      <ellipse cx="32" cy="29" rx="12" ry="13.5" fill="${L.skin}"/>
      ${L.style === 'long' || L.style === 'bob' ? '' : hair}
      ${L.style === 'long' ? `<path d="M20 26c2-8 7-11 12-11s10 3 12 11c-5-3-8-6-12-6s-8 3-12 6z" fill="${L.hair}"/>` : ''}
      ${L.style === 'bob' ? `<path d="M20 25c3-7 7-9 12-9s9 2 12 9c-6-2-9-4-12-4s-7 2-12 4z" fill="${L.hair}"/>` : ''}
      <circle cx="27" cy="29" r="1.6" fill="#1b1b1b"/><circle cx="37" cy="29" r="1.6" fill="#1b1b1b"/>
      <path d="M28 35.5c2 1.6 6 1.6 8 0" stroke="#5a2e1e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      ${L.glasses ? '<g fill="none" stroke="#1b1b1b" stroke-width="1.3"><circle cx="27" cy="29" r="4"/><circle cx="37" cy="29" r="4"/><path d="M31 29h2"/></g>' : ''}
      ${L.beard ? `<path d="M21 31c1 9 5 13 11 13s10-4 11-13c-2 4-5 6-11 6s-9-2-11-6z" fill="${L.hair}" opacity=".85"/>` : ''}
    </svg>`;
  }

  // ---------- task briefings ----------
  // ping: how the colleague gets your attention; opener: your reply chip; brief(ctx): their story.
  const T = {
    t11: { opener: 'Where should I start?',
      brief: c => p(`Start with the mystery I can’t solve. On 12 October <b>@campusfoodie</b> posted two Reels about our filter coffee. My phone didn’t stop buzzing: sessions went up ${c.o ? '<b>' + f().pct((c.o.sessions - c.s.sessions) / c.s.sessions, 0) + '</b>' : 'sharply'} and the team celebrated with a cake. 🎂`,
        `Then Meera closed the books. Orders barely moved and we lost <b>${c.o ? f().inr(-c.o.contribution) : 'money'}</b> on the month. I’ve heard three theories in the corridor: “the site is broken”, “the creator was wrong”, and “people just aren’t ready to subscribe”. I don’t want theories. I want evidence.`,
        `Open <b>Pulse Analytics</b> and slice October by channel, city, segment and device. Walk the funnel step by step and compare it with the industry benchmarks. Leadbook has the segment economics if you need them.`) +
        ul(['Where did the extra traffic come from, and who was it?', 'Where in the funnel do we leak worst versus benchmark?', 'What actually made October lose money?']) },
    t12: { ping: c => p(`Hey ${c.name}, I’m Kabir. 👋 I read your diagnosis notes over Ananya’s shoulder. Have you got ten minutes? I need help with the call this whole quarter hangs on.`), opener: 'Hi @Kabir! What do you need?',
      brief: c => p(`Here’s my problem. Every time we plan a campaign, someone says “our customer is everyone who drinks coffee”. That’s 400 million people and a ₹4 lakh budget. 😅`,
        `Leadbook has five segments we found from 1,800 customer records and 40 interviews: professionals, students, home-brewers, gifters and cafés. They differ wildly in size, basket, repeat rate and how much it costs to win them. Some are big and cheap to reach but never come back. Some are small but worth ten times as much over a year.`,
        `I need you to make the STP call: <b>who we target first</b>, how we <b>position</b> Monsoon Bean in their head, and which <b>creator</b> carries that message in November. Farah will brief ads around your answer, so choose carefully. Reach is not the same as fit.`) +
        ul(['Pick a primary (and optional secondary) segment using 12-month value, not just size', 'Choose a positioning statement that fits that segment', 'Choose the creator whose audience matches']) },
    t13: { ping: c => p(`Psst, ${c.name}. Dev here, I look after the website and SEO. 🛠️ Kabir says you’re the person to talk to about the funnel?`), opener: 'Hi @Dev! What do you need?',
      brief: c => p(`So… I have exactly <b>two</b> developer slots this month. Every team wants their pet fix: Farah wants a pop-up, Meera wants a cheaper courier, and Ananya wants a new homepage video. I can’t do all of that.`,
        `Before I pick, I want to see a real customer’s path. Remember <b>Riya</b>? She’s a product analyst in Techbay who found us through a Reel, googled us, nearly bought, then abandoned her cart. Her whole story is in the company brief.`,
        `Map Riya’s journey to the <b>moments of truth</b> (stimulus, ZMOT, FMOT, SMOT, TMOT) and tell me which media type (paid, earned, shared or owned) each touchpoint is. Then use the funnel to pick the two fixes that plug the biggest leak.`) +
        ul(['Map 6 touchpoints to moments of truth and PESO', 'Choose exactly two website fixes, backed by the funnel']) },
    t14: { ping: c => p(`Hiii ${c.name}! Farah, performance marketing. I run the ads, the creators and the socials. 📣 Got a sec? I’m stuck on something.`), opener: 'Hi @Farah! What’s up?',
      brief: c => p(`${c.dec.r1.target ? 'I just got told the target is <b>' + seg(c.dec.r1.target) + '</b>. Great!' : 'Kabir says you’re picking our target customer. Exciting!'} But my ad brief template has a box called “Who are we talking to?” and right now it just says… “them”. 🙈`,
        `When we briefed @campusfoodie in October we never wrote down who we wanted. We got a million views from people who couldn’t afford us. I’m not making that mistake twice.`,
        `Can you build me a proper <b>digital customer persona</b> for ${c.dec.r1.target ? seg(c.dec.r1.target) : 'the segment you choose'}? Use the interview notes in Leadbook. I need a name and age, their goals, their pains, where they spend time online and what tips them into buying. I’ll pin it above my desk and write every ad to that one person.`) +
        ul(['Pick details that match the real interview data', 'Channels and triggers should tell me where to show ads and what to say']) },
    t15: { ping: c => p(`${c.name}, it’s Ananya again. Quick favour before you go deeper into the data?`), opener: 'Of course! What do you need?',
      brief: c => p(`Our investors meet me on Friday. Every quarter they ask the same question: <b>“What’s the growth strategy?”</b> Last time I talked about coffee for twenty minutes and they looked at me like I’d brought them a recipe.`,
        `We sell four lines: the subscription, single-origin bags, the festive gift box and café bulk. Each sits in a very different market. Some are growing fast and some are flat. In some we lead and in others Brewhaus crushes us. I’ve put growth and relative share on the <b>Strategy board</b>.`,
        `Place each line on the <b>BCG matrix</b> and tell me what to do with the weakest one. Then choose our <b>Ansoff</b> move for next quarter. I want one sentence I can say with a straight face to a room full of finance people.`) +
        ul(['Classify each product line: star, cash cow, question mark or dog', 'Decide what to do with the dog', 'Pick one Ansoff growth move']) },
    t16: { ping: c => p(`Hello ${c.name}, Meera from finance. I keep the lights on and the receipts filed. 📒 Do you have a minute for an unglamorous problem?`), opener: 'Hi @Meera! Sure, go ahead.',
      brief: c => p(`Everyone here loves talking about new customers. Nobody likes talking about the ones who leave. Last month <b>22% of new subscribers</b> cancelled within eight weeks, and every one of them cost us about ₹1,450 to acquire.`,
        `I read every cancellation ticket. The truth is, we don’t just sell coffee, we sell a <i>service</i>. And our service has problems that have nothing to do with ads: how ordering works, how the box looks when it arrives, who answers the phone, how fast it shows up.`,
        `I’ve put the four most common complaints on the <b>Strategy board</b>. Tell me which of the <b>7Ps</b> each one belongs to, then choose the <b>two fixes</b> I should fund. I have money for two, not five.`) +
        ul(['Match each complaint to the right P', 'Fund the two fixes that protect retention and margin']) },

    t21: { opener: 'What’s the plan for search?',
      brief: c => p(`Here’s a stat that keeps me up at night: <b>8 out of 10</b> of our best customers say they googled us before buying. December is gifting season, and the searches are already climbing: “coffee gift box”, “best filter coffee powder”, “coffee subscription india”.`,
        `The problem is Brewhaus. Their domain authority is 48 and ours is 22. If we chase the same big head terms we’ll be on page 3 forever, and nobody goes to page 3. That’s where you hide things you never want found. 😄`,
        `Open <b>Searchly</b>. Look at volume, keyword difficulty, CPC and, most importantly, <b>intent</b>. Find the long-tail and gap keywords we can actually win, then match each one to the right page type: a guide for “how to” searches, a product page for “buy” searches, and so on.`) +
        ul(['Choose up to 5 keywords we can realistically rank for', 'Map each keyword to a page type that fits its intent']) },
    t22: { ping: c => p(`${c.name}! Dev again. 😬 Bad news and weird news. Which first?`), opener: 'Bad news first, @Dev.',
      brief: c => p(`Bad news: I ran <b>SiteDoctor</b> on the whole site and it found <b>12 issues</b>. Some are scary (a robots.txt rule that blocks our blog from Google 🙃), some are cosmetic, and some I don’t understand myself. I have <b>40 hours</b> this month, which covers maybe half of them.`,
        `Weird news: a company called <b>RankRocket</b> emailed us promising “Page 1 on Google in 7 days, GUARANTEED” for ₹35,000. Ananya forwarded it to me with “??”. It’s sitting in the Inbox.`,
        `Prioritise the fixes the way Google sees a site: first it has to <b>crawl</b> us, then <b>index</b> us, then <b>rank</b> us. Fit them into 40 hours. And please make a call on RankRocket. I’ll do whatever you decide, but I want it in writing. 😅`) +
        ul(['Fix crawl and index blockers before cosmetic issues', 'Stay within 40 developer hours', 'Accept or decline the RankRocket offer']) },
    t23: { ping: c => p(`${c.name}!! Farah here. The persona is on my wall and I’ve been talking to it. 😂 Next favour?`), opener: 'Ha! What do you need, @Farah?',
      brief: c => p(`Our creator partner posts in December and we’re putting paid budget behind the post too. Last time we winged it: a pretty flat-lay, “link in bio”, done. 1,900 likes, 6 orders. 💀`,
        `This time I want it <b>engineered</b>. Every scroll-stopping post has the same bones: a <b>hook</b> in the first second, a <b>teaser</b> that makes you stay, real <b>substance</b>, a <b>wrap-up</b>, and one clear <b>call to action</b>.`,
        `Build the hero post in <b>Socialite</b>, piece by piece, for your persona. The preview updates live. If your hook wouldn’t stop <i>you</i> scrolling at 11 pm, it won’t stop them either.`) +
        ul(['Choose one option for each part of the content anatomy', 'Every part should speak to your persona']) },
    t24: { ping: c => p(`${c.name}, Dev here. Kabir sent me your keyword map, and I have a confession about our product page. 🙈`), opener: 'Confess away, @Dev.',
      brief: c => p(`Promise this one’s quick. I opened our main product page in PageCraft and the title tag is… <b>“Home | Product 1”</b>. 🤦 That’s what Google shows in the search results. That’s what people click on. Or don’t.`,
        `The title and meta description are our ad on Google, and they’re free. Even when we rank, a boring snippet loses the click to whoever wrote a better one. Brewhaus’s snippet has stars, a price and a promise.`,
        `Write the <b>title tag, meta description, H1 and URL slug</b> for the product page, built around your main keyword. PageCraft shows a live Google preview and an on-page checklist, so keep an eye on the character limits.`) +
        ul(['Put your main keyword in the title, H1 and slug', 'Write a meta description that earns the click']) },
    t25: { ping: c => p(`${c.name}, Kabir here. Got a minute? I found out why Brewhaus beats us even on pages that are worse than ours. 🕵️`), opener: 'Tell me, @Kabir.',
      brief: c => p(`Remember how I said Brewhaus outranks us on almost everything? I dug into why. They have <b>310 websites</b> linking to them. We have <b>41</b>. To Google, every quality link is a vote of confidence, and right now we’re losing the election.`,
        `There are fast ways to get links: buying them, swapping them, spamming forums. There are slow ways too: being genuinely worth linking to. Google is very good at telling the difference, and it’s not forgiving.`,
        `Open <b>LinkScope</b>, look at who links to Brewhaus and why, and choose <b>three link-building tactics</b> for December. I want links that still count a year from now.`) +
        ul(['Read the backlink gap and the sites linking to Brewhaus', 'Pick 3 off-page tactics, and know which ones are black hat']) },
    t26: { ping: c => p(`${c.name}, I need you on something else. ⚡ It’s an important one.`), opener: 'Go on, @Dev.',
      brief: c => p(`I loaded our site on my phone on the metro this morning. I counted to <b>five</b> before the hero image appeared, and then the “Buy” button jumped down just as I tapped it. I bought nothing, and I work here. 🙃`,
        `Roughly <b>8 in 10</b> of our visitors are on phones, many on patchy 4G in Deccanpur and Marinapur. Google ranks the mobile version of our site first, and it measures speed with the Core Web Vitals.`,
        `<b>SpeedLab</b> has our mobile report. Read the metrics against Google’s thresholds, work out what’s failing, and pick the <b>two fixes</b> with the biggest impact for my sprint.`) +
        ul(['Read LCP, CLS and INP against the thresholds', 'Pick the two speed fixes that matter most']) },

    t31: { ping: c => p(`${c.name}, Meera here. Sit down, it’s money time. 💸`), opener: 'I’m listening, @Meera.',
      brief: c => p(`The board approved <b>₹4,00,000</b> for January. That’s the most we’ve ever spent in a month. It’s also the most we could ever <i>lose</i> in a month.`,
        `My conditions are simple. I want <b>ROAS above 2×</b>, so every rupee brings back two in revenue, and I want <b>positive contribution</b> after the 55% margin. Last time someone said “let’s just put it all on Instagram”, we found out what diminishing returns feel like.`,
        `Plan the split in <b>Ledgr</b> across Paid, Earned, Shared and Owned media: search, paid social, creator, email, content and PR. Ledgr forecasts the outcome, and Pulse shows what each channel did in December. Don’t forget the customers we already have. They’re the cheapest ones to sell to.`) +
        ul(['Allocate ₹4,00,000 across PESO channels', 'Aim for ROAS > 2× and positive contribution', 'Balance acquisition and retention']) },
    t32: { ping: c => p(`${c.name}! Meera released the money and my fingers are itching. 🚀 Can you set up the campaigns?`), opener: 'Let’s build them, @Farah.',
      brief: c => p(`Search ads are the closest thing marketing has to mind-reading. Someone types exactly what they want, and we show up. But on Adwise you pay per click, and a bad keyword can burn ₹10,000 before lunch.`,
        `Your ad’s <b>Quality Score</b> decides what we pay. If the ad copy matches the keyword and the page matches the ad, Adwise rewards us with cheaper clicks. If they don’t match, we pay a premium to annoy people.`,
        `Set up January in <b>Adwise</b>: pick the search keywords, the bid level and the ad copy, then choose the audience for paid social and the creator. Use your persona. If they’re not in the audience, they’re not seeing the ad.`) +
        ul(['Choose keywords with buying intent', 'Match ad copy to the keywords', 'Target paid social and the creator at your persona']) },
    t33: { ping: c => p(`${c.name}, Meera here. Before anyone spends a single rupee of that ₹4 lakh, I have a little test for you. 😌`), opener: 'A test? Go on, @Meera.',
      brief: c => p(`I’m not being difficult, I promise. It’s just that too many people nod at “ROAS 3.2” without knowing what it means. Before I release the budget, I want proof that you can read an ad report without guessing.`,
        `Open December’s campaign numbers in <b>Adwise</b>: impressions, clicks, spend, conversions and revenue. From those, calculate the <b>CTR, CPC, CPM, CPA and ROAS</b> yourself. Show your working.`,
        `Pass this and the budget is yours. Numbers within 3% are fine. I’m an accountant, not a monster.`) +
        ul(['Calculate CTR, CPC, CPM, CPA and ROAS from the raw numbers', 'Read what they say about each campaign']) },
    t34: { ping: c => p(`${c.name}, I need your brain on something that’s been bugging me. 🤔`), opener: 'Sure, @Kabir. What is it?',
      brief: c => p(`Our most-liked Instagram post ever is a cat sitting next to a coffee filter. 4,800 likes. It sold <b>three</b> subscriptions. Meanwhile a boring “how to make decoction in 3 minutes” Reel sold forty.`,
        `Farah’s monthly report celebrates likes and followers. Meera asks, “But did it sell?” Both have a point. The trick is knowing which metrics are <b>vanity</b> and which show <b>value</b>.`,
        `Open <b>Socialite › Insights</b>. Calculate engagement rate properly, compare reach, saves, shares and orders, and work out what kind of content actually drives business. Then pick <b>three content pillars</b> for January. Sorry, Kaapi, you might not make the cut. 🐱`) +
        ul(['Calculate engagement rate the right way', 'Find which post types drive orders, not just likes', 'Choose 3 content pillars']) },
    t35: { ping: c => p(`${c.name}!! Can you settle something for me? It’s about my button. 🙈`), opener: 'Your button? What did you test, @Farah?',
      brief: c => p(`Okay, confession time. In December we ran our first proper <b>A/B test</b> on the product page: the original (A), a version with a big red “Subscribe” button (B), and a version with a customer-video header (C). Around 6,000 visitors each.`,
        `I <i>designed</i> the red button. I <i>love</i> the red button. My gut says the red button won. 😄 But Kabir says that gut feelings aren’t a methodology, and that a difference can just be noise.`,
        `Open <b>TestLab</b>. Calculate each version’s conversion rate and its lift over A, and check whether the difference is <b>statistically significant</b> before you call a winner. Whatever you pick ships to 100% of traffic in January.`) +
        ul(['Work out conversion rate and lift for B and C', 'Use significance, not gut feeling, to choose what ships']) },
    t36: { ping: c => p(`One more from me, ${c.name}. Farah and Kabir are at it again. 🙄`), opener: 'Who’s right about paid social, @Meera?',
      brief: c => p(`That’s exactly my question. 😅 Farah and Kabir argued for forty minutes in yesterday’s meeting. Farah says <b>paid social barely converts</b> and wants to cut it. Kabir says it <b>starts most journeys</b> and that cutting it would starve search later.`,
        `The funny thing is that they’re both looking at the same orders. They’re just giving the credit to different clicks. Our dashboard uses <b>last-click</b>, which gives all the credit to the final touch before purchase.`,
        `Open <b>TestLab › Attribution</b> and compare first-click, last-click and linear models for the same customers. Tell me which channels open journeys and which close them, and which model I should use to set next quarter’s budget.`) +
        ul(['Read channel credit under each attribution model', 'Choose the model we should budget with']) },

    t41: { ping: c => p(`${c.name}! Farah here, with the cheapest revenue in the building. 💌`), opener: 'Cheapest revenue? Tell me more, @Farah.',
      brief: c => p(`We have about <b>9,000 people</b> on our email list: past buyers, lapsed subscribers and newsletter sign-ups. Emailing them costs almost nothing. And yet December’s newsletter went to everyone, with the subject line “Monsoon Bean December Newsletter”. 😴`,
        `Mailbird has the report: who opened, who clicked and who unsubscribed. Let’s just say it wasn’t a festive moment.`,
        `Read the numbers, then build February’s <b>retention campaign</b>: which list to send to, the subject line, the send time and the offer. Your aim is to bring lapsed subscribers back without training everyone to wait for a discount.`) +
        ul(['Calculate open rate, CTR and unsubscribe rate', 'Choose a segment, subject line, send time and offer']) },
    t42: { ping: c => p(`${c.name}, okay, this is a weird one. Got a minute? 🤖`), opener: 'Weird is fun. What is it, @Dev?',
      brief: c => p(`My cousin asked an AI assistant, “What’s the best filter coffee to order online in India?” It gave a lovely answer that recommended three brands, Brewhaus included. <b>We weren’t mentioned.</b> Not once.`,
        `More and more people skip the search results entirely and just ask an AI. That’s <b>zero-click search</b>. If the AI doesn’t know us, trust us or cite us, we simply don’t exist to those people. This new game is called <b>GEO</b>, generative engine optimisation.`,
        `Ask <b>Askly AI</b> a few customer questions and see who it cites and why. Read the Marketing Today piece on GEO. Then choose <b>three tactics</b> that would get us cited, without trying to “trick” the AI.`) +
        ul(['See which sources the AI trusts and cites', 'Pick 3 GEO tactics that build real authority']) },
    t43: { ping: c => p(`${c.name}, can I borrow you for something serious? ☕`), opener: 'Of course, @Ananya.',
      brief: c => p(`This week four people on the team each brought me a “growth hack”. Each would lift our numbers, and each made my stomach turn slightly. There’s the customer list we could buy, the creator post with no #ad label, the checkout trick, and one more you’ll see.`,
        `I started Monsoon Bean because my grandmother taught me that people come back to the shop they <b>trust</b>. India now has the <b>DPDP Act</b> for personal data, ASCI rules on influencer disclosure, and regulators are watching dark patterns closely. Some of these hacks aren’t just bad taste. They’re illegal.`,
        `Read the cases in Marketing Today and the Inbox and make the call on each one. I’ll back whatever you decide, but I want to be able to explain it to my grandmother. 🙂`) +
        ul(['Decide on each of the four shortcuts', 'Weigh short-term gain against trust and the law']) },
    t45: { ping: c => p(`${c.name}, sorry to pull you away. We have a fire. 🔥`), opener: 'What happened, @Meera?',
      brief: c => p(`A customer called <b>Karthik S.</b> left us a one-star Google review. His January box arrived eight days late, the beans were stale, and nobody replied to his two emails. It’s angry and a bit unfair in places, but mostly… he’s right.`,
        `<b>23 people</b> have marked it “helpful”, so it’s now the first review anyone sees on our Google listing. That’s the ZMOT for every new customer, and Brewhaus sits on 4.6★ right next to us.`,
        `Open <b>ReviewDesk</b>, read the review and our rating breakdown, and choose how Monsoon Bean replies in public. Remember that we’re writing for the next thousand readers, not just for Karthik.`) +
        ul(['Read the review and the rating data', 'Choose the public reply that protects trust']) },
    t46: { ping: c => p(`${c.name}, one question before Ananya faces the board. It’s the big one. 📈`), opener: 'Shoot, @Kabir.',
      brief: c => p(`We pay about <b>₹1,450</b> to acquire a subscriber. A box costs ₹799. On day one we’re deep in the red on every new customer, and the only way that works is if they <b>stay</b>.`,
        `So is a subscriber actually worth what we pay for them? Everyone has a feeling. Nobody has a number. <b>Cohort Lens</b> follows everyone who signed up in October, month by month: how many are still with us, and what they’ve paid.`,
        `Work out the retention, how many months it takes to earn back the acquisition cost (<b>CAC payback</b>), and the <b>lifetime value</b>. Then pick the two retention levers you’d pull. Ananya will quote your numbers to the board, so check them twice.`) +
        ul(['Calculate retention, payback and CLV from the cohort', 'Choose 2 retention levers']) },
    t44: { ping: c => p(`${c.name}, it’s me. 🙂 One last thing, and it’s the most important.`), opener: 'I’m ready, @Ananya.',
      brief: c => p(`The board meets next week. Four months ago you walked in on day one, and since then you’ve diagnosed the funnel, chosen our customer, fought for search, spent ₹4 lakh and held us to our values.`,
        `Now I need it in one page. The board doesn’t want a list of everything we did. They want to know <b>where we go next</b>: three priorities for next quarter, the <b>one north-star metric</b> we should steer by, and what you learned that we should never forget.`,
        `Use the results from all four months in Pulse and Ledgr. Write it as if your name is on the cover, because it is. It was a joy having you here. ☕`) +
        ul(['Choose 3 strategic priorities backed by your results', 'Pick one north-star metric', 'Write your key lesson']) }
  };

  // ---------- round intros ----------
  function intro(r, c) {
    const d = c.R[r - 1] && c.R[r - 1].totals, pv = c.R[r - 2] && c.R[r - 2].totals;
    if (r === 1) return [
      { from: 'ananya', text: p(`Hi ${c.name}! 👋 Welcome to <b>Monsoon Bean Co.</b> I’m Ananya, the founder. I’m so glad you’re here.`, `A little about me: I grew up in Old Kesarpur, and every morning my grandmother made filter coffee in a dented brass filter that was older than my father. When I moved to Techbay for work, I couldn’t find coffee that tasted like home. So in 2023 I started roasting it in my garage.`) },
      { choose: [{ t: 'Thank you! Can you tell me more about the company?', rap: 'ananya', say: { from: 'ananya', text: p(`I love that you asked about <i>us</i> first. 🙂`) } },
        { t: 'Happy to be here. So… what’s broken?', say: { from: 'ananya', text: p(`Straight to it! You’ll get along with Kabir. But first, a little context.`) } }] },
      { from: 'ananya', text: p(`Of course! Today we roast South Indian coffee in small batches and ship it within <b>7 days of roasting</b>. Most customers buy our <b>₹799 monthly subscription</b>, two 250 g bags. We also sell single-origin bags, a festive gift box with a brass filter, and bulk supplies for cafés and offices.`, `We sell online across five cities: Techbay, Marinapur, Old Kesarpur, Hillcrest and Deccanpur. Our gross margin is 55%. Our biggest rival is <b>Brewhaus</b>: well funded, great at search, and 4.6★ on Google.`, `Everything you need is in the company brief. Keep it handy.`), attach: 'brief' },
      { from: 'ananya', text: p(`I have to be honest about where we are, though. October was a strange month. A big college creator, <b>@campusfoodie</b>, posted about us and traffic jumped <b>${f().pct((d.sessions - pv.sessions) / pv.sessions, 0)}</b>. But we lost <b>${f().inr(-d.contribution)}</b> on ${f().inr(d.spend)} of marketing. More visitors, hardly any more sales. 😓`) },
      { me: 'That sounds tricky. What will my role be?' },
      { from: 'ananya', text: p(`You’re joining as our <b>Digital Marketing Associate</b> for four months, November to February. Your work falls into three areas:`) +
        `<div class="role-card"><div><b>📊 Analytics & insight</b><span>Read the data in our tools and find out what’s really happening, not what we hope is happening.</span></div><div><b>🧭 Strategy</b><span>Choose who we serve, how we position ourselves, and where we put our money.</span></div><div><b>🚀 Growth & execution</b><span>Turn decisions into campaigns, pages, posts and emails that the market responds to.</span></div></div>` +
        p(`Each month is a <b>round</b>. The team will come to you here in <b>#general</b> with what they need, and you’ll add each task to your list. When every task is done, you <b>run the month</b> and the market responds to your decisions. Results and feedback arrive in <b>#results</b> and <b>#feedback</b>.`) },
      { me: 'Sounds great. Who will I be working with?' },
      { from: 'ananya', text: p(`A small team that cares a lot. You’ll meet them properly as they come to you:`) + ul(['<b>Kabir</b>, Head of Growth and your manager. He loves data and hates guesses.', '<b>Farah</b>, Performance Marketing. Ads, creators and socials, at full speed.', '<b>Dev</b>, Web & SEO. He builds the website, fixes it, and quietly drinks all the samples.', '<b>Meera</b>, Finance. She guards every rupee and reads every receipt.', 'And <b>Kaapi</b>, our office cat. Officially head of morale. 🐱']) },
      { from: 'ananya', text: p(`One more thing. I want you to hear it from me, not from the office rumour mill. 😔`, `Our investors gave us a deadline: <b>28 February</b>. If we can’t show by then that every order makes money, the next round of funding is in doubt.`, `So that’s four months. Four rounds. No pressure. 🙂`) },
      { choose: [{ t: 'Then let’s not waste a single day.', rap: 'ananya', say: { from: 'ananya', text: p(`That’s exactly what I needed to hear. I’ll give you your first task myself.`) } },
        { t: 'Why hire me now, with so little time?', rap: 'kabir', say: { from: 'ananya', text: p(`Because the people who built this can’t see what’s broken anymore. We need fresh eyes. That’s you. Let’s start.`) } }] }
    ];
    const good = d.contribution > pv.contribution;
    const res = { from: 'meera', text: p(`The ${c.monthsLong[r - 1]} books are closed. 📒 Revenue <b>${f().inr(d.revenue)}</b>, marketing spend ${f().inr(d.spend)}, contribution <b>${f().inr(d.contribution)}</b> (it was ${f().inr(pv.contribution)} the month before) and ROAS <b>${d.roas.toFixed(2)}×</b>.`, good ? `That’s a real improvement. Don’t let it go to your head. 😌 Full breakdown in #results.` : `Not the direction I wanted. The breakdown is in #results, and Kabir has written feedback in #feedback. Please read both before you decide anything this month.`) };
    if (r === 2) return [
      { from: 'kabir', text: p(`Morning ${c.name}! ☀️ November is officially over. Have you seen the numbers?`) },
      { me: 'Not yet. How did we do?' }, res,
      { from: 'kabir', text: p(`📰 Also… did you see this? Brewhaus just launched a <b>₹999 festive box</b>, and their CEO, <b>Vikram Sethi</b>, posted:`, `<span class="quote">“Small roasters are a hobby. We’re a habit.”</span>`, `He’s talking about us. 😤`) },
      { choose: [{ t: 'Let’s make him eat those words.', rap: 'farah', say: { from: 'farah', text: p(`🔥🔥🔥 Printing that quote and sticking it on the fridge. Motivation.`) } },
        { t: 'Ignore him. Let’s focus on our customers.', rap: 'kabir', say: { from: 'kabir', text: p(`Wise. Annoyingly wise. 😄 Rivals want you to react. Customers want you to deliver.`) } }] },
      { from: 'kabir', text: p(`Here’s what I’m seeing. We’ve now picked <b>${seg(c.dec.r1.target)}</b> as our customer and patched the worst leaks. But when those people want coffee, they <b>search</b>, and on Google we’re invisible. Brewhaus owns page 1.`, `December is gifting season. Search demand for coffee spikes, and we either show up or we don’t. This month is all about getting <b>found</b>: keywords, technical SEO, on-page and off-page SEO, content and mobile speed.`) },
      { me: 'Let’s get found. Where do we start?' }
    ];
    if (r === 3) {
      const m = [{ from: 'ananya', text: p(`Happy new year, ${c.name}! 🎉 I hope you had some rest. December has been counted.`) }, { me: 'Happy new year! How did December go?' }, res];
      if (c.penaltyComing) m.push({ from: 'dev', text: p(`⚠️ Bad news from Search Console. We have a <b>manual action</b> for “Unnatural links to your site”. Google spotted the RankRocket links. Our organic traffic is going to take a serious hit this month, and it will take months to recover. 😞`) }, { me: 'Ouch. What do we do now?' });
      m.push({ from: 'farah', text: p(`Breaking: Brewhaus just <b>cut its subscription price by 20%</b> and signed an exclusive deal with @campusfoodie. 😬 People in the comments are asking if we’ll match it.`) });
      m.push({ choose: [{ t: 'We should match their price cut.', say: { from: 'meera', text: p(`Let me stop you there. 🛑 At a 55% margin, a 20% price cut wipes out more than a third of our profit on every box. And we’d need about 57% more orders just to stand still. Brewhaus can afford a price war. We can’t.`, `We compete on <b>value</b>, not price.`) } },
        { t: 'We compete on value, not price.', rap: 'meera', say: { from: 'meera', text: p(`Thank you! 🙏 At our margin, a 20% cut would need about 57% more orders just to stand still. Value it is.`) } }] });
      m.push({ from: 'ananya', text: p(`Here’s the big news: the board approved our biggest budget ever, <b>₹4,00,000</b> for January. This is the month we <b>pay to play</b>: search ads, paid social, creators and email.`, `Spending money is easy. Spending it well is the job. Every rupee has to earn its place, and Meera will be watching the ROAS like a hawk. 🦅`) }, { me: 'Let’s make every rupee count.' });
      return m;
    }
    if (r === 4) return [
      { from: 'ananya', text: p(`${c.name}, can you believe it’s February already? This is your <b>last month</b> with us. 🥲`) }, { me: 'It went fast! How was January?' }, res,
      { from: 'ananya', text: p(`So, where we stand: we know how to win customers. Now we have to <b>keep</b> them, show up where search is heading (into AI answers), protect the trust we’ve built, and convince the board we have a real plan.`, `This month the team needs your judgement more than your spreadsheets. 🙂`) },
      { me: 'I’m ready. Let’s finish strong.' }
    ];
    return [];
  }
  function outro(r, c) {
    return { from: 'kabir', text: p(`That’s every task for <b>${c.monthsLong[r]}</b> unlocked. 📋 Each one opens with the tools you need, and the data is always from last month.`, `When every task is done, head back to <b>HQ</b> and hit <b>End ${c.monthsLong[r]} &amp; simulate</b>. The market will respond. Shout in #general if you need anything!`) };
  }

  // ---------- unlocking: which finished tasks open which ----------
  const DEPS = { t12: ['t11'], t13: ['t11'], t14: ['t12'], t15: ['t12'], t16: ['t13'],
    t23: ['t21'], t24: ['t21'], t25: ['t24'], t26: ['t22'],
    t31: ['t33'], t32: ['t31'], t36: ['t31'], t35: ['t34'],
    t43: ['t45'], t46: ['t41'], t44: ['t43', 't46'] };
  // what the team says when your finished task reveals the next problem
  const REACT = {
    t11: ['ananya', c => p(`I read your diagnosis twice. 😳 So October wasn’t one problem, it was several stacked on top of each other: the wrong visitors, a leaky funnel and money going to the wrong places.`, `I shared it in the leadership channel, and now <b>Kabir</b> and <b>Dev</b> both want you. Good problems to have!`)],
    t12: ['kabir', c => p(`Locked in: we build around <b>${seg(c.dec.r1.target)}</b>${c.dec.r1.creator ? ', with <b>' + cre(c.dec.r1.creator) + '</b> carrying the message' : ''}. That’s the first real strategic decision this company has made on data. 👏`, `Word travels fast here. Farah is already pacing around my desk, and Ananya wants to borrow you for the investors.`)],
    t13: ['dev', c => p(`Fixes are in my sprint. 🛠️ And your journey map showed something I hadn’t noticed: Riya’s story doesn’t end at checkout. The <b>TMOT</b>, what happens after the box arrives, is where we quietly lose people.`, `Meera has been tracking exactly that. I’ll let her explain.`)],
    t14: ['farah', c => p(`The persona is printed and pinned. 📌 I just rewrote three ads using it and they already sound like they’re talking to a real person.`)],
    t21: ['kabir', c => p(`Keyword map received: <b>${(c.dec.r2.keywords || []).length} battles</b> we can actually win. 🎯 Now for the catch. Ranking needs pages that deserve to rank and content people want to share.`, `Dev has looked at our product page and he’s… unhappy. Farah wants content built around your keywords.`)],
    t22: ['dev', c => p(c.dec.r2.blackHat === true ? `Okay, I’ve signed with RankRocket like you asked. 😬 They’ve “started building links”. I’ll be honest, I have a weird feeling about this one.` : `Declined RankRocket. 🙌 Thank you. A forum post I found says three of their clients got Google penalties last year.`, `While SiteDoctor was crawling, it flagged something else: the site is <b>painfully slow on phones</b>.`)],
    t24: ['dev', c => p(`New title and meta are live, and the Google preview finally looks like a real business. 😌`, `But a great page that nobody links to is a billboard in the desert. Kabir has been digging into why Brewhaus wins anyway.`)],
    t33: ['meera', c => p(`You passed. 😌 Every number checks out, which is more than I can say for some agency reports I’ve seen.`, `The <b>₹4,00,000</b> is released to you. Now let’s decide where it goes.`)],
    t34: ['kabir', c => p(`Pillars locked for January. Kaapi’s modelling career is officially on pause. 🐱`, `Speaking of data beating gut feel, Farah has been sitting on an experiment result she’s very excited about.`)],
    t31: ['meera', c => p(`Budget filed in Ledgr. 📒 Farah can finally launch.`, `One problem though. Before I approve next quarter’s plan, someone needs to settle the argument between Farah and Kabir about which channel deserves the credit.`)],
    t41: ['farah', c => p(`February email is scheduled. 🤞 Kabir was looking over my shoulder at the lapsed-subscriber numbers and went very quiet.`, `Then he said, “But what is a subscriber actually <i>worth</i>?” and walked off. I think he wants you.`)],
    t45: ['meera', c => p(`The reply is posted, and people are already reacting to it. 👀`, `This whole thing got Ananya thinking. She says trust is the only real moat we have, and she has some decisions she doesn’t want to make alone.`)],
    t43: ['ananya', c => p(`Thank you. Those were the calls I’d be proud to explain to my grandmother. 🙂`, `With that, there’s only one thing left before I face the board.`)],
    t46: ['kabir', c => p(`So now we <i>know</i> what a subscriber is worth, not just what it feels like. 📈 Ananya wants those numbers in front of the board.`)]
  };
  const who = id => (MP.CONTENT.tasks.find(x => x.id === id) || {}).who;

  // the full beat list for a round: intro → starting briefings → one segment per unlock event
  function beats(r, c, tasks, events) {
    const out = intro(r, c).slice();
    const lastFrom = () => { for (let i = out.length - 1; i >= 0; i--) if (out[i].from) return out[i].from; return null; };
    const brief = t => {
      const s = T[t.id];
      if (s.ping && t.who !== lastFrom()) out.push({ from: t.who, text: s.ping(c) });
      if (!out[out.length - 1].me && !out[out.length - 1].choose) out.push({ me: s.opener });
      out.push({ from: t.who, text: s.brief(c), task: t.id });
      out.push({ add: t.id });
    };
    const start = tasks.filter(t => !DEPS[t.id]);
    start.forEach(brief);
    if (start.length < tasks.length) out.push({ from: 'kabir', text: p(`That’s plenty to start with. 🙂 Work through these first. Every task you finish will open up the next problem, and the team will come to you with it here.`) });
    let open = start.length;
    (events || []).forEach(e => {
      const re = REACT[e.by];
      if (re) out.push({ from: re[0], text: re[1](c) });
      e.ids.forEach(id => brief(tasks.find(t => t.id === id)));
      open += e.ids.length;
    });
    if (open >= tasks.length) out.push(outro(r, c));
    return out;
  }
  // tasks a finished task opens (all prerequisites done, not yet opened)
  function unlocks(tasks, done, events) {
    const opened = new Set(tasks.filter(t => !DEPS[t.id]).map(t => t.id));
    (events || []).forEach(e => e.ids.forEach(id => opened.add(id)));
    return tasks.filter(t => !opened.has(t.id) && DEPS[t.id].every(d => done[d])).map(t => t.id);
  }

  // ---------- endings ----------
  function ending(kind, c, best) {
    const fw = { ananya: 'Ananya', kabir: 'Kabir', farah: 'Farah', dev: 'Dev', meera: 'Meera' }[best] || 'Kabir';
    const E = {
      seriesA: { title: 'The Board Says Yes', tag: 'Next funding round approved', lines: [
        { from: 'ananya', text: p(`The board meeting just ended. ${c.name}… they <b>approved the next funding round</b>, and they quoted your memo back to me. 🎉`, `Somewhere, Vikram Sethi is reading our numbers and frowning. ☕`) },
        { from: best || 'kabir', text: p(`${fw} here. Four months ago you walked in on a company with a leaky funnel and a deadline. Look at it now. It was a privilege working with you. ☕`) }] },
      survive: { title: 'Still Brewing', tag: 'More time from the board', lines: [
        { from: 'ananya', text: p(`The board didn’t give us everything, but they gave us something: a <b>six-month bridge</b>. We’re still independent. We’re still here.`, `Brewhaus will try again. Next time we’ll be ready.`) },
        { from: best || 'kabir', text: p(`${fw} here. We didn’t win it all, but you gave us a fighting chance. That’s more than most people get. Thank you. ☕`) }] },
      acquired: { title: 'Back to the Drawing Board', tag: 'The board wants a turnaround plan', lines: [
        { from: 'ananya', text: p(`The board wasn’t convinced. 😔 They’ve asked for a turnaround plan before they release more money.`, `I’m not giving up. We know far more than we did in October, and that knowledge is worth something.`) },
        { from: best || 'kabir', text: p(`${fw} here. Read your debrief carefully. Every number in it is a lesson you won’t have to pay for twice. ☕`) }] }
    };
    return E[kind];
  }
  // newspaper headline for the month report
  function headline(r, good, c) {
    const d = c.R[r].totals, pv = c.R[r - 1].totals;
    const move = Math.abs((d.contribution - pv.contribution) / Math.max(1, Math.abs(pv.contribution)) * 100).toFixed(0);
    const rival = { 1: 'Brewhaus quietly hires three growth marketers from a quick-commerce giant.', 2: 'Brewhaus’s ₹999 festive box sells out in Techbay, the company claims.', 3: 'Brewhaus price cut sparks a coffee price war; analysts question margins.', 4: 'Brewhaus tells reporters it is “watching the small roasters closely”.' }[r];
    return { h: good ? `Monsoon Bean brews a comeback as profit swings ${move}%` : `Monsoon Bean under pressure as profit slides ${move}%`, sub: good ? `The small South Indian roaster is starting to look like a real business, sources say.` : `Investors are said to be watching February closely.`, rival };
  }

  return { face, T, beats, unlocks, DEPS, ending, headline };
})();
