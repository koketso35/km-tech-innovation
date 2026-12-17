/* KM Tech Innovation — immersive interactions */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = $('#header');
  const progress = $('#scrollProgress');
  const menuToggle = $('#menuToggle');
  const nav = $('#nav');
/* KM Tech Innovation — immersive interactions */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = $('#header');
  const progress = $('#scrollProgress');
  const menuToggle = $('#menuToggle');
  const nav = $('#nav');

  // Intro curtain and smooth scrolling.
  const loader = $('.page-loader');
  const finishLoader = () => window.setTimeout(() => loader?.classList.add('is-done'), 850);
  if (document.readyState === 'complete') finishLoader();
  else window.addEventListener('load', finishLoader, { once: true });

  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.15 });
    const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  // Header, progress and mobile menu.
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
    header?.classList.toggle('scrolled', scrollY > 32);
  };
  addEventListener('scroll', updateScrollUI, { passive: true }); updateScrollUI();
  menuToggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  $$('#nav a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menuToggle?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }));

  // Reveal choreography with staggered children.
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible'); observer.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -5% 0px' });
    $$('.reveal').forEach(el => revealObserver.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('visible'));

  // Current-section navigation state.
  const navLinks = $$('.nav-link[href^="#"]');
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }), { rootMargin: '-35% 0px -55% 0px' });
    $$('main section[id]').forEach(section => sectionObserver.observe(section));
  }

  // Custom cursor with an intentional magnetic hover state.
  const dot = $('.cursor-dot'), ring = $('.cursor-ring');
  if (!reduced && matchMedia('(pointer:fine)').matches && dot && ring) {
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.opacity = ring.style.opacity = '1'; });
    const cursorLoop = () => {
      rx += (mx - rx) * .18; ry += (my - ry) * .18;
      dot.style.left = `${mx}px`; dot.style.top = `${my}px`;
      ring.style.left = `${rx}px`; ring.style.top = `${ry}px`;
      requestAnimationFrame(cursorLoop);
    }; cursorLoop();
    $$('a,button,.service-card,summary').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });
  }

  // Magnetic CTA buttons and service-card light/tilt response.
  if (!reduced && matchMedia('(pointer:fine)').matches) {
    $$('.button,.nav-cta').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * .09}px,${y * .12 - 2}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
    $$('.service-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect(), x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
        card.style.setProperty('--mx', `${x*100}%`); card.style.setProperty('--my', `${y*100}%`);
        card.style.transform = `perspective(900px) rotateX(${(0.5-y)*3}deg) rotateY(${(x-.5)*3}deg) translateY(-7px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  // Canvas network: live constellation behind the hero, linked to pointer position.
  const canvas = $('#heroCanvas');
  if (canvas && !reduced) {
    const ctx = canvas.getContext('2d'); let w=0,h=0,dpr=1,points=[],pointer={x:-1000,y:-1000};
    const resize = () => {
      const rect = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 1.7); w=rect.width; h=rect.height;
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
      const count = Math.min(76, Math.max(34, Math.round(w*h/19000)));
      points = Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,r:Math.random()*1.5+.5}));
    };
    const draw = () => {
      ctx.clearRect(0,0,w,h);
      for(let i=0;i<points.length;i++){
        const p=points[i]; p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>w)p.vx*=-1; if(p.y<0||p.y>h)p.vy*=-1;
        const dx=pointer.x-p.x,dy=pointer.y-p.y,dist=Math.hypot(dx,dy);
        if(dist<150){p.x-=dx/dist*.12;p.y-=dy/dist*.12;}
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(73,84,96,.52)';ctx.fill();
        for(let j=i+1;j<points.length;j++){
          const q=points[j],d=Math.hypot(p.x-q.x,p.y-q.y);
          if(d<112){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(91,103,116,${(1-d/112)*.19})`;ctx.lineWidth=.7;ctx.stroke();}
        }
      }
      requestAnimationFrame(draw);
    };
    resize(); addEventListener('resize',resize); addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;}); draw();
  }

  // Gentle parallax for the hero sculpture, only on desktop.
  const heroVisual = $('.hero-visual');
  if (!reduced && heroVisual && matchMedia('(pointer:fine)').matches) {
    addEventListener('mousemove', e => {
      const x=(e.clientX/innerWidth-.5), y=(e.clientY/innerHeight-.5);
      heroVisual.style.transform=`translate3d(${x*13}px,${y*11}px,0) rotateY(${x*2.5}deg) rotateX(${-y*2}deg)`;
    });
    $('.hero')?.addEventListener('mouseleave',()=>heroVisual.style.transform='');
  }

  // Contact form creates a ready-to-send email; configure the company inbox before launch.
  const COMPANY_EMAIL = 'kmtechinnovation2026@gmail.com';
  const contactForm = $('#contactForm'), formStatus = $('#formStatus');
  contactForm?.addEventListener('submit', async event => {
    event.preventDefault(); if (!contactForm.reportValidity()) return;
    const data = new FormData(contactForm), btn = contactForm.querySelector('.submit-button');
    const label = btn.innerHTML; btn.disabled = true; btn.textContent = 'Sending…'; formStatus.textContent = '';
    const payload = {
      name: data.get('name'), email: data.get('email'), service: data.get('service'), message: data.get('message'),
      _subject: `Website enquiry: ${data.get('service')} (from ${data.get('name')})`, _template: 'table', _captcha: 'false', _honey: data.get('_honey') || ''
    };
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${COMPANY_EMAIL}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.success === 'false' || out.success === false) throw new Error(out.message || 'failed');
      contactForm.reset(); formStatus.textContent = 'Thank you! Your enquiry has been sent. We will get back to you soon.';
    } catch (err) {
      formStatus.innerHTML = `Sorry, we couldn't send that right now. Please try again or email us at <a href="mailto:${COMPANY_EMAIL}" style="text-decoration:underline">${COMPANY_EMAIL}</a>.`;
    } finally { btn.disabled = false; btn.innerHTML = label; }
  });

  // Services mosaic: staggered scroll entrance + animated filter
  const svcBtns = document.querySelectorAll('.svc-rail-btn');
  const svcTiles = Array.from(document.querySelectorAll('.svc-tile'));
  const svcMosaic = document.querySelector('.svc-mosaic');

  // Staggered entrance when mosaic enters view
  if (svcMosaic && window.gsap && window.ScrollTrigger && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.set(svcTiles, { opacity: 0, y: 48, scale: 0.96 });
    ScrollTrigger.batch(svcTiles, {
      start: 'top 88%',
      once: true,
      onEnter: batch => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.08,
          overwrite: true
        });
      }
    });
  } else if (svcTiles.length) {
    svcTiles.forEach(t => { t.style.opacity = 1; });
  }

  // Filter with GSAP exit/enter instead of hard hide
  let filterBusy = false;
  svcBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (filterBusy) return;
      svcBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filter = (btn.getAttribute('data-filter') || 'all').toLowerCase();

      const toShow = [];
      const toHide = [];
      svcTiles.forEach(tile => {
        const cat = (tile.getAttribute('data-cat') || '').toLowerCase();
        const match = filter === 'all' || cat === filter;
        if (match) toShow.push(tile);
        else toHide.push(tile);
      });

      if (window.gsap && !reduced) {
        filterBusy = true;
        const tl = gsap.timeline({
          onComplete: () => { filterBusy = false; }
        });
        if (toHide.length) {
          tl.to(toHide, {
            opacity: 0,
            y: 24,
            scale: 0.96,
            duration: 0.28,
            stagger: 0.03,
            ease: 'power2.in',
            onComplete: () => toHide.forEach(t => t.classList.add('is-hidden'))
          });
        }
        tl.add(() => {
          toShow.forEach(t => {
            t.classList.remove('is-hidden');
            gsap.set(t, { opacity: 0, y: 28, scale: 0.96 });
          });
        });
        if (toShow.length) {
          tl.to(toShow, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power3.out'
          });
        }
      } else {
        svcTiles.forEach(tile => {
          const cat = (tile.getAttribute('data-cat') || '').toLowerCase();
          const match = filter === 'all' || cat === filter;
          tile.classList.toggle('is-hidden', !match);
        });
      }
    });
  });

  const year = $('#year'); if(year) year.textContent = new Date().getFullYear();

  // Story panels and services move on their own; they pause while someone is using them.
  const autoSlide = (row, delay) => {
    if (!row || reduced) return;
    let hover = false, seen = false, touched = 0;
    row.addEventListener('mouseenter', () => hover = true);
    row.addEventListener('mouseleave', () => hover = false);
    ['touchstart','touchmove','touchend','wheel','pointerdown'].forEach(e => row.addEventListener(e, () => touched = Date.now(), { passive: true }));
    new IntersectionObserver(([entry]) => seen = entry.isIntersecting, { threshold: .25 }).observe(row);
    setInterval(() => {
      if (!seen || hover || row.contains(document.activeElement) || Date.now() - touched < 6000) return;
      const items = [...row.children].filter(c => c.offsetParent);
      if (!items.length) return;
      const start = items[0].offsetLeft, end = row.scrollWidth - row.clientWidth;
      const next = items.find(c => c.offsetLeft - start > row.scrollLeft + 10);
      row.scrollTo({ left: row.scrollLeft >= end - 5 || !next ? 0 : next.offsetLeft - start, behavior: 'smooth' });
    }, delay);
  };
  autoSlide($('.story-track'), 4500);
  autoSlide($('.svc-mosaic'), 3500);
})();

