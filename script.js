(function () {
  'use strict';
  var d = document, root = d.documentElement, $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* ---------- Project data (replace with real work) ---------- */
  var PROJECTS = [
    { t: 'Branding & Identity', c: 'Branding', s: 'Logo systems, colour and type for a consistent brand.', tone: '#1b2a0a' },
    { t: 'Packaging Design', c: 'Packaging', s: 'Pack layouts that stand out and explain at a glance.', tone: '#1f1a2e' },
    { t: 'Social Media Creatives', c: 'Social', s: 'Post and story designs that stay on brand.', tone: '#2a1a1a' },
    { t: 'Graphic Design', c: 'Print & Visual', s: 'Flyers and visual layouts with clear hierarchy.', tone: '#10252b' },
    { t: 'UI/UX Design', c: 'Digital', s: 'Interfaces designed for clarity and ease of use.', tone: '#262412' }
  ];
  var shapes = [
    '<circle cx="50" cy="50" r="34" fill="none" stroke="#C7FF4A" stroke-width="3"/><circle cx="50" cy="50" r="14" fill="#C7FF4A"/>',
    '<rect x="30" y="14" width="40" height="72" rx="5" fill="none" stroke="#C7FF4A" stroke-width="3"/><rect x="38" y="30" width="24" height="6" fill="#C7FF4A"/>',
    '<rect x="14" y="14" width="72" height="72" rx="10" fill="none" stroke="#C7FF4A" stroke-width="3"/><circle cx="50" cy="50" r="16" fill="#C7FF4A"/>',
    '<path d="M50 12 88 80H12Z" fill="none" stroke="#C7FF4A" stroke-width="3"/><circle cx="50" cy="58" r="9" fill="#C7FF4A"/>',
    '<rect x="12" y="22" width="76" height="56" rx="6" fill="none" stroke="#C7FF4A" stroke-width="3"/><rect x="20" y="32" width="30" height="6" fill="#C7FF4A"/><rect x="20" y="46" width="60" height="22" fill="#C7FF4A" opacity=".35"/>'
  ];
  $('#works').innerHTML = PROJECTS.map(function (p, i) {
    return '<a class="work" data-reveal href="https://www.behance.net/pixelrohit" target="_blank" rel="noopener" aria-label="View project: ' + p.t + ' (opens Behance)">' +
      '<div class="work__img" style="--tone:' + p.tone + '"><svg viewBox="0 0 100 100" aria-hidden="true">' + shapes[i] + '</svg></div>' +
      '<div class="work__body"><div><small>' + p.c + '</small><h3>' + p.t + '</h3><p>' + p.s + '</p></div><span class="work__go">View project ↗</span></div></a>';
  }).join('');

  /* ---------- Theme ---------- */
  var themeBtn = $('#theme');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    $('meta[name=theme-color]').content = t === 'dark' ? '#0B0B0D' : '#F3F3EE';
    try { localStorage.setItem('theme', t); } catch (e) {}
  }
  try { var saved = localStorage.getItem('theme'); if (saved) setTheme(saved); } catch (e) {}
  themeBtn.addEventListener('click', function () { setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); });

  /* ---------- Mobile menu ---------- */
  var burger = $('#burger'), menu = $('#menu');
  function toggleMenu(open) {
    menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { toggleMenu(!menu.classList.contains('open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggleMenu(false); });

  /* ---------- Scroll progress + active nav ---------- */
  var bar = $('#progress'), links = $$('a', menu), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  function onScroll() {
    var h = root.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    var cur = 0; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === cur); });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Custom cursor + magnetic buttons ---------- */
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    var cur = $('#cursor'), x = 0, y = 0, cx = 0, cy = 0;
    d.body.classList.add('cursor-on');
    addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; cur.classList.add('on'); });
    (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.left = cx + 'px'; cur.style.top = cy + 'px'; requestAnimationFrame(loop); })();
    d.addEventListener('mouseover', function (e) { cur.classList.toggle('big', !!e.target.closest('a,button,.skill')); });
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.25 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.35 + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transition = 'transform .4s'; b.style.transform = ''; setTimeout(function () { b.style.transition = ''; }, 400); });
    });
  }

  /* ---------- Counters ---------- */
  function count(el) {
    var n = +el.dataset.count, t0 = performance.now();
    (function step(t) { var p = Math.min((t - t0) / 1200, 1); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
  }

  /* ---------- Reveals (GSAP if available, IntersectionObserver fallback) ---------- */
  function startReveals() {
    var items = $$('[data-reveal]'), counters = $$('[data-count]');
    if (window.gsap && window.ScrollTrigger && !reduce) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.batch(items, { start: 'top 88%', once: true, onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', overwrite: true }); } });
      gsap.to('.portrait', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      counters.forEach(function (c) { ScrollTrigger.create({ trigger: c, start: 'top 90%', once: true, onEnter: function () { count(c); } }); });
    } else {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.dataset.count) count(e.target); io.unobserve(e.target); } }); }, { threshold: 0.15 });
      items.concat(counters).forEach(function (el) { io.observe(el); });
      if (reduce) counters.forEach(function (c) { c.textContent = c.dataset.count; });
    }
  }

  /* ---------- Hero intro + loader ---------- */
  function intro() {
    $('#loader').classList.add('done');
    setTimeout(function () { $('#loader').style.display = 'none'; }, 800);
    var spans = $$('.hero__title .line > span');
    if (window.gsap && !reduce) {
      gsap.set(spans, { yPercent: 110 });
      gsap.timeline({ delay: 0.25 })
        .to(spans, { yPercent: 0, duration: 1, stagger: 0.12, ease: 'power4.out' })
        .from(['.status', '.hero__intro', '.hero__cta', '.portrait', '.scroll'], { opacity: 0, y: 24, duration: 0.8, stagger: 0.1, ease: 'power3.out', clearProps: 'opacity,transform' }, '-=0.6');
    }
    startReveals();
  }
  var ready = new Promise(function (r) { addEventListener('load', r); });
  Promise.all([ready, new Promise(function (r) { setTimeout(r, reduce ? 0 : 1000); })]).then(intro);

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, msg = $('#msg');
    if (!f.checkValidity()) { msg.textContent = 'Please fill in your name, a valid email and a message.'; return; }
    var body = 'Name: ' + f.name.value + '\nEmail: ' + f.email.value + '\n\n' + f.message.value;
    location.href = 'mailto:votesalex@gmail.com?subject=' + encodeURIComponent('Portfolio enquiry from ' + f.name.value) + '&body=' + encodeURIComponent(body);
    msg.textContent = 'Opening your email app…';
  });
  $('#year').textContent = new Date().getFullYear();
})();
