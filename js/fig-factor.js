// Factor-market figures: marginal revenue product, competitive labor markets, monopsony.
(function () {
  'use strict';
  const { h, ui, fmt, clamp } = AP, E = AP.econ;

  /* ============ Marginal revenue product schedule ============ */
  AP.figs.mrpTable = host => {
    const F = ui.fig({ cls: 'tablefig' }); host.append(F.el);
    const TP = [0, 10, 19, 27, 34, 40, 45, 49, 52], st = { p: 5, w: 30 };
    const tb = h('table', { class: 'dt' }); F.stage.append(h('div', { class: 'scroll' }, tb));
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    F.ctl.append(ui.group('Prices the firm takes as given',
      ui.slider('Price of the product', { min: 2, max: 10, val: 5, fmt: v => '$' + v }, v => { st.p = v; render(); }).el,
      ui.slider('Wage per worker', { min: 10, max: 80, step: 2, val: 30, fmt: v => '$' + v }, v => { st.w = v; render(); }).el));
    function render() {
      tb.innerHTML = '<thead><tr><th>Workers</th><th>TP</th><th>MP</th><th>MRP = MP × P</th><th class="l">MRP against the wage</th><th>Hire?</th></tr></thead>';
      const body = h('tbody'); let hired = 0, go = true, rev = 0;
      for (let L = 1; L < TP.length; L++) {
        const mp = TP[L] - TP[L - 1], mrp = mp * st.p, yes = go && mrp >= st.w;
        if (yes) { hired = L; rev += mrp - st.w; } else go = false;
        const bar = h('div', { class: 'mb' }, h('i', { class: 'mb-f' + (yes ? ' on' : ''), style: `width:${Math.min(100, mrp)}%` }), h('i', { class: 'mb-w', style: `left:${Math.min(100, st.w)}%` }));
        body.append(h('tr', { class: yes ? 'yes' : 'no' }, h('td', { text: L }), h('td', { text: TP[L] }), h('td', { text: mp }), h('td', { text: '$' + mrp }), h('td', { class: 'l' }, bar), h('td', { text: yes ? '●' : '○' })));
      }
      tb.append(body);
      RO.set([{ k: 'h', label: 'Workers hired', v: String(hired), em: true }, { k: 'r', label: 'Added to profit by hiring them', v: fmt.$i(rev) }]);
      note.set('Hire each worker whose MRP is at least the wage, and stop at the last one for whom MRP ≥ MRC. Because MP diminishes, MRP slopes down: the MRP schedule <b>is</b> the firm\'s demand curve for labor. Raise the product price and every bar grows: labor demand is <b>derived</b> from demand for the product.');
    }
    render();
  };

  /* ============ Competitive labor market beside a wage-taking firm ============ */
  AP.figs.factorMarket = (host, cfg) => {
    const L = new Set(cfg.layers || []), has = k => L.has(k), both = cfg.mode !== 'market';
    const init = Object.assign({ pp: 2, mp0: 18, sS: 0, mw: 27, mwOn: 0 }, cfg.state);
    const F = ui.fig({ cls: (cfg.lab ? 'lab ' : '') + (both ? 'wide' : '') }); host.append(F.el);
    const duo = h('div', { class: both ? 'duo' : 'solo' }); F.stage.append(duo);
    const M = new AP.Plot(duo, { mr: 66, w: both ? 430 : 560, h: both ? 400 : 430, xmax: 100, ymax: 50, xl: 'Quantity of labor', yl: 'Wage', aria: 'Labor market' });
    const P = both ? new AP.Plot(duo, { mr: 86, w: 430, h: 400, xmax: 16, ymax: 50, xl: 'Workers hired by the firm', yl: 'Wage', aria: 'One firm hiring labor' }) : null;
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const A = new AP.Anim(init, draw), C = {};
    function apply(o, opt) { A.set(o, opt); for (const k in o) if (C[k]) C[k](o[k]); }
    const sl = (key, label, min, max, f, step) => { const s = ui.slider(label, { min, max, step: step || 1, val: init[key], fmt: f || (v => '$' + v) }, v => A.set({ [key]: v })); C[key] = v => s.set(v); return s.el; };
    const g1 = [];
    if (has('price')) g1.push(sl('pp', 'Price of the product', 1, 3, v => '$' + v.toFixed(1), 0.1));
    if (has('prod')) g1.push(sl('mp0', 'Worker productivity', 12, 24, v => fmt.sgn(v - 18)));
    if (g1.length) F.ctl.append(ui.group('Labor demand (MRP)', g1));
    if (has('supply')) F.ctl.append(ui.group('Labor supply', sl('sS', 'Shift labor supply', -30, 30, fmt.sgn)));
    if (has('minwage')) {
      const l = ui.layer('Minimum wage', init.mwOn > 0.5, v => A.set({ mwOn: v ? 1 : 0 }), sl('mw', 'Wage floor', 5, 45));
      C.mwOn = v => l.set(v > 0.5, true); F.ctl.append(ui.group('Government', l.el));
    }
    let why = null;
    if (cfg.events) {
      why = ui.note();
      F.ctl.append(ui.group('What changed?', h('div', { class: 'evs' }, cfg.events.map(ev => ui.btn(ev.t, () => { apply(Object.assign({ pp: 2, mp0: 18, sS: 0 }, ev.set), { tau: 0.3 }); why.set(ev.why); }, 'ev'))), why.el));
    }
    F.ctl.append(h('div', { class: 'grp inl' }, ui.btn('Reset', () => { apply(init, { tau: 0.25 }); if (why) why.set(''); }, 'ghost')));
    const dragMW = (ph, p) => { if (ph === 'move') apply({ mw: clamp(Math.round(p[1]), 5, 45) }); };
    const base = E.factor(init);
    function draw(s) {
      const m = E.factor(s);
      const dMoved = Math.abs(m.a - base.a) > 0.3, sMoved = Math.abs(s.sS - init.sS) > 0.6;
      M.begin();
      if (dMoved) M.fn('D0', base.DL, 0, 100, { cls: 'ghost', n: 2 });
      if (sMoved) M.fn('S0', base.SL, 0, 100, { cls: 'ghost', n: 2 });
      M.fn('D', m.DL, 0, 100, { cls: 'c-main', label: dMoved ? 'D_2' : 'D = ΣMRP', n: 2 });
      M.fn('S', m.SL, 0, 100, { cls: 'c-main', label: sMoved ? 'S_2' : 'S', n: 2 });
      if (m.unemp > 0.8) {
        M.guide('ge', m.Le, m.We, { cls: 'faint', dotCls: 'hollow', x: 'L_e', y: 'W_e' });
        M.guide('g', m.L, m.W, { x: 'L_d', y: 'W_{min}' }); M.guide('gs', m.Ls, m.W, { x: 'L_s', h: false });
        M.bracket('u', m.L, m.Ls, m.W, 'Unemployment', { dy: -12 });
      } else M.guide('g', m.L, m.W, { x: 'L', y: 'W' });
      if (s.mwOn > 0.02) { M.hline('mw', s.mw, { cls: 'rule', op: s.mwOn, label: m.unemp > 0.8 ? null : 'Minimum wage', below: true }); M.handle('mw~h', 100, s.mw, { cls: 'ns', op: s.mwOn }, dragMW); }
      M.end();
      if (P) {
        P.begin();
        if (dMoved) P.fn('R0', base.MRP, 0, 16, { cls: 'ghost', n: 2 });
        P.fn('R', m.MRP, 0, 16, { cls: 'c-main', label: 'MRP = d', n: 2 });
        P.line('S', 0, m.W, 16, m.W, { cls: 'c-price' }); P.text('Sl', 16, m.W, 'MRC = s = W', { dx: 6, dy: 4, cls: 'cl', auto: true });
        P.area('sur', [[0, m.a], [m.l, m.W], [0, m.W]], { k: 'profit', op: 0.7 });
        P.guide('g', m.l, m.W, { x: 'l*', y: 'W' });
        P.end();
      }
      RO.set([{ k: 'w', label: 'Wage', v: fmt.$(m.W, 2) }, { k: 'L', label: 'Market employment', v: fmt.n(m.L, 0) },
        { k: 'u', label: 'Unemployed at this wage', v: fmt.n(m.unemp, 0), hide: !(m.unemp > 0.8), em: true },
        { k: 'l', label: 'Workers this firm hires', v: fmt.n(m.l), hide: !both }, { k: 'c', label: 'Firm\'s wage bill', v: fmt.$i(m.l * m.W), hide: !both }]);
      note.set(m.unemp > 0.8 ? 'The wage floor is above the market wage. More people want to work, firms hire fewer, and the gap is unemployment. Each firm moves up its MRP curve.'
        : s.mwOn > 0.5 ? 'This minimum wage sits below the market wage, so it does not bind.'
          : both ? 'The market sets the wage. The firm is too small to move it, so it can hire all it wants at that wage (MRC = W) and stops where <b>MRP = MRC</b>.'
            : 'The wage settles where the quantity of labor demanded equals the quantity supplied.');
    }
    A.kick();
  };

  /* ============ Least-cost combination of inputs ============ */
  AP.figs.leastCost = host => {
    const F = ui.fig({ cls: 'barfig' }); host.append(F.el);
    const st = { ml: 12, pl: 6, mk: 30, pk: 10 };
    const bars = h('div', { class: 'bars' }); F.stage.append(bars);
    const mk = (label, cls) => { const f = h('div', { class: 'bar-f ' + cls }), v = h('span', { class: 'bar-v' }); bars.append(h('div', { class: 'bar' }, h('span', { class: 'bar-l', html: label }), h('div', { class: 'bar-t' }, f), v)); return { f, v }; };
    const bl = mk('Labor: MP<sub>L</sub> ÷ P<sub>L</sub>', 'k-cs'), bk = mk('Capital: MP<sub>K</sub> ÷ P<sub>K</sub>', 'k-ps');
    const note = ui.note(); F.out.append(note.el);
    const s = (label, key, min, max, pre) => ui.slider(label, { min, max, val: st[key], fmt: v => (pre || '') + v }, v => { st[key] = v; render(); }).el;
    F.ctl.append(ui.group('Labor', s('Marginal product of labor', 'ml', 1, 40), s('Price of labor', 'pl', 1, 20, '$')),
      ui.group('Capital', s('Marginal product of capital', 'mk', 1, 40), s('Price of capital', 'pk', 1, 20, '$')));
    function render() {
      const a = st.ml / st.pl, b = st.mk / st.pk;
      bl.f.style.width = Math.min(100, a * 12) + '%'; bk.f.style.width = Math.min(100, b * 12) + '%';
      bl.v.textContent = fmt.n(a, 2) + ' per $'; bk.v.textContent = fmt.n(b, 2) + ' per $';
      note.set(Math.abs(a - b) < 0.005 ? 'The last dollar buys the same extra output from either input. No reshuffle can cut cost: this is the <b>least-cost combination</b>.'
        : a > b ? 'A dollar spent on labor adds more output than a dollar spent on capital. <b>Hire more labor and use less capital.</b> As labor rises its MP falls, and as capital shrinks its MP rises, until the ratios meet.'
          : 'A dollar spent on capital adds more output than a dollar on labor. <b>Use more capital and less labor</b> until the ratios meet.');
    }
    render();
  };

  /* ============ Monopsony ============ */
  AP.figs.monopsony = (host, cfg) => {
    const init = Object.assign({ a: 36, sS: 0, mw: 17, mwOn: 0, areas: 1 }, cfg.state);
    const F = ui.fig({ cls: cfg.lab ? 'lab' : '' }); host.append(F.el);
    const P = new AP.Plot(F.stage, { mr: 62, xmax: 100, ymax: 50, xl: 'Quantity of labor', yl: 'Wage', xt: [25, 50, 75], yt: [10, 20, 30, 40] });
    let focus = null;
    const RO = ui.readout(k => { focus = k; A.kick(); }), note = ui.note(); F.out.append(RO.el, note.el);
    const A = new AP.Anim(init, draw), C = {};
    function apply(o, opt) { A.set(o, opt); for (const k in o) if (C[k]) C[k](o[k]); }
    const sl = (key, label, min, max, f) => { const s = ui.slider(label, { min, max, val: init[key], fmt: f || (v => '$' + v) }, v => A.set({ [key]: v })); C[key] = v => s.set(Math.round(v)); return s.el; };
    const free = () => E.monopsony(Object.assign({}, A.t, { mwOn: 0 }));
    const l = ui.layer('Minimum wage', init.mwOn > 0.5, v => A.set({ mwOn: v ? 1 : 0 }), [sl('mw', 'Wage floor', 5, 40),
      h('div', { class: 'evs' }, ui.btn('Set to the competitive wage', () => apply({ mw: free().Wc, mwOn: 1 }, { tau: 0.3 }), 'ev'))]);
    C.mwOn = v => l.set(v > 0.5, true);
    F.ctl.append(ui.group('Curves', sl('a', 'Shift MRP (labor demand)', 26, 46, v => fmt.sgn(v - 36)), sl('sS', 'Shift labor supply', -20, 20, fmt.sgn)),
      ui.group('Government', l.el), h('div', { class: 'grp inl' }, ui.btn('Reset', () => apply(init, { tau: 0.25 }), 'ghost')));
    const dragMW = (ph, p) => { if (ph === 'move') apply({ mw: clamp(Math.round(p[1]), 5, 40) }); };
    function draw(s) {
      const m = E.monopsony(s), fo = k => (!focus ? 1 : focus === k ? 1.6 : 0.3);
      P.begin();
      P.area('work', [[0, m.c], [m.L, m.S(m.L)], [m.L, m.W], [0, m.W]], { k: 'ps', op: s.areas * fo('ps') });
      P.area('firm', [[0, m.a], [m.L, m.MRP(m.L)], [m.L, m.W], [0, m.W]], { k: 'cs', op: s.areas * fo('cs') });
      if (m.DWL > 0.5) P.area('dwl', [[m.L, m.MRP(m.L)], [m.Lc, m.Wc], [m.L, m.S(m.L)]], { k: 'dwl', op: fo('dwl') });
      P.fn('D', m.MRP, 0, 100, { cls: 'c-main', label: 'MRP = D', n: 2 });
      P.fn('S', m.S, 0, 100, { cls: 'c-main', label: 'S', n: 2 });
      if (m.pin) {   // under a binding floor the firm is a wage taker up to the labor supplied at that wage, then MRC jumps back up
        const Ls = (m.W - m.c) / m.d;
        P.fn('MFC0', m.MFC, 0, Ls, { cls: 'ghost', n: 2 });
        P.fn('MFC', m.MFC, Ls, 100, { cls: 'c-alt', label: 'MRC', n: 2 });
        P.line('MFCj', Ls, m.W, Ls, m.MFC(Ls), { cls: 'c-shift' });
      } else P.fn('MFC', m.MFC, 0, 100, { cls: 'c-alt', label: 'MRC', n: 2 });
      if (Math.abs(m.L - m.Lc) > 0.6) P.guide('gc', m.Lc, m.Wc, { cls: 'faint', dotCls: 'hollow', x: 'L_c', y: 'W_c' });
      P.guide('g', m.L, m.W, { x: m.pin ? 'L' : 'L_m', y: m.pin ? 'W_{min}' : 'W_m' });
      if (!m.pin) { P.line('up', m.L, m.W, m.L, m.MFC(m.L), { cls: 'gd', layer: 'guide' }); P.dot('x', m.L, m.MFC(m.L), { cls: 'hollow' }); }
      if (m.unemp > 0.8) P.bracket('u', m.L, m.L + m.unemp, m.W, 'Unemployment', { dy: -12 });
      if (s.mwOn > 0.02) { P.hline('mw', s.mw, { cls: 'rule', op: s.mwOn, label: m.pin ? 'Minimum wage = MRC up to supply' : 'Minimum wage', lx: 96, below: true }); P.handle('mw~h', 100, s.mw, { cls: 'ns', op: s.mwOn }, dragMW); }
      P.end();
      RO.set([{ k: 'w', label: 'Wage paid', v: fmt.$(m.W, 2) }, { k: 'l', label: 'Workers hired', v: fmt.n(m.L) }, { k: 'r', label: 'MRP of the last worker', v: fmt.$(m.mrpAt, 2) },
        { k: 'wc', label: 'Competitive wage / employment', v: `${fmt.$(m.Wc)} / ${fmt.n(m.Lc, 0)}` },
        { k: 'cs', label: 'Employer surplus', v: fmt.$i(m.firm), sw: 'cs' }, { k: 'ps', label: 'Worker surplus', v: fmt.$i(m.work), sw: 'ps' },
        { k: 'u', label: 'Unemployment', v: fmt.n(m.unemp, 0), hide: !(m.unemp > 0.8) },
        { k: 'dwl', label: 'Deadweight loss', v: fmt.$i(m.DWL), sw: 'dwl', em: m.DWL > 0.5 }]);
      note.set(!m.pin ? (s.mwOn > 0.5 ? 'This wage floor is below what the monopsonist already pays, so nothing changes.'
        : 'To hire one more worker the only employer must raise the wage for everyone, so the marginal resource cost lies above supply. It hires where MRP = MRC, then pays only the wage on the supply curve: fewer jobs and lower pay than a competitive market.')
        : m.unemp > 0.8 ? 'Above the competitive wage the floor works as in any market: employment slides back up the MRP curve and unemployment appears.'
          : Math.abs(m.L - m.Lc) < 0.6 ? 'At the competitive wage the floor removes the monopsonist\'s reason to hold back hiring. Employment reaches the efficient level and the deadweight loss disappears.'
            : 'Between the monopsony wage and the competitive wage, a floor makes the firm a wage taker: MRC is flat at the floor, so it hires <b>more</b> workers at <b>higher</b> pay.');
    }
    A.kick();
  };
})();
