/* ETHOS · Concept V1 · tương tác & chuyển động */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const isDesktop = () => innerWidth >= 1100;

  /* ---------- 1. Cuộn mượt (Lenis) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 0.95, easing: t => 1 - Math.pow(1 - t, 3), smoothWheel: true, wheelMultiplier: 1.1 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollTo = target => lenis ? lenis.scrollTo(target, { offset: 0, duration: 1.2 }) : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const el = id === '#top' ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    document.documentElement.classList.remove('menu-open');
    scrollTo(el);
  }));

  /* ---------- 2. Header: trong suốt trên hero, kính mờ khi cuộn, ẩn khi cuộn xuống ---------- */
  const header = $('.site-header');
  const hero = $('.hero');
  let lastY = 0;
  const onHeader = y => {
    const past = y > hero.offsetHeight * 0.7;
    header.classList.toggle('is-solid', y > 40 && past);
    const menuOpen = document.documentElement.classList.contains('menu-open');
    header.classList.toggle('is-hidden', past && y > lastY + 2 && !menuOpen);
    if (y < lastY - 2 || !past) header.classList.remove('is-hidden');
    lastY = y;
  };
  $('.burger').addEventListener('click', () => {
    const open = document.documentElement.classList.toggle('menu-open');
    $('.burger').setAttribute('aria-expanded', open);
    $('.mobile-menu').setAttribute('aria-hidden', !open);
    open ? lenis?.stop() : lenis?.start();
  });

  /* ---------- 3. Slideshow header: 3 banner, 5s, crossfade + zoom-out nhẹ ---------- */
  const slides = $$('.hero .slide');
  const dots = $$('.hero-dots button');
  const DUR = 5000;
  let cur = 0, timer;
  const go = n => {
    if (n === cur) return;
    slides[cur].classList.remove('is-active');
    slides[cur].classList.add('is-leaving');
    const prev = slides[cur];
    setTimeout(() => prev.classList.remove('is-leaving'), 1500);
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add('is-active');
    dots.forEach((d, i) => { d.classList.toggle('is-active', i === cur); d.querySelector('i').style.animation = 'none'; d.offsetWidth; d.querySelector('i').style.animation = ''; });
    restart();
  };
  const restart = () => { clearTimeout(timer); timer = setTimeout(() => go(cur + 1), DUR); };
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  document.documentElement.style.setProperty('--dur', DUR / 1000 + 's');
  restart();
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : restart());

  /* ---------- 3b. Danh mục dịch vụ hero gõ từng chữ ---------- */
  (() => {
    const lines = $$('.hero-services li');
    if (!lines.length || reduce) return;
    lines[0].parentElement.classList.add('typing');
    const chars = [];
    lines.forEach(l => {
      l.innerHTML = [...l.textContent].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
      chars.push(...$$('.ch', l));
    });
    const caret = document.createElement('span');
    caret.className = 'caret';
    let i = 0;
    const type = () => {
      const c = chars[i++];
      c.classList.add('on');
      c.after(caret);
      if (i < chars.length) setTimeout(type, c.textContent.trim() ? 55 + Math.random() * 70 : 140);
      else setTimeout(() => caret.remove(), 2400);
    };
    setTimeout(type, 1500);
  })();

  /* ---------- 4. Reveal khi vào khung nhìn ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.matches('[data-count]')) countUp(e.target);
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  $$('.reveal, [data-fan] .story-card, .private-word, .private-bg').forEach(el => io.observe(el));

  /* Số liệu chạy */
  const countUp = el => {
    const to = +el.dataset.count, pad = +(el.dataset.pad || 0), suf = el.dataset.suffix || '';
    if (reduce) return;
    const t0 = performance.now(), d = 1600;
    const step = t => {
      const p = Math.min(1, (t - t0) / d), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = String(v).padStart(pad, '0') + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  $$('[data-count]').forEach(el => io.observe(el));

  /* ---------- 5. Chữ lớn vừa khít bề ngang thiết kế (font dự phòng có độ rộng khác) ---------- */
  // Chữ lớn khớp mép nét chữ (không phải mép hộp chữ) với lề thiết kế hai bên
  const ctx = document.createElement('canvas').getContext('2d');
  const fitInk = el => {
    el.style.fontSize = ''; el.style.left = '';
    if (!isDesktop()) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
    const ls = parseFloat(cs.letterSpacing) || 0, txt = el.textContent.trim();
    const bearings = size => {
      ctx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      const a = ctx.measureText(txt[0]), z = ctx.measureText(txt[txt.length - 1]);
      return { lb: -a.actualBoundingBoxLeft, rb: z.width - z.actualBoundingBoxRight };
    };
    const ink = (size, w) => { const { lb, rb } = bearings(size); return w - ls * size / fs - rb - lb; };
    const w0 = el.scrollWidth, target = +el.dataset.ink * rem / 10;
    const size = fs * target / ink(fs, w0);
    el.style.fontSize = size + 'px';
    const { lb } = bearings(size);
    el.style.left = (+el.dataset.left * rem / 10 - lb) + 'px';
  };
  // Canh mép nét chữ (bỏ khoảng hở đầu/cuối của glyph) vào đúng lề 64px
  const EDGE = [['.hero-title', 'left'], ['.w1', 'left'], ['.w2', 'right'], ['.private>.h-xl', 'left'], ['.paths-head h2', 'left'], ['.network .split-head h2', 'left'], ['.knowledge .split-head h2', 'left'], ['.europe-song', 'left']];
  const edgeFix = ([sel, side]) => {
    const el = $(sel); if (!el) return;
    const prop = side === 'left' ? 'marginLeft' : 'marginRight';
    el.style[prop] = '';
    if (!isDesktop()) return;
    const tr = el.style.translate; el.style.translate = 'none';
    const k = innerWidth / 1680, cs = getComputedStyle(el), txt = el.textContent.trim().replace(/\s+/g, ' ');
    const fs = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0;
    ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const rg = document.createRange(); rg.selectNodeContents(el);
    const rects = [...rg.getClientRects()];
    if (side === 'left') {
      const g = ctx.measureText(txt[0]), L = Math.min(...rects.map(r => r.left));
      el.style[prop] = -((L - g.actualBoundingBoxLeft) - 64 * k) + 'px';
    } else {
      const g = ctx.measureText(txt[txt.length - 1]), R = Math.max(...rects.map(r => r.right));
      const gap = innerWidth - (R - ls - (g.width - g.actualBoundingBoxRight));
      el.style[prop] = -(gap - 64 * k) + 'px';
    }
    el.style.translate = tr;
  };
  const fit = () => $$('[data-ink]').forEach(fitInk) || $$('[data-fit]').forEach(el => {
    el.style.fontSize = '';
    if (!isDesktop()) return;
    const target = +el.dataset.fit * parseFloat(getComputedStyle(document.documentElement).fontSize) / 10;
    const w = el.scrollWidth;
    if (w) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * target / w + 'px';
  });

  /* ---------- 5b. Đoạn chữ sáng dần từ mờ sang trắng theo cuộn ---------- */
  const wordBlocks = $$('[data-words]').map(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    return { el, words: $$('.w', el) };
  });
  const onWords = () => wordBlocks.forEach(({ el, words }) => {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.45)));
    words.forEach((w, i) => w.classList.toggle('on', i < Math.round(p * words.length)));
  });

  /* ---------- 6. Parallax nhẹ & chữ trôi ngang ---------- */
  const par = $$('[data-speed]');
  const drift = $$('[data-drift]');
  // chữ chạy vào từ trái/phải theo cuộn, dừng đúng vị trí thiết kế
  const run = $$('[data-run]');
  const toTop = $('.to-top');
  const onScroll = y => {
    onHeader(y);
    onWords();
    toTop.classList.toggle('show', y > innerHeight * 1.2);
    if (reduce) return;
    const vh = innerHeight;
    par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const c = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0,${(c * +el.dataset.speed * 0.5).toFixed(1)}px,0)`;
    });
    run.forEach(el => {
      if (el._p === 1) return; // chạy 1 lần rồi đứng yên, cuộn ngược không chạy lại
      const r = el.getBoundingClientRect();
      const p = el._p = Math.max(el._p || 0, Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.65))));
      const e = 1 - Math.pow(1 - p, 3);
      el.style.translate = `${((1 - e) * (el.dataset.run === 'left' ? -70 : 70)).toFixed(2)}vw 0`;
      el.style.opacity = (0.15 + 0.85 * e).toFixed(3);
    });
    drift.forEach(el => {
      const r = el.closest('section').getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (vh - r.top) / (vh + r.height) - 0.5; // -0.5 → 0.5
      el.style.translate = `${(p * +el.dataset.drift * (isDesktop() ? 6 : 4)).toFixed(2)}vw 0`;
    });
  };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll));
  else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------- 7. Chọn nơi: tab tự chạy 6s, đổi ảnh ---------- */
  const tabs = $$('.places-tabs button');
  const pics = $$('.places-media>img, .places-media>video');
  const TAB = 6000;
  let ti = 0, tt;
  const setTab = n => {
    ti = (n + tabs.length) % tabs.length;
    tabs.forEach((b, i) => { b.classList.toggle('is-active', i === ti); b.classList.toggle('done', i < ti); const bar = b.querySelector('b'); bar.style.animation = 'none'; bar.offsetWidth; bar.style.animation = ''; });
    pics.forEach((p, i) => p.classList.toggle('is-active', i === ti));
    clearTimeout(tt); tt = setTimeout(() => setTab(ti + 1), TAB);
  };
  $('.places').style.setProperty('--dur', TAB / 1000 + 's');
  tabs.forEach((b, i) => b.addEventListener('click', () => setTab(i)));
  $('[data-places-prev]').addEventListener('click', () => setTab(ti - 1));
  $('[data-places-next]').addEventListener('click', () => setTab(ti + 1));
  // chỉ chạy khi section đang hiện
  new IntersectionObserver(([e]) => e.isIntersecting ? setTab(ti) : clearTimeout(tt), { threshold: 0.3 }).observe($('.places'));

  /* ---------- 8. Băng ảnh châu Âu: mũi tên, chấm, kéo chuột ---------- */
  const track = $('[data-track]');
  const tdots = $$('[data-track-dots] i');
  const cardW = () => track.children[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
  $('[data-track-prev]').addEventListener('click', () => track.scrollBy({ left: -cardW(), behavior: 'smooth' }));
  $('[data-track-next]').addEventListener('click', () => track.scrollBy({ left: cardW(), behavior: 'smooth' }));
  track.addEventListener('scroll', () => {
    const i = Math.round(track.scrollLeft / cardW());
    tdots.forEach((d, k) => d.classList.toggle('is-active', k === Math.min(i, tdots.length - 1)));
  }, { passive: true });
  let drag = null;
  track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, s: track.scrollLeft }; track.style.scrollSnapType = 'none'; track.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (drag) track.scrollLeft = drag.s - (e.clientX - drag.x); });
  addEventListener('pointerup', () => { if (!drag) return; drag = null; track.style.scrollSnapType = ''; track.style.cursor = ''; });
  track.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
  track.setAttribute('data-lenis-prevent-horizontal', '');
  // tự trượt mỗi 3s khi đang hiện; dừng khi rê chuột/kéo; hết thì quay về đầu
  let auto, hold = false, seen = false;
  const tick = () => {
    if (hold || !seen || document.hidden) return;
    const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    track.scrollTo({ left: end ? 0 : track.scrollLeft + cardW(), behavior: 'smooth' });
  };
  if (!reduce) auto = setInterval(tick, 3000);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 }).observe(track);
  track.addEventListener('pointerenter', () => hold = true);
  track.addEventListener('pointerleave', () => hold = false);

  /* ---------- 9. Bộ lọc bài viết (giao diện) ---------- */
  $$('.chips button').forEach(b => b.addEventListener('click', () => $$('.chips button').forEach(x => x.classList.toggle('is-active', x === b))));

  /* ---------- Khởi động ---------- */
  const init = () => { fit(); EDGE.forEach(edgeFix); onScroll(lenis ? lenis.scroll : scrollY); };
  (document.fonts?.ready || Promise.resolve()).then(init);
  addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(init, 150); });
  init();
})();
