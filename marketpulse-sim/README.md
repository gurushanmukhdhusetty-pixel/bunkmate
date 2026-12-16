# MarketPulse: Monsoon Bean Co.

A digital marketing simulation built around the SMCC2141 course materials (marketing foundations, funnels and personas, SEO, keywords, content, SEM, social media, analytics, email, GEO and privacy).
Students run the growth team of a fictional D2C coffee brand for three simulated months.

- **Round 1: Diagnose & Define.** Leaky-funnel analytics, STP, persona, positioning, creator choice, moments of truth, PESO.
- **Round 2: Get Found.** Keyword research with intent-to-page mapping, an SEO audit sprint (crawling, indexing, Core Web Vitals), a black-hat offer, and content anatomy.
- **Round 3: Pay to Play.** PESO budget, search and social campaign setup, and CTR/CPC/CPM/CPA/ROAS math.

Scoring per round: 45% decision quality, 30% data-reading questions, 25% business outcome.
The market engine is deterministic, so the same decisions always produce the same results.

It is a static site with no build step and no backend. Progress is saved in the browser's localStorage.

## Run locally
    python3 -m http.server 8000   # then open http://localhost:8000

## Deploy on Vercel
1. Go to vercel.com/new and import this GitHub repository.
2. Set **Root Directory** to `marketpulse-sim`. Set Framework Preset to **Other**, with no build command.
3. Deploy.

Alternatively, run `npx vercel --prod` from inside this folder.

## Files
- `js/data.js`: scenario data (segments, cities, keywords, SEO issues, content options)
- `js/engine.js`: market model
- `js/content.js`: tasks, questions, rubrics, chat script
- `js/tasks.js`, `js/tools.js`, `js/app.js`, `js/instructor.js`: UI
