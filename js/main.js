'use strict';

/* ===== Mobile menu ===== */
(function () {
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('mainNav');
  if (!btn || !nav) return;
  function setOpen(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  }
  btn.addEventListener('click', function () {
    setOpen(!nav.classList.contains('open'));
  });
  nav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setOpen(false); });
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  });
})();

/* ===== Reveal on scroll (gentle; above-the-fold is never hidden) ===== */
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px 90px 0px' });
  items.forEach(function (el) {
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in');
    else io.observe(el);
  });
})();

/* ===== NFC tap simulation: one label element, one state text ===== */
(function () {
  var chip = document.getElementById('nfcChip');
  var label = document.getElementById('nfcLabel');
  var pop = document.getElementById('phonePop');
  if (!chip || !label || !pop) return;
  var LABEL_OFF = 'المسني.. دي لمسة NFC';
  var LABEL_ON = 'اتفتحت! دوس تاني تقفل';
  var timer = null;
  function setShowing(showing) {
    pop.classList.toggle('show', showing);
    pop.setAttribute('aria-hidden', showing ? 'false' : 'true');
    chip.setAttribute('aria-expanded', showing ? 'true' : 'false');
    label.textContent = showing ? LABEL_ON : LABEL_OFF;
  }
  chip.setAttribute('aria-expanded', 'false');
  chip.addEventListener('click', function () {
    var showing = !pop.classList.contains('show');
    setShowing(showing);
    if (navigator.vibrate) navigator.vibrate(35);
    clearTimeout(timer);
    if (showing) timer = setTimeout(function () { setShowing(false); }, 7000);
  });
})();

/* ===== Gallery filter + lightbox with prev/next ===== */
(function () {
  var filters = document.querySelectorAll('.filter');
  var items = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filters.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var cat = btn.getAttribute('data-filter');
      document.getElementById('galleryGrid').classList.toggle('filtered', cat !== 'all');
      items.forEach(function (item) {
        var show = cat === 'all' || item.getAttribute('data-cat') === cat;
        item.classList.toggle('hide', !show);
        if (show) item.classList.add('in');
      });
    });
  });

  var box = document.getElementById('lightbox');
  var img = document.getElementById('lbImg');
  var cap = document.getElementById('lbCap');
  var count = document.getElementById('lbCount');
  var close = document.getElementById('lbClose');
  var prev = document.getElementById('lbPrev');
  var next = document.getElementById('lbNext');
  if (!box || !img || !cap || !close) return;
  var current = null;

  function visibleItems() {
    return items.filter(function (i) { return !i.classList.contains('hide'); });
  }
  function show(item) {
    var pic = item.querySelector('img');
    var text = item.querySelector('figcaption');
    var list = visibleItems();
    current = item;
    img.src = pic.src;
    img.alt = pic.alt;
    cap.textContent = text ? text.textContent : '';
    if (count) count.textContent = (list.indexOf(item) + 1) + ' / ' + list.length;
  }
  function open(item) {
    show(item);
    box.classList.add('show');
    box.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    close.focus();
  }
  function shut() {
    box.classList.remove('show');
    box.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    current = null;
  }
  function step(dir) {
    if (!current) return;
    var list = visibleItems();
    var idx = list.indexOf(current);
    show(list[(idx + dir + list.length) % list.length]);
  }
  items.forEach(function (item) {
    item.setAttribute('tabindex', '0');
    item.addEventListener('click', function () { open(item); });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(item); }
    });
  });
  close.addEventListener('click', shut);
  if (prev) prev.addEventListener('click', function () { step(-1); });
  if (next) next.addEventListener('click', function () { step(1); });
  box.addEventListener('click', function (e) { if (e.target === box) shut(); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('show')) return;
    if (e.key === 'Escape') shut();
    if (e.key === 'ArrowLeft') step(1);
    if (e.key === 'ArrowRight') step(-1);
  });
  var touchX = null;
  box.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });
})();

/* ===== FAQ accordion ===== */
(function () {
  var heads = document.querySelectorAll('.acc-head');
  heads.forEach(function (head) {
    head.setAttribute('aria-expanded', 'false');
    head.addEventListener('click', function () {
      var item = head.parentElement;
      var body = item.querySelector('.acc-body');
      var wasOpen = item.classList.contains('open');
      document.querySelectorAll('.acc-item.open').forEach(function (other) {
        other.classList.remove('open');
        other.querySelector('.acc-body').style.maxHeight = '0px';
        other.querySelector('.acc-head').setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
        head.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();

/* ===== Hero stand gentle tilt with pointer ===== */
(function () {
  var visual = document.querySelector('.hero-visual');
  var img = document.querySelector('.hero-img');
  if (!visual || !img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  visual.addEventListener('pointermove', function (e) {
    var r = visual.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - 0.5;
    var y = (e.clientY - r.top) / r.height - 0.5;
    img.style.animation = 'none';
    img.style.transform = 'rotate(' + (-2.5 + x * 5) + 'deg) translate(' + (x * 12) + 'px,' + (y * 10) + 'px)';
  });
  visual.addEventListener('pointerleave', function () {
    img.style.animation = '';
    img.style.transform = '';
  });
})();

/* ===== Poster motion: staggered reveals, card tilt, NFC spark burst ===== */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.steps,.cards,.gallery-grid,.price-grid,.ba-grid').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      if (child.classList.contains('reveal')) child.style.transitionDelay = Math.min(i * 90, 450) + 'ms';
    });
  });

  if (!reduced && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card,.step,.price-card,.ba-card').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * -6) + 'deg) rotateX(' + (y * 6) + 'deg) translateY(-6px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  var chip = document.getElementById('nfcChip');
  if (chip && !reduced) {
    chip.addEventListener('click', function () {
      for (var i = 0; i < 10; i++) {
        var s = document.createElement('span');
        s.className = 'burst-spark';
        s.style.setProperty('--dx', (Math.random() * 170 - 85) + 'px');
        s.style.setProperty('--dy', (Math.random() * -130 - 25) + 'px');
        s.style.setProperty('--rot', (Math.random() * 160 - 80) + 'deg');
        s.style.background = ['#FF7A3D', '#D7FF5A', '#5B2BE6'][i % 3];
        chip.appendChild(s);
        (function (node) { setTimeout(function () { node.remove(); }, 850); })(s);
      }
    });
  }
})();
