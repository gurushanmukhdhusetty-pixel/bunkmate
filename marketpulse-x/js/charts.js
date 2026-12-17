/* Small SVG chart kit: line (with crosshair), horizontal bar, column, ring. */
window.MP = window.MP || {};
MP.CHARTS = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  let tip;
  function tooltip(html, x, y) {
    if (!tip) { tip = document.createElement('div'); tip.className = 'tooltip'; document.body.appendChild(tip); }
    if (html == null) { tip.style.display = 'none'; return; }
    tip.innerHTML = html; tip.style.display = 'block'; tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }

  // series: [{name, color, values:[...] (null allowed)}], labels: [...]
  function line(host, { labels, series, fmt, height = 220, min0 = true }) {
    host.innerHTML = ''; host.classList.add('chart');
    const W = host.clientWidth || 560, H = height, L = 56, R = 16, T = 12, B = 28;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, height: H }, host);
    const all = series.flatMap(s => s.values.filter(v => v != null));
    let lo = min0 ? Math.min(0, ...all) : Math.min(0, ...all), hi = Math.max(0, ...all);
    const step = niceMax((hi - lo) / 4 || 1);
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi * 1.04 / step) * step; if (hi === lo) hi = lo + step;
    const nT = Math.round((hi - lo) / step);
    const x = i => L + (labels.length === 1 ? (W - L - R) / 2 : i * (W - L - R) / (labels.length - 1));
    const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
    const g = el('g', { class: 'grid' }, svg), ax = el('g', { class: 'axis' }, svg);
    for (let i = 0; i <= nT; i++) { const v = lo + step * i; el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v) }, g); const t = el('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }, ax); t.textContent = fmt(v, true); }
    if (lo < 0) el('line', { x1: L, x2: W - R, y1: y(0), y2: y(0), stroke: '#9aa4b2', 'stroke-width': 1 }, svg);
    labels.forEach((lb, i) => { const t = el('text', { x: x(i), y: H - 8, 'text-anchor': 'middle' }, ax); t.textContent = lb; });
    series.forEach(s => {
      const pts = s.values.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean);
      el('path', { d: pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' '), fill: 'none', stroke: s.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-dasharray': s.dash || '' }, svg);
      pts.forEach(p => el('circle', { cx: p[0], cy: p[1], r: 4, fill: s.color, stroke: '#fff', 'stroke-width': 2 }, svg));
    });
    const cross = el('line', { y1: T, y2: H - B, stroke: '#9aa4b2', 'stroke-dasharray': '3 3', visibility: 'hidden' }, svg);
    const hit = el('rect', { x: L, y: T, width: W - L - R, height: H - T - B, fill: 'transparent' }, svg);
    hit.addEventListener('mousemove', ev => {
      const r = svg.getBoundingClientRect(); const px = (ev.clientX - r.left) * W / r.width;
      let i = Math.round((px - L) / ((W - L - R) / Math.max(1, labels.length - 1))); i = Math.max(0, Math.min(labels.length - 1, i));
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
      const rows = series.filter(s => s.values[i] != null).map(s => `<div><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${s.color};margin-right:6px"></i>${s.name}: <b style="display:inline">${fmt(s.values[i])}</b></div>`).join('');
      tooltip(`<b>${labels[i]}</b>${rows}`, r.left + x(i) * r.width / W, ev.clientY);
    });
    hit.addEventListener('mouseleave', () => { cross.setAttribute('visibility', 'hidden'); tooltip(null); });
    if (series.length > 1) {
      const lg = document.createElement('div'); lg.className = 'legend';
      lg.innerHTML = series.map(s => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('');
      host.appendChild(lg);
    }
  }

  // rows: [{label, value, note}] horizontal bars, one hue
  function hbar(host, { rows, fmt, color = '#257de0', highlight }) {
    host.innerHTML = ''; host.classList.add('chart');
    const W = host.clientWidth || 480, rowH = 30, L = 130, R = 70, H = rows.length * rowH + 6;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, height: H }, host);
    const mx = niceMax(Math.max(...rows.map(r => r.value), 1));
    rows.forEach((r, i) => {
      const y = i * rowH + 4, w = Math.max(2, (W - L - R) * r.value / mx);
      const t = el('text', { x: L - 10, y: y + 16, 'text-anchor': 'end', 'font-size': 12, fill: '#4a5568' }, svg); t.textContent = r.label;
      const bar = el('rect', { x: L, y: y + 3, width: w, height: rowH - 10, rx: 4, fill: highlight && highlight(r) ? '#f47230' : color }, svg);
      const v = el('text', { x: L + w + 6, y: y + 16, 'font-size': 12, fill: '#16202e', 'font-weight': 600 }, svg); v.textContent = fmt(r.value);
      const hit = el('rect', { x: 0, y, width: W, height: rowH, fill: 'transparent' }, svg);
      hit.addEventListener('mousemove', ev => { bar.setAttribute('opacity', .8); tooltip(`<b>${r.label}</b>${fmt(r.value)}${r.note ? '<br>' + r.note : ''}`, ev.clientX, ev.clientY); });
      hit.addEventListener('mouseleave', () => { bar.setAttribute('opacity', 1); tooltip(null); });
    });
  }

  function ring(host, { value, max = 100, color = '#13806a', label = 'score' }) {
    host.innerHTML = '';
    const size = 132, r = 56, c = 2 * Math.PI * r;
    host.className = 'score-ring';
    const svg = el('svg', { width: size, height: size, viewBox: `0 0 ${size} ${size}` }, host);
    el('circle', { cx: 66, cy: 66, r, fill: 'none', stroke: '#e3e7ee', 'stroke-width': 12 }, svg);
    el('circle', { cx: 66, cy: 66, r, fill: 'none', stroke: color, 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-dasharray': `${c * value / max} ${c}`, transform: 'rotate(-90 66 66)' }, svg);
    const n = document.createElement('div'); n.className = 'n'; n.innerHTML = `<b>${Math.round(value)}</b><span>${label}</span>`; host.appendChild(n);
  }

  return { line, hbar, ring, tooltip };
})();
