'use strict';

/* ===== Reveal on scroll ===== */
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
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach(function (el) { io.observe(el); });
})();

/* ===== NFC tap simulation ===== */
(function () {
  var chip = document.getElementById('nfcChip');
  var pop = document.getElementById('phonePop');
  if (!chip || !pop) return;
  var timer = null;
  chip.addEventListener('click', function () {
    var showing = pop.classList.toggle('show');
    pop.setAttribute('aria-hidden', showing ? 'false' : 'true');
    chip.childNodes[1].textContent = showing ? ' اتفتحت! دوس تاني تقفل' : ' المسني.. دي لمسة NFC';
    if (navigator.vibrate) navigator.vibrate(35);
    clearTimeout(timer);
    if (showing) {
      timer = setTimeout(function () {
        pop.classList.remove('show');
        pop.setAttribute('aria-hidden', 'true');
        chip.childNodes[1].textContent = ' المسني.. دي لمسة NFC';
      }, 7000);
    }
  });
})();

/* ===== Gallery filter + lightbox ===== */
(function () {
  var filters = document.querySelectorAll('.filter');
  var items = document.querySelectorAll('.g-item');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filters.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var cat = btn.getAttribute('data-filter');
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
  var close = document.getElementById('lbClose');
  if (!box || !img || !cap || !close) return;

  function open(item) {
    var pic = item.querySelector('img');
    var text = item.querySelector('figcaption');
    img.src = pic.src;
    img.alt = pic.alt;
    cap.textContent = text ? text.textContent : '';
    box.classList.add('show');
    box.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function shut() {
    box.classList.remove('show');
    box.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  items.forEach(function (item) {
    item.addEventListener('click', function () { open(item); });
  });
  close.addEventListener('click', shut);
  box.addEventListener('click', function (e) { if (e.target === box) shut(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
})();

/* ===== FAQ accordion ===== */
(function () {
  var heads = document.querySelectorAll('.acc-head');
  heads.forEach(function (head) {
    head.addEventListener('click', function () {
      var item = head.parentElement;
      var body = item.querySelector('.acc-body');
      var wasOpen = item.classList.contains('open');
      document.querySelectorAll('.acc-item.open').forEach(function (other) {
        other.classList.remove('open');
        other.querySelector('.acc-body').style.maxHeight = '0px';
      });
      if (!wasOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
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
    img.style.transform = 'rotate(' + (-2.5 + x * 5) + 'deg) translate(' + (x * 14) + 'px,' + (y * 12) + 'px)';
  });
  visual.addEventListener('pointerleave', function () {
    img.style.animation = '';
    img.style.transform = '';
  });
})();