// Animated start of each section.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const watch = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('fx-in');
    else if (e.boundingClientRect.top > 0) e.target.classList.remove('fx-in');
  }), { rootMargin: '0px 0px -18% 0px' });
  document.querySelectorAll('main > section:not(#home)').forEach(s => { s.classList.add('fx');
    const name = { about: 'About us', services: 'Services', gallery: 'Our work', work: 'Our approach', contact: 'Contact us' }[s.id];
    if (name) {
      const curtain = document.createElement('div');
      curtain.className = 'fx-curtain'; curtain.textContent = name; curtain.setAttribute('aria-hidden', 'true');
      s.appendChild(curtain);
    }
    watch.observe(s); });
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
  toggle?.addEventListener('click', () => backdrop?.classList.toggle('show', nav.classList.contains('open')));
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
    if (v === 'gallery') { const g = document.getElementById('workGrid'); if (g?.hidden) document.getElementById('workToggle').click(); }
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

// Mobile: menu highlight follows the page.
(() => {
  const mq = matchMedia('(max-width:720px)');
  const links = [...document.querySelectorAll('#nav .nav-link[href^="#"]')];
  addEventListener('scroll', () => {
    if (!mq.matches || document.body.dataset.view) return;
    let cur = 'home';
    ['about', 'services', 'contact'].forEach(id => { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < innerHeight * .45) cur = id; });
    links.forEach(l => l.classList.toggle('active', l.hash === '#' + cur));
  }, { passive: true });
  dispatchEvent(new Event('scroll'));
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

  // Intro curtain and smooth scrolling.
  const loader = $('.page-loader');
  const finishLoader = () => window.setTimeout(() => loader?.classList.add('is-done'), 850);
  if (document.readyState === 'complete') finishLoader();
  else window.addEventListener('load', finishLoader, { once: true });

  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.15 });
    const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  // Header, progress and mobile menu.
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
    header?.classList.toggle('scrolled', scrollY > 32);
  };
  addEventListener('scroll', updateScrollUI, { passive: true }); updateScrollUI();
  menuToggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  $$('#nav a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menuToggle?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }));

  // Reveal choreography with staggered children.
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible'); observer.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -5% 0px' });
    $$('.reveal').forEach(el => revealObserver.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('visible'));

  // Current-section navigation state.
  const navLinks = $$('.nav-link[href^="#"]');
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }), { rootMargin: '-35% 0px -55% 0px' });
    $$('main section[id]').forEach(section => sectionObserver.observe(section));
  }

  // Custom cursor with an intentional magnetic hover state.
  const dot = $('.cursor-dot'), ring = $('.cursor-ring');
  if (!reduced && matchMedia('(pointer:fine)').matches && dot && ring) {
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.opacity = ring.style.opacity = '1'; });
    const cursorLoop = () => {
      rx += (mx - rx) * .18; ry += (my - ry) * .18;
      dot.style.left = `${mx}px`; dot.style.top = `${my}px`;
      ring.style.left = `${rx}px`; ring.style.top = `${ry}px`;
      requestAnimationFrame(cursorLoop);
    }; cursorLoop();
    $$('a,button,.service-card,summary').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });
  }

  // Magnetic CTA buttons and service-card light/tilt response.
  if (!reduced && matchMedia('(pointer:fine)').matches) {
    $$('.button,.nav-cta').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * .09}px,${y * .12 - 2}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
    $$('.service-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect(), x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
        card.style.setProperty('--mx', `${x*100}%`); card.style.setProperty('--my', `${y*100}%`);
        card.style.transform = `perspective(900px) rotateX(${(0.5-y)*3}deg) rotateY(${(x-.5)*3}deg) translateY(-7px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  // Canvas network: live constellation behind the hero, linked to pointer position.
  const canvas = $('#heroCanvas');
  if (canvas && !reduced) {
    const ctx = canvas.getContext('2d'); let w=0,h=0,dpr=1,points=[],pointer={x:-1000,y:-1000};
    const resize = () => {
      const rect = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 1.7); w=rect.width; h=rect.height;
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
      const count = Math.min(76, Math.max(34, Math.round(w*h/19000)));
      points = Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,r:Math.random()*1.5+.5}));
    };
    const draw = () => {
      ctx.clearRect(0,0,w,h);
      for(let i=0;i<points.length;i++){
        const p=points[i]; p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>w)p.vx*=-1; if(p.y<0||p.y>h)p.vy*=-1;
        const dx=pointer.x-p.x,dy=pointer.y-p.y,dist=Math.hypot(dx,dy);
        if(dist<150){p.x-=dx/dist*.12;p.y-=dy/dist*.12;}
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(73,84,96,.52)';ctx.fill();
        for(let j=i+1;j<points.length;j++){
          const q=points[j],d=Math.hypot(p.x-q.x,p.y-q.y);
          if(d<112){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(91,103,116,${(1-d/112)*.19})`;ctx.lineWidth=.7;ctx.stroke();}
        }
      }
      requestAnimationFrame(draw);
    };
    resize(); addEventListener('resize',resize); addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;}); draw();
  }

  // Gentle parallax for the hero sculpture, only on desktop.
  const heroVisual = $('.hero-visual');
  if (!reduced && heroVisual && matchMedia('(pointer:fine)').matches) {
    addEventListener('mousemove', e => {
      const x=(e.clientX/innerWidth-.5), y=(e.clientY/innerHeight-.5);
      heroVisual.style.transform=`translate3d(${x*13}px,${y*11}px,0) rotateY(${x*2.5}deg) rotateX(${-y*2}deg)`;
    });
    $('.hero')?.addEventListener('mouseleave',()=>heroVisual.style.transform='');
  }

  // Contact form creates a ready-to-send email; configure the company inbox before launch.
  const COMPANY_EMAIL = 'kmtechinnovation2026@gmail.com';
  const contactForm = $('#contactForm'), formStatus = $('#formStatus');
  contactForm?.addEventListener('submit', async event => {
    event.preventDefault(); if (!contactForm.reportValidity()) return;
    const data = new FormData(contactForm), btn = contactForm.querySelector('.submit-button');
    const label = btn.innerHTML; btn.disabled = true; btn.textContent = 'Sending…'; formStatus.textContent = '';
    const payload = {
      name: data.get('name'), email: data.get('email'), service: data.get('service'), message: data.get('message'),
      _subject: `Website enquiry: ${data.get('service')} (from ${data.get('name')})`, _template: 'table', _captcha: 'false', _honey: data.get('_honey') || ''
    };
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${COMPANY_EMAIL}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.success === 'false' || out.success === false) throw new Error(out.message || 'failed');
      contactForm.reset(); formStatus.textContent = 'Thank you! Your enquiry has been sent. We will get back to you soon.';
    } catch (err) {
      formStatus.innerHTML = `Sorry, we couldn't send that right now. Please try again or email us at <a href="mailto:${COMPANY_EMAIL}" style="text-decoration:underline">${COMPANY_EMAIL}</a>.`;
    } finally { btn.disabled = false; btn.innerHTML = label; }
  });

  // Services mosaic: staggered scroll entrance + animated filter
  const svcBtns = document.querySelectorAll('.svc-rail-btn');
  const svcTiles = Array.from(document.querySelectorAll('.svc-tile'));
  const svcMosaic = document.querySelector('.svc-mosaic');

  // Staggered entrance when mosaic enters view
  if (svcMosaic && window.gsap && window.ScrollTrigger && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.set(svcTiles, { opacity: 0, y: 48, scale: 0.96 });
    ScrollTrigger.batch(svcTiles, {
      start: 'top 88%',
      once: true,
      onEnter: batch => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.08,
          overwrite: true
        });
      }
    });
  } else if (svcTiles.length) {
    svcTiles.forEach(t => { t.style.opacity = 1; });
  }

  // Filter with GSAP exit/enter instead of hard hide
  let filterBusy = false;
  svcBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (filterBusy) return;
      svcBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filter = (btn.getAttribute('data-filter') || 'all').toLowerCase();

      const toShow = [];
      const toHide = [];
      svcTiles.forEach(tile => {
        const cat = (tile.getAttribute('data-cat') || '').toLowerCase();
        const match = filter === 'all' || cat === filter;
        if (match) toShow.push(tile);
        else toHide.push(tile);
      });

      if (window.gsap && !reduced) {
        filterBusy = true;
        const tl = gsap.timeline({
          onComplete: () => { filterBusy = false; }
        });
        if (toHide.length) {
          tl.to(toHide, {
            opacity: 0,
            y: 24,
            scale: 0.96,
            duration: 0.28,
            stagger: 0.03,
            ease: 'power2.in',
            onComplete: () => toHide.forEach(t => t.classList.add('is-hidden'))
          });
        }
        tl.add(() => {
          toShow.forEach(t => {
            t.classList.remove('is-hidden');
            gsap.set(t, { opacity: 0, y: 28, scale: 0.96 });
          });
        });
        if (toShow.length) {
          tl.to(toShow, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power3.out'
          });
        }
      } else {
        svcTiles.forEach(tile => {
          const cat = (tile.getAttribute('data-cat') || '').toLowerCase();
          const match = filter === 'all' || cat === filter;
          tile.classList.toggle('is-hidden', !match);
        });
      }
    });
  });

  const year = $('#year'); if(year) year.textContent = new Date().getFullYear();

  // Story panels and services move on their own; they pause while someone is using them.
  const autoSlide = (row, delay) => {
    if (!row || reduced) return;
    let hover = false, seen = false, touched = 0;
    row.addEventListener('mouseenter', () => hover = true);
    row.addEventListener('mouseleave', () => hover = false);
    ['touchstart','touchmove','touchend','wheel','pointerdown'].forEach(e => row.addEventListener(e, () => touched = Date.now(), { passive: true }));
    new IntersectionObserver(([entry]) => seen = entry.isIntersecting, { threshold: .25 }).observe(row);
    setInterval(() => {
      if (!seen || hover || row.contains(document.activeElement) || Date.now() - touched < 6000) return;
      const items = [...row.children].filter(c => c.offsetParent);
      if (!items.length) return;
      const start = items[0].offsetLeft, end = row.scrollWidth - row.clientWidth;
      const next = items.find(c => c.offsetLeft - start > row.scrollLeft + 10);
      row.scrollTo({ left: row.scrollLeft >= end - 5 || !next ? 0 : next.offsetLeft - start, behavior: 'smooth' });
    }, delay);
  };
  autoSlide($('.story-track'), 4500);
  autoSlide($('.svc-mosaic'), 3500);
})();

