/* ─────────────────────────────────────────────
   NOIR COFFEE  ·  interactions
   ───────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {

  /* ── header scroll state ───────────────────── */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (window.scrollY > 32) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── reveal on intersect ───────────────────── */
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, idx) => {
      if (e.isIntersecting) {
        // staggered reveal for siblings
        const peers = Array.from(e.target.parentElement?.children || [])
          .filter(c => c.classList.contains('reveal'));
        const offset = peers.indexOf(e.target);
        e.target.style.transitionDelay = (offset >= 0 ? Math.min(offset, 6) * 80 : 0) + 'ms';
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach(r => io.observe(r));

  /* ── popular products rail buttons ─────────── */
  const rail = document.querySelector('[data-rail]');
  const buttons = document.querySelectorAll('.rail-btn');
  if (rail && buttons.length) {
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const dir = parseInt(btn.dataset.dir, 10);
        const card = rail.querySelector('.product-card');
        const step = (card?.getBoundingClientRect().width || 340) + 22;
        rail.scrollBy({ left: step * dir, behavior: 'smooth' });
      });
    });
  }

  /* ── decorative QR code ────────────────────── */
  const qrEl = document.getElementById('qrCode');
  if (qrEl) qrEl.innerHTML = buildDecorativeQR();

  /* ── smooth-scroll offset for fixed header ─── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (ev) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      ev.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

});


/* ── decorative QR pattern (21×21 grid) ──────── */
function buildDecorativeQR() {
  const SIZE = 21;
  // Pseudo-random but deterministic pattern (looks like real QR)
  const seed = 'NOIRCOFFEE';
  const hash = (i) => {
    let h = 0;
    for (let c = 0; c < seed.length; c++) h = (h * 31 + seed.charCodeAt(c) + i * 17) | 0;
    return Math.abs(h);
  };

  const isFinder = (x, y) => {
    // three 7×7 finder patterns (top-left, top-right, bottom-left)
    const inBox = (ox, oy) =>
      x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
    return inBox(0, 0) || inBox(SIZE - 7, 0) || inBox(0, SIZE - 7);
  };

  const finderCell = (x, y) => {
    const local = (ox, oy) => {
      const lx = x - ox, ly = y - oy;
      // outer ring + inner 3×3
      if (lx === 0 || lx === 6 || ly === 0 || ly === 6) return true;
      if (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4) return true;
      return false;
    };
    if (x < 7 && y < 7) return local(0, 0);
    if (x >= SIZE - 7 && y < 7) return local(SIZE - 7, 0);
    if (x < 7 && y >= SIZE - 7) return local(0, SIZE - 7);
    return false;
  };

  let cells = '';
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let on = false;
      if (isFinder(x, y)) on = finderCell(x, y);
      else on = (hash(y * SIZE + x) % 7) < 3;
      if (on) cells += `<rect x="${x}" y="${y}" width="1.05" height="1.05" />`;
    }
  }

  return `<svg viewBox="0 0 ${SIZE} ${SIZE}" xmlns="http://www.w3.org/2000/svg" fill="#ECE2D0" shape-rendering="crispEdges">${cells}</svg>`;
}
