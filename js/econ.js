// Pure economic models. No DOM, so the same file runs in the browser and under Node for checks.
(function (root) {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const RAD = Math.PI / 180;

  // Root of a function that is positive at lo and negative at hi.
  function bisect(f, lo, hi, n) {
    for (let i = 0; i < (n || 60); i++) {
      const m = (lo + hi) / 2;
      if (f(m) > 0) lo = m; else hi = m;
    }
    return (lo + hi) / 2;
  }
  function integ(f, a, b, n) {
    if (a === b) return 0;
    n = n || 240;
    const h = (b - a) / n;
    let s = (f(a) + f(b)) / 2;
    for (let i = 1; i < n; i++) s += f(a + i * h);
    return s * h;
  }

  /* ---------- Competitive market with any mix of interventions ----------
     Curves are straight lines through a pivot, set by an angle so that both
     perfectly elastic (0°) and perfectly inelastic (90°) are reachable.
     Every "On" key is an amount in [0,1] so layers can ease in and out. */
  function market(s) {
    const td = clamp(s.dT, 0.01, 89.99) * RAD, ts = clamp(s.sT, 0.01, 89.99) * RAD;
    const bd = Math.tan(td), bs = Math.tan(ts);
    const dp = [50 + s.dS * Math.sin(td), 50 + s.dS * Math.cos(td)];
    const sp = [50 + s.sS * Math.sin(ts), 50 - s.sS * Math.cos(ts)];
    const a = dp[1] + bd * dp[0], c = sp[1] - bs * sp[0];
    const PD = q => Math.max(0, a - bd * q), PS = q => Math.max(0, c + bs * q);
    const t = s.tax * s.taxOn, sb = s.sub * s.subOn, eb = s.extB * s.extBOn, ec = s.extC * s.extCOn;
    // Posted price P; buyers pay P + wb, sellers keep P - ws.
    const wb = t * s.taxSide - sb * s.subSide, ws = t * (1 - s.taxSide) - sb * (1 - s.subSide);
    const mk = (wb, ws) => {
      const Qd = P => Math.max(0, (a - P - wb) / bd);
      const Qs = P => (P - ws < 0 ? 0 : Math.max(0, (P - ws - c) / bs));
      const lo = Math.max(0, -wb), hi = Math.max(a - wb, lo) + 1;
      const P = Qd(lo) - Qs(lo) <= 0 ? lo : bisect(p => Qd(p) - Qs(p), lo, hi);
      return { Qd, Qs, P };
    };
    const base = mk(0, 0), cur = mk(wb, ws);
    const Pe = base.P, Qe = Math.min(base.Qd(Pe), base.Qs(Pe));

    const Pf = cur.P;
    let P = Pf, pin = '';
    if (s.ceilOn > 0 && s.ceil < Pf) { P = lerp(Pf, s.ceil, s.ceilOn); pin = 'ceil'; }
    else if (s.floorOn > 0 && s.floor > Pf) { P = lerp(Pf, s.floor, s.floorOn); pin = 'floor'; }
    let qd = cur.Qd(P), qs = cur.Qs(P), Q = Math.min(qd, qs), quotaBind = false;
    if (s.quotaOn > 0 && s.quota < Q) {
      Q = lerp(Q, s.quota, s.quotaOn); quotaBind = true;
      let Pn = a - bd * Q - wb; pin = '';            // buyers bid the price up to the demand price…
      if (s.ceilOn > 0 && s.ceil < Pn) { Pn = lerp(Pn, s.ceil, s.ceilOn); pin = 'ceil'; } // …unless a ceiling stops them
      P = Pn; qd = cur.Qd(P); qs = cur.Qs(P);
    }
    const Pb = P + wb, Ps = P - ws;
    const shortage = pin === 'ceil' ? Math.max(0, qd - Q) : 0;
    const qsOffer = s.quotaOn > 0.5 ? Math.min(qs, s.quota) : qs;
    const surplus = pin === 'floor' ? Math.max(0, qsOffer - Q) : 0;

    const g = q => PD(q) + eb - PS(q) - ec;            // MSB - MSC
    const Qo = g(0) <= 0 ? 0 : bisect(g, 0, 1e6, 80);
    const DWL = Math.abs(integ(g, Math.min(Q, Qo), Math.max(Q, Qo)));
    const CS = integ(q => PD(q) - Pb, 0, Q), PSv = integ(q => Ps - PS(q), 0, Q);
    const taxRev = t * Q, subCost = sb * Q, extCost = ec * Q, extBen = eb * Q;
    const TS = CS + PSv + taxRev - subCost - extCost + extBen;
    const TSo = integ(g, 0, Qo);

    let tr = null;
    if (s.trade > 0.001) {
      const pw = s.pw, tau = s.tariff * s.tarOn;
      let Pt, mode;
      if (pw < Pe) {
        mode = 'import'; Pt = Math.min(Pe, pw + tau);
        if (s.iqOn > 0 && base.Qd(Pt) - base.Qs(Pt) > s.iq) {
          const Pq = bisect(p => base.Qd(p) - base.Qs(p) - s.iq, Pt, Pe);
          Pt = lerp(Pt, Pq, s.iqOn);
        }
      } else { mode = 'export'; Pt = pw; }
      const Pd = lerp(Pe, Pt, s.trade);
      const tqd = base.Qd(Pd), tqs = base.Qs(Pd), M = tqd - tqs;
      const imp = mode === 'import' ? Math.max(0, M) : 0;
      const tauE = mode === 'import' ? Math.min(tau, Math.max(0, Pd - pw)) : 0;
      const tariffRev = tauE * imp, rent = Math.max(0, Pd - pw - tauE) * imp;
      const tCS = integ(q => PD(q) - Pd, 0, tqd), tPS = integ(q => Pd - PS(q), 0, tqs);
      const tTS = tCS + tPS + tariffRev + rent;
      const qdF = base.Qd(pw), qsF = base.Qs(pw);
      const TSft = integ(q => PD(q) - pw, 0, qdF) + integ(q => pw - PS(q), 0, qsF);
      const TSa = integ(q => PD(q) - PS(q), 0, Qe);
      tr = { mode, P: Pd, pw, tau: tauE, qd: tqd, qs: tqs, M, tariffRev, rent, CS: tCS, PS: tPS, TS: tTS,
        DWL: Math.max(0, TSft - tTS), gain: tTS - TSa, qdF, qsF, TSft, TSa };
    }
    return { a, c, bd, bs, td, ts, dp, sp, PD, PS, Qd0: base.Qd, Qs0: base.Qs, Pe, Qe, P, Pb, Ps, Q, qd, qs, MSB: q => PD(q) + eb, MSC: q => PS(q) + ec,
      pin, quotaBind, shortage, surplus, wb, ws, t, sb, eb, ec, Qo, Po: PD(Qo) + eb, DWL, CS, PSv, taxRev, subCost,
      extCost, extBen, TS, TSo, csInf: bd > 40, ped: qd > 0 ? Pb / (bd * qd) : Infinity, pes: qs > 0 ? Ps / (bs * qs) : Infinity, tr };
  }

  /* ---------- Perfect competition: identical firms with cubic total cost ---------- */
  function pc(s) {
    const b = 6, c3 = 0.4, N0 = 100;
    const shOf = N => Math.max(-5, s.k * (N - N0));            // input prices move with industry size (bounded below)
    const sh = shOf(s.N);
    const a = 40 + s.vc + sh + s.tax * s.taxOn - s.sub * s.subOn;
    const F = Math.max(0, s.F + s.lump * s.lumpOn);
    const MC = q => a - 2 * b * q + 3 * c3 * q * q, AVC = q => a - b * q + c3 * q * q;
    const AFC = q => F / q, ATC = q => AVC(q) + F / q;
    const qA = b / (2 * c3), minAVC = AVC(qA);
    const qT = F < 1e-9 ? qA : bisect(q => ATC(q) - MC(q), 0.2, 40), minATC = ATC(qT);
    const qOf = P => (P < minAVC ? 0 : (2 * b + Math.sqrt(Math.max(0, 4 * b * b - 12 * c3 * (a - P)))) / (6 * c3));
    const A = s.A, B = 0.05, Qd = P => Math.max(0, (A - P) / B);
    let P, q, Q, mixed = false;
    if (s.priceMode) { P = s.P; q = qOf(P); Q = s.N * q; }
    else {
      const ex = p => Qd(p) - s.N * qOf(p);
      P = ex(0) <= 0 ? 0 : bisect(ex, 0, A + 1);
      Q = Qd(P); q = qOf(P);
      if (Math.abs(P - minAVC) < 1e-6) { q = qA; mixed = true; }     // some firms shut down; those still producing sit at min AVC
    }
    if (s.chooseQ) q = s.qSel;
    const TR = P * q, TC = q > 1e-9 ? F + AVC(q) * q : F, profit = TR - TC;
    const status = q <= 1e-9 ? 'shutdown' : profit > 0.5 ? 'profit' : profit < -0.5 ? 'loss' : 'even';
    const m0 = minATC - sh;
    let Nlr = (A - m0 + s.k * N0) / (B * qT + s.k);           // firms at which price = minimum ATC; <= 0 means no firm survives
    if (s.k * (Nlr - N0) < -5) Nlr = (A - m0 + 5) / (B * qT);       // the input-price effect has hit its floor
    return { MC, AVC, ATC, AFC, qA, minAVC, qT, minATC, qOf, P, q, Q, TR, TC, profit, status, mixed, Nlr, A, B, F, a, active: mixed ? Q / qA : q > 1e-9 ? s.N : 0,
      qStar: qOf(P), Qd, D: Q => A - B * Q, S: Q => (Q / s.N < qA ? NaN : MC(Q / s.N)), lrP: Q => m0 + shOf(Q / qT) };
  }

  /* ---------- Single-price monopoly / monopolistic competitor ---------- */
  function monopoly(s) {
    const A = s.A, B = s.B, c2 = s.c2;
    const F = Math.max(0, s.F + s.lump * s.lumpOn);
    const m = s.m + s.tax * s.taxOn - s.sub * s.subOn;
    const D = q => A - B * q, MR = q => A - (2 - s.ppd) * B * q;
    const MC = q => m + 2 * c2 * q, MCs = q => s.m + 2 * c2 * q, ATC = q => F / q + m + c2 * q, AVC = q => m + c2 * q;
    const qm = Math.max(0, (A - m) / ((2 - s.ppd) * B + 2 * c2)), Pm = D(qm);
    let q = qm, P = Pm, pin = false, shortage = 0;
    if (s.ceilOn > 0 && s.ceil < Pm && s.ppd < 0.5) {
      P = lerp(Pm, s.ceil, s.ceilOn); pin = true;
      const qc = (A - P) / B, qmc = c2 > 1e-9 ? (P - m) / (2 * c2) : (P >= m - 1e-6 ? 1e9 : 0);
      q = Math.max(0, Math.min(qc, qmc)); shortage = Math.max(0, qc - q);
    }
    const TR = lerp(P * q, A * q - B * q * q / 2, s.ppd);
    const TC = F + m * q + c2 * q * q, profit = TR - TC;
    const CS = ((A - P) * q - B * q * q / 2) * (1 - s.ppd);
    const gov = (s.tax * s.taxOn - s.sub * s.subOn) * q + s.lump * s.lumpOn;
    const qe = Math.max(0, (A - s.m) / (B + 2 * c2)), Pe = D(qe);
    const DWL = 0.5 * (B + 2 * c2) * (q - qe) * (q - qe);
    const disc = (A - m) * (A - m) - 4 * (B + c2) * F;
    const qfr = disc >= 0 ? ((A - m) + Math.sqrt(disc)) / (2 * (B + c2)) : NaN;
    const qMinATC = c2 > 1e-9 ? Math.sqrt(F / c2) : Infinity;
    const Alr = m + 2 * Math.sqrt(F * (B + c2));              // demand intercept at which max profit is zero
    return { A, B, F, m, c2, D, MR, MC, MCs, ATC, AVC, q, P, qm, Pm, pin, shortage, TR, TC, profit, CS, gov, qe, Pe, DWL,
      qfr, Pfr: D(qfr), qMinATC, Alr, qUnit: A / (2 * B) };
  }

  /* ---------- Competitive labor market + one wage-taking firm ---------- */
  function factor(s) {
    const N = 8, mp1 = 1.2;
    const a = s.pp * s.mp0, bf = s.pp * mp1, b = bf / N;       // firm MRP = a - bf·l, market demand W = a - b·L
    const d = 0.3, c = 6 - d * s.sS;
    const Le = Math.max(0, (a - c) / (b + d)), We = c + d * Le;
    let L = Le, W = We, Ls = Le, unemp = 0;
    if (s.mwOn > 0 && s.mw > We) { W = lerp(We, s.mw, s.mwOn); L = Math.max(0, (a - W) / b); Ls = (W - c) / d; unemp = Ls - L; }
    const l = Math.max(0, (a - W) / bf);
    return { a, b, bf, c, d, L, W, Le, We, Ls, unemp, l, MRP: x => a - bf * x, DL: x => a - b * x, SL: x => c + d * x };
  }

  /* ---------- Monopsony ---------- */
  function monopsony(s) {
    const a = s.a, b = 0.3, d = 0.2, c = 6 - d * s.sS;
    const MRP = L => a - b * L, S = L => c + d * L, MFC = L => c + 2 * d * L;
    const Lm = Math.max(0, (a - c) / (b + 2 * d)), Wm = S(Lm);
    const Lc = Math.max(0, (a - c) / (b + d)), Wc = S(Lc);
    let L = Lm, W = Wm, unemp = 0, pin = false;
    if (s.mwOn > 0 && s.mw > Wm) {
      W = lerp(Wm, s.mw, s.mwOn); pin = true;
      const Ls = (W - c) / d, Ld = Math.max(0, (a - W) / b);
      L = Math.max(0, Math.min(Ls, Ld)); unemp = Math.max(0, Ls - Ld);
    }
    const DWL = 0.5 * (b + d) * (L - Lc) * (L - Lc);
    const firm = integ(x => MRP(x) - W, 0, L), work = integ(x => W - S(x), 0, L);
    return { a, b, c, d, MRP, S, MFC, Lm, Wm, Lc, Wc, L, W, unemp, pin, DWL, firm, work, cost: W * L, mrpAt: MRP(L) };
  }

  /* ---------- Lorenz curve and Gini from quintile shares ---------- */
  function lorenz(shares) {
    const tot = shares.reduce((x, y) => x + y, 0) || 1;
    const cum = [0]; shares.forEach(v => cum.push(cum[cum.length - 1] + v / tot));
    let area = 0; for (let i = 1; i < cum.length; i++) area += (cum[i] + cum[i - 1]) / 2 / (cum.length - 1);
    return { cum, gini: 1 - 2 * area };
  }

  const api = { clamp, lerp, bisect, integ, market, pc, monopoly, factor, monopsony, lorenz };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.APEcon = api;
})(typeof window !== 'undefined' ? window : globalThis);
