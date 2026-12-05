/* SENMARCHÉ — motion.js : apparition progressive des sections (chargé par theme.js) */
(function () {
  'use strict';
  /* ─────────────────────────────────────────────────────────
     MOTION v5 — apparition progressive automatique des sections,
     cartes en cascade, barre de progression. Aucune classe à ajouter dans les pages.
  ───────────────────────────────────────────────────────── */
  function initMotion() {
    if (window.__seMotion) return; window.__seMotion = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const st = document.createElement('style'); st.id = 'se-motion';
    st.textContent = '[data-m]{opacity:0;translate:0 26px;transition:opacity .75s cubic-bezier(.2,.7,.2,1),translate .75s cubic-bezier(.2,.7,.2,1),scale .75s cubic-bezier(.2,.7,.2,1);transition-delay:var(--md,0ms)}'
      + '[data-m="zoom"]{translate:0 0;scale:.96}[data-m].in{opacity:1;translate:0 0;scale:1}'
      + '#se-progress{position:fixed;top:0;left:0;right:0;height:3px;transform-origin:0 50%;transform:scaleX(0);background:var(--or,#D4AF37);z-index:9999;pointer-events:none}';
    document.head.appendChild(st);

    const SKIP = 'script,style,link,template,[hidden],[aria-hidden="true"],.reveal,#splash,.splash,nav,.nav,.mobile-menu,.mobile-backdrop,.wa-float,[class*="whatsapp"],[class*="toast"]';
    const free = el => el.nodeType === 1 && !el.matches(SKIP) && !el.closest('[data-m]');
    const kids = root => [...root.children].filter(k => {
      if (!free(k)) return false; const cs = getComputedStyle(k);
      return cs.display !== 'none' && !/absolute|fixed|sticky/.test(cs.position) && k.offsetHeight > 0;
    });
    const isRow = el => { const cs = getComputedStyle(el); return /grid|flex/.test(cs.display) && el.children.length >= 2 && !/auto|scroll/.test(cs.overflowX); };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -6% 0px' });
    let first = true;
    const tag = (el, i) => {
      el.setAttribute('data-m', el.matches('img,figure,picture,[id^="z-"]') ? 'zoom' : '');
      const r = el.getBoundingClientRect();
      if (first && r.top < innerHeight && r.bottom > 0) { el.classList.add('in'); return; }
      el.style.setProperty('--md', Math.min(i, 6) * 75 + 'ms'); io.observe(el);
    };

    function scan() {
      document.querySelectorAll('main section, section, header.hero, .hero, .hero-s, .sec, .plain').forEach(sec => {
        if (!free(sec)) return;
        let root = sec;
        for (let n = 0; n < 2; n++) { const k = kids(root); if (k.length === 1 && k[0].children.length > 1) root = k[0]; else break; }
        kids(root).forEach((k, i) => { if (isRow(k)) kids(k).forEach((c, j) => tag(c, j)); else tag(k, i); });
      });
    }
    scan(); first = false;
    window.addEventListener('content:loaded', scan);
    setTimeout(scan, 900);
    setTimeout(() => document.querySelectorAll('[data-m]:not(.in)').forEach(e => { if (e.getBoundingClientRect().top < innerHeight * 1.1) e.classList.add('in'); }), 2600);

    /* barre de progression de lecture (pages longues) */
    if (document.documentElement.scrollHeight > innerHeight * 2.2) {
      const bar = document.createElement('div'); bar.id = 'se-progress'; document.body.appendChild(bar);
      let tick = false;
      addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; tick = false; }); }, { passive: true });
    }
  }


  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMotion); else initMotion();
})();

/* Préchargement des pages : dès qu'on touche ou survole un lien interne, la page est demandée en avance */
(function () {
  const c = navigator.connection || {};
  if (c.saveData || /2g/.test(c.effectiveType || '')) return;
  const done = new Set(); let timer;
  const prefetch = a => {
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    let u; try { u = new URL(a.href, location.href); } catch (e) { return; }
    if (u.origin !== location.origin || !/(\.html|\/)$/.test(u.pathname) || (u.pathname === location.pathname && u.search === location.search)) return;
    const k = u.pathname + u.search; if (done.has(k)) return; done.add(k);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.href; document.head.appendChild(l);
  };
  document.addEventListener('touchstart', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a) prefetch(a); }, { passive: true, capture: true });
  document.addEventListener('mouseover', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; clearTimeout(timer); timer = setTimeout(() => prefetch(a), 65); }, { passive: true });
})();
