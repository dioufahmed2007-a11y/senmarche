/* SENMARCHÉ — intro.js : animation d'entrée « Sen·Marché ».
   Chargé par theme.js uniquement sur l'accueil, à la toute première visite (ou avec ?intro pour la revoir). */
(function () {
  'use strict';
  if (window.__seIntro) return; window.__seIntro = true;
  const DUR = 3000;
  const unlock = () => document.documentElement.classList.remove('se-intro-pre');

  function start() {
    const el = document.createElement('div');
    el.id = 'se-splash'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<canvas id="sp-canvas"></canvas><div class="sp-center"><div class="sp-logo">Sen<span>·</span>Marché</div><div class="sp-sub">Boutique</div><div class="sp-line"></div><div class="sp-tag">Le monde dans votre panier.</div></div>';
    const css = document.createElement('style');
    css.textContent = `
      #se-splash{position:fixed;inset:0;z-index:99999;background:#08090E;display:flex;align-items:center;justify-content:center;transition:opacity .7s cubic-bezier(.16,1,.3,1)}
      #se-splash.out{opacity:0;pointer-events:none}
      #sp-canvas{position:absolute;inset:0;width:100%;height:100%}
      .sp-center{position:relative;z-index:1;text-align:center;animation:spIn .9s cubic-bezier(.16,1,.3,1) .1s both}
      @keyframes spIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
      .sp-logo{font-family:'El Messiri','Cormorant Garamond',Georgia,serif;font-size:clamp(3rem,12vw,6rem);font-weight:300;color:#FAFAF7;letter-spacing:-.01em}
      .sp-logo span{color:#D4AF37}
      .sp-sub{font-family:'Bricolage Grotesque','DM Sans',sans-serif;font-size:clamp(.65rem,2vw,.85rem);font-weight:500;letter-spacing:.35em;text-transform:uppercase;color:rgba(212,175,55,.6);margin-top:.6rem;animation:spIn .9s cubic-bezier(.16,1,.3,1) .25s both}
      .sp-line{width:0;height:1px;background:linear-gradient(90deg,transparent,#D4AF37,transparent);margin:1.5rem auto;animation:spLine 1.3s cubic-bezier(.16,1,.3,1) .45s forwards}
      @keyframes spLine{from{width:0;opacity:.2}to{width:clamp(160px,35vw,260px);opacity:1}}
      .sp-tag{font-family:'El Messiri','Cormorant Garamond',Georgia,serif;font-style:italic;font-size:clamp(.85rem,2.5vw,1.1rem);color:rgba(250,250,247,.4);letter-spacing:.04em;animation:spIn .9s cubic-bezier(.16,1,.3,1) .65s both}`;
    document.head.appendChild(css);
    document.body.prepend(el);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(unlock);               // le calque noir est en place : on retire le cache de pré-chargement
    particles(el.querySelector('#sp-canvas'));
    setTimeout(() => {
      el.classList.add('out'); document.documentElement.style.overflow = '';
      setTimeout(() => { el.remove(); css.remove(); }, 750);
    }, DUR);
  }

  function particles(canvas) {
    if (!canvas) return;
    const c = canvas.getContext('2d'), W = canvas.width = innerWidth, H = canvas.height = innerHeight;
    const pts = Array.from({ length: Math.min(55, Math.floor(W * H / 14000)) }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .25,
      vx: (Math.random() - .5) * .32, vy: -(Math.random() * .42 + .08), a: Math.random() * .4 + .05, phi: Math.random() * 6.283 }));
    let run = true;
    (function frame() {
      if (!run) return; c.clearRect(0, 0, W, H);
      for (const p of pts) {
        p.phi += .019; const a = Math.max(0, Math.min(.5, p.a + Math.sin(p.phi) * .14));
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fillStyle = 'rgba(212,175,55,' + a.toFixed(2) + ')'; c.fill();
        p.x += p.vx; p.y += p.vy;
        if (p.y < -5) { p.y = H + 4; p.x = Math.random() * W; }
        if (p.x < -4 || p.x > W + 4) { p.x = Math.random() * W; p.y = H + 4; }
      }
      requestAnimationFrame(frame);
    })();
    setTimeout(() => { run = false; }, DUR + 900);
  }

  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
