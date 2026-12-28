(function () {
  'use strict';

  var root = document.documentElement;
  var sidebar = document.getElementById('sidebar');
  var nav = document.getElementById('nav');
  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
  var menuToggle = document.getElementById('menuToggle');
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeLabel');
  var chapterLabel = document.getElementById('chapterLabel');
  var pager = document.getElementById('pager');
  var progressBar = document.getElementById('progressBar');
  var sections = Array.prototype.slice.call(document.querySelectorAll('main .page[id]'));

  // Theme toggle
  function syncThemeLabel() {
    themeLabel.textContent = root.getAttribute('data-theme') === 'light' ? 'Dark mode' : 'Light mode';
  }
  themeToggle.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncThemeLabel();
  });
  syncThemeLabel();

  // Mobile menu
  function setMenu(open) {
    sidebar.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuToggle.addEventListener('click', function () {
    setMenu(!sidebar.classList.contains('open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  // Chapter tracking: active link, chapter label, page counter, progress bar
  var current = -1;
  function setChapter(index) {
    if (index === current) return;
    current = index;
    links.forEach(function (link, i) { link.classList.toggle('active', i === index); });
    chapterLabel.textContent = 'Chapter ' + (index + 1) + ' — ' + links[index].getAttribute('data-chapter');
    pager.textContent = '— ' + (index + 1) + ' of ' + links.length + ' —';
  }

  function onScroll() {
    var probe = window.innerHeight * 0.4;
    var index = 0;
    sections.forEach(function (section, i) {
      if (section.getBoundingClientRect().top <= probe) index = i;
    });
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > 0 && window.scrollY >= max - 2) index = sections.length - 1;
    setChapter(index);
    progressBar.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Reveal on scroll, staggered within each grid
  var reveals = document.querySelectorAll('.reveal');
  document.querySelectorAll('.projects, .skills-grid, .contact-list, .about-grid').forEach(function (group) {
    Array.prototype.forEach.call(group.querySelectorAll('.reveal'), function (el, i) {
      el.style.setProperty('--d', (i % 3) * 0.09 + 's');
    });
  });

  if (!('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach(function (el) { observer.observe(el); });
})();