// Animated start of each section.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const watch = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('fx-in');
    else if (e.boundingClientRect.top > 0) e.target.classList.remove('fx-in');
  }), { rootMargin: '0px 0px -18% 0px' });
  document.querySelectorAll('main > section:not(#home)').forEach(s => { s.classList.add('fx');
    const name = { about: 'About us', services: 'Services', gallery: 'Our work', work: 'Our approach', contact: 'Contact us' }[s.id];
    if (name) {
      const curtain = document.createElement('div');
      curtain.className = 'fx-curtain'; curtain.textContent = name; curtain.setAttribute('aria-hidden', 'true');
      s.appendChild(curtain);
    }
    watch.observe(s); });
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
  toggle?.addEventListener('click', () => backdrop?.classList.toggle('show', nav.classList.contains('open')));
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
    if (v === 'gallery') { const g = document.getElementById('workGrid'); if (g?.hidden) document.getElementById('workToggle').click(); }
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

// Mobile: menu highlight follows the page.
(() => {
  const mq = matchMedia('(max-width:720px)');
  const links = [...document.querySelectorAll('#nav .nav-link[href^="#"]')];
  addEventListener('scroll', () => {
    if (!mq.matches || document.body.dataset.view) return;
    let cur = 'home';
    ['about', 'services', 'contact'].forEach(id => { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top < innerHeight * .45) cur = id; });
    links.forEach(l => l.classList.toggle('active', l.hash === '#' + cur));
  }, { passive: true });
  dispatchEvent(new Event('scroll'));
})();
