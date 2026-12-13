// Shared toolkit: DOM helpers, eased state, an SVG plot with draggable parts, and small controls.
(function () {
  'use strict';
  const AP = window.AP = { figs: {}, units: [], econ: window.APEcon };
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = AP.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  AP.lerp = (a, b, t) => a + (b - a) * t;
  const reduced = AP.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(9)) if (kid != null && kid !== false) e.append(kid);
    return e;
  }
  function sv(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  AP.h = h; AP.sv = sv;

  const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const fmt = AP.fmt = {
    n: (v, d) => { const r = +(+v).toFixed(d == null ? 1 : d); return Object.is(r, -0) ? '0' : String(r); },
    i: v => nf0.format(Math.round(v) || 0),
    $: (v, d) => (v < -0.0499 ? '−' : '') + '$' + fmt.n(Math.abs(v), d),
    $i: v => (Math.round(v) < 0 ? '−' : '') + '$' + nf0.format(Math.abs(Math.round(v)) || 0),
    sgn: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v),
  };
  // "P_b" or "Q_{so}" -> HTML with subscripts
  AP.sub = s => String(s).replace(/_\{([^}]+)\}|_([A-Za-z0-9*])/g, (m, a, b) => '<sub>' + (a || b) + '</sub>');

  /* ---------- Eased state: numeric keys glide toward their targets ---------- */
  class Anim {
    constructor(init, draw) { this.c = Object.assign({}, init); this.t = Object.assign({}, init); this.d0 = {}; this.draw = draw; this.tau = 0.12; this.raf = 0; }
    set(o, opt) {
      for (const k in o) if (typeof o[k] === 'number' && typeof this.c[k] === 'number') this.d0[k] = Math.abs(o[k] - this.c[k]);
      Object.assign(this.t, o);
      this._tau = (opt && opt.tau) || 0;
      if ((opt && opt.snap) || reduced) for (const k in o) this.c[k] = o[k];
      this.kick();
    }
    kick() { if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(ts => this.step(ts)); } }
    step(ts) {
      this.raf = 0;
      const dt = this.last ? Math.min(0.05, (ts - this.last) / 1000) : 0.016; this.last = ts;
      const tau = this._tau || this.tau, k = 1 - Math.exp(-dt / tau);
      let moving = false;
      for (const key in this.t) {
        const tv = this.t[key], cv = this.c[key];
        if (typeof tv !== 'number' || typeof cv !== 'number') { this.c[key] = tv; continue; }
        const d = tv - cv;
        // ease out, but never slower than a steady glide, so values land instead of creeping for seconds
        if (Math.abs(d) > 1e-4 + 2e-4 * Math.abs(tv)) { this.c[key] = cv + Math.sign(d) * Math.min(Math.abs(d), Math.max(Math.abs(d) * k, (this.d0[key] || 0) * dt / (4 * tau))); moving = true; } else this.c[key] = tv;
      }
      this.draw(this.c);
      if (moving) this.raf = requestAnimationFrame(t2 => this.step(t2)); else this._tau = 0;
    }
  }
  AP.Anim = Anim;

  /* ---------- Plot: redraw-everything API over retained SVG nodes ---------- */
  let uid = 0;
  const r1 = v => Math.round(v * 10) / 10;
  function rich(e, str) {
    e.textContent = '';
    const re = /_\{([^}]+)\}|_([A-Za-z0-9*])/g;
    let i = 0, m, back = 0;
    const add = (t, isSub) => {
      const ts = sv('tspan'); ts.textContent = t;
      if (isSub) { ts.setAttribute('dy', 3); ts.setAttribute('class', 'sub'); back = -3; }
      else if (back) { ts.setAttribute('dy', back); back = 0; }
      e.append(ts);
    };
    while ((m = re.exec(str))) { if (m.index > i) add(str.slice(i, m.index)); add(m[1] || m[2], true); i = re.lastIndex; }
    if (i < str.length) add(str.slice(i));
  }
  const textW = s => String(s).replace(/_\{?|\}/g, '').length * 6.4;

  class Plot {
    constructor(host, o) {
      o = this.o = Object.assign({ w: 560, h: 430, ml: 44, mr: 34, mt: 30, mb: 44, xmax: 100, ymax: 100, xl: 'Quantity', yl: 'Price' }, o);
      this.xmax = o.xmax; this.ymax = o.ymax;
      this.id = 'p' + (++uid);
      const svg = this.svg = sv('svg', { viewBox: `0 0 ${o.w} ${o.h}`, class: 'plot', role: 'img', 'aria-label': o.aria || `${o.yl} against ${o.xl}` });
      const defs = sv('defs'), cp = sv('clipPath', { id: this.id + 'c' });
      cp.append(sv('rect', { x: o.ml, y: o.mt - 12, width: o.w - o.ml - o.mr + 14, height: o.h - o.mt - o.mb + 12 }));
      defs.append(cp); svg.append(defs);
      this.L = {};
      for (const n of ['area', 'axis', 'guide', 'curve', 'mark', 'label', 'hit']) {
        const g = sv('g', { class: 'L-' + n });
        if (n === 'area' || n === 'curve') g.setAttribute('clip-path', `url(#${this.id}c)`);
        svg.append(g); this.L[n] = g;
      }
      const x0 = o.ml, y0 = o.h - o.mb, x1 = o.w - o.mr, y1 = o.mt;
      this.L.axis.append(sv('path', { class: 'ax', d: `M${x0} ${y1 - 12}V${y0}H${x1 + 14}` }));
      this.ylT = sv('text', { class: 'axt', x: 4, y: 12 }); this.ylT.textContent = o.yl;
      this.xlT = sv('text', { class: 'axt', x: o.w - 2, y: o.h - 4, 'text-anchor': 'end' }); this.xlT.textContent = o.xl;
      this.L.axis.append(this.ylT, this.xlT);
      this.tk = [];
      const mkT = (axis, v, label) => {
        const t = sv('text', { class: 'tk', 'text-anchor': axis === 'x' ? 'middle' : 'end' }); t.textContent = label == null ? v : label;
        const m = sv('path', { class: 'tkm' });
        this.L.axis.append(m, t); this.tk.push({ axis, v, t, m });
      };
      (o.xt || []).forEach(v => mkT('x', v)); (o.yt || []).forEach(v => mkT('y', v));
      this.els = new Map(); this.seen = new Set(); this.ax = { x: [], y: [] }; this.labs = [];
      host.append(svg);
    }
    X(v) { return this.o.ml + v / this.xmax * (this.o.w - this.o.ml - this.o.mr); }
    Y(v) { return this.o.h - this.o.mb - v / this.ymax * (this.o.h - this.o.mt - this.o.mb); }
    pt(ev) {
      const r = this.svg.getBoundingClientRect(), o = this.o;
      const px = (ev.clientX - r.left) / r.width * o.w, py = (ev.clientY - r.top) / r.height * o.h;
      return [(px - o.ml) / (o.w - o.ml - o.mr) * this.xmax, (o.h - o.mb - py) / (o.h - o.mt - o.mb) * this.ymax];
    }
    begin() { this.seen.clear(); this.ax.x.length = 0; this.ax.y.length = 0; this.labs.length = 0; }
    end() {
      for (const [id, e] of this.els) {
        const on = this.seen.has(id);
        if (!on && e._op !== 0) { e._op = 0; e.style.opacity = 0; }
        if (e._live !== on) { e._live = on; e.style.pointerEvents = on ? '' : 'none'; }
      }
      this._layout();
    }
    _e(id, tag, layer, cls) {
      let e = this.els.get(id);
      if (!e) {
        e = sv(tag, cls ? { class: cls } : null); e.style.opacity = 0; e._op = 0; e._fresh = true;
        this.L[layer].append(e); this.els.set(id, e);
      } else if (cls != null && e._cls !== cls) e.setAttribute('class', cls);
      e._cls = cls; this.seen.add(id); return e;
    }
    _op(e, op) {
      op = op == null ? 1 : clamp(op, 0, 1);
      if (e._fresh) { e._fresh = false; e._op = op; requestAnimationFrame(() => { e.style.opacity = e._op; }); }
      else if (e._op !== op) { e._op = op; e.style.opacity = op; }
    }
    path(id, d, cls, op, layer) {
      const e = this._e(id, 'path', layer || 'curve', cls);
      if (e._d !== d) { e.setAttribute('d', d); e._d = d; }
      this._op(e, op); return e;
    }
    line(id, x1, y1, x2, y2, o) {
      o = o || {};
      return this.path(id, `M${r1(this.X(x1))} ${r1(this.Y(y1))}L${r1(this.X(x2))} ${r1(this.Y(y2))}`, 'ln ' + (o.cls || ''), o.op, o.layer);
    }
    // Infinite straight line through (x0,y0) with direction (dx,dy), clipped to the plot box.
    clip(x0, y0, dx, dy) {
      let t0 = -1e12, t1 = 1e12;
      const edge = (p, q) => {
        if (Math.abs(p) < 1e-12) return q >= 0;
        const r = q / p;
        if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
        return true;
      };
      if (edge(-dx, x0) && edge(dx, this.xmax - x0) && edge(-dy, y0) && edge(dy, this.ymax - y0))
        return [[x0 + t0 * dx, y0 + t0 * dy], [x0 + t1 * dx, y0 + t1 * dy]];
      return null;
    }
    ray(id, x0, y0, dx, dy, o) {
      o = o || {};
      const seg = this.clip(x0, y0, dx, dy);
      if (!seg) return null;
      this.line(id, seg[0][0], seg[0][1], seg[1][0], seg[1][1], o);
      if (o.label) this._endLabel(id, o.at === 'a' ? seg[0] : seg[1], o.label, o);
      return seg;
    }
    _endLabel(id, pt, label, o) {
      const x = Math.min(pt[0], this.xmax), y = clamp(pt[1], 0, this.ymax);
      let dx = 6, dy = 4, an = 'start';
      if (y >= this.ymax - 1e-6 && x < this.xmax * 0.97) { dx = 0; dy = -7; an = 'middle'; }
      else if (y <= 1e-6) { dx = 6; dy = -7; }
      this.text(id + '~l', x, y, label, { dx: dx + (o.ldx || 0), dy: dy + (o.ldy || 0), anchor: an, cls: 'cl ' + (o.lcls || ''), op: o.op, auto: true });
    }
    // Sampled function, trimmed where it leaves the box so steep branches end cleanly.
    fn(id, f, a, b, o) {
      o = o || {};
      const n = o.n || 64, hi = this.ymax * 1.15, lo = -this.ymax * 0.002;
      const ok = y => isFinite(y) && y <= hi && y >= lo;
      const cross = (x0, x1) => { for (let i = 0; i < 18; i++) { const m = (x0 + x1) / 2; if (ok(f(m))) x0 = m; else x1 = m; } return x0; };
      const P = (x, y) => r1(this.X(x)) + ' ' + r1(this.Y(y));
      let d = '', px = null, pok = false, first = null, last = null;
      for (let i = 0; i <= n; i++) {
        const x = a + (b - a) * i / n, y = f(x), k = ok(y);
        if (k) {
          if (!pok) {
            if (px != null) { const xc = cross(x, px), yc = f(xc); d += 'M' + P(xc, yc) + 'L' + P(x, y); if (!first) first = [xc, yc]; }
            else { d += 'M' + P(x, y); if (!first) first = [x, y]; }
          } else d += 'L' + P(x, y);
          last = [x, y];
        } else if (pok) { const xc = cross(px, x), yc = f(xc); d += 'L' + P(xc, yc); last = [xc, yc]; }
        px = x; pok = k;
      }
      this.path(id, d, 'ln ' + (o.cls || ''), o.op);
      const lp = o.at === 'a' ? first : last;
      if (o.label && lp) this._endLabel(id, lp, o.label, o);
      return { first, last };
    }
    area(id, pts, o) {
      o = o || {};
      const hi = this.ymax * 1.3;
      let d = '';
      pts.forEach((p, i) => { d += (i ? 'L' : 'M') + r1(this.X(p[0])) + ' ' + r1(this.Y(clamp(p[1], -hi, hi))); });
      return this.path(id, d + 'Z', 'ar a-' + (o.k || 'n'), o.op, 'area');
    }
    band(id, fT, fB, a, b, o) {
      o = o || {};
      const n = o.n || 30, top = [], bot = [];
      for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; top.push([x, fT(x)]); bot.push([x, fB(x)]); }
      return this.area(id, top.concat(bot.reverse()), o);
    }
    dot(id, x, y, o) {
      o = o || {};
      const e = this._e(id, 'circle', 'mark', 'dot ' + (o.cls || ''));
      e.setAttribute('cx', r1(this.X(x))); e.setAttribute('cy', r1(this.Y(y))); e.setAttribute('r', o.r || 3.6);
      this._op(e, o.op); return e;
    }
    text(id, x, y, str, o) {
      o = o || {};
      const e = this._e(id, 'text', 'label', 'tx ' + (o.cls || ''));
      const px = this.X(x) + (o.dx || 0), py = this.Y(y) + (o.dy || 0);
      e.setAttribute('x', r1(px)); e.setAttribute('y', r1(py));
      if (e._an !== o.anchor) { e._an = o.anchor; e.setAttribute('text-anchor', o.anchor || 'start'); }
      if (e._s !== str) { e._s = str; rich(e, String(str)); }
      this._op(e, o.op);
      if (o.auto) this.labs.push({ e, x: px, y: py, an: o.anchor });
      return e;
    }
    xlab(id, x, str, op) {
      const e = this._e(id, 'text', 'label', 'tx al');
      if (e._s !== str) { e._s = str; rich(e, String(str)); e.setAttribute('text-anchor', 'middle'); }
      this._op(e, op); this.ax.x.push({ e, p: this.X(x), w: textW(str) });
    }
    ylab(id, y, str, op) {
      const e = this._e(id, 'text', 'label', 'tx al');
      if (e._s !== str) { e._s = str; rich(e, String(str)); e.setAttribute('text-anchor', 'end'); }
      this._op(e, op); this.ax.y.push({ e, p: this.Y(y) });
    }
    // Dashed projections from a point to the axes, with optional axis labels.
    guide(id, x, y, o) {
      o = o || {};
      let d = '';
      if (o.v !== false) d += `M${r1(this.X(x))} ${r1(this.Y(y))}V${r1(this.Y(o.y0 || 0))}`;
      if (o.h !== false) d += `M${r1(this.X(x))} ${r1(this.Y(y))}H${r1(this.X(o.x0 || 0))}`;
      this.path(id, d, 'gd ' + (o.cls || ''), o.op, 'guide');
      if (o.x != null) this.xlab(id + '~x', x, o.x, o.op);
      if (o.y != null) this.ylab(id + '~y', y, o.y, o.op);
      if (o.dot !== false) this.dot(id + '~d', x, y, { op: o.op, cls: o.dotCls });
    }
    hline(id, y, o) {
      o = o || {};
      this.line(id, 0, y, this.xmax, y, { cls: o.cls || 'rule', op: o.op, layer: 'mark' });
      if (o.label) this.text(id + '~t', o.lx == null ? this.xmax : o.lx, y, o.label, { dy: o.below ? 13 : -6, anchor: 'end', cls: 'bl', op: o.op });
    }
    vline(id, x, o) {
      o = o || {};
      this.line(id, x, 0, x, this.ymax, { cls: o.cls || 'rule', op: o.op, layer: 'mark' });
      if (o.label) this.text(id + '~t', x, this.ymax, o.label, { dy: -6, anchor: 'middle', cls: 'bl', op: o.op });
    }
    bracket(id, x1, x2, y, label, o) {
      o = o || {};
      const a = r1(this.X(x1)), b = r1(this.X(x2)), yy = r1(this.Y(y) + (o.dy || 0));
      this.path(id, `M${a} ${yy - 4}v8M${b} ${yy - 4}v8M${a} ${yy}H${b}`, 'br', o.op, 'mark');
      this.text(id + '~t', (x1 + x2) / 2, y, label, { dy: (o.dy || 0) + (o.below ? 15 : -8), anchor: 'middle', cls: 'bl em', op: o.op });
    }
    _drag(e, cb) {
      e.addEventListener('pointerdown', ev => {
        if (ev.button) return;
        ev.preventDefault();
        try { e.setPointerCapture(ev.pointerId); } catch (_) { /* synthetic events have no capturable pointer */ }
        const p0 = this.pt(ev);
        e.classList.add('drag'); this.svg.classList.add('dragging');
        cb('start', p0, p0);
        const mv = ev2 => cb('move', this.pt(ev2), p0);
        const up = () => {
          e.classList.remove('drag'); this.svg.classList.remove('dragging');
          e.removeEventListener('pointermove', mv); e.removeEventListener('pointerup', up); e.removeEventListener('pointercancel', up);
          cb('end', p0, p0);
        };
        e.addEventListener('pointermove', mv); e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
      });
    }
    // Draggable grip. The callback is bound once, so it must read live state through closures.
    handle(id, x, y, o, cb) {
      o = o || {};
      const e = this._e(id, 'g', 'hit', 'hd ' + (o.cls || ''));
      if (!e._init) { e._init = true; e.append(sv('circle', { class: 'hd-hit', r: 17 }), sv('circle', { class: 'hd-dot', r: 5.5 })); this._drag(e, cb); }
      e.setAttribute('transform', `translate(${r1(this.X(x))} ${r1(this.Y(y))})`);
      this._op(e, o.op);
    }
    // Invisible fat stroke over a segment so a whole curve can be dragged.
    grab(id, seg, o, cb) {
      o = o || {};
      const e = this._e(id, 'path', 'hit', 'grab ' + (o.cls || ''));
      if (!e._init) {
        e._init = true; this._drag(e, cb);
        const hot = v => { const t = this.els.get(o.target); if (t) t.classList.toggle('hot', v); };
        e.addEventListener('pointerenter', () => hot(true)); e.addEventListener('pointerleave', () => hot(false));
      }
      const d = typeof seg === 'string' ? seg : `M${r1(this.X(seg[0][0]))} ${r1(this.Y(seg[0][1]))}L${r1(this.X(seg[1][0]))} ${r1(this.Y(seg[1][1]))}`;
      if (e._d !== d) { e._d = d; e.setAttribute('d', d); }
      this._op(e, 1);
    }
    _layout() {
      const o = this.o, y0 = o.h - o.mb;
      const ys = this.ax.y.sort((a, b) => a.p - b.p);
      ys.forEach(l => { l.q = l.p; });
      for (let it = 0; it < 8; it++) for (let i = 1; i < ys.length; i++) {
        const ov = 12.5 - (ys[i].q - ys[i - 1].q);
        if (ov > 0) { ys[i].q += ov / 2; ys[i - 1].q -= ov / 2; }
      }
      ys.forEach(l => { l.e.setAttribute('x', o.ml - 7); l.e.setAttribute('y', r1(l.q + 3.5)); });
      const xs = this.ax.x.sort((a, b) => a.p - b.p), rowEnd = [-1e9, -1e9];
      xs.forEach(l => {
        const left = l.p - l.w / 2;
        const row = left >= rowEnd[0] + 3 ? 0 : left >= rowEnd[1] + 3 ? 1 : 0;
        rowEnd[row] = l.p + l.w / 2;
        l.e.setAttribute('x', r1(l.p)); l.e.setAttribute('y', y0 + 15 + row * 12);
      });
      for (const t of this.tk) {
        const p = t.axis === 'x' ? this.X(t.v) : this.Y(t.v);
        const near = (t.axis === 'x' ? xs : ys).some(l => Math.abs(l.p - p) < (t.axis === 'x' ? 20 : 16) || (l.q != null && Math.abs(l.q - p) < 16));
        if (t.axis === 'x') { t.t.setAttribute('x', r1(p)); t.t.setAttribute('y', y0 + 15); t.m.setAttribute('d', `M${r1(p)} ${y0}v3`); }
        else { t.t.setAttribute('x', o.ml - 7); t.t.setAttribute('y', r1(p + 3.5)); t.m.setAttribute('d', `M${o.ml} ${r1(p)}h-3`); }
        const op = near ? 0 : 1; if (t._op !== op) { t._op = op; t.t.style.opacity = op; }
      }
      const ls = this.labs.sort((a, b) => a.y - b.y);
      for (let i = 1; i < ls.length; i++) for (let j = 0; j < i; j++) {
        if (Math.abs(ls[i].x - ls[j].x) < 34 && ls[i].y - ls[j].y < 12 && ls[i].y - ls[j].y > -12) { ls[i].y = ls[j].y + 12; ls[i].e.setAttribute('y', r1(ls[i].y)); }
      }
    }
  }
  AP.Plot = Plot;

  /* ---------- Controls ---------- */
  const ui = AP.ui = {};
  let cid = 0;
  ui.toggle = (label, on, cb, o) => {
    o = o || {};
    const b = h('button', { class: 'tg', type: 'button', 'aria-pressed': on ? 'true' : 'false' },
      h('i', { class: 'tg-c' }), h('span', { html: label }));
    const api = { el: b, on: !!on, set(v, silent) { api.on = !!v; b.setAttribute('aria-pressed', api.on ? 'true' : 'false'); if (!silent) cb(api.on); } };
    b.addEventListener('click', () => api.set(!api.on));
    return api;
  };
  ui.slider = (label, o, cb) => {
    const out = h('output', { class: 'sl-v' });
    const inp = h('input', { type: 'range', id: 'ctl' + (++cid), min: o.min, max: o.max, step: o.step || 1, value: o.val, 'aria-label': label.replace(/<[^>]+>/g, '') });
    const el = h('label', { class: 'sl' }, h('span', { class: 'sl-h' }, h('span', { class: 'sl-l', html: label }), out), inp);
    const f = o.fmt || (v => v);
    const paint = () => { out.textContent = f(+inp.value); inp.style.setProperty('--f', ((inp.value - o.min) / (o.max - o.min) * 100) + '%'); };
    inp.addEventListener('input', () => { paint(); cb(+inp.value); });
    paint();
    return { el, set(v) { inp.value = v; paint(); }, get: () => +inp.value };
  };
  ui.seg = (opts, val, cb, label) => {
    const el = h('div', { class: 'seg', role: 'group', 'aria-label': label || null });
    const api = { el, val, set(v, silent) { api.val = v; btns.forEach(([bv, b]) => b.setAttribute('aria-pressed', bv === v ? 'true' : 'false')); if (!silent) cb(v); } };
    const btns = opts.map(([v, t]) => { const b = h('button', { type: 'button', html: t }); b.addEventListener('click', () => api.set(v)); el.append(b); return [v, b]; });
    api.set(val, true);
    return api;
  };
  ui.btn = (label, cb, cls) => h('button', { type: 'button', class: 'bt ' + (cls || ''), html: label, onclick: cb });
  // A toggle whose own controls unfold beneath it while it is on.
  ui.layer = (label, on, cb, kids, o) => {
    const body = h('div', { class: 'ly-b' }, h('div', { class: 'ly-i' }, kids));
    const tg = ui.toggle(label, on, v => { el.classList.toggle('open', v); cb(v); }, o);
    const el = h('div', { class: 'ly' + (on ? ' open' : '') }, tg.el, body);
    return { el, set(v, silent) { tg.set(v, true); el.classList.toggle('open', !!v); if (!silent) cb(!!v); } };
  };
  ui.group = (title, ...kids) => h('div', { class: 'grp' }, title ? h('div', { class: 'grp-t', text: title }) : null, kids);
  // Label/value rows. Pass the full ordered list each time; `hide` collapses a row.
  ui.readout = onHover => {
    const el = h('div', { class: 'ro' }), rows = new Map();
    return {
      el, set(list) {
        const seen = new Set();
        for (const r of list) {
          if (!r) continue;
          seen.add(r.k);
          let row = rows.get(r.k);
          if (!row) {
            const lb = h('span', { class: 'ro-l' }), v = h('span', { class: 'ro-v' });
            const e = h('div', { class: 'ro-r' + (r.hide ? ' off' : '') }, h('i', { class: 'sw' + (r.sw ? ' sw-' + r.sw : '') }), lb, v);
            row = { e, lb, v };
            if (onHover && r.sw) { e.classList.add('hov'); e.addEventListener('pointerenter', () => onHover(r.sw)); e.addEventListener('pointerleave', () => onHover(null)); }
            rows.set(r.k, row); el.append(e);
          }
          if (row._l !== r.label) { row._l = r.label; row.lb.innerHTML = r.label; }
          if (row._v !== r.v) { row._v = r.v; row.v.textContent = r.v; }
          if (row._h !== !!r.hide) { row._h = !!r.hide; row.e.classList.toggle('off', !!r.hide); }
          if (row._em !== !!r.em) { row._em = !!r.em; row.e.classList.toggle('em', !!r.em); }
        }
        for (const [k, row] of rows) if (!seen.has(k) && !row._h) { row._h = true; row.e.classList.add('off'); }
      },
    };
  };
  ui.note = () => {
    const el = h('p', { class: 'nt', 'aria-live': 'polite' });
    let cur = null;
    return { el, set(html) { if (html !== cur) { cur = html; el.innerHTML = html || ''; el.classList.toggle('empty', !html); if (!reduced && html) el.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 260 }); } } };
  };
  // Figure shell: stage (graphics), ctl (controls), out (numbers + commentary).
  ui.fig = o => {
    o = o || {};
    const stage = h('div', { class: 'fg-stage' }), ctl = h('div', { class: 'fg-ctl' }), out = h('div', { class: 'fg-out' });
    const el = h('div', { class: 'fg ' + (o.cls || '') }, stage, ctl, out);
    return { el, stage, ctl, out };
  };
  AP.mount = (host, name, cfg) => {
    if (host._mounted) return;
    host._mounted = true;
    const f = AP.figs[name];
    if (!f) { host.textContent = 'Missing figure: ' + name; return; }
    f(host, cfg || {});
  };
})();
