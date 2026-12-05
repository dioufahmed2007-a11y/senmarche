/* SENMARCHÉ — mobile-nav.js : menu burger sur téléphone (les liens du haut sont cachés sous 640 px).
   Chargé par theme.js. N'ajoute rien si la page possède déjà son propre menu. */
(function () {
  'use strict';
  if (window.__seMobileNav) return; window.__seMobileNav = true;

  function init() {
    const nav = document.querySelector('nav.nav');
    if (!nav || document.querySelector('.mobile-menu,.nav-burger,.burger,.nav-toggle,.menu-toggle')) return;
    const right = nav.querySelector('.nav-right') || nav;
    const links = [...nav.querySelectorAll('.nav-links a')];
    const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const isHome = here === '' || here === 'index.html';
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const item = (href, label, active) => `<a class="se-dr-link${active ? ' active' : ''}" href="${esc(href)}"${active ? ' aria-current="page"' : ''}>${esc(label)}</a>`;

    const css = document.createElement('style'); css.id = 'se-mnav-css';
    css.textContent = `
      .se-burger{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:0;background:none;color:var(--ink);cursor:pointer;border-radius:10px;-webkit-tap-highlight-color:transparent}
      .se-burger svg{width:24px;height:24px}
      .se-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.55);opacity:0;pointer-events:none;transition:opacity .25s;z-index:400}
      .se-drawer{position:fixed;top:0;right:0;bottom:0;width:min(86vw,340px);background:var(--bg);color:var(--ink);border-left:1px solid var(--border);box-shadow:-24px 0 44px -22px rgba(0,0,0,.6);transform:translateX(104%);visibility:hidden;transition:transform .3s cubic-bezier(.2,.8,.2,1),visibility 0s .3s;z-index:401;display:flex;flex-direction:column;padding-bottom:env(safe-area-inset-bottom)}
      body.se-menu-open .se-backdrop{opacity:1;pointer-events:auto}
      body.se-menu-open .se-drawer{transform:none;visibility:visible;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
      .se-dr-top{display:flex;align-items:center;justify-content:space-between;height:56px;flex:none;padding:0 .6rem 0 1.25rem;border-bottom:1px solid var(--border)}
      .se-dr-top b{font:500 1.25rem var(--ff-d,Georgia,serif);letter-spacing:-.01em}
      .se-dr-body{overflow-y:auto;flex:1;padding:.4rem 0 1rem;-webkit-overflow-scrolling:touch}
      .se-dr-link{display:flex;align-items:center;justify-content:space-between;min-height:52px;padding:0 1.25rem;font:600 1.05rem var(--ff-b,system-ui,sans-serif);color:var(--ink);text-decoration:none}
      .se-dr-link::after{content:"›";font-size:1.3rem;color:var(--stone)}
      .se-dr-link:active{background:var(--card2)}
      .se-dr-link.active{background:var(--card2);box-shadow:inset 3px 0 0 var(--or)}
      .se-dr-sub .se-dr-link{min-height:46px;font-weight:500;font-size:.98rem;color:var(--slate)}
      .se-dr-sep{height:1px;background:var(--border);margin:.55rem 1.25rem}
      .se-dr-wa{display:flex;align-items:center;justify-content:center;min-height:50px;margin:.9rem 1.25rem .4rem;border-radius:13px;background:#25D366;color:#06210F;font:700 1rem var(--ff-b,system-ui,sans-serif);text-decoration:none}
      .se-dr-theme{padding:.4rem 1.25rem 0}
      body.se-menu-open .wa-float,body.se-menu-open [class*="wa-float"],body.se-menu-open [class*="whatsapp-btn"]{display:none!important}
      @media(min-width:641px){.se-burger,.se-drawer,.se-backdrop{display:none!important}}`;
    document.head.appendChild(css);

    const btn = document.createElement('button');
    btn.className = 'se-burger'; btn.type = 'button'; btn.setAttribute('aria-label', 'Ouvrir le menu'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'se-drawer');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    right.appendChild(btn);

    const back = document.createElement('div'); back.className = 'se-backdrop';
    const dr = document.createElement('aside'); dr.className = 'se-drawer'; dr.id = 'se-drawer'; dr.setAttribute('aria-label', 'Menu');
    dr.innerHTML = `<div class="se-dr-top"><b>Sen·Marché</b><button class="se-burger" type="button" aria-label="Fermer le menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="se-dr-body">
        ${item('index.html', 'Accueil', isHome)}
        ${links.map(a => item(a.getAttribute('href'), a.textContent.trim(), a.classList.contains('active'))).join('')}
        <div class="se-dr-sep"></div>
        <div class="se-dr-sub">${item('compte.html', 'Mon compte', here === 'compte.html')}${item('favoris.html', 'Mes favoris', here === 'favoris.html')}${item('panier.html', 'Mon panier', here === 'panier.html')}${item('demande-speciale.html', 'Demande spéciale', here === 'demande-speciale.html')}${item('a-propos.html', 'À propos', here === 'a-propos.html')}</div>
        <a class="se-dr-wa" href="https://wa.me/221778038874" target="_blank" rel="noopener">Écrire sur WhatsApp</a>
        <div class="se-dr-theme" id="se-dr-theme"></div>
      </div>`;
    document.body.append(back, dr);
    if (window.SE_Theme && SE_Theme.renderWidget) { try { SE_Theme.renderWidget(dr.querySelector('#se-dr-theme')); } catch (e) {} }

    const close = dr.querySelector('.se-dr-top .se-burger');
    function open(v) {
      document.body.classList.toggle('se-menu-open', v);
      document.documentElement.style.overflow = v ? 'hidden' : '';
      btn.setAttribute('aria-expanded', String(v));
      if (v) close.focus(); else btn.focus({ preventScroll: true });
    }
    btn.addEventListener('click', () => open(true));
    close.addEventListener('click', () => open(false));
    back.addEventListener('click', () => open(false));
    dr.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('se-menu-open')) open(false); });
    addEventListener('pageshow', () => open(false));            // retour arrière : menu refermé
    matchMedia('(min-width:641px)').addEventListener('change', e => { if (e.matches) open(false); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
