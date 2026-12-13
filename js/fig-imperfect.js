// Imperfect competition: market structures, monopoly, price discrimination, game theory.
(function () {
  'use strict';
  const { h, ui, fmt, clamp, sub } = AP, E = AP.econ;

  /* ============ The four market structures ============ */
  AP.figs.structures = host => {
    const F = ui.fig(); host.append(F.el);
    const data = [
      { n: 'Perfect competition', th: 0, rows: ['Very many', 'Identical', 'None', 'None: price taker', 'Zero', 'Yes: P = MC = min ATC', 'Wheat, soybeans'] },
      { n: 'Monopolistic competition', th: 14, rows: ['Many', 'Differentiated', 'Low', 'A little', 'Zero', 'No: P > MC, excess capacity', 'Restaurants, salons, clothing'] },
      { n: 'Oligopoly', th: 30, rows: ['A few, interdependent', 'Identical or differentiated', 'High', 'Substantial', 'Possible', 'No: P > MC', 'Airlines, mobile carriers, cars'] },
      { n: 'Monopoly', th: 42, rows: ['One', 'Unique, no close substitutes', 'Blocked', 'The most: price maker', 'Possible', 'No: P > MC, deadweight loss', 'Local water utility, patented drug'] },
    ];
    const heads = ['Number of firms', 'Product', 'Barriers to entry', 'Control over price', 'Long-run economic profit', 'Efficient?', 'Examples'];
    const P = new AP.Plot(F.stage, { h: 300, xl: 'Quantity', yl: 'Price', aria: 'Demand curve facing one firm' });
    const A = new AP.Anim({ th: 0 }, s => {
      const r = s.th * Math.PI / 180;
      P.begin();
      P.ray('D', 45, 55, Math.cos(r), -Math.sin(r), { cls: 'c-main', label: s.th < 1 ? 'D = MR' : 'D' });
      // MR shares the demand curve's price intercept and falls twice as fast
      if (s.th >= 1) P.ray('MR', 0, 55 + 45 * Math.tan(r), 1, -2 * Math.tan(r), { cls: 'c-alt', label: 'MR', op: clamp(s.th / 8, 0, 1) });
      P.text('cap', 100, 100, 'demand facing one firm', { anchor: 'end', dy: 4, cls: 'bl' });
      P.end();
    });
    const pick = h('div', { class: 'spec' }), dl = h('dl', { class: 'kv' });
    const btns = data.map((d, i) => h('button', { type: 'button', class: 'spec-b', onclick: () => sel(i) }, h('i', { class: 'tg-c' }), h('span', { text: d.n })));
    pick.append(h('span', { class: 'cap', text: 'More competition' }), h('div', { class: 'spec-row' }, btns), h('span', { class: 'cap r', text: 'More market power' }));
    F.stage.prepend(pick); F.ctl.append(dl);
    function sel(i) {
      btns.forEach((b, j) => b.setAttribute('aria-pressed', i === j ? 'true' : 'false'));
      dl.textContent = '';
      heads.forEach((t, j) => dl.append(h('dt', { text: t }), h('dd', { text: data[i].rows[j] })));
      if (!AP.reduced) dl.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 260 });
      A.set({ th: data[i].th }, { tau: 0.22 });
    }
    sel(0);
  };

  /* ============ Why marginal revenue is below price ============ */
  AP.figs.mrEffect = host => {
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { xmax: 100, ymax: 100, xl: 'Quantity', yl: 'Price', xt: [25, 50, 75], yt: [25, 50, 75] });
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const A = new AP.Anim({ q: 20 }, draw), step = 10;
    const sl = ui.slider('Quantity sold now', { min: 5, max: 80, step: 5, val: 20 }, v => A.set({ q: v }));
    F.ctl.append(ui.group('Sell ten more', sl.el), h('p', { class: 'fine', text: 'To sell ten more units a single-price seller must cut the price on every unit, including the ones it was already selling.' }));
    const drag = (ph, p) => { if (ph === 'move') { const v = clamp(Math.round(p[0] / 5) * 5, 5, 80); A.set({ q: v }); sl.set(v); } };
    function draw(s) {
      const q = s.q, p1 = 100 - q, p2 = p1 - step, gain = p2 * step, loss = step * q;
      P.begin();
      P.area('gain', [[q, 0], [q + step, 0], [q + step, p2], [q, p2]], { k: 'profit' });
      P.area('loss', [[0, p2], [q, p2], [q, p1], [0, p1]], { k: 'loss' });
      P.line('D', 0, 100, 100, 0, { cls: 'c-main' }); P.text('Dl', 100, 0, 'D', { dx: 6, dy: -7, cls: 'cl' });
      P.line('MR', 0, 100, 50, 0, { cls: 'c-alt' }); P.text('MRl', 50, 0, 'MR', { dx: 6, dy: -7, cls: 'cl' });
      P.guide('g1', q, p1, { x: 'Q_1', y: 'P_1' }); P.guide('g2', q + step, p2, { x: 'Q_2', y: 'P_2' });
      P.handle('h', q, p1, { cls: 'ew' }, drag);
      P.end();
      RO.set([{ k: 'g', label: 'Output effect: revenue from 10 new units', v: '+' + fmt.$i(gain), sw: 'profit' }, { k: 'l', label: 'Price effect: discount on old units', v: '−' + fmt.$i(loss), sw: 'loss' },
        { k: 'd', label: 'Change in total revenue', v: fmt.$i(gain - loss) }, { k: 'mr', label: 'Average marginal revenue of these 10 units', v: fmt.$((gain - loss) / step), em: true }, { k: 'p', label: 'New price', v: fmt.$(p2) }]);
      note.set(gain > loss ? 'The new sales outweigh the discount, so MR is positive, but it is still below the price because of the red rectangle. Demand is elastic here.'
        : gain === loss ? 'Gain and loss cancel: revenue is the same before and after, so it peaked in between, at the midpoint of demand where MR = 0 and demand is unit elastic.'
          : 'The discount on existing units outweighs the new sales. MR is negative: total revenue falls. A monopolist never operates on this inelastic stretch.');
    }
    A.kick();
  };

  /* ============ Monopoly / monopolistic competition with stackable policies ============ */
  AP.figs.monopoly = (host, cfg) => {
    const L = new Set(cfg.layers || []), has = k => L.has(k), mc = !!cfg.monoComp;
    const init = Object.assign({ A: 90, B: 0.9, F: 400, m: 10, c2: 0.25, tax: 10, taxOn: 0, sub: 10, subOn: 0, lump: 300, lumpOn: 0, ceil: 45, ceilOn: 0, ppd: 0, areas: 1, eff: mc ? 0 : 1, el: 0 }, cfg.state);
    const F = ui.fig({ cls: cfg.lab ? 'lab' : '' }); host.append(F.el);
    const P = new AP.Plot(F.stage, { mr: 52, xmax: 100, ymax: 100, xl: 'Quantity', yl: 'Price, cost', xt: [25, 50, 75], yt: [25, 50, 75] });
    let focus = null;
    const RO = ui.readout(k => { focus = k; A.kick(); }), note = ui.note(); F.out.append(RO.el, note.el);
    const A = new AP.Anim(init, draw), C = {};
    function apply(o, opt) { A.set(o, opt); for (const k in o) if (C[k]) C[k](o[k]); }
    const sl = (key, label, min, max, f, step) => { const s = ui.slider(label, { min, max, step: step || 1, val: init[key], fmt: f || (v => '$' + v) }, v => A.set({ [key]: v })); C[key] = v => s.set(Math.round(v / (step || 1)) * (step || 1)); return s.el; };
    const ly = (key, label, kids, sw) => { const l = ui.layer(label, init[key] > 0.5, v => { A.set({ [key]: v ? 1 : 0 }); if (key === 'ppd' && v) apply({ ceilOn: 0 }); if (key === 'ceilOn' && v) apply({ ppd: 0 }); }, kids, { sw }); C[key] = v => l.set(v > 0.5, true); return l.el; };
    const tg = (key, label) => { const t = ui.toggle(label, init[key] > 0.5, v => A.set({ [key]: v ? 1 : 0 })); C[key] = v => t.set(v > 0.5, true); return t.el; };
    const free = () => E.monopoly(Object.assign({}, A.t, { ceilOn: 0, ppd: 0 }));

    const g1 = [];
    if (has('demand')) g1.push(sl('A', 'Shift demand', 40, 100, v => fmt.sgn(v - 90)));
    if (has('slope')) g1.push(sl('B', 'Demand slope', 0.5, 1.5, v => (v < 0.9 ? 'flatter' : v > 0.9 ? 'steeper' : 'baseline'), 0.1));
    if (g1.length) F.ctl.append(ui.group('Demand', g1));
    const g2 = [];
    if (has('fixed')) g2.push(sl('F', 'Fixed cost', 0, 1600, null, 50));
    if (has('mc')) g2.push(sl('m', 'Marginal cost level', 0, 40));
    if (has('mcSlope')) g2.push(sl('c2', 'How fast MC rises', 0, 0.5, v => (v === 0 ? 'flat' : v), 0.05));
    if (has('natural')) g2.push(h('div', { class: 'evs' },
      ui.btn('Ordinary costs', () => apply({ F: 400, m: 10, c2: 0.25 }, { tau: 0.3 }), 'ev'),
      ui.btn('Natural monopoly', () => apply({ F: 1200, m: 10, c2: 0 }, { tau: 0.3 }), 'ev')));
    if (g2.length) F.ctl.append(ui.group('Costs', g2));
    const g3 = [];
    if (has('ceiling')) g3.push(ly('ceilOn', 'Price ceiling (regulation)', [sl('ceil', 'Regulated price', 5, 95),
      h('div', { class: 'evs' },
        ui.btn('Socially optimal: P = MC', () => apply({ ceil: free().Pe, ceilOn: 1, ppd: 0 }, { tau: 0.3 }), 'ev'),
        ui.btn('Fair return: P = ATC', () => { const m = free(); if (isFinite(m.Pfr)) apply({ ceil: m.Pfr, ceilOn: 1, ppd: 0 }, { tau: 0.3 }); }, 'ev'))]));
    if (has('tax')) g3.push(ly('taxOn', 'Per-unit tax', sl('tax', 'Tax per unit', 0, 30), 'gov'));
    if (has('subsidy')) g3.push(ly('subOn', 'Per-unit subsidy', sl('sub', 'Subsidy per unit', 0, 40), 'sub'));
    if (has('lump')) g3.push(ly('lumpOn', 'Lump-sum tax', sl('lump', 'Tax, any output', 0, 1200, null, 50), 'gov'));
    if (g3.length) F.ctl.append(ui.group('Government', g3));
    if (has('ppd')) F.ctl.append(ui.group('Pricing', ly('ppd', 'Perfect price discrimination', h('p', { class: 'fine', text: 'Every buyer pays exactly what they are willing to pay.' }))));
    if (mc) F.ctl.append(ui.group('Long run', ui.btn('Let rivals enter or exit', () => apply({ A: E.monopoly(A.t).Alr }, { tau: 0.9 }), 'go')));
    const g5 = [];
    if (has('eff')) g5.push(tg('eff', 'Show efficient benchmark'));
    if (has('el')) g5.push(tg('el', 'Mark elastic and inelastic ranges'));
    g5.push(ui.btn('Reset', () => apply(init, { tau: 0.25 }), 'ghost'));
    F.ctl.append(h('div', { class: 'grp inl' }, g5));

    let a0 = 0;
    const dragD = (ph, p, p0) => { if (ph === 'start') a0 = A.t.A; else if (ph === 'move') apply({ A: clamp(a0 + (p[1] - p0[1]) + (p[0] - p0[0]) * A.t.B, 40, 100) }); };
    const dragC = (ph, p) => { if (ph === 'move') apply({ ceil: clamp(Math.round(p[1]), 5, 95) }); };

    function draw(s) {
      const m = E.monopoly(s), q = m.q, Pr = m.P, fo = k => (!focus ? 1 : focus === k ? 1.6 : 0.3), ar = s.areas;
      const qx = m.A / m.B, atc = q > 0.01 ? m.ATC(q) : 0, disc = s.ppd;
      P.begin();
      if (q > 0.05) {
        P.area('cs', [[0, m.A], [q, m.D(q)], [q, Pr], [0, Pr]], { k: 'cs', op: ar * (1 - disc) * fo('cs') });
        P.area('pi', [[0, atc], [q, atc], [q, Pr], [0, Pr]], { k: Pr >= atc ? 'profit' : 'loss', op: ar * (1 - disc) * fo(Pr >= atc ? 'profit' : 'loss') });
        if (disc > 0.02) P.area('pid', [[0, m.A], [q, m.D(q)], [q, atc], [0, atc]], { k: 'profit', op: ar * disc * fo('profit') });
      }
      if (s.eff > 0.5 && m.DWL > 0.5) P.area('dwl', [[q, m.D(q)], [m.qe, m.Pe], [q, m.MCs(q)]], { k: 'dwl', op: fo('dwl') });
      const dl = P.fn('D', m.D, 0, 100, { cls: 'c-main', label: disc > 0.5 ? 'D = MR' : mc ? 'D = AR' : 'D', n: 2 });
      if (has('demand') || cfg.lab) P.grab('D~g', [[0, m.A], [qx, 0]], { target: 'D' }, dragD);
      if (m.pin) {   // under a binding ceiling MR is flat at the regulated price out to the quantity demanded, then drops to the old MR
        const qc = (m.A - Pr) / m.B;
        P.fn('MR0', m.MR, 0, qc, { cls: 'ghost', n: 2 });
        P.fn('MR', m.MR, qc, 100, { cls: 'c-alt', label: 'MR', n: 2 });
        P.line('MRj', qc, Pr, qc, Math.max(0, m.MR(qc)), { cls: 'c-shift' });
      } else P.fn('MR', m.MR, 0, 100, { cls: 'c-alt', label: 'MR', n: 2, op: 1 - disc });
      if (Math.abs(m.m - s.m) > 0.3) P.fn('MC0', m.MCs, 0, 100, { cls: 'ghost', n: 2 });
      P.fn('MC', m.MC, 0, 100, { cls: 'c-main', label: Math.abs(m.m - s.m) > 0.3 ? (m.m > s.m ? 'MC_{tax}' : 'MC_{sub}') : 'MC', n: 2 });
      if (m.F > 1) P.fn('ATC', m.ATC, 1.5, 100, { cls: 'c-alt2', label: 'ATC', n: 90 });
      if (s.el > 0.5) {
        P.text('el1', m.qUnit / 2, m.D(m.qUnit / 2), 'elastic', { dx: 9, dy: -4, cls: 'bl' });
        P.text('el2', m.qUnit * 1.5, m.D(m.qUnit * 1.5), 'inelastic', { dx: 9, dy: -4, cls: 'bl' });
        P.dot('el0', m.qUnit, m.D(m.qUnit), { cls: 'hollow', r: 3 });
      }
      if (s.eff > 0.5 && Math.abs(q - m.qe) > 0.6) P.guide('ge', m.qe, m.Pe, { cls: 'faint', x: 'Q_{so}', y: 'P_{so}', dotCls: 'hollow' });
      if (s.ceilOn > 0.02) { P.hline('ceil', s.ceil, { cls: 'rule', label: m.pin ? 'Regulated price = MR up to demand' : 'Regulated price', op: s.ceilOn, lx: 96 }); P.handle('ceil~h', 100, s.ceil, { cls: 'ns', op: s.ceilOn }, dragC); }
      if (q > 0.05) {
        const nm = m.pin ? '_r' : mc ? '' : '_m';
        P.guide('g', q, Pr, { x: 'Q' + nm, y: disc > 0.5 ? null : 'P' + nm });
        if (!m.pin) P.dot('mm', q, m.MC(q), { cls: 'hollow' });
        if (m.F > 1 && Math.abs(Pr - atc) > 2.5) P.guide('ga', q, atc, { y: 'ATC', v: false });
        if (m.shortage > 0.8) { P.guide('gx', q + m.shortage, Pr, { x: 'Q_d', h: false }); P.bracket('gap', q, q + m.shortage, Pr, 'Shortage', { dy: 12, below: true }); }
      }
      if (mc && isFinite(m.qMinATC) && m.qMinATC < 98) {
        P.guide('gc', m.qMinATC, m.ATC(m.qMinATC), { cls: 'faint', x: 'Q_{min ATC}', h: false, dotCls: 'hollow' });
        if (m.qMinATC - q > 3) P.bracket('xs', q, m.qMinATC, 7, 'Excess capacity', { dy: 0 });
      }
      P.end();
      const govOn = s.taxOn > 0.5 || s.subOn > 0.5 || s.lumpOn > 0.5;
      RO.set([{ k: 'p', label: disc > 0.5 ? 'Price of the last unit sold' : 'Price', v: fmt.$(Pr, 2) }, { k: 'q', label: 'Quantity', v: fmt.n(q) },
        { k: 'mr', label: 'MR = MC at', v: fmt.$(m.MC(q), 2), hide: m.pin },
        { k: 'atc', label: 'Average total cost', v: q > 0.01 ? fmt.$(atc, 2) : '–' },
        { k: 'pi', label: m.profit < -0.5 ? 'Economic loss' : 'Economic profit', v: fmt.$i(Math.abs(m.profit) < 0.5 ? 0 : m.profit), sw: m.profit < -0.5 ? 'loss' : 'profit', em: true },
        { k: 'cs', label: 'Consumer surplus', v: fmt.$i(m.CS), sw: 'cs' },
        { k: 'gov', label: 'Net government revenue', v: fmt.$i(m.gov), hide: !govOn },
        { k: 'qe', label: 'Efficient quantity (P = MC)', v: fmt.n(m.qe), hide: !(s.eff > 0.5) },
        { k: 'dwl', label: 'Deadweight loss', v: fmt.$i(m.DWL), sw: 'dwl', em: m.DWL > 0.5, hide: !(s.eff > 0.5) }]);
      let t;
      const eff = m.DWL < 0.5, noTax = E.monopoly(Object.assign({}, s, { taxOn: 0 })), noSub = E.monopoly(Object.assign({}, s, { subOn: 0 }));
      if (disc > 0.5) t = 'With a separate price for every buyer, MR is the demand curve itself and the firm sells until the last buyer pays just its marginal cost. Every dollar of consumer surplus becomes profit.' + (eff ? ' Output is efficient: no deadweight loss.' : '');
      else if (m.pin) {
        t = m.shortage > 0.8 ? 'At this price marginal cost rises above the ceiling before everyone is served, so the firm stops short and a shortage appears.' + (Math.abs(Pr - m.Pfr) < 0.6 ? ' Fair-return pricing is meant for a natural monopoly, where ATC is still falling.' : '')
          : eff ? 'Regulated at P = MC: the efficient quantity, no deadweight loss.' + (m.profit < -0.5 ? ' But price is below ATC, so the firm loses money and would need a lump-sum subsidy to stay.' : '')
            : Math.abs(m.profit) < 2 ? 'Regulated at P = ATC: the firm breaks even with a normal profit. Output is higher than unregulated but still short of efficient, so some deadweight loss remains.'
              : 'Under the ceiling the firm cannot raise price by cutting output, so MR is flat at the regulated price and it produces more than it would unregulated.';
      } else if (mc) {
        t = m.profit > 2 ? 'Short-run profit. Rivals notice, enter with their own variety and pull customers away: this firm\'s demand shifts left.'
          : m.profit < -2 ? 'Short-run loss. Some firms leave, and their customers shift to the survivors: demand moves right.'
            : 'Long-run equilibrium: demand is tangent to ATC, so P = ATC and economic profit is zero. Yet P > MC and the firm produces less than the output that minimises ATC: <b>excess capacity</b>.';
      } else t = (m.profit >= 0 ? 'The monopolist picks the quantity where MR = MC, then charges the price on the demand curve above it.' : 'Even a monopoly can lose money if ATC lies above demand at the best output.')
        + (s.eff > 0.5 ? ' Because P > MC, units worth more than they cost go unmade.' : '');
      if (s.lumpOn > 0.5 && has('lump') && disc < 0.5) t += ' The lump-sum tax raises ATC only: price and quantity do not move, profit shrinks.';
      if (s.taxOn > 0.5 && has('tax')) t += ' A per-unit tax raises MC.' + (q < noTax.q - 0.05 ? ' Output falls, moving further from the efficient quantity.' : ' Here the regulated price still pins output, so quantity does not change.');
      if (s.subOn > 0.5 && has('subsidy')) t += ' A per-unit subsidy lowers MC.' + (q > noSub.q + 0.05 ? (q > m.qe + 0.3 ? ' Output rises past the efficient quantity: this subsidy is too large.' : ' Output rises toward the efficient quantity.') : '');
      note.set(t);
    }
    A.kick();
  };

  /* ============ Price discrimination by tiers ============ */
  AP.figs.pdTiers = host => {
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { xmax: 100, ymax: 100, xl: 'Quantity', yl: 'Price', xt: [25, 50, 75], yt: [25, 50, 75] });
    const RO = ui.readout(k => { focus = k; A.kick(); }), note = ui.note(); F.out.append(RO.el, note.el);
    let focus = null, perfect = false, tiers = 1;
    const c = 20, Qc = 80, D = q => 100 - q;
    const A = new AP.Anim({ n: 1 }, draw);
    const sl = ui.slider('Number of prices', { min: 1, max: 12, val: 1 }, v => { tiers = v; if (!perfect) A.set({ n: v }, { tau: 0.2 }); });
    const tg = ui.toggle('A different price for every buyer', false, v => { perfect = v; A.set({ n: v ? 70 : tiers }, { tau: 0.5 }); });
    F.ctl.append(ui.group('Pricing scheme', sl.el, tg.el), h('p', { class: 'fine', text: 'Constant marginal cost of $20. Each price is set to maximise profit given the number of tiers.' }));
    function draw(s) {
      const n = s.n, K = Math.ceil(n - 1e-9), qs = [0];
      for (let k = 1; k <= K; k++) qs.push(Math.min(k, n) * Qc / (n + 1));
      let pi = 0, cs = 0, dp = '', dc = '';
      const X = v => Math.round(P.X(v) * 10) / 10, Y = v => Math.round(P.Y(v) * 10) / 10;
      for (let k = 1; k <= K; k++) {
        const a = qs[k - 1], b = qs[k], p = D(b);
        pi += (p - c) * (b - a); cs += 0.5 * (b - a) * (D(a) - p);
        dp += `M${X(a)} ${Y(c)}H${X(b)}V${Y(p)}H${X(a)}Z`; dc += `M${X(a)} ${Y(p)}H${X(b)}L${X(a)} ${Y(D(a))}Z`;
      }
      let qn = qs[K], dwl = 0.5 * (Qc - qn) * (Qc - qn);
      const fo = k => (!focus ? 1 : focus === k ? 1.6 : 0.3);
      if (perfect && n > 69.5) {   // the limit of the staircase: every unit sold at its own demand price
        qn = Qc; dwl = 0; cs = 0; pi = 0.5 * Qc * (100 - c); dc = '';
        dp = `M${X(0)} ${Y(c)}H${X(Qc)}L${X(0)} ${Y(100)}Z`;
      }
      P.begin();
      P.path('pi', dp, 'ar a-profit', fo('profit'), 'area'); if (dc) P.path('cs', dc, 'ar a-cs', fo('cs'), 'area');
      if (dwl > 0.5) P.area('dwl', [[qn, D(qn)], [Qc, c], [qn, c]], { k: 'dwl', op: fo('dwl') });
      P.line('D', 0, 100, 100, 0, { cls: 'c-main' }); P.text('Dl', 100, 0, 'D', { dx: 6, dy: -7, cls: 'cl' });
      P.line('MC', 0, c, 100, c, { cls: 'c-main' }); P.text('MCl', 100, c, 'MC = ATC', { anchor: 'end', dy: -6, cls: 'cl' });
      P.guide('g', qn, D(qn), { x: 'Q', h: false });
      P.end();
      RO.set([{ k: 'q', label: 'Units sold', v: fmt.n(qn) }, { k: 'pi', label: 'Profit', v: fmt.$i(pi), sw: 'profit', em: true },
        { k: 'cs', label: 'Consumer surplus', v: fmt.$i(cs), sw: 'cs' }, { k: 'dwl', label: 'Deadweight loss', v: fmt.$i(dwl), sw: 'dwl' }]);
      note.set(n > 30 ? 'Perfect (first-degree) price discrimination: the staircase becomes the demand curve. Output is efficient, deadweight loss is zero, and the firm keeps the entire surplus.'
        : n < 1.5 ? 'One price for everyone: the ordinary monopoly outcome. Buyers who value the good above cost but below the price are turned away.'
          : 'Each extra tier lets the firm reach buyers it used to turn away without discounting the high-value sales. Profit climbs, deadweight loss shrinks, consumer surplus is squeezed.');
    }
    A.kick();
  };

  /* ============ Payoff matrix with best responses ============ */
  AP.figs.game = host => {
    const F = ui.fig({ cls: 'tablefig' }); host.append(F.el);
    const presets = [
      { t: 'Pricing dilemma', r: ['High price', 'Low price'], c: ['High price', 'Low price'], p: [[[50, 50], [10, 70]], [[70, 10], [30, 30]]] },
      { t: 'One dominant strategy', r: ['Advertise', 'Don\'t'], c: ['Advertise', 'Don\'t'], p: [[[40, 30], [60, 20]], [[30, 10], [50, 40]]] },
      { t: 'Two equilibria', r: ['Standard X', 'Standard Y'], c: ['Standard X', 'Standard Y'], p: [[[60, 40], [10, 10]], [[10, 10], [40, 60]]] },
      { t: 'No equilibrium in pure strategies', r: ['Left', 'Right'], c: ['Left', 'Right'], p: [[[20, -20], [-20, 20]], [[-20, 20], [20, -20]]] },
    ];
    let g = JSON.parse(JSON.stringify(presets[0]));
    const grid = h('div', { class: 'gm' }), out = ui.note();
    F.stage.append(grid); F.out.append(out.el);
    const sg = ui.seg(presets.map((p, i) => [i, p.t]), 0, i => { g = JSON.parse(JSON.stringify(presets[i])); build(); }, 'Example game');
    sg.el.classList.add('wrap');
    F.ctl.append(ui.group('Example games', sg.el), h('p', { class: 'fine', text: 'Edit any payoff. In each cell the first number is Firm A\'s payoff, the second is Firm B\'s. A ring marks a best response.' }));
    let cells;
    function build() {
      grid.textContent = ''; cells = [[], []];
      grid.append(h('div', { class: 'gm-x' }), h('div', { class: 'gm-top', text: 'Firm B' }),
        h('div', { class: 'gm-x' }), h('div', { class: 'gm-ch', text: g.c[0] }), h('div', { class: 'gm-ch', text: g.c[1] }));
      for (let i = 0; i < 2; i++) {
        grid.append(h('div', { class: 'gm-rh' }, i === 0 ? h('span', { class: 'gm-side', text: 'Firm A' }) : null, h('span', { text: g.r[i] })));
        for (let j = 0; j < 2; j++) {
          const mk = w => { const inp = h('input', { type: 'number', step: 5, value: g.p[i][j][w], id: `gm${i}${j}${w}`, 'aria-label': `Firm ${w ? 'B' : 'A'} payoff when A plays ${g.r[i]} and B plays ${g.c[j]}` }); inp.addEventListener('input', () => { g.p[i][j][w] = +inp.value || 0; solve(); }); return h('span', { class: 'gm-p ' + (w ? 'pb' : 'pa') }, inp); };
          const a = mk(0), b = mk(1), cell = h('div', { class: 'gm-c' }, a, h('i', { class: 'gm-sep' }), b);
          cells[i][j] = { cell, a, b }; grid.append(cell);
        }
      }
      solve();
    }
    function solve() {
      const p = g.p, brA = [[], []], brB = [[], []];
      for (let j = 0; j < 2; j++) { const mx = Math.max(p[0][j][0], p[1][j][0]); for (let i = 0; i < 2; i++) brA[i][j] = p[i][j][0] === mx; }
      for (let i = 0; i < 2; i++) { const mx = Math.max(p[i][0][1], p[i][1][1]); for (let j = 0; j < 2; j++) brB[i][j] = p[i][j][1] === mx; }
      const nash = [];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const c = cells[i][j]; c.a.classList.toggle('br', brA[i][j]); c.b.classList.toggle('br', brB[i][j]);
        const n = brA[i][j] && brB[i][j]; c.cell.classList.toggle('nash', n); if (n) nash.push([i, j]);
      }
      const strict = (rowP, w) => { // dominant strategy index for player w, or -1
        for (let k = 0; k < 2; k++) { const o = 1 - k; if (w === 0 ? (p[k][0][0] > p[o][0][0] && p[k][1][0] > p[o][1][0]) : (p[0][k][1] > p[0][o][1] && p[1][k][1] > p[1][o][1])) return k; }
        return -1;
      };
      const dA = strict(null, 0), dB = strict(null, 1);
      let t = `<b>Firm A:</b> ${dA >= 0 ? `dominant strategy is ${g.r[dA]}, the better reply whatever B does` : 'no dominant strategy; its best reply depends on B'}. ` +
        `<b>Firm B:</b> ${dB >= 0 ? `dominant strategy is ${g.c[dB]}` : 'no dominant strategy'}. `;
      if (!nash.length) t += 'No cell has both rings, so there is no Nash equilibrium in pure strategies: someone always wants to switch.';
      else {
        t += `<b>Nash equilibrium:</b> ${nash.map(([i, j]) => `(${g.r[i]}, ${g.c[j]}) paying ${p[i][j][0]} and ${p[i][j][1]}`).join(' or ')}. Neither firm gains by changing its move alone.`;
        let best = null;
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (!best || p[i][j][0] + p[i][j][1] > best.s) best = { i, j, s: p[i][j][0] + p[i][j][1] };
        const isN = nash.some(([i, j]) => i === best.i && j === best.j);
        if (nash.length === 1 && !isN && p[best.i][best.j][0] > p[nash[0][0]][nash[0][1]][0] && p[best.i][best.j][1] > p[nash[0][0]][nash[0][1]][1])
          t += ` Both would earn more at (${g.r[best.i]}, ${g.c[best.j]}), which is what a cartel aims for, but each has an incentive to cheat on that deal.`;
      }
      out.set(t);
    }
    build();
  };
})();
