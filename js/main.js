/* Lokomoto Centar — standalone site behavior (vanilla JS) */
(function () {
  'use strict';

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  // --- Mobile navigation (hamburger) ---
  function setupNav() {
    var b = document.getElementById('navBurger');
    var l = document.getElementById('navLinks');
    if (!b || !l) return;
    b.addEventListener('click', function () {
      var open = l.classList.toggle('open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    Array.prototype.forEach.call(l.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () {
        l.classList.remove('open');
        b.setAttribute('aria-expanded', 'false');
      });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) {
        l.classList.remove('open');
        b.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // --- Hero background videos: play one after another, no gap, muted ---
  function setupHeroVideo() {
    var vids = Array.prototype.slice.call(document.querySelectorAll('.heroVid'));
    if (vids.length < 1) return;
    vids.forEach(function (v) { v.muted = true; v.loop = false; });
    var cur = 0;
    function advance() {
      var next = (cur + 1) % vids.length;
      var nv = vids[next];
      nv.currentTime = 0;
      var p = nv.play();
      if (p && p.catch) p.catch(function () {});
      nv.style.opacity = '1';
      vids[cur].style.opacity = '0';
      vids[cur].pause();
      cur = next;
    }
    vids.forEach(function (v) { v.addEventListener('ended', advance); });
    var p0 = vids[0].play();
    if (p0 && p0.catch) p0.catch(function () {});
  }

  // --- Ponuda background slideshow: swap every 2s ---
  function setupPonudaSlides() {
    var slides = Array.prototype.slice.call(document.querySelectorAll('.ponudaSlide'));
    if (slides.length < 2) return;
    var cur = 0;
    setInterval(function () {
      var next = (cur + 1) % slides.length;
      slides[cur].style.opacity = '0';
      slides[next].style.opacity = '1';
      cur = next;
    }, 2000);
  }

  // --- Scroll reveal: stagger text blocks in as each section enters view ---
  function setupReveal() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var secs = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!secs.length) return;

    secs.forEach(function (sec) {
      var wraps = Array.prototype.filter.call(sec.children, function (c) {
        return c.tagName === 'DIV' && !c.hasAttribute('aria-hidden');
      });
      var wrap = wraps[wraps.length - 1] || sec;
      var items = Array.prototype.slice.call(wrap.children);
      items.forEach(function (el) { el.classList.add('rv'); });
      sec._rvItems = items;
    });

    function revealSec(sec, stagger) {
      (sec._rvItems || []).forEach(function (el, i) {
        el.style.transitionDelay = (stagger ? i * 0.11 : 0) + 's';
        el.classList.add('in');
      });
    }

    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (reduce) { secs.forEach(function (s) { revealSec(s, false); }); return; }

    var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { revealSec(e.target, true); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }) : null;

    secs.forEach(function (s) {
      if (s.getBoundingClientRect().top < vh * 0.85) { revealSec(s, false); }
      else if (io) { io.observe(s); }
      else { revealSec(s, true); }
    });

    // Safety net: never leave content hidden if something misfires.
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll('.rv'), function (el) {
        el.classList.add('in');
      });
    }, 3500);
  }

  onReady(function () {
    setupNav();
    setupHeroVideo();
    setupPonudaSlides();
    setupReveal();
  });
})();
