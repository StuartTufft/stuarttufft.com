/* =====================================================================
   stuarttufft.com — main.js
   Nav scroll state · Scroll reveal · Active nav link
   ===================================================================== */

// ── 1. Theme ─────────────────────────────────────────────────────────
// The site is light only. Clear any old dark choice a visitor saved before the toggle was removed
document.documentElement.setAttribute('data-bs-theme', 'light');
try { localStorage.removeItem('st-theme'); } catch (e) {}

document.addEventListener('DOMContentLoaded', function () {
  // ── 2. Nav scroll state ─────────────────────────────────────────────
  var nav = document.getElementById('mainNav');
  if (nav) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 10) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  // ── 3. Scroll reveal ────────────────────────────────────────────────
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length > 0) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  // ── 4. Active nav link ──────────────────────────────────────────────
  var path = window.location.pathname;
  var navLinks = document.querySelectorAll('#navMenu .nav-link');
  navLinks.forEach(function (link) {
    var href = link.getAttribute('href');
    if (!href) return;
    // Normalise: strip leading slash and .html for comparison
    var linkPath = href.replace(/^\//, '').replace(/\.html$/, '') || 'index';
    var currentPath = path.replace(/^\//, '').replace(/\.html$/, '').replace(/\/$/, '') || 'index';
    if (linkPath === currentPath) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
});
