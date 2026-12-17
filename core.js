/* KM Tech Innovation: core interactions.
   Loaded before the animation libraries so the menu, Read more, page views and the
   services popup always work, even if a CDN script is slow or blocked. */
// Page loader never blocks taps for long.
(() => {
  const loader = document.querySelector('.page-loader');
  setTimeout(() => loader && loader.classList.add('is-done'), 3500);
})();

// Mobile: half-width menu drawer, read more, and menu-only views (Our work / Our approach).
(() => {
  const mq = matchMedia('(max-width:720px)');
  const nav = document.getElementById('nav'), toggle = document.getElementById('menuToggle');
  const backdrop = document.getElementById('navBackdrop');
  const closeMenu = () => {
    nav?.classList.remove('open'); toggle?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false'); backdrop?.classList.remove('show');
  };
  const openMenu = () => { nav.classList.add('open'); toggle.classList.add('open'); toggle.setAttribute('aria-expanded', 'true'); backdrop?.classList.add('show'); };
  toggle?.addEventListener('click', () => (nav.classList.contains('open') ? closeMenu() : openMenu()));
  document.querySelectorAll('#nav a').forEach(a => a.addEventListener('click', closeMenu));
  backdrop?.addEventListener('click', closeMenu);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // Read more / Read less in About
  const more = document.getElementById('aboutMore'), rm = document.getElementById('aboutReadMore');
  rm?.addEventListener('click', () => {
    const open = more.classList.toggle('open');
    rm.setAttribute('aria-expanded', String(open));
    rm.textContent = open ? 'Read less' : 'Read more';
    window.ScrollTrigger?.refresh();
  });

  // Views
  const links = [...document.querySelectorAll('.nav-link[href^="#"]')];
  const jump = (y) => { window.scrollTo(0, y); };
  const setView = v => {
    if (v) document.body.dataset.view = v; else delete document.body.dataset.view;
    jump(0);
    if (v === 'gallery') { const g = document.getElementById('workGrid'); if (g?.hidden) { g.hidden = false; const t = document.getElementById('workToggle'); if (t) { t.setAttribute('aria-expanded', 'true'); t.textContent = 'Hide our work'; } } }
    // restart each page's entrance transition; the observer re-adds fx-in to whatever is now visible
    document.querySelectorAll('main > section.fx').forEach(s => s.classList.remove('fx-in'));
    document.querySelectorAll('#gallery .reveal,#work .reveal').forEach(el => el.classList.add('visible'));
    links.forEach(l => l.classList.toggle('active', v ? l.dataset.view === v : l.hash === '#home'));
    window.ScrollTrigger?.refresh();
  };
  document.addEventListener('click', e => {
    if (!mq.matches) return;
    if (e.target.closest('[data-back]')) { setView(''); return; }
    const a = e.target.closest('a[href^="#"]'); if (!a || a.hash.length < 2) return;
    const id = a.hash.slice(1), inView = !!document.body.dataset.view;
    if (id === 'gallery' || id === 'work' || id === 'faq') { e.preventDefault(); closeMenu(); setView(id); return; }
    if (inView) {
      e.preventDefault(); closeMenu(); setView('');
      requestAnimationFrame(() => { const t = document.getElementById(id); if (t) jump(id === 'home' ? 0 : t.offsetTop - 60); });
    }
  });
  mq.addEventListener?.('change', () => { if (!mq.matches) { setView(''); closeMenu(); } });
  if (mq.matches && (location.hash === '#gallery' || location.hash === '#work')) setView(location.hash.slice(1));
})();


// Services: details popup (card tap or the (i) icon) and "Enquire" shortcut to the contact form.
(() => {
  const modal = document.getElementById('svModal'); if (!modal) return;
  const $ = id => document.getElementById(id);
  let lastFocus = null, current = null;
  const open = card => {
    current = card; lastFocus = document.activeElement;
    const img = card.querySelector('img');
    $('svImg').src = img.currentSrc || img.src; $('svImg').alt = img.alt;
    $('svChip').innerHTML = card.querySelector('.svc-chip').innerHTML;
    $('svTitle').innerHTML = card.querySelector('h3').innerHTML;
    $('svDetail').innerHTML = card.querySelector('template.sv-detail').innerHTML;
    modal.hidden = false; document.body.style.overflow = 'hidden'; $('svClose').focus();
  };
  const close = () => { modal.hidden = true; document.body.style.overflow = ''; lastFocus?.focus?.(); };
  document.querySelectorAll('.sv-card').forEach(card => {
    card.addEventListener('click', () => open(card));
    card.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === card) { e.preventDefault(); open(card); } });
  });
  $('svClose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
  $('svEnquire').addEventListener('click', () => {
    const name = current?.querySelector('h3').textContent.replace(/\s+/g, ' ').trim();
    close();
    const sel = document.querySelector('#contactForm select[name=service]');
    if (sel && name) [...sel.options].forEach(o => { if (o.textContent.replace(/\s+/g, ' ').trim() === name) sel.value = o.value || o.textContent; });
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  });
})();
