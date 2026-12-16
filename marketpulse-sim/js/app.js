/* MarketPulse — application shell, office, workspace, results. */
window.MP = window.MP || {};
(function () {
  const D = MP.DATA, E = MP.ENGINE, C = MP.CONTENT, CH = MP.CHARTS;
  const $ = s => document.querySelector(s);
  const KEY = 'marketpulse_v4';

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
  const fresh = () => ({ v: 4, beat: {}, added: {}, unlocks: {}, started: false, name: '', team: '', round: 1, view: 'office', channel: 'general', task: null, qtab: 'q', tool: 'pulse',
    done: {}, dec: { r1: { fixes: [] }, r2: { keywords: [], seoFixes: [], blackHat: null, post: {} }, r3: JSON.parse(JSON.stringify(E.DEFAULTS.r3)), r4: {} },
    answers: {}, chat: { general: [], results: [], water: [], feedback: [] }, briefed: {}, replied: {}, scripted: {}, finished: {}, unread: {}, pulse: { month: null, city: '', seg: '', ch: '', device: '' } });
  let S = load();
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 4) return s; } catch (e) { } return fresh(); }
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
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12.5l4.5 4.5L19 7"/></svg>'
  };
  Object.keys(C.people).forEach(k => C.people[k].k = k);
  const avatar = (p, cls = '') => `<div class="avatar face-av ${cls}">${MP.STORY.face(p.k || 'me')}</div>`;
  const meAvatar = () => `<div class="avatar face-av">${MP.STORY.face('me')}</div>`;
  const toolIcon = (k, cls = 'ti') => `<span class="${cls}" style="background:${C.tools[k].color}">${C.tools[k].ic}</span>`;

  // ---------- shell ----------
  function render() {
    results();
    const app = $('#app');
    app.className = S.started ? '' : 'is-landing';
    if (!S.started) { app.innerHTML = landing(); bindLanding(); return; }
    const t = R[Math.max(...Object.keys(R).map(Number))].totals;
    const rounds = finishedRounds();
    const avgScore = rounds.length ? Math.round(rounds.reduce((a, r) => a + roundScore(r).total, 0) / rounds.length) : null;
    const r0 = Math.min(S.round, NR), ts0 = tasksFor(r0), dn0 = ts0.filter(x => S.done[x.id]).length;
    const crumb = { office: '#' + (CHANS[S.channel] || 'General').toLowerCase().replace(' ', '-'), task: 'Task workspace', tools: 'Services', results: 'Results', debrief: 'Final debrief', instructor: 'Facilitator view' }[S.view] || '';
    app.innerHTML = `
      <aside class="side">
        <div class="side-brand"><div class="logo-mark">☕</div><div><b>${D.company.name}</b><small>MarketPulse simulation</small></div></div>
        <nav class="side-nav">${navBtn('office', 'Office')}${navBtn('tools', 'Services')}${navBtn('budget', 'Budget')}${navBtn('results', 'Results')}</nav>
        <div class="side-h">Channels</div>
        <div class="side-ch">${['welcome', 'general', 'water', 'results', 'feedback'].map(k => `<div class="channel ${S.view === 'office' && S.channel === k ? 'active' : ''}" data-ch="${k}"><span class="hs">#</span>${CHANS[k].toLowerCase()}${S.unread[k] && !(S.view === 'office' && S.channel === k) ? '<span class="count">' + S.unread[k] + '</span>' : ''}</div>`).join('')}</div>
        <div class="side-foot">
          ${S.round <= NR ? `<div class="side-round"><div><span>Round ${r0} of ${NR}</span><b>${C.monthsLong[r0]}</b></div><em>${dn0}/${ts0.length}</em></div><div class="progress"><i style="width:${dn0 / ts0.length * 100}%"></i></div>` : '<div class="side-round"><div><span>Simulation</span><b>Complete</b></div></div>'}
          <div class="side-user">${meAvatar()}<div><b>${esc(S.name)}</b><small>${esc(S.team || '')}</small></div>${navBtn('settings', '')}</div>
        </div>
      </aside>
      <header class="topbar">
        <div class="crumb"><span>${D.company.name}</span><b>${crumb}</b></div>
        <div class="top-stats">
          <div class="chip"><span>Month</span><b>${S.round > NR ? 'Complete' : C.monthsLong[S.round]}</b></div>
          <div class="chip"><span>Revenue (last month)</span><b>${FMT.inrS(t.revenue)}</b></div>
          <div class="chip"><span>Contribution</span><b style="color:${t.contribution >= 0 ? 'var(--good-ink)' : '#b42318'}">${FMT.inrS(t.contribution)}</b></div>
          <div class="chip"><span>Score</span><b>${avgScore == null ? '—' : avgScore + '<small>/100</small>'}</b></div>
        </div>
      </header>
      <main class="main" id="main"></main>
      <nav class="bottomnav">${navBtn('office', 'Office')}${navBtn('tools', 'Services')}${navBtn('budget', 'Budget')}${navBtn('results', 'Results')}${navBtn('settings', 'Settings')}</nav>`;
    document.querySelectorAll('.navbtn').forEach(b => b.onclick = () => go(b.dataset.v));
    const main = $('#main');
    if (S.view === 'office') main.innerHTML = office();
    else if (S.view === 'task') main.innerHTML = workspace();
    else if (S.view === 'tools') main.innerHTML = `<div class="svc"><nav class="svc-list"><div class="h-sub" style="margin-top:0">Services</div>${Object.keys(C.tools).map(k => `<button class="svc-i ${k === S.tool ? 'on' : ''}" onclick="MP.app.openTool('${k}', true)">${toolIcon(k)}<span>${C.tools[k].name}</span></button>`).join('')}</nav><div class="browser-col" style="flex:1">${browser(S.tool, [S.tool])}</div></div>`;
    else if (S.view === 'results') main.innerHTML = resultsPage();
    else if (S.view === 'debrief') main.innerHTML = debriefPage();
    else if (S.view === 'instructor') main.innerHTML = MP.INSTRUCTOR.page(S, R);
    after();
  }
  function navBtn(v, label) {
    const active = (S.view === v) || (v === 'office' && S.view === 'task') || (v === 'results' && S.view === 'debrief') || (v === 'budget' && S.view === 'tools' && S.tool === 'ledgr' && S._budget);
    const dot = v === 'office' && Object.values(S.unread).some(Boolean) && S.view !== 'office';
    return `<button class="navbtn ${active ? 'active' : ''}" data-v="${v}" title="${label || 'Settings'}">${dot ? '<span class="dot"></span>' : ''}${ICON[v]}${label ? '<span>' + label + '</span>' : ''}</button>`;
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
  function office() {
    const r = Math.min(S.round, NR);
    const ts = tasksFor(r);
    const added = ts.filter(t => S.added[t.id] || S.done[t.id]);
    const doneN = ts.filter(t => S.done[t.id]).length;
    const allDone = doneN === ts.length;
    const chan = S.channel;
    const msgs = S.chat[chan] || [];
    const wait = waitBeat();
    const next = added.find(t => !S.done[t.id]);
    const left = ts.length - added.length;
    const pane = S.mpane === 'tasks' ? 'tasks' : 'chat';
    let bar;
    if (S.round > NR) bar = `<small>Simulation complete.</small><button class="btn primary" onclick="MP.app.go('results')">View final debrief</button>`;
    else if (wait && wait.me) bar = `<button class="btn chipbtn" onclick="MP.app.reply()">${esc(wait.me)}</button>`;
    else if (wait && wait.add) { const wt = C.tasks.find(x => x.id === wait.add); bar = `<small>New task from ${C.people[wt.who].name.split(' ')[0]}</small><button class="btn primary" onclick="MP.app.addTask('${wt.id}')">＋ Add Task ${taskNum(wt)} to my list</button>`; }
    else if (playing || S._typing) bar = `<small class="typingnote">${S._typing ? C.people[S._typing].name.split(' ')[0] + ' is typing…' : '…'}</small>`;
    else if (allDone) bar = `<small>All tasks are done. Run the month to see how the market responds.</small><button class="btn primary" onclick="MP.app.runMonth()">▶ Run ${C.monthsLong[r]}</button>`;
    else if (next) bar = `<small>Next up: Task ${taskNum(next)} from ${C.people[next.who].name.split(' ')[0]}</small><button class="btn primary" onclick="MP.app.openTask('${next.id}')">Start Task ${taskNum(next)} →</button>`;
    else bar = '';
    const chanLink = ([k, n]) => `<div class="channel ${chan === k ? 'active' : ''}" data-ch="${k}"># ${n}${S.unread[k] && chan !== k ? '<span class="count">' + S.unread[k] + '</span>' : ''}</div>`;
    return `<div class="office" data-pane="${pane}">
      <div class="mtabs"><button class="${pane === 'tasks' ? 'on' : ''}" onclick="MP.app.mpane('tasks')">Tasks <span>${doneN}/${ts.length}</span></button><button class="${pane === 'chat' ? 'on' : ''}" onclick="MP.app.mpane('chat')">Chat${wait ? ' <i></i>' : ''}</button></div>
      <section class="chat-wrap">
        <div class="chat-head"><span class="hash">#</span> ${CHANS[chan].toLowerCase()}<small>${{ general: 'Team conversation · tasks arrive here', welcome: 'How the simulation works', water: 'Off-topic', results: 'Monthly results', feedback: 'Feedback on your decisions' }[chan] || ''}</small><select class="ch-sel" onchange="MP.app.chan(this.value)">${['general', 'welcome', 'results', 'feedback', 'water'].map(k => `<option value="${k}" ${k === chan ? 'selected' : ''}>#${CHANS[k].toLowerCase()}${S.unread[k] && k !== chan ? ' •' : ''}</option>`).join('')}</select></div>
        <div class="chat" id="chat">${msgs.map(msgHtml).join('')}${S._typing && chan === 'general' ? `<div class="msg">${avatar(C.people[S._typing])}<div><div class="who">${C.people[S._typing].name}</div><div class="bubble typing"><i></i><i></i><i></i></div></div></div>` : ''}</div>
        <div class="reply-bar">${bar}</div>
      </section>
      <aside class="col col-left mission">
        ${S.round <= NR ? `<div class="round-card top">
          <div class="rc-h"><span>Round ${r} of ${NR} · ${C.monthsLong[r]}</span><b>${doneN}/${ts.length}</b></div>
          <h4>${C.rounds[r].title}</h4>
          <div class="progress"><i style="width:${doneN / ts.length * 100}%"></i></div>
          <button class="btn primary run" ${allDone ? '' : 'disabled'} onclick="MP.app.runMonth()">${allDone ? '▶ Run ' + C.monthsLong[r] : 'Finish all tasks to run ' + C.monthsLong[r]}</button>
        </div>` : ''}
        <div class="h-sub">Your tasks</div>
        ${S.round > NR ? `<div class="task" onclick="MP.app.go('results')"><span class="tname">Final debrief</span><span class="badge new">Open</span></div>` :
        added.map(t => `<div class="task ${next && next.id === t.id ? 'current' : ''} ${S.done[t.id] ? 'is-done' : ''} ${S._flash === t.id ? 'flash' : ''}" data-task="${t.id}"><span class="tnum">${taskNum(t)}</span><span class="tname">${t.name}<span class="twho">${C.people[t.who].name.split(' ')[0]}</span></span>${taskStatus(t)}</div>`).join('') +
        (left ? `<div class="task-ghost">${added.length ? '🔒 ' + left + ' more task' + (left > 1 ? 's' : '') + ' locked. Finishing your current tasks unlocks the next ones.' : '📭 Your task list is empty. Read <b>#general</b>: the team will brief you and you add each task here.'}</div>` : '')}
        <div class="h-sub">Past months</div>
        ${finishedRounds().length ? finishedRounds().map(fr => `<div class="task past" onclick="MP.app.showResults(${fr})"><span class="tname">${C.monthsLong[fr]} results</span><span class="badge">${roundScore(fr).total}/100</span></div>`).join('') : '<div style="color:var(--ink-3);font-size:12.5px;padding:0 4px">Results appear here after you run a month.</div>'}
        <div class="h-sub">Team</div>
        ${Object.keys(C.people).map(k => { const p = C.people[k]; const busy = S._typing === k || (wait && wait.add && C.tasks.find(x => x.id === wait.add).who === k); return `<div class="member">${avatar(p)}<div><div class="nm">${p.name.split(' ')[0]} <small>${p.role.replace(' (your manager)', '')}</small></div></div><span class="st ${busy ? 'busy' : 'on'}">${busy ? 'Busy' : 'Online'}</span></div>`; }).join('')}
        <div class="member">${avatar({ k: 'kaapi' })}<div><div class="nm">Kaapi <small>Office cat</small></div></div><span class="st on">Online</span></div>
      </aside>
    </div>`;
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

  // ---------- story engine ----------
  let playing = false;
  const bi = r => S.beat['r' + r] || 0;
  const beatsFor = r => MP.STORY.beats(r, ctx(), tasksFor(r), S.unlocks['r' + r] || []);
  function checkUnlocks(byId) { const r = S.round; const ids = MP.STORY.unlocks(tasksFor(r), S.done, S.unlocks['r' + r]); if (ids.length) { (S.unlocks['r' + r] = S.unlocks['r' + r] || []).push({ by: byId, ids }); } return ids; }
  function waitBeat() {
    if (S.round > NR || playing) return null;
    const b = beatsFor(S.round)[bi(S.round)];
    return b && (b.me || b.add) ? b : null;
  }
  function pushBeat(r, b) {
    const m = { from: b.from, text: b.text, t: clock() };
    if (b.attach) m.attach = b.attach; if (b.task) m.task = b.task;
    S.chat.general.push(m); S.beat['r' + r] = bi(r) + 1;
    if (S.view !== 'office' || S.channel !== 'general') S.unread.general = (S.unread.general || 0) + 1;
  }
  function play() {
    const r = S.round; if (r > NR || playing) return;
    const step = () => {
      if (S.round !== r) { playing = false; S._typing = null; return; }
      const b = beatsFor(r)[bi(r)];
      if (!b || b.me || b.add) { playing = false; S._typing = null; save(); render(); return; }
      playing = true; S._typing = b.from; render(); const at = bi(r);
      setTimeout(() => { S._typing = null; if (bi(r) !== at || S.round !== r) { playing = false; render(); return; } pushBeat(r, b); save(); render(); setTimeout(step, 420); }, Math.min(1800, 500 + b.text.length * 2));
    };
    step();
  }
  function reply() {
    const b = waitBeat(); if (!b || !b.me) return;
    S.chat.general.push({ me: true, text: b.me, t: clock() }); S.beat['r' + S.round] = bi(S.round) + 1;
    save(); render(); play();
  }
  function addTask(id) {
    const b = waitBeat(); if (!b || b.add !== id) return;
    S.added[id] = true; S._flash = id;
    S.chat.general.push({ me: true, text: 'Great. I’m on it! ✅', t: clock() }); S.beat['r' + S.round] = bi(S.round) + 1;
    toast('Task ' + taskNum(C.tasks.find(x => x.id === id)) + ' added to your task list');
    save(); render(); play();
  }
  function startStory() { S.channel = 'general'; S.view = 'office'; S.mpane = 'chat'; save(); render(); play(); }
  function fastForward() {
    const r = S.round; const bs = beatsFor(r);
    while (bi(r) < bs.length) {
      const b = bs[bi(r)];
      if (b.me) { S.chat.general.push({ me: true, text: b.me, t: clock() }); S.beat['r' + r] = bi(r) + 1; }
      else if (b.add) { S.added[b.add] = true; S.chat.general.push({ me: true, text: 'Great. I’m on it! ✅', t: clock() }); S.beat['r' + r] = bi(r) + 1; }
      else pushBeat(r, b);
    }
  }

  // ---------- workspace ----------
  function openTask(id) {
    const t = C.tasks.find(x => x.id === id); if (!t) return;
    if (t.round > S.round) return toast('This task arrives in a later month.');
    if (t.round === S.round && !S.added[id] && !S.done[id]) return toast('Read the briefing in #general and add this task first.');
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
      <button class="btn" onclick="MP.app.qtab('q')">Review my answers</button> <button class="btn primary" onclick="MP.app.${u ? "go('office')" : 'nextTask()'}">${u ? 'Go to #general →' : tasksFor(t.round).every(x => S.done[x.id]) ? 'Back to office' : 'Next task →'}</button></div>`;
  }
  function qtab(t) { S.qtab = t; save(); render(); }
  function chan(k) { S.channel = k; S.view = 'office'; S.unread[k] = 0; save(); render(); }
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
    save(); render(); if (opened.length) play();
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

  // ---------- run month ----------
  function runMonth() {
    const r = S.round; if (r > NR) return;
    if (!tasksFor(r).every(t => S.done[t.id])) return toast('Complete all tasks first.');
    const m = document.createElement('div'); m.className = 'modal-bg';
    m.innerHTML = `<div class="modal" style="max-width:440px;text-align:center"><div class="mb" style="padding:34px 26px"><div style="font-size:40px">⏳</div><h3 style="margin:8px 0">Simulating ${C.monthsLong[r]}…</h3><p style="color:var(--ink-2)" id="simtxt">Serving ads to the market</p><div class="progress" style="margin-top:14px"><i id="simbar" style="width:5%;transition:width .5s"></i></div></div></div>`;
    document.body.appendChild(m);
    const steps = ['Serving ads to the market', 'Customers searching & scrolling', 'Visitors moving through the funnel', 'Checkouts & repeat orders', 'Closing the books'];
    let i = 0; const iv = setInterval(() => { i++; const tx = $('#simtxt'), b = $('#simbar'); if (tx) tx.textContent = steps[Math.min(i, steps.length - 1)]; if (b) b.style.width = Math.min(100, i * 22) + '%'; if (i > 4) { clearInterval(iv); finish(); } }, 520);
    function finish() {
      m.remove();
      S.finished[r] = true; S.round = r + 1; results();
      const sc = roundScore(r); const t = R[r].totals, p = R[r - 1].totals;
      const good = t.contribution > p.contribution;
      S.chat.results.push({ from: 'meera', t: clock(), text: `<p><b>${C.monthsLong[r]} closed.</b> Revenue ${FMT.inr(t.revenue)} (${delta(t.revenue, p.revenue)}), marketing ${FMT.inr(t.spend)}, contribution <b>${FMT.inr(t.contribution)}</b>, ROAS ${t.roas.toFixed(2)}×. Round score: <b>${sc.total}/100</b>.</p>`, cta: { label: 'Open results', fn: `MP.app.showResults(${r})` } });
      S.unread.results = (S.unread.results || 0) + 1;
      void good;
      S.chat.feedback.push({ from: 'kabir', t: clock(), text: `<p><b>Feedback on ${C.monthsLong[r]}</b> (decision score ${sc.dec.score}/100, data reading ${sc.quiz.ok}/${sc.quiz.n})</p><ul style="margin:6px 0 0;padding-left:18px;line-height:1.6">${sc.dec.items.slice(0, 5).map(i => `<li>${i.lvl === 'ok' ? '✅' : i.lvl === 'no' ? '❌' : '⚠️'} ${i.text}</li>`).join('')}</ul>`, cta: { label: 'Full feedback', fn: `MP.app.showResults(${r})` } });
      S.unread.feedback = (S.unread.feedback || 0) + 1;
      if (S.round <= NR) { S.view = 'results'; S._resRound = r; }
      else { S.chat.general.push({ from: 'ananya', t: clock(), text: `<p>That’s a wrap on your four months at Monsoon Bean, ${esc(S.name)}. Thank you! Your final debrief is ready.</p>`, cta: { label: 'Open debrief', fn: `MP.app.go('results')` } }); S.view = 'results'; S._resRound = r; }
      save(); render();
    }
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
      • Each month is a <b>round</b> with 6 tasks. Colleagues brief you in <b>#general</b> one by one, and each task joins your list only after its briefing. Tasks combine <b>data-reading questions</b> (answer from the tools) and <b>decisions</b> (they change the market).<br>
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

  // ---------- landing ----------
  function landing() {
    const arc = [['November', 'Diagnose & Define', 'Traffic spiked, sales didn’t. Find out why, choose who Monsoon Bean is really for, and plug the leaks.'],
      ['December', 'Get Found', 'Gifting season. Brewhaus owns Google. Fight for search without cutting corners you’ll regret.'],
      ['January', 'Pay to Play', 'The board hands you ₹4,00,000. Make every rupee earn its place across ads, creators and email.'],
      ['February', 'Retain & Future-proof', 'Keep the customers you won, get cited by AI assistants, protect trust and face the board.']];
    return `<div class="landing">
      <div class="hero">
        <div>
          <span class="eyebrow">● A digital marketing simulation</span>
          <h1>Run the growth team of a coffee brand for four months.</h1>
          <p>MarketPulse is a high-fidelity marketing simulation. Diagnose a leaky funnel, win search, build content and spend real (simulated) rupees across PESO channels, all against a living market of five customer segments in five cities.</p>
          <div style="display:flex;gap:16px;margin-top:18px;color:var(--ink-2);font-size:13px;flex-wrap:wrap"><span>⏱ 3–4 hours</span><span>🧭 4 rounds · 24 story tasks</span><span>👥 5 colleagues, 1 office cat</span><span>📊 A living market that reacts</span></div>
        </div>
        <div class="hero-card">
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px"><div class="logo-mark" style="width:44px;height:44px;font-size:22px">☕</div><div><b>${D.company.name}</b><div style="font-size:12px;color:var(--ink-3)">${D.company.tagline}</div></div></div>
          <label style="font-size:12px;font-weight:600">Your name</label><input class="name-in" id="nm" placeholder="e.g. Priya" value="${esc(S.name)}">
          <label style="font-size:12px;font-weight:600">Team / group</label><input class="name-in" id="tm" placeholder="e.g. Group 7" value="${esc(S.team)}">
          <button class="btn primary" style="width:100%;justify-content:center;padding:11px" id="go">Enter the office →</button>
          <div style="display:flex;justify-content:space-between;margin-top:12px;font-size:12.5px"><a href="#" id="instr">Facilitator view</a><span style="color:var(--ink-3)">Progress saves in this browser</span></div>
        </div>
      </div>
      <div class="weeks"><div class="h-sub">Your four months at Monsoon Bean</div>
        <div class="arc">${arc.map((w, i) => `<div class="arc-c"><span>Round ${i + 1} · ${w[0]}</span><b>${w[1]}</b><p>${w[2]}</p></div>`).join('')}</div>
        <p style="font-size:12px;color:var(--ink-3);margin-top:14px">All companies, people, cities and tools in this simulation are fictional.</p>
      </div></div>`;
  }
  function bindLanding() {
    $('#go').onclick = () => { const n = $('#nm').value.trim(), t = $('#tm').value.trim(); if (!n) return toast('Please enter your name.'); S.name = n; S.team = t || 'Team ' + n; S.started = true; startStory(); };
    $('#instr').onclick = e => { e.preventDefault(); S.started = true; S.name = S.name || 'Instructor'; S.team = S.team || 'Faculty'; S.view = 'instructor'; save(); render(); };
  }

  // public
  MP.app = { chan, addTask, mpane, wpane, nextTask, doReset, go, openTask, qtab, submitTask, openTool, refreshTool, runMonth, showResults, nextRound, reply, closeModal, reset, instructor, autoplay, exportCsv, toast, save: () => save(), render, roundScore, state: () => S };
  window.addEventListener('resize', () => { if (S.view === 'results' || S.view === 'debrief' || S.view === 'instructor') after(); });
  document.addEventListener('DOMContentLoaded', () => {
    S._typing = null;
    render();
    if (S.started && S.round <= NR) play(); // resume the story where it stopped
  });
})();
