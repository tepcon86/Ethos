/* ETHOS · Homepage · gentle, slow, soft interactions */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;

  /* 1. Smooth scroll (Lenis) + anchors */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const goTo = el => lenis ? lenis.scrollTo(el, { offset: 0, duration: 1.3 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  const burger = $('.burger');
  const closeMenu = () => {
    if (!root.classList.contains('menu-open')) return;
    root.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    $('.mmenu').setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const el = id === '#top' ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    goTo(el);
  }));

  /* 2. Header: transparent on hero, compact glass when scrolled, hides on scroll down */
  const hd = $('.hd'), hero = $('.hero');
  let lastY = 0, heroH = hero.offsetHeight, tick = false;
  addEventListener('resize', () => { heroH = hero.offsetHeight; }, { passive: true });
  const onScroll = () => {
    const y = scrollY, past = y > heroH * 0.6;
    hd.classList.toggle('is-scrolled', y > 60);
    const open = root.classList.contains('menu-open');
    hd.classList.toggle('is-hidden', past && y > lastY + 3 && !open);
    if (y < lastY - 3 || !past) hd.classList.remove('is-hidden');
    lastY = y;
  };
  addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; onScroll(); }); }, { passive: true });
  onScroll();
  /* stop hero drift + logo marquee while off-screen (saves paint work when scrolling) */
  if ('IntersectionObserver' in window) {
    const offObs = (el, cls) => el && new IntersectionObserver(([en]) => el.classList.toggle(cls, !en.isIntersecting), { rootMargin: '80px' }).observe(el);
    offObs(hero, 'is-off'); offObs($('.logos .marq'), 'is-off');
  }
  burger.addEventListener('click', () => {
    const open = root.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', String(open));
    $('.mmenu').setAttribute('aria-hidden', String(!open));
    if (lenis) open ? lenis.stop() : lenis.start();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* 3. Hero slider: slide 1 (philosophy) is always first.
        Other slides (CMS) are shown only between data-start and data-end (YYYY-MM-DD). */
  const today = new Date().toISOString().slice(0, 10);
  const all = $$('.hero .slide');
  const slides = all.filter((s, i) => i === 0 || ((!s.dataset.start || s.dataset.start <= today) && (!s.dataset.end || today <= s.dataset.end)));
  all.forEach(s => { if (!slides.includes(s)) s.parentNode.removeChild(s); });
  const dotsBox = $('.dots'), count = $('.count');
  const pad = n => String(n).padStart(2, '0');
  let cur = 0, timer = null, paused = false;
  slides.forEach((s, i) => s.setAttribute('aria-label', `${i + 1} of ${slides.length}`));
  if (slides.length < 2) { dotsBox.style.display = 'none'; count.style.display = 'none'; $('.arrows').style.display = 'none'; }
  const dots = slides.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', `Slide ${i + 1}`);
    b.addEventListener('click', () => go(i));
    dotsBox.appendChild(b);
    return b;
  });
  const paint = () => {
    slides.forEach((s, i) => s.classList.toggle('is-active', i === cur));
    dots.forEach((d, i) => { d.classList.toggle('on', i === cur); d.setAttribute('aria-selected', String(i === cur)); });
    count.textContent = `${pad(cur + 1)} / ${pad(slides.length)}`;
  };
  const DUR = 7000;
  const arm = () => {
    clearTimeout(timer);
    if (reduce || slides.length < 2) return;
    timer = setTimeout(() => { if (paused || document.hidden) arm(); else go(cur + 1); }, DUR);
  };
  const go = n => {
    const prev = slides[cur];
    cur = (n + slides.length) % slides.length;
    if (slides[cur] === prev) return;
    slides.forEach(s => s.classList.remove('is-prev'));
    prev.classList.add('is-prev');
    clearTimeout(go.t);
    go.t = setTimeout(() => prev.classList.remove('is-prev'), 2000);
    paint(); arm();
  };
  $('.arr.prev').addEventListener('click', () => go(cur - 1));
  $('.arr.next').addEventListener('click', () => go(cur + 1));
  let sx = null;
  hero.addEventListener('touchstart', e => { sx = e.touches[0].clientX; paused = true; }, { passive: true });
  hero.addEventListener('touchend', e => {
    paused = false;
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1));
    sx = null; arm();
  }, { passive: true });
  /* logos: continuous slow marquee (duplicate the row once, copy hidden from screen readers) */
  const lul = $('.logos ul');
  if (lul && !reduce) {
    const clones = [...lul.children].map(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelector('img').alt = ''; return c; });
    clones.forEach(c => lul.appendChild(c));
  }
  paint(); arm();

  /* 3b. Stories: gentle slider through the (demo) client stories */
  const qc = $('.qcard');
  if (qc) {
    const qsl = $$('.qs', qc), qd = $('.q-dots', qc);
    let qi = 0, qt = null, qvis = true;
    const qdots = qsl.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', `Story ${i + 1}`); b.addEventListener('click', () => qgo(i)); qd.appendChild(b); return b; });
    const qpaint = () => { qsl.forEach((s, i) => { s.classList.toggle('is-active', i === qi); s.setAttribute('aria-hidden', String(i !== qi)); }); qdots.forEach((d, i) => { d.classList.toggle('on', i === qi); d.setAttribute('aria-selected', String(i === qi)); }); };
    const qarm = () => { clearTimeout(qt); if (reduce || qsl.length < 2) return; qt = setTimeout(() => { if (qvis && !document.hidden) qgo(qi + 1); else qarm(); }, 8000); };
    const qgo = n => { qi = (n + qsl.length) % qsl.length; qpaint(); qarm(); };
    $('.qa.prev', qc).addEventListener('click', () => qgo(qi - 1));
    $('.qa.next', qc).addEventListener('click', () => qgo(qi + 1));
    let qx = null;
    qc.addEventListener('touchstart', e => { qx = e.touches[0].clientX; }, { passive: true });
    qc.addEventListener('touchend', e => { if (qx === null) return; const dx = e.changedTouches[0].clientX - qx; if (Math.abs(dx) > 45) qgo(qi + (dx < 0 ? 1 : -1)); qx = null; }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { qvis = en.isIntersecting; }, { threshold: .2 }).observe(qc);
    qpaint(); qarm();
  }

  /* 4. Soft reveal + gentle count-up */
  const rv = $$('.rv');
  if (!('IntersectionObserver' in window) || reduce) rv.forEach(e => e.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(e => io.observe(e));
  }
  const runCount = el => {
    const to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), D = 1900;
    const step = t => { const p = Math.min(1, (t - t0) / D); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !reduce) {
    const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCount(e.target); io2.unobserve(e.target); } }), { threshold: 0.6 });
    $$('[data-count]').forEach(n => { n.textContent = '0' + (n.dataset.suffix || ''); io2.observe(n); });
  }
})();
