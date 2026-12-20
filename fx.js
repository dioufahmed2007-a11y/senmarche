/* SenMarché : sons (synthétisés, aucun fichier à charger) et zoom produit.
   Sons : bois doux, froissement de tissu, cloche de boutique. Volume bas, déclenchés seulement par une action. */
(function () {
  var AC, master, NB, on = true;
  try { on = localStorage.getItem('se_son') !== '0'; } catch (e) {}

  function ctx() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AC = new C(); master = AC.createGain(); master.gain.value = 0.5;
      var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; lp.Q.value = 0.5;
      var comp = AC.createDynamicsCompressor(); master.connect(lp); lp.connect(comp); comp.connect(AC.destination);
      NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      var d = NB.getChannelData(0), b = 0;
      for (var i = 0; i < d.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 8; }
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function env(g, t, a, d, peak) {
    a = Math.max(a, 0.014);                                   /* fondu d'entrée : jamais de claquement */
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);   /* fondu de sortie progressif */
    g.gain.linearRampToValueAtTime(0, t + a + d + 0.06);
  }
  function osc(type, f, t, a, d, peak, f2) {
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    env(g, t, a, d, peak); o.connect(g); g.connect(master); o.start(t); o.stop(t + a + d + 0.05);
  }
  function noise(t, a, d, peak, f1, f2, q, type) {
    var s = AC.createBufferSource(); s.buffer = NB; s.loop = true;
    var f = AC.createBiquadFilter(); f.type = type || 'bandpass'; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    var g = AC.createGain(); env(g, t, a, d, peak);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + a + d + 0.05);
  }
  function bell(f, t, d, peak) {
    [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function (p) { osc('sine', f * p[0], t, 0.014, d / Math.pow(p[0], 0.3), peak * p[1]); });
  }
  var P = {
    tick: function (t) { osc('sine', 820, t, 0.012, 0.08, 0.08, 560); },
    fabric: function (t) { noise(t, 0.09, 0.26, 0.16, 450, 2200, 0.7); },
    col: function (t) { noise(t, 0.06, 0.2, 0.1, 800, 1900, 1); osc('sine', 392, t + 0.06, 0.02, 0.22, 0.04); },
    add: function (t) { osc('sine', 150, t, 0.01, 0.14, 0.2, 80); bell(659, t + 0.07, 0.8, 0.08); bell(988, t + 0.17, 1.0, 0.055); },
    fav: function (t) { osc('triangle', 523, t, 0.012, 0.3, 0.09); osc('sine', 784, t + 0.08, 0.014, 0.5, 0.07); osc('sine', 1047, t + 0.08, 0.014, 0.34, 0.02); },
    unfav: function (t) { osc('triangle', 392, t, 0.012, 0.24, 0.07, 330); },
    open: function (t) { noise(t, 0.12, 0.34, 0.14, 320, 1500, 0.6); },
    close: function (t) { noise(t, 0.08, 0.28, 0.12, 1300, 280, 0.6); },
    zoom: function (t) { noise(t, 0.06, 0.14, 0.06, 1600, 2800, 1.2); },
    ok: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { bell(f, t + i * 0.1, 0.7, 0.06); }); }
  };
  var last = {};
  var FX = window.SEFX = {
    play: function (n) {
      if (!on || !P[n]) return; var now = Date.now(); if (last[n] && now - last[n] < 120) return; last[n] = now;
      try { if (!ctx()) return; P[n](AC.currentTime + 0.005); } catch (e) {}
    },
    set: function (v) { on = !!v; try { localStorage.setItem('se_son', on ? '1' : '0'); } catch (e) {} },
    get on() { return on; }
  };

  var css = '.sefx-snd{background:none;border:0;color:inherit;cursor:pointer;display:inline-grid;place-items:center;padding:0}' +
    '.sefx-snd svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2}.sefx-snd[aria-pressed=false] .w{display:none}.sefx-snd[aria-pressed=true] .x{display:none}' +
    '.sefx-pane{position:absolute;z-index:6;background:var(--card);border:1px solid var(--border);border-radius:14px;overflow:hidden;opacity:0;pointer-events:none;transition:opacity .22s}.sefx-pane.on{opacity:1}' +
    '.sefx-pane img{position:absolute;left:0;top:0;max-width:none;object-fit:cover;will-change:transform}' +
    '.sefx-lens{position:absolute;left:0;top:0;border:1px solid var(--ink);background:color-mix(in srgb,var(--ink) 9%,transparent);opacity:0;pointer-events:none;transition:opacity .2s;z-index:3}.sefx-lens.on{opacity:1}' +
    '.sefx-zt{position:absolute;left:10px;bottom:10px;z-index:4;font:inherit;font-size:.78rem;padding:.35rem .7rem;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--ink);cursor:pointer}.sefx-zt[aria-pressed=false]{opacity:.7}' +
    '.stage.sefx-zin{touch-action:none}.stage.sefx-zin img.on{transform:scale(2.4);transform-origin:var(--ox,50%) var(--oy,50%);transition:opacity .35s,transform .3s ease}' +
    '@media(prefers-reduced-motion:reduce){.sefx-pane,.sefx-lens{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* Bouton son dans la barre du haut */
  function soundBtn() {
    var nr = document.querySelector('.nav-right'); if (!nr || document.querySelector('.sefx-snd')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nav-icon sefx-snd';
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="w" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/><path class="x" d="M17 9l5 6M22 9l-5 6"/></svg>';
    function lab() { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Couper le son' : 'Activer le son'); }
    lab(); b.onclick = function () { FX.set(!on); lab(); FX.play('tick'); };
    nr.insertBefore(b, nr.firstChild);
  }

  /* Zoom produit façon Amazon : loupe sur la photo, détail agrandi à droite ; en zoom sur place au toucher */
  FX.zoom = function (stage) {
    if (!stage || stage._z) return; stage._z = 1;
    var gal = stage.closest('.gal') || stage.parentElement, host = gal.parentElement, info = host.querySelector('.info');
    host.style.position = 'relative';
    var lens = document.createElement('div'); lens.className = 'sefx-lens'; stage.appendChild(lens);
    var pane = document.createElement('div'); pane.className = 'sefx-pane'; var zi = document.createElement('img'); zi.alt = ''; pane.appendChild(zi); host.appendChild(pane);
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sefx-zt'; stage.appendChild(btn);
    var zoomOn = false; try { zoomOn = localStorage.getItem('se_zoom') === '1'; } catch (e) {}
    var S = 2.6, lastSound = 0;
    function fine() { return matchMedia('(hover:hover) and (pointer:fine)').matches && innerWidth > 720; }
    function label() { btn.textContent = zoomOn ? 'Zoom activé' : 'Activer le zoom'; btn.setAttribute('aria-pressed', zoomOn); }
    function cur() { return stage.querySelector('img.on') || stage.querySelector('img'); }
    function place() {
      var h = host.getBoundingClientRect(), s = stage.getBoundingClientRect(), i = info ? info.getBoundingClientRect() : null;
      var w = i ? i.width : s.width, hg = Math.min(s.height, innerHeight * 0.85);
      pane.style.left = ((i ? i.left : s.right + 16) - h.left) + 'px'; pane.style.top = (s.top - h.top) + 'px';
      pane.style.width = w + 'px'; pane.style.height = hg + 'px';
      zi.style.width = s.width * S + 'px'; zi.style.height = s.height * S + 'px';
      return { s: s, w: w, h: hg };
    }
    function hide() { pane.classList.remove('on'); lens.classList.remove('on'); stage.classList.remove('sefx-zin'); }
    function move(e) {
      var s = stage.getBoundingClientRect(), fx = Math.min(1, Math.max(0, (e.clientX - s.left) / s.width)), fy = Math.min(1, Math.max(0, (e.clientY - s.top) / s.height));
      if (e.pointerType === 'mouse' && fine()) {
        var p = place(), lw = p.w / S, lh = p.h / S;
        var lx = Math.min(s.width - lw, Math.max(0, fx * s.width - lw / 2)), ly = Math.min(s.height - lh, Math.max(0, fy * s.height - lh / 2));
        lens.style.width = lw + 'px'; lens.style.height = lh + 'px'; lens.style.transform = 'translate(' + lx + 'px,' + ly + 'px)';
        zi.style.transform = 'translate(' + (-lx * S) + 'px,' + (-ly * S) + 'px)';
      } else { stage.style.setProperty('--ox', fx * 100 + '%'); stage.style.setProperty('--oy', fy * 100 + '%'); }
    }
    var inside = false, lastE = null;
    function enter(e) {
      var c = cur(); if (!c) return; zi.src = c.currentSrc || c.src;
      if (fine()) { place(); pane.classList.add('on'); lens.classList.add('on'); } else stage.classList.add('sefx-zin');
      if (Date.now() - lastSound > 900) { lastSound = Date.now(); FX.play('zoom'); }
      move(e);
    }
    label();
    btn.onclick = function (e) {
      e.stopPropagation(); zoomOn = !zoomOn;
      try { localStorage.setItem('se_zoom', zoomOn ? '1' : '0'); } catch (_) {}
      label(); hide(); FX.play('tick');
      if (zoomOn && inside && lastE && lastE.pointerType === 'mouse') enter(lastE);   /* actif tout de suite, sans sortir du cadre */
    };
    stage.addEventListener('pointerenter', function (e) { inside = true; lastE = e; if (zoomOn && e.pointerType === 'mouse') enter(e); });
    stage.addEventListener('pointermove', function (e) { lastE = e; if (!zoomOn) return; if (e.pointerType === 'mouse' || stage.classList.contains('sefx-zin')) move(e); });
    stage.addEventListener('pointerleave', function (e) { inside = false; if (e.pointerType === 'mouse') hide(); });
    var t0 = 0, x0 = 0, y0 = 0;
    stage.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { t0 = Date.now(); x0 = e.clientX; y0 = e.clientY; } });
    stage.addEventListener('pointerup', function (e) {
      if (!zoomOn || e.pointerType === 'mouse' || e.target === btn) return;
      if (Date.now() - t0 < 300 && Math.abs(e.clientX - x0) < 8 && Math.abs(e.clientY - y0) < 8) {
        if (stage.classList.contains('sefx-zin')) stage.classList.remove('sefx-zin'); else { move(e); stage.classList.add('sefx-zin'); FX.play('zoom'); }
      }
    });
  };

  /* Sons des gestes de la page produit et de l’apparition du zoom */
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    if (t.closest('#sizes button')) FX.play('tick');
    else if (t.closest('#dots button')) FX.play('fabric');
    else if (t.closest('.lk')) FX.play('tick');
    else if (t.closest('#g-open')) FX.play('open');
  });
  /* Cœurs : le cœur se remplit du bas vers le haut, avec un petit rebond */
  var HEART = 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z';
  function hearts() {
    document.querySelectorAll('.p-wish:not([data-hf])').forEach(function (b) {
      b.setAttribute('data-hf', '1');
      var base = b.querySelector('svg');
      if (!base) { b.textContent = ''; b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2"><path d="' + HEART + '"/></svg>'); base = b.querySelector('svg'); }
      var w = parseFloat(getComputedStyle(base).width) || 16, f = base.cloneNode(true);
      f.setAttribute('class', 'sefx-hf'); f.setAttribute('aria-hidden', 'true'); f.style.width = w + 'px'; f.style.height = w + 'px'; b.appendChild(f);
    });
  }
  var lastWish = 0;
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.p-wish')) lastWish = Date.now(); }, true);
  var hs = document.createElement('style');
  hs.textContent = '.p-wish[data-hf]{display:grid;place-items:center}.p-wish[data-hf] svg{grid-area:1/1}.p-wish[data-hf] svg:not(.sefx-hf){fill:none!important}' +
    '.sefx-hf{fill:currentColor!important;stroke:none!important;clip-path:inset(100% 0 0 0);transition:clip-path .55s cubic-bezier(.22,.61,.36,1);pointer-events:none}' +
    '.p-wish.active .sefx-hf{clip-path:inset(0 0 0 0)}.sefx-pop{animation:sefxpop .6s cubic-bezier(.34,1.56,.64,1)}' +
    '@keyframes sefxpop{35%{transform:scale(1.28)}}@media(prefers-reduced-motion:reduce){.sefx-hf{transition:none}.sefx-pop{animation:none}}';
  document.head.appendChild(hs);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      var el = m.target;
      if (el.classList && el.classList.contains('p-wish') && el.classList.contains('active') && (m.oldValue || '').split(' ').indexOf('active') < 0 && Date.now() - lastWish < 900) {
        el.classList.remove('sefx-pop'); void el.offsetWidth; el.classList.add('sefx-pop'); setTimeout(function () { el.classList.remove('sefx-pop'); }, 700);
      }
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });

  /* Le titre du bloc « Complète… » suit le type d'article */
  function lookTitle() {
    var h = document.querySelector('#look-sec h2'), c = document.getElementById('c-cat'); if (!h || !c) return;
    var cat = (c.textContent || '').trim(); if (!cat || cat === '\u2026') return;
    var s = 'Complète ton look';
    if (/cuisine|[ée]lectrom|m[ée]nag|mixeur|blender|frigo|r[ée]frig|cong[ée]l|cuisini|micro|vaisselle|ustensile/i.test(cat)) s = 'Complète ta cuisine';
    else if (/maison|d[ée]co|meuble|ventil|clim|linge|salon|chambre|jardin|bricol/i.test(cat)) s = 'Complète ta maison';
    else if (/[ée]lectron|high-?tech|t[ée]l[ée]phon|informat/i.test(cat)) s = 'Complète ton équipement';
    else if (/soin|cosm|beaut|maquill|vernis|parfum|peau|cheveux|visage/i.test(cat)) s = 'Complète ta routine';
    else if (/sport|fitness|foot|combat|boxe|running/i.test(cat)) s = 'Complète ta tenue de sport';
    if (h.textContent !== s) h.textContent = s;
  }
  function boot() {
    var raf = 0;
    function refresh() {
      soundBtn(); hearts(); lookTitle();
      var s = document.getElementById('stage'); if (s) FX.zoom(s);
    }
    refresh();
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; refresh(); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
