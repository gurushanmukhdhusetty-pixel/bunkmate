/* MarketPulse — mock tools rendered inside the in-app browser. */
window.MP = window.MP || {};
MP.TOOLS = (function () {
  const D = MP.DATA, E = MP.ENGINE, C = MP.CONTENT, CH = MP.CHARTS;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = () => MP.FMT;
  const head = (k, sub, right) => `<div class="tool-head"><span class="ti" style="background:${C.tools[k].color}">${C.tools[k].ic}</span><div><h2>${C.tools[k].name}</h2><p>${sub}</p></div>${right ? `<div class="right">${right}</div>` : ''}</div>`;
  const months = S => { const fr = Object.keys(S.finished).map(Number); return [-1, 0].concat(fr.sort()); };
  const lastMonth = S => S.round - 1 > 3 ? 3 : S.round - 1;
  const delta = (a, b, inverse) => { const d = (a - b) / Math.abs(b || 1); const up = d >= 0; const cls = Math.abs(d) < 0.003 ? 'flat' : ((inverse ? !up : up) ? 'up' : 'down'); return `<div class="delta ${cls}">${Math.abs(d) < 0.003 ? '⇄ No change' : (up ? '↑ ' : '↓ ') + Math.abs(d * 100).toFixed(1) + '% vs last month'}</div>`; };

  // ---------------- Company brief ----------------
  function brief(S, R) {
    const o = R[0].totals;
    return head('brief', 'Shared by Ananya Rao · read-only') + `
      <div class="card" style="max-width:880px">
        <h2 style="margin:0 0 4px">${D.company.name}: Company brief</h2><p style="color:var(--ink-3);margin:0 0 14px">${D.company.tagline} Founded ${D.company.founded}. D2C website + Instagram. Team of 14.</p>
        <div class="grid g2">
          <div><div class="h-sub" style="margin-top:0">What we sell</div><table class="t">${D.company.products.map(p => `<tr><td><b>${p.name}</b><br><small style="color:var(--ink-3)">${p.note}</small></td><td class="num">₹${p.price.toLocaleString('en-IN')}</td></tr>`).join('')}</table>
            <p style="font-size:12.5px;color:var(--ink-2)">Gross margin ≈ <b>55%</b>. Subscriptions are our core: a subscriber who stays 6 months is worth ~₹4,800.</p></div>
          <div><div class="h-sub" style="margin-top:0">Where we operate</div><table class="t">${D.cities.map(c => `<tr><td><b>${c}</b></td><td style="color:var(--ink-2)">${D.cityBlurb[c]}</td></tr>`).join('')}</table></div>
        </div>
        <div class="h-sub">October snapshot</div>
        <div class="grid g4">
          <div class="card stat"><div class="lbl">Sessions</div><div class="val">${F().num(o.sessions)}</div></div>
          <div class="card stat"><div class="lbl">Orders</div><div class="val">${F().num(o.orders)}</div></div>
          <div class="card stat"><div class="lbl">Marketing spend</div><div class="val">${F().inrS(o.spend)}</div></div>
          <div class="card stat"><div class="lbl">Contribution</div><div class="val" style="color:#b42318">${F().inrS(o.contribution)}</div></div>
        </div>
        <div class="grid g2" style="margin-top:12px">
          <div><div class="h-sub">Competition</div><p style="color:var(--ink-2);font-size:13px;margin:0"><b>Brewhaus</b>: a well-funded D2C competitor (domain authority 48), strong in search and with a 4.6★ rating. Big FMCG instant-coffee brands own the head terms.</p></div>
          <div><div class="h-sub">Customer journey · moments of truth</div><p style="color:var(--ink-2);font-size:13px;margin:0">
            <b>Stimulus</b>: Reels, creator posts, Diwali gifting. <b>ZMOT</b>: Google search, reviews, YouTube brew tests. <b>FMOT</b>: product page & checkout. <b>SMOT</b>: first brew, freshness, delivery. <b>TMOT</b>: reviews, referrals, unboxing posts.</p></div>
        </div>
      </div>`;
  }

  // ---------------- Pulse Analytics ----------------
  function pulse(S, R) {
    const f = S.pulse; const ms = months(S); if (f.month == null || ms.indexOf(f.month) < 0) f.month = lastMonth(S);
    const m = f.month, res = R[m], prev = R[m - 1] || null;
    const filt = { city: f.city || null, seg: f.seg || null, ch: f.ch || null, device: f.device || null };
    const cur = E.slice(res, filt), pv = prev ? E.slice(prev, filt) : null;
    const sel = (id, label, opts, val) => `<label>${label}<select data-pf="${id}"><option value="">All ${label.toLowerCase()}s</option>${opts.map(o => `<option value="${esc(o[0])}" ${val === o[0] ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`;
    const pills = [['city', f.city], ['seg', f.seg && D.segments[f.seg].name], ['ch', f.ch], ['device', f.device]].filter(x => x[1]);
    const t = res.totals, rates = C.funnelRates(t);
    const steps = [['Sessions', t.sessions], ['Product views', t.productViews], ['Added to cart', t.addToCart], ['Started checkout', t.checkouts], ['Purchased (new)', t.newOrders]];
    return head('pulse', 'Website analytics · ' + D.company.site, `<label style="font-size:12px;color:var(--ink-3)">Month <select data-pf="month" style="padding:6px 8px;border-radius:7px;border:1px solid var(--line-2)">${ms.map(x => `<option value="${x}" ${x === m ? 'selected' : ''}>${C.monthsLong[x]}</option>`).join('')}</select></label>`) + `
      <div class="filters">
        ${sel('city', 'Region', D.cities.map(c => [c, c]), f.city)}
        ${sel('seg', 'Audience', D.segKeys.map(s => [s, D.segments[s].short + ' (' + D.segments[s].age + ')']), f.seg)}
        ${sel('ch', 'Channel', D.channels.map(c => [c, c]), f.ch)}
        ${sel('device', 'Device', [['Mobile', 'Mobile'], ['Desktop', 'Desktop']], f.device)}
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-left:auto">${pills.length ? pills.map(p => `<span class="pill">${esc(p[1])}</span>`).join('') + '<button class="btn sm ghost" data-pf="clear">Clear</button>' : '<span class="pill light">Everyone</span>'}</div>
      </div>
      <div class="grid g4">
        <div class="card stat"><div class="lbl">Total traffic (sessions)</div><div class="val">${F().num(cur.sessions)}</div>${pv ? delta(cur.sessions, pv.sessions) : ''}</div>
        <div class="card stat"><div class="lbl">Bounce rate</div><div class="val">${F().pct(cur.bounce)}</div>${pv ? delta(cur.bounce, pv.bounce, true) : ''}</div>
        <div class="card stat"><div class="lbl">Pages per session</div><div class="val">${cur.pages.toFixed(1)}</div>${pv ? delta(cur.pages, pv.pages) : ''}</div>
        <div class="card stat"><div class="lbl">Avg. session duration</div><div class="val">${F().dur(cur.duration)}</div>${pv ? delta(cur.duration, pv.duration) : ''}</div>
        <div class="card stat"><div class="lbl">Orders (new)</div><div class="val">${F().num(cur.orders)}</div>${pv ? delta(cur.orders, pv.orders) : ''}</div>
        <div class="card stat"><div class="lbl">Revenue (new orders)</div><div class="val">${F().inrS(cur.revenue)}</div>${pv ? delta(cur.revenue, pv.revenue) : ''}</div>
        <div class="card stat"><div class="lbl">Conversion rate</div><div class="val">${F().pct(cur.conv, 2)}</div>${pv ? delta(cur.conv, pv.conv) : ''}</div>
        <div class="card stat"><div class="lbl">Mobile share</div><div class="val">${F().pct(E.slice(res, Object.assign({}, filt, { device: 'Mobile' })).sessions / Math.max(1, E.slice(res, Object.assign({}, filt, { device: null })).sessions), 0)}</div><div class="delta flat">of filtered sessions</div></div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>Sessions by region</h4><div class="sub">${C.monthsLong[m]} · respects audience, channel & device filters</div><div id="pc1"></div></div>
        <div class="card"><h4>Sessions by channel</h4><div class="sub">${C.monthsLong[m]} · respects region, audience & device filters</div><div id="pc2"></div></div>
      </div>
      <div class="card" style="margin-top:12px"><h4>Conversion funnel (whole site)</h4><div class="sub">${C.monthsLong[m]} · step rate vs e-commerce benchmark · repeat orders excluded (${F().num(t.repeatOrders)} repeat orders this month)</div>
        ${steps.map((s, i) => `<div class="funnel-row"><span>${s[0]}</span><div class="bar" style="width:${Math.max(1.5, s[1] / steps[0][1] * 100)}%;background:${['#84b9f3', '#519ced', '#257de0', '#1b64be', '#0f4a96'][i]}"></div><span class="num"><b>${F().num(s[1])}</b></span><span class="rate">${i ? F().pct(rates[i - 1]) + ' · bench ' + F().pct(C.benchmarks[i - 1], 0) : ''}</span></div>`).join('')}
      </div>
      <div class="card" style="margin-top:12px"><h4>Traffic trend</h4><div class="sub">Sessions per month, current filters</div><div id="pc3"></div></div>`;
  }
  function pulseAfter(S, R) {
    const f = S.pulse, res = R[f.month]; if (!res) return;
    const base = { seg: f.seg || null, ch: f.ch || null, device: f.device || null };
    const el1 = document.getElementById('pc1'); if (el1) CH.hbar(el1, { rows: D.cities.map(c => { const s = E.slice(res, Object.assign({}, base, { city: c })); return { label: c, value: s.sessions, note: F().pct(s.bounce) + ' bounce · ' + F().num(s.orders) + ' orders' }; }), fmt: F().num, highlight: r => r.label === f.city });
    const b2 = { seg: f.seg || null, city: f.city || null, device: f.device || null };
    const el2 = document.getElementById('pc2'); if (el2) CH.hbar(el2, { rows: D.channels.map(c => { const s = E.slice(res, Object.assign({}, b2, { ch: c })); return { label: c, value: s.sessions, note: F().pct(s.bounce) + ' bounce · ' + F().num(s.orders) + ' orders' }; }), fmt: F().num, highlight: r => r.label === f.ch });
    const el3 = document.getElementById('pc3'); if (el3) { const ms = months(S); CH.line(el3, { labels: ms.map(x => C.months[x]), series: [{ name: 'Sessions', color: '#257de0', values: ms.map(x => E.slice(R[x], { city: f.city || null, seg: f.seg || null, ch: f.ch || null, device: f.device || null }).sessions) }], fmt: F().num, height: 180 }); }
    document.querySelectorAll('[data-pf]').forEach(e => {
      const k = e.dataset.pf;
      if (k === 'clear') e.onclick = () => { Object.assign(S.pulse, { city: '', seg: '', ch: '', device: '' }); MP.app.save(); MP.app.refreshTool(); };
      else e.onchange = () => { S.pulse[k] = k === 'month' ? +e.value : e.value; MP.app.save(); MP.app.refreshTool(); };
    });
  }

  // ---------------- Leadbook CRM ----------------
  function leadbook(S, R) {
    const tab = S._lb || 'segments'; const m = lastMonth(S); const res = R[m];
    const tabs = [['segments', 'Segments'], ['personas', 'Personas'], ['creators', 'Creators'], ['survey', 'Checkout exit survey']];
    let body = '';
    if (tab === 'segments') {
      body = `<div class="sub" style="margin-bottom:10px">${C.monthsLong[m]} behaviour by segment (Leadbook ML clustering of site visitors & customers)</div><table class="t"><thead><tr><th>Segment</th><th>Age</th><th class="num">Sessions</th><th class="num">Share</th><th class="num">Bounce</th><th class="num">New orders</th><th class="num">Conv.</th><th class="num">AOV</th><th class="num">Monthly repeat</th><th class="num">12-mo value</th></tr></thead><tbody>
        ${D.segKeys.map(s => { const a = res.agg[s], g = D.segments[s]; return `<tr><td><b>${g.name}</b></td><td>${g.age}</td><td class="num">${F().num(a.sessions)}</td><td class="num">${F().pct(a.sessions / res.totals.sessions, 0)}</td><td class="num">${F().pct(a.bounces / a.sessions, 0)}</td><td class="num">${F().num(a.pur)}</td><td class="num">${F().pct(a.pur / a.sessions, 2)}</td><td class="num">₹${g.aov.toLocaleString('en-IN')}</td><td class="num">${F().pct(g.repeat, 0)}</td><td class="num"><b>${F().inr(C.ltv(s))}</b></td></tr>`; }).join('')}</tbody></table>
        <p style="font-size:12px;color:var(--ink-3)">12-month value = AOV × (1 + monthly repeat rate × 11). Market size (est. addressable people across 5 cities): ${D.segKeys.map(s => D.segments[s].short + ' ' + (D.segments[s].size / 1000).toFixed(0) + 'K').join(' · ')}.</p>`;
    }
    if (tab === 'personas') {
      body = `<div class="grid g2">${D.segKeys.map(s => { const g = D.segments[s], p = g.persona; return `<div class="card"><div class="persona"><div class="avatar" style="background:${['#257de0', '#f47230', '#00a888', '#d28e05', '#6a4ce2'][D.segKeys.indexOf(s)]}">${p.name.split(' ').map(x => x[0]).join('')}</div><div>
        <b>${p.name}, ${p.age}</b> <span class="tag">${g.short}</span><div style="font-size:12px;color:var(--ink-3)">${p.role}</div><div class="quote">${p.quote}</div></div></div>
        <div class="grid g2" style="margin-top:6px"><div><b style="font-size:12px">Goals</b><ul>${p.goals.map(x => `<li>${x}</li>`).join('')}</ul></div><div><b style="font-size:12px">Pain points</b><ul>${p.pains.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
        <div style="font-size:12.5px;margin-top:6px"><b>Channels:</b> ${p.channels.join(', ')}<br><b>Motivators:</b> ${p.motivators}</div></div>`; }).join('')}</div>`;
    }
    if (tab === 'creators') {
      body = `<div class="sub" style="margin-bottom:10px">Audience composition of shortlisted creators (from their media kits)</div><table class="t"><thead><tr><th>Creator</th><th>Type</th><th class="num">Followers</th>${D.segKeys.map(s => `<th class="num">${D.segments[s].short}</th>`).join('')}</tr></thead><tbody>
        ${Object.values(D.creators).map(c => `<tr><td><b>${c.name}</b><br><small style="color:var(--ink-3)">${c.note}</small></td><td>${c.type}</td><td class="num">${c.followers}</td>${D.segKeys.map(s => `<td class="num" style="background:rgba(37,125,224,${(c.mix[s] * 0.55).toFixed(2)})">${Math.round(c.mix[s] * 100)}%</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p style="font-size:12px;color:var(--ink-3)">October used <b>@campusfoodie</b> (₹1,20,000). Trust is transferable, but only to the audience the creator actually has.</p>`;
    }
    if (tab === 'survey') {
      const rows = [['No UPI / Cash-on-Delivery option', 41], ['Delivery charges shown only at the end', 19], ['Price is too high', 14], ['Wanted to compare with other brands first', 11], ['Website slow on my phone', 9], ['Website looks untrustworthy', 6]];
      body = `<div class="sub" style="margin-bottom:10px">“Why didn’t you complete your order?” · ${F().num(612)} responses, October · multiple choice</div>
        ${rows.map(r => `<div style="display:grid;grid-template-columns:280px 1fr 50px;gap:10px;align-items:center;padding:6px 0;font-size:13px"><span>${r[0]}</span><div class="meter" style="height:14px"><i style="width:${r[1] / 45 * 100}%"></i></div><b style="text-align:right">${r[1]}%</b></div>`).join('')}
        <div class="card" style="margin-top:12px;background:var(--panel-2)"><b style="font-size:12.5px">Verbatims</b><p style="font-size:12.5px;color:var(--ink-2);margin:6px 0 0">“I only use PhonePe, why do you need my card?” · “Wanted to pay cash, I’ve never bought from you before.” · “The page kept jumping while I tried to tap ‘Pay’.”</p></div>`;
    }
    return head('leadbook', 'Customer relationship management · segments & personas') +
      `<div style="display:flex;gap:6px;margin-bottom:14px">${tabs.map(t => `<button class="btn sm ${t[0] === tab ? 'dark' : ''}" data-lb="${t[0]}">${t[1]}</button>`).join('')}</div>` + body;
  }

  // ---------------- Searchly ----------------
  function searchly(S, R) {
    const picked = (S.dec.r2.keywords || []).map(k => k.id);
    const rk = {}; Object.keys(S.finished).map(Number).forEach(r => (R[r].rankings || []).forEach(x => rk[x.id] = x));
    const kdc = v => v >= 70 ? 'var(--crit)' : v >= 45 ? 'var(--serious)' : v >= 30 ? 'var(--warn)' : 'var(--good)';
    return head('searchly', 'Keyword research · India · Google', `<span class="tag">monsoonbean.in · DA 22</span><span class="tag">brewhaus.in · DA 48</span>`) + `
      <div class="grid g4" style="margin-bottom:12px">
        <div class="card stat"><div class="lbl">Domain authority</div><div class="val">22</div><div class="delta flat">Brewhaus: 48</div></div>
        <div class="card stat"><div class="lbl">Keywords we rank for (top 100)</div><div class="val">${2 + Object.values(rk).filter(x => x.pos).length}</div><div class="delta flat">Brewhaus: 1,140</div></div>
        <div class="card stat"><div class="lbl">Organic sessions (${C.months[lastMonth(S)]})</div><div class="val">${F().num(R[lastMonth(S)].byCh['Organic search'].sessions)}</div></div>
        <div class="card stat"><div class="lbl">Realistic KD for us</div><div class="val">≤ 45</div><div class="delta flat">Rule of thumb: DA + ~20</div></div>
      </div>
      <table class="t"><thead><tr><th>Keyword</th><th class="num">Volume / mo</th><th class="num">KD %</th><th class="num">CPC</th><th>Intent</th><th>Type</th><th>Trend</th><th class="num">Us</th><th class="num">Brewhaus</th><th>Gap / overlap</th></tr></thead><tbody>
      ${D.keywords.map(k => { const gap = k.comp && !k.you ? 'Gap' : (k.comp && k.you ? 'Overlap' : ''); const cur = rk[k.id];
        return `<tr style="${picked.includes(k.id) ? 'background:var(--brand-soft)' : ''}"><td><b>${esc(k.kw)}</b></td><td class="num">${k.vol.toLocaleString('en-IN')}</td><td class="num"><span class="kd"><i style="background:${kdc(k.kd)}"></i>${k.kd}</span></td><td class="num">₹${k.cpc}</td><td><span class="tag i-${k.intent}">${k.intent}</span></td><td style="font-size:12px">${k.type}</td><td style="font-size:12px">${k.trend}</td>
        <td class="num">${cur ? (cur.pos ? '#' + Math.round(cur.pos) : '—') : (k.you ? '#' + k.you : '—')}</td><td class="num">${k.comp ? '#' + k.comp : '—'}</td><td>${gap ? `<span class="tag">${gap}</span>` : ''}</td></tr>`; }).join('')}
      </tbody></table>
      <p style="font-size:12px;color:var(--ink-3)">KD = keyword difficulty (0–100). CPC = average cost per click in search ads, which signals commercial value. Rankings update after each month.</p>
      ${Object.keys(rk).length ? `<div class="card" style="margin-top:10px"><h4>Your targeted keywords: latest rankings</h4><table class="t">${Object.values(rk).map(x => `<tr><td>${esc(x.kw)}</td><td>${D.pageTypes[x.page].label}</td><td class="num">${x.pos ? '#' + Math.round(x.pos) : '<span style="color:#b42318">' + x.reason + '</span>'}</td><td class="num">${F().num(x.clicks)} clicks</td></tr>`).join('')}</table></div>` : ''}`;
  }

  // ---------------- SiteDoctor ----------------
  function sitedoctor(S, R) {
    const doneFix = S.finished[2] ? (S.dec.r2.seoFixes || []) : [];
    const open = D.seoIssues.filter(i => !doneFix.includes(i.id));
    const health = Math.round(100 - open.reduce((a, i) => a + i.value, 0) * 1.05);
    const planned = S.dec.r2.seoFixes || [];
    const cwv = [['LCP', doneFix.includes('s3') ? '2.1 s' : '5.8 s', doneFix.includes('s3'), '< 2.5 s'], ['CLS', doneFix.includes('s4') ? '0.04' : '0.32', doneFix.includes('s4'), '< 0.1'], ['TBT', '420 ms', false, '< 200 ms'], ['FCP', doneFix.includes('s3') ? '1.4 s' : '2.9 s', doneFix.includes('s3'), '< 1.8 s']];
    return head('sitedoctor', 'Technical & on-page SEO audit · ' + D.company.site + ' · mobile crawl', `<span class="tag">Last crawl: ${C.monthsLong[lastMonth(S)]}</span>`) + `
      <div class="grid g4" style="margin-bottom:12px">
        <div class="card stat"><div class="lbl">Site health</div><div class="val" style="color:${health >= 75 ? 'var(--good-ink)' : health >= 50 ? '#8a5a00' : '#b42318'}">${health}%</div><div class="delta flat">${open.length} open issues</div></div>
        <div class="card stat"><div class="lbl">Indexed pages (Search Console)</div><div class="val">${doneFix.includes('s2') ? 61 : 23}</div><div class="delta flat">${doneFix.includes('s2') ? 'of 64 submitted' : '38 excluded by noindex'}</div></div>
        <div class="card stat"><div class="lbl">Blog pages crawlable</div><div class="val">${doneFix.includes('s1') ? '14 / 14' : '0 / 14'}</div><div class="delta flat">robots.txt</div></div>
        <div class="card stat"><div class="lbl">Mobile performance score</div><div class="val">${doneFix.includes('s3') ? 78 : 31}</div><div class="delta flat">Lighthouse, mobile</div></div>
      </div>
      <div class="grid g4" style="margin-bottom:12px">${cwv.map(c => `<div class="card stat"><div class="lbl">${c[0]} <span class="sev ${c[2] ? 'Low' : 'High'}" style="margin-left:4px">${c[2] ? 'Good' : 'Poor'}</span></div><div class="val" style="font-size:20px">${c[1]}</div><div class="delta flat">target ${c[3]}</div></div>`).join('')}</div>
      <div class="card"><h4>Issues</h4><div class="sub">Click an issue for details. Ticked = in Dev’s current sprint plan.</div>
      <table class="t"><thead><tr><th></th><th>Issue</th><th>Area</th><th>Severity</th><th class="num">Effort</th><th>Status</th></tr></thead><tbody>
      ${D.seoIssues.map(i => `<tr style="cursor:pointer" data-sd="${i.id}"><td>${planned.includes(i.id) ? '☑' : '☐'}</td><td><b>${i.title}</b><div class="sd-detail" id="sd-${i.id}" style="display:${S._sd === i.id ? 'block' : 'none'};font-size:12.5px;color:var(--ink-2);margin-top:4px">${i.detail}</div></td><td>${i.area}</td><td><span class="sev ${i.sev}">${i.sev}</span></td><td class="num">${i.hrs} h</td><td>${doneFix.includes(i.id) ? '<span class="tag i-Transactional">Fixed</span>' : '<span class="tag">Open</span>'}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>robots.txt</h4><pre style="background:#0f172a;color:#e2e8f0;padding:12px;border-radius:8px;font-size:12px;margin:8px 0 0">User-agent: *\nDisallow: /checkout/\nDisallow: /account/\n${doneFix.includes('s1') ? '' : '<span style="background:#7f1d1d">Disallow: /blog/</span>\n'}Sitemap: https://${D.company.site}/sitemap.xml</pre></div>
        <div class="card"><h4>Search Console · page indexing</h4><table class="t">
          <tr><td>Indexed</td><td class="num">${doneFix.includes('s2') ? 61 : 23}</td></tr>
          <tr><td>Excluded by ‘noindex’ tag</td><td class="num">${doneFix.includes('s2') ? 0 : 38}</td></tr>
          <tr><td>Blocked by robots.txt</td><td class="num">${doneFix.includes('s1') ? 0 : 14}</td></tr>
          <tr><td>Duplicate without user-selected canonical</td><td class="num">${doneFix.includes('s6') ? 0 : 9}</td></tr>
          <tr><td>Crawled, currently not indexed</td><td class="num">${doneFix.includes('s11') ? 1 : 6}</td></tr>
          <tr><td>Manual actions</td><td class="num">${R[3] && R[3].penalty ? '<b style="color:#b42318">1: unnatural links</b>' : 'None'}</td></tr></table></div>
      </div>`;
  }

  // ---------------- Socialite ----------------
  function socialite(S, R) {
    const p = S.dec.r2.post || {}; const A = D.anatomy; const g = k => (A[k].find(x => x.id === p[k]) || {}).text;
    const tgt = S.dec.r1.target || 'pro';
    const q = E.contentQuality(S.dec, tgt);
    const cta = A.cta.find(x => x.id === p.cta);
    const posts = [['@monsoonbean · Oct', '“New blend drop 🔥 link in bio”', '1.2K views · 0.4% eng.'], ['@monsoonbean · Oct', 'Collab Reel with @campusfoodie', '310K views · 6.1% eng. · 22 orders']];
    return head('socialite', 'Content composer · Instagram · Facebook · YouTube Shorts') + `
      <div style="display:grid;grid-template-columns:300px 1fr;gap:22px;align-items:start">
        <div><div class="phone"><div class="screen">
          <div class="cup">☕</div>
          <div style="position:absolute;top:14px;left:14px;font-size:12px;font-weight:700">@monsoonbean <span style="opacity:.6;font-weight:400">· Sponsored</span></div>
          <div style="position:absolute;top:14px;right:14px;font-size:11px;opacity:.7">${esc(p.format || 'Reel')}</div>
          ${[['Hook', 'hook'], ['Teaser', 'teaser'], ['Substance', 'substance'], ['Wrap-up', 'wrap']].map(([l, k]) => `<div class="seg"><b>${l}</b>${g(k) ? esc(g(k)) : '<i style="opacity:.6">choose a ' + l.toLowerCase() + '…</i>'}</div>`).join('')}
          <div class="ctab">${g('cta') ? esc(g('cta')) : 'Call to action'}</div>
        </div></div></div>
        <div>
          <div class="grid g2">
            <div class="card stat"><div class="lbl">Predicted stop-rate (hook)</div><div class="val">${p.hook ? Math.round(18 + 40 * (A.hook.find(x => x.id === p.hook).q * 0.5 + A.hook.find(x => x.id === p.hook).fit[tgt] * 0.5)) + '%' : '—'}</div><div class="delta flat">of viewers watch past 3 s</div></div>
            <div class="card stat"><div class="lbl">Fit with ${D.segments[tgt].short}</div><div class="val">${Math.round(q * 100)}/100</div><div class="delta flat">Socialite AI audience model</div></div>
          </div>
          <div class="card" style="margin-top:12px"><h4>Anatomy check</h4><div class="sub">Hook → Teaser → Substance → Wrap-up → CTA</div>
            ${['hook', 'teaser', 'substance', 'wrap', 'cta'].map(k => { const o = A[k].find(x => x.id === p[k]); const v = o ? 0.5 * o.q + 0.5 * (o.fit[tgt] || 0) : 0; return `<div style="display:grid;grid-template-columns:100px 1fr 40px;gap:10px;align-items:center;padding:5px 0;font-size:12.5px"><span>${{ hook: 'Hook', teaser: 'Teaser', substance: 'Substance', wrap: 'Wrap-up', cta: 'CTA' }[k]}</span><div class="meter"><i style="width:${v * 100}%;background:${v >= 0.75 ? 'var(--s3)' : v >= 0.5 ? 'var(--s4)' : 'var(--s2)'}"></i></div><b>${o ? Math.round(v * 100) : '—'}</b></div>`; }).join('')}
            ${cta ? `<p style="font-size:12.5px;margin:8px 0 0">CTA funnel stage: <span class="tag">${cta.stage}</span>${cta.dark ? ' <b style="color:#b42318">⚠ fake urgency: a dark pattern</b>' : ''}</p>` : ''}</div>
          <div class="card" style="margin-top:12px"><h4>Recent posts</h4><table class="t">${posts.map(x => `<tr><td style="color:var(--ink-3);font-size:12px">${x[0]}</td><td>${x[1]}</td><td class="num">${x[2]}</td></tr>`).join('')}</table></div>
        </div></div>`;
  }

  // ---------------- Adwise ----------------
  function adwise(S, R) {
    const m = lastMonth(S); const L = C.adLines(R[m]);
    const d3 = S.dec.r3; const copy = E.AD_COPY[d3.adCopy] || E.AD_COPY.a1;
    const preview = (d3.adKeywords || []).map(id => { const k = D.keywords.find(x => x.id === id); let qs = Math.round(Math.max(1, Math.min(10, 3 + k.rel * 3 + copy.rel * 2 + ((S.finished[2] && (S.dec.r2.seoFixes || []).includes('s3')) ? 1 : 0) + ((S.dec.r1.fixes || []).includes('f2') ? 0.5 : 0)))); return { k, qs, cpc: k.cpc * (E.BID[d3.bid] || E.BID.med).mul * (1.25 - 0.05 * qs) }; });
    return head('adwise', 'Search & social campaign manager') + `
      <div class="card"><h4>${C.monthsLong[m]} performance report</h4><div class="sub">Raw platform numbers (7-day click attribution). Calculate the metrics yourself.</div>
      <table class="t"><thead><tr><th>Campaign / ad group</th><th class="num">Impressions</th><th class="num">Clicks</th><th class="num">Cost (₹)</th><th class="num">Orders</th><th class="num">Revenue (₹)</th></tr></thead><tbody>
      ${L.map(l => `<tr><td><b>${esc(l.name)}</b></td><td class="num">${l.impr == null ? '<span style="color:var(--ink-3)">n/a</span>' : l.impr.toLocaleString('en-IN')}</td><td class="num">${l.clicks.toLocaleString('en-IN')}</td><td class="num">${l.cost.toLocaleString('en-IN')}</td><td class="num">${l.conv.toLocaleString('en-IN')}</td><td class="num">${l.rev.toLocaleString('en-IN')}</td></tr>`).join('')}
      </tbody></table>
      <p style="font-size:12px;color:var(--ink-3)">Formulas: CTR = clicks ÷ impressions · CPC = cost ÷ clicks · CPM = cost ÷ impressions × 1,000 · CPA = cost ÷ orders · ROAS = revenue ÷ cost</p></div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>January search campaign: preview</h4><div class="sub">Bid: ${d3.bid} · ${(d3.adKeywords || []).length} keywords · ₹${(d3.budget.search || 0).toLocaleString('en-IN')} budget</div>
          <table class="t"><thead><tr><th>Keyword</th><th class="num">Quality score</th><th class="num">Est. CPC</th></tr></thead><tbody>${preview.map(x => `<tr><td>${esc(x.k.kw)}</td><td class="num"><b style="color:${x.qs >= 7 ? 'var(--good-ink)' : x.qs >= 5 ? '#8a5a00' : '#b42318'}">${x.qs}/10</b></td><td class="num">₹${x.cpc.toFixed(1)}</td></tr>`).join('') || '<tr><td colspan="3" style="color:var(--ink-3)">No keywords selected yet</td></tr>'}</tbody></table></div>
        <div class="card"><h4>SERP preview</h4><div class="sub">How your ad appears on mobile search</div>
          <div class="serp"><div style="border:1px solid var(--line);border-radius:20px;padding:6px 12px;font-size:13px;margin-bottom:12px">🔍 ${esc(((D.keywords.find(x => x.id === (d3.adKeywords || [])[0]) || {}).kw) || 'filter coffee powder online')}</div>
            <div class="res"><div class="u"><span class="ad">Sponsored</span>${D.company.site}</div><div class="ttl">${esc(copy.text.split('|').slice(0, 2).join('|'))}</div><div class="ds">${esc(copy.text.split('|').slice(2).join('|') || 'Shop now.')} ${(S.dec.r1.fixes || []).includes('f2') ? '★★★★★ 4.7 (1,200)' : ''}</div></div>
            <div class="res"><div class="u"><span class="ad">Sponsored</span>brewhaus.in</div><div class="ttl">Brewhaus Specialty Coffee | Free Delivery Over ₹499</div><div class="ds">★★★★★ 4.6 · Freshly roasted · Subscribe & save 15%</div></div>
            <div class="res"><div class="u">www.example-coffee-blog.in › guides</div><div class="ttl">How to Make Filter Coffee at Home (Step-by-Step)</div><div class="ds">The perfect South Indian decoction ratio explained…</div></div></div></div>
      </div>`;
  }

  // ---------------- Ledgr ----------------
  function ledgr(S, R) {
    const ms = months(S); const b = S.dec.r3.budget; const tot = Object.values(b).reduce((a, v) => a + v, 0);
    const pe = [['Paid', 'Search ads, paid social', 'High', 'High', 'Low', 'Reach & scale'], ['Earned', 'PR, reviews, word of mouth', 'Low', 'Low', 'High', 'Credibility'], ['Shared', 'Creator collabs, partnerships, mentions', 'Medium', 'Low', 'Medium–High', 'Engagement'], ['Owned', 'Website, content, email, WhatsApp', 'Total', 'Medium', 'Medium', 'Conversion & leads']];
    return head('ledgr', 'Finance · P&L and marketing budget') + `
      <div class="card"><h4>Monthly P&L (marketing view)</h4><div class="sub">Contribution = revenue × gross margin − marketing spend</div>
        <table class="t"><thead><tr><th></th>${ms.map(x => `<th class="num">${C.monthsLong[x]}</th>`).join('')}</tr></thead><tbody>
        ${[['Revenue', t => F().inr(t.revenue)], ['Orders', t => F().num(t.orders)], ['Gross margin', t => F().pct(t.margin, 0)], ['Marketing spend', t => F().inr(t.spend)], ['<b>Contribution</b>', t => `<b style="color:${t.contribution >= 0 ? 'var(--good-ink)' : '#b42318'}">${F().inr(t.contribution)}</b>`], ['ROAS', t => t.roas.toFixed(2) + '×'], ['Cost per new customer', t => F().inr(t.cac)]].map(([l, f]) => `<tr><td>${l}</td>${ms.map(x => `<td class="num">${f(R[x].totals)}</td>`).join('')}</tr>`).join('')}
        </tbody></table></div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>January budget plan</h4><div class="sub">${F().inr(tot)} of ₹4,00,000 allocated</div><div id="lg1"></div></div>
        <div class="card"><h4>PESO model reference</h4><div class="sub">From the Week 4 deck</div><table class="t"><thead><tr><th>Media</th><th>Examples</th><th>Control</th><th>Cost</th><th>Trust</th><th>Goal</th></tr></thead><tbody>${pe.map(r => `<tr><td><span class="peso ${r[0][0]}">${r[0][0]}</span> ${r[0]}</td><td style="font-size:12px">${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td style="font-size:12px">${r[5]}</td></tr>`).join('')}</tbody></table></div>
      </div>`;
  }
  function ledgrAfter(S) {
    const el = document.getElementById('lg1'); if (!el) return; const b = S.dec.r3.budget;
    CH.hbar(el, { rows: [['search', 'Search ads (P)'], ['social', 'Paid social (P)'], ['creator', 'Creators (S)'], ['content', 'Content & SEO (O)'], ['email', 'Email & WhatsApp (O)'], ['pr', 'PR & reviews (E)']].map(([k, l]) => ({ label: l, value: b[k] || 0 })), fmt: v => F().inrS(v) });
  }

  // ---------------- Inbox ----------------
  function inbox(S, R) {
    const mails = [
      { id: 'm1', from: D.blackHat.from, subj: D.blackHat.subject, body: `<p>Dear Sir/Madam,</p><p>${D.blackHat.body}</p><p>Our clients see results in <b>7 days</b>. Reply YES to start today.</p><p>Regards,<br>Team RankRocket</p>`, tag: 'Promotions' },
      { id: 'm2', from: 'Marketing Today', subj: 'This week: 5 SEO truths for small D2C brands', body: `<ol style="margin:0;padding-left:18px;line-height:1.7"><li>If a page can’t be <b>crawled</b> or <b>indexed</b>, nothing else matters. Check robots.txt and noindex first.</li><li>Match the <b>page type to the search intent</b>: informational → guide, commercial → comparison, transactional → product page.</li><li>Pick keywords you can actually win: <b>KD below your authority + ~20</b>.</li><li>Core Web Vitals: keep <b>LCP &lt; 2.5 s</b> and <b>CLS &lt; 0.1</b>; never cover mobile content with popups.</li><li>Link schemes and hidden text bring <b>penalties</b>, not page one.</li></ol>`, tag: 'Newsletter' },
      { id: 'm3', from: 'Search Console', subj: 'New index coverage issue detected for ' + D.company.site, body: `<p>Search Console has identified that your site is affected by <b>1 new Coverage related issue</b>: <i>Excluded by ‘noindex’ tag</i> (38 pages).</p><p>This means these pages will not appear in Google Search results.</p>`, tag: 'Alert' }
    ];
    const open = S._mail || 'm1'; const m = mails.find(x => x.id === open);
    return head('inbox', 'growth@monsoonbean.in') + `<div style="display:grid;grid-template-columns:280px 1fr;gap:14px">
      <div>${mails.map(x => `<div class="task" data-mail="${x.id}" style="border:1px solid ${x.id === open ? 'var(--brand)' : 'var(--line)'};flex-direction:column;align-items:flex-start;gap:2px"><b style="font-size:12.5px">${esc(x.from)}</b><span style="font-size:12.5px">${esc(x.subj)}</span><span class="tag">${x.tag}</span></div>`).join('')}</div>
      <div class="email"><div class="eh"><b>${esc(m.subj)}</b><br>From: ${esc(m.from)} · To: growth@monsoonbean.in</div><div class="eb" style="color:var(--ink-2)">${m.body}</div></div></div>`;
  }

  function render(tool, S, R) {
    const fn = { brief, pulse, leadbook, searchly, sitedoctor, socialite, adwise, ledgr, inbox }[tool] || pulse;
    return fn(S, R);
  }
  function after(tool, S, R) {
    if (tool === 'pulse') pulseAfter(S, R);
    if (tool === 'ledgr') ledgrAfter(S, R);
    document.querySelectorAll('[data-lb]').forEach(b => b.onclick = () => { S._lb = b.dataset.lb; MP.app.save(); MP.app.refreshTool(); });
    document.querySelectorAll('[data-sd]').forEach(r => r.onclick = () => { S._sd = S._sd === r.dataset.sd ? null : r.dataset.sd; MP.app.save(); MP.app.refreshTool(); });
    document.querySelectorAll('[data-mail]').forEach(r => r.onclick = () => { S._mail = r.dataset.mail; MP.app.save(); MP.app.refreshTool(); });
    if (S.view === 'task') MP.TASKS.bind();
  }
  return { render, after };
})();
