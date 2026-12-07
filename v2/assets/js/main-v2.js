/* ETHOS · Concept V2 · tương tác & chuyển động (ít, chậm, mềm) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 1. Cuộn mượt nhẹ (Lenis) */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.25, easing: t => 1 - Math.pow(1 - t, 3), smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollTo = el => lenis ? lenis.scrollTo(el, { duration: 1.4 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const el = id === '#top' ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    document.documentElement.classList.remove('menu-open');
    lenis?.start();
    scrollTo(el);
  }));

  /* 2. Header: trong suốt trên hero, nền mờ khi cuộn, ẩn khi cuộn xuống */
  const header = $('.site-header'), hero = $('.hero'), toTop = $('.to-top');
  let lastY = 0;
  const onScroll = y => {
    const past = y > hero.offsetHeight * 0.7;
    header.classList.toggle('is-solid', y > 40 && past);
    const menuOpen = document.documentElement.classList.contains('menu-open');
    header.classList.toggle('is-hidden', past && y > lastY + 2 && !menuOpen);
    if (y < lastY - 2 || !past) header.classList.remove('is-hidden');
    lastY = y;
    toTop.classList.toggle('show', y > innerHeight * 1.2);
  };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll));
  else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  $('.burger').addEventListener('click', () => {
    const open = document.documentElement.classList.toggle('menu-open');
    $('.burger').setAttribute('aria-expanded', open);
    $('.mobile-menu').setAttribute('aria-hidden', !open);
    open ? lenis?.stop() : lenis?.start();
  });

  /* 3. Slideshow hero: 3 banner, 6s, crossfade chậm */
  const slides = $$('.hero .slide'), dots = $$('.hero-dots button');
  const DUR = 6000;
  let cur = 0, timer;
  const go = n => {
    if (n === cur) return;
    const prev = slides[cur];
    prev.classList.remove('is-active'); prev.classList.add('is-leaving');
    setTimeout(() => prev.classList.remove('is-leaving'), 1800);
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add('is-active');
    dots.forEach((d, i) => { d.classList.toggle('is-active', i === cur); const b = d.querySelector('i'); b.style.animation = 'none'; b.offsetWidth; b.style.animation = ''; });
    restart();
  };
  const restart = () => { clearTimeout(timer); timer = setTimeout(() => go(cur + 1), DUR); };
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  document.documentElement.style.setProperty('--dur', DUR / 1000 + 's');
  if (!reduce) restart();
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : !reduce && restart());

  /* 4. Hiện dần khi vào khung nhìn (một lần) */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  $$('.reveal').forEach(el => io.observe(el));

  /* 5. Hàng thẻ cuộn ngang: kéo chuột được (Programmes, Why) */
  const dragRow = row => {
    if (!row) return;
    row.setAttribute('data-lenis-prevent-horizontal', '');
    let drag = null;
    row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, s: row.scrollLeft }; row.style.cursor = 'grabbing'; });
    addEventListener('pointermove', e => { if (drag) row.scrollLeft = drag.s - (e.clientX - drag.x); });
    addEventListener('pointerup', () => { if (!drag) return; drag = null; row.style.cursor = ''; });
    row.addEventListener('dragstart', e => e.preventDefault());
  };
  dragRow($('.v-prog-row'));
  dragRow($('.v-network .offices'));
  const why = $('[data-why]');
  dragRow(why);
  const step = row => row.children[0].getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || 24);
  $('[data-why-prev]')?.addEventListener('click', () => why.scrollBy({ left: -step(why), behavior: 'smooth' }));
  $('[data-why-next]')?.addEventListener('click', () => why.scrollBy({ left: step(why), behavior: 'smooth' }));

  /* 6. Collage châu Âu: mũi tên đổi ảnh lớn + thẻ chú thích (crossfade, không tự chạy) */
  const col = $('[data-collage]');
  if (col) {
    const pics = $$('.v-collage-main img', col), caps = $$('.v-cap>div', col), num = $('[data-collage-n]', col);
    let k = 0;
    const show = n => {
      k = (n + pics.length) % pics.length;
      pics.forEach((p, i) => p.classList.toggle('is-active', i === k));
      caps.forEach((c, i) => c.classList.toggle('is-active', i === k));
      num.textContent = String(k + 1).padStart(2, '0');
    };
    $('[data-collage-prev]', col).addEventListener('click', () => show(k - 1));
    $('[data-collage-next]', col).addEventListener('click', () => show(k + 1));
  }

  /* 6b. Ảnh polaroid lâu đài xoay nhẹ theo cuộn (-6° → -14°) */
  const pol = $('.v-collage-pol');
  if (pol && !reduce) {
    const sec = pol.closest('section');
    const turn = () => {
      const r = sec.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      pol.style.setProperty('--rot', (-6 - 8 * p).toFixed(2) + 'deg');
    };
    if (lenis) lenis.on('scroll', turn); else addEventListener('scroll', turn, { passive: true });
    turn();
  }

  /* 7. Bộ lọc bài viết (chỉ giao diện) */
  $$('.chips button').forEach(b => b.addEventListener('click', () => $$('.chips button').forEach(x => x.classList.toggle('is-active', x === b))));

  onScroll(scrollY);
})();
