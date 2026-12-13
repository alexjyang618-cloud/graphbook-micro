// Production, cost and perfect-competition figures.
(function () {
  'use strict';
  const { h, ui, fmt, clamp, sub } = AP, E = AP.econ;
  const costOf = o => E.pc(Object.assign({ A: 0, N: 100, k: 0, F: 100, vc: 0, tax: 0, taxOn: 0, sub: 0, subOn: 0, lump: 0, lumpOn: 0, priceMode: 1, P: 0 }, o));

  /* ============ Production function: total, marginal and average product ============ */
  AP.figs.prod = host => {
    const F = ui.fig(); host.append(F.el);
    const P1 = new AP.Plot(F.stage, { h: 250, xmax: 12, ymax: 230, xl: 'Workers', yl: 'Total product', xt: [2, 4, 6, 8, 10, 12] });
    const P2 = new AP.Plot(F.stage, { h: 250, xmax: 12, ymax: 36, xl: 'Workers', yl: 'Output per worker', xt: [2, 4, 6, 8, 10, 12] });
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const TP = L => 6 * L * L - 0.4 * L * L * L, MP = L => 12 * L - 1.2 * L * L, APr = L => 6 * L - 0.4 * L * L;
    const A = new AP.Anim({ L: 3 }, draw);
    const sl = ui.slider('Workers hired', { min: 0.5, max: 11.5, step: 0.5, val: 3 }, v => A.set({ L: v }));
    F.ctl.append(ui.group('Variable input', sl.el), h('p', { class: 'fine', text: 'Capital is fixed. Drag the point or the slider to add workers.' }));
    const drag = (ph, p) => { if (ph === 'move') { const v = clamp(Math.round(p[0] * 2) / 2, 0.5, 11.5); A.set({ L: v }); sl.set(v); } };
    function draw(s) {
      const L = s.L;
      P1.begin();
      P1.fn('tp', TP, 0, 12, { cls: 'c-main', label: 'TP' });
      P1.guide('g', L, TP(L), { x: 'L', y: 'TP' });
      P1.line('v5', 5, 0, 5, 230, { cls: 'rule faintline' }); P1.line('v10', 10, 0, 10, 230, { cls: 'rule faintline' });
      P1.text('s1', 2.5, 230, 'increasing returns', { anchor: 'middle', dy: 8, cls: 'bl' });
      P1.text('s2', 7.5, 230, 'diminishing returns', { anchor: 'middle', dy: 8, cls: 'bl' });
      P1.text('s3', 11, 230, 'negative', { anchor: 'middle', dy: 8, cls: 'bl' });
      P1.handle('h', L, TP(L), { cls: 'ew' }, drag);
      P1.end();
      P2.begin();
      P2.fn('mp', MP, 0, 12, { cls: 'c-main', label: 'MP' });
      P2.fn('ap', APr, 0, 12, { cls: 'c-alt', label: 'AP' });
      P2.line('v5', 5, 0, 5, 36, { cls: 'rule faintline' }); P2.line('v10', 10, 0, 10, 36, { cls: 'rule faintline' });
      P2.dot('x', 7.5, APr(7.5), { cls: 'hollow' });
      if (MP(L) > 0) P2.guide('gm', L, MP(L), { x: 'L', y: 'MP' });
      P2.guide('ga', L, APr(L), { y: 'AP', v: MP(L) <= 0 });
      P2.end();
      const st = L < 5 ? 0 : L < 10 ? 1 : 2;
      RO.set([{ k: 'l', label: 'Workers', v: fmt.n(L) }, { k: 'tp', label: 'Total product', v: fmt.n(TP(L), 0) },
        { k: 'mp', label: 'Marginal product of the last worker', v: fmt.n(MP(L)) }, { k: 'ap', label: 'Average product', v: fmt.n(APr(L)) },
        { k: 's', label: 'Stage', v: ['Increasing marginal returns', 'Diminishing marginal returns', 'Negative marginal returns'][st], em: true }]);
      note.set(['Early hires let workers specialise, so each one adds more than the last. TP gets steeper.',
        'The fixed capital is getting crowded. Each worker still adds output, but less than the one before: TP rises ever more slowly. ' + (MP(L) > APr(L) ? 'MP is still above AP, so AP is rising.' : 'MP is now below AP, pulling the average down.'),
        'Too many workers for the equipment: the last one gets in the way, MP is negative and TP falls.'][st]);
    }
    A.kick();
  };

  /* ============ Short-run cost curves ============ */
  AP.figs.costs = host => {
    const F = ui.fig(); host.append(F.el);
    const wrapU = h('div', { class: 'swap on' }), wrapT = h('div', { class: 'swap' });
    F.stage.append(wrapU, wrapT);
    const P = new AP.Plot(wrapU, { xmax: 15, ymax: 80, xl: 'Quantity', yl: 'Cost per unit', xt: [3, 6, 9, 12, 15], yt: [20, 40, 60, 80] });
    const T = new AP.Plot(wrapT, { xmax: 15, ymax: 900, xl: 'Quantity', yl: 'Total cost', xt: [3, 6, 9, 12, 15], yt: [300, 600, 900] });
    const RO = ui.readout(k => { foc = k; A.kick(); }), note = ui.note(); F.out.append(RO.el, note.el);
    let foc = null;
    const A = new AP.Anim({ q: 6, F: 100, vc: 0 }, draw);
    const view = ui.seg([['u', 'Per-unit curves'], ['t', 'Total curves']], 'u', v => { wrapU.classList.toggle('on', v === 'u'); wrapT.classList.toggle('on', v === 't'); }, 'View');
    const sq = ui.slider('Output', { min: 1, max: 14, step: 0.5, val: 6 }, v => A.set({ q: v }));
    F.ctl.append(ui.group('View', view.el), ui.group('Firm', sq.el,
      ui.slider('Fixed cost', { min: 0, max: 240, step: 10, val: 100, fmt: v => '$' + v }, v => A.set({ F: v })).el,
      ui.slider('Variable cost per unit (input prices)', { min: -6, max: 20, step: 1, val: 0, fmt: fmt.sgn }, v => A.set({ vc: v })).el));
    const drag = (ph, p) => { if (ph === 'move') { const v = clamp(Math.round(p[0] * 2) / 2, 1, 14); A.set({ q: v }); sq.set(v); } };
    function draw(s) {
      const m = costOf({ F: s.F, vc: s.vc }), q = s.q, TVC = x => m.AVC(x) * x, TC = x => s.F + TVC(x);
      P.begin();
      P.fn('mc', m.MC, 0.2, 15, { cls: 'c-main', label: 'MC' });
      P.fn('atc', m.ATC, 0.4, 15, { cls: 'c-alt', label: 'ATC' });
      P.fn('avc', m.AVC, 0.2, 15, { cls: 'c-alt2', label: 'AVC' });
      if (s.F > 1) P.fn('afc', m.AFC, 0.4, 15, { cls: 'c-shift', label: 'AFC' });
      P.dot('m1', m.qA, m.minAVC, { cls: 'hollow' }); P.dot('m2', m.qT, m.minATC, { cls: 'hollow' });
      if (s.F > 1) P.area('gap', [[q - 0.12, m.AVC(q)], [q + 0.12, m.AVC(q)], [q + 0.12, m.ATC(q)], [q - 0.12, m.ATC(q)]], { k: 'gov', op: foc === 'gov' ? 1.6 : 1 });
      P.guide('g', q, m.ATC(q), { x: 'Q', h: false });
      P.dot('d1', q, m.MC(q)); P.dot('d2', q, m.AVC(q));
      P.handle('h', q, 0, { cls: 'ew' }, drag);
      P.end();
      T.begin();
      T.fn('tc', TC, 0, 15, { cls: 'c-main', label: 'TC' });
      T.fn('tvc', TVC, 0, 15, { cls: 'c-alt', label: 'TVC' });
      T.line('tfc', 0, s.F, 15, s.F, { cls: 'c-shift' }); T.text('tfcl', 15, s.F, 'TFC', { dx: 6, dy: 4, cls: 'cl' });
      T.area('gap', [[q - 0.12, TVC(q)], [q + 0.12, TVC(q)], [q + 0.12, TC(q)], [q - 0.12, TC(q)]], { k: 'gov' });
      T.guide('g', q, TC(q), { x: 'Q', h: false }); T.dot('d1', q, TVC(q));
      T.handle('h', q, 0, { cls: 'ew' }, drag);
      T.end();
      RO.set([{ k: 'tfc', label: 'Total fixed cost', v: fmt.$i(s.F) }, { k: 'tvc', label: 'Total variable cost', v: fmt.$i(TVC(q)) }, { k: 'tc', label: 'Total cost', v: fmt.$i(TC(q)) },
        { k: 'mc', label: 'Marginal cost', v: fmt.$(m.MC(q)) }, { k: 'atc', label: 'Average total cost', v: fmt.$(m.ATC(q)) }, { k: 'avc', label: 'Average variable cost', v: fmt.$(m.AVC(q)) },
        { k: 'afc', label: 'Average fixed cost (ATC − AVC)', v: fmt.$(s.F / q), sw: 'gov' }]);
      const mc = m.MC(q);
      note.set(mc < m.AVC(q) - 0.3 ? 'MC is below both averages, so producing one more unit pulls AVC and ATC <b>down</b>.'
        : mc < m.ATC(q) - 0.3 ? 'MC has passed AVC (so AVC is rising) but is still below ATC (so ATC is still falling).'
          : mc > m.ATC(q) + 0.3 ? 'MC is above both averages and drags them <b>up</b>. MC crossed each one at its minimum.'
            : 'MC equals ATC here: this is the lowest point on ATC.');
    }
    A.kick();
  };

  /* ============ From product to cost: a schedule you can reprice ============ */
  AP.figs.prodCost = host => {
    const F = ui.fig({ cls: 'tablefig' }); host.append(F.el);
    const TPs = [0, 5, 13, 23, 31, 37, 41, 43];
    const st = { w: 100, F: 200 };
    const tb = h('table', { class: 'dt' }), wrap = h('div', { class: 'scroll' }, tb);
    F.stage.append(wrap);
    const note = ui.note(); F.out.append(note.el);
    F.ctl.append(ui.group('Prices the firm faces',
      ui.slider('Wage per worker', { min: 40, max: 200, step: 10, val: 100, fmt: v => '$' + v }, v => { st.w = v; render(); }).el,
      ui.slider('Fixed cost', { min: 0, max: 400, step: 20, val: 200, fmt: v => '$' + v }, v => { st.F = v; render(); }).el));
    function render() {
      const mps = TPs.map((t, i) => (i ? t - TPs[i - 1] : null));
      const maxMP = Math.max(...mps.slice(1)), mcs = mps.map(m => (m ? st.w / m : null)), minMC = Math.min(...mcs.slice(1));
      tb.innerHTML = '<thead><tr><th>Workers</th><th>TP</th><th>MP</th><th>TVC</th><th>TC</th><th>MC</th><th>AVC</th><th>ATC</th></tr></thead>';
      const body = h('tbody');
      TPs.forEach((tp, L) => {
        const tvc = st.w * L, mk = (v, on) => h('td', { class: on ? 'hit' : null, text: v });
        body.append(h('tr', null, mk(L), mk(tp), mk(L ? mps[L] : '–', mps[L] === maxMP), mk(fmt.$i(tvc)), mk(fmt.$i(tvc + st.F)),
          mk(L ? fmt.$(mcs[L], 2) : '–', mcs[L] === minMC), mk(L ? fmt.$(tvc / tp, 2) : '–'), mk(L ? fmt.$((tvc + st.F) / tp, 2) : '–')));
      });
      tb.append(body);
      note.set('MC = wage ÷ MP. The worker with the <b>highest</b> marginal product makes the <b>cheapest</b> extra output, so MC bottoms out exactly where MP peaks. Diminishing returns are why MC eventually rises. Changing fixed cost moves TC and ATC but never MC.');
    }
    render();
  };

  /* ============ Long-run average total cost as an envelope ============ */
  AP.figs.lratc = host => {
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { xmax: 110, ymax: 60, xl: 'Quantity', yl: 'Average total cost' });
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const LR = q => 18 + (q < 40 ? 0.012 * (40 - q) * (40 - q) : q > 70 ? 0.012 * (q - 70) * (q - 70) : 0);
    const dLR = q => (q < 40 ? -0.024 * (40 - q) : q > 70 ? 0.024 * (q - 70) : 0);
    const SR = k => q => LR(k) + dLR(k) * (q - k) + 0.035 * (q - k) * (q - k);
    const A = new AP.Anim({ k: 25 }, draw);
    const sl = ui.slider('Plant size (output it is built for)', { min: 8, max: 104, step: 1, val: 25 }, v => A.set({ k: v }));
    F.ctl.append(ui.group('Choose a scale', sl.el), h('p', { class: 'fine', text: 'Each faint curve is the short-run ATC of one plant size. In the long run the firm picks whichever plant is cheapest for its output.' }));
    const drag = (ph, p) => { if (ph === 'move') { const v = clamp(Math.round(p[0]), 8, 104); A.set({ k: v }); sl.set(v); } };
    function draw(s) {
      P.begin();
      [12, 26, 40, 55, 70, 84, 98].forEach((k, i) => P.fn('s' + i, SR(k), Math.max(0, k - 30), Math.min(110, k + 30), { cls: 'ghost' }));
      P.fn('lr', LR, 2, 110, { cls: 'c-main', label: 'LRATC', n: 110 });
      P.fn('sr', SR(s.k), Math.max(0, s.k - 30), Math.min(110, s.k + 30), { cls: 'c-alt', label: 'SRATC', n: 40 });
      P.line('v1', 40, 0, 40, 60, { cls: 'rule faintline' }); P.line('v2', 70, 0, 70, 60, { cls: 'rule faintline' });
      P.text('t1', 20, 60, 'economies of scale', { anchor: 'middle', dy: 10, cls: 'bl' });
      P.text('t2', 55, 60, 'constant returns', { anchor: 'middle', dy: 10, cls: 'bl' });
      P.text('t3', 90, 60, 'diseconomies of scale', { anchor: 'middle', dy: 10, cls: 'bl' });
      P.xlab('mes', 40, 'MES');
      P.guide('g', s.k, LR(s.k), { x: 'Q', y: 'ATC' });
      P.handle('h', s.k, LR(s.k), { cls: 'ew' }, drag);
      P.end();
      const z = s.k < 40 ? 0 : s.k <= 70 ? 1 : 2;
      RO.set([{ k: 'k', label: 'Output', v: fmt.n(s.k, 0) }, { k: 'c', label: 'Lowest attainable ATC', v: fmt.$(LR(s.k), 2) },
        { k: 'z', label: 'Region', v: ['Economies of scale', 'Constant returns to scale', 'Diseconomies of scale'][z], em: true }]);
      note.set(['Doubling every input more than doubles output: specialisation, bulk buying and spreading big fixed set-up costs push LRATC down.',
        'Doubling inputs exactly doubles output. Every plant in this range reaches the same minimum cost. The left edge is the <b>minimum efficient scale</b>.',
        'The firm has outgrown easy coordination. Layers of management and slow communication push LRATC up.'][z]);
    }
    A.kick();
  };

  /* ============ Accounting vs. economic profit ============ */
  AP.figs.profitTypes = host => {
    const F = ui.fig({ cls: 'barfig' }); host.append(F.el);
    const st = { tr: 120, ex: 70, im: 40 };
    const bars = h('div', { class: 'bars' }); F.stage.append(bars);
    const mk = (label, cls) => { const f = h('div', { class: 'bar-f ' + cls }), v = h('span', { class: 'bar-v' }); const el = h('div', { class: 'bar' }, h('span', { class: 'bar-l', html: label }), h('div', { class: 'bar-t' }, f), v); bars.append(el); return { f, v, el }; };
    const B = { tr: mk('Total revenue', 'k-ink'), ex: mk('Explicit costs', 'k-ps'), im: mk('Implicit costs', 'k-sub'), ac: mk('Accounting profit', 'k-cs'), ec: mk('Economic profit', 'k-profit') };
    const note = ui.note(); F.out.append(note.el);
    const k = v => '$' + v + 'k';
    F.ctl.append(ui.group('A year running your own shop',
      ui.slider('Total revenue', { min: 0, max: 200, step: 5, val: 120, fmt: k }, v => { st.tr = v; render(); }).el,
      ui.slider('Explicit costs (rent, wages, supplies)', { min: 0, max: 200, step: 5, val: 70, fmt: k }, v => { st.ex = v; render(); }).el,
      ui.slider('Implicit costs (your forgone salary, interest)', { min: 0, max: 120, step: 5, val: 40, fmt: k }, v => { st.im = v; render(); }).el));
    function render() {
      const ac = st.tr - st.ex, ec = ac - st.im;
      const setB = (b, v) => { b.f.style.width = Math.min(100, Math.abs(v) / 2) + '%'; b.f.classList.toggle('neg', v < 0); b.v.textContent = (v < 0 ? '−' : '') + k(Math.abs(v)); };
      setB(B.tr, st.tr); setB(B.ex, st.ex); setB(B.im, st.im); setB(B.ac, ac); setB(B.ec, ec);
      note.set(ec > 0 ? 'Economic profit is positive: the shop beats your next best use of the same time and money. Others will want in.'
        : ec === 0 ? 'Economic profit is exactly zero: a <b>normal profit</b>. You earn just what your best alternative would pay, so there is no reason to leave or enter.'
          : ac > 0 ? 'The books show a profit, but it is smaller than what you gave up to earn it. Economic profit is negative: in the long run you should exit.'
            : 'Even the accountant sees a loss.');
    }
    render();
  };

  /* ============ Perfect competition: market beside a typical firm ============ */
  AP.figs.pc = (host, cfg) => {
    const L = new Set(cfg.layers || []), has = k => L.has(k), both = cfg.mode !== 'firm';
    const base = costOf({});
    const A0 = base.minATC + 0.05 * 100 * base.qT;       // demand that puts 100 firms exactly at break-even
    const init = Object.assign({ dA: 0, N: 100, k: 0, F: 100, vc: 0, tax: 8, taxOn: 0, sub: 5, subOn: 0, lump: 60, lumpOn: 0,
      priceMode: both ? 0 : 1, P: 38, chooseQ: 0, qSel: 5, afc: 0, sup: 0, lrs: 0, areas: 1 }, cfg.state);
    const F = ui.fig({ cls: (cfg.lab ? 'lab ' : '') + (both ? 'wide' : '') }); host.append(F.el);
    const duo = h('div', { class: both || init.chooseQ ? 'duo' : 'solo' }); F.stage.append(duo);
    const M = both ? new AP.Plot(duo, { w: 430, h: 400, xmax: 1800, ymax: 80, xl: 'Market quantity', yl: 'Price', aria: 'Market supply and demand' }) : null;
    const P = new AP.Plot(duo, { mr: 56, w: both || init.chooseQ ? 430 : 560, h: both || init.chooseQ ? 400 : 430, xmax: 16, ymax: 80, xl: 'Firm quantity', yl: both ? 'Price, cost' : 'Price, cost per unit', aria: 'Cost curves of one firm' });
    const T = init.chooseQ ? new AP.Plot(duo, { w: 430, h: 400, xmax: 16, ymax: 800, xl: 'Firm quantity', yl: 'Total revenue, total cost' }) : null;
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const A = new AP.Anim(init, draw), C = {};
    const model = s => E.pc(Object.assign({}, s, { A: A0 + s.dA }));
    function apply(o, opt) { A.set(o, opt); for (const k in o) if (C[k]) C[k](o[k]); }
    const sl = (key, label, min, max, f, step) => { const s = ui.slider(label, { min, max, step: step || 1, val: init[key], fmt: f || (v => '$' + v) }, v => A.set({ [key]: v })); C[key] = v => s.set(Math.round(v / (step || 1)) * (step || 1)); return s.el; };
    const ly = (key, label, kids) => { const l = ui.layer(label, init[key] > 0.5, v => A.set({ [key]: v ? 1 : 0 }), kids); C[key] = v => l.set(v > 0.5, true); return l.el; };
    const tg = (key, label) => { const t = ui.toggle(label, init[key] > 0.5, v => A.set({ [key]: v ? 1 : 0 })); C[key] = v => t.set(v > 0.5, true); return t.el; };

    const g1 = [];
    if (both && has('demand')) g1.push(sl('dA', 'Shift market demand', -24, 24, fmt.sgn));
    if (!both && has('price')) g1.push(sl('P', 'Market price', 8, 70));
    if (init.chooseQ) g1.push(sl('qSel', 'Output you choose', 0.5, 14, v => v, 0.5));
    if (both && has('firms')) g1.push(sl('N', 'Number of firms', 30, 220, v => v));
    if (g1.length) F.ctl.append(ui.group(both ? 'Market' : 'The firm', g1));
    const g2 = [];
    if (has('fixed')) g2.push(sl('F', 'Fixed cost', 0, 240, null, 10));
    if (has('variable')) g2.push(sl('vc', 'Variable cost per unit', -6, 20, fmt.sgn));
    if (g2.length) F.ctl.append(ui.group('Costs', g2));
    const g3 = [];
    if (has('tax')) g3.push(ly('taxOn', 'Per-unit tax', sl('tax', 'Tax per unit', 0, 20)));
    if (has('subsidy')) g3.push(ly('subOn', 'Per-unit subsidy', sl('sub', 'Subsidy per unit', 0, 6)));
    if (has('lump')) g3.push(ly('lumpOn', 'Lump-sum tax', sl('lump', 'Tax per firm, any output', 0, 150, null, 10)));
    if (g3.length) F.ctl.append(ui.group('Government', g3));
    if (both && has('longrun')) {
      const sg = ui.seg([[0, 'Constant'], [0.12, 'Increasing'], [-0.07, 'Decreasing']], init.k, v => A.set({ k: v }), 'Industry cost type');
      C.k = v => sg.set(v, true);
      F.ctl.append(ui.group('Long run', h('span', { class: 'cap', text: 'Industry costs as it grows' }), sg.el,
        ui.btn('Let firms enter or exit', () => apply({ N: clamp(Math.round(model(A.t).Nlr), 30, 220) }, { tau: 0.9 }), 'go'), tg('lrs', 'Show long-run supply')));
    }
    const g5 = [];
    if (has('afc')) g5.push(tg('afc', 'Show AFC'));
    if (has('supply')) g5.push(tg('sup', 'Highlight the firm\'s supply curve'));
    g5.push(ui.btn('Reset', () => apply(init, { tau: 0.25 }), 'ghost'));
    F.ctl.append(h('div', { class: 'grp inl' }, g5));

    let a0 = 0;
    const dragD = (ph, p, p0) => { if (ph === 'start') a0 = A.t.dA; else if (ph === 'move') apply({ dA: clamp(Math.round(a0 + (p[1] - p0[1]) + (p[0] - p0[0]) * 0.05), -24, 24) }); };
    const dragP = (ph, p) => { if (ph === 'move') apply({ P: clamp(Math.round(p[1]), 8, 70) }); };
    const dragQ = (ph, p) => { if (ph === 'move') apply({ qSel: clamp(Math.round(p[0] * 2) / 2, 0.5, 14) }); };

    function draw(s) {
      const m = model(s), q = m.q, Pr = m.P;
      if (M) {
        M.begin();
        if (Math.abs(s.dA) > 0.6) M.line('D0', 0, A0, A0 / 0.05, 0, { cls: 'ghost' });
        M.line('D', 0, m.A, m.A / 0.05, 0, { cls: 'c-main' });
        M.text('Dl', (m.A - 6) / 0.05, 6, Math.abs(s.dA) > 0.6 ? 'D_2' : 'D', { dx: 6, dy: -4, cls: 'cl' });
        if (has('demand')) M.grab('D~g', [[0, m.A], [m.A / 0.05, 0]], { target: 'D' }, dragD);
        M.fn('S', m.S, s.N * m.qA + 0.01, 1800, { cls: 'c-main', label: 'S' });
        if (s.lrs > 0.5) M.fn('LRS', m.lrP, 0, 1800, { cls: 'c-shift', label: 'LRS', n: 2 });
        M.guide('g', m.Q, Pr, { x: 'Q', y: 'P' });
        M.end();
      }
      P.begin();
      const shut = q <= 1e-9, atc = shut ? 0 : m.ATC(q);
      if (!shut && s.areas > 0.5 && Math.abs(Pr - atc) > 0.25) P.area('pi', [[0, atc], [q, atc], [q, Pr], [0, Pr]], { k: Pr >= atc ? 'profit' : 'loss' });
      P.fn('mc', m.MC, 0.2, 16, { cls: 'c-main', label: 'MC' });
      P.fn('atc', m.ATC, 0.4, 16, { cls: 'c-alt', label: 'ATC' });
      P.fn('avc', m.AVC, 0.2, 16, { cls: 'c-alt2', label: 'AVC' });
      if (s.afc > 0.5) P.fn('afc', m.AFC, 0.4, 16, { cls: 'c-shift', label: 'AFC' });
      if (s.sup > 0.5) P.fn('sup', m.MC, m.qA, 16, { cls: 'c-hi' });
      P.dot('m1', m.qA, m.minAVC, { cls: 'hollow' }); P.dot('m2', m.qT, m.minATC, { cls: 'hollow' });
      P.line('mr', 0, Pr, 16, Pr, { cls: 'c-price' }); P.text('mrl', 16, Pr, 'MR = D', { dx: 6, dy: 4, cls: 'cl', auto: true });
      if (!shut) {
        P.guide('g', q, Pr, { x: s.chooseQ ? 'q' : 'q*', y: 'P' });
        if (Math.abs(Pr - atc) > 2.5) P.guide('ga', q, atc, { y: 'ATC', v: false });
        if (s.chooseQ) P.dot('gm', q, m.MC(q), { cls: 'hollow' });
      } else P.ylab('pl', Pr, 'P');
      if (s.priceMode && has('price')) P.handle('hp', 0, Pr, { cls: 'ns' }, dragP);
      if (s.chooseQ) P.handle('hq', q, Pr, { cls: 'ew' }, dragQ);
      P.end();
      if (T) {
        const TC = x => m.F + m.AVC(x) * x;
        T.begin();
        T.line('tr', 0, 0, 16, Pr * 16, { cls: 'c-price' }); T.text('trl', Math.min(16, 780 / Pr), Math.min(780, Pr * 16), 'TR', { dx: 6, dy: 4, cls: 'cl' });
        T.fn('tc', TC, 0, 16, { cls: 'c-main', label: 'TC' });
        T.area('gap', [[q - 0.1, TC(q)], [q + 0.1, TC(q)], [q + 0.1, Pr * q], [q - 0.1, Pr * q]], { k: m.profit >= 0 ? 'profit' : 'loss' });
        T.dot('d1', q, TC(q)); T.dot('d2', q, Pr * q);
        T.guide('g', q, Math.max(TC(q), Pr * q), { x: 'q', h: false, dot: false });
        T.handle('hq', q, 0, { cls: 'ew' }, dragQ);
        T.end();
      }
      const rows = [{ k: 'p', label: 'Price = MR', v: fmt.$(Pr, 2) },
        { k: 'mc', label: 'Marginal cost at this output', v: shut ? '–' : fmt.$(m.MC(q), 2), hide: !s.chooseQ },
        { k: 'q', label: m.mixed ? 'Output of a firm still producing' : 'Firm output', v: fmt.n(q) }, { k: 'Q', label: 'Market output', v: fmt.i(m.Q), hide: !both }, { k: 'N', label: 'Firms in the industry', v: fmt.i(s.N), hide: !both },
        { k: 'act', label: 'Firms still producing', v: fmt.i(m.active), hide: !(both && m.mixed) },
        { k: 'atc', label: 'ATC at this output', v: shut ? '–' : fmt.$(atc, 2) },
        { k: 'tr', label: 'Total revenue', v: fmt.$i(m.TR) }, { k: 'tc', label: 'Total cost', v: fmt.$i(m.TC) },
        { k: 'pi', label: m.profit < -0.5 ? 'Economic loss' : 'Economic profit', v: fmt.$i(Math.abs(m.profit) < 0.5 ? 0 : m.profit), sw: m.profit < -0.5 ? 'loss' : 'profit', em: true }];
      RO.set(rows);
      let t;
      if (s.chooseQ) {
        const d = Pr - m.MC(q);
        t = Math.abs(q - m.qStar) < 0.26 ? 'MR = MC: the last unit adds exactly as much revenue as cost. No other output earns more.' :
          d > 0 && q < m.qStar ? 'MR > MC: one more unit brings in more than it costs. <b>Produce more.</b>' :
            d < 0 && q > m.qStar ? 'MR < MC: the last unit cost more than it earned. <b>Cut back.</b>' :
              'MC is falling here, so MR = MC on this stretch would be a profit <em>minimum</em>. The rule applies where MC is rising.';
      } else t = { profit: 'P > ATC: an economic profit. Profits are a signal: new firms enter, market supply shifts right and price falls back toward minimum ATC.',
        loss: 'AVC < P < ATC: a loss, but revenue covers all variable cost and part of fixed cost, so producing beats shutting down. In the long run some firms exit and the price recovers.',
        shutdown: 'P is below minimum AVC: every unit sold loses more than its variable cost. The firm <b>shuts down</b>, produces nothing and loses only its fixed cost.',
        even: 'P = MC = minimum ATC. Zero economic profit, so nobody enters or leaves: <b>long-run equilibrium</b>' + (s.taxOn > 0.5 || s.subOn > 0.5
          ? '. With the ' + (s.taxOn > 0.5 ? 'tax' : 'subsidy') + ' in place the price no longer equals the true marginal cost of the resources used, so this outcome is not allocatively efficient.'
          : ', allocatively and productively efficient.') }[m.status];
      if (!s.chooseQ && m.mixed) t = 'The price has fallen to minimum AVC. Firms are indifferent between producing at that point and shutting down, so some close and the rest carry on. Either way each loses exactly its fixed cost.';
      if (!s.chooseQ && both && has('longrun') && m.Nlr < 1) t += ' At this demand no price buyers will pay covers minimum ATC: in the long run every firm exits and the industry disappears.';
      if (!s.chooseQ && s.taxOn > 0.5 && has('tax')) t += ' A per-unit tax raises MC, AVC and ATC together.';
      if (!s.chooseQ && s.lumpOn > 0.5 && has('lump')) t += ' A lump-sum tax is a fixed cost: ATC rises, MC does not, so short-run output is unchanged.';
      note.set(t);
    }
    A.kick();
  };
})();
