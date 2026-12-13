// Unit 1 figures: scarcity, systems, the PPC, comparative advantage, marginal thinking.
(function () {
  'use strict';
  const { h, sv, ui, fmt, clamp } = AP;

  /* ============ The four factors of production ============ */
  AP.figs.factors = host => {
    const F = ui.fig(); host.append(F.el);
    const data = [
      { n: 'Land', x: 120, y: 86, pay: 'Rent', d: 'Every natural resource: fields, minerals, water, forests, oil, the site a shop stands on.' },
      { n: 'Labor', x: 440, y: 86, pay: 'Wages', d: 'Human effort, physical and mental: the hours a welder, nurse or programmer puts in.' },
      { n: 'Capital', x: 440, y: 294, pay: 'Interest', d: 'Goods made in order to make other goods: machines, tools, buildings, software. Human capital is skill and training. Money is not capital in this sense.' },
      { n: 'Entrepreneurship', x: 120, y: 294, pay: 'Profit', d: 'The person who combines the other three, takes the risk and brings something new to market.' },
    ];
    const svg = sv('svg', { viewBox: '0 0 560 380', class: 'plot', role: 'img', 'aria-label': 'Four factors of production feeding into goods and services' });
    const links = sv('g'), nodes = sv('g');
    svg.append(links, nodes); F.stage.append(svg);
    nodes.append(sv('circle', { class: 'nd core', cx: 280, cy: 190, r: 62 }));
    const t = (x, y, s, cls) => { const e = sv('text', { class: 'tx ' + (cls || ''), x, y, 'text-anchor': 'middle' }); e.textContent = s; return e; };
    nodes.append(t(280, 186, 'Goods &', 'cl'), t(280, 202, 'services', 'cl'));
    const note = ui.note(), dl = h('dl', { class: 'kv' }); F.out.append(dl, note.el);
    const els = data.map((d, i) => {
      const ln = sv('path', { class: 'lk', d: `M${d.x} ${d.y}L280 190` }); links.append(ln);
      const g = sv('g', { class: 'ndg', tabindex: 0, role: 'button', 'aria-label': d.n });
      g.append(sv('circle', { class: 'nd', cx: d.x, cy: d.y, r: 64 }), t(d.x, d.y + 4, d.n, 'cl'));
      g.addEventListener('click', () => sel(i)); g.addEventListener('pointerenter', () => sel(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(i); } });
      nodes.append(g); return { g, ln };
    });
    F.ctl.append(h('p', { class: 'fine', text: 'Point at a resource. Every economy has a limited stock of all four, and that limit is what makes choices necessary.' }));
    function sel(i) {
      els.forEach((e, j) => { e.g.classList.toggle('on', i === j); e.ln.classList.toggle('on', i === j); });
      dl.textContent = ''; dl.append(h('dt', { text: 'Resource' }), h('dd', { text: data[i].n }), h('dt', { text: 'Its owners are paid' }), h('dd', { text: data[i].pay }));
      note.set(data[i].d);
    }
    sel(0);
  };

  /* ============ Opportunity cost is the next best alternative ============ */
  AP.figs.oppCost = host => {
    const F = ui.fig({ cls: 'barfig' }); host.append(F.el);
    const opts = [{ n: 'Work a shift', v: 60 }, { n: 'Study for the exam', v: 85 }, { n: 'Go to the concert', v: 70 }];
    let pick = 1;
    const bars = h('div', { class: 'bars' }); F.stage.append(bars);
    const note = ui.note(); F.out.append(note.el);
    const rows = opts.map((o, i) => {
      const f = h('div', { class: 'bar-f k-ink' }), v = h('span', { class: 'bar-v' }), tag = h('span', { class: 'bar-tag' });
      const b = h('button', { type: 'button', class: 'bar pick', onclick: () => { pick = i; render(); } }, h('span', { class: 'bar-l' }, h('i', { class: 'tg-c' }), h('span', { text: o.n })), h('div', { class: 'bar-t' }, f), v, tag);
      bars.append(b); return { b, f, v, tag };
    });
    F.ctl.append(ui.group('What each use of Saturday evening is worth to you', opts.map((o, i) => ui.slider(o.n, { min: 0, max: 120, step: 5, val: o.v, fmt: v => '$' + v }, v => { o.v = v; render(); }).el)),
      h('p', { class: 'fine', text: 'Click a bar to choose it.' }));
    function render() {
      let next = -1;
      opts.forEach((o, i) => { if (i !== pick && (next < 0 || o.v > opts[next].v)) next = i; });
      rows.forEach((r, i) => {
        r.f.style.width = opts[i].v / 1.2 + '%'; r.v.textContent = '$' + opts[i].v;
        r.b.setAttribute('aria-pressed', i === pick ? 'true' : 'false'); r.b.classList.toggle('next', i === next);
        r.tag.textContent = i === pick ? 'chosen' : i === next ? 'opportunity cost' : 'not counted';
      });
      const gain = opts[pick].v - opts[next].v;
      note.set(`You chose <b>${opts[pick].n.toLowerCase()}</b>. Its opportunity cost is the single best thing you gave up: <b>${opts[next].n.toLowerCase()}</b>, worth $${opts[next].v}. You could only have done one of the others, so their values are not added together. ` +
        (gain > 0 ? `The choice is worth $${gain} more than its cost.` : gain === 0 ? 'Benefit equals cost: you are indifferent.' : `The cost exceeds the benefit by $${-gain}: the alternative was the better choice.`));
    }
    render();
  };

  /* ============ Command ↔ market ============ */
  AP.figs.systems = host => {
    const F = ui.fig({ cls: 'barfig' }); host.append(F.el);
    const qs = [
      ['What gets produced?', 'Planners set output targets for each industry.', 'Mostly consumer demand, with government providing public goods and regulating some industries.', 'Whatever buyers are willing to pay for: consumer sovereignty.'],
      ['How is it produced?', 'The state owns the factories and assigns resources.', 'Private firms choose methods, within rules on safety, pollution and labor.', 'Firms pick the cheapest method because competition punishes waste.'],
      ['Who gets it?', 'Rationed or allocated by the state.', 'Mostly by income, softened by taxes and transfers.', 'Those with the income to pay, which depends on the resources they own.'],
    ];
    const bars = h('div', { class: 'bars' }), qa = h('dl', { class: 'kv stack' });
    F.stage.append(bars, qa);
    const mk = label => { const f = h('div', { class: 'bar-f k-ink' }); bars.append(h('div', { class: 'bar' }, h('span', { class: 'bar-l', text: label }), h('div', { class: 'bar-t' }, f))); return f; };
    const b = [mk('Private ownership of resources'), mk('Prices set by supply and demand'), mk('Profit as the incentive'), mk('Central planning')];
    const dds = qs.map(q => { const dd = h('dd'); qa.append(h('dt', { text: q[0] }), dd); return dd; });
    let zone = -1;
    const sl = ui.slider('Where the economy sits', { min: 0, max: 100, val: 50, fmt: v => (v < 34 ? 'command' : v > 66 ? 'market' : 'mixed') }, render);
    F.ctl.append(ui.group('Command ←→ Market', sl.el), h('p', { class: 'fine', text: 'No real economy sits at either end. Every country is mixed; they differ in how far along the line they are.' }));
    function render(v) {
      b[0].style.width = b[1].style.width = 8 + v * 0.9 + '%'; b[2].style.width = 4 + v * 0.94 + '%'; b[3].style.width = 98 - v * 0.9 + '%';
      const z = v < 34 ? 1 : v > 66 ? 3 : 2;
      if (z !== zone) { zone = z; dds.forEach((dd, i) => { dd.textContent = qs[i][z]; if (!AP.reduced) dd.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 260 }); }); }
    }
    render(50);
  };

  /* ============ Production possibilities curve ============ */
  AP.figs.ppc = host => {
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { xmax: 120, ymax: 120, xl: 'Consumer goods', yl: 'Capital goods', xt: [30, 60, 90], yt: [30, 60, 90] });
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const A = new AP.Anim({ n: 2.2, g: 0, gx: 0, px: 40, py: 45 }, draw);
    const shape = ui.seg([[2.2, 'Increasing (bowed out)'], [1, 'Constant (straight)']], 2.2, v => A.set({ n: v }, { tau: 0.25 }), 'Opportunity cost');
    F.ctl.append(ui.group('Opportunity cost', shape.el),
      ui.group('Shift the frontier', ui.slider('More resources or better technology overall', { min: -20, max: 40, step: 5, val: 0, fmt: v => fmt.sgn(v) + '%' }, v => A.set({ g: v })).el,
        ui.slider('Better technology for consumer goods only', { min: 0, max: 40, step: 5, val: 0, fmt: v => fmt.sgn(v) + '%' }, v => A.set({ gx: v })).el),
      h('p', { class: 'fine', text: 'Drag the point anywhere: inside, onto or beyond the curve.' }));
    const drag = (ph, p) => { if (ph === 'move') A.set({ px: clamp(Math.round(p[0]), 0, 115), py: clamp(Math.round(p[1]), 0, 115) }); };
    function draw(s) {
      const X = 80 * (1 + s.g / 100) * (1 + s.gx / 100), Y = 80 * (1 + s.g / 100), n = s.n;
      const f = x => (x >= X ? 0 : Y * Math.pow(1 - Math.pow(x / X, n), 1 / n));
      const v = Math.pow(s.px / X, n) + Math.pow(s.py / Y, n);
      const on = Math.abs(v - 1) < 0.07;
      const k = on ? Math.pow(v, -1 / n) : 1, x = s.px * k, y = on ? f(x) : s.py;   // snap along the ray from the origin
      P.begin();
      if (Math.abs(s.g) > 0.5 || s.gx > 0.5) P.fn('p0', q => (q >= 80 ? 0 : 80 * Math.pow(1 - Math.pow(q / 80, n), 1 / n)), 0, 80, { cls: 'ghost', n: 80 });
      P.area('in', Array.from({ length: 41 }, (_, i) => [X * i / 40, f(X * i / 40)]).concat([[0, 0]]), { k: 'n' });
      P.fn('ppc', f, 0, X, { cls: 'c-main', n: 90 }); P.text('pl', X, 0, 'PPC', { dx: 4, dy: -8, cls: 'cl' });
      P.guide('g', x, y, { x: 'C', y: 'K', cls: on ? '' : 'faint' });
      P.handle('h', x, y, { cls: 'xy' }, drag);
      P.end();
      const oc = x > 0 && x < X ? (Y / X) * Math.pow(x / X, n - 1) * Math.pow(Math.max(1e-9, 1 - Math.pow(x / X, n)), 1 / n - 1) : NaN;
      RO.set([{ k: 'pt', label: 'Output mix', v: `${fmt.n(x, 0)} consumer, ${fmt.n(y, 0)} capital` },
        { k: 'st', label: 'This point is', v: on ? 'efficient' : v < 1 ? 'inefficient' : 'unattainable', em: true },
        { k: 'oc', label: 'Cost of 1 more consumer good here', v: isFinite(oc) ? fmt.n(oc, 2) + ' capital goods' : '–', hide: !on }]);
      note.set(on ? (Math.abs(n - 1) < 0.05 ? 'On a straight PPC resources are equally suited to both goods, so the trade-off is the same everywhere: <b>constant</b> opportunity cost.'
        : 'On the curve, more of one good means less of the other. Slide toward consumer goods and each extra unit costs more capital goods, because resources suited to capital are pushed into work they do poorly: the law of <b>increasing</b> opportunity cost.')
        : v < 1 ? 'Inside the curve some resources are idle or misused, as in a recession. The economy could have more of both goods at no cost.'
          : 'Beyond the curve: not reachable with today\'s resources and technology. Only growth, which shifts the curve out, or trade can get here. Choosing more capital goods today is one way to grow.');
    }
    A.kick();
  };

  /* ============ Comparative advantage and terms of trade ============ */
  AP.figs.compAdv = host => {
    const F = ui.fig({ cls: 'tablefig' }); host.append(F.el);
    const st = { mode: 'out', v: [[40, 20], [30, 30]], t: 0.8 };
    const names = ['Alto', 'Brisa'], goods = ['wheat', 'cloth'];
    const tb = h('table', { class: 'dt in' }), res = h('table', { class: 'dt' });
    const colA = h('div', null, h('div', { class: 'scroll' }, tb), h('div', { class: 'scroll' }, res)), colB = h('div');
    F.stage.append(h('div', { class: 'split' }, colA, colB));
    const P = new AP.Plot(colB, { h: 400, xmax: 50, ymax: 50, xl: 'Wheat', yl: 'Cloth' });
    const note = ui.note(); F.out.append(note.el);
    const A = new AP.Anim({ a0: 40, a1: 20, b0: 30, b1: 30, t: 0.8, tOn: 1 }, draw);
    const mode = ui.seg([['out', 'Output per day'], ['in', 'Hours per unit']], 'out', v => {
      st.mode = v; st.v = v === 'out' ? [[40, 20], [30, 30]] : [[2, 4], [3, 3]]; build(); upd();
    }, 'Kind of table');
    const tsl = ui.slider('1 wheat trades for', { min: 0.2, max: 2, step: 0.05, val: 0.8, fmt: v => v.toFixed(2) + ' cloth' }, v => { st.t = v; upd(); });
    F.ctl.append(ui.group('The numbers show', mode.el), ui.group('Terms of trade', tsl.el), h('p', { class: 'fine', text: 'Edit any number in the table. The dotted lines show what each country can consume if it specialises and trades at the terms you set.' }));
    const out = () => (st.mode === 'out' ? st.v : st.v.map(r => r.map(x => 24 / Math.max(0.5, x))));   // a 24-hour day
    function build() {
      tb.innerHTML = `<thead><tr><th></th><th>Wheat</th><th>Cloth</th></tr></thead>`;
      const body = h('tbody');
      st.v.forEach((r, i) => body.append(h('tr', null, h('th', { text: names[i] }), r.map((x, j) => {
        const inp = h('input', { type: 'number', min: 1, max: 60, value: x, id: `ca${i}${j}`, 'aria-label': `${names[i]} ${goods[j]}` });
        inp.addEventListener('input', () => { st.v[i][j] = clamp(+inp.value || 1, 1, 60); upd(); }); return h('td', null, inp);
      }))));
      tb.append(body);
    }
    function upd() { const o = out(); A.set({ a0: o[0][0], a1: o[0][1], b0: o[1][0], b1: o[1][1], t: st.t }); table(); }
    function table() {
      const o = out(), oc = o.map(r => [r[1] / r[0], r[0] / r[1]]);     // [cost of 1 wheat in cloth, cost of 1 cloth in wheat]
      const cw = oc[0][0] < oc[1][0] - 1e-9 ? 0 : oc[1][0] < oc[0][0] - 1e-9 ? 1 : -1;
      const abs = j => (o[0][j] > o[1][j] ? 0 : o[1][j] > o[0][j] ? 1 : -1);
      res.innerHTML = '<thead><tr><th></th><th>1 wheat costs</th><th>1 cloth costs</th></tr></thead>';
      const body = h('tbody');
      oc.forEach((r, i) => body.append(h('tr', null, h('th', { text: names[i] }),
        h('td', { class: cw === i ? 'hit' : null, text: fmt.n(r[0], 2) + ' cloth' }), h('td', { class: cw >= 0 && cw !== i ? 'hit' : null, text: fmt.n(r[1], 2) + ' wheat' }))));
      res.append(body);
      const lo = Math.min(oc[0][0], oc[1][0]), hi = Math.max(oc[0][0], oc[1][0]), ok = st.t > lo + 1e-9 && st.t < hi - 1e-9;
      const an = j => (abs(j) < 0 ? 'neither country' : names[abs(j)]);
      note.set(cw < 0 ? 'Both countries face the same opportunity cost, so neither has a comparative advantage and trade brings no gain.'
        : `<b>Absolute advantage:</b> wheat — ${an(0)}; cloth — ${an(1)}${st.mode === 'in' ? ' (fewer hours per unit means more output)' : ''}. <b>Comparative advantage:</b> ${names[cw]} gives up less cloth per wheat, so it should make wheat; ${names[1 - cw]} should make cloth. ` +
        `Both gain when 1 wheat trades for between <b>${fmt.n(lo, 2)}</b> and <b>${fmt.n(hi, 2)}</b> cloth. At ${st.t.toFixed(2)}, ${ok ? 'each country ends up outside its own PPC.' : st.t <= lo ? `${names[cw]} would do better making its own cloth, so it will not trade.` : `${names[1 - cw]} would do better growing its own wheat, so it will not trade.`}`);
      A.set({ tOn: ok ? 1 : 0 });
    }
    function draw(s) {
      const mx = Math.max(s.a0, s.a1, s.b0, s.b1) * 1.25;
      P.xmax = P.ymax = mx;
      const cw = s.a1 / s.a0 < s.b1 / s.b0 ? 0 : 1, w = cw ? [s.b0, s.b1] : [s.a0, s.a1], c = cw ? [s.a0, s.a1] : [s.b0, s.b1];
      P.begin();
      P.line('A', s.a0, 0, 0, s.a1, { cls: 'c-main' }); P.text('Al', s.a0, 0, names[0], { dx: 4, dy: -8, cls: 'cl' });
      P.line('B', s.b0, 0, 0, s.b1, { cls: 'c-alt' }); P.text('Bl', 0, s.b1, names[1], { dx: 8, dy: -4, cls: 'cl' });
      // wheat specialist sells wheat at t cloth each; cloth specialist buys wheat at t cloth each
      P.line('tw', w[0], 0, 0, w[0] * s.t, { cls: 'c-shift', op: s.tOn }); P.dot('dw', w[0], 0, { op: s.tOn });
      P.line('tc', 0, c[1], c[1] / s.t, 0, { cls: 'c-shift', op: s.tOn }); P.dot('dc', 0, c[1], { op: s.tOn });
      P.xlab('xa', s.a0, fmt.n(s.a0, 0)); P.xlab('xb', s.b0, fmt.n(s.b0, 0)); P.ylab('ya', s.a1, fmt.n(s.a1, 0)); P.ylab('yb', s.b1, fmt.n(s.b1, 0));
      P.end();
    }
    build(); upd();
  };

  /* ============ Explicit, implicit and sunk costs ============ */
  AP.figs.costBenefit = host => {
    const F = ui.fig({ cls: 'barfig' }); host.append(F.el);
    const st = { b: 400, ex: 180, im: 120, sunk: 80 };
    const bars = h('div', { class: 'bars' }); F.stage.append(bars);
    const fB = h('div', { class: 'bar-f k-cs' }), fE = h('div', { class: 'bar-f k-ps' }), fI = h('div', { class: 'bar-f k-sub' }), fS = h('div', { class: 'bar-f k-ghost' });
    const vB = h('span', { class: 'bar-v' }), vC = h('span', { class: 'bar-v' }), vS = h('span', { class: 'bar-v' });
    bars.append(h('div', { class: 'bar' }, h('span', { class: 'bar-l', text: 'Total benefit' }), h('div', { class: 'bar-t' }, fB), vB),
      h('div', { class: 'bar' }, h('span', { class: 'bar-l', html: 'Opportunity cost <small>explicit + implicit</small>' }), h('div', { class: 'bar-t' }, fE, fI), vC),
      h('div', { class: 'bar' }, h('span', { class: 'bar-l', html: 'Sunk cost <small>already paid</small>' }), h('div', { class: 'bar-t' }, fS), vS));
    const note = ui.note(); F.out.append(note.el);
    const s = (label, key, max) => ui.slider(label, { min: 0, max, step: 10, val: st[key], fmt: v => '$' + v }, v => { st[key] = v; render(); }).el;
    F.ctl.append(ui.group('A weekend ski trip', s('What the trip is worth to you', 'b', 600), s('Explicit: lift ticket and petrol', 'ex', 400), s('Implicit: wages from the shift you would skip', 'im', 300), s('Non-refundable deposit paid last month', 'sunk', 300)));
    function render() {
      const c = st.ex + st.im;
      fB.style.width = st.b / 7 + '%'; fE.style.width = st.ex / 7 + '%'; fI.style.width = st.im / 7 + '%'; fS.style.width = st.sunk / 7 + '%';
      vB.textContent = '$' + st.b; vC.textContent = '$' + c; vS.textContent = '$' + st.sunk;
      note.set((st.b > c ? `<b>Go.</b> The benefit beats the opportunity cost by $${st.b - c}.` : st.b === c ? '<b>Indifferent.</b> Benefit equals opportunity cost.' : `<b>Stay home.</b> The trip costs $${c - st.b} more than it is worth to you.`) +
        ` The $${st.im} of forgone wages never leaves your wallet, but it is a real cost. The deposit is the reverse: money that is gone whichever way you decide, so it should not sway you. Drag it and the verdict never changes.`);
    }
    render();
  };

  /* ============ Marginal analysis: stop where MB = MC ============ */
  AP.figs.marginal = host => {
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { h: 300, xmax: 10, ymax: 100, xl: 'Hours of study', yl: 'Benefit, cost per hour', xt: [2, 4, 6, 8, 10], yt: [25, 50, 75] });
    const T = new AP.Plot(F.stage, { h: 220, mt: 26, xmax: 10, ymax: 230, xl: 'Hours of study', yl: 'Total net benefit', xt: [2, 4, 6, 8, 10] });
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const MB = q => 90 - 8 * q, MC = q => 10 + 8 * q, N = q => 80 * q - 8 * q * q, A = new AP.Anim({ q: 2 }, draw);
    const sl = ui.slider('Hours you study', { min: 0, max: 10, step: 0.5, val: 2 }, v => A.set({ q: v }));
    F.ctl.append(ui.group('Decide one hour at a time', sl.el));
    const drag = (ph, p) => { if (ph === 'move') { const v = clamp(Math.round(p[0] * 2) / 2, 0, 10); A.set({ q: v }); sl.set(v); } };
    function draw(s) {
      const q = s.q, lo = Math.min(q, 5);
      P.begin();
      P.area('net', [[0, 90], [lo, MB(lo)], [lo, MC(lo)], [0, 10]], { k: 'profit' });
      if (q > 5.01) P.area('over', [[5, 50], [q, MC(q)], [q, MB(q)]], { k: 'loss' });
      P.line('B', 0, 90, 10, 10, { cls: 'c-main' }); P.text('Bl', 10, 10, 'MB', { dx: 6, dy: 4, cls: 'cl' });
      P.line('C', 0, 10, 10, 90, { cls: 'c-main' }); P.text('Cl', 10, 90, 'MC', { dx: 6, dy: 4, cls: 'cl' });
      P.guide('g', q, Math.max(MB(q), MC(q)), { h: false, dot: false, x: 'Q' }); P.dot('d1', q, MB(q)); P.dot('d2', q, MC(q));
      P.handle('h', q, 0, { cls: 'ew' }, drag);
      P.end();
      T.begin();
      T.fn('n', N, 0, 10, { cls: 'c-main' });
      T.guide('g', q, Math.max(0, N(q)), { h: false, x: 'Q' });
      T.guide('m', 5, 200, { cls: 'faint', dotCls: 'hollow', h: false });
      T.end();
      RO.set([{ k: 'b', label: 'Marginal benefit of the next hour', v: fmt.$(MB(q)) }, { k: 'c', label: 'Marginal cost of the next hour', v: fmt.$(MC(q)) }, { k: 'n', label: 'Total net benefit so far', v: fmt.$i(N(q)), sw: 'profit', em: true }]);
      note.set(q < 4.99 ? 'MB > MC: the next hour adds more than it costs. <b>Do more.</b>' : q > 5.01 ? 'MC > MB: the last hour cost more than it gave. Total net benefit is falling. <b>Do less.</b>'
        : 'MB = MC: total net benefit is at its peak. The optimal quantity of anything is where the marginal benefit of the last unit just equals its marginal cost.');
    }
    A.kick();
  };

  /* ============ Utility maximisation: equal marginal utility per dollar ============ */
  AP.figs.utilMax = host => {
    const F = ui.fig({ cls: 'tablefig' }); host.append(F.el);
    const G = [{ n: 'Tacos', mu: [24, 20, 16, 12, 8, 4], p: 2, q: 0 }, { n: 'Smoothies', mu: [40, 32, 24, 16, 8, 4], p: 4, q: 0 }];
    const st = { inc: 20 }; let timer = 0;
    const tables = h('div', { class: 'duo tight' }); F.stage.append(tables);
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const spent = () => G[0].q * G[0].p + G[1].q * G[1].p, tu = (a, b) => G[0].mu.slice(0, a).reduce((x, y) => x + y, 0) + G[1].mu.slice(0, b).reduce((x, y) => x + y, 0);
    const stop = () => { clearInterval(timer); timer = 0; };
    function best() { let bst = { u: -1 }; for (let a = 0; a <= 6; a++) for (let b = 0; b <= 6; b++) if (a * G[0].p + b * G[1].p <= st.inc && tu(a, b) > bst.u) bst = { a, b, u: tu(a, b) }; return bst; }
    function buyNext() {
      // Whole units can make the greedy path overshoot, so head for the best bundle, taking the higher MU per dollar first.
      const b = best(), goal = [b.a, b.b];
      let pick = -1, bestR = -1;
      G.forEach((g, i) => { if (g.q < goal[i] && g.mu[g.q] / g.p > bestR) { bestR = g.mu[g.q] / g.p; pick = i; } });
      if (pick < 0) { stop(); return; }
      G[pick].q++; render();
    }
    F.ctl.append(ui.group('Budget and prices',
      ui.slider('Income', { min: 8, max: 36, step: 2, val: 20, fmt: v => '$' + v }, v => { st.inc = v; reset(); }).el,
      ui.slider('Price of a taco', { min: 1, max: 4, val: 2, fmt: v => '$' + v }, v => { G[0].p = v; reset(); }).el,
      ui.slider('Price of a smoothie', { min: 2, max: 6, val: 4, fmt: v => '$' + v }, v => { G[1].p = v; reset(); }).el),
      h('div', { class: 'grp inl' }, ui.btn('Spend it dollar by dollar', () => { stop(); G.forEach(g => { g.q = 0; }); render(); timer = setInterval(buyNext, AP.reduced ? 10 : 520); }, 'go'), ui.btn('Clear', () => reset(), 'ghost')),
      h('p', { class: 'fine', text: 'Or click rows yourself to buy units in order.' }));
    function reset() { stop(); G.forEach(g => { g.q = 0; }); render(); }
    function render() {
      tables.textContent = '';
      G.forEach((g, gi) => {
        const tb = h('table', { class: 'dt pickable' });
        tb.innerHTML = `<caption>${g.n} · $${g.p} each</caption><thead><tr><th>Unit</th><th>MU</th><th>MU ÷ P</th></tr></thead>`;
        const body = h('tbody');
        g.mu.forEach((m, i) => {
          const tr = h('tr', { class: i < g.q ? 'yes' : 'no', tabindex: 0, role: 'button', 'aria-label': `${g.n} unit ${i + 1}` }, h('td', { text: (i < g.q ? '● ' : '○ ') + (i + 1) }), h('td', { text: m }), h('td', { text: fmt.n(m / g.p, 1) }));
          const act = () => { stop(); const want = i < g.q ? i : i + 1; if (want * g.p + G[1 - gi].q * G[1 - gi].p <= st.inc) { g.q = want; render(); } };
          tr.addEventListener('click', act); tr.addEventListener('keydown', e => { if (e.key === 'Enter') act(); });
          body.append(tr);
        });
        tb.append(body); tables.append(h('div', { class: 'scroll' }, tb));
      });
      const b = best(), u = tu(G[0].q, G[1].q), left = st.inc - spent();
      const r = G.map(g => (g.q ? g.mu[g.q - 1] / g.p : null));
      RO.set([{ k: 's', label: 'Spent / left', v: `$${spent()} / $${left}` }, { k: 'u', label: 'Total utility', v: u + ' utils', em: true },
        { k: 'a', label: 'MU per $ of the last taco', v: r[0] == null ? '–' : fmt.n(r[0], 1) }, { k: 'b', label: 'MU per $ of the last smoothie', v: r[1] == null ? '–' : fmt.n(r[1], 1) }]);
      note.set(u >= b.u ? `<b>Utility is maximised</b> at ${G[0].q} tacos and ${G[1].q} smoothies. ${r[0] != null && r[1] != null && Math.abs(r[0] - r[1]) < 1e-9 ? 'The last dollar spent on each good buys the same satisfaction: MU<sub>a</sub>/P<sub>a</sub> = MU<sub>b</sub>/P<sub>b</sub>.' : 'Units come whole, so the two ratios are as close as the budget allows.'}`
        : `The best bundle for this budget gives ${b.u} utils. Spend each dollar where it buys the most marginal utility: compare the MU ÷ P columns and take the higher one next.`);
    }
    render();
  };
})();
