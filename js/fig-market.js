// Supply-and-demand figures: the layered market graph, elasticity explorers.
(function () {
  'use strict';
  const { h, ui, fmt, clamp, lerp, sub } = AP, E = AP.econ;
  const RAD = Math.PI / 180;

  /* ============ Layered market: every intervention can be stacked on one graph ============ */
  AP.figs.market = (host, cfg) => {
    const L = new Set(cfg.layers || []), has = k => L.has(k);
    const lab = Object.assign({ x: 'Quantity', y: 'Price', D: 'D', S: 'S', q: 'Q', p: 'P', u: '$', good: 'units' }, cfg.labels);
    const init = Object.assign({
      dS: 0, dT: 45, sS: 0, sT: 45, ceil: 35, ceilOn: 0, floor: 65, floorOn: 0, tax: 20, taxOn: 0, taxSide: 0,
      sub: 20, subOn: 0, subSide: 0, quota: 30, quotaOn: 0, extC: 20, extCOn: 0, extB: 20, extBOn: 0,
      trade: 0, pw: 30, tariff: 10, tarOn: 0, iq: 16, iqOn: 0, probe: 30, probeOn: 0, areas: 1, only: '',
    }, cfg.state);
    const F = ui.fig({ cls: cfg.lab ? 'lab' : '' }); host.append(F.el);
    const P = new AP.Plot(F.stage, { mr: 58, xl: lab.x, yl: lab.y, xt: [25, 50, 75], yt: [25, 50, 75] });
    let focus = null;
    const RO = ui.readout(k => { focus = k; A.kick(); }), note = ui.note();
    F.out.append(RO.el, note.el);
    const A = new AP.Anim(init, draw), C = {};
    const set = (o, opt) => A.set(o, opt);
    const money = v => lab.u + v;

    function after(key) {
      const t = A.t;
      if ((key === 'ceil' || key === 'ceilOn') && t.ceilOn && t.floorOn && t.floor > t.ceil) apply({ floor: t.ceil });
      if ((key === 'floor' || key === 'floorOn') && t.ceilOn && t.floorOn && t.floor > t.ceil) apply({ ceil: t.floor });
      if (key === 'trade' && t.trade) {
        const off = {};
        for (const k of ['ceilOn', 'floorOn', 'taxOn', 'subOn', 'quotaOn', 'extCOn', 'extBOn']) if (t[k]) off[k] = 0;
        apply(off);
      }
      F.el.classList.toggle('is-trade', !!t.trade);
    }
    function apply(o, opt) { set(o, opt); for (const k in o) if (C[k]) C[k].sync(o[k]); F.el.classList.toggle('is-trade', !!A.t.trade); }

    const sl = (key, label, min, max, f) => {
      const s = ui.slider(label, { min, max, val: init[key], fmt: f || money }, v => { set({ [key]: v }); after(key); });
      C[key] = { sync: v => s.set(Math.round(v)) }; return s.el;
    };
    const elName = e => (e <= 0 ? 'perfectly inelastic' : e >= 100 ? 'perfectly elastic' : e < 50 ? 'steeper' : e > 50 ? 'flatter' : 'baseline');
    const elS = (key, label) => {
      const s = ui.slider(label, { min: 0, max: 100, step: 5, val: Math.round((90 - init[key]) / 0.9), fmt: elName }, v => set({ [key]: 90 - v * 0.9 }));
      C[key] = { sync: v => s.set(Math.round((90 - v) / 0.9)) }; return s.el;
    };
    const ly = (key, label, sw, kids) => {
      const l = ui.layer(label, init[key] > 0.5, v => { set({ [key]: v ? 1 : 0 }); after(key); }, kids, { sw });
      C[key] = { sync: v => l.set(v > 0.5, true) }; return l.el;
    };
    const side = (key, a, b, label) => {
      const s = ui.seg([[0, a], [1, b]], init[key], v => set({ [key]: v }), label);
      C[key] = { sync: v => s.set(v > 0.5 ? 1 : 0, true) }; return s.el;
    };

    const curves = [];
    if (has('dShift')) curves.push(sl('dS', `Shift ${lab.D}`, -30, 30, fmt.sgn));
    if (has('dEl')) curves.push(elS('dT', `${lab.D} slope`));
    if (has('sShift')) curves.push(sl('sS', `Shift ${lab.S}`, -30, 30, fmt.sgn));
    if (has('sEl')) curves.push(elS('sT', `${lab.S} slope`));
    if (curves.length) F.ctl.append(ui.group('Curves', curves));

    const pol = [];
    if (has('ceiling')) pol.push(ly('ceilOn', 'Price ceiling', null, sl('ceil', 'Maximum legal price', 5, 95)));
    if (has('floor')) pol.push(ly('floorOn', 'Price floor', null, sl('floor', 'Minimum legal price', 5, 95)));
    if (has('tax')) pol.push(ly('taxOn', 'Per-unit tax', 'gov', [sl('tax', 'Tax per unit', 0, 40), side('taxSide', 'On sellers', 'On buyers', 'Who sends the tax to the government')]));
    if (has('subsidy')) pol.push(ly('subOn', 'Per-unit subsidy', 'sub', [sl('sub', 'Subsidy per unit', 0, 40), side('subSide', 'To sellers', 'To buyers', 'Who receives the subsidy')]));
    if (has('quota')) pol.push(ly('quotaOn', 'Quantity quota', null, sl('quota', 'Maximum quantity', 5, 95, v => v)));
    if (pol.length) F.ctl.append(h('div', { class: 'grp g-dom' }, h('div', { class: 'grp-t', text: 'Government' }), pol));

    const ext = [];
    if (has('extN')) ext.push(ly('extCOn', 'Negative externality', null, sl('extC', 'External cost per unit', 0, 40)));
    if (has('extP')) ext.push(ly('extBOn', 'Positive externality', null, sl('extB', 'External benefit per unit', 0, 40)));
    if (ext.length) F.ctl.append(h('div', { class: 'grp g-dom' }, h('div', { class: 'grp-t', text: 'Externalities' }), ext));

    if (has('trade')) {
      const kids = [sl('pw', 'World price', 5, 95)];
      if (has('tariff')) kids.push(ly('tarOn', 'Tariff', 'gov', sl('tariff', 'Tariff per unit', 0, 40)));
      if (has('iquota')) kids.push(ly('iqOn', 'Import quota', 'rent', sl('iq', 'Maximum imports', 0, 60, v => v)));
      const tradeEl = cfg.tradeOnly ? kids : ly('trade', 'Open to world trade', null, kids);
      F.ctl.append(ui.group('International trade', tradeEl,
        cfg.tradeOnly ? null : h('p', { class: 'fine g-tr', text: 'Trade is drawn on its own: domestic policies and externalities switch off while the border is open.' })));
    }
    if (cfg.events) {
      const btns = cfg.events.map(ev => ui.btn(ev.t, () => { apply(Object.assign({ dS: 0, sS: 0 }, ev.set), { tau: 0.3 }); why.set(ev.why); }, 'ev'));
      const why = ui.note();
      F.ctl.append(ui.group(cfg.eventsTitle || 'What changed?', h('div', { class: 'evs' }, btns), why.el));
    }
    let cells = null;
    if (cfg.shiftTable) {
      const out = { '1,1': ['?', '↑'], '1,0': ['↑', '↑'], '1,-1': ['↑', '?'], '0,1': ['↓', '↑'], '0,0': ['–', '–'], '0,-1': ['↑', '↓'], '-1,1': ['↓', '?'], '-1,0': ['↓', '↓'], '-1,-1': ['?', '↓'] };
      cells = {};
      const tb = h('table', { class: 'mx' }, h('thead', null, h('tr', null, h('th'), h('th', { text: 'S falls' }), h('th', { text: 'S same' }), h('th', { text: 'S rises' }))));
      const body = h('tbody');
      for (const d of [1, 0, -1]) {
        const tr = h('tr', null, h('th', { text: d > 0 ? 'D rises' : d < 0 ? 'D falls' : 'D same' }));
        for (const s of [-1, 0, 1]) {
          const o = out[d + ',' + s];
          const b = h('button', { type: 'button', html: `<span>P ${o[0]}</span><span>Q ${o[1]}</span>`, 'aria-label': `Demand ${d}, supply ${s}`, onclick: () => apply({ dS: d * 16, sS: s * 16 }, { tau: 0.3 }) });
          cells[d + ',' + s] = b; tr.append(h('td', null, b));
        }
        body.append(tr);
      }
      tb.append(body);
      F.ctl.append(ui.group('Pick a combination', tb, h('p', { class: 'fine', text: '? = indeterminate: it depends on which curve moves more. Resize the shifts above to see it flip.' })));
    }
    const view = [];
    if (cfg.probeBtn) view.push(ui.btn('Let the market clear', () => { const m = E.market(A.t); apply({ probe: Math.round(m.Pe) }, { tau: 0.7 }); }, 'go'));
    if (cfg.presets) cfg.presets.forEach(p => view.push(ui.btn(p.t, () => apply(Object.assign({}, init, p.s), { tau: 0.25 }), 'ev')));
    if (cfg.lab || cfg.areasToggle) {
      const tg = ui.toggle('Shade surplus areas', init.areas > 0.5, v => set({ areas: v ? 1 : 0 }));
      C.areas = { sync: v => tg.set(v > 0.5, true) }; view.push(tg.el);
    }
    view.push(ui.btn('Reset', () => apply(init, { tau: 0.25 }), 'ghost'));
    F.ctl.append(h('div', { class: 'grp inl' }, view));

    // Drag callbacks are bound once; they read live targets from A.t.
    let s0 = 0;
    const dragD = (ph, p, p0) => {
      if (ph === 'start') s0 = A.t.dS;
      else if (ph === 'move') { const th = A.t.dT * RAD; apply({ dS: clamp(s0 + (p[0] - p0[0]) * Math.sin(th) + (p[1] - p0[1]) * Math.cos(th), -30, 30) }); }
    };
    const dragS = (ph, p, p0) => {
      if (ph === 'start') s0 = A.t.sS;
      else if (ph === 'move') { const th = A.t.sT * RAD; apply({ sS: clamp(s0 + (p[0] - p0[0]) * Math.sin(th) - (p[1] - p0[1]) * Math.cos(th), -30, 30) }); }
    };
    const dragY = key => (ph, p) => { if (ph === 'move') { apply({ [key]: clamp(Math.round(p[1]), 5, 95) }); after(key); } };
    const dragQuota = (ph, p) => { if (ph === 'move') apply({ quota: clamp(Math.round(p[0]), 5, 95) }); };
    const dCeil = dragY('ceil'), dFloor = dragY('floor'), dPw = dragY('pw'), dProbe = dragY('probe');
    const canDragD = has('dShift') || cfg.dragCurves, canDragS = has('sShift') || cfg.dragCurves;

    function draw(s) {
      const m = E.market(s);
      P.begin();
      const fo = k => (!focus ? 1 : focus === k ? 1.6 : 0.3), ar = s.areas;
      const dDir = [Math.cos(m.td), -Math.sin(m.td)], sDir = [Math.cos(m.ts), Math.sin(m.ts)];
      const showD = s.only !== 'S', showS = s.only !== 'D';
      const dMoved = Math.abs(s.dS) > 0.6, sMoved = Math.abs(s.sS) > 0.6;
      const cap = 118;
      const csPoly = (Q, Pb) => {
        const pts = [];
        if (m.a > cap) { const qc = (m.a - cap) / m.bd; pts.push([0, cap], [Math.min(qc, Q), cap]); if (qc < Q) pts.push([Q, m.PD(Q)]); }
        else pts.push([0, m.a], [Q, m.PD(Q)]);
        pts.push([Q, Pb], [0, Pb]); return pts;
      };
      const psPoly = (Q, Ps) => {
        const pts = [[0, Ps], [Q, Ps], [Q, m.PS(Q)]];
        if (m.c < 0) pts.push([Math.min(Q, -m.c / m.bs), 0], [0, 0]); else pts.push([0, m.c]);
        return pts;
      };
      const rows = [], msg = [];
      const R = (k, label, v, sw, hide, em) => rows.push({ k, label, v, sw, hide, em });

      // --- curves ---
      if (showD) {
        if (dMoved && cfg.ghost !== false) P.ray('D0', 50, 50, dDir[0], dDir[1], { cls: 'ghost', label: lab.D + '_1', lcls: 'faint' });
        const seg = P.ray('D', m.dp[0], m.dp[1], dDir[0], dDir[1], { cls: 'c-main', label: m.eb > 0.3 ? `${lab.D} = MPB` : lab.D + (dMoved ? '_2' : '') });
        if (seg && canDragD) P.grab('D~g', seg, { target: 'D' }, dragD);
        if (m.eb > 0.3) P.ray('MSB', m.dp[0], m.dp[1] + m.eb, dDir[0], dDir[1], { cls: 'c-soc', label: 'MSB', op: s.extBOn });
        if (Math.abs(m.wb) > 0.3) P.ray('Dw', m.dp[0], m.dp[1] - m.wb, dDir[0], dDir[1], { cls: 'c-shift', label: m.wb > 0 ? `${lab.D}_{tax}` : `${lab.D}_{sub}` });
      }
      if (showS) {
        if (sMoved && cfg.ghost !== false) P.ray('S0', 50, 50, sDir[0], sDir[1], { cls: 'ghost', label: lab.S + '_1', lcls: 'faint' });
        const seg = P.ray('S', m.sp[0], m.sp[1], sDir[0], sDir[1], { cls: 'c-main', label: m.ec > 0.3 ? `${lab.S} = MPC` : lab.S + (sMoved ? '_2' : '') });
        if (seg && canDragS) P.grab('S~g', seg, { target: 'S' }, dragS);
        if (m.ec > 0.3) P.ray('MSC', m.sp[0], m.sp[1] + m.ec, sDir[0], sDir[1], { cls: 'c-soc', label: 'MSC', op: s.extCOn });
        if (Math.abs(m.ws) > 0.3) P.ray('Sw', m.sp[0], m.sp[1] + m.ws, sDir[0], sDir[1], { cls: 'c-shift', label: m.ws > 0 ? `${lab.S}_{tax}` : `${lab.S}_{sub}` });
      }

      if (s.only) {
        // --- a single curve with a price to slide along it ---
        const q = s.only === 'D' ? m.Qd0(s.probe) : m.Qs0(s.probe);
        P.hline('pr', s.probe, { cls: 'rule soft' });
        P.guide('g', q, s.probe, { x: lab.q + (s.only === 'D' ? '_d' : '_s'), y: lab.p, h: false });
        P.handle('pr~h', 100, s.probe, { cls: 'ns' }, dProbe);
        R('p', lab.y, money(fmt.n(s.probe)));
        R('q', s.only === 'D' ? 'Quantity demanded' : 'Quantity supplied', fmt.n(q, 0));
        msg.push(s.only === 'D'
          ? 'Sliding the price moves you <b>along</b> the curve: a change in quantity demanded. Only a non-price determinant <b>shifts</b> the whole curve.'
          : 'A price change moves you <b>along</b> the curve: a change in quantity supplied. Only a non-price determinant <b>shifts</b> it.');
      } else if (s.probeOn > 0.5) {
        // --- disequilibrium: hold the price somewhere and watch the gap ---
        const qd = m.Qd0(s.probe), qs = m.Qs0(s.probe), gap = qd - qs;
        P.guide('ge', m.Qe, m.Pe, { cls: 'faint', x: lab.q + '_e', y: lab.p + '_e', dotCls: 'hollow' });
        P.hline('pr', s.probe, { cls: 'rule' });
        P.guide('gd', qd, s.probe, { x: lab.q + '_d', h: false });
        P.guide('gs', qs, s.probe, { x: lab.q + '_s', h: false });
        if (Math.abs(gap) > 0.8) P.bracket('gap', Math.min(qd, qs), Math.max(qd, qs), s.probe, gap > 0 ? 'Shortage' : 'Surplus', { dy: gap > 0 ? 12 : -12, below: gap > 0 });
        P.handle('pr~h', 100, s.probe, { cls: 'ns' }, dProbe);
        R('p', 'Current price', money(fmt.n(s.probe)));
        R('qd', 'Quantity demanded', fmt.n(qd, 0));
        R('qs', 'Quantity supplied', fmt.n(qs, 0));
        R('gap', gap > 0.8 ? 'Shortage' : gap < -0.8 ? 'Surplus' : 'Gap', fmt.n(Math.abs(gap), 0), null, false, true);
        msg.push(gap > 0.8 ? `Below equilibrium, buyers want more than sellers offer. Unsatisfied buyers bid the price <b>up</b>.`
          : gap < -0.8 ? `Above equilibrium, sellers offer more than buyers want. Unsold stock pushes the price <b>down</b>.`
            : `Quantity demanded equals quantity supplied. No pressure on price: this is <b>equilibrium</b>.`);
      } else if (m.tr) {
        // --- open economy ---
        const t = m.tr, imp = t.mode === 'import';
        P.area('cs', csPoly(t.qd, t.P), { k: 'cs', op: ar * fo('cs') });
        P.area('ps', psPoly(t.qs, t.P), { k: 'ps', op: ar * fo('ps') });
        if (t.tariffRev > 0.5) P.area('tr', [[t.qs, t.pw], [t.qd, t.pw], [t.qd, t.pw + t.tau], [t.qs, t.pw + t.tau]], { k: 'gov', op: ar * fo('gov') });
        if (t.rent > 0.5 && s.iqOn > 0.02) P.area('rent', [[t.qs, t.pw + t.tau], [t.qd, t.pw + t.tau], [t.qd, t.P], [t.qs, t.P]], { k: 'rent', op: ar * fo('rent') });
        if (imp && t.DWL > 0.5) {
          P.area('dw1', [[t.qsF, t.pw], [t.qs, t.pw], [t.qs, t.P]], { k: 'dwl', op: fo('dwl') });
          P.area('dw2', [[t.qd, t.pw], [t.qdF, t.pw], [t.qd, t.P]], { k: 'dwl', op: fo('dwl') });
        }
        P.guide('ge', m.Qe, m.Pe, { cls: 'faint', dotCls: 'hollow', v: false, y: lab.p + '_{dom}' });
        P.hline('pw', t.pw, { cls: 'rule', label: 'World price', lx: 96, below: true });
        if (imp && t.P > t.pw + 0.4) P.hline('pt', t.P, { cls: 'rule soft', label: s.iqOn > 0.5 && t.rent > 0.5 ? 'Price with quota' : 'World price + tariff', lx: 96 });
        P.guide('gs', t.qs, t.P, { x: lab.q + '_s', h: false });
        P.guide('gd', t.qd, t.P, { x: lab.q + '_d', h: false });
        P.ylab('pwl', t.pw, 'P_w');
        if (t.P > t.pw + 3) P.ylab('ptl', t.P, 'P_t');
        if (Math.abs(t.M) > 1.5) P.bracket('imp', Math.min(t.qs, t.qd), Math.max(t.qs, t.qd), t.P, imp ? 'Imports' : 'Exports', { dy: 12, below: true });
        P.handle('pw~h', 100, s.pw, { cls: 'ns' }, dPw);
        R('t_p', 'Domestic price', money(fmt.n(t.P)));
        R('t_qd', 'Domestic quantity demanded', fmt.n(t.qd, 0));
        R('t_qs', 'Domestic quantity supplied', fmt.n(t.qs, 0));
        R('t_m', imp ? 'Imports' : 'Exports', fmt.n(Math.abs(t.M), 0), null, false, true);
        R('t_cs', 'Consumer surplus', t.CS > 2e5 ? 'unbounded' : fmt.$i(t.CS), 'cs');
        R('t_ps', 'Producer surplus', fmt.$i(t.PS), 'ps');
        R('t_tr', 'Tariff revenue', fmt.$i(t.tariffRev), 'gov', !(s.tarOn > 0.5));
        R('t_rent', 'Quota rent to licence holders', fmt.$i(t.rent), 'rent', !(s.iqOn > 0.5));
        R('t_ts', 'Total surplus', t.TS > 2e5 ? 'unbounded' : fmt.$i(t.TS));
        R('t_dwl', 'Deadweight loss vs. free trade', fmt.$i(t.DWL), 'dwl', false, t.DWL > 0.5);
        R('t_gain', 'Gain over no trade', fmt.$i(t.gain));
        if (!imp) msg.push('The world price is above the domestic equilibrium, so producers sell abroad. Domestic price rises to the world price; producers gain more than consumers lose.');
        else if (t.M < 0.6) msg.push('This barrier is prohibitive: the protected price reaches the no-trade equilibrium and imports stop.');
        else if (s.tarOn > 0.5 || (s.iqOn > 0.5 && t.rent > 0.5)) msg.push('Protection raises the domestic price. Producers gain, consumers lose more, and two triangles vanish: extra high-cost domestic output and purchases no longer made.');
        else msg.push('The world price is below the domestic equilibrium, so the country imports the gap between what buyers want and what domestic firms supply. Consumers gain more than producers lose.');
      } else {
        // --- closed economy with any stack of interventions ---
        const Q = m.Q, wedge = m.Pb - m.Ps, ext = m.eb > 0.3 || m.ec > 0.3;
        if (Q > 0.05) {
          P.area('cs', csPoly(Q, m.Pb), { k: 'cs', op: ar * fo('cs') });
          P.area('ps', psPoly(Q, m.Ps), { k: 'ps', op: ar * fo('ps') });
        }
        if (wedge > 0.3) P.area('tax', [[0, m.Ps], [Q, m.Ps], [Q, m.Pb], [0, m.Pb]], { k: 'gov', op: ar * fo('gov') });
        if (wedge < -0.3) P.area('subc', [[0, m.Pb], [Q, m.Pb], [Q, m.Ps], [0, m.Ps]], { k: 'sub', op: ar * fo('sub') });
        if (m.DWL > 0.5) P.band('dwl', q => Math.min(cap, m.MSB(q)), m.MSC, Math.min(Q, m.Qo), Math.max(Q, m.Qo), { k: 'dwl', op: fo('dwl'), n: 24 });
        const moved = Math.abs(Q - m.Qe) > 0.6 || Math.abs(m.Pb - m.Pe) > 0.6 || Math.abs(m.Ps - m.Pe) > 0.6;
        if (moved) P.guide('ge', m.Qe, m.Pe, { cls: 'faint', x: lab.q + '_e', y: lab.p + '_e', dotCls: 'hollow' });
        if (ext && Math.abs(m.Qo - m.Qe) > 0.6) P.guide('go', m.Qo, m.Po, { cls: 'faint', x: lab.q + '_{so}', h: false, dotCls: 'ring' });
        const qn = m.pin === 'ceil' ? '_s' : m.pin === 'floor' ? '_d' : moved ? '_1' : '_e';
        if (Math.abs(wedge) > 0.3) {
          P.guide('gb', Q, m.Pb, { x: lab.q + qn, y: lab.p + '_b' });
          P.guide('gs', Q, m.Ps, { y: lab.p + '_s', v: false });
        } else P.guide('gb', Q, m.Pb, { x: lab.q + qn, y: lab.p + (m.pin === 'ceil' ? '_c' : m.pin === 'floor' ? '_f' : moved ? '_1' : '_e') });
        if (m.shortage > 0.8) { P.guide('gx', m.qd, m.P, { x: lab.q + '_d', h: false }); P.bracket('gap', Q, m.qd, m.P, 'Shortage', { dy: 12, below: true }); }
        if (m.surplus > 0.8) { P.guide('gx', Q + m.surplus, m.P, { x: lab.q + '_s', h: false }); P.bracket('gap', Q, Q + m.surplus, m.P, 'Surplus', { dy: -12 }); }
        if (s.ceilOn > 0.02) { P.hline('ceil', s.ceil, { cls: 'rule', label: 'Price ceiling', op: s.ceilOn, lx: 96 }); P.handle('ceil~h', 100, s.ceil, { cls: 'ns', op: s.ceilOn }, dCeil); }
        if (s.floorOn > 0.02) { P.hline('floor', s.floor, { cls: 'rule', label: 'Price floor', op: s.floorOn, below: true, lx: 96 }); P.handle('floor~h', 100, s.floor, { cls: 'ns', op: s.floorOn }, dFloor); }
        if (s.quotaOn > 0.02) { P.vline('quota', s.quota, { cls: 'rule', label: 'Quota', op: s.quotaOn }); P.handle('quota~h', s.quota, 100, { cls: 'ew', op: s.quotaOn }, dragQuota); }

        const pc = m.pin || m.quotaBind;
        const pr = v => (v > 400 ? 'off the chart' : (v < -0.05 ? '−' : '') + money(fmt.n(Math.abs(v)))), big = v => (Math.abs(v) > 2e5 ? 'unbounded' : fmt.$i(v));
        const split = s.taxOn > 0.5 || s.subOn > 0.5;
        R('post', 'Posted price', pr(m.P), null, !(split && Math.abs(m.P - m.Pb) > 0.3 && Math.abs(m.P - m.Ps) > 0.3));
        R('pb', split ? `Buyers pay · ${sub(lab.p + '_b')}` : lab.y, pr(m.Pb));
        R('ps_', `Sellers keep · ${sub(lab.p + '_s')}`, pr(m.Ps), null, !split);
        R('q', 'Quantity exchanged', fmt.n(Q, 0));
        R('gap', m.pin === 'floor' ? 'Surplus (unsold)' : 'Shortage', fmt.n(m.pin === 'floor' ? m.surplus : m.shortage, 0), null, !(m.shortage > 0.8 || m.surplus > 0.8), true);
        R('cs', 'Consumer surplus', m.csInf ? 'unbounded' : fmt.$i(m.CS), 'cs');
        R('ps', 'Producer surplus', big(m.PSv), 'ps');
        R('tax', 'Tax revenue', fmt.$i(m.taxRev), 'gov', !(s.taxOn > 0.5));
        R('subc', 'Cost of subsidy', fmt.$i(m.subCost), 'sub', !(s.subOn > 0.5));
        R('ec', 'External cost on bystanders', fmt.$i(m.extCost), null, !(s.extCOn > 0.5));
        R('eb', 'External benefit to bystanders', fmt.$i(m.extBen), null, !(s.extBOn > 0.5));
        R('ts', ext ? 'Total surplus to society' : 'Total surplus', m.csInf ? 'unbounded' : big(m.TS));
        R('dwl', 'Deadweight loss', big(m.DWL), 'dwl', false, m.DWL > 0.5);
        const single = s.taxOn > 0.5 && !pc && !(s.subOn > 0.5);
        R('inc', 'Tax burden: buyers / sellers', single ? `${fmt.n((m.Pb - m.Pe) / (m.t || 1) * 100, 0)}% / ${fmt.n((m.Pe - m.Ps) / (m.t || 1) * 100, 0)}%` : '', null, !(single && has('tax')));

        if (s.ceilOn > 0.5) msg.push(m.pin === 'ceil' ? 'The ceiling is <b>binding</b>: it sits below the market price, so quantity supplied falls short of quantity demanded.' : 'This ceiling is <b>not binding</b>. A maximum price above what the market charges changes nothing.');
        if (s.floorOn > 0.5) msg.push(m.pin === 'floor' ? 'The floor is <b>binding</b>: it sits above the market price, so sellers offer more than buyers take.' : 'This floor is <b>not binding</b>. A minimum price below what the market pays changes nothing.');
        if (s.quotaOn > 0.5) msg.push(m.quotaBind ? 'The quota caps output below the market quantity. Buyers bid the price up; the gap above the supply curve is rent for licence holders.' : 'The quota is above the quantity already traded, so it does not bind.');
        if (single) msg.push(`The tax drives a wedge between ${sub(lab.p + '_b')} and ${sub(lab.p + '_s')}. The split of the burden depends only on the slopes: the less elastic side carries more, whoever writes the cheque.`);
        if (s.subOn > 0.5 && !pc && !(s.taxOn > 0.5) && !ext) msg.push('The subsidy pushes quantity past the efficient level: units are made that cost more than buyers value them, and taxpayers cover the gap.');
        if (ext) msg.push(m.DWL < 0.6 ? 'Marginal social benefit equals marginal social cost at this quantity. The externality is fully internalised: no deadweight loss.'
          : Q > m.Qo ? `The market produces more than the socially optimal ${sub(lab.q + '_{so}')}. Every unit past it costs society more than it is worth.`
            : `The market produces less than the socially optimal ${sub(lab.q + '_{so}')}. Units worth more to society than they cost go unmade.`);
        if (!msg.length && cfg.hint) msg.push(cfg.hint);
        if (cells) {
          const key = (dMoved ? Math.sign(s.dS) : 0) + ',' + (sMoved ? Math.sign(s.sS) : 0);
          for (const k in cells) cells[k].classList.toggle('on', k === key);
        }
      }
      RO.set(rows);
      note.set(msg.join(' '));
      P.end();
    }
    A.kick();
  };

  /* ============ Midpoint elasticity between two draggable points, with the revenue test ============ */
  AP.figs.elastic2 = (host, cfg) => {
    const isD = cfg.kind !== 'S';
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { h: isD ? 320 : 400, xmax: 100, ymax: 100, xl: 'Quantity', yl: 'Price', xt: [25, 50, 75], yt: [25, 50, 75] });
    const P2 = isD ? new AP.Plot(F.stage, { h: 210, mt: 26, xmax: 100, ymax: 2600, xl: 'Quantity', yl: 'Total revenue' }) : null;
    const RO = ui.readout(), note = ui.note(), eq = h('div', { class: 'eqn' });
    F.out.append(eq, RO.el, note.el);
    // Demand P = 100 - k·Q, points placed by quantity. Supply pivots about (40,40), points placed by price
    // so that a vertical (market-period) curve still has two distinct points.
    const A = new AP.Anim(isD ? { a: 20, b: 40, k: 1 } : { a: 32, b: 52, th: 60 }, draw);
    const qOfP = (s, p) => 40 + (p - 40) / Math.tan(s.th * RAD);
    const lim = s => (isD ? [2, Math.min(100, 100 / s.k) - 2] : [Math.max(4, 40 - 36 * Math.tan(s.th * RAD)), Math.min(96, 40 + 56 * Math.tan(s.th * RAD))]);
    const fit = o => { const s = Object.assign({}, A.t, o), l = lim(s); o.a = clamp(s.a, l[0], l[1]); o.b = clamp(s.b, l[0], l[1]); return o; };
    const dragPt = key => (ph, p) => { if (ph === 'move') A.set(fit({ [key]: Math.round(isD ? p[0] : p[1]) })); };
    const dA = dragPt('a'), dB = dragPt('b');
    if (isD) F.ctl.append(ui.group('Curve', ui.slider('Demand slope', { min: 0.5, max: 2.5, step: 0.1, val: 1, fmt: v => (v < 1 ? 'flatter' : v > 1 ? 'steeper' : 'baseline') }, v => A.set(fit({ k: v }))).el));
    else F.ctl.append(ui.group('Time producers have to respond',
      ui.seg([[89.9, 'Market period'], [60, 'Short run'], [24, 'Long run']], 60, v => A.set(fit({ th: v }), { tau: 0.25 }), 'Time horizon').el,
      h('p', { class: 'fine', text: 'In the instant after a price change output is fixed. Given time, firms hire, build and enter, so supply grows more elastic.' })));
    F.ctl.append(h('p', { class: 'fine', text: 'Drag points A and B along the curve.' }));
    function draw(s) {
      const g = q => 100 - s.k * q;
      const qa = isD ? s.a : qOfP(s, s.a), qb = isD ? s.b : qOfP(s, s.b), pa = isD ? g(s.a) : s.a, pb = isD ? g(s.b) : s.b;
      P.begin();
      if (isD) {
        P.fn('c', g, 0, 100, { cls: 'c-main', label: 'D', n: 2 });
        P.area('ra', [[0, 0], [qa, 0], [qa, pa], [0, pa]], { k: 'cs', op: 0.8 });
        P.area('rb', [[0, 0], [qb, 0], [qb, pb], [0, pb]], { k: 'ps', op: 0.8 });
        const qmid = 50 / s.k;
        if (qmid < 96) { P.text('u', qmid, g(qmid), 'unit elastic', { dx: 10, dy: 3, cls: 'bl' }); P.dot('ud', qmid, g(qmid), { cls: 'hollow', r: 3 }); }
        P.text('e1', qmid / 2, g(qmid / 2), 'elastic', { dx: 10, dy: 3, cls: 'bl' });
        if (qmid * 1.5 < 96) P.text('e2', qmid * 1.5, g(qmid * 1.5), 'inelastic', { dx: 10, dy: 3, cls: 'bl' });
      } else P.ray('c', 40, 40, Math.cos(s.th * RAD), Math.sin(s.th * RAD), { cls: 'c-main', label: 'S' });
      P.guide('ga', qa, pa, { x: 'Q_A', y: 'P_A' }); P.guide('gb', qb, pb, { x: 'Q_B', y: 'P_B' });
      P.text('ta', qa, pa, 'A', { dx: 9, dy: isD ? -8 : 14, cls: 'cl' }); P.text('tb', qb, pb, 'B', { dx: 9, dy: isD ? -8 : 14, cls: 'cl' });
      P.handle('ha', qa, pa, { cls: isD ? 'ew' : 'ns' }, dA); P.handle('hb', qb, pb, { cls: isD ? 'ew' : 'ns' }, dB);
      P.end();
      const dq = (qb - qa) / ((qa + qb) / 2), dp = (pb - pa) / ((pa + pb) / 2);
      const same = Math.abs(qa - qb) < 0.3 && Math.abs(pa - pb) < 0.3;
      const e = Math.abs(dp) < 1e-9 ? Infinity : Math.abs(dq / dp);
      const kind = same ? '—' : e > 50 ? 'perfectly elastic' : e < 0.02 ? 'perfectly inelastic' : Math.abs(e - 1) < 0.03 ? 'unit elastic' : e > 1 ? 'elastic' : 'inelastic';
      eq.innerHTML = `<span class="eq-l">E<sub>${isD ? 'd' : 's'}</sub> =</span><span class="frac"><span>%ΔQ</span><span>%ΔP</span></span><span>=</span>` +
        `<span class="frac"><span>${fmt.n(dq * 100)}%</span><span>${fmt.n(dp * 100)}%</span></span><span>=</span><b>${same ? '—' : e < 99 ? fmt.n(e, 2) : '∞'}</b>`;
      const rows = [{ k: 'k', label: 'Between A and B', v: kind, em: true }];
      if (isD) {
        const ta = pa * qa, tb = pb * qb;
        rows.push({ k: 'ta', label: 'Total revenue at A', v: fmt.$i(ta), sw: 'cs' }, { k: 'tb', label: 'Total revenue at B', v: fmt.$i(tb), sw: 'ps' });
        const down = pb < pa, up = tb > ta + 0.5, flat = Math.abs(tb - ta) <= 0.5;
        note.set(same ? 'Separate the points to compare them.' : flat ? 'Price changed and total revenue did not: demand is <b>unit elastic</b> across this stretch.'
          : `From A to B the price ${down ? 'falls' : 'rises'} and total revenue ${up ? 'rises' : 'falls'}. Price and revenue move ${down === up ? 'in <b>opposite</b> directions, so demand is <b>elastic</b>' : '<b>together</b>, so demand is <b>inelastic</b>'} here.`);
        P2.begin();
        P2.fn('tr', q => q * g(q), 0, Math.min(100, 100 / s.k), { cls: 'c-main', label: 'TR' });
        P2.guide('a', qa, ta, { h: false }); P2.guide('b', qb, tb, { h: false });
        P2.text('ta', qa, ta, 'A', { dy: -9, anchor: 'middle', cls: 'cl' }); P2.text('tb', qb, tb, 'B', { dy: -9, anchor: 'middle', cls: 'cl' });
        if (50 / s.k < 98) P2.guide('mx', 50 / s.k, 2500 / s.k, { cls: 'faint', dotCls: 'hollow', h: false, x: 'max TR' });
        P2.end();
      } else {
        const icpt = 40 - 40 * Math.tan(s.th * RAD);
        note.set(s.th > 89 ? 'A vertical supply curve: quantity cannot respond at all, so supply is <b>perfectly inelastic</b>.'
          : icpt > 1 ? 'Extended, this line meets the price axis, so supply is <b>elastic</b> at every point on it.'
            : icpt < -1 ? 'Extended, this line meets the quantity axis, so supply is <b>inelastic</b> at every point on it.'
              : 'A straight supply line through the origin is unit elastic everywhere.');
      }
      RO.set(rows);
    }
    A.kick();
  };

  /* ============ Constant-elasticity demand: the five cases and the revenue rectangle ============ */
  AP.figs.elasticCases = host => {
    const F = ui.fig(); host.append(F.el);
    const P = new AP.Plot(F.stage, { xmax: 100, ymax: 100, xl: 'Quantity', yl: 'Price', xt: [25, 50, 75], yt: [25, 50, 75] });
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    // u in [0,1] maps to elasticity e = u/(1-u): 0 → vertical, 0.5 → unit, 1 → horizontal
    const A = new AP.Anim({ u: 0.5, p: 50 }, draw);
    const cases = [[0, 'Perfectly inelastic', 'E<sub>d</sub> = 0'], [0.3, 'Inelastic', 'E<sub>d</sub> &lt; 1'], [0.5, 'Unit elastic', 'E<sub>d</sub> = 1'], [0.72, 'Elastic', 'E<sub>d</sub> &gt; 1'], [1, 'Perfectly elastic', 'E<sub>d</sub> = ∞']];
    const sg = ui.seg(cases.map(c => [c[0], c[1]]), 0.5, v => A.set({ u: v }, { tau: 0.25 }), 'Elasticity case');
    sg.el.classList.add('wrap');
    F.ctl.append(ui.group('Five cases', sg.el), h('p', { class: 'fine', text: 'Drag the price up and down and watch the revenue rectangle.' }));
    const dP = (ph, p) => { if (ph === 'move') A.set({ p: clamp(Math.round(p[1]), 12, 92) }); };
    function draw(s) {
      const u = clamp(s.u, 0.001, 0.999), e = u / (1 - u);
      const qOf = p => (s.u >= 0.999 ? (Math.abs(p - 50) < 0.5 ? 50 : p > 50 ? 0 : 100) : 50 * Math.pow(p / 50, -e));
      const pOf = q => 50 * Math.pow(q / 50, -1 / e);
      P.begin();
      if (s.u >= 0.995) P.line('c', 0, 50, 100, 50, { cls: 'c-main' }); else if (s.u <= 0.005) P.line('c', 50, 0, 50, 100, { cls: 'c-main' });
      else P.fn('c', pOf, 1, 100, { cls: 'c-main', n: 120 });
      // keep the price where the quantity it implies still fits on the axis, so revenue is never understated
      const p = s.u >= 0.995 ? 50 : Math.max(s.p, Math.min(50, 50 * Math.pow(2, -1 / e))), q = clamp(qOf(p), 0, 100);
      P.area('tr', [[0, 0], [q, 0], [q, p], [0, p]], { k: 'cs' });
      P.guide('g', q, p, { x: 'Q', y: 'P' });
      P.handle('hp', 0, p, { cls: 'ns' }, dP);
      P.end();
      const c = cases.reduce((b, x) => (Math.abs(x[0] - s.u) < Math.abs(b[0] - s.u) ? x : b));
      RO.set([{ k: 'e', label: 'Elasticity', v: s.u >= 0.995 ? '∞' : fmt.n(e, 2) }, { k: 'p', label: 'Price', v: fmt.$(p) }, { k: 'q', label: 'Quantity demanded', v: fmt.n(q, 0) },
        { k: 'tr', label: 'Total revenue (P × Q)', v: fmt.$i(p * q), sw: 'cs', em: true }]);
      note.set({ 0: 'Buyers take the same quantity at any price, so revenue rises one-for-one with price. Think life-saving medicine.',
        0.3: 'Quantity responds less than price. A higher price loses few sales, so revenue <b>rises</b> with price.',
        0.5: 'Quantity changes by the same percentage as price. The rectangle changes shape but never area: revenue is constant.',
        0.72: 'Quantity responds more than price. A higher price drives off many buyers, so revenue <b>falls</b> as price rises.',
        1: 'Buyers will take any amount at this one price and nothing above it. This is the demand curve a perfectly competitive firm faces.' }[c[0]]);
    }
    A.kick();
  };

  /* ============ Income and cross-price elasticity on a number line ============ */
  AP.figs.elasticOther = host => {
    const F = ui.fig(); host.append(F.el);
    const st = { mode: 'inc', dx: 10, dq: 5 };
    const A = new AP.Anim({ e: 0.5, sh: 5 }, draw);
    const W = 560, H = 150, line = h('div', { class: 'nl' });
    F.stage.append(line);
    const P = new AP.Plot(F.stage, { h: 300, xmax: 100, ymax: 100, xl: 'Quantity', yl: 'Price' });
    const svg = AP.sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot' }); line.append(svg);
    const X = v => 40 + (clamp(v, -3, 3) + 3) / 6 * (W - 80);
    const zones = AP.sv('g'), mark = AP.sv('g', { class: 'nl-m' });
    svg.append(AP.sv('path', { class: 'ax', d: `M40 90H${W - 40}` }), zones, mark);
    for (let v = -3; v <= 3; v++) { const t = AP.sv('text', { class: 'tk', x: X(v), y: 112, 'text-anchor': 'middle' }); t.textContent = v; svg.append(AP.sv('path', { class: 'ax', d: `M${X(v)} 86v8` }), t); }
    mark.append(AP.sv('circle', { class: 'dot', r: 6, cy: 90 }), AP.sv('path', { class: 'ax', d: 'M0 84V44' }));
    const mt = AP.sv('text', { class: 'tx cl', y: 34, 'text-anchor': 'middle' }); mark.append(mt);
    const RO = ui.readout(), note = ui.note(); F.out.append(RO.el, note.el);
    const zoneDefs = {
      inc: [[-3, 0, 'Inferior good'], [0, 1, 'Normal · necessity'], [1, 3, 'Normal · luxury']],
      cross: [[-3, 0, 'Complements'], [0, 3, 'Substitutes']],
    };
    function zonesDraw() {
      zones.textContent = '';
      zoneDefs[st.mode].forEach(([a, b, t], i) => {
        const y = 132, tx = AP.sv('text', { class: 'tx bl', x: (X(a) + X(b)) / 2, y: y + 12, 'text-anchor': 'middle' }); tx.textContent = t;
        zones.append(AP.sv('path', { class: 'br', d: `M${X(a) + 3} ${y - 6}v6H${X(b) - 3}v-6` }), tx);
      });
    }
    const sx = ui.slider('% change in income', { min: -20, max: 20, val: 10, fmt: v => fmt.sgn(v) + '%' }, v => { st.dx = v; upd(); });
    const sq = ui.slider('% change in quantity demanded', { min: -30, max: 30, val: 5, fmt: v => fmt.sgn(v) + '%' }, v => { st.dq = v; upd(); });
    const sg = ui.seg([['inc', 'Income elasticity'], ['cross', 'Cross-price elasticity']], 'inc', v => {
      st.mode = v; sx.el.querySelector('.sl-l').textContent = v === 'inc' ? '% change in income' : '% change in price of good B'; zonesDraw(); upd();
    }, 'Which elasticity');
    F.ctl.append(ui.group('Measure', sg.el), ui.group('Observed changes', sx.el, sq.el));
    function upd() { A.set({ e: st.dx === 0 ? 0 : st.dq / st.dx, sh: st.dq }); }
    function draw(s) {
      mark.setAttribute('transform', `translate(${X(s.e)} 0)`);
      mt.textContent = st.dx === 0 ? 'undefined' : fmt.n(s.e, 2);
      P.begin();
      P.ray('D0', 50, 50, 1, -1, { cls: 'ghost', label: 'D_1', lcls: 'faint' });
      P.ray('D', 50 + s.sh * 0.9, 50, 1, -1, { cls: 'c-main', label: 'D_2' });
      P.text('ar', 50 + s.sh * 0.45, 50, s.sh > 0.5 ? '→' : s.sh < -0.5 ? '←' : '', { anchor: 'middle', dy: -8, cls: 'cl' });
      P.end();
      const e = st.dx === 0 ? NaN : st.dq / st.dx;
      const kind = isNaN(e) ? '—' : st.mode === 'inc' ? (e < 0 ? 'Inferior good' : e === 0 ? 'Income-neutral' : e <= 1 ? 'Normal good (necessity)' : 'Normal good (luxury)')
        : (e < 0 ? 'Complements' : e === 0 ? 'Unrelated goods' : 'Substitutes');
      RO.set([{ k: 'f', label: st.mode === 'inc' ? 'E<sub>I</sub> = %ΔQ<sub>d</sub> ÷ %Δincome' : 'E<sub>AB</sub> = %ΔQ<sub>d</sub> of A ÷ %ΔP of B', v: isNaN(e) ? '—' : fmt.n(e, 2) }, { k: 'k', label: 'Classification', v: kind, em: true }]);
      note.set(isNaN(e) ? 'Move the first slider off zero: the elasticity divides by that change.' : st.mode === 'inc'
        ? (e < 0 ? 'Income and demand move in opposite directions. People trade away from this good when they can afford better.' : e > 1 ? 'Demand grows faster than income: a luxury.' : 'Demand rises with income, but less than proportionally: a necessity.')
        : (e < 0 ? 'When B gets dearer, people buy less of A too. The goods are used together.' : e > 0 ? 'When B gets dearer, buyers switch to A. The goods compete.' : 'B\'s price leaves demand for A untouched.'));
    }
    zonesDraw(); upd();
  };
})();
