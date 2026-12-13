// Page shell: routing between units, the header menus, theme switch, hero and lazy figure mounting.
(function () {
  'use strict';
  const { h, sv } = AP;
  const $ = s => document.querySelector(s);
  const root = document.documentElement, main = $('#main'), foot = $('#foot');
  const anchor = id => 't-' + id.replace('.', '-');

  /* ---------- theme ---------- */
  const themeBtn = $('#theme');
  const dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  function paintTheme() {
    const d = dark();
    themeBtn.classList.toggle('is-dark', d);
    themeBtn.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode');
    // When running inside the desktop shell, let it match the window frame to the page.
    try { if (window.chrome && window.chrome.webview) window.chrome.webview.postMessage('theme:' + (d ? 'dark' : 'light')); } catch (e) { /* plain browser */ }
  }
  function setTheme(d) {
    root.dataset.theme = d ? 'dark' : 'light';
    try { localStorage.setItem('apm-theme', d ? 'dark' : 'light'); } catch (e) { /* storage unavailable: the choice lasts for this visit */ }
    paintTheme();
  }
  themeBtn.addEventListener('click', () => {
    const next = !dark(), r = themeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!document.startViewTransition || AP.reduced) { setTheme(next); return; }
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('theming');
    const vt = document.startViewTransition(() => setTheme(next));
    vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
      { duration: 620, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    vt.finished.finally(() => root.classList.remove('theming'));
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintTheme);
  paintTheme();

  /* ---------- window buttons, when running as the desktop app ---------- */
  const shell = window.chrome && window.chrome.webview;
  if (shell) {
    const post = m => { try { shell.postMessage(m); } catch (e) { /* shell went away */ } };
    const fullBtn = $('#win-full');
    $('#win').hidden = false;
    $('#win-min').addEventListener('click', () => post('win:min'));
    $('#win-close').addEventListener('click', () => post('win:close'));
    fullBtn.addEventListener('click', () => post('win:toggle'));
    shell.addEventListener('message', e => {
      if (e.data !== 'fs:1' && e.data !== 'fs:0') return;
      const full = e.data === 'fs:1';
      root.classList.toggle('is-full', full);
      fullBtn.setAttribute('aria-label', full ? 'Exit full screen' : 'Enter full screen');
    });
    addEventListener('keydown', e => { if (e.key === 'F11') { e.preventDefault(); post('win:toggle'); } });
    post('win:state');
  }

  /* ---------- header menus ---------- */
  const menus = [];
  function menu(btn, panel) {
    const open = v => {
      if (v) menus.forEach(m => m !== api && m.open(false));
      panel.classList.toggle('open', v); btn.setAttribute('aria-expanded', v ? 'true' : 'false');
    };
    const api = { open };
    btn.addEventListener('click', e => { e.stopPropagation(); open(!panel.classList.contains('open')); });
    panel.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
    panel.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const items = [...panel.querySelectorAll('a')], i = items.indexOf(document.activeElement);
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    });
    menus.push(api); return api;
  }
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) menus.forEach(m => m.open(false)); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menus.forEach(m => m.open(false)); });
  const unitBtn = $('#unit-btn'), unitMenu = $('#unit-menu'), topicBtn = $('#topic-btn'), topicMenu = $('#topic-menu');
  menu(unitBtn, unitMenu); menu(topicBtn, topicMenu);
  const labGlyph = () => { const s = sv('svg', { viewBox: '0 0 26 16', class: 'glyph', 'aria-hidden': 'true' }); s.append(sv('circle', { cx: 8, cy: 8, r: 7 }), sv('circle', { cx: 18, cy: 8, r: 7 })); return s; };
  AP.units.forEach(u => unitMenu.append(h('a', { class: 'mi', href: '#u' + u.n, 'data-k': 'u' + u.n, style: `--i:${u.n - 1}` },
    h('span', { class: 'num', text: u.n }), h('span', { class: 'mi-t', text: u.title }), h('span', { class: 'mi-m', text: `${u.topics.length} topics · ${u.weight.replace(' of the exam', '')}` }))));
  unitMenu.append(h('a', { class: 'mi lab', href: '#lab', 'data-k': 'lab', style: '--i:6' }, h('span', { class: 'num g' }, labGlyph()), h('span', { class: 'mi-t', text: 'Graph Lab' }), h('span', { class: 'mi-m', text: 'Build any graph, every layer' })));
  $('#lab-link').prepend(labGlyph());

  /* ---------- hero line art, one motif per unit ---------- */
  const arcs = [130, 190, 250, 310].map(r => `M150 ${340 - r * 0.86}A${r} ${r * 0.86} 0 0 1 ${150 + r} 340`);
  const MOTIF = {
    1: ['M150 40V340H490', ...arcs],
    2: ['M120 70L480 330', 'M120 330L480 70', 'M190 70L550 330', 'M50 330L410 70', 'M300 200m-16 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0', 'M300 200m-120 0a120 120 0 1 0 240 0a120 120 0 1 0 -240 0'],
    3: ['M110 60V340H500', 'M130 120Q300 440 470 120', 'M160 70Q300 350 440 70', 'M130 290Q220 380 300 250T480 50', 'M110 232H500'],
    4: ['M300 200m-150 0a150 150 0 1 0 300 0a150 150 0 1 0 -300 0', 'M130 80L490 330', 'M130 80L320 345', 'M120 300L480 170', 'M258 169m-10 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0', 'M258 169V345'],
    5: ['M120 50V340H500', 'M140 100H200V140H260V180H320V220H380V260H440V300H500', 'M120 210H500', 'M140 320L490 110', 'M140 320L400 60'],
    6: ['M170 50H450V330H170Z', 'M170 330L450 50', 'M170 330Q420 320 450 50', 'M250 170m-80 0a80 80 0 1 0 160 0a80 80 0 1 0 -160 0', 'M350 170m-80 0a80 80 0 1 0 160 0a80 80 0 1 0 -160 0'],
    lab: ['M300 200m-160 0a160 160 0 1 0 320 0a160 160 0 1 0 -320 0', 'M300 200m-160 0a160 56 0 1 0 320 0a160 56 0 1 0 -320 0', 'M300 200m-160 0a160 112 0 1 0 320 0a160 112 0 1 0 -320 0',
      'M300 200m-56 0a56 160 0 1 0 112 0a56 160 0 1 0 -112 0', 'M300 200m-112 0a112 160 0 1 0 224 0a112 160 0 1 0 -224 0', 'M140 200H460', 'M300 40V360'],
  };
  function art(key) {
    const s = sv('svg', { viewBox: '0 0 600 400', class: 'art', 'aria-hidden': 'true' });
    MOTIF[key].forEach((d, i) => { const p = sv('path', { d, pathLength: 1 }); p.style.setProperty('--i', i); s.append(p); });
    return s;
  }
  function parallax(el) {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  }

  /* ---------- page pieces ---------- */
  let figIO = null, spyIO = null, revIO = null;
  function figure(def) {
    const host = h('div', { class: 'figure' });
    host._def = def; return host;
  }
  function watch() {
    [figIO, spyIO, revIO].forEach(o => o && o.disconnect());
    figIO = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      figIO.unobserve(e.target); AP.mount(e.target, e.target._def[0], e.target._def[1]); e.target.classList.add('ready');
    }), { rootMargin: '600px 0px' });
    main.querySelectorAll('.figure').forEach(f => figIO.observe(f));
    spyIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setTopic(e.target.dataset.id); }), { rootMargin: '-25% 0px -65% 0px' });
    main.querySelectorAll('.topic').forEach(t => spyIO.observe(t));
    if (!AP.reduced) {
      revIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('rv'); revIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
      main.querySelectorAll('.topic-h, .row').forEach(t => revIO.observe(t));
    }
  }
  let unitNow = null;
  function setTopic(id) {
    const t = unitNow && unitNow.topics.find(x => x.id === id);
    $('#topic-id').textContent = t ? t.id : '';
    $('#topic-name').textContent = t ? t.title : unitNow ? 'Overview' : 'All graphs';
    topicMenu.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.id === id));
    document.querySelectorAll('.rail a').forEach(a => a.classList.toggle('on', a.dataset.id === id));
  }
  function hero(u) {
    const n = u.topics.length;
    const toc = h('nav', { class: 'toc', 'aria-label': 'Topics in this unit', style: `--k:${n <= 5 ? 1 : n <= 7 ? 0.86 : 0.72}` });
    u.topics.forEach((t, i) => {
      if (i === n - 1 && n > 1) toc.append(h('span', { class: 'toc-amp', style: `--i:${i}`, text: '&' }), ' ');
      toc.append(h('a', { class: 'toc-i', href: '#' + anchor(t.id), style: `--i:${i}` }, h('span', { class: 'toc-n', text: i + 1 }), h('span', { class: 'toc-w', text: t.hero + (i < n - 2 ? ',' : '') })), ' ');
    });
    const el = h('section', { class: 'hero' },
      h('div', { class: 'hero-meta' }, h('span', { text: 'AP Microeconomics' }), h('span', { text: 'Unit ' + u.n + ' of 6' }), h('span', { text: u.weight }), h('span', { text: n + ' topics' })),
      h('div', { class: 'hero-stage' }, art(u.n), toc),
      h('div', { class: 'hero-foot' }, h('h1', { text: u.title }), h('p', { text: u.blurb }),
        h('a', { class: 'begin', href: '#' + anchor(u.topics[0].id) }, h('i'), h('span', { text: 'Begin with ' + u.topics[0].id }))));
    parallax(el); return el;
  }
  function topicEl(t) {
    const sec = h('section', { class: 'topic', id: anchor(t.id), 'data-id': t.id },
      h('header', { class: 'topic-h' }, h('span', { class: 'tn', text: t.id }), h('h2', { text: t.title })));
    t.rows.forEach(r => sec.append(h('div', { class: 'row' },
      h('div', { class: 'notes' }, r.h ? h('h3', { text: r.h }) : null, h('div', { html: r.html })), figure(r.fig))));
    return sec;
  }
  function pager(n) {
    const prev = AP.units[n - 2], next = AP.units[n];
    return h('nav', { class: 'pager', 'aria-label': 'Units' },
      prev ? h('a', { href: '#u' + prev.n, class: 'pg' }, h('span', { class: 'cap', text: 'Previous · Unit ' + prev.n }), h('b', { text: prev.title })) : h('span'),
      next ? h('a', { href: '#u' + next.n, class: 'pg r' }, h('span', { class: 'cap', text: 'Next · Unit ' + next.n }), h('b', { text: next.title }))
        : n === AP.units.length ? h('a', { href: '#lab', class: 'pg r' }, h('span', { class: 'cap', text: 'Next' }), h('b', { text: 'Graph Lab' })) : h('span'));
  }
  function header(kind, u) {
    $('#unit-k').textContent = kind === 'lab' ? '' : 'Unit';
    const num = $('#unit-n'); num.textContent = ''; if (kind === 'lab') num.append(labGlyph()); else num.textContent = u.n;
    num.classList.toggle('g', kind === 'lab');
    $('#unit-t').textContent = kind === 'lab' ? 'Graph Lab' : u.title;
    unitMenu.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.k === (kind === 'lab' ? 'lab' : 'u' + u.n)));
    $('#lab-link').classList.toggle('on', kind === 'lab');
    topicMenu.textContent = '';
    const rail = $('#rail'); rail.textContent = '';
    if (kind === 'lab') AP.labs.forEach((l, i) => topicMenu.append(h('a', { class: 'mi', href: '#lab-' + l.id, 'data-id': l.id, style: `--i:${i}` }, h('span', { class: 'num', text: i + 1 }), h('span', { class: 'mi-t', text: l.title }))));
    else u.topics.forEach((t, i) => {
      topicMenu.append(h('a', { class: 'mi', href: '#' + anchor(t.id), 'data-id': t.id, style: `--i:${i}` }, h('span', { class: 'num w', text: t.id }), h('span', { class: 'mi-t', text: t.title })));
      rail.append(h('a', { href: '#' + anchor(t.id), 'data-id': t.id, 'aria-label': t.id + ' ' + t.title }, h('i'), h('span', { text: t.id })));
    });
    document.title = (kind === 'lab' ? 'Graph Lab' : `Unit ${u.n} · ${u.title}`) + ' · AP Micro Graphbook';
  }

  function showUnit(n, target) {
    const u = AP.units[n - 1]; unitNow = u;
    header('unit', u);
    main.replaceChildren(hero(u), ...u.topics.map(topicEl), pager(n));
    setTopic(null); watch();
    foot.querySelector('.foot-u').textContent = `Unit ${n} of 6`;
    const el = target && document.getElementById(target);
    if (el) el.scrollIntoView(); else scrollTo(0, 0);
  }
  function showLab(id) {
    unitNow = null; header('lab');
    const lab = AP.labs.find(l => l.id === id) || AP.labs[0];
    const tabs = h('div', { class: 'tabs', role: 'tablist' }, AP.labs.map((l, i) => h('a', { href: '#lab-' + l.id, role: 'tab', class: 'tab', 'aria-selected': l === lab ? 'true' : 'false' }, h('span', { class: 'num', text: i + 1 }), h('span', { text: l.title }))));
    const fig = figure(lab.fig); fig.classList.add('big');
    const head = h('section', { class: 'hero lab-hero' },
      h('div', { class: 'hero-meta' }, h('span', { text: 'AP Microeconomics' }), h('span', { text: 'Graph Lab' }), h('span', { text: AP.labs.length + ' graphs' }), h('span', { text: 'Every layer stacks' })),
      h('div', { class: 'hero-stage' }, art('lab'), h('h1', { class: 'toc' }, ['Build', 'any', 'graph,', 'stack', 'any', 'policy'].map((w, i) => h('span', { class: 'toc-i', style: `--i:${i}` }, h('span', { class: 'toc-w', text: w }))).flatMap(x => [x, ' ']))));
    parallax(head);
    main.replaceChildren(head, tabs, h('section', { class: 'labsec' }, h('header', { class: 'topic-h' }, h('span', { class: 'tn', text: 'Lab' }), h('h2', { text: lab.title }), h('p', { class: 'lab-sub', text: lab.sub })), fig), pager(7));
    setTopic(null); $('#topic-name').textContent = lab.title;
    topicMenu.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.id === lab.id));
    watch();
    foot.querySelector('.foot-u').textContent = 'Graph Lab';
    if (id) tabs.scrollIntoView(); else scrollTo(0, 0);
  }

  /* ---------- routing: bare hash tokens only (#u2, #t-2-3, #lab, #lab-monopoly) ---------- */
  let shown = '';
  function route(first) {
    const k = location.hash.slice(1);
    let m, go;
    if ((m = /^t-(\d)-(\d+)$/.exec(k)) && AP.units[m[1] - 1]) {
      if (shown === 'u' + m[1]) { const el = document.getElementById(k); if (el) el.scrollIntoView({ behavior: AP.reduced ? 'auto' : 'smooth' }); return; }
      shown = 'u' + m[1]; go = () => showUnit(+m[1], k);
    } else if ((m = /^lab(?:-(\w+))?$/.exec(k))) { shown = 'lab'; go = () => showLab(m[1]); }
    else { const n = (m = /^u(\d)$/.exec(k)) && AP.units[m[1] - 1] ? +m[1] : 1; shown = 'u' + n; go = () => showUnit(n); }
    if (first || AP.reduced) { go(); return; }
    main.classList.add('leave');
    setTimeout(() => { go(); main.classList.remove('leave'); main.classList.add('enter'); setTimeout(() => main.classList.remove('enter'), 500); }, 170);
  }
  addEventListener('hashchange', () => route(false));
  route(true);
})();
