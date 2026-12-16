/* MarketPulse — instructor console (demo class data + answer key). */
window.MP = window.MP || {};
MP.INSTRUCTOR = (function () {
  const D = MP.DATA, C = MP.CONTENT, CH = MP.CHARTS;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  const CLO = [
    { n: 1, name: 'Principles of digital vs traditional marketing', qs: ['q18', 'q21', 'q22', 'q32', 'q41', 'qj1', 'qj2', 'qj3', 'qj4', 'qj5', 'qj6', 'q59', 'q60', 'q61', 'q62'], dec: [] },
    { n: 2, name: 'Digital marketing as a business strategy', qs: ['q52', 'q53', 'q54'], dec: [4], biz: true },
    { n: 3, name: 'Segments, products vs services, B2B vs B2C', qs: ['q17', 'q55', 'q56', 'q57', 'q58'], dec: [1] },
    { n: 4, name: 'Design, set up & monitor campaign metrics', qs: ['q33', 'q34', 'q35', 'q36', 'q37', 'q38', 'q47', 'q48', 'q49', 'q69', 'q70', 'q71', 'q72'], dec: [3] },
    { n: 5, name: 'Social media & digital platforms (search, social)', qs: ['q23', 'q24', 'q25', 'q26', 'q27', 'q28', 'q29', 'q30', 'q31', 'q42', 'q43', 'q50', 'q51', 'q63', 'q64', 'q65', 'q66', 'q67', 'q68', 'q77'], dec: [2] },
    { n: 6, name: 'Marketing analytics & measuring effectiveness', qs: ['q11', 'q12', 'q13', 'q14', 'q15', 'q16', 'q44', 'q45', 'q46', 'q73', 'q74', 'q75', 'q76', 'q78', 'q79', 'q80'], dec: [] }
  ];

  function cloMastery(S, R, roundScore) {
    const fr = Object.keys(S.finished).map(Number);
    return CLO.map(c => {
      const parts = [];
      const qs = c.qs.filter(id => { const q = C.Q.find(x => x.id === id); return fr.includes(C.tasks.find(t => t.id === q.task).round); });
      if (qs.length) { let ok = 0; qs.forEach(id => { const q = C.Q.find(x => x.id === id); const rs = roundScore(C.tasks.find(t => t.id === q.task).round); const row = rs.quiz.rows.find(r => r.q.id === id); if (row && row.right) ok++; }); parts.push(ok / qs.length * 100); }
      c.dec.filter(r => fr.includes(r)).forEach(r => parts.push(roundScore(r).dec.score));
      if (c.biz) fr.forEach(r => parts.push(roundScore(r).biz));
      return { n: c.n, name: c.name, v: parts.length ? Math.round(parts.reduce((a, v) => a + v, 0) / parts.length) : 0 };
    });
  }

  function demoClass() {
    const r = rnd(42); const names = [];
    for (let i = 1; i <= 24; i++) { const skill = 0.35 + r() * 0.6; const s = [1, 2, 3, 4].map(k => Math.round(Math.max(18, Math.min(97, skill * 100 + (r() - 0.5) * 22 + k * 3)))); names.push({ g: 'Group ' + i, s, roas: (0.5 + skill * 4.6 + (r() - 0.5)).toFixed(2), bh: r() < 0.21, tgt: ['pro', 'pro', 'brewer', 'student', 'pro', 'gifter'][Math.floor(r() * 6)] }); }
    return names;
  }
  function qAccuracy() { const r = rnd(7); const diff = { q14: 0.42, q12: 0.55, q33: 0.61, q36: 0.48, q37: 0.52, q38: 0.58, q18: 0.63, q24: 0.66, q25: 0.6, q27: 0.71, q16: 0.77 }; return C.Q.map(q => ({ q, v: Math.round(100 * Math.max(0.3, Math.min(0.97, (diff[q.id] || 0.78) + (r() - 0.5) * 0.12))) })); }

  function page(S, R) {
    const cls = demoClass(); const acc = qAccuracy();
    const avg = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
    const finals = cls.map(c => avg(c.s));
    const heat = v => v >= 80 ? '#cce3fd' : v >= 65 ? '#84b9f3' : v >= 50 ? '#fde0ad' : '#f9c4a8';
    const map = [['STP, 4P/7P, value', 'Task 1.2 (target, positioning), Leadbook segments & 12-month value'], ['Attention economy, Spotify/YouTube case', 'Creator choice; reach ≠ intent (campus creator trap)'], ['Funnel, AIDA, personas, moments of truth, PESO', 'Task 1.1 leaky funnel; Task 1.3 ZMOT/TMOT & site fixes; Task 3.3 PESO budget'], ['SEO pillars: crawling, indexing, ranking', 'Task 2.2: robots.txt, noindex, canonicals, internal links'], ['On/off-page, white vs black hat', 'RankRocket offer → manual action in Round 3'], ['Keywords: volume, KD, CPC, intent, gap/overlap', 'Task 2.1 keyword map with intent-to-page matching'], ['Content anatomy, mobile SEO, CWV', 'Task 2.4 Socialite post; Task 2.5 LCP/CLS/INP fixes'], ['SEM, social, analytics, Assignment 3', 'Task 3.5 campaign setup; Task 3.1 CTR/CPC/CPM/CPA/ROAS; Task 3.2 social insights'], ['Assignments 1 & 2: journey map, persona', 'Task 1.3 journey map; Task 1.4 persona builder'], ['On-page SEO', 'Task 2.3 PageCraft title, meta, H1, slug'], ['Email marketing', 'Task 4.1 Mailbird retention campaign'], ['GEO / AEO, future of search', 'Task 4.2 Askly AI tactics'], ['Privacy, ethics & regulation', 'Task 4.4 DPDP, ASCI, dark patterns'], ['Strategy & measurement', 'Task 4.6 board memo, north-star metric'], ['BCG, Ansoff, 7Ps', 'Task 1.5 growth strategy; Task 1.6 marketing-mix audit'], ['Off-page SEO, mobile speed', 'Task 2.6 LinkScope; Task 2.5 SpeedLab'], ['Testing & attribution', 'Task 3.4 A/B test; Task 3.6 attribution models'], ['Reputation & CLV', 'Task 4.3 review response; Task 4.5 cohort CLV']];
    return `<div class="page">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div><div class="concept">Instructor console · demo data</div><h1>SMCC2141 · Section DT2 · MarketPulse</h1><p class="lead">A sample class of 24 groups. In a live deployment this view would be fed by each group’s submissions.</p></div>
        <span style="flex:1"></span><button class="btn" onclick="MP.app.go('office')">← Back to simulation</button><button class="btn primary" onclick="MP.INSTRUCTOR.demoAll()">▶ Demo: auto-play all rounds</button></div>
      <div class="grid g4">
        <div class="card stat"><div class="lbl">Groups completed</div><div class="val">24 / 24</div><div class="delta flat">avg. 82 min to finish</div></div>
        <div class="card stat"><div class="lbl">Class average score</div><div class="val">${avg(finals)}</div><div class="delta flat">median ${finals.slice().sort((a, b) => a - b)[12]}</div></div>
        <div class="card stat"><div class="lbl">Took the black-hat offer</div><div class="val">${cls.filter(c => c.bh).length} groups</div><div class="delta flat">discussion opportunity</div></div>
        <div class="card stat"><div class="lbl">Targeted students in R1</div><div class="val">${cls.filter(c => c.tgt === 'student').length} groups</div><div class="delta flat">chased volume over value</div></div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>Score distribution</h4><div class="sub">Final score bands, number of groups</div><div id="in1"></div></div>
        <div class="card"><h4>Concept mastery by question</h4><div class="sub">% of groups answering correctly (darker blue = higher). Orange = re-teach.</div>
          <table class="heat" style="width:100%;border-collapse:separate">${chunk(acc, 8).map(row => `<tr>${row.map(a => `<td class="c" style="background:${heat(a.v)};padding:8px 2px" title="${esc(a.q.text)}">${a.q.id.toUpperCase()}<br>${a.v}%</td>`).join('')}</tr>`).join('')}</table>
          <p style="font-size:12px;color:var(--ink-3);margin-top:8px">Weakest: ${acc.slice().sort((a, b) => a.v - b.v).slice(0, 3).map(a => `<b>${a.q.id.toUpperCase()}</b> (${esc(a.q.concept)})`).join(', ')}</p></div>
      </div>
      <div class="card" style="margin-top:12px"><h4>Groups</h4><div class="sub">Round scores, final ROAS and notable decisions</div>
        <table class="t"><thead><tr><th>Group</th><th class="num">R1</th><th class="num">R2</th><th class="num">R3</th><th class="num">R4</th><th class="num">Final</th><th class="num">Feb ROAS</th><th>R1 target</th><th>Flags</th></tr></thead><tbody>
        ${cls.map((c, i) => `<tr><td><b>${c.g}</b></td>${c.s.map(v => `<td class="num">${v}</td>`).join('')}<td class="num"><b>${finals[i]}</b></td><td class="num">${c.roas}×</td><td>${D.segments[c.tgt].short}</td><td>${c.bh ? '<span class="sev Critical">Black hat</span>' : ''}</td></tr>`).join('')}</tbody></table></div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>Syllabus → simulation map</h4><div class="sub">Every task traces back to a session in the course outline</div><table class="t">${map.map(m => `<tr><td style="width:44%"><b>${m[0]}</b></td><td>${m[1]}</td></tr>`).join('')}</table></div>
        <div class="card"><h4>Scoring model</h4><div class="sub">Transparent and reproducible</div><ul style="color:var(--ink-2);line-height:1.8;margin:0;padding-left:18px;font-size:13px">
          <li><b>45% decision quality:</b> rubric per round (targeting, positioning, keyword intent fit, SEO sprint value vs optimum (${C.KBEST} pts), PESO balance, ad relevance).</li>
          <li><b>30% data reading:</b> auto-graded questions; numeric answers accept ±3%.</li>
          <li><b>25% business outcome:</b> contribution margin & ROAS from the market engine.</li>
          <li>The engine is deterministic: the same decisions always give the same numbers, so any result can be re-run and explained in class.</li></ul></div>
      </div>
      <div class="card" style="margin-top:12px"><h4>Answer key</h4><div class="sub">Numeric answers for Task 3.3 depend on each group’s own December data; shown here for this browser’s run.</div>
        <table class="t"><thead><tr><th>ID</th><th>Task</th><th>Question</th><th>Answer</th><th>Concept</th></tr></thead><tbody>
        ${C.Q.map(q => { let a; try { a = (R[2] || q.type !== 'num') ? q.answer({ R }) : null; } catch (e) { a = null; } return `<tr><td>${q.id.toUpperCase()}</td><td>${C.tasks.find(t => t.id === q.task).name}</td><td>${esc(q.text)}</td><td><b>${a == null ? '<span style="color:var(--ink-3)">after Round 2</span>' : q.type === 'num' ? (+a).toFixed(2) + ' ' + q.unit : esc(a)}</b></td><td style="font-size:12px">${esc(q.concept)}</td></tr>`; }).join('')}
        </tbody></table></div>
    </div>`;
  }
  function chunk(a, n) { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }
  function after(S, R) {
    const el = document.getElementById('in1'); if (!el) return;
    const finals = demoClass().map(c => Math.round(c.s.reduce((a, v) => a + v, 0) / 4));
    const bands = [['85–100', 85, 101], ['70–84', 70, 85], ['55–69', 55, 70], ['40–54', 40, 55], ['< 40', 0, 40]];
    CH.hbar(el, { rows: bands.map(b => ({ label: b[0], value: finals.filter(v => v >= b[1] && v < b[2]).length })), fmt: v => v + (v === 1 ? ' group' : ' groups') });
  }
  function demoAll() {
    const S = MP.app.state();
    if (!S.name || S.name === 'Instructor') { S.name = 'Demo Student'; S.team = 'Demo Group'; }
    const loop = () => {
      if (S.round > C.NR) { S.view = 'debrief'; MP.app.save(); MP.app.render(); return; }
      MP.app.autoplay(); setTimeout(() => { MP.app.runMonth(); setTimeout(loop, 3200); }, 300);
    };
    loop();
  }
  return { page, after, cloMastery, demoAll };
})();
