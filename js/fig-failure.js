// Market failure figures: efficiency, public goods, inequality.
(function () {
  'use strict';
  const { h, ui, fmt, clamp } = AP, E = AP.econ;

  /* ============ Too little, too much, just right ============ */
  AP.figs.efficiency = host => {
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { xmax: 100, ymax: 100, xl: 'Quantity', yl: 'Benefit, cost', xt: [25, 50, 75], yt: [25, 50, 75] });
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const B = q => 90 - 0.8 * q, Cc = q => 10 + 0.8 * q, A = new AP.Anim({ q: 30 }, draw);
    const sl = ui.slider('Quantity produced', { min: 5, max: 95, val: 30 }, v => A.set({ q: v }));
    F.ctl.append(ui.group('Choose an output', sl.el, h('div', { class: 'evs' }, ui.btn('Jump to the optimum', () => { A.set({ q: 50 }, { tau: 0.4 }); sl.set(50); }, 'ev'))));
    const drag = (ph, p) => { if (ph === 'move') { const v = clamp(Math.round(p[0]), 5, 95); A.set({ q: v }); sl.set(v); } };
    function draw(s) {
      const q = s.q, qe = 50, lo = Math.min(q, qe);
      P.begin();
      P.area('net', [[0, 90], [lo, B(lo)], [lo, Cc(lo)], [0, 10]], { k: 'profit' });
      if (Math.abs(q - qe) > 0.5) P.area('dwl', [[q, B(q)], [qe, 50], [q, Cc(q)]], { k: 'dwl' });
      P.line('B', 0, 90, 100, 10, { cls: 'c-main' }); P.text('Bl', 100, 10, 'MSB', { dx: 6, dy: 4, cls: 'cl' });
      P.line('C', 0, 10, 100, 90, { cls: 'c-main' }); P.text('Cl', 100, 90, 'MSC', { dx: 6, dy: 4, cls: 'cl' });
      P.guide('ge', qe, 50, { cls: 'faint', dotCls: 'hollow', x: 'Q*', h: false });
      P.guide('g', q, Math.max(B(q), Cc(q)), { x: 'Q', h: false, dot: false });
      P.dot('d1', q, B(q)); P.dot('d2', q, Cc(q));
      P.handle('h', q, 0, { cls: 'ew' }, drag);
      P.end();
      const net = 2000 - 0.8 * (q - qe) * (q - qe);
      RO.set([{ k: 'b', label: 'Marginal social benefit of the last unit', v: fmt.$(B(q)) }, { k: 'c', label: 'Marginal social cost of the last unit', v: fmt.$(Cc(q)) },
        { k: 'n', label: 'Total surplus actually captured', v: fmt.$i(net), sw: 'profit' }, { k: 'd', label: 'Deadweight loss', v: fmt.$i(0.8 * (q - qe) * (q - qe)), sw: 'dwl', em: Math.abs(q - qe) > 0.5 }]);
      note.set(q < qe - 0.5 ? '<b>Underproduction.</b> The next unit is worth more to society than it costs (MSB > MSC), yet it is not made. The hatched triangle is surplus left on the table.'
        : q > qe + 0.5 ? '<b>Overproduction.</b> The last units cost society more than they are worth (MSC > MSB). The hatched triangle is surplus destroyed.'
          : '<b>Allocative efficiency.</b> MSB = MSC: every unit worth its cost is made, and none that is not. Total surplus is as large as it can be.');
    }
    A.kick();
  };

  /* ============ Rival? Excludable? ============ */
  AP.figs.publicMatrix = host => {
    const F = ui.fig({ cls: 'tablefig' }); host.append(F.el);
    const Q = {
      '11': { n: 'Private good', d: 'One person\'s use leaves less for others, and sellers can keep non-payers out. Markets handle these well.', ex: ['A sandwich', 'Jeans', 'A haircut'] },
      '10': { n: 'Common resource', d: 'Rival, but open to all. Each user ignores the cost they impose on the rest, so it is overused: the tragedy of the commons.', ex: ['Ocean fish', 'A congested free road', 'Groundwater'] },
      '01': { n: 'Club good (artificially scarce)', d: 'Non-payers can be kept out even though one more user costs nothing. Charging a price above zero excludes people who would benefit.', ex: ['Streaming video', 'Software', 'An uncrowded toll road'] },
      '00': { n: 'Public good', d: 'Nobody can be excluded and one person\'s use takes nothing from another. People can free-ride, so private firms supply too little or none.', ex: ['National defence', 'A lighthouse', 'Street lighting'] },
    };
    const st = { r: 0, e: 0 };
    const grid = h('div', { class: 'pm' }), cells = {};
    grid.append(h('div'), h('div', { class: 'pm-h', text: 'Excludable' }), h('div', { class: 'pm-h', text: 'Non-excludable' }));
    for (const r of [1, 0]) {
      grid.append(h('div', { class: 'pm-h v', text: r ? 'Rival' : 'Non-rival' }));
      for (const e of [1, 0]) { const k = '' + r + e, b = h('button', { type: 'button', class: 'pm-c', onclick: () => set(r, e) }, h('b', { text: Q[k].n }), h('span', { text: Q[k].ex.join(' · ') })); cells[k] = b; grid.append(b); }
    }
    F.stage.append(grid);
    const note = ui.note(); F.out.append(note.el);
    const tr = ui.toggle('Rival: my use leaves less for you', false, v => set(v ? 1 : 0, st.e)), te = ui.toggle('Excludable: non-payers can be kept out', false, v => set(st.r, v ? 1 : 0));
    const goods = [['Cable TV', 0, 1], ['Wild salmon', 1, 0], ['A pizza', 1, 1], ['Flood levee', 0, 0], ['City park at rush hour', 1, 0], ['Fireworks display', 0, 0]];
    F.ctl.append(ui.group('Two questions', tr.el, te.el), ui.group('Try a good', h('div', { class: 'evs' }, goods.map(g => ui.btn(g[0], () => set(g[1], g[2]), 'ev')))));
    function set(r, e) {
      st.r = r; st.e = e; tr.set(!!r, true); te.set(!!e, true);
      for (const k in cells) cells[k].classList.toggle('on', k === '' + r + e);
      const q = Q['' + r + e]; note.set(`<b>${q.n}.</b> ${q.d}`);
    }
    set(0, 0);
  };

  /* ============ Demand for a public good: add marginal benefits vertically ============ */
  AP.figs.publicSum = host => {
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { xmax: 100, ymax: 100, xl: 'Quantity of the public good', yl: 'Marginal benefit, cost', xt: [20, 40, 60, 80], yt: [25, 50, 75] });
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const A = new AP.Anim({ a: 30, b: 45, c: 30 }, draw);
    const s = (key, label, min, max) => ui.slider(label, { min, max, val: A.t[key], fmt: v => '$' + v }, v => A.set({ [key]: v })).el;
    F.ctl.append(ui.group('Willingness to pay for the first unit', s('a', 'Resident A', 5, 50), s('b', 'Resident B', 5, 50)), ui.group('Cost', s('c', 'Marginal cost per unit', 5, 60)));
    function draw(st) {
      const f = k => q => Math.max(0, k * (1 - q / 80)), sum = st.a + st.b;
      const opt = q0 => (q0 <= st.c ? 0 : 80 * (1 - st.c / q0));
      const q = opt(sum), qa = opt(st.a), qb = opt(st.b);
      P.begin();
      P.area('net', [[0, sum], [q, st.c], [0, st.c]], { k: 'profit', op: q > 0.5 ? 1 : 0 });
      P.fn('A', f(st.a), 0, 80, { cls: 'c-alt', label: 'MB_A', n: 2 });
      P.fn('B', f(st.b), 0, 80, { cls: 'c-alt2', label: 'MB_B', n: 2 });
      P.fn('S', f(sum), 0, 80, { cls: 'c-main', label: 'MSB = MB_A + MB_B', n: 2, at: 'a', ldy: -6 });
      P.line('C', 0, st.c, 100, st.c, { cls: 'c-main' }); P.text('Cl', 100, st.c, 'MC', { dx: 6, dy: 4, cls: 'cl' });
      if (q > 0.5) P.guide('g', q, st.c, { x: 'Q*', h: false });
      const qm = Math.max(qa, qb);
      if (qm > 0.5 && q - qm > 2) P.guide('gp', qm, st.c, { cls: 'faint', dotCls: 'hollow', x: 'Q_{alone}', h: false });
      P.end();
      RO.set([{ k: 's', label: 'Efficient quantity (MSB = MC)', v: fmt.n(q), em: true }, { k: 'a', label: 'A would buy acting alone', v: fmt.n(qa) }, { k: 'b', label: 'B would buy acting alone', v: fmt.n(qb) },
        { k: 'n', label: 'Net benefit at the efficient quantity', v: fmt.$i(q * (sum - st.c) / 2), sw: 'profit' }]);
      note.set('Everyone consumes the <b>same</b> units of a public good, so society\'s benefit from each unit is the <b>vertical</b> sum of individual marginal benefits. ' +
        (q > qm + 1 ? 'Acting alone, each resident weighs only their own benefit and hopes the other pays, so the market stops well short of Q*. That gap is the free-rider problem, and the reason governments fund public goods from taxes.' : 'Here one resident values it enough to buy nearly the efficient amount alone.'));
    }
    A.kick();
  };

  /* ============ Lorenz curve and Gini coefficient ============ */
  AP.figs.lorenz = host => {
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { xmax: 100, ymax: 100, xl: 'Cumulative % of households', yl: 'Cumulative % of income', xt: [20, 40, 60, 80, 100], yt: [20, 40, 60, 80, 100] });
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const presets = { eq: [20, 40, 60, 80], typ: [3, 11, 25, 48], hi: [1, 4, 11, 26] };
    // Average tax rate as a function of income relative to the mean (x = 1), so equal incomes are always taxed equally.
    const rate = { prog: x => Math.min(0.5, 0.16 * x), prop: () => 0.2, reg: x => Math.min(0.4, 0.2 / Math.max(x, 1e-6)) };
    const A = new AP.Anim({ c1: 3, c2: 11, c3: 25, c4: 48, prog: 0, prop: 0, reg: 0, tr: 0 }, draw);
    const go = k => A.set({ c1: presets[k][0], c2: presets[k][1], c3: presets[k][2], c4: presets[k][3] }, { tau: 0.3 });
    const tax = ui.seg([['none', 'No tax'], ['prog', 'Progressive'], ['prop', 'Proportional'], ['reg', 'Regressive']], 'none', v => A.set({ prog: v === 'prog' ? 1 : 0, prop: v === 'prop' ? 1 : 0, reg: v === 'reg' ? 1 : 0 }, { tau: 0.3 }), 'Tax structure');
    tax.el.classList.add('wrap');
    const trn = ui.toggle('Pay the revenue back as equal transfers', false, v => A.set({ tr: v ? 1 : 0 }, { tau: 0.3 }));
    F.ctl.append(ui.group('Starting distribution', h('div', { class: 'evs' }, ui.btn('Perfect equality', () => go('eq'), 'ev'), ui.btn('Moderate inequality', () => go('typ'), 'ev'), ui.btn('Extreme inequality', () => go('hi'), 'ev')),
      h('p', { class: 'fine', text: 'Or drag the four points on the curve.' })), ui.group('Tax system', tax.el, trn.el));
    const drags = [1, 2, 3, 4].map(i => (ph, p) => {
      if (ph !== 'move') return;
      const c = [0, A.t.c1, A.t.c2, A.t.c3, A.t.c4, 100];
      let lo = 2 * c[i - 1] - (i >= 2 ? c[i - 2] : c[i - 1]), hi = (c[i - 1] + c[i + 1]) / 2;
      if (i <= 3) lo = Math.max(lo, 2 * c[i + 1] - c[i + 2]);
      A.set({ ['c' + i]: clamp(Math.round(p[1]), Math.max(0, Math.ceil(lo)), Math.floor(hi)) });
    });
    function draw(s) {
      const c = [0, s.c1, s.c2, s.c3, s.c4, 100], sh = c.slice(1).map((v, i) => v - c[i]);
      const rs = sh.map(v => { const x = v / 20; return s.prog * rate.prog(x) + s.prop * rate.prop(x) + s.reg * rate.reg(x); });
      const rev = sh.reduce((a, v, i) => a + v * rs[i], 0);
      const post = sh.map((v, i) => v * (1 - rs[i]) + s.tr * rev / 5).sort((a, b) => a - b), L1 = E.lorenz(sh), L2 = E.lorenz(post);
      const taxed = s.prog + s.prop + s.reg > 0.02;
      P.begin();
      P.area('gap', c.map((v, i) => [i * 20, v]).concat([[0, 0]]), { k: 'cs' });
      P.line('eq', 0, 0, 100, 100, { cls: 'c-shift' }); P.text('eql', 62, 62, 'line of equality', { dx: -8, dy: -6, anchor: 'end', cls: 'bl' });
      P.path('lz', c.map((v, i) => (i ? 'L' : 'M') + P.X(i * 20).toFixed(1) + ' ' + P.Y(v).toFixed(1)).join(''), 'ln c-main');
      if (taxed) P.path('lz2', L2.cum.map((v, i) => (i ? 'L' : 'M') + P.X(i * 20).toFixed(1) + ' ' + P.Y(v * 100).toFixed(1)).join(''), 'ln c-alt');
      if (taxed) P.text('l2', 80, L2.cum[4] * 100, 'after tax', { dx: -8, dy: -7, anchor: 'end', cls: 'cl' });
      P.text('l1', 80, c[4], 'Lorenz curve', { dx: 8, dy: 12, cls: 'cl' });
      for (let i = 1; i <= 4; i++) P.handle('h' + i, i * 20, c[i], { cls: 'ns' }, drags[i - 1]);
      P.end();
      RO.set([{ k: 'g', label: 'Gini coefficient', v: fmt.n(L1.gini, 2), sw: 'cs', em: true }, { k: 'g2', label: 'Gini after tax' + (s.tr > 0.5 ? ' and transfers' : ''), v: fmt.n(L2.gini, 2), hide: !taxed },
        { k: 'b', label: 'Income share, poorest 20%', v: fmt.n(sh[0], 0) + '%' }, { k: 't', label: 'Income share, richest 20%', v: fmt.n(sh[4], 0) + '%' }]);
      const d = L2.gini - L1.gini;
      note.set(!taxed ? 'The further the Lorenz curve sags below the diagonal, the more unequal the distribution. Gini = shaded area ÷ the whole triangle under the diagonal: 0 is perfect equality, 1 is one household holding everything.'
        : Math.abs(d) < 0.004 ? 'Every household gives up the same share of its income, so after-tax shares, the Lorenz curve and the Gini are unchanged.'
          : d < 0 ? 'After-tax income is spread more evenly: the curve moves toward the diagonal and the Gini falls.'
            : 'A regressive tax takes a larger share from lower incomes. The curve sags further and the Gini rises.');
    }
    A.kick();
  };
})();
