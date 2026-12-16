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
    const long = opts.some(o => o.length > 28);
    return `<div class="q"><div class="qt">${toolTag(q.tool)}${q.text}</div><div class="opts">${opts.map(o => opt('q:' + q.id, o, esc(o), a === o, lock, false, long)).join('')}</div></div>`;
  }
  const section = (title, sub) => `<div class="h-sub" style="margin-top:20px">${title}</div>${sub ? `<p style="margin:-4px 0 8px;font-size:12.5px;color:var(--ink-3)">${sub}</p>` : ''}`;

  function panel(t, s, r) {
    S = s; R = r; const lock = locked(t); const d1 = S.dec.r1, d2 = S.dec.r2, d3 = S.dec.r3;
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
      h += section('Decision · Choose exactly 2 website fixes', 'Dev has capacity for two changes this month.');
      h += `<div class="opts">${D.siteFixesR1.map(f => opt('m:r1.fixes:2', f.id, `<span><b>${f.title}</b><br><small style="color:var(--ink-3)">${f.stage} · ${f.detail}</small></span>`, (d1.fixes || []).includes(f.id), lock, true, true)).join('')}</div>`;
      h += section('Questions · Journey & PESO');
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
    if (t.id === 't33') h += `<div class="feedback">Use <b>Adwise › December report</b>. Round to 2 decimals. Answers within ±3% are accepted.</div>`;
    h += qs.map(q => question(q, lock)).join('');
    return h;
  }

  function setPath(path, val) { const ks = path.split('.'); let o = S.dec; for (let i = 0; i < ks.length - 1; i++) { o[ks[i]] = o[ks[i]] || {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = val; }
  function getPath(path) { return path.split('.').reduce((o, k) => (o || {})[k], S.dec); }

  function bind() {
    const body = document.getElementById('qbody'); if (!body) return;
    body.onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      const g = b.dataset.g, v = b.dataset.v; const st = MP.app.state(); S = st;
      const tid = st.task; st.answersTouched = st.answersTouched || {}; st.answersTouched[tid] = true;
      if (g.startsWith('q:')) st.answers[g.slice(2)] = v;
      else if (g.startsWith('d:')) { let val = v; if (v === 'true') val = true; if (v === 'false') val = false; if (g === 'd:r1.secondary' && v === 'none') val = null; setPath(g.slice(2), val); if (g === 'd:r1.target' && st.dec.r1.secondary === v) st.dec.r1.secondary = undefined; }
      else if (g.startsWith('m:')) { const [, path, max] = g.split(':'); const arr = (getPath(path) || []).slice(); const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else { if (arr.length >= +max) { MP.app.toast('You can choose at most ' + max + '.'); return; } arr.push(v); } setPath(path, arr); }
      else if (g.startsWith('h:')) { const path = g.slice(2); const arr = (getPath(path) || []).slice(); const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else { const it = D.seoIssues.find(x => x.id === v); const used = D.seoIssues.filter(x => arr.includes(x.id)).reduce((a, x) => a + x.hrs, 0); if (used + it.hrs > D.devHours) { MP.app.toast('Not enough dev hours left (' + (D.devHours - used) + 'h).'); return; } arr.push(v); } setPath(path, arr); }
      MP.app.save(); rerender();
    };
    body.querySelectorAll('[data-num]').forEach(inp => inp.oninput = () => { const st = MP.app.state(); st.answers[inp.dataset.num] = inp.value; st.answersTouched = st.answersTouched || {}; st.answersTouched[st.task] = true; MP.app.save(); MP.app.refreshTool(); });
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
    if (un.length) return un.length + ' question' + (un.length > 1 ? 's' : '') + ' still unanswered.';
    return null;
  }
  function progress(t, s, r) { S = s; R = r; const qs = qsFor(t); const n = qs.filter(q => S.answers[q.id] != null && S.answers[q.id] !== '').length; return `${n} / ${qs.length} questions answered`; }

  // model answers for demo mode
  function model(round, s, r) {
    S = s; R = r;
    if (round === 1) Object.assign(S.dec.r1, { target: 'pro', secondary: 'brewer', positioning: 'p1', creator: 'desk', fixes: ['f1', 'f2'] });
    if (round === 2) Object.assign(S.dec.r2, { keywords: [{ id: 'k2', page: 'product' }, { id: 'k3', page: 'blog' }, { id: 'k4', page: 'compare' }, { id: 'k12', page: 'blog' }, { id: 'k6', page: 'product' }],
      seoFixes: ['s1', 's2', 's3', 's5', 's7', 's6', 's12', 's4', 's9', 's8', 's10'].filter((x, i, a) => a.slice(0, i + 1).reduce((h, id) => h + D.seoIssues.find(z => z.id === id).hrs, 0) <= 40),
      blackHat: false, post: { hook: 'h1', teaser: 't1', substance: 'b1', wrap: 'w1', cta: 'c1', format: 'Reel (vertical video)' } });
    if (round === 3) Object.assign(S.dec.r3, { budget: { search: 110000, social: 90000, creator: 60000, content: 60000, email: 50000, pr: 30000 }, socialAudience: S.dec.r1.target || 'pro', creator: 'desk', adKeywords: ['k2', 'k4', 'k6', 'k15'], bid: 'med', adCopy: 'a1' });
    C.Q.filter(q => C.tasks.find(t => t.id === q.task).round === round).forEach(q => { const k = q.answer({ R }); S.answers[q.id] = q.type === 'num' ? (+k).toFixed(2) : k; });
  }

  return { panel, bind, missing, progress, model };
})();
