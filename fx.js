/* SenMarché : sons (synthétisés, aucun fichier à charger) et zoom produit.
   Sons : bois doux, froissement de tissu, cloche de boutique. Volume bas, déclenchés seulement par une action. */
(function () {
  var AC, master, NB, on = true;
  try { on = localStorage.getItem('se_son') !== '0'; } catch (e) {}

  function ctx() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AC = new C(); master = AC.createGain(); master.gain.value = 0.5;
      var comp = AC.createDynamicsCompressor(); master.connect(comp); comp.connect(AC.destination);
      NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      var d = NB.getChannelData(0), b = 0;
      for (var i = 0; i < d.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 8; }
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function env(g, t, a, d, peak) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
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
    [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function (p) { osc('sine', f * p[0], t, 0.004, d / Math.pow(p[0], 0.3), peak * p[1]); });
  }
  var P = {
    tick: function (t) { osc('triangle', 1100, t, 0.001, 0.05, 0.1, 700); noise(t, 0.001, 0.02, 0.05, 3000, 2000, 2, 'highpass'); },
    fabric: function (t) { noise(t, 0.05, 0.22, 0.22, 500, 2600, 0.8); },
    col: function (t) { noise(t, 0.03, 0.16, 0.14, 900, 2200, 1.2); osc('sine', 392, t + 0.05, 0.01, 0.18, 0.05); },
    add: function (t) { osc('sine', 150, t, 0.002, 0.12, 0.28, 70); bell(659, t + 0.06, 0.7, 0.1); bell(988, t + 0.15, 0.9, 0.07); },
    fav: function (t) { osc('triangle', 523, t, 0.004, 0.28, 0.12); osc('sine', 784, t + 0.07, 0.004, 0.45, 0.09); osc('sine', 1047, t + 0.07, 0.004, 0.3, 0.03); },
    unfav: function (t) { osc('triangle', 392, t, 0.004, 0.2, 0.09, 330); },
    open: function (t) { noise(t, 0.08, 0.3, 0.18, 350, 1800, 0.7); },
    close: function (t) { noise(t, 0.05, 0.24, 0.15, 1500, 300, 0.7); },
    zoom: function (t) { noise(t, 0.04, 0.12, 0.08, 1800, 3200, 1.4); },
    ok: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { bell(f, t + i * 0.09, 0.6, 0.07); }); }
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
    var zoomOn = true; try { zoomOn = localStorage.getItem('se_zoom') !== '0'; } catch (e) {}
    var S = 2.6, lastSound = 0;
    function fine() { return matchMedia('(hover:hover) and (pointer:fine)').matches && innerWidth > 720; }
    function label() { btn.textContent = zoomOn ? 'Zoom activé' : 'Zoom désactivé'; btn.setAttribute('aria-pressed', zoomOn); }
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
    label();
    btn.onclick = function (e) { e.stopPropagation(); zoomOn = !zoomOn; try { localStorage.setItem('se_zoom', zoomOn ? '1' : '0'); } catch (_) {} label(); hide(); FX.play('tick'); };
    stage.addEventListener('pointerenter', function (e) {
      if (!zoomOn || e.pointerType !== 'mouse') return; var c = cur(); if (!c) return;
      zi.src = c.currentSrc || c.src;
      if (fine()) { place(); pane.classList.add('on'); lens.classList.add('on'); } else stage.classList.add('sefx-zin');
      if (Date.now() - lastSound > 900) { lastSound = Date.now(); FX.play('zoom'); }
      move(e);
    });
    stage.addEventListener('pointermove', function (e) { if (zoomOn && e.pointerType === 'mouse') move(e); else if (zoomOn && stage.classList.contains('sefx-zin')) move(e); });
    stage.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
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
  function boot() {
    soundBtn();
    var s = document.getElementById('stage'); if (s) FX.zoom(s);
    new MutationObserver(function () { var x = document.getElementById('stage'); if (x) FX.zoom(x); soundBtn(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
