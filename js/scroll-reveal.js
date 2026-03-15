/* ═══════════════════════════════════════════════
   scroll-reveal.js — fade up on scroll enter
   Add class "reveal" to any element to opt in,
   or edit the selector below.
   ═══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  const targets = document.querySelectorAll('.stat-cell, .section-label, .asset-card');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity    = '1';
        e.target.style.transform  = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  targets.forEach((el, i) => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(24px)';
    el.style.transition = `opacity .8s ease ${i * 0.06}s, transform .8s ease ${i * 0.06}s`;
    obs.observe(el);
  });
});
