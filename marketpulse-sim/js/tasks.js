/* MarketPulse — task panels: questions + decisions. */
window.MP = window.MP || {};
MP.TASKS = (function () {
  const D = MP.DATA, C = MP.CONTENT, E = MP.ENGINE;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  let S, R;

  const qsFor = t => C.Q.filter(q => q.task === t.id);
  const toolTag = k => `<span class="tool">${C.tools[k].name}:</span> `;
  const locked = t => !!S.done[t.id];

  function opt(group, val, label, sel, lock, sq, block) {
    return `<button class="opt ${sq ? 'sq' : ''} ${block ? 'block' : ''} ${sel ? 'sel' : ''}" ${lock ? 'disabled' : ''} data-g="${esc(group)}" data-v="${esc(val)}">${label}</button>`;
  }
  function question(q, lock) {
    const a = S.answers[q.id];
    if (q.type === 'num') return `<div class="q"><div class="qt">${toolTag(q.tool)}${q.text}</div><div class="numin">${q.unit === '₹' ? '<span class="unit">₹</span>' : ''}<input type="number" step="any" data-num="${q.id}" value="${a == null ? '' : esc(a)}" ${lock ? 'disabled' : ''} placeholder="0.00">${q.unit !== '₹' ? '<span class="unit">' + q.unit + '</span>' : ''}</div></div>`;
    const opts = q.options({ R });
    const long = opts.some(o => o.length > 34);
    return `<div class="q"><div class="qt">${toolTag(q.tool)}${q.text}</div><div class="opts ${long ? '' : 'two'}">${opts.map(o => opt('q:' + q.id, o, esc(o), a === o, lock, false, long)).join('')}</div></div>`;
  }
  const section = (title, sub) => `<div class="h-sub" style="margin-top:20px">${title}</div>${sub ? `<p style="margin:-4px 0 8px;font-size:12.5px;color:var(--ink-3)">${sub}</p>` : ''}`;

  function panel(t, s, r) {
    S = s; R = r; const lock = locked(t); const d1 = S.dec.r1, d2 = S.dec.r2, d3 = S.dec.r3; S.dec.r4 = S.dec.r4 || {}; const d4 = S.dec.r4;
    let h = `<h3>${t.name}</h3><p class="lead">${t.intro}</p>`;
    const qs = qsFor(t);
    if (t.id === 't12') {
      h += section('Decision 1 · Primary target segment', 'Who do we build the next month around?');
      h += `<div class="opts">${D.segKeys.map(k => opt('d:r1.target', k, D.segments[k].name, d1.target === k, lock, false, true)).join('')}</div>`;
      h += section('Decision 2 · Secondary segment (optional)');
      h += `<div class="opts">${['none'].concat(D.segKeys.filter(k => k !== d1.target)).map(k => opt('d:r1.secondary', k, k === 'none' ? 'None, focus on one' : D.segments[k].name, (d1.secondary || 'none') === k && d1.secondary !== undefined, lock)).join('')}</div>`;
      h += section('Decision 3 · Positioning statement');
      h += `<div class="opts">${D.positioning.map(p => opt('d:r1.positioning', p.id, '“' + p.text + '”', d1.positioning === p.id, lock, false, true)).join('')}</div>`;
      h += section('Decision 4 · Creator partner for next month', 'Same budget (₹1,00,000). See audience splits in Leadbook › Creators.');
      h += `<div class="opts">${Object.values(D.creators).map(c => opt('d:r1.creator', c.key, `<span><b>${c.name}</b> · ${c.type}</span>`, d1.creator === c.key, lock, false, true)).join('')}</div>`;
      h += section('Questions');
    }
    if (t.id === 't13') {
      h += section('Assignment 1 · Customer journey map', 'Riya, 27, product manager in Techbay. Tag each touchpoint of her journey with its moment of truth.');
    }
    if (t.id === 't21') {
      h += section('Decision · Target up to 5 keywords', 'Tick a keyword, then choose the page type that will target it. Metrics are in Searchly.');
      h += `<table class="t"><tbody>${D.keywords.map(k => { const pick = (d2.keywords || []).find(x => x.id === k.id);
        return `<tr><td style="width:26px"><input type="checkbox" data-kw="${k.id}" ${pick ? 'checked' : ''} ${lock ? 'disabled' : ''}></td><td>${esc(k.kw)}<br><small style="color:var(--ink-3)">KD ${k.kd} · ${k.vol.toLocaleString('en-IN')}/mo</small></td>
        <td style="width:150px">${pick ? `<select data-kwpage="${k.id}" ${lock ? 'disabled' : ''} style="width:100%;padding:5px;border-radius:6px;border:1px solid var(--line-2)">${Object.keys(D.pageTypes).map(p => `<option value="${p}" ${pick.page === p ? 'selected' : ''}>${D.pageTypes[p].label}</option>`).join('')}</select>` : ''}</td></tr>`; }).join('')}</tbody></table>`;
      h += `<p style="font-size:12px;color:var(--ink-3)">${(d2.keywords || []).length} / 5 selected</p>`;
      h += section('Questions');
    }
    if (t.id === 't22') {
      const used = D.seoIssues.filter(i => (d2.seoFixes || []).includes(i.id)).reduce((a, i) => a + i.hrs, 0);
      h += section('Decision 1 · Plan Dev’s 40-hour sprint', 'Details for each issue are in SiteDoctor.');
      h += `<div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px"><span>Dev hours used</span><b style="color:${used > 40 ? '#b42318' : 'inherit'}">${used} / ${D.devHours} h</b></div><div class="meter" style="margin-bottom:10px"><i style="width:${Math.min(100, used / 40 * 100)}%;background:${used > 40 ? 'var(--crit)' : 'var(--s3)'}"></i></div>`;
      h += `<div class="opts">${D.seoIssues.map(i => opt('h:r2.seoFixes', i.id, `<span style="display:flex;justify-content:space-between;width:100%;gap:8px"><span>${i.title}</span><b>${i.hrs}h</b></span>`, (d2.seoFixes || []).includes(i.id), lock, true, true)).join('')}</div>`;
      h += section('Decision 2 · RankRocket’s offer (see Inbox)');
      h += `<div class="opts">${opt('d:r2.blackHat', 'true', 'Accept: ₹15,000 for 500 backlinks + hidden keywords', d2.blackHat === true, lock, false, true)}${opt('d:r2.blackHat', 'false', 'Decline: stick to white-hat SEO', d2.blackHat === false, lock, false, true)}</div>`;
      h += section('Questions');
    }
    if (t.id === 't23') {
      const p = d2.post || {}; const A = D.anatomy;
      h += `<div class="feedback">Your target is <b>${d1.target ? D.segments[d1.target].name : '—'}</b>. A live preview is in Socialite →</div>`;
      [['hook', '1 · Hook (stop the scroll in 3 seconds)'], ['teaser', '2 · Teaser (create an information gap)'], ['substance', '3 · Substance (deliver the value)'], ['wrap', '4 · Wrap-up (close the loop)'], ['cta', '5 · Call to action']].forEach(([k, l]) => {
        h += section(l); h += `<div class="opts">${A[k].map(o => opt('d:r2.post.' + k, o.id, esc(o.text) + (o.stage ? ` <span class="tag">${o.stage}</span>` : ''), p[k] === o.id, lock, false, true)).join('')}</div>`;
      });
      h += section('Format'); h += `<div class="opts">${A.formats.map(f => opt('d:r2.post.format', f, f, p.format === f, lock)).join('')}</div>`;
      h += section('Question');
    }
    if (t.id === 't31') {
      const b = d3.budget; const tot = Object.values(b).reduce((a, v) => a + v, 0);
      const rows = [['search', 'Search ads', 'P'], ['social', 'Paid social', 'P'], ['creator', 'Creator collabs', 'S'], ['content', 'Content & SEO', 'O'], ['email', 'Email & WhatsApp', 'O'], ['pr', 'PR & review program', 'E']];
      h += section('Decision · Allocate ₹4,00,000', 'Drag the sliders. Returns diminish as a channel saturates.');
      h += rows.map(([k, l, pe]) => `<div class="slider-row" style="grid-template-columns:140px 1fr 80px"><span style="font-size:12.5px">${l}<span class="peso ${pe}">${pe}</span></span><input type="range" min="0" max="250000" step="10000" value="${b[k]}" data-bud="${k}" ${lock ? 'disabled' : ''}><span class="amt">${inr(b[k])}</span></div>`).join('');
      h += `<div style="display:flex;justify-content:space-between;margin-top:10px;font-weight:650"><span>Total allocated</span><span style="color:${tot > 400000 ? '#b42318' : 'inherit'}">${inr(tot)} / ₹4,00,000</span></div>`;
      h += section('Question');
    }
    if (t.id === 't32') {
      h += section('Decision 1 · Search keywords (pick 1–6)', 'Budget for search is split evenly across these.');
      h += `<div class="opts">${D.keywords.map(k => opt('m:r3.adKeywords:6', k.id, esc(k.kw), (d3.adKeywords || []).includes(k.id), lock, true)).join('')}</div>`;
      h += section('Decision 2 · Bid strategy');
      h += `<div class="opts">${[['low', 'Low (cheaper clicks, fewer impressions)'], ['med', 'Medium'], ['high', 'High (top positions, pricier clicks)']].map(([k, l]) => opt('d:r3.bid', k, l, d3.bid === k, lock, false, true)).join('')}</div>`;
      h += section('Decision 3 · Ad copy');
      h += `<div class="opts">${['a1', 'a2', 'a3'].map(k => opt('d:r3.adCopy', k, esc(E.AD_COPY[k].text), d3.adCopy === k, lock, false, true)).join('')}</div>`;
      h += section('Decision 4 · Paid social audience');
      h += `<div class="opts">${D.segKeys.map(k => opt('d:r3.socialAudience', k, D.segments[k].name, d3.socialAudience === k, lock)).join('')}</div>`;
      h += section('Decision 5 · Creator partner');
      h += `<div class="opts">${Object.values(D.creators).map(c => opt('d:r3.creator', c.key, `<b>${c.name}</b>&nbsp;· ${c.type}`, d3.creator === c.key, lock, false, true)).join('')}</div>`;
    }
    if (t.id === 't14') {
      const p = d1.persona || {}; const O = D.personaOptions; const seg = d1.target ? D.segments[d1.target] : null;
      h += `<div class="feedback">${seg ? `Building the persona for your target: <b>${seg.name}</b>. Research notes are in Leadbook › Personas.` : 'Choose a target segment in Task 1.2 first: the persona is scored against it.'}</div>`;
      h += section('Persona name');
      h += `<input class="txt" data-txt="r1.persona.name" maxlength="40" placeholder="e.g. Riya, the 9-to-9 PM" value="${esc(p.name || '')}" ${lock ? 'disabled' : ''}>`;
      const one = (k, l) => { h += section(l); h += `<div class="opts two">${O[k].map(o => opt('d:r1.persona.' + k, o[0], esc(o[0]), p[k] === o[0], lock)).join('')}</div>`; };
      const many = (k, l) => { h += section(l, 'Choose 2'); h += `<div class="opts two">${O[k].map(o => opt('m:r1.persona.' + k + ':2', o[0], esc(o[0]), (p[k] || []).includes(o[0]), lock, true)).join('')}</div>`; };
      one('age', 'Age band'); many('goals', 'Goals'); many('pains', 'Pain points'); many('channels', 'Where they spend time online'); one('motivator', 'Main purchase motivator'); one('type', 'Persona type');
      h += section('Question');
    }
    if (t.id === 't24') {
      const o = d2.onpage || {}; const kw = E.onpageCheck(S.dec).kw;
      h += `<div class="feedback">Primary keyword (from your Task 2.1 product page): <b>${esc(kw)}</b>. The checklist and Google preview update live in PageCraft →</div>`;
      [['title', 'Title tag', 70, 'Filter Coffee Powder Online | Fresh Roast | Monsoon Bean'], ['meta', 'Meta description', 180, 'Freshly roasted South Indian filter coffee powder…'], ['h1', 'H1 heading', 80, 'South Indian Filter Coffee Powder'], ['slug', 'URL slug', 60, '/filter-coffee-powder']].forEach(([k, l, mx, ph]) => {
        h += section(l); h += (k === 'meta' ? `<textarea class="txt" rows="3"` : `<input class="txt"`) + ` data-txt="r2.onpage.${k}" maxlength="${mx}" placeholder="${esc(ph)}" ${lock ? 'disabled' : ''}` + (k === 'meta' ? `>${esc(o[k] || '')}</textarea>` : ` value="${esc(o[k] || '')}">`) + `<div class="cnt" data-cnt="${k}">${(o[k] || '').length} characters</div>`;
      });
      h += section('Questions');
    }
    if (t.id === 't34') {
      h += section('Decision · Choose 3 content pillars for January', 'Your paid social and creator posts will focus on these. Data is in Socialite › Insights.');
      h += `<div class="opts two">${D.pillars.map(p => opt('m:r3.pillars:3', p, esc(p), (d3.pillars || []).includes(p), lock, true)).join('')}</div>`;
      h += section('Questions');
    }
    if (t.id === 't41') {
      const e = d4.email || {};
      h += section('Questions · December newsletter', 'Round to 2 decimals. Answers within ±3% are accepted.');
      h += qs.map(q => question(q, lock)).join('');
      h += section('Decision 1 · Audience', 'Who receives February’s email?');
      h += `<div class="opts">${D.emailLists.map(l => opt('d:r4.email.list', l.id, `<span><b>${esc(l.name)}</b> · ${l.size.toLocaleString('en-IN')}<br><small style="color:var(--ink-3)">Consent: ${l.consent} · ${esc(l.note)}</small></span>`, e.list === l.id, lock, false, true)).join('')}</div>`;
      h += section('Decision 2 · Subject line');
      h += `<div class="opts">${D.emailSubjects.map(x => opt('d:r4.email.subject', x.id, esc(x.text), e.subject === x.id, lock, false, true)).join('')}</div>`;
      h += section('Decision 3 · Send time');
      h += `<div class="opts two">${D.emailTimes.map(x => opt('d:r4.email.time', x.id, esc(x.text), e.time === x.id, lock)).join('')}</div>`;
      h += section('Decision 4 · Offer');
      h += `<div class="opts">${D.emailOffers.map(x => opt('d:r4.email.offer', x.id, esc(x.text), e.offer === x.id, lock, false, true)).join('')}</div>`;
      return h;
    }
    if (t.id === 't42') {
      h += section('Decision · Choose 3 GEO tactics for February', 'Askly AI shows how AI answers coffee questions today.');
      h += `<div class="opts">${D.geoTactics.map(g => opt('m:r4.geo:3', g.id, esc(g.title), (d4.geo || []).includes(g.id), lock, true, true)).join('')}</div>`;
      h += section('Questions');
    }
    if (t.id === 't43') {
      const eth = d4.ethics || {};
      D.ethics.forEach((x, i) => {
        const p = C.people[x.who];
        h += `<div class="dilemma"><div class="dh"><div class="avatar sm" style="background:${p.color}">${p.ini}</div><div><b>${i + 1} · ${x.title}</b><small>${p.name}</small></div></div><p>${x.text}</p><div class="opts two">${x.options.map(o => opt('d:r4.ethics.' + x.id, o[0], esc(o[1]), eth[x.id] === o[0], lock)).join('')}</div></div>`;
      });
      h += section('Questions');
    }
    if (t.id === 't44') {
      const m = d4.memo || {}; const words = (m.summary || '').trim().split(/\s+/).filter(Boolean).length;
      h += section('1 · Three strategic priorities for next quarter', 'Choose 3. Back them with what you saw in the results.');
      h += `<div class="opts">${D.memoOptions.map(o => opt('m:r4.memo.priorities:3', o.id, esc(o.text), (m.priorities || []).includes(o.id), lock, true, true)).join('')}</div>`;
      h += section('2 · North-star metric', 'The one number the whole team steers by.');
      h += `<div class="opts two">${D.northStars.map(o => opt('d:r4.memo.northStar', o.id, esc(o.text), m.northStar === o.id, lock)).join('')}</div>`;
      h += section('3 · Executive summary', 'At least 40 words: what worked, what didn’t, and why.');
      h += `<textarea class="txt" rows="6" data-txt="r4.memo.summary" placeholder="Over four months we…" ${lock ? 'disabled' : ''}>${esc(m.summary || '')}</textarea><div class="cnt" data-cnt="summary">${words} words</div>`;
      h += section('Question');
    }
    if (t.id === 't15') {
      h += section('Questions · BCG matrix', 'Market growth and relative share for each line are on the Strategy board.');
      h += qs.filter(q => q.id !== 'q58').map(q => question(q, lock)).join('');
      h += section('Decision 1 · What do we do with Instant coffee sachets?');
      h += `<div class="opts two">${[['invest', 'Invest to grow share'], ['hold', 'Hold as is'], ['divest', 'Divest / phase out']].map(([k, l]) => opt('d:r1.sachets', k, l, d1.sachets === k, lock)).join('')}</div>`;
      h += section('Decision 2 · Growth move for next quarter (Ansoff)');
      h += `<div class="opts">${D.growthMoves.map(g => opt('d:r1.growth', g.id, `<span>${esc(g.text)}</span>`, d1.growth === g.id, lock, false, true)).join('')}</div>`;
      h += section('Question · Ansoff matrix');
      return h + qs.filter(q => q.id === 'q58').map(q => question(q, lock)).join('');
    }
    if (t.id === 't16') {
      h += section('Questions · Match each complaint to a P', 'Complaints come from the exit survey and support tickets.');
      h += qs.map(q => question(q, lock)).join('');
      h += section('Decision · Fund 2 fixes', 'Meera can fund two changes this month.');
      h += `<div class="opts">${D.mixFixes.map(f => opt('m:r1.mixFixes:2', f.id, `<span><b>${f.p}</b> · ${esc(f.text)}</span>`, (d1.mixFixes || []).includes(f.id), lock, true, true)).join('')}</div>`;
      return h;
    }
    if (t.id === 't25') {
      h += section('Decision · Choose 3 link-building tactics', 'Our domain authority is 22. Brewhaus is 48.');
      h += `<div class="opts">${D.linkTactics.map(l => opt('m:r2.links:3', l.id, esc(l.text), (d2.links || []).includes(l.id), lock, true, true)).join('')}</div>`;
      h += section('Questions');
    }
    if (t.id === 't26') {
      h += section('Decision · Choose 2 speed fixes for Dev');
      h += `<div class="opts">${D.speedFixes.map(f => opt('m:r2.speed:2', f.id, esc(f.text), (d2.speed || []).includes(f.id), lock, true, true)).join('')}</div>`;
      h += section('Questions');
    }
    if (t.id === 't35') {
      h += `<div class="feedback">Use <b>TestLab › Experiments</b>. Round to 2 decimals. Answers within ±3% are accepted.</div>`;
      h += qs.map(q => question(q, lock)).join('');
      h += section('Decision · Which version ships to all visitors in January?');
      h += `<div class="opts">${D.abTest.variants.map(v => opt('d:r3.abWinner', v.id, esc(v.name), d3.abWinner === v.id, lock, false, true)).join('')}</div>`;
      return h;
    }
    if (t.id === 't36') {
      h += section('Decision · How should we credit channels from now on?');
      h += `<div class="opts">${D.attrModels.map(m => opt('d:r3.attrModel', m.id, esc(m.text), d3.attrModel === m.id, lock, false, true)).join('')}</div>`;
      h += section('Questions');
    }
    if (t.id === 't45') {
      h += section('Decision · Choose our public reply', 'The review and our rating history are in ReviewDesk.');
      h += `<div class="opts">${D.reviewReplies.map(r => opt('d:r4.reviewReply', r.id, `<span><b>${r.tone}</b><br><small style="color:var(--ink-2)">${esc(r.text)}</small></span>`, d4.reviewReply === r.id, lock, false, true)).join('')}</div>`;
      h += section('Questions');
    }
    if (t.id === 't46') {
      h += `<div class="feedback">Use <b>Cohort Lens</b>. Round to 2 decimals. Answers within ±3% are accepted.</div>`;
      h += qs.map(q => question(q, lock)).join('');
      h += section('Decision · Choose 2 retention levers for February');
      h += `<div class="opts">${D.retentionLevers.map(l => opt('m:r4.levers:2', l.id, esc(l.text), (d4.levers || []).includes(l.id), lock, true, true)).join('')}</div>`;
      return h;
    }
    if (t.id === 't33') h += `<div class="feedback">Use <b>Adwise › December report</b>. Round to 2 decimals. Answers within ±3% are accepted.</div>`;
    if (t.id === 't13') {
      h += qs.map(q => question(q, lock)).join('');
      h += section('Decision · Choose exactly 2 website fixes', 'Dev has capacity for two changes this month. Use your journey map: which moments are breaking?');
      h += `<div class="opts">${D.siteFixesR1.map(f => opt('m:r1.fixes:2', f.id, `<span><b>${f.title}</b><br><small style="color:var(--ink-3)">${f.stage} · ${f.detail}</small></span>`, (d1.fixes || []).includes(f.id), lock, true, true)).join('')}</div>`;
      return h;
    }
    h += qs.map(q => question(q, lock)).join('');
    return h;
  }

  function setPath(path, val) { const ks = path.split('.'); let o = S.dec; for (let i = 0; i < ks.length - 1; i++) { o[ks[i]] = o[ks[i]] || {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = val; }
  function getPath(path) { return path.split('.').reduce((o, k) => (o || {})[k], S.dec); }

  function bind() {
    const body = document.getElementById('qbody'); if (!body) return;
    body.onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      const g = b.dataset.g, v = b.dataset.v; const st = MP.app.state(); S = st; st.dec.r4 = st.dec.r4 || {};
      const tid = st.task; st.answersTouched = st.answersTouched || {}; st.answersTouched[tid] = true;
      if (g.startsWith('q:')) st.answers[g.slice(2)] = v;
      else if (g.startsWith('d:')) { let val = v; if (v === 'true') val = true; if (v === 'false') val = false; if (g === 'd:r1.secondary' && v === 'none') val = null; setPath(g.slice(2), val); if (g === 'd:r1.target' && st.dec.r1.secondary === v) st.dec.r1.secondary = undefined; }
      else if (g.startsWith('m:')) { const [, path, max] = g.split(':'); const arr = (getPath(path) || []).slice(); const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else { if (arr.length >= +max) { MP.app.toast('You can choose at most ' + max + '.'); return; } arr.push(v); } setPath(path, arr); }
      else if (g.startsWith('h:')) { const path = g.slice(2); const arr = (getPath(path) || []).slice(); const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else { const it = D.seoIssues.find(x => x.id === v); const used = D.seoIssues.filter(x => arr.includes(x.id)).reduce((a, x) => a + x.hrs, 0); if (used + it.hrs > D.devHours) { MP.app.toast('Not enough dev hours left (' + (D.devHours - used) + 'h).'); return; } arr.push(v); } setPath(path, arr); }
      MP.app.save(); rerender();
    };
    body.querySelectorAll('[data-num]').forEach(inp => inp.oninput = () => { const st = MP.app.state(); st.answers[inp.dataset.num] = inp.value; st.answersTouched = st.answersTouched || {}; st.answersTouched[st.task] = true; MP.app.save(); MP.app.refreshTool(); });
    body.querySelectorAll('[data-txt]').forEach(inp => inp.oninput = () => {
      const st = MP.app.state(); S = st; setPath(inp.dataset.txt, inp.value); st.answersTouched = st.answersTouched || {}; st.answersTouched[st.task] = true;
      const k = inp.dataset.txt.split('.').pop(); const c = body.querySelector('[data-cnt="' + k + '"]');
      if (c) c.textContent = k === 'summary' ? inp.value.trim().split(/\s+/).filter(Boolean).length + ' words' : inp.value.length + ' characters';
      MP.app.save(); clearTimeout(inp._t); inp._t = setTimeout(MP.app.refreshTool, 200);
    });
    body.querySelectorAll('[data-kw]').forEach(cb => cb.onchange = () => {
      const st = MP.app.state(); const arr = st.dec.r2.keywords; const id = cb.dataset.kw; const i = arr.findIndex(x => x.id === id);
      if (i >= 0) arr.splice(i, 1); else { if (arr.length >= 5) { cb.checked = false; return MP.app.toast('Pick at most 5 keywords.'); } const k = D.keywords.find(x => x.id === id); arr.push({ id, page: k.intent === 'Informational' ? 'blog' : k.intent === 'Commercial' ? 'compare' : 'product' }); }
      MP.app.save(); rerender();
    });
    body.querySelectorAll('[data-kwpage]').forEach(sel => sel.onchange = () => { const st = MP.app.state(); const p = st.dec.r2.keywords.find(x => x.id === sel.dataset.kwpage); if (p) p.page = sel.value; MP.app.save(); MP.app.refreshTool(); });
    body.querySelectorAll('[data-bud]').forEach(rg => rg.oninput = () => {
      const st = MP.app.state(); const b = st.dec.r3.budget; b[rg.dataset.bud] = +rg.value;
      const tot = Object.values(b).reduce((a, v) => a + v, 0);
      if (tot > 400000) { b[rg.dataset.bud] -= (tot - 400000); rg.value = b[rg.dataset.bud]; }
      rg.parentElement.querySelector('.amt').textContent = inr(b[rg.dataset.bud]);
      MP.app.save(); clearTimeout(rg._t); rg._t = setTimeout(rerender, 250);
    });
  }
  function rerender() { const body = document.getElementById('qbody'); const st = MP.app.state(); const t = C.tasks.find(x => x.id === st.task); const top = body.scrollTop; body.innerHTML = panel(t, st, R); body.scrollTop = top; bind(); MP.app.refreshTool(); }

  function missing(t, s, r) {
    S = s; R = r; const d1 = S.dec.r1, d2 = S.dec.r2, d3 = S.dec.r3;
    const un = qsFor(t).filter(q => S.answers[q.id] == null || S.answers[q.id] === '');
    if (t.id === 't12' && (!d1.target || !d1.positioning || !d1.creator)) return 'Choose a target segment, positioning and creator.';
    if (t.id === 't13' && (d1.fixes || []).length !== 2) return 'Choose exactly 2 website fixes.';
    if (t.id === 't21' && (d2.keywords || []).length < 3) return 'Pick at least 3 keywords.';
    if (t.id === 't22' && ((d2.seoFixes || []).length === 0 || d2.blackHat == null)) return 'Plan the SEO sprint and decide on the RankRocket offer.';
    if (t.id === 't23') { const p = d2.post || {}; if (!['hook', 'teaser', 'substance', 'wrap', 'cta', 'format'].every(k => p[k])) return 'Complete all five parts of the post and pick a format.'; }
    if (t.id === 't32' && (!(d3.adKeywords || []).length || !d3.socialAudience || !d3.creator)) return 'Choose keywords, a social audience and a creator.';
    const d4 = S.dec.r4 || {};
    if (t.id === 't14') { const p = d1.persona || {}; if (!p.age || (p.goals || []).length < 2 || (p.pains || []).length < 2 || (p.channels || []).length < 2 || !p.motivator || !p.type) return 'Complete every field of the persona card (pick 2 where asked).'; }
    if (t.id === 't24') { const o = d2.onpage || {}; if (!['title', 'meta', 'h1', 'slug'].every(k => (o[k] || '').trim())) return 'Write a title, meta description, H1 and URL slug.'; }
    if (t.id === 't15' && (!d1.growth || !d1.sachets)) return 'Choose a growth move and decide on Instant sachets.';
    if (t.id === 't16' && (d1.mixFixes || []).length !== 2) return 'Fund exactly 2 fixes.';
    if (t.id === 't25' && (d2.links || []).length !== 3) return 'Choose exactly 3 link-building tactics.';
    if (t.id === 't26' && (d2.speed || []).length !== 2) return 'Choose exactly 2 speed fixes.';
    if (t.id === 't35' && !d3.abWinner) return 'Decide which version ships.';
    if (t.id === 't36' && !d3.attrModel) return 'Choose an attribution model.';
    if (t.id === 't45' && !d4.reviewReply) return 'Choose a reply to the review.';
    if (t.id === 't46' && (d4.levers || []).length !== 2) return 'Choose exactly 2 retention levers.';
    if (t.id === 't34' && (d3.pillars || []).length !== 3) return 'Choose exactly 3 content pillars.';
    if (t.id === 't41') { const e = d4.email || {}; if (!e.list || !e.subject || !e.time || !e.offer) return 'Choose an audience, subject line, send time and offer.'; }
    if (t.id === 't42' && (d4.geo || []).length !== 3) return 'Choose exactly 3 GEO tactics.';
    if (t.id === 't43' && D.ethics.some(x => !(d4.ethics || {})[x.id])) return 'Make a call on all four dilemmas.';
    if (t.id === 't44') { const m = d4.memo || {}; if ((m.priorities || []).length !== 3 || !m.northStar) return 'Choose 3 priorities and a north-star metric.'; if ((m.summary || '').trim().split(/\s+/).filter(Boolean).length < 40) return 'Your summary needs at least 40 words.'; }
    if (un.length) return un.length + ' question' + (un.length > 1 ? 's' : '') + ' still unanswered.';
    return null;
  }
  function progress(t, s, r) { S = s; R = r; const qs = qsFor(t); const n = qs.filter(q => S.answers[q.id] != null && S.answers[q.id] !== '').length; return `${n} / ${qs.length} questions answered`; }

  // model answers for demo mode
  function model(round, s, r) {
    S = s; R = r;
    if (round === 1) Object.assign(S.dec.r1, { target: 'pro', secondary: 'brewer', positioning: 'p1', creator: 'desk', fixes: ['f1', 'f2'],
      persona: { name: 'Riya, the 9-to-9 PM', age: '25–34', goals: ['Save time on weekday mornings', 'Café-quality taste at home'], pains: ['Café runs cost ₹250 a day', 'Long, card-only checkouts'], channels: ['Instagram Reels', 'Google search'], motivator: 'Ease & speed', type: 'Digital consumer persona' }, growth: 'g_pen', sachets: 'divest', mixFixes: ['mx1', 'mx2'] });
    if (round === 2) Object.assign(S.dec.r2, { keywords: [{ id: 'k2', page: 'product' }, { id: 'k3', page: 'blog' }, { id: 'k4', page: 'compare' }, { id: 'k12', page: 'blog' }, { id: 'k6', page: 'product' }],
      seoFixes: ['s1', 's2', 's3', 's5', 's7', 's6', 's12', 's4', 's9', 's8', 's10'].filter((x, i, a) => a.slice(0, i + 1).reduce((h, id) => h + D.seoIssues.find(z => z.id === id).hrs, 0) <= 40),
      blackHat: false, post: { hook: 'h1', teaser: 't1', substance: 'b1', wrap: 'w1', cta: 'c1', format: 'Reel (vertical video)' },
      onpage: { title: 'Filter Coffee Powder Online | Fresh Roast | Monsoon Bean', meta: 'Order freshly roasted filter coffee powder online. Small-batch South Indian coffee, roasted to order and delivered in 2 days. Start your plan today.', h1: 'South Indian Filter Coffee Powder, Roasted Fresh', slug: '/filter-coffee-powder-online' }, links: ['l1', 'l2', 'l4'], speed: ['sp1', 'sp2'] });
    if (round === 3) Object.assign(S.dec.r3, { budget: { search: 110000, social: 90000, creator: 60000, content: 60000, email: 50000, pr: 30000 }, socialAudience: S.dec.r1.target || 'pro', creator: 'desk', adKeywords: ['k2', 'k4', 'k6', 'k15'], bid: 'med', adCopy: 'a1', pillars: ['Brew guides', 'Customer reviews (UGC)', 'Behind the scenes'], abWinner: 'B', attrModel: 'am_lin' });
    if (round === 4) S.dec.r4 = Object.assign(S.dec.r4 || {}, { email: { list: 'lapsed', subject: 'e2', time: 'tm1', offer: 'o2' }, geo: ['g1', 'g2', 'g3'], ethics: { x1: 'decline', x2: 'banner', x3: 'label', x4: 'honest' }, reviewReply: 'rv2', levers: ['rl1', 'rl3'],
      memo: { priorities: ['m1', 'm2', 'm3'], northStar: 'n3', summary: 'Over four months we stopped chasing reach and focused on Hustling Professionals. Fixing checkout and indexing unlocked the funnel, search content compounded, and paid media worked once targeting and copy matched intent. Retention email and honest, consent-first marketing will protect margin as we scale next quarter.' } });
    C.Q.filter(q => C.tasks.find(t => t.id === q.task).round === round).forEach(q => { const k = q.answer({ R }); S.answers[q.id] = q.type === 'num' ? (+k).toFixed(2) : k; });
  }

  return { panel, bind, missing, progress, model };
})();
