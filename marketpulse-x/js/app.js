/* MarketPulse — application shell, office, workspace, results. */
window.MP = window.MP || {};
(function () {
  const D = MP.DATA, E = MP.ENGINE, C = MP.CONTENT, CH = MP.CHARTS;
  const $ = s => document.querySelector(s);
  const KEY = 'marketpulse_x1';

  // ---------- formatting ----------
  const FMT = MP.FMT = {
    inr: n => (n < 0 ? '−' : '') + '₹' + Math.round(Math.abs(n)).toLocaleString('en-IN'),
    inrS: n => { const a = Math.abs(n), s = n < 0 ? '−' : ''; if (a >= 1e7) return s + '₹' + (a / 1e7).toFixed(2) + 'Cr'; if (a >= 1e5) return s + '₹' + (a / 1e5).toFixed(2) + 'L'; if (a >= 1e3) return s + '₹' + (a / 1e3).toFixed(1) + 'K'; return s + '₹' + Math.round(a); },
    num: n => Math.round(n).toLocaleString('en-IN'),
    pct: (n, d = 1) => (n * 100).toFixed(d) + '%',
    dur: s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- state ----------
  const fresh = () => ({ v: 'x1', xp: 0, rap: {}, ach: {}, choices: {}, beat: {}, added: {}, unlocks: {}, started: false, name: '', team: '', round: 1, view: 'office', channel: 'general', task: null, qtab: 'q', tool: 'pulse',
    done: {}, dec: { r1: { fixes: [] }, r2: { keywords: [], seoFixes: [], blackHat: null, post: {} }, r3: JSON.parse(JSON.stringify(E.DEFAULTS.r3)), r4: {} },
    answers: {}, chat: { general: [], results: [], water: [], feedback: [] }, briefed: {}, replied: {}, scripted: {}, finished: {}, unread: {}, pulse: { month: null, city: '', seg: '', ch: '', device: '' } });
  let S = load();
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 'x1') return s; } catch (e) { } return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  let R = null; // results cache
  function results() { const upto = Math.max(0, Object.keys(S.finished).length); R = E.runAll(S.dec, upto); return R; }
  results();
  const ctx = () => ({ R, name: S.name || 'there', dec: S.dec, monthsLong: C.monthsLong, penaltyComing: S.dec.r2.blackHat === true });
  const NR = C.NR;
  const lastMonth = () => Math.min(S.round - 1, NR); // data month visible to the player
  const finishedRounds = () => Object.keys(S.finished).map(Number).sort();

  // ---------- icons ----------
  const ICON = {
    office: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M8 8h3M8 12h3M8 16h3M2 21h20"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    budget: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 4h10M7 9h10M7 4c5 0 5 5 0 5l8 11"/></svg>',
    results: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    comms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12.5l4.5 4.5L19 7"/></svg>'
  };
  Object.keys(C.people).forEach(k => C.people[k].k = k);
  const avatar = (p, cls = '') => `<div class="avatar face-av ${cls}">${MP.STORY.face(p.k || 'me')}</div>`;
  const meAvatar = () => `<div class="avatar face-av">${MP.STORY.face('me')}</div>`;
  const toolIcon = (k, cls = 'ti') => `<span class="${cls}" style="background:${C.tools[k].color}">${C.tools[k].ic}</span>`;

  // ---------- shell (game HUD) ----------
  const LEVELS = [[0, 'Intern'], [300, 'Associate'], [800, 'Analyst'], [1500, 'Strategist'], [2400, 'Growth Lead'], [3400, 'CMO Material']];
  function level(xp) { let i = 0; LEVELS.forEach((l, k) => { if (xp >= l[0]) i = k; }); const nx = LEVELS[i + 1]; return { n: i + 1, name: LEVELS[i][1], pct: nx ? (xp - LEVELS[i][0]) / (nx[0] - LEVELS[i][0]) : 1, next: nx ? nx[0] : null }; }
  function render() {
    results();
    const app = $('#app');
    app.className = S.started ? 'game r' + Math.min(S.round, NR) : 'is-landing';
    if (!S.started) { app.innerHTML = landing(); bindLanding(); return; }
    const last = R[Math.max(...Object.keys(R).map(Number))].totals;
    const rounds = finishedRounds();
    const conf = rounds.length ? Math.round(rounds.reduce((x, r) => x + roundScore(r).total, 0) / rounds.length) : null;
    const lv = level(S.xp || 0);
    const stat = (k, v, cls = '') => `<div class="hs ${cls}"><span>${k}</span><b>${v}</b></div>`;
    app.innerHTML = `
      <div class="rainfx"></div>
      <header class="hud">
        <div class="hud-brand"><div class="logo-mark">☕</div><div><b>MARKETPULSE</b><small>${D.company.name}</small></div></div>
        <div class="timeline">${[1, 2, 3, 4].map(r => `<div class="tl ${S.finished[r] ? 'done' : ''} ${S.round === r ? 'now' : ''}"><i></i><span>${C.months[r]}</span></div>`).join('<em></em>')}<em></em><div class="tl flag ${S.round > NR ? 'done' : ''}"><i>⚑</i><span>Board</span></div></div>
        <div class="hud-stats">${stat('Revenue', FMT.inrS(last.revenue))}${stat('Profit', FMT.inrS(last.contribution), last.contribution >= 0 ? 'up' : 'down')}${stat('ROAS', last.roas.toFixed(2) + '×')}${stat('Board confidence', conf == null ? '—' : conf + '%', conf == null ? '' : conf >= 75 ? 'up' : conf < 55 ? 'down' : '')}</div>
        <button class="hud-me" onclick="MP.app.go('settings')">${meAvatar()}<div><b>${esc(S.name)}</b><small>Lv ${lv.n} · ${lv.name}</small><div class="xpbar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div></div></button>
      </header>
      <nav class="rail">${navBtn('office', 'HQ')}${navBtn('comms', 'Comms')}${navBtn('tools', 'Toolkit')}${navBtn('budget', 'Budget')}${navBtn('results', 'Intel')}</nav>
      <main class="main" id="main"></main>`;
    document.querySelectorAll('.navbtn').forEach(b => b.onclick = () => go(b.dataset.v));
    const main = $('#main');
    if (S.view === 'office') main.innerHTML = hq();
    else if (S.view === 'comms') main.innerHTML = comms();
    else if (S.view === 'task') main.innerHTML = workspace();
    else if (S.view === 'tools') main.innerHTML = `<div class="svc"><nav class="svc-list"><div class="h-sub" style="margin-top:0">Toolkit</div>${Object.keys(C.tools).map(k => `<button class="svc-i ${k === S.tool ? 'on' : ''}" onclick="MP.app.openTool('${k}', true)">${toolIcon(k)}<span>${C.tools[k].name}</span></button>`).join('')}</nav><div class="browser-col" style="flex:1">${browser(S.tool, [S.tool])}</div></div>`;
    else if (S.view === 'results') main.innerHTML = `<div class="doc">${resultsPage()}</div>`;
    else if (S.view === 'debrief') main.innerHTML = `<div class="doc">${debriefPage()}</div>`;
    else if (S.view === 'instructor') main.innerHTML = `<div class="doc">${MP.INSTRUCTOR.page(S, R)}</div>`;
    after();
  }
  function navBtn(v, label) {
    const active = (S.view === v) || (v === 'office' && S.view === 'task') || (v === 'results' && S.view === 'debrief') || (v === 'budget' && S.view === 'tools' && S.tool === 'ledgr' && S._budget);
    const dot = (v === 'comms' && (S.unread.general || S.unread.results || S.unread.feedback)) || (v === 'office' && pendingBeat() && S.view !== 'office');
    return `<button class="navbtn ${active ? 'active' : ''}" data-v="${v}">${dot ? '<span class="dot"></span>' : ''}${ICON[v === 'office' ? 'office' : v]}<span>${label}</span></button>`;
  }
  function go(v) {
    if (v === 'settings') return settings();
    S._budget = false;
    if (v === 'budget') { S.view = 'tools'; S.tool = 'ledgr'; S._budget = true; }
    else if (v === 'results') { S.view = S.round > NR ? 'debrief' : 'results'; }
    else S.view = v;
    save(); render();
  }

  // ---------- office ----------
  function tasksFor(r) { return C.tasks.filter(t => t.round === r); }
  function taskStatus(t) {
    if (S.done[t.id]) return '<span class="badge done">Done ✓</span>';
    if (S.answersTouched && S.answersTouched[t.id]) return '<span class="badge warn">In progress</span>';
    if (S._flash === t.id) return '<span class="badge new">New task!</span>';
    return '<span class="badge todo">To do</span>';
  }
  const taskNum = t => t.round + '.' + (tasksFor(t.round).indexOf(t) + 1);
  const CHANS = { welcome: 'Welcome', general: 'General', water: 'Water cooler', results: 'Results', feedback: 'Feedback', instructor: 'Instructor' };
  const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const POS = { Techbay: [88, 62], Marinapur: [40, 128], 'Old Kesarpur': [130, 150], Hillcrest: [176, 74], Deccanpur: [214, 136] };
  function cityMap(res, cls = '') {
    const vals = D.cities.map(c => ({ c, v: E.slice(res, { city: c }).revenue }));
    const mx = Math.max(...vals.map(x => x.v), 1);
    const links = [['Techbay', 'Hillcrest'], ['Techbay', 'Marinapur'], ['Marinapur', 'Old Kesarpur'], ['Old Kesarpur', 'Deccanpur'], ['Hillcrest', 'Deccanpur'], ['Techbay', 'Old Kesarpur']];
    return `<svg class="citymap ${cls}" viewBox="0 0 260 190"><defs><radialGradient id="gl"><stop offset="0" stop-color="#3ff0c2" stop-opacity=".9"/><stop offset="1" stop-color="#3ff0c2" stop-opacity="0"/></radialGradient></defs>
      <path d="M14 40 Q40 10 110 18 T250 30 L252 176 Q150 188 60 178 Q20 150 24 110 Q8 80 14 40z" class="land"/>
      ${links.map(([x, y]) => `<line x1="${POS[x][0]}" y1="${POS[x][1]}" x2="${POS[y][0]}" y2="${POS[y][1]}" class="lnk"/>`).join('')}
      ${vals.map((x, i) => { const [cx, cy] = POS[x.c]; const r = 5 + 13 * Math.sqrt(x.v / mx); return `<g class="node" style="animation-delay:${i * .25}s"><circle cx="${cx}" cy="${cy}" r="${r * 2.1}" fill="url(#gl)" class="halo"/><circle cx="${cx}" cy="${cy}" r="${r / 2.2}" class="core"/><text x="${cx}" y="${cy + r + 10}">${x.c}</text><text x="${cx}" y="${cy + r + 19}" class="v">${FMT.inrS(x.v)}</text></g>`; }).join('')}
    </svg>`;
  }
  function missionCard(t) {
    const p = C.people[t.who], done = S.done[t.id], open = S.added[t.id] || done;
    const deps = (MP.STORY.DEPS[t.id] || []).map(d => C.tasks.find(x => x.id === d).name);
    const briefing = !open && pendingBeat() && beatsFor(S.round).slice(bi(S.round)).some(b => b.task === t.id);
    if (!open) return `<div class="mcard locked ${briefing ? 'incoming' : ''}" ${briefing ? 'onclick="MP.app.play()"' : ''}><div class="mc-top"><span class="mc-num">MISSION ${taskNum(t)}</span><span class="mc-st">${briefing ? '📡 INCOMING' : '🔒 LOCKED'}</span></div><div class="mc-sil">${avatar(p)}</div><h4>${briefing ? t.name : 'Classified'}</h4><p>${briefing ? p.name.split(' ')[0] + ' wants to brief you.' : deps.length ? 'Unlocks after: ' + deps.join(' + ') : 'Arrives as the story unfolds.'}</p></div>`;
    return `<div class="mcard ${done ? 'done' : ''} ${S._flash === t.id ? 'flash' : ''}" data-task="${t.id}"><div class="mc-top"><span class="mc-num">MISSION ${taskNum(t)}</span><span class="mc-st">${done ? '✓ COMPLETE' : S._flash === t.id ? '★ NEW' : '● ACTIVE'}</span></div>
      <div class="mc-who">${avatar(p)}<div><b>${p.name.split(' ')[0]}</b><small>${p.role.replace(' (your manager)', '')}</small></div></div>
      <h4>${t.name}</h4><div class="mc-tools">${t.tools.map(k => toolIcon(k)).join('')}<span class="xp">+100 XP</span></div></div>`;
  }
  function hq() {
    if (S.round > NR) return `<div class="hq"><section class="hq-main"><div class="hero-card"><span class="eyebrow">SIMULATION COMPLETE</span><h1>${S._end ? S._end.title : 'The board has met.'}</h1><p>${S._end ? S._end.tag : ''}</p><div class="hero-actions"><button class="btn-glow" onclick="MP.app.showEnding()">Replay the ending</button><button class="btn-ghost" onclick="MP.app.go('results')">Open the debrief</button></div></div></section></div>`;
    const r = S.round, ts = tasksFor(r);
    const doneN = ts.filter(t => S.done[t.id]).length, allDone = doneN === ts.length;
    const pb = pendingBeat();
    const who = pb ? (pb.from || (beatsFor(r).slice(bi(r)).find(b => b.from) || {}).from) : null;
    const lm = R[lastMonth()];
    const feed = (S.chat.general || []).slice(-4).reverse();
    return `<div class="hq">
      <section class="hq-main">
        <div class="hero-card">
          <div class="hc-l"><span class="eyebrow">CHAPTER ${r} · ${C.monthsLong[r].toUpperCase()} · ${C.rounds[r].title.toUpperCase()}</span>
            <h1>${C.rounds[r].goal}</h1>
            <div class="hc-prog"><div class="ring" style="--p:${doneN / ts.length}"><b>${doneN}/${ts.length}</b></div><span>missions complete<br><small>${ts.length - ts.filter(t => S.added[t.id] || S.done[t.id]).length} still classified</small></span></div></div>
          <div class="hc-r">
            ${pb ? `<button class="incoming-btn" onclick="MP.app.play()">${who ? avatar(C.people[who]) : ''}<div><small>INCOMING TRANSMISSION</small><b>${who ? C.people[who].name.split(' ')[0] + ' wants to talk' : 'Continue the story'}</b></div><span>▶</span></button>` : ''}
            <button class="btn-end" ${allDone ? '' : 'disabled'} onclick="MP.app.runMonth()">${allDone ? '▶ END ' + C.monthsLong[r].toUpperCase() + ' &amp; SIMULATE' : '🔒 Finish all missions to end ' + C.monthsLong[r]}</button>
          </div>
        </div>
        <div class="sec-h"><span>Mission board</span><small>Finish missions to unlock the next ones</small></div>
        <div class="missions">${ts.map(missionCard).join('')}</div>
      </section>
      <aside class="hq-side">
        <div class="panel"><div class="ph">Market map <small>${C.monthsLong[lastMonth()]} revenue by city</small></div>${cityMap(lm)}</div>
        <div class="panel"><div class="ph">Your team <small>rapport</small></div>${Object.keys(C.people).map(k => { const p = C.people[k], rp = S.rap[k] || 0; return `<div class="tm">${avatar(p)}<div><b>${p.name.split(' ')[0]}</b><small>${p.role.replace(' (your manager)', '')}</small></div><span class="hearts">${'♥'.repeat(Math.min(3, rp))}<i>${'♥'.repeat(Math.max(0, 3 - rp))}</i></span></div>`; }).join('')}<div class="tm">${avatar({ k: 'kaapi' })}<div><b>Kaapi</b><small>Head of morale</small></div><span class="hearts">♥♥♥</span></div></div>
        <div class="panel"><div class="ph">Latest comms <button class="lnkbtn" onclick="MP.app.go('comms')">Open →</button></div>${feed.map(m => `<div class="fd">${m.me ? '<b>You</b>' : '<b>' + C.people[m.from].name.split(' ')[0] + '</b>'} ${esc(strip(m.text)).slice(0, 96)}${strip(m.text).length > 96 ? '…' : ''}</div>`).join('') || '<div class="fd">No messages yet.</div>'}</div>
      </aside>
    </div>`;
  }
  function comms() {
    const chan = S.channel === 'instructor' ? 'general' : S.channel;
    const msgs = S.chat[chan] || [];
    return `<div class="comms"><nav class="ch-list"><div class="h-sub" style="margin-top:0">Channels</div>${['general', 'welcome', 'results', 'feedback', 'water'].map(k => `<div class="channel ${chan === k ? 'active' : ''}" data-ch="${k}"><span class="hs">#</span>${CHANS[k].toLowerCase()}${S.unread[k] && chan !== k ? '<span class="count">' + S.unread[k] + '</span>' : ''}</div>`).join('')}</nav>
      <section class="chat-wrap"><div class="chat-head"><span class="hash">#</span> ${CHANS[chan].toLowerCase()}<select class="ch-sel" onchange="MP.app.chan(this.value)">${['general', 'welcome', 'results', 'feedback', 'water'].map(k => `<option value="${k}" ${k === chan ? 'selected' : ''}>#${CHANS[k].toLowerCase()}</option>`).join('')}</select></div>
      <div class="chat" id="chat">${msgs.map(msgHtml).join('')}</div>
      ${pendingBeat() && chan === 'general' ? `<div class="reply-bar"><button class="btn-glow" onclick="MP.app.play()">▶ Continue the conversation</button></div>` : ''}</section></div>`;
  }
  function msgHtml(m) {
    if (m.me) return `<div class="msg me">${meAvatar()}<div><div class="who">You <small>${m.t || ''}</small></div><div class="bubble">${esc(m.text)}</div></div></div>`;
    const p = C.people[m.from];
    return `<div class="msg">${avatar(p)}<div><div class="who">${p.name}<small>${p.role} · ${m.t || ''}</small></div><div class="bubble">${m.text}${m.attach ? `<div class="attach">${toolIcon(m.attach)} <b>${C.tools[m.attach].name}</b><button class="btn sm" style="margin-left:auto" onclick="MP.app.openTool('${m.attach}')">Open</button></div>` : ''}${m.task ? taskCard(m.task) : ''}${m.cta ? `<div style="margin-top:10px"><button class="btn primary sm" onclick="${m.cta.fn}">${m.cta.label}</button></div>` : ''}</div></div></div>`;
  }
  function taskCard(id) {
    const t = C.tasks.find(x => x.id === id); if (!t) return '';
    const w = waitBeat(); const canAdd = w && w.add === id;
    const btn = S.done[id] ? `<button class="btn sm" onclick="MP.app.openTask('${id}')">Review →</button>` : S.added[id] ? `<button class="btn primary sm" onclick="MP.app.openTask('${id}')">Start task →</button>` : canAdd ? `<button class="btn primary sm" onclick="MP.app.addTask('${id}')">＋ Add to task list</button>` : '';
    return `<div class="brief-card"><div class="bt">Task ${taskNum(t)} · ${C.monthsLong[t.round]} · ${S.done[id] ? 'Done ✓' : S.added[id] ? 'On your list' : 'New task'}</div><div class="bn">${t.name}</div>
      <div class="btools">${t.tools.map(k => toolIcon(k, 'ti sm') + '<span>' + C.tools[k].name + '</span>').join('')}</div>
      ${canAdd ? '<div class="bhint">Add it to your task list to get started.</div>' : ''}${btn}</div>`;
  }
  function clock() { const d = new Date(); return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

  // ---------- story engine: visual-novel scenes ----------
  let playing = false; // kept for compatibility
  const bi = r => S.beat['r' + r] || 0;
  const beatsFor = r => MP.STORY.beats(r, ctx(), tasksFor(r), S.unlocks['r' + r] || []);
  function checkUnlocks(byId) { const r = S.round; const ids = MP.STORY.unlocks(tasksFor(r), S.done, S.unlocks['r' + r]); if (ids.length) { (S.unlocks['r' + r] = S.unlocks['r' + r] || []).push({ by: byId, ids }); } return ids; }
  function pendingBeat() { if (!S.started || S.round > NR) return null; return beatsFor(S.round)[bi(S.round)] || null; }
  function waitBeat() { const b = pendingBeat(); return b && (b.me || b.add) ? b : null; }
  function pushBeat(r, b) {
    const m = { from: b.from, text: b.text, t: clock() };
    if (b.attach) m.attach = b.attach; if (b.task) m.task = b.task;
    S.chat.general.push(m); S.beat['r' + r] = bi(r) + 1;
  }
  const adv = () => { S.beat['r' + S.round] = bi(S.round) + 1; };
  let vnSay = null, vnLast = null, typer = null;
  function play() { if (!pendingBeat() && !vnSay) return vnClose(); vnRender(); }
  function vnClose() { const el = $('#vn'); if (el) el.remove(); clearInterval(typer); typer = null; vnSay = null; save(); render(); }
  function typewrite(el) {
    const nodes = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { nodes.push([n, n.textContent]); n.textContent = ''; }
    let i = 0, k = 0; clearInterval(typer);
    typer = setInterval(() => { for (let s = 0; s < 4; s++) { if (i >= nodes.length) { clearInterval(typer); typer = null; el.classList.add('typed'); return; } const [nd, tx] = nodes[i]; nd.textContent = tx.slice(0, ++k); if (k >= tx.length) { i++; k = 0; } } }, 14);
    el._finish = () => { clearInterval(typer); typer = null; nodes.forEach(([nd, tx]) => nd.textContent = tx); el.classList.add('typed'); };
  }
  function vnRender() {
    let el = $('#vn'); if (!el) { el = document.createElement('div'); el.id = 'vn'; document.body.appendChild(el); el.onclick = e => { if (e.target.closest('button,a')) return; vnNext(); }; }
    const b = vnSay || pendingBeat();
    if (!b) return vnClose();
    const r = S.round;
    let spk = null, body = '', ctl = '', isMsg = false;
    if (b.from) { spk = b.from; vnLast = b.from; isMsg = true; body = b.text + (b.attach ? `<div class="vn-attach">${toolIcon(b.attach)} ${C.tools[b.attach].name} <small>added to your toolkit</small></div>` : '');
      ctl = `<span class="vn-hint">Click or press Space ▸</span>`; }
    else if (b.me) { spk = vnLast; body = `<div class="vn-prompt">How do you respond?</div>`; ctl = `<button class="vn-choice" onclick="MP.app.vnPick(-1)"><i>1</i>${esc(b.me)}</button>`; }
    else if (b.choose) { spk = vnLast; body = `<div class="vn-prompt">Your call. <small>Your colleagues will remember how you respond.</small></div>`; ctl = b.choose.map((c, i) => `<button class="vn-choice" onclick="MP.app.vnPick(${i})"><i>${i + 1}</i>${esc(c.t)}</button>`).join(''); }
    else if (b.add) { const t = C.tasks.find(x => x.id === b.add); spk = t.who;
      body = `<div class="dossier"><div class="ds-top"><span>MISSION ${taskNum(t)}</span><span>${C.monthsLong[t.round].toUpperCase()}</span></div><h3>${t.name}</h3><p>${t.intro}</p><div class="ds-tools">${t.tools.map(k => toolIcon(k) + '<span>' + C.tools[k].name + '</span>').join('')}</div><div class="ds-xp">Reward <b>+100 XP</b></div></div>`;
      ctl = `<button class="vn-accept" onclick="MP.app.addTask('${t.id}')">✓ Accept mission</button>`; }
    const p = spk ? C.people[spk] : null;
    el.className = 'vn r' + r + (b.add ? ' is-add' : '') + (isMsg ? '' : ' is-choice');
    el.innerHTML = `<div class="vn-bg"><div class="vn-window"></div><div class="rainfx"></div></div>
      <div class="vn-chapter">CHAPTER ${r} · ${C.monthsLong[r].toUpperCase()}</div>
      <button class="vn-x" onclick="MP.app.vnClose()">Pause story ✕</button>
      <div class="vn-stage">${p ? `<div class="vn-portrait" key="${spk}">${MP.STORY.face(spk)}</div>` : ''}
        <div class="vn-box">${p ? `<div class="vn-name">${p.name}<small>${p.role}</small></div>` : ''}<div class="vn-text" id="vnText">${body}</div><div class="vn-ctl">${ctl}</div></div></div>`;
    if (isMsg) typewrite($('#vnText'));
  }
  function vnNext() {
    const tx = $('#vnText'); if (tx && typer && tx._finish) return tx._finish();
    if (vnSay) { vnSay = null; return vnRender(); }
    const b = pendingBeat(); if (!b || !b.from) return;
    pushBeat(S.round, b); save(); vnRender();
  }
  function vnPick(i) {
    const b = pendingBeat(); if (!b) return;
    if (b.me) { S.chat.general.push({ me: true, text: b.me, t: clock() }); adv(); }
    else if (b.choose) { const c = b.choose[i]; S.chat.general.push({ me: true, text: c.t, t: clock() }); S.choices['r' + S.round + ':' + bi(S.round)] = i; adv();
      if (c.rap) { S.rap[c.rap] = (S.rap[c.rap] || 0) + 1; toast('♥ ' + C.people[c.rap].name.split(' ')[0] + ' will remember that.'); }
      if (c.say) { S.chat.general.push({ from: c.say.from, text: c.say.text, t: clock() }); vnSay = c.say; } }
    save(); vnRender();
  }
  function reply() { vnPick(-1); }
  function addTask(id) {
    const b = pendingBeat(); if (!b || b.add !== id) return;
    S.added[id] = true; S._flash = id;
    S.chat.general.push({ me: true, text: 'Mission accepted. I’m on it! ✅', t: clock() }); adv();
    const fx = document.createElement('div'); fx.className = 'unlock-fx'; fx.innerHTML = `<span>MISSION ${taskNum(C.tasks.find(x => x.id === id))} UNLOCKED</span>`; document.body.appendChild(fx); setTimeout(() => fx.remove(), 1600);
    save(); vnRender();
  }
  function chapterCard(r, then) {
    const el = document.createElement('div'); el.className = 'chapter-card r' + r;
    el.innerHTML = `<div class="rainfx"></div><div class="cc-in"><small>CHAPTER ${r} OF ${NR}</small><h1>${C.rounds[r].title}</h1><p>${C.monthsLong[r]} · ${C.rounds[r].goal}</p></div>`;
    document.body.appendChild(el); el.onclick = () => { el.remove(); then && then(); };
    setTimeout(() => { if (el.isConnected) { el.classList.add('out'); setTimeout(() => { el.remove(); then && then(); }, 500); } }, 2600);
  }
  function startStory() { S.view = 'office'; save(); render(); chapterCard(S.round, play); }
  function fastForward() {
    const r = S.round; const bs = beatsFor(r);
    while (bi(r) < bs.length) {
      const b = bs[bi(r)];
      if (b.me) { S.chat.general.push({ me: true, text: b.me, t: clock() }); adv(); }
      else if (b.choose) { S.chat.general.push({ me: true, text: b.choose[0].t, t: clock() }); if (b.choose[0].say) S.chat.general.push({ from: b.choose[0].say.from, text: b.choose[0].say.text, t: clock() }); adv(); }
      else if (b.add) { S.added[b.add] = true; S.chat.general.push({ me: true, text: 'Mission accepted. I’m on it! ✅', t: clock() }); adv(); }
      else pushBeat(r, b);
    }
  }
  // ---------- XP & achievements ----------
  function award(n, why) {
    const before = level(S.xp || 0).n; S.xp = (S.xp || 0) + n;
    const f = document.createElement('div'); f.className = 'xp-float'; f.innerHTML = `+${n} XP <small>${why || ''}</small>`; document.body.appendChild(f); setTimeout(() => f.remove(), 1800);
    const lv = level(S.xp); if (lv.n > before) setTimeout(() => { const u = document.createElement('div'); u.className = 'levelup'; u.innerHTML = `<small>LEVEL UP</small><b>Lv ${lv.n} · ${lv.name}</b>`; document.body.appendChild(u); setTimeout(() => u.remove(), 2600); }, 900);
  }
  const ACH = { survivor: ['🌧️', 'First Monsoon', 'Survived your first month'], whitehat: ['🎩', 'White Hat', 'Turned down the RankRocket shortcut'], black: ['📈', 'In the Black', 'A month with positive profit'], roas: ['💸', 'Rupee Multiplier', 'ROAS of 2× or more'], sharp: ['🔍', 'Sharp Eye', 'Every data question right in a month'], rain: ['🏆', 'Rainmaker', 'Scored 90+ in a month'], value: ['☕', 'Value over Volume', 'Refused to join the price war'], team: ['🤝', 'Team Player', 'Built rapport across the team'] };
  function checkAch(r) {
    const got = [], give = k => { if (!S.ach[k]) { S.ach[k] = r; got.push(k); } };
    const t = R[r].totals, sc = roundScore(r);
    give('survivor'); if (r >= 2 && S.dec.r2.blackHat !== true) give('whitehat'); if (t.contribution > 0) give('black'); if (t.roas >= 2) give('roas');
    if (sc.quiz.n && sc.quiz.ok === sc.quiz.n) give('sharp'); if (sc.total >= 90) give('rain');
    if (Object.keys(S.choices).some(k => k.startsWith('r3:') && S.choices[k] === 1)) give('value'); if (Object.values(S.rap).reduce((x, y) => x + y, 0) >= 4) give('team');
    return got;
  }

  // ---------- workspace ----------
  function openTask(id) {
    const t = C.tasks.find(x => x.id === id); if (!t) return;
    if (t.round > S.round) return toast('This task arrives in a later month.');
    if (t.round === S.round && !S.added[id] && !S.done[id]) return toast('This mission is still classified.');
    if (S._flash === id) S._flash = null;
    S.view = 'task'; S.task = id; S.tool = t.tool; S.wpane = 'task'; S.qtab = S.done[id] ? 'done' : 'intro'; save(); render();
  }
  function workspace() {
    const t = C.tasks.find(x => x.id === S.task);
    const done = S.done[t.id];
    const wp = S.wpane === 'tool' ? 'tool' : 'task';
    return `<div class="workspace" data-pane="${wp}">
      <div class="mtabs"><button class="${wp === 'task' ? 'on' : ''}" onclick="MP.app.wpane('task')">Task ${taskNum(t)}</button><button class="${wp === 'tool' ? 'on' : ''}" onclick="MP.app.wpane('tool')">${C.tools[S.tool] ? C.tools[S.tool].name : 'Data'}</button></div>
      <section class="qpanel">
        <div class="qtabs">
          <button class="qtab" onclick="MP.app.go('office')">${ICON.back}Back</button>
          <button class="qtab ${S.qtab === 'intro' ? 'active' : ''}" onclick="MP.app.qtab('intro')">${ICON.info}Intro</button>
          <button class="qtab ${S.qtab === 'q' ? 'active' : ''}" onclick="MP.app.qtab('q')">${ICON.list}Tasks</button>
          <button class="qtab ${S.qtab === 'done' ? 'active' : ''}" onclick="MP.app.qtab('done')" ${done ? '' : 'disabled'}>${ICON.check}Complete</button>
        </div>
        <div class="qbody" id="qbody">${S.qtab === 'intro' ? taskIntro(t) : S.qtab === 'done' ? taskDone(t) : MP.TASKS.panel(t, S, R)}</div>
        ${S.qtab === 'q' && !done ? `<div class="qfoot"><small id="qprog">${MP.TASKS.progress(t, S, R)}</small><button class="btn primary" onclick="MP.app.submitTask()">Submit task</button></div>` : ''}
        ${S.qtab === 'intro' ? `<div class="qfoot"><small>${C.people[t.who].name.split(' ')[0]} is waiting on this</small><button class="btn primary" onclick="MP.app.qtab('q')">${done ? 'Review answers' : 'Start'} →</button></div>` : ''}
      </section>
      <section class="browser-col" id="browserCol">${browser(S.tool, t.tools)}</section>
    </div>`;
  }
  function taskIntro(t) {
    const p = C.people[t.who];
    return `<div class="concept">Task ${taskNum(t)} · ${C.monthsLong[t.round]}</div>
      <h3>${t.name}</h3>
      <div class="story">${avatar(p)}<div><div class="who"><b>${p.name}</b> · ${p.role}</div>${briefText(t)}</div></div>
      <div class="h-sub">Your task</div><p class="lead">${t.intro}</p>
      <div class="h-sub">Tools for this task</div>
      ${t.tools.map(k => `<div class="task" onclick="MP.app.openTool('${k}', true)" style="border:1px solid var(--line)"><span style="display:flex;gap:10px;align-items:center">${toolIcon(k, 'ti')}<span class="tname">${C.tools[k].name}</span></span><span class="badge">Open →</span></div>`).join('')}
      <div class="feedback" style="margin-top:16px">💡 Tip: the questions say which tool to use. Data is always from <b>last month</b> (${C.monthsLong[lastMonth()]}).</div>`;
  }
  function briefText(t) { const m = S.chat.general.find(x => x.task === t.id); return m ? m.text : '<p>' + t.brief + '</p>'; }
  function taskDone(t) {
    const u = S._unlockedBy && S._unlockedBy.id === t.id ? S._unlockedBy.n : 0;
    return `<div style="text-align:center;padding:24px 10px"><div style="font-size:44px">✅</div><h3>Task submitted</h3><p class="lead">Your decisions are locked in. Answers are graded when you run the month, and the feedback appears on the Results page.</p>
      ${u ? `<div class="unlock-note">🔓 Your work opened up <b>${u} new task${u > 1 ? 's' : ''}</b>. The team is messaging you in #general.</div>` : ''}
      <button class="btn" onclick="MP.app.qtab('q')">Review my answers</button> <button class="btn primary" onclick="MP.app.${u ? "go('office')" : 'nextTask()'}">${u ? 'Back to HQ →' : tasksFor(t.round).every(x => S.done[x.id]) ? 'Back to office' : 'Next task →'}</button></div>`;
  }
  function qtab(t) { S.qtab = t; save(); render(); }
  function chan(k) { S.channel = k; S.view = 'comms'; S.unread[k] = 0; save(); render(); }
  function mpane(p) { S.mpane = p; if (p === 'chat') S.unread.general = 0; save(); render(); }
  function wpane(p) { S.wpane = p; save(); render(); }
  function nextTask() { const n = tasksFor(Math.min(S.round, NR)).find(x => S.added[x.id] && !S.done[x.id]); if (n) openTask(n.id); else { S.channel = 'general'; S.mpane = 'chat'; go('office'); } }
  function submitTask() {
    const t = C.tasks.find(x => x.id === S.task);
    const miss = MP.TASKS.missing(t, S, R);
    if (miss) return toast(miss);
    S.done[t.id] = true; S.qtab = 'done'; save();
    const ack = { t11: ['kabir', 'Thanks! Clear diagnosis. Now let’s decide who we serve.'], t12: ['ananya', 'I like the clarity. I’ll brief Farah on the new audience and creator.'], t13: ['dev', 'Got it, I’ll ship those two fixes this week. 🛠️'],
      t21: ['kabir', 'Keyword map received. I’ll get the content team writing.'], t22: ['dev', 'Sprint planned. Starting with the critical ones.'], t23: ['farah', 'Love it. Scheduling the post now.'],
      t31: ['meera', 'Budget plan received. I’ll release the funds once the campaign is set up.'], t32: ['farah', 'Campaign is configured in Adwise. Ready to launch.'], t33: ['meera', 'Numbers check out. Thanks for doing the math!'],
      t14: ['farah', 'Persona card received! Pinning it above my desk. 📌'], t24: ['dev', 'Much better than “Home | Product 1”. Publishing it now.'], t34: ['kabir', 'Great analysis. Pillars locked in for January.'],
      t41: ['farah', 'Email scheduled. Fingers crossed for the open rate! 🤞'], t42: ['dev', 'On it. I’ll start with the tactics you picked.'], t43: ['ananya', 'Thank you. These calls define what kind of company we are.'], t44: ['ananya', 'Memo received. I’ll take it to the board.'],
      t15: ['ananya', 'Clear thinking. That’s the story I’ll tell investors.'], t16: ['meera', 'Funding approved for those two fixes. 💸'], t25: ['kabir', 'Good. Earned links take time, but they last.'], t26: ['dev', 'Speed fixes are in my sprint. ⚡'],
      t35: ['farah', 'Okay okay, the data wins. 😅 Shipping your pick.'], t36: ['meera', 'That changes how I’ll read the budget report. Thanks.'], t45: ['meera', 'Reply posted. Let’s see how people react.'], t46: ['kabir', 'Now we know what a subscriber is worth. Great work.'] }[t.id];
    const all = tasksFor(t.round).every(x => S.done[x.id]);
    const opened = checkUnlocks(t.id); S._unlockedBy = opened.length ? { id: t.id, n: opened.length } : null;
    if (!opened.length) S.chat.general.push({ from: ack[0], text: '<p>' + ack[1] + '</p>', t: clock() });
    if (all) S.chat.general.push({ from: 'kabir', t: clock(), text: `<p>That’s every task for ${C.monthsLong[t.round]}. 🎉 Run the month when you’re ready and we’ll see how the market responds.</p>` });
    S.unread.general = (S.unread.general || 0) + 1;
    award(100, 'mission complete');
    if (opened.length) { S.view = 'office'; save(); render(); setTimeout(play, 900); } else { save(); render(); }
  }

  // ---------- fake browser + tools ----------
  function browser(tool, list) {
    if (list.indexOf(tool) < 0) { tool = list[0]; S.tool = tool; }
    const tl = C.tools[tool];
    return `<div class="browser">
      <div class="b-top"><div class="b-dots"><i></i><i></i><i></i></div><div class="b-url">🔒 ${tl.url}</div><span style="font-size:12px;color:var(--ink-3)">${C.monthsLong[lastMonth()]} data</span></div>
      ${list.length < 2 ? '' : `<div class="b-tabs">`}${list.length < 2 ? '' : list.map(k => `<button class="b-tab ${k === tool ? 'active' : ''}" onclick="MP.app.openTool('${k}', true)">${toolIcon(k)}${C.tools[k].name}</button>`).join('') + '</div>'}
      <div class="b-body" id="tool">${MP.TOOLS.render(tool, S, R)}</div>
    </div>`;
  }
  function openTool(k, inPlace) {
    S.tool = k; if (S.view === 'task') S.wpane = 'tool';
    if (!inPlace && S.view !== 'task') { S.view = 'tools'; }
    save(); render();
  }
  function refreshTool() { const el = $('#tool'); if (el) { el.innerHTML = MP.TOOLS.render(S.tool, S, R); afterTool(); } const p = $('#qprog'); if (p) { const t = C.tasks.find(x => x.id === S.task); if (t) p.innerHTML = MP.TASKS.progress(t, S, R); } }

  // ---------- run month: simulation cinematic + newspaper report ----------
  function runMonth() {
    const r = S.round; if (r > NR) return;
    if (!tasksFor(r).every(t => S.done[t.id])) return toast('Complete every mission first.');
    const pre = E.runAll(S.dec, r)[r];
    const el = document.createElement('div'); el.className = 'sim-fx r' + r;
    const feed = [['Search', 'organic'], ['Paid social', 'paid'], ['Creators', 'creator'], ['Email & WhatsApp', 'email']];
    el.innerHTML = `<div class="rainfx"></div><div class="sim-in"><small>SIMULATING ${C.monthsLong[r].toUpperCase()}</small><h2 id="simDay">Day 1</h2>${cityMap(pre, 'big')}
      <div class="sim-ctr"><div><span>Orders</span><b id="sc1">0</b></div><div><span>Revenue</span><b id="sc2">₹0</b></div><div><span>Marketing spend</span><b id="sc3">₹0</b></div></div>
      <div class="sim-log" id="simLog"></div></div>`;
    document.body.appendChild(el);
    const T = pre.totals; const chs = Object.keys(pre.byCh).filter(c => pre.byCh[c].sessions > 0);
    let i = 0; const N = 30;
    const iv = setInterval(() => {
      i++; const f = Math.min(1, i / N), e = 1 - Math.pow(1 - f, 2);
      const d = $('#simDay'); if (d) d.textContent = 'Day ' + Math.min(30, i);
      const s1 = $('#sc1'), s2 = $('#sc2'), s3 = $('#sc3');
      if (s1) { s1.textContent = FMT.num(T.orders * e); s2.textContent = FMT.inrS(T.revenue * e); s3.textContent = FMT.inrS(T.spend * e); }
      if (i % 5 === 0 && chs.length) { const c = chs[(i / 5) % chs.length | 0], lg = $('#simLog'); if (lg) { lg.insertAdjacentHTML('afterbegin', `<div>Day ${i} · <b>${c}</b> brought ${FMT.num(pre.byCh[c].sessions / 6)} visitors</div>`); } }
      if (i >= N + 4) { clearInterval(iv); el.classList.add('out'); setTimeout(() => { el.remove(); finish(); }, 450); }
    }, 110);
    void feed;
    function finish() {
      S.finished[r] = true; S.round = r + 1; results();
      const sc = roundScore(r); const t = R[r].totals, p = R[r - 1].totals;
      S.chat.results.push({ from: 'meera', t: clock(), text: `<p><b>${C.monthsLong[r]} closed.</b> Revenue ${FMT.inr(t.revenue)} (${delta(t.revenue, p.revenue)}), marketing ${FMT.inr(t.spend)}, profit <b>${FMT.inr(t.contribution)}</b>, ROAS ${t.roas.toFixed(2)}×. Month score: <b>${sc.total}/100</b>.</p>`, cta: { label: 'Open intel', fn: `MP.app.showResults(${r})` } });
      S.unread.results = (S.unread.results || 0) + 1;
      S.chat.feedback.push({ from: 'kabir', t: clock(), text: `<p><b>Feedback on ${C.monthsLong[r]}</b> (decisions ${sc.dec.score}/100, data reading ${sc.quiz.ok}/${sc.quiz.n})</p><ul style="margin:6px 0 0;padding-left:18px;line-height:1.6">${sc.dec.items.slice(0, 5).map(i => `<li>${i.lvl === 'ok' ? '✅' : i.lvl === 'no' ? '❌' : '⚠️'} ${i.text}</li>`).join('')}</ul>`, cta: { label: 'Full feedback', fn: `MP.app.showResults(${r})` } });
      S.unread.feedback = (S.unread.feedback || 0) + 1;
      const xp = sc.total * 5; S.xp = (S.xp || 0) + xp;
      const ach = checkAch(r);
      if (r === NR) S._end = endingFor();
      S.view = 'office'; save(); render(); monthReport(r, xp, ach);
    }
  }
  const gradeOf = s => s >= 90 ? 'S' : s >= 80 ? 'A' : s >= 70 ? 'B' : s >= 60 ? 'C' : 'D';
  function monthReport(r, xp, ach) {
    const sc = roundScore(r), t = R[r].totals, p = R[r - 1].totals, good = t.contribution > p.contribution;
    const hl = MP.STORY.headline(r, good, ctx());
    const el = document.createElement('div'); el.className = 'report-fx'; el.id = 'report';
    const row = (k, v, d) => `<div class="rs"><span>${k}</span><b>${v}</b>${d ? `<em class="${d[0] === '▲' ? 'up' : 'down'}">${d}</em>` : ''}</div>`;
    el.innerHTML = `<div class="paper">
      <div class="np-head"><span>MARKETING TODAY</span><small>${C.monthsLong[r]} edition · ₹10</small></div>
      <div class="np-grid"><div class="np-story"><h1>${hl.h}</h1><p class="np-sub">${hl.sub}</p><div class="np-rival"><b>ALSO TODAY ·</b> ${hl.rival}</div>
        <div class="np-stats">${row('Revenue', FMT.inrS(t.revenue), delta(t.revenue, p.revenue))}${row('Profit', FMT.inrS(t.contribution), delta(t.contribution, p.contribution))}${row('ROAS', t.roas.toFixed(2) + '×')}${row('Orders', FMT.num(t.orders))}</div></div>
        <div class="np-grade"><div class="grade g${gradeOf(sc.total)}">${gradeOf(sc.total)}</div><b>${sc.total}/100</b><div class="gb"><span>Decisions</span><i style="--w:${sc.dec.score}%"></i></div><div class="gb"><span>Data reading</span><i style="--w:${Math.round(sc.quiz.ok / Math.max(1, sc.quiz.n) * 100)}%"></i></div><div class="gb"><span>Business</span><i style="--w:${sc.biz}%"></i></div>
          <div class="np-xp">+${xp} XP</div>${ach.map(k => `<div class="ach-pill">${ACH[k][0]} <b>${ACH[k][1]}</b><small>${ACH[k][2]}</small></div>`).join('')}</div></div>
      <div class="np-actions"><button class="btn-ghost dark" onclick="MP.app.closeReport();MP.app.showResults(${r})">Full intel report</button><button class="btn-glow" onclick="MP.app.closeReport();MP.app.${r < NR ? 'nextRound()' : 'showEnding()'}">${r < NR ? 'Continue to ' + C.monthsLong[r + 1] + ' →' : 'Face the board →'}</button></div></div>`;
    document.body.appendChild(el);
  }
  function closeReport() { const e = $('#report'); if (e) e.remove(); }
  function endingFor() {
    const rs = finishedRounds(); const avg = rs.reduce((x, r) => x + roundScore(r).total, 0) / rs.length; const pr = R[NR].totals.contribution;
    const kind = avg >= 80 && pr > 0 ? 'seriesA' : (avg >= 60 || pr > 0) ? 'survive' : 'acquired';
    const best = Object.keys(S.rap).sort((x, y) => S.rap[y] - S.rap[x])[0] || 'kabir';
    const e = MP.STORY.ending(kind, ctx(), best); return { kind, best, title: e.title, tag: e.tag, avg: Math.round(avg) };
  }
  function showEnding() {
    const en = S._end || endingFor(); const e = MP.STORY.ending(en.kind, ctx(), en.best); let i = 0;
    const el = document.createElement('div'); el.className = 'ending-fx'; document.body.appendChild(el);
    const draw = () => {
      if (i < e.lines.length) { const l = e.lines[i]; el.innerHTML = `<div class="rainfx"></div><div class="en-in"><small>EPILOGUE · THE BOARD MEETING</small>${i === 0 ? `<h1>${e.title}</h1>` : ''}<div class="en-line">${MP.STORY.face(l.from)}<div><b>${C.people[l.from].name}</b>${l.text}</div></div><button class="btn-glow">Continue →</button></div>`; el.querySelector('button').onclick = () => { i++; draw(); }; }
      else { const lv = level(S.xp || 0); el.innerHTML = `<div class="rainfx"></div><div class="en-in"><small>FINAL RESULT</small><h1>${e.title}</h1><p class="en-tag">${e.tag}</p>
        <div class="en-stats"><div><span>Average month score</span><b>${en.avg}/100</b></div><div><span>Rank</span><b>Lv ${lv.n} · ${lv.name}</b></div><div><span>Total XP</span><b>${S.xp || 0}</b></div></div>
        <div class="en-ach">${Object.keys(ACH).map(k => `<div class="ach ${S.ach[k] ? 'on' : ''}" title="${ACH[k][2]}">${ACH[k][0]}<span>${ACH[k][1]}</span></div>`).join('')}</div>
        <button class="btn-glow">Open the full debrief →</button></div>`; el.querySelector('button').onclick = () => { el.remove(); go('results'); }; }
    };
    draw();
  }
  function delta(a, b) { const d = (a - b) / Math.abs(b || 1); return (d >= 0 ? '▲ ' : '▼ ') + Math.abs(d * 100).toFixed(1) + '%'; }
  function nextRound() { startStory(); }

  // ---------- scoring ----------
  function quizScore(r) {
    const qs = C.Q.filter(q => C.tasks.find(t => t.id === q.task).round === r);
    let ok = 0; const rows = qs.map(q => { const a = S.answers[q.id]; const key = q.answer({ R }); const right = grade(q, a, key); if (right) ok++; return { q, a, key, right }; });
    return { score: qs.length ? Math.round(ok / qs.length * 100) : 0, ok, n: qs.length, rows };
  }
  function grade(q, a, key) {
    if (a == null || a === '') return false;
    if (q.type === 'num') { const v = parseFloat(String(a).replace(/[^0-9.\-]/g, '')); if (isNaN(v)) return false; return Math.abs(v - key) <= Math.max(Math.abs(key) * 0.03, 0.02); }
    return a === key;
  }
  function roundScore(r) {
    const dec = C.rubric(r, S.dec), quiz = quizScore(r), biz = C.bizScore(R[r] || R[0]);
    return { dec, quiz, biz, total: Math.round(dec.score * 0.45 + quiz.score * 0.30 + biz * 0.25) };
  }

  // ---------- results page ----------
  function showResults(r) { S.view = 'results'; S._resRound = r; S.unread.results = 0; save(); render(); }
  function resultsPage() {
    const fr = finishedRounds();
    if (!fr.length) return `<div class="page"><h1>Results</h1><p class="lead">No months have run yet. Finish your Round 1 tasks and run November.</p></div>`;
    const r = S._resRound && fr.includes(S._resRound) ? S._resRound : fr[fr.length - 1];
    const res = R[r], prev = R[r - 1], t = res.totals, p = prev.totals, sc = roundScore(r);
    const kpi = (label, v, pv, f, inverse) => { const d = (v - pv) / Math.abs(pv || 1); const up = d >= 0; const good = inverse ? !up : up; return `<div class="card stat"><div class="lbl">${label}</div><div class="val">${f(v)}</div><div class="delta ${Math.abs(d) < 0.005 ? 'flat' : good ? 'up' : 'down'}">${up ? '▲' : '▼'} ${Math.abs(d * 100).toFixed(1)}% <span style="color:var(--ink-3);font-weight:400">vs ${C.months[r - 1]}</span></div></div>`; };
    const nextBtn = S.round <= NR ? `<button class="btn primary" onclick="MP.app.nextRound()">Continue to Round ${S.round}: ${C.rounds[S.round].title} →</button>` : `<button class="btn primary" onclick="MP.app.go('results')">Open final debrief →</button>`;
    return `<div class="page">
      <div style="display:flex;align-items:flex-start;gap:20px;flex-wrap:wrap">
        <div style="flex:1;min-width:320px"><div class="concept">Round ${r} · ${C.rounds[r].title}</div><h1>${C.monthsLong[r]} results</h1><p class="lead">${C.rounds[r].goal}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">${fr.map(x => `<button class="btn sm ${x === r ? 'dark' : ''}" onclick="MP.app.showResults(${x})">${C.monthsLong[x]}</button>`).join('')}<span style="flex:1"></span>${r === fr[fr.length - 1] ? nextBtn : ''}</div></div>
        <div class="card" style="display:flex;gap:18px;align-items:center"><div id="ring"></div><div style="font-size:12.5px;line-height:1.9">
          <div>Decision quality <b style="float:right;margin-left:16px">${sc.dec.score}</b></div><div>Data reading (${sc.quiz.ok}/${sc.quiz.n}) <b style="float:right;margin-left:16px">${sc.quiz.score}</b></div><div>Business outcome <b style="float:right;margin-left:16px">${sc.biz}</b></div>
          <div style="color:var(--ink-3);font-size:11px">45% · 30% · 25% weighting</div></div></div>
      </div>
      ${res.penalty ? `<div class="feedback no" style="margin-top:16px">⚠️ <b>Manual action applied:</b> Google penalised the site for unnatural links (RankRocket). Organic search traffic fell ~65%.</div>` : ''}
      <div class="grid g4" style="margin-top:18px">
        ${kpi('Revenue', t.revenue, p.revenue, FMT.inrS)}${kpi('Orders', t.orders, p.orders, FMT.num)}${kpi('Contribution margin', t.contribution, p.contribution, FMT.inrS)}${kpi('ROAS', t.roas, p.roas, v => v.toFixed(2) + '×')}
        ${kpi('Sessions', t.sessions, p.sessions, FMT.num)}${kpi('Bounce rate', t.bounce, p.bounce, v => FMT.pct(v), true)}${kpi('Conversion rate', t.convRate, p.convRate, v => FMT.pct(v, 2))}${kpi('Cost per new customer', t.cac, p.cac, FMT.inr, true)}
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>Revenue vs marketing spend</h4><div class="sub">₹ per month, Sep → ${C.months[r]}</div><div id="ch1"></div></div>
        <div class="card"><h4>Contribution margin</h4><div class="sub">Revenue × gross margin − marketing spend</div><div id="ch2"></div></div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>What drove this result</h4><div class="sub">Your decisions, and what they did to the business</div>${sc.dec.items.map(fbRow).join('')}</div>
        <div class="card"><h4>Orders by customer segment</h4><div class="sub">New orders in ${C.monthsLong[r]} (your target highlighted)</div><div id="ch3"></div>
          <h4 style="margin-top:14px">Sessions by channel</h4><div class="sub">${C.monthsLong[r]}</div><div id="ch4"></div></div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>Data-reading answers</h4><div class="sub">${sc.quiz.ok} of ${sc.quiz.n} correct</div>${sc.quiz.rows.map(qa).join('')}</div>
        <div class="card"><h4>Leaderboard</h4><div class="sub">Cumulative average score (sample class)</div>${leaderboard(r)}</div>
      </div>
      <div style="display:flex;justify-content:flex-end;margin:18px 0 6px">${r === fr[fr.length - 1] ? nextBtn : ''}</div>
    </div>`;
  }
  function fbRow(i) { return `<div class="fb"><div class="ic ${i.lvl}">${i.lvl === 'ok' ? '✓' : i.lvl === 'no' ? '✕' : '!'}</div><div><div class="tx">${i.text}</div></div></div>`; }
  function qa(x) {
    const fmtA = v => x.q.type === 'num' ? (v == null ? '—' : (+v).toFixed(2) + ' ' + x.q.unit) : esc(v == null ? '—' : v);
    return `<div class="fb"><div class="ic ${x.right ? 'ok' : 'no'}">${x.right ? '✓' : '✕'}</div><div><div class="tx"><b>${x.q.text}</b><br>Your answer: ${fmtA(x.a)}${x.right ? '' : ' · Correct: <b>' + fmtA(x.key) + '</b>'}</div><div class="cx">${x.q.explain}</div></div></div>`;
  }
  function leaderboard(r) {
    const fr = finishedRounds().filter(x => x <= r);
    const me = Math.round(fr.reduce((a, x) => a + roundScore(x).total, 0) / fr.length);
    const rows = D.rivals.map(v => ({ name: v.name, s: Math.round(fr.reduce((a, x) => a + v.base[x - 1], 0) / fr.length), me: false }));
    rows.push({ name: (S.team || 'Your team') + ' (you)', s: me, me: true });
    rows.sort((a, b) => b.s - a.s);
    return `<div class="lb-row lb-head"><span>#</span><span>Team</span><span></span><span></span><span></span><span class="num">Score</span></div>` + rows.map((x, i) => `<div class="lb-row ${x.me ? 'me' : ''}"><span>${i + 1}</span><span style="grid-column:span 4">${esc(x.name)}</span><span class="num">${x.s}</span></div>`).join('');
  }

  // ---------- debrief ----------
  function debriefPage() {
    const fr = [1, 2, 3, 4]; const scores = fr.map(roundScore); const final = Math.round(scores.reduce((a, s) => a + s.total, 0) / NR);
    const t0 = R[0].totals, t3 = R[NR].totals;
    const clo = MP.INSTRUCTOR.cloMastery(S, R, roundScore);
    const grade = final >= 85 ? 'Outstanding' : final >= 70 ? 'Strong' : final >= 55 ? 'Developing' : 'Needs work';
    return `<div class="page">
      <div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap">
        <div id="ring"></div>
        <div style="flex:1;min-width:300px"><div class="concept">Final debrief · ${esc(S.team || '')}</div><h1>${grade} performance, ${esc(S.name)}</h1>
          <p class="lead">Over four months you took Monsoon Bean from <b>${FMT.inrS(t0.contribution)}</b> to <b>${FMT.inrS(t3.contribution)}</b> contribution a month, with ROAS going from ${t0.roas.toFixed(2)}× to <b>${t3.roas.toFixed(2)}×</b> and conversion rate from ${FMT.pct(t0.convRate, 2)} to <b>${FMT.pct(t3.convRate, 2)}</b>.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">${fr.map((r, i) => `<button class="btn sm" onclick="MP.app.showResults(${r})">${C.monthsLong[r]}: ${scores[i].total}/100</button>`).join('')}<button class="btn sm" onclick="MP.app.exportCsv()">Copy results (CSV)</button></div></div>
      </div>
      <div class="grid g4" style="margin-top:18px">
        ${[['Revenue', t3.revenue, t0.revenue, FMT.inrS], ['Orders', t3.orders, t0.orders, FMT.num], ['ROAS', t3.roas, t0.roas, v => v.toFixed(2) + '×'], ['Bounce rate', t3.bounce, t0.bounce, v => FMT.pct(v)]].map(([l, a, b, f]) => `<div class="card stat"><div class="lbl">${l}: Oct → Feb</div><div class="val">${f(a)}</div><div class="delta flat">from ${f(b)}</div></div>`).join('')}
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>Your skill profile</h4><div class="sub">How strong your calls were in each area</div>
          ${clo.map(c => `<div style="padding:8px 0;border-bottom:1px dashed var(--line)"><div style="display:flex;justify-content:space-between;font-size:13px"><span>${c.name}</span><b>${c.v}%</b></div><div class="meter" style="margin-top:6px"><i style="width:${c.v}%;background:${c.v >= 70 ? 'var(--s3)' : c.v >= 50 ? 'var(--s4)' : 'var(--s2)'}"></i></div></div>`).join('')}</div>
        <div class="card"><h4>Business trajectory</h4><div class="sub">Revenue and marketing spend, Sep → Feb</div><div id="ch1"></div><h4 style="margin-top:12px">Contribution margin</h4><div id="ch2"></div></div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h4>Key lessons from your run</h4><div class="sub">The three biggest wins and misses</div>${lessons().map(fbRow).join('')}</div>
        <div class="card"><h4>Final leaderboard</h4><div class="sub">Sample class</div>${leaderboard(NR)}</div>
      </div>
      <div class="card" style="margin-top:12px"><h4>Reflection prompts for class discussion</h4><ol style="color:var(--ink-2);margin:8px 0 0;padding-left:20px;line-height:1.8">
        <li>October’s traffic grew, but profit fell. Which single metric would have warned you first, and why?</li>
        <li>Which of your decisions paid off immediately, and which compounded over time (SEO, retention)? What does that say about Paid vs Owned media?</li>
        <li>If Monsoon Bean were selling a <b>service</b> (a barista class) instead of a product, which of the 7Ps would change your plan most?</li>
        <li>How would your strategy change for the B2B café segment, with its longer funnel?</li>
        <li>Which of the four ethics calls was hardest, and what would you say to a manager who wants the short-term lift anyway?</li>
        <li>AI answer engines increasingly answer coffee questions directly. How would GEO change your Round 2 content plan if you started again?</li></ol></div>
    </div>`;
  }
  function lessons() {
    const all = [1, 2, 3, 4].flatMap(r => C.rubric(r, S.dec).items);
    const ok = all.filter(i => i.lvl === 'ok').slice(0, 3), no = all.filter(i => i.lvl === 'no').slice(0, 3);
    return ok.concat(no).slice(0, 6);
  }
  function exportCsv() {
    const rows = [['round', 'month', 'decision_score', 'quiz_score', 'business_score', 'total', 'revenue', 'spend', 'contribution', 'roas', 'sessions', 'bounce', 'conversion_rate']];
    finishedRounds().forEach(r => { const s = roundScore(r), t = R[r].totals; rows.push([r, C.monthsLong[r], s.dec.score, s.quiz.score, s.biz, s.total, Math.round(t.revenue), Math.round(t.spend), Math.round(t.contribution), t.roas.toFixed(2), Math.round(t.sessions), t.bounce.toFixed(3), t.convRate.toFixed(4)]); });
    const csv = rows.map(r => r.join(',')).join('\n');
    const show = () => modal(`<div class="mh"><h3 style="margin:0">Results (CSV)</h3></div><div class="mb"><textarea readonly style="width:100%;height:180px;font:12px ui-monospace,monospace;padding:8px;border:1px solid var(--line-2);border-radius:8px">${esc(csv)}</textarea></div><div class="mf"><button class="btn" onclick="MP.app.closeModal()">Close</button></div>`);
    try { navigator.clipboard.writeText(csv).then(() => toast('Results copied to clipboard as CSV.'), show); } catch (e) { show(); }
  }

  // ---------- charts after render ----------
  function after() {
    document.querySelectorAll('[data-task]').forEach(e => e.onclick = () => openTask(e.dataset.task));
    document.querySelectorAll('[data-ch]').forEach(e => e.onclick = () => chan(e.dataset.ch));
    const chat = $('#chat'); if (chat) chat.scrollTop = chat.scrollHeight;
    if (S.view === 'office' && S.channel === 'welcome') { $('#chat').innerHTML = welcomeChannel(); }
    if (S.view === 'office' && S.channel === 'water' && !S.chat.water.length) { S.chat.water = waterCooler(); save(); $('#chat').innerHTML = S.chat.water.map(msgHtml).join(''); }
    if (S.view === 'results' || S.view === 'debrief') {
      const fr = finishedRounds(); const r = S.view === 'debrief' ? NR : (S._resRound && fr.includes(S._resRound) ? S._resRound : fr[fr.length - 1]);
      if (!fr.length) return;
      const ms = []; for (let i = -1; i <= r; i++) ms.push(i);
      const ring = $('#ring');
      if (ring) { const v = S.view === 'debrief' ? Math.round([1, 2, 3, 4].reduce((a, x) => a + roundScore(x).total, 0) / NR) : roundScore(r).total; CH.ring(ring, { value: v, label: S.view === 'debrief' ? 'final score' : 'round score', color: v >= 70 ? '#13806a' : v >= 50 ? '#d28e05' : '#dc3c3d' }); }
      CH.line($('#ch1'), { labels: ms.map(i => C.months[i]), series: [{ name: 'Revenue', color: '#257de0', values: ms.map(i => R[i].totals.revenue) }, { name: 'Marketing spend', color: '#f47230', values: ms.map(i => R[i].totals.spend) }], fmt: (v) => FMT.inrS(v) });
      CH.line($('#ch2'), { labels: ms.map(i => C.months[i]), series: [{ name: 'Contribution', color: '#00b894', values: ms.map(i => R[i].totals.contribution) }], fmt: (v) => FMT.inrS(v), height: S.view === 'debrief' ? 160 : 220, min0: false });
      const tgt = S.dec.r1.target;
      if ($('#ch3')) CH.hbar($('#ch3'), { rows: D.segKeys.map(s => ({ key: s, label: D.segments[s].short, value: R[r].agg[s].pur, note: FMT.num(R[r].agg[s].sessions) + ' sessions' })), fmt: FMT.num, highlight: x => x.key === tgt });
      if ($('#ch4')) CH.hbar($('#ch4'), { rows: D.channels.map(c => ({ label: c, value: R[r].byCh[c].sessions, note: FMT.pct(R[r].byCh[c].bounces / Math.max(1, R[r].byCh[c].sessions)) + ' bounce' })), fmt: FMT.num });
    }
    if (S.view === 'instructor') MP.INSTRUCTOR.after(S, R, roundScore);
    afterTool();
  }
  function afterTool() { if (MP.TOOLS.after) MP.TOOLS.after(S.tool, S, R); }

  function welcomeChannel() {
    return `<div class="msg">${avatar(C.people.ananya)}<div><div class="who">${C.people.ananya.name}<small>pinned</small></div><div class="bubble">
      <p><b>How MarketPulse works</b></p>
      <p>• You play a new marketing associate at <b>${D.company.name}</b> for four months (Nov → Feb).<br>
      • Each month is a <b>round</b> with 6 tasks. Colleagues brief you in story scenes, and each mission unlocks only after its briefing. Tasks combine <b>data-reading questions</b> (answer from the tools) and <b>decisions</b> (they change the market).<br>
      • When all tasks are done, <b>run the month</b>. A market model of five customer segments and five cities responds to your choices.<br>
      • Each round is scored: <b>45% decisions</b>, <b>30% data reading</b>, <b>25% business outcome</b> (contribution & ROAS).<br>
            • Each task opens with only the tools it needs. Every service is also under <b>Services</b> in the bottom bar.<br>
      • Feedback on every month lands in <b>#feedback</b>.</p>
      <p>Everything here is fictional: companies, people, cities and tools.</p></div></div></div>`;
  }
  function waterCooler() {
    return [{ from: 'farah', t: '09:12', text: '<p>Who drank the last of the Araku sample? 👀</p>' }, { from: 'dev', t: '09:14', text: '<p>In my defence, I was “testing the decoction ratio”.</p>' },
      { from: 'meera', t: '09:20', text: '<p>Reminder: expense claims for the Diwali stall close Friday. No receipt, no reimbursement 🙏</p>' }, { from: 'kabir', t: '09:31', text: '<p>Fun fact: 70% of searches are long-tail. Including “why is my filter coffee sour”, which Dev searched 4 times yesterday.</p>' }];
  }

  // ---------- settings & modals ----------
  function settings() {
    modal(`<div class="mh"><h3 style="margin:0">Settings</h3></div><div class="mb">
      <div class="task" style="border:1px solid var(--line)" onclick="MP.app.instructor()"><span><b>Facilitator view</b><br><small style="color:var(--ink-3)">Facilitator dashboard and answer key</small></span><span class="badge">Open</span></div>
      <div class="task" style="border:1px solid var(--line)" onclick="MP.app.autoplay()"><span><b>Demo mode: auto-complete this round</b><br><small style="color:var(--ink-3)">Fills model answers so you can present the flow quickly</small></span><span class="badge">Run</span></div>
      <div class="task" style="border:1px solid var(--line)" onclick="MP.app.reset()"><span><b>Restart simulation</b><br><small style="color:var(--ink-3)">Clears all progress on this device</small></span><span class="badge warn">Reset</span></div>
      <p style="font-size:12px;color:var(--ink-3)">Progress is saved in this browser only. MarketPulse is a teaching simulation: all companies, people and tools are fictional.</p>
      </div><div class="mf"><button class="btn" onclick="MP.app.closeModal()">Close</button></div>`);
  }
  function modal(html) { closeModal(); const m = document.createElement('div'); m.className = 'modal-bg'; m.id = 'modal'; m.innerHTML = `<div class="modal">${html}</div>`; m.onclick = e => { if (e.target === m) closeModal(); }; document.body.appendChild(m); }
  function closeModal() { const m = $('#modal'); if (m) m.remove(); }
  function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 2600); }
  function reset() {
    modal(`<div class="mh"><h3 style="margin:0">Restart the simulation?</h3></div><div class="mb"><p style="color:var(--ink-2)">All progress on this device will be lost.</p></div><div class="mf"><button class="btn" onclick="MP.app.closeModal()">Cancel</button><button class="btn primary" onclick="MP.app.doReset()">Restart</button></div>`);
  }
  function doReset() { try { localStorage.removeItem(KEY); } catch (e) { } S = fresh(); closeModal(); render(); }
  function instructor() { closeModal(); S.view = 'instructor'; save(); render(); }
  function autoplay() {
    closeModal(); if (S.round > NR) return toast('Simulation already complete.');
    const r = S.round;
    MP.TASKS.model(r, S, R);
    for (let g = 0; g < 8 && tasksFor(r).some(t => !S.done[t.id]); g++) { fastForward(); tasksFor(r).filter(t => S.added[t.id] && !S.done[t.id]).forEach(t => { S.done[t.id] = true; checkUnlocks(t.id); }); }
    fastForward();
    save(); toast('Model answers filled for Round ' + r + '. Run the month to see results.'); S.view = 'office'; render();
  }

  // ---------- title screen ----------
  function landing() {
    return `<div class="title-screen"><div class="rainfx"></div><div class="steam"><i></i><i></i><i></i></div>
      <div class="ts-in">
        <div class="ts-brand"><div class="logo-mark">☕</div>MARKETPULSE</div>
        <h1>Four months.<br>One coffee brand.<br><span>One deadline.</span></h1>
        <p>It has been raining in Techbay for three days. Monsoon Bean Co.’s traffic just jumped, its sales didn’t, and the board meets on 28 February. You start today.</p>
        <div class="ts-feats"><span>🎬 Story-driven chapters</span><span>🗺️ Living market of 5 cities</span><span>🔓 24 unlockable missions</span><span>🏆 XP, levels &amp; achievements</span></div>
        <div class="ts-form"><input id="nm" placeholder="Your name" value="${esc(S.name)}"><input id="tm" placeholder="Team / group" value="${esc(S.team)}"><button id="go" class="btn-glow">Start your first day ▶</button></div>
        <a href="#" id="instr" class="ts-fac">Facilitator view</a>
      </div>
      <div class="ts-cast">${['ananya', 'kabir', 'farah', 'dev', 'meera'].map((k, i) => `<div class="cast" style="--i:${i}">${MP.STORY.face(k)}<span>${C.people[k].name.split(' ')[0]}</span></div>`).join('')}</div>
      <div class="ts-foot">All companies, people, cities and tools are fictional.</div></div>`;
  }
  function bindLanding() {
    $('#go').onclick = () => { const n = $('#nm').value.trim(), t = $('#tm').value.trim(); if (!n) return toast('Please enter your name.'); S.name = n; S.team = t || 'Team ' + n; S.started = true; prologue(); };
    $('#instr').onclick = e => { e.preventDefault(); S.started = true; S.name = S.name || 'Facilitator'; S.team = S.team || 'Faculty'; S.view = 'instructor'; save(); render(); };
  }
  function prologue() {
    const lines = ['Techbay · 1 November · 7:42 AM', 'It has been raining for three days.', 'Monsoon Bean Co. has four months to prove it can make money.', 'Today is your first day.'];
    const el = document.createElement('div'); el.className = 'prologue'; el.innerHTML = '<div class="rainfx"></div><p id="pl"></p><button class="vn-x">Skip ▸</button>'; document.body.appendChild(el);
    let i = 0; const done = () => { clearInterval(iv); el.remove(); startStory(); };
    el.querySelector('button').onclick = done;
    const show = () => { const p = $('#pl'); if (!p) return; p.classList.remove('in'); setTimeout(() => { p.textContent = lines[i]; p.classList.add('in'); i++; }, 250); };
    show(); const iv = setInterval(() => { if (i >= lines.length) return done(); show(); }, 1900);
  }

  // public
  MP.app = { play, vnClose, vnPick, vnNext, closeReport, showEnding, chan, addTask, mpane, wpane, nextTask, doReset, go, openTask, qtab, submitTask, openTool, refreshTool, runMonth, showResults, nextRound, reply, closeModal, reset, instructor, autoplay, exportCsv, toast, save: () => save(), render, roundScore, state: () => S };
  window.addEventListener('resize', () => { if (S.view === 'results' || S.view === 'debrief' || S.view === 'instructor') after(); });
  document.addEventListener('DOMContentLoaded', () => {
    S._typing = null;
    render();
    if (S.started && S.round <= NR && pendingBeat()) setTimeout(play, 400); // resume the story where it stopped
    document.addEventListener('keydown', e => { if (!$('#vn')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); vnNext(); } if (e.key === '1' || e.key === '2') { const b = pendingBeat(); if (b && (b.me || b.choose)) vnPick(b.me ? -1 : +e.key - 1); } if (e.key === 'Escape') vnClose(); });
  });
})();
